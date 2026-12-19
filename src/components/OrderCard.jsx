import { useEffect, useState } from "react";
import { Check, Trash2, Undo2, Clock, Lock } from "lucide-react";
import Bi from "./Bi.jsx";
import { OrderItems, OrderOwner, StatusPill } from "./OrderItems.jsx";
import { cx } from "./ui.jsx";
import { T } from "../lib/constants.js";
import { isReceived, isServed, itemCount } from "../lib/orders.js";
import { LOCALES, tr, useLang } from "../lib/i18n.js";
import { formatClock } from "../lib/time.js";

/** Kitchen board card: who, every item with its quantity, Mark Served / Undo and a two-tap delete. */
export default function OrderCard({ order, onToggleServed, onDelete }) {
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
    <article
      className={cx(
        "flex min-w-0 flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition",
        received ? "border-emerald-300 opacity-70" : served ? "border-emerald-200" : "border-stone-200/80 shadow-stone-900/5"
      )}
    >
      <div className="flex items-start gap-3 border-b border-stone-100 px-4 py-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className={cx("text-lg font-black leading-tight text-stone-900", received && "line-through decoration-2")}>
            <OrderOwner order={order} />
          </p>
          {served && <StatusPill order={order} kitchen />}
        </div>
        <span className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold text-stone-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatClock(order.updatedAt, LOCALES[lang])}
          </span>
          <span className="flex items-center gap-1 font-black text-stone-600">
            {served && <Lock className="h-3.5 w-3.5 text-emerald-600" aria-label={T.servedLocked.en} />}
            {itemCount(order)} {tr(T.items, lang)}
          </span>
        </span>
      </div>

      <OrderItems order={order} size="lg" className="flex-1 px-4 py-3" />

      <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-stone-100 p-2">
        <button
          type="button"
          onClick={() => onToggleServed(order)}
          className={cx(
            "flex min-w-0 items-center justify-center gap-2 rounded-2xl px-3 py-3 text-base font-black transition active:scale-[0.98]",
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
    </article>
  );
}
