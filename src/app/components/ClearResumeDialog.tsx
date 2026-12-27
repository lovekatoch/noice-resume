"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { TrashIcon, XMarkIcon } from "@heroicons/react/24/outline";

export function ClearResumeDialog({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      (cancelRef.current ?? dialogRef.current)?.focus();
    });

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (
        event.shiftKey &&
        (active === first || active === dialogRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      } else if (!event.shiftKey && active === dialogRef.current) {
        event.preventDefault();
        first.focus();
      }
    },
    [onCancel]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="animate-share-overlay fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="animate-share-modal relative w-full max-w-[420px] rounded-[16px] p-6 outline-none md:p-7"
        style={{
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border-strong)",
          boxShadow: "0 24px 64px -16px rgba(0,0,0,0.6)",
          color: "var(--fg)",
        }}
      >
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]"
            style={{
              color: "var(--error)",
              backgroundColor: "rgba(235,87,87,0.12)",
              border: "1px solid rgba(235,87,87,0.24)",
            }}
            aria-hidden="true"
          >
            <TrashIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="font-body text-[20px] font-[590] leading-[1.2] tracking-[-0.01em]"
              style={{ color: "var(--fg)" }}
            >
              Clear all resume fields?
            </h2>
            <p
              id={descriptionId}
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: "var(--body)" }}
            >
              This removes your content and resets the template and styling. It
              can&rsquo;t be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] transition-colors hover:bg-white/[0.06]"
            style={{ color: "var(--muted)" }}
            aria-label="Close dialog"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-[8px] px-4 py-2 text-sm font-[510] transition-colors hover:bg-white/[0.06]"
            style={{
              border: "1px solid var(--border-strong)",
              color: "var(--body)",
              backgroundColor: "transparent",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-[590] transition-colors"
            style={{
              backgroundColor: "var(--error)",
              color: "#08090A",
              border: "1px solid var(--error)",
            }}
          >
            <TrashIcon className="h-4 w-4" aria-hidden="true" />
            Clear all
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
