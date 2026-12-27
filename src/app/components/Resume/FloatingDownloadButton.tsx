"use client";
import { usePDF } from "@react-pdf/renderer";
import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { EllipsisHorizontalIcon, TrashIcon, ArrowUpTrayIcon, ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import { useAppSelector } from "lib/redux/hooks";
import { selectResume } from "lib/redux/resumeSlice";
import { selectSettings } from "lib/redux/settingsSlice";
import { ResumePDF } from "components/Resume/ResumePDF";
import {
  capturePdfGenerationStarted,
  captureDownload,
} from "lib/analytics";
import { parseResumeFromPdf } from "lib/parse-resume-from-pdf";
import { saveStateToLocalStorage } from "lib/redux/local-storage";
import { initialSettings } from "lib/redux/settingsSlice";
import { deepClone } from "lib/deep-clone";
import { useDispatch } from "react-redux";
import { setResume, initialResumeState } from "lib/redux/resumeSlice";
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
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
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
  }, [instance.url, template, baseFileName, onMilestone]);

  const handleClearAll = useCallback(() => {
    localStorage.setItem("open-resume-state", JSON.stringify({
      resume: structuredClone(initialResumeState),
      settings: initialSettings,
    }));
    setIsOpen(false);
    window.location.reload();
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
    },
    {
      icon: ArrowUpTrayIcon,
      label: isLoading ? "Importing..." : "Import PDF",
      onClick: () => fileInputRef.current?.click(),
      disabled: isLoading,
    },
    {
      icon: ArrowDownTrayIcon,
      label: "Download",
      onClick: triggerDownload,
      disabled: !instance.url,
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
          <div
            className="overflow-hidden rounded-xl border shadow-lg"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-lifted)",
            }}
          >
            {menuItems.map((item, idx) => {
              const Icon = item.icon;
              const isFirst = idx === 0;
              const isLast = idx === menuItems.length - 1;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  disabled={item.disabled}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                    isFirst ? "rounded-t-xl" : ""
                  } ${isLast ? "rounded-b-xl" : ""}`}
                  style={{
                    color: item.label === "Clear All" ? "var(--error, #DC2626)" : "var(--fg)",
                    backgroundColor: "transparent",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--accent-light)")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="font-medium whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="animate-fab-entrance flex h-11 w-11 items-center justify-center rounded-full border transition-transform hover:scale-105 active:scale-95"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border-strong)",
            color: "var(--fg)",
            boxShadow: "var(--shadow-lifted)",
          }}
          aria-label="More actions"
          aria-expanded={isOpen}
          aria-haspopup="menu"
        >
          <EllipsisHorizontalIcon className="h-5 w-5" />
        </button>
      </div>
    </>
  );
}

export const FloatingDownloadButton = dynamic(
  () => Promise.resolve(FloatingButton),
  { ssr: false }
);
