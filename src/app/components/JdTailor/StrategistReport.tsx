"use client";

import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import type { GapPriority, StrategistResult } from "lib/jd-tailor/strategist";

interface ScoreHeaderProps {
  score: number;
  verdict: string;
  scoreDelta?: number | null;
  scoreDeltaKey?: number;
}

export const ScoreHeader = ({
  score,
  verdict,
  scoreDelta,
  scoreDeltaKey,
}: ScoreHeaderProps) => (
  <div>
    <div className="mb-1.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium" style={{ color: "var(--body)" }}>
          Match score
        </span>
        <span
          className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: "var(--accent-light)",
            color: "var(--fg)",
            border: "1px solid var(--border-strong)",
          }}
        >
          {verdict}
        </span>
      </div>
      <span className="relative inline-flex items-baseline">
        <span
          key={scoreDeltaKey ?? "score"}
          className={`text-2xl font-semibold tabular-nums leading-none ${
            scoreDelta ? "jobmatch-score-bump" : ""
          }`}
          style={{ color: "var(--fg)" }}
        >
          {score}%
        </span>
        {scoreDelta != null && scoreDelta > 0 && (
          <span
            key={`delta-${scoreDeltaKey}`}
            className="jobmatch-score-delta text-xs font-semibold"
            style={{ color: "var(--success)" }}
          >
            +{scoreDelta}
          </span>
        )}
      </span>
    </div>
    <div
      className="h-2 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: "var(--surface-3)" }}
    >
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{
          width: `${score}%`,
          backgroundColor: "var(--accent)",
        }}
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  </div>
);

interface StrategistReportProps extends ScoreHeaderProps {
  result: StrategistResult;
}

const PRIORITY_STYLES: Record<
  GapPriority,
  { label: string; color: string; bg: string; border: string }
> = {
  high: {
    label: "High",
    color: "var(--error)",
    bg: "rgba(235, 87, 87, 0.12)",
    border: "rgba(235, 87, 87, 0.35)",
  },
  medium: {
    label: "Medium",
    color: "var(--warning)",
    bg: "rgba(240, 191, 0, 0.12)",
    border: "rgba(240, 191, 0, 0.35)",
  },
  low: {
    label: "Low",
    color: "var(--muted)",
    bg: "var(--surface-2)",
    border: "var(--border)",
  },
};

export const StrategistReport = ({
  result,
  score,
  verdict,
  scoreDelta,
  scoreDeltaKey,
}: StrategistReportProps) => {
  if (!result.meetsMinimum) {
    return (
      <div className="flex flex-col gap-4" data-testid="strategist-report">
        <div
          className="rounded-[10px] border p-3"
          style={{
            borderColor: "rgba(235, 87, 87, 0.35)",
            backgroundColor: "rgba(235, 87, 87, 0.08)",
          }}
          role="alert"
        >
          <p
            className="text-sm font-semibold"
            style={{ color: "var(--error)" }}
          >
            This role isn&rsquo;t a match for your current profile
          </p>
          <p
            className="mt-1 text-xs leading-relaxed"
            style={{ color: "var(--body)" }}
          >
            {result.disqualificationReason ||
              "Your resume doesn't meet the minimum requirements stated in this job description."}
          </p>
          <p
            className="mt-1.5 text-xs leading-relaxed"
            style={{ color: "var(--muted)" }}
          >
            We&rsquo;ve skipped resume suggestions for this role. Consider
            applying to jobs that match your experience, education and
            qualifications.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4" data-testid="strategist-report">
      {/* Score + verdict */}
      <div>
        <ScoreHeader
          score={score}
          verdict={verdict}
          scoreDelta={scoreDelta}
          scoreDeltaKey={scoreDeltaKey}
        />
        {result.summary && (
          <p
            className="mt-2.5 text-sm leading-relaxed"
            style={{ color: "var(--body)" }}
          >
            {result.summary}
          </p>
        )}
      </div>

      {/* Minimum requirements checklist */}
      {result.minimumRequirements.length > 0 && (
        <div>
          <p
            className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            Minimum requirements
          </p>
          <ul className="flex flex-col gap-1.5">
            {result.minimumRequirements.map((req, i) => (
              <li key={`${req.requirement}-${i}`} className="flex items-start gap-2">
                {req.met ? (
                  <CheckCircleIcon
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    style={{ color: "var(--success)" }}
                    aria-hidden="true"
                  />
                ) : (
                  <XMarkIcon
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    style={{ color: "var(--error)" }}
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <p
                    className="text-xs font-medium leading-snug"
                    style={{
                      color: req.met ? "var(--body)" : "var(--error)",
                    }}
                  >
                    {req.requirement}
                  </p>
                  {req.evidence && (
                    <p
                      className="mt-0.5 text-[11px] leading-snug"
                      style={{ color: "var(--muted)" }}
                    >
                      {req.evidence}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Strengths */}
      {result.strengths.length > 0 && (
        <div>
          <p
            className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            Strengths
          </p>
          <ul className="flex flex-col gap-2">
            {result.strengths.map((s, i) => (
              <li key={`${s.title}-${i}`} className="flex items-start gap-2">
                <CheckCircleIcon
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--success)" }}
                  aria-hidden="true"
                />
                <p
                  className="text-sm leading-snug"
                  style={{ color: "var(--body)" }}
                >
                  <span className="font-medium" style={{ color: "var(--fg)" }}>
                    {s.title}
                  </span>
                  {s.detail && (
                    <>
                      {" "}
                      <span style={{ color: "var(--muted)" }}>— {s.detail}</span>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Gaps */}
      {result.gaps.length > 0 && (
        <div>
          <p
            className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            Gaps to address
          </p>
          <ul className="flex flex-col gap-2">
            {result.gaps.map((g, i) => {
              const style = PRIORITY_STYLES[g.priority];
              return (
                <li
                  key={`${g.title}-${i}`}
                  className="rounded-[10px] border p-2.5"
                  style={{
                    backgroundColor: "var(--surface-2)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="flex items-start gap-2">
                    <ExclamationTriangleIcon
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: style.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className="text-sm font-medium leading-snug"
                          style={{ color: "var(--fg)" }}
                        >
                          {g.title}
                        </p>
                        <span
                          className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                          style={{
                            color: style.color,
                            backgroundColor: style.bg,
                            border: `1px solid ${style.border}`,
                          }}
                        >
                          {style.label}
                        </span>
                      </div>
                      {g.detail && (
                        <p
                          className="mt-0.5 text-xs leading-snug"
                          style={{ color: "var(--muted)" }}
                        >
                          {g.detail}
                        </p>
                      )}
                      {g.howToAddress && (
                        <p
                          className="mt-1 text-xs leading-snug"
                          style={{ color: "var(--body)" }}
                        >
                          <span style={{ color: "var(--muted)" }}>
                            How to address:{" "}
                          </span>
                          {g.howToAddress}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Positioning */}
      {result.positioning.length > 0 && (
        <div>
          <p
            className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            Positioning strategy
          </p>
          <ul className="flex flex-col gap-1">
            {result.positioning.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <LightBulbIcon
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--accent)" }}
                  aria-hidden="true"
                />
                <span
                  className="text-xs leading-snug"
                  style={{ color: "var(--body)" }}
                >
                  {tip}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
