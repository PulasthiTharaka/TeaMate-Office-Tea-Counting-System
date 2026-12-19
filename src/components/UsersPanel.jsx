import { useEffect, useId, useMemo, useState } from "react";
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  Check,
  X,
  AtSign,
  KeyRound,
  User,
  UserCheck,
  Ban,
  RotateCcw,
  Hourglass,
  ChefHat,
} from "lucide-react";
import Bi from "./Bi.jsx";
import Modal from "./Modal.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import {
  Button,
  Card,
  DeptBadge,
  EmptyState,
  ErrorNote,
  Field,
  Loading,
  RolePill,
  cx,
} from "./ui.jsx";
import { T } from "../lib/constants.js";
import { isValidName } from "../lib/orders.js";
import { LOCALES, tr, useLang } from "../lib/i18n.js";
import {
  PASSWORD_MIN,
  accessBlock,
  isValidUsername,
  normalizeUsername,
} from "../lib/users.js";
import {
  AuthError,
  approveTeaMaker,
  createUser,
  disableUser,
  enableUser,
  rejectTeaMaker,
  removeUser,
  updateUser,
} from "../services/authService.js";

const ROLE_ORDER = ["admin", "teamaker", "staff"];
const selectCls =
  "min-w-0 max-w-full rounded-2xl border-2 border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-700 outline-none focus:border-amber-500";

/** Department picker: one department (staff) or several (tea makers). */
function DeptPicker({ departments, value, onChange, single }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-bold text-stone-700">
        <Bi
          t={single ? T.department : T.assignedDepts}
          inline
          subClassName="text-stone-500"
        />
      </legend>
      <div className="flex flex-wrap gap-2">
        {departments.map((d) => {
          const on = value.includes(d.id);
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={on}
              onClick={() =>
                onChange(
                  single
                    ? [d.id]
                    : on
                      ? value.filter((x) => x !== d.id)
                      : [...value, d.id],
                )
              }
              className={cx(
                "flex min-w-0 max-w-full items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition",
                on
                  ? "border-stone-900 bg-stone-900 text-amber-50"
                  : "border-stone-200 bg-white text-stone-700 hover:border-stone-300",
              )}
            >
              {on && (
                <Check
                  className="h-4 w-4 shrink-0 text-amber-400"
                  strokeWidth={3}
                />
              )}
              <span className="truncate">
                <Bi
                  t={d.name}
                  inline
                  subClassName={on ? "text-amber-200" : ""}
                />
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** mode "create" | "edit" | "approve". */
function UserModal({ open, mode, user, departments, onClose, onToast }) {
  const titleId = useId();
  const [form, setForm] = useState({
    displayName: "",
    username: "",
    password: "",
    role: "staff",
    departmentIds: [],
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      displayName: user?.displayName ?? "",
      username: user?.username ?? "",
      password: "",
      role: mode === "approve" ? "teamaker" : (user?.role ?? "staff"),
      departmentIds: user?.departmentIds ?? [],
    });
    setError(null);
    setBusy(false);
  }, [open, user, mode]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const single = form.role === "staff";

  const save = async (e) => {
    e.preventDefault();
    if (!isValidName(form.displayName)) return setError(T.errFullName);
    if (mode === "create" && !isValidUsername(form.username))
      return setError(T.errUsername);
    if (mode === "create" && form.password.length < PASSWORD_MIN)
      return setError(T.errPassword);
    if (form.departmentIds.length === 0) return setError(T.errPickDept);
    if (single && form.departmentIds.length !== 1)
      return setError(T.errOneDept);
    setBusy(true);
    try {
      if (mode === "create") await createUser(form);
      else if (mode === "approve") {
        await updateUser(user.uid, { displayName: form.displayName });
        await approveTeaMaker(user.uid, form.departmentIds);
      } else
        await updateUser(user.uid, {
          displayName: form.displayName,
          role: form.role,
          departmentIds: form.departmentIds,
        });
      onToast({
        type: "success",
        ...(mode === "approve" ? T.approvedToast : T.userSaved),
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof AuthError && err.code === "username-taken"
          ? T.errUsernameTaken
          : err.message,
      );
      setBusy(false);
    }
  };

  const title =
    mode === "create"
      ? T.addUser
      : mode === "approve"
        ? T.approveTeaMaker
        : T.editUser;

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId}>
      <h2 id={titleId} className="pr-8 text-xl font-black text-stone-900">
        <Bi t={title} />
      </h2>
      <form onSubmit={save} noValidate className="mt-5 space-y-3">
        {mode !== "approve" && (
          <div>
            <p className="mb-1.5 text-sm font-bold text-stone-700">
              <Bi t={T.role} inline subClassName="text-stone-500" />
            </p>
            <div
              className="grid grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1"
              role="radiogroup"
              aria-label={T.role.en}
            >
              {[
                { id: "staff", t: T.roleEmployee, icon: User },
                { id: "teamaker", t: T.roleTeaMaker, icon: ChefHat },
              ].map(({ id, t, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={form.role === id}
                  onClick={() =>
                    set({
                      role: id,
                      departmentIds:
                        id === "staff"
                          ? form.departmentIds.slice(0, 1)
                          : form.departmentIds,
                    })
                  }
                  className={cx(
                    "flex min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-2 text-sm font-extrabold transition",
                    form.role === id
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-500 hover:text-stone-800",
                  )}
                >
                  <Icon
                    className={cx(
                      "h-4 w-4 shrink-0",
                      form.role === id && "text-amber-600",
                    )}
                  />
                  <Bi t={t} className="items-start leading-tight" />
                </button>
              ))}
            </div>
            {mode === "edit" && (
              <p className="mt-1 text-xs font-medium text-stone-500">
                <Bi t={T.roleChangeHint} inline />
              </p>
            )}
          </div>
        )}
        <Field
          label={T.fullName}
          icon={User}
          value={form.displayName}
          onChange={(e) => set({ displayName: e.target.value })}
          maxLength={40}
        />
        <Field
          label={T.username}
          icon={AtSign}
          value={form.username}
          disabled={mode !== "create"}
          onChange={(e) => set({ username: e.target.value })}
          hint={mode === "create" ? T.usernameHint : null}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={24}
          autoComplete="off"
        />
        {mode === "create" && (
          <Field
            label={T.password}
            icon={KeyRound}
            type="text"
            value={form.password}
            onChange={(e) => set({ password: e.target.value })}
            hint={T.passwordSetOnce}
            autoComplete="new-password"
            spellCheck={false}
          />
        )}
        <DeptPicker
          departments={departments}
          value={form.departmentIds}
          single={single}
          onChange={(departmentIds) => set({ departmentIds })}
        />
        <ErrorNote error={error} />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            <Bi t={T.cancel} inline />
          </Button>
          <Button
            type="submit"
            busy={busy}
            icon={mode === "approve" ? UserCheck : Check}
          >
            <Bi t={mode === "approve" ? T.approve : T.save} inline />
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function StatusBadge({ user }) {
  const block = accessBlock(user);
  if (!block) return null;
  const meta = {
    disabled: { t: T.disabled, cls: "bg-red-100 text-red-700", icon: Ban },
    pending: {
      t: T.statusPending,
      cls: "bg-amber-100 text-amber-800",
      icon: Hourglass,
    },
    rejected: {
      t: T.statusRejected,
      cls: "bg-stone-200 text-stone-600",
      icon: X,
    },
  }[block];
  const Icon = meta.icon;
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold",
        meta.cls,
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <Bi t={meta.t} inline subClassName="hidden" />
    </span>
  );
}

function UserRow({ user, departments, self, onEdit, onRemove, onToast }) {
  const lang = useLang();
  const block = accessBlock(user);
  const fail = (err) =>
    onToast({ type: "error", ...T.errSave, detail: err.message });
  const toggle = () =>
    (user.active ? disableUser(user.uid) : enableUser(user.uid))
      .then(() =>
        onToast({
          type: user.active ? "info" : "success",
          ...(user.active ? T.userDisabled : T.userEnabled),
        }),
      )
      .catch(fail);

  return (
    <li
      className={cx(
        "flex flex-wrap items-center gap-3 p-3 sm:p-4",
        block && "bg-stone-50",
      )}
    >
      <span
        className={cx(
          "grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-base font-black",
          block ? "bg-stone-200 text-stone-500" : "bg-amber-100 text-amber-800",
        )}
      >
        {Array.from(user.displayName)[0]?.toUpperCase() ?? "?"}
      </span>
      <div className={cx("min-w-0 flex-1 basis-52", block && "opacity-70")}>
        <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-base font-extrabold text-stone-900">
          <span className="min-w-0 break-words">{user.displayName}</span>
          <RolePill role={user.role} />
          <StatusBadge user={user} />
        </p>
        <p className="truncate font-mono text-xs font-semibold text-stone-400">
          @{user.username}
          {user.disabledAt && block === "disabled" && (
            <span className="font-sans">
              {" "}
              · {tr(T.disabledOn, lang)}{" "}
              {new Date(user.disabledAt).toLocaleDateString(LOCALES[lang], {
                day: "numeric",
                month: "short",
              })}
            </span>
          )}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {user.departmentIds.map((id) => {
            const d = departments.find((x) => x.id === id);
            return d ? <DeptBadge key={id} dept={d} /> : null;
          })}
        </div>
      </div>
      {!self && user.role !== "admin" && (
        <div className="ml-auto flex flex-wrap gap-1">
          <Button
            variant="soft"
            size="sm"
            icon={Pencil}
            onClick={() => onEdit(user)}
            aria-label={`${T.edit.en} ${user.displayName}`}
          />
          {block === "rejected" || block === "pending" ? (
            <Button
              variant="soft"
              size="sm"
              icon={UserCheck}
              onClick={() => onEdit(user)}
              className="!bg-emerald-50 !text-emerald-700 hover:!bg-emerald-100"
            >
              {tr(T.approve, lang)}
            </Button>
          ) : (
            <Button
              variant="soft"
              size="sm"
              icon={user.active ? Ban : RotateCcw}
              onClick={toggle}
              className={
                user.active
                  ? "hover:!bg-red-50 hover:!text-red-700"
                  : "!bg-emerald-50 !text-emerald-700 hover:!bg-emerald-100"
              }
            >
              {tr(user.active ? T.disable : T.reenable, lang)}
            </Button>
          )}
          <Button
            variant="soft"
            size="sm"
            icon={Trash2}
            onClick={() => onRemove(user)}
            aria-label={`${T.remove.en} ${user.displayName}`}
            className="hover:!bg-red-50 hover:!text-red-600"
          />
        </div>
      )}
    </li>
  );
}

/** Super Admin → Users: every account, filters, direct creation, approvals, disable/re-enable. */
export default function UsersPanel({ users, departments, selfUid, onToast }) {
  const lang = useLang();
  const [modal, setModal] = useState({
    open: false,
    mode: "create",
    user: null,
  });
  const [toRemove, setToRemove] = useState(null);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");

  const pending = useMemo(
    () => (users ?? []).filter((u) => accessBlock(u) === "pending"),
    [users],
  );
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (users ?? [])
      .filter((u) => role === "all" || u.role === role)
      .filter((u) => dept === "all" || u.departmentIds.includes(dept))
      .filter((u) => {
        const block = accessBlock(u);
        if (status === "active") return !block;
        if (status === "disabled")
          return block === "disabled" || block === "rejected";
        if (status === "pending") return block === "pending";
        return true;
      })
      .filter(
        (u) =>
          !needle ||
          u.displayName.toLowerCase().includes(needle) ||
          u.username.includes(normalizeUsername(needle)),
      )
      .sort(
        (a, b) =>
          ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) ||
          a.displayName.localeCompare(b.displayName),
      );
  }, [users, q, role, dept, status]);

  if (!users) return <Loading />;

  const reject = (u) =>
    rejectTeaMaker(u.uid)
      .then(() => onToast({ type: "info", ...T.rejectedToast }))
      .catch((err) =>
        onToast({ type: "error", ...T.errSave, detail: err.message }),
      );

  const remove = () => {
    const u = toRemove;
    setToRemove(null);
    removeUser(u.uid)
      .then(() => onToast({ type: "info", ...T.userRemoved }))
      .catch((err) =>
        onToast({ type: "error", ...T.errSave, detail: err.message }),
      );
  };

  return (
    <div className="space-y-4">
      {pending.length > 0 && (
        <Card className="overflow-hidden border-amber-300">
          <div className="flex items-center gap-2 bg-amber-100/80 px-4 py-3 text-sm font-black text-amber-900">
            <Hourglass className="h-4 w-4 shrink-0" />
            <Bi
              t={T.pendingRequests}
              inline
              subClassName="font-bold opacity-70"
            />
            <span className="ml-auto rounded-full bg-amber-500 px-2 py-0.5 text-xs text-white">
              {pending.length}
            </span>
          </div>
          <ul className="divide-y divide-amber-100">
            {pending.map((u) => (
              <li
                key={u.uid}
                className="flex flex-wrap items-center gap-3 p-3 sm:p-4"
              >
                <div className="min-w-0 flex-1 basis-52">
                  <p className="text-base font-extrabold text-stone-900">
                    {u.displayName}
                  </p>
                  <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-stone-500">
                    <span className="font-mono">@{u.username}</span>
                    {u.departmentIds.length > 0 && (
                      <span>· {tr(T.requested, lang)}:</span>
                    )}
                    {u.departmentIds.map((id) => {
                      const d = departments.find((x) => x.id === id);
                      return d ? <DeptBadge key={id} dept={d} /> : null;
                    })}
                  </p>
                </div>
                <div className="ml-auto flex gap-1.5">
                  <Button
                    variant="amber"
                    size="sm"
                    icon={UserCheck}
                    onClick={() =>
                      setModal({ open: true, mode: "approve", user: u })
                    }
                  >
                    {tr(T.approve, lang)}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={X}
                    onClick={() => reject(u)}
                  >
                    {tr(T.reject, lang)}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Filters and search: one row above the list */}
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">{tr(T.searchUsers, lang)}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tr(T.searchUsers, lang)}
            className="w-full rounded-2xl border-2 border-stone-200 bg-white py-2 pl-9 pr-3 text-sm font-semibold text-stone-800 outline-none placeholder:text-stone-400 focus:border-amber-500"
          />
        </label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label={T.role.en}
          className={selectCls}
        >
          <option value="all">{tr(T.allRoles, lang)}</option>
          <option value="staff">{tr(T.roleStaff, lang)}</option>
          <option value="teamaker">{tr(T.tabTeam, lang)}</option>
          <option value="admin">{tr(T.roleAdmin, lang)}</option>
        </select>
        <select
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          aria-label={T.department.en}
          className={selectCls}
        >
          <option value="all">{tr(T.allDepartments, lang)}</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {tr(d.name, lang)}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Status"
          className={selectCls}
        >
          <option value="all">{tr(T.allStatuses, lang)}</option>
          <option value="active">{tr(T.statusActive, lang)}</option>
          <option value="disabled">{tr(T.disabled, lang)}</option>
          <option value="pending">{tr(T.statusPending, lang)}</option>
        </select>
        <Button
          variant="amber"
          icon={Plus}
          onClick={() => setModal({ open: true, mode: "create", user: null })}
          disabled={departments.length === 0}
        >
          <Bi t={T.addUser} inline subClassName="hidden sm:inline" />
        </Button>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={Users}
          title={T.tabUsers}
          body={
            users.length > 1
              ? T.noUsersMatch
              : departments.length
                ? T.noPeople
                : T.noDepartments
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-stone-100">
            {list.map((u) => (
              <UserRow
                key={u.uid}
                user={u}
                departments={departments}
                self={u.uid === selfUid}
                onEdit={(x) =>
                  setModal({
                    open: true,
                    mode: ["pending", "rejected"].includes(accessBlock(x))
                      ? "approve"
                      : "edit",
                    user: x,
                  })
                }
                onRemove={setToRemove}
                onToast={onToast}
              />
            ))}
          </ul>
        </Card>
      )}

      <UserModal
        open={modal.open}
        mode={modal.mode}
        user={modal.user}
        departments={departments}
        onClose={() => setModal({ open: false, mode: "create", user: null })}
        onToast={onToast}
      />
      <ConfirmModal
        open={Boolean(toRemove)}
        title={T.removeUserQ}
        body={
          toRemove
            ? {
                en: `${toRemove.displayName} (@${toRemove.username}). ${T.removeUserBody.en}`,
                si: T.removeUserBody.si,
                ta: T.removeUserBody.ta,
              }
            : null
        }
        confirm={T.yesRemove}
        cancel={T.keepIt}
        onConfirm={remove}
        onClose={() => setToRemove(null)}
      />
    </div>
  );
}
