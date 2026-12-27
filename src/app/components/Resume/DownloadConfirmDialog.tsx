"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowDownTrayIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { EXPORT_OPTIONS, type ExportFormat } from "lib/export-formats";

const FORMAT_LABELS: Record<ExportFormat, string> = {
  pdf: "PDF",
  docx: "DOCX",
  txt: "TXT",
  json: "JSON",
};

const FORMAT_DESCRIPTIONS: Record<ExportFormat, string> = {
  pdf: "PDF",
  docx: "Word document",
  txt: "plain text file",
  json: "JSON file",
};

interface DownloadConfirmDialogProps {
  format: ExportFormat;
  fileName: string;
  isPreparing?: boolean;
  isExporting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DownloadConfirmDialog({
  format,
  fileName,
  isPreparing = false,
  isExporting = false,
  onCancel,
  onConfirm,
}: DownloadConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const option =
    EXPORT_OPTIONS.find((item) => item.format === format) ?? EXPORT_OPTIONS[0];
  const isBusy = isPreparing || isExporting;
  const confirmLabel = isPreparing
    ? `Preparing ${FORMAT_LABELS[format]}…`
    : isExporting
      ? "Downloading…"
      : `Download ${FORMAT_LABELS[format]}`;

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      if (confirmRef.current && !confirmRef.current.disabled) {
        confirmRef.current.focus();
      } else if (cancelRef.current) {
        cancelRef.current.focus();
      } else {
        dialogRef.current?.focus();
      }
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
        if (!isExporting) onCancel();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
    [isExporting, onCancel]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="animate-share-overlay fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(15,23,42,0.46)", backdropFilter: "blur(2px)" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isExporting) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={isBusy}
        tabIndex={-1}
        className="animate-share-modal relative w-full max-w-[420px] rounded-[28px] p-6 outline-none md:p-7"
        style={{
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border)",
          boxShadow: "0 28px 64px -20px rgba(15,23,42,0.45)",
          color: "var(--fg)",
        }}
      >
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{
              color: "var(--accent)",
              backgroundColor: "var(--accent-light)",
              border: "1px solid rgba(30,58,95,0.12)",
            }}
            aria-hidden="true"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="font-display text-[26px] font-medium leading-[1.15] tracking-[-0.01em]"
              style={{ color: "var(--fg)" }}
            >
              Download your resume?
            </h2>
            <p
              id={descriptionId}
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: "var(--body)" }}
            >
              Save your resume as a {FORMAT_DESCRIPTIONS[format]} (
              {option.extension}) to this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isExporting}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--accent-light)] disabled:opacity-40"
            style={{ color: "var(--muted)" }}
            aria-label="Close download dialog"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-5 rounded-[18px] px-4 py-3.5"
          style={{
            backgroundColor: "rgba(30,58,95,0.045)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.08em]"
                style={{ color: "var(--muted)" }}
              >
                File to save
              </p>
              <p
                className="mt-1 truncate text-sm font-semibold"
                style={{ color: "var(--fg)" }}
                title={fileName}
              >
                {fileName}
              </p>
            </div>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
              style={{
                backgroundColor: "var(--border)",
                color: "var(--body)",
              }}
            >
              {option.extension}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
            {option.description}. Generated on your device.
          </p>
        </div>

        {isPreparing && (
          <p
            role="status"
            className="mt-3 flex items-center gap-2 text-xs"
            style={{ color: "var(--muted)" }}
          >
            <span
              className="h-3.5 w-3.5 animate-spin rounded-full border border-current border-t-transparent"
              aria-hidden="true"
            />
            Preparing your PDF — this only takes a moment.
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={isExporting}
            className="rounded-full px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--accent-light)] disabled:opacity-40"
            style={{
              border: "1px solid var(--border-strong)",
              color: "var(--body)",
              backgroundColor: "transparent",
            }}
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className="cta-primary inline-flex min-w-[150px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isBusy ? (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                aria-hidden="true"
              />
            ) : (
              <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
