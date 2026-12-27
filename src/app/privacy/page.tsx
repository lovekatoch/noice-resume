export default function PrivacyPage() {
  return (
    <main className="min-h-screen" style={{ backgroundColor: "var(--canvas)" }}>
      <div className="mx-auto max-w-2xl px-6 py-20">
        <h1 className="mb-2 text-[32px] font-[590] leading-[40px] tracking-[-0.02em]" style={{ color: "var(--fg)" }}>
          Privacy Policy
        </h1>
        <p className="mb-10 text-sm" style={{ color: "var(--muted-subtle)" }}>
          Last updated: May 2026
        </p>

        <div className="space-y-8 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
          <section>
            <h2 className="mb-3 text-base font-[590]" style={{ color: "var(--fg)" }}>Our approach to privacy</h2>
            <p>
              NoiceResume is built on a simple principle: your resume is yours, not ours. We do not collect, store, or transmit your personal data, resume content, or any information you enter into the builder.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-[590]" style={{ color: "var(--fg)" }}>Data storage</h2>
            <p>
              All data you enter in the resume builder is stored exclusively in your browser&rsquo;s local storage. Nothing is ever sent to our servers. Your resume never leaves your device unless you choose to export or share it.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-[590]" style={{ color: "var(--fg)" }}>Cookies and tracking</h2>
            <p>
              We count page views and basic product events (such as template choices, downloads, and AI rewrite requests), along with referral domains and campaign tags like utm_source, through our own Cloudflare Worker to understand which pages and features are useful. These counts do not use cookies and are not linked to an IP address, account, or personal identifier. We do not use third-party tracking cookies, advertising cookies, or fingerprinting.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-[590]" style={{ color: "var(--fg)" }}>AI enhancement</h2>
            <p>
              When you use the AI enhancement feature, selected resume content is sent to our AI provider solely for the purpose of generating suggestions. This data is not stored, logged, or used for training. No account or personal identifier is attached to these requests.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-[590]" style={{ color: "var(--fg)" }}>Third-party services</h2>
            <p>
              NoiceResume may use Cloudflare Pages for hosting and delivery. Cloudflare processes standard HTTP request data (IP address, browser type, request timing) for operational purposes. We do not have access to this data in identifiable form.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-[590]" style={{ color: "var(--fg)" }}>Changes</h2>
            <p>
              If this policy changes materially, we will update the date above and post a notice on the site. Your continued use after changes constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-base font-[590]" style={{ color: "var(--fg)" }}>Contact</h2>
            <p>
              Questions? Reach out via the GitHub repository or through the contact information on the site.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
