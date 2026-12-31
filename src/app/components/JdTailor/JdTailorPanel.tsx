"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import {
  selectResume,
  changeProfile,
  changeWorkExperiences,
  changeSkills,
} from "lib/redux/resumeSlice";
import { extractKeywords, analyzeJdMatch, type JdAnalysis } from "lib/jd-tailor";
import { MatchResults } from "components/JdTailor/MatchResults";
import { AiDiffReview } from "components/JdTailor/AiDiffReview";
import { SparklesIcon } from "@heroicons/react/24/outline";

const STORAGE_KEY_JD = "noiceresume_jd_text";
const STORAGE_KEY_RESUME_UPDATED = "noiceresume_resumeUpdated";
const AI_COUNT_KEY = "noiceresume_ai_count";

// Worker direct URL (static export has no API routes) — same as useAIPanel.
const WORKER_URL = "https://ai-enhance.lovekashyapkatoch.workers.dev";

interface AiSuggestion {
  section: "summary" | "workExperiences" | "skills";
  idx?: number;
  before: string;
  after: string;
  accepted?: boolean;
  rejected?: boolean;
}

const MatchResultsSkeleton = () => (
  <div
    className="flex animate-pulse flex-col gap-4"
    data-testid="jobmatch-skeleton"
    aria-hidden="true"
  >
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <div
          className="h-4 w-24 rounded"
          style={{ backgroundColor: "var(--surface-3)" }}
        />
        <div
          className="h-7 w-14 rounded"
          style={{ backgroundColor: "var(--surface-3)" }}
        />
      </div>
      <div
        className="h-2 w-full rounded-full"
        style={{ backgroundColor: "var(--surface-3)" }}
      />
    </div>
    <div>
      <div
        className="mb-1.5 h-3 w-20 rounded"
        style={{ backgroundColor: "var(--surface-3)" }}
      />
      <div className="flex flex-wrap gap-1.5">
        {[64, 92, 74, 84, 70, 96].map((width, i) => (
          <div
            key={i}
            className="h-6 rounded-full"
            style={{ width: `${width}px`, backgroundColor: "var(--surface-3)" }}
          />
        ))}
      </div>
    </div>
  </div>
);

const RewriteSkeleton = () => (
  <section
    className="builder-card rounded-[12px] border p-4"
    style={{
      backgroundColor: "var(--surface)",
      borderColor: "var(--border)",
    }}
    aria-busy="true"
    aria-label="Rewriting with AI"
    data-testid="jobmatch-rewrite-skeleton"
  >
    <div className="mb-3 flex items-center gap-2">
      <SparklesIcon
        className="h-4 w-4 animate-pulse"
        style={{ color: "var(--accent)" }}
        aria-hidden="true"
      />
      <span className="text-sm font-semibold" style={{ color: "var(--fg)" }}>
        Rewriting your resume…
      </span>
    </div>
    <div className="space-y-2.5 animate-pulse" aria-hidden="true">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="rounded-[10px] border p-3"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface-2)",
          }}
        >
          <div
            className="mb-2 h-3 w-24 rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
          <div
            className="mb-1.5 h-3 w-full rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
          <div
            className="h-3 w-3/4 rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
        </div>
      ))}
    </div>
  </section>
);

export const JdTailorPanel = () => {
  const resume = useAppSelector(selectResume);
  const dispatch = useAppDispatch();
  const [jdText, setJdText] = useState("");
  const [analysis, setAnalysis] = useState<JdAnalysis | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestion[] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedToSkills, setAddedToSkills] = useState<Set<string>>(new Set());
  const [resumeUpdatedAck, setResumeUpdatedAck] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to the skeleton / suggestions so sections are visible
  // (important on mobile where the JD box pushes them below the fold).
  useEffect(() => {
    if (!isRewriting && !(aiSuggestions && aiSuggestions.length > 0)) return;
    const timer = window.setTimeout(() => {
      suggestionsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isRewriting, aiSuggestions]);

  // Load persisted JD text + resume-updated acknowledgement on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY_JD);
      if (saved) setJdText(saved);
      const ack = sessionStorage.getItem(STORAGE_KEY_RESUME_UPDATED);
      if (ack === "true") setResumeUpdatedAck(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Persist JD text
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      sessionStorage.setItem(STORAGE_KEY_JD, jdText);
    } catch {
      // ignore storage errors
    }
  }, [jdText]);

  const handleResumeUpdated = useCallback(() => {
    setResumeUpdatedAck(true);
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(STORAGE_KEY_RESUME_UPDATED, "true");
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!jdText.trim()) {
      setError("Please paste a job description first.");
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setAiSuggestions(null);
    try {
      // Small delay so the loading state is visible (analysis is instant).
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      const keywords = extractKeywords(jdText);
      const result = analyzeJdMatch(resume, keywords);
      setAnalysis(result);
      setAddedToSkills(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  }, [jdText, resume]);

  const handleClear = useCallback(() => {
    setJdText("");
    setAnalysis(null);
    setAiSuggestions(null);
    setAddedToSkills(new Set());
    setError(null);
  }, []);

  const handleAddToSkills = useCallback(
    (term: string) => {
      const newAdded = new Set(addedToSkills);
      newAdded.add(term);
      setAddedToSkills(newAdded);

      const currentSkills = resume.skills.descriptions;
      const normalized = term.toLowerCase();
      const exists = currentSkills.some((s) => s.toLowerCase() === normalized);
      if (!exists) {
        dispatch(
          changeSkills({ field: "descriptions", value: [...currentSkills, term] })
        );
      }
      // Refresh the analysis so the keyword moves from Missing to Matched.
      if (analysis) {
        const refreshed = analyzeJdMatch(
          {
            ...resume,
            skills: {
              descriptions: exists ? currentSkills : [...currentSkills, term],
            },
          },
          [
            ...analysis.matched.map((m) => m.term),
            ...analysis.missing,
          ]
        );
        setAnalysis(refreshed);
      }
    },
    [addedToSkills, resume, analysis, dispatch]
  );

  // Build the tailor prompt sent to the DeepSeek worker
  const buildTailorPrompt = useCallback(() => {
    const resumeText = `
Profile:
Name: ${resume.profile.name || "(empty)"}
Summary: ${resume.profile.summary || "(empty)"}
Skills: ${resume.skills.descriptions.join(", ") || "(empty)"}

Experience:
${resume.workExperiences
  .map(
    (we, i) =>
      `${i + 1}. ${we.jobTitle || "Role"} at ${we.company || "Company"}: ${
        we.descriptions.join("; ") || "(no bullets)"
      }`
  )
  .join("\n")}

Education:
${resume.educations.map((e) => `${e.degree || ""} at ${e.school || ""}`).join("; ") || "(none)"}`;

    return `You are an expert resume tailor. Rewrite sections of the resume to match the job description while keeping every fact truthful.

JOB DESCRIPTION:
${jdText}

CURRENT RESUME:
${resumeText}

MATCHED KEYWORDS: ${analysis!.matched.map((m) => m.term).join(", ") || "none"}
MISSING KEYWORDS: ${analysis!.missing.join(", ") || "none"}

Return ONLY valid JSON:
{
  "summary": "rewritten professional summary (2-3 sentences)",
  "workExperiences": [
    { "idx": 0, "descriptions": ["bullet 1", "bullet 2"] }
  ],
  "skills": ["skill1", "skill2"]
}

RULES:
- Only rephrase existing facts, do not invent new companies, titles, dates, or achievements.
- Insert missing keywords only where they truthfully apply to the person's actual experience.
- Keep the same number of bullets per role.
- Return ONLY the JSON, no markdown fences, no explanation.`;
  }, [jdText, analysis, resume]);

  const parseTailorResponse = useCallback(
    (content: string): AiSuggestion[] | null => {
      try {
        let jsonStr = content.trim();
        // Strip markdown code fences if present
        jsonStr = jsonStr
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```\s*$/i, "")
          .trim();

        let parsed: {
          summary?: unknown;
          workExperiences?: unknown;
          skills?: unknown;
        };
        try {
          parsed = JSON.parse(jsonStr);
        } catch {
          // Fall back to the first {...} block (some models add prose around JSON)
          const first = jsonStr.indexOf("{");
          const last = jsonStr.lastIndexOf("}");
          if (first === -1 || last <= first) return null;
          parsed = JSON.parse(jsonStr.slice(first, last + 1));
        }

        const suggestions: AiSuggestion[] = [];

        if (parsed.summary && typeof parsed.summary === "string") {
          const rewrittenSummary = parsed.summary.trim();
          if (
            rewrittenSummary &&
            rewrittenSummary !== (resume.profile.summary || "").trim()
          ) {
            suggestions.push({
              section: "summary",
              before: resume.profile.summary,
              after: rewrittenSummary,
            });
          }
        }

        if (Array.isArray(parsed.workExperiences)) {
          parsed.workExperiences.forEach(
            (we: { idx?: unknown; descriptions?: unknown }) => {
              const idx = Number(we.idx);
              if (
                Number.isInteger(idx) &&
                idx >= 0 &&
                idx < resume.workExperiences.length
              ) {
                const original = resume.workExperiences[idx].descriptions.join("\n");
                const rewritten = Array.isArray(we.descriptions)
                  ? (we.descriptions as string[]).join("\n")
                  : typeof we.descriptions === "string"
                  ? we.descriptions
                  : "";
                if (original.trim() !== rewritten.trim() && rewritten.trim()) {
                  suggestions.push({
                    section: "workExperiences",
                    idx,
                    before: original,
                    after: rewritten,
                  });
                }
              }
            }
          );
        }

        let parsedSkills: string[] = [];
        if (Array.isArray(parsed.skills)) {
          parsedSkills = (parsed.skills as unknown[]).map(String);
        } else if (typeof parsed.skills === "string") {
          parsedSkills = parsed.skills.split(",").map((s) => s.trim()).filter(Boolean);
        }
        if (parsedSkills.length > 0) {
          const original = resume.skills.descriptions.join(", ");
          const rewritten = parsedSkills.join(", ");
          if (original.trim() !== rewritten.trim()) {
            suggestions.push({
              section: "skills",
              before: original,
              after: rewritten,
            });
          }
        }

        return suggestions.length > 0 ? suggestions : null;
      } catch {
        return null;
      }
    },
    [resume]
  );

  const handleRewriteWithAI = useCallback(async () => {
    if (!jdText.trim() || !analysis) {
      setError("Please analyze the match first.");
      return;
    }

    setIsRewriting(true);
    setError(null);
    setAiSuggestions(null);

    try {
      const response = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: buildTailorPrompt(),
          context: "job-tailor",
          section: "tailor",
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      const suggestions = parseTailorResponse(data.content);
      if (suggestions) {
        setAiSuggestions(suggestions);
      } else {
        throw new Error("No applicable changes suggested by AI.");
      }

      // Keep the shared AI usage counter in sync with useAIPanel
      if (typeof window !== "undefined") {
        try {
          const prev = parseInt(sessionStorage.getItem(AI_COUNT_KEY) || "0", 10);
          sessionStorage.setItem(AI_COUNT_KEY, String(prev + 1));
        } catch {
          // ignore storage errors
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI rewrite failed");
    } finally {
      setIsRewriting(false);
    }
  }, [jdText, analysis, buildTailorPrompt, parseTailorResponse]);

  const handleEditAfter = useCallback((idx: number, text: string) => {
    setAiSuggestions((prev) =>
      prev ? prev.map((s, i) => (i === idx ? { ...s, after: text } : s)) : null
    );
  }, []);

  const handleAcceptSuggestion = useCallback((idx: number) => {
    setAiSuggestions((prev) =>
      prev ? prev.map((s, i) => (i === idx ? { ...s, accepted: true } : s)) : null
    );
  }, []);

  const handleRejectSuggestion = useCallback((idx: number) => {
    setAiSuggestions((prev) =>
      prev ? prev.map((s, i) => (i === idx ? { ...s, rejected: true } : s)) : null
    );
  }, []);

  const handleApplyAccepted = useCallback(() => {
    const accepted = aiSuggestions?.filter((s) => s.accepted && !s.rejected) ?? [];
    accepted.forEach((s) => {
      if (s.section === "summary") {
        dispatch(changeProfile({ field: "summary", value: s.after }));
      } else if (s.section === "workExperiences") {
        const idx = s.idx ?? 0;
        const bullets = s.after
          .split("\n")
          .map((b) => b.trim())
          .filter(Boolean);
        dispatch(
          changeWorkExperiences({ idx, field: "descriptions", value: bullets })
        );
      } else if (s.section === "skills") {
        dispatch(
          changeSkills({
            field: "descriptions",
            value: s.after
              .split(",")
              .map((sk) => sk.trim())
              .filter(Boolean),
          })
        );
      }
    });
    setAiSuggestions(null);
  }, [aiSuggestions, dispatch]);

  const handleDiscardAll = useCallback(() => {
    setAiSuggestions(null);
  }, []);

  return (
    <div className="flex w-full flex-col gap-3" data-testid="jobmatch-panel">
      {/* Pre-flight alert */}
      {!resumeUpdatedAck && (
        <div
          className="builder-card rounded-[12px] border p-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
          role="alert"
        >
          <div className="flex items-start gap-3">
            <span
              className="text-base leading-none pt-0.5"
              style={{ color: "var(--warning)" }}
              aria-hidden="true"
            >
              ⚠
            </span>
            <div className="flex-1">
              <p
                className="text-sm font-semibold"
                style={{ color: "var(--fg)" }}
              >
                Make sure your resume is complete before running JobMatch
              </p>
              <ul
                className="mt-1 list-disc space-y-1 pl-5 text-sm"
                style={{ color: "var(--body)" }}
              >
                <li>Add all work experience with 3–5 bullets each</li>
                <li>Fill in your skills list</li>
                <li>Write a 2–3 line professional summary</li>
                <li>Include key projects &amp; education</li>
              </ul>
              <button
                type="button"
                onClick={handleResumeUpdated}
                className="mt-2.5 text-sm font-medium underline underline-offset-2 transition-colors"
                style={{ color: "var(--fg)" }}
              >
                My resume is updated
              </button>
            </div>
          </div>
        </div>
      )}

      {/* JD input */}
      <section
        className="builder-card rounded-[12px] border p-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2
          className="mb-3 flex items-center gap-2 text-base font-semibold"
          style={{ color: "var(--fg)" }}
        >
          <SparklesIcon
            className="h-4 w-4"
            style={{ color: "var(--accent)" }}
            aria-hidden="true"
          />
          JobMatch
        </h2>

        <textarea
          className="form-input h-[45vh] max-h-[560px] min-h-[200px] w-full resize-y p-2 text-sm outline-none placeholder:text-[var(--muted-subtle)] md:h-[240px] md:max-h-[240px] md:min-h-[240px]"
          rows={5}
          placeholder="Paste the job description…"
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          disabled={isAnalyzing || isRewriting}
        />

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing || isRewriting || !jdText.trim()}
            aria-busy={isAnalyzing}
            className="cta-primary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isAnalyzing ? (
              <span className="inline-flex items-center justify-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Analyzing…
              </span>
            ) : (
              "Analyze match"
            )}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={isAnalyzing || isRewriting}
            className="cta-secondary rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear
          </button>
        </div>

        {error && (
          <p className="mt-2 text-sm" style={{ color: "var(--error)" }} role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Analysis loading skeleton */}
      {isAnalyzing && (
        <section
          className="builder-card rounded-[12px] border p-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
          aria-busy="true"
          aria-label="Analyzing match"
        >
          <MatchResultsSkeleton />
        </section>
      )}

      {/* Analysis results */}
      {analysis && (
        <section
          className="builder-card rounded-[12px] border p-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <MatchResults
            analysis={analysis}
            onAddToSkills={handleAddToSkills}
            addedTerms={addedToSkills}
          />
          <div
            className="mt-4 border-t pt-3"
            style={{ borderColor: "var(--border)" }}
          >
            <button
              type="button"
              onClick={handleRewriteWithAI}
              disabled={isRewriting || analysis.missing.length === 0}
              aria-busy={isRewriting}
              className="cta-primary w-full rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isRewriting ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Rewriting…
                </span>
              ) : analysis.missing.length > 0 ? (
                "✦ Rewrite with AI"
              ) : (
                "All keywords matched"
              )}
            </button>
          </div>
        </section>
      )}

      {/* AI rewrite skeleton / suggestions diff review */}
      <div
        ref={suggestionsRef}
        className="scroll-mt-32 md:scroll-mt-20"
      >
        {isRewriting && <RewriteSkeleton />}

      {!isRewriting && aiSuggestions && aiSuggestions.length > 0 && (
        <section
          className="builder-card rounded-[12px] border p-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <h3
            className="mb-1 text-base font-semibold"
            style={{ color: "var(--fg)" }}
          >
            AI rewrite suggestions
          </h3>
          <p className="mb-4 text-xs" style={{ color: "var(--muted-subtle)" }}>
            Review each change — only accepted edits are applied.
          </p>
          <div className="mb-4 space-y-3">
            {aiSuggestions.map((s, idx) => (
              <AiDiffReview
                key={`${s.section}-${idx}`}
                id={`${s.section}-${idx}`}
                section={s.section}
                before={s.before}
                after={s.after}
                onEditAfter={(text) => handleEditAfter(idx, text)}
                onAccept={() => handleAcceptSuggestion(idx)}
                onReject={() => handleRejectSuggestion(idx)}
                accepted={s.accepted ?? false}
                rejected={s.rejected ?? false}
              />
            ))}
          </div>

          <div
            className="flex gap-3 border-t pt-3"
            style={{ borderColor: "var(--border)" }}
          >
            <button
              type="button"
              onClick={handleApplyAccepted}
              disabled={!aiSuggestions.some((s) => s.accepted)}
              className="cta-primary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              Apply accepted ({aiSuggestions.filter((s) => s.accepted).length})
            </button>
            <button
              type="button"
              onClick={handleDiscardAll}
              className="cta-secondary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
            >
              Discard all
            </button>
          </div>
        </section>
      )}
      </div>
    </div>
  );
};
