import type { CSSProperties, ReactElement } from "react";
import { TEMPLATE_META } from "lib/templates";

type IconName =
  | "bolt"
  | "star"
  | "layers"
  | "check"
  | "lock"
  | "doc"
  | "upload"
  | "spark";

interface MarqueeItem {
  label: string;
  bg: string;
  icon: IconName;
  rotate: string;
}

const ITEMS: MarqueeItem[] = [
  { label: "actually free", bg: "var(--fun-lime)", icon: "bolt", rotate: "-1.6deg" },
  { label: "no account needed", bg: "var(--fun-yellow)", icon: "star", rotate: "1.2deg" },
  { label: `${TEMPLATE_META.length} layouts`, bg: "var(--fun-coral)", icon: "layers", rotate: "-0.9deg" },
  { label: "ATS-ready", bg: "var(--fun-sky)", icon: "check", rotate: "1.4deg" },
  { label: "stays on your device", bg: "var(--fun-violet)", icon: "lock", rotate: "-1.1deg" },
  { label: "PDF in seconds", bg: "var(--fun-pink)", icon: "doc", rotate: "1deg" },
  { label: "import your old PDF", bg: "var(--fun-lime)", icon: "upload", rotate: "-1.3deg" },
  { label: "no watermark", bg: "var(--fun-yellow)", icon: "spark", rotate: "1.2deg" },
];

function PillIcon({ name }: { name: IconName }): ReactElement {
  const common = {
    width: 12,
    height: 12,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 13 9 5 9-5" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12.5 2.5 2.5L16 9.5" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common}>
          <rect x="4" y="10" width="16" height="11" rx="2.5" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
      );
    case "doc":
      return (
        <svg {...common}>
          <path d="M6 3h8l4 4v14H6V3Z" />
          <path d="M14 3v5h5M9 13h6M9 17h4" />
        </svg>
      );
    case "upload":
      return (
        <svg {...common}>
          <path d="M12 16V4m0 0L7 9m5-5 5 5" />
          <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
        </svg>
      );
  }
}

function PillGroup({ hidden }: { hidden?: boolean }) {
  return (
    <div className="marquee-group" aria-hidden={hidden ? "true" : undefined}>
      {ITEMS.map((item, index) => (
        <span
          key={`${item.label}-${index}`}
          className="fun-pill"
          style={{ backgroundColor: item.bg, transform: `rotate(${item.rotate})` }}
        >
          <PillIcon name={item.icon} />
          {item.label}
        </span>
      ))}
    </div>
  );
}

/** Full-bleed tilted ticker of candy-coloured highlight pills. */
export function Marquee() {
  return (
    <section aria-label="NoiceResume highlights" className="relative overflow-hidden py-7 md:py-9">
      <div
        className="marquee border-y py-4 md:py-5"
        style={
          {
            backgroundColor: "rgba(255,255,255,0.018)",
            borderColor: "var(--border)",
            transform: "rotate(-1.1deg) scale(1.035)",
          } as CSSProperties
        }
      >
        <div className="marquee-track">
          <PillGroup />
          <PillGroup hidden />
        </div>
      </div>
    </section>
  );
}
