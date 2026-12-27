"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ImportButton } from "components/ImportButton";
import { BrandMark, BrandWordmark } from "components/Brand";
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

// ─── FAQ ───────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "Is NoiceResume truly free?",
    a: "Entirely. No trials, no upgrades, no hidden tiers. Every feature is yours from the moment you arrive. Compare us with other premium builders in our <a href='/resources/best-free-resume-builder' style='color: var(--accent); text-decoration: underline;'>detailed guide</a>.",
  },
  {
    q: "Do I need to create an account?",
    a: "No account, no sign-up, no data on our servers. Your resume lives in your browser — encrypted, private, yours. Read more about our approach in our <a href='/resources/ats-friendly-resume' style='color: var(--accent); text-decoration: underline;'>ATS guide</a> and <a href='/resources/professional-resume-format' style='color: var(--accent); text-decoration: underline;'>format guide</a>.",
  },
  {
    q: "Will my resume pass ATS screening?",
    a: "Absolutely. Every layout uses single-column structure, clean typography, and standard section headers — designed to be parsed flawlessly by every major ATS. Two-column layouts and graphics are avoided for this reason. For deeper insight, read our guides on <a href='/resources/ats-friendly-resume' style='color: var(--accent); text-decoration: underline;'>ATS-friendly resumes</a> and <a href='/resources/beat-ai-screening' style='color: var(--accent); text-decoration: underline;'>AI screening</a>.",
  },
  {
    q: "Can I import my current resume?",
    a: "Yes. Upload your existing PDF and the AI extracts your content with precision. From there, refine, restructure, and elevate it. Our <a href='/resources/professional-resume-format' style='color: var(--accent); text-decoration: underline;'>format guide</a> can help you decide what to keep.",
  },
  {
    q: "How is this different from a template?",
    a: "Templates make you chase alignment, fix font sizes, and wrestle with formatting. NoiceResume handles all of that — change your theme in one click, let the AI sharpen your bullet points, and focus on what matters: your story. See how we compare in our <a href='/resources/best-free-resume-builder' style='color: var(--accent); text-decoration: underline;'>comparison guide</a>.",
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
    <section className="ambient-hero relative overflow-hidden px-6 pb-16 pt-12 md:pb-24 md:pt-16">
      <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
        {/* Brand logo — compact N mark on mobile, full wordmark from sm up */}
        <Link
          href="/"
          aria-label="NoiceResume home"
          className="mx-auto mb-8 flex w-fit items-center md:mb-10"
          style={{ color: "var(--fg)" }}
        >
          <BrandMark className="h-7 w-auto sm:hidden" />
          <BrandWordmark className="hidden h-6 w-auto sm:block md:h-7" />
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

        {/* Supporting line — clearly subordinate to the headline */}
        <p
          className="text-pretty mx-auto mb-10 max-w-xl text-base leading-relaxed md:text-lg"
          style={{ color: "var(--body)" }}
        >
          A private studio for the career you&rsquo;re building. Every detail
          refined. Every word intentional.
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
      className="ambient-stage relative overflow-hidden px-6 py-16 md:py-24"
    >
      <div className="relative mx-auto max-w-5xl">
        <TemplateCarousel />
      </div>
    </section>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="px-6 py-16 md:py-24">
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
            description="Crafted for those who don’t settle. No account, no compromises — just your story, told precisely."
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
        <div className="flex items-center justify-center gap-6 text-sm">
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
        </div>
        <p className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
          Built with <span style={{ color: "var(--accent)" }}>&#x2764;</span> by{" "}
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
    <main className="ambient-canvas min-h-screen overflow-x-hidden">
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
      <FAQSection />
      <FinalCTA />
    </main>
  );
}
