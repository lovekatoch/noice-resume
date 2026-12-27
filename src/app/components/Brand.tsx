import type { CSSProperties } from "react";

interface BrandProps {
  className?: string;
  style?: CSSProperties;
}

/**
 * NoiceResume wordmark — Stamp cut drawn with the Taste Skill sign tool
 * (design-taste-frontend/scripts/sign.mjs). Single-colour SVG paths, so it
 * inherits currentColor and never depends on a web font at runtime.
 */
export const BrandWordmark = ({ className = "", style }: BrandProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 913.53 104"
    preserveAspectRatio="xMidYMid meet"
    className={className}
    style={style}
    aria-hidden="true"
    focusable="false"
  >
    <g fill="currentColor" fillRule="evenodd">
      <g transform="matrix(1 0 0 1 1 1)">
              <g transform="translate(0 0)">
                <path d="M2 5L37 2L62 52L58 5L89 1L90 97L59 100L32 53L36 98L4 101Q6 44 2 5Z" />
              </g>
              <g transform="translate(91.21 0)">
                <path d="M3 64C0 39 13 22 40 21Q81 18 81 60C81 85 65 101 40 101Q6 101 3 64Z M43 44Q32 41 31 61Q30 77 39 77Q49 78 51 61Q53 44 43 44Z" />
              </g>
              <g transform="translate(172.3 0)">
                <path d="M2 35L35 31L37 98L3 100Q6 59 2 35Z M1 16Q1 1 19 1Q37 0 37 13Q37 27 19 28Q1 29 1 16Z" />
              </g>
              <g transform="translate(211.52 0)">
                <path d="M78 53L50 56Q48 43 41 44Q31 44 31 61Q31 78 40 78Q48 79 50 65L79 69Q76 101 39 101Q0 100 1 61Q2 21 42 21Q75 21 78 53Z" />
              </g>
              <g transform="translate(293.45 0)">
                <path d="M30 67C31 81 45 84 50 73L79 75Q73 101 39 101Q1 101 1 63Q0 22 42 21Q83 20 80 67Z M30 53L52 52Q50 41 41 41Q31 41 30 53Z" />
              </g>
              <g transform="translate(375.11 0)">
                <path d="M1 4Q43 1 59 4Q85 8 85 34Q85 53 68 59L94 93L57 101L39 66L35 66L36 98L4 100Z M34 26L34 47Q54 47 53 35Q53 24 34 26Z" />
              </g>
              <g transform="translate(463.35 0)">
                <path d="M30 67C31 81 45 84 50 73L79 75Q73 101 39 101Q1 101 1 63Q0 22 42 21Q83 20 80 67Z M30 53L52 52Q50 41 41 41Q31 41 30 53Z" />
              </g>
              <g transform="translate(546.55 0)">
                <path d="M0 75L25 70Q26 81 38 81Q44 80 45 77C45 68 5 73 3 51Q0 27 30 23C53 19 71 27 74 43L49 49C47 44 43 41 38 41Q31 41 32 46Q32 50 49 51Q77 53 76 74C75 92 58 101 34 99Q7 99 0 75Z" />
              </g>
              <g transform="translate(623.8 0)">
                <path d="M1 24L32 22L33 65Q33 75 40 74Q50 74 48 49L47 25L78 22L80 99L52 100L51 86Q43 101 27 101Q2 101 3 67Z" />
              </g>
              <g transform="translate(705.56 0)">
                <path d="M2 26L31 22L30 40Q36 21 54 21Q69 21 73 38Q82 20 98 21Q121 21 120 52L122 97L91 100L90 59Q90 50 84 50Q75 50 76 65L77 98L47 100L47 59Q47 50 41 50C30 50 35 81 35 98L5 101Z" />
              </g>
              <g transform="translate(829.33 0)">
                <path d="M30 67C31 81 45 84 50 73L79 75Q73 101 39 101Q1 101 1 63Q0 22 42 21Q83 20 80 67Z M30 53L52 52Q50 41 41 41Q31 41 30 53Z" />
              </g>
      </g>
    </g>
  </svg>
);

/**
 * NR! lockup — N and R reuse the exact stamp-cut glyphs from the main
 * wordmark, paired with a matching exclamation mark in the same style.
 */
export const BrandLogo = ({ className = "", style }: BrandProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 248 104"
    preserveAspectRatio="xMidYMid meet"
    className={className}
    style={style}
    aria-hidden="true"
    focusable="false"
  >
    <g fill="currentColor" fillRule="evenodd">
      <g transform="matrix(1 0 0 1 1 1)">
        <g transform="translate(0 0)">
          <path d="M2 5L37 2L62 52L58 5L89 1L90 97L59 100L32 53L36 98L4 101Q6 44 2 5Z" />
        </g>
        <g transform="translate(96 0)">
          <path d="M1 4Q43 1 59 4Q85 8 85 34Q85 53 68 59L94 93L57 101L39 66L35 66L36 98L4 100Z M34 26L34 47Q54 47 53 35Q53 24 34 26Z" />
        </g>
        <g transform="translate(195 0)">
          <path d="M10 4Q29 1 48 5L45 65Q41 73 32 71Q22 73 16 68L7 64Q12 34 10 4Z M8 88Q8 76 26 77Q44 76 45 89Q45 102 27 101Q9 102 8 88Z" />
        </g>
      </g>
    </g>
  </svg>
);

/** Compact N stamp used for the favicon, app icons and small brand marks. */
export const BrandMark = ({ className = "", style }: BrandProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 94 104"
    preserveAspectRatio="xMidYMid meet"
    className={className}
    style={style}
    aria-hidden="true"
    focusable="false"
  >
    <g fill="currentColor" fillRule="evenodd">
      <g transform="matrix(1 0 0 1 1 1)">
        <path d="M2 5L37 2L62 52L58 5L89 1L90 97L59 100L32 53L36 98L4 101Q6 44 2 5Z" />
      </g>
    </g>
  </svg>
);

/** NR stamp monogram — secondary mark for places that need initials. */
export const BrandMonogram = ({ className = "", style }: BrandProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 191.41 104"
    preserveAspectRatio="xMidYMid meet"
    className={className}
    style={style}
    aria-hidden="true"
    focusable="false"
  >
    <g fill="currentColor" fillRule="evenodd">
      <g transform="matrix(1 0 0 1 1 1)">
            <g transform="translate(0 0)">
              <path d="M2 5L37 2L62 52L58 5L89 1L90 97L59 100L32 53L36 98L4 101Q6 44 2 5Z" />
            </g>
            <g transform="translate(93.41 0)">
              <path d="M1 4Q43 1 59 4Q85 8 85 34Q85 53 68 59L94 93L57 101L39 66L35 66L36 98L4 100Z M34 26L34 47Q54 47 53 35Q53 24 34 26Z" />
            </g>
      </g>
    </g>
  </svg>
);
