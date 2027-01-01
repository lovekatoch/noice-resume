/**
 * Deterministic JobMatch fit score.
 *
 * Computed purely from the resume + job description text so the same inputs
 * always produce the same score (no LLM randomness). The AI still provides the
 * qualitative strategist report and concrete change suggestions.
 */

import type { Resume } from "lib/redux/types";

const STOP_WORDS = new Set([
  "the", "and", "or", "but", "if", "then", "else", "when", "while", "where",
  "how", "all", "any", "both", "each", "few", "more", "most", "other", "some",
  "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too",
  "very", "can", "will", "just", "should", "now", "during", "before", "after",
  "above", "below", "between", "through", "once", "here", "there", "why",
  "this", "that", "with", "from", "into", "over", "under", "about", "have",
  "has", "had", "were", "was", "are", "is", "be", "been", "being", "you",
  "your", "our", "their", "they", "them", "we", "would", "could", "may",
  "might", "must", "role", "team", "work", "working", "experience", "years",
  "year", "skills", "skill", "ability", "abilities", "strong", "good", "great",
  "plus", "bonus", "required", "preferred", "requirements", "responsibilities",
  "candidate", "looking", "seeking", "join", "help", "across", "including",
  "within", "using", "build", "building", "develop", "developing", "manage",
  "managing", "support", "supporting", "drive", "driving", "ensure", "well",
  "company", "position", "opportunity", "benefits", "etc", "least", "one",
  "two", "three", "four", "five", "new", "also", "like", "make", "made",
]);

const COMMON_TERMS = [
  "react", "typescript", "javascript", "python", "java", "golang", "rust",
  "node.js", "express", "next.js", "vue", "angular", "svelte", "html", "css",
  "tailwind", "graphql", "rest api", "api", "oauth", "jwt", "aws", "azure",
  "gcp", "google cloud", "kubernetes", "docker", "ci/cd", "terraform",
  "ansible", "jenkins", "github actions", "circleci", "helm", "sql",
  "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "kafka",
  "rabbitmq", "dynamodb", "firebase", "supabase", "prisma", "grpc",
  "microservices", "linux", "unix", "bash", "agile", "scrum", "kanban",
  "jira", "confluence", "devops", "machine learning", "deep learning",
  "artificial intelligence", "llm", "nlp", "data science", "data engineering",
  "tensorflow", "pytorch", "pandas", "numpy", "spark", "hadoop", "airflow",
  "etl", "figma", "sketch", "photoshop", "webpack", "vite", "jest",
  "playwright", "cypress", "testing", "storybook", "redux", "zustand",
  "react query", "flutter", "react native", "swift", "kotlin", "ios",
  "android", "php", "laravel", "ruby", "rails", "wordpress", "shopify",
  "salesforce", "sap", "tableau", "power bi", "saas", "b2b", "b2c",
  "product management", "product strategy", "roadmap", "roadmapping",
  "stakeholder management", "user research", "a/b testing", "analytics",
  "monetization", "go-to-market", "gtm", "growth", "retention", "onboarding",
  "pricing", "sql analytics", "data analysis", "user acceptance testing",
  "uat", "customer success", "enterprise", "healthcare", "fintech", "gaming",
  "leadership", "cross-functional", "mentoring", "hiring", "budgeting",
  "forecasting", "compliance", "security", "privacy", "gdpr", "soc 2",
];

const ACTION_VERBS = new Set([
  "led", "built", "drove", "improved", "launched", "managed", "designed",
  "developed", "increased", "reduced", "delivered", "owned", "created",
  "optimized", "streamlined", "spearheaded", "architected", "implemented",
  "analyzed", "analysed", "negotiated", "coordinated", "partnered", "shipped",
  "scaled", "transformed", "established", "initiated", "executed", "grew",
  "generated", "cut", "accelerated", "automated", "migrated", "redesigned",
  "introduced", "achieved", "exceeded", "directed", "supervised", "mentored",
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countOccurrences(haystackLower: string, term: string): number {
  const escaped = escapeRegExp(term.toLowerCase());
  const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "gi");
  const matches = haystackLower.match(re);
  return matches ? matches.length : 0;
}

export interface JdTerm {
  term: string;
  weight: number;
}

export function extractJdTerms(jdText: string): JdTerm[] {
  if (!jdText || !jdText.trim()) return [];
  const lower = jdText.toLowerCase();
  const counts = new Map<string, number>();

  const add = (rawTerm: string, count?: number) => {
    const term = rawTerm
      .trim()
      .toLowerCase()
      .replace(/^[^a-z0-9]+/, "")
      .replace(/[^a-z0-9+#./-]+$/, "");
    if (term.length < 2 || term.length > 40) return;
    if (STOP_WORDS.has(term)) return;
    const n = count ?? countOccurrences(lower, term);
    if (n > 0) counts.set(term, Math.max(counts.get(term) ?? 0, n));
  };

  // Known domain/technology terms
  for (const term of COMMON_TERMS) {
    const escaped = escapeRegExp(term);
    const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    if (re.test(lower)) add(term);
  }

  // Capitalized multi-word phrases (e.g. "User Acceptance Testing")
  const phrases =
    jdText.match(
      /\b[A-Z][a-zA-Z0-9+#/-]*(?:\s+[A-Z][a-zA-Z0-9+#/-]*){1,2}\b/g
    ) || [];
  phrases.forEach((phrase) => add(phrase));

  // Repeated significant words
  const wordCounts = new Map<string, number>();
  (lower.match(/[a-z][a-z0-9+#./-]{3,}/g) || []).forEach((raw) => {
    const word = raw.replace(/[.,;:!?)]+$/g, "");
    if (STOP_WORDS.has(word)) return;
    wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
  });
  wordCounts.forEach((count, word) => {
    if (count >= 2) add(word, count);
  });

  return Array.from(counts.entries())
    .map(([term, count]) => ({
      term,
      weight: 1 + Math.log(1 + count),
    }))
    .sort((a, b) => b.weight - a.weight || a.term.localeCompare(b.term))
    .slice(0, 30);
}

function resumeHaystack(resume: Resume): string {
  const parts: string[] = [];
  parts.push(resume.profile?.summary || "");
  (resume.workExperiences || []).forEach((we) => {
    parts.push(we.jobTitle || "", we.company || "");
    (we.descriptions || []).forEach((d) => parts.push(d));
  });
  (resume.educations || []).forEach((e) => {
    parts.push(e.degree || "", e.school || "");
    (e.descriptions || []).forEach((d) => parts.push(d));
  });
  (resume.projects || []).forEach((p) => {
    parts.push(p.project || "");
    (p.descriptions || []).forEach((d) => parts.push(d));
  });
  (resume.skills?.descriptions || []).forEach((s) => parts.push(s));
  (resume.custom?.descriptions || []).forEach((s) => parts.push(s));
  return parts.filter(Boolean).join("\n").toLowerCase();
}

export function getResumeText(resume: Resume): string {
  return resumeHaystack(resume);
}

export interface JdTermMatch {
  matched: JdTerm[];
  missing: JdTerm[];
  total: number;
}

/** Local deterministic term coverage (used by the free local JobMatch analysis). */
export function analyzeJdTerms(resume: Resume, jdText: string): JdTermMatch {
  const terms = extractJdTerms(jdText);
  const haystack = resumeHaystack(resume);
  const matched: JdTerm[] = [];
  const missing: JdTerm[] = [];
  for (const term of terms) {
    if (countOccurrences(haystack, term.term) > 0) matched.push(term);
    else missing.push(term);
  }
  return { matched, missing, total: terms.length };
}

/** Which resume sections contain a given term (for compact local evidence). */
export function findTermSections(resume: Resume, term: string): string[] {
  const sections: Array<{ label: string; text: string }> = [
    { label: "summary", text: (resume.profile?.summary || "").toLowerCase() },
    {
      label: "experience",
      text: [
        ...(resume.workExperiences || []).flatMap((we) => [
          we.jobTitle || "",
          we.company || "",
          ...(we.descriptions || []),
        ]),
      ]
        .join(" ")
        .toLowerCase(),
    },
    {
      label: "projects",
      text: (resume.projects || [])
        .flatMap((p) => [p.project || "", ...(p.descriptions || [])])
        .join(" ")
        .toLowerCase(),
    },
    {
      label: "skills",
      text: (resume.skills?.descriptions || []).join(" ").toLowerCase(),
    },
    {
      label: "education",
      text: (resume.educations || [])
        .flatMap((e) => [e.school || "", e.degree || "", ...(e.descriptions || [])])
        .join(" ")
        .toLowerCase(),
    },
    {
      label: "custom",
      text: (resume.custom?.descriptions || []).join(" ").toLowerCase(),
    },
  ];
  const termLower = term.toLowerCase();
  return sections
    .filter((section) => section.text.includes(termLower))
    .map((section) => section.label);
}

export interface FitScoreResult {
  score: number;
  verdict: string;
  coverage: number;
  impact: number;
  completeness: number;
}

export function verdictForScore(score: number): string {
  if (score >= 80) return "Strong match";
  if (score >= 60) return "Competitive match";
  if (score >= 35) return "Stretch match";
  return "Low fit";
}

export function computeFitScore(resume: Resume, jdText: string): FitScoreResult {
  // 1. JD term coverage (70%)
  const terms = extractJdTerms(jdText);
  const haystack = resumeHaystack(resume);
  const totalWeight = terms.reduce((sum, t) => sum + t.weight, 0);
  const matchedWeight = terms.reduce(
    (sum, t) => (countOccurrences(haystack, t.term) > 0 ? sum + t.weight : sum),
    0
  );
  const coverage = totalWeight > 0 ? matchedWeight / totalWeight : 0;

  // 2. Impact quality of bullets (15%)
  const bullets = [
    ...(resume.workExperiences || []),
    ...(resume.projects || []),
  ].flatMap((item) => (item.descriptions || []).filter((d) => d.trim()));
  let impact = 0;
  if (bullets.length > 0) {
    const bulletScores = bullets.map((bullet) => {
      const hasMetric = /(\d|%|\$|₹)/.test(bullet);
      const firstWord = (bullet.match(/[A-Za-z]+/) || [""])[0].toLowerCase();
      const hasVerb = ACTION_VERBS.has(firstWord);
      return Math.min(1, (hasMetric ? 0.6 : 0) + (hasVerb ? 0.4 : 0));
    });
    impact =
      bulletScores.reduce((sum, s) => sum + s, 0) / bulletScores.length;
  }

  // 3. Resume completeness (15%)
  let completeness = 0;
  if ((resume.profile?.summary || "").trim().length >= 20) completeness += 0.25;
  if ((resume.skills?.descriptions || []).filter(Boolean).length >= 3) {
    completeness += 0.2;
  }
  const workBulletCount = (resume.workExperiences || []).reduce(
    (n, we) => n + (we.descriptions || []).filter(Boolean).length,
    0
  );
  if ((resume.workExperiences || []).length > 0 && workBulletCount >= 2) {
    completeness += 0.25;
  }
  if ((resume.educations || []).length > 0) completeness += 0.15;
  if (
    (resume.projects || []).length > 0 ||
    (resume.custom?.descriptions || []).length > 0
  ) {
    completeness += 0.15;
  }
  completeness = Math.min(1, completeness);

  const raw = 0.7 * coverage + 0.15 * impact + 0.15 * completeness;
  const score = Math.max(0, Math.min(100, Math.round(raw * 100)));

  return {
    score,
    verdict: verdictForScore(score),
    coverage,
    impact,
    completeness,
  };
}
