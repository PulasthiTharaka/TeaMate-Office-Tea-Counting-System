/**
 * Shared plumbing for the services: which backend is active, Firebase
 * initialisation, the connection-status badge, and the localStorage store
 * used in local mode.
 *
 *   • "firebase": Firebase Authentication (username + password, stored as
 *     Email/Password accounts) and Cloud Firestore with an offline cache.
 *   • "local":    everything in this browser's localStorage. Used when the
 *     VITE_FIREBASE_* variables are not set; great for demos, NOT secure.
 */
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  connectFirestoreEmulator,
} from "firebase/firestore";
import { loadJSON, saveJSON } from "../lib/storage.js";

const env = import.meta.env;
export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

/** Dev only: VITE_USE_EMULATORS=true talks to the local Auth + Firestore emulators (see README → Testing). */
export const useEmulators = env.VITE_USE_EMULATORS === "true";

export const backendMode =
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId ? "firebase" : "local";

/* ------------------------------------------------------------------ */
/* Firebase                                                            */
/* ------------------------------------------------------------------ */

let fb = null;

/** { app, auth, db }, created on first use. */
export function firebase() {
  if (fb) return fb;
  const app = getApps().some((a) => a.name === "[DEFAULT]") ? getApp() : initializeApp(firebaseConfig);
  let db;
  try {
    // Offline cache shared across tabs: writes made offline sync when back online.
    db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  } catch {
    db = getFirestore(app); // already initialised (e.g. after a hot reload)
  }
  const auth = getAuth(app);
  if (useEmulators) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  fb = { app, auth, db };
  return fb;
}

/** Usernames are stored as Email/Password accounts on a domain no mail is ever sent to. */
export const usernameToEmail = (username) => `${username}@${firebaseConfig.projectId || "teamate"}.firebaseapp.com`;

export function friendlyError(err) {
  const code = err?.code ?? "";
  if (code === "auth/operation-not-allowed" || code === "auth/configuration-not-found") {
    return "Enable Email/Password sign-in: Firebase Console → Authentication → Sign-in method → Email/Password.";
  }
  if (code === "not-found" || code === "firestore/not-found") {
    return "No Firestore database yet: Firebase Console → Firestore Database → Create database.";
  }
  if (code === "auth/invalid-api-key" || code === "auth/api-key-not-valid") return "The Firebase API key in .env is not valid.";
  if (code === "permission-denied") return "You don't have permission to do that (or the rules in firestore.rules aren't published).";
  if (code === "unavailable" || code === "auth/network-request-failed") return "Can't reach Firebase. Check your connection.";
  return err?.message || "Unknown error";
}

/** Rejects if the server doesn't answer in time (Firestore writes wait forever while offline). */
export const withTimeout = (promise, ms = 15000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error("Timed out"), { code: "timeout" })), ms)),
  ]);

/* ------------------------------------------------------------------ */
/* Connection status (header badge)                                    */
/* ------------------------------------------------------------------ */

const UNREACHABLE_MS = 15000;
const UNREACHABLE_MSG =
  "Signed in, but Cloud Firestore isn't answering. Check: Firebase Console → Firestore Database exists, " +
  "the rules are published (npm run deploy:rules), and your network allows firestore.googleapis.com.";

let status = { mode: backendMode, state: backendMode === "local" ? "local" : "connecting" };
const statusListeners = new Set();
let reachedServer = false;
let watchdog = null;

function setStatus(next) {
  status = { mode: backendMode, ...next };
  statusListeners.forEach((fn) => fn(status));
}

export function onStatus(fn) {
  fn(status);
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

/**
 * Called by every Firestore listener when a snapshot arrives. A new listener's first
 * snapshot always comes from the cache, so "offline" is decided by the browser's
 * connectivity (below), not by fromCache; any server snapshot means "live".
 */
export function reportSnapshot(snap) {
  if (backendMode !== "firebase" || snap.metadata.fromCache) return;
  reachedServer = true;
  if (status.state !== "live") setStatus({ state: "live" });
}

if (backendMode === "firebase" && typeof window !== "undefined") {
  window.addEventListener("offline", () => setStatus({ state: "offline" }));
  window.addEventListener("online", () => reachedServer && setStatus({ state: "live" }));
}

export function reportError(err) {
  if (backendMode !== "firebase") return;
  setStatus({ state: "error", error: friendlyError(err) });
}

/** Starts the "Firestore never answered" watchdog once a signed-in listener is running. */
export function armWatchdog() {
  if (backendMode !== "firebase" || watchdog || reachedServer) return;
  watchdog = setTimeout(() => {
    if (!reachedServer && navigator.onLine !== false) setStatus({ state: "error", error: UNREACHABLE_MSG });
  }, UNREACHABLE_MS);
}

/* ------------------------------------------------------------------ */
/* Local store                                                         */
/* ------------------------------------------------------------------ */

export const LOCAL_KEYS = {
  setup: "officemate.v4.setup",
  users: "officemate.v4.users", // profiles + salted password hashes
  session: "officemate.v4.session", // uid signed in on this browser
  departments: "officemate.v4.departments",
  menus: "officemate.v4.menus", // { deptId: menu }
  orders: "officemate.v4.orders",
  sessions: "officemate.v4.sessions", // { "dept_date_session": { readyAt, readyCount } }
};

const localListeners = new Set();
export const notifyLocal = () => localListeners.forEach((fn) => fn());

/** Calls emit() now, on every local write, and when another tab changes one of `keys`. */
export function listenLocal(emit, keys) {
  const onStorage = (e) => {
    if (e.key === null || keys.includes(e.key)) emit();
  };
  emit();
  localListeners.add(emit);
  window.addEventListener("storage", onStorage);
  return () => {
    localListeners.delete(emit);
    window.removeEventListener("storage", onStorage);
  };
}

export const readLocal = (key, fallback) => loadJSON(key, fallback);
export function writeLocal(key, value) {
  saveJSON(key, value);
  notifyLocal();
}

export const randomId = (n = 20) => {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
};

/**
 * Local-mode password hash. Local mode keeps everything in this browser, so this
 * only stops passwords being stored as plain text; it is not real security.
 */
export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // crypto.subtle needs a secure context (https or localhost); plain-http LAN testing falls back to FNV-1a.
  let h = 0x811c9dc5;
  for (const b of data) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return `fnv-${h.toString(16)}`;
}
