"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getTemplateHref, TEMPLATE_META, type TemplateMeta } from "lib/templates";
import { captureTemplateBrowsed } from "lib/analytics";
import { SpotlightCard } from "components/fun/SpotlightCard";
import { Reveal } from "components/fun/Reveal";

const COUNT = TEMPLATE_META.length;
const TOP_COUNT = Math.ceil(COUNT / 2);
const TOP_ROW = TEMPLATE_META.slice(0, TOP_COUNT);
const BOTTOM_ROW = TEMPLATE_META.slice(TOP_COUNT);
const BOTTOM_LEFT = BOTTOM_ROW.slice(0, Math.floor(BOTTOM_ROW.length / 2));
const BOTTOM_RIGHT = BOTTOM_ROW.slice(Math.floor(BOTTOM_ROW.length / 2));

/** Gentle vertical wave so the wall reads as a spread of layouts, not a table. */
const WALL_OFFSETS = [4, 1, 0, 0, 0, 1, 4];

const TEMPLATE_ACCENTS: Record<string, string> = {
  "executive-simple": "#60A5FA",
  "sb2nov-modern": "#2DD4BF",
  stackoverflow: "#FB923C",
  onyx: "#A78BFA",
  rhyhorn: "#F472B6",
  azurill: "#38BDF8",
  gengar: "#8B5CF6",
  ink: "#94A3B8",
  harvard: "#F87171",
  porygon: "#818CF8",
  lapras: "#FBBF24",
  ditto: "#FF7A59",
  leafish: "#34D399",
};

function getAccent(id: string): string {
  return TEMPLATE_ACCENTS[id] ?? "#7170FF";
}

function ArrowUpRight() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-[var(--fun-lime)]"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function TemplateCard({
  template,
  compact = false,
  duplicate = false,
}: {
  template: TemplateMeta;
  compact?: boolean;
  duplicate?: boolean;
}) {
  const accent = getAccent(template.id);

  return (
    <Link
      href={getTemplateHref(template.id)}
      aria-label={`Use ${template.name} template`}
      aria-hidden={duplicate ? "true" : undefined}
      tabIndex={duplicate ? -1 : undefined}
      className="group block h-full rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]"
    >
      <SpotlightCard
        color={`${accent}26`}
        className="template-card flex h-full flex-col rounded-[10px] p-2"
        style={
          {
            "--tpl-accent": accent,
            "--tpl-glow": `${accent}66`,
          } as CSSProperties
        }
      >
        <div className="tpl-preview overflow-hidden rounded-[6px] bg-white ring-1 ring-black/[0.08]">
          <Image
            src={template.preview}
            alt={template.alt}
            width={1700}
            height={1320}
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
        </div>
        <div
          className={`flex items-center justify-between gap-2 px-1.5 ${
            compact ? "mt-1.5 pb-0.5" : "mt-2 pb-0.5"
          }`}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span
              className={`truncate font-[510] text-[var(--fg)] ${
                compact ? "text-[12px] leading-[18px]" : "text-[13px] leading-[18px]"
              }`}
            >
              {template.name}
            </span>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 text-[11px] font-normal leading-[18px] text-[var(--muted)] transition-colors group-hover:text-[var(--fg)] ${
              compact ? "hidden sm:inline-flex" : ""
            }`}
          >
            Use
            <ArrowUpRight />
          </span>
        </div>
      </SpotlightCard>
    </Link>
  );
}

function CountTile() {
  return (
    <div className="tpl-count-tile flex h-full flex-col justify-between rounded-[10px] p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
          Every layout
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="shrink-0 text-[var(--fun-yellow)]"
        >
          <path d="M12 2c.5 4.8 2.2 6.5 7 7-4.8.5-6.5 2.2-7 7-.5-4.8-2.2-6.5-7-7 4.8-.5 6.5-2.2 7-7Z" />
        </svg>
      </div>
      <div>
        <p className="font-body text-[42px] font-[590] leading-none tracking-[-0.04em] text-[var(--fg)] tabular-nums">
          {COUNT}
        </p>
        <p className="mt-2 text-[13px] font-[510] leading-[18px] text-[var(--fg)]">
          free templates
        </p>
        <p className="mt-0.5 text-[11px] leading-[16px] text-[var(--muted)]">
          All included. No paywall.
        </p>
      </div>
    </div>
  );
}

function MobileMarquee({
  paused,
  onToggle,
}: {
  paused: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="lg:hidden">
      <div className="mb-3 flex items-center justify-between gap-3 px-6">
        <div
          className="inline-flex items-baseline gap-1.5 rounded-full border px-3 py-1.5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <span className="text-[16px] font-[590] leading-none tabular-nums text-[var(--fg)]">
            {COUNT}
          </span>
          <span className="text-[13px] font-[510] leading-none text-[var(--fg)]">
            free templates
          </span>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={paused ? "Resume template scroll" : "Pause template scroll"}
          aria-pressed={paused}
          className="motion-reduce:hidden inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[var(--fg)] transition-colors hover:bg-white/[0.06]"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          {paused ? (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5-12-7.5Z" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4.5" width="4" height="15" rx="1" />
              <rect x="14" y="4.5" width="4" height="15" rx="1" />
            </svg>
          )}
        </button>
      </div>

      <div
        className="tpl-marquee overflow-hidden pb-1"
        data-paused={paused ? "true" : undefined}
      >
        <div className="tpl-marquee-track" style={{ animationDuration: "46s" }}>
          {[0, 1].map((group) => (
            <div
              key={group}
              className={`tpl-marquee-group ${group === 1 ? "tpl-marquee-dup" : ""}`}
              aria-hidden={group === 1 ? "true" : undefined}
            >
              {TOP_ROW.map((template) => (
                <div
                  key={`${template.id}-${group}`}
                  className="w-[40vw] min-w-[140px] max-w-[176px] shrink-0"
                >
                  <TemplateCard template={template} compact duplicate={group === 1} />
                </div>
              ))}
            </div>
          ))}
        </div>

        <div
          className="tpl-marquee-track tpl-marquee-track-reverse mt-3"
          style={{ animationDuration: "52s" }}
        >
          {[0, 1].map((group) => (
            <div
              key={group}
              className={`tpl-marquee-group ${group === 1 ? "tpl-marquee-dup" : ""}`}
              aria-hidden={group === 1 ? "true" : undefined}
            >
              {BOTTOM_ROW.map((template) => (
                <div
                  key={`${template.id}-${group}`}
                  className="w-[40vw] min-w-[140px] max-w-[176px] shrink-0"
                >
                  <TemplateCard template={template} compact duplicate={group === 1} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const TemplateShowcase = () => {
  const router = useRouter();
  const rollIntervalRef = useRef<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [rollIndex, setRollIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    captureTemplateBrowsed({ templateCount: COUNT });
  }, []);

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current !== null) {
        window.clearInterval(rollIntervalRef.current);
      }
    };
  }, []);

  const handleSurprise = () => {
    if (rolling) return;
    const pick = Math.floor(Math.random() * COUNT);
    const reduceMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      router.push(getTemplateHref(TEMPLATE_META[pick].id));
      return;
    }
    setRolling(true);
    let ticks = 0;
    rollIntervalRef.current = window.setInterval(() => {
      setRollIndex(Math.floor(Math.random() * COUNT));
      ticks += 1;
      if (ticks >= 9) {
        if (rollIntervalRef.current !== null) {
          window.clearInterval(rollIntervalRef.current);
          rollIntervalRef.current = null;
        }
        router.push(getTemplateHref(TEMPLATE_META[pick].id));
      }
    }, 65);
  };

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[18%] -z-0 h-[440px] w-[92%] max-w-[1320px] -translate-x-1/2 opacity-80"
        style={{
          background:
            "radial-gradient(closest-side, rgba(113,112,255,0.12), transparent 72%)",
        }}
      />

      <Reveal>
        {/* Mobile / tablet: two drifting rows show several templates at once */}
        <MobileMarquee paused={paused} onToggle={() => setPaused((p) => !p)} />

        {/* Desktop: the full wall — 13 previews plus the count tile */}
        <div className="relative mx-auto hidden w-full max-w-[1400px] px-6 lg:block">
          <div className="grid grid-cols-7 gap-3 xl:gap-4">
            {TOP_ROW.map((template, index) => (
              <div
                key={template.id}
                style={{ transform: `translateY(${WALL_OFFSETS[index] ?? 0}px)` }}
              >
                <TemplateCard template={template} />
              </div>
            ))}

            {BOTTOM_LEFT.map((template, index) => (
              <div
                key={template.id}
                style={{ transform: `translateY(${WALL_OFFSETS[index] ?? 0}px)` }}
              >
                <TemplateCard template={template} />
              </div>
            ))}

            <div
              style={{
                transform: `translateY(${WALL_OFFSETS[BOTTOM_LEFT.length] ?? 0}px)`,
              }}
            >
              <CountTile />
            </div>

            {BOTTOM_RIGHT.map((template, index) => (
              <div
                key={template.id}
                style={{
                  transform: `translateY(${
                    WALL_OFFSETS[BOTTOM_LEFT.length + 1 + index] ?? 0
                  }px)`,
                }}
              >
                <TemplateCard template={template} />
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <div className="mx-auto mt-9 w-full max-w-[1250px] px-6 md:mt-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[620px]">
              <h2 className="font-body text-[24px] font-[590] leading-[32px] tracking-[-0.24px] text-[var(--fg)] [text-wrap:balance] md:text-[32px] md:leading-[40px] md:tracking-[-0.16px]">
                Every template, zero cost
              </h2>
              <p className="mt-3 max-w-[54ch] text-[15px] leading-[24px] text-[var(--muted)]">
                {COUNT} layouts, all free. Pick one to open it in the builder, or
                switch anytime from the preview toolbar. Your content stays where
                it is; only the layout changes.
              </p>
              <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] leading-[20px] text-[var(--muted)]">
                <li className="inline-flex items-center gap-1.5">
                  <CheckIcon /> All {COUNT} included
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckIcon /> Switch anytime
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckIcon /> No paywall or watermark
                </li>
              </ul>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
              <span className="text-[12px] leading-[18px] text-[var(--muted)]">
                Can&rsquo;t decide?
              </span>
              <button
                type="button"
                onClick={handleSurprise}
                disabled={rolling}
                aria-label="Open a random template"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-[8px] px-3.5 text-[13px] font-[510] text-[var(--fg)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] disabled:cursor-wait disabled:hover:translate-y-0"
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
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
                  className={`text-[var(--fun-yellow)] transition-transform duration-300 ${
                    rolling ? "rotate-180" : "group-hover:rotate-90"
                  }`}
                >
                  <path d="M16 3h5v5" />
                  <path d="M4 20 21 3" />
                  <path d="M21 16v5h-5" />
                  <path d="M15 15l6 6" />
                  <path d="M4 4l5 5" />
                </svg>
                <span className="w-[120px] truncate text-left tabular-nums">
                  {rolling && rollIndex !== null
                    ? TEMPLATE_META[rollIndex].name
                    : "Surprise me"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
};
