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
  const borderColor = accepted
    ? "var(--success)"
    : rejected
    ? "var(--error)"
    : "var(--border)";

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
