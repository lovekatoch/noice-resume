"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ImportButton } from "components/ImportButton";
import { BrandLogo } from "components/Brand";
import { TemplateCarousel } from "components/TemplateCarousel";
import StructuredData from "components/StructuredData";
import { Reveal } from "components/fun/Reveal";
import { SpotlightCard } from "components/fun/SpotlightCard";
import { Marquee } from "components/fun/Marquee";
import { HeroResumeDeck } from "components/fun/HeroResumeDeck";
import { Mascot } from "components/fun/Mascot";
import {
  organizationSchema,
  websiteSchema,
  breadcrumbSchema,
  faqPageSchema,
} from "lib/structured-data";

import { fetchDownloadStats } from "lib/analytics";
import { TEMPLATE_META } from "lib/templates";

// ─── ICONS ─────────────────────────────────────────────────────────

function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Sparkle() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2c.5 4.8 2.2 6.5 7 7-4.8.5-6.5 2.2-7 7-.5-4.8-2.2-6.5-7-7 4.8-.5 6.5-2.2 7-7Z" />
      <path d="M19 14c.25 2.2 1 3 3 3.2-2 .2-2.75 1-3 3.2-.25-2.2-1-3-3-3.2 2-.2 2.75-1 3-3.2Z" />
    </svg>
  );
}

function StepUploadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 15V4m0 0L7 9m5-5 5 5" />
      <path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
    </svg>
  );
}

function StepEditIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m14 7 3 3" />
      <path d="M4 4h7" />
    </svg>
  );
}

function StepDownloadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5" />
      <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
    </svg>
  );
}

// ─── FAQ ───────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "Is NoiceResume truly free?",
    a: "Yes. Every template, PDF import and PDF download are free — no trials, no upgrades, no paywall. Compare us with other premium builders in our <a href='/resources/best-free-resume-builder' style='color: var(--link); text-decoration: underline;'>detailed guide</a>.",
  },
  {
    q: "Do I need an account, and where is my resume saved?",
    a: "No account. Your resume lives in this browser's local storage, so a refresh keeps your progress and clearing site data removes it. Nothing is stored on our servers. Read our <a href='/privacy' style='color: var(--link); text-decoration: underline;'>privacy policy</a>.",
  },
  {
    q: "Will my resume pass ATS screening?",
    a: "Yes. Every layout uses single-column structure, clean typography, and standard section headers — designed to be parsed cleanly by applicant tracking systems. For deeper guidance, read our guides on <a href='/resources/ats-friendly-resume' style='color: var(--link); text-decoration: underline;'>ATS-friendly resumes</a> and <a href='/resources/beat-ai-screening' style='color: var(--link); text-decoration: underline;'>AI screening</a>.",
  },
  {
    q: "Can I change template, colour or font later?",
    a: `Yes. Switch between ${TEMPLATE_META.length} layouts anytime from the preview toolbar, and adjust theme colour, font, font size and paper size in resume settings.`,
  },
];

// ─── LAYOUT PRIMITIVES ─────────────────────────────────────────────

const containerClass = "mx-auto w-full max-w-[1250px] px-6";

const sectionPadding = "px-6 py-16 md:py-24";

const h2Class =
  "font-body text-[20px] font-[590] leading-[28px] tracking-[-0.1px] text-[var(--fg)] [text-wrap:balance] md:text-[32px] md:leading-[40px] md:tracking-[-0.16px]";

const bodyClass = "text-[15px] leading-[24px] text-[var(--muted)]";

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-[760px]">
      <h2 className={h2Class}>{title}</h2>
      {description && (
        <p className={`mt-3 max-w-[52ch] ${bodyClass}`}>{description}</p>
      )}
    </div>
  );
}

// ─── CHROME ────────────────────────────────────────────────────────

function LandingHeader() {
  return (
    <header
      className="sticky top-0 z-40 h-16 w-full border-b md:h-[72px]"
      style={{
        backgroundColor: "rgba(11,11,11,0.8)",
        borderColor: "rgba(255,255,255,0.08)",
        WebkitBackdropFilter: "blur(20px)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div className={`${containerClass} flex h-full items-center justify-between gap-4`}>
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            className="flex shrink-0 items-center rounded-md"
            aria-label="NoiceResume home"
          >
            <BrandLogo className="text-[17px]" />
          </Link>

          <nav
            aria-label="Page sections"
            className="hidden items-center gap-1 lg:flex"
          >
            <a
              href="#templates"
              className="inline-flex h-8 items-center rounded-full px-3 text-[13px] font-normal text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
            >
              Templates
            </a>
            <a
              href="#how"
              className="inline-flex h-8 items-center rounded-full px-3 text-[13px] font-normal text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
            >
              How it works
            </a>
            <a
              href="#ai"
              className="inline-flex h-8 items-center rounded-full px-3 text-[13px] font-normal text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
            >
              Optional AI
            </a>
            <a
              href="#faq"
              className="inline-flex h-8 items-center rounded-full px-3 text-[13px] font-normal text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
            >
              Questions
            </a>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block">
            <ImportButton compact />
          </div>
          <Link
            href="/resume-builder"
            className="cta-primary inline-flex h-8 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-[510]"
          >
            Open builder
          </Link>
        </div>
      </div>
    </header>
  );
}

// ─── HERO ──────────────────────────────────────────────────────────

function Hero({ monthCount }: { monthCount: number }) {
  const router = useRouter();
  const [savedName, setSavedName] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("open-resume-state");
      if (saved) {
        const state = JSON.parse(saved);
        const name = state?.resume?.profile?.name;
        if (name && name.trim()) setSavedName(name.trim());
      }
    } catch {}
  }, []);

  const handleStartFresh = () => {
    localStorage.removeItem("open-resume-state");
    router.push("/resume-builder");
  };

  const handleContinue = () => {
    router.push("/resume-builder");
  };

  return (
    <section className="relative overflow-hidden px-6 pb-14 pt-10 md:pb-20 md:pt-20">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="dot-grid absolute inset-0 opacity-70" />
        <div
          className="fun-blob left-[-12%] top-[-18%] h-[440px] w-[440px]"
          style={{
            background:
              "radial-gradient(circle, rgba(113,112,255,0.34), transparent 66%)",
            animationDuration: "19s",
          }}
        />
        <div
          className="fun-blob right-[2%] top-[2%] h-[360px] w-[360px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,216,77,0.14), transparent 66%)",
            animationDuration: "23s",
            animationDelay: "-6s",
          }}
        />
        <div
          className="fun-blob bottom-[-28%] left-[32%] h-[340px] w-[340px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,122,102,0.12), transparent 66%)",
            animationDuration: "21s",
            animationDelay: "-11s",
          }}
        />
      </div>

      <div className={`${containerClass} relative`}>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-10">
          <div className="max-w-[620px]">
            <div
              className="hero-rise inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-medium leading-none text-[var(--fg)]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                animationDelay: "0ms",
              }}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--fun-yellow)] text-[#15130C]">
                <Sparkle />
              </span>
              Less formatting, more you
            </div>

            <h1
              className="hero-rise mt-5 font-body text-[28px] font-[590] leading-[34px] tracking-[-0.34px] text-[var(--fg)] [text-wrap:balance] md:text-[44px] md:leading-[48px] md:tracking-[-0.5px]"
              style={{ animationDelay: "90ms" }}
            >
              Present yourself at the{" "}
              <span className="relative inline-block">
                level you belong
                <svg
                  className="squiggle"
                  viewBox="0 0 300 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M4 10C52 3 98 3 146 9C194 15 244 13 296 5" />
                </svg>
              </span>
            </h1>

            <p
              className="hero-rise mt-5 max-w-[520px] text-[15px] leading-[24px] text-[var(--muted)] [text-wrap:pretty] md:mt-6 md:text-[17px] md:leading-[27px]"
              style={{ animationDelay: "170ms" }}
            >
              Start from a blank page or bring your old PDF. Edit on the left, watch the
              page redraw on the right, then download the PDF.
            </p>

            <div
              className="hero-rise mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: "240ms" }}
            >
              <button
                onClick={handleStartFresh}
                className="cta-primary fun-cta group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-[510]"
              >
                Begin your resume
                <ArrowRight className="cta-arrow" />
              </button>
              <ImportButton className="w-full sm:w-auto" />
            </div>

            {(monthCount > 0 || savedName) && (
              <div
                className="hero-rise mt-6 flex flex-wrap items-center gap-x-5 gap-y-2"
                style={{ animationDelay: "320ms" }}
              >
                {monthCount > 0 && (
                  <p className="text-[13px] leading-[20px] text-[var(--muted)]">
                    <span className="font-[510] tabular-nums text-[var(--fg)]">
                      {monthCount.toLocaleString()}+
                    </span>{" "}
                    resumes built this month
                  </p>
                )}

                {savedName && (
                  <button
                    onClick={handleContinue}
                    className="inline-flex items-center gap-1.5 text-[13px] font-[510] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
                  >
                    Continue &ldquo;{savedName}&rdquo;
                    <ArrowRight />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="hero-rise" style={{ animationDelay: "180ms" }}>
            <HeroResumeDeck />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── TEMPLATES ─────────────────────────────────────────────────────

function TemplatePreviews() {
  return (
    <section
      id="templates"
      className={`${sectionPadding} relative scroll-mt-20 overflow-hidden`}
    >
      <div className={containerClass}>
        <Reveal>
          <TemplateCarousel />
        </Reveal>
      </div>
    </section>
  );
}

// ─── HOW IT WORKS ──────────────────────────────────────────────────

function HowItWorks() {
  const steps: {
    title: string;
    desc: string;
    icon: ReactNode;
    tint: string;
    ink: string;
    spot: string;
  }[] = [
    {
      title: "Start blank or import a PDF",
      desc: "Upload an existing resume and the parser fills the form, or open the builder and type from scratch.",
      icon: <StepUploadIcon />,
      tint: "var(--fun-lime)",
      ink: "#15130C",
      spot: "rgba(201,242,92,0.14)",
    },
    {
      title: "Edit with the preview beside you",
      desc: "Every field updates the page immediately. Sections can be reordered, collapsed, renamed or removed.",
      icon: <StepEditIcon />,
      tint: "var(--fun-yellow)",
      ink: "#15130C",
      spot: "rgba(255,216,77,0.14)",
    },
    {
      title: "Download the PDF",
      desc: "Pick a template, colour, font and paper size, then download the file with your name in the filename.",
      icon: <StepDownloadIcon />,
      tint: "var(--fun-coral)",
      ink: "#1B0D0A",
      spot: "rgba(255,122,102,0.16)",
    },
  ];

  return (
    <section id="how" className={`${sectionPadding} scroll-mt-20`}>
      <div className={containerClass}>
        <Reveal>
          <SectionHeader
            title="From blank page or old PDF to a file you can send"
            description="Three steps. No setup, no formatting detour."
          />
        </Reveal>

        <ol className="mt-10 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {steps.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 110} className="h-full">
                <SpotlightCard
                  color={step.spot}
                  className="fun-step-card flex h-full flex-col rounded-[12px] px-6 py-7 md:px-7 md:py-8"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="step-icon flex h-11 w-11 -rotate-3 items-center justify-center rounded-[12px]"
                      style={{ backgroundColor: step.tint, color: step.ink }}
                    >
                      {step.icon}
                    </div>
                    <span className="font-mono text-[11px] uppercase leading-[16.8px] tracking-[0.04em] text-[var(--muted-subtle)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 font-body text-[19px] font-[590] leading-[24px] text-[var(--fg)] [text-wrap:balance]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[24px] text-[var(--muted)]">
                    {step.desc}
                  </p>
                </SpotlightCard>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ─── IMPORT ────────────────────────────────────────────────────────

function ImportSection() {
  return (
    <section id="import" className={`${sectionPadding} relative scroll-mt-20`}>
      <div className={containerClass}>
        <Reveal>
          <SpotlightCard
            color="rgba(116,215,255,0.12)"
            className="grid gap-8 rounded-[12px] border px-6 py-8 md:grid-cols-[1fr_auto] md:items-center md:gap-12 md:px-10 md:py-10"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div>
              <h2 className={h2Class}>Already have a resume? Bring it in</h2>
              <p className={`mt-3 max-w-[52ch] ${bodyClass}`}>
                Import a PDF and the parser reads the text, finds the sections and fills
                the editor so you can fix anything it missed. It works best on
                single-column resumes in English.
              </p>
            </div>
            <div className="flex justify-start md:justify-end">
              <ImportButton />
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}

// ─── OPTIONAL AI ───────────────────────────────────────────────────

function AISection() {
  return (
    <section id="ai" className={`${sectionPadding} scroll-mt-20`}>
      <div
        className={`${containerClass} grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16`}
      >
        <Reveal>
          <h2 className={h2Class}>Optional AI suggestions, if you want them</h2>
          <p className={`mt-3 max-w-[52ch] ${bodyClass}`}>
            Ask for a stronger summary or rewritten bullet points from any description
            field. A suggestion opens in a panel where you can accept it, ask for
            another version or cancel.
          </p>
          <p className="mt-4 max-w-[52ch] text-[13px] leading-[20px] text-[var(--muted)]">
            Nothing changes unless you press Accept. Only this feature sends your text
            over the network.
          </p>
        </Reveal>

        <Reveal delay={140}>
          <SpotlightCard
            color="rgba(182,156,255,0.14)"
            className="rounded-[12px] border p-2"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="p-4 md:p-5">
              <p className="font-mono text-[11px] uppercase leading-[16.8px] tracking-[0.04em] text-[var(--muted-subtle)]">
                Example
              </p>

              <div
                className="mt-4 rounded-[6px] border p-4"
                style={{ backgroundColor: "var(--canvas)", borderColor: "var(--border)" }}
              >
                <p className="font-mono text-[11px] uppercase leading-[16.8px] tracking-[0.04em] text-[var(--muted-subtle)]">
                  Before
                </p>
                <p className="mt-2 text-[14px] leading-[22px] text-[var(--muted)]">
                  Responsible for managing the product roadmap and working with engineering.
                </p>
              </div>

              <div
                className="mt-3 rounded-[6px] border p-4"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "rgba(182,156,255,0.35)",
                  boxShadow: "0 0 34px -22px rgba(182,156,255,0.85)",
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[var(--fun-violet)]">
                    <Sparkle />
                  </span>
                  <p className="font-mono text-[11px] uppercase leading-[16.8px] tracking-[0.04em] text-[var(--accent)]">
                    Suggestion
                  </p>
                </div>
                <p className="mt-2 text-[14px] leading-[22px] text-[var(--fg)]">
                  Owned a 12-feature roadmap across three teams and launched the analytics
                  dashboard six weeks early.
                </p>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}

// ─── PRIVACY + FAQ ─────────────────────────────────────────────────

function PrivacyAndFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className={`${sectionPadding} relative scroll-mt-20`}>
      <div className={containerClass}>
        <Reveal>
          <SpotlightCard
            id="privacy"
            color="rgba(116,215,255,0.1)"
            className="mb-16 grid scroll-mt-20 gap-5 rounded-[12px] border px-6 py-7 md:grid-cols-[auto_1fr] md:gap-6 md:px-8 md:py-8"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div style={{ color: "var(--accent)" }} aria-hidden="true">
              <LockIcon />
            </div>
            <div>
              <h2 className={h2Class}>Your resume stays on your machine</h2>
              <div className="mt-4 grid gap-3 text-[15px] leading-[24px] text-[var(--muted)] md:grid-cols-2 md:gap-8">
                <p>
                  Editing happens in your browser and your progress is saved to local
                  storage, so a refresh does not wipe the page.
                </p>
                <p>
                  Imported PDFs are parsed on your device and are never uploaded. Opening
                  the builder or downloading a PDF sends no resume content over the
                  network.
                </p>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>

        <div className="max-w-[860px]">
          <Reveal>
            <SectionHeader title="Frequently asked" />
          </Reveal>

          <Reveal delay={90} className="mt-8 md:mt-10">
            <div
              className="overflow-hidden rounded-[12px] border"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              {FAQ.map((item, idx) => {
                const isOpen = openIndex === idx;
                const isLast = idx === FAQ.length - 1;
                return (
                  <div
                    key={idx}
                    style={{
                      borderBottom: isLast ? "none" : "1px solid var(--border)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${idx}`}
                      id={`faq-button-${idx}`}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-[510] leading-[24px] text-[var(--fg)] transition-colors hover:bg-white/[0.03] md:px-6 md:py-5"
                    >
                      <span>{item.q}</span>
                      <span
                        className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                        style={{ color: "var(--muted)" }}
                      >
                        <ChevronDown />
                      </span>
                    </button>
                    {isOpen && (
                      <div
                        id={`faq-panel-${idx}`}
                        role="region"
                        aria-labelledby={`faq-button-${idx}`}
                        className="faq-panel-enter px-5 pb-5 text-[15px] leading-[24px] text-[var(--muted)] md:px-6 md:pb-6"
                      >
                        <span dangerouslySetInnerHTML={{ __html: item.a }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ─── FINAL CTA ─────────────────────────────────────────────────────

function FinalCTA() {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden px-6 pb-8 pt-16 text-center md:pb-12 md:pt-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="fun-blob left-[8%] top-[18%] h-64 w-64 opacity-60"
          style={{
            background:
              "radial-gradient(circle, rgba(113,112,255,0.28), transparent 66%)",
          }}
        />
        <div
          className="fun-blob right-[10%] top-[26%] h-56 w-56 opacity-60"
          style={{
            background:
              "radial-gradient(circle, rgba(201,242,92,0.16), transparent 66%)",
            animationDelay: "-7s",
          }}
        />
        <div
          className="fun-blob bottom-[-10%] left-[44%] h-56 w-56 opacity-50"
          style={{
            background:
              "radial-gradient(circle, rgba(255,122,102,0.16), transparent 66%)",
            animationDelay: "-12s",
          }}
        />
      </div>

      <Reveal variant="scale" className="relative mx-auto max-w-[760px]">
        <Mascot />
        <h2 className="font-body text-[32px] font-[510] leading-[36px] tracking-[-0.704px] text-[var(--fg)] [text-wrap:balance] md:text-[72px] md:leading-[72px] md:tracking-[-1.44px]">
          Your story,
          <br />
          <span className="relative inline-block">
            ready to send.
            <svg
              className="squiggle"
              viewBox="0 0 300 16"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M4 10C52 3 98 3 146 9C194 15 244 13 296 5"
                style={{ stroke: "var(--fun-coral)" }}
              />
            </svg>
          </span>
        </h2>
        <p className="mx-auto mt-5 max-w-[460px] text-[15px] leading-[24px] text-[var(--muted)] md:text-[17px] md:leading-[27px]">
          Start from a blank page, or bring your old PDF.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => {
              localStorage.removeItem("open-resume-state");
              router.push("/resume-builder");
            }}
            className="cta-primary fun-cta group inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-[510] sm:w-auto"
          >
            Begin your resume
            <ArrowRight className="cta-arrow" />
          </button>
          <ImportButton className="w-full sm:w-auto" />
        </div>
      </Reveal>
    </section>
  );
}

// ─── FOOTER ────────────────────────────────────────────────────────

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h3 className="text-[13px] font-[510] leading-[22px] text-[var(--fg)]">
        {title}
      </h3>
      <ul className="mt-2 space-y-1.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-[13px] leading-[20px] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer
      className="mt-12 border-t px-6 pb-12 pt-16 md:mt-16"
      style={{ borderColor: "var(--border)" }}
    >
      <div className={containerClass}>
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center rounded-md" aria-label="NoiceResume home">
              <BrandLogo className="text-[17px]" />
            </Link>
            <p className="mt-3 max-w-[280px] text-[13px] leading-[20px] text-[var(--muted)]">
              A browser-based resume builder.
            </p>
          </div>

          <FooterColumn
            title="Product"
            links={[
              { label: "Templates", href: "/#templates" },
              { label: "Resume builder", href: "/resume-builder" },
              { label: "Import PDF", href: "/resume-import" },
              { label: "Questions", href: "/#faq" },
            ]}
          />
          <FooterColumn
            title="Resources"
            links={[
              { label: "How it works", href: "/#how" },
              { label: "Optional AI", href: "/#ai" },
              { label: "Template credits", href: "/credits.txt" },
            ]}
          />
          <FooterColumn
            title="Legal"
            links={[
              { label: "Privacy", href: "/privacy" },
              { label: "Terms", href: "/terms" },
            ]}
          />
        </div>

        <div
          className="mt-12 flex flex-col gap-2 border-t pt-6 text-[13px] leading-[20px] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: "var(--border)" }}
        >
          <p>
            Free and open source. Built by{" "}
            <a
              href="https://www.linkedin.com/in/lovekatoch"
              target="_blank"
              rel="noopener noreferrer"
              className="font-[510] text-[var(--fg)] underline-offset-4 hover:underline"
            >
              Love
            </a>
          </p>
          <p style={{ color: "var(--muted-subtle)" }}>
            &copy; {new Date().getFullYear()} NoiceResume
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── MAIN PAGE ──────────────────────────────────────────────────────

export default function Home() {
  const [monthCount, setMonthCount] = useState(0);

  useEffect(() => {
    void fetchDownloadStats().then((stats) => {
      if (stats) setMonthCount(stats.thisMonth);
    });
  }, []);

  return (
    <>
      <LandingHeader />
      <main
        id="main"
        tabIndex={-1}
        className="ambient-canvas min-h-screen overflow-x-hidden focus:outline-none"
      >
        <StructuredData
          schemas={[
            organizationSchema(),
            websiteSchema(),
            breadcrumbSchema([
              { name: "NoiceResume", url: "https://noiceresume.pages.dev" },
            ]),
            faqPageSchema(FAQ),
          ]}
        />
        <Hero monthCount={monthCount} />
        <Marquee />
        <TemplatePreviews />
        <HowItWorks />
        <ImportSection />
        <AISection />
        <PrivacyAndFaq />
        <FinalCTA />
        <SiteFooter />
      </main>
    </>
  );
}
