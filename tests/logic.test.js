// Logic tests for TeaMate's pure modules. Run with: npm test
// Times are checked in Sri Lanka time (UTC+5:30) regardless of the machine's zone.
process.env.TZ = "Asia/Colombo";

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cleanName,
  isValidName,
  normalizeOrder,
  buildOrder,
  makeDrinkItem,
  makeSnackItem,
  addItem,
  setItemQty,
  removeItem,
  summarize,
  reorderItems,
  groupHistory,
  orderStats,
  groupItems,
  groupKeyOf,
  orderGroupKey,
  planSend,
  cupSplit,
  isReceived,
  itemCount,
  orderDoc,
  dedupeOrders,
} from "../src/lib/orders.js";
import { normalizeMenu, cloneDefaultMenu, newItemId, DEFAULT_MENU } from "../src/lib/menu.js";
import { isValidUsername, normalizeUsername, normalizeProfile, normalizeDept, slugifyDept, deptsFor, accessBlock } from "../src/lib/users.js";
import { tr, sub } from "../src/lib/i18n.js";
import { localDateKey, getActiveSession, cutoffInfo, formatDuration } from "../src/lib/time.js";
import { QTY_MAX, ITEMS_MAX } from "../src/lib/constants.js";

const DATE = "2026-12-16";
const menu = cloneDefaultMenu();
const user = { uid: "u1", displayName: "Kasun Perera" };
const drink = (over = {}) => makeDrinkItem(menu, { drink: "milkTea", sugar: "normal", ...over });
const snack = (id = "wade", qty = 1) => makeSnackItem(menu, { snack: id, qty });
const order = (items, over = {}) => ({
  ...buildOrder({ dept: "it-dept", user, date: DATE, session: "morning", items, ...over }),
  ...(over.status ? { status: over.status } : {}),
});

/* ---------------- A. names, users, departments ---------------- */

test("blank, emoji-only, punctuation-only and invisible names are rejected", () => {
  for (const bad of ["", "   ", "☕", "😀😀", "​​", "...", "---", "\t"]) assert.equal(isValidName(bad), false, JSON.stringify(bad));
  for (const ok of ["Pulasthi", "පුලස්ති", "புலஸ்தி", "R2", "Nimal ☕"]) assert.equal(isValidName(ok), true, ok);
});

test("long emoji names are cut on character boundaries; Sinhala ZWJ is kept", () => {
  const name = cleanName("A" + "😀".repeat(60));
  assert.doesNotThrow(() => encodeURIComponent(name));
  assert.equal(Array.from(name).length, 40);
  assert.ok(cleanName("ශ්‍රී").includes("‍"));
});

test("usernames: case-insensitive, 3–24 safe characters", () => {
  assert.equal(normalizeUsername("  Kasun.P "), "kasun.p");
  for (const ok of ["kasun", "Kasun.P", "tm_it-2", "abc"]) assert.ok(isValidUsername(ok), ok);
  for (const bad of ["ab", "-kasun", "kasun perera", "kasun@x", "a".repeat(25), ""]) assert.ok(!isValidUsername(bad), bad);
});

test("profiles and departments are normalised", () => {
  const p = normalizeProfile({ uid: "u1", username: "Kasun", displayName: "  Kasun   Perera ", role: "root", departmentIds: ["it-dept", "BAD ID", "it-dept"] });
  assert.equal(p.role, "staff"); // unknown role falls back to the least privilege
  assert.equal(p.displayName, "Kasun Perera");
  assert.deepEqual(p.departmentIds, ["it-dept"]);
  assert.equal(slugifyDept("HR & Finance"), "hr-finance");
  assert.equal(normalizeDept({ id: "it-dept", name: "IT" }).name.en, "IT");
  assert.equal(normalizeDept({ id: "It Dept", name: "IT" }), null);
  const depts = [normalizeDept({ id: "a1", name: "A" }), normalizeDept({ id: "b1", name: "B" })];
  assert.equal(deptsFor({ role: "admin", departmentIds: [] }, depts).length, 2);
  assert.deepEqual(deptsFor({ role: "teamaker", departmentIds: ["b1"] }, depts).map((d) => d.id), ["b1"]);
});

test("account access: disabled, pending and rejected profiles are blocked", () => {
  const base = { uid: "u1", username: "kasun", displayName: "Kasun", role: "staff", departmentIds: ["it-dept"] };
  assert.equal(accessBlock(normalizeProfile({ ...base, active: true })), null);
  const off = normalizeProfile({ ...base, active: false, disabledAt: 123 });
  assert.equal(accessBlock(off), "disabled");
  assert.equal(off.disabledAt, 123);
  assert.equal(accessBlock(normalizeProfile({ ...base, role: "teamaker", active: false, approvalStatus: "pending" })), "pending");
  assert.equal(accessBlock(normalizeProfile({ ...base, role: "teamaker", active: false, approvalStatus: "rejected" })), "rejected");
  const legacy = normalizeProfile(base); // v4.0 profiles have neither field
  assert.equal(legacy.active, true);
  assert.equal(legacy.approvalStatus, "none");
  assert.equal(legacy.disabledAt, null);
  assert.equal(normalizeProfile({ ...base, approvalStatus: "hacked" }).approvalStatus, "none");
});

/* ---------------- B. multi-item orders with quantities ---------------- */

test("tray: identical lines merge, quantities clamp to 1–10, max 20 lines", () => {
  let items = addItem([], drink({ qty: 2 }));
  items = addItem(items, drink({ qty: 3 }));
  assert.equal(items.length, 1);
  assert.equal(items[0].qty, 5);
  items = addItem(items, drink({ sugar: "less" })); // different sugar: separate line
  items = addItem(items, drink({ extras: ["ginger"] })); // different extras: separate line
  items = addItem(items, snack("wade", 3));
  assert.equal(items.length, 4);
  items = setItemQty(items, items[0].key, 99);
  assert.equal(items[0].qty, QTY_MAX);
  items = setItemQty(items, items[0].key, 0);
  assert.equal(items[0].qty, 1);
  items = removeItem(items, items[1].key);
  assert.equal(items.length, 3);
  assert.equal(addItem(items, drink({ qty: 9 }))[0].qty, QTY_MAX);

  let many = [];
  for (let i = 0; i < 25; i++) many = addItem(many, makeDrinkItem({ ...menu, drinks: [...menu.drinks, { id: `d${i}`, en: `D${i}`, active: true }] }, { drink: `d${i}` }));
  assert.equal(many.length, ITEMS_MAX);
});

test("an order holds several drinks and snacks", () => {
  const o = order([drink({ qty: 1, sugar: "less" }), makeDrinkItem(menu, { drink: "coffee", sugar: "none" }), snack("wade", 2)]);
  assert.match(o.id, /^2026-12-16_morning_u1_[a-z0-9]{6,12}$/);
  assert.equal(o.items.length, 3);
  assert.equal(itemCount(o), 4);
  assert.equal(o.status, "pending");
  assert.ok(o.items.every((i) => i.isGuest === false && i.guestName === ""));
  assert.notEqual(order([drink()]).id, o.id);

  const edited = buildOrder({ dept: "it-dept", user, date: DATE, session: "morning", items: [snack()], existing: o });
  assert.equal(edited.id, o.id);
  assert.equal(edited.createdAt, o.createdAt);
  assert.equal(dedupeOrders([o, edited]).length, 1);
});

test("orders are validated and round-trip through their stored form", () => {
  const o = order([drink({ extras: ["ginger", "strong"] })]);
  const back = normalizeOrder(JSON.parse(JSON.stringify(orderDoc(o))));
  assert.deepEqual(back, o);
  assert.equal(normalizeOrder({ ...o, items: [] }), null);
  assert.equal(normalizeOrder({ ...o, session: "afternoon" }), null);
  assert.equal(normalizeOrder({ ...o, date: "16/12/2026" }), null);
  assert.equal(normalizeOrder({ ...o, items: [{ kind: "pizza", id: "x" }] }), null);
  assert.equal(makeDrinkItem(menu, { drink: "nope" }), null);
});

test("guest flags live on each item: 1× tea for me + 5 guest drinks stay separate", () => {
  let items = [];
  items = addItem(items, drink({ qty: 1 })); // me
  items = addItem(items, drink({ qty: 1, isGuest: true, guestName: "Kamal" })); // same drink, but a guest's: no merge
  items = addItem(items, drink({ qty: 2, isGuest: true, guestName: "Mr. Silva" }));
  items = addItem(items, makeDrinkItem(menu, { drink: "coffee", sugar: "none", qty: 1, isGuest: true, guestName: "Client" }));
  items = addItem(items, drink({ qty: 1, isGuest: true })); // unnamed guest
  const o = order(items);
  assert.equal(o.items.length, 5);
  assert.equal(o.items.filter((i) => !i.isGuest).length, 1);
  assert.equal(o.items[0].qty, 1); // personal tea untouched by the guests' identical tea

  const groups = groupItems(o);
  assert.deepEqual(groups.map((g) => [g.isGuest, g.guestName]), [[false, ""], [true, "Kamal"], [true, "Mr. Silva"], [true, "Client"], [true, ""]]);
  assert.deepEqual(cupSplit([o]), { staff: 1, guests: 5 });
  const s = summarize([o], menu);
  assert.equal(s.pendingCups, 6);
  assert.equal(s.pendingStaffCups, 1);
  assert.equal(s.pendingGuestCups, 5);

  // Stored and read back: the flags survive.
  const back = normalizeOrder(JSON.parse(JSON.stringify(orderDoc(o))));
  assert.deepEqual(groupItems(back).map((g) => g.items.length), [1, 1, 1, 1, 1]);
});

test("orders saved before v4.2 (order-level guestName) move the guest onto their items", () => {
  const legacy = { ...orderDoc(order([drink({ qty: 2 })])), guestName: "Mr. Silva" };
  for (const it of legacy.items) {
    delete it.isGuest;
    delete it.guestName;
  }
  delete legacy.receivedAt;
  delete legacy.confirmedBy;
  const o = normalizeOrder(legacy);
  assert.equal(o.guestName, "");
  assert.deepEqual([o.items[0].isGuest, o.items[0].guestName], [true, "Mr. Silva"]);
  assert.equal(o.receivedAt, null);
  const mine = normalizeOrder({ ...legacy, guestName: "" });
  assert.equal(mine.items[0].isGuest, false);
});

test("receipt confirmation: only a served order can be received", () => {
  const o = order([drink()]);
  assert.equal(isReceived(o), false);
  assert.equal(normalizeOrder({ ...o, receivedAt: 5, confirmedBy: "u1" }).receivedAt, null); // pending: ignored
  const served = normalizeOrder({ ...o, status: "served", servedAt: 4 });
  assert.equal(isReceived(served), false);
  const got = normalizeOrder({ ...o, status: "served", servedAt: 4, receivedAt: 5, confirmedBy: "u1" });
  assert.equal(isReceived(got), true);
  assert.equal(got.confirmedBy, "u1");
  assert.deepEqual(normalizeOrder(JSON.parse(JSON.stringify(orderDoc(got)))), got);
  assert.equal(orderStats([o, served, got]).received, 1);
});

test("per-group orders: me and each guest become separate orders, merged into that group's pending order", () => {
  const ctx = { dept: "it-dept", user, date: DATE, session: "morning" };
  const tray = [drink({ qty: 1 }), drink({ qty: 1, isGuest: true, guestName: "Kamal" }), makeDrinkItem(menu, { drink: "coffee", sugar: "none", isGuest: true, guestName: "Mr. Silva" })];
  const first = planSend({ ...ctx, items: tray, note: "hot please" });
  assert.equal(first.saves.length, 3);
  assert.deepEqual(first.saves.map(orderGroupKey), ["me", "guest:kamal", "guest:mr. silva"]);
  assert.equal(new Set(first.saves.map((o) => o.id)).size, 3);
  assert.deepEqual(first.saves.map((o) => o.note), ["hot please", "", ""]);

  // Serve only "me"; more for Kamal joins Kamal's pending order; more for me starts a new order.
  const [me, kamal, silva] = first.saves;
  const servedMe = { ...me, status: "served", servedAt: 5 };
  const second = planSend({ ...ctx, items: [drink({ qty: 2, isGuest: true, guestName: "kamal" }), snack("wade", 1)], sessionOrders: [servedMe, kamal, silva] });
  assert.equal(second.saves.length, 2);
  assert.equal(second.saves[0].id, kamal.id);
  assert.equal(second.saves[0].items[0].qty, 3);
  assert.notEqual(second.saves[1].id, me.id);

  // Editing Kamal's order and moving everything to "me": Kamal's order is cancelled.
  const moved = planSend({ ...ctx, items: [drink({ qty: 1 })], sessionOrders: [kamal, silva], editing: kamal });
  assert.deepEqual(moved.cancels.map((o) => o.id), [kamal.id]);
  assert.equal(groupKeyOf(moved.saves[0].items[0]), "me");
  // Editing keeps the id for its own group.
  const edited = planSend({ ...ctx, items: [drink({ qty: 4, isGuest: true, guestName: "Kamal" })], sessionOrders: [kamal, silva], editing: kamal });
  assert.deepEqual([edited.saves[0].id, edited.saves[0].items[0].qty, edited.cancels.length], [kamal.id, 4, 0]);

  // A v4.2 bundle (several groups in one order) reads as "mixed" and still splits by group on display.
  const bundle = order([drink(), drink({ isGuest: true, guestName: "Kamal" })]);
  assert.equal(orderGroupKey(bundle), "mixed");
  assert.equal(groupItems(bundle).length, 2);
  // Summary counts only pending groups: "me" served, the guests pending.
  const s = summarize([servedMe, kamal, silva], menu);
  assert.deepEqual([s.pendingCups, s.pendingStaffCups, s.pendingGuestCups, s.pendingCount], [2, 0, 2, 2]);
});

test("servedBy is kept only on served orders", () => {
  const o = order([drink()]);
  assert.equal(normalizeOrder({ ...o, servedBy: "tm1" }).servedBy, null);
  assert.equal(normalizeOrder({ ...o, status: "served", servedAt: 1, servedBy: "tm1" }).servedBy, "tm1");
});

/* ---------------- C. kitchen batch summary ---------------- */

test("batch summary sums quantities of pending orders, grouped by drink + sugar", () => {
  const list = [
    order([drink({ qty: 2, extras: ["ginger"] }), snack("wade", 3)]),
    order([drink({ qty: 1 }), makeDrinkItem(menu, { drink: "coffee", sugar: "less", qty: 2 }), snack("biscuit", 2)], { note: "hot" }),
    order([drink({ qty: 4, sugar: "none", isGuest: true, guestName: "Guest" })]),
    order([drink({ qty: 5 }), snack("wade", 10)], { status: "served" }), // served: must not count
  ];
  const s = summarize(list, menu);
  assert.equal(s.total, 4);
  assert.equal(s.pendingCount, 3);
  assert.equal(s.servedCount, 1);
  assert.equal(s.pendingCups, 9);
  assert.deepEqual([s.pendingStaffCups, s.pendingGuestCups], [5, 4]);
  assert.equal(s.pendingSnacks, 5);
  assert.deepEqual(Object.fromEntries(s.batches.map((b) => [b.key, b.count])), { "milkTea|normal": 3, "milkTea|none": 4, "coffee|less": 2 });
  assert.deepEqual(s.batches.map((b) => b.key), ["milkTea|normal", "milkTea|none", "coffee|less"]); // menu order
  assert.equal(s.batches[0].extras.find((x) => x.id === "ginger").count, 2); // by quantity
  assert.equal(s.batches[0].notes, 1);
  assert.deepEqual(Object.fromEntries(s.snackTotals.map((x) => [x.id, x.count])), { biscuit: 2, wade: 3 });
  assert.equal(s.drinkTotals.find((d) => d.id === "milkTea").count, 7);
});

test("orders keep their snapshot after the tea maker renames or deletes the item", () => {
  const custom = { ...menu, drinks: [...menu.drinks, { id: "ginger-tea-x1", en: "Ginger Tea", si: "ඉඟුරු තේ", ta: "இஞ்சி தேநீர்", icon: "flame", tone: "rose", active: true }] };
  const o = order([makeDrinkItem(custom, { drink: "ginger-tea-x1", qty: 2 })]);
  const deleted = { ...custom, drinks: custom.drinks.filter((d) => d.id !== "ginger-tea-x1") };
  const s = summarize([o], deleted);
  assert.equal(s.batches[0].drinkSnap.en, "Ginger Tea");
  assert.equal(s.drinkTotals.find((d) => d.id === "ginger-tea-x1").count, 2);
});

/* ---------------- D. history, reorder, statistics ---------------- */

test("reorder same: copies a past order onto today's menu, skipping what's gone", () => {
  const past = order([drink({ qty: 2, sugar: "less", extras: ["ginger"] }), makeDrinkItem(menu, { drink: "greenTea" }), snack("fishBun", 2)]);
  const today = normalizeMenu({
    ...menu,
    drinks: menu.drinks.map((d) => (d.id === "greenTea" ? { ...d, active: false } : d)),
    sugars: menu.sugars.filter((s) => s.id !== "less"),
    extras: [],
  });
  const { items, skipped } = reorderItems(past, today);
  assert.deepEqual(skipped.map((i) => i.id), ["greenTea"]);
  assert.equal(items.length, 2);
  assert.equal(items[0].qty, 2);
  assert.equal(items[0].sugar, "normal"); // "less" is gone: first sugar level instead
  assert.deepEqual(items[0].extras, []);
  assert.equal(items[1].id, "fishBun");
});

test("history groups by date (newest first) and session (morning before evening)", () => {
  const mk = (date, session) => ({ ...order([drink()]), date, session });
  const groups = groupHistory([mk("2026-12-14", "evening"), mk("2026-12-16", "evening"), mk("2026-12-16", "morning"), mk("2026-12-14", "evening")]);
  assert.deepEqual(groups.map((g) => g.date), ["2026-12-16", "2026-12-14"]);
  assert.deepEqual(groups[0].sessions.map((s) => s.session), ["morning", "evening"]);
  assert.equal(groups[1].sessions[0].orders.length, 2);
});

test("statistics: cups, snacks, people, per department and popularity", () => {
  const other = { uid: "u2", displayName: "Nimal" };
  const list = [
    order([drink({ qty: 2 }), snack("wade", 3)]),
    order([makeDrinkItem(menu, { drink: "coffee", qty: 5 })], { status: "served" }),
    { ...buildOrder({ dept: "hr", user: other, date: DATE, session: "evening", items: [drink({ qty: 1 })] }) },
  ];
  const s = orderStats(list);
  assert.equal(s.orders, 3);
  assert.equal(s.cups, 8);
  assert.equal(s.snackQty, 3);
  assert.equal(s.people, 2);
  assert.equal(s.served, 1);
  assert.deepEqual(s.drinks.map((d) => [d.id, d.qty]), [["coffee", 5], ["milkTea", 3]]);
  assert.deepEqual(s.byDept.map((d) => [d.dept, d.cups]), [["it-dept", 7], ["hr", 1]]);
});

/* ---------------- E. menu & languages ---------------- */

test("menu normalisation: defaults, empty lists, bad and duplicate items", () => {
  const m = normalizeMenu({ drinks: [{ id: "a", en: "A", si: "", ta: undefined }, { id: "a", en: "dup" }, { id: "bad id!", en: "x" }, { id: "b", en: "   " }], sugars: [] });
  assert.deepEqual(m.drinks.map((d) => d.id), ["a"]);
  assert.equal(m.drinks[0].icon, "cup");
  assert.equal(m.sugars.length, 0);
  assert.equal(m.extras.length, DEFAULT_MENU.extras.length);
  assert.match(newItemId("Ginger Tea"), /^ginger-tea-[a-z0-9]{1,4}$/);
});

test("blank Sinhala/Tamil names fall back to English, never 'undefined'", () => {
  const item = { en: "Milo", si: "", ta: "" };
  for (const lang of ["en", "si", "ta", "all"]) {
    assert.equal(tr(item, lang), "Milo");
    assert.equal(sub(item, lang), "");
  }
  assert.equal(sub({ en: "Tea", si: "තේ", ta: "தேநீர்" }, "ta"), "Tea");
});

/* ---------------- F. local time ---------------- */

test("dates use Sri Lanka local time, not UTC", () => {
  const justAfterMidnight = new Date("2026-12-12T19:00:00Z"); // 00:30 on 13 Dec in Colombo
  assert.equal(localDateKey(justAfterMidnight), "2026-12-13");
  assert.equal(justAfterMidnight.toISOString().slice(0, 10), "2026-12-12"); // the bug we avoid
});

test("morning/evening switch at 1:00 PM local time", () => {
  const at = (hhmm) => new Date(`2026-12-13T${hhmm}:00+05:30`);
  assert.equal(getActiveSession(at("00:00")), "morning");
  assert.equal(getActiveSession(at("12:59")), "morning");
  assert.equal(getActiveSession(at("13:00")), "evening");
  assert.equal(getActiveSession(at("23:59")), "evening");
  assert.equal(formatDuration(cutoffInfo("morning", at("11:57")).msLeft), "1h 03m");
  assert.equal(cutoffInfo("morning", at("13:00")).state, "closed");
  assert.equal(cutoffInfo("evening", at("12:00")).state, "upcoming");
  assert.equal(cutoffInfo("evening", at("13:30")).state, "open");
});

/* ---------------- E. search & filters (v4.4) ---------------- */

test("search & filters: status, type, date range, department and text", async () => {
  const { filterOrders, rangeFrom, orderStatus, filtersActive, DEFAULT_FILTERS } = await import("../src/lib/filters.js");
  const at = (date, items, over = {}) => ({ ...order(items), date, ...over });
  const mine = at("2026-12-16", [drink({ qty: 1 })], { note: "meeting room 2" });
  const kamal = at("2026-12-16", [makeDrinkItem(menu, { drink: "coffee", sugar: "none", isGuest: true, guestName: "Kamal" })], {
    status: "served", servedAt: 1, servedBy: "tm1",
  });
  const silva = at("2026-12-12", [snack("wade", 2)].map((i) => ({ ...i, isGuest: true, guestName: "Mr. Silva" })), {
    status: "served", servedAt: 1, receivedAt: 2, confirmedBy: "u1", dept: "hr-finance", userName: "Nimal Fernando",
  });
  const old = at("2026-10-01", [drink({ qty: 2 })], { status: "served", servedAt: 1, receivedAt: 2, confirmedBy: "u1" });
  const all = [mine, kamal, silva, old];
  const ctx = { today: "2026-12-16", deptName: (id) => ({ "it-dept": "IT Department", "hr-finance": "HR & Finance" })[id], userName: (uid) => ({ tm1: "Saman Kumara" })[uid] };
  const ids = (f) => filterOrders(all, f, ctx).map((o) => o);

  assert.deepEqual([rangeFrom("today", "2026-12-16"), rangeFrom("7", "2026-12-16"), rangeFrom("30", "2026-12-01"), rangeFrom("all", "2026-12-16")], ["2026-12-16", "2026-12-10", "2026-11-02", ""]);
  assert.deepEqual(all.map(orderStatus), ["pending", "served", "received", "received"]);
  assert.deepEqual(ids({ status: "served" }), [kamal]);
  assert.deepEqual(ids({ status: "received" }), [silva, old]);
  assert.deepEqual(ids({ type: "guest" }), [kamal, silva]);
  assert.deepEqual(ids({ type: "staff" }), [mine, old]);
  assert.deepEqual(ids({ range: "today" }), [mine, kamal]);
  assert.deepEqual(ids({ range: "7" }), [mine, kamal, silva]);
  assert.deepEqual(ids({ range: "30" }), [mine, kamal, silva]);
  assert.equal(ids({ range: "all" }).length, 4);
  assert.deepEqual(ids({ dept: "hr-finance" }), [silva]);
  // Text: guest, item (any language), employee, department name, tea maker, note; every word must match.
  assert.deepEqual(ids({ q: "kamal" }), [kamal]);
  assert.deepEqual(ids({ q: "කෝපි" }), [kamal]); // Coffee in Sinhala
  assert.deepEqual(ids({ q: "  WADE " }), [silva]);
  assert.deepEqual(ids({ q: "nimal" }), [silva]);
  assert.deepEqual(ids({ q: "hr & fin" }), [silva]);
  assert.deepEqual(ids({ q: "saman" }), [kamal]);
  assert.deepEqual(ids({ q: "meeting" }), [mine]);
  assert.deepEqual(ids({ q: "milk kamal" }), []);
  assert.deepEqual(ids({ q: "guest wade", type: "guest" }), []); // "guest" isn't a name here
  // Combined
  assert.deepEqual(ids({ type: "guest", status: "received", range: "7", q: "silva" }), [silva]);
  assert.equal(filtersActive(DEFAULT_FILTERS), false);
  assert.equal(filtersActive({ ...DEFAULT_FILTERS, q: "x" }), true);
  assert.equal(filtersActive({ q: "", status: "pending" }, { q: "", status: "pending" }), false);
});

/* ---------------- F. order timeline (v4.5) ---------------- */

test("order timeline: durations, formatting, legacy and skewed timestamps, undo", async () => {
  const { elapsedMs, formatElapsed, formatDuration, orderTimeline, averageServeMs } = await import("../src/lib/timeline.js");
  const M = 60_000;
  const t0 = Date.UTC(2026, 11, 20, 4, 45); // 10:15 AM in Sri Lanka

  assert.equal(formatElapsed(0), "< 1 min");
  assert.equal(formatElapsed(59_999), "< 1 min");
  assert.equal(formatElapsed(4 * M + 30_000), "4 min");
  assert.equal(formatElapsed(72 * M), "1 hr 12 min");
  assert.equal(formatElapsed(120 * M), "2 hr");
  assert.equal(formatElapsed(6 * M, "si"), "6 මිනි.");
  assert.equal(formatElapsed(75 * M, "ta"), "1 மணி 15 நிமி.");
  assert.equal(formatElapsed(null), "");
  assert.equal(formatDuration(t0, t0 + 6 * M), "6 min");

  // Missing, legacy or skewed timestamps → unknown; a small skew counts as zero.
  assert.equal(elapsedMs(undefined, t0), null);
  assert.equal(elapsedMs(t0, 0), null);
  assert.equal(elapsedMs(t0, t0 - 5 * M), null);
  assert.equal(elapsedMs(t0, t0 - 20_000), 0);

  const placed = { ...order([drink()]), createdAt: t0 };
  assert.deepEqual(orderTimeline(placed), { placedAt: t0, servedAt: null, receivedAt: null, serveMs: null, confirmMs: null, totalMs: null });

  const served = { ...placed, status: "served", servedAt: t0 + 6 * M };
  const s = orderTimeline(served);
  assert.equal(s.serveMs, 6 * M);
  assert.equal(s.confirmMs, null);
  assert.equal(s.totalMs, null);

  const received = { ...served, receivedAt: t0 + 8 * M, confirmedBy: "u1" };
  const r = orderTimeline(received);
  assert.deepEqual([r.serveMs, r.confirmMs, r.totalMs].map((ms) => formatElapsed(ms)), ["6 min", "2 min", "8 min"]);

  // Undo puts it back to pending: served/confirmed times no longer count, even if stale fields linger.
  const undone = { ...received, status: "pending" };
  assert.deepEqual(orderTimeline(undone), { placedAt: t0, servedAt: null, receivedAt: null, serveMs: null, confirmMs: null, totalMs: null });

  // Legacy served order without servedAt: placed time only, no durations.
  const legacy = { ...placed, status: "served", servedAt: null };
  assert.equal(orderTimeline(legacy).serveMs, null);

  assert.equal(averageServeMs([placed, served, received, legacy, { ...served, servedAt: t0 + 10 * M }]), (6 * M + 6 * M + 10 * M) / 3);
  assert.equal(averageServeMs([placed]), null);
});

/* ---------------- G. custom date filter (v4.6) ---------------- */

test("custom date filter: single day, range, open ends, reversed, combined with other filters", async () => {
  const { filterOrders, dateBounds, filtersActive, DEFAULT_FILTERS } = await import("../src/lib/filters.js");
  const at = (date, items, over = {}) => ({ ...order(items), date, ...over });
  const d10 = at("2026-12-10", [drink()]);
  const d12 = at("2026-12-12", [makeDrinkItem(menu, { drink: "coffee", sugar: "none", isGuest: true, guestName: "Kamal" })], { status: "served", servedAt: 1 });
  const d15 = at("2026-12-15", [drink()], { dept: "hr-finance", userName: "Sunil Bandara", status: "served", servedAt: 1, receivedAt: 2, confirmedBy: "u1" });
  const d20 = at("2026-12-20", [snack("wade", 2)]);
  const all = [d10, d12, d15, d20];
  const pick = (f) => filterOrders(all, { range: "custom", ...f }, { today: "2026-12-20" });

  // Single day (From = To), a range, open start, open end.
  assert.deepEqual(pick({ fromDate: "2026-12-12", toDate: "2026-12-12" }), [d12]);
  assert.deepEqual(pick({ fromDate: "2026-12-11", toDate: "2026-12-15" }), [d12, d15]);
  assert.deepEqual(pick({ fromDate: "2026-12-15" }), [d15, d20]);
  assert.deepEqual(pick({ toDate: "2026-12-12" }), [d10, d12]);
  assert.deepEqual(pick({}), all); // custom with no dates: everything
  // Reversed range is swapped; malformed dates are ignored.
  assert.deepEqual(pick({ fromDate: "2026-12-15", toDate: "2026-12-11" }), [d12, d15]);
  assert.deepEqual(pick({ fromDate: "12/12/2026", toDate: "2026-12-10" }), [d10]);
  assert.deepEqual(dateBounds({ range: "custom", fromDate: "2026-12-15", toDate: "2026-12-11" }, "2026-12-20"), ["2026-12-11", "2026-12-15"]);
  // Dates only count in custom mode; presets keep working.
  assert.deepEqual(filterOrders(all, { range: "7", fromDate: "2026-12-20" }, { today: "2026-12-20" }), [d15, d20]);
  assert.deepEqual(filterOrders(all, { range: "today" }, { today: "2026-12-20" }), [d20]);
  // Combined with search, status, type and department.
  assert.deepEqual(pick({ fromDate: "2026-12-10", toDate: "2026-12-15", type: "guest" }), [d12]);
  assert.deepEqual(pick({ fromDate: "2026-12-10", status: "received" }), [d15]);
  assert.deepEqual(pick({ toDate: "2026-12-31", dept: "hr-finance", q: "sunil" }), [d15]);
  assert.deepEqual(pick({ fromDate: "2026-12-13", q: "kamal" }), []);
  // Clear filters resets the dates with everything else.
  assert.equal(filtersActive({ ...DEFAULT_FILTERS, range: "custom", fromDate: "2026-12-12" }), true);
  assert.equal(filtersActive({ ...DEFAULT_FILTERS }), false);
  assert.equal(DEFAULT_FILTERS.fromDate, "");
  assert.equal(DEFAULT_FILTERS.toDate, "");
});

test("late-night and just-after-midnight orders land on their local calendar day", async () => {
  const { localDateKey } = await import("../src/lib/time.js");
  // Built from local date parts: no UTC shift (UTC+5:30 would move 12:05 AM to the day before).
  assert.equal(localDateKey(new Date(2026, 11, 19, 23, 55)), "2026-12-19");
  assert.equal(localDateKey(new Date(2026, 11, 20, 0, 5)), "2026-12-20");
});
