import { useEffect, useRef } from "react";

/**
 * Hook to autosize textarea height.
 *
 * The trick to resize is to first set its height to 0 and then set it back to scroll height.
 * Reference: https://stackoverflow.com/a/25621277/7699841
 *
 * NOTE: also listens for visibility changes because the form panel can be
 * hidden via `display: none` while another builder tab is active (e.g. JobMatch).
 * Programmatic updates received while hidden would otherwise be measured as 0px
 * and stay clipped when the user switches back.
 *
 * @example // Tailwind CSS
 * const textareaRef = useAutosizeTextareaHeight({ value });
 * <textarea ref={textareaRef} className="resize-none overflow-hidden"/>
 */
export const useAutosizeTextareaHeight = ({ value }: { value: string }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resizeHeight = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    // Elements in display:none ancestors cannot be measured.
    if (textarea.offsetParent === null) return;
    textarea.style.height = "0px";
    const scrollHeight = textarea.scrollHeight;
    textarea.style.height = `${scrollHeight}px`;
  };

  // Resize height when value changes
  useEffect(() => {
    resizeHeight();
  }, [value]);

  // Resize height when viewport resizes, or when the textarea becomes visible
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const handleResize = () => resizeHeight();
    window.addEventListener("resize", handleResize);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleResize)
        : null;
    resizeObserver?.observe(textarea);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              resizeHeight();
            }
          })
        : null;
    intersectionObserver?.observe(textarea);

    return () => {
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, []);

  return textareaRef;
};
