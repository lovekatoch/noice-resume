import { Metadata } from "next";
import Link from "next/link";

export function generateStaticParams() {
  return [{ id: "preview" }];
}

export const metadata: Metadata = {
  title: "AI Roasted My Resume | NoiceResume",
  description:
    "See what AI thinks of your resume. Get roasted, get better. Free AI resume builder — no sign-up needed.",
  openGraph: {
    title: "AI Roasted This Resume on NoiceResume",
    description:
      "Get your own resume roasted by AI. Free resume builder, no sign-up required.",
    url: "https://noiceresume.pages.dev/roast/preview",
    type: "website",
    siteName: "NoiceResume",
    locale: "en_US",
    images: [
      {
        url: "/og-default.svg",
        width: 1200,
        height: 630,
        alt: "NoiceResume — Free AI Resume Builder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Roasted This Resume on NoiceResume",
    description:
      "Get your own resume roasted by AI. Free resume builder, no sign-up required.",
    images: ["/og-default.svg"],
  },
  alternates: {
    canonical: "https://noiceresume.pages.dev/roast/preview",
  },
};

export default function RoastLandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6" style={{ backgroundColor: "var(--canvas)" }}>
      <div
        className="w-full max-w-md rounded-[12px] overflow-hidden"
        style={{
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border)",
        }}
      >
        {/* Logo header */}
        <div className="flex items-center justify-center pt-8 pb-4 gap-2">
          <svg width="24" height="24" viewBox="0 0 32 32" fill="var(--accent)" aria-hidden="true">
            <rect x="4" y="4" width="24" height="24" rx="6" />
            <text x="16" y="21" textAnchor="middle" fill="#08090A" fontSize="16" fontWeight="bold">N</text>
          </svg>
          <span className="font-body text-[17px] font-[590] tracking-[-0.02em]" style={{ color: "var(--fg)" }}>NoiceResume</span>
        </div>

        {/* Roast card preview placeholder */}
        <div className="px-6 pb-4">
          <div
            className="rounded-[8px] p-6 text-center"
            style={{ backgroundColor: "var(--surface-2)", border: "1px solid var(--border)" }}
          >
            <div className="flex justify-center mb-4">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                <circle cx="40" cy="40" r="34" fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeDasharray="213.6" strokeDashoffset="42.7" transform="rotate(-90 40 40)" />
                <text x="40" y="45" textAnchor="middle" fill="var(--fg)" fontSize="28" fontFamily="Inter, sans-serif" fontWeight="700">?</text>
              </svg>
            </div>
            <h1 className="font-body text-[19px] font-[590] leading-[24px] mb-2" style={{ color: "var(--fg)" }}>
              Someone roasted their resume
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
              See what AI thinks of your resume. Get a personalized score, a hilarious roast, and actionable tips to improve.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="px-6 pb-8">
          <Link
            href="/resume-builder"
            className="cta-primary block w-full text-center py-3 rounded-full text-[15px] font-[510]"
          >
            Build your free resume →
          </Link>
          <p className="text-xs text-center mt-3" style={{ color: "var(--muted-subtle)" }}>
            No sign-up required · AI-powered · Free forever
          </p>
        </div>
      </div>
    </main>
  );
}
