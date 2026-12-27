"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { getTemplateHref, TEMPLATE_META } from "lib/templates";
import { captureTemplateBrowsed } from "lib/analytics";

const COUNT = TEMPLATE_META.length;

export const TemplateCarousel = () => {
  const trackRef = useRef<HTMLUListElement>(null);
  const [range, setRange] = useState({ start: 0, end: 0 });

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

        <div className="flex items-center gap-1 rounded-[8px] p-1" style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)" }}>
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

      <div role="region" aria-roledescription="carousel" aria-label="Resume templates">
        <ul
          id="template-carousel"
          ref={trackRef}
          tabIndex={0}
          onScroll={updateRange}
          onKeyDown={handleKeyDown}
          className="relative -mx-2 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {TEMPLATE_META.map((template, index) => (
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
                className="group block h-full rounded-[8px]"
              >
                <figure
                  className="glass-interactive flex h-full flex-col rounded-[8px] p-2"
                  style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)" }}
                >
                  <div className="overflow-hidden rounded-[6px] bg-white ring-1 ring-black/[0.08]">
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
                  <figcaption className="mt-3 flex flex-1 flex-col px-2 pb-1.5 pt-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[15px] font-[510] leading-[20px] text-[var(--fg)] [text-wrap:balance]">
                        {template.name}
                      </h3>
                      <span className="whitespace-nowrap text-[12px] font-normal text-[var(--muted)] transition-colors group-hover:text-[var(--fg)]">
                        Use layout
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-[20px] text-[var(--muted)]">
                      {template.desc}
                    </p>
                  </figcaption>
                </figure>
              </Link>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
};
