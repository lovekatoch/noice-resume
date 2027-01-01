/**
 * Shared AI suggestion limits for NoiceResume.
 * Skills: max 8 clean items. Work experience bullets: max 4 complete bullets.
 */

export const MAX_SKILLS = 8;
export const MAX_WORK_BULLETS = 4;

/** Cost guardrails: shared AI calls per browser session, and JobMatch runs. */
export const MAX_AI_SESSION_CALLS = 10;
export const MAX_JOBMATCH_SESSION_RUNS = 3;

const LEADING_BULLET_RE = /^(?:[-*•·▪●◦‣⁃➢➤→✓✔]|\d+[.)])\s*/;

function stripLeadingConjunction(value: string): string {
  return value.replace(/^(?:and|&)\s+/i, "").trim();
}

export function normalizeSkillsList(
  input: string | string[],
  max = MAX_SKILLS
): string[] {
  const raw = Array.isArray(input) ? input.join(",") : input || "";
  const parts = raw
    .split(/[,;\n]+/)
    .map((part) =>
      stripLeadingConjunction(
        part
          .trim()
          .replace(LEADING_BULLET_RE, "")
          .replace(/^skills?\s*:\s*/i, "")
          .replace(/[.]+$/, "")
      ).replace(/^["']|["']$/g, "")
    )
    .filter((part) => part.length > 1 && part.length <= 60);

  const seen = new Set<string>();
  const result: string[] = [];
  for (const skill of parts) {
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(skill);
    if (result.length >= max) break;
  }
  return result;
}

export function normalizeBulletList(
  input: string | string[],
  max = MAX_WORK_BULLETS
): string[] {
  const lines = Array.isArray(input)
    ? input
    : String(input || "").split(/\r?\n+/);
  const bullets: string[] = [];
  for (const rawLine of lines) {
    let line = rawLine.trim().replace(LEADING_BULLET_RE, "").trim();
    // Remove surrounding quotes but preserve metrics/symbols.
    line = line.replace(/^["'](.*)["']$/, "$1").trim();
    if (!line) continue;
    if (line.length < 2) continue;
    bullets.push(line);
    if (bullets.length >= max) break;
  }
  return bullets;
}
