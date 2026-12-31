import type { TextItem, ResumeSectionToLines } from "lib/parse-resume-from-pdf/types";
import {
  getBulletPointsFromLines,
  normalizeTextSpacing,
} from "lib/parse-resume-from-pdf/extract-resume-from-sections/lib/bullet-points";
import { extractWorkExperience } from "lib/parse-resume-from-pdf/extract-resume-from-sections/extract-work-experience";
import { extractEducation } from "lib/parse-resume-from-pdf/extract-resume-from-sections/extract-education";
import { matchCityAndState } from "lib/parse-resume-from-pdf/extract-resume-from-sections/extract-profile";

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
