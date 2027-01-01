import type { Resume } from "lib/redux/types";
import { getResumeReadiness } from "lib/jd-tailor/readiness";

function makeResume(overrides: Partial<Resume> = {}): Resume {
  return {
    profile: {
      name: "",
      email: "",
      phone: "",
      url: "",
      summary: "",
      location: "",
    },
    workExperiences: [],
    educations: [],
    projects: [],
    skills: { descriptions: [] },
    custom: { descriptions: [] },
    ...overrides,
  };
}

const completeResume = makeResume({
  profile: {
    name: "Love Katoch",
    email: "love@example.com",
    phone: "",
    url: "",
    summary: "Senior Product Manager with 10 years of experience building SaaS products.",
    location: "Gurugram, India",
  },
  workExperiences: [
    {
      company: "Acme",
      jobTitle: "Product Manager",
      date: "2020-2023",
      descriptions: ["Led roadmap and launched growth features."],
    },
  ],
  educations: [
    { school: "XYZ University", degree: "B.Sc", date: "2016", gpa: "", descriptions: [] },
  ],
  skills: { descriptions: ["Product Management", "SQL", "Analytics"] },
});

test("empty resume is not ready and lists missing pieces", () => {
  const readiness = getResumeReadiness(makeResume());
  expect(readiness.ready).toBe(false);
  expect(readiness.missing.length).toBeGreaterThanOrEqual(4);
});

test("partially filled resume is blocked", () => {
  const partial = makeResume({
    profile: {
      name: "Love Katoch",
      email: "",
      phone: "",
      url: "",
      summary: "Senior Product Manager with 10 years of experience.",
      location: "",
    },
    workExperiences: [
      {
        company: "Acme",
        jobTitle: "Product Manager",
        date: "2020-2023",
        descriptions: ["Led roadmap"],
      },
    ],
  });
  const readiness = getResumeReadiness(partial);
  expect(readiness.ready).toBe(false);
  expect(readiness.missing).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/skills/i),
      expect.stringMatching(/education/i),
    ])
  );
});

test("complete resume is ready", () => {
  expect(getResumeReadiness(completeResume)).toEqual({
    ready: true,
    missing: [],
  });
});

test("counts comma-separated skills blob as multiple skills", () => {
  const blobResume = makeResume({
    ...completeResume,
    skills: { descriptions: ["SQL, Tableau, BigQuery, Figma"] },
  });
  expect(getResumeReadiness(blobResume).ready).toBe(true);
});
