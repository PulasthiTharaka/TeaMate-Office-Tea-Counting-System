/** localStorage keys. The first two are shared with v1 of the app and must not change. */
export const ORDERS_KEY = "officemate.orders.v1"; // order cache / local-mode store
export const NAMES_KEY = "officemate.names.v1"; // device-local recent names
export const META_KEY = "officemate.meta.v1"; // local-mode session flags (tea-ready)
export const READY_SEEN_KEY = "officemate.readySeen.v1"; // last tea-ready banner dismissed here
export const MENU_KEY = "officemate.menu.v1"; // menu cache / local-mode menu store
export const LANG_KEY = "officemate.lang.v1"; // display language: en | si | ta | all

const MAX_RECENT_NAMES = 12;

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

export function loadRecentNames() {
  const names = loadJSON(NAMES_KEY, []);
  return Array.isArray(names) ? names.filter((n) => typeof n === "string" && n.trim()).slice(0, MAX_RECENT_NAMES) : [];
}

/** Moves `name` to the front of the recent list (case-insensitive de-dupe) and saves it. */
export function rememberName(names, name) {
  const clean = name.trim().replace(/\s+/g, " ");
  if (!clean) return names;
  const next = [clean, ...names.filter((n) => n.toLowerCase() !== clean.toLowerCase())].slice(0, MAX_RECENT_NAMES);
  saveJSON(NAMES_KEY, next);
  return next;
}

export function forgetName(names, name) {
  const next = names.filter((n) => n !== name);
  saveJSON(NAMES_KEY, next);
  return next;
}
