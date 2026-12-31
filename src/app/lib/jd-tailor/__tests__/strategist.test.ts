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
      before: "Old summary",
      after: "New summary",
    },
    {
      id: "we-0",
      section: "workExperiences",
      idx: 0,
      label: "Work experience #1",
      rationale: "Add outcome",
      before: "Did work",
      after: "Did work that grew usage 20%",
    },
    {
      id: "skills",
      section: "skills",
      label: "Skills",
      rationale: "Reorder",
      before: "React, SQL",
      after: "SQL, React",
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
      { section: "summary", after: "Rewritten", before: "Old" },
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

test("returns null for empty or invalid content", () => {
  expect(parseStrategistResponse("")).toBeNull();
  expect(parseStrategistResponse("not json at all")).toBeNull();
  expect(parseStrategistResponse(JSON.stringify({ fitScore: 50 }))).toBeNull();
});

test("caps verbose arrays and sorts gaps by priority", () => {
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
    changes: Array.from({ length: 8 }).map((_, i) => ({
      section: "summary",
      before: "before",
      after: `after ${i}`,
    })),
  });
  const result = parseStrategistResponse(content)!;
  expect(result.strengths).toHaveLength(3);
  expect(result.gaps).toHaveLength(4);
  expect(result.gaps[0].priority).toBe("high");
  expect(result.gaps[3].priority).toBe("low");
  expect(result.positioning).toHaveLength(3);
  expect(result.changes).toHaveLength(5);
});
