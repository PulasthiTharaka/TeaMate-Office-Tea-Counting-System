import { useMemo, useState } from "react";
import { History, RotateCcw, CalendarDays, CircleCheck, Pencil, X, Lock } from "lucide-react";
import Bi from "./Bi.jsx";
import { OrderItems, OrderOwner, StatusPill } from "./OrderItems.jsx";
import { Button, Card, EmptyState, Loading, cx } from "./ui.jsx";
import { SESSIONS, T } from "../lib/constants.js";
import { groupHistory, isReceived, isServed, itemCount } from "../lib/orders.js";
import { LOCALES, tr, useLang, plural } from "../lib/i18n.js";
import { formatClock, localDateKey } from "../lib/time.js";

const PAGE_DAYS = 10;

function dayLabel(date, lang) {
  if (date === localDateKey()) return tr(T.today, lang);
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(LOCALES[lang], { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

/**
 * Orders grouped by date (newest first) and session.
 * showOwner: list who ordered (department history); onReorder: show "Reorder same";
 * onConfirm: show "Confirm Received" on served orders not yet confirmed (the employee's own history);
 * onEdit / onCancel: Edit and Cancel on pending orders (the employee's own history; editingId highlights one).
 */
export default function HistoryList({
  orders,
  showOwner = false,
  onReorder,
  onConfirm,
  onEdit,
  onCancel,
  canEdit = () => true,
  editingId = null,
  title = T.tabHistory,
  emptyBody = T.noHistory,
}) {
  const lang = useLang();
  const [days, setDays] = useState(PAGE_DAYS);
  const groups = useMemo(() => (orders ? groupHistory(orders) : []), [orders]);

  if (!orders) return <Loading />;
  if (groups.length === 0) return <EmptyState icon={History} title={title} body={emptyBody} />;

  return (
    <div className="space-y-4">
      {groups.slice(0, days).map((g) => (
        <section key={g.date} className="space-y-2.5">
          <h3 className="flex items-center gap-2 px-1 text-sm font-black uppercase tracking-wide text-stone-500">
            <CalendarDays className="h-4 w-4 text-amber-600" />
            {dayLabel(g.date, lang)}
          </h3>
          {g.sessions.map(({ session, orders: list }) => {
            const S = SESSIONS[session];
            // With guests in the session, label every group (incl. "My Order") so each status reads clearly.
            const withGuests = list.some((o) => o.items.some((i) => i.isGuest));
            const Icon = S.icon;
            return (
              <Card key={session} className="overflow-hidden">
                <div className="flex items-center gap-2 border-b border-stone-100 bg-stone-50/80 px-4 py-2.5 text-sm font-extrabold text-stone-700">
                  <Icon className="h-4 w-4 shrink-0 text-amber-600" />
                  <Bi t={S} inline subClassName="text-stone-400" />
                  <span className="ml-auto text-xs font-bold text-stone-400">
                    {plural(list.reduce((n, o) => n + itemCount(o), 0), T.item, T.items, lang)}
                  </span>
                </div>
                <ul className="divide-y divide-stone-100">
                  {list.map((o) => {
                    const awaiting = isServed(o) && !isReceived(o);
                    const pending = !isServed(o);
                    return (
                    <li
                      key={o.id}
                      data-order={o.id}
                      className={cx("flex flex-col gap-3 p-4 sm:flex-row sm:items-start", editingId === o.id && "bg-sky-50/60", onConfirm && awaiting && "bg-emerald-50/50")}
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        {onConfirm && awaiting && (
                          <div className="space-y-2 rounded-2xl border border-emerald-200 bg-white p-3">
                            <p className="text-sm font-semibold text-emerald-900">
                              <Bi t={T.servedConfirmHint} />
                            </p>
                            <Button variant="success" size="lg" icon={CircleCheck} onClick={() => onConfirm(o)} aria-label={T.markReceived.en} className="w-full sm:w-auto">
                              <Bi t={T.confirmReceived} className="items-start text-left leading-tight" subClassName="text-emerald-100" />
                            </Button>
                          </div>
                        )}
                        {showOwner && (
                          <p className="text-sm font-black text-stone-900">
                            <OrderOwner order={o} />
                          </p>
                        )}
                        <OrderItems order={o} mine={!showOwner} headed={withGuests} />
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                        <StatusPill order={o} kitchen={showOwner} />
                        {!isReceived(o) && <span className="text-xs font-semibold text-stone-400">{formatClock(o.servedAt || o.updatedAt, LOCALES[lang])}</span>}
                        {onEdit && pending && (
                          <div className="flex gap-1.5">
                            {canEdit(o) && (
                              <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEdit(o)}>
                                {tr(T.edit, lang)}
                              </Button>
                            )}
                            {onCancel && (
                              <Button variant="ghost" size="sm" icon={X} onClick={() => onCancel(o)} className="!border-red-200 !text-red-600 hover:!bg-red-50">
                                {tr(T.cancelOrder, lang)}
                              </Button>
                            )}
                          </div>
                        )}
                        {onEdit && !pending && <Lock className="h-4 w-4 text-emerald-600" aria-label={T.servedLocked.en} />}
                        {onReorder && !pending && (
                          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => onReorder(o)} className="ml-auto sm:ml-0">
                            <Bi t={T.reorderSame} inline subClassName="hidden" />
                          </Button>
                        )}
                      </div>
                    </li>
                    );
                  })}
                </ul>
              </Card>
            );
          })}
        </section>
      ))}
      {groups.length > days && (
        <div className="flex justify-center">
          <Button variant="soft" onClick={() => setDays((d) => d + PAGE_DAYS)}>
            <Bi t={T.showMore} inline />
          </Button>
        </div>
      )}
    </div>
  );
}
