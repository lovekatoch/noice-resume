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

function ArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

// ─── FAQ ───────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "Is NoiceResume truly free?",
    a: "Yes. Every template, PDF import and PDF download are free — no trials, no upgrades, no paywall. Compare us with other premium builders in our <a href='/resources/best-free-resume-builder' style='color: var(--link); text-decoration: underline;'>detailed guide</a>.",
  },
  {
    q: "Do I need to create an account?",
    a: "No. There is no sign-up and your resume is saved in this browser, not on our servers. Your progress stays on your device and only the optional AI suggestion feature sends selected text over the network. Read our <a href='/privacy' style='color: var(--link); text-decoration: underline;'>privacy policy</a>.",
  },
  {
    q: "Where is my resume saved?",
    a: "In this browser. The editor writes your changes to local storage so they survive a refresh. Clearing site data removes them. See our <a href='/privacy' style='color: var(--link); text-decoration: underline;'>privacy policy</a> for details.",
  },
  {
    q: "Does importing a PDF upload my file?",
    a: "No. The PDF is read and parsed on your device and is never uploaded. Only the optional AI suggestion feature sends selected text to a server, and only when you ask for a suggestion.",
  },
  {
    q: "Will my resume pass ATS screening?",
    a: "Yes. Every layout uses single-column structure, clean typography, and standard section headers — designed to be parsed cleanly by applicant tracking systems. For deeper guidance, read our guides on <a href='/resources/ats-friendly-resume' style='color: var(--link); text-decoration: underline;'>ATS-friendly resumes</a> and <a href='/resources/beat-ai-screening' style='color: var(--link); text-decoration: underline;'>AI screening</a>.",
  },
  {
    q: "Can I import my current resume?",
    a: "Yes. Upload an existing PDF and the parser fills the editor so you can fix anything it missed. It works best on single-column resumes in English. Our <a href='/resources/professional-resume-format' style='color: var(--link); text-decoration: underline;'>format guide</a> can help you decide what to keep.",
  },
  {
    q: "Which templates can I switch between?",
    a: "Classic, Modern, Stack Overflow, Onyx, Rhyhorn, Azurill, Gengar, Ink and Harvard, plus theme colour, font, font size and paper size in the preview settings.",
  },
  {
    q: "How is this different from a template?",
    a: "Templates make you chase alignment, fix font sizes, and wrestle with formatting. NoiceResume handles all of that — change your theme in one click, let the optional AI sharpen your bullet points, and focus on what matters: your story. See how we compare in our <a href='/resources/best-free-resume-builder' style='color: var(--link); text-decoration: underline;'>comparison guide</a>.",
  },
];

// ─── LAYOUT PRIMITIVES ─────────────────────────────────────────────

const containerClass = "mx-auto w-full max-w-[1250px] px-6";

const sectionPadding = "px-6 py-16 md:py-24";

const h2Class =
  "font-body text-[20px] font-[590] leading-[28px] tracking-[-0.1px] text-[var(--fg)] [text-wrap:balance] md:text-[32px] md:leading-[40px] md:tracking-[-0.16px]";

const bodyClass = "text-[15px] leading-[24px] text-[var(--muted)]";

const quietLinkClass =
  "inline-flex items-center gap-1.5 text-[13px] font-[510] text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]";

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

function AnnouncementBar() {
  return (
    <div
      className="w-full text-[#282A30]"
      style={{ backgroundColor: "#FFFFFF" }}
    >
      <div
        className={`${containerClass} flex min-h-11 items-center justify-between gap-4 py-2.5 text-[13px] leading-[20px]`}
      >
        <p className="flex min-w-0 items-center gap-3">
          <span className="whitespace-nowrap font-[510]">
            Free, no sign-up
          </span>
          <span
            className="hidden truncate md:inline"
            style={{ color: "#6F6E77" }}
          >
            Your resume stays in your browser — optional AI is the only network call.
          </span>
        </p>
        <Link
          href="/resume-builder"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-[510] transition-opacity hover:opacity-70"
          style={{ color: "#282A30" }}
        >
          Open builder
          <ArrowRight />
        </Link>
      </div>
    </div>
  );
}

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
    <section className="relative overflow-hidden px-6 pb-12 pt-14 md:pb-16 md:pt-24">
      <div className={containerClass}>
        <div className="max-w-[900px]">
          <h1 className="font-body text-[24px] font-[590] leading-[31.92px] tracking-[-0.288px] text-[var(--fg)] [text-wrap:balance] md:text-[44px] md:leading-[44px] md:tracking-[-0.44px]">
            Present yourself at the level you belong
          </h1>

          <p className="mt-5 max-w-[560px] text-[15px] leading-[24px] text-[var(--muted)] [text-wrap:pretty] md:mt-6 md:text-[17px] md:leading-[27px]">
            Start from a blank page or bring your old PDF. Edit on the left, watch the
            page redraw on the right, then download — free, no sign-up.
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <button
              onClick={handleStartFresh}
              className="cta-primary inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full px-4 text-[15px] font-[510]"
            >
              Begin your resume
            </button>
            <ImportButton className="w-full sm:w-auto" />
            <Link
              href="/resume-builder"
              className="hidden h-10 items-center gap-1.5 px-2 text-[15px] text-[var(--muted)] transition-colors hover:text-[var(--fg)] sm:inline-flex"
            >
              Open the builder
              <ArrowRight />
            </Link>
          </div>

          {monthCount > 0 && (
            <p className="mt-6 text-[13px] leading-[20px] text-[var(--muted)]">
              Joined by{" "}
              <span className="font-[510] tabular-nums text-[var(--fg)]">
                {monthCount.toLocaleString()}+
              </span>{" "}
              people building their resumes this month
            </p>
          )}

          {savedName && (
            <button
              onClick={handleContinue}
              className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-[510] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
            >
              Continue &ldquo;{savedName}&rdquo;
              <ArrowRight />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── TRUST STRIP ───────────────────────────────────────────────────

function TrustStrip({ monthCount }: { monthCount: number }) {
  const facts = [
    {
      value: monthCount > 0 ? `${monthCount.toLocaleString()}+` : "9",
      label: monthCount > 0 ? "resumes built this month" : "layout templates",
    },
    { value: "9", label: "layout templates" },
    { value: "0", label: "accounts required" },
    { value: "100%", label: "local storage and parsing" },
  ].slice(0, 4);

  // Avoid duplicating the template count when stats are unavailable.
  if (monthCount <= 0) {
    facts[0] = { value: "9", label: "layout templates" };
  }

  return (
    <section className="px-6 pb-6 pt-2 md:pb-12">
      <div className={containerClass}>
        <p className="font-mono text-[11px] uppercase leading-[16.8px] tracking-[0.04em] text-[var(--muted-subtle)]">
          Private by default · No account · Free PDF export
        </p>
        <div
          className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border md:grid-cols-4"
          style={{ backgroundColor: "var(--border)", borderColor: "var(--border)" }}
        >
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="px-5 py-5 md:px-6 md:py-6"
              style={{ backgroundColor: "var(--canvas)" }}
            >
              <p className="font-body text-[24px] font-[590] leading-[32px] tracking-[-0.24px] tabular-nums text-[var(--fg)]">
                {fact.value}
              </p>
              <p className="mt-1 text-[13px] leading-[20px] text-[var(--muted)]">
                {fact.label}
              </p>
            </div>
          ))}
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
        <TemplateCarousel />
      </div>
    </section>
  );
}

// ─── HOW IT WORKS ──────────────────────────────────────────────────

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
    <section id="how" className={`${sectionPadding} scroll-mt-20`}>
      <div className={containerClass}>
        <SectionHeader
          title="From blank page or old PDF to a file you can send"
          description="Three steps. No account, no setup, no formatting detour."
        />

        <ol
          className="mb-8 mt-10 grid gap-px overflow-hidden rounded-[8px] border md:mt-12 md:grid-cols-3"
          style={{ backgroundColor: "var(--border)", borderColor: "var(--border)" }}
        >
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col px-6 py-7 md:px-8 md:py-8"
              style={{ backgroundColor: "var(--canvas)" }}
            >
              <span className="font-mono text-[11px] uppercase leading-[16.8px] tracking-[0.04em] text-[var(--muted-subtle)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-body text-[19px] font-[590] leading-[24px] text-[var(--fg)] [text-wrap:balance]">
                {step.title}
              </h3>
              <p className="mt-2 text-[15px] leading-[24px] text-[var(--muted)]">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>

        <Link href="/resume-builder" className={quietLinkClass}>
          Open the builder
          <ArrowRight />
        </Link>
      </div>
    </section>
  );
}

// ─── IMPORT ────────────────────────────────────────────────────────

function ImportSection() {
  return (
    <section id="import" className={`${sectionPadding} relative scroll-mt-20`}>
      <div className={containerClass}>
        <div
          className="grid gap-8 rounded-[8px] border px-6 py-8 md:grid-cols-[1fr_auto] md:items-center md:gap-12 md:px-10 md:py-10"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div>
            <h2 className={h2Class}>Already have a resume? Bring it in</h2>
            <p className={`mt-3 max-w-[52ch] ${bodyClass}`}>
              Import a PDF and the parser reads the text, finds the sections and fills
              the editor so you can fix anything it missed. It works best on
              single-column resumes in English.
            </p>
            <p className="mt-3 text-[13px] leading-[20px] text-[var(--muted-subtle)]">
              Or{" "}
              <Link
                href="/resume-import"
                className="text-[var(--link)] underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white/60"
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

// ─── OPTIONAL AI ───────────────────────────────────────────────────

function AISection() {
  return (
    <section id="ai" className={`${sectionPadding} scroll-mt-20`}>
      <div className={`${containerClass} grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16`}>
        <div>
          <h2 className={h2Class}>Optional AI suggestions, if you want them</h2>
          <p className={`mt-3 max-w-[52ch] ${bodyClass}`}>
            Ask for a stronger summary or rewritten bullet points from any description
            field. A suggestion opens in a panel where you can accept it, ask for
            another version or cancel without changing your text.
          </p>
          <p className="mt-4 max-w-[52ch] text-[13px] leading-[20px] text-[var(--muted)]">
            Nothing is rewritten unless you press Accept. This is the only feature that
            sends your text over the network.
          </p>
        </div>

        <div
          className="rounded-[8px] border p-2"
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
              style={{ backgroundColor: "var(--surface-2)", borderColor: "var(--border-strong)" }}
            >
              <p className="font-mono text-[11px] uppercase leading-[16.8px] tracking-[0.04em] text-[var(--accent)]">
                Suggestion
              </p>
              <p className="mt-2 text-[14px] leading-[22px] text-[var(--fg)]">
                Owned a 12-feature roadmap across three teams and launched the analytics
                dashboard six weeks early.
              </p>
            </div>
          </div>
        </div>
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
        <div
          id="privacy"
          className={`mb-16 grid scroll-mt-20 gap-5 rounded-[8px] border px-6 py-7 md:grid-cols-[auto_1fr] md:gap-6 md:px-8 md:py-8`}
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
        </div>

        <div className="max-w-[860px]">
          <SectionHeader
            title="Frequently asked"
            description="Everything you need to know"
          />

          <div
            className="mt-8 overflow-hidden rounded-[8px] border md:mt-10"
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
                      className="px-5 pb-5 text-[15px] leading-[24px] text-[var(--muted)] md:px-6 md:pb-6"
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

// ─── FINAL CTA ─────────────────────────────────────────────────────

function FinalCTA() {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden px-6 pb-6 pt-16 text-center md:pb-10 md:pt-24">
      <div className="mx-auto max-w-[760px]">
        <h2 className="font-body text-[32px] font-[510] leading-[36px] tracking-[-0.704px] text-[var(--fg)] [text-wrap:balance] md:text-[72px] md:leading-[72px] md:tracking-[-1.44px]">
          Your story,
          <br />
          ready to send.
        </h2>
        <p className="mx-auto mt-5 max-w-[460px] text-[15px] leading-[24px] text-[var(--muted)] md:text-[17px] md:leading-[27px]">
          Free, private, and built in your browser — no account needed.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => {
              localStorage.removeItem("open-resume-state");
              router.push("/resume-builder");
            }}
            className="cta-primary inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-full px-4 text-[15px] font-[510] sm:w-auto"
          >
            Begin your resume
          </button>
          <ImportButton className="w-full sm:w-auto" />
        </div>
      </div>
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
              Free, private resume builder. Your resume stays in this browser.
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
      <AnnouncementBar />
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
        <TrustStrip monthCount={monthCount} />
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
