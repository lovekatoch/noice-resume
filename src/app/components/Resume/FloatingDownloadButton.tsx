"use client";
import { usePDF } from "@react-pdf/renderer";
import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { EllipsisHorizontalIcon, TrashIcon, ArrowUpTrayIcon, ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import { useAppSelector } from "lib/redux/hooks";
import { selectResume } from "lib/redux/resumeSlice";
import { selectSettings } from "lib/redux/settingsSlice";
import { ResumePDF } from "components/Resume/ResumePDF";
import { DownloadConfirmDialog } from "components/Resume/DownloadConfirmDialog";
import { ClearResumeDialog } from "components/ClearResumeDialog";
import { clearResumeStateAndReload } from "lib/redux/clear-resume";
import {
  capturePdfGenerationStarted,
  captureDownload,
} from "lib/analytics";
import { parseResumeFromPdf } from "lib/parse-resume-from-pdf";
import { saveStateToLocalStorage } from "lib/redux/local-storage";
import { initialSettings } from "lib/redux/settingsSlice";
import { deepClone } from "lib/deep-clone";
import { changeSettings } from "lib/redux/settingsSlice";
import type { ShowForm } from "lib/redux/settingsSlice";

function getResumeBaseName(name: string): string {
  if (!name || name.trim() === "") {
    return `Resume_${new Date().getFullYear()}`;
  }
  const normalized = name.trim().replace(/\s+/g, "_");
  return `${normalized}_Resume_${new Date().getFullYear()}`;
}

function FloatingButton({ onMilestone }: { onMilestone?: () => void }) {
  const resume = useAppSelector(selectResume);
  const settings = useAppSelector(selectSettings);
  const [isOpen, setIsOpen] = useState(false);
  const [showDownloadConfirm, setShowDownloadConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);

  const pdfDocument = useMemo(
    () => <ResumePDF resume={resume} settings={settings} isPDF={true} />,
    [resume, settings]
  );

  const [instance] = usePDF({ document: pdfDocument });

  const baseFileName = getResumeBaseName(resume.profile.name);

  const sectionCount = [
    resume.workExperiences?.length ?? 0,
    resume.educations?.length ?? 0,
    resume.projects?.length ?? 0,
    resume.skills?.descriptions?.length ?? 0,
    resume.custom?.descriptions?.length ?? 0,
  ].reduce((a, b) => a + b, 0);

  const template = settings.template;

  useMemo(() => {
    if (instance.error) return;
    if (instance.loading) {
      capturePdfGenerationStarted({ template, sectionCount });
    }
  }, [instance.loading, instance.error, template, sectionCount]);

  const triggerDownload = useCallback(() => {
    if (instance.url) {
      captureDownload({
        template,
        fileName: baseFileName,
        fileType: "pdf",
      });
      const link = document.createElement("a");
      link.href = instance.url;
      link.download = `${baseFileName}.pdf`;
      link.click();
      onMilestone?.();
    }
    setIsOpen(false);
    setShowDownloadConfirm(false);
  }, [instance.url, template, baseFileName, onMilestone]);

  const handleClearAll = useCallback(() => {
    setIsOpen(false);
    setShowClearConfirm(true);
  }, []);

  const confirmClearAll = useCallback(() => {
    setShowClearConfirm(false);
    clearResumeStateAndReload();
  }, []);

  const handleImportPdf = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const fileUrl = URL.createObjectURL(file);
      const result = await parseResumeFromPdf(fileUrl);

      if (!result.success) {
        throw new Error(result.error || "Failed to parse PDF");
      }

      const { resume: parsedResume } = result;
      const parsedSettings = deepClone(initialSettings);

      const sections = Object.keys(parsedSettings.formToShow) as ShowForm[];
      const sectionToFormToShow: Record<ShowForm, boolean> = {
        workExperiences: parsedResume.workExperiences.length > 0,
        educations: parsedResume.educations.length > 0,
        projects: parsedResume.projects.length > 0,
        skills: parsedResume.skills.descriptions.length > 0,
        custom: parsedResume.custom.descriptions.length > 0,
      };

      for (const section of sections) {
        parsedSettings.formToShow[section] = sectionToFormToShow[section];
      }

      saveStateToLocalStorage({ resume: parsedResume, settings: parsedSettings, user: { isPremium: false, checkoutSessionId: null, customerId: null, checkoutError: null } });
      try {
        sessionStorage.removeItem("noiceresume_jd_text");
        sessionStorage.removeItem("noiceresume_jobmatch_analysis");
      } catch {}
      URL.revokeObjectURL(fileUrl);
      setIsOpen(false);
      window.location.href = "/resume-builder";
    } catch (err) {
      console.error("Failed to parse PDF:", err);
    } finally {
      setIsLoading(false);
      if (e.target) e.target.value = "";
    }
  }, []);

  const menuItems = [
    {
      icon: TrashIcon,
      label: "Clear All",
      onClick: handleClearAll,
      disabled: false,
      tint: "var(--fun-coral)",
    },
    {
      icon: ArrowUpTrayIcon,
      label: isLoading ? "Importing..." : "Import PDF",
      onClick: () => fileInputRef.current?.click(),
      disabled: isLoading,
      tint: "var(--fun-sky)",
    },
    {
      icon: ArrowDownTrayIcon,
      label: "Download PDF",
      onClick: () => {
        setIsOpen(false);
        setShowDownloadConfirm(true);
      },
      disabled: false,
      tint: "var(--fun-lime)",
    },
  ];

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleImportPdf}
        className="sr-only"
      />
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2" ref={menuRef}>
        {isOpen && (
          <div className="builder-menu-enter glass-panel glass-strong overflow-hidden rounded-[12px] p-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  disabled={item.disabled}
                  className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-sm transition-colors"
                  style={{
                    color: item.label === "Clear All" ? "var(--error, #DC2626)" : "var(--fg)",
                    backgroundColor: "transparent",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] text-[#15130C]"
                    style={{ backgroundColor: item.tint }}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-medium whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="builder-fab glass-panel animate-fab-entrance flex h-12 w-12 items-center justify-center rounded-[12px] text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] active:scale-95"
          style={{ backgroundColor: "var(--surface-2)", borderColor: "var(--border-strong)" }}
          aria-label="More actions"
          aria-expanded={isOpen}
          aria-haspopup="menu"
        >
          <EllipsisHorizontalIcon className="h-5 w-5" />
        </button>
      </div>
      {showDownloadConfirm && (
        <DownloadConfirmDialog
          format="pdf"
          fileName={`${baseFileName}.pdf`}
          isPreparing={!instance.url}
          onCancel={() => setShowDownloadConfirm(false)}
          onConfirm={triggerDownload}
        />
      )}
      {showClearConfirm && (
        <ClearResumeDialog
          onCancel={() => setShowClearConfirm(false)}
          onConfirm={confirmClearAll}
        />
      )}
    </>
  );
}

export const FloatingDownloadButton = dynamic(
  () => Promise.resolve(FloatingButton),
  { ssr: false }
);
