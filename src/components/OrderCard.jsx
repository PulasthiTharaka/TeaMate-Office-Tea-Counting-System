import { useEffect, useState } from "react";
import { Check, CheckCheck, Trash2, Undo2, Clock } from "lucide-react";
import Bi from "./Bi.jsx";
import { GuestPill, OrderItems, StatusPill, OrderTimeline } from "./OrderItems.jsx";
import { cx } from "./ui.jsx";
import { T } from "../lib/constants.js";
import { byGroupOrder, isReceived, isServed, itemCount } from "../lib/orders.js";
import { LOCALES, tr, useLang, plural } from "../lib/i18n.js";
import { formatClock } from "../lib/time.js";

/** Groups a board's orders into one entry per person: [{ uid, userName, orders }] (me first, then guests). */
export function byPerson(orders) {
  const people = new Map();
  for (const o of orders) {
    const p = people.get(o.uid) ?? { uid: o.uid, userName: o.userName, orders: [] };
    p.orders.push(o);
    people.set(o.uid, p);
  }
  return [...people.values()].map((p) => ({ ...p, orders: p.orders.sort(byGroupOrder) }));
}

/** One group (the person's own order, or one guest's) with its own Mark Served / Undo and two-tap delete. */
function GroupSection({ order, onToggleServed, onDelete }) {
  const lang = useLang();
  const [armed, setArmed] = useState(false);
  const served = isServed(order);
  const received = isReceived(order);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <section
      data-group-order={order.id}
      data-status={received ? "received" : served ? "served" : "pending"}
      className={cx("space-y-2 px-4 py-3", served && "bg-emerald-50/40", received && "opacity-70")}
    >
      {served && <StatusPill order={order} kitchen />}
      <OrderItems order={order} size="lg" headed />
      <OrderTimeline order={order} />
      <div className="grid grid-cols-[1fr_auto] gap-2 pt-1">
        <button
          type="button"
          onClick={() => onToggleServed(order)}
          className={cx(
            "flex min-w-0 items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-base font-black transition active:scale-[0.98]",
            served ? "bg-stone-100 text-stone-600 hover:bg-stone-200" : "bg-emerald-600 text-white shadow-md shadow-emerald-600/25 hover:bg-emerald-700"
          )}
        >
          {served ? <Undo2 className="h-5 w-5 shrink-0" /> : <Check className="h-5 w-5 shrink-0" strokeWidth={3} />}
          <Bi t={served ? T.undo : T.markServed} className="items-start text-left leading-tight" />
        </button>
        <button
          type="button"
          onClick={() => (armed ? onDelete(order) : setArmed(true))}
          aria-label={`${T.delete.en} ${order.userName}`}
          className={cx(
            "flex items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-bold transition",
            armed ? "bg-red-600 text-white" : "text-stone-400 hover:bg-red-50 hover:text-red-600"
          )}
        >
          <Trash2 className="h-5 w-5 shrink-0" />
          {armed && <span>{tr(T.tapAgain, lang)}</span>}
        </button>
      </div>
    </section>
  );
}

/**
 * Kitchen board card for one person: their own order and each guest's order
 * as separate groups, each served on its own; "Serve All" when several are pending.
 */
export default function OrderCard({ person, onToggleServed, onServeAll, onDelete }) {
  const lang = useLang();
  const { orders, userName } = person;
  const pending = orders.filter((o) => !isServed(o));
  const allReceived = orders.every(isReceived);
  const latest = Math.max(...orders.map((o) => o.updatedAt));
  const hasGuests = orders.some((o) => o.items.some((i) => i.isGuest));

  return (
    <article
      data-person={person.uid}
      className={cx(
        "flex min-w-0 flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition",
        pending.length === 0 ? (allReceived ? "border-emerald-300" : "border-emerald-200") : "border-stone-200/80 shadow-stone-900/5"
      )}
    >
      <div className="flex items-start gap-3 border-b border-stone-100 px-4 py-3">
        <p className={cx("flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-lg font-black leading-tight text-stone-900", allReceived && "line-through decoration-2")}>
          <span className="min-w-0 break-words">{userName}</span>
          {hasGuests && <GuestPill />}
        </p>
        <span className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold text-stone-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatClock(latest, LOCALES[lang])}
          </span>
          <span className="font-black text-stone-600">
            {plural(orders.reduce((n, o) => n + itemCount(o), 0), T.item, T.items, lang)}
          </span>
        </span>
      </div>

      <div className="flex-1 divide-y divide-stone-100">
        {orders.map((o) => (
          <GroupSection key={o.id} order={o} onToggleServed={onToggleServed} onDelete={onDelete} />
        ))}
      </div>

      {pending.length > 1 && (
        <div className="border-t border-stone-100 p-2">
          <button
            type="button"
            onClick={() => onServeAll(pending)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-3 py-2.5 text-sm font-black text-amber-50 transition hover:bg-stone-800 active:scale-[0.98]"
          >
            <CheckCheck className="h-5 w-5 shrink-0 text-emerald-400" />
            <Bi t={T.serveAll} inline subClassName="text-amber-200/80" />
            <span className="rounded-full bg-white/15 px-1.5 text-xs tabular-nums">{pending.length}</span>
          </button>
        </div>
      )}
    </article>
  );
}
