"use client";

import { CheckCircleIcon, PlusIcon } from "@heroicons/react/24/outline";
import type { JdAnalysis } from "lib/jd-tailor";

interface MatchResultsProps {
  analysis: JdAnalysis;
  onAddToSkills: (term: string) => void;
  addedTerms: Set<string>;
}

export const MatchResults = ({
  analysis,
  onAddToSkills,
  addedTerms,
}: MatchResultsProps) => {
  return (
    <div className="flex flex-col gap-4" data-testid="jobmatch-results">
      {/* Match score */}
      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="text-sm font-medium" style={{ color: "var(--body)" }}>
            Match score
          </span>
          <span
            className="text-2xl font-semibold tabular-nums"
            style={{ color: "var(--fg)" }}
          >
            {analysis.score}%
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--surface-3)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${analysis.score}%`,
              backgroundColor: "var(--accent)",
            }}
            role="progressbar"
            aria-valuenow={analysis.score}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>

      {/* Matched keywords */}
      <div>
        <p
          className="mb-1.5 text-xs font-semibold uppercase tracking-wide"
          style={{ color: "var(--muted)" }}
        >
          Matched ({analysis.matched.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {analysis.matched.length === 0 && (
            <span className="text-sm" style={{ color: "var(--muted-subtle)" }}>
              No keywords matched yet.
            </span>
          )}
          {analysis.matched.map((m) => (
            <span
              key={m.term}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs"
              style={{
                border: "1px solid var(--border)",
                backgroundColor: "var(--surface-2)",
                color: "var(--fg)",
              }}
              title={`Found in: ${m.where.join(", ")}`}
            >
              <CheckCircleIcon
                className="h-3.5 w-3.5"
                style={{ color: "var(--success)" }}
                aria-hidden="true"
              />
              {m.term}
            </span>
          ))}
        </div>
      </div>

      {/* Missing keywords with quick-add */}
      <div>
        <p
          className="mb-1.5 text-xs font-semibold uppercase tracking-wide"
          style={{ color: "var(--muted)" }}
        >
          Missing ({analysis.missing.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {analysis.missing.length === 0 && (
            <span className="text-sm" style={{ color: "var(--success)" }}>
              All keywords matched — great job!
            </span>
          )}
          {analysis.missing.map((term) => {
            const added = addedTerms.has(term);
            return (
              <span
                key={term}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs"
                style={{
                  border: "1px solid var(--border-strong)",
                  backgroundColor: "var(--accent-light)",
                  color: "var(--fg)",
                }}
              >
                {term}
                <button
                  type="button"
                  onClick={() => onAddToSkills(term)}
                  disabled={added}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full transition-colors"
                  style={{
                    color: added ? "var(--success)" : "var(--muted)",
                    backgroundColor: added ? "transparent" : "var(--surface-2)",
                  }}
                  aria-label={
                    added ? `${term} added to skills` : `Add ${term} to skills`
                  }
                  title={added ? "Added to skills" : "Add to skills"}
                >
                  {added ? (
                    <CheckCircleIcon
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </span>
            );
          })}
        </div>
        {analysis.missing.length > 0 && (
          <p className="mt-1 text-xs" style={{ color: "var(--muted-subtle)" }}>
            Click + to add a keyword to your Skills.
          </p>
        )}
      </div>
    </div>
  );
};
