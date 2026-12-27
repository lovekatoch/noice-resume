"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { getTemplateHref, TEMPLATE_META } from "lib/templates";
import { captureTemplateBrowsed } from "lib/analytics";
import { SpotlightCard } from "components/fun/SpotlightCard";

const COUNT = TEMPLATE_META.length;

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

export const TemplateCarousel = () => {
  const trackRef = useRef<HTMLUListElement>(null);
  const rollIntervalRef = useRef<number | null>(null);
  const router = useRouter();
  const [range, setRange] = useState({ start: 0, end: 0 });
  const [rolling, setRolling] = useState(false);
  const [rollIndex, setRollIndex] = useState<number | null>(null);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(COUNT - 1, index));
    const slide = track.querySelectorAll<HTMLElement>("[data-slide]")[clamped];
    if (!slide) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: slide.offsetLeft,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, []);

  const updateRange = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>("[data-slide]"));
    const first = slides[0];
    if (!first) return;
    const gap = parseFloat(getComputedStyle(track).columnGap || "24") || 24;
    const step = first.offsetWidth + gap;
    const visible = Math.max(
      1,
      Math.min(COUNT, Math.round((track.clientWidth + gap) / step))
    );
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    let start = atEnd
      ? Math.max(0, COUNT - visible)
      : Math.max(0, Math.min(COUNT - 1, Math.round(track.scrollLeft / step)));
    start = Math.min(start, Math.max(0, COUNT - visible));
    setRange({ start, end: Math.min(COUNT - 1, start + visible - 1) });
  }, []);

  useEffect(() => {
    updateRange();
    window.addEventListener("resize", updateRange);
    return () => window.removeEventListener("resize", updateRange);
  }, [updateRange]);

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

  const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToIndex(range.start + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToIndex(range.start - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      scrollToIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      scrollToIndex(COUNT - 1);
    }
  };

  const handleSurprise = () => {
    if (rolling) return;
    const pick = Math.floor(Math.random() * COUNT);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  const atStart = range.start === 0;
  const atEnd = range.end === COUNT - 1;
  const isSingle = range.start === range.end;
  const counterLabel = isSingle
    ? `${range.start + 1} / ${COUNT}`
    : `${range.start + 1}–${range.end + 1} / ${COUNT}`;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[560px]">
          <h2 className="font-body text-[24px] font-[590] leading-[32px] tracking-[-0.24px] text-[var(--fg)] [text-wrap:balance] md:text-[32px] md:leading-[40px] md:tracking-[-0.16px]">
            {COUNT} layouts, one editor
          </h2>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-[24px] text-[var(--muted)]">
            Pick a layout to open it in the builder, or switch anytime from the preview
            toolbar. Your content stays where it is; only the layout changes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSurprise}
            disabled={rolling}
            aria-label="Open a random template"
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-[8px] px-3.5 text-[13px] font-[510] text-[var(--fg)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] disabled:cursor-wait disabled:hover:translate-y-0"
            style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)" }}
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
            <span className="w-[96px] truncate text-left tabular-nums">
              {rolling && rollIndex !== null
                ? TEMPLATE_META[rollIndex].name
                : "Surprise me"}
            </span>
          </button>

          <div
            className="flex items-center gap-1 rounded-[8px] p-1"
            style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <button
              type="button"
              aria-label="Previous template"
              aria-controls="template-carousel"
              disabled={atStart}
              onClick={() => scrollToIndex(range.start - 1)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[var(--fg)] transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
              className="min-w-[3.25rem] px-1 text-center text-[13px] tabular-nums text-[var(--muted)]"
              aria-live="polite"
            >
              {counterLabel}
            </span>
            <button
              type="button"
              aria-label="Next template"
              aria-controls="template-carousel"
              disabled={atEnd}
              onClick={() => scrollToIndex(range.start + 1)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[var(--fg)] transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div role="region" aria-roledescription="carousel" aria-label="Resume templates">
        <ul
          id="template-carousel"
          ref={trackRef}
          tabIndex={0}
          onScroll={updateRange}
          onKeyDown={handleKeyDown}
          className="relative -mx-2 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {TEMPLATE_META.map((template, index) => {
            const accent = getAccent(template.id);
            return (
              <li
                key={template.id}
                data-slide
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${COUNT}: ${template.name}`}
                className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-[calc((100%-2rem)/3)]"
              >
                <Link
                  href={getTemplateHref(template.id)}
                  aria-label={`Use ${template.name} template`}
                  className="group block h-full rounded-[10px]"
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
                    <div className="mt-3 flex flex-1 flex-col px-2 pb-1.5 pt-1">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                          <h3 className="text-[15px] font-[510] leading-[20px] text-[var(--fg)] [text-wrap:balance]">
                            {template.name}
                          </h3>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[12px] font-normal leading-[20px] text-[var(--muted)] transition-colors group-hover:text-[var(--fg)]">
                          Use layout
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
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-[20px] text-[var(--muted)]">
                        {template.desc}
                      </p>
                    </div>
                  </SpotlightCard>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
