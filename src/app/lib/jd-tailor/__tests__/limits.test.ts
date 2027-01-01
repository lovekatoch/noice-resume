import {
  MAX_AI_SESSION_CALLS,
  MAX_JOBMATCH_SESSION_RUNS,
  MAX_SKILLS,
  MAX_WORK_BULLETS,
  normalizeBulletList,
  normalizeSkillsList,
} from "lib/jd-tailor/limits";

describe("AI suggestion limits", () => {
  test("skills cap at 8, dedupe, strip conjunctions, preserve A/B testing", () => {
    const input =
      "A/B testing, BigQuery, Amplitude, Lovable, and Figma, SQL, Tableau, Jira, Notion, Miro, Slack";
    const skills = normalizeSkillsList(input);
    expect(skills).toHaveLength(MAX_SKILLS);
    expect(skills[0]).toBe("A/B testing");
    expect(skills).not.toContain("and Figma");
    expect(skills).toHaveLength(8);
    expect(skills.join(", ")).not.toMatch(/, and /);
  });

  test("skills normalize Node.js and C++ intact", () => {
    expect(normalizeSkillsList("Node.js, C++, A/B testing")).toEqual([
      "Node.js",
      "C++",
      "A/B testing",
    ]);
  });

  test("work bullets cap at 4 and preserve metrics", () => {
    const input = [
      "• Reduced app loading failure rate by 40% and improved sprint velocity by 60%",
      "• Owned roadmap across 300+ enterprise customers generating ₹1.1 Cr",
      "• Shipped features reducing feedback-to-release cycle to 3 weeks",
      "• Led API redesign improving day-7 retention by 8%",
      "• Mentored 5 engineers",
      "• Ran weekly reviews",
    ].join("\n");
    const bullets = normalizeBulletList(input);
    expect(bullets).toHaveLength(MAX_WORK_BULLETS);
    expect(bullets[0]).toContain("60%");
    expect(bullets[1]).toContain("300+");
    expect(bullets[1]).toContain("₹1.1 Cr");
    expect(bullets[2]).toContain("3 weeks");
    expect(bullets[3]).toContain("8%");
  });
});

test("session cost caps are configured", () => {
  expect(MAX_AI_SESSION_CALLS).toBe(10);
  expect(MAX_JOBMATCH_SESSION_RUNS).toBe(3);
});
