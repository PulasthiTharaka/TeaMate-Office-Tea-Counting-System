import { SESSION_IDS, NAME_MAX, NOTE_MAX, ITEM_NAME_MAX, TONE_IDS } from "./constants.js";
import { DEFAULT_MENU, ICONS, findItem, labelOf } from "./menu.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
export const ORDER_STATUSES = ["pending", "served"];

/** v1 of the app had two coffee options; both map to the single Coffee option now. */
const LEGACY_DRINKS = { blackCoffee: "coffee", milkCoffee: "coffee" };

/** Lower-case, trimmed, single-spaced, and safe to use inside a Firestore document id. */
export function normalizeName(name) {
  return cleanName(name, Infinity).toLowerCase().replace(/\//g, "-");
}

/*
 * Invisible characters that would let two "identical-looking" names map to
 * different ids (zero-width space, BOM, control characters). ZWJ (U+200D) is
 * deliberately kept: Sinhala needs it for conjuncts such as ශ්‍රී.
 */
const INVISIBLE_RE = /[\u0000-\u001F\u007F-\u009F​⁠﻿]/g;

/** Slices by code point so an emoji is never cut in half (a lone surrogate breaks Firestore ids). */
const sliceChars = (s, max) => Array.from(s).slice(0, max).join("");

export function cleanName(name, max = NAME_MAX) {
  return sliceChars(String(name ?? "").replace(INVISIBLE_RE, "").trim().replace(/\s+/g, " "), max).trim();
}

/** A usable name has at least one letter or digit in any script (so not blank, emoji-only or punctuation-only). */
export function isValidName(name) {
  return /[\p{L}\p{N}]/u.test(cleanName(name));
}

/** One order per person per session per day, e.g. "2026-12-13_morning_pulasthi". */
export function orderKey(date, session, name) {
  return `${date}_${session}_${normalizeName(name)}`;
}

export function sessionKey(date, session) {
  return `${date}_${session}`;
}

export function guestDisplayName(hostName, guestName) {
  const host = cleanName(hostName);
  const guest = cleanName(guestName);
  return guest ? `${guest} (Guest of ${host})` : `Guest (by ${host})`;
}

export const isServed = (order) => order?.status === "served";

/* ------------------------------------------------------------------ */
/* Label snapshots                                                     */
/* Orders keep the names of what was ordered, so they still read       */
/* correctly after the kitchen renames or deletes a menu item.         */
/* ------------------------------------------------------------------ */

const clip = (s) => (typeof s === "string" ? s.trim().slice(0, ITEM_NAME_MAX) : "");

function cleanLabel(raw) {
  if (!raw || typeof raw !== "object" || !clip(raw.en)) return null;
  return { en: clip(raw.en), si: clip(raw.si), ta: clip(raw.ta) };
}

function snapDrink(raw, id) {
  const base = cleanLabel(raw) ?? labelOf(findItem(DEFAULT_MENU, "drinks", id)) ?? { en: id, si: "", ta: "" };
  const fallback = findItem(DEFAULT_MENU, "drinks", id);
  return {
    ...base,
    icon: ICONS[raw?.icon] ? raw.icon : fallback?.icon ?? "cup",
    tone: TONE_IDS.includes(raw?.tone) ? raw.tone : fallback?.tone ?? "amber",
  };
}

function snapSugar(raw, id) {
  if (!id) return null;
  const fallback = findItem(DEFAULT_MENU, "sugars", id);
  const base = cleanLabel(raw) ?? labelOf(fallback) ?? { en: id, si: "", ta: "" };
  const level = raw?.level ?? fallback?.level ?? 0;
  return { ...base, level: Math.min(3, Math.max(0, Number(level) || 0)) };
}

function snapSnack(raw, id) {
  if (!id || id === "none") return null;
  const fallback = findItem(DEFAULT_MENU, "snacks", id);
  const base = cleanLabel(raw) ?? labelOf(fallback) ?? { en: id, si: "", ta: "" };
  return { ...base, icon: ICONS[raw?.icon] ? raw.icon : fallback?.icon ?? "cookie" };
}

function snapExtras(rawList, ids) {
  const list = Array.isArray(rawList) ? rawList : [];
  return ids.map((id) => {
    const found = list.find((x) => x?.id === id);
    const label = cleanLabel(found) ?? labelOf(findItem(DEFAULT_MENU, "extras", id)) ?? { en: id, si: "", ta: "" };
    return { id, ...label };
  });
}

/**
 * Coerces anything that looks like an order (Firestore data, older
 * localStorage data, form input) into the current shape, or returns null.
 */
export function normalizeOrder(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = cleanName(raw.name, NAME_MAX * 2 + 20);
  const date = String(raw.date ?? "");
  const session = String(raw.session ?? "");
  if (!name || !DATE_RE.test(date) || !SESSION_IDS.includes(session)) return null;

  const drink = LEGACY_DRINKS[raw.drink] ?? raw.drink;
  if (!ID_RE.test(String(drink ?? ""))) return null;

  const sugar = ID_RE.test(String(raw.sugar ?? "")) ? raw.sugar : "";
  const snack = ID_RE.test(String(raw.snack ?? "")) ? raw.snack : "none";
  const extras = Array.isArray(raw.extras)
    ? [...new Set(raw.extras.filter((x) => ID_RE.test(String(x))))].slice(0, 10)
    : [];

  const status = ORDER_STATUSES.includes(raw.status) ? raw.status : raw.served || raw.done ? "served" : "pending";
  const createdAt = Number(raw.createdAt) || Date.now();
  const snap = raw.snap && typeof raw.snap === "object" ? raw.snap : {};

  return {
    id: orderKey(date, session, name),
    name,
    nameKey: normalizeName(name),
    date,
    session,
    drink,
    sugar,
    extras,
    note: typeof raw.note === "string" ? raw.note.trim().slice(0, NOTE_MAX) : "",
    snack,
    guestOf: raw.guestOf ? cleanName(raw.guestOf) : null,
    guestName: raw.guestName ? cleanName(raw.guestName) : "",
    status,
    servedAt: status === "served" ? Number(raw.servedAt) || null : null,
    createdAt,
    updatedAt: Number(raw.updatedAt) || createdAt,
    snap: {
      drink: snapDrink(snap.drink, drink),
      sugar: snapSugar(snap.sugar, sugar),
      snack: snapSnack(snap.snack, snack),
      extras: snapExtras(snap.extras, extras),
    },
  };
}

/** De-dupes by id, keeping the most recently updated copy. */
export function dedupeOrders(orders) {
  const byId = new Map();
  for (const raw of orders) {
    const o = normalizeOrder(raw);
    if (!o) continue;
    const prev = byId.get(o.id);
    if (!prev || o.updatedAt >= prev.updatedAt) byId.set(o.id, o);
  }
  return [...byId.values()];
}

export function sortOrders(orders) {
  return [...orders].sort((a, b) => Number(isServed(a)) - Number(isServed(b)) || a.createdAt - b.createdAt);
}

/**
 * Builds the order to save from the form selection and the live menu; keeps
 * createdAt when replacing an existing pending order.
 */
export function buildOrder({ date, session, hostName, isGuest, guestName, fields, existing, menu }) {
  const drink = findItem(menu, "drinks", fields.drink);
  if (!drink) return null;
  const sugar = fields.sugar ? findItem(menu, "sugars", fields.sugar) : null;
  const snack = fields.snack !== "none" ? findItem(menu, "snacks", fields.snack) : null;
  const extras = fields.extras.map((id) => findItem(menu, "extras", id)).filter(Boolean);

  const now = Date.now();
  return normalizeOrder({
    name: isGuest ? guestDisplayName(hostName, guestName) : cleanName(hostName),
    date,
    session,
    drink: drink.id,
    sugar: sugar?.id ?? "",
    extras: extras.map((x) => x.id),
    note: fields.note,
    snack: snack?.id ?? "none",
    guestOf: isGuest ? cleanName(hostName) : null,
    guestName: isGuest ? cleanName(guestName) : "",
    status: "pending",
    servedAt: null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    snap: {
      drink: { ...labelOf(drink), icon: drink.icon, tone: drink.tone },
      sugar: sugar ? { ...labelOf(sugar), level: sugar.level } : null,
      snack: snack ? { ...labelOf(snack), icon: snack.icon } : null,
      extras: extras.map((x) => ({ id: x.id, ...labelOf(x) })),
    },
  });
}

/** Orders that belong to a person: their own plus guests they ordered for. */
export function ordersFor(orders, personName) {
  const key = normalizeName(personName);
  if (!key) return [];
  return orders.filter((o) => o.nameKey === key || (o.guestOf && normalizeName(o.guestOf) === key));
}

/**
 * Groups pending orders by drink + sugar so the kitchen can make one batch per
 * group, and totals drinks and snacks. Ordering follows the kitchen's menu.
 */
export function summarize(orders, menu) {
  const pending = orders.filter((o) => !isServed(o));
  const indexIn = (cat, id) => {
    const i = (menu?.[cat] ?? []).findIndex((x) => x.id === id);
    return i === -1 ? 999 : i;
  };

  const groups = new Map();
  const drinkTotals = new Map();
  const snackTotals = new Map();

  // Show every in-stock drink in the totals strip, even at zero.
  for (const d of menu?.drinks ?? []) {
    if (d.active) drinkTotals.set(d.id, { id: d.id, label: d, icon: d.icon, tone: d.tone, count: 0 });
  }

  for (const o of pending) {
    const key = `${o.drink}|${o.sugar}`;
    const g = groups.get(key) ?? {
      key,
      drink: o.drink,
      sugar: o.sugar,
      drinkSnap: o.snap.drink,
      sugarSnap: o.snap.sugar,
      count: 0,
      extras: new Map(),
      notes: 0,
    };
    g.count += 1;
    for (const x of o.snap.extras) {
      const e = g.extras.get(x.id) ?? { label: x, count: 0 };
      e.count += 1;
      g.extras.set(x.id, e);
    }
    if (o.note) g.notes += 1;
    groups.set(key, g);

    const dt = drinkTotals.get(o.drink) ?? { id: o.drink, label: o.snap.drink, icon: o.snap.drink.icon, tone: o.snap.drink.tone, count: 0 };
    dt.count += 1;
    drinkTotals.set(o.drink, dt);

    if (o.snap.snack) {
      const st = snackTotals.get(o.snack) ?? { id: o.snack, label: o.snap.snack, icon: o.snap.snack.icon, count: 0 };
      st.count += 1;
      snackTotals.set(o.snack, st);
    }
  }

  const batches = [...groups.values()]
    .map((g) => ({ ...g, extras: [...g.extras.entries()].map(([id, e]) => ({ id, ...e })) }))
    .sort(
      (a, b) =>
        indexIn("drinks", a.drink) - indexIn("drinks", b.drink) || indexIn("sugars", a.sugar) - indexIn("sugars", b.sugar)
    );

  return {
    batches,
    drinkTotals: [...drinkTotals.values()].sort((a, b) => indexIn("drinks", a.id) - indexIn("drinks", b.id)),
    snackTotals: [...snackTotals.values()].sort((a, b) => indexIn("snacks", a.id) - indexIn("snacks", b.id)),
    pendingCount: pending.length,
    servedCount: orders.length - pending.length,
    total: orders.length,
  };
}
