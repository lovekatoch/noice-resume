"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const INK = "#101828";
const MUTED = "#667085";
const LINE = "#E4E7EC";

const EXPERIENCE = [
  {
    company: "Linear",
    role: "Product Designer",
    date: "2022 — Now",
    bullets: [
      "Redesigned issue views used by 40k+ teams",
      "Built a motion system for core interactions",
    ],
  },
  {
    company: "Notion",
    role: "Product Designer",
    date: "2020 — 2022",
    bullets: [
      "Shipped templates marketplace from 0 to 1",
      "Partnered with brand on launch visuals",
    ],
  },
];

const SKILLS = [
  "Design Systems",
  "Prototyping",
  "Motion",
  "Figma",
  "User Research",
  "Workshops",
];

const EDUCATION = {
  school: "RISD",
  degree: "BFA, Graphic Design",
  date: "2016 — 2020",
};

const PROJECTS = [
  { name: "Portfolio OS", note: "Open-source case study kit" },
  { name: "Tiny Type", note: "Playful typography playground" },
];

const VARIANTS = [
  {
    id: "porygon",
    name: "Porygon",
    accent: "#5B5BD6",
    glow: "rgba(91, 91, 214, 0.55)",
  },
  {
    id: "lapras",
    name: "Lapras",
    accent: "#D97706",
    glow: "rgba(245, 158, 11, 0.5)",
  },
  {
    id: "ditto",
    name: "Ditto",
    accent: "#F0643C",
    glow: "rgba(240, 100, 60, 0.5)",
  },
  {
    id: "leafish",
    name: "Leafish",
    accent: "#15803D",
    glow: "rgba(34, 197, 94, 0.45)",
  },
] as const;

type Variant = (typeof VARIANTS)[number];

function Bullets({
  items,
  color = MUTED,
  dot = MUTED,
}: {
  items: string[];
  color?: string;
  dot?: string;
}) {
  return (
    <ul className="mt-[3px] space-y-[2px]">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-[4px] text-[6.3px] leading-[1.45]"
          style={{ color }}
        >
          <span
            className="mt-[2.5px] h-[2px] w-[2px] shrink-0 rounded-full"
            style={{ backgroundColor: dot }}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SkillChips({
  accent,
  soft,
  border,
  textColor = INK,
  className = "",
}: {
  accent?: string;
  soft?: string;
  border?: string;
  textColor?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-[3px] ${className}`}>
      {SKILLS.map((skill) => (
        <span
          key={skill}
          className="rounded-full px-[5px] py-[2px] text-[5.8px] font-medium leading-[1.2]"
          style={{
            backgroundColor: soft ?? "#F2F4F7",
            color: accent ?? textColor,
            border: border ? `1px solid ${border}` : undefined,
          }}
        >
          {skill}
        </span>
      ))}
    </div>
  );
}

function PorygonMock({ accent }: { accent: string }) {
  const heading = (label: string) => (
    <div
      className="mt-[10px] px-[6px] py-[3px] text-[6px] font-bold uppercase leading-[1.3] tracking-[0.15em] text-white"
      style={{ backgroundColor: accent }}
    >
      {label}
    </div>
  );

  return (
    <div className="flex h-full flex-col p-[7%]">
      <div
        className="grid grid-cols-[1.15fr_1fr]"
        style={{ border: "1px solid #CBD5E1" }}
      >
        <div
          className="p-[8px]"
          style={{ borderRight: "1px solid #CBD5E1" }}
        >
          <div
            className="text-[16px] font-bold leading-none tracking-[-0.02em]"
            style={{ color: INK }}
          >
            Maya Chen
          </div>
          <div
            className="mt-[4px] text-[6.5px] font-semibold uppercase leading-none tracking-[0.14em]"
            style={{ color: accent }}
          >
            Product Designer
          </div>
        </div>
        <div
          className="flex flex-col justify-center gap-[2px] p-[8px] text-[6.2px] leading-[1.35]"
          style={{ color: MUTED }}
        >
          <span>maya@email.com</span>
          <span>San Francisco, CA</span>
          <span>maya.design</span>
        </div>
      </div>

      <p className="mt-[8px] text-[6.3px] leading-[1.5]" style={{ color: MUTED }}>
        Product designer who turns messy flows into interfaces people actually
        enjoy using.
      </p>

      {heading("Experience")}
      {EXPERIENCE.map((role) => (
        <div key={role.company} className="mt-[6px]">
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-[7.6px] font-bold" style={{ color: INK }}>
              {role.company}{" "}
              <span className="font-medium" style={{ color: MUTED }}>
                · {role.role}
              </span>
            </div>
            <span className="shrink-0 text-[5.8px]" style={{ color: MUTED }}>
              {role.date}
            </span>
          </div>
          <Bullets items={role.bullets} />
        </div>
      ))}

      {heading("Projects")}
      <div className="mt-[6px]">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-[7.4px] font-bold" style={{ color: INK }}>
            Portfolio OS{" "}
            <span className="font-medium" style={{ color: MUTED }}>
              · {PROJECTS[0].note}
            </span>
          </div>
          <span className="shrink-0 text-[5.8px]" style={{ color: MUTED }}>
            2024
          </span>
        </div>
      </div>

      {heading("Skills")}
      <SkillChips
        className="mt-[6px]"
        accent={accent}
        soft="#F4F4FF"
        border="#DCDCFB"
      />

      {heading("Education")}
      <div className="mt-[5px] flex items-baseline justify-between gap-2 text-[6.3px]">
        <span style={{ color: INK }}>
          <span className="font-bold">{EDUCATION.school}</span> ·{" "}
          {EDUCATION.degree}
        </span>
        <span className="shrink-0 text-[5.8px]" style={{ color: MUTED }}>
          {EDUCATION.date}
        </span>
      </div>
    </div>
  );
}

function LaprasMock({ accent }: { accent: string }) {
  const card = (title: string, body: ReactNode, className = "") => (
    <div
      className={`relative rounded-[7px] bg-white px-[9px] pb-[8px] pt-[11px] ${className}`}
      style={{ border: `1px solid ${LINE}` }}
    >
      <span
        className="absolute -top-[5px] left-[8px] bg-white px-[4px] text-[5.8px] font-bold uppercase leading-none tracking-[0.14em]"
        style={{ color: accent }}
      >
        {title}
      </span>
      {body}
    </div>
  );

  return (
    <div className="flex h-full flex-col gap-[7px] p-[6.5%]">
      <div
        className="rounded-[7px] px-[10px] py-[9px]"
        style={{ backgroundColor: `${accent}12`, border: `1px solid ${accent}33` }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div
              className="text-[16px] font-bold leading-none tracking-[-0.02em]"
              style={{ color: INK }}
            >
              Maya Chen
            </div>
            <div
              className="mt-[4px] text-[6.5px] font-semibold uppercase leading-none tracking-[0.12em]"
              style={{ color: accent }}
            >
              Product Designer
            </div>
          </div>
          <div
            className="flex flex-col items-end gap-[2px] text-[5.9px] leading-[1.35]"
            style={{ color: MUTED }}
          >
            <span>maya@email.com</span>
            <span>San Francisco, CA</span>
            <span>maya.design</span>
          </div>
        </div>
      </div>

      {card(
        "Profile",
        <p className="text-[6.3px] leading-[1.5]" style={{ color: MUTED }}>
          Product designer who turns messy flows into interfaces people actually
          enjoy using.
        </p>
      )}

      {card(
        "Experience",
        <div className="space-y-[6px]">
          {EXPERIENCE.map((role) => (
            <div key={role.company}>
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-[7.5px] font-bold" style={{ color: INK }}>
                  {role.company}{" "}
                  <span className="font-medium" style={{ color: MUTED }}>
                    · {role.role}
                  </span>
                </div>
                <span className="shrink-0 text-[5.8px]" style={{ color: MUTED }}>
                  {role.date}
                </span>
              </div>
              <Bullets items={role.bullets.slice(0, role.company === "Linear" ? 2 : 1)} />
            </div>
          ))}
        </div>
      )}

      {card(
        "Skills",
        <SkillChips accent={accent} soft={`${accent}10`} border={`${accent}30`} />
      )}

      {card(
        "Education",
        <div className="flex items-baseline justify-between gap-2 text-[6.3px]">
          <span style={{ color: INK }}>
            <span className="font-bold">{EDUCATION.school}</span> ·{" "}
            {EDUCATION.degree}
          </span>
          <span className="shrink-0 text-[5.8px]" style={{ color: MUTED }}>
            {EDUCATION.date}
          </span>
        </div>
      )}
    </div>
  );
}

function DittoMock({ accent }: { accent: string }) {
  const heading = (label: string) => (
    <div
      className="text-[5.9px] font-bold uppercase leading-none tracking-[0.15em]"
      style={{ color: accent }}
    >
      {label}
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      <div
        className="px-[8%] pb-[10px] pt-[8%] text-white"
        style={{ backgroundColor: accent }}
      >
        <div className="text-[17px] font-bold leading-none tracking-[-0.02em]">
          Maya Chen
        </div>
        <div className="mt-[4px] text-[7px] font-medium uppercase leading-none tracking-[0.14em] text-white/80">
          Product Designer
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-x-[6px] gap-y-[2px] px-[8%] py-[6px] text-[5.9px]"
        style={{ backgroundColor: "#F8FAFC", color: MUTED, borderBottom: `1px solid ${LINE}` }}
      >
        <span>maya@email.com</span>
        <span aria-hidden="true">•</span>
        <span>San Francisco, CA</span>
        <span aria-hidden="true">•</span>
        <span>maya.design</span>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside
          className="w-[32%] shrink-0 px-[7%] py-[10px]"
          style={{ backgroundColor: "#F4F5F7" }}
        >
          {heading("Skills")}
          <div className="mt-[5px] flex flex-col gap-[3px]">
            {SKILLS.map((skill) => (
              <span
                key={skill}
                className="text-[6px] leading-[1.35]"
                style={{ color: INK }}
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="mt-[10px]">{heading("Education")}</div>
          <div className="mt-[4px] text-[6.1px] leading-[1.4]" style={{ color: INK }}>
            <div className="font-bold">{EDUCATION.school}</div>
            <div style={{ color: MUTED }}>{EDUCATION.degree}</div>
            <div className="mt-[1px] text-[5.6px]" style={{ color: MUTED }}>
              {EDUCATION.date}
            </div>
          </div>

          <div className="mt-[10px]">{heading("Toolkit")}</div>
          <div className="mt-[4px] text-[6px] leading-[1.5]" style={{ color: MUTED }}>
            Figma
            <br />
            After Effects
            <br />
            Framer
          </div>
        </aside>

        <div className="min-w-0 flex-1 px-[8%] py-[10px]">
          {heading("Experience")}
          <div className="mt-[6px] space-y-[7px]">
            {EXPERIENCE.map((role) => (
              <div key={role.company}>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-[7.4px] font-bold" style={{ color: INK }}>
                    {role.role}
                  </div>
                  <span className="shrink-0 text-[5.6px]" style={{ color: MUTED }}>
                    {role.date}
                  </span>
                </div>
                <div className="text-[6px] font-medium" style={{ color: accent }}>
                  {role.company}
                </div>
                <Bullets items={role.bullets.slice(0, role.company === "Linear" ? 2 : 1)} />
              </div>
            ))}
          </div>

          <div className="mt-[10px]">{heading("Projects")}</div>
          <div className="mt-[6px] space-y-[5px]">
            {PROJECTS.map((project) => (
              <div key={project.name}>
                <div className="text-[6.8px] font-bold" style={{ color: INK }}>
                  {project.name}
                </div>
                <div className="text-[5.9px]" style={{ color: MUTED }}>
                  {project.note}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LeafishMock({ accent }: { accent: string }) {
  const heading = (label: string) => (
    <div
      className="flex items-center gap-[4px] text-[5.9px] font-bold uppercase leading-none tracking-[0.15em]"
      style={{ color: accent }}
    >
      <span
        className="h-[2px] w-[8px] rounded-full"
        style={{ backgroundColor: accent }}
      />
      {label}
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      <div
        className="px-[8%] pb-[10px] pt-[8%]"
        style={{ backgroundColor: `${accent}16` }}
      >
        <div
          className="text-[17px] font-bold leading-none tracking-[-0.02em]"
          style={{ color: accent }}
        >
          Maya Chen
        </div>
        <div className="mt-[3px] text-[6.5px] font-semibold uppercase leading-none tracking-[0.12em]" style={{ color: INK }}>
          Product Designer
        </div>
        <p className="mt-[7px] text-[6.3px] leading-[1.5]" style={{ color: "#475467" }}>
          Product designer who turns messy flows into interfaces people actually
          enjoy using.
        </p>
      </div>

      <div
        className="flex flex-wrap items-center gap-x-[6px] gap-y-[2px] border-y bg-white px-[8%] py-[5px] text-[5.9px]"
        style={{ borderColor: LINE, color: MUTED }}
      >
        <span>maya@email.com</span>
        <span aria-hidden="true">•</span>
        <span>San Francisco, CA</span>
        <span aria-hidden="true">•</span>
        <span>maya.design</span>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 px-[8%] py-[10px]">
          {heading("Experience")}
          <div className="mt-[6px] space-y-[7px]">
            {EXPERIENCE.map((role) => (
              <div key={role.company}>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-[7.4px] font-bold" style={{ color: INK }}>
                    {role.company}{" "}
                    <span className="font-medium" style={{ color: MUTED }}>
                      · {role.role}
                    </span>
                  </div>
                  <span className="shrink-0 text-[5.6px]" style={{ color: MUTED }}>
                    {role.date}
                  </span>
                </div>
                <Bullets
                  items={role.bullets.slice(0, role.company === "Linear" ? 2 : 1)}
                  dot={accent}
                />
              </div>
            ))}
          </div>

          <div className="mt-[10px]">{heading("Projects")}</div>
          <div className="mt-[6px] space-y-[5px]">
            {PROJECTS.map((project) => (
              <div key={project.name} className="flex items-baseline justify-between gap-2">
                <div className="text-[6.8px] font-bold" style={{ color: INK }}>
                  {project.name}{" "}
                  <span className="font-medium" style={{ color: MUTED }}>
                    · {project.note}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside
          className="w-[36%] shrink-0 space-y-[9px] px-[7%] py-[10px]"
          style={{ backgroundColor: `${accent}0C`, borderLeft: `1px solid ${accent}1F` }}
        >
          <div>
            {heading("Skills")}
            <div className="mt-[5px] flex flex-wrap gap-[3px]">
              {SKILLS.slice(0, 5).map((skill) => (
                <span
                  key={skill}
                  className="rounded-[3px] bg-white px-[4px] py-[2px] text-[5.5px] font-medium leading-[1.2]"
                  style={{ color: INK, border: `1px solid ${accent}26` }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            {heading("Education")}
            <div className="mt-[5px] text-[6.1px] leading-[1.4]" style={{ color: INK }}>
              <div className="font-bold">{EDUCATION.school}</div>
              <div style={{ color: MUTED }}>{EDUCATION.degree}</div>
              <div className="mt-[1px] text-[5.6px]" style={{ color: MUTED }}>
                {EDUCATION.date}
              </div>
            </div>
          </div>

          <div>
            {heading("Currently")}
            <div className="mt-[5px] text-[5.9px] leading-[1.5]" style={{ color: MUTED }}>
              Learning motion design
              <br />
              Mentoring 2 juniors
              <br />
              Open to staff roles
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function renderVariant(variant: Variant): ReactNode {
  switch (variant.id) {
    case "porygon":
      return <PorygonMock accent={variant.accent} />;
    case "lapras":
      return <LaprasMock accent={variant.accent} />;
    case "ditto":
      return <DittoMock accent={variant.accent} />;
    case "leafish":
      return <LeafishMock accent={variant.accent} />;
  }
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

function CheckIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function SparkleIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2c.5 4.8 2.2 6.5 7 7-4.8.5-6.5 2.2-7 7-.5-4.8-2.2-6.5-7-7 4.8-.5 6.5-2.2 7-7Z" />
      <path d="M19 14c.25 2.2 1 3 3 3.2-2 .2-2.75 1-3 3.2-.25-2.2-1-3-3-3.2 2-.2 2.75-1 3-3.2Z" />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 3h5v5" />
      <path d="M4 20 21 3" />
      <path d="M21 16v5h-5" />
      <path d="M15 15l6 6" />
      <path d="M4 4l5 5" />
    </svg>
  );
}

/**
 * Interactive hero visual: a tilted resume page that cycles through four
 * template personalities, tilts toward the pointer, and shuffles on click.
 */
export function HeroResumeDeck() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = usePrefersReducedMotion();
  const tiltRef = useRef<HTMLDivElement>(null);

  const variant = VARIANTS[index];

  useEffect(() => {
    if (paused || reduced) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % VARIANTS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [paused, reduced]);

  const shuffle = () => {
    setIndex((current) => {
      const step = 1 + Math.floor(Math.random() * (VARIANTS.length - 1));
      return (current + step) % VARIANTS.length;
    });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transition = "transform 140ms ease-out";
    el.style.transform = `rotateY(${(-6 + px * 14).toFixed(2)}deg) rotateX(${(
      2 -
      py * 10
    ).toFixed(2)}deg) rotateZ(-1.5deg)`;
  };

  const handlePointerLeave = () => {
    setPaused(false);
    const el = tiltRef.current;
    if (!el) return;
    el.style.transition = "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = "";
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setPaused(true);
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[430px] px-5 pb-2 pt-5 sm:px-8"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <span className="sr-only">Previewing the {variant.name} template</span>

      {/* Ambient colour wash behind the page */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70"
          style={{
            background: `radial-gradient(circle, ${variant.glow} 0%, transparent 68%)`,
            transition: "background 600ms ease",
          }}
        />
        <div className="fun-blob -right-2 top-6 h-28 w-28 bg-[var(--fun-lime)] opacity-20" style={{ animationDuration: "13s" }} />
        <div className="fun-blob -left-3 bottom-10 h-24 w-24 bg-[var(--fun-sky)] opacity-20" style={{ animationDuration: "17s", animationDelay: "-5s" }} />
      </div>

      <div
        ref={tiltRef}
        className="hero-deck-tilt relative mx-auto w-full max-w-[328px]"
        style={{ "--deck-glow": variant.glow } as CSSProperties}
      >
        {/* Floating stickers */}
        <span
          className="fun-float pointer-events-none absolute -top-3 left-3 z-20 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none text-[#15130C] shadow-lg sm:left-1"
          style={
            {
              backgroundColor: "var(--fun-lime)",
              "--sticker-rot": "-7deg",
              "--float-delay": "-0.8s",
            } as CSSProperties
          }
        >
          <CheckIcon />
          ATS-ready
        </span>

        <span
          className="fun-float pointer-events-none absolute -right-2 -top-2 z-20 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none text-[#15130C] shadow-lg sm:-right-5"
          style={
            {
              backgroundColor: "var(--fun-yellow)",
              "--sticker-rot": "6deg",
              "--float-delay": "-2.2s",
            } as CSSProperties
          }
        >
          <SparkleIcon size={11} />
          1 page
        </span>

        <span
          className="fun-float pointer-events-none absolute -bottom-3 left-1 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold leading-none text-[#1B0D0A] shadow-lg"
          style={
            {
              backgroundColor: "var(--fun-coral)",
              "--sticker-rot": "4deg",
              "--float-delay": "-3.1s",
            } as CSSProperties
          }
        >
          <SparkleIcon size={11} />
          No sign-up
        </span>

        <span
          className="fun-twinkle pointer-events-none absolute -left-5 top-[44%] z-20 text-[var(--fun-yellow)]"
          style={{ "--twinkle-delay": "-0.6s" } as CSSProperties}
          aria-hidden="true"
        >
          <SparkleIcon size={20} />
        </span>
        <span
          className="fun-twinkle pointer-events-none absolute -right-4 bottom-16 z-20 text-[var(--fun-violet)]"
          style={{ "--twinkle-delay": "-1.8s" } as CSSProperties}
          aria-hidden="true"
        >
          <SparkleIcon size={16} />
        </span>

        <button
          type="button"
          onClick={shuffle}
          className="resume-paper block w-full cursor-pointer appearance-none overflow-hidden rounded-[12px] p-0 text-left"
          style={{ aspectRatio: "0.72" }}
          aria-label={`${variant.name} template preview. Click to shuffle a different layout.`}
        >
          <div key={variant.id} className="resume-swap h-full w-full">
            {renderVariant(variant)}
          </div>
        </button>
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <div className="flex items-center gap-1" aria-label="Choose a template preview">
          {VARIANTS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Preview ${item.name}`}
              aria-pressed={i === index}
              className="flex h-7 w-7 items-center justify-center rounded-full"
            >
              <span
                className="deck-dot block"
                aria-current={i === index ? "true" : "false"}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={shuffle}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium leading-none text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-white/[0.06]"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <ShuffleIcon />
          Shuffle
        </button>
      </div>
    </div>
  );
}
