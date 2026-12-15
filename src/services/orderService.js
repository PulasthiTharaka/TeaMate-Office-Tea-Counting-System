/**
 * orderService — the only module that knows where orders and the menu live.
 *
 * Two backends share one interface:
 *   • "firebase": Cloud Firestore with real-time listeners, anonymous auth and
 *     an offline cache. Used when the VITE_FIREBASE_* env vars are set.
 *   • "local":    localStorage on this device only (syncs between tabs).
 *     Used automatically when Firebase isn't configured, so the app always runs.
 *
 * To swap in another backend (e.g. Supabase), re-implement the exported
 * functions below; nothing else in the app talks to the database.
 *
 * Firestore layout:
 *   orders/{date}_{session}_{nameKey}   one document per person per session
 *   sessions/{date}_{session}           { readyAt, readyCount } for "Tea is ready"
 *   config/menu                         { drinks, sugars, extras, snacks } kitchen menu
 *
 * The deterministic order id is what enforces "one order per person": a second
 * submission overwrites the same document instead of adding a new one, and
 * firestore.rules refuses that overwrite once the order has been served.
 */
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInAnonymously } from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  query,
  where,
  onSnapshot,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  increment,
} from "firebase/firestore";
import { dedupeOrders, sessionKey } from "../lib/orders.js";
import { cloneDefaultMenu, normalizeMenu } from "../lib/menu.js";
import { ORDERS_KEY, META_KEY, MENU_KEY, loadJSON, saveJSON } from "../lib/storage.js";
import { localDateKey } from "../lib/time.js";

const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const backendMode =
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId ? "firebase" : "local";

/** Thrown when someone tries to replace an order the kitchen has already served. */
export class OrderLockedError extends Error {
  constructor() {
    super("This order has already been served and is locked.");
    this.name = "OrderLockedError";
    this.code = "order-locked";
  }
}

const CACHE_DAYS = 14;

/* ------------------------------------------------------------------ */
/* Local cache (also the whole store in local mode)                    */
/* ------------------------------------------------------------------ */

function readAllCached() {
  const raw = loadJSON(ORDERS_KEY, []);
  return dedupeOrders(Array.isArray(raw) ? raw : []);
}

function writeAllCached(orders) {
  const oldest = new Date();
  oldest.setDate(oldest.getDate() - CACHE_DAYS);
  const cutoff = localDateKey(oldest);
  saveJSON(
    ORDERS_KEY,
    orders.filter((o) => o.date >= cutoff)
  );
}

function readCachedSession(date, session) {
  return readAllCached().filter((o) => o.date === date && o.session === session);
}

/** Replaces one session's slice of the cache with `orders`. */
function writeCachedSession(date, session, orders) {
  const others = readAllCached().filter((o) => !(o.date === date && o.session === session));
  writeAllCached([...others, ...orders]);
}

function readMetaMap() {
  const m = loadJSON(META_KEY, {});
  return m && typeof m === "object" ? m : {};
}

function readCachedMenu() {
  const raw = loadJSON(MENU_KEY, null);
  return raw ? normalizeMenu(raw) : cloneDefaultMenu();
}

/* ------------------------------------------------------------------ */
/* Local backend                                                       */
/* ------------------------------------------------------------------ */

const localListeners = new Set();
const notifyLocal = () => localListeners.forEach((fn) => fn());

function listenLocal(emit, keys) {
  const onStorage = (e) => {
    if (e.key === null || keys.includes(e.key)) emit();
  };
  emit();
  localListeners.add(emit);
  window.addEventListener("storage", onStorage); // other tabs on this device
  return () => {
    localListeners.delete(emit);
    window.removeEventListener("storage", onStorage);
  };
}

const local = {
  subscribe(date, session, { onOrders, onMeta, onStatus }) {
    onStatus({ mode: "local", state: "local" });
    return listenLocal(() => {
      onOrders(readCachedSession(date, session));
      onMeta(readMetaMap()[sessionKey(date, session)] ?? {});
    }, [ORDERS_KEY, META_KEY]);
  },
  subscribeMenu(onMenu) {
    return listenLocal(() => onMenu(readCachedMenu()), [MENU_KEY]);
  },
  async upsert(order) {
    const all = readAllCached();
    if (all.find((o) => o.id === order.id)?.status === "served") throw new OrderLockedError();
    writeAllCached([...all.filter((o) => o.id !== order.id), order]);
    notifyLocal();
  },
  async setServed(order, served) {
    // updatedAt is left alone on purpose: it marks the customer's last edit (see firestore.rules).
    writeAllCached(
      readAllCached().map((o) =>
        o.id === order.id ? { ...o, status: served ? "served" : "pending", servedAt: served ? Date.now() : null } : o
      )
    );
    notifyLocal();
  },
  async remove(id) {
    writeAllCached(readAllCached().filter((o) => o.id !== id));
    notifyLocal();
  },
  async cancel(id) {
    const all = readAllCached();
    if (all.find((o) => o.id === id)?.status === "served") throw new OrderLockedError();
    writeAllCached(all.filter((o) => o.id !== id));
    notifyLocal();
  },
  async reset(date, session) {
    writeCachedSession(date, session, []);
    const meta = readMetaMap();
    delete meta[sessionKey(date, session)];
    saveJSON(META_KEY, meta);
    notifyLocal();
  },
  async notifyReady(date, session) {
    const meta = readMetaMap();
    const key = sessionKey(date, session);
    meta[key] = { date, session, readyAt: Date.now(), readyCount: (meta[key]?.readyCount ?? 0) + 1 };
    saveJSON(META_KEY, meta);
    notifyLocal();
  },
  async saveMenu(menu) {
    saveJSON(MENU_KEY, { ...normalizeMenu(menu), updatedAt: Date.now() });
    notifyLocal();
  },
};

/* ------------------------------------------------------------------ */
/* Firebase backend                                                    */
/* ------------------------------------------------------------------ */

let db = null;
let authReady = null;

function friendlyError(err) {
  const code = err?.code ?? "";
  if (code === "auth/operation-not-allowed" || code === "auth/admin-restricted-operation") {
    return "Enable Anonymous sign-in: Firebase Console → Authentication → Sign-in method.";
  }
  if (code === "auth/invalid-api-key" || code === "auth/api-key-not-valid") {
    return "The Firebase API key in .env is not valid.";
  }
  if (code === "permission-denied" || code === "firestore/permission-denied") {
    return "Firestore refused the request. Publish the rules in firestore.rules.";
  }
  return err?.message || "Unknown error";
}

function initFirebase() {
  if (db) return;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  try {
    // Offline cache shared across tabs: writes made offline sync when back online.
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    db = getFirestore(app); // already initialised (e.g. after a hot reload)
  }

  const auth = getAuth(app);
  authReady = new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, (user) => {
      if (user) {
        stop();
        resolve(user);
      }
    });
    signInAnonymously(auth).catch((err) => {
      if (!auth.currentUser) {
        stop();
        reject(err);
      }
    });
  });
  authReady.catch(() => {}); // surfaced through onStatus / the write promises instead
}

/*
 * Firestore write promises only resolve once the server acknowledges them, so
 * offline they stay pending (the change is already applied to the local cache
 * and shows up instantly through onSnapshot). Callers should not block the UI
 * on them; they are only useful for catching errors.
 */
async function withAuth(fn) {
  initFirebase();
  try {
    await authReady;
    return await fn();
  } catch (err) {
    if (err instanceof OrderLockedError) throw err;
    throw new Error(friendlyError(err));
  }
}

const firebase = {
  subscribe(date, session, { onOrders, onMeta, onStatus }) {
    initFirebase();
    let cancelled = false;
    const stops = [];
    const fail = (err) => !cancelled && onStatus({ mode: "firebase", state: "error", error: friendlyError(err) });

    onOrders(readCachedSession(date, session)); // instant paint from the last known state
    onStatus({ mode: "firebase", state: "connecting" });

    authReady
      .then(() => {
        if (cancelled) return;
        const q = query(collection(db, "orders"), where("date", "==", date), where("session", "==", session));
        stops.push(
          onSnapshot(
            q,
            { includeMetadataChanges: true },
            (snap) => {
              const orders = dedupeOrders(snap.docs.map((d) => d.data()));
              writeCachedSession(date, session, orders);
              onOrders(orders);
              onStatus({
                mode: "firebase",
                state: snap.metadata.fromCache ? "offline" : "live",
                pendingWrites: snap.metadata.hasPendingWrites,
              });
            },
            fail
          )
        );
        stops.push(
          onSnapshot(doc(db, "sessions", sessionKey(date, session)), (snap) => onMeta(snap.exists() ? snap.data() : {}), fail)
        );
      })
      .catch(fail);

    return () => {
      cancelled = true;
      stops.forEach((stop) => stop());
    };
  },

  subscribeMenu(onMenu) {
    initFirebase();
    let cancelled = false;
    let stop = null;
    onMenu(readCachedMenu());
    authReady
      .then(() => {
        if (cancelled) return;
        stop = onSnapshot(
          doc(db, "config", "menu"),
          (snap) => {
            // No document yet means nobody has edited the menu: use the defaults.
            const menu = snap.exists() ? normalizeMenu(snap.data()) : cloneDefaultMenu();
            saveJSON(MENU_KEY, menu);
            onMenu(menu);
          },
          () => {} // connection problems are already reported by the orders listener
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      stop?.();
    };
  },

  upsert: (order) =>
    withAuth(async () => {
      const ref = doc(db, "orders", order.id);
      // Friendly early check; firestore.rules enforces the same lock on the server.
      const current = await getDoc(ref).catch(() => null);
      if (current?.exists() && current.data().status === "served") throw new OrderLockedError();
      try {
        await setDoc(ref, order);
      } catch (err) {
        if (err?.code === "permission-denied" && current?.exists()) throw new OrderLockedError();
        throw err;
      }
    }),

  // Touches only status + servedAt: firestore.rules allows exactly that change on a served
  // order (the kitchen's Undo), while any customer resubmission also changes updatedAt.
  setServed: (order, served) =>
    withAuth(() =>
      updateDoc(doc(db, "orders", order.id), {
        status: served ? "served" : "pending",
        servedAt: served ? Date.now() : null,
      })
    ),

  remove: (id) => withAuth(() => deleteDoc(doc(db, "orders", id))),

  cancel: (id) =>
    withAuth(async () => {
      const ref = doc(db, "orders", id);
      const current = await getDoc(ref).catch(() => null);
      if (current?.exists() && current.data().status === "served") throw new OrderLockedError();
      await deleteDoc(ref);
    }),

  reset: (date, session, ids) =>
    withAuth(async () => {
      // Firestore batches are capped at 500 writes; chunk so a reset never fails for that reason.
      const refs = [...ids.map((id) => doc(db, "orders", id)), doc(db, "sessions", sessionKey(date, session))];
      for (let i = 0; i < refs.length; i += 450) {
        const batch = writeBatch(db);
        refs.slice(i, i + 450).forEach((ref) => batch.delete(ref));
        await batch.commit();
      }
    }),

  notifyReady: (date, session) =>
    withAuth(() =>
      setDoc(
        doc(db, "sessions", sessionKey(date, session)),
        { date, session, readyAt: Date.now(), readyCount: increment(1) },
        { merge: true }
      )
    ),

  saveMenu: (menu) =>
    withAuth(() => setDoc(doc(db, "config", "menu"), { ...normalizeMenu(menu), updatedAt: Date.now() })),
};

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

const impl = backendMode === "firebase" ? firebase : local;

/**
 * Live-subscribes to one session's orders and its tea-ready flag.
 * handlers: { onOrders(orders[]), onMeta({readyAt?}), onStatus({mode, state, error?}) }
 * state is "local" | "connecting" | "live" | "offline" | "error". Returns an unsubscribe function.
 */
export const subscribeSession = (date, session, handlers) => impl.subscribe(date, session, handlers);

/** Live-subscribes to the kitchen menu. Calls onMenu(menu) immediately with the cached copy. */
export const subscribeMenu = (onMenu) => impl.subscribeMenu(onMenu);

/** Replaces the whole menu document (kitchen CRUD). */
export const saveMenu = (menu) => impl.saveMenu(menu);

/**
 * Creates or replaces the order with `order.id` (one per person per session).
 * Rejects with OrderLockedError if that order has already been served.
 */
export const upsertOrder = (order) => impl.upsert(order);
export const saveOrder = upsertOrder;
/** Kitchen: mark served / undo. */
export const setServed = (order, served) => impl.setServed(order, served);
/** Kitchen: delete any order, served or not. */
export const deleteOrder = (id) => impl.remove(id);
/** Customer: cancel their own order. Rejects with OrderLockedError once it has been served. */
export const cancelOrder = (id) => impl.cancel(id);
/** Deletes every order in `ids` plus the session's tea-ready flag. */
export const resetSession = (date, session, ids) => impl.reset(date, session, ids);
/** Broadcasts "Tea is ready" to every open device for this session. */
export const notifyTeaReady = (date, session) => impl.notifyReady(date, session);
