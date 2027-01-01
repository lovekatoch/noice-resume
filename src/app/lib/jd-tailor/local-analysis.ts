import type { Resume } from "lib/redux/types";
import type {
  StrategistGap,
  StrategistResult,
  StrategistStrength,
} from "lib/jd-tailor/strategist";
import {
  analyzeJdTerms,
  findTermSections,
} from "lib/jd-tailor/score";
import { evaluateMinimumRequirements } from "lib/jd-tailor/requirements";

const titleCaseTerm = (term: string): string =>
  term
    .split(/\s+/)
    .map((word) =>
      word.length
        ? word[0].toUpperCase() + word.slice(1)
        : word
    )
    .join(" ");

/**
 * Free, deterministic JobMatch analysis.
 * Generates the same StrategistResult shape as the AI report so the existing
 * UI renders it unchanged. Concrete rewrite suggestions (`changes`) stay empty
 * until the user clicks "Customize your Resume" (AI on demand).
 */
export function buildLocalStrategistResult(
  resume: Resume,
  jdText: string
): StrategistResult {
  const minimum = evaluateMinimumRequirements(resume, jdText);
  const { matched, missing, total } = analyzeJdTerms(resume, jdText);

  if (!minimum.meetsMinimum) {
    return {
      meetsMinimum: false,
      disqualificationReason: minimum.disqualificationReason,
      minimumRequirements: minimum.minimumRequirements,
      summary: "",
      strengths: [],
      gaps: [],
      positioning: [],
      changes: [],
    };
  }

  const matchedTop = matched.slice(0, 3);
  const missingTop = missing.slice(0, 4);

  const strengths: StrategistStrength[] = matchedTop.map((item) => {
    const sections = findTermSections(resume, item.term).slice(0, 2);
    return {
      title: titleCaseTerm(item.term),
      detail: sections.length
        ? `Evidenced in ${sections.join(", ")}.`
        : "Evidenced in your resume.",
    };
  });

  const gaps: StrategistGap[] = missingTop.map((item, index) => ({
    title: titleCaseTerm(item.term),
    detail: "Not found in your resume.",
    priority: index === 0 ? "high" : index < 3 ? "medium" : "low",
    howToAddress:
      "Only add this if it truthfully reflects your experience.",
  }));

  const positioning: string[] = [];
  if (matchedTop[0]) {
    positioning.push(
      `Lead with ${matchedTop[0].term} and measurable outcomes.`
    );
  }
  if (missingTop[0]) {
    positioning.push(
      `Strengthen your resume around ${missingTop[0].term} only if you have real evidence.`
    );
  }

  const summary =
    total > 0
      ? `Matched ${matched.length} of ${total} key JD terms.${
          missingTop.length
            ? ` Focus next on ${missingTop
                .slice(0, 3)
                .map((item) => item.term)
                .join(", ")}.`
            : " No major keyword gaps found."
        }`
      : "Add more role requirements to get a more detailed analysis.";

  return {
    meetsMinimum: true,
    disqualificationReason: "",
    minimumRequirements: minimum.minimumRequirements,
    summary,
    strengths,
    gaps,
    positioning,
    changes: [],
  };
}
