/**
 * Orders (v4.3): one order = the items one person ordered for ONE group in a
 * department, date and session: for themself ("me") or for one guest. Each
 * item also says who it is for (isGuest, optional guestName). "1× Milk Tea for
 * me + drinks for Kamal and Mr. Silva" is saved as three orders, so the tea
 * maker serves, and the employee confirms, each group on its own.
 * (v4.2 saved such a bundle as one order; those still read and display fine.)
 *
 *   { id, dept, uid, userName, date, session, guestName: "" (legacy),
 *     items: [{ key, kind: "drink" | "snack", id, qty, sugar, extras, isGuest, guestName, snap }],
 *     note, status: "pending" | "served", servedAt, servedBy,
 *     receivedAt, confirmedBy,   // set when the employee taps "Confirm Received"
 *     createdAt, updatedAt }
 *
 * Orders saved before v4.2 carried one order-level guestName; normalizeOrder
 * moves it onto every item of that order.
 *
 * Items keep a snapshot of their names and icons, so an order still reads
 * correctly after the tea maker renames or deletes a menu item.
 */
import { SESSION_IDS, NAME_MAX, NOTE_MAX, ITEM_NAME_MAX, TONE_IDS, QTY_MAX, ITEMS_MAX } from "./constants.js";
import { ICONS, activeItems, findItem, labelOf } from "./menu.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
export const ORDER_STATUSES = ["pending", "served"];
export const ITEM_KINDS = ["drink", "snack"];

/*
 * Invisible characters that would let two "identical-looking" names differ
 * (zero-width space, BOM, control characters). ZWJ (U+200D) is deliberately
 * kept: Sinhala needs it for conjuncts such as ශ්‍රී.
 */
const INVISIBLE_RE = /[\u0000-\u001F\u007F-\u009F​⁠﻿]/g;

/** Slices by code point so an emoji is never cut in half. */
const sliceChars = (s, max) => Array.from(s).slice(0, max).join("");

export function cleanName(name, max = NAME_MAX) {
  return sliceChars(String(name ?? "").replace(INVISIBLE_RE, "").trim().replace(/\s+/g, " "), max).trim();
}

/** A usable name has at least one letter or digit in any script. */
export function isValidName(name) {
  return /[\p{L}\p{N}]/u.test(cleanName(name));
}

export const clampQty = (n) => Math.min(QTY_MAX, Math.max(1, Math.round(Number(n) || 1)));

export const isServed = (order) => order?.status === "served";
/** Served and confirmed by the employee ("Received ✓"). */
export const isReceived = (order) => isServed(order) && Boolean(order?.receivedAt);

export const sessionKey = (date, session) => `${date}_${session}`;

/** Unique per order: several orders per person per session are allowed (e.g. after one is served). */
export function newOrderId(date, session, uid) {
  return `${date}_${session}_${uid}_${Math.random().toString(36).slice(2, 10).padEnd(6, "0")}`;
}

/** "me", or "guest:<lowercase name>" ("guest:" for an unnamed guest). */
export const groupKeyOf = (item) => (item.isGuest ? `guest:${String(item.guestName ?? "").toLowerCase()}` : "me");

/** The group an order is for, or "mixed" for a v4.2 bundle holding several groups. */
export function orderGroupKey(order) {
  const keys = new Set((order?.items ?? []).map(groupKeyOf));
  return keys.size === 1 ? [...keys][0] : "mixed";
}

/**
 * Splits an order's items by who they are for: the person first, then each
 * guest (by name, in the order they were added). Unnamed guests share one group.
 *   [{ key: "me" | "guest:<name>", isGuest, guestName, items }]
 */
export function groupItems(order) {
  const groups = new Map();
  for (const it of order?.items ?? []) {
    const key = groupKeyOf(it);
    const g = groups.get(key) ?? { key, isGuest: it.isGuest, guestName: it.isGuest ? it.guestName : "", items: [] };
    g.items.push(it);
    groups.set(key, g);
  }
  return [...groups.values()].sort((a, b) => Number(a.isGuest) - Number(b.isGuest));
}

/** Stable order for one person's groups: their own first, then guests by time placed, then name. */
export function byGroupOrder(a, b) {
  const ka = orderGroupKey(a);
  const kb = orderGroupKey(b);
  return Number(ka !== "me") - Number(kb !== "me") || a.createdAt - b.createdAt || ka.localeCompare(kb);
}

/** Cups (drink quantities) for the person vs. their guests: { staff, guests }. */
export function cupSplit(orders) {
  let staff = 0;
  let guests = 0;
  for (const o of orders) {
    for (const it of o.items) {
      if (it.kind !== "drink") continue;
      if (it.isGuest) guests += it.qty;
      else staff += it.qty;
    }
  }
  return { staff, guests };
}

/** Total number of cups and snacks in an order. */
export const itemCount = (order) => (order?.items ?? []).reduce((n, i) => n + i.qty, 0);

/* ------------------------------------------------------------------ */
/* Snapshots                                                           */
/* ------------------------------------------------------------------ */

const clip = (s) => (typeof s === "string" ? s.trim().slice(0, ITEM_NAME_MAX) : "");

function cleanLabel(raw) {
  if (!raw || typeof raw !== "object" || !clip(raw.en)) return null;
  return { en: clip(raw.en), si: clip(raw.si), ta: clip(raw.ta) };
}

function snapOf(raw, kind, id) {
  const label = cleanLabel(raw) ?? { en: id, si: "", ta: "" };
  const fallbackIcon = kind === "drink" ? "cup" : "cookie";
  const snap = { ...label, icon: ICONS[raw?.icon] ? raw.icon : fallbackIcon };
  if (kind === "drink") snap.tone = TONE_IDS.includes(raw?.tone) ? raw.tone : "amber";
  return snap;
}

function sugarSnapOf(raw, id) {
  if (!id) return null;
  const label = cleanLabel(raw) ?? { en: id, si: "", ta: "" };
  return { ...label, level: Math.min(3, Math.max(0, Number(raw?.level) || 0)) };
}

function extrasSnapOf(rawList, ids) {
  const list = Array.isArray(rawList) ? rawList : [];
  return ids.map((id) => {
    const found = list.find((x) => x?.id === id);
    return { id, ...(cleanLabel(found) ?? { en: id, si: "", ta: "" }) };
  });
}

/**
 * "drink|milkTea|less|ginger,strong|me": items with the same signature are
 * merged into one line. Who it is for is part of it, so a guest's tea never
 * merges into the person's own.
 */
export function itemSignature(item) {
  const who = item.isGuest ? `guest:${String(item.guestName ?? "").toLowerCase()}` : "me";
  return [item.kind, item.id, item.sugar ?? "", [...(item.extras ?? [])].sort().join(","), who].join("|");
}

/** legacyGuest: the order-level guestName of an order saved before v4.2. */
export function normalizeItem(raw, legacyGuest = "") {
  if (!raw || typeof raw !== "object") return null;
  const kind = ITEM_KINDS.includes(raw.kind) ? raw.kind : null;
  if (!kind || !ID_RE.test(String(raw.id ?? ""))) return null;
  const sugar = kind === "drink" && ID_RE.test(String(raw.sugar ?? "")) ? raw.sugar : "";
  const extras =
    kind === "drink" && Array.isArray(raw.extras) ? [...new Set(raw.extras.filter((x) => ID_RE.test(String(x))))].slice(0, 10) : [];
  const snap = raw.snap && typeof raw.snap === "object" ? raw.snap : {};
  const isGuest = typeof raw.isGuest === "boolean" ? raw.isGuest : Boolean(legacyGuest);
  const item = {
    key: "",
    kind,
    id: String(raw.id),
    qty: clampQty(raw.qty),
    sugar,
    extras,
    isGuest,
    guestName: isGuest ? cleanName(typeof raw.isGuest === "boolean" ? raw.guestName : legacyGuest) : "",
    snap: {
      ...snapOf(snap, kind, raw.id),
      sugar: kind === "drink" ? sugarSnapOf(snap.sugar, sugar) : null,
      extras: kind === "drink" ? extrasSnapOf(snap.extras, extras) : [],
    },
  };
  item.key = itemSignature(item);
  return item;
}

/** Normalises and merges duplicate lines (same drink + sugar + extras), keeping the list order. */
export function normalizeItems(list, legacyGuest = "") {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const item = normalizeItem(raw, legacyGuest);
    if (!item) continue;
    const same = out.find((i) => i.key === item.key);
    if (same) same.qty = clampQty(same.qty + item.qty);
    else if (out.length < ITEMS_MAX) out.push(item);
  }
  return out;
}

/**
 * Coerces anything that looks like an order (Firestore data, local data,
 * form input) into the current shape, or returns null.
 */
export function normalizeOrder(raw) {
  if (!raw || typeof raw !== "object") return null;
  const date = String(raw.date ?? "");
  const session = String(raw.session ?? "");
  if (!DATE_RE.test(date) || !SESSION_IDS.includes(session)) return null;
  if (!raw.id || !raw.uid || !raw.dept) return null;
  const userName = cleanName(raw.userName);
  const items = normalizeItems(raw.items, cleanName(raw.guestName));
  if (!userName || items.length === 0) return null;

  const status = ORDER_STATUSES.includes(raw.status) ? raw.status : "pending";
  const createdAt = Number(raw.createdAt) || Date.now();
  const receivedAt = status === "served" ? Number(raw.receivedAt) || null : null;
  const servedBy = status === "served" && typeof raw.servedBy === "string" ? raw.servedBy : null;
  return {
    id: String(raw.id),
    dept: String(raw.dept),
    uid: String(raw.uid),
    userName,
    date,
    session,
    guestName: "", // moved onto the items (see normalizeItem)
    items,
    note: typeof raw.note === "string" ? raw.note.trim().slice(0, NOTE_MAX) : "",
    status,
    servedAt: status === "served" ? Number(raw.servedAt) || null : null,
    servedBy,
    receivedAt,
    confirmedBy: receivedAt && typeof raw.confirmedBy === "string" ? raw.confirmedBy : null,
    createdAt,
    updatedAt: Number(raw.updatedAt) || createdAt,
  };
}

/** The Firestore / storage document for an order (exactly the fields firestore.rules allows). */
export function orderDoc(o) {
  return {
    id: o.id,
    dept: o.dept,
    uid: o.uid,
    userName: o.userName,
    date: o.date,
    session: o.session,
    guestName: o.guestName,
    items: o.items.map(({ kind, id, qty, sugar, extras, isGuest, guestName, snap }) => ({ kind, id, qty, sugar, extras, isGuest, guestName, snap })),
    note: o.note,
    status: o.status,
    servedAt: o.servedAt,
    servedBy: o.servedBy ?? null,
    receivedAt: o.receivedAt ?? null,
    confirmedBy: o.confirmedBy ?? null,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

export function dedupeOrders(list) {
  const byId = new Map();
  for (const raw of list) {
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

/* ------------------------------------------------------------------ */
/* Building orders from the menu                                       */
/* ------------------------------------------------------------------ */

/** A tray line for a drink, or null if the drink isn't on the menu. */
export function makeDrinkItem(menu, { drink, sugar, extras = [], qty = 1, isGuest = false, guestName = "" }) {
  const d = findItem(menu, "drinks", drink);
  if (!d) return null;
  const s = sugar ? findItem(menu, "sugars", sugar) : null;
  const xs = extras.map((id) => findItem(menu, "extras", id)).filter(Boolean);
  return normalizeItem({
    kind: "drink",
    id: d.id,
    qty,
    isGuest,
    guestName,
    sugar: s?.id ?? "",
    extras: xs.map((x) => x.id),
    snap: {
      ...labelOf(d),
      icon: d.icon,
      tone: d.tone,
      sugar: s ? { ...labelOf(s), level: s.level } : null,
      extras: xs.map((x) => ({ id: x.id, ...labelOf(x) })),
    },
  });
}

export function makeSnackItem(menu, { snack, qty = 1, isGuest = false, guestName = "" }) {
  const s = findItem(menu, "snacks", snack);
  if (!s) return null;
  return normalizeItem({ kind: "snack", id: s.id, qty, isGuest, guestName, snap: { ...labelOf(s), icon: s.icon } });
}

/** Adds a line to the tray, merging with an identical line. */
export function addItem(items, item) {
  if (!item) return items;
  const same = items.find((i) => i.key === item.key);
  if (same) return items.map((i) => (i === same ? { ...i, qty: clampQty(i.qty + item.qty) } : i));
  if (items.length >= ITEMS_MAX) return items;
  return [...items, item];
}

export const setItemQty = (items, key, qty) => items.map((i) => (i.key === key ? { ...i, qty: clampQty(qty) } : i));
export const removeItem = (items, key) => items.filter((i) => i.key !== key);

/** The order to save from the tray. Keeps id and createdAt when editing a pending order. */
export function buildOrder({ dept, user, date, session, items, note = "", existing = null }) {
  const now = Date.now();
  return normalizeOrder({
    id: existing?.id ?? newOrderId(date, session, user.uid),
    dept,
    uid: user.uid,
    userName: cleanName(user.displayName),
    date,
    session,
    items,
    note,
    status: "pending",
    servedAt: null,
    servedBy: null,
    receivedAt: null,
    confirmedBy: null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  });
}

/**
 * What "Send Order" / "Update Order" writes. The tray is split by group (me,
 * each guest); each group's items go to that group's pending order this
 * session (added to it), or to a new order. When editing, the edited order
 * keeps its id for its own group and is replaced by the tray's items for that
 * group (or cancelled if none are left). The note goes with the first group.
 *   -> { saves: [order], cancels: [order] }, or null if an item is invalid
 */
export function planSend({ dept, user, date, session, items, note = "", sessionOrders = [], editing = null }) {
  const byGroup = new Map();
  for (const it of items) {
    const k = groupKeyOf(it);
    byGroup.set(k, [...(byGroup.get(k) ?? []), it]);
  }
  const editKeys = new Set((editing?.items ?? []).map(groupKeyOf));
  const editKey = [...byGroup.keys()].find((k) => editKeys.has(k)) ?? null;
  const saves = [];
  let first = true;
  for (const [k, list] of byGroup) {
    let order;
    if (k === editKey) {
      order = buildOrder({ dept, user, date, session, items: list, note: note.trim(), existing: editing });
    } else {
      const pending = sessionOrders.find((o) => o.id !== editing?.id && !isServed(o) && orderGroupKey(o) === k) ?? null;
      const merged = pending ? list.reduce((acc, it) => addItem(acc, it), pending.items) : list;
      const n = (first && note.trim()) || pending?.note || "";
      order = buildOrder({ dept, user, date, session, items: merged, note: n, existing: pending });
    }
    if (!order) return null;
    saves.push(order);
    first = false;
  }
  return { saves, cancels: editing && !editKey ? [editing] : [] };
}

/**
 * "Reorder same": maps a past order's items onto today's menu. Items that are
 * no longer offered are skipped; a sugar level that no longer exists falls
 * back to the first one on the menu.
 */
export function reorderItems(order, menu) {
  let items = [];
  const skipped = [];
  for (const it of order.items) {
    if (it.kind === "drink") {
      if (!activeItems(menu, "drinks").some((d) => d.id === it.id)) {
        skipped.push(it);
        continue;
      }
      const sugars = activeItems(menu, "sugars");
      const sugar = sugars.some((s) => s.id === it.sugar) ? it.sugar : sugars[0]?.id ?? "";
      const extras = it.extras.filter((id) => activeItems(menu, "extras").some((x) => x.id === id));
      const next = makeDrinkItem(menu, { drink: it.id, sugar, extras, qty: it.qty, isGuest: it.isGuest, guestName: it.guestName });
      items = addItem(items, next);
    } else {
      if (!activeItems(menu, "snacks").some((s) => s.id === it.id)) {
        skipped.push(it);
        continue;
      }
      const next = makeSnackItem(menu, { snack: it.id, qty: it.qty, isGuest: it.isGuest, guestName: it.guestName });
      items = addItem(items, next);
    }
  }
  return { items, skipped };
}

/* ------------------------------------------------------------------ */
/* Kitchen batch summary (quantities, pending orders only)             */
/* ------------------------------------------------------------------ */

/**
 * Groups pending drinks by drink + sugar so the tea maker brews one batch per
 * group, and sums quantities: two orders of "2× Milk Tea" make "4× Milk Tea".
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

  for (const d of menu?.drinks ?? []) {
    if (d.active) drinkTotals.set(d.id, { id: d.id, label: d, icon: d.icon, tone: d.tone, count: 0 });
  }

  let cups = 0;
  let snacks = 0;
  for (const o of pending) {
    for (const it of o.items) {
      if (it.kind === "drink") {
        cups += it.qty;
        const key = `${it.id}|${it.sugar}`;
        const g = groups.get(key) ?? {
          key,
          drink: it.id,
          sugar: it.sugar,
          drinkSnap: it.snap,
          sugarSnap: it.snap.sugar,
          count: 0,
          extras: new Map(),
          notes: 0,
        };
        g.count += it.qty;
        for (const x of it.snap.extras) {
          const e = g.extras.get(x.id) ?? { label: x, count: 0 };
          e.count += it.qty;
          g.extras.set(x.id, e);
        }
        groups.set(key, g);

        const dt = drinkTotals.get(it.id) ?? { id: it.id, label: it.snap, icon: it.snap.icon, tone: it.snap.tone, count: 0 };
        dt.count += it.qty;
        drinkTotals.set(it.id, dt);
      } else {
        snacks += it.qty;
        const st = snackTotals.get(it.id) ?? { id: it.id, label: it.snap, icon: it.snap.icon, count: 0 };
        st.count += it.qty;
        snackTotals.set(it.id, st);
      }
    }
    // A note belongs to the whole order: count it once, on the order's first drink batch.
    const first = o.items.find((i) => i.kind === "drink");
    if (o.note && first) groups.get(`${first.id}|${first.sugar}`).notes += 1;
  }

  const batches = [...groups.values()]
    .map((g) => ({ ...g, extras: [...g.extras.entries()].map(([id, e]) => ({ id, ...e })) }))
    .sort((a, b) => indexIn("drinks", a.drink) - indexIn("drinks", b.drink) || indexIn("sugars", a.sugar) - indexIn("sugars", b.sugar));

  const split = cupSplit(pending);
  return {
    batches,
    pendingStaffCups: split.staff,
    pendingGuestCups: split.guests,
    drinkTotals: [...drinkTotals.values()].sort((a, b) => indexIn("drinks", a.id) - indexIn("drinks", b.id)),
    snackTotals: [...snackTotals.values()].sort((a, b) => indexIn("snacks", a.id) - indexIn("snacks", b.id)),
    pendingCups: cups,
    pendingSnacks: snacks,
    pendingCount: pending.length,
    servedCount: orders.length - pending.length,
    receivedCount: orders.filter(isReceived).length,
    total: orders.length,
  };
}

/* ------------------------------------------------------------------ */
/* History and statistics                                              */
/* ------------------------------------------------------------------ */

/** People in the order they first ordered; each person's groups together (theirs first, then guests). */
function byPersonThenGroup(list) {
  const first = new Map();
  for (const o of list) first.set(o.uid, Math.min(first.get(o.uid) ?? Infinity, o.createdAt));
  return [...list].sort((a, b) => first.get(a.uid) - first.get(b.uid) || a.uid.localeCompare(b.uid) || byGroupOrder(a, b));
}

/** [{ date, sessions: [{ session, orders }] }], newest first; morning before evening within a day. */
export function groupHistory(orders) {
  const byDate = new Map();
  for (const o of orders) {
    const day = byDate.get(o.date) ?? new Map();
    const list = day.get(o.session) ?? [];
    list.push(o);
    day.set(o.session, list);
    byDate.set(o.date, day);
  }
  return [...byDate.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, day]) => ({
      date,
      sessions: SESSION_IDS.filter((s) => day.has(s)).map((session) => ({
        session,
        orders: byPersonThenGroup(day.get(session)),
      })),
    }));
}

/**
 * Consumption statistics for a set of orders (served and pending):
 * totals, per-department figures and the most popular drinks and snacks.
 */
export function orderStats(orders) {
  const byDept = new Map();
  const drinks = new Map();
  const snacks = new Map();
  const people = new Set();
  let cups = 0;
  let snackCount = 0;
  let served = 0;
  let received = 0;

  for (const o of orders) {
    people.add(o.uid);
    if (isServed(o)) served += 1;
    if (isReceived(o)) received += 1;
    const d = byDept.get(o.dept) ?? { dept: o.dept, orders: 0, cups: 0, snacks: 0, pending: 0 };
    d.orders += 1;
    if (!isServed(o)) d.pending += 1;
    for (const it of o.items) {
      const bucket = it.kind === "drink" ? drinks : snacks;
      const entry = bucket.get(it.id) ?? { id: it.id, label: it.snap, icon: it.snap.icon, tone: it.snap.tone, qty: 0 };
      entry.qty += it.qty;
      bucket.set(it.id, entry);
      if (it.kind === "drink") {
        cups += it.qty;
        d.cups += it.qty;
      } else {
        snackCount += it.qty;
        d.snacks += it.qty;
      }
    }
    byDept.set(o.dept, d);
  }

  const byQty = (a, b) => b.qty - a.qty || a.label.en.localeCompare(b.label.en);
  return {
    orders: orders.length,
    served,
    pending: orders.length - served,
    received,
    guestCups: cupSplit(orders).guests,
    cups,
    snackQty: snackCount,
    people: people.size,
    byDept: [...byDept.values()].sort((a, b) => b.cups - a.cups),
    drinks: [...drinks.values()].sort(byQty),
    snacks: [...snacks.values()].sort(byQty),
  };
}
