import { useState, useEffect } from "react";
import { ArrowUpTrayIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { parseResumeFromPdf } from "lib/parse-resume-from-pdf";
import { saveStateToLocalStorage } from "lib/redux/local-storage";
import { type ShowForm, initialSettings, setSettings } from "lib/redux/settingsSlice";
import { setResume } from "lib/redux/resumeSlice";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { cx } from "lib/cx";
import { deepClone } from "lib/deep-clone";

const defaultFileState = {
  name: "",
  size: 0,
  fileUrl: "",
};

export const ResumeDropzone = ({
  onFileUrlChange,
  className,
  playgroundView = false,
}: {
  onFileUrlChange: (fileUrl: string) => void;
  className?: string;
  playgroundView?: boolean;
}) => {
  const [file, setFile] = useState(defaultFileState);
  const [isHoveredOnDropzone, setIsHoveredOnDropzone] = useState(false);
  const [hasNonPdfFile, setHasNonPdfFile] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const router = useRouter();
  const dispatch = useDispatch();

  const hasFile = Boolean(file.name);

  useEffect(() => {
    const currentUrl = file.fileUrl;
    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [file.fileUrl]);

  const setNewFile = (newFile: File) => {
    if (file.fileUrl) {
      URL.revokeObjectURL(file.fileUrl);
    }

    const { name, size } = newFile;
    const fileUrl = URL.createObjectURL(newFile);
    setFile({ name, size, fileUrl });
    setImportError(null);
    onFileUrlChange(fileUrl);
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const newFile = event.dataTransfer.files[0];
    if (newFile && newFile.name.toLowerCase().endsWith(".pdf")) {
      setHasNonPdfFile(false);
      setNewFile(newFile);
    } else {
      setHasNonPdfFile(true);
    }
    setIsHoveredOnDropzone(false);
  };

  const onInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newFile = files[0];
    if (!newFile.name.toLowerCase().endsWith(".pdf")) {
      setHasNonPdfFile(true);
      return;
    }
    setHasNonPdfFile(false);
    setNewFile(newFile);
  };

  const onRemove = () => {
    setFile(defaultFileState);
    setImportError(null);
    onFileUrlChange("");
  };

  const onImportClick = async () => {
    setIsImporting(true);
    setImportError(null);

    try {
      const result = await parseResumeFromPdf(file.fileUrl);

      if (!result.success) {
        setImportError(result.error || "Failed to parse PDF. Please try a different file.");
        return;
      }

      const { resume } = result;
      const settings = deepClone(initialSettings);

      // Always derive which sections are visible from the parsed resume,
      // including on a first-time import (otherwise body sections stay hidden
      // in the live preview until the user toggles an accordion).
      const sections = Object.keys(settings.formToShow) as ShowForm[];
      const sectionToFormToShow: Record<ShowForm, boolean> = {
        workExperiences: resume.workExperiences.length > 0,
        educations: resume.educations.length > 0,
        projects: resume.projects.length > 0,
        skills: resume.skills.descriptions.length > 0,
        custom: resume.custom.descriptions.length > 0,
      };
      for (const section of sections) {
        settings.formToShow[section] = sectionToFormToShow[section];
      }

      saveStateToLocalStorage({ resume, settings, user: { isPremium: false, checkoutSessionId: null, customerId: null, checkoutError: null } });
      try {
        sessionStorage.removeItem("noiceresume_jd_text");
        sessionStorage.removeItem("noiceresume_jobmatch_analysis");
      } catch {}
      dispatch(setResume(resume));
      dispatch(setSettings(settings));
      router.push("/resume-builder");
    } catch (err) {
      setImportError(
        err instanceof Error
          ? err.message
          : "Failed to import PDF. Please try a different file."
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div
      className={cx(
        "flex justify-center rounded-[22px] px-6",
        isHoveredOnDropzone ? "glass-dropzone-active" : "glass-dropzone",
        playgroundView ? "py-4" : "py-10 md:py-12",
        className
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setIsHoveredOnDropzone(true);
      }}
      onDragLeave={() => setIsHoveredOnDropzone(false)}
      onDrop={onDrop}
    >
      <div className="text-center">
        {!hasFile ? (
          <>
            {!playgroundView && (
              <div
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full"
                style={{
                  backgroundColor: "rgba(255,255,255,0.05)",
                  color: "var(--accent)",
                  border: "1px solid var(--border)",
                }}
              >
                <ArrowUpTrayIcon className="h-6 w-6" aria-hidden="true" />
              </div>
            )}
            <p
              className={cx(
                "text-pretty font-semibold",
                playgroundView ? "text-sm" : "text-lg"
              )}
              style={{ color: "var(--fg)" }}
            >
              Drop your PDF here, or browse
            </p>
            <p
              className="mt-2 flex items-center justify-center gap-1.5 text-[13px]"
              style={{ color: "var(--muted)" }}
            >
              <LockClosedIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Your file is processed locally and never leaves this browser
            </p>
            <div className={playgroundView ? "mt-3" : "mt-6"}>
              <label
                className={cx(
                  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all focus-within:ring-2 focus-within:ring-[var(--accent)] focus-within:ring-offset-2",
                  playgroundView
                    ? "glass-panel px-4 py-2"
                    : "cta-primary px-6 py-3"
                )}
                style={
                  playgroundView
                    ? { color: "var(--accent)" }
                    : undefined
                }
              >
                Browse PDF
                <input
                  type="file"
                  className="sr-only"
                  accept=".pdf"
                  onChange={onInputChange}
                />
              </label>
              {hasNonPdfFile && (
                <p role="alert" className="mt-3 text-sm" style={{ color: "var(--error)" }}>
                  Only PDF files are supported. Try again with a .pdf file.
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
              <p className="max-w-full break-all text-base font-semibold" style={{ color: "var(--fg)" }}>
                {file.name}{" "}
                <span className="font-normal" style={{ color: "var(--muted)" }}>
                  · {getFileSizeString(file.size)}
                </span>
              </p>
              <button
                type="button"
                className="rounded-full p-1.5 transition-colors hover:bg-[var(--canvas)]"
                style={{ color: "var(--muted)" }}
                aria-label="Remove file"
                onClick={onRemove}
              >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {!playgroundView && (
              <div className="mt-5">
                <button
                  type="button"
                  className="cta-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-[510] disabled:opacity-60"
                  onClick={onImportClick}
                  disabled={isImporting}
                  aria-label={isImporting ? "Importing resume" : "Import and continue"}
                >
                  {isImporting ? "Importing..." : (
                    <>
                      Import and Continue <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>
                {importError && (
                  <p
                    role="alert"
                    className="mx-auto mt-3 max-w-md text-sm"
                    style={{ color: "var(--error)" }}
                  >
                    {importError}
                  </p>
                )}
              </div>
            )}
            <p
              className={cx("text-[13px]", !playgroundView && "mt-4")}
              style={{ color: "var(--muted)" }}
            >
              Note: {!playgroundView ? "Import" : "Parser"} works best on
              single-column resumes.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

const getFileSizeString = (fileSizeB: number) => {
  const fileSizeKB = fileSizeB / 1024;
  const fileSizeMB = fileSizeKB / 1024;
  if (fileSizeKB < 1000) {
    return fileSizeKB.toPrecision(3) + " KB";
  } else {
    return fileSizeMB.toPrecision(3) + " MB";
  }
};
