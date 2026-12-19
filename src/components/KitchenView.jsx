import { useMemo, useState } from "react";
import { BellRing, RotateCcw, Coffee, CircleCheck, ClipboardList, BookOpen, History } from "lucide-react";
import Bi from "./Bi.jsx";
import BatchSummary from "./BatchSummary.jsx";
import OrderCard, { byPerson } from "./OrderCard.jsx";
import MenuManager from "./MenuManager.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import HistoryList from "./HistoryList.jsx";
import { EmptyState, Loading, Tabs, cx } from "./ui.jsx";
import { SESSIONS, T } from "../lib/constants.js";
import { isServed, summarize } from "../lib/orders.js";
import { LOCALES, sub, tr, useLang } from "../lib/i18n.js";
import { formatClock, formatDateLabel, localDateKey } from "../lib/time.js";
import { useBoard, useDeptOrders } from "../hooks/useData.js";
import { deleteOrder, notifyTeaReady, resetSession, setServed } from "../services/orderService.js";
import { saveMenu } from "../services/deptService.js";

const FILTERS = [
  { id: "pending", t: T.toServe },
  { id: "served", t: T.servedCount },
  { id: "all", t: T.all },
];

const HISTORY_DAYS = 30;

function DeptHistory({ deptId }) {
  const from = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - HISTORY_DAYS);
    return localDateKey(d);
  }, []);
  const orders = useDeptOrders([deptId], from);
  return <HistoryList orders={orders} showOwner title={T.tabDeptHistory} emptyBody={T.noData} />;
}

/** Tea maker workspace for one department: live board, menu CRUD and history. */
export default function KitchenView({ uid, dept, date, session, now, menu, readyAt, onToast }) {
  const lang = useLang();
  const locale = LOCALES[lang];
  const [view, setView] = useState("board");
  const [filter, setFilter] = useState("pending");
  const [confirmReset, setConfirmReset] = useState(false);
  const board = useBoard(dept.id, date, session);
  const orders = useMemo(() => board ?? [], [board]);
  const summary = useMemo(() => summarize(orders, menu), [orders, menu]);
  const S = SESSIONS[session];
  const SessionIcon = S.icon;
  const sessionSub = sub(S, lang);

  const fail = (err) => onToast({ type: "error", ...T.errSave, detail: err.message });
  // Filters apply per group: "To serve" shows each person's groups still pending, and so on.
  const visible = orders.filter((o) => (filter === "pending" ? !isServed(o) : filter === "served" ? isServed(o) : true));
  const people = byPerson(visible);
  const serveAll = (list) => {
    list.forEach((o) => setServed(o, true, uid).catch(fail));
    onToast({ type: "success", ...T.servedAllToast });
  };
  const counts = { pending: summary.pendingCount, served: summary.servedCount, all: summary.total };
  const activeMenuCount = ["drinks", "snacks"].reduce((n, c) => n + (menu[c] ?? []).filter((i) => i.active).length, 0);

  const notify = () => {
    notifyTeaReady(dept.id, date, session).catch(fail);
    onToast({ type: "success", ...T.notified });
  };

  const doReset = () => {
    setConfirmReset(false);
    resetSession(dept.id, date, session, orders.map((o) => o.id)).catch(fail);
    onToast({ type: "info", ...T.sessionReset });
  };

  const onSaveMenu = (next, toast) => {
    saveMenu(dept.id, next).catch(fail);
    if (toast) onToast({ type: "success", ...toast });
  };

  return (
    <div className="space-y-5">
      <Tabs
        tabs={[
          { id: "board", t: T.tabBoard, icon: ClipboardList, badge: summary.pendingCount },
          { id: "menu", t: T.menuTab, icon: BookOpen, badge: activeMenuCount },
          { id: "history", t: T.tabDeptHistory, icon: History },
        ]}
        value={view}
        onChange={setView}
        className="max-w-3xl"
      />

      {view === "menu" ? (
        <MenuManager menu={menu} onSave={onSaveMenu} />
      ) : view === "history" ? (
        <DeptHistory deptId={dept.id} />
      ) : (
        <>
          {/* Session toolbar */}
          <section className="relative overflow-hidden rounded-3xl bg-stone-900 p-5 text-amber-50 shadow-xl shadow-stone-900/20 sm:p-6">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-500/15 blur-3xl" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
                  <SessionIcon className="h-8 w-8" />
                </span>
                <div className="min-w-0">
                  <p className="text-2xl font-black leading-tight">{tr(S, lang)}</p>
                  {sessionSub && <p className="text-base font-bold text-amber-300">{sessionSub}</p>}
                  <p className="text-sm font-semibold text-stone-400">
                    {formatDateLabel(now, locale)} · {tr(dept.name, lang)}
                  </p>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-3 gap-2 lg:mx-6">
                {[
                  { t: T.toServe, v: summary.pendingCount, cls: "text-amber-400" },
                  { t: T.statCups, v: summary.pendingCups, cls: "text-amber-50" },
                  { t: T.servedCount, v: summary.servedCount, cls: "text-emerald-400" },
                ].map((k) => (
                  <div key={k.t.en} className="min-w-0 rounded-2xl bg-white/5 px-1 py-3 text-center ring-1 ring-white/10 sm:px-2">
                    <p className={cx("text-4xl font-black leading-none tabular-nums sm:text-5xl", k.cls)}>{k.v}</p>
                    <p className="mt-1.5 text-[11px] font-bold text-stone-300 sm:text-xs">
                      <Bi t={k.t} className="items-center" />
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <button
                  type="button"
                  onClick={notify}
                  disabled={summary.total === 0}
                  className="flex flex-1 items-center justify-center gap-2.5 rounded-2xl bg-amber-500 px-5 py-3.5 text-base font-black text-stone-950 shadow-lg shadow-amber-500/30 transition hover:bg-amber-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <BellRing className="h-5 w-5 shrink-0" />
                  <Bi t={T.notifyReady} className="items-start text-left leading-tight" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  disabled={summary.total === 0}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 px-4 py-2.5 text-sm font-bold text-stone-300 transition hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <Bi t={T.resetSession} inline />
                </button>
                {readyAt > 0 && (
                  <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CircleCheck className="h-3.5 w-3.5" />
                    {tr(T.lastNotified, lang)} {formatClock(readyAt, locale)}
                  </p>
                )}
              </div>
            </div>
          </section>

          {board === null ? (
            <Loading />
          ) : summary.total === 0 ? (
            <EmptyState icon={Coffee} title={T.noOrders} body={T.noOrdersHint} />
          ) : (
            <div className="grid gap-5 lg:grid-cols-[minmax(340px,420px)_1fr] lg:items-start">
              <div className="lg:sticky lg:top-[calc(var(--header-h,11rem)+1rem)]">
                <BatchSummary summary={summary} />
              </div>

              <div className="min-w-0 space-y-4">
                <div className="flex gap-1 rounded-2xl border border-stone-200/80 bg-white p-1 shadow-sm">
                  {FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={cx(
                        "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs font-bold transition sm:flex-row sm:gap-2 sm:px-2 sm:text-sm",
                        filter === f.id ? "bg-stone-900 text-amber-50 shadow" : "text-stone-500 hover:bg-stone-100"
                      )}
                    >
                      <Bi t={f.t} className="items-center text-center leading-tight" />
                      <span className="rounded-full bg-white/15 px-1.5 text-xs tabular-nums">{counts[f.id]}</span>
                    </button>
                  ))}
                </div>

                {visible.length === 0 ? (
                  <p className="rounded-3xl border border-stone-200/80 bg-white px-6 py-10 text-center text-lg font-bold text-stone-500">
                    {filter === "pending" ? <Bi t={T.allServed} className="items-center" /> : "—"}
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
                    {people.map((p) => (
                      <OrderCard
                        key={p.uid}
                        person={p}
                        onToggleServed={(order) => setServed(order, !isServed(order), uid).catch(fail)}
                        onServeAll={serveAll}
                        onDelete={(order) => deleteOrder(order).catch(fail)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <ConfirmModal
            open={confirmReset}
            title={T.resetQ}
            body={T.resetBody}
            confirm={T.yesReset}
            cancel={T.keepIt}
            onConfirm={doReset}
            onClose={() => setConfirmReset(false)}
          />
        </>
      )}
    </div>
  );
}
