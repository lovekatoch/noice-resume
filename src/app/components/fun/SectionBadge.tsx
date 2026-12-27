import type { ReactNode } from "react";

interface SectionBadgeProps {
  /** Fill colour for the sticker tile. */
  color: string;
  children: ReactNode;
  className?: string;
}

/**
 * Small tilted sticker tile used beside builder section headings.
 * Matches the coloured step icons on the landing page.
 */
export function SectionBadge({
  color,
  children,
  className = "",
}: SectionBadgeProps) {
  return (
    <span
      className={`section-badge flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-[#15130C] ${className}`.trim()}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}
