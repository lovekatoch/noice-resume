import { parseStrategistResponse } from "lib/jd-tailor/strategist";

const VALID = {
  summary: "Strong product background, but missing explicit SaaS metrics.",
  strengths: [
    { title: "Product leadership", detail: "Led cross-functional teams" },
  ],
  gaps: [
    { title: "SaaS metrics", detail: "No ARR/NRR evidence", priority: "high", howToAddress: "Add existing usage metrics" },
  ],
  positioning: ["Lead with growth outcomes", "De-emphasize logistics roles"],
  changes: [
    {
      id: "summary",
      section: "summary",
      label: "Professional summary",
      rationale: "Sharper positioning",
      before: "Led roadmap and delivery for enterprise healthcare products.",
      after: "Product leader with 8+ years driving SaaS roadmap, delivery and measurable growth.",
    },
    {
      id: "we-0",
      section: "workExperiences",
      idx: 0,
      label: "Work experience #1",
      rationale: "Add outcome",
      before: "Did work\nBuilt features",
      after: "Did work that grew usage 20%\nBuilt features",
    },
    {
      id: "skills",
      section: "skills",
      label: "Skills",
      rationale: "Reorder",
      before: "React, SQL",
      after: "SQL, Product Analytics, React",
    },
  ],
};

test("parses a valid strategist JSON response", () => {
  const result = parseStrategistResponse(JSON.stringify(VALID));
  expect(result).not.toBeNull();
  expect(result!.summary).toBe(VALID.summary);
  expect(result!.strengths).toHaveLength(1);
  expect(result!.gaps[0].priority).toBe("high");
  expect(result!.positioning).toEqual([
    "Lead with growth outcomes",
    "De-emphasize logistics roles",
  ]);
  expect(result!.changes).toHaveLength(3);
  expect(result!.changes[1]).toMatchObject({
    section: "workExperiences",
    idx: 0,
  });
});

test("handles markdown fences and surrounding prose", () => {
  const content = "Here is the analysis:\n```json\n" + JSON.stringify(VALID) + "\n```\nHope this helps!";
  const result = parseStrategistResponse(content);
  expect(result).not.toBeNull();
  expect(result!.summary).toBe(VALID.summary);
  expect(result!.changes).toHaveLength(3);
});

test("coerces loose fields and drops invalid changes", () => {
  const content = JSON.stringify({
    summary: "Test",
    strengths: ["Strong ownership"],
    gaps: [{ gap: "Domain fit", advice: "Mention industry work", priority: "urgent" }],
    positioning: "- Lead with impact\n- Trim older roles",
    changes: [
      {
        section: "summary",
        before: "Old summary text here",
        after: "Rewritten summary focused on measurable business impact",
      },
      { section: "workExperiences", idx: "abc", after: "Bad idx", before: "Old" },
      { section: "workExperiences", idx: 1, after: "Old", before: "Old" },
      { section: "unknown", after: "X", before: "Y" },
    ],
  });
  const result = parseStrategistResponse(content);
  expect(result).not.toBeNull();
  expect(result!.strengths[0].title).toBe("Strong ownership");
  expect(result!.gaps[0].priority).toBe("medium");
  expect(result!.gaps[0].howToAddress).toBe("Mention industry work");
  expect(result!.positioning).toEqual(["Lead with impact", "Trim older roles"]);
  expect(result!.changes).toHaveLength(1);
  expect(result!.changes[0].section).toBe("summary");
});

test("skips one-word cosmetic changes", () => {
  const content = JSON.stringify({
    summary: "Verdict",
    changes: [
      {
        section: "summary",
        before: "Led growth for SaaS product teams",
        after: "Drove growth for SaaS product teams",
      },
    ],
  });
  const result = parseStrategistResponse(content)!;
  expect(result).not.toBeNull();
  expect(result.changes).toHaveLength(0);
});

test("caps verbose arrays and sorts gaps by priority", () => {
  const bulkChanges = [
    { section: "summary", before: "Before summary text", after: "After summary with much more substance and impact framing" },
    { section: "skills", before: "React, SQL", after: "SQL, Product Analytics, React, Growth Strategy" },
    { section: "workExperiences", idx: 0, before: "Did work", after: "Led product roadmap and shipped measurable growth" },
    { section: "workExperiences", idx: 1, before: "Did work", after: "Owned monetization and improved activation funnel" },
    { section: "workExperiences", idx: 2, before: "Did work", after: "Partnered with engineering and design on launches" },
    { section: "projects", idx: 0, before: "Built app", after: "Built analytics dashboard adopted by 50 users" },
    { section: "projects", idx: 1, before: "Built app", after: "Built onboarding flow reducing setup time" },
  ];
  const content = JSON.stringify({
    summary: "Short verdict",
    strengths: [
      { title: "A", detail: "a" },
      { title: "B", detail: "b" },
      { title: "C", detail: "c" },
      { title: "D", detail: "d" },
    ],
    gaps: [
      { title: "Low gap", detail: "d", priority: "low", howToAddress: "h" },
      { title: "High gap", detail: "d", priority: "high", howToAddress: "h" },
      { title: "Med gap", detail: "d", priority: "medium", howToAddress: "h" },
      { title: "Low 2", detail: "d", priority: "low", howToAddress: "h" },
      { title: "High 2", detail: "d", priority: "high", howToAddress: "h" },
      { title: "Low 3", detail: "d", priority: "low", howToAddress: "h" },
    ],
    positioning: ["1", "2", "3", "4"],
    changes: bulkChanges,
  });
  const result = parseStrategistResponse(content)!;
  expect(result.strengths).toHaveLength(3);
  expect(result.gaps).toHaveLength(4);
  expect(result.gaps[0].priority).toBe("high");
  expect(result.gaps[3].priority).toBe("low");
  expect(result.positioning).toHaveLength(3);
  expect(result.changes).toHaveLength(5);
});

test("returns null for empty or invalid content", () => {
  expect(parseStrategistResponse("")).toBeNull();
  expect(parseStrategistResponse("not json at all")).toBeNull();
  expect(parseStrategistResponse(JSON.stringify({ strengths: [] }))).toBeNull();
});

test("caps JobMatch skills suggestion to 8 clean skills preserving A/B testing", () => {
  const content = JSON.stringify({
    summary: "Test verdict",
    changes: [
      {
        section: "skills",
        before: "Old skills list",
        after:
          "A/B testing, BigQuery, Amplitude, Lovable, and Figma, SQL, Tableau, Jira, Notion, Miro, Slack",
      },
    ],
  });
  const result = parseStrategistResponse(content)!;
  expect(result.changes).toHaveLength(1);
  const after = result.changes[0].after;
  const items = after.split(", ").map((s) => s.trim());
  expect(items).toHaveLength(8);
  expect(items[0]).toBe("A/B testing");
  expect(after).not.toMatch(/, and /);
});

test("caps JobMatch work experience suggestion to 4 bullets preserving metrics", () => {
  const beforeBullets = [
    "Reduced app loading failure rate by 40%",
    "Improved sprint velocity by 60%",
    "Owned roadmap across 300+ enterprise customers",
    "Shipped features reducing feedback-to-release cycle to 3 weeks",
    "Led API redesign improving day-7 retention by 8%",
    "Mentored 5 engineers",
  ];
  const afterBullets = [
    "Reduced app loading failure rate by 40% and improved sprint velocity by 60%",
    "Owned roadmap across 300+ enterprise customers generating ₹1.1 Cr",
    "Shipped features reducing feedback-to-release cycle to 3 weeks",
    "Led API redesign improving day-7 retention by 8%",
    "Mentored 5 engineers",
    "Ran weekly reviews",
  ];
  const content = JSON.stringify({
    summary: "Test verdict",
    changes: [
      {
        section: "workExperiences",
        idx: 0,
        before: beforeBullets.join("\n"),
        after: afterBullets.join("\n"),
      },
    ],
  });
  const result = parseStrategistResponse(content)!;
  const afterLines = result.changes[0].after.split("\n");
  expect(afterLines).toHaveLength(4);
  expect(afterLines[0]).toContain("60%");
  expect(afterLines[1]).toContain("₹1.1 Cr");
  expect(afterLines[2]).toContain("3 weeks");
  expect(afterLines[3]).toContain("8%");
});

test("clears suggestions when explicit minimum requirements are unmet", () => {
  const content = JSON.stringify({
    meetsMinimum: false,
    disqualificationReason:
      "The role requires 8+ years of product experience and an MD degree, which are not evidenced in the resume.",
    minimumRequirements: [
      { requirement: "8+ years of product management experience", met: false, evidence: "Not evidenced in resume" },
      { requirement: "MD degree", met: false, evidence: "Not evidenced in resume" },
    ],
    summary: "Not eligible for this role.",
    strengths: [{ title: "Product management", detail: "Relevant product experience" }],
    gaps: [{ title: "Experience", detail: "Role requires 8+ years", priority: "high", howToAddress: "Look for roles matching your level" }],
    positioning: ["Target senior PM roles that match your background"],
    changes: [
      {
        section: "summary",
        before: "Old summary text here",
        after: "Rewritten summary focused on measurable business impact",
      },
      {
        section: "skills",
        before: "React, SQL",
        after: "SQL, Product Analytics, React",
      },
    ],
  });
  const result = parseStrategistResponse(content)!;
  expect(result.meetsMinimum).toBe(false);
  expect(result.minimumRequirements).toHaveLength(2);
  expect(result.minimumRequirements[0].met).toBe(false);
  expect(result.disqualificationReason).toContain("8+ years");
  expect(result.changes).toHaveLength(0);
});

test("unmet requirement overrides an incorrect meetsMinimum true", () => {
  const content = JSON.stringify({
    meetsMinimum: true,
    summary: "Verdict",
    minimumRequirements: [
      { requirement: "Bachelor's degree", met: false, evidence: "Not evidenced in resume" },
    ],
  });
  const result = parseStrategistResponse(content)!;
  expect(result.meetsMinimum).toBe(false);
  expect(result.disqualificationReason).toContain("Bachelor's degree");
  expect(result.changes).toHaveLength(0);
});

test("defaults to eligible when the JD has no explicit minimum requirements", () => {
  const result = parseStrategistResponse(JSON.stringify(VALID))!;
  expect(result.meetsMinimum).toBe(true);
  expect(result.minimumRequirements).toEqual([]);
  expect(result.disqualificationReason).toBe("");
});

test("parses customize-only response with changes array", () => {
  const content = JSON.stringify({
    changes: [
      {
        id: "summary",
        section: "summary",
        label: "Professional summary",
        rationale: "Align with role",
        before: "Old summary text here",
        after: "Rewritten summary tailored to measurable business impact",
      },
    ],
  });
  const result = parseStrategistResponse(content)!;
  expect(result).not.toBeNull();
  expect(result.meetsMinimum).toBe(true);
  expect(result.changes).toHaveLength(1);
  expect(result.changes[0].section).toBe("summary");
});
