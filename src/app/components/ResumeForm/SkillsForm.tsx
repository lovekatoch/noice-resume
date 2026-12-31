import { Form } from "components/ResumeForm/Form";
import {
  Textarea,
  InputGroupWrapper,
} from "components/ResumeForm/Form/InputGroup";
import { AISuggestButton } from "components/AISuggestButton";
import { SparkleIconButton } from "components/SparkleIconButton";
import { AIPanel } from "components/AIPanel";
import { ErrorBoundary } from "components/ErrorBoundary";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import { selectSkills, changeSkills } from "lib/redux/resumeSlice";
import { selectThemeColor } from "lib/redux/settingsSlice";
import { captureFormFieldEdited } from "lib/analytics";
import { useState } from "react";
import { useAIPanel } from "lib/hooks/useAIPanel";
import { normalizeSkillsList } from "lib/jd-tailor/limits";

export const SkillsForm = () => {
  const skills = useAppSelector(selectSkills);
  const dispatch = useAppDispatch();
  const { descriptions } = skills;
  const form = "skills";
  const themeColor = useAppSelector(selectThemeColor) || "#1E3A5F";

  // Skills stored as comma-separated string for plain textarea display
  const skillsTextValue = descriptions.join(", ");

  const handleSkillsTextChange = (_name: string, value: string) => {
    const newDescriptions = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    dispatch(changeSkills({ field: "descriptions", value: newDescriptions }));
    captureFormFieldEdited({ sectionType: "skills", fieldName: "descriptions", action: "edit" });
  };

  const [aiMode, setAiMode] = useState<"replace" | "append">("replace");

  const {
    aiPanelOpen,
    streamingText,
    isLoading,
    openPanel,
    closePanel,
    handleAccept,
    handleRegenerate,
    error,
    regenerateCount,
    isCooldown,
    cooldownRemaining,
    handleRetry,
    isOffline,
    cachedSuggestion,
  } = useAIPanel({
    onAccept: (text) => {
      const newSkills = normalizeSkillsList(text);
      if (aiMode === "replace") {
        dispatch(changeSkills({ field: "descriptions", value: newSkills }));
      } else {
        const combined = normalizeSkillsList([...descriptions, ...newSkills]);
        dispatch(changeSkills({ field: "descriptions", value: combined }));
      }
    },
  });

  const buildPrompt = () =>
    `[skills]\n${descriptions.length > 0 ? descriptions.join(", ") : "(none)"}`;

  const handleSuggestSkills = (mode: "replace" | "append") => {
    setAiMode(mode);
    openPanel(buildPrompt(), undefined, undefined, "skills", descriptions.length);
  };

  const handleSparkleClick = () => {
    openPanel(buildPrompt(), undefined, undefined, "skills", descriptions.length);
  };

  return (
    <Form form={form}>
      <div className="col-span-full grid grid-cols-6 gap-3">
        <div className="relative col-span-full">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-medium" style={{ color: "var(--muted)" }}>Skills List</span>
            {descriptions.length > 0 && (
              <SparkleIconButton onClick={handleSparkleClick} color={themeColor} size="small" />
            )}
          </div>
          <Textarea
            label=""
            labelClassName="col-span-full"
            name="descriptions"
            placeholder="React, Node.js, Python"
            value={skillsTextValue}
            onChange={handleSkillsTextChange}
          />
        </div>

        {descriptions.length > 0 && (
          <div className="col-span-full flex justify-end">
            <AISuggestButton onSuggest={handleSuggestSkills} />
          </div>
        )}
      </div>
      <ErrorBoundary>
        <AIPanel
          isOpen={aiPanelOpen}
          onClose={closePanel}
          onAccept={handleAccept}
          onRegenerate={handleRegenerate}
          onRetry={handleRetry}
          streamingText={streamingText}
          isLoading={isLoading}
          error={error}
          regenerateCount={regenerateCount}
          isCooldown={isCooldown}
          cooldownRemaining={cooldownRemaining}
          isOffline={isOffline}
          cachedSuggestion={cachedSuggestion}
        />
      </ErrorBoundary>
    </Form>
  );
};
