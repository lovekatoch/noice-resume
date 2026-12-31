"use client";

import { diffBullets, diffWordSegments } from "lib/jd-tailor/diff";

interface AiDiffReviewProps {
  id: string;
  section: string;
  label?: string;
  rationale?: string;
  before: string;
  after: string;
  onEditAfter: (text: string) => void;
  onAccept: () => void;
  onReject: () => void;
  accepted: boolean;
  rejected: boolean;
}

const cleanBullet = (line: string) =>
  line.replace(/^[•\-*]\s*/, "").trim();

/** Read-only "before" text with changed words highlighted with a red underline. */
const DiffBeforeText = ({
  before,
  after,
}: {
  before: string;
  after: string;
}) => {
  const segments = diffWordSegments(before, after);
  return (
    <p
      className="whitespace-pre-wrap text-sm leading-relaxed"
      style={{ color: "var(--muted)" }}
    >
      {segments.map((segment, index) =>
        segment.changed ? (
          <span
            key={index}
            style={{
              textDecorationLine: "underline",
              textDecorationColor: "var(--error)",
              textDecorationThickness: "1.5px",
              textUnderlineOffset: "3px",
            }}
          >
            {segment.text}
          </span>
        ) : (
          <span key={index}>{segment.text}</span>
        )
      )}
    </p>
  );
};

const BeforeBlock = ({
  before,
  after,
}: {
  before: string;
  after: string;
}) => (
  <div
    className="rounded-[8px] border p-2"
    style={{
      backgroundColor: "var(--surface-2)",
      borderColor: "var(--border)",
    }}
  >
    <DiffBeforeText before={before} after={after} />
  </div>
);

export const AiDiffReview = ({
  section,
  label,
  rationale,
  before,
  after,
  onEditAfter,
  onAccept,
  onReject,
  accepted,
  rejected,
}: AiDiffReviewProps) => {
  const isBulletSection =
    section === "workExperiences" || section === "projects";

  const borderColor = accepted
    ? "var(--success)"
    : rejected
    ? "var(--error)"
    : "var(--border)";

  // ── Bullet-level diff for work experience / project descriptions ──
  const beforeBullets = before
    .split("\n")
    .map(cleanBullet)
    .filter(Boolean);
  const afterBullets = after.split("\n").map(cleanBullet);
  const rows = isBulletSection
    ? diffBullets(beforeBullets, afterBullets)
    : [];
  const unchangedCount = rows.filter((r) => r.type === "unchanged").length;

  const updateBullet = (afterIndex: number, value: string) => {
    const lines = after.split("\n").map(cleanBullet);
    while (lines.length <= afterIndex) lines.push("");
    lines[afterIndex] = value;
    onEditAfter(lines.join("\n"));
  };

  return (
    <section
      className="rounded-[12px] p-4 transition-colors"
      style={{
        backgroundColor: "var(--surface)",
        border: `1px solid ${borderColor}`,
      }}
    >
      <h3
        className="mb-1 text-sm font-semibold flex items-center gap-2"
        style={{ color: "var(--fg)" }}
      >
        {label || section}
        {accepted && (
          <span className="text-xs font-medium" style={{ color: "var(--success)" }}>
            Accepted
          </span>
        )}
        {rejected && (
          <span className="text-xs font-medium" style={{ color: "var(--error)" }}>
            Rejected
          </span>
        )}
      </h3>

      {rationale && (
        <p
          className="mb-3 text-xs leading-relaxed"
          style={{ color: "var(--muted)" }}
        >
          {rationale}
        </p>
      )}

      {isBulletSection ? (
        <div className="mb-3 flex flex-col gap-2.5">
          {rows.map((row) => {
            if (row.type === "unchanged") return null;

            if (row.type === "removed") {
              return (
                <div
                  key={`removed-${row.beforeIndex}`}
                  className="rounded-[10px] border p-2.5"
                  style={{
                    borderColor: "rgba(235, 87, 87, 0.25)",
                    backgroundColor: "var(--surface-2)",
                  }}
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span
                      className="inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                      style={{
                        color: "var(--error)",
                        backgroundColor: "rgba(235, 87, 87, 0.12)",
                        border: "1px solid rgba(235, 87, 87, 0.35)",
                      }}
                    >
                      Removed
                    </span>
                  </div>
                  <BeforeBlock before={row.before ?? ""} after="" />
                </div>
              );
            }

            if (row.type === "added") {
              if (!row.after) return null;
              return (
                <div
                  key={`added-${row.afterIndex}`}
                  className="rounded-[10px] border p-2.5"
                  style={{
                    borderColor: "rgba(104, 204, 88, 0.25)",
                    backgroundColor: "var(--surface-2)",
                  }}
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span
                      className="inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                      style={{
                        color: "var(--success)",
                        backgroundColor: "rgba(104, 204, 88, 0.12)",
                        border: "1px solid rgba(104, 204, 88, 0.35)",
                      }}
                    >
                      Added
                    </span>
                  </div>
                  <textarea
                    className="form-input w-full resize-none p-2 text-sm outline-none"
                    aria-label="New bullet"
                    rows={2}
                    value={row.after ?? ""}
                    onChange={(e) =>
                      updateBullet(row.afterIndex ?? 0, e.target.value)
                    }
                    disabled={rejected}
                  />
                </div>
              );
            }

            // "changed" — existing bullet rewritten
            return (
              <div
                key={`changed-${row.beforeIndex}`}
                className="rounded-[10px] border p-2.5"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface-2)",
                }}
              >
                <div className="mb-1.5">
                  <BeforeBlock
                    before={row.before ?? ""}
                    after={row.after ?? ""}
                  />
                </div>
                <textarea
                  className="form-input w-full resize-none p-2 text-sm outline-none"
                  aria-label="Rewritten bullet"
                  rows={2}
                  value={row.after ?? ""}
                  onChange={(e) =>
                    updateBullet(row.afterIndex ?? 0, e.target.value)
                  }
                  disabled={rejected}
                />
              </div>
            );
          })}
          {unchangedCount > 0 && (
            <p className="text-xs" style={{ color: "var(--muted-subtle)" }}>
              {unchangedCount} unchanged bullet{unchangedCount === 1 ? "" : "s"}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="mb-3">
            <label
              className="mb-1 block text-xs font-medium"
              style={{ color: "var(--muted)" }}
            >
              Before
            </label>
            <BeforeBlock before={before} after={after} />
          </div>

          <div className="mb-3">
            <label
              className="mb-1 block text-xs font-medium"
              style={{ color: "var(--muted)" }}
            >
              After (editable)
            </label>
            <textarea
              className="form-input w-full resize-none p-2 text-sm outline-none"
              value={after}
              onChange={(e) => onEditAfter(e.target.value)}
              disabled={rejected}
              rows={3}
            />
          </div>
        </>
      )}

      <div className="flex items-center gap-2 pt-3">
        <button
          type="button"
          onClick={onAccept}
          disabled={accepted || rejected || !after}
          className="cta-primary flex-1 rounded-full px-3 py-1.5 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        >
          ✓ Accept
        </button>
        <button
          type="button"
          onClick={onReject}
          disabled={accepted || rejected}
          className="cta-secondary flex-1 rounded-full px-3 py-1.5 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          style={{ color: "var(--error)" }}
        >
          ✕ Reject
        </button>
      </div>
    </section>
  );
};
