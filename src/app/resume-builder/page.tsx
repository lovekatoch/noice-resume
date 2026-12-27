"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { ResumeForm } from "components/ResumeForm";
import { Resume } from "components/Resume";
import { FloatingDownloadButton } from "components/Resume/FloatingDownloadButton";
import { CelebrationOverlay } from "components/CelebrationOverlay";
import { changeSettings, changeShowForm } from "lib/redux/settingsSlice";
import { setResume, initialResumeState } from "lib/redux/resumeSlice";
import { initialSettings } from "lib/redux/settingsSlice";
import { END_HOME_RESUME } from "home/constants";
import { captureBuilderSession, captureTemplateSelected, captureFirstRunPreFill, captureQuickStartSelected, captureOnboardingHintDismissed, captureSectionAutoShown } from "lib/analytics";
import { getTemplateMeta, resolveTemplateId } from "lib/templates";
import StructuredData from "components/StructuredData";
import { breadcrumbSchema, howToSchema, SITE_URL } from "lib/structured-data";

export default function Create() {
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("preview");
  const [isMobile, setIsMobile] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const hasTrackedPreFill = useRef(false);

  const handleMilestone = useCallback(() => {
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 2500);
  }, []);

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

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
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
      {/* Mobile tab bar — floating segmented glass capsule */}
      {isMobile && (
        <div className="sticky top-14 z-30 px-4 pt-2">
          <div className="glass-nav grid grid-cols-2 gap-1 p-1">
            <button
              onClick={() => setMobileTab("form")}
              aria-pressed={mobileTab === "form"}
              className={`rounded-full py-2 text-center text-sm font-semibold transition-all ${
                mobileTab === "form"
                  ? "bg-white/80 text-[var(--accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_8px_rgba(15,23,42,0.08)]"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              Edit Details
            </button>
            <button
              onClick={() => setMobileTab("preview")}
              aria-pressed={mobileTab === "preview"}
              className={`rounded-full py-2 text-center text-sm font-semibold transition-all ${
                mobileTab === "preview"
                  ? "bg-white/80 text-[var(--accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_8px_rgba(15,23,42,0.08)]"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              Preview
            </button>
          </div>
        </div>
      )}

      {showOnboarding && (
        <div className="shrink-0 px-3 pt-2 md:px-4 md:pt-3">
          <div className="glass-panel glass-strong glass-rim flex items-start gap-2.5 rounded-[16px] px-3 py-2.5 text-sm md:items-center md:gap-3 md:rounded-[18px] md:px-4 md:py-3">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white md:mt-0"
              style={{ backgroundColor: "var(--accent)" }}
            >
              i
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium" style={{ color: "var(--fg)" }}>
                Get started in seconds
              </p>
              <p className="text-[12px] mt-0.5 leading-snug md:text-[13px]" style={{ color: "var(--muted)" }}>
                We&rsquo;ve filled in sample content so you can preview the format. Edit any field or download as-is.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  localStorage.setItem("open-resume-state", JSON.stringify({
                    resume: structuredClone(initialResumeState),
                    settings: initialSettings,
                  }));
                  window.location.reload();
                }}
                className="shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-all hover:opacity-70"
                style={{ color: "var(--error, #DC2626)", border: "1px solid rgba(220,38,38,0.2)" }}
                aria-label="Clear all fields"
              >
                Clear All
              </button>
              <button
                onClick={() => {
                  setShowOnboarding(false);
                  captureOnboardingHintDismissed();
                }}
                className="shrink-0 rounded-full p-1 transition-opacity hover:opacity-60"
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

      <div className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-12 md:grid-rows-[minmax(0,1fr)]">
        {/* Left panel — Form */}
        <div
          className="md:col-span-5 md:h-full md:min-h-0 md:overflow-hidden"
          style={{
            display: isMobile && mobileTab !== "form" ? "none" : undefined,
          }}
        >
          <ResumeForm />
        </div>

        {/* Right panel — Preview shell */}
        <div
          className="ambient-preview md:col-span-7 md:h-full md:min-h-0 md:overflow-hidden md:border-l"
          style={{
            display: isMobile && mobileTab !== "preview" ? "none" : undefined,
            borderColor: "rgba(15,23,42,0.06)",
          }}
        >
          <Resume onMilestone={handleMilestone} />
        </div>
      </div>
      <FloatingDownloadButton onMilestone={handleMilestone} />
    </main>
  );
}
