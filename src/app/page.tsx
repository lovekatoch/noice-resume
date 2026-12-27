"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ImportButton } from "components/ImportButton";
import { captureTemplateBrowsed } from "lib/analytics";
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
  "inline-flex w-full sm:w-auto items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm md:text-base font-medium text-white shadow-cta transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98]";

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
    <section
      className="relative overflow-hidden px-6 pb-16 pt-12 md:pb-24 md:pt-16"
      style={{ backgroundColor: "var(--canvas)" }}
    >
      <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
        {/* Brand mark — quiet, so the headline owns the first screen */}
        <img
          src="/noiceresume-logo.svg"
          alt="NoiceResume"
          className="mx-auto mb-8 block h-auto w-[150px] md:mb-10 md:w-[170px]"
        />

        {/* Eyebrow — first stop on the scan path */}
        <p
          className="mb-4 text-xs font-semibold uppercase tracking-[0.08em]"
          style={{ color: "var(--accent)" }}
        >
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
            className="mt-5 inline-flex items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--accent-light)]"
            style={{
              color: "var(--accent)",
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--surface)",
            }}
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
  const TEMPLATES = [
    { src: "/sample-resumes/resume-classic-1.png", name: "Classic", description: "Refined. Timeless. Built for tradition.", id: "executive-simple" },
    { src: "/sample-resumes/resume-modern-1.png", name: "Modern", description: "Clean lines, bold presence — for contemporary roles.", id: "sb2nov-modern" },
    { src: "/sample-resumes/resume-stackoverflow-1.png", name: "Compact", description: "Maximum substance, minimum footprint.", id: "stackoverflow" },
  ];

  useEffect(() => {
    captureTemplateBrowsed({ templateCount: TEMPLATES.length });
  }, []);

  return (
    <section className="px-6 py-16 md:py-24" style={{ backgroundColor: "var(--surface)" }}>
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          eyebrow="Templates"
          title="Curated templates"
          description="Three distinct designs, each crafted for executive presence."
        />

        <div className="scrollbar-none flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
          {TEMPLATES.map((t) => (
            <Link
              key={t.name}
              href={`/resume-builder?template=${t.id}`}
              className="group flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[color:var(--border)] transition-all duration-200 hover:-translate-y-1 hover:border-[color:var(--border-strong)] hover:shadow-lifted md:w-auto"
              style={{ backgroundColor: "var(--surface)" }}
            >
              <div className="overflow-hidden" style={{ borderBottom: "1px solid var(--border)" }}>
                <img
                  src={t.src}
                  alt={`${t.name} resume template preview`}
                  className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
                  loading="lazy"
                  decoding="async"
                  width={1700}
                  height={2200}
                />
              </div>
              <div className="flex flex-1 flex-col px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold" style={{ color: "var(--fg)" }}>
                    {t.name}
                  </h3>
                  <span
                    className="text-[13px] font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{ color: "var(--accent)" }}
                  >
                    Use template &rarr;
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--body)" }}>
                  {t.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="px-6 py-16 md:py-24" style={{ backgroundColor: "var(--canvas)" }}>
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
                className="rounded-2xl border"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  id={`faq-button-${idx}`}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold transition-colors hover:bg-[var(--canvas-soft)]"
                  style={{ color: "var(--fg)", borderRadius: 16 }}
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
    <section
      className="px-6 pb-10 pt-16 text-center md:pt-24"
      style={{ backgroundColor: "var(--surface)" }}
    >
      <div className="mx-auto max-w-2xl">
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

      {/* Footer — quiet, low-contrast by hierarchy but still legible */}
      <footer
        className="mx-auto mt-16 max-w-5xl border-t pt-8"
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
          Built with <span style={{ color: "var(--accent)" }}>&#x2764;</span> by Love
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
    <main style={{ backgroundColor: "var(--canvas)" }}>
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
