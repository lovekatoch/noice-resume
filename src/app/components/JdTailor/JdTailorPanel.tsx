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
  type StrategistChange,
} from "lib/jd-tailor/strategist";
import { computeFitScore, verdictForScore } from "lib/jd-tailor/score";
import { applyChangeToResume } from "lib/jd-tailor/apply";
import { ScoreHeader, StrategistReport } from "components/JdTailor/StrategistReport";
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

function useAnimatedNumber(target: number, duration = 650): number {
  const [value, setValue] = useState(target);
  const valueRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = valueRef.current;
    if (from === target) return;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      valueRef.current = next;
      if (t < 1) {
        setValue(next);
        rafRef.current = requestAnimationFrame(step);
      } else {
        valueRef.current = target;
        setValue(target);
      }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return Math.round(value);
}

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
  const [view, setView] = useState<"input" | "loading" | "analysis" | "review">(
    "input"
  );
  const [analyzedJd, setAnalyzedJd] = useState("");
  const [scoreTarget, setScoreTarget] = useState(0);
  const [scoreDelta, setScoreDelta] = useState<{
    amount: number;
    key: number;
  } | null>(null);
  const [exitingIds, setExitingIds] = useState<Set<string>>(new Set());
  const exitingRef = useRef<Set<string>>(new Set());
  const scoreTargetRef = useRef(0);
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
    if (view === "input") return;
    const timer = window.setTimeout(() => {
      reportRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isAnalyzing, resultVersion, view]);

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
    setView("loading");
    setError(null);
    setResult(null);
    setAnalyzedJd("");
    scoreTargetRef.current = 0;
    setScoreTarget(0);
    setScoreDelta(null);
    setExitingIds(new Set());
    exitingRef.current.clear();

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

      const initialScore = computeFitScore(resume, jdText).score;
      setResult(parsed);
      setAnalyzedJd(jdText);
      scoreTargetRef.current = initialScore;
      setScoreTarget(initialScore);
      setView("analysis");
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
      setView("input");
    } finally {
      setIsAnalyzing(false);
    }
  }, [jdText, resume, buildStrategistPrompt]);

  const resetResults = useCallback(() => {
    setResult(null);
    setError(null);
    setAnalyzedJd("");
    scoreTargetRef.current = 0;
    setScoreTarget(0);
    setScoreDelta(null);
    setExitingIds(new Set());
    exitingRef.current.clear();
  }, []);

  const handleClear = useCallback(() => {
    setJdText("");
    resetResults();
    setView("input");
  }, [resetResults]);

  const handleEditJd = useCallback(() => {
    resetResults();
    setView("input");
  }, [resetResults]);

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

  const applyChange = useCallback(
    (c: StrategistChange) => {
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
    },
    [resume, dispatch]
  );

  const handleAcceptChange = useCallback(
    (id: string) => {
      if (exitingRef.current.has(id)) return;
      const change = result?.changes.find((c) => c.id === id);
      if (!change) return;

      exitingRef.current.add(id);
      setExitingIds((prev) => new Set(prev).add(id));

      // Apply locally to the resume — no API call needed.
      applyChange(change);

      // Deterministic score after this change (same formula as reruns).
      const basisJd = analyzedJd || jdText;
      const nextResume = applyChangeToResume(resume, change);
      const newScore = computeFitScore(nextResume, basisJd).score;
      const currentScore = scoreTargetRef.current;
      const delta = newScore - currentScore;

      scoreTargetRef.current = newScore;
      setScoreTarget(newScore);
      if (delta > 0) {
        const key = Date.now();
        setScoreDelta({ amount: delta, key });
        window.setTimeout(() => {
          setScoreDelta((prev) => (prev && prev.key === key ? null : prev));
        }, 900);
      }

      // Remove the suggestion card after its exit animation finishes.
      window.setTimeout(() => {
        setResult((prev) =>
          prev
            ? { ...prev, changes: prev.changes.filter((c) => c.id !== id) }
            : prev
        );
        setExitingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        exitingRef.current.delete(id);
      }, 320);
    },
    [result, applyChange, resume, analyzedJd, jdText]
  );

  const handleRejectChange = useCallback((id: string) => {
    if (exitingRef.current.has(id)) return;
    exitingRef.current.add(id);
    setExitingIds((prev) => new Set(prev).add(id));

    window.setTimeout(() => {
      setResult((prev) =>
        prev
          ? { ...prev, changes: prev.changes.filter((c) => c.id !== id) }
          : prev
      );
      setExitingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      exitingRef.current.delete(id);
    }, 320);
  }, []);

  const handleDismissAll = useCallback(() => {
    exitingRef.current.clear();
    setExitingIds(new Set());
    setResult((prev) => (prev ? { ...prev, changes: [] } : prev));
  }, []);

  const animatedScore = useAnimatedNumber(scoreTarget, 650);

  return (
    <div className="flex w-full flex-col gap-3" data-testid="jobmatch-panel">
      {view === "input" && (
        <>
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
        </>
      )}

      {/* Skeleton / analysis / review */}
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

        {!isAnalyzing && result && view === "analysis" && (
          <section
            className="builder-card rounded-[12px] border p-4"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <StrategistReport
              result={result}
              score={animatedScore}
              verdict={verdictForScore(animatedScore)}
              scoreDelta={scoreDelta?.amount ?? null}
              scoreDeltaKey={scoreDelta?.key}
            />
            <div
              className="mt-4 flex gap-3 border-t pt-3"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                type="button"
                onClick={() => setView("review")}
                disabled={result.changes.length === 0}
                className="cta-primary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
              >
                {result.changes.length > 0
                  ? `Review suggested changes (${result.changes.length})`
                  : "No suggested changes"}
              </button>
              <button
                type="button"
                onClick={handleEditJd}
                className="cta-secondary rounded-full px-4 py-2 text-sm font-[510] transition-colors"
              >
                Edit JD
              </button>
            </div>
          </section>
        )}

        {!isAnalyzing && result && view === "review" && (
          <>
            <section
              className="builder-card sticky top-[7rem] z-20 rounded-[12px] border p-4 md:top-0"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <ScoreHeader
                score={animatedScore}
                verdict={verdictForScore(animatedScore)}
                scoreDelta={scoreDelta?.amount ?? null}
                scoreDeltaKey={scoreDelta?.key}
              />
            </section>

            {result.changes.length > 0 ? (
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
                <p
                  className="mb-4 text-xs"
                  style={{ color: "var(--muted-subtle)" }}
                >
                  Accept a change to apply it instantly and boost your match
                  score.
                </p>

                <div className="mb-4 flex flex-col gap-3">
                  {result.changes.map((change) => {
                    const exiting = exitingIds.has(change.id);
                    return (
                      <div
                        key={change.id}
                        style={{
                          display: "grid",
                          gridTemplateRows: exiting ? "0fr" : "1fr",
                          opacity: exiting ? 0 : 1,
                          transition:
                            "grid-template-rows 300ms ease, opacity 220ms ease",
                        }}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <AiDiffReview
                            id={change.id}
                            section={change.section}
                            label={change.label}
                            rationale={change.rationale}
                            before={change.before}
                            after={change.after}
                            onEditAfter={(text) =>
                              handleEditAfter(change.id, text)
                            }
                            onAccept={() => handleAcceptChange(change.id)}
                            onReject={() => handleRejectChange(change.id)}
                            disabled={exiting}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  className="flex gap-3 border-t pt-3"
                  style={{ borderColor: "var(--border)" }}
                >
                  <button
                    type="button"
                    onClick={handleDismissAll}
                    className="cta-secondary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                  >
                    Dismiss all
                  </button>
                  <button
                    type="button"
                    onClick={handleEditJd}
                    className="cta-secondary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                  >
                    New analysis
                  </button>
                </div>
              </section>
            ) : (
              <section
                className="builder-card rounded-[12px] border p-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <p className="text-sm" style={{ color: "var(--body)" }}>
                  All suggested changes reviewed. Your resume and match score
                  are updated.
                </p>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};
