/**
 * JobMatch AI — deterministic (browser-only, zero cost) JD keyword extraction
 * and resume comparison. Heuristic only: no API calls, no external dictionary
 * dependency beyond a curated common-tech list.
 */

export interface JdAnalysis {
  /** 0–100, percentage of extracted JD keywords found in the resume. */
  score: number;
  /** Keywords found somewhere in the resume, with the sections they appear in. */
  matched: { term: string; where: string[] }[];
  /** Keywords from the JD that do not appear in the resume. */
  missing: string[];
}

/** Sections of the resume that are searched. */
type ResumeSectionKey =
  | "summary"
  | "workExperiences"
  | "educations"
  | "projects"
  | "skills"
  | "custom";

interface ResumeLike {
  profile?: { summary?: string };
  workExperiences?: Array<{
    jobTitle?: string;
    company?: string;
    descriptions?: string[];
  }>;
  educations?: Array<{
    school?: string;
    degree?: string;
    descriptions?: string[];
  }>;
  projects?: Array<{ descriptions?: string[] }>;
  skills?: { descriptions?: string[] };
  custom?: { descriptions?: string[] };
}

const STOP_WORDS = new Set([
  "the", "and", "or", "but", "if", "then", "else", "when", "while",
  "where", "how", "all", "any", "both", "each", "few", "more",
  "most", "other", "some", "such", "no", "nor", "not", "only",
  "own", "same", "so", "than", "too", "very", "can", "will",
  "just", "should", "now", "during", "before", "after", "above",
  "below", "between", "through", "once", "here", "there", "why",
  "this", "that", "with", "from", "into", "over", "under", "about",
  "have", "has", "had", "were", "was", "are", "is", "be", "been",
  "being", "you", "your", "our", "their", "they", "them", "we",
  "will", "would", "could", "should", "may", "might", "must",
  "role", "team", "work", "working", "experience", "years", "year",
  "skills", "skill", "ability", "abilities", "strong", "good",
  "great", "plus", "bonus", "required", "preferred", "requirements",
]);

/** Common technology / business terms that make good keyword candidates. */
const COMMON_TERMS = new Set([
  "react", "typescript", "javascript", "python", "java", "go", "golang",
  "rust", "node", "node.js", "express", "next.js", "nestjs", "vue",
  "angular", "svelte", "html", "css", "sass", "tailwind", "graphql",
  "rest", "rest api", "api", "apis", "oauth", "jwt", "auth",
  "aws", "azure", "gcp", "google cloud", "kubernetes", "k8s", "docker",
  "ci/cd", "cicd", "terraform", "ansible", "jenkins", "gitlab",
  "github", "gitlab ci", "github actions", "circleci", "helm",
  "sql", "postgres", "postgresql", "mysql", "mongodb", "redis",
  "elasticsearch", "kafka", "rabbitmq", "dynamodb", "firebase",
  "supabase", "prisma", "graphql", "grpc", "microservices",
  "linux", "unix", "windows", "macos", "bash", "shell",
  "agile", "scrum", "kanban", "jira", "confluence", "devops",
  "machine learning", "deep learning", "artificial intelligence",
  "ai", "ml", "llm", "nlp", "data science", "data engineering",
  "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
  "spark", "hadoop", "airflow", "etl", "data pipeline",
  "figma", "sketch", "adobe xd", "photoshop", "illustrator",
  "webpack", "vite", "babel", "eslint", "prettier", "jest",
  "playwright", "cypress", "selenium", "testing", "unit testing",
  "storybook", "redux", "redux toolkit", "zustand", "react query",
  "flutter", "react native", "swift", "kotlin", "ios", "android",
  "c++", "c#", ".net", "php", "laravel", "ruby", "rails",
  "wordpress", "shopify", "salesforce", "sap", "tableau", "power bi",
]);

/**
 * Extract keyword candidates from a job description using heuristics:
 * - backticked / quoted terms
 * - capitalized phrases (2+ words)
 * - known common tech/business terms found anywhere in the text
 * - multi-word n-grams matching the common list
 * Excludes stop words and junk tokens.
 */
export function extractKeywords(jdText: string): string[] {
  if (!jdText || !jdText.trim()) return [];

  const text = jdText.trim();
  const results = new Set<string>();

  // 1. Backticked or quoted terms are always included.
  const specialTerms = text.match(/`([^`]+)`|"([^"]+)"/g) || [];
  specialTerms.forEach((raw) => {
    const term = raw.replace(/[`"]/g, "").trim().toLowerCase();
    if (term.length > 1 && term.length < 40) results.add(term);
  });

  // 2. Capitalized multi-word phrases anywhere in the text.
  const capitalPhrases = text.match(/\b[A-Z][a-zA-Z0-9+#/-]*(?:\s+[A-Z][a-zA-Z0-9+#/-]*){1,2}\b/g) || [];
  capitalPhrases.forEach((phrase) => {
    const term = phrase.trim().toLowerCase();
    if (term.length > 2 && term.split(" ").length <= 3) results.add(term);
  });

  // 3. Known terms (single or multi-word) appearing in the text.
  const lower = text.toLowerCase();
  COMMON_TERMS.forEach((term) => {
    if (term.length <= 3) {
      // short terms (ai, ml, go...) need word boundaries
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(^|\\W)${escaped}(\\W|$)`, "i");
      if (re.test(lower)) results.add(term);
    } else if (lower.includes(term)) {
      results.add(term);
    }
  });

  // 4. Generic frequent nouns: words 4+ chars that appear at least twice.
  const frequency = new Map<string, number>();
  const words = lower.match(/[a-z][a-z0-9+#./-]{3,}/g) || [];
  words.forEach((w) => {
    const clean = w.replace(/[.,;:!?)]+$/g, "");
    if (STOP_WORDS.has(clean)) return;
    frequency.set(clean, (frequency.get(clean) || 0) + 1);
  });
  frequency.forEach((count, word) => {
    if (count >= 2 && word.length >= 4) results.add(word);
  });

  return Array.from(results).sort();
}

function resumeSectionTexts(resume: ResumeLike): Record<ResumeSectionKey, string> {
  return {
    summary: resume.profile?.summary || "",
    workExperiences: (resume.workExperiences || [])
      .map(
        (we) =>
          [we.jobTitle || "", we.company || "", (we.descriptions || []).join(" ")]
            .join(" ")
            .trim()
      )
      .join(" "),
    educations: (resume.educations || [])
      .map((e) =>
        [e.degree || "", e.school || "", (e.descriptions || []).join(" ")]
          .join(" ")
          .trim()
      )
      .join(" "),
    projects: (resume.projects || [])
      .map((p) => (p.descriptions || []).join(" "))
      .join(" "),
    skills: (resume.skills?.descriptions || []).join(" "),
    custom: (resume.custom?.descriptions || []).join(" "),
  };
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Compare resume content against extracted JD keywords.
 * Pure, synchronous, and safe to call in render paths via useMemo.
 */
export function analyzeJdMatch(resume: ResumeLike, jdKeywords: string[]): JdAnalysis {
  const sections = resumeSectionTexts(resume);
  const matched: { term: string; where: string[] }[] = [];
  const missing: string[] = [];

  jdKeywords.forEach((keyword) => {
    const where: string[] = [];
    const escaped = escapeRegExp(keyword);
    // Word-boundary aware where possible; \b fails on punctuation like "ci/cd",
    // so fall back to a plain contains check for those.
    const isPlainWord = /^[a-z0-9 ]+$/i.test(keyword);
    const regex = new RegExp(
      isPlainWord ? `\\b${escaped}\\b` : escaped,
      "i"
    );
    (Object.keys(sections) as ResumeSectionKey[]).forEach((key) => {
      if (regex.test(sections[key])) where.push(key);
    });
    if (where.length > 0) {
      matched.push({ term: keyword, where });
    } else {
      missing.push(keyword);
    }
  });

  const total = jdKeywords.length;
  const score = total > 0 ? Math.round((matched.length / total) * 100) : 0;
  return { score, matched, missing };
}
