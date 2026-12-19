/**
 * Client-side search and filters for order lists (employee My History, the
 * kitchen board and history, the admin's recent orders). Pure functions:
 * the screens keep the filter state and call filterOrders().
 *
 *   status: "all" | "pending" | "served" (awaiting confirmation) | "received"
 *   type:   "all" | "staff" (the person's own items) | "guest"
 *   range:  "today" | "7" | "30" | "all"   (relative to `today`, YYYY-MM-DD)
 *           | "custom": fromDate / toDate (YYYY-MM-DD, either may be empty)
 *   dept:   "all" | a department id
 *   q:      free text; every word must match the employee, a guest, an item
 *           (any language), the note, the order id, the department or who served it
 */
import { isReceived, isServed } from "./orders.js";

export const STATUS_FILTERS = ["all", "pending", "served", "received"];
export const TYPE_FILTERS = ["all", "staff", "guest"];
export const RANGE_FILTERS = ["today", "7", "30", "all", "custom"];

export const DEFAULT_FILTERS = { q: "", status: "all", type: "all", range: "all", dept: "all", fromDate: "", toDate: "" };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The [from, to] date keys (inclusive, "" = open) a filter selects. Order dates are
 * local calendar days (localDateKey, so 11:50 PM and 12:05 AM land on the right day)
 * and compare as plain strings. A reversed custom range is swapped.
 */
export function dateBounds(filters, today) {
  if (filters.range === "custom") {
    let from = DATE_RE.test(filters.fromDate ?? "") ? filters.fromDate : "";
    let to = DATE_RE.test(filters.toDate ?? "") ? filters.toDate : "";
    if (from && to && from > to) [from, to] = [to, from];
    return [from, to];
  }
  return [today ? rangeFrom(filters.range, today) : "", ""];
}

/** "pending" | "served" | "received" */
export const orderStatus = (o) => (isReceived(o) ? "received" : isServed(o) ? "served" : "pending");

/** Which types an order holds: a v4.2 bundle can hold both. */
export function orderTypes(o) {
  const types = new Set();
  for (const it of o.items) types.add(it.isGuest ? "guest" : "staff");
  return types;
}

/** First date (YYYY-MM-DD) a range includes, or "" for "all". */
export function rangeFrom(range, today) {
  if (range === "today") return today;
  const days = { 7: 6, 30: 29 }[range];
  if (days === undefined) return "";
  const [y, m, d] = today.split("-").map(Number);
  const dt = new Date(y, m - 1, d - days);
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

const fold = (s) => String(s ?? "").toLocaleLowerCase().normalize("NFC");

/** Everything a search can match in one order. */
function haystack(o, { deptName, userName }) {
  const parts = [o.userName, o.note, o.id, o.dept, deptName?.(o.dept), o.servedBy && userName?.(o.servedBy)];
  for (const it of o.items) {
    if (it.isGuest) parts.push(it.guestName);
    parts.push(it.snap.en, it.snap.si, it.snap.ta);
    if (it.snap.sugar) parts.push(it.snap.sugar.en, it.snap.sugar.si, it.snap.sugar.ta);
    for (const x of it.snap.extras) parts.push(x.en, x.si, x.ta);
  }
  return fold(parts.filter(Boolean).join(" \u0001 "));
}

export function matchesText(o, q, lookups = {}) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = haystack(o, lookups);
  return words.every((w) => hay.includes(w));
}

/**
 * Applies the filters. lookups: { deptName(id), userName(uid) } so a search can
 * match a department's or a tea maker's name.
 */
export function filterOrders(orders, filters = {}, { today, ...lookups } = {}) {
  const f = { ...DEFAULT_FILTERS, ...filters };
  const [from, to] = dateBounds(f, today);
  return (orders ?? []).filter(
    (o) =>
      (f.status === "all" || orderStatus(o) === f.status) &&
      (f.type === "all" || orderTypes(o).has(f.type)) &&
      (f.dept === "all" || o.dept === f.dept) &&
      (!from || o.date >= from) &&
      (!to || o.date <= to) &&
      matchesText(o, f.q, lookups)
  );
}

/** True when any filter differs from its default (shows "Clear filters"). */
export function filtersActive(filters, defaults = DEFAULT_FILTERS) {
  return Object.keys(defaults).some((k) => k in filters && filters[k] !== defaults[k]);
}
