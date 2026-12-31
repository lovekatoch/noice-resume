"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import {
  selectResume,
  changeProfile,
  changeWorkExperiences,
  changeProjects,
  changeSkills,
} from "lib/redux/resumeSlice";
import {
  parseStrategistResponse,
  type StrategistResult,
} from "lib/jd-tailor/strategist";
import { StrategistReport } from "components/JdTailor/StrategistReport";
import { AiDiffReview } from "components/JdTailor/AiDiffReview";
import { SparklesIcon } from "@heroicons/react/24/outline";

const STORAGE_KEY_JD = "noiceresume_jd_text";
const STORAGE_KEY_RESUME_UPDATED = "noiceresume_resumeUpdated";
const AI_COUNT_KEY = "noiceresume_ai_count";

// Worker direct URL (static export has no API routes) — same as useAIPanel.
const WORKER_URL = "https://ai-enhance.lovekashyapkatoch.workers.dev";

const LOADING_STAGES = [
  "Reading the job description…",
  "Mapping your experience to the role…",
  "Finding gaps and positioning angles…",
  "Drafting concrete rewrites…",
];

const StrategistSkeleton = ({ stage }: { stage: string }) => (
  <div
    className="flex flex-col gap-4"
    aria-hidden="true"
    data-testid="strategist-skeleton"
  >
    <div className="flex items-center gap-2">
      <SparklesIcon
        className="h-4 w-4 animate-pulse"
        style={{ color: "var(--accent)" }}
      />
      <span className="text-sm font-medium" style={{ color: "var(--body)" }}>
        {stage}
      </span>
    </div>
    <div className="flex animate-pulse flex-col gap-4">
      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <div
            className="h-4 w-24 rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
          <div
            className="h-7 w-14 rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
        </div>
        <div
          className="h-2 w-full rounded-full"
          style={{ backgroundColor: "var(--surface-3)" }}
        />
      </div>
      <div className="space-y-1.5">
        <div
          className="h-3.5 w-full rounded"
          style={{ backgroundColor: "var(--surface-3)" }}
        />
        <div
          className="h-3.5 w-5/6 rounded"
          style={{ backgroundColor: "var(--surface-3)" }}
        />
        <div
          className="h-3.5 w-3/4 rounded"
          style={{ backgroundColor: "var(--surface-3)" }}
        />
      </div>
      {[0, 1].map((i) => (
        <div
          key={i}
          className="rounded-[10px] border p-3"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface-2)",
          }}
        >
          <div
            className="mb-2 h-3.5 w-32 rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
          <div
            className="mb-1.5 h-3 w-full rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
          <div
            className="h-3 w-4/5 rounded"
            style={{ backgroundColor: "var(--surface-3)" }}
          />
        </div>
      ))}
    </div>
  </div>
);

export const JdTailorPanel = () => {
  const resume = useAppSelector(selectResume);
  const dispatch = useAppDispatch();
  const [jdText, setJdText] = useState("");
  const [result, setResult] = useState<StrategistResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumeUpdatedAck, setResumeUpdatedAck] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [resultVersion, setResultVersion] = useState(0);
  const [appliedNote, setAppliedNote] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  // Load persisted JD text + resume-updated acknowledgement on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY_JD);
      if (saved) setJdText(saved);
      const ack = sessionStorage.getItem(STORAGE_KEY_RESUME_UPDATED);
      if (ack === "true") setResumeUpdatedAck(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Persist JD text
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      sessionStorage.setItem(STORAGE_KEY_JD, jdText);
    } catch {
      // ignore storage errors
    }
  }, [jdText]);

  // Rotate the loading status text while the AI call is running
  useEffect(() => {
    if (!isAnalyzing) {
      setLoadingStage(0);
      return;
    }
    const id = window.setInterval(() => {
      setLoadingStage((stage) => (stage + 1) % LOADING_STAGES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [isAnalyzing]);

  // Auto-scroll to the skeleton / report so it's visible on mobile
  useEffect(() => {
    if (!isAnalyzing && resultVersion === 0) return;
    const timer = window.setTimeout(() => {
      reportRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isAnalyzing, resultVersion]);

  const handleResumeUpdated = useCallback(() => {
    setResumeUpdatedAck(true);
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(STORAGE_KEY_RESUME_UPDATED, "true");
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const buildStrategistPrompt = useCallback(() => {
    const resumeData = {
      profile: resume.profile,
      workExperiences: resume.workExperiences.map((we, idx) => ({
        idx,
        jobTitle: we.jobTitle,
        company: we.company,
        date: we.date,
        descriptions: we.descriptions,
      })),
      educations: resume.educations.map((e) => ({
        school: e.school,
        degree: e.degree,
        date: e.date,
        gpa: e.gpa,
        descriptions: e.descriptions,
      })),
      projects: resume.projects.map((p, idx) => ({
        idx,
        project: p.project,
        date: p.date,
        descriptions: p.descriptions,
      })),
      skills: resume.skills,
      custom: resume.custom,
    };

    return `JOB DESCRIPTION:\n${jdText}\n\nCANDIDATE RESUME (JSON):\n${JSON.stringify(
      resumeData,
      null,
      2
    )}\n\nAnalyze this candidate against the job description and return the strategist JSON schema described in your instructions.`;
  }, [jdText, resume]);

  const handleAnalyze = useCallback(async () => {
    if (!jdText.trim()) {
      setError("Please paste a job description first.");
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setAppliedNote(null);

    try {
      const response = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: buildStrategistPrompt(),
          context: "jobmatch",
          section: "jobmatch",
        }),
      });

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      const parsed = parseStrategistResponse(data.content || "");
      if (!parsed) {
        throw new Error("AI returned an unexpected response. Please try again.");
      }

      setResult(parsed);
      setResultVersion((v) => v + 1);

      // Keep the shared AI usage counter in sync with useAIPanel
      if (typeof window !== "undefined") {
        try {
          const prev = parseInt(
            sessionStorage.getItem(AI_COUNT_KEY) || "0",
            10
          );
          sessionStorage.setItem(AI_COUNT_KEY, String(prev + 1));
        } catch {
          // ignore storage errors
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  }, [jdText, buildStrategistPrompt]);

  const handleClear = useCallback(() => {
    setJdText("");
    setResult(null);
    setError(null);
    setAppliedNote(null);
  }, []);

  const handleEditAfter = useCallback((id: string, text: string) => {
    setResult((prev) =>
      prev
        ? {
            ...prev,
            changes: prev.changes.map((c) =>
              c.id === id ? { ...c, after: text } : c
            ),
          }
        : prev
    );
  }, []);

  const handleAcceptChange = useCallback((id: string) => {
    setResult((prev) =>
      prev
        ? {
            ...prev,
            changes: prev.changes.map((c) =>
              c.id === id ? { ...c, accepted: true } : c
            ),
          }
        : prev
    );
  }, []);

  const handleRejectChange = useCallback((id: string) => {
    setResult((prev) =>
      prev
        ? {
            ...prev,
            changes: prev.changes.map((c) =>
              c.id === id ? { ...c, rejected: true } : c
            ),
          }
        : prev
    );
  }, []);

  const handleApplyAccepted = useCallback(() => {
    const accepted =
      result?.changes.filter((c) => c.accepted && !c.rejected) ?? [];
    accepted.forEach((c) => {
      if (c.section === "summary") {
        dispatch(changeProfile({ field: "summary", value: c.after }));
      } else if (c.section === "workExperiences") {
        const idx = c.idx ?? 0;
        if (idx >= 0 && idx < resume.workExperiences.length) {
          const bullets = c.after
            .split("\n")
            .map((b) => b.trim())
            .filter(Boolean);
          dispatch(
            changeWorkExperiences({ idx, field: "descriptions", value: bullets })
          );
        }
      } else if (c.section === "projects") {
        const idx = c.idx ?? 0;
        if (idx >= 0 && idx < resume.projects.length) {
          const bullets = c.after
            .split("\n")
            .map((b) => b.trim())
            .filter(Boolean);
          dispatch(
            changeProjects({ idx, field: "descriptions", value: bullets })
          );
        }
      } else if (c.section === "skills") {
        dispatch(
          changeSkills({
            field: "descriptions",
            value: c.after
              .split(",")
              .map((sk) => sk.trim())
              .filter(Boolean),
          })
        );
      }
    });

    if (accepted.length > 0) {
      setResult((prev) => (prev ? { ...prev, changes: [] } : prev));
      setAppliedNote(
        `Applied ${accepted.length} change${
          accepted.length === 1 ? "" : "s"
        } to your resume.`
      );
    }
  }, [result, resume, dispatch]);

  const handleDiscardAll = useCallback(() => {
    setResult((prev) => (prev ? { ...prev, changes: [] } : prev));
  }, []);

  const acceptedCount =
    result?.changes.filter((c) => c.accepted && !c.rejected).length ?? 0;

  return (
    <div className="flex w-full flex-col gap-3" data-testid="jobmatch-panel">
      {/* Pre-flight alert */}
      {!resumeUpdatedAck && (
        <div
          className="builder-card rounded-[12px] border p-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
          role="alert"
        >
          <div className="flex items-start gap-3">
            <span
              className="text-base leading-none pt-0.5"
              style={{ color: "var(--warning)" }}
              aria-hidden="true"
            >
              ⚠
            </span>
            <div className="flex-1">
              <p
                className="text-sm font-semibold"
                style={{ color: "var(--fg)" }}
              >
                Make sure your resume is complete before running JobMatch
              </p>
              <ul
                className="mt-1 list-disc space-y-1 pl-5 text-sm"
                style={{ color: "var(--body)" }}
              >
                <li>Add all work experience with 3–5 bullets each</li>
                <li>Fill in your skills list</li>
                <li>Write a 2–3 line professional summary</li>
                <li>Include key projects &amp; education</li>
              </ul>
              <button
                type="button"
                onClick={handleResumeUpdated}
                className="mt-2.5 text-sm font-medium underline underline-offset-2 transition-colors"
                style={{ color: "var(--fg)" }}
              >
                My resume is updated
              </button>
            </div>
          </div>
        </div>
      )}

      {/* JD input */}
      <section
        className="builder-card rounded-[12px] border p-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <h2
          className="mb-3 flex items-center gap-2 text-base font-semibold"
          style={{ color: "var(--fg)" }}
        >
          <SparklesIcon
            className="h-4 w-4"
            style={{ color: "var(--accent)" }}
            aria-hidden="true"
          />
          JobMatch
        </h2>

        <textarea
          className="form-input h-[45vh] max-h-[560px] min-h-[200px] w-full resize-y p-2 text-sm outline-none placeholder:text-[var(--muted-subtle)] md:h-[240px] md:max-h-[240px] md:min-h-[240px]"
          rows={5}
          placeholder="Paste the job description…"
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          disabled={isAnalyzing}
        />

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing || !jdText.trim()}
            aria-busy={isAnalyzing}
            className="cta-primary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isAnalyzing ? (
              <span className="inline-flex items-center justify-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Analyzing…
              </span>
            ) : (
              "Analyze match"
            )}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={isAnalyzing}
            className="cta-secondary rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear
          </button>
        </div>

        <p className="mt-2 text-xs" style={{ color: "var(--muted-subtle)" }}>
          AI strategist review: fit score, strengths, gaps and concrete edits.
        </p>

        {error && (
          <p className="mt-2 text-sm" style={{ color: "var(--error)" }} role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Skeleton / strategist report / suggested changes */}
      <div
        ref={reportRef}
        className="flex scroll-mt-32 flex-col gap-3 md:scroll-mt-20"
      >
        {isAnalyzing && (
          <section
            className="builder-card rounded-[12px] border p-4"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
            aria-busy="true"
            aria-label="Analyzing match"
          >
            <StrategistSkeleton stage={LOADING_STAGES[loadingStage]} />
          </section>
        )}

        {!isAnalyzing && result && (
          <>
            <section
              className="builder-card rounded-[12px] border p-4"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <StrategistReport result={result} />
            </section>

            {result.changes.length > 0 && (
              <section
                className="builder-card rounded-[12px] border p-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <h3
                  className="mb-1 text-base font-semibold"
                  style={{ color: "var(--fg)" }}
                >
                  Suggested changes
                </h3>
                <p className="mb-4 text-xs" style={{ color: "var(--muted-subtle)" }}>
                  Concrete rewrites from your strategist review — only accepted
                  changes are applied.
                </p>

                <div className="mb-4 space-y-3">
                  {result.changes.map((change) => (
                    <AiDiffReview
                      key={change.id}
                      id={change.id}
                      section={change.section}
                      label={change.label}
                      rationale={change.rationale}
                      before={change.before}
                      after={change.after}
                      onEditAfter={(text) => handleEditAfter(change.id, text)}
                      onAccept={() => handleAcceptChange(change.id)}
                      onReject={() => handleRejectChange(change.id)}
                      accepted={change.accepted ?? false}
                      rejected={change.rejected ?? false}
                    />
                  ))}
                </div>

                <div
                  className="flex gap-3 border-t pt-3"
                  style={{ borderColor: "var(--border)" }}
                >
                  <button
                    type="button"
                    onClick={handleApplyAccepted}
                    disabled={acceptedCount === 0}
                    className="cta-primary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Apply accepted ({acceptedCount})
                  </button>
                  <button
                    type="button"
                    onClick={handleDiscardAll}
                    className="cta-secondary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                  >
                    Discard all
                  </button>
                </div>
              </section>
            )}

            {appliedNote && (
              <p
                className="text-sm font-medium"
                style={{ color: "var(--success)" }}
                role="status"
              >
                {appliedNote}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};
