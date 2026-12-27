import type { CSSProperties } from "react";

/** Friendly paper-sheet character that greets people near the final CTA. */
export function Mascot() {
  return (
    <div
      className="mascot-float relative mb-4 inline-flex items-center justify-center"
      style={{ "--sticker-rot": "-3deg" } as CSSProperties}
      aria-hidden="true"
    >
      <span
        className="fun-twinkle absolute -left-10 -top-2 text-[var(--fun-yellow)]"
        style={{ "--twinkle-delay": "-0.4s" } as CSSProperties}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2c.5 4.8 2.2 6.5 7 7-4.8.5-6.5 2.2-7 7-.5-4.8-2.2-6.5-7-7 4.8-.5 6.5-2.2 7-7Z" />
        </svg>
      </span>
      <span
        className="fun-twinkle absolute -right-9 top-1 text-[var(--fun-lime)]"
        style={{ "--twinkle-delay": "-1.6s" } as CSSProperties}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2c.5 4.8 2.2 6.5 7 7-4.8.5-6.5 2.2-7 7-.5-4.8-2.2-6.5-7-7 4.8-.5 6.5-2.2 7-7Z" />
        </svg>
      </span>

      <svg
        width="82"
        height="82"
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* paper sheet */}
        <path
          d="M23 11h35l19 19v47a8 8 0 0 1-8 8H23a8 8 0 0 1-8-8V19a8 8 0 0 1 8-8Z"
          fill="#F7F8F8"
        />
        {/* folded corner */}
        <path d="M58 11l19 19H65a7 7 0 0 1-7-7V11Z" fill="#C9CEd8" />
        <path
          d="M23 11h35l19 19v47a8 8 0 0 1-8 8H23a8 8 0 0 1-8-8V19a8 8 0 0 1 8-8Z"
          stroke="#08090A"
          strokeOpacity="0.12"
          strokeWidth="1.5"
        />
        {/* cheeks */}
        <circle cx="30" cy="51" r="3.4" fill="#FF7A66" opacity="0.55" />
        <circle cx="66" cy="51" r="3.4" fill="#FF7A66" opacity="0.55" />
        {/* eyes */}
        <g className="mascot-eyes">
          <ellipse cx="38" cy="42" rx="3.1" ry="3.8" fill="#101828" />
          <ellipse cx="58" cy="42" rx="3.1" ry="3.8" fill="#101828" />
          <circle cx="39.2" cy="40.6" r="1" fill="#FFFFFF" />
          <circle cx="59.2" cy="40.6" r="1" fill="#FFFFFF" />
        </g>
        {/* smile */}
        <path
          d="M40 52.5c3.2 4.2 12.8 4.2 16 0"
          stroke="#101828"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* little waving arm + sparkle */}
        <g className="mascot-wave">
          <path
            d="M82 52c6-1 9-5 9-10"
            stroke="#7170FF"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="91" cy="40" r="4" fill="#7170FF" />
        </g>
        <path
          d="M22 64c4 5 9 7 14 7"
          stroke="#101828"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* tiny badge on the paper */}
        <circle cx="76" cy="76" r="9" fill="#C9F25C" />
        <path
          d="m72 76 2.7 2.7L80 73.5"
          stroke="#15130C"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
