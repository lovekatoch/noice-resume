import type { Resume } from "lib/redux/types";
import type { MinimumRequirement } from "lib/jd-tailor/strategist";
import { getResumeText } from "lib/jd-tailor/score";

interface JdClause {
  text: string;
  preferred: boolean;
}

const PREFERRED_RE =
  /\bprefer(?:red|s|ence)?\b|\bnice to have\b|\ba plus\b|\bplus\b|\bbonus\b|\bgood to have\b|\bdesirable\b/i;
const MANDATORY_CUE_RE =
  /\b(?:must|required|requires|require|minimum|at least|need(?:ed)?|mandatory)\b/i;

const splitJdClauses = (jdText: string): JdClause[] => {
  const lines = jdText
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const clauses: JdClause[] = [];
  let preferredSection = false;

  for (const rawLine of lines) {
    const cleaned = rawLine
      .replace(/^[\s•▪●◦‣⁃\-*]+/, "")
      .trim();
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();

    const isHeading =
      cleaned.length < 80 &&
      cleaned.split(/\s+/).length <= 8 &&
      !/[.!?]$/.test(cleaned);
    if (isHeading) {
      if (/\b(?:preferred|nice to have|bonus|good to have)\b/.test(lower)) {
        preferredSection = true;
        continue;
      }
      if (
        /\b(?:requirements|qualifications|must have|minimum|basic qualifications|what you need)\b/.test(
          lower
        ) &&
        !/\bpreferred\b/.test(lower)
      ) {
        preferredSection = false;
        continue;
      }
    }

    const sentences = cleaned
      .split(/(?<=[.!?])\s+(?=[A-Z0-9])|;\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const sentence of sentences) {
      const sLower = sentence.toLowerCase();
      const inlinePreferred =
        PREFERRED_RE.test(sentence) &&
        !MANDATORY_CUE_RE.test(sentence) &&
        !/\d{1,2}\s*(?:[-–—]|to)?\s*\d{0,2}\s*\+?\s*(?:years?|yrs?)/i.test(
          sentence
        );
      clauses.push({
        text: sentence.replace(/^[\s•▪●◦‣⁃\-*]+/, "").trim(),
        preferred: preferredSection || inlinePreferred,
      });
    }
  }
  return clauses;
};

interface YearsRequirement {
  minYears: number;
  domainTokens: string[];
  label: string;
}

const DOMAIN_STOP_WORDS = new Set([
  "of",
  "in",
  "for",
  "with",
  "and",
  "or",
  "the",
  "a",
  "an",
  "experience",
  "years",
  "year",
  "yrs",
  "strong",
  "proven",
  "demonstrated",
  "minimum",
  "least",
  "work",
  "working",
  "hands",
  "on",
  "related",
  "relevant",
  "role",
  "position",
]);

const parseYearsRequirement = (clause: string): YearsRequirement | null => {
  const lower = clause.toLowerCase();
  const range = lower.match(
    /(\d{1,2})\s*(?:[-–—]|\bto\b)\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)/
  );
  const single = lower.match(
    /(?:at least|minimum(?: of)?|min\.?|over|more than)?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)/
  );
  let minYears = 0;
  let matchEnd = 0;
  if (range) {
    minYears = parseInt(range[1], 10);
    matchEnd = (range.index ?? 0) + range[0].length;
  } else if (single) {
    minYears = parseInt(single[1], 10);
    matchEnd = (single.index ?? 0) + single[0].length;
  }
  if (!minYears || minYears <= 0 || minYears > 50) return null;

  let rest = clause.slice(matchEnd).trim();
  rest = rest.replace(/^(?:experience\s*)?(?:in|of|within|with|for)?\s*/i, "");
  const domainMatch = rest.match(/^([A-Za-z][A-Za-z /&+-]{2,60}?)(?=\s+experience\b|[.,;()]|$)/i);
  const domainText = domainMatch ? domainMatch[1] : "";
  const domainTokens = domainText
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !DOMAIN_STOP_WORDS.has(w))
    .slice(0, 4);

  const matchedPhrase = (
    (range ? range[0] : single ? single[0] : "") || ""
  )
    .replace(/\s+/g, " ")
    .trim();
  const experiencePart = domainTokens.length
    ? `of ${domainTokens.join(" ")} experience`
    : "of experience";
  const label = `${matchedPhrase} ${experiencePart}`.trim();

  return { minYears, domainTokens, label };
};

const MONTH_MAP: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

interface MonthPoint {
  year: number;
  month: number; // 1-12
}

const parseMonthPoint = (
  text: string,
  endOfPeriod: boolean,
  now: MonthPoint
): MonthPoint | null => {
  const t = text.trim();
  if (!t) return null;
  if (/\b(?:present|current|now)\b/i.test(t)) return now;

  let m = t.match(/(\d{1,2})\/(\d{4})/);
  if (m) {
    const month = Math.min(12, Math.max(1, parseInt(m[1], 10)));
    return { year: parseInt(m[2], 10), month };
  }
  m = t.match(/\b(\d{4})[-/](\d{1,2})\b/);
  if (m) {
    const month = Math.min(12, Math.max(1, parseInt(m[2], 10)));
    return { year: parseInt(m[1], 10), month };
  }
  m = t.match(/\b([A-Za-z]{3,9})\.?\s+'?(\d{2,4})\b/);
  if (m) {
    const key = m[1].slice(0, 3).toLowerCase();
    const month = MONTH_MAP[key];
    if (month) {
      let year = parseInt(m[2], 10);
      if (year < 100) year += 2000;
      return { year, month };
    }
  }
  m = t.match(/\b(\d{4})\b/);
  if (m) {
    return { year: parseInt(m[1], 10), month: endOfPeriod ? 12 : 1 };
  }
  return null;
};

const parseWorkDateRange = (
  dateText: string,
  now: MonthPoint
): { start: number; end: number } | null => {
  if (!dateText) return null;
  const normalized = dateText
    .replace(/[–—]/g, "-")
    .replace(/\bto\b/gi, "-");
  const parts = normalized.split(/\s*-\s*/).filter(Boolean);
  if (parts.length < 2) return null;
  const start = parseMonthPoint(parts[0], false, now);
  const end = parseMonthPoint(parts[parts.length - 1], true, now);
  if (!start || !end) return null;
  const s = start.year * 12 + (start.month - 1);
  const e = end.year * 12 + (end.month - 1);
  if (e < s) return null;
  return { start: s, end: e };
};

const monthsCovered = (ranges: Array<{ start: number; end: number }>): number => {
  if (ranges.length === 0) return 0;
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  let total = 0;
  let curStart = sorted[0].start;
  let curEnd = sorted[0].end;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start <= curEnd + 1) {
      curEnd = Math.max(curEnd, sorted[i].end);
    } else {
      total += curEnd - curStart + 1;
      curStart = sorted[i].start;
      curEnd = sorted[i].end;
    }
  }
  total += curEnd - curStart + 1;
  return total;
};

const estimateRelevantMonths = (
  resume: Resume,
  domainTokens: string[],
  now: MonthPoint
): { months: number; dated: boolean } => {
  const datedRoles = (resume.workExperiences || [])
    .map((we) => ({
      range: parseWorkDateRange(we.date || "", now),
      text: `${we.jobTitle || ""} ${we.company || ""} ${(we.descriptions || []).join(" ")}`.toLowerCase(),
    }))
    .filter((role): role is { range: { start: number; end: number }; text: string } =>
      Boolean(role.range)
    );
  if (datedRoles.length === 0) return { months: 0, dated: false };

  const relevant =
    domainTokens.length > 0
      ? datedRoles.filter((role) =>
          domainTokens.some((token) => role.text.includes(token))
        )
      : datedRoles;
  return {
    months: monthsCovered(relevant.map((role) => role.range)),
    dated: true,
  };
};

const degreeLevelFromText = (text: string): { level: number; label: string } => {
  if (/\b(?:ph\.?\s?d\.?|doctorate|doctoral)\b/i.test(text)) {
    return { level: 3, label: "Doctorate" };
  }
  const hasMaster =
    /\bmaster(?:'s|s)?\s+(?:degree|of|in)\b/i.test(text) ||
    /\bmaster(?:'s|s)\b/i.test(text) ||
    /\bmaster\s+degree\b/i.test(text) ||
    /\bpostgraduate\b/i.test(text) ||
    /\bMBA\b/i.test(text) ||
    /\bPGDM\b|\bPGDBA\b|\bPGDBM\b/i.test(text) ||
    /\bM\.\s?Tech\b|\bM\.\s?Sc\b|\bM\.\s?S\.?\b/i.test(text);
  if (hasMaster) {
    return { level: 2, label: "Master's / postgraduate degree" };
  }
  const hasBachelor =
    /\bbachelor(?:'s|s)?\s+(?:degree|of|in)\b/i.test(text) ||
    /\bbachelor(?:'s|s)\b/i.test(text) ||
    /\bbachelor\s+degree\b/i.test(text) ||
    /\bundergraduate\s+degree\b/i.test(text) ||
    /\bB\.\s?Tech\b|\bB\.\s?Sc\b|\bB\.\s?S\.?\b/i.test(text) ||
    /\bb\.e\.?\b/i.test(text) ||
    /\bBE\b/.test(text);
  if (hasBachelor) {
    return { level: 1, label: "Bachelor's degree" };
  }
  return { level: 0, label: "Degree" };
};

const getCandidateEducation = (
  resume: Resume
): { level: number; text: string; evidence: string } => {
  let best = { level: 0, text: "", evidence: "" };
  for (const education of resume.educations || []) {
    const text = `${education.degree || ""} ${education.school || ""} ${(education.descriptions || []).join(" ")}`;
    const level = degreeLevelFromText(text).level;
    if (level > best.level) {
      best = {
        level,
        text: text.toLowerCase(),
        evidence: education.degree || education.school || "Degree evidenced in resume",
      };
    }
  }
  return best;
};

const CREDENTIAL_PATTERNS: Array<{ name: string; re: RegExp }> = [
  { name: "MD", re: /\bmd\b/i },
  { name: "DEA", re: /\bdea\b/i },
  { name: "RN", re: /\brn\b/i },
  { name: "PMP", re: /\bpmp\b/i },
  { name: "CPA", re: /\bcpa\b/i },
  { name: "CFA", re: /\bcfa\b/i },
  { name: "CISSP", re: /\bcissp\b/i },
  { name: "CISA", re: /\bcisa\b/i },
  { name: "SHRM", re: /\bshrm\b/i },
  { name: "Six Sigma", re: /\bsix\s+sigma\b/i },
  { name: "ITIL", re: /\bitil\b/i },
  { name: "CSM", re: /\bcsm\b/i },
  { name: "CSPO", re: /\bcspo\b/i },
  { name: "AWS Certification", re: /\baws\s+certif/i },
  { name: "Board certified", re: /\bboard[\s-]?certified\b/i },
  { name: "Medical license", re: /\bmedical\s+licen[cs]e\b/i },
];

const CREDENTIAL_CUE_RE =
  /\b(?:must|required|requires|require|need(?:ed)?|licen[cs]e|licensed|certif(?:ied|ication)?|credential|registration|mandatory)\b/i;

const normalizeRequirementText = (text: string): string =>
  text.replace(/\s+/g, " ").trim().slice(0, 180);

export interface MinimumRequirementsResult {
  meetsMinimum: boolean;
  disqualificationReason: string;
  minimumRequirements: MinimumRequirement[];
}

export function evaluateMinimumRequirements(
  resume: Resume,
  jdText: string
): MinimumRequirementsResult {
  const resumeText = getResumeText(resume);
  const nowDate = new Date();
  const now: MonthPoint = {
    year: nowDate.getFullYear(),
    month: nowDate.getMonth() + 1,
  };
  const candidateEducation = getCandidateEducation(resume);
  const requirements: MinimumRequirement[] = [];
  const seen = new Set<string>();

  for (const clause of splitJdClauses(jdText)) {
    if (clause.preferred) continue;
    const text = normalizeRequirementText(clause.text);
    if (!text) continue;

    // 1) Years of experience
    const years = parseYearsRequirement(clause.text);
    if (years) {
      const { months, dated } = estimateRelevantMonths(
        resume,
        years.domainTokens,
        now
      );
      const requiredMonths = years.minYears * 12;
      const tolerance = 3;
      const met = dated ? months >= requiredMonths - tolerance : true;
      const yearsFound = Math.round((months / 12) * 10) / 10;
      const requirement: MinimumRequirement = {
        requirement: years.label,
        met,
        evidence: dated
          ? met
            ? `${yearsFound} yrs relevant experience evidenced`
            : `Only ~${yearsFound} yrs matching this requirement found`
          : "Experience dates not available to verify",
      };
      if (!seen.has(years.label.toLowerCase())) {
        seen.add(years.label.toLowerCase());
        requirements.push(requirement);
      }
      continue;
    }

    // 2) Education / degree requirements
    const degree = degreeLevelFromText(clause.text);
    if (degree.level > 0) {
      const requiresSpecificBTech =
        /\bb\.\s?tech\b|\bb\.e\.?\b/i.test(clause.text) &&
        !/\bor\s+equivalent\b/i.test(clause.text);
      let met = candidateEducation.level >= degree.level;
      if (requiresSpecificBTech) {
        met = /\bb\.\s?tech\b|\bb\.e\.?\b/i.test(candidateEducation.text);
      }
      const degreeLabel = requiresSpecificBTech
        ? "B.Tech/B.E degree"
        : degree.label;
      const requirement: MinimumRequirement = {
        requirement: `${degreeLabel} required`,
        met,
        evidence: met
          ? candidateEducation.evidence || "Degree evidenced in resume"
          : candidateEducation.level > 0
          ? `${candidateEducation.evidence} found, but this requirement is not met`
          : "Not evidenced in resume",
      };
      if (!seen.has(requirement.requirement.toLowerCase())) {
        seen.add(requirement.requirement.toLowerCase());
        requirements.push(requirement);
      }
      continue;
    }

    // 3) Licenses / certifications
    if (CREDENTIAL_CUE_RE.test(clause.text)) {
      const matched = CREDENTIAL_PATTERNS.filter((cred) => cred.re.test(clause.text));
      if (matched.length > 0) {
        const missing = matched.filter((cred) => !cred.re.test(resumeText));
        const met = missing.length === 0;
        const credentialLabel = `${matched
          .map((c) => c.name)
          .join(", ")} required`;
        const requirement: MinimumRequirement = {
          requirement: credentialLabel,
          met,
          evidence: met
            ? `Evidenced in resume (${matched.map((c) => c.name).join(", ")})`
            : `Missing: ${missing.map((c) => c.name).join(", ")}`,
        };
        if (!seen.has(credentialLabel.toLowerCase())) {
          seen.add(credentialLabel.toLowerCase());
          requirements.push(requirement);
        }
      }
    }
  }

  const unmet = requirements.filter((req) => !req.met);
  const meetsMinimum = unmet.length === 0;
  const disqualificationReason = meetsMinimum
    ? ""
    : `Your resume doesn't evidence the role's minimum requirements: ${unmet
        .map((req) => req.requirement)
        .join("; ")}.`;

  return { meetsMinimum, disqualificationReason, minimumRequirements: requirements };
}
