import { useMemo, useState } from "react";
import { BellRing, RotateCcw, Coffee, CircleCheck, ClipboardList, BookOpen } from "lucide-react";
import Bi from "./Bi.jsx";
import BatchSummary from "./BatchSummary.jsx";
import OrderCard from "./OrderCard.jsx";
import MenuManager from "./MenuManager.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import { SESSIONS, T } from "../lib/constants.js";
import { isServed, summarize } from "../lib/orders.js";
import { LOCALES, sub, tr, useLang } from "../lib/i18n.js";
import { formatClock, formatDateLabel } from "../lib/time.js";
import { setServed, deleteOrder, resetSession, notifyTeaReady, saveMenu } from "../services/orderService.js";

const FILTERS = [
  { id: "pending", t: T.toServe },
  { id: "served", t: T.servedCount },
  { id: "all", t: T.all },
];

function KitchenTabs({ view, onChange, activeCount }) {
  const tabs = [
    { id: "orders", t: T.ordersTab, icon: ClipboardList },
    { id: "menu", t: T.menuTab, icon: BookOpen, badge: activeCount },
  ];
  return (
    <div className="flex gap-1.5">
      {tabs.map(({ id, t, icon: Icon, badge }) => {
        const active = view === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={active}
            className={`flex min-w-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-extrabold transition ${
              active
                ? "border-amber-500 bg-amber-50 text-amber-800 ring-4 ring-amber-500/15"
                : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <Bi t={t} className="leading-tight" />
            {badge != null && (
              <span className="rounded-full bg-stone-900 px-1.5 text-[11px] font-black tabular-nums text-amber-50">{badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default function KitchenView({ date, session, now, orders, menu, readyAt, onToast }) {
  const lang = useLang();
  const locale = LOCALES[lang];
  const [view, setView] = useState("orders");
  const [filter, setFilter] = useState("pending");
  const [confirmReset, setConfirmReset] = useState(false);
  const summary = useMemo(() => summarize(orders, menu), [orders, menu]);
  const S = SESSIONS[session];
  const SessionIcon = S.icon;
  const sessionSub = sub(S, lang);

  const fail = (err) => onToast({ type: "error", ...T.errSave, detail: err.message });

  const visible = orders.filter((o) => (filter === "pending" ? !isServed(o) : filter === "served" ? isServed(o) : true));
  const counts = { pending: summary.pendingCount, served: summary.servedCount, all: summary.total };
  const activeMenuCount = ["drinks", "snacks"].reduce((n, c) => n + (menu[c] ?? []).filter((i) => i.active).length, 0);

  const notify = () => {
    notifyTeaReady(date, session).catch(fail);
    onToast({ type: "success", ...T.notified });
  };

  const doReset = () => {
    setConfirmReset(false);
    resetSession(
      date,
      session,
      orders.map((o) => o.id)
    ).catch(fail);
    onToast({ type: "info", ...T.sessionReset });
  };

  const onSaveMenu = (next, toast) => {
    saveMenu(next).catch(fail);
    if (toast) onToast({ type: "success", ...toast });
  };

  return (
    <div className="space-y-5">
      <KitchenTabs view={view} onChange={setView} activeCount={activeMenuCount} />

      {view === "menu" ? (
        <MenuManager menu={menu} onSave={onSaveMenu} />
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
                  <p className="text-sm font-semibold text-stone-400">{formatDateLabel(now, locale)}</p>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-3 gap-2 lg:mx-6">
                {[
                  { t: T.toServe, v: summary.pendingCount, cls: "text-amber-400" },
                  { t: T.servedCount, v: summary.servedCount, cls: "text-emerald-400" },
                  { t: T.totalOrders, v: summary.total, cls: "text-amber-50" },
                ].map((k) => (
                  <div key={k.t.en} className="min-w-0 rounded-2xl bg-white/5 px-1 py-3 text-center ring-1 ring-white/10 sm:px-2">
                    <p className={`text-5xl font-black leading-none tabular-nums ${k.cls}`}>{k.v}</p>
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

          {summary.total === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center">
              <Coffee className="h-12 w-12 text-stone-300" />
              <p className="text-2xl font-black text-stone-700">
                <Bi t={T.noOrders} className="items-center" />
              </p>
              <p className="max-w-sm text-sm text-stone-500">
                <Bi t={T.noOrdersHint} className="items-center" />
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-[minmax(340px,420px)_1fr] lg:items-start">
              <div className="lg:sticky lg:top-44">
                <BatchSummary summary={summary} />
              </div>

              <div className="min-w-0 space-y-4">
                <div className="flex gap-1 rounded-2xl border border-stone-200/80 bg-white p-1 shadow-sm">
                  {FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs font-bold transition sm:flex-row sm:gap-2 sm:px-2 sm:text-sm ${
                        filter === f.id ? "bg-stone-900 text-amber-50 shadow" : "text-stone-500 hover:bg-stone-100"
                      }`}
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
                    {visible.map((o) => (
                      <OrderCard
                        key={o.id}
                        order={o}
                        onToggleServed={(order) => setServed(order, !isServed(order)).catch(fail)}
                        onDelete={(order) => deleteOrder(order.id).catch(fail)}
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
