// Logic tests for TeaMate's pure modules. Run with: npm test
// Times are checked in Sri Lanka time (UTC+5:30) regardless of the machine's zone.
process.env.TZ = "Asia/Colombo";

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeName,
  cleanName,
  isValidName,
  orderKey,
  normalizeOrder,
  buildOrder,
  summarize,
  ordersFor,
  guestDisplayName,
  dedupeOrders,
} from "../src/lib/orders.js";
import { normalizeMenu, cloneDefaultMenu, newItemId, DEFAULT_MENU } from "../src/lib/menu.js";
import { tr, sub } from "../src/lib/i18n.js";
import { localDateKey, getActiveSession, cutoffInfo, formatDuration } from "../src/lib/time.js";

const DATE = "2026-12-13";
const menu = cloneDefaultMenu();
const fields = (over = {}) => ({ drink: "milkTea", sugar: "normal", extras: [], note: "", snack: "none", ...over });
const order = (name, over = {}, opts = {}) =>
  buildOrder({ date: DATE, session: "morning", hostName: name, isGuest: false, guestName: "", fields: fields(over), menu, ...opts });

/* ---------------- A. names & one-order-per-person ---------------- */

test("name variants map to one order id", () => {
  const ids = ["Pulasthi", " pulasthi ", "PULASTHI", "  Pulasthi​", "﻿pulasthi"].map((n) => orderKey(DATE, "morning", n));
  assert.equal(new Set(ids).size, 1);
  assert.equal(ids[0], "2026-12-13_morning_pulasthi");
});

test("inner whitespace collapses; slash cannot reach the document id", () => {
  assert.equal(normalizeName("Kamal   Perera"), "kamal perera");
  assert.equal(orderKey(DATE, "morning", "A/B"), "2026-12-13_morning_a-b");
  assert.ok(!orderKey(DATE, "morning", "x/y/z").includes("/"));
});

test("blank, emoji-only, punctuation-only and invisible names are rejected", () => {
  for (const bad of ["", "   ", "☕", "😀😀", "​​", "...", "---", "\t"]) {
    assert.equal(isValidName(bad), false, JSON.stringify(bad));
  }
  for (const ok of ["Pulasthi", "පුලස්ති", "புலஸ்தி", "R2", "Nimal ☕"]) {
    assert.equal(isValidName(ok), true, ok);
  }
});

test("long emoji names are cut on character boundaries (no lone surrogates)", () => {
  const name = cleanName("A" + "😀".repeat(60));
  assert.doesNotThrow(() => encodeURIComponent(name));
  assert.equal(Array.from(name).length, 40);
});

test("Sinhala zero-width joiner is preserved", () => {
  assert.ok(cleanName("ශ්‍රී").includes("‍"));
});

test("replacing a pending order keeps createdAt and the single id", () => {
  const first = order("Pulasthi");
  const second = order(" PULASTHI ", { drink: "coffee", sugar: "less", extras: ["ginger"], snack: "wade", note: "hot" }, { existing: first });
  assert.equal(second.id, first.id);
  assert.equal(second.createdAt, first.createdAt);
  assert.equal(second.drink, "coffee");
  assert.equal(second.sugar, "less");
  assert.deepEqual(second.extras, ["ginger"]);
  assert.equal(second.snack, "wade");
  assert.equal(second.note, "hot");
  assert.equal(dedupeOrders([first, second]).length, 1);
});

test("guest orders: unnamed and multiple named guests are distinct orders tied to the host", () => {
  const g = (guestName) =>
    buildOrder({ date: DATE, session: "morning", hostName: "Pulasthi", isGuest: true, guestName, fields: fields(), menu });
  const own = order("Pulasthi");
  const all = [own, g(""), g("Kamal"), g("Sunil")];
  assert.equal(new Set(all.map((o) => o.id)).size, 4);
  assert.equal(guestDisplayName("Pulasthi", "Kamal"), "Kamal (Guest of Pulasthi)");
  assert.equal(ordersFor(all, "pulasthi").length, 4);
  assert.equal(ordersFor(all, "kamal").length, 0);
});

test("orders from older app versions are migrated", () => {
  const v1 = normalizeOrder({ id: "x", name: "Nimal", date: DATE, session: "morning", drink: "blackCoffee", sugar: "none", done: true });
  assert.equal(v1.drink, "coffee");
  assert.equal(v1.status, "served");
  assert.equal(v1.snap.drink.en, "Coffee");
  const v2 = normalizeOrder({ name: "Nimal", date: DATE, session: "morning", drink: "milkTea", served: false, snack: "fishBun" });
  assert.equal(v2.status, "pending");
  assert.equal(v2.snap.snack.en, "Fish Bun");
  assert.equal(normalizeOrder({ name: "x", date: "13/12/2026", session: "morning", drink: "milkTea" }), null);
  assert.equal(normalizeOrder({ name: "x", date: DATE, session: "evening", drink: "milkTea" }), null);
});

/* ---------------- C. menu ---------------- */

test("menu normalisation: defaults, empty lists, bad and duplicate items", () => {
  const m = normalizeMenu({
    drinks: [
      { id: "a", en: "A", si: "", ta: undefined },
      { id: "a", en: "dup" },
      { id: "bad id!", en: "x" },
      { id: "b", en: "   " },
    ],
    sugars: [],
  });
  assert.deepEqual(m.drinks.map((d) => d.id), ["a"]);
  assert.equal(m.drinks[0].si, "");
  assert.equal(m.drinks[0].ta, "");
  assert.equal(m.drinks[0].icon, "cup");
  assert.equal(m.sugars.length, 0); // kitchen removed all sugar levels: stays empty
  assert.equal(m.extras.length, DEFAULT_MENU.extras.length); // missing category: defaults
  assert.match(newItemId("Ginger Tea"), /^ginger-tea-[a-z0-9]{1,4}$/);
  assert.match(newItemId("ඉඟුරු තේ"), /^item-[a-z0-9]{1,4}$/);
});

test("blank Sinhala/Tamil names fall back to English, never 'undefined'", () => {
  const item = { en: "Milo", si: "", ta: "" };
  for (const lang of ["en", "si", "ta", "all"]) {
    assert.equal(tr(item, lang), "Milo");
    assert.equal(sub(item, lang), "");
  }
  assert.equal(sub({ en: "Tea", si: "තේ", ta: "" }, "all"), "තේ");
  assert.equal(sub({ en: "Tea", si: "තේ", ta: "தேநீர்" }, "ta"), "Tea");
});

test("orders keep their snapshot after the kitchen renames or deletes the item", () => {
  const custom = { ...menu, drinks: [...menu.drinks, { id: "ginger-tea-x1", en: "Ginger Tea", si: "ඉඟුරු තේ", ta: "இஞ்சி தேநீர்", icon: "flame", tone: "rose", active: true }] };
  const o = buildOrder({ date: DATE, session: "morning", hostName: "A", isGuest: false, guestName: "", fields: fields({ drink: "ginger-tea-x1" }), menu: custom });
  const deleted = { ...custom, drinks: custom.drinks.filter((d) => d.id !== "ginger-tea-x1") };
  const s = summarize([normalizeOrder(o)], deleted);
  assert.equal(s.batches[0].drinkSnap.en, "Ginger Tea");
  assert.equal(s.drinkTotals.find((d) => d.id === "ginger-tea-x1").count, 1);
});

test("buildOrder refuses a drink that is not on the menu", () => {
  assert.equal(order("A", { drink: "nope" }), null);
});

/* ---------------- D. batch summary ---------------- */

test("batch summary counts pending orders only, grouped by drink + sugar", () => {
  const mk = (name, over, served = false) => ({ ...order(name, over), status: served ? "served" : "pending" });
  const guest = buildOrder({ date: DATE, session: "morning", hostName: "C", isGuest: true, guestName: "", fields: fields({ snack: "wade" }), menu });
  const list = [
    mk("A", { snack: "biscuit", extras: ["ginger"] }),
    mk("B", { snack: "biscuit", extras: ["ginger", "strong"] }),
    guest,
    mk("D", { sugar: "none" }),
    mk("E", { drink: "coffee", sugar: "less", note: "x" }),
    mk("F", { snack: "fishBun" }, true), // served: must not count
    mk("G", { drink: "coffee", sugar: "less" }, true), // served: must not count
  ];
  const s = summarize(list, menu);
  assert.equal(s.total, 7);
  assert.equal(s.pendingCount, 5);
  assert.equal(s.servedCount, 2);
  const by = Object.fromEntries(s.batches.map((b) => [b.key, b.count]));
  assert.deepEqual(by, { "milkTea|normal": 3, "milkTea|none": 1, "coffee|less": 1 });
  assert.deepEqual(s.batches.map((b) => b.key), ["milkTea|normal", "milkTea|none", "coffee|less"]); // menu order
  const mt = s.batches[0].extras.find((x) => x.id === "ginger");
  assert.equal(mt.count, 2);
  assert.equal(s.batches.find((b) => b.key === "coffee|less").notes, 1);
  assert.deepEqual(Object.fromEntries(s.snackTotals.map((x) => [x.id, x.count])), { biscuit: 2, wade: 1 });
  assert.equal(s.drinkTotals.find((d) => d.id === "milkTea").count, 4);
});

test("batch summary with no sugar levels on the menu", () => {
  const noSugar = { ...menu, sugars: [] };
  const o = buildOrder({ date: DATE, session: "morning", hostName: "A", isGuest: false, guestName: "", fields: fields({ sugar: "" }), menu: noSugar });
  assert.equal(o.sugar, "");
  assert.equal(o.snap.sugar, null);
  assert.equal(summarize([o], noSugar).batches[0].key, "milkTea|");
});

/* ---------------- E. local time ---------------- */

test("dates use Sri Lanka local time, not UTC", () => {
  // 00:30 on 13 Dec in Colombo is still 12 Dec in UTC.
  const justAfterMidnight = new Date("2026-12-12T19:00:00Z");
  assert.equal(localDateKey(justAfterMidnight), "2026-12-13");
  assert.equal(justAfterMidnight.toISOString().slice(0, 10), "2026-12-12"); // the bug we avoid
});

test("morning/afternoon switch at 1:00 PM local time", () => {
  const at = (hhmm) => new Date(`2026-12-13T${hhmm}:00+05:30`);
  assert.equal(getActiveSession(at("00:00")), "morning");
  assert.equal(getActiveSession(at("12:59")), "morning");
  assert.equal(getActiveSession(at("13:00")), "afternoon");
  assert.equal(getActiveSession(at("23:59")), "afternoon");
  assert.equal(cutoffInfo("morning", at("12:00")).state, "open");
  assert.equal(formatDuration(cutoffInfo("morning", at("11:57")).msLeft), "1h 03m");
  assert.equal(cutoffInfo("morning", at("13:00")).state, "closed");
  assert.equal(cutoffInfo("afternoon", at("12:00")).state, "upcoming");
  assert.equal(cutoffInfo("afternoon", at("13:30")).state, "open");
});
