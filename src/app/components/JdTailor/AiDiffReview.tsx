"use client";

import { CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { diffBullets, diffWordSegments } from "lib/jd-tailor/diff";
import type { BulletDiffRow } from "lib/jd-tailor/diff";
import { useAutosizeTextareaHeight } from "lib/hooks/useAutosizeTextareaHeight";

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
  disabled?: boolean;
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

const AutoResizeTextarea = ({
  value,
  onChange,
  disabled,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  ariaLabel: string;
}) => {
  const ref = useAutosizeTextareaHeight({ value });
  return (
    <textarea
      ref={ref}
      className="form-input w-full resize-none overflow-hidden p-2 text-sm outline-none"
      aria-label={ariaLabel}
      rows={2}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    />
  );
};

const RemovedBlock = ({ text }: { text: string }) => (
  <div
    className="rounded-[8px] border p-2"
    style={{
      backgroundColor: "var(--surface-2)",
      borderColor: "var(--border)",
    }}
  >
    {text.split("\n").map((line, i) => (
      <p
        key={i}
        className="whitespace-pre-wrap text-sm leading-relaxed"
        style={{
          color: "var(--muted)",
          textDecorationLine: "line-through",
          textDecorationColor: "var(--error)",
          textDecorationThickness: "1.5px",
        }}
      >
        {line}
      </p>
    ))}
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
  disabled = false,
}: AiDiffReviewProps) => {
  const isBulletSection =
    section === "workExperiences" || section === "projects";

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

  // Group consecutive removed fragments into one removed block per bullet.
  const rowGroups: Array<{
    type: BulletDiffRow["type"];
    key: string;
    items: BulletDiffRow[];
  }> = [];
  rows.forEach((row, idx) => {
    if (row.type === "unchanged") return;
    const last = rowGroups[rowGroups.length - 1];
    if (row.type === "removed" && last && last.type === "removed") {
      last.items.push(row);
    } else {
      rowGroups.push({ type: row.type, key: `${row.type}-${idx}`, items: [row] });
    }
  });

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
        border: "1px solid var(--border)",
      }}
    >
      <h3
        className="mb-1 text-sm font-semibold flex items-center gap-2"
        style={{ color: "var(--fg)" }}
      >
        {label || section}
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
          {rowGroups.map((group) => {
            if (group.type === "removed") {
              const removedText = group.items
                .map((r) => r.before ?? "")
                .filter(Boolean)
                .join("\n");
              return (
                <div
                  key={group.key}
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
                  <RemovedBlock text={removedText} />
                </div>
              );
            }

            const row = group.items[0];

            if (row.type === "added") {
              if (!row.after) return null;
              return (
                <div
                  key={group.key}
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
                  <AutoResizeTextarea
                    ariaLabel="New bullet"
                    value={row.after ?? ""}
                    onChange={(value) =>
                      updateBullet(row.afterIndex ?? 0, value)
                    }
                    disabled={disabled}
                  />
                </div>
              );
            }

            // "changed" — existing bullet rewritten
            return (
              <div
                key={group.key}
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
                <AutoResizeTextarea
                  ariaLabel="Rewritten bullet"
                  value={row.after ?? ""}
                  onChange={(value) => updateBullet(row.afterIndex ?? 0, value)}
                  disabled={disabled}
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
            <AutoResizeTextarea
              ariaLabel="Edited section text"
              value={after}
              onChange={onEditAfter}
              disabled={disabled}
            />
          </div>
        </>
      )}

      <div className="flex items-center gap-2 pt-3">
        <button
          type="button"
          onClick={onAccept}
          disabled={disabled || !after}
          className="cta-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CheckIcon className="h-4 w-4" aria-hidden="true" />
          Accept
        </button>
        <button
          type="button"
          onClick={onReject}
          disabled={disabled}
          className="cta-secondary inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-[510] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          style={{ color: "var(--error)" }}
        >
          <XMarkIcon className="h-4 w-4" aria-hidden="true" />
          Reject
        </button>
      </div>
    </section>
  );
};
