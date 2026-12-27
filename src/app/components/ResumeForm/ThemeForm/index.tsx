"use client";
import { useState } from "react";
import { InputGroupWrapper } from "components/ResumeForm/Form/InputGroup";
import { THEME_COLORS } from "components/ResumeForm/ThemeForm/constants";
import {
  DocumentSizeSelections,
  FontFamilySelectionsCSR,
  FontSizeSelections,
} from "components/ResumeForm/ThemeForm/Selection";
import {
  changeSettings,
  DEFAULT_THEME_COLOR,
  selectSettings,
  type GeneralSetting,
} from "lib/redux/settingsSlice";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import type { FontFamily } from "components/fonts/constants";
import {
  ArrowsRightLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";
import { useSound } from "lib/sound/provider";
import { ClearResumeDialog } from "components/ClearResumeDialog";
import { clearResumeStateAndReload } from "lib/redux/clear-resume";
import { SectionBadge } from "components/fun/SectionBadge";
import { TEMPLATE_META, getTemplateMeta, getTemplateSelection } from "lib/templates";

export const ThemeForm = () => {
  const settings = useAppSelector(selectSettings);
  const { fontSize, fontFamily, documentSize } = settings;
  const themeColor = settings.themeColor || DEFAULT_THEME_COLOR;
  const dispatch = useAppDispatch();
  const [collapsed, setCollapsed] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const { play } = useSound();

  const handleSettingsChange = (field: GeneralSetting, value: string) => {
    dispatch(changeSettings({ field, value }));
  };

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
    void play(collapsed ? "overlay.expand" : "overlay.collapse");
  };

  const templateName = getTemplateMeta(settings.template).name;

  const handleSurpriseStyle = () => {
    const pool = TEMPLATE_META.filter((item) => item.id !== settings.template);
    const nextTemplate =
      pool[Math.floor(Math.random() * pool.length)] ?? TEMPLATE_META[0];
    const colorPool = THEME_COLORS.filter((c) => c !== themeColor);
    const nextColor =
      colorPool[Math.floor(Math.random() * colorPool.length)] ?? THEME_COLORS[0];

    const selection = getTemplateSelection(
      settings.template,
      settings.fontFamily,
      nextTemplate.id
    );
    dispatch(changeSettings({ field: "template", value: selection.template }));
    if (selection.fontFamily) {
      dispatch(changeSettings({ field: "fontFamily", value: selection.fontFamily }));
    }
    dispatch(changeSettings({ field: "themeColor", value: nextColor }));
    void play("interaction.tap");
  };

  return (
    <>
    <section
      className="builder-card glass-panel glass-strong glass-rim mx-2 mt-2 overflow-hidden rounded-[12px] md:mx-4"
      style={{ padding: "4px 8px" }}
    >
      <div className="flex flex-col gap-0">
        {/* Collapsible Header */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleCollapsed}
            className="flex flex-1 items-center justify-between gap-2 rounded-[8px] px-3 py-1.5 transition-colors hover:bg-white/[0.04] md:py-2"
            aria-expanded={!collapsed}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <SectionBadge color="var(--fun-yellow)">
                <Cog6ToothIcon className="h-[17px] w-[17px]" strokeWidth={2.1} />
              </SectionBadge>
              <span className="text-[15px] font-semibold" style={{ color: "var(--fg)" }}>
                Resume Settings
              </span>
              <span
                className="hidden truncate rounded-full px-2 py-0.5 text-[11px] font-medium leading-none sm:inline-block"
                style={{
                  backgroundColor: "var(--surface-2)",
                  color: "var(--muted)",
                  border: "1px solid var(--border)",
                }}
              >
                {templateName}
              </span>
            </span>
            {collapsed ? (
              <ChevronDownIcon className="h-4 w-4" style={{ color: "var(--muted)" }} />
            ) : (
              <ChevronUpIcon className="h-4 w-4" style={{ color: "var(--muted)" }} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="shrink-0 rounded-[8px] px-2.5 py-1.5 text-xs font-[510] transition-colors hover:bg-[rgba(235,87,87,0.12)]"
            style={{ color: "var(--error)" }}
            aria-label="Clear all resume fields"
          >
            Clear all
          </button>
        </div>

        {/* Collapsible Content */}
        {!collapsed && (
          <div className="faq-panel-enter flex flex-col gap-5 px-3 pb-3">
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: "var(--muted)" }}>
                Theme Color
              </p>
              <div className="flex items-center gap-3">
                {THEME_COLORS.map((color, idx) => (
                  <div
                    key={idx}
                    className="theme-swatch flex cursor-pointer items-center justify-center rounded-full"
                    style={{
                      width: 36,
                      height: 36,
                      backgroundColor: color,
                      outline: settings.themeColor === color ? `2px solid ${color}` : "none",
                      outlineOffset: 2,
                      boxShadow:
                        settings.themeColor === color
                          ? `0 0 0 2px var(--surface), 0 0 0 4px ${color}`
                          : "none",
                    }}
                    onClick={() => handleSettingsChange("themeColor", color)}
                    onKeyDown={(e) => {
                      if (["Enter", " "].includes(e.key))
                        handleSettingsChange("themeColor", color);
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Theme color ${color}`}
                    aria-pressed={settings.themeColor === color}
                  >
                    {settings.themeColor === color && (
                      <CheckIcon
                        className="h-4 w-4 text-white/90"
                        strokeWidth={2.6}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}
                <input
                  type="text"
                  name="themeColor"
                  value={settings.themeColor || ""}
                  placeholder={DEFAULT_THEME_COLOR}
                  onChange={(e) => handleSettingsChange("themeColor", e.target.value)}
                  aria-label="Custom theme color hex"
                  className="ml-1 w-20 border-b bg-transparent text-sm font-medium outline-none"
                  style={{
                    borderColor: "var(--border)",
                    color: themeColor,
                  }}
                />
              </div>
            </div>
            <div>
              <InputGroupWrapper label="Font Family" />
              <FontFamilySelectionsCSR
                selectedFontFamily={fontFamily}
                themeColor={themeColor}
                handleSettingsChange={handleSettingsChange}
              />
            </div>
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: "var(--muted)" }}>
                Font Size
              </p>
              <FontSizeSelections
                fontFamily={fontFamily as FontFamily}
                themeColor={themeColor}
                selectedFontSize={fontSize}
                handleSettingsChange={handleSettingsChange}
              />
            </div>
            <div>
              <InputGroupWrapper label="Document Size" />
              <DocumentSizeSelections
                themeColor={themeColor}
                selectedDocumentSize={documentSize}
                handleSettingsChange={handleSettingsChange}
              />
            </div>
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
              style={{ borderColor: "var(--border)" }}
            >
              <p className="max-w-[190px] text-xs leading-snug" style={{ color: "var(--muted)" }}>
                Can&rsquo;t decide? Let us pick a fresh template, colour and font.
              </p>
              <button
                type="button"
                onClick={handleSurpriseStyle}
                className="builder-shuffle group inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-[590] text-[#15130C] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.6)]"
                style={{ backgroundColor: "var(--fun-yellow)" }}
              >
                <ArrowsRightLeftIcon
                  className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                Surprise me
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
    {showClearConfirm && (
      <ClearResumeDialog
        onCancel={() => setShowClearConfirm(false)}
        onConfirm={() => {
          setShowClearConfirm(false);
          clearResumeStateAndReload();
        }}
      />
    )}
    </>
  );
};
