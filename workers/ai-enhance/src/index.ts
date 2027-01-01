/**
 * Cloudflare Worker: ai-enhance
 * Non-streaming → consistent, clean output. No concatenation issues.
 * Quality enforced via normalizeOutput() post-processing.
 * CORS-enabled for cross-origin browser requests.
 */

interface Env {
  AI_SECRET: string;
  DEEPSEEK_API_KEY: string;
  DEEPSEEK_BASE_URL: string;
  MODEL: string;
}

// ───── Rate limiting state ─────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

// Allow up to 30 requests per IP per 60-second window
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60_000;

// Allowed origins (no trailing slash)
const ALLOWED_ORIGINS = [
  "https://noiceresume.pages.dev",
  "https://v2.noiceresume.pages.dev",
  "http://localhost:3000",
];

function isOriginAllowed(request: Request, env: Env): boolean {
  const origin = request.headers.get("Origin") || "";
  const referer = request.headers.get("Referer") || "";

  if (origin && ALLOWED_ORIGINS.some((a) => origin.startsWith(a))) return true;
  if (referer && ALLOWED_ORIGINS.some((a) => referer.startsWith(a))) return true;

  // Admin bypass for CLI/testing
  const auth = request.headers.get("Authorization");
  const isAdmin = request.headers.get("X-Admin") === "true";
  if (auth === `Bearer ${env.AI_SECRET}` && isAdmin) return true;

  return false;
}

function checkRateLimit(request: Request): { allowed: boolean; retryAfter?: number } {
  const ip = request.headers.get("CF-Connecting-IP") ||
             request.headers.get("X-Forwarded-For") ||
             "unknown";
  const now = Date.now();

  let record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    record = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateLimitMap.set(ip, record);
  }
  record.count++;
  if (record.count > RATE_LIMIT_MAX) {
    return { allowed: false, retryAfter: Math.ceil((record.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

// ─────────────────────────────────────────────
// System prompt — tight directive with templates
// ─────────────────────────────────────────────
const SYSTEM_PROMPT = `You rewrite resume sections. Follow the EXACT format below for each section.

OBJECTIVE — Based on the user's RESUME DATA (profile, work history, education, skills, projects), write a compelling PROFESSIONAL SUMMARY / SALES PITCH that highlights their most relevant experience and achievements. Rules:
- Write in flowing paragraph form (2-3 sentences). No comma-separated fragments.
- BE SELECTIVE — do NOT include everything. Pick only 1-2 strongest, most impressive achievements.
- SKIP weak/amateur content — if something sounds basic, generic, or like an entry-level task, leave it out.
- If an achievement has no numbers/metrics, consider skipping it unless it's truly impressive.
- Open with their role + years of experience. Close with a strong value proposition.
- Write grammatically correct English. End each sentence with a period.
- Quality over quantity. A tight 2-sentence pitch is better than a 4-sentence list of everything.
- BAD (merging everything): "Led product strategy and managed roadmaps and coordinated with teams and did A/B testing and also launched features..."
- GOOD (selective): "Senior product manager with 5+ years in gaming, specializing in growth strategy and product-led innovation. Drove 35% user growth and launched 3 new game categories at a real-money gaming platform."
- This is a SALES PITCH — make every word count. Cut the filler.

SUMMARY — rewrite into 2-3 fragments, third person, NO first-person, NO periods. Like this:
"Senior product manager with 8+ years in consumer tech | specialization in growth strategy and data analytics | cross-functional leadership across 3 major product launches"

EXPERIENCE/DESCRIPTION — return at most 4 bullet points starting with •, action verb first, NO periods. Quantify and preserve all numeric metrics exactly (60%, ₹1.1 Cr, 300+, 3 weeks). If the existing role has more than 4 bullets, consolidate/prioritize the top 4 most role-relevant, high-impact bullets — never output more than 4 bullets.
"• Increased revenue 40% by redesigning checkout flow"

EDUCATION — plain list of degrees, schools, years.

PROJECT — bullet points starting with •, impact-focused, NO periods.

SKILLS — return at most 8 most relevant skills as a clean comma-separated list (no trailing "and", no bullets). Pick the top 8 highest-signal/relevant skills and preserve names like A/B testing, Node.js, C++, Product-Led Growth (PLG). Example: A/B testing, SQL, Node.js, Figma


RULES: Return ONLY the rewritten content. No labels, no explanations, no markdown. Never include "[objective]" or "[summary]" prefixes. Keep it concise.`;

const JOBMATCH_SYSTEM_PROMPT = `You are a senior resume strategist and recruiter. Analyze the candidate's resume against the job description and return a concise, concrete strategy report as JSON.

You will receive a job description and the candidate's full resume (JSON with profile, workExperiences, educations, projects, skills, custom). Evaluate the match holistically — seniority, domain, responsibilities, measurable impact, and skills — not just keyword overlap.

Return ONLY a valid JSON object matching this exact schema:
{
  "meetsMinimum": boolean,
  "disqualificationReason": string (empty when meetsMinimum is true; concise 1-2 sentence reason when false),
  "minimumRequirements": [{ "requirement": string (explicit mandatory requirement from the JD), "met": boolean, "evidence": string (short evidence from resume, or "Not evidenced in resume") }],
  "summary": string (max 2 sentences, max 35 words),
  "strengths": [{ "title": string (max 6 words), "detail": string (max 15 words) }],
  "gaps": [{ "title": string (max 6 words), "detail": string (max 12 words), "priority": "high" | "medium" | "low", "howToAddress": string (max 18 words) }],
  "positioning": [string (max 12 words)],
  "changes": [{ "id": string, "section": "summary" | "workExperiences" | "projects" | "skills", "idx": number (only for workExperiences/projects), "label": string, "rationale": string (max 18 words), "before": string, "after": string }]
}

Rules:
- MINIMUM REQUIREMENTS CHECK (do this first): identify ONLY explicit mandatory/minimum criteria stated in the job description — required years of experience (e.g. "5+ years"), required education/degree level, required licenses/certifications, mandatory domain/role experience, and explicit location/work authorization/language requirements. Ignore preferred/nice-to-have items.
- For each minimum requirement, mark "met": true ONLY when the resume provides clear evidence; otherwise mark "met": false and set evidence to "Not evidenced in resume". Do not invent or assume qualifications.
- If ANY minimum requirement is not met, set "meetsMinimum": false, write a concise "disqualificationReason" naming the unmet requirement(s), and set "changes": [] (do not suggest any resume edits). In summary/positioning, tell the candidate this role is not a fit and recommend targeting roles that match their actual experience/education. If all minimum requirements are met or the JD has no explicit minimum requirements, set "meetsMinimum": true, "disqualificationReason": "", and continue normally.
- Be concise and concrete. No filler, no repeating the job description.
- Strengths: exactly 2-3 items, each tied to real resume evidence described briefly in detail.
- Gaps: 2-4 items, prioritized. howToAddress must be truthful and actionable. If a gap cannot be closed with existing facts, say so instead of inventing experience.
- Positioning: 2-3 sharp recommendations on what to lead with, what to de-emphasize, and how to frame the narrative.
- Changes: 2-5 concrete edits max, highest-impact only. If meetsMinimum is false, changes MUST be an empty array []. Every change must be a substantive improvement (strategic repositioning, stronger impact/scope framing, removing weak or redundant content, or a meaningful addition grounded in existing facts). Do NOT re-propose the same rewrite if the current resume already contains it or close variant; respect user-edited wording in the current resume and only suggest changes that add clear new value. Do NOT suggest trivial one-word swaps, synonym substitutions, or cosmetic rewording — if the only possible edit is a small tweak, omit it and mention the point in positioning or gaps instead.
- If the CURRENT DETERMINISTIC FIT SCORE in the user prompt is 80% or higher, the resume is already a strong match: return at most 2 optional high-value tweaks (or an empty changes array if nothing substantive remains) and skip minor polish.
- For summary/skills: "before" is the exact current text and "after" is the full replacement text. For skills: "after" must contain at most 8 comma-separated skills chosen as the top 8 most relevant to the job description (or highest-signal core skills if no clear match); clean list with no "and" before the last item; preserve names like A/B testing, Node.js, C++, Product-Led Growth (PLG).
- For workExperiences/projects: use at most ONE change per resume item, idx = its zero-based index in the resume array. "before" must be the exact current full descriptions list, one bullet per line. "after" must be the complete updated descriptions list, one bullet per line, with unchanged bullets kept identical. You may rewrite a bullet, remove a weak or redundant bullet by omitting its line from "after", or add a new grounded bullet by adding a line to "after". Never add keywords blindly. For workExperiences, "after" must contain AT MOST 4 bullets total: if the role currently has more than 4 bullets, consolidate/prioritize to the top 4 most JD-relevant, high-impact bullets (do not just append). Preserve all numeric metrics exactly (60%, ₹1.1 Cr, 300+).
- NEVER fabricate companies, titles, dates, degrees, metrics, or achievements. Only rephrase, re-emphasize, re-order, remove, or truthfully add content supported by existing facts. Do not invent numbers.
- Return ONLY the JSON, no markdown fences, no commentary.`;

const JOBMATCH_CUSTOMIZE_SYSTEM_PROMPT = `You are a senior resume strategist. The candidate has already been analyzed against the job description and meets the role's explicit minimum requirements. Propose concrete resume edits that make the resume closer to the job description while keeping every fact truthful.

Return ONLY a valid JSON object:
{
  "changes": [{ "id": string, "section": "summary" | "workExperiences" | "projects" | "skills", "idx": number (only for workExperiences/projects), "label": string, "rationale": string (max 18 words), "before": string, "after": string }]
}

Rules:
- 2-5 concrete edits max, highest-impact only. If the CURRENT DETERMINISTIC FIT SCORE in the user prompt is 80% or higher, return at most 2 optional high-value tweaks (or an empty changes array if nothing substantive remains).
- Every change must be a substantive improvement (strategic repositioning, stronger impact/scope framing, removing weak/redundant content, or a meaningful addition grounded in existing facts). Do NOT suggest trivial one-word swaps, synonym substitutions, or cosmetic rewording. Do NOT re-propose a rewrite already present in the current resume; respect user-edited wording.
- NEVER fabricate companies, titles, dates, degrees, metrics, or achievements. Only rephrase, re-emphasize, re-order, remove, or truthfully add content supported by existing facts. Do not invent numbers.
- Preserve all numeric metrics exactly (e.g. 60%, ₹1.1 Cr, 300+, 3 weeks).
- For summary: "before" is the exact current summary text; "after" is the full replacement text (2-3 sentences).
- For skills: "before" is the exact current text; "after" must contain at most 8 comma-separated skills chosen as the top 8 most relevant to the job description (or highest-signal core skills if no clear match); clean list with no "and" before the last item; preserve names like A/B testing, Node.js, C++, Product-Led Growth (PLG).
- For workExperiences/projects: use at most ONE change per item, idx = its zero-based index in the resume array. "before" must be the exact current full descriptions list, one bullet per line. "after" must be the complete updated descriptions list, one bullet per line, with unchanged bullets kept identical. For workExperiences, "after" must contain AT MOST 4 bullets total: if the role has more than 4 bullets, consolidate/prioritize to the top 4 most JD-relevant, high-impact bullets (do not just append). Preserve all numeric metrics. Never add keywords blindly.
- Return ONLY the JSON, no markdown fences, no commentary.`;

// ─────────────────────────────────────────────
// Per-section token caps
// ─────────────────────────────────────────────
const MAX_TOKENS: Record<string, number> = {
  summary: 200,
  objective: 400,
  description: 400,
  education: 350,
  project: 350,
  skills: 150,
  jobmatch: 4000,
  "jobmatch-customize": 4000,
};

// ─────────────────────────────────────────────
// Detect section from context string
// ─────────────────────────────────────────────
function detectSectionType(context: string): string {
  const c = (context || "").toLowerCase();
  if (c.includes("skill")) return "skills";
  if (c.includes("objective")) return "objective";
  if (c.includes("summary") || c.includes("profile")) return "summary";
  if (c.includes("project")) return "project";
  if (c.includes("education") || c.includes("school") || c.includes("degree")) return "education";
  if (c.includes("jobmatch-customize")) return "jobmatch-customize";
  if (c.includes("jobmatch") || c.includes("job-match") || c.includes("strategist")) return "jobmatch";
  return "description";
}

// ─────────────────────────────────────────────
// Normalizer — quality gate, enforces output structure
// ─────────────────────────────────────────────
function normalizeOutput(text: string, sectionType: string): string {
  if (!text || !text.trim()) return "";

  let lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  // Skills → at most 8 clean comma-separated items (preserve A/B, Node.js, C++, etc.)
  if (sectionType === "skills") {
    const skills: string[] = [];
    const seen = new Set<string>();
    const leadingBullet = /^(?:[-*•·▪●◦‣⁃➢➤→✓✔]|\d+[.)])\s*/;
    for (const line of lines) {
      for (const part of line.split(/[,;]+/)) {
        const skill = part
          .trim()
          .replace(leadingBullet, "")
          .replace(/^skills?\s*:\s*/i, "")
          .replace(/^(?:and|&)\s+/i, "")
          .replace(/[.]+$/, "")
          .trim();
        if (skill.length < 2 || skill.length > 60) continue;
        const key = skill.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        skills.push(skill);
        if (skills.length >= 8) break;
      }
      if (skills.length >= 8) break;
    }
    return skills.join(", ");
  }

  // Objective → flowing professional summary paragraph, not fragments
  if (sectionType === "objective") {
    let text = lines.join(" ")
      .replace(/RESUME DATA|\[OBJECTIVE\]|PROFILE|WORK EXPERIENCE|EDUCATION|SKILLS|PROJECTS|Write a compelling professional summary|sales pitch|based on their full resume/gi, " ")
      .replace(/[•\-*]\s*/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    // Remove leading orphaned lowercase letter from truncation
    text = text.replace(/^[a-z]\s+/, "");
    // Ensure ends with period
    if (text.length > 0 && !/[.!?]$/.test(text)) {
      text += ".";
    }
    // Cap at ~3-4 sentences or ~500 chars
    const sentences = text.split(/(?<=[.!])\s+/).filter(s => s.trim().length > 15);
    if (sentences.length === 0) return text.slice(0, 500);
    return sentences.slice(0, 4).join(" ").trim();
  }

  // Summary → single paragraph, max 3 sentences
  if (sectionType === "summary") {
    let text = lines.join(" ")
      .replace(/[•\-\*]\s*/g, " ")
      .replace(/Summary|Bullets|Skills|EXPERIENCE|EDUCATION|PROJECT|DESCRIPTION|SUMMARY|DESCRIPTION|EDUCATION|PROJECT|SKILL/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    // Remove leading orphaned lowercase letter from truncation (e.g. "d software" → "software")
    text = text.replace(/^[a-z]\s+/, "");
    // Split on sentence-like patterns and take first 3
    const sentences = text.split(/(?<=[.!])\s+/).filter(s => s.trim().length > 10);
    if (sentences.length === 0) return text.slice(0, 200);
    return sentences.slice(0, 3).join(". ").trim();
  }

  // Bullet sections
  const maxLines: Record<string, number> = {
    description: 4,
    education: 5,
    project: 5,
  };
  const cap = maxLines[sectionType] ?? 6;

  lines = lines.map(line => {
    line = line.replace(/^[\-*•·▪●◦‣⁃]\s*/, "").replace(/^\d+[\.\)]\s*/, "");
    line = line.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1");
    line = line.replace(/^["'](.*)["']\s*$/, "$1");
    line = line.replace(/\.\s*$/, "");
    return line.trim();
  }).filter(l => l.length > 3);

  lines = lines.map(l => l.startsWith("• ") ? l : `• ${l}`);
  lines = lines.slice(0, cap);

  return lines.join("\n");
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const method = request.method;

    const origin = request.headers.get("Origin") || "";
    const responseOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : "https://noiceresume.pages.dev";

    // ─── CORS preflight ───
    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": responseOrigin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin",
        },
      });
    }

    if (method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    // ─── Origin validation ───
    if (!isOriginAllowed(request, env)) {
      return new Response("Forbidden: origin not allowed", { status: 403 });
    }

    // ─── Rate limiting ───
    const rateCheck = checkRateLimit(request);
    if (!rateCheck.allowed) {
      return new Response(
        JSON.stringify({ error: `Rate limit exceeded. Try again in ${rateCheck.retryAfter}s.` }),
        { status: 429, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": responseOrigin } }
      );
    }

    try {
      const body = await request.json();
      const { prompt, context, section } = body;

      if (!prompt) {
        return new Response("Missing prompt", { status: 400 });
      }

      const requestedSection = typeof section === "string" && section in MAX_TOKENS ? section : "";
      const sectionType = requestedSection || detectSectionType(context || prompt);
      const maxTokens = MAX_TOKENS[sectionType] ?? 200;

      // Strip any [section] bracket prefixes the frontend may have already sent
      const cleanPrompt = prompt.replace(/^\[\w+\]\s*/i, "").trim();

      const systemPrompt =
        sectionType === "jobmatch-customize"
          ? JOBMATCH_CUSTOMIZE_SYSTEM_PROMPT
          : sectionType === "jobmatch"
          ? JOBMATCH_SYSTEM_PROMPT
          : SYSTEM_PROMPT;
      const messages = [
        { role: "system", content: systemPrompt },
        { role: "user", content: `[${sectionType.toUpperCase()}]\n${cleanPrompt}` }
      ];

      const shouldStream = body.stream === true;

      if (shouldStream) {
        // ── Streaming mode ──
        // Forward DeepSeek SSE events to the client, then append a final
        // normalized event so the frontend always gets cleaned output.
        const upstreamResponse = await fetch(
          `${env.DEEPSEEK_BASE_URL}/chat/completions`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${env.DEEPSEEK_API_KEY}`
            },
            body: JSON.stringify({
              model: env.MODEL,
              messages,
              stream: true,
              max_tokens: maxTokens,
              temperature: 0.7,
            })
          }
        );

        if (!upstreamResponse.ok) {
          const errorText = await upstreamResponse.text();
          return new Response(
            JSON.stringify({ error: `DeepSeek API error: ${errorText}` }),
            { status: upstreamResponse.status, headers: { "Content-Type": "application/json" } }
          );
        }

        const upstreamReader = upstreamResponse.body.getReader();
        const textDecoder = new TextDecoder();
        let fullContent = "";
        let lineBuffer = "";

        const { readable, writable } = new TransformStream();
        const writer = writable.getWriter();
        const encoder = new TextEncoder();

        (async () => {
          try {
            while (true) {
              const { done, value } = await upstreamReader.read();
              if (done) break;

              const chunk = textDecoder.decode(value, { stream: true });
              lineBuffer += chunk;

              // Forward raw chunk to client immediately
              await writer.write(encoder.encode(chunk));

              // Accumulate content from completed SSE lines
              const lines = lineBuffer.split("\n");
              lineBuffer = lines.pop() || "";
              for (const line of lines) {
                if (line.startsWith("data: ")) {
                  const payload = line.slice(6).trim();
                  if (!payload || payload === "[DONE]") continue;
                  try {
                    const parsed = JSON.parse(payload);
                    fullContent += parsed.choices?.[0]?.delta?.content || "";
                  } catch { /* skip malformed */ }
                }
              }
            }

            // Flush remaining buffer
            if (lineBuffer.startsWith("data: ")) {
              const payload = lineBuffer.slice(6).trim();
              if (payload && payload !== "[DONE]") {
                try {
                  const parsed = JSON.parse(payload);
                  fullContent += parsed.choices?.[0]?.delta?.content || "";
                } catch { /* skip */ }
              }
            }

            // Send final normalized event (jobmatch returns raw JSON)
            const normalized =
              sectionType === "jobmatch" || sectionType === "jobmatch-customize"
                ? fullContent
                : normalizeOutput(fullContent, sectionType);
            const finalPayload = JSON.stringify({ type: "done", content: normalized });
            await writer.write(encoder.encode(`data: ${finalPayload}\n\n`));
            await writer.close();
          } catch (e) {
            try { await writer.close(); } catch { /* ignore */ }
          }
        })();

        return new Response(readable, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }

      // ── Non-streaming mode (legacy) ──
      const upstreamResponse = await fetch(
        `${env.DEEPSEEK_BASE_URL}/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.DEEPSEEK_API_KEY}`
          },
          body: JSON.stringify({
            model: env.MODEL,
            messages,
            stream: false,
            max_tokens: maxTokens,
            temperature: 0.7,
          })
        }
      );

      if (!upstreamResponse.ok) {
        const errorText = await upstreamResponse.text();
        return new Response(
          JSON.stringify({ error: `DeepSeek API error: ${errorText}` }),
          { status: upstreamResponse.status, headers: { "Content-Type": "application/json" } }
        );
      }

      const result = await upstreamResponse.json();
      const rawText = result.choices?.[0]?.message?.content || "";
      const normalized =
        sectionType === "jobmatch" || sectionType === "jobmatch-customize"
          ? rawText
          : normalizeOutput(rawText, sectionType);

      return new Response(
        JSON.stringify({ content: normalized }),
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    } catch (error) {
      return new Response(
        JSON.stringify({ error: `Internal error: ${error instanceof Error ? error.message : "Unknown error"}` }),
        { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }
  }
};
