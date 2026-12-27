"use client";

import {
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
} from "react";

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Radial spotlight colour shown under the pointer. */
  color?: string;
  style?: CSSProperties;
}

/**
 * Card surface with a soft radial highlight that follows the cursor.
 * Only tracks fine pointers so touch devices keep their normal tap states.
 */
export function SpotlightCard({
  children,
  className = "",
  style,
  color = "rgba(255, 255, 255, 0.08)",
  onPointerMove,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty(
      "--spot-x",
      `${((event.clientX - rect.left) / rect.width) * 100}%`
    );
    el.style.setProperty(
      "--spot-y",
      `${((event.clientY - rect.top) / rect.height) * 100}%`
    );
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${className}`.trim()}
      style={{ ...style, "--spot-color": color } as CSSProperties}
      {...rest}
    >
      {children}
    </div>
  );
}
