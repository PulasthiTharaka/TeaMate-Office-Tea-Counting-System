/**
 * Accounts and roles.
 *
 * Firebase mode: usernames are Firebase Authentication Email/Password accounts
 * (username@<project>.firebaseapp.com; no email is ever sent). Each account has
 * a profile in users/{uid} with its role and departments, and firestore.rules
 * reads that profile to decide what the account may do.
 *
 *   config/setup   { adminUid }   written once, together with the first admin's
 *                                 profile, by the first-run setup screen.
 *
 * Local mode: the same data in localStorage (see backend.js), for demos.
 */
import { initializeApp, getApps } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  initializeAuth,
  inMemoryPersistence,
  connectAuthEmulator,
} from "firebase/auth";
import { collection, deleteDoc, doc, getDoc, getDocFromServer, onSnapshot, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import {
  LOCAL_KEYS,
  armWatchdog,
  backendMode,
  firebase,
  firebaseConfig,
  friendlyError,
  hashPassword,
  listenLocal,
  randomId,
  readLocal,
  useEmulators,
  reportError,
  reportSnapshot,
  usernameToEmail,
  withTimeout,
  writeLocal,
} from "./backend.js";
import {
  PASSWORD_MIN,
  accessBlock,
  cleanDisplayName,
  isValidUsername,
  normalizeProfile,
  normalizeUsername,
  profileDoc,
} from "../lib/users.js";

/** Errors the UI shows in the user's language (by code); anything else shows its message. */
export class AuthError extends Error {
  constructor(code, message = code) {
    super(message);
    this.name = "AuthError";
    this.code = code; // "bad-login" | "username-taken" | "setup-done" | "invalid" | "disabled" | "pending" | "rejected"
  }
}

function checkCredentials(username, password) {
  if (!isValidUsername(username)) throw new AuthError("invalid", "Invalid username");
  if (String(password ?? "").length < PASSWORD_MIN) throw new AuthError("invalid", "Password too short");
}

function newProfile({ uid, username, displayName, role, departmentIds = [], active = true, approvalStatus = "none" }) {
  const now = Date.now();
  return normalizeProfile({
    uid,
    username: normalizeUsername(username),
    displayName: cleanDisplayName(displayName),
    role,
    departmentIds,
    active,
    disabledAt: active ? null : now,
    approvalStatus,
    createdAt: now,
    updatedAt: now,
  });
}

/** What a self sign-up creates: an active staff account, or a blocked tea maker request awaiting the admin. */
const signUpProfile = ({ uid, username, displayName, deptId, requestTeaMaker }) =>
  requestTeaMaker
    ? newProfile({ uid, username, displayName, role: "teamaker", departmentIds: [deptId], active: false, approvalStatus: "pending" })
    : newProfile({ uid, username, displayName, role: "staff", departmentIds: [deptId] });

/** Turns an admin edit into profile fields; disabling stamps disabledAt, enabling clears it. */
function patchFields(patch) {
  const f = { updatedAt: Date.now() };
  if (patch.displayName != null) f.displayName = cleanDisplayName(patch.displayName);
  if (patch.departmentIds != null) f.departmentIds = patch.departmentIds;
  if (patch.role === "staff" || patch.role === "teamaker") f.role = patch.role;
  if (patch.approvalStatus != null) f.approvalStatus = patch.approvalStatus;
  if (patch.active != null) {
    f.active = Boolean(patch.active);
    f.disabledAt = patch.active ? null : Date.now();
  }
  return f;
}

/* ------------------------------------------------------------------ */
/* Local backend                                                       */
/* ------------------------------------------------------------------ */

const readUsers = () => {
  const list = readLocal(LOCAL_KEYS.users, []);
  return Array.isArray(list) ? list : [];
};

async function localAddUser({ username, password, ...rest }) {
  const users = readUsers();
  const uname = normalizeUsername(username);
  if (users.some((u) => u.username === uname)) throw new AuthError("username-taken");
  const salt = randomId(12);
  const profile = newProfile({ ...rest, uid: randomId(20), username: uname });
  writeLocal(LOCAL_KEYS.users, [...users, { ...profileDoc(profile), salt, hash: await hashPassword(password, salt) }]);
  return profile;
}

/** Local mode only: VITE_ADMIN_USERNAME / VITE_ADMIN_PASSWORD create the admin automatically (demo convenience). */
let seeding = null;
function seedLocalAdmin() {
  const username = normalizeUsername(import.meta.env.VITE_ADMIN_USERNAME);
  const password = String(import.meta.env.VITE_ADMIN_PASSWORD ?? "");
  if (seeding || readLocal(LOCAL_KEYS.setup, null) || !isValidUsername(username) || password.length < PASSWORD_MIN) return;
  seeding = localAddUser({ username, password, displayName: "Super Admin", role: "admin" })
    .then((p) => writeLocal(LOCAL_KEYS.setup, { adminUid: p.uid, createdAt: Date.now() }))
    .catch(() => {});
}

const local = {
  subscribeSetup(cb) {
    seedLocalAdmin();
    return listenLocal(() => cb({ ready: true, hasAdmin: Boolean(readLocal(LOCAL_KEYS.setup, null)?.adminUid) }), [LOCAL_KEYS.setup]);
  },

  subscribeAuth(cb) {
    return listenLocal(() => {
      const uid = readLocal(LOCAL_KEYS.session, null)?.uid;
      if (!uid) return cb({ status: "signedOut", profile: null });
      const profile = normalizeProfile(readUsers().find((u) => u.uid === uid));
      if (!profile) return cb({ status: "noProfile", profile: null });
      cb({ status: profile.active ? "signedIn" : "disabled", profile });
    }, [LOCAL_KEYS.session, LOCAL_KEYS.users]);
  },

  async createAdmin({ username, displayName, password }) {
    if (readLocal(LOCAL_KEYS.setup, null)?.adminUid) throw new AuthError("setup-done");
    const p = await localAddUser({ username, password, displayName, role: "admin" });
    writeLocal(LOCAL_KEYS.setup, { adminUid: p.uid, createdAt: Date.now() });
    writeLocal(LOCAL_KEYS.session, { uid: p.uid });
  },

  async signIn(username, password) {
    const u = readUsers().find((x) => x.username === normalizeUsername(username));
    if (!u || (await hashPassword(password, u.salt)) !== u.hash) throw new AuthError("bad-login");
    const block = accessBlock(normalizeProfile(u));
    if (block) throw new AuthError(block);
    writeLocal(LOCAL_KEYS.session, { uid: u.uid });
  },

  async signUp({ username, displayName, password, deptId, requestTeaMaker }) {
    const draft = signUpProfile({ uid: "x", username, displayName, deptId, requestTeaMaker });
    const p = await localAddUser({ username, password, ...draft });
    if (p.active) writeLocal(LOCAL_KEYS.session, { uid: p.uid });
    return p.active ? "signedIn" : "pending";
  },

  async signOut() {
    writeLocal(LOCAL_KEYS.session, null);
  },

  subscribeUsers(cb) {
    return listenLocal(() => cb(readUsers().map(normalizeProfile).filter(Boolean)), [LOCAL_KEYS.users]);
  },

  async createUser({ username, displayName, password, role, departmentIds }) {
    await localAddUser({ username, password, displayName, role, departmentIds });
  },

  async updateUser(uid, patch) {
    writeLocal(
      LOCAL_KEYS.users,
      readUsers().map((u) => (u.uid === uid ? { ...u, ...profileDoc(normalizeProfile({ ...u, ...patchFields(patch) })) } : u))
    );
  },

  async removeUser(uid) {
    writeLocal(LOCAL_KEYS.users, readUsers().filter((u) => u.uid !== uid));
  },
};

/* ------------------------------------------------------------------ */
/* Firebase backend                                                    */
/* ------------------------------------------------------------------ */

// While sign-up is writing the new profile, don't report "noProfile" for the fresh account.
let creatingProfile = false;

function mapAuthError(err) {
  const code = err?.code ?? "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code)) {
    return new AuthError("bad-login");
  }
  if (code === "auth/email-already-in-use") return new AuthError("username-taken");
  if (code === "auth/too-many-requests") return new AuthError("throttled", "Too many attempts. Wait a minute and try again.");
  if (err instanceof AuthError) return err;
  return new AuthError("other", friendlyError(err));
}

/** A second Firebase app, so the admin can create accounts without being signed out. */
let adminHelperAuth = null;
function helperAuth() {
  if (adminHelperAuth) return adminHelperAuth;
  const app = getApps().find((a) => a.name === "teamate-admin-helper") ?? initializeApp(firebaseConfig, "teamate-admin-helper");
  adminHelperAuth = initializeAuth(app, { persistence: inMemoryPersistence });
  if (useEmulators) connectAuthEmulator(adminHelperAuth, "http://127.0.0.1:9099", { disableWarnings: true });
  return adminHelperAuth;
}

/** Creates the auth account, then the profile; removes the account again if the profile can't be written. */
async function createWithProfile(auth, { username, password }, writeProfile) {
  creatingProfile = true;
  let cred;
  try {
    cred = await createUserWithEmailAndPassword(auth, usernameToEmail(normalizeUsername(username)), password);
    await withTimeout(writeProfile(cred.user.uid));
    return cred.user.uid;
  } catch (err) {
    await cred?.user.delete().catch(() => {});
    throw mapAuthError(err);
  } finally {
    creatingProfile = false;
  }
}

const remote = {
  subscribeSetup(cb) {
    const { db } = firebase();
    // "No admin yet" is only believed when the server says so: an empty offline cache must
    // never offer the setup screen. If the server never answers, fall back to Sign In.
    let answered = false;
    const fallback = setTimeout(() => {
      if (!answered) cb({ ready: true, hasAdmin: true });
    }, 15000);
    const stop = onSnapshot(
      doc(db, "config", "setup"),
      { includeMetadataChanges: true },
      (snap) => {
        reportSnapshot(snap);
        const hasAdmin = snap.exists() && Boolean(snap.data().adminUid);
        if (!hasAdmin && snap.metadata.fromCache) return;
        answered = true;
        cb({ ready: true, hasAdmin });
      },
      (err) => {
        reportError(err);
        answered = true;
        cb({ ready: true, hasAdmin: true, error: friendlyError(err) }); // don't offer setup if we can't tell
      }
    );
    return () => {
      clearTimeout(fallback);
      stop();
    };
  },

  subscribeAuth(cb) {
    const { auth, db } = firebase();
    let stopProfile = null;
    const emit = cb;
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopProfile?.();
      stopProfile = null;
      if (!user) return emit({ status: "signedOut", profile: null });
      emit({ status: "loading", profile: null });
      armWatchdog();
      stopProfile = onSnapshot(
        doc(db, "users", user.uid),
        { includeMetadataChanges: true },
        (snap) => {
          reportSnapshot(snap);
          // A profile this browser just wrote (sign-up, first-run setup) isn't on the server yet:
          // other listeners opened now would be refused by the rules, so wait for the commit.
          if (snap.metadata.hasPendingWrites) return;
          if (!snap.exists()) {
            if (creatingProfile || snap.metadata.fromCache) return; // still being written / not confirmed yet
            return emit({ status: "noProfile", profile: null });
          }
          const profile = normalizeProfile(snap.data());
          // A cached "disabled" copy may be stale (the admin may have re-enabled the account):
          // only the server's word signs someone out.
          if (!profile?.active && snap.metadata.fromCache) return;
          emit({ status: profile?.active ? "signedIn" : "disabled", profile });
        },
        (err) => {
          reportError(err);
          emit({ status: "error", profile: null, error: friendlyError(err) });
        }
      );
    });
    return () => {
      stopAuth();
      stopProfile?.();
    };
  },

  async createAdmin({ username, displayName, password }) {
    const { auth, db } = firebase();
    await createWithProfile(auth, { username, password }, (uid) => {
      const batch = writeBatch(db);
      batch.set(doc(db, "users", uid), profileDoc(newProfile({ uid, username, displayName, role: "admin" })));
      batch.set(doc(db, "config", "setup"), { adminUid: uid, createdAt: Date.now() });
      return batch.commit().catch((err) => {
        throw err?.code === "permission-denied" ? new AuthError("setup-done") : err;
      });
    });
  },

  async signIn(username, password) {
    const { auth, db } = firebase();
    let cred;
    try {
      cred = await signInWithEmailAndPassword(auth, usernameToEmail(normalizeUsername(username)), password);
    } catch (err) {
      throw mapAuthError(err);
    }
    // Disabled, pending and rejected accounts are turned away at the door (the rules block them anyway).
    const ref = doc(db, "users", cred.user.uid);
    const snap = await withTimeout(getDocFromServer(ref)).catch(() => getDoc(ref).catch(() => null));
    const block = snap?.exists() ? accessBlock(normalizeProfile(snap.data())) : null;
    if (block) {
      await fbSignOut(auth).catch(() => {});
      throw new AuthError(block);
    }
  },

  async signUp({ username, displayName, password, deptId, requestTeaMaker }) {
    const { auth, db } = firebase();
    await createWithProfile(auth, { username, password }, (uid) =>
      setDoc(doc(db, "users", uid), profileDoc(signUpProfile({ uid, username, displayName, deptId, requestTeaMaker })))
    );
    if (!requestTeaMaker) return "signedIn";
    await fbSignOut(auth).catch(() => {}); // a request can't do anything until the admin approves it
    return "pending";
  },

  signOut: () => fbSignOut(firebase().auth),

  subscribeUsers(cb) {
    const { db } = firebase();
    return onSnapshot(
      collection(db, "users"),
      (snap) => {
        reportSnapshot(snap);
        cb(snap.docs.map((d) => normalizeProfile(d.data())).filter(Boolean));
      },
      reportError
    );
  },

  async createUser({ username, displayName, password, role, departmentIds }) {
    const { db } = firebase();
    const auth = helperAuth();
    try {
      await createWithProfile(auth, { username, password }, (uid) =>
        // Written by the admin's own session (the main app), which the rules allow.
        setDoc(doc(db, "users", uid), profileDoc(newProfile({ uid, username, displayName, role, departmentIds })))
      );
    } finally {
      await fbSignOut(auth).catch(() => {});
    }
  },

  updateUser: (uid, patch) => withTimeout(updateDoc(doc(firebase().db, "users", uid), patchFields(patch))),

  // Removes the TeaMate profile, which is what every rule checks. The login itself stays in
  // Firebase Authentication (deleting other users needs the Admin SDK); it can't do anything.
  removeUser: (uid) => withTimeout(deleteDoc(doc(firebase().db, "users", uid))),
};

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

const impl = backendMode === "firebase" ? remote : local;

/** cb({ ready, hasAdmin }): whether the first-run admin setup has been done. */
export const subscribeSetup = (cb) => impl.subscribeSetup(cb);

/** cb({ status: "loading" | "signedOut" | "signedIn" | "disabled" | "noProfile" | "error", profile }). */
export const subscribeAuth = (cb) => impl.subscribeAuth(cb);

export async function createAdmin({ username, displayName, password }) {
  checkCredentials(username, password);
  return impl.createAdmin({ username: normalizeUsername(username), displayName, password });
}

export async function signIn(username, password) {
  if (!isValidUsername(username) || !password) throw new AuthError("bad-login");
  return impl.signIn(normalizeUsername(username), password);
}

/**
 * Self sign-up. Staff are signed straight in ("signedIn"); a Tea Maker request is created
 * disabled and pending, and the caller is left signed out ("pending") until the admin approves.
 */
export async function signUp({ username, displayName, password, deptId, requestTeaMaker = false }) {
  checkCredentials(username, password);
  return impl.signUp({ username: normalizeUsername(username), displayName, password, deptId, requestTeaMaker });
}

export const signOut = () => impl.signOut();

/* Admin only (enforced by firestore.rules in Firebase mode). */
export const subscribeUsers = (cb) => impl.subscribeUsers(cb);

/** Admin: creates a staff (one department) or tea maker (one or more) account; the admin stays signed in. */
export async function createUser({ username, displayName, password, role, departmentIds }) {
  checkCredentials(username, password);
  if (role !== "staff" && role !== "teamaker") throw new AuthError("invalid", "Invalid role");
  return impl.createUser({ username: normalizeUsername(username), displayName, password, role, departmentIds });
}

/** Admin: { displayName?, departmentIds?, role? (staff ↔ teamaker), active?, approvalStatus? }. */
export const updateUser = (uid, patch) => impl.updateUser(uid, patch);
export const disableUser = (uid) => impl.updateUser(uid, { active: false });
export const enableUser = (uid) => impl.updateUser(uid, { active: true });
/** Admin: approves a tea maker request for the chosen departments. */
export const approveTeaMaker = (uid, departmentIds) => impl.updateUser(uid, { role: "teamaker", departmentIds, approvalStatus: "approved", active: true });
export const rejectTeaMaker = (uid) => impl.updateUser(uid, { approvalStatus: "rejected", active: false });
export const removeUser = (uid) => impl.removeUser(uid);
