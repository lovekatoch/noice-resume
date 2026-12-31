import { isTrivialChange } from "lib/jd-tailor/diff";
import {
  MAX_SKILLS,
  MAX_WORK_BULLETS,
  normalizeBulletList,
  normalizeSkillsList,
} from "lib/jd-tailor/limits";

/**
 * JobMatch AI — "resume strategist" response types and parser.
 * The heavy lifting is done by the AI worker; this module validates and
 * normalizes its JSON so the UI can render it safely.
 */

export type GapPriority = "high" | "medium" | "low";

export type ChangeSection =
  | "summary"
  | "workExperiences"
  | "projects"
  | "skills";

export interface StrategistStrength {
  title: string;
  detail: string;
  evidence?: string;
}

export interface StrategistGap {
  title: string;
  detail: string;
  priority: GapPriority;
  howToAddress: string;
}

export interface StrategistChange {
  id: string;
  section: ChangeSection;
  idx?: number;
  label: string;
  rationale: string;
  before: string;
  after: string;
}

export interface MinimumRequirement {
  requirement: string;
  met: boolean;
  evidence?: string;
}

export interface StrategistResult {
  meetsMinimum: boolean;
  disqualificationReason: string;
  minimumRequirements: MinimumRequirement[];
  summary: string;
  strengths: StrategistStrength[];
  gaps: StrategistGap[];
  positioning: string[];
  changes: StrategistChange[];
}

const CHANGE_SECTIONS: ChangeSection[] = [
  "summary",
  "workExperiences",
  "projects",
  "skills",
];

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    const s = str(value);
    if (s) return s;
  }
  return "";
}

function extractJsonObject(content: string): unknown | null {
  if (!content) return null;
  let jsonStr = content.trim();
  jsonStr = jsonStr
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();
  try {
    return JSON.parse(jsonStr);
  } catch {
    const first = jsonStr.indexOf("{");
    const last = jsonStr.lastIndexOf("}");
    if (first === -1 || last <= first) return null;
    try {
      return JSON.parse(jsonStr.slice(first, last + 1));
    } catch {
      return null;
    }
  }
}

function normalizePriority(value: unknown): GapPriority {
  const p = str(value).toLowerCase();
  if (p === "high" || p === "medium" || p === "low") return p;
  return "medium";
}

export function parseStrategistResponse(
  content: string
): StrategistResult | null {
  const raw = extractJsonObject(content);
  const obj = asRecord(raw);
  if (!obj) return null;

  const summary = firstString(obj.summary, obj.assessment);

  // Minimum requirement eligibility check
  const minimumRequirements: MinimumRequirement[] = [];
  const rawMinimum =
    obj.minimumRequirements ?? obj.minimum_requirements ?? obj.hardRequirements;
  if (Array.isArray(rawMinimum)) {
    for (const item of rawMinimum.slice(0, 6)) {
      if (typeof item === "string") {
        const requirement = item.trim();
        if (requirement) {
          minimumRequirements.push({
            requirement,
            met: false,
            evidence: "Not evidenced in resume",
          });
        }
        continue;
      }
      const rec = asRecord(item);
      if (!rec) continue;
      const requirement = firstString(
        rec.requirement,
        rec.title,
        rec.criterion,
        rec.name
      );
      if (!requirement) continue;
      const rawMet = rec.met ?? rec.satisfied ?? rec.passed;
      const met = rawMet === true || rawMet === "true";
      const evidence = firstString(rec.evidence, rec.reason, rec.note);
      minimumRequirements.push({
        requirement,
        met,
        ...(evidence ? { evidence } : {}),
      });
    }
  }
  const explicitMeets =
    obj.meetsMinimum ?? obj.meets_minimum ?? obj.eligible;
  let meetsMinimum = explicitMeets === false ? false : true;
  if (minimumRequirements.some((r) => !r.met)) meetsMinimum = false;
  const disqualificationReason = meetsMinimum
    ? ""
    : firstString(
        obj.disqualificationReason,
        obj.disqualification_reason,
        obj.reason
      ) ||
      `Minimum requirement not met: ${
        minimumRequirements.find((r) => !r.met)?.requirement ||
        "your background does not match the role's required criteria"
      }.`;

  // strengths
  const strengths: StrategistStrength[] = [];
  if (Array.isArray(obj.strengths)) {
    for (const item of obj.strengths) {
      if (typeof item === "string") {
        const title = item.trim();
        if (title) strengths.push({ title, detail: "" });
        continue;
      }
      const rec = asRecord(item);
      if (!rec) continue;
      const title = firstString(rec.title, rec.name);
      const detail = firstString(rec.detail, rec.description);
      const evidence = firstString(rec.evidence);
      if (!title && !detail) continue;
      strengths.push({
        title: title || detail,
        detail: detail || title,
        ...(evidence ? { evidence } : {}),
      });
    }
  }

  // gaps
  const gaps: StrategistGap[] = [];
  if (Array.isArray(obj.gaps)) {
    for (const item of obj.gaps) {
      if (typeof item === "string") {
        const title = item.trim();
        if (title) {
          gaps.push({
            title,
            detail: "",
            priority: "medium",
            howToAddress: "",
          });
        }
        continue;
      }
      const rec = asRecord(item);
      if (!rec) continue;
      const title = firstString(rec.title, rec.gap, rec.requirement);
      const detail = firstString(rec.detail, rec.description, rec.why);
      if (!title && !detail) continue;
      gaps.push({
        title: title || detail,
        detail: detail || title,
        priority: normalizePriority(rec.priority),
        howToAddress: firstString(
          rec.howToAddress,
          rec.how_to_address,
          rec.advice,
          rec.action
        ),
      });
    }
  }

  // positioning
  const positioning: string[] = [];
  const rawPositioning = obj.positioning;
  if (Array.isArray(rawPositioning)) {
    for (const item of rawPositioning) {
      if (typeof item === "string" && item.trim()) {
        positioning.push(item.trim());
      } else {
        const rec = asRecord(item);
        if (rec) {
          const text = firstString(rec.text, rec.point, rec.detail);
          if (text) positioning.push(text);
        }
      }
    }
  } else if (typeof rawPositioning === "string") {
    for (const line of rawPositioning.split(/\n+/)) {
      const trimmed = line.replace(/^[-•*]\s*/, "").trim();
      if (trimmed) positioning.push(trimmed);
    }
  }

  // changes
  const changes: StrategistChange[] = [];
  const seenIds = new Set<string>();
  const seenTargets = new Set<string>();
  if (Array.isArray(obj.changes)) {
    obj.changes.forEach((item, index) => {
      const rec = asRecord(item);
      if (!rec) return;
      const section = str(rec.section) as ChangeSection;
      if (!CHANGE_SECTIONS.includes(section)) return;

      let idx: number | undefined;
      if (section === "workExperiences" || section === "projects") {
        const n = Number(rec.idx ?? rec.index);
        if (!Number.isInteger(n) || n < 0) return;
        idx = n;
      }

      const before = str(rec.before);
      let after = firstString(rec.after, rec.rewritten, rec.suggestion);
      if (section === "skills") {
        after = normalizeSkillsList(after, MAX_SKILLS).join(", ");
      } else if (section === "workExperiences") {
        after = normalizeBulletList(after, MAX_WORK_BULLETS).join("\n");
      }
      if (!after || after === before) return;
      // Skip cosmetic one-word swaps / no-op tweaks
      if (isTrivialChange(before, after)) return;
      // Only one change per resume item (avoids conflicting apply order)
      const targetKey = `${section}-${idx ?? 0}`;
      if (seenTargets.has(targetKey)) return;
      seenTargets.add(targetKey);

      const label =
        str(rec.label) ||
        (section === "summary"
          ? "Professional summary"
          : section === "skills"
          ? "Skills"
          : section === "projects"
          ? `Project #${(idx ?? 0) + 1}`
          : `Work experience #${(idx ?? 0) + 1}`);

      let id = str(rec.id) || `${section}-${idx ?? 0}-${index}`;
      while (seenIds.has(id)) id = `${id}-${index}`;
      seenIds.add(id);

      changes.push({
        id,
        section,
        ...(idx !== undefined ? { idx } : {}),
        label,
        rationale: firstString(rec.rationale, rec.why, rec.reason),
        before,
        after,
      });
    });
  }

  // Keep the report compact even if the model is verbose.
  const PRIORITY_ORDER: Record<GapPriority, number> = {
    high: 0,
    medium: 1,
    low: 2,
  };
  const cappedStrengths = strengths.slice(0, 3);
  const cappedGaps = [...gaps]
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    .slice(0, 4);
  const cappedPositioning = positioning.slice(0, 3);
  const cappedChanges = meetsMinimum ? changes.slice(0, 5) : [];

  const hasAnything =
    summary ||
    !meetsMinimum ||
    minimumRequirements.length > 0 ||
    cappedStrengths.length > 0 ||
    cappedGaps.length > 0 ||
    cappedChanges.length > 0;
  if (!hasAnything) return null;

  return {
    meetsMinimum,
    disqualificationReason,
    minimumRequirements,
    summary,
    strengths: cappedStrengths,
    gaps: cappedGaps,
    positioning: cappedPositioning,
    changes: cappedChanges,
  };
}
