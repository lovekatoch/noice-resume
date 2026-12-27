import { useState, useEffect } from "react";
import { ArrowUpTrayIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { parseResumeFromPdf } from "lib/parse-resume-from-pdf";
import {
  getHasUsedAppBefore,
  saveStateToLocalStorage,
} from "lib/redux/local-storage";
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
    onFileUrlChange(fileUrl);
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const newFile = event.dataTransfer.files[0];
    if (newFile.name.endsWith(".pdf")) {
      setHasNonPdfFile(false);
      setNewFile(newFile);
    } else {
      setHasNonPdfFile(true);
    }
    setIsHoveredOnDropzone(false);
  };

  const onInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFile = files[0];
    setNewFile(newFile);
  };

  const onRemove = () => {
    setFile(defaultFileState);
    onFileUrlChange("");
  };

  const onImportClick = async () => {
    const result = await parseResumeFromPdf(file.fileUrl);

    if (!result.success) {
      throw new Error(result.error || "Failed to parse PDF");
    }

    const { resume } = result;
    const settings = deepClone(initialSettings);

    // Set formToShow settings based on uploaded resume if users have used the app before
    if (getHasUsedAppBefore()) {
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
    }

    saveStateToLocalStorage({ resume, settings, user: { isPremium: false, checkoutSessionId: null, customerId: null, checkoutError: null } });
    dispatch(setResume(resume));
    dispatch(setSettings(settings));
    router.push("/resume-builder");
  };

  return (
    <div
      className={cx(
        "flex justify-center rounded-2xl border-2 border-dashed px-6 transition-colors",
        isHoveredOnDropzone
          ? "border-[color:var(--accent)] bg-[var(--accent-light)]"
          : "border-[color:var(--border-strong)] bg-[var(--canvas-soft)]",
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
                style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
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
                    ? "border px-4 py-2"
                    : "px-6 py-3 text-white hover:opacity-90 active:scale-[0.98]"
                )}
                style={
                  playgroundView
                    ? {
                        borderColor: "var(--border-strong)",
                        backgroundColor: "var(--surface)",
                        color: "var(--accent)",
                      }
                    : {
                        backgroundColor: "var(--accent)",
                        boxShadow: "rgba(30,58,95,0.3) 0px 8px 24px -4px",
                      }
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
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-cta transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98]"
                  onClick={onImportClick}
                  aria-label="Import and continue"
                >
                  Import and Continue <span aria-hidden="true">→</span>
                </button>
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
