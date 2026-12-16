/**
 * Departments and their menus.
 *
 *   departments/{deptId}                 { id, name {en,si,ta}, active }   (anyone can read: the sign-up form lists them)
 *   departments/{deptId}/menu/current    { drinks, sugars, extras, snacks } (the department's own menu)
 */
import { arrayRemove, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { LOCAL_KEYS, backendMode, firebase, listenLocal, readLocal, reportError, reportSnapshot, withTimeout, writeLocal } from "./backend.js";
import { cloneDefaultMenu, normalizeMenu } from "../lib/menu.js";
import { MENU_KEY, loadJSON } from "../lib/storage.js";
import { DEPT_ID_RE, deptDoc, normalizeDept, sortDepts } from "../lib/users.js";

export class DeptExistsError extends Error {
  constructor() {
    super("That department code is already in use.");
    this.code = "dept-exists";
  }
}

function newDept({ id, name }) {
  const now = Date.now();
  return normalizeDept({ id, name, active: true, createdAt: now, updatedAt: now });
}

const menuDoc = (menu) => ({ ...normalizeMenu(menu), updatedAt: Date.now() });

/* ------------------------------------------------------------------ */
/* Local backend                                                       */
/* ------------------------------------------------------------------ */

const readDepts = () => (readLocal(LOCAL_KEYS.departments, []) ?? []).map(normalizeDept).filter(Boolean);
const readMenus = () => readLocal(LOCAL_KEYS.menus, {}) ?? {};

const local = {
  subscribeDepartments: (cb) => listenLocal(() => cb(sortDepts(readDepts())), [LOCAL_KEYS.departments]),

  async createDepartment(input) {
    const depts = readDepts();
    if (depts.some((d) => d.id === input.id)) throw new DeptExistsError();
    const dept = newDept(input);
    // The very first department inherits the menu from TeaMate v3 on this device, if there was one.
    const legacy = depts.length === 0 ? loadJSON(MENU_KEY, null) : null;
    writeLocal(LOCAL_KEYS.menus, { ...readMenus(), [dept.id]: menuDoc(legacy ?? cloneDefaultMenu()) });
    writeLocal(LOCAL_KEYS.departments, [...depts.map(deptDoc), deptDoc(dept)]);
  },

  async updateDepartment(id, patch) {
    writeLocal(
      LOCAL_KEYS.departments,
      readDepts().map((d) => (d.id === id ? deptDoc(normalizeDept({ ...d, ...patch, updatedAt: Date.now() })) : deptDoc(d)))
    );
  },

  async deleteDepartment(id) {
    const menus = readMenus();
    delete menus[id];
    writeLocal(LOCAL_KEYS.menus, menus);
    writeLocal(LOCAL_KEYS.orders, (readLocal(LOCAL_KEYS.orders, []) ?? []).filter((o) => o.dept !== id));
    const sessions = readLocal(LOCAL_KEYS.sessions, {}) ?? {};
    for (const key of Object.keys(sessions)) if (key.startsWith(`${id}_`)) delete sessions[key];
    writeLocal(LOCAL_KEYS.sessions, sessions);
    writeLocal(
      LOCAL_KEYS.users,
      (readLocal(LOCAL_KEYS.users, []) ?? []).map((u) => ({ ...u, departmentIds: (u.departmentIds ?? []).filter((d) => d !== id) }))
    );
    writeLocal(LOCAL_KEYS.departments, readDepts().filter((d) => d.id !== id).map(deptDoc));
  },

  subscribeMenu: (deptId, cb) =>
    listenLocal(() => {
      const raw = readMenus()[deptId];
      cb(raw ? normalizeMenu(raw) : cloneDefaultMenu());
    }, [LOCAL_KEYS.menus]),

  async saveMenu(deptId, menu) {
    writeLocal(LOCAL_KEYS.menus, { ...readMenus(), [deptId]: menuDoc(menu) });
  },
};

/* ------------------------------------------------------------------ */
/* Firebase backend                                                    */
/* ------------------------------------------------------------------ */

/** Deletes refs in chunks (Firestore batches are capped at 500 writes). */
async function deleteAll(db, refs) {
  for (let i = 0; i < refs.length; i += 450) {
    const batch = writeBatch(db);
    refs.slice(i, i + 450).forEach((r) => batch.delete(r));
    await withTimeout(batch.commit());
  }
}

const remote = {
  subscribeDepartments(cb) {
    const { db } = firebase();
    return onSnapshot(
      collection(db, "departments"),
      (snap) => {
        reportSnapshot(snap);
        cb(sortDepts(snap.docs.map((d) => normalizeDept(d.data())).filter(Boolean)));
      },
      reportError
    );
  },

  async createDepartment(input) {
    const { db } = firebase();
    const ref = doc(db, "departments", input.id);
    const existing = await getDoc(ref).catch(() => null);
    if (existing?.exists()) throw new DeptExistsError();
    const batch = writeBatch(db);
    batch.set(ref, deptDoc(newDept(input)));
    batch.set(doc(db, "departments", input.id, "menu", "current"), menuDoc(cloneDefaultMenu()));
    await withTimeout(batch.commit());
  },

  updateDepartment(id, patch) {
    const { db } = firebase();
    const fields = { updatedAt: Date.now() };
    if (patch.name) fields.name = normalizeDept({ id, name: patch.name }).name;
    if (patch.active != null) fields.active = Boolean(patch.active);
    return withTimeout(updateDoc(doc(db, "departments", id), fields));
  },

  async deleteDepartment(id) {
    const { db } = firebase();
    const base = ["departments", id];
    const [orders, sessions, members] = await Promise.all([
      getDocs(collection(db, ...base, "orders")),
      getDocs(collection(db, ...base, "sessions")),
      getDocs(query(collection(db, "users"), where("departmentIds", "array-contains", id))),
    ]);
    await deleteAll(db, [...orders.docs.map((d) => d.ref), ...sessions.docs.map((d) => d.ref)]);
    await Promise.all(
      members.docs.map((m) => withTimeout(updateDoc(m.ref, { departmentIds: arrayRemove(id), updatedAt: Date.now() })))
    );
    await withTimeout(deleteDoc(doc(db, ...base, "menu", "current")));
    await withTimeout(deleteDoc(doc(db, ...base)));
  },

  subscribeMenu(deptId, cb) {
    const { db } = firebase();
    return onSnapshot(
      doc(db, "departments", deptId, "menu", "current"),
      (snap) => {
        reportSnapshot(snap);
        cb(snap.exists() ? normalizeMenu(snap.data()) : cloneDefaultMenu());
      },
      reportError
    );
  },

  saveMenu: (deptId, menu) => withTimeout(setDoc(doc(firebase().db, "departments", deptId, "menu", "current"), menuDoc(menu))),
};

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

const impl = backendMode === "firebase" ? remote : local;

export const subscribeDepartments = (cb) => impl.subscribeDepartments(cb);

/** Admin: { id: "it-dept", name: { en, si, ta } }. Rejects with DeptExistsError if the code is taken. */
export function createDepartment({ id, name }) {
  if (!DEPT_ID_RE.test(String(id))) return Promise.reject(new Error("Invalid department code"));
  return impl.createDepartment({ id, name });
}
export const updateDepartment = (id, patch) => impl.updateDepartment(id, patch);
/** Admin: deletes the department with its menu, orders and tea-ready flags. */
export const deleteDepartment = (id) => impl.deleteDepartment(id);

/** Live menu of one department (defaults until a tea maker saves one). */
export const subscribeMenu = (deptId, cb) => impl.subscribeMenu(deptId, cb);
/** Tea maker / admin: replaces the department's menu. */
export const saveMenu = (deptId, menu) => impl.saveMenu(deptId, menu);
