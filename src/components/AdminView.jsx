import { useEffect, useId, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Building2,
  ChefHat,
  Users,
  Plus,
  Pencil,
  Trash2,
  QrCode,
  Coffee,
  Cookie,
  ClipboardList,
  UserRound,
  Hourglass,
  BarChart3,
  AtSign,
  KeyRound,
  User,
  Check,
} from "lucide-react";
import Bi from "./Bi.jsx";
import Modal from "./Modal.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import ShareModal from "./ShareModal.jsx";
import HistoryList from "./HistoryList.jsx";
import { Button, Card, CardHeader, DeptBadge, EmptyState, ErrorNote, Field, Loading, RolePill, Tabs, cx } from "./ui.jsx";
import { T } from "../lib/constants.js";
import { iconFor } from "../lib/menu.js";
import { isValidName, orderStats } from "../lib/orders.js";
import { tr, useLang } from "../lib/i18n.js";
import { localDateKey } from "../lib/time.js";
import { DEPT_ID_RE, PASSWORD_MIN, deptLink, isValidUsername, slugifyDept } from "../lib/users.js";
import { useDeptOrders, useUsers } from "../hooks/useData.js";
import { createDepartment, deleteDepartment, updateDepartment, DeptExistsError } from "../services/deptService.js";
import { AuthError, createTeaMaker, removeUser, updateUser } from "../services/authService.js";

const nf = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

const RANGES = [
  { id: 0, t: T.rangeToday },
  { id: 6, t: T.range7 },
  { id: 29, t: T.range30 },
];

function StatTile({ icon: Icon, label, value, accent = false }) {
  return (
    <div className={cx("min-w-0 rounded-3xl border p-4", accent ? "border-stone-900 bg-stone-900 text-amber-50" : "border-stone-200/70 bg-white/90")}>
      <p className={cx("flex items-center gap-1.5 text-xs font-bold", accent ? "text-amber-300" : "text-stone-500")}>
        <Icon className="h-4 w-4 shrink-0" />
        <Bi t={label} inline subClassName="hidden" />
      </p>
      <p className={cx("mt-2 text-4xl font-black leading-none tabular-nums", accent ? "text-amber-50" : "text-stone-900")}>{nf.format(value)}</p>
    </div>
  );
}

/** Ranked horizontal bars, one hue, figure in text ink beside each bar; hover shows the exact value. */
function RankedBars({ rows, unit, empty }) {
  const lang = useLang();
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) {
    return <p className="px-4 pb-5 pt-2 text-sm font-semibold text-stone-400 sm:px-5">{tr(empty, lang)}</p>;
  }
  return (
    <ul className="space-y-3 px-4 pb-5 pt-3 sm:px-5">
      {rows.map((r) => {
        const Icon = r.icon;
        return (
          <li key={r.id} className="group" title={`${r.name}: ${r.value} ${unit}${r.extra ? ` · ${r.extra}` : ""}`}>
            <div className="mb-1 flex items-center gap-2 text-sm font-bold text-stone-800">
              {Icon && <Icon className="h-4 w-4 shrink-0 text-stone-400" />}
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              <span className="shrink-0 tabular-nums text-stone-900">{r.value}</span>
              {r.extra && <span className="hidden shrink-0 text-xs font-semibold text-stone-400 sm:inline">{r.extra}</span>}
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-amber-500 transition-[width] duration-500 group-hover:bg-amber-600"
                style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Overview({ departments }) {
  const lang = useLang();
  const [range, setRange] = useState(0);
  const [deptFilter, setDeptFilter] = useState("all");
  const from = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - range);
    return localDateKey(d);
  }, [range]);
  const deptIds = useMemo(() => (deptFilter === "all" ? departments.map((d) => d.id) : [deptFilter]), [deptFilter, departments]);
  const orders = useDeptOrders(deptIds, from);
  const stats = useMemo(() => orderStats(orders ?? []), [orders]);
  const nameOf = (id) => {
    const d = departments.find((x) => x.id === id);
    return d ? tr(d.name, lang) : id;
  };

  return (
    <div className="space-y-4">
      {/* Filters: one row above the charts */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-stone-100 p-1" role="radiogroup" aria-label="Period">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={range === r.id}
              onClick={() => setRange(r.id)}
              className={cx(
                "rounded-xl px-3 py-1.5 text-sm font-extrabold transition",
                range === r.id ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
              )}
            >
              {tr(r.t, lang)}
            </button>
          ))}
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label={T.department.en}
          className="min-w-0 max-w-full rounded-2xl border-2 border-stone-200 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 outline-none focus:border-amber-500"
        >
          <option value="all">{tr(T.allDepartments, lang)}</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {tr(d.name, lang)}
            </option>
          ))}
        </select>
      </div>

      {orders === null ? (
        <Loading />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <StatTile icon={Coffee} label={T.statCups} value={stats.cups} accent />
            <StatTile icon={ClipboardList} label={T.statOrders} value={stats.orders} />
            <StatTile icon={Cookie} label={T.statSnacks} value={stats.snackQty} />
            <StatTile icon={UserRound} label={T.statPeople} value={stats.people} />
            <StatTile icon={Hourglass} label={T.statPending} value={stats.pending} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader icon={BarChart3} title={T.byDepartment} />
              <RankedBars
                unit={tr(T.statCups, lang).toLowerCase()}
                empty={T.noData}
                rows={stats.byDept.map((d) => ({
                  id: d.dept,
                  name: nameOf(d.dept),
                  value: d.cups,
                  extra: `${d.orders} ${tr(T.statOrders, lang).toLowerCase()}`,
                  icon: Building2,
                }))}
              />
            </Card>
            <Card>
              <CardHeader icon={Coffee} title={T.popularDrinks} />
              <RankedBars
                unit={tr(T.statCups, lang).toLowerCase()}
                empty={T.noData}
                rows={stats.drinks.slice(0, 8).map((d) => ({ id: d.id, name: tr(d.label, lang), value: d.qty, icon: iconFor(d.icon) }))}
              />
            </Card>
            <Card>
              <CardHeader icon={Cookie} title={T.popularSnacks} />
              <RankedBars
                unit="×"
                empty={T.noData}
                rows={stats.snacks.slice(0, 8).map((d) => ({ id: d.id, name: tr(d.label, lang), value: d.qty, icon: iconFor(d.icon, "cookie") }))}
              />
            </Card>
          </div>

          <div>
            <h2 className="mb-2 px-1 text-base font-extrabold text-stone-900">
              <Bi t={T.recentOrders} inline />
            </h2>
            <HistoryList orders={orders} showOwner title={T.recentOrders} emptyBody={T.noData} />
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Departments                                                         */
/* ------------------------------------------------------------------ */

function DeptModal({ open, dept, onClose, onToast }) {
  const titleId = useId();
  const editing = Boolean(dept);
  const [name, setName] = useState({ en: "", si: "", ta: "" });
  const [code, setCode] = useState("");
  const [codeTouched, setCodeTouched] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(dept ? { ...dept.name } : { en: "", si: "", ta: "" });
    setCode(dept?.id ?? "");
    setCodeTouched(false);
    setError(null);
    setBusy(false);
  }, [open, dept]);

  const shownCode = editing || codeTouched ? code : slugifyDept(name.en);

  const save = async (e) => {
    e.preventDefault();
    if (!name.en.trim()) return setError(T.errDeptName);
    if (!DEPT_ID_RE.test(shownCode)) return setError(T.errDeptCode);
    setBusy(true);
    try {
      if (editing) await updateDepartment(dept.id, { name });
      else await createDepartment({ id: shownCode, name });
      onToast({ type: "success", ...T.deptSaved });
      onClose();
    } catch (err) {
      setError(err instanceof DeptExistsError ? T.errDeptExists : err.message);
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId}>
      <h2 id={titleId} className="pr-8 text-xl font-black text-stone-900">
        <Bi t={editing ? T.editDepartment : T.addDepartment} />
      </h2>
      <form onSubmit={save} noValidate className="mt-5 space-y-3">
        <Field label={T.nameEn} value={name.en} onChange={(e) => setName((n) => ({ ...n, en: e.target.value }))} maxLength={60} placeholder="IT Department" autoFocus />
        <Field label={T.nameSi} value={name.si} onChange={(e) => setName((n) => ({ ...n, si: e.target.value }))} maxLength={60} lang="si" />
        <Field label={T.nameTa} value={name.ta} onChange={(e) => setName((n) => ({ ...n, ta: e.target.value }))} maxLength={60} lang="ta" />
        <Field
          label={T.deptCode}
          value={shownCode}
          disabled={editing}
          onChange={(e) => {
            setCodeTouched(true);
            setCode(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 31));
          }}
          hint={T.deptCodeHint}
          spellCheck={false}
          className="[&_input]:font-mono"
        />
        <ErrorNote error={error} />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            <Bi t={T.cancel} inline />
          </Button>
          <Button type="submit" busy={busy} icon={Check}>
            <Bi t={T.save} inline />
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Departments({ departments, users, onToast }) {
  const lang = useLang();
  const [modal, setModal] = useState({ open: false, dept: null });
  const [share, setShare] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const membersOf = (id) => (users ?? []).filter((u) => u.departmentIds.includes(id));

  const remove = () => {
    const d = toDelete;
    setToDelete(null);
    deleteDepartment(d.id)
      .then(() => onToast({ type: "info", ...T.deptDeleted }))
      .catch((err) => onToast({ type: "error", ...T.errSave, detail: err.message }));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="amber" icon={Plus} onClick={() => setModal({ open: true, dept: null })}>
          <Bi t={T.addDepartment} inline subClassName="hidden sm:inline" />
        </Button>
      </div>

      {departments.length === 0 ? (
        <EmptyState icon={Building2} title={T.tabDepartments} body={T.noDepartments} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((d) => {
            const members = membersOf(d.id);
            const makers = members.filter((m) => m.role === "teamaker");
            return (
              <Card key={d.id} className="flex flex-col p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-black leading-tight text-stone-900">
                      <Bi t={d.name} />
                    </p>
                    <p className="mt-1 truncate font-mono text-xs font-bold text-stone-400">?dept={d.id}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-bold">
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
                    {members.length} {tr(T.members, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">
                    <ChefHat className="h-3.5 w-3.5" />
                    {makers.length ? makers.map((m) => m.displayName).join(", ") : "—"}
                  </span>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={d.active}
                    onClick={() => updateDepartment(d.id, { active: !d.active }).catch((err) => onToast({ type: "error", ...T.errSave, detail: err.message }))}
                    className={cx(
                      "flex min-w-0 items-center gap-2 rounded-full border px-2 py-1 text-xs font-extrabold transition",
                      d.active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-stone-200 bg-stone-100 text-stone-500"
                    )}
                  >
                    <span className={cx("relative h-5 w-9 shrink-0 rounded-full transition", d.active ? "bg-emerald-500" : "bg-stone-300")}>
                      <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition", d.active ? "left-[18px]" : "left-0.5")} />
                    </span>
                    <span className="truncate">{tr(d.active ? T.openForSignUp : T.closedForSignUp, lang)}</span>
                  </button>
                  <span className="ml-auto flex gap-1">
                    <Button variant="soft" size="sm" icon={QrCode} onClick={() => setShare(d)} aria-label={`${T.inviteQr.en}: ${d.name.en}`} />
                    <Button variant="soft" size="sm" icon={Pencil} onClick={() => setModal({ open: true, dept: d })} aria-label={`${T.editDepartment.en}: ${d.name.en}`} />
                    <Button variant="soft" size="sm" icon={Trash2} onClick={() => setToDelete(d)} aria-label={`${T.delete.en}: ${d.name.en}`} className="hover:!bg-red-50 hover:!text-red-600" />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <DeptModal open={modal.open} dept={modal.dept} onClose={() => setModal({ open: false, dept: null })} onToast={onToast} />
      <ShareModal open={Boolean(share)} onClose={() => setShare(null)} link={share ? deptLink(share.id) : undefined} dept={share} />
      <ConfirmModal
        open={Boolean(toDelete)}
        title={T.deleteDeptQ}
        body={toDelete ? { en: `${toDelete.name.en} — ${T.deleteDeptBody.en}`, si: T.deleteDeptBody.si, ta: T.deleteDeptBody.ta } : null}
        confirm={T.yesDelete}
        cancel={T.keepIt}
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tea makers & people                                                 */
/* ------------------------------------------------------------------ */

function DeptChecklist({ departments, value, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-bold text-stone-700">
        <Bi t={T.assignedDepts} inline subClassName="text-stone-500" />
      </legend>
      <div className="flex flex-wrap gap-2">
        {departments.map((d) => {
          const on = value.includes(d.id);
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== d.id) : [...value, d.id])}
              className={cx(
                "flex min-w-0 max-w-full items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition",
                on ? "border-stone-900 bg-stone-900 text-amber-50" : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
              )}
            >
              {on && <Check className="h-4 w-4 shrink-0 text-amber-400" strokeWidth={3} />}
              <span className="truncate">
                <Bi t={d.name} inline subClassName={on ? "text-amber-200" : ""} />
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function TeaMakerModal({ open, user, departments, onClose, onToast }) {
  const titleId = useId();
  const editing = Boolean(user);
  const [form, setForm] = useState({ displayName: "", username: "", password: "", departmentIds: [] });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({ displayName: user?.displayName ?? "", username: user?.username ?? "", password: "", departmentIds: user?.departmentIds ?? [] });
    setError(null);
    setBusy(false);
  }, [open, user]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const save = async (e) => {
    e.preventDefault();
    if (!isValidName(form.displayName)) return setError(T.errFullName);
    if (!editing && !isValidUsername(form.username)) return setError(T.errUsername);
    if (!editing && form.password.length < PASSWORD_MIN) return setError(T.errPassword);
    if (form.departmentIds.length === 0) return setError(T.errPickDept);
    setBusy(true);
    try {
      if (editing) await updateUser(user.uid, { displayName: form.displayName, departmentIds: form.departmentIds });
      else await createTeaMaker(form);
      onToast({ type: "success", ...T.userSaved });
      onClose();
    } catch (err) {
      setError(err instanceof AuthError && err.code === "username-taken" ? T.errUsernameTaken : err.message);
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId}>
      <h2 id={titleId} className="pr-8 text-xl font-black text-stone-900">
        <Bi t={editing ? T.editTeaMaker : T.addTeaMaker} />
      </h2>
      <form onSubmit={save} noValidate className="mt-5 space-y-3">
        <Field label={T.fullName} icon={User} value={form.displayName} onChange={(e) => set({ displayName: e.target.value })} maxLength={40} autoFocus />
        <Field
          label={T.username}
          icon={AtSign}
          value={form.username}
          disabled={editing}
          onChange={(e) => set({ username: e.target.value })}
          hint={editing ? null : T.usernameHint}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={24}
          autoComplete="off"
        />
        {!editing && (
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
        <DeptChecklist departments={departments} value={form.departmentIds} onChange={(departmentIds) => set({ departmentIds })} />
        <ErrorNote error={error} />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            <Bi t={T.cancel} inline />
          </Button>
          <Button type="submit" busy={busy} icon={Check}>
            <Bi t={T.save} inline />
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function UserRow({ user, departments, self, onEdit, onToast, onRemove }) {
  const lang = useLang();
  const fail = (err) => onToast({ type: "error", ...T.errSave, detail: err.message });
  return (
    <li className={cx("flex flex-wrap items-center gap-3 p-3 sm:p-4", !user.active && "bg-stone-50")}>
      <span className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-base font-black", user.active ? "bg-amber-100 text-amber-800" : "bg-stone-200 text-stone-500")}>
        {Array.from(user.displayName)[0]?.toUpperCase() ?? "?"}
      </span>
      <div className={cx("min-w-0 flex-1 basis-48", !user.active && "opacity-60")}>
        <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-base font-extrabold text-stone-900">
          <span className="min-w-0 break-words">{user.displayName}</span>
          <RolePill role={user.role} />
          {!user.active && <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-extrabold text-stone-600">{tr(T.disabled, lang)}</span>}
        </p>
        <p className="truncate font-mono text-xs font-semibold text-stone-400">@{user.username}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {user.departmentIds.map((id) => {
            const d = departments.find((x) => x.id === id);
            return d ? <DeptBadge key={id} dept={d} /> : null;
          })}
        </div>
      </div>
      {!self && user.role !== "admin" && (
        <div className="ml-auto flex flex-wrap gap-1">
          {onEdit && <Button variant="soft" size="sm" icon={Pencil} onClick={() => onEdit(user)} aria-label={`${T.edit.en} ${user.displayName}`} />}
          <Button variant="soft" size="sm" onClick={() => updateUser(user.uid, { active: !user.active }).catch(fail)}>
            {tr(user.active ? T.disable : T.enable, lang)}
          </Button>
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

function People({ users, departments, selfUid, onlyRole, onToast }) {
  const lang = useLang();
  const [modal, setModal] = useState({ open: false, user: null });
  const [toRemove, setToRemove] = useState(null);
  const [deptFilter, setDeptFilter] = useState("all");

  if (!users) return <Loading />;
  const list = users
    .filter((u) => (onlyRole ? u.role === onlyRole : true))
    .filter((u) => deptFilter === "all" || u.departmentIds.includes(deptFilter))
    .sort((a, b) => ["admin", "teamaker", "staff"].indexOf(a.role) - ["admin", "teamaker", "staff"].indexOf(b.role) || a.displayName.localeCompare(b.displayName));

  const remove = () => {
    const u = toRemove;
    setToRemove(null);
    removeUser(u.uid)
      .then(() => onToast({ type: "info", ...T.userRemoved }))
      .catch((err) => onToast({ type: "error", ...T.errSave, detail: err.message }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label={T.department.en}
          className="min-w-0 max-w-full rounded-2xl border-2 border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-700 outline-none focus:border-amber-500"
        >
          <option value="all">{tr(T.allDepartments, lang)}</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {tr(d.name, lang)}
            </option>
          ))}
        </select>
        {onlyRole === "teamaker" && (
          <Button variant="amber" icon={Plus} onClick={() => setModal({ open: true, user: null })} className="ml-auto" disabled={departments.length === 0}>
            <Bi t={T.addTeaMaker} inline subClassName="hidden sm:inline" />
          </Button>
        )}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={onlyRole ? ChefHat : Users} title={onlyRole ? T.tabTeam : T.tabPeople} body={onlyRole ? (departments.length ? T.noTeaMakers : T.noDepartments) : T.noPeople} />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-stone-100">
            {list.map((u) => (
              <UserRow
                key={u.uid}
                user={u}
                departments={departments}
                self={u.uid === selfUid}
                onEdit={u.role === "teamaker" ? (x) => setModal({ open: true, user: x }) : null}
                onRemove={setToRemove}
                onToast={onToast}
              />
            ))}
          </ul>
        </Card>
      )}

      <TeaMakerModal open={modal.open} user={modal.user} departments={departments} onClose={() => setModal({ open: false, user: null })} onToast={onToast} />
      <ConfirmModal
        open={Boolean(toRemove)}
        title={T.removeUserQ}
        body={toRemove ? { en: `${toRemove.displayName} (@${toRemove.username}). ${T.removeUserBody.en}`, si: T.removeUserBody.si, ta: T.removeUserBody.ta } : null}
        confirm={T.yesRemove}
        cancel={T.keepIt}
        onConfirm={remove}
        onClose={() => setToRemove(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Admin view                                                          */
/* ------------------------------------------------------------------ */

export default function AdminView({ profile, departments, onToast }) {
  const [tab, setTab] = useState("overview");
  const users = useUsers(true);
  const makers = (users ?? []).filter((u) => u.role === "teamaker").length;

  return (
    <div className="space-y-5">
      <Tabs
        tabs={[
          { id: "overview", t: T.tabOverview, icon: LayoutDashboard },
          { id: "departments", t: T.tabDepartments, icon: Building2, badge: departments.length },
          { id: "team", t: T.tabTeam, icon: ChefHat, badge: makers },
          { id: "people", t: T.tabPeople, icon: Users },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "overview" && <Overview departments={departments} />}
      {tab === "departments" && <Departments departments={departments} users={users} onToast={onToast} />}
      {tab === "team" && <People users={users} departments={departments} selfUid={profile.uid} onlyRole="teamaker" onToast={onToast} />}
      {tab === "people" && <People users={users} departments={departments} selfUid={profile.uid} onToast={onToast} />}
    </div>
  );
}
