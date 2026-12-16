import { Lock, Hourglass, BellRing, StickyNote, UserPlus } from "lucide-react";
import Bi from "./Bi.jsx";
import { cx } from "./ui.jsx";
import { T, TONES } from "../lib/constants.js";
import { iconFor } from "../lib/menu.js";
import { isServed } from "../lib/orders.js";
import { sub, tr, useLang } from "../lib/i18n.js";

/** One line per item: "2× Milk Tea · Less Sugar · Extra Ginger". */
export function OrderItems({ order, size = "md", className = "" }) {
  const lang = useLang();
  const big = size === "lg";
  return (
    <ul className={cx("space-y-1.5", className)}>
      {order.items.map((it) => {
        const Icon = iconFor(it.snap.icon, it.kind === "drink" ? "cup" : "cookie");
        const tone = it.kind === "drink" ? TONES[it.snap.tone] ?? TONES.amber : null;
        const secondary = sub(it.snap, lang);
        return (
          <li key={it.key} className="flex min-w-0 items-start gap-2.5">
            <span
              className={cx(
                "grid shrink-0 place-items-center rounded-xl",
                big ? "h-10 w-10" : "h-8 w-8",
                tone ? tone.icon : "bg-orange-100 text-orange-700"
              )}
            >
              <Icon className={big ? "h-5 w-5" : "h-4 w-4"} />
            </span>
            <div className="min-w-0 flex-1">
              <p className={cx("break-words font-extrabold leading-tight text-stone-900", big ? "text-lg" : "text-sm")}>
                <span className="tabular-nums text-amber-700">{it.qty}×</span> {tr(it.snap, lang)}
                {secondary && <span className="font-medium text-stone-400"> · {secondary}</span>}
              </p>
              {(it.snap.sugar || it.snap.extras.length > 0) && (
                <p className={cx("mt-0.5 flex flex-wrap gap-1", big ? "text-sm" : "text-xs")}>
                  {it.snap.sugar && <span className="rounded-md bg-amber-50 px-1.5 py-0.5 font-bold text-amber-800">{tr(it.snap.sugar, lang)}</span>}
                  {it.snap.extras.map((x) => (
                    <span key={x.id} className="rounded-md bg-stone-900 px-1.5 py-0.5 font-bold text-amber-50">
                      {tr(x, lang)}
                    </span>
                  ))}
                </p>
              )}
            </div>
          </li>
        );
      })}
      {order.note && (
        <li className="flex items-start gap-1.5 rounded-xl bg-sky-50 px-2.5 py-1.5 text-sm font-semibold text-sky-900">
          <StickyNote className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="min-w-0 break-words">{order.note}</span>
        </li>
      )}
    </ul>
  );
}

/** Who the order is for: the person, or "Guest · Mr. Silva (of Kasun)". */
export function OrderOwner({ order, className = "" }) {
  const lang = useLang();
  if (!order.guestName) return <span className={cx("min-w-0 break-words", className)}>{order.userName}</span>;
  return (
    <span className={cx("inline-flex min-w-0 items-start gap-1.5", className)}>
      <UserPlus className="mt-[0.2em] h-4 w-4 shrink-0 text-amber-600" />
      <span className="min-w-0 break-words">
        {order.guestName}{" "}
        <span className="text-[0.8em] font-semibold text-stone-500">
          ({tr(T.guestOf, lang)} {order.userName})
        </span>
      </span>
    </span>
  );
}

const STATUS = {
  served: { t: T.servedLocked, icon: Lock, cls: "bg-emerald-600 text-white" },
  ready: { t: T.readyToCollect, icon: BellRing, cls: "bg-amber-500 text-stone-950 animate-pulse" },
  pending: { t: T.pending, icon: Hourglass, cls: "bg-stone-100 text-stone-700" },
};

export function statusOf(order, readyAt = 0) {
  if (isServed(order)) return "served";
  if (readyAt && readyAt >= order.updatedAt) return "ready";
  return "pending";
}

export function StatusPill({ order, readyAt }) {
  const st = STATUS[statusOf(order, readyAt)];
  const Icon = st.icon;
  return (
    <span className={cx("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold", st.cls)}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <Bi t={st.t} inline subClassName="hidden sm:inline" />
    </span>
  );
}
