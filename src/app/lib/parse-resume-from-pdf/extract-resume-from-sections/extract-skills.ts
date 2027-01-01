import type { ResumeSkills } from "lib/redux/types";
import type { ResumeSectionToLines } from "lib/parse-resume-from-pdf/types";
import { getSectionLinesByKeywords } from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/get-section-lines";
import {
  getBulletPointsFromLines,
  getDescriptionsLineIdx,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/bullet-points";

export const extractSkills = (sections: ResumeSectionToLines) => {
  const lines = getSectionLinesByKeywords(sections, ["skill"]);
  const descriptionsLineIdx = getDescriptionsLineIdx(lines) ?? 0;
  const descriptionsLines = lines.slice(descriptionsLineIdx);
  const rawDescriptions = getBulletPointsFromLines(descriptionsLines);
  // A PDF often emits the entire skills list as one comma-separated string.
  // Split it into individual skill items so the form/readiness checks see each skill.
  const descriptions = rawDescriptions
    .flatMap((line) =>
      line
        .split(/[,;]+/)
        .map((item) => item.trim())
        .filter(Boolean)
    )
    .filter((item) => item.length > 1);

  const skills: ResumeSkills = {
    descriptions,
  };

  return { skills };
};
