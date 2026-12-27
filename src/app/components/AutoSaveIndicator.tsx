"use client";
import { useState, useEffect, useRef } from "react";
import { useAppSelector } from "lib/redux/hooks";
import { selectResume } from "lib/redux/resumeSlice";

export const AutoSaveIndicator = () => {
  // Moved to bottom-left so it never sits under the bottom-right actions menu
  const [show, setShow] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const resume = useAppSelector(selectResume);
  const prevResumeRef = useRef(JSON.stringify(resume));

  useEffect(() => {
    const serialized = JSON.stringify(resume);
    if (serialized !== prevResumeRef.current) {
      prevResumeRef.current = serialized;
      setShow(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setShow(false), 1500);
    }
  }, [resume]);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="glass-panel glass-strong fixed bottom-6 left-6 z-40 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-[590] motion-reduce:transition-none"
      style={{
        color: "var(--fg)",
        borderColor: "rgba(201,242,92,0.32)",
        opacity: show ? 1 : 0,
        transform: show ? "translateY(0)" : "translateY(8px)",
        transition:
          "opacity 220ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: "none",
      }}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: "var(--fun-lime)" }}
        aria-hidden="true"
      />
      Saved on this device
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--fun-lime)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m5 12.5 4.5 4.5L19 7" />
      </svg>
    </div>
  );
};
