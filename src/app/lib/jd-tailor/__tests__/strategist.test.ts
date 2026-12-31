import { parseStrategistResponse } from "lib/jd-tailor/strategist";

const VALID = {
  fitScore: 78,
  verdict: "Competitive match",
  summary: "Strong product background, but missing explicit SaaS metrics.",
  strengths: [
    { title: "Product leadership", detail: "Led cross-functional teams", evidence: "Managed 3 launches" },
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
  expect(result!.fitScore).toBe(78);
  expect(result!.verdict).toBe("Competitive match");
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
  expect(result!.fitScore).toBe(78);
  expect(result!.changes).toHaveLength(3);
});

test("coerces loose fields and drops invalid changes", () => {
  const content = JSON.stringify({
    fit_score: "120",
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
  expect(result!.fitScore).toBe(100);
  expect(result!.strengths[0].title).toBe("Strong ownership");
  expect(result!.gaps[0].priority).toBe("medium");
  expect(result!.gaps[0].howToAddress).toBe("Mention industry work");
  expect(result!.positioning).toEqual(["Lead with impact", "Trim older roles"]);
  expect(result!.changes).toHaveLength(1);
  expect(result!.changes[0].section).toBe("summary");
});

test("skips one-word cosmetic changes", () => {
  const content = JSON.stringify({
    fitScore: 70,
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
    fitScore: 70,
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
  expect(parseStrategistResponse(JSON.stringify({ fitScore: 50 }))).toBeNull();
});

test("parses and clamps scoreImpact with section fallbacks", () => {
  const content = JSON.stringify({
    fitScore: 70,
    summary: "Verdict",
    changes: [
      {
        section: "summary",
        before: "Old summary text here",
        after: "Rewritten summary focused on business impact",
        scoreImpact: 8,
      },
      {
        section: "skills",
        before: "React, SQL",
        after: "React, SQL, Product Analytics, Growth Strategy",
      },
      {
        section: "workExperiences",
        idx: 0,
        before: "Did work",
        after: "Owned roadmap and shipped growth",
        scoreImpact: 99,
      },
    ],
  });
  const result = parseStrategistResponse(content)!;
  const summary = result.changes.find((c) => c.section === "summary");
  const skills = result.changes.find((c) => c.section === "skills");
  const we = result.changes.find((c) => c.section === "workExperiences");
  expect(summary?.scoreImpact).toBe(8);
  expect(skills?.scoreImpact).toBe(2);
  expect(we?.scoreImpact).toBe(10);
});
