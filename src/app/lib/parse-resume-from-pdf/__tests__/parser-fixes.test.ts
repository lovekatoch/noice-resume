import type { TextItem, ResumeSectionToLines } from "lib/parse-resume-from-pdf/types";
import {
  getBulletPointsFromLines,
  normalizeTextSpacing,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/bullet-points";
import { extractWorkExperience } from "lib/parse-resume-from-pdf/extract-resume-from-sections/extract-work-experience";
import { extractEducation } from "lib/parse-resume-from-pdf/extract-resume-from-sections/extract-education";
import { extractSkills } from "lib/parse-resume-from-pdf/extract-resume-from-sections/extract-skills";
import { matchCityAndState } from "lib/parse-resume-from-pdf/extract-resume-from-sections/extract-profile";
import { groupTextItemsIntoLines } from "lib/parse-resume-from-pdf/group-text-items-into-lines";

const makeItem = (
  text: string,
  y = 0,
  opts: { bold?: boolean } = {}
): TextItem => ({
  text,
  x: 0,
  y,
  width: Math.max(1, text.length * 5),
  height: 10,
  fontName: opts.bold ? "Helvetica-Bold" : "Helvetica",
  hasEOL: true,
});

const makeLine = (text: string, y: number, opts: { bold?: boolean } = {}) => [
  makeItem(text, y, opts),
];

describe("parser text fixes", () => {
  test("normalizeTextSpacing fixes currency and smart quote spacing", () => {
    expect(normalizeTextSpacing("generating₹1.1 Cr")).toBe("generating ₹1.1 Cr");
    expect(normalizeTextSpacing("the“Requirement Architect”skill")).toBe(
      "the “Requirement Architect” skill"
    );
  });

  test("rejoins wrapped and hyphenated bullet lines", () => {
    const lines = [
      makeLine("• Led API layer, role-", 0),
      makeLine("based access control for enterprise users", -10),
      makeLine("• Improved reporting by 40%", -20),
    ];
    expect(getBulletPointsFromLines(lines)).toEqual([
      "Led API layer, role-based access control for enterprise users",
      "Improved reporting by 40%",
    ]);
  });

  test("merges wrapped lines when no bullet glyphs exist", () => {
    const lines = [
      makeLine("Led API layer, role-", 0),
      makeLine("based access control for enterprise users", -10),
      makeLine("Improved reporting by 40%.", -20),
    ];
    expect(getBulletPointsFromLines(lines)).toEqual([
      "Led API layer, role-based access control for enterprise users",
      "Improved reporting by 40%.",
    ]);
  });

  test("keeps Product-Led Growth (PLG) as one phrase", () => {
    const lines = [makeLine("Product-Led", 0), makeLine("Growth (PLG)", -10)];
    expect(getBulletPointsFromLines(lines)).toEqual(["Product-Led Growth (PLG)"]);
  });

  test("broadened location regex matches Indian state formats", () => {
    expect(matchCityAndState(makeItem("Una, Himachal Pradesh"))).toBeTruthy();
    expect(matchCityAndState(makeItem("NYC, NY"))).toBeTruthy();
  });
});

describe("work experience extraction fixes", () => {
  test("drops phantom numeric entry and keeps the real role", () => {
    const sections: ResumeSectionToLines = {
      "WORK EXPERIENCE": [
        makeLine("Acme Corp", 100, { bold: true }),
        makeLine("Product Manager", 90),
        makeLine("Jan 2020 - Present", 85),
        makeLine("• Led roadmap for API layer", 80),
        makeLine("40%.", 30),
      ],
    };
    const { workExperiences } = extractWorkExperience(sections);
    expect(workExperiences).toHaveLength(1);
    expect(workExperiences[0].company).toBe("Acme Corp");
    expect(workExperiences[0].jobTitle).toBe("Product Manager");
    expect(workExperiences[0].company).not.toContain("40%");
  });

  test("splits duplicated company/title text into Company + Role", () => {
    const sections: ResumeSectionToLines = {
      "WORK EXPERIENCE": [
        makeLine("GetMega Real Money Gaming Product Manager", 100, {
          bold: true,
        }),
        makeLine("• Owned monetization and growth experiments", 90),
      ],
    };
    const { workExperiences } = extractWorkExperience(sections);
    expect(workExperiences).toHaveLength(1);
    expect(workExperiences[0].jobTitle).toBe("Product Manager");
    expect(workExperiences[0].company).toBe("GetMega Real Money Gaming");
  });

  test("inserts a space before (continued)", () => {
    const sections: ResumeSectionToLines = {
      "WORK EXPERIENCE": [
        makeLine("GetMega: Real Money Gaming(continued)", 100, { bold: true }),
        makeLine("Product Manager", 90),
        makeLine("• Built retention features", 80),
      ],
    };
    const { workExperiences } = extractWorkExperience(sections);
    expect(workExperiences[0].company).toBe(
      "GetMega: Real Money Gaming (continued)"
    );
    expect(workExperiences[0].jobTitle).toBe("Product Manager");
  });
});

describe("education GPA extraction fixes", () => {
  test("does not treat a lone number as GPA", () => {
    const sections: ResumeSectionToLines = {
      EDUCATION: [
        makeLine("Himachal Pradesh University", 100, { bold: true }),
        makeLine("Bachelor of Technology", 90),
        makeLine("2016 - 2020", 80),
        makeLine("4", 70),
      ],
    };
    const { educations } = extractEducation(sections);
    expect(educations).toHaveLength(1);
    expect(educations[0].gpa).toBe("");
  });

  test("extracts an explicit GPA", () => {
    const sections: ResumeSectionToLines = {
      EDUCATION: [
        makeLine("XYZ University", 100, { bold: true }),
        makeLine("Bachelor of Technology", 90),
        makeLine("2016 - 2020", 80),
        makeLine("GPA: 8.5", 70),
      ],
    };
    const { educations } = extractEducation(sections);
    expect(educations[0].gpa).toBe("8.5");
  });
});

describe("second-pass QA regressions", () => {
  test("splits two education entries and keeps bare GPA", () => {
    const sections: ResumeSectionToLines = {
      EDUCATION: [
        makeLine("Symbiosis Centre for Distance Learning - Pune", 100, { bold: true }),
        makeLine("PGDBA - Project Management", 92),
        makeLine("August 2024", 84),
        makeLine("CGPA 7.7", 76),
        makeLine("Himachal Pradesh University - Shimla", 68, { bold: true }),
        makeLine("B.Sc - Physics", 60),
        makeLine("May 2016", 52),
      ],
    };
    const { educations } = extractEducation(sections);
    expect(educations).toHaveLength(2);
    expect(educations[0].school).toContain("Symbiosis Centre for Distance Learning");
    expect(educations[0].degree).toContain("PGDBA");
    expect(educations[0].gpa).toBe("7.7");
    expect(educations[1].school).toContain("Himachal Pradesh University");
    expect(educations[1].degree).toContain("B.Sc");
  });

  test("nested role-only subsections inherit previous company; colon titles parsed", () => {
    const sections: ResumeSectionToLines = {
      "WORK EXPERIENCE": [
        makeLine("GetMega: Real Money Gaming", 200, { bold: true }),
        makeLine("Senior Manager: Product & QA", 190),
        makeLine("07/2023 - 11/2024", 185),
        makeLine("• Revamped the withdrawal process", 180),
        makeLine("Product Manager", 150),
        makeLine("10/2022 - 07/2023", 145),
        makeLine("• Increased multi-table gameplay", 140),
        makeLine("Allsec Technologies", 100, { bold: true }),
        makeLine("Telesales executive", 90),
        makeLine("07/2016 - 07/2017", 85),
        makeLine("• Managed sales of OLX ads", 80),
      ],
    };
    const { workExperiences } = extractWorkExperience(sections);
    expect(workExperiences).toHaveLength(3);
    expect(workExperiences[0].company).toBe("GetMega: Real Money Gaming");
    expect(workExperiences[0].jobTitle).toBe("Senior Manager: Product & QA");
    expect(workExperiences[1].company).toBe("GetMega: Real Money Gaming");
    expect(workExperiences[1].jobTitle).toBe("Product Manager");
    expect(workExperiences[2].company).toBe("Allsec Technologies");
    expect(workExperiences[2].jobTitle).toBe("Telesales executive");
  });

  test("normalizeTextSpacing fixes smart apostrophe and parentheses spacing", () => {
    expect(normalizeTextSpacing("Incubyte’ s")).toBe("Incubyte’s");
    expect(normalizeTextSpacing("( ₹1.8 Cr)with")).toBe("(₹1.8 Cr)with");
    expect(normalizeTextSpacing("by2 secondsby")).toBe("by2 secondsby");
  });

  test("drops page footer lines from bullet extraction", () => {
    const lines = [
      makeLine("• Implemented retention features lifting day-7 retention by 8%.", 0),
      makeLine("Love Katoch | Page 2 of 2", -10),
    ];
    expect(getBulletPointsFromLines(lines)).toEqual([
      "Implemented retention features lifting day-7 retention by 8%.",
    ]);
  });
});


test("groupTextItemsIntoLines restores spaces between adjacent words/items", () => {
  const mk = (text: string, x: number, hasEOL: boolean): TextItem => ({
    text,
    x,
    y: 100,
    width: text.length * 5,
    height: 10,
    fontName: "Helvetica",
    hasEOL,
  });
  const lines = groupTextItemsIntoLines([
    mk("₹1.1 crore", 0, false),
    mk("in", 52, false),
    mk("net", 64, true),
  ]);
  expect(lines[0].map((i) => i.text).join("")).toBe("₹1.1 crore in net");

  const lines2 = groupTextItemsIntoLines([
    mk("₹1.8 Cr)", 0, false),
    mk("with", 42, true),
  ]);
  expect(lines2[0].map((i) => i.text).join("")).toBe("₹1.8 Cr) with");
});

describe("round 4 QA regressions", () => {
  test("footer stripping preserves the bullet text on the same line", () => {
    const lines = [
      makeLine("• Reduced app loading failure rate by 40% and", 0),
      makeLine(
        "implementing skeleton loading, lifting day-7 retention by 8%. Love Katoch | Page 2 of 2",
        -10
      ),
    ];
    expect(getBulletPointsFromLines(lines)).toEqual([
      "Reduced app loading failure rate by 40% and implementing skeleton loading, lifting day-7 retention by 8%.",
    ]);
  });

  test("merges long hard-wrapped lines without bullet glyphs", () => {
    const lines = [
      makeLine(
        "Built internal tooling alongside automated quality checks and",
        0
      ),
      makeLine(
        "Atlassian MCP workflows to improve delivery velocity across teams",
        -10
      ),
      makeLine(
        "Prioritized roadmap using usage telemetry to isolate workflows driving",
        -20
      ),
      makeLine("80% of customer activity for high-impact investment", -30),
    ];
    expect(getBulletPointsFromLines(lines)).toEqual([
      "Built internal tooling alongside automated quality checks and Atlassian MCP workflows to improve delivery velocity across teams",
      "Prioritized roadmap using usage telemetry to isolate workflows driving 80% of customer activity for high-impact investment",
    ]);
  });

  test("merges bulleted Product-Led + Growth (PLG) split lines", () => {
    const lines = [
      makeLine("• Product-Led", 0),
      makeLine("• Growth (PLG), Agile & Scrum", -10),
    ];
    expect(getBulletPointsFromLines(lines)).toEqual([
      "Product-Led Growth (PLG), Agile & Scrum",
    ]);
  });

  test("extracts a letter grade for Symbiosis", () => {
    const sections: ResumeSectionToLines = {
      EDUCATION: [
        makeLine("Symbiosis Centre for Distance Learning (SCDL)", 100, {
          bold: true,
        }),
        makeLine("PGDBA - Project Management • A", 90),
        makeLine("August 2024", 80),
      ],
    };
    const { educations } = extractEducation(sections);
    expect(educations).toHaveLength(1);
    expect(educations[0].school).toContain("Symbiosis");
    expect(educations[0].gpa).toBe("A");
  });
});

describe("skills import", () => {
  test("splits a comma-separated skills blob into individual items", () => {
    const sections: ResumeSectionToLines = {
      SKILLS: [
        makeLine("SQL, Tableau, BigQuery, A/B testing, Node.js", 100),
      ],
    };
    const { skills } = extractSkills(sections);
    expect(skills.descriptions).toEqual([
      "SQL",
      "Tableau",
      "BigQuery",
      "A/B testing",
      "Node.js",
    ]);
  });
});
