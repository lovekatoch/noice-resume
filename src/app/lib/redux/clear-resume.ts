import { initialResumeState } from "lib/redux/resumeSlice";
import { initialSettings } from "lib/redux/settingsSlice";
import { initialUserState } from "lib/redux/userSlice";

/**
 * Reset the saved resume to an empty, initial state and reload.
 * Keeps a saved state entry so the first-run sample content is not re-applied.
 */
export function clearResumeStateAndReload() {
  try {
    sessionStorage.removeItem("noiceresume_jd_text");
    sessionStorage.removeItem("noiceresume_jobmatch_analysis");
  } catch {
    // ignore storage errors
  }
  try {
    localStorage.setItem(
      "open-resume-state",
      JSON.stringify({
        resume: structuredClone(initialResumeState),
        settings: structuredClone(initialSettings),
        user: structuredClone(initialUserState),
      })
    );
  } catch {
    return;
  }
  window.location.reload();
}
