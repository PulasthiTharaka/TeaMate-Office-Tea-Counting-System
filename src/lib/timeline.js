/**
 * Order timeline (v4.5): when a group was placed, served and confirmed, and how
 * long each step took. Timestamps are epoch ms written by different devices, so
 * missing, legacy or clock-skewed values are treated as unknown rather than
 * shown as nonsense (a small skew of up to a minute counts as "< 1 min").
 */
import { isReceived, isServed } from "./orders.js";

const MIN = 60_000;
const SKEW = MIN;

const valid = (t) => (Number.isFinite(t) && t > 0 ? t : null);

/** Elapsed ms from start to end, or null when either is unknown or end is clearly before start. */
export function elapsedMs(start, end) {
  const a = valid(start);
  const b = valid(end);
  if (a === null || b === null || b < a - SKEW) return null;
  return Math.max(0, b - a);
}

const UNITS = {
  en: { lt: "< 1 min", min: "min", hr: "hr" },
  si: { lt: "< මිනි. 1", min: "මිනි.", hr: "පැය" },
  ta: { lt: "< 1 நிமி.", min: "நிமி.", hr: "மணி" },
};

/**
 * Formats a duration in ms: "< 1 min", "4 min", "1 hr 12 min", "2 hr".
 * Minutes are rounded down, so "4 min" means at least four whole minutes. null → "".
 */
export function formatElapsed(ms, lang = "en") {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) return "";
  const u = UNITS[lang] ?? UNITS.en;
  const total = Math.floor(ms / MIN);
  if (total < 1) return u.lt;
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} ${u.min}`;
  return m ? `${h} ${u.hr} ${m} ${u.min}` : `${h} ${u.hr}`;
}

/** Shortcut: formatElapsed(elapsedMs(start, end), lang). */
export const formatDuration = (start, end, lang) => formatElapsed(elapsedMs(start, end), lang);

/**
 * { placedAt, servedAt, receivedAt, serveMs, confirmMs, totalMs }.
 * Later steps only count while the order is in that state, so Undo (back to
 * pending, servedAt and receivedAt cleared) drops them straight away.
 */
export function orderTimeline(o) {
  const placedAt = valid(o.createdAt);
  const servedAt = isServed(o) ? valid(o.servedAt) : null;
  const receivedAt = isReceived(o) ? valid(o.receivedAt) : null;
  return {
    placedAt,
    servedAt,
    receivedAt,
    serveMs: elapsedMs(placedAt, servedAt),
    confirmMs: elapsedMs(servedAt, receivedAt),
    totalMs: receivedAt ? elapsedMs(placedAt, receivedAt) : null,
  };
}

/** Average placed → served time (ms) over the served orders that have both times, or null. */
export function averageServeMs(orders) {
  const times = (orders ?? []).map((o) => orderTimeline(o).serveMs).filter((ms) => ms !== null);
  return times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
}
