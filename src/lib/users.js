/**
 * Users, roles and departments: validation and normalisation shared by the
 * Firebase and local backends (and mirrored in firestore.rules).
 */

export const ROLE_IDS = ["admin", "teamaker", "staff"];
/** Tea maker self-registration: "pending" until the admin approves (or rejects) it. Everyone else: "none". */
export const APPROVAL_IDS = ["none", "pending", "approved", "rejected"];

export const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,23}$/;
export const DEPT_ID_RE = /^[a-z0-9][a-z0-9-]{1,30}$/;
export const PASSWORD_MIN = 6;
export const DISPLAY_NAME_MAX = 40;
export const DEPT_NAME_MAX = 60;
export const MAX_DEPTS_PER_USER = 10;

/** Usernames are case-insensitive: "Kasun.P" and "kasun.p" are the same account. */
export const normalizeUsername = (s) => String(s ?? "").trim().toLowerCase();

export const isValidUsername = (s) => USERNAME_RE.test(normalizeUsername(s));

const clip = (s, max) => (typeof s === "string" ? s.trim().replace(/\s+/g, " ").slice(0, max) : "");

export const cleanDisplayName = (s) => clip(s, DISPLAY_NAME_MAX);

/** "IT Department" → "it-department" (department code, used in ?dept= links and as the document id). */
export function slugifyDept(name) {
  return (
    String(name ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 31) || ""
  );
}

export function normalizeProfile(raw) {
  if (!raw || typeof raw !== "object" || !raw.uid) return null;
  const role = ROLE_IDS.includes(raw.role) ? raw.role : "staff";
  return {
    uid: String(raw.uid),
    username: normalizeUsername(raw.username),
    displayName: cleanDisplayName(raw.displayName) || normalizeUsername(raw.username),
    role,
    departmentIds: Array.isArray(raw.departmentIds)
      ? [...new Set(raw.departmentIds.filter((d) => DEPT_ID_RE.test(String(d))))].slice(0, MAX_DEPTS_PER_USER)
      : [],
    active: raw.active !== false,
    disabledAt: raw.active === false ? Number(raw.disabledAt) || null : null,
    approvalStatus: APPROVAL_IDS.includes(raw.approvalStatus) ? raw.approvalStatus : "none",
    createdAt: Number(raw.createdAt) || 0,
    updatedAt: Number(raw.updatedAt) || Number(raw.createdAt) || 0,
  };
}

/** Why a profile can't use TeaMate right now: null (it can), "pending", "rejected" or "disabled". */
export function accessBlock(p) {
  if (!p || p.active) return null;
  if (p.approvalStatus === "pending" || p.approvalStatus === "rejected") return p.approvalStatus;
  return "disabled";
}

/** The profile document as stored (no secrets; the local backend keeps its password hash separately). */
export function profileDoc(p) {
  return {
    uid: p.uid,
    username: p.username,
    displayName: p.displayName,
    role: p.role,
    departmentIds: p.departmentIds,
    active: p.active,
    disabledAt: p.disabledAt,
    approvalStatus: p.approvalStatus,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export function normalizeDept(raw) {
  if (!raw || typeof raw !== "object" || !DEPT_ID_RE.test(String(raw.id ?? ""))) return null;
  const name = raw.name && typeof raw.name === "object" ? raw.name : { en: raw.name };
  const en = clip(name.en, DEPT_NAME_MAX);
  if (!en) return null;
  return {
    id: String(raw.id),
    name: { en, si: clip(name.si, DEPT_NAME_MAX), ta: clip(name.ta, DEPT_NAME_MAX) },
    active: raw.active !== false,
    createdAt: Number(raw.createdAt) || 0,
    updatedAt: Number(raw.updatedAt) || Number(raw.createdAt) || 0,
  };
}

export const deptDoc = (d) => ({ id: d.id, name: d.name, active: d.active, createdAt: d.createdAt, updatedAt: d.updatedAt });

export const sortDepts = (list) => [...list].sort((a, b) => a.name.en.localeCompare(b.name.en));

/** Departments a signed-in user works in (admins see all of them). */
export function deptsFor(profile, departments) {
  if (!profile) return [];
  if (profile.role === "admin") return departments;
  return departments.filter((d) => profile.departmentIds.includes(d.id));
}

/** Department invite link, e.g. https://your-project-id.web.app/?dept=it-dept */
export function deptLink(deptId, origin = window.location.origin, path = window.location.pathname) {
  return `${origin}${path}?dept=${encodeURIComponent(deptId)}`;
}
