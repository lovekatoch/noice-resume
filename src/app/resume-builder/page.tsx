"use client";
import { Suspense, useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { EyeIcon, PencilSquareIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { ResumeForm } from "components/ResumeForm";
import { Resume } from "components/Resume";
import { JdTailorPanel } from "components/JdTailor/JdTailorPanel";
import { FloatingDownloadButton } from "components/Resume/FloatingDownloadButton";
import { CelebrationOverlay } from "components/CelebrationOverlay";
import { Mascot } from "components/fun/Mascot";
import { changeSettings, changeShowForm } from "lib/redux/settingsSlice";
import { setResume } from "lib/redux/resumeSlice";
import { END_HOME_RESUME } from "home/constants";
import { ClearResumeDialog } from "components/ClearResumeDialog";
import { clearResumeStateAndReload } from "lib/redux/clear-resume";
import { captureBuilderSession, captureTemplateSelected, captureFirstRunPreFill, captureQuickStartSelected, captureOnboardingHintDismissed, captureSectionAutoShown } from "lib/analytics";
import { getTemplateMeta, resolveTemplateId } from "lib/templates";
import StructuredData from "components/StructuredData";
import { breadcrumbSchema, howToSchema, SITE_URL } from "lib/structured-data";

function CreateContent() {
  const [panelTab, setPanelTab] = useState<"form" | "preview" | "jobmatch">("form");
  const [isMobile, setIsMobile] = useState(false);
  const didInitTabRef = useRef(false);

  const updatePanelTab = useCallback(
    (tab: "form" | "preview" | "jobmatch") => {
      setPanelTab(tab);
      try {
        sessionStorage.setItem("noiceresume_builder_tab", tab);
      } catch {
        // ignore storage errors
      }
    },
    []
  );
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const hasTrackedPreFill = useRef(false);

  const handleMilestone = useCallback(() => {
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 2500);
  }, []);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    if (!didInitTabRef.current) {
      didInitTabRef.current = true;
      let savedTab: string | null = null;
      try {
        savedTab = sessionStorage.getItem("noiceresume_builder_tab");
      } catch {
        // ignore storage errors
      }
      if (
        savedTab === "form" ||
        savedTab === "preview" ||
        savedTab === "jobmatch"
      ) {
        setPanelTab(savedTab);
      } else {
        setPanelTab(window.innerWidth < 768 ? "preview" : "form");
      }
    }
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const fromTemplate = searchParams.get("template");
    const quickStart = searchParams.get("quickStart");
    const hasSavedState =
      typeof window !== "undefined" &&
      !!localStorage.getItem("open-resume-state");

    if (hasSavedState) {
      try {
        const saved = JSON.parse(
          localStorage.getItem("open-resume-state") || "{}"
        );
        const hasData =
          saved?.resume?.profile?.name ||
          saved?.resume?.workExperiences?.length > 0;
        if (hasData) {
          captureBuilderSession({ resumed: true });
          return;
        }
      } catch {}
    }

    const isFirstRun = !hasSavedState;

    if (isFirstRun && !quickStart && !hasTrackedPreFill.current) {
      hasTrackedPreFill.current = true;
      dispatch(setResume(END_HOME_RESUME));
      dispatch(changeShowForm({ field: "workExperiences", value: true }));
      dispatch(changeShowForm({ field: "educations", value: true }));
      dispatch(changeShowForm({ field: "skills", value: true }));
      captureFirstRunPreFill();
      captureSectionAutoShown({ section: "workExperiences" });
      captureSectionAutoShown({ section: "educations" });
      captureSectionAutoShown({ section: "skills" });
      setShowOnboarding(true);
    }

    if (isFirstRun && quickStart) {
      captureQuickStartSelected({ role: quickStart });
    }

    captureBuilderSession({
      resumed: !isFirstRun,
      fromTemplate: fromTemplate ?? undefined,
    });
  }, [searchParams, dispatch]);

  useEffect(() => {
    const resolved = resolveTemplateId(searchParams.get("template"));
    if (!resolved) return;
    const meta = getTemplateMeta(resolved);
    dispatch(changeSettings({ field: "template", value: resolved }));
    if (meta.suggestedFont) {
      dispatch(
        changeSettings({ field: "fontFamily", value: meta.suggestedFont })
      );
    }
    captureTemplateSelected({ template: resolved });
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${window.location.hash}`
    );
  }, [searchParams, dispatch]);

  return (
    <main className="ambient-canvas relative flex w-full max-w-full flex-col md:h-[calc(100vh-var(--top-nav-bar-height))] md:overflow-hidden">
      <CelebrationOverlay show={showCelebration} />
      <StructuredData
        schemas={[
          breadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Resume Builder", url: `${SITE_URL}/resume-builder` },
          ]),
          howToSchema([
            {
              name: "Fill in your details",
              text: "Enter your contact information, work experience, education, skills, and other relevant sections. Use the form panel to add, remove, or reorder entries.",
            },
            {
              name: "Choose a template and style",
              text: "Select from professionally designed templates and customize fonts, colors, and layout to match your industry and personal brand.",
            },
            {
              name: "Polish with AI suggestions",
              text: "Use the AI enhancement feature to improve your bullet points, fix grammar, and make your experience sound more impactful.",
            },
            {
              name: "Download your resume",
              text: "Preview your resume in real-time and download a clean PDF that's ATS-friendly and ready to submit to job applications.",
            },
          ]),
        ]}
      />
      {/* Panel tab bar — floating segmented glass capsule */}
      <div className="sticky top-16 z-30 px-4 pt-2 md:static md:px-5 md:pt-3">
        <div className="glass-nav grid grid-cols-3 gap-1 p-1 md:mx-auto md:max-w-md">
          <button
            onClick={() => updatePanelTab("form")}
            aria-pressed={panelTab === "form"}
            aria-controls="builder-form-panel"
            className={`flex items-center justify-center gap-1.5 rounded-[6px] py-2 text-center text-sm font-[510] ${
              panelTab === "form"
                ? "bg-[var(--invert-bg)] text-[var(--invert-fg)]"
                : "text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            <PencilSquareIcon className="h-4 w-4" aria-hidden="true" />
            Edit details
          </button>
          <button
            onClick={() => updatePanelTab("preview")}
            aria-pressed={panelTab === "preview"}
            aria-controls="builder-preview-panel"
            className={`flex items-center justify-center gap-1.5 rounded-[6px] py-2 text-center text-sm font-[510] ${
              panelTab === "preview"
                ? "bg-[var(--invert-bg)] text-[var(--invert-fg)]"
                : "text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            <EyeIcon className="h-4 w-4" aria-hidden="true" />
            Preview
          </button>
          <button
            onClick={() => updatePanelTab("jobmatch")}
            aria-pressed={panelTab === "jobmatch"}
            aria-controls="builder-jobmatch-panel"
            className={`flex items-center justify-center gap-1.5 rounded-[6px] py-2 text-center text-sm font-[510] ${
              panelTab === "jobmatch"
                ? "bg-[var(--invert-bg)] text-[var(--invert-fg)]"
                : "text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            <SparklesIcon className="h-4 w-4" aria-hidden="true" />
            JobMatch
          </button>
        </div>
      </div>

      {showOnboarding && (
        <div className="shrink-0 px-3 pt-2 md:px-4 md:pt-3">
          <div className="builder-onboarding glass-panel glass-strong flex items-start gap-2.5 rounded-[12px] px-3 py-2.5 text-sm md:items-center md:gap-3 md:px-4 md:py-2">
            <Mascot size={40} sparkles={false} className="mt-0.5 shrink-0 md:mt-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium" style={{ color: "var(--fg)" }}>
                Get started in seconds
              </p>
              <p
                className="builder-onboarding-copy text-[12px] mt-0.5 leading-snug md:text-[13px]"
                style={{ color: "var(--muted)" }}
              >
                We&rsquo;ve filled in sample content so you can preview the format. Edit any field or download as-is.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowClearConfirm(true)}
                className="shrink-0 rounded-[8px] px-3 py-1 text-xs font-medium transition-colors hover:bg-white/[0.06]"
                style={{ color: "var(--error, #DC2626)", border: "1px solid rgba(235,87,87,0.28)" }}
                aria-label="Clear all fields"
              >
                Clear all
              </button>
              <button
                onClick={() => {
                  setShowOnboarding(false);
                  captureOnboardingHintDismissed();
                }}
                className="shrink-0 rounded-[8px] p-1 transition-colors hover:bg-white/[0.06]"
                style={{ color: "var(--muted-subtle)" }}
                aria-label="Dismiss"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className={`flex min-h-0 flex-1 flex-col md:grid md:grid-rows-[minmax(0,1fr)] ${
          panelTab === "preview" ? "md:grid-cols-1" : "md:grid-cols-12"
        }`}
      >
        {/* Left panel — Form (kept mounted so state loads even when hidden) */}
        <div
          id="builder-form-panel"
          className="md:col-span-5 md:h-full md:min-h-0 md:overflow-hidden"
          style={{
            display: panelTab === "form" ? undefined : "none",
          }}
        >
          <ResumeForm />
        </div>

        {/* Left panel — JobMatch */}
        <div
          id="builder-jobmatch-panel"
          className="md:col-span-5 md:h-full md:min-h-0 md:overflow-hidden"
          style={{
            display: panelTab === "jobmatch" ? undefined : "none",
          }}
        >
          <div
            className="w-full bg-transparent md:h-full md:touch-pan-y md:overflow-x-hidden md:overflow-y-auto md:overscroll-y-contain md:scrollbar-thin md:scrollbar-track-transparent"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <section className="flex w-full flex-col gap-3 p-4 md:p-5">
              <JdTailorPanel
                onOpenPreview={() => updatePanelTab("preview")}
                onOpenEditor={() => updatePanelTab("form")}
              />
            </section>
          </div>
        </div>

        {/* Right panel — Preview shell */}
        <div
          id="builder-preview-panel"
          className={`ambient-preview md:h-full md:min-h-0 md:overflow-hidden md:border-l ${
            panelTab === "preview" ? "md:col-span-12" : "md:col-span-7"
          }`}
          style={{
            display: isMobile && panelTab !== "preview" ? "none" : undefined,
            borderColor: "var(--border)",
          }}
        >
          <Resume onMilestone={handleMilestone} />
        </div>
      </div>
      {panelTab === "preview" && (
        <FloatingDownloadButton onMilestone={handleMilestone} />
      )}
      {showClearConfirm && (
        <ClearResumeDialog
          onCancel={() => setShowClearConfirm(false)}
          onConfirm={() => {
            setShowClearConfirm(false);
            clearResumeStateAndReload();
          }}
        />
      )}
    </main>
  );
}

// useSearchParams opts this route into client-side rendering unless it sits
// under a Suspense boundary during static export. Without this wrapper the
// exported /resume-builder HTML has no title, meta tags or social card.
export default function Create() {
  return (
    <Suspense
      fallback={
        <main className="ambient-canvas flex min-h-screen items-center justify-center">
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Loading builder...
          </p>
        </main>
      }
    >
      <CreateContent />
    </Suspense>
  );
}
