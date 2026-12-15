import { Lock, Hourglass, BellRing, Pencil, X, UserPlus } from "lucide-react";
import Bi from "./Bi.jsx";
import { T, TONES } from "../lib/constants.js";
import { iconFor } from "../lib/menu.js";
import { isServed } from "../lib/orders.js";
import { LOCALES, tr, useLang } from "../lib/i18n.js";
import { formatClock } from "../lib/time.js";

function statusOf(order, readyAt) {
  if (isServed(order)) return "served";
  if (readyAt && readyAt >= order.updatedAt) return "ready";
  return "pending";
}

const STATUS = {
  served: { t: T.servedLocked, icon: Lock, cls: "bg-emerald-600 text-white" },
  ready: { t: T.readyToCollect, icon: BellRing, cls: "bg-amber-500 text-stone-950 animate-pulse" },
  pending: { t: T.pending, icon: Hourglass, cls: "bg-stone-100 text-stone-700" },
};

/** One line describing what was ordered, in the chosen language. */
export function orderSummary(order, lang) {
  const parts = [tr(order.snap.drink, lang)];
  if (order.snap.sugar) parts.push(tr(order.snap.sugar, lang));
  if (order.snap.snack) parts.push(tr(order.snap.snack, lang));
  return parts.join(" · ");
}

/** Live status of the orders that belong to the person whose name is entered. */
export default function MyOrderStatus({ orders, readyAt, onEdit, onCancel }) {
  const lang = useLang();
  if (orders.length === 0) return null;

  return (
    <section className="animate-pop-in overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm shadow-stone-900/5">
      <div className="flex items-center justify-between gap-3 bg-stone-900 px-4 py-3 text-amber-50 sm:px-5">
        <h2 className="text-sm font-extrabold">
          <Bi t={T.yourOrder} inline subClassName="text-amber-200/80" />
        </h2>
        {orders.length > 1 && (
          <span className="text-xs font-semibold text-stone-400">
            {orders.length} {tr(T.cups, lang)}
          </span>
        )}
      </div>
      <ul className="divide-y divide-stone-100">
        {orders.map((o) => {
          const DrinkIcon = iconFor(o.snap.drink.icon);
          const tone = TONES[o.snap.drink.tone] ?? TONES.amber;
          const served = isServed(o);
          const st = STATUS[statusOf(o, readyAt)];
          const StIcon = st.icon;
          return (
            <li key={o.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${served ? "bg-emerald-100 text-emerald-700" : tone.icon}`}>
                  <DrinkIcon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-base font-extrabold text-stone-900">
                    {o.guestOf && <UserPlus className="h-4 w-4 shrink-0 text-amber-600" />}
                    <span className="truncate">{o.name}</span>
                  </p>
                  <p className="text-sm font-semibold text-stone-600">{orderSummary(o, lang)}</p>
                  {(o.snap.extras.length > 0 || o.note) && (
                    <p className="mt-0.5 text-xs text-stone-500">
                      {o.snap.extras.map((x) => tr(x, lang)).join(", ")}
                      {o.snap.extras.length > 0 && o.note && " · "}
                      {o.note && <i>“{o.note}”</i>}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                <span className={`flex items-center gap-2 rounded-2xl px-3 py-1.5 text-xs font-extrabold ${st.cls}`}>
                  <StIcon className="h-4 w-4 shrink-0" />
                  <Bi t={st.t} className="leading-tight" subClassName="opacity-90" />
                </span>
                <span className="text-xs font-medium text-stone-400 sm:order-last">
                  {formatClock(served && o.servedAt ? o.servedAt : o.updatedAt, LOCALES[lang])}
                </span>
                {!served && (
                  <div className="ml-auto flex gap-1.5 sm:ml-0">
                    <button
                      type="button"
                      onClick={() => onEdit(o)}
                      className="flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs font-bold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {tr(T.edit, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => onCancel(o)}
                      className="flex items-center gap-1 rounded-xl border border-red-200 px-2.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      {tr(T.cancelOrder, lang)}
                    </button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
