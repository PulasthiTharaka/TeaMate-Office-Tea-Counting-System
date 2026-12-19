/**
 * Orders and "Tea is ready" flags, scoped to a department.
 *
 *   departments/{deptId}/orders/{date}_{session}_{uid}_{random}   one order (a bundle of items)
 *   departments/{deptId}/sessions/{date}_{session}                { readyAt, readyCount }
 *
 * Who may do what is enforced by firestore.rules: staff create, edit and cancel
 * their own *pending* orders and confirm receipt of their own *served* orders;
 * the department's tea makers (and the admin) mark orders served, delete them,
 * reset a session and send "Tea is ready".
 *
 * To swap in another backend, re-implement the exported functions; the UI
 * only talks to the services.
 */
import { collection, deleteDoc, doc, getDoc, increment, onSnapshot, query, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { LOCAL_KEYS, backendMode, firebase, friendlyError, listenLocal, readLocal, reportError, reportSnapshot, withTimeout, writeLocal } from "./backend.js";
import { dedupeOrders, isServed, orderDoc, sessionKey, sortOrders } from "../lib/orders.js";
import { localDateKey } from "../lib/time.js";

/** Thrown when someone tries to change or cancel an order the tea maker has already served. */
export class OrderLockedError extends Error {
  constructor() {
    super("This order has already been served and is locked.");
    this.name = "OrderLockedError";
    this.code = "order-locked";
  }
}

/** Mark Served / Undo. Undo (back to pending) also clears any receipt confirmation. */
const servedPatch = (served, uid) => ({
  status: served ? "served" : "pending",
  servedAt: served ? Date.now() : null,
  servedBy: served ? uid ?? null : null,
  receivedAt: null,
  confirmedBy: null,
});

const KEEP_DAYS = 180; // local mode keeps about six months of history

/* ------------------------------------------------------------------ */
/* Local backend                                                       */
/* ------------------------------------------------------------------ */

const readOrders = () => dedupeOrders(readLocal(LOCAL_KEYS.orders, []) ?? []);
function writeOrders(list) {
  const oldest = new Date();
  oldest.setDate(oldest.getDate() - KEEP_DAYS);
  const cutoff = localDateKey(oldest);
  writeLocal(LOCAL_KEYS.orders, list.filter((o) => o.date >= cutoff).map(orderDoc));
}
/** Local mode only: removes every order on this device (users, departments and menus stay). */
export function clearLocalOrders() {
  writeLocal(LOCAL_KEYS.orders, []);
}
const readSessions = () => readLocal(LOCAL_KEYS.sessions, {}) ?? {};
const metaKey = (dept, date, session) => `${dept}_${sessionKey(date, session)}`;

const local = {
  subscribeOrders(filter, cb) {
    return listenLocal(() => cb(sortOrders(readOrders().filter(filter))), [LOCAL_KEYS.orders]);
  },
  subscribeMeta(dept, date, session, cb) {
    return listenLocal(() => cb(readSessions()[metaKey(dept, date, session)] ?? {}), [LOCAL_KEYS.sessions]);
  },
  async save(order) {
    const all = readOrders();
    if (isServed(all.find((o) => o.id === order.id))) throw new OrderLockedError();
    writeOrders([...all.filter((o) => o.id !== order.id), order]);
  },
  async cancel(order) {
    const all = readOrders();
    if (isServed(all.find((o) => o.id === order.id))) throw new OrderLockedError();
    writeOrders(all.filter((o) => o.id !== order.id));
  },
  async setServed(order, served, uid) {
    writeOrders(readOrders().map((o) => (o.id === order.id ? { ...o, ...servedPatch(served, uid) } : o)));
  },
  async confirm(order, uid) {
    const current = readOrders().find((o) => o.id === order.id);
    if (!isServed(current)) throw new Error("This order hasn't been served yet.");
    if (current.receivedAt) return;
    writeOrders(readOrders().map((o) => (o.id === order.id ? { ...o, receivedAt: Date.now(), confirmedBy: uid } : o)));
  },
  async remove(order) {
    writeOrders(readOrders().filter((o) => o.id !== order.id));
  },
  async reset(dept, date, session, ids) {
    writeOrders(readOrders().filter((o) => !ids.includes(o.id)));
    const sessions = readSessions();
    delete sessions[metaKey(dept, date, session)];
    writeLocal(LOCAL_KEYS.sessions, sessions);
  },
  async notifyReady(dept, date, session) {
    const sessions = readSessions();
    const key = metaKey(dept, date, session);
    sessions[key] = { date, session, readyAt: Date.now(), readyCount: (sessions[key]?.readyCount ?? 0) + 1 };
    writeLocal(LOCAL_KEYS.sessions, sessions);
  },
};

/* ------------------------------------------------------------------ */
/* Firebase backend                                                    */
/* ------------------------------------------------------------------ */

const ordersCol = (dept) => collection(firebase().db, "departments", dept, "orders");
const orderRef = (order) => doc(firebase().db, "departments", order.dept, "orders", order.id);
const metaRef = (dept, date, session) => doc(firebase().db, "departments", dept, "sessions", sessionKey(date, session));

async function guarded(fn) {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof OrderLockedError) throw err;
    throw new Error(friendlyError(err));
  }
}

const remote = {
  subscribeOrders(q, cb) {
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        reportSnapshot(snap);
        cb(sortOrders(dedupeOrders(snap.docs.map((d) => d.data()))));
      },
      reportError
    );
  },
  subscribeMeta(dept, date, session, cb) {
    return onSnapshot(
      metaRef(dept, date, session),
      (snap) => {
        reportSnapshot(snap);
        cb(snap.exists() ? snap.data() : {});
      },
      reportError
    );
  },
  save: (order) =>
    guarded(async () => {
      // Friendly early check; firestore.rules enforces the same lock on the server.
      const current = await getDoc(orderRef(order)).catch(() => null);
      if (isServed(current?.data())) throw new OrderLockedError();
      try {
        await setDoc(orderRef(order), orderDoc(order));
      } catch (err) {
        if (err?.code === "permission-denied" && current?.exists()) throw new OrderLockedError();
        throw err;
      }
    }),
  cancel: (order) =>
    guarded(async () => {
      const current = await getDoc(orderRef(order)).catch(() => null);
      if (isServed(current?.data())) throw new OrderLockedError();
      await deleteDoc(orderRef(order));
    }),
  // Touches only status, servedAt and the receipt fields: exactly the change firestore.rules allows the tea maker.
  setServed: (order, served, uid) => guarded(() => updateDoc(orderRef(order), servedPatch(served, uid))),
  // The employee's "Confirm Received": only receivedAt + confirmedBy, on their own served order.
  confirm: (order, uid) => guarded(() => updateDoc(orderRef(order), { receivedAt: Date.now(), confirmedBy: uid })),
  remove: (order) => guarded(() => deleteDoc(orderRef(order))),
  reset: (dept, date, session, ids) =>
    guarded(async () => {
      const { db } = firebase();
      const refs = [...ids.map((id) => doc(db, "departments", dept, "orders", id)), metaRef(dept, date, session)];
      for (let i = 0; i < refs.length; i += 450) {
        const batch = writeBatch(db);
        refs.slice(i, i + 450).forEach((r) => batch.delete(r));
        await withTimeout(batch.commit());
      }
    }),
  notifyReady: (dept, date, session) =>
    guarded(() => setDoc(metaRef(dept, date, session), { date, session, readyAt: Date.now(), readyCount: increment(1) }, { merge: true })),
};

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

const isFirebase = backendMode === "firebase";
const impl = isFirebase ? remote : local;

/** Tea maker: every order in a department for one date + session (live). */
export function subscribeBoard(dept, date, session, cb) {
  if (!isFirebase) return local.subscribeOrders((o) => o.dept === dept && o.date === date && o.session === session, cb);
  return remote.subscribeOrders(query(ordersCol(dept), where("date", "==", date), where("session", "==", session)), cb);
}

/** Staff: all of one person's orders in a department (their history; today's orders included). */
export function subscribeMyOrders(dept, uid, cb) {
  if (!isFirebase) return local.subscribeOrders((o) => o.dept === dept && o.uid === uid, cb);
  return remote.subscribeOrders(query(ordersCol(dept), where("uid", "==", uid)), cb);
}

/** Tea maker / admin: a department's orders from `fromDate` (YYYY-MM-DD) onwards. */
export function subscribeDeptOrders(dept, fromDate, cb) {
  if (!isFirebase) return local.subscribeOrders((o) => o.dept === dept && o.date >= fromDate, cb);
  return remote.subscribeOrders(query(ordersCol(dept), where("date", ">=", fromDate)), cb);
}

/** The session's "Tea is ready" flag: cb({ readyAt?, readyCount? }). */
export const subscribeSessionMeta = (dept, date, session, cb) => impl.subscribeMeta(dept, date, session, cb);

/**
 * Creates or updates an order. Firestore writes resolve only once the server has
 * them, but the change shows up at once through the live listeners, so callers
 * shouldn't block the UI on this promise. Rejects with OrderLockedError once served.
 */
export const saveOrder = (order) => impl.save(order);
/** Staff: cancel their own pending order. Rejects with OrderLockedError once served. */
export const cancelOrder = (order) => impl.cancel(order);
/** Tea maker: mark one group's order served (locks it for the employee) / undo. uid: who served it. */
export const setServed = (order, served, uid) => impl.setServed(order, served, uid);
/** Employee: "Confirm Received" on their own served order (records receivedAt + confirmedBy). */
export const confirmReceived = (order, uid) => impl.confirm(order, uid);
/** Tea maker: delete any order in their department. */
export const deleteOrder = (order) => impl.remove(order);
/** Tea maker: deletes the session's orders and its tea-ready flag. */
export const resetSession = (dept, date, session, ids) => impl.reset(dept, date, session, ids);
/** Tea maker: shows "Tea is ready" on every open device in the department. */
export const notifyTeaReady = (dept, date, session) => impl.notifyReady(dept, date, session);
