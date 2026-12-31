"use client";

import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
} from "@heroicons/react/24/outline";
import type { GapPriority, StrategistResult } from "lib/jd-tailor/strategist";

interface StrategistReportProps {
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

export const StrategistReport = ({ result }: StrategistReportProps) => {
  return (
    <div className="flex flex-col gap-5" data-testid="strategist-report">
      {/* Score + verdict */}
      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium" style={{ color: "var(--body)" }}>
            Match score
          </span>
          <span
            className="text-2xl font-semibold tabular-nums"
            style={{ color: "var(--fg)" }}
          >
            {result.fitScore}%
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--surface-3)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${result.fitScore}%`,
              backgroundColor: "var(--accent)",
            }}
            role="progressbar"
            aria-valuenow={result.fitScore}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--accent-light)",
              color: "var(--fg)",
              border: "1px solid var(--border-strong)",
            }}
          >
            {result.verdict}
          </span>
        </div>
        {result.summary && (
          <p
            className="mt-3 text-sm leading-relaxed"
            style={{ color: "var(--body)" }}
          >
            {result.summary}
          </p>
        )}
      </div>

      {/* Strengths */}
      {result.strengths.length > 0 && (
        <div>
          <p
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            Strengths
          </p>
          <ul className="flex flex-col gap-2.5">
            {result.strengths.map((s, i) => (
              <li key={`${s.title}-${i}`} className="flex items-start gap-2.5">
                <CheckCircleIcon
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--success)" }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p
                    className="text-sm font-medium"
                    style={{ color: "var(--fg)" }}
                  >
                    {s.title}
                  </p>
                  {s.detail && (
                    <p
                      className="mt-0.5 text-sm leading-relaxed"
                      style={{ color: "var(--body)" }}
                    >
                      {s.detail}
                    </p>
                  )}
                  {s.evidence && (
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: "var(--muted)" }}
                    >
                      Evidence: {s.evidence}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Gaps */}
      {result.gaps.length > 0 && (
        <div>
          <p
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            Gaps to address
          </p>
          <ul className="flex flex-col gap-2.5">
            {result.gaps.map((g, i) => {
              const style = PRIORITY_STYLES[g.priority];
              return (
                <li
                  key={`${g.title}-${i}`}
                  className="rounded-[10px] border p-3"
                  style={{
                    backgroundColor: "var(--surface-2)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="mb-1 flex items-start gap-2">
                    <ExclamationTriangleIcon
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: style.color }}
                      aria-hidden="true"
                    />
                    <p
                      className="flex-1 text-sm font-medium"
                      style={{ color: "var(--fg)" }}
                    >
                      {g.title}
                    </p>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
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
                      className="ml-6 text-sm leading-relaxed"
                      style={{ color: "var(--body)" }}
                    >
                      {g.detail}
                    </p>
                  )}
                  {g.howToAddress && (
                    <p
                      className="ml-6 mt-1.5 text-xs leading-relaxed"
                      style={{ color: "var(--muted)" }}
                    >
                      <span style={{ color: "var(--body)" }}>
                        How to address:
                      </span>{" "}
                      {g.howToAddress}
                    </p>
                  )}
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
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            Positioning strategy
          </p>
          <ul className="flex flex-col gap-1.5">
            {result.positioning.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <LightBulbIcon
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--accent)" }}
                  aria-hidden="true"
                />
                <span
                  className="text-sm leading-relaxed"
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
