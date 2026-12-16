/**
 * Device-local preferences. (The local-mode database lives under officemate.v4.*,
 * see services/backend.js.)
 */
export const LANG_KEY = "officemate.lang.v1"; // display language: en | si | ta | all
export const READY_SEEN_KEY = "officemate.readySeen.v1"; // last tea-ready banner dismissed here
export const ACTIVE_DEPT_KEY = "officemate.activeDept.v1"; // department a tea maker last worked in
/** TeaMate v3's menu on this device; local mode copies it into the first department created. */
export const MENU_KEY = "officemate.menu.v1";

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // private mode, quota or blocked storage: the app keeps working in memory
  }
}
