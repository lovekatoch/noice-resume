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
      className="fixed bottom-6 left-6 z-40 rounded-lg px-3 py-1.5 text-sm font-medium shadow-lg"
      style={{
        backgroundColor: "var(--surface)",
        color: "#15803D",
        border: "1px solid var(--border)",
        opacity: show ? 1 : 0,
        transition: "opacity 200ms ease",
        pointerEvents: "none",
      }}
    >
      Saved ✓
    </div>
  );
};
