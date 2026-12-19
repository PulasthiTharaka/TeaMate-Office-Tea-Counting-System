import { useMemo, useState } from "react";
import {
  ClipboardList,
  History,
  Check,
  Plus,
  Send,
  Trash2,
  Pencil,
  X,
  Info,
  PackageX,
  ShoppingBag,
  UserPlus,
  User,
  Coffee,
  Cookie,
  CircleOff,
  CircleCheck,
  ArrowRight,
  Hourglass,
} from "lucide-react";
import Bi from "./Bi.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import TeaReadyBanner from "./TeaReadyBanner.jsx";
import HistoryList from "./HistoryList.jsx";
import { GuestPill, byName } from "./OrderItems.jsx";
import { Button, Card, CardHeader, ErrorNote, FilterBar, QtyStepper, Tabs, cx } from "./ui.jsx";
import { datePickers, rangeSelect, statusSelect, typeSelect, useOrderFilters } from "./OrderFilters.jsx";
import { filterOrders } from "../lib/filters.js";
import { T, TONES, NOTE_MAX, NAME_MAX, ITEMS_MAX } from "../lib/constants.js";
import { activeItems, iconFor } from "../lib/menu.js";
import {
  addItem,
  byGroupOrder,
  groupKeyOf,
  orderGroupKey,
  planSend,
  cleanName,
  groupItems,
  isReceived,
  isServed,
  makeDrinkItem,
  makeSnackItem,
  normalizeItem,
  removeItem,
  reorderItems,
  setItemQty,
} from "../lib/orders.js";
import { tr, useLang } from "../lib/i18n.js";
import { cutoffInfo } from "../lib/time.js";
import { useMyOrders } from "../hooks/useData.js";
import { OrderLockedError, cancelOrder, confirmReceived, saveOrder } from "../services/orderService.js";

function SugarCubes({ level, active }) {
  return (
    <span className="flex h-3.5 items-center gap-0.5" aria-hidden="true">
      {level === 0 ? (
        <span className={cx("h-3 w-3 rounded-[3px] border-2 border-dashed", active ? "border-amber-200" : "border-stone-300")} />
      ) : (
        Array.from({ length: level }, (_, i) => <span key={i} className={cx("h-3 w-3 rounded-[3px]", active ? "bg-amber-300" : "bg-stone-300")} />)
      )}
    </span>
  );
}

const chip = (active) =>
  cx(
    "flex min-w-0 items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-left text-sm font-bold transition active:scale-95",
    active ? "border-stone-900 bg-stone-900 text-amber-50" : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
  );

/* ------------------------------------------------------------------ */
/* Menu picker                                                         */
/* ------------------------------------------------------------------ */

function DrinkPicker({ menu, onAdd, disabled }) {
  const lang = useLang();
  const drinks = activeItems(menu, "drinks");
  const sugars = activeItems(menu, "sugars");
  const extras = activeItems(menu, "extras");
  const [sel, setSel] = useState({ drink: "", sugar: "", extras: [], qty: 1 });

  const drinkId = drinks.some((d) => d.id === sel.drink) ? sel.drink : "";
  const sugarId = sugars.some((s) => s.id === sel.sugar) ? sel.sugar : sugars[0]?.id ?? "";
  const extraIds = sel.extras.filter((id) => extras.some((x) => x.id === id));
  const drink = drinks.find((d) => d.id === drinkId);

  const add = () => {
    onAdd(makeDrinkItem(menu, { drink: drinkId, sugar: sugarId, extras: extraIds, qty: sel.qty }));
    setSel({ drink: "", sugar: sugarId, extras: [], qty: 1 });
  };

  return (
    <Card>
      <CardHeader icon={Coffee} title={T.chooseDrink} />
      <div className="p-4 sm:p-5">
        {drinks.length === 0 ? (
          <p className="flex items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-500">
            <PackageX className="h-4 w-4 shrink-0" />
            <Bi t={T.noDrinksToday} />
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {drinks.map((d) => {
              const Icon = iconFor(d.icon);
              const tone = TONES[d.tone] ?? TONES.amber;
              const active = drinkId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => setSel((s) => ({ ...s, drink: active ? "" : d.id, qty: 1 }))}
                  className={cx(
                    "relative flex min-w-0 flex-col items-center gap-2 rounded-2xl border-2 px-2 py-3.5 text-center transition duration-200 active:scale-95 disabled:opacity-50",
                    active ? `${tone.active} shadow-lg` : `${tone.idle} hover:-translate-y-0.5`
                  )}
                >
                  {active && (
                    <span className={cx("absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full", tone.iconActive)}>
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  )}
                  <span className={cx("grid h-12 w-12 place-items-center rounded-2xl transition", active ? tone.iconActive : tone.icon)}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <Bi t={d} className="w-full items-center text-sm font-extrabold leading-tight text-stone-900" subClassName="text-[0.85em]" />
                </button>
              );
            })}
          </div>
        )}

        {drink && (
          <div className="mt-4 animate-pop-in space-y-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 sm:p-4">
            {sugars.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-stone-500">
                  <Bi t={T.sugarLevel} inline />
                </p>
                <div className="flex flex-wrap gap-2">
                  {sugars.map((s) => (
                    <button key={s.id} type="button" aria-pressed={sugarId === s.id} onClick={() => setSel((x) => ({ ...x, sugar: s.id }))} className={chip(sugarId === s.id)}>
                      <SugarCubes level={s.level} active={sugarId === s.id} />
                      <Bi t={s} inline subClassName={sugarId === s.id ? "text-amber-200" : ""} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {extras.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-stone-500">
                  <Bi t={T.preferences} inline /> · <span className="normal-case">{tr(T.optional, lang)}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {extras.map((x) => {
                    const on = extraIds.includes(x.id);
                    return (
                      <button
                        key={x.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSel((s) => ({ ...s, extras: on ? extraIds.filter((e) => e !== x.id) : [...extraIds, x.id] }))}
                        className={chip(on)}
                      >
                        {on && <Check className="h-4 w-4 shrink-0 text-amber-400" strokeWidth={3} />}
                        <Bi t={x} inline subClassName={on ? "text-amber-200" : ""} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <QtyStepper value={sel.qty} onChange={(qty) => setSel((s) => ({ ...s, qty }))} label={drink.en} />
              <Button variant="amber" icon={Plus} onClick={add} disabled={disabled} className="flex-1 sm:flex-none">
                <Bi t={T.addToOrder} className="items-start leading-tight" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function SnackPicker({ menu, onAdd, disabled }) {
  const snacks = activeItems(menu, "snacks");
  const [qty, setQty] = useState({});
  return (
    <Card>
      <CardHeader icon={Cookie} title={T.snacks} />
      <div className="p-4 sm:p-5">
        {snacks.length === 0 ? (
          <p className="flex items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-500">
            <CircleOff className="h-4 w-4 shrink-0" />
            <Bi t={T.noSnacksToday} />
          </p>
        ) : (
          <ul className="grid gap-2 xl:grid-cols-2">
            {snacks.map((s) => {
              const Icon = iconFor(s.icon, "cookie");
              const q = qty[s.id] ?? 1;
              return (
                <li key={s.id} className="flex min-w-0 flex-wrap items-center gap-2.5 rounded-2xl border border-stone-200 bg-white p-2.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <Bi t={s} className="min-w-0 flex-1 basis-28 text-sm font-extrabold leading-tight text-stone-900" />
                  <div className="ml-auto flex items-center gap-2">
                    <QtyStepper size="sm" value={q} onChange={(n) => setQty((m) => ({ ...m, [s.id]: n }))} label={s.en} />
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        onAdd(makeSnackItem(menu, { snack: s.id, qty: q }));
                        setQty((m) => ({ ...m, [s.id]: 1 }));
                      }}
                      aria-label={`${T.addToOrder.en}: ${s.en}`}
                      className="grid h-9 w-9 place-items-center rounded-xl bg-orange-600 text-white shadow-md shadow-orange-600/25 transition hover:bg-orange-700 active:scale-90 disabled:opacity-40"
                    >
                      <Plus className="h-5 w-5" strokeWidth={3} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Tray (cart)                                                         */
/* ------------------------------------------------------------------ */

function Tray({ items, userName, note, onNote, onQty, onRemove, editing, mergeInto, hint, error, onSend, onStopEditing, busy }) {
  const lang = useLang();
  const count = items.reduce((n, i) => n + i.qty, 0);
  const groups = groupItems({ items });
  const headed = groups.some((g) => g.isGuest);
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 bg-stone-900 px-4 py-3 text-amber-50 sm:px-5">
        <ShoppingBag className="h-5 w-5 shrink-0 text-amber-400" />
        <h2 className="min-w-0 flex-1 text-base font-black">
          <Bi t={T.yourTray} subClassName="text-amber-200/80" />
        </h2>
        <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-sm font-black tabular-nums text-stone-950">{count}</span>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {editing && (
          <p className="flex items-start gap-2 rounded-2xl bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-900 ring-1 ring-sky-200">
            <Pencil className="mt-0.5 h-4 w-4 shrink-0" />
            <Bi t={T.editingOrder} />
          </p>
        )}
        {!editing && hint && (
          <p className="flex items-start gap-2 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <Bi t={hint} />
          </p>
        )}

        {items.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-stone-200 px-4 py-6 text-center text-sm font-semibold text-stone-400">
            <Bi t={T.trayEmpty} className="items-center" />
          </p>
        ) : (
          <div className="space-y-3">
          {groups.map((g) => (
          <section key={g.key} data-group={g.isGuest ? "guest" : "me"} className={cx(headed && g.isGuest && "rounded-2xl border border-violet-100 bg-violet-50/40 px-2.5 pt-2")}>
            {headed &&
              (g.isGuest ? (
                <p className="flex flex-wrap items-center gap-1.5 text-xs font-black text-stone-700">
                  <GuestPill />
                  {g.guestName} <span className="font-semibold text-stone-500">({tr(byName(userName), lang)})</span>
                </p>
              ) : (
                <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-stone-500">
                  <User className="h-3.5 w-3.5 text-amber-600" />
                  {tr(T.myOrder, lang)} ({userName})
                </p>
              ))}
          <ul className="divide-y divide-stone-100">
            {g.items.map((it) => {
              const Icon = iconFor(it.snap.icon, it.kind === "drink" ? "cup" : "cookie");
              const tone = it.kind === "drink" ? TONES[it.snap.tone] ?? TONES.amber : null;
              const details = [it.snap.sugar && tr(it.snap.sugar, lang), ...it.snap.extras.map((x) => tr(x, lang))].filter(Boolean).join(" · ");
              return (
                <li key={it.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
                  <span className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-xl", tone ? tone.icon : "bg-orange-100 text-orange-700")}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1 basis-32">
                    <p className="break-words text-sm font-extrabold leading-tight text-stone-900">{tr(it.snap, lang)}</p>
                    {details && <p className="break-words text-xs font-semibold text-stone-500">{details}</p>}
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    <QtyStepper size="sm" value={it.qty} onChange={(n) => onQty(it.key, n)} label={it.snap.en} />
                    <button
                      type="button"
                      onClick={() => onRemove(it.key)}
                      aria-label={`${T.remove.en} ${it.snap.en}`}
                      className="grid h-8 w-8 place-items-center rounded-xl text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          </section>
          ))}
          </div>
        )}

        <input
          value={note}
          onChange={(e) => onNote(e.target.value)}
          maxLength={NOTE_MAX}
          placeholder={tr(T.notePlaceholder, lang)}
          className="w-full rounded-xl border-2 border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:bg-white"
        />
        {items.length >= ITEMS_MAX && (
          <p className="text-xs font-semibold text-stone-500">
            <Bi t={T.trayFull} inline />
          </p>
        )}
        <ErrorNote error={error} />

        <div className="flex gap-2">
          {editing && (
            <Button variant="ghost" icon={X} onClick={onStopEditing} aria-label={T.stopEditing.en} className="shrink-0">
              <span className="sr-only">{T.stopEditing.en}</span>
            </Button>
          )}
          <Button variant={editing || mergeInto ? "primary" : "amber"} size="lg" icon={Send} busy={busy} onClick={onSend} disabled={items.length === 0} className="flex-1">
            <Bi t={editing || mergeInto ? T.updateOrder : T.sendOrder} className="items-start text-left leading-tight" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Staff view                                                          */
/* ------------------------------------------------------------------ */

export default function StaffView({ profile, dept, date, session, now, menu, teaReady, onToast }) {
  const lang = useLang();
  const [tab, setTab] = useState("order");
  const myOrders = useMyOrders(dept.id, profile.uid);
  const sessionOrders = useMemo(
    () => (myOrders ?? []).filter((o) => o.date === date && o.session === session).sort(byGroupOrder),
    [myOrders, date, session]
  );

  const [items, setItems] = useState([]);
  const [note, setNote] = useState("");
  const [guest, setGuest] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const target = guest ? cleanName(guestName) : "";
  const editing = editingId ? sessionOrders.find((o) => o.id === editingId) ?? null : null;
  // One pending order per person per session: personal and guest items travel together, each item tagged.
  // Each group (me, each guest) is its own order: tray items join that group's pending order, if any.
  const trayGroups = new Set(items.map(groupKeyOf));
  const pendingHereAny = !editing && sessionOrders.some((o) => !isServed(o));
  const mergeInto = !editing ? sessionOrders.find((o) => !isServed(o) && trayGroups.has(orderGroupKey(o))) ?? null : null;
  const hadServed = !editing && !pendingHereAny && sessionOrders.some(isServed);
  const cutoff = cutoffInfo(session, new Date(now));
  const pendingHere = sessionOrders.filter((o) => !isServed(o)).length;
  // Today's active orders (summary strip on the Order tab, pinned at the top of My History).
  const todayActive = useMemo(() => (myOrders ?? []).filter((o) => o.date === date && !isReceived(o)), [myOrders, date]);
  const todayPending = todayActive.filter((o) => !isServed(o)).length;
  const todayAwaiting = todayActive.length - todayPending;

  const [filters, setF, clearFilters, filtering] = useOrderFilters();
  const shown = useMemo(() => filterOrders(myOrders, filters, { today: date }), [myOrders, filters, date]);
  // Today's groups (personal first, then guests) are pinned above earlier days.
  const pinned = shown.filter((o) => o.date === date);
  const past = shown.filter((o) => o.date !== date);

  const fail = (err) =>
    onToast(err instanceof OrderLockedError ? { type: "error", ...T.alreadyServed } : { type: "error", ...T.errSave, detail: err.message });

  const resetTray = () => {
    setItems([]);
    setNote("");
    setEditingId(null);
    setError(null);
  };

  /** Tags the picked item with who it is for right now (me, or the guest typed above) and adds it to the tray. */
  const add = (picked) => {
    const item = picked && normalizeItem({ ...picked, isGuest: guest, guestName: guest ? target : "" });
    if (!item) return setError(T.itemUnavailable);
    setError(null);
    setItems((list) => addItem(list, item));
    const who = guest ? ` → ${target || tr(T.guestBadge, lang)}` : "";
    onToast({ type: "success", ...T.added, detail: `${item.qty}× ${tr(item.snap, lang)}${who}` });
  };

  const send = () => {
    if (items.length === 0) return setError(T.errTrayEmpty);
    if (editing && isServed(editing)) return setError(T.alreadyServed);

    const plan = planSend({ dept: dept.id, user: profile, date, session, items, note, sessionOrders, editing });
    if (!plan) return setError(T.itemUnavailable);
    plan.saves.forEach((o) => saveOrder(o).catch(fail));
    plan.cancels.forEach((o) => cancelOrder(o).catch(fail));
    onToast({ type: "success", ...(editing || mergeInto ? T.orderUpdated : T.orderSent) });
    resetTray();
  };

  const canEdit = (o) => !isServed(o) && o.date === date && o.session === session;
  const startEdit = (o) => {
    if (!canEdit(o)) return;
    setItems(o.items);
    setNote(o.note);
    setEditingId(o.id);
    setError(null);
    setTab("order");
  };

  const confirmCancel = () => {
    const o = cancelTarget && (myOrders ?? []).find((x) => x.id === cancelTarget.id);
    setCancelTarget(null);
    if (!o) return;
    if (isServed(o)) return onToast({ type: "error", ...T.alreadyServed });
    cancelOrder(o).catch(fail);
    if (editingId === o.id) resetTray();
    onToast({ type: "info", ...T.orderCancelled });
  };

  const reorder = (o) => {
    const { items: next, skipped } = reorderItems(o, menu);
    setEditingId(null);
    setItems(next);
    setNote(o.note);
    setTab("order");
    onToast({ type: skipped.length ? "info" : "success", ...(skipped.length ? T.reorderSkipped : T.reorderAdded) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirm = (o) => {
    if (!isServed(o) || isReceived(o)) return;
    confirmReceived(o, profile.uid).catch((err) => onToast({ type: "error", ...T.errSave, detail: err.message }));
    onToast({ type: "success", ...T.receivedToast });
  };

  return (
    <div className="space-y-5">
      <Tabs
        tabs={[
          { id: "order", t: T.orderTab, icon: ClipboardList, badge: pendingHere },
          { id: "history", t: T.tabHistory, icon: History, badge: todayAwaiting, alert: todayAwaiting > 0 },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "history" ? (
        <div className="space-y-4">
          <Card className="p-3 sm:p-4">
            <FilterBar
              q={filters.q}
              onQ={setF("q")}
              placeholder={T.searchMyOrders}
              selects={[
                statusSelect(filters.status, setF("status")),
                typeSelect(filters.type, setF("type"), { personal: true }),
                rangeSelect(filters.range, setF("range")),
              ]}
              shown={shown.length}
              total={myOrders?.length ?? 0}
              active={filtering}
              onClear={clearFilters}
              dates={datePickers(filters, setF, date)}
            />
          </Card>
          {pinned.length > 0 && (
            <section aria-label={T.todaysOrders.en} data-section="today-active">
              <HistoryList
                orders={pinned}
                onConfirm={confirm}
                onReorder={reorder}
                onEdit={startEdit}
                canEdit={canEdit}
                onCancel={setCancelTarget}
                editingId={editingId}
              />
            </section>
          )}
          {(past.length > 0 || pinned.length === 0) && (
            <HistoryList
              orders={myOrders ? past : null}
              onReorder={reorder}
              onConfirm={confirm}
              emptyBody={filtering ? T.noMatches : T.noHistory}
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {teaReady.visible && <TeaReadyBanner readyAt={teaReady.readyAt} onDismiss={teaReady.dismiss} />}
          {cutoff.state !== "open" && (
            <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <Bi t={cutoff.state === "closed" ? T.pastCutoff : T.preOrder} />
            </p>
          )}

          {/* Today's placed orders live in My History; a one-line summary links there. */}
          {todayActive.length > 0 && (
            <div
              data-testid="active-summary"
              className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-stone-200/80 bg-white/90 px-4 py-2.5 shadow-sm"
            >
              <span className="flex min-w-0 flex-1 basis-full flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-extrabold text-stone-800 sm:basis-auto">
                {todayPending > 0 && (
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    <Hourglass className="h-4 w-4 text-amber-600" />
                    {todayPending} {tr(T.pending, lang)}
                  </span>
                )}
                {todayPending > 0 && todayAwaiting > 0 && <span className="text-stone-300">·</span>}
                {todayAwaiting > 0 && (
                  <span className="flex items-center gap-1.5 whitespace-nowrap text-emerald-700">
                    <CircleCheck className="h-4 w-4" />
                    {todayAwaiting} {tr(T.readyToConfirm, lang)}
                  </span>
                )}
              </span>
              <Button variant="ghost" size="sm" onClick={() => setTab("history")} className="w-full shrink-0 justify-center sm:w-auto">
                {tr(T.viewInHistory, lang)}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-[1fr_400px] lg:items-start">
            <div className="min-w-0 space-y-4">
              {/* For me / for a guest */}
              <Card className="p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1" role="radiogroup" aria-label={T.forGuest.en}>
                  {[
                    { id: false, t: T.forMyself, icon: User },
                    { id: true, t: T.guestToggle, icon: UserPlus },
                  ].map(({ id, t, icon: Icon }) => (
                    <button
                      key={String(id)}
                      type="button"
                      role="radio"
                      aria-checked={guest === id}
                      onClick={() => {
                        setGuest(id);
                        setError(null);
                      }}
                      className={cx(
                        "flex min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-sm font-extrabold transition disabled:opacity-50",
                        guest === id ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
                      )}
                    >
                      <Icon className={cx("h-4 w-4 shrink-0", guest === id && "text-amber-600")} />
                      <Bi t={t} className="items-start leading-tight" />
                    </button>
                  ))}
                </div>
                {guest && (
                  <div className="mt-3 animate-pop-in">
                    <input
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      maxLength={NAME_MAX}
                      placeholder={tr(T.guestName, lang)}
                      className="w-full rounded-xl border-2 border-stone-200 bg-white px-3.5 py-2.5 text-base font-semibold outline-none transition placeholder:text-sm placeholder:font-medium placeholder:text-stone-400 focus:border-amber-500 disabled:opacity-60"
                    />
                    <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs font-semibold text-stone-500">
                      <span className="shrink-0">{tr(T.trayFor, lang)}:</span>
                      <GuestPill />
                      <span className="truncate">
                        {target && `${target} `}({tr(byName(profile.displayName), lang)})
                      </span>
                    </p>
                  </div>
                )}
              </Card>

              <DrinkPicker menu={menu} onAdd={add} disabled={items.length >= ITEMS_MAX} />
              <SnackPicker menu={menu} onAdd={add} disabled={items.length >= ITEMS_MAX} />
            </div>

            <div className="lg:sticky lg:top-[calc(var(--header-h,11rem)+1rem)]">
              <Tray
                items={items}
                note={note}
                onNote={setNote}
                onQty={(key, n) => setItems((l) => setItemQty(l, key, n))}
                onRemove={(key) => setItems((l) => removeItem(l, key))}
                userName={profile.displayName}
                editing={Boolean(editing)}
                mergeInto={mergeInto}
                hint={pendingHereAny ? T.addsToPending : hadServed ? T.newOrderHint : null}
                error={error}
                onSend={send}
                onStopEditing={resetTray}
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={T.cancelOrderQ}
        body={cancelTarget ? { en: cancelTarget.items.map((i) => `${i.qty}× ${i.snap.en}`).join(", ") } : null}
        confirm={T.yesCancel}
        cancel={T.keepIt}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
