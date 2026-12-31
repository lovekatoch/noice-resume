import type { ResumeWorkExperience } from "lib/redux/types";
import type {
  TextItem,
  FeatureSet,
  ResumeSectionToLines,
} from "lib/parse-resume-from-pdf/types";
import { getSectionLinesByKeywords } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/get-section-lines";
import {
  DATE_FEATURE_SETS,
  hasNumber,
  getHasText,
  isBold,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/common-features";
import { divideSectionIntoSubsections } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/subsections";
import { getTextWithHighestFeatureScore } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/feature-scoring-system";
import {
  getBulletPointsFromLines,
  getDescriptionsLineIdx,
  normalizeTextSpacing,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/bullet-points";

// prettier-ignore
const WORK_EXPERIENCE_KEYWORDS_LOWERCASE = ['work', 'experience', 'employment', 'history', 'job'];
// prettier-ignore
const JOB_TITLES = ['Accountant', 'Administrator', 'Advisor', 'Agent', 'Analyst', 'Apprentice', 'Architect', 'Assistant', 'Associate', 'Auditor', 'Bartender', 'Biologist', 'Bookkeeper', 'Buyer', 'Carpenter', 'Cashier', 'CEO', 'Clerk', 'Co-op', 'Co-Founder', 'Consultant', 'Coordinator', 'CTO', 'Developer', 'Designer', 'Director', 'Driver', 'Editor', 'Electrician', 'Engineer', 'Extern', 'Founder', 'Freelancer', 'Head', 'Intern', 'Janitor', 'Journalist', 'Laborer', 'Lawyer', 'Lead', 'Manager', 'Mechanic', 'Member', 'Nurse', 'Officer', 'Operator', 'Operation', 'Owner', 'Partner', 'Photographer', 'Planner', 'President', 'Principal', 'Producer', 'Programmer', 'Recruiter', 'Representative', 'Researcher', 'Sales', 'Scientist', 'Server', 'Specialist', 'Staff', 'Strategist', 'Supervisor', 'Teacher', 'Technician', 'Trader', 'Trainee', 'Treasurer', 'Tutor', 'Vice', 'VP', 'Volunteer', 'Webmaster', 'Worker', 'Executive'];

const cleanField = (text: string): string => {
  if (!text) return "";
  return normalizeTextSpacing(text)
    .replace(/\s*\(\s*continued\s*\)/i, " (continued)")
    .trim();
};

const cleanWord = (word: string): string =>
  word.replace(/^[^A-Za-z]+/, "").replace(/[^A-Za-z]+$/, "");

const JOB_TITLES_LOWER = new Set(JOB_TITLES.map((t) => t.toLowerCase()));

const hasJobTitleText = (text: string) =>
  text
    .split(/\s+/)
    .map((word) => cleanWord(word).toLowerCase())
    .some((word) => JOB_TITLES_LOWER.has(word));

const hasJobTitle = (item: TextItem) => hasJobTitleText(item.text);

const hasMoreThan5Words = (item: TextItem) => item.text.split(/\s/).length > 5;
const JOB_TITLE_FEATURE_SET: FeatureSet[] = [
  [hasJobTitle, 4],
  [hasNumber, -4],
  [hasMoreThan5Words, -2],
];

const isFragment = (text: string): boolean => {
  const t = text.trim();
  if (!t) return true;
  if (!/[A-Za-z]/.test(t)) return true; // numbers / punctuation only, e.g. "40%."
  if (/^\d+(\.\d+)?\s*%?\.?$/.test(t)) return true;
  if (/^[•⋅∙●○⦁\-–—*]\s*/.test(t)) return true;
  return false;
};

const ROLE_MODIFIERS = new Set([
  "product", "project", "program", "key", "accounts", "account", "senior",
  "junior", "lead", "staff", "principal", "associate", "assistant", "head",
  "growth", "marketing", "sales", "operations", "business", "data", "software",
  "engineering", "technical", "customer", "success", "finance", "hr", "people",
  "design", "content", "brand", "digital", "security", "cloud", "devops",
  "quality", "support", "client", "partner", "strategy", "product", "chief",
  "vice", "deputy", "regional", "global", "general",
]);

const extractTrailingRole = (
  text: string
): { prefix: string; role: string } | null => {
  const words = text.split(/\s+/).filter(Boolean);
  let titleIdx = -1;
  for (let i = words.length - 1; i >= 0; i--) {
    if (JOB_TITLES_LOWER.has(cleanWord(words[i]).toLowerCase())) {
      titleIdx = i;
      break;
    }
  }
  if (titleIdx === -1) return null;
  let start = titleIdx;
  // Include up to 2 preceding role modifiers ("Key Accounts Manager",
  // "Senior Product Manager", "Product Manager").
  while (
    start > 0 &&
    titleIdx - start < 2 &&
    ROLE_MODIFIERS.has(cleanWord(words[start - 1]).toLowerCase())
  ) {
    start--;
  }
  return {
    prefix: words.slice(0, start).join(" ").trim(),
    role: words.slice(start).join(" ").trim(),
  };
};

const splitCompanyAndTitle = (
  text: string
): { company: string; jobTitle: string } => {
  const t = cleanField(text);
  if (!t) return { company: "", jobTitle: "" };

  const looksLikeCompany = (text: string) =>
    /\b(?:ltd|limited|inc|llc|corp|corporation|technologies|technology|solutions|group|pvt|company|co)\.?\b/i.test(
      text
    );

  // "Company: Role"
  const colon = t.match(/^(.+?):\s*(.+)$/);
  if (colon) {
    const left = colon[1].trim();
    const right = colon[2].trim();
    if (hasJobTitleText(right)) return { company: left, jobTitle: right };
    if (hasJobTitleText(left)) {
      if (looksLikeCompany(right)) return { jobTitle: left, company: right };
      // Role titles often contain colons, e.g. "Senior Manager: Product & QA".
      return { company: "", jobTitle: t };
    }
  }

  // "Company at Role" / "Role at Company" / "Company - Role"
  const sep = t.match(/^(.+?)\s+(?:at|@|[-–—])\s+(.+)$/);
  if (sep) {
    const left = sep[1].trim();
    const right = sep[2].trim();
    if (hasJobTitleText(right)) return { company: left, jobTitle: right };
    if (hasJobTitleText(left)) {
      if (looksLikeCompany(right)) return { jobTitle: left, company: right };
      return { company: "", jobTitle: t };
    }
  }

  // Trailing role phrase: "GetMega Real Money Gaming Product Manager"
  const trailing = extractTrailingRole(t);
  if (trailing) {
    return { company: trailing.prefix, jobTitle: trailing.role };
  }

  return { company: t, jobTitle: "" };
};

export const extractWorkExperience = (sections: ResumeSectionToLines) => {
  const workExperiences: ResumeWorkExperience[] = [];
  const workExperiencesScores = [];
  const lines = getSectionLinesByKeywords(
    sections,
    WORK_EXPERIENCE_KEYWORDS_LOWERCASE
  );
  const subsections = divideSectionIntoSubsections(lines);
  let pendingHeaderLines: typeof lines = [];

  for (let si = 0; si < subsections.length; si++) {
    const subsectionLines = [...pendingHeaderLines, ...subsections[si]];
    pendingHeaderLines = [];
    const descriptionsLineIdx = getDescriptionsLineIdx(subsectionLines) ?? 2;

    const headerLines = subsectionLines.slice(0, descriptionsLineIdx);
    const subsectionInfoTextItems = headerLines.flat();
    const [dateRaw, dateScores] = getTextWithHighestFeatureScore(
      subsectionInfoTextItems,
      DATE_FEATURE_SETS
    );
    const [jobTitleRaw, jobTitleScores] = getTextWithHighestFeatureScore(
      subsectionInfoTextItems,
      JOB_TITLE_FEATURE_SET
    );
    const COMPANY_FEATURE_SET: FeatureSet[] = [
      [isBold, 2],
      [getHasText(dateRaw), -4],
      [getHasText(jobTitleRaw), -4],
    ];
    const [companyRaw, companyScores] = getTextWithHighestFeatureScore(
      subsectionInfoTextItems,
      COMPANY_FEATURE_SET,
      false
    );

    const date = cleanField(dateRaw);
    let company = cleanField(companyRaw);
    let jobTitle = cleanField(jobTitleRaw);

    // If the same text landed in both company and jobTitle (common when a PDF
    // merges "Company Role" into one line), split it back apart.
    if (
      company &&
      jobTitle &&
      (company === jobTitle ||
        company.toLowerCase().includes(jobTitle.toLowerCase()) ||
        jobTitle.toLowerCase().includes(company.toLowerCase()))
    ) {
      const split = splitCompanyAndTitle(
        company.length >= jobTitle.length ? company : jobTitle
      );
      if (split.company && split.jobTitle) {
        company = split.company;
        jobTitle = split.jobTitle;
      } else if (split.jobTitle) {
        jobTitle = split.jobTitle;
        company = split.company;
        if (!company) {
          // Role-only subsection (a promotion under the previous company):
          // inherit the company above instead of duplicating the title.
          const prevCompany =
            workExperiences[workExperiences.length - 1]?.company || "";
          if (
            prevCompany &&
            prevCompany.toLowerCase() !== jobTitle.toLowerCase() &&
            !isFragment(prevCompany)
          ) {
            company = prevCompany;
          }
        }
      } else if (company === jobTitle) {
        if (hasJobTitleText(company)) {
          jobTitle = company;
          company = "";
        } else {
          jobTitle = "";
        }
      }
    }

    // If the company field contains a role phrase, split it.
    if (company && hasJobTitleText(company)) {
      const split = splitCompanyAndTitle(company);
      if (split.jobTitle && split.jobTitle !== company) {
        if (!jobTitle) jobTitle = split.jobTitle;
        if (split.company) {
          company = split.company;
        } else if (company === split.jobTitle) {
          company = "";
        }
      }
    }

    // Fallback: look through the header lines for a role title that scoring missed.
    if (!jobTitle) {
      for (const headerLine of headerLines) {
        const lineText = cleanField(
          headerLine.map((item) => item.text).join(" ")
        );
        if (!hasJobTitleText(lineText)) continue;
        const split = splitCompanyAndTitle(lineText);
        if (split.jobTitle) {
          jobTitle = split.jobTitle;
          if (!company && split.company) company = split.company;
          break;
        }
      }
    }

    const subsectionDescriptionsLines =
      subsectionLines.slice(descriptionsLineIdx);
    const descriptions = getBulletPointsFromLines(subsectionDescriptionsLines);

    // Header-only subsection (e.g. bold company line split by a slightly
    // larger line gap from its role line). Hold it and merge with the next
    // subsection instead of emitting a blank-title entry.
    if (!jobTitle && !date && descriptions.length === 0 && company && !isFragment(company)) {
      pendingHeaderLines = subsectionLines;
      continue;
    }

    // A subsection with no job title, no date, and a fragment-like "company"
    // (e.g. a wrapped "40%." line) is not a real role. Attach it to the
    // previous role's last bullet or skip it.
    const isPhantomEntry =
      !jobTitle && !date && (!company || isFragment(company));
    if (isPhantomEntry) {
      const fragmentText = cleanField(
        subsectionLines.flat().map((item) => item.text).join(" ")
      );
      const prev = workExperiences[workExperiences.length - 1];
      if (prev && fragmentText) {
        if (prev.descriptions.length > 0) {
          const lastIdx = prev.descriptions.length - 1;
          prev.descriptions[lastIdx] = normalizeTextSpacing(
            `${prev.descriptions[lastIdx]} ${fragmentText}`
          );
        } else if (!isFragment(fragmentText)) {
          prev.descriptions.push(fragmentText);
        }
      }
      continue;
    }

    workExperiences.push({ company, jobTitle, date, descriptions });
    workExperiencesScores.push({
      companyScores,
      jobTitleScores,
      dateScores,
    });
  }
  return { workExperiences, workExperiencesScores };
};
