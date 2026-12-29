// Firestore security-rules tests against the local emulators (no real project is touched).
// Run with: npm run test:rules   (needs Java; firebase-tools is fetched by npx)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword } from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from "firebase/firestore";
import { buildOrder, makeDrinkItem, makeSnackItem, orderDoc } from "../src/lib/orders.js";
import { cloneDefaultMenu } from "../src/lib/menu.js";

const PROJECT = "demo-teamate"; // "demo-" projects never reach real Firebase
const DATE = "2026-12-16";
const menu = { ...cloneDefaultMenu(), updatedAt: 1 };
const apps = [];
const now = Date.now();

function client(name) {
  const app = initializeApp({ projectId: PROJECT, apiKey: "demo-key", appId: "demo" }, name);
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  return { db, auth, name };
}

async function account(username) {
  const c = client(username);
  await createUserWithEmailAndPassword(c.auth, `${username}@${PROJECT}.firebaseapp.com`, "secret123");
  c.uid = c.auth.currentUser.uid;
  return c;
}

const ok = (p) => assert.doesNotReject(p);
const denied = async (p) => {
  await assert.rejects(p, (err) => err?.code === "permission-denied", "expected permission-denied");
};

const profile = (c, role, departmentIds = [], over = {}) => ({
  uid: c.uid,
  username: c.name,
  displayName: c.name.replace(/^./, (x) => x.toUpperCase()),
  role,
  departmentIds,
  active: true,
  createdAt: now,
  updatedAt: now,
  ...over,
});
const dept = (id, en, active = true) => ({ id, name: { en, si: "", ta: "" }, active, createdAt: now, updatedAt: now });

const orderFor = (c, deptId, over = {}, existing = null) => {
  const items = [
    makeDrinkItem(menu, { drink: "milkTea", sugar: "less", qty: 2 }),
    makeSnackItem(menu, { snack: "wade", qty: 3 }),
  ];
  const o = buildOrder({ dept: deptId, user: { uid: c.uid, displayName: c.name }, date: DATE, session: "morning", items, existing });
  return { ...orderDoc(o), ...over };
};
const orderRef = (c, o) => doc(c.db, "departments", o.dept, "orders", o.id);
const served = { status: "served", servedAt: 1 };

let anon, admin, intruder, kasun, nimal, sales, tm, tmSales;

before(async () => {
  anon = client("anon"); // never signs in
  admin = await account("admin");
  intruder = await account("intruder");
  kasun = await account("kasun"); // staff, IT
  nimal = await account("nimal"); // staff, IT
  sales = await account("sunil"); // staff, Sales
  tm = await account("tm.it"); // tea maker, IT + HR
  tmSales = await account("tm.sales"); // tea maker, Sales
});

after(async () => {
  await Promise.all(apps.map((a) => deleteApp(a)));
});

test("first-run setup: the first admin claims config/setup once; nobody else can", async () => {
  assert.equal((await getDoc(doc(anon.db, "config", "setup"))).exists(), false); // readable before sign-in

  // Not an admin profile + setup in one batch: refused.
  await denied(setDoc(doc(intruder.db, "config", "setup"), { adminUid: intruder.uid, createdAt: now }));

  const b = writeBatch(admin.db);
  b.set(doc(admin.db, "users", admin.uid), profile(admin, "admin"));
  b.set(doc(admin.db, "config", "setup"), { adminUid: admin.uid, createdAt: now });
  await ok(b.commit());

  // Too late for a second admin.
  const b2 = writeBatch(intruder.db);
  b2.set(doc(intruder.db, "users", intruder.uid), profile(intruder, "admin"));
  b2.set(doc(intruder.db, "config", "setup"), { adminUid: intruder.uid, createdAt: now });
  await denied(b2.commit());
  await denied(setDoc(doc(intruder.db, "users", intruder.uid), profile(intruder, "admin")));
  await denied(deleteDoc(doc(admin.db, "config", "setup")));
});

test("departments: anyone can read, only the admin manages them", async () => {
  await denied(setDoc(doc(intruder.db, "departments", "it-dept"), dept("it-dept", "IT")));
  for (const [id, en, active] of [["it-dept", "IT Department", true], ["hr", "HR & Finance", true], ["sales", "Sales", true], ["closed", "Old Office", false]]) {
    await ok(setDoc(doc(admin.db, "departments", id), dept(id, en, active)));
    await ok(setDoc(doc(admin.db, "departments", id, "menu", "current"), menu));
  }
  await denied(setDoc(doc(admin.db, "departments", "Bad Code"), dept("Bad Code", "x")));
  await denied(setDoc(doc(admin.db, "departments", "x1"), { ...dept("x1", "X"), evil: true }));
  assert.equal((await getDocs(collection(anon.db, "departments"))).size, 4); // the sign-up form needs this
});

test("staff sign-up: own profile, one open department, own username, blocked until approved", async () => {
  const request = { active: false, approvalStatus: "pending", disabledAt: now };
  const signUp = (c, target, role, depts, over = {}) => setDoc(doc(c.db, "users", target.uid), profile(target, role, depts, { ...request, ...over }));
  await denied(signUp(kasun, kasun, "admin", ["it-dept"])); // no self-promotion
  await denied(signUp(kasun, kasun, "staff", ["closed"])); // closed department
  await denied(signUp(kasun, kasun, "staff", ["it-dept", "hr"])); // one department
  await denied(signUp(kasun, kasun, "staff", ["it-dept"], { username: "admin" })); // username must match login
  await denied(signUp(kasun, nimal, "staff", ["it-dept"])); // someone else's profile
  await denied(setDoc(doc(kasun.db, "users", kasun.uid), profile(kasun, "staff", ["it-dept"]))); // already active
  await denied(signUp(kasun, kasun, "staff", ["it-dept"], { active: true }));
  await denied(signUp(kasun, kasun, "staff", ["it-dept"], { approvalStatus: "approved" }));
  await denied(signUp(kasun, kasun, "staff", ["it-dept"], { approvalStatus: "none" }));

  await ok(signUp(kasun, kasun, "staff", ["it-dept"]));
  await ok(signUp(nimal, nimal, "staff", ["it-dept"]));
  await ok(signUp(sales, sales, "staff", ["sales"]));

  // Pending: no menu, no orders, no approving yourself.
  await denied(getDoc(doc(kasun.db, "departments", "it-dept", "menu", "current")));
  const early = orderFor(kasun, "it-dept");
  await denied(setDoc(orderRef(kasun, early), early));
  await denied(updateDoc(doc(kasun.db, "users", kasun.uid), { active: true, approvalStatus: "approved" }));

  // Someone the admin removes can only ask again; they don't get back in by themselves.
  await ok(deleteDoc(doc(admin.db, "users", nimal.uid)));
  await denied(setDoc(doc(nimal.db, "users", nimal.uid), profile(nimal, "staff", ["it-dept"])));
  await ok(signUp(nimal, nimal, "staff", ["it-dept"]));

  for (const c of [kasun, nimal, sales]) {
    await ok(updateDoc(doc(admin.db, "users", c.uid), { active: true, approvalStatus: "approved", disabledAt: null, updatedAt: now }));
  }

  // Profiles are private: own or admin only.
  await ok(getDoc(doc(kasun.db, "users", kasun.uid)));
  await denied(getDoc(doc(kasun.db, "users", nimal.uid)));
  await denied(getDocs(collection(kasun.db, "users")));
  await ok(getDocs(collection(admin.db, "users")));
});

test("accounts: the admin creates tea makers; nobody escalates their own role", async () => {
  await denied(setDoc(doc(kasun.db, "users", tm.uid), profile(tm, "teamaker", ["it-dept"])));
  await ok(setDoc(doc(admin.db, "users", tm.uid), profile(tm, "teamaker", ["it-dept", "hr"])));
  await ok(setDoc(doc(admin.db, "users", tmSales.uid), profile(tmSales, "teamaker", ["sales"])));

  await denied(updateDoc(doc(kasun.db, "users", kasun.uid), { role: "admin" }));
  await denied(updateDoc(doc(kasun.db, "users", kasun.uid), { departmentIds: ["it-dept", "sales"] }));
  await ok(updateDoc(doc(kasun.db, "users", kasun.uid), { displayName: "Kasun Perera", updatedAt: now }));

  await denied(updateDoc(doc(admin.db, "users", tm.uid), { role: "admin" })); // roles never change
  await denied(updateDoc(doc(admin.db, "users", admin.uid), { active: false })); // can't lock yourself out
  await denied(deleteDoc(doc(admin.db, "users", admin.uid)));
});

test("menus: department members read; tea makers of that department (and the admin) edit", async () => {
  await ok(getDoc(doc(kasun.db, "departments", "it-dept", "menu", "current")));
  await denied(getDoc(doc(kasun.db, "departments", "sales", "menu", "current"))); // other department
  await denied(setDoc(doc(kasun.db, "departments", "it-dept", "menu", "current"), menu)); // staff
  await denied(setDoc(doc(tmSales.db, "departments", "it-dept", "menu", "current"), menu)); // other tea maker
  await ok(setDoc(doc(tm.db, "departments", "it-dept", "menu", "current"), menu));
  await ok(setDoc(doc(tm.db, "departments", "hr", "menu", "current"), menu)); // second assigned department
  await denied(setDoc(doc(tm.db, "departments", "it-dept", "menu", "current"), { ...menu, evil: 1 }));
  await denied(deleteDoc(doc(tm.db, "departments", "it-dept", "menu", "current")));
});

test("orders: staff create multi-item orders only for themselves, in their own department", async () => {
  const o = orderFor(kasun, "it-dept");
  assert.equal(o.items.length, 2);
  await ok(setDoc(orderRef(kasun, o), o));
  // Personal and guest items in one order (v4.2), and an old-style guest order (v4.1).
  const mixed = orderFor(kasun, "it-dept");
  mixed.items = [...mixed.items, { ...mixed.items[0], isGuest: true, guestName: "Mr. Silva", qty: 5 }];
  await ok(setDoc(orderRef(kasun, mixed), mixed));
  const legacy = orderFor(kasun, "it-dept", { guestName: "Mr. Silva" });
  await ok(setDoc(orderRef(kasun, legacy), legacy));
  const preReceived = orderFor(kasun, "it-dept", { receivedAt: now, confirmedBy: kasun.uid });
  await denied(setDoc(orderRef(kasun, preReceived), preReceived)); // a pending order can't carry a receipt

  const elsewhere = orderFor(kasun, "sales");
  await denied(setDoc(orderRef(kasun, elsewhere), elsewhere)); // not their department
  const forNimal = orderFor(nimal, "it-dept");
  await denied(setDoc(orderRef(kasun, forNimal), forNimal)); // someone else's name
  const pre = orderFor(kasun, "it-dept", served);
  await denied(setDoc(orderRef(kasun, pre), pre)); // can't create served
  const bad = orderFor(kasun, "it-dept");
  await denied(setDoc(doc(kasun.db, "departments", "it-dept", "orders", "nope"), { ...bad, id: "nope" })); // id format
  await denied(setDoc(orderRef(kasun, bad), { ...bad, items: [] }));
  await denied(setDoc(orderRef(kasun, bad), { ...bad, session: "night" }));
  await denied(setDoc(orderRef(kasun, bad), { ...bad, hacked: true }));
  await denied(setDoc(orderRef(anon, bad), bad));
});

test("orders: edit while pending, tea maker serves, then locked for the employee", async () => {
  const first = orderFor(nimal, "it-dept");
  await ok(setDoc(orderRef(nimal, first), first));
  await ok(setDoc(orderRef(nimal, first), { ...first, note: "less milk please", updatedAt: now + 1 }));
  await denied(setDoc(orderRef(nimal, first), { ...first, session: "evening", updatedAt: now + 2 })); // can't move sessions
  await denied(updateDoc(orderRef(nimal, first), served)); // staff can't serve

  await denied(updateDoc(orderRef(tmSales, first), served)); // another department's tea maker
  await ok(updateDoc(orderRef(tm, first), served));
  await denied(updateDoc(orderRef(tm, first), { note: "changed" })); // tea maker only toggles status

  await denied(setDoc(orderRef(nimal, first), { ...first, updatedAt: now + 3 })); // locked
  await denied(updateDoc(orderRef(nimal, first), { status: "pending", servedAt: null }));
  await denied(deleteDoc(orderRef(nimal, first)));

  // A new order in the same session is still allowed.
  const second = orderFor(nimal, "it-dept");
  await ok(setDoc(orderRef(nimal, second), second));
  await ok(deleteDoc(orderRef(nimal, second))); // cancel while pending

  await ok(updateDoc(orderRef(tm, first), { status: "pending", servedAt: null })); // Undo
  await ok(setDoc(orderRef(nimal, first), { ...first, note: "editable again", updatedAt: now + 4 }));
});

test("confirm received: only the owner, only once served, only the receipt fields", async () => {
  const o = orderFor(nimal, "it-dept");
  await ok(setDoc(orderRef(nimal, o), o));
  const receipt = { receivedAt: now + 10, confirmedBy: nimal.uid };
  await denied(updateDoc(orderRef(nimal, o), receipt)); // still pending

  await ok(updateDoc(orderRef(tm, o), { ...served, receivedAt: null, confirmedBy: null }));
  await denied(updateDoc(orderRef(tm, o), { receivedAt: now, confirmedBy: nimal.uid })); // tea maker can't confirm for them
  await denied(updateDoc(orderRef(kasun, o), { receivedAt: now, confirmedBy: kasun.uid })); // not their order
  await denied(updateDoc(orderRef(nimal, o), { receivedAt: now, confirmedBy: kasun.uid })); // must be themself
  await denied(updateDoc(orderRef(nimal, o), { ...receipt, note: "sneaky" })); // nothing else changes
  await denied(updateDoc(orderRef(nimal, o), { ...receipt, status: "pending" }));
  await denied(updateDoc(orderRef(nimal, o), { ...receipt, items: [o.items[0]] }));
  await ok(updateDoc(orderRef(nimal, o), receipt));
  await denied(updateDoc(orderRef(nimal, o), { receivedAt: now + 99, confirmedBy: nimal.uid })); // only once
  assert.equal((await getDoc(orderRef(tm, o))).data().receivedAt, now + 10); // the kitchen sees it

  // Undo on the kitchen side clears the receipt; the order is editable again.
  await ok(updateDoc(orderRef(tm, o), { status: "pending", servedAt: null, receivedAt: null, confirmedBy: null }));
  await ok(setDoc(orderRef(nimal, o), { ...o, note: "one more", updatedAt: now + 20 }));

  // A disabled employee can't confirm.
  await ok(updateDoc(orderRef(tm, o), { ...served, receivedAt: null, confirmedBy: null }));
  await ok(updateDoc(doc(admin.db, "users", nimal.uid), { active: false, disabledAt: now }));
  await denied(updateDoc(orderRef(nimal, o), receipt));
  await ok(updateDoc(doc(admin.db, "users", nimal.uid), { active: true, disabledAt: null }));
});

test("per-group orders: serve, confirm and undo each group without touching the others", async () => {
  const group = (guestName) => {
    const it = makeDrinkItem(menu, { drink: guestName ? "coffee" : "milkTea", sugar: "normal", isGuest: Boolean(guestName), guestName: guestName ?? "" });
    return orderDoc(buildOrder({ dept: "it-dept", user: { uid: kasun.uid, displayName: "kasun" }, date: DATE, session: "evening", items: [it] }));
  };
  const [mine, kamal, silva] = [group(), group("Kamal"), group("Mr. Silva")];
  for (const o of [mine, kamal, silva]) await ok(setDoc(orderRef(kasun, o), o));

  const serve = { status: "served", servedAt: now, servedBy: tm.uid, receivedAt: null, confirmedBy: null };
  await denied(updateDoc(orderRef(tm, mine), { ...serve, servedBy: admin.uid })); // can't sign as someone else
  await ok(updateDoc(orderRef(tm, mine), serve)); // only "My Order"
  await ok(updateDoc(orderRef(kasun, mine), { receivedAt: now + 1, confirmedBy: kasun.uid }));
  await denied(updateDoc(orderRef(kasun, kamal), { receivedAt: now + 1, confirmedBy: kasun.uid })); // Kamal: still pending
  await ok(setDoc(orderRef(kasun, kamal), { ...kamal, note: "extra hot", updatedAt: now + 2 })); // and still editable
  await denied(setDoc(orderRef(kasun, mine), { ...mine, ...serve, receivedAt: now + 1, confirmedBy: kasun.uid, note: "x" })); // served group: locked

  await ok(updateDoc(orderRef(tm, kamal), serve));
  await ok(updateDoc(orderRef(tm, silva), serve));
  await ok(updateDoc(orderRef(kasun, silva), { receivedAt: now + 3, confirmedBy: kasun.uid }));
  // Undo Kamal only: Kamal goes back to pending; the other groups keep their state.
  await ok(updateDoc(orderRef(tm, kamal), { status: "pending", servedAt: null, servedBy: null, receivedAt: null, confirmedBy: null }));
  const read = async (o) => (await getDoc(orderRef(tm, o))).data();
  assert.deepEqual([(await read(mine)).receivedAt, (await read(silva)).receivedAt, (await read(kamal)).status], [now + 1, now + 3, "pending"]);
  await denied(setDoc(orderRef(kasun, kamal), { ...kamal, servedBy: tm.uid, updatedAt: now + 4 })); // pending can't name a server
});

test("reading orders: staff see only their own; tea makers see their departments", async () => {
  const col = (c, d) => collection(c.db, "departments", d, "orders");
  assert.ok((await getDocs(query(col(kasun, "it-dept"), where("uid", "==", kasun.uid)))).size >= 2);
  await denied(getDocs(query(col(kasun, "it-dept"), where("date", "==", DATE)))); // everyone's orders
  await denied(getDocs(query(col(kasun, "it-dept"), where("uid", "==", nimal.uid))));

  const board = query(col(tm, "it-dept"), where("date", "==", DATE), where("session", "==", "morning"));
  assert.ok((await getDocs(board)).size >= 3);
  await denied(getDocs(query(col(tmSales, "it-dept"), where("date", "==", DATE))));
  await ok(getDocs(query(col(admin, "it-dept"), where("date", ">=", "2026-01-01")))); // admin statistics
});

test("tea-ready flag and reset are tea-maker only; members see the flag", async () => {
  const id = `${DATE}_morning`;
  const flag = { date: DATE, session: "morning", readyAt: now, readyCount: 1 };
  const ref = (c) => doc(c.db, "departments", "it-dept", "sessions", id);
  await denied(setDoc(ref(kasun), flag));
  await denied(setDoc(ref(tmSales), flag));
  await ok(setDoc(ref(tm), flag));
  await ok(getDoc(ref(kasun)));
  await denied(getDoc(doc(sales.db, "departments", "it-dept", "sessions", id)));
  await denied(setDoc(doc(tm.db, "departments", "it-dept", "sessions", `${DATE}_afternoon`), { ...flag, session: "afternoon" }));

  // Reset: delete the session's orders + flag in one batch.
  const orders = await getDocs(query(collection(tm.db, "departments", "it-dept", "orders"), where("date", "==", DATE), where("session", "==", "morning")));
  const batchFor = (c) => {
    const b = writeBatch(c.db);
    orders.docs.forEach((d) => b.delete(doc(c.db, "departments", "it-dept", "orders", d.id)));
    b.delete(ref(c));
    return b.commit();
  };
  await denied(batchFor(kasun));
  await ok(batchFor(tm));
});

test("tea maker self-registration stays blocked until the admin approves it", async () => {
  const req = await account("tm.request");
  const ref = (c) => doc(c.db, "users", req.uid);
  const board = (c) => query(collection(c.db, "departments", "it-dept", "orders"), where("date", "==", DATE), where("session", "==", "morning"));
  // A request can't be created already active or already approved.
  await denied(setDoc(ref(req), profile(req, "teamaker", ["it-dept"], { active: true, approvalStatus: "pending" })));
  await denied(setDoc(ref(req), profile(req, "teamaker", ["it-dept"], { active: false, approvalStatus: "approved" })));
  await denied(setDoc(ref(req), profile(req, "teamaker", ["closed"], { active: false, approvalStatus: "pending" })));
  await ok(setDoc(ref(req), profile(req, "teamaker", ["it-dept"], { active: false, approvalStatus: "pending", disabledAt: now })));

  // Pending: sees only its own profile; no board, menu, orders or self-approval.
  await ok(getDoc(ref(req)));
  await denied(getDocs(board(req)));
  await denied(setDoc(doc(req.db, "departments", "it-dept", "menu", "current"), menu));
  await denied(updateDoc(ref(req), { active: true, approvalStatus: "approved" }));
  await denied(updateDoc(ref(req), { displayName: "Sneaky", updatedAt: now }));

  // The admin approves (and picks the departments): the tea maker can work.
  await ok(updateDoc(ref(admin), { active: true, approvalStatus: "approved", disabledAt: null, departmentIds: ["it-dept", "hr"], updatedAt: now }));
  await ok(getDocs(board(req)));
});

test("admin user management: create staff, switch roles, disable and re-enable", async () => {
  const emp = await account("emp.direct");
  await denied(setDoc(doc(kasun.db, "users", emp.uid), profile(emp, "staff", ["hr"]))); // staff can't create accounts
  await ok(setDoc(doc(admin.db, "users", emp.uid), profile(emp, "staff", ["hr"])));
  await denied(setDoc(doc(admin.db, "users", emp.uid), profile(emp, "admin", []))); // no new admins
  await ok(updateDoc(doc(admin.db, "users", emp.uid), { role: "teamaker", departmentIds: ["hr", "it-dept"], updatedAt: now }));
  await denied(updateDoc(doc(admin.db, "users", emp.uid), { role: "admin", updatedAt: now }));
  await ok(updateDoc(doc(admin.db, "users", emp.uid), { role: "staff", departmentIds: ["hr"], displayName: "Emp Moved", updatedAt: now }));

  // Disabled: even reading their own order history is refused, and so is ordering.
  const mine = query(collection(kasun.db, "departments", "it-dept", "orders"), where("uid", "==", kasun.uid));
  await ok(getDocs(mine));
  await ok(updateDoc(doc(admin.db, "users", kasun.uid), { active: false, disabledAt: now, updatedAt: now }));
  await denied(getDocs(mine));
  const o = orderFor(kasun, "it-dept");
  await denied(setDoc(orderRef(kasun, o), o));
  await ok(getDoc(doc(kasun.db, "users", kasun.uid))); // the app reads this to show "disabled by admin"

  await ok(updateDoc(doc(admin.db, "users", kasun.uid), { active: true, disabledAt: null, updatedAt: now }));
  await ok(setDoc(orderRef(kasun, o), o));
});

test("a disabled account can't do anything; admin deletes a department", async () => {
  await ok(updateDoc(doc(admin.db, "users", sales.uid), { active: false, updatedAt: now }));
  const o = orderFor(sales, "sales");
  await denied(setDoc(orderRef(sales, o), o));
  await denied(getDoc(doc(sales.db, "departments", "sales", "menu", "current")));

  await denied(deleteDoc(doc(tmSales.db, "departments", "sales")));
  await ok(deleteDoc(doc(admin.db, "departments", "sales", "menu", "current")));
  await ok(deleteDoc(doc(admin.db, "departments", "sales")));
  await ok(deleteDoc(doc(admin.db, "users", sales.uid)));
});
