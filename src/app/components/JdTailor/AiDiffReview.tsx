"use client";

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
  const maxBullets = Math.max(beforeBullets.length, afterBullets.length);
  let unchangedCount = 0;

  const updateBullet = (index: number, value: string) => {
    const lines = after.split("\n").map(cleanBullet);
    while (lines.length <= index) lines.push("");
    lines[index] = value;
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
          {Array.from({ length: maxBullets }).map((_, index) => {
            const beforeBullet = beforeBullets[index];
            const afterBullet = afterBullets[index];

            if (
              beforeBullet &&
              afterBullet !== undefined &&
              beforeBullet === afterBullet
            ) {
              unchangedCount += 1;
              return null;
            }

            // Removed bullet (no replacement line)
            if (beforeBullet && afterBullet === undefined) {
              return (
                <div
                  key={index}
                  className="rounded-[10px] border p-2.5"
                  style={{
                    borderColor: "rgba(235, 87, 87, 0.25)",
                    backgroundColor: "var(--surface-2)",
                  }}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className="mt-0.5 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                      style={{
                        color: "var(--error)",
                        backgroundColor: "rgba(235, 87, 87, 0.12)",
                        border: "1px solid rgba(235, 87, 87, 0.35)",
                      }}
                    >
                      Removed
                    </span>
                    <p
                      className="text-xs leading-snug line-through"
                      style={{ color: "var(--muted-subtle)" }}
                    >
                      {beforeBullet}
                    </p>
                  </div>
                </div>
              );
            }

            // Unchanged empty row — skip
            if (!beforeBullet && !afterBullet) return null;

            return (
              <div
                key={index}
                className="rounded-[10px] border p-2.5"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface-2)",
                }}
              >
                {beforeBullet ? (
                  <p
                    className="mb-1.5 text-xs leading-snug line-through"
                    style={{ color: "var(--muted-subtle)" }}
                  >
                    {beforeBullet}
                  </p>
                ) : (
                  <span
                    className="mb-1.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                    style={{
                      color: "var(--success)",
                      backgroundColor: "rgba(104, 204, 88, 0.12)",
                      border: "1px solid rgba(104, 204, 88, 0.35)",
                    }}
                  >
                    Added
                  </span>
                )}
                <textarea
                  className="form-input w-full resize-none p-2 text-sm outline-none"
                  aria-label={`Bullet ${index + 1} rewrite`}
                  rows={2}
                  value={afterBullet ?? ""}
                  onChange={(e) => updateBullet(index, e.target.value)}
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
            <textarea
              className="form-input w-full resize-none p-2 text-sm outline-none"
              value={before}
              readOnly
              disabled
              rows={3}
            />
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
