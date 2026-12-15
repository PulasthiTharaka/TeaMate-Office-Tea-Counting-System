// Firestore security-rules tests against the local emulators (no real project is touched).
// Run with: npm run test:rules   (needs Java; firebase-tools is fetched by npx)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, connectAuthEmulator, signInAnonymously } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, doc, setDoc, updateDoc, deleteDoc, getDoc } from "firebase/firestore";
import { buildOrder } from "../src/lib/orders.js";
import { cloneDefaultMenu } from "../src/lib/menu.js";

const PROJECT = "demo-teamate"; // "demo-" projects never reach real Firebase
const DATE = "2026-12-13";
const menu = cloneDefaultMenu();
const apps = [];

function client(name) {
  const app = initializeApp({ projectId: PROJECT, apiKey: "demo-key", appId: "demo" }, name);
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  return { db, auth };
}

const ok = (p) => assert.doesNotReject(p);
const denied = async (p) => {
  await assert.rejects(p, (err) => err?.code === "permission-denied", "expected permission-denied");
};

const newOrder = (name, over = {}, existing) =>
  buildOrder({
    date: DATE,
    session: "morning",
    hostName: name,
    isGuest: false,
    guestName: "",
    fields: { drink: "milkTea", sugar: "normal", extras: [], note: "", snack: "none", ...over },
    existing,
    menu,
  });

let user;
let anon;

before(async () => {
  user = client("user");
  await signInAnonymously(user.auth);
  anon = client("anon"); // never signs in
});

after(async () => {
  await Promise.all(apps.map((a) => deleteApp(a)));
});

test("signed-out clients can neither read nor write", async () => {
  const o = newOrder("Anon");
  await denied(setDoc(doc(anon.db, "orders", o.id), o));
  await denied(getDoc(doc(anon.db, "orders", o.id)));
  await denied(getDoc(doc(anon.db, "config", "menu")));
});

test("valid pending order can be created and read", async () => {
  const o = newOrder("Pulasthi");
  await ok(setDoc(doc(user.db, "orders", o.id), o));
  const snap = await getDoc(doc(user.db, "orders", o.id));
  assert.equal(snap.data().status, "pending");
});

test("malformed orders are refused", async () => {
  const o = newOrder("Nimal");
  await denied(setDoc(doc(user.db, "orders", o.id), { ...o, status: "served" })); // cannot create served
  await denied(setDoc(doc(user.db, "orders", "2026-12-13_morning_someone-else"), o)); // id must match name
  await denied(setDoc(doc(user.db, "orders", o.id), { ...o, drink: "bad id!" }));
  await denied(setDoc(doc(user.db, "orders", o.id), { ...o, session: "evening" }));
  await denied(setDoc(doc(user.db, "orders", o.id), { ...o, hacked: true })); // unknown field
  await denied(setDoc(doc(user.db, "orders", o.id), { ...o, note: "x".repeat(121) }));
});

test("pending order can be replaced; served order is locked; kitchen undo unlocks", async () => {
  const first = newOrder("Kamal");
  const ref = doc(user.db, "orders", first.id);
  await ok(setDoc(ref, first));

  // Replace while pending.
  const second = newOrder("kamal", { drink: "coffee", sugar: "less", snack: "wade" }, first);
  await ok(setDoc(ref, second));

  // Kitchen marks served (status + servedAt only, as orderService.setServed does).
  await ok(updateDoc(ref, { status: "served", servedAt: Date.now() }));

  // Customer overwrite with a different drink: refused.
  const third = newOrder("Kamal", { drink: "plainTea" }, second);
  await denied(setDoc(ref, third));

  // Customer resubmits the *same* order (would silently "unserve" it): refused.
  const same = newOrder("Kamal", { drink: "coffee", sugar: "less", snack: "wade" }, second);
  await denied(setDoc(ref, same));

  // Sneaking a content change through updateDoc while served: refused.
  await denied(updateDoc(ref, { drink: "plainTea" }));
  await denied(updateDoc(ref, { status: "pending", servedAt: null, updatedAt: Date.now() }));

  // Kitchen undo: allowed, and the customer can edit again afterwards.
  await ok(updateDoc(ref, { status: "pending", servedAt: null }));
  await ok(setDoc(ref, third));
  assert.equal((await getDoc(ref)).data().drink, "plainTea");
});

test("delete is allowed for signed-in clients (kitchen delete / reset)", async () => {
  const o = newOrder("ToDelete");
  await ok(setDoc(doc(user.db, "orders", o.id), o));
  await ok(deleteDoc(doc(user.db, "orders", o.id)));
});

test("tea-ready session flag", async () => {
  await ok(setDoc(doc(user.db, "sessions", `${DATE}_morning`), { date: DATE, session: "morning", readyAt: Date.now(), readyCount: 1 }));
  await denied(setDoc(doc(user.db, "sessions", `${DATE}_afternoon`), { date: DATE, session: "morning", readyAt: Date.now() }));
  await denied(setDoc(doc(user.db, "sessions", `${DATE}_morning`), { date: DATE, session: "morning", readyAt: "now" }));
  await ok(deleteDoc(doc(user.db, "sessions", `${DATE}_morning`)));
});

test("menu config: shared read/write, shape checked, cannot be deleted", async () => {
  await ok(setDoc(doc(user.db, "config", "menu"), { ...menu, updatedAt: Date.now() }));
  assert.equal((await getDoc(doc(user.db, "config", "menu"))).data().drinks.length, 4);
  await denied(setDoc(doc(user.db, "config", "menu"), { ...menu, evil: 1 }));
  await denied(setDoc(doc(user.db, "config", "menu"), { ...menu, drinks: "milk" }));
  await denied(setDoc(doc(user.db, "config", "other"), { ...menu }));
  await denied(deleteDoc(doc(user.db, "config", "menu")));
});
