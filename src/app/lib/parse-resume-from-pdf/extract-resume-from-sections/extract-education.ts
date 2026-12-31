import type {
  TextItem,
  FeatureSet,
  Lines,
  Subsections,
  ResumeSectionToLines,
} from "lib/parse-resume-from-pdf/types";
import type { ResumeEducation } from "lib/redux/types";
import { getSectionLinesByKeywords } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/get-section-lines";
import { divideSectionIntoSubsections } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/subsections";
import {
  DATE_FEATURE_SETS,
  hasComma,
  hasNumber,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/common-features";
import { getTextWithHighestFeatureScore } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/feature-scoring-system";
import {
  BULLET_POINTS,
  getBulletPointsFromLines,
  getDescriptionsLineIdx,
  normalizeTextSpacing,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/bullet-points";

/**
 *              Unique Attribute
 * School       Has school
 * Degree       Has degree
 * GPA          Has number
 */

// prettier-ignore
const SCHOOLS = ['College', 'University', 'Institute', 'School', 'Academy', 'Centre', 'Center', 'BASIS', 'Magnet']
const containsSchool = (text: string) =>
  SCHOOLS.some((school) =>
    text.toLowerCase().includes(school.toLowerCase())
  );
const hasSchool = (item: TextItem) => containsSchool(item.text);
// prettier-ignore
const DEGREES = ["Associate", "Bachelor", "Master", "PhD", "Ph."];
const hasDegree = (item: TextItem) =>
  DEGREES.some((degree) => item.text.includes(degree)) ||
  /[ABM][A-Z\.]/.test(item.text); // Match AA, B.S., MBA, etc.
const matchGPA = (item: TextItem) => {
  const text = item.text;
  // Explicit GPA/CGPA label — return only the numeric value (e.g. "7.7"
  // rather than "CGPA 7.7").
  const labeled = text.match(
    /\b(?:GPA|CGPA)\s*[:\-–]?\s*(\d{1,2}(?:\.\d{1,2})?)(?:\s*\/\s*\d{1,2}(?:\.\d{1,2})?)?/i
  );
  if (labeled) {
    return [labeled[1]] as unknown as RegExpMatchArray;
  }
  // Bare decimal GPA like "8.5" or "3.8/4.0" — require a decimal point,
  // never match a lone integer fragment such as "4".
  const decimal = text.match(
    /(?:^|\s)(\d{1,2}\.\d{1,2})(?:\s*\/\s*\d{1,2}(?:\.\d{1,2})?)?(?:\s|$)/
  );
  if (decimal) {
    return [decimal[1]] as unknown as RegExpMatchArray;
  }
  return null;
};
const matchLetterGrade = (item: TextItem) => {
  const text = item.text.trim();
  const labeled = text.match(
    /\b(?:Grade|GPA|CGPA)\s*[:\-–•]?\s*([OAB][+-]{0,2})\b/i
  );
  if (labeled) {
    return [labeled[1].toUpperCase()] as unknown as RegExpMatchArray;
  }
  const afterSeparator = text.match(/(?:[•·|–—-])\s*([OAB][+-]{0,2})\s*$/);
  if (afterSeparator) {
    return [afterSeparator[1].toUpperCase()] as unknown as RegExpMatchArray;
  }
  const standalone = text.match(/^([OAB][+-]{0,2})$/);
  if (standalone) {
    return [standalone[1].toUpperCase()] as unknown as RegExpMatchArray;
  }
  return null;
};
const matchGrade = (item: TextItem) => {
  // Only trust a numeric grade when it is explicitly labeled GPA/CGPA.
  if (!/\b(?:GPA|CGPA)\b/i.test(item.text)) return null;
  const match = item.text.match(
    /\b(?:GPA|CGPA)\s*[:\-–]?\s*(\d{1,2}(?:\.\d{1,2})?)(?:\s*\/\s*\d{1,2}(?:\.\d{1,2})?)?/i
  );
  if (!match) return null;
  const grade = parseFloat(match[1]);
  if (Number.isFinite(grade) && grade <= 100) {
    return [match[1]] as unknown as RegExpMatchArray;
  }
  return null;
};

const SCHOOL_FEATURE_SETS: FeatureSet[] = [
  [hasSchool, 4],
  [hasDegree, -4],
  [hasNumber, -4],
];

const DEGREE_FEATURE_SETS: FeatureSet[] = [
  [hasDegree, 4],
  [hasSchool, -4],
  [hasNumber, -3],
];

const GPA_FEATURE_SETS: FeatureSet[] = [
  [matchGPA, 4, true],
  [matchLetterGrade, 4, true],
  [matchGrade, 3, true],
  [hasComma, -3],
];

const isBulletLine = (text: string): boolean => {
  const trimmed = text.trimStart();
  if (/^[-*]\s+/.test(trimmed)) return true;
  return BULLET_POINTS.some((bullet) => trimmed.startsWith(bullet));
};

/**
 * Education entries often sit close together (no large line gap), which causes
 * the generic gap-based subsection splitter to merge multiple schools into one
 * entry. Split again whenever a new school line appears.
 */
const splitBySchoolLines = (subsections: Subsections): Subsections => {
  const result: Subsections = [];
  for (const subsection of subsections) {
    let current: Lines = [];
    let currentHasSchool = false;
    for (const line of subsection) {
      const lineText = normalizeTextSpacing(
        line.map((item) => item.text).join(" ")
      );
      const lineIsSchool = !isBulletLine(lineText) && containsSchool(lineText);
      if (lineIsSchool && currentHasSchool) {
        result.push(current);
        current = [];
        currentHasSchool = false;
      }
      current.push(line);
      if (lineIsSchool) currentHasSchool = true;
    }
    if (current.length > 0) result.push(current);
  }
  return result;
};

export const extractEducation = (sections: ResumeSectionToLines) => {
  const educations: ResumeEducation[] = [];
  const educationsScores = [];
  const lines = getSectionLinesByKeywords(sections, ["education"]);
  const baseSubsections = divideSectionIntoSubsections(lines);
  const subsections = splitBySchoolLines(baseSubsections);

  for (const subsectionLines of subsections) {
    const descriptionsLineIdx = getDescriptionsLineIdx(subsectionLines);
    const headerLines =
      descriptionsLineIdx !== undefined
        ? subsectionLines.slice(0, descriptionsLineIdx)
        : subsectionLines;
    const textItems = headerLines.flat();

    const [school, schoolScores] = getTextWithHighestFeatureScore(
      textItems,
      SCHOOL_FEATURE_SETS
    );
    const [degree, degreeScores] = getTextWithHighestFeatureScore(
      textItems,
      DEGREE_FEATURE_SETS
    );
    const [gpa, gpaScores] = getTextWithHighestFeatureScore(
      textItems,
      GPA_FEATURE_SETS
    );
    const [date, dateScores] = getTextWithHighestFeatureScore(
      textItems,
      DATE_FEATURE_SETS
    );

    let descriptions: string[] = [];
    if (descriptionsLineIdx !== undefined) {
      const descriptionsLines = subsectionLines.slice(descriptionsLineIdx);
      descriptions = getBulletPointsFromLines(descriptionsLines);
    }

    if (!school && !degree && !date && descriptions.length === 0) continue;

    educations.push({ school, degree, gpa, date, descriptions });
    educationsScores.push({
      schoolScores,
      degreeScores,
      gpaScores,
      dateScores,
    });
  }

  if (educations.length !== 0) {
    const coursesLines = getSectionLinesByKeywords(sections, ["course"]);
    if (coursesLines.length !== 0) {
      educations[0].descriptions.push(
        "Courses: " +
          coursesLines
            .flat()
            .map((item) => item.text)
            .join(" ")
      );
    }
  }

  return {
    educations,
    educationsScores,
  };
};
