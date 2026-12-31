import type { Lines, TextItem } from "lib/parse-resume-from-pdf/types";

/**
 * List of bullet points
 * Reference: https://stackoverflow.com/questions/56540160/why-isnt-there-a-medium-small-black-circle-in-unicode
 * U+22C5   DOT OPERATOR (⋅)
 * U+2219   BULLET OPERATOR (∙)
 * U+1F784  BLACK SLIGHTLY SMALL CIRCLE (🞄)
 * U+2022   BULLET (•) -------- most common
 * U+2981   Z NOTATION SPOT (⦁)
 * U+26AB   MEDIUM BLACK CIRCLE (⚫︎)
 * U+25CF   BLACK CIRCLE (●)
 * U+2B24   BLACK LARGE CIRCLE (⬤)
 * U+26AC   MEDIUM SMALL WHITE CIRCLE ⚬
 * U+25CB   WHITE CIRCLE ○
 */
export const BULLET_POINTS = [
  "⋅",
  "∙",
  "🞄",
  "•",
  "⦁",
  "⚫︎",
  "●",
  "⬤",
  "⚬",
  "○",
  "▪",
  "▫",
  "◾",
  "◽",
  "■",
  "□",
  "‣",
  "⁃",
  "➢",
  "➤",
  "→",
  "✓",
  "✔",
  "✦",
  "★",
  "›",
  "▸",
  "▹",
  "►",
  "▶",
  "◦",
  "◆",
  "◇",
  "❖",
];

/**
 * Fix common PDF spacing corruptions: missing spaces around currency symbols
 * and smart quotes, e.g. "generating₹1.1 Cr" -> "generating ₹1.1 Cr" and
 * "the“Requirement Architect”skill" -> "the “Requirement Architect” skill".
 */
export const normalizeTextSpacing = (text: string): string =>
  text
    .replace(/([A-Za-z0-9])([₹$€£])/g, "$1 $2")
    .replace(/([A-Za-z0-9])“/g, "$1 “")
    .replace(/”([A-Za-z0-9])/g, "” $1")
    .replace(/([A-Za-z0-9])‘/g, "$1 ‘")
    .replace(/’\s+([A-Za-z])/g, "’$1")
    .replace(/’([A-Z])/g, "’ $1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+([)\].,;:!?])/g, "$1")
    .replace(/\.{2,}/g, ".")
    .trim();

const startsWithBullet = (text: string): boolean => {
  const trimmed = text.trimStart();
  if (/^[-*]\s+/.test(trimmed)) return true;
  if (/^[^\w\s]\s+/.test(trimmed)) return true;
  return BULLET_POINTS.some((bullet) => trimmed.startsWith(bullet));
};

const stripLeadingBullet = (text: string): string => {
  let result = text.trim();
  if (/^[-*]\s+/.test(result)) return result.replace(/^[-*]\s+/, "");
  if (/^[^\w\s]\s+/.test(result)) return result.replace(/^[^\w\s]\s+/, "");
  for (const bullet of BULLET_POINTS) {
    if (result.startsWith(bullet)) {
      result = result.slice(bullet.length).trimStart();
      break;
    }
  }
  return result;
};

const joinWrappedText = (prev: string, next: string): string => {
  const a = prev.trimEnd();
  const b = next.trimStart();
  if (!a) return b;
  if (!b) return a;
  // Rejoin hyphenated words split across lines: "role-" + "based" -> "role-based"
  if (/[-–—]$/.test(a)) return a + b;
  return `${a} ${b}`;
};

const shouldMergeContinuation = (prev: string, next: string): boolean => {
  const a = prev.trimEnd();
  const b = next.trimStart();
  if (!a || !b) return false;
  if (/[-–—]$/.test(a)) return true;
  // Next line starts lowercase / parenthesis -> wrapped continuation.
  if (/^[a-z(]/.test(b)) return true;
  // Prev ends with a comma -> clause continues.
  if (/,$/.test(a)) return true;
  // Previous line ends with a compound hyphenated word and the next line
  // starts with a capital letter, e.g. "Product-Led" + "Growth (PLG)".
  if (
    /\b[A-Za-z]+-[A-Za-z]+\s*$/.test(a) &&
    /^[A-Z0-9]/.test(b) &&
    a.split(/\s+/).length <= 4
  ) {
    return true;
  }
  // If previous line already ends a sentence, start a new item.
  if (/[.!?]$/.test(a)) return false;
  // Long line reaching the right margin: the next visual line is almost
  // certainly a hard-wrapped continuation, unless it starts a new action bullet.
  if (
    a.length >= 48 &&
    !/^(?:Led|Built|Drove|Improved|Launched|Managed|Designed|Developed|Increased|Reduced|Delivered|Owned|Created|Optimized|Streamlined|Spearheaded|Architected|Implemented|Analyzed|Negotiated|Coordinated|Partnered|Shipped|Scaled|Transformed|Established|Initiated|Executed|Grew|Generated|Accelerated|Automated|Migrated|Redesigned|Introduced|Achieved|Exceeded|Directed|Supervised|Mentored|Prioritized)\b/i.test(
      b
    )
  ) {
    return true;
  }
  return false;
};

const FOOTER_WITH_NAME_RE =
  /(?:^|(?<=[.!?]\s))[A-Z][A-Za-z'’-]+(?:\s+[A-Z][A-Za-z'’-]+){1,4}\s*\|\s*Page\s+\d+\s+of\s+\d+\s*$/i;
const FOOTER_PAGE_RE = /\s*\|?\s*Page\s+\d+\s+of\s+\d+\s*$/i;

/**
 * Remove a page footer ("… | Page 2 of 2") while preserving any real content
 * that shares the same extracted line.
 */
export const stripPageFooter = (text: string): string => {
  const withoutNamed = text.replace(FOOTER_WITH_NAME_RE, "");
  if (withoutNamed !== text) return withoutNamed.trim();
  return text.replace(FOOTER_PAGE_RE, "").trim();
};

export const isPageFooterText = (text: string): boolean =>
  /Page\s+\d+\s+of\s+\d+/i.test(text) && stripPageFooter(text) === "";

const linesToTexts = (lines: Lines): string[] =>
  lines
    .map((line) =>
      line
        .map((item) => item.text)
        .join(" ")
        .trim()
    )
    .map((text) => stripPageFooter(normalizeTextSpacing(text)))
    .filter(Boolean);

/**
 * Convert bullet point lines into a string array aka descriptions.
 */
export const getBulletPointsFromLines = (lines: Lines): string[] => {
  const lineTexts = linesToTexts(lines);
  if (lineTexts.length === 0) return [];

  // Primary: each bullet starts on its own line (optionally wrapped onto
  // following lines without a bullet marker).
  if (lineTexts.some(startsWithBullet)) {
    const bullets: string[] = [];
    let current = "";
    for (const line of lineTexts) {
      if (startsWithBullet(line)) {
        const nextBullet = stripLeadingBullet(line);
        const currentWords = current.trim().split(/\s+/).filter(Boolean);
        const isUnfinishedCompound =
          current.trim() !== "" &&
          currentWords.length <= 2 &&
          /[A-Za-z]-[A-Za-z]+$/.test(current.trim()) &&
          /^[A-Z0-9]/.test(nextBullet);
        if (isUnfinishedCompound) {
          current = joinWrappedText(current, nextBullet);
          continue;
        }
        if (current.trim()) bullets.push(current.trim());
        current = nextBullet;
      } else if (current) {
        current = joinWrappedText(current, line);
      }
    }
    if (current.trim()) bullets.push(current.trim());
    return bullets.filter(Boolean);
  }

  // Secondary: bullet characters are embedded in a single text blob.
  const joined = lineTexts.join(" ");
  const commonBulletPoint = getMostCommonBulletPoint(joined);
  if (joined.includes(commonBulletPoint)) {
    const firstBulletPointIndex = joined.indexOf(commonBulletPoint);
    const bulletStr =
      firstBulletPointIndex !== -1
        ? joined.slice(firstBulletPointIndex)
        : joined;
    return bulletStr
      .split(commonBulletPoint)
      .map((text) => normalizeTextSpacing(text))
      .filter((text) => !!text);
  }

  // Fallback: no bullet characters. Merge hard-wrapped continuation lines
  // instead of treating every visual line as a separate bullet.
  const descriptions: string[] = [];
  let current = "";
  for (const line of lineTexts) {
    if (!current) {
      current = line;
      continue;
    }
    if (shouldMergeContinuation(current, line)) {
      current = joinWrappedText(current, line);
    } else {
      descriptions.push(current.trim());
      current = line;
    }
  }
  if (current.trim()) descriptions.push(current.trim());
  return descriptions;
};

const getMostCommonBulletPoint = (str: string): string => {
  const bulletToCount: { [bullet: string]: number } = BULLET_POINTS.reduce(
    (acc: { [bullet: string]: number }, cur) => {
      acc[cur] = 0;
      return acc;
    },
    {}
  );
  let bulletWithMostCount = BULLET_POINTS[0];
  let bulletMaxCount = 0;
  for (let char of str) {
    if (bulletToCount.hasOwnProperty(char)) {
      bulletToCount[char]++;
      if (bulletToCount[char] > bulletMaxCount) {
        bulletWithMostCount = char;
        bulletMaxCount = bulletToCount[char];
      }
    }
  }
  return bulletWithMostCount;
};

const getFirstBulletPointLineIdx = (lines: Lines): number | undefined => {
  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i].map((item) => item.text).join(" ").trim();
    if (startsWithBullet(lineText)) return i;
  }
  return undefined;
};

// Only consider words that don't contain numbers
const isWord = (str: string) => /^[^0-9]+$/.test(str);
const hasAtLeast8Words = (item: TextItem) =>
  item.text.split(/\s/).filter(isWord).length >= 8;

export const getDescriptionsLineIdx = (lines: Lines): number | undefined => {
  // The main heuristic to determine descriptions is to check if has bullet point
  let idx = getFirstBulletPointLineIdx(lines);

  // Fallback heuristic if the main heuristic doesn't apply (e.g. LinkedIn resume) to
  // check if the line has at least 8 words
  if (idx === undefined) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.length === 1 && hasAtLeast8Words(line[0])) {
        idx = i;
        break;
      }
    }
  }

  return idx;
};
