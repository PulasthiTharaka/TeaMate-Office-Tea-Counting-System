import { CUTOFF_HOUR } from "./constants.js";

const pad = (n) => String(n).padStart(2, "0");

/**
 * Local calendar date as YYYY-MM-DD, built from local date parts.
 * Never use toISOString() here: it is UTC, so in Sri Lanka (UTC+5:30)
 * anything before 5:30 AM would land on the previous day.
 */
export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "morning" before 1:00 PM local time, "afternoon" from 1:00 PM onwards. */
export function getActiveSession(date = new Date()) {
  return date.getHours() < CUTOFF_HOUR ? "morning" : "afternoon";
}

/**
 * Where a session stands relative to the 1:00 PM cutoff.
 * state: "open" | "closed" (morning after 1 PM) | "upcoming" (afternoon before 1 PM)
 */
export function cutoffInfo(session, now = new Date()) {
  const cutoff = new Date(now);
  cutoff.setHours(CUTOFF_HOUR, 0, 0, 0);

  if (session === "morning") {
    return now < cutoff ? { state: "open", msLeft: cutoff - now } : { state: "closed" };
  }
  return now >= cutoff ? { state: "open", allDay: true } : { state: "upcoming", msUntil: cutoff - now };
}

/** 7_380_000 → "2h 03m", 540_000 → "9m". Rounds up so "0m" only shows at the cutoff. */
export function formatDuration(ms) {
  const totalMin = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h ? `${h}h ${pad(m)}m` : `${m}m`;
}

function safeLocale(locale) {
  try {
    return locale && Intl.DateTimeFormat.supportedLocalesOf([locale]).length ? locale : undefined;
  } catch {
    return undefined;
  }
}

export function formatClock(ms, locale) {
  return new Date(ms).toLocaleTimeString(safeLocale(locale), { hour: "numeric", minute: "2-digit" });
}

export function formatDateLabel(ms, locale) {
  return new Date(ms).toLocaleDateString(safeLocale(locale), { weekday: "short", day: "numeric", month: "short" });
}
