import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen" style={{ backgroundColor: "var(--canvas)" }}>
      <div className="mx-auto max-w-2xl px-6 py-20">
        <Link href="/" className="inline-block mb-8 text-sm" style={{ color: "var(--accent)" }}>
          &larr; Back
        </Link>

        <h1 className="mb-2 text-[32px] font-[590] leading-[40px] tracking-[-0.02em]" style={{ color: "var(--fg)" }}>
          Terms of Service
        </h1>
        <p className="mb-10 text-sm" style={{ color: "var(--muted-subtle)" }}>
          Last updated: May 2026
        </p>

        <div className="space-y-8 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>Acceptance</h2>
            <p>
              By using NoiceResume, you agree to these terms. If you do not agree, do not use the service.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>Service description</h2>
            <p>
              NoiceResume is a free, browser-based resume building tool. It provides a form-based interface, AI-powered content suggestions, PDF export, and template selection. The service runs entirely in your browser and does not require account registration.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>No data collection</h2>
            <p>
              We do not collect, store, or process your resume data, personal information, or any content you enter into the builder. All data remains in your browser&rsquo;s local storage. You are solely responsible for your content.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>AI suggestions</h2>
            <p>
              The AI enhancement feature sends selected resume content to a third-party AI provider solely to generate text suggestions. This data is transmitted without persistent storage or training use. Suggestions are provided &ldquo;as is&rdquo; and should be reviewed before use. You are responsible for the accuracy and appropriateness of your final resume content.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>Availability</h2>
            <p>
              We strive to maintain reliable service but do not guarantee uninterrupted availability. NoiceResume is provided &ldquo;as is&rdquo; without warranty of any kind, express or implied.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>Limitation of liability</h2>
            <p>
              NoiceResume and its creator shall not be liable for any damages arising from the use or inability to use the service, including but not limited to lost opportunities, employment outcomes, or data loss. Users are advised to maintain their own backups of resume content.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>Changes</h2>
            <p>
              We reserve the right to update these terms at any time. Changes will be posted on this page with an updated date. Continued use after changes constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold" style={{ color: "var(--fg)" }}>Governing law</h2>
            <p>
              These terms are governed by the laws of India. Any disputes shall be resolved in the courts of New Delhi.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
