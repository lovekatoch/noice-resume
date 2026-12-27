"use client";
import { getHasUsedAppBefore } from "lib/redux/local-storage";
import { ResumeDropzone } from "components/ResumeDropzone";
import { useState, useEffect } from "react";
import Link from "next/link";
import { captureImportEvent } from "lib/analytics";
import StructuredData from "components/StructuredData";
import { breadcrumbSchema, SITE_URL } from "lib/structured-data";

export default function ImportResume() {
  const [hasUsedAppBefore, setHasUsedAppBefore] = useState(false);
  const [hasAddedResume, setHasAddedResume] = useState(false);
  const onFileUrlChange = (fileUrl: string) => {
    if (fileUrl) {
      captureImportEvent("resume_uploaded", {});
    }
    setHasAddedResume(Boolean(fileUrl));
  };

  useEffect(() => {
    setHasUsedAppBefore(getHasUsedAppBefore());
  }, []);

  return (
    <main className="px-6 py-14 md:py-20" style={{ backgroundColor: "var(--canvas)" }}>
      <StructuredData
        schemas={[
          breadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Import Resume", url: `${SITE_URL}/resume-import` },
          ]),
        ]}
      />

      <header className="mx-auto mb-8 max-w-2xl text-center md:mb-10">
        <p
          className="mb-3 text-xs font-semibold uppercase tracking-[0.08em]"
          style={{ color: "var(--accent)" }}
        >
          Import
        </p>
        <h1
          className="text-balance font-display text-[clamp(2rem,5vw,2.75rem)] font-light leading-[1.1] tracking-[-0.02em]"
          style={{ color: "var(--fg)" }}
        >
          Import your existing resume
        </h1>
        <p
          className="text-pretty mx-auto mt-3 max-w-lg text-base leading-relaxed"
          style={{ color: "var(--body)" }}
        >
          Upload a PDF and we&rsquo;ll turn it into an editable resume in
          seconds. Your file never leaves this browser.
        </p>
      </header>

      <div
        className="mx-auto max-w-2xl rounded-2xl border p-6 shadow-card md:p-10"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        {!hasUsedAppBefore ? (
          <>
            <ResumeDropzone onFileUrlChange={onFileUrlChange} />
            {!hasAddedResume && (
              <>
                <OrDivider />
                <SectionWithHeadingAndCreateButton
                  heading="Don't have a resume yet?"
                  buttonText="Create from scratch"
                />
              </>
            )}
          </>
        ) : (
          <>
            {!hasAddedResume && (
              <>
                <SectionWithHeadingAndCreateButton
                  heading="You have data saved in this browser from a prior session"
                  buttonText="Continue where I left off"
                  variant="primary"
                />
                <OrDivider />
                <p
                  className="mb-4 text-center text-[15px] font-medium"
                  style={{ color: "var(--body)" }}
                >
                  Replace it with a new resume
                </p>
              </>
            )}
            <ResumeDropzone onFileUrlChange={onFileUrlChange} />
          </>
        )}
      </div>
    </main>
  );
}

const OrDivider = () => (
  <div className="my-8 flex items-center gap-4" aria-hidden="true">
    <div className="h-px flex-1" style={{ backgroundColor: "var(--border)" }} />
    <span
      className="text-xs font-semibold uppercase tracking-[0.08em]"
      style={{ color: "var(--muted)" }}
    >
      or
    </span>
    <div className="h-px flex-1" style={{ backgroundColor: "var(--border)" }} />
  </div>
);

const SectionWithHeadingAndCreateButton = ({
  heading,
  buttonText,
  variant = "secondary",
}: {
  heading: string;
  buttonText: string;
  variant?: "primary" | "secondary";
}) => {
  const eventName =
    buttonText === "Create from scratch"
      ? "start_from_scratch"
      : "continue_session";
  const isPrimary = variant === "primary";
  return (
    <div className="text-center">
      <p
        className="text-pretty text-[15px] font-medium"
        style={{ color: "var(--body)" }}
      >
        {heading}
      </p>
      <div className="mt-4">
        <Link
          href="/resume-builder"
          onClick={() => captureImportEvent(eventName)}
          className={
            isPrimary
              ? "inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-cta transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              : "inline-flex items-center justify-center rounded-full border px-6 py-3 text-sm font-semibold transition-colors hover:bg-[var(--accent-light)]"
          }
          style={
            isPrimary
              ? undefined
              : {
                  borderColor: "var(--border-strong)",
                  color: "var(--accent)",
                  backgroundColor: "var(--surface)",
                }
          }
        >
          {buttonText}
        </Link>
      </div>
    </div>
  );
};
