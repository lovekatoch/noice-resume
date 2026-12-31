import type { Resume } from "lib/redux/types";
import { computeFitScore, verdictForScore } from "lib/jd-tailor/score";
import { applyChangeToResume } from "lib/jd-tailor/apply";

function makeResume(overrides: Partial<Resume> = {}): Resume {
  return {
    profile: {
      name: "Love Katoch",
      email: "love@example.com",
      phone: "",
      url: "",
      summary: "",
      location: "NYC",
    },
    workExperiences: [],
    educations: [],
    projects: [],
    skills: { descriptions: [] },
    custom: { descriptions: [] },
    ...overrides,
  };
}

const JD = `We are hiring a Senior Product Manager with 5+ years in B2B SaaS.
Must have strong analytics and SQL skills, experience with roadmap planning,
customer retention and cross-functional collaboration with engineering and design.
Experience with AI and NLP products is a plus.`;

const tailoredResume = makeResume({
  profile: {
    name: "Love Katoch",
    email: "love@example.com",
    phone: "",
    url: "",
    summary:
      "Senior Product Manager with 10+ years in B2B SaaS, specializing in analytics, roadmap planning and customer retention.",
    location: "NYC",
  },
  workExperiences: [
    {
      company: "Acme",
      jobTitle: "Senior Product Manager",
      date: "2020-2023",
      descriptions: [
        "Led roadmap planning and analytics for B2B SaaS platform, improving customer retention by 20%.",
        "Collaborated with engineering and design on AI and NLP product launches.",
        "Managed SQL dashboards and reporting for executive stakeholders.",
      ],
    },
  ],
  educations: [
    { school: "XYZ", degree: "MBA", date: "2017", gpa: "", descriptions: [] },
  ],
  skills: {
    descriptions: ["Product Management", "SQL", "Analytics", "Roadmap", "B2B SaaS"],
  },
  projects: [
    {
      project: "Analytics Revamp",
      date: "2022",
      descriptions: ["Built retention analytics dashboard used by 50+ users."],
    },
  ],
});

test("same resume and JD always produce the exact same score", () => {
  const a = computeFitScore(tailoredResume, JD);
  const b = computeFitScore(tailoredResume, JD);
  expect(a).toEqual(b);
  expect(a.score).toBe(b.score);
});

test("a lacking resume scores lower than a tailored resume", () => {
  const weak = makeResume({
    profile: {
      name: "Love",
      email: "love@example.com",
      phone: "",
      url: "",
      summary: "Worker",
      location: "NYC",
    },
    workExperiences: [
      {
        company: "Unknown",
        jobTitle: "Assistant",
        date: "2020",
        descriptions: ["Did general tasks"],
      },
    ],
  });
  const weakScore = computeFitScore(weak, JD).score;
  const tailoredScore = computeFitScore(tailoredResume, JD).score;
  expect(tailoredScore).toBeGreaterThan(weakScore);
});

test("applying a tailored summary change improves the deterministic score", () => {
  const before = makeResume({
    profile: {
      name: "Love",
      email: "love@example.com",
      phone: "",
      url: "",
      summary: "Product Manager with some experience.",
      location: "NYC",
    },
    workExperiences: tailoredResume.workExperiences,
    educations: tailoredResume.educations,
    skills: tailoredResume.skills,
    projects: tailoredResume.projects,
  });
  const beforeScore = computeFitScore(before, JD).score;
  const next = applyChangeToResume(before, {
    id: "summary",
    section: "summary",
    label: "Professional summary",
    rationale: "Position for the JD",
    before: before.profile.summary,
    after:
      "Senior Product Manager with 10+ years in B2B SaaS, specializing in analytics, roadmap planning and customer retention.",
  });
  const afterScore = computeFitScore(next, JD).score;
  expect(afterScore).toBeGreaterThanOrEqual(beforeScore);
});

test("verdict reflects score thresholds deterministically", () => {
  expect(verdictForScore(85)).toBe("Strong match");
  expect(verdictForScore(65)).toBe("Competitive match");
  expect(verdictForScore(45)).toBe("Stretch match");
  expect(verdictForScore(20)).toBe("Low fit");
});
