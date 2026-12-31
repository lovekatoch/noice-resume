"use client";
import { useEffect, useRef } from "react";
import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import { usePDF } from "@react-pdf/renderer";
import dynamic from "next/dynamic";
import { ExportButton } from "components/Resume/ExportButton";
import { useSound } from "lib/sound/provider";
import { captureTemplateSelected } from "lib/analytics";
import type { Resume } from "lib/redux/types";
import type { Settings } from "lib/redux/settingsSlice";
import { TEMPLATE_META } from "lib/templates";

const TEMPLATES = TEMPLATE_META.map(({ id, name }) => ({ id, name }));

const ResumeControlBar = ({
  document: pdfDocument,
  baseFileName,
  scale,
  zoomLevel,
  onZoomChange,
  template,
  onTemplateChange,
  resume,
  settings,
  onMilestone,
}: {
  document: JSX.Element;
  baseFileName: string;
  scale: number;
  zoomLevel: number;
  onZoomChange: (percentage: number) => void;
  template: string;
  onTemplateChange: (templateId: string) => void;
  resume: Resume;
  settings: Settings;
  onMilestone?: () => void;
}) => {
  const [instance, update] = usePDF({ document: pdfDocument });
  const { play } = useSound();
  const lastZoomRef = useRef(zoomLevel);

  useEffect(() => {
    update();
  }, [update, pdfDocument]);

  const handleZoomSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    onZoomChange(value);
    if (Math.abs(value - lastZoomRef.current) >= 10) {
      lastZoomRef.current = value;
      void play("interaction.subtle");
    }
  };

  return (
    <div
      className="glass-panel relative z-30 mx-2 mt-2 flex min-w-0 max-w-full flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[12px] px-2.5 py-1.5 md:mx-4 md:mt-3 md:px-4 md:py-2"
      style={{ color: "var(--fg)" }}
    >
      {/* Zoom Slider */}
      <div className="flex items-center gap-1.5 px-1">
        <button
          onClick={() => onZoomChange(Math.max(100, zoomLevel - 10))}
          className="builder-icon-btn flex h-9 w-9 items-center justify-center rounded-[6px] transition-colors hover:bg-white/[0.06]"
          aria-label="Zoom out"
        >
          <MinusIcon className="h-4 w-4" style={{ color: "var(--muted)" }} />
        </button>
        <input
          type="range"
          min="100"
          max="150"
          value={zoomLevel}
          onChange={handleZoomSliderChange}
          className="h-1 w-14 cursor-pointer appearance-none rounded-full sm:w-16 lg:w-20"
          style={{ backgroundColor: "rgba(255,255,255,0.12)", accentColor: "var(--accent)" }}
          aria-label="Zoom level"
        />
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(150, zoomLevel + 10))}
          className="builder-icon-btn flex h-9 w-9 items-center justify-center rounded-[6px] transition-colors hover:bg-white/[0.06]"
          aria-label="Zoom in"
        >
          <PlusIcon className="h-4 w-4" style={{ color: "var(--muted)" }} />
        </button>
        <span className="min-w-[2.5rem] text-center text-sm font-medium tabular-nums" style={{ color: "var(--fg)" }}>
          {zoomLevel}%
        </span>
      </div>

      {/* Quiet status note */}
      <span className="hidden items-center gap-1.5 xl:inline-flex" aria-hidden="true">
        <span
          className="builder-live-dot h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: "var(--fun-lime)" }}
        />
        <span className="text-[11px] font-medium tracking-wide" style={{ color: "var(--muted)" }}>
          Live preview
        </span>
      </span>

      {/* Template Dropdown + Export Button — same row on mobile */}
      <div className="flex w-full min-w-0 items-center justify-end gap-2 sm:w-auto sm:flex-none">
        <select
          value={template}
          onChange={(e) => {
            captureTemplateSelected({ template: e.target.value });
            onTemplateChange(e.target.value);
            void play("overlay.open");
          }}
          className="min-w-0 h-9 cursor-pointer rounded-[10px] border px-3.5 text-sm font-medium text-[var(--fg)] outline-none transition-colors hover:bg-[var(--bg)] focus-visible:border-[var(--accent)] w-full sm:w-auto"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--surface)" }}
          aria-label="Select template"
        >
          {TEMPLATES.map((tpl) => (
            <option key={tpl.id} value={tpl.id}>
              {tpl.name}
            </option>
          ))}
        </select>
        <ExportButton
          pdfUrl={instance.url}
          baseFileName={baseFileName}
          resume={resume}
          settings={settings}
          template={template}
          onMilestone={onMilestone}
        />
      </div>
    </div>
  );
};

/**
 * Load ResumeControlBar client side since it uses usePDF, which is a web specific API
 */
export const ResumeControlBarCSR = dynamic(
  () => Promise.resolve(ResumeControlBar),
  {
    ssr: false,
  }
);
