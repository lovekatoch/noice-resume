"use client";

import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type Ref,
} from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in milliseconds. */
  delay?: number;
  variant?: "up" | "fade" | "scale";
  as?: ElementType;
  style?: CSSProperties;
  id?: string;
}

/**
 * Fades and lifts children into view once they enter the viewport.
 * Falls back to immediately visible when motion is reduced.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  as = "div",
  style,
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return createElement(
    as,
    {
      id,
      ref: ref as Ref<HTMLElement>,
      className: `reveal ${visible ? "is-visible" : ""} ${className}`.trim(),
      "data-variant": variant,
      style: {
        ...style,
        "--reveal-delay": `${delay}ms`,
      } as CSSProperties,
    },
    children
  );
}
