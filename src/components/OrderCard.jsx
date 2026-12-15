import { useEffect, useState } from "react";
import { Check, Trash2, Undo2, UserPlus, Clock, StickyNote, Lock } from "lucide-react";
import Bi from "./Bi.jsx";
import { T, TONES } from "../lib/constants.js";
import { iconFor } from "../lib/menu.js";
import { isServed } from "../lib/orders.js";
import { LOCALES, sub, tr, useLang } from "../lib/i18n.js";
import { formatClock } from "../lib/time.js";

export default function OrderCard({ order, onToggleServed, onDelete }) {
  const lang = useLang();
  const [armed, setArmed] = useState(false); // two-tap delete
  const { drink, sugar, snack, extras } = order.snap;
  const tone = TONES[drink.tone] ?? TONES.amber;
  const Icon = iconFor(drink.icon);
  const SnackIcon = snack ? iconFor(snack.icon, "cookie") : null;
  const served = isServed(order);
  const secondary = [sub(drink, lang), sugar && sub(sugar, lang)].filter(Boolean).join(" · ");

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <article
      className={`flex min-w-0 flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition ${
        served ? "border-emerald-200 opacity-70" : "border-stone-200/80 shadow-stone-900/5"
      }`}
    >
      <div className="flex items-start gap-3 p-4">
        <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${served ? "bg-emerald-100 text-emerald-700" : tone.icon}`}>
          {served ? <Check className="h-7 w-7" strokeWidth={3} /> : <Icon className="h-7 w-7" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`flex items-start gap-1.5 break-words text-xl font-black leading-tight text-stone-900 ${served ? "line-through decoration-2" : ""}`}>
            {order.guestOf && <UserPlus className="mt-1 h-4 w-4 shrink-0 text-amber-600" />}
            <span className="min-w-0 break-words">{order.name}</span>
          </p>
          <p className="mt-0.5 break-words text-lg font-extrabold leading-snug text-stone-800">{tr(drink, lang)}</p>
          {sugar && <p className="text-base font-bold text-amber-700">{tr(sugar, lang)}</p>}
          {secondary && <p className="text-sm font-medium text-stone-500">{secondary}</p>}
        </div>
        <span className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold text-stone-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatClock(order.updatedAt, LOCALES[lang])}
          </span>
          {served && <Lock className="h-3.5 w-3.5 text-emerald-600" aria-label={T.servedLocked.en} />}
        </span>
      </div>

      {(snack || extras.length > 0 || order.note) && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {snack && (
            <span className="flex max-w-full items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-800">
              <SnackIcon className="h-4 w-4 shrink-0" />
              <Bi t={snack} inline />
            </span>
          )}
          {extras.map((x) => (
            <span key={x.id} className="max-w-full rounded-xl bg-stone-900 px-2.5 py-1 text-sm font-bold text-amber-50">
              <Bi t={x} inline subClassName="text-amber-200" />
            </span>
          ))}
          {order.note && (
            <span className="flex w-full items-start gap-1.5 rounded-xl bg-sky-50 px-2.5 py-1.5 text-sm font-semibold text-sky-900">
              <StickyNote className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="min-w-0 break-words">{order.note}</span>
            </span>
          )}
        </div>
      )}

      <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 border-t border-stone-100 p-2">
        <button
          type="button"
          onClick={() => onToggleServed(order)}
          className={`flex min-w-0 items-center justify-center gap-2 rounded-2xl px-3 py-3 text-base font-black transition active:scale-[0.98] ${
            served
              ? "bg-stone-100 text-stone-600 hover:bg-stone-200"
              : "bg-emerald-600 text-white shadow-md shadow-emerald-600/25 hover:bg-emerald-700"
          }`}
        >
          {served ? <Undo2 className="h-5 w-5 shrink-0" /> : <Check className="h-5 w-5 shrink-0" strokeWidth={3} />}
          <Bi t={served ? T.undo : T.markServed} className="items-start text-left leading-tight" />
        </button>
        <button
          type="button"
          onClick={() => (armed ? onDelete(order) : setArmed(true))}
          aria-label={`${T.delete.en} ${order.name}`}
          className={`flex items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-bold transition ${
            armed ? "bg-red-600 text-white" : "text-stone-400 hover:bg-red-50 hover:text-red-600"
          }`}
        >
          <Trash2 className="h-5 w-5 shrink-0" />
          {armed && <span>{tr(T.tapAgain, lang)}</span>}
        </button>
      </div>
    </article>
  );
}
