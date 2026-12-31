import {
  diffBullets,
  diffWordSegments,
  isTrivialChange,
} from "lib/jd-tailor/diff";

test("diffWordSegments flags only changed words", () => {
  const segments = diffWordSegments("Led growth for SaaS teams", "Drove growth for SaaS teams");
  const changed = segments.filter((s) => s.changed).map((s) => s.text);
  expect(changed).toEqual(["Led"]);
  expect(segments.map((s) => s.text).join("")).toBe("Led growth for SaaS teams");
});

test("diffBullets detects rewritten, removed, and added bullets", () => {
  const rows = diffBullets(
    ["Led roadmap", "Ran weekly status meetings", "Shipped onboarding"],
    ["Led product roadmap and strategy", "Shipped onboarding", "Added pricing experiments"]
  );
  const types = rows.map((r) => r.type);
  expect(types).toContain("changed");
  expect(types).toContain("removed");
  expect(types).toContain("added");
  expect(types).toContain("unchanged");

  const removed = rows.find((r) => r.type === "removed");
  expect(removed?.before).toBe("Ran weekly status meetings");

  const added = rows.find((r) => r.type === "added");
  expect(added?.after).toBe("Added pricing experiments");
});

test("diffBullets pairs an added bullet without marking others removed", () => {
  const rows = diffBullets(["A", "B"], ["A", "B", "C"]);
  expect(rows.map((r) => r.type)).toEqual(["unchanged", "unchanged", "added"]);
});

test("isTrivialChange skips one-word swaps but keeps substantive edits", () => {
  expect(isTrivialChange("Led growth for SaaS teams", "Drove growth for SaaS teams")).toBe(true);
  expect(
    isTrivialChange(
      "Led growth for SaaS teams",
      "Owned B2B SaaS growth strategy and retention"
    )
  ).toBe(false);
  expect(isTrivialChange("Old", "Old")).toBe(true);
  expect(isTrivialChange("", "Added a brand new bullet")).toBe(false);
});
