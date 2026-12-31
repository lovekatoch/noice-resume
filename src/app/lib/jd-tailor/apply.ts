import type { Resume } from "lib/redux/types";
import type { StrategistChange } from "lib/jd-tailor/strategist";

/** Pure resume transform used for previewing deterministic score changes. */
export function applyChangeToResume(
  resume: Resume,
  change: StrategistChange
): Resume {
  if (change.section === "summary") {
    return {
      ...resume,
      profile: { ...resume.profile, summary: change.after },
    };
  }

  if (change.section === "skills") {
    return {
      ...resume,
      skills: {
        descriptions: change.after
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
    };
  }

  if (change.section === "workExperiences") {
    const idx = change.idx ?? 0;
    if (idx < 0 || idx >= resume.workExperiences.length) return resume;
    const next = [...resume.workExperiences];
    next[idx] = {
      ...next[idx],
      descriptions: change.after
        .split("\n")
        .map((b) => b.trim())
        .filter(Boolean),
    };
    return { ...resume, workExperiences: next };
  }

  if (change.section === "projects") {
    const idx = change.idx ?? 0;
    if (idx < 0 || idx >= resume.projects.length) return resume;
    const next = [...resume.projects];
    next[idx] = {
      ...next[idx],
      descriptions: change.after
        .split("\n")
        .map((b) => b.trim())
        .filter(Boolean),
    };
    return { ...resume, projects: next };
  }

  return resume;
}
