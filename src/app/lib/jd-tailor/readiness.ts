import type { Resume } from "lib/redux/types";

export interface ResumeReadiness {
  ready: boolean;
  missing: string[];
}

/**
 * JobMatch needs enough resume content to produce a meaningful analysis.
 * This guard blocks empty or partially filled resumes and lists what's missing.
 */
export function getResumeReadiness(resume: Resume): ResumeReadiness {
  const missing: string[] = [];

  const name = (resume.profile?.name || "").trim();
  if (name.length < 2) missing.push("Your name");

  const summary = (resume.profile?.summary || "").trim();
  if (summary.length < 20) missing.push("Professional summary (at least 20 characters)");

  const hasWork = (resume.workExperiences || []).some((we) => {
    const hasHeader = Boolean((we.jobTitle || "").trim() || (we.company || "").trim());
    const hasBullet = (we.descriptions || []).some((d) => d.trim().length > 0);
    return hasHeader && hasBullet;
  });
  if (!hasWork) {
    missing.push("At least one work experience with a title/company and a bullet point");
  }

  // Count comma-separated skill blobs defensively (older imports may have kept
  // the whole list as a single description string).
  const skills = (resume.skills?.descriptions || []).flatMap((entry) =>
    entry
      .split(/[,;]+/)
      .map((item) => item.trim())
      .filter(Boolean)
  );
  if (skills.length < 2) missing.push("At least 2 skills");

  const hasEducation = (resume.educations || []).some((e) =>
    Boolean((e.school || "").trim() || (e.degree || "").trim())
  );
  if (!hasEducation) missing.push("Education (school or degree)");

  return { ready: missing.length === 0, missing };
}
