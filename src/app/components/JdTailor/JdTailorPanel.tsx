"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import {
  selectResume,
  changeProfile,
  changeWorkExperiences,
  changeProjects,
  changeSkills,
  setResume,
} from "lib/redux/resumeSlice";
import {
  parseStrategistResponse,
  type StrategistResult,
  type StrategistChange,
} from "lib/jd-tailor/strategist";
import type { Resume } from "lib/redux/types";
import { computeFitScore, verdictForScore } from "lib/jd-tailor/score";
import { getResumeReadiness } from "lib/jd-tailor/readiness";
import { buildLocalStrategistResult } from "lib/jd-tailor/local-analysis";
import {
  MAX_AI_SESSION_CALLS,
  MAX_JOBMATCH_SESSION_RUNS,
} from "lib/jd-tailor/limits";
import { applyChangeToResume } from "lib/jd-tailor/apply";
import { ScoreHeader, StrategistReport } from "components/JdTailor/StrategistReport";
import { AiDiffReview } from "components/JdTailor/AiDiffReview";
import Link from "next/link";
import { SparklesIcon } from "@heroicons/react/24/outline";

const STORAGE_KEY_JD = "noiceresume_jd_text";
const STORAGE_KEY_ANALYSIS = "noiceresume_jobmatch_analysis";
const STORAGE_KEY_RESUME_UPDATED = "noiceresume_resumeUpdated";
const AI_COUNT_KEY = "noiceresume_ai_count";
const JOBMATCH_RUNS_KEY = "noiceresume_jobmatch_runs";
const MIN_JD_CHARS = 100;

const readSessionCount = (key: string): number => {
  try {
    if (typeof window === "undefined") return 0;
    return parseInt(sessionStorage.getItem(key) || "0", 10) || 0;
  } catch {
    return 0;
  }
};
const writeSessionCount = (key: string, value: number): void => {
  try {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(key, String(value));
    }
  } catch {
    // ignore storage errors
  }
};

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

interface UndoState {
  kind: "accept" | "reject" | "accept-all";
  label: string;
  prevResume?: Resume;
  prevScore?: number;
  prevChanges: StrategistChange[];
}

interface JdTailorPanelProps {
  onOpenPreview?: () => void;
  onOpenEditor?: () => void;
}

export const JdTailorPanel = ({ onOpenPreview, onOpenEditor }: JdTailorPanelProps) => {
  const resume = useAppSelector(selectResume);
  const dispatch = useAppDispatch();
  const resumeReadiness = getResumeReadiness(resume);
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
  const abortRef = useRef<AbortController | null>(null);
  const [lastUndo, setLastUndo] = useState<UndoState | null>(null);
  const [aiCallCount, setAiCallCount] = useState(0);
  const [jobmatchRuns, setJobmatchRuns] = useState(0);
  const reportRef = useRef<HTMLDivElement | null>(null);

  // Load persisted JD text + resume-updated acknowledgement on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY_JD);
      if (saved) setJdText(saved);
      const ack = sessionStorage.getItem(STORAGE_KEY_RESUME_UPDATED);
      if (ack === "true") setResumeUpdatedAck(true);
      setAiCallCount(readSessionCount(AI_COUNT_KEY));
      setJobmatchRuns(readSessionCount(JOBMATCH_RUNS_KEY));
      const savedAnalysis = sessionStorage.getItem(STORAGE_KEY_ANALYSIS);
      if (savedAnalysis) {
        const parsed = JSON.parse(savedAnalysis) as {
          result?: StrategistResult;
          analyzedJd?: string;
          view?: "analysis" | "review";
          score?: number;
        };
        if (parsed.result && parsed.analyzedJd) {
          const restored = parsed.result as StrategistResult;
          if (typeof restored.meetsMinimum !== "boolean") {
            restored.meetsMinimum = true;
          }
          if (!Array.isArray(restored.minimumRequirements)) {
            restored.minimumRequirements = [];
          }
          if (typeof restored.disqualificationReason !== "string") {
            restored.disqualificationReason = "";
          }
          if (!restored.meetsMinimum) restored.changes = [];
          setResult(restored);
          setAnalyzedJd(parsed.analyzedJd);
          setView(
            restored.meetsMinimum && parsed.view === "review"
              ? "review"
              : "analysis"
          );
          if (typeof parsed.score === "number") {
            scoreTargetRef.current = parsed.score;
            setScoreTarget(parsed.score);
          }
        }
      }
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

  // Persist the last analysis so reloads keep score / gaps / review state.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (result && analyzedJd) {
        sessionStorage.setItem(
          STORAGE_KEY_ANALYSIS,
          JSON.stringify({
            result,
            analyzedJd,
            view: view === "review" ? "review" : "analysis",
            score: scoreTarget,
          })
        );
      } else {
        sessionStorage.removeItem(STORAGE_KEY_ANALYSIS);
      }
    } catch {
      // ignore storage errors
    }
  }, [result, analyzedJd, view, scoreTarget]);

  // Single source of truth: keep the displayed score in sync with resume+JD.
  useEffect(() => {
    if (!result || !analyzedJd) return;
    const computed = computeFitScore(resume, analyzedJd).score;
    if (computed !== scoreTargetRef.current) {
      scoreTargetRef.current = computed;
      setScoreTarget(computed);
    }
  }, [resume, analyzedJd, result]);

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

  const buildCustomizePrompt = useCallback(
    (currentResult: StrategistResult) => {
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

      const gapFocus =
        currentResult.gaps.map((g) => g.title).join(", ") || "none";
      return `JOB DESCRIPTION:\n${jdText}\n\nCANDIDATE RESUME (JSON):\n${JSON.stringify(
        resumeData
      )}\n\nCURRENT DETERMINISTIC FIT SCORE: ${
        scoreTargetRef.current
      }%\nFOCUS GAPS: ${gapFocus}\n\nReturn ONLY the JSON {"changes": [...]} schema described in your instructions.`;
    },
    [jdText, resume]
  );

  const handleAnalyze = useCallback(() => {
    const readiness = getResumeReadiness(resume);
    if (!readiness.ready) {
      setError(
        "Complete your resume first — add the missing sections or import your resume before running JobMatch."
      );
      return;
    }
    const trimmed = jdText.trim();
    if (!trimmed) {
      setError("Please paste a job description first.");
      return;
    }
    if (trimmed.length < MIN_JD_CHARS) {
      setError(
        `JobMatch needs more context — paste at least ${MIN_JD_CHARS} characters of the role requirements.`
      );
      return;
    }

    abortRef.current?.abort();
    abortRef.current = null;
    setIsAnalyzing(false);
    setError(null);

    const localResult = buildLocalStrategistResult(resume, jdText);
    const initialScore = computeFitScore(resume, jdText).score;
    setResult(localResult);
    setAnalyzedJd(jdText);
    scoreTargetRef.current = initialScore;
    setScoreTarget(initialScore);
    setScoreDelta(null);
    setLastUndo(null);
    setExitingIds(new Set());
    exitingRef.current.clear();
    setView("analysis");
    setResultVersion((v) => v + 1);
  }, [jdText, resume]);

  const handleCustomize = useCallback(async () => {
    if (!result || !result.meetsMinimum) return;
    if (result.changes.length > 0) {
      setView("review");
      return;
    }

    const aiCount = readSessionCount(AI_COUNT_KEY);
    if (aiCount >= MAX_AI_SESSION_CALLS) {
      setError(
        `AI limit reached for this session (${MAX_AI_SESSION_CALLS} calls max). Start a new session to continue.`
      );
      return;
    }
    const runs = readSessionCount(JOBMATCH_RUNS_KEY);
    if (runs >= MAX_JOBMATCH_SESSION_RUNS) {
      setError(
        `AI customization limit reached for this session (${MAX_JOBMATCH_SESSION_RUNS} max). Start a new session to continue.`
      );
      return;
    }

    writeSessionCount(AI_COUNT_KEY, aiCount + 1);
    writeSessionCount(JOBMATCH_RUNS_KEY, runs + 1);
    setAiCallCount(aiCount + 1);
    setJobmatchRuns(runs + 1);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsAnalyzing(true);
    setView("loading");
    setError(null);

    try {
      const response = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: buildCustomizePrompt(result),
          context: "jobmatch-customize",
          section: "jobmatch-customize",
        }),
        signal: controller.signal,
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
      if (!parsed || parsed.changes.length === 0) {
        throw new Error(
          "No concrete changes were suggested — your resume may already be well aligned with this job."
        );
      }

      if (abortRef.current !== controller) return;

      const cappedChanges =
        scoreTargetRef.current >= 80
          ? parsed.changes.slice(0, 2)
          : parsed.changes;
      setResult((prev) =>
        prev ? { ...prev, changes: cappedChanges } : prev
      );
      setView("review");
      setResultVersion((v) => v + 1);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(
        err instanceof Error ? err.message : "AI customization failed"
      );
      setView("analysis");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsAnalyzing(false);
      }
    }
  }, [result, buildCustomizePrompt]);

  const handleCancelAnalysis = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsAnalyzing(false);
    setView(result ? "analysis" : "input");
    setError(null);
  }, [result]);

  const resetResults = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setResult(null);
    setError(null);
    setAnalyzedJd("");
    scoreTargetRef.current = 0;
    setScoreTarget(0);
    setScoreDelta(null);
    setLastUndo(null);
    setExitingIds(new Set());
    exitingRef.current.clear();
    try {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(STORAGE_KEY_ANALYSIS);
      }
    } catch {
      // ignore storage errors
    }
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

  const handlePasteJd = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text?.trim()) {
        setJdText(text);
        setError(null);
      } else {
        setError("Your clipboard is empty.");
      }
    } catch {
      setError("Clipboard access was blocked. Paste with ⌘V / Ctrl+V instead.");
    }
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

  const flashScoreDelta = useCallback((delta: number) => {
    if (delta <= 0) return;
    const key = Date.now();
    setScoreDelta({ amount: delta, key });
    window.setTimeout(() => {
      setScoreDelta((prev) => (prev && prev.key === key ? null : prev));
    }, 900);
  }, []);

  const handleAcceptChange = useCallback(
    (id: string) => {
      if (exitingRef.current.has(id)) return;
      const change = result?.changes.find((c) => c.id === id);
      if (!change || !result) return;

      const prevChanges = result.changes;
      const prevResume = resume;
      const prevScore = scoreTargetRef.current;

      exitingRef.current.add(id);
      setExitingIds((prev) => new Set(prev).add(id));

      // Apply locally to the resume — no API call needed.
      applyChange(change);

      // Deterministic score after this change (same formula as reruns).
      const basisJd = analyzedJd || jdText;
      const nextResume = applyChangeToResume(resume, change);
      const newScore = computeFitScore(nextResume, basisJd).score;
      const delta = newScore - prevScore;

      scoreTargetRef.current = newScore;
      setScoreTarget(newScore);
      flashScoreDelta(delta);
      setLastUndo({
        kind: "accept",
        label: change.label,
        prevResume,
        prevScore,
        prevChanges,
      });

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
    [result, applyChange, resume, analyzedJd, jdText, flashScoreDelta]
  );

  const handleRejectChange = useCallback(
    (id: string) => {
      if (exitingRef.current.has(id)) return;
      const change = result?.changes.find((c) => c.id === id);
      if (!change || !result) return;

      setLastUndo({
        kind: "reject",
        label: change.label,
        prevChanges: result.changes,
      });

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
    },
    [result]
  );

  const handleAcceptAll = useCallback(() => {
    if (!result || result.changes.length === 0) return;
    const changes = result.changes.filter((c) => !exitingRef.current.has(c.id));
    if (changes.length === 0) return;

    const prevChanges = result.changes;
    const prevResume = resume;
    const prevScore = scoreTargetRef.current;
    const basisJd = analyzedJd || jdText;
    const finalResume = changes.reduce(
      (acc, change) => applyChangeToResume(acc, change),
      resume
    );
    const newScore = computeFitScore(finalResume, basisJd).score;
    const delta = newScore - prevScore;

    changes.forEach((c) => exitingRef.current.add(c.id));
    setExitingIds(new Set(changes.map((c) => c.id)));
    dispatch(setResume(finalResume));
    scoreTargetRef.current = newScore;
    setScoreTarget(newScore);
    flashScoreDelta(delta);
    setLastUndo({
      kind: "accept-all",
      label: `${changes.length} suggestions`,
      prevResume,
      prevScore,
      prevChanges,
    });

    const ids = new Set(changes.map((c) => c.id));
    window.setTimeout(() => {
      setResult((prev) =>
        prev
          ? { ...prev, changes: prev.changes.filter((c) => !ids.has(c.id)) }
          : prev
      );
      setExitingIds(new Set());
      exitingRef.current.clear();
    }, 320);
  }, [result, resume, analyzedJd, jdText, dispatch, flashScoreDelta]);

  const handleUndo = useCallback(() => {
    if (!lastUndo) return;
    if (lastUndo.prevResume) {
      dispatch(setResume(lastUndo.prevResume));
    }
    if (typeof lastUndo.prevScore === "number") {
      scoreTargetRef.current = lastUndo.prevScore;
      setScoreTarget(lastUndo.prevScore);
    }
    setResult((prev) =>
      prev ? { ...prev, changes: lastUndo.prevChanges } : prev
    );
    exitingRef.current.clear();
    setExitingIds(new Set());
    setScoreDelta(null);
    setLastUndo(null);
  }, [lastUndo, dispatch]);

  const handleDismissAll = useCallback(() => {
    if (!result) return;
    setLastUndo({
      kind: "reject",
      label: "all remaining suggestions",
      prevChanges: result.changes,
    });
    exitingRef.current.clear();
    setExitingIds(new Set());
    setResult((prev) => (prev ? { ...prev, changes: [] } : prev));
  }, [result]);

  const customizeLimitReached =
    jobmatchRuns >= MAX_JOBMATCH_SESSION_RUNS ||
    aiCallCount >= MAX_AI_SESSION_CALLS;
  const customizationsLeft = Math.max(
    0,
    MAX_JOBMATCH_SESSION_RUNS - jobmatchRuns
  );

  return (
    <div className="flex w-full flex-col gap-3" data-testid="jobmatch-panel">
      {view === "input" && !resumeReadiness.ready && (
        <section
          className="builder-card rounded-[12px] border p-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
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
              <h2
                className="text-base font-semibold"
                style={{ color: "var(--fg)" }}
              >
                Complete your resume first
              </h2>
              <p
                className="mt-1 text-sm leading-relaxed"
                style={{ color: "var(--body)" }}
              >
                JobMatch needs your summary, experience, skills and education
                to give useful advice. Fill in the missing pieces or import
                your existing resume first.
              </p>
              <ul
                className="mt-2 list-disc space-y-1 pl-5 text-sm"
                style={{ color: "var(--body)" }}
              >
                {resumeReadiness.missing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenEditor?.()}
                  className="cta-primary inline-flex items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                >
                  Edit details
                </button>
                <Link
                  href="/resume-import"
                  className="cta-secondary inline-flex items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-[510] text-[var(--fg)] transition-colors"
                >
                  Import resume
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "input" && resumeReadiness.ready && (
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

        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
          <span
            style={{
              color:
                jdText.trim().length >= MIN_JD_CHARS
                  ? "var(--muted-subtle)"
                  : "var(--warning)",
            }}
          >
            {jdText.trim().length >= MIN_JD_CHARS
              ? "Looks good — ready to analyze."
              : `Add more detail — at least ${MIN_JD_CHARS} characters needed.`}
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="tabular-nums" style={{ color: "var(--muted-subtle)" }}>
              {jdText.trim().length} chars
            </span>
            <button
              type="button"
              onClick={handlePasteJd}
              className="font-medium underline underline-offset-2"
              style={{ color: "var(--muted)" }}
            >
              Paste
            </button>
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={jdText.trim().length < MIN_JD_CHARS}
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
          Free match analysis: fit score, strengths, gaps and minimum
          requirements.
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
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={handleCancelAnalysis}
                className="cta-secondary rounded-full px-4 py-1.5 text-sm font-[510] transition-colors"
              >
                Cancel
              </button>
            </div>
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
              score={scoreTarget}
              verdict={verdictForScore(scoreTarget)}
              scoreDelta={scoreDelta?.amount ?? null}
              scoreDeltaKey={scoreDelta?.key}
            />
            <div
              className="mt-4 flex gap-3 border-t pt-3"
              style={{ borderColor: "var(--border)" }}
            >
              {result.meetsMinimum ? (
                <>
                  {result.changes.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setView("review")}
                      className="cta-primary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                    >
                      Review suggested changes ({result.changes.length})
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCustomize}
                      disabled={customizeLimitReached}
                      className="cta-primary flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Customize your Resume
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleEditJd}
                    className="cta-secondary rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                  >
                    Edit JD
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleEditJd}
                  className="cta-primary w-full rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                >
                  Try another job description
                </button>
              )}
            </div>
            {result.meetsMinimum && result.changes.length === 0 && (
              <p
                className="mt-2 text-xs"
                style={{ color: "var(--muted-subtle)" }}
              >
                {customizeLimitReached
                  ? `AI customization limit reached for this session${
                      aiCallCount >= MAX_AI_SESSION_CALLS
                        ? ` (${MAX_AI_SESSION_CALLS} AI calls used)`
                        : ` (${MAX_JOBMATCH_SESSION_RUNS} customizations used)`
                    }. Start a new session to continue.`
                  : `Free analysis complete. AI customization uses 1 session credit (${customizationsLeft} left).`}
              </p>
            )}
            {error && (
              <p
                className="mt-2 text-sm"
                style={{ color: "var(--error)" }}
                role="alert"
              >
                {error}
              </p>
            )}
          </section>
        )}

        {!isAnalyzing && result && result.meetsMinimum && view === "review" && (
          <>
            <section
              className="builder-card rounded-[12px] border p-4 md:sticky md:top-0 md:z-20"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <ScoreHeader
                score={scoreTarget}
                verdict={verdictForScore(scoreTarget)}
                scoreDelta={scoreDelta?.amount ?? null}
                scoreDeltaKey={scoreDelta?.key}
              />
            </section>

            {lastUndo && (
              <div
                className="flex items-center justify-between gap-3 rounded-[10px] border px-3 py-2 text-xs"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--border)",
                }}
              >
                <span style={{ color: "var(--body)" }}>
                  {lastUndo.kind === "reject"
                    ? `Rejected “${lastUndo.label}”`
                    : lastUndo.kind === "accept-all"
                    ? `Accepted ${lastUndo.label}`
                    : `Applied “${lastUndo.label}”`}
                </span>
                <button
                  type="button"
                  onClick={handleUndo}
                  className="shrink-0 font-semibold underline underline-offset-2"
                  style={{ color: "var(--fg)" }}
                >
                  Undo
                </button>
              </div>
            )}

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
                  className="flex flex-col gap-2 border-t pt-3"
                  style={{ borderColor: "var(--border)" }}
                >
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    disabled={exitingIds.size > 0}
                    className="cta-primary w-full rounded-full px-4 py-2 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Accept all ({result.changes.length})
                  </button>
                  <div className="flex gap-2">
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
                <p className="mb-3 text-sm" style={{ color: "var(--body)" }}>
                  All suggested changes reviewed. Your resume and match score
                  are updated.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenPreview?.()}
                    className="cta-primary min-w-[140px] flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                  >
                    Show Preview
                  </button>
                  <button
                    type="button"
                    onClick={handleEditJd}
                    className="cta-secondary min-w-[120px] flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                  >
                    Edit JD
                  </button>
                  {lastUndo && (
                    <button
                      type="button"
                      onClick={handleUndo}
                      className="cta-secondary min-w-[120px] flex-1 rounded-full px-4 py-2 text-sm font-[510] transition-colors"
                    >
                      Undo last action
                    </button>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};
