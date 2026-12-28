"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowDownTrayIcon,
  ChevronDownIcon,
  DocumentTextIcon,
  DocumentIcon,
  CodeBracketIcon,
} from "@heroicons/react/24/outline";
import { useSound } from "lib/sound/provider";
import { captureDownload } from "lib/analytics";
import { DownloadConfirmDialog } from "components/Resume/DownloadConfirmDialog";
import type { Resume } from "lib/redux/types";
import type { Settings } from "lib/redux/settingsSlice";
import type { ExportFormat } from "lib/export-formats";
import {
  generateTxtBlob,
  generateJsonBlob,
  generateDocxBlob,
  EXPORT_OPTIONS,
} from "lib/export-formats";

interface ExportButtonProps {
  pdfUrl: string | null | undefined;
  baseFileName: string;
  resume: Resume;
  settings: Settings;
  template: string;
  onMilestone?: () => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FORMAT_ICONS: Record<ExportFormat, React.ComponentType<any>> = {
  pdf: ArrowDownTrayIcon,
  docx: DocumentTextIcon,
  txt: DocumentIcon,
  json: CodeBracketIcon,
};

const FORMAT_TINTS: Record<ExportFormat, string> = {
  pdf: "var(--fun-lime)",
  docx: "var(--fun-sky)",
  txt: "var(--fun-yellow)",
  json: "var(--fun-violet)",
};

export const ExportButton = ({
  pdfUrl,
  baseFileName,
  resume,
  settings,
  template,
  onMilestone,
}: ExportButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingFormat, setPendingFormat] = useState<ExportFormat | null>(null);
  const [isExporting, setIsExporting] = useState<ExportFormat | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { play } = useSound();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const firstItem = dropdownRef.current?.querySelector<HTMLButtonElement>(
        "[data-export-item]"
      );
      firstItem?.focus();
    }
  }, [isOpen]);

  const doDownload = useCallback(
    async (format: ExportFormat) => {
      try {
        if (format === "pdf") {
          if (pdfUrl) {
            const link = document.createElement("a");
            link.href = pdfUrl;
            link.download = `${baseFileName}.pdf`;
            link.click();
          }
        } else {
          let blob: Blob;
          const fileName = `${baseFileName}${EXPORT_OPTIONS.find((o) => o.format === format)!.extension}`;

          switch (format) {
            case "docx":
              blob = await generateDocxBlob(resume);
              break;
            case "txt":
              blob = generateTxtBlob(resume);
              break;
            case "json":
              blob = generateJsonBlob(resume, settings);
              break;
            default:
              return;
          }

          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = fileName;
          link.click();
          URL.revokeObjectURL(url);
        }

        captureDownload({ template, fileName: baseFileName, fileType: format });
        void play("hero.complete");
        onMilestone?.();
      } catch (err) {
        console.error(`Export failed for ${format}:`, err);
      }
    },
    [pdfUrl, baseFileName, resume, settings, template, play, onMilestone]
  );

  const openDownloadDialog = useCallback((format: ExportFormat) => {
    setIsOpen(false);
    setPendingFormat(format);
  }, []);

  const closeDownloadDialog = useCallback(() => {
    if (isExporting) return;
    setPendingFormat(null);
  }, [isExporting]);

  const confirmDownload = useCallback(async () => {
    if (!pendingFormat || isExporting) return;
    if (pendingFormat === "pdf" && !pdfUrl) return;

    const format = pendingFormat;
    setIsExporting(format);
    try {
      await doDownload(format);
    } finally {
      setIsExporting(null);
      setPendingFormat(null);
    }
  }, [pendingFormat, isExporting, pdfUrl, doDownload]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown" && !isOpen) {
        e.preventDefault();
        setIsOpen(true);
      }
    },
    [isOpen]
  );

  const pendingOption = pendingFormat
    ? EXPORT_OPTIONS.find((option) => option.format === pendingFormat)
    : undefined;

  return (
    <>
      <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
        <div className="builder-export-group group flex items-center rounded-[8px] shadow-[rgba(0,0,0,0)0px_8px_2px,rgba(0,0,0,0.01)0px_5px_2px,rgba(0,0,0,0.04)0px_3px_2px,rgba(0,0,0,0.07)0px_1px_1px,rgba(0,0,0,0.08)0px_0px_1px]">
          <button
            onClick={() => openDownloadDialog("pdf")}
            disabled={isExporting !== null}
            className="flex items-center gap-2 whitespace-nowrap rounded-l-[8px] px-4 py-2 text-sm font-[510] transition-colors hover:bg-[var(--invert-bg-hover)] disabled:opacity-60"
            style={{ backgroundColor: "var(--invert-bg)", color: "var(--invert-fg)" }}
            aria-label="Download PDF"
          >
            <span className="hidden sm:inline">Download PDF</span>
            <span className="sm:hidden">Download</span>
            {isExporting === "pdf" ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <ArrowDownTrayIcon className="h-5 w-5 transition-transform duration-300 ease-out group-hover:translate-y-0.5" />
            )}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            disabled={isExporting !== null}
            className="flex items-center rounded-r-[8px] px-3 py-2.5 transition-colors hover:bg-[var(--invert-bg-hover)] disabled:opacity-60"
            style={{
              backgroundColor: "var(--invert-bg)",
              color: "var(--invert-fg)",
              borderLeft: "1px solid rgba(8,9,10,0.14)",
            }}
            aria-label="More export options"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
          >
            <ChevronDownIcon
              className={`h-4 w-4 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {isOpen && (
          <div
            ref={dropdownRef}
            role="listbox"
            aria-label="Export format options"
            className="builder-menu-enter glass-panel absolute right-0 top-full z-50 mt-2 min-w-[230px] overflow-hidden rounded-[12px] p-1.5"
          >
            {EXPORT_OPTIONS.map((option) => {
              const Icon = FORMAT_ICONS[option.format];
              return (
                <button
                  key={option.format}
                  data-export-item
                  role="option"
                  aria-selected={option.format === "pdf"}
                  onClick={() => openDownloadDialog(option.format)}
                  disabled={isExporting !== null}
                  className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2.5 text-left text-sm transition-colors"
                  style={{ color: "var(--fg)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      "rgba(255,255,255,0.05)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] text-[#15130C]"
                    style={{ backgroundColor: FORMAT_TINTS[option.format] }}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span
                      className="text-xs"
                      style={{ color: "var(--muted-subtle)" }}
                    >
                      {option.description}
                    </span>
                  </div>
                  <span
                    className="ml-auto rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: "var(--border)",
                      color: "var(--body)",
                    }}
                  >
                    {option.extension}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {pendingFormat && pendingOption && (
        <DownloadConfirmDialog
          format={pendingFormat}
          fileName={`${baseFileName}${pendingOption.extension}`}
          isPreparing={pendingFormat === "pdf" && !pdfUrl}
          isExporting={isExporting !== null}
          onCancel={closeDownloadDialog}
          onConfirm={() => {
            void confirmDownload();
          }}
        />
      )}
    </>
  );
};
