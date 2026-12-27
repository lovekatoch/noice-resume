"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ImportButton } from "components/ImportButton";
import { BrandLogo } from "components/Brand";
import { TemplateCarousel } from "components/TemplateCarousel";
import StructuredData from "components/StructuredData";
import {
  organizationSchema,
  websiteSchema,
  breadcrumbSchema,
  faqPageSchema,
} from "lib/structured-data";

import { fetchDownloadStats } from "lib/analytics";

// ─── ICONS ─────────────────────────────────────────────────────────

function Plus() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

// ─── FAQ ───────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "Is NoiceResume truly free?",
    a: "Yes. Every template, PDF import and PDF download are free — no trials, no upgrades, no paywall. Compare us with other premium builders in our <a href='/resources/best-free-resume-builder' style='color: var(--accent); text-decoration: underline;'>detailed guide</a>.",
  },
  {
    q: "Do I need to create an account?",
    a: "No. There is no sign-up and your resume is saved in this browser, not on our servers. Your progress stays on your device and only the optional AI suggestion feature sends selected text over the network. Read our <a href='/privacy' style='color: var(--accent); text-decoration: underline;'>privacy policy</a>.",
  },
  {
    q: "Where is my resume saved?",
    a: "In this browser. The editor writes your changes to local storage so they survive a refresh. Clearing site data removes them. See our <a href='/privacy' style='color: var(--accent); text-decoration: underline;'>privacy policy</a> for details.",
  },
  {
    q: "Does importing a PDF upload my file?",
    a: "No. The PDF is read and parsed on your device and is never uploaded. Only the optional AI suggestion feature sends selected text to a server, and only when you ask for a suggestion.",
  },
  {
    q: "Will my resume pass ATS screening?",
    a: "Yes. Every layout uses single-column structure, clean typography, and standard section headers — designed to be parsed cleanly by applicant tracking systems. For deeper guidance, read our guides on <a href='/resources/ats-friendly-resume' style='color: var(--accent); text-decoration: underline;'>ATS-friendly resumes</a> and <a href='/resources/beat-ai-screening' style='color: var(--accent); text-decoration: underline;'>AI screening</a>.",
  },
  {
    q: "Can I import my current resume?",
    a: "Yes. Upload an existing PDF and the parser fills the editor so you can fix anything it missed. It works best on single-column resumes in English. Our <a href='/resources/professional-resume-format' style='color: var(--accent); text-decoration: underline;'>format guide</a> can help you decide what to keep.",
  },
  {
    q: "Which templates can I switch between?",
    a: "Classic, Modern, Stack Overflow, Onyx, Rhyhorn, Azurill, Gengar, Ink and Harvard, plus theme colour, font, font size and paper size in the preview settings.",
  },
  {
    q: "How is this different from a template?",
    a: "Templates make you chase alignment, fix font sizes, and wrestle with formatting. NoiceResume handles all of that — change your theme in one click, let the optional AI sharpen your bullet points, and focus on what matters: your story. See how we compare in our <a href='/resources/best-free-resume-builder' style='color: var(--accent); text-decoration: underline;'>comparison guide</a>.",
  },
];

// ─── SECTION COMPONENTS ────────────────────────────────────────────

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-10 text-center md:mb-12">
      <p
        className="mb-3 text-xs font-semibold uppercase tracking-[0.08em]"
        style={{ color: "var(--accent)" }}
      >
        {eyebrow}
      </p>
      <h2
        className="text-balance font-display text-[clamp(1.875rem,4vw,2.5rem)] font-light leading-[1.15] tracking-[-0.01em]"
        style={{ color: "var(--fg)" }}
      >
        {title}
      </h2>
      {description && (
        <p
          className="text-pretty mx-auto mt-3 max-w-xl text-base leading-relaxed"
          style={{ color: "var(--body)" }}
        >
          {description}
        </p>
      )}
    </div>
  );
}

const primaryCtaClass =
  "cta-primary inline-flex w-full sm:w-auto items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 text-sm md:text-base font-medium text-white";

function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-3 md:px-8">
      <div className="glass-nav mx-auto flex h-12 w-full max-w-[1120px] items-center justify-between gap-2 px-3 md:px-5">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-full"
          style={{ color: "var(--fg)" }}
          aria-label="NoiceResume home"
        >
          <BrandLogo className="h-5 w-auto" />
        </Link>

        <nav
          aria-label="Page sections"
          className="hidden items-center gap-6 text-sm md:flex"
          style={{ color: "var(--muted)" }}
        >
          <a href="#templates" className="rounded-full py-1 transition-colors hover:text-[var(--fg)]">
            Templates
          </a>
          <a href="#how" className="rounded-full py-1 transition-colors hover:text-[var(--fg)]">
            How it works
          </a>
          <a href="#faq" className="rounded-full py-1 transition-colors hover:text-[var(--fg)]">
            Questions
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ImportButton compact />
          <Link
            href="/resume-builder"
            className="cta-primary inline-flex min-h-[2.25rem] items-center whitespace-nowrap rounded-full px-3.5 text-xs font-semibold text-white md:px-4 md:text-sm"
          >
            Open builder
          </Link>
        </div>
      </div>
    </header>
  );
}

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
    <section className="ambient-hero relative overflow-hidden px-6 pb-16 pt-10 md:pb-24 md:pt-16">
      <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
        {/* Brand logo — NR! stamp lockup */}
        <Link
          href="/"
          aria-label="NoiceResume home"
          className="mx-auto mb-7 flex w-fit items-center md:mb-9"
          style={{ color: "var(--fg)" }}
        >
          <BrandLogo className="h-7 w-auto md:h-8" />
        </Link>

        {/* Eyebrow — a quiet glass capsule, first stop on the scan path */}
        <p
          className="glass-panel mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em]"
          style={{ color: "var(--accent)" }}
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_0_3px_rgba(30,58,95,0.12)]"
          />
          Free resume builder · No sign-up
        </p>

        {/* Headline — the single dominant element on the page */}
        <h1
          className="text-balance mb-6 font-display text-[clamp(2.5rem,6vw,3.75rem)] font-light leading-[1.08] tracking-[-0.03em]"
          style={{ color: "var(--fg)" }}
        >
          Present yourself at the level{" "}
          <span style={{ color: "var(--accent)" }}>you belong</span>.
        </h1>

        {/* Supporting line — concrete promise, clearly subordinate to the headline */}
        <p
          className="text-pretty mx-auto mb-10 max-w-xl text-base leading-relaxed md:text-lg"
          style={{ color: "var(--body)" }}
        >
          Start from a blank page or bring your old PDF. Edit on the left, watch the
          page redraw on the right, then download — free, no sign-up.
        </p>

        {/* One primary action, one secondary action */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button onClick={handleStartFresh} className={primaryCtaClass}>
            <Plus />
            Begin Your Resume
          </button>
          <ImportButton className="w-full sm:w-auto" />
        </div>

        {/* Tertiary: quiet social proof */}
        {monthCount > 0 && (
          <p className="mt-5 text-sm" style={{ color: "var(--muted)" }}>
            Joined by{" "}
            <span className="font-semibold" style={{ color: "var(--accent)" }}>
              {monthCount.toLocaleString()}+
            </span>{" "}
            people building their resumes this month
          </p>
        )}

        {/* Returning users: tertiary action below the fold of the CTA group */}
        {savedName && (
          <button
            onClick={handleContinue}
            className="glass-panel glass-interactive mt-5 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium"
            style={{ color: "var(--accent)" }}
          >
            Continue &ldquo;{savedName}&rdquo;
            <ArrowRight />
          </button>
        )}
      </div>
    </section>
  );
}

function TemplatePreviews() {
  return (
    <section
      id="templates"
      className="ambient-stage relative scroll-mt-24 overflow-hidden px-6 py-16 md:py-24"
    >
      <div className="relative mx-auto max-w-5xl">
        <TemplateCarousel />
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      title: "Start blank or import a PDF",
      desc: "Upload an existing resume and the parser fills the form, or open the builder and type from scratch.",
    },
    {
      title: "Edit with the preview beside you",
      desc: "Every field updates the page immediately. Sections can be reordered, collapsed, renamed or removed.",
    },
    {
      title: "Download the PDF",
      desc: "Pick a template, colour, font and paper size, then download the file with your name in the filename.",
    },
  ];

  return (
    <section id="how" className="scroll-mt-24 px-6 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          eyebrow="How it works"
          title="From blank page or old PDF to a file you can send."
          description="Three steps. No account, no setup, no formatting detour."
        />

        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="glass-panel glass-interactive glass-rim flex h-full flex-col rounded-[24px] p-6"
            >
              <span
                className="mb-5 inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold tabular-nums"
                style={{
                  color: "var(--accent)",
                  backgroundColor: "rgba(30,58,95,0.08)",
                  border: "1px solid rgba(30,58,95,0.12)",
                }}
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <h3
                className="text-base font-semibold [text-wrap:balance]"
                style={{ color: "var(--fg)" }}
              >
                {step.title}
              </h3>
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: "var(--body)" }}
              >
                {step.desc}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 text-center">
          <Link
            href="/resume-builder"
            className="text-sm font-medium underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--fg)]"
            style={{ color: "var(--fg)" }}
          >
            Open the builder
          </Link>
        </div>
      </div>
    </section>
  );
}

function ImportSection() {
  return (
    <section
      id="import"
      className="ambient-stage relative scroll-mt-24 overflow-hidden px-6 py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="glass-panel glass-strong glass-rim grid gap-8 rounded-[28px] px-6 py-10 md:grid-cols-[1fr_auto] md:items-center md:gap-12 md:px-12 md:py-12">
          <div>
            <p
              className="mb-3 text-xs font-semibold uppercase tracking-[0.08em]"
              style={{ color: "var(--accent)" }}
            >
              Import
            </p>
            <h2
              className="text-balance font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-light leading-[1.15] tracking-[-0.01em]"
              style={{ color: "var(--fg)" }}
            >
              Already have a resume? Bring it in.
            </h2>
            <p
              className="text-pretty mt-4 max-w-[52ch] text-base leading-relaxed"
              style={{ color: "var(--body)" }}
            >
              Import a PDF and the parser reads the text, finds the sections and fills
              the editor so you can fix anything it missed. It works best on
              single-column resumes in English.
            </p>
            <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
              Or{" "}
              <Link
                href="/resume-import"
                className="underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--fg)]"
                style={{ color: "var(--accent)" }}
              >
                open the import page
              </Link>{" "}
              to keep previously saved data.
            </p>
          </div>
          <div className="flex justify-start md:justify-end">
            <ImportButton />
          </div>
        </div>
      </div>
    </section>
  );
}

function AISection() {
  return (
    <section id="ai" className="scroll-mt-24 px-6 py-16 md:py-24">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
        <div>
          <p
            className="mb-3 text-xs font-semibold uppercase tracking-[0.08em]"
            style={{ color: "var(--accent)" }}
          >
            Optional AI
          </p>
          <h2
            className="text-balance font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-light leading-[1.15] tracking-[-0.01em]"
            style={{ color: "var(--fg)" }}
          >
            Optional AI suggestions, if you want them.
          </h2>
          <p
            className="text-pretty mt-4 max-w-[52ch] text-base leading-relaxed"
            style={{ color: "var(--body)" }}
          >
            Ask for a stronger summary or rewritten bullet points from any description
            field. A suggestion opens in a panel where you can accept it, ask for
            another version or cancel without changing your text.
          </p>
          <p
            className="mt-4 max-w-[52ch] text-sm leading-relaxed"
            style={{ color: "var(--muted)" }}
          >
            Nothing is rewritten unless you press Accept. This is the only feature that
            sends your text over the network.
          </p>
        </div>

        <div className="glass-panel glass-strong glass-rim rounded-[24px] p-6">
          <p
            className="text-xs font-semibold uppercase tracking-[0.08em]"
            style={{ color: "var(--muted)" }}
          >
            Example
          </p>
          <div
            className="mt-4 rounded-[16px] p-4"
            style={{
              backgroundColor: "rgba(255,255,255,0.46)",
              border: "1px solid rgba(255,255,255,0.7)",
            }}
          >
            <p className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Before
            </p>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: "var(--body)" }}
            >
              Responsible for managing the product roadmap and working with engineering.
            </p>
          </div>
          <div
            className="mt-3 rounded-[16px] p-4"
            style={{
              backgroundColor: "rgba(30,58,95,0.06)",
              border: "1px solid rgba(30,58,95,0.12)",
            }}
          >
            <p className="text-xs font-medium" style={{ color: "var(--accent)" }}>
              Suggestion
            </p>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: "var(--fg)" }}
            >
              Owned a 12-feature roadmap across three teams and launched the analytics
              dashboard six weeks early.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function PrivacyAndFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="faq"
      className="ambient-stage relative scroll-mt-24 overflow-hidden px-6 py-16 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div
          id="privacy"
          className="glass-panel glass-strong glass-rim mb-14 grid scroll-mt-24 gap-5 rounded-[28px] px-6 py-8 md:grid-cols-[auto_1fr] md:gap-7 md:px-10 md:py-10"
        >
          <div
            className="flex h-11 w-11 items-center justify-center rounded-full"
            style={{
              color: "var(--accent)",
              backgroundColor: "rgba(30,58,95,0.08)",
              border: "1px solid rgba(30,58,95,0.12)",
            }}
            aria-hidden="true"
          >
            <LockIcon />
          </div>
          <div>
            <p
              className="mb-2 text-xs font-semibold uppercase tracking-[0.08em]"
              style={{ color: "var(--accent)" }}
            >
              Privacy
            </p>
            <h2
              className="text-balance font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-light leading-[1.15] tracking-[-0.01em]"
              style={{ color: "var(--fg)" }}
            >
              Your resume stays on your machine.
            </h2>
            <div
              className="mt-4 grid gap-3 text-[15px] leading-relaxed md:grid-cols-2 md:gap-6"
              style={{ color: "var(--body)" }}
            >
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
        </div>

        <div className="mx-auto max-w-2xl">
          <SectionHeader
            eyebrow="FAQ"
            title="Frequently asked"
            description="Everything you need to know."
          />

          <div className="space-y-3">
            {FAQ.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className="glass-panel glass-strong glass-rim overflow-hidden rounded-[20px]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    id={`faq-button-${idx}`}
                    className="flex w-full items-center justify-between gap-4 rounded-[20px] px-6 py-5 text-left text-base font-semibold transition-colors hover:bg-white/35"
                    style={{ color: "var(--fg)" }}
                  >
                    <span>{item.q}</span>
                    <span
                      className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      style={{ color: "var(--accent)" }}
                    >
                      <ChevronDown />
                    </span>
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${idx}`}
                      role="region"
                      aria-labelledby={`faq-button-${idx}`}
                      className="px-6 pb-5 text-[15px] leading-relaxed"
                      style={{ color: "var(--body)" }}
                    >
                      <span dangerouslySetInnerHTML={{ __html: item.a }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  const router = useRouter();

  return (
    <section className="ambient-stage relative overflow-hidden px-6 pb-10 pt-16 text-center md:pt-24">
      <div className="mx-auto max-w-3xl">
        <div className="glass-panel glass-strong glass-rim rounded-[32px] px-6 py-12 md:px-14 md:py-16">
          <SectionHeader
            eyebrow="Start now"
            title="Your next chapter starts here"
            description="No account, no compromises — just your story, told precisely."
          />

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={() => {
                localStorage.removeItem("open-resume-state");
                router.push("/resume-builder");
              }}
              className={primaryCtaClass}
            >
              <Plus />
              Begin Your Resume
              <ArrowRight />
            </button>
            <ImportButton className="w-full sm:w-auto" />
          </div>
        </div>
      </div>

      {/* Footer — quiet, low-contrast by hierarchy but still legible */}
      <footer
        className="mx-auto mt-12 max-w-5xl border-t pt-8"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          <Link
            href="/privacy"
            className="underline-offset-4 hover:underline"
            style={{ color: "var(--body)" }}
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="underline-offset-4 hover:underline"
            style={{ color: "var(--body)" }}
          >
            Terms
          </Link>
          <a
            href="/credits.txt"
            className="underline-offset-4 hover:underline"
            style={{ color: "var(--body)" }}
          >
            Template credits
          </a>
        </div>
        <p className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
          Free and open source. Built with{" "}
          <span style={{ color: "var(--accent)" }}>&#x2764;</span> by{" "}
          <a
            href="https://www.linkedin.com/in/lovekatoch"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline-offset-4 hover:underline"
            style={{ color: "var(--accent)" }}
          >
            Love
          </a>
        </p>
      </footer>
    </section>
  );
}

// ─── MAIN PAGE ──────────────────────────────────────────────────────

export default function Home() {
  const [monthCount, setMonthCount] = useState(8400);

  useEffect(() => {
    void fetchDownloadStats().then((stats) => {
      if (stats) setMonthCount(stats.thisMonth);
    });
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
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
        <TemplatePreviews />
        <HowItWorks />
        <ImportSection />
        <AISection />
        <PrivacyAndFaq />
        <FinalCTA />
      </main>
    </>
  );
}
