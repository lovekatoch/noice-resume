"use client";
import { useState } from "react";
import {
  useAppSelector,
  useSaveStateToLocalStorageOnChange,
  useSetInitialStore,
} from "lib/redux/hooks";
import { ShowForm, selectFormsOrder } from "lib/redux/settingsSlice";
import { ProfileForm } from "components/ResumeForm/ProfileForm";
import { WorkExperiencesForm } from "components/ResumeForm/WorkExperiencesForm";
import { EducationsForm } from "components/ResumeForm/EducationsForm";
import { ProjectsForm } from "components/ResumeForm/ProjectsForm";
import { SkillsForm } from "components/ResumeForm/SkillsForm";
import { CustomForm } from "components/ResumeForm/CustomForm";
import { AutoSaveIndicator } from "components/AutoSaveIndicator";
import { ErrorBoundary } from "components/ErrorBoundary";
import { AIErrorFallback } from "components/AIErrorFallback";
import { JdTailorPanel } from "components/JdTailor/JdTailorPanel";

const formTypeToComponent: { [type in ShowForm]: () => JSX.Element } = {
  workExperiences: WorkExperiencesForm,
  educations: EducationsForm,
  projects: ProjectsForm,
  skills: SkillsForm,
  custom: CustomForm,
};

function AIErrorBoundaryWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      fallback={(error: Error, reset: () => void) => (
        <AIErrorFallback error={error} reset={reset} />
      )}
    >
      {children}
    </ErrorBoundary>
  );
}

type PanelTab = "editor" | "jobmatch";

export const ResumeForm = () => {
  useSetInitialStore();
  useSaveStateToLocalStorageOnChange();

  const formsOrder = useAppSelector(selectFormsOrder);
  const [activeTab, setActiveTab] = useState<PanelTab>("editor");

  return (
    <div className="w-full bg-transparent md:h-full md:overflow-y-auto md:scrollbar-thin md:scrollbar-track-transparent">
      <section className="flex w-full flex-col gap-3 p-4 md:p-5">
        {/* Panel switcher — Editor / JobMatch AI */}
        <div
          className="glass-nav grid grid-cols-2 gap-1 p-1"
          role="tablist"
          aria-label="Resume panels"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "editor"}
            onClick={() => setActiveTab("editor")}
            className={`flex items-center justify-center gap-1.5 rounded-[6px] py-2 text-center text-sm font-[510] transition-colors ${
              activeTab === "editor"
                ? "bg-[var(--invert-bg)] text-[var(--invert-fg)]"
                : "text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "jobmatch"}
            onClick={() => setActiveTab("jobmatch")}
            className={`flex items-center justify-center gap-1.5 rounded-[6px] py-2 text-center text-sm font-[510] transition-colors ${
              activeTab === "jobmatch"
                ? "bg-[var(--invert-bg)] text-[var(--invert-fg)]"
                : "text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            JobMatch AI
          </button>
        </div>

        {activeTab === "editor" ? (
          <>
            <AIErrorBoundaryWrapper>
              <ProfileForm />
            </AIErrorBoundaryWrapper>
            {formsOrder.map((form) => {
              const Component = formTypeToComponent[form];
              return (
                <AIErrorBoundaryWrapper key={form}>
                  <Component />
                </AIErrorBoundaryWrapper>
              );
            })}
          </>
        ) : (
          <JdTailorPanel />
        )}
      </section>
      <AutoSaveIndicator />
    </div>
  );
};
