import type { Resume } from "lib/redux/types";
import { evaluateMinimumRequirements } from "lib/jd-tailor/requirements";
import { buildLocalStrategistResult } from "lib/jd-tailor/local-analysis";

function makeResume(overrides: Partial<Resume> = {}): Resume {
  return {
    profile: {
      name: "Love Katoch",
      email: "love@example.com",
      phone: "",
      url: "",
      summary:
        "Senior Product Manager with 10 years of experience across SaaS and consumer gaming.",
      location: "Gurugram, India",
    },
    workExperiences: [],
    educations: [],
    projects: [],
    skills: { descriptions: ["Product Management", "SQL", "Analytics"] },
    custom: { descriptions: [] },
    ...overrides,
  };
}

const fourYearProductResume = makeResume({
  workExperiences: [
    {
      company: "GetMega",
      jobTitle: "Product Manager",
      date: "07/2023 - 11/2024",
      descriptions: ["Led roadmap and growth experiments."],
    },
    {
      company: "GetMega",
      jobTitle: "Product Manager",
      date: "10/2022 - 07/2023",
      descriptions: ["Increased gameplay capacity."],
    },
    {
      company: "GetMega",
      jobTitle: "Team Lead: Key accounts",
      date: "08/2020 - 10/2022",
      descriptions: ["Managed outbound marketing."],
    },
    {
      company: "Incubyte",
      jobTitle: "Product Manager",
      date: "12/2024 - Present",
      descriptions: ["Built internal product tooling."],
    },
  ],
  educations: [
    {
      school: "Symbiosis Centre for Distance Learning",
      degree: "PGDBA - Project Management",
      date: "August 2024",
      gpa: "A",
      descriptions: [],
    },
    {
      school: "Himachal Pradesh University",
      degree: "B.Sc - Physics",
      date: "May 2016",
      gpa: "",
      descriptions: [],
    },
  ],
});

const sevenYearProductResume = makeResume({
  workExperiences: [
    {
      company: "Acme",
      jobTitle: "Product Manager",
      date: "01/2016 - 01/2024",
      descriptions: ["Led product strategy and roadmap."],
    },
  ],
  educations: [
    {
      school: "XYZ University",
      degree: "B.Tech in Computer Science",
      date: "2015",
      gpa: "",
      descriptions: [],
    },
  ],
});

test("fails explicit 7-12 years product experience when resume has ~4 years", () => {
  const jd =
    "Requirements:\n7-12 years of product management experience required.\nB.Tech/B.E from a Tier I institute preferred.";
  const result = evaluateMinimumRequirements(fourYearProductResume, jd);
  expect(result.meetsMinimum).toBe(false);
  expect(result.minimumRequirements).toHaveLength(1);
  expect(result.minimumRequirements[0].met).toBe(false);
  expect(result.minimumRequirements[0].requirement).toMatch(/7-12 years/);
  expect(result.disqualificationReason).toMatch(/7-12 years/);
});

test("passes explicit 7-12 years requirement with 8 years of product experience", () => {
  const jd =
    "Requirements:\n7-12 years of product management experience required.\nB.Tech/B.E from a Tier I institute preferred.";
  const result = evaluateMinimumRequirements(sevenYearProductResume, jd);
  expect(result.meetsMinimum).toBe(true);
  expect(result.minimumRequirements[0].met).toBe(true);
  expect(result.minimumRequirements).toHaveLength(1); // preferred degree ignored
});

test("required master's degree blocks a bachelor's-only resume", () => {
  const bachelorsOnly = makeResume({
    educations: [
      {
        school: "XYZ University",
        degree: "B.Sc - Physics",
        date: "2016",
        gpa: "",
        descriptions: [],
      },
    ],
  });
  const jd = "Master's degree in Computer Science is required.";
  expect(evaluateMinimumRequirements(bachelorsOnly, jd).meetsMinimum).toBe(false);
  expect(evaluateMinimumRequirements(fourYearProductResume, jd).meetsMinimum).toBe(true);
});

test("blocks missing required medical credentials", () => {
  const jd =
    "Must be board-certified in Orthopedic Surgery.\nActive MD license required.\nDEA registration required.";
  const result = evaluateMinimumRequirements(fourYearProductResume, jd);
  expect(result.meetsMinimum).toBe(false);
  expect(result.minimumRequirements.length).toBeGreaterThanOrEqual(2);
  expect(result.minimumRequirements.every((r) => !r.met)).toBe(true);
});

test("no explicit minimum criteria means eligible", () => {
  const jd =
    "We are looking for a product manager with strong analytics, roadmap and stakeholder skills. Interest in AI is a plus.";
  const result = evaluateMinimumRequirements(fourYearProductResume, jd);
  expect(result.meetsMinimum).toBe(true);
  expect(result.minimumRequirements).toEqual([]);
});

describe("buildLocalStrategistResult", () => {
  const jd =
    "Senior Product Manager role. Requires 5+ years of product management experience. Must know SQL, roadmap, analytics, stakeholder management, and go-to-market strategy. Experience with fintech preferred.";

  test("returns a local report with no AI changes", () => {
    const result = buildLocalStrategistResult(sevenYearProductResume, jd);
    expect(result.meetsMinimum).toBe(true);
    expect(result.changes).toEqual([]);
    expect(result.strengths.length).toBeGreaterThan(0);
    expect(result.gaps.length).toBeGreaterThan(0);
    expect(result.summary).toMatch(/Matched \d+ of \d+ key JD terms/);
    expect(result.positioning.length).toBeGreaterThan(0);
  });

  test("returns mismatch-only result with no report or changes", () => {
    const result = buildLocalStrategistResult(fourYearProductResume, jd);
    expect(result.meetsMinimum).toBe(false);
    expect(result.changes).toEqual([]);
    expect(result.strengths).toEqual([]);
    expect(result.gaps).toEqual([]);
    expect(result.disqualificationReason).toMatch(/product management/);
  });
});

test("ignores company intro fluff and reports concise requirement reasons", () => {
  const jd = `Porch Group is a leading vertical software and insurance platform and is positioned to be the best partner to help homebuyers move, maintain, and fully protect their homes. The future is bright for the Porch Group, and we'd love for you to be a part of it as our Senior Product Manager with the Warranty team.
8+ years of product management experience, with deep expertise in CRM platforms and a focus on policy & contract management, payments, claims, customer onboarding, and 3rd party integrations.`;
  const result = evaluateMinimumRequirements(fourYearProductResume, jd);
  expect(result.meetsMinimum).toBe(false);
  expect(result.minimumRequirements).toHaveLength(1);
  expect(result.minimumRequirements[0].requirement).toBe(
    "8+ years of product management experience"
  );
  expect(result.disqualificationReason).not.toContain("Porch Group");
  expect(result.disqualificationReason).not.toContain("future is bright");
  expect(result.disqualificationReason).toContain(
    "8+ years of product management experience"
  );
});
