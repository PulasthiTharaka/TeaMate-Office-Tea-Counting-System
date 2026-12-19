import { Lock, Hourglass, BellRing, StickyNote, UserPlus, User, CircleCheck, Clock, Check, CheckCheck, Timer } from "lucide-react";
import Bi from "./Bi.jsx";
import { cx } from "./ui.jsx";
import { T, TONES } from "../lib/constants.js";
import { iconFor } from "../lib/menu.js";
import { groupItems, isReceived, isServed } from "../lib/orders.js";
import { LOCALES, sub, tr, useLang } from "../lib/i18n.js";
import { formatClock } from "../lib/time.js";
import { formatElapsed, orderTimeline } from "../lib/timeline.js";

/** "by Kasun" in each language (word order differs). */
export const byName = (name) => ({ en: `by ${name}`, si: `${name} විසින්`, ta: `${name} மூலம்` });

/** The small "Guest" pill. */
export function GuestPill({ className = "" }) {
  const lang = useLang();
  return (
    <span className={cx("inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-extrabold text-violet-800", className)}>
      <UserPlus className="h-3 w-3" />
      {tr(T.guestBadge, lang)}
    </span>
  );
}

/** Heading of one group: "My Order (Kasun)" / "Kasun", or "[Guest] Kamal · by Kasun". */
function GroupHeading({ group, userName, mine }) {
  const lang = useLang();
  if (!group.isGuest) {
    return (
      <p className="flex min-w-0 items-center gap-1.5 text-xs font-black uppercase tracking-wide text-stone-500">
        <User className="h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span className="min-w-0 break-words">{mine ? `${tr(T.myOrder, lang)} (${userName})` : userName}</span>
      </p>
    );
  }
  return (
    <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-black text-stone-700">
      <GuestPill />
      <span className="min-w-0 break-words">
        {group.guestName && `${group.guestName} `}
        <span className="font-semibold text-stone-500">({tr(byName(userName), lang)})</span>
      </span>
    </p>
  );
}

function ItemLine({ it, big }) {
  const lang = useLang();
  const Icon = iconFor(it.snap.icon, it.kind === "drink" ? "cup" : "cookie");
  const tone = it.kind === "drink" ? TONES[it.snap.tone] ?? TONES.amber : null;
  const secondary = sub(it.snap, lang);
  return (
    <li className="flex min-w-0 items-start gap-2.5">
      <span className={cx("grid shrink-0 place-items-center rounded-xl", big ? "h-10 w-10" : "h-8 w-8", tone ? tone.icon : "bg-orange-100 text-orange-700")}>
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
}

/**
 * The order's items, one line each ("2× Milk Tea · Less Sugar · Extra Ginger"),
 * split into the person's own items and each guest's. A personal-only order
 * shows no headings. mine: label the personal part "My Order (Name)".
 */
export function OrderItems({ order, size = "md", mine = false, headed: forceHeaded = false, className = "" }) {
  const big = size === "lg";
  const groups = groupItems(order);
  const headed = forceHeaded || groups.some((g) => g.isGuest);
  return (
    <div className={cx("space-y-2.5", className)}>
      {groups.map((g) => (
        <section
          key={g.key}
          className={cx("space-y-1.5", headed && g.isGuest && "rounded-2xl border border-violet-100 bg-violet-50/40 p-2.5")}
          data-group={g.isGuest ? "guest" : "me"}
        >
          {headed && <GroupHeading group={g} userName={order.userName} mine={mine} />}
          <ul className="space-y-1.5">
            {g.items.map((it) => (
              <ItemLine key={it.key} it={it} big={big} />
            ))}
          </ul>
        </section>
      ))}
      {order.note && (
        <p className="flex items-start gap-1.5 rounded-xl bg-sky-50 px-2.5 py-1.5 text-sm font-semibold text-sky-900">
          <StickyNote className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="min-w-0 break-words">{order.note}</span>
        </p>
      )}
    </div>
  );
}

/** Who placed the order, plus a Guest pill when it includes guest items. */
export function OrderOwner({ order, className = "" }) {
  const hasGuests = order.items.some((i) => i.isGuest);
  return (
    <span className={cx("inline-flex min-w-0 flex-wrap items-center gap-1.5", className)}>
      <span className="min-w-0 break-words">{order.userName}</span>
      {hasGuests && <GuestPill />}
    </span>
  );
}

const STATUS = {
  received: { t: T.received, icon: CircleCheck, cls: "bg-emerald-600 text-white" },
  served: { t: T.servedAwaiting, icon: Lock, cls: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300" },
  ready: { t: T.readyToCollect, icon: BellRing, cls: "bg-amber-500 text-stone-950 animate-pulse" },
  pending: { t: T.pending, icon: Hourglass, cls: "bg-stone-100 text-stone-700" },
};

export function statusOf(order, readyAt = 0) {
  if (isReceived(order)) return "received";
  if (isServed(order)) return "served";
  if (readyAt && readyAt >= order.updatedAt) return "ready";
  return "pending";
}

/** Pending / Ready / Served · awaiting confirmation / Received ✓ 10:42 AM. kitchen: "Received by employee ✓". */
export function StatusPill({ order, readyAt, kitchen = false }) {
  const lang = useLang();
  const key = statusOf(order, readyAt);
  const st = STATUS[key];
  const Icon = st.icon;
  const t = key === "received" && kitchen ? T.receivedByEmployee : st.t;
  return (
    <span
      className={cx("inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold", st.cls)}
      data-status={key}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <Bi t={t} inline subClassName="hidden sm:inline" />
      {key === "received" && <span className="tabular-nums opacity-90">· {formatClock(order.receivedAt, LOCALES[lang])}</span>}
    </span>
  );
}

/**
 * Compact timeline strip: Ordered 10:15 AM · Served 10:21 AM (6 min) · Confirmed 10:23 AM (2 min) · Total: 8 min.
 * Steps appear as the order progresses; Undo removes them again. Wraps on narrow screens.
 */
export function OrderTimeline({ order, className = "" }) {
  const lang = useLang();
  const locale = LOCALES[lang];
  const t = orderTimeline(order);
  if (!t.placedAt) return null;
  const dur = (ms) => (ms === null ? "" : ` (${formatElapsed(ms, lang === "all" ? "en" : lang)})`);
  const steps = [
    { key: "ordered", icon: Clock, label: T.tlOrdered, at: t.placedAt, extra: "", cls: "text-stone-500" },
    t.servedAt && { key: "served", icon: Check, label: T.tlServed, at: t.servedAt, extra: dur(t.serveMs), cls: "text-emerald-700" },
    t.receivedAt && { key: "confirmed", icon: CheckCheck, label: T.tlConfirmed, at: t.receivedAt, extra: dur(t.confirmMs), cls: "text-emerald-700" },
  ].filter(Boolean);
  return (
    <p
      aria-label={T.tlLabel.en}
      data-timeline
      className={cx("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tabular-nums", className)}
    >
      {steps.map(({ key, icon: Icon, label, at, extra, cls }) => (
        <span key={key} data-step={key} className={cx("inline-flex items-center gap-1 whitespace-nowrap", cls)}>
          <Icon className="h-3.5 w-3.5 shrink-0" />
          {tr(label, lang)} {formatClock(at, locale)}
          {extra && <span className="font-bold">{extra}</span>}
        </span>
      ))}
      {t.totalMs !== null && (
        <span data-step="total" className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-stone-100 px-2 py-0.5 font-extrabold text-stone-700">
          <Timer className="h-3.5 w-3.5 shrink-0" />
          {tr(T.tlTotal, lang)}: {formatElapsed(t.totalMs, lang === "all" ? "en" : lang)}
        </span>
      )}
    </p>
  );
}
