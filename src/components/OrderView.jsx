import { useRef, useState } from "react";
import { User, UserPlus, X, Check, Send, TriangleAlert, Info, Pencil, Lock, CircleOff, PackageX } from "lucide-react";
import Bi from "./Bi.jsx";
import SectionCard from "./SectionCard.jsx";
import MyOrderStatus from "./MyOrderStatus.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import TeaReadyBanner from "./TeaReadyBanner.jsx";
import { T, TONES, NAME_MAX, NOTE_MAX } from "../lib/constants.js";
import { activeItems, iconFor } from "../lib/menu.js";
import { buildOrder, cleanName, guestDisplayName, isServed, isValidName, orderKey, ordersFor } from "../lib/orders.js";
import { tr, useLang } from "../lib/i18n.js";
import { cutoffInfo } from "../lib/time.js";
import { upsertOrder, cancelOrder, OrderLockedError } from "../services/orderService.js";

const EMPTY_FIELDS = { drink: "", sugar: "", extras: [], note: "", snack: "none" };

function SugarCubes({ level, active }) {
  return (
    <span className="flex h-4 items-center gap-1" aria-hidden="true">
      {level === 0 ? (
        <span className={`h-3.5 w-3.5 rounded-[4px] border-2 border-dashed ${active ? "border-amber-500" : "border-stone-300"}`} />
      ) : (
        Array.from({ length: level }, (_, i) => (
          <span key={i} className={`h-3.5 w-3.5 rounded-[4px] ${active ? "bg-amber-500" : "bg-stone-300"}`} />
        ))
      )}
    </span>
  );
}

function EmptyNote({ t, icon: Icon = PackageX }) {
  return (
    <p className="flex items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-500">
      <Icon className="h-4 w-4 shrink-0" />
      <Bi t={t} />
    </p>
  );
}

export default function OrderView({ date, session, now, orders, menu, teaReady, names, onRememberName, onForgetName, onToast }) {
  const lang = useLang();
  const [name, setName] = useState("");
  const [isGuest, setIsGuest] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const formTopRef = useRef(null);

  // Only what the kitchen has in stock / switched on right now.
  const drinks = activeItems(menu, "drinks");
  const sugars = activeItems(menu, "sugars");
  const extrasMenu = activeItems(menu, "extras");
  const snacks = activeItems(menu, "snacks");

  // Selections are derived against the live menu, so an item the kitchen
  // switches off disappears from the form without any extra syncing code.
  const drinkId = drinks.some((d) => d.id === fields.drink) ? fields.drink : "";
  const sugarId = sugars.some((s) => s.id === fields.sugar) ? fields.sugar : sugars[0]?.id ?? "";
  const extraIds = fields.extras.filter((id) => extrasMenu.some((x) => x.id === id));
  const snackId = snacks.some((s) => s.id === fields.snack) ? fields.snack : "none";

  const hostName = cleanName(name);
  const displayName = hostName ? (isGuest ? guestDisplayName(hostName, guestName) : hostName) : "";
  const targetId = displayName ? orderKey(date, session, displayName) : null;
  const existing = targetId ? orders.find((o) => o.id === targetId) : null;
  const locked = isServed(existing);
  const myOrders = ordersFor(orders, hostName);
  const cutoff = cutoffInfo(session, new Date(now));

  const set = (patch) => {
    setFields((f) => ({ ...f, ...patch }));
    setError(null);
  };
  const toggleExtra = (id) => set({ extras: extraIds.includes(id) ? extraIds.filter((e) => e !== id) : [...extraIds, id] });

  const resetForm = () => {
    setFields(EMPTY_FIELDS);
    setIsGuest(false);
    setGuestName("");
    setEditingId(null);
    setError(null);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!hostName) return setError(T.errNameRequired);
    if (!isValidName(hostName) || (isGuest && cleanName(guestName) && !isValidName(guestName))) {
      return setError(T.errNameInvalid);
    }
    if (locked) return setError(T.alreadyServed);
    if (drinks.length === 0) return setError(T.noDrinksToday);
    if (!drinkId) return setError(fields.drink ? T.itemUnavailable : T.errDrinkRequired);

    const order = buildOrder({
      date,
      session,
      hostName,
      isGuest,
      guestName,
      fields: { drink: drinkId, sugar: sugarId, extras: extraIds, note: fields.note, snack: snackId },
      existing,
      menu,
    });
    if (!order) return setError(T.itemUnavailable);

    // Not awaited: with Firestore the promise only settles once the server has the
    // write, but the order shows up immediately via the local cache / live listener.
    upsertOrder(order).catch((err) =>
      onToast(
        err instanceof OrderLockedError
          ? { type: "error", ...T.alreadyServed }
          : { type: "error", ...T.errSave, detail: err.message }
      )
    );
    onRememberName(hostName);
    onToast({ type: "success", ...(existing ? T.orderUpdated : T.orderPlaced) });
    resetForm();
  };

  const startEdit = (order) => {
    if (isServed(order)) return;
    setFields({ drink: order.drink, sugar: order.sugar, extras: order.extras, note: order.note, snack: order.snack });
    if (order.guestOf) {
      setName(order.guestOf);
      setIsGuest(true);
      setGuestName(order.guestName ?? "");
    } else {
      setName(order.name);
      setIsGuest(false);
      setGuestName("");
    }
    setEditingId(order.id);
    setError(null);
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const confirmCancel = () => {
    // Re-read the live order: the kitchen may have served it while the dialog was open.
    const order = cancelTarget && orders.find((o) => o.id === cancelTarget.id);
    setCancelTarget(null);
    if (!order) return;
    if (isServed(order)) return onToast({ type: "error", ...T.alreadyServed });
    cancelOrder(order.id).catch((err) =>
      onToast(
        err instanceof OrderLockedError
          ? { type: "error", ...T.alreadyServed }
          : { type: "error", ...T.errSave, detail: err.message }
      )
    );
    if (editingId === order.id) resetForm();
    onToast({ type: "info", ...T.orderCancelled });
  };

  const selectedDrink = drinks.find((d) => d.id === drinkId);
  const summaryParts = selectedDrink
    ? [selectedDrink, sugars.find((s) => s.id === sugarId), snacks.find((s) => s.id === snackId)].filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {teaReady.visible && <TeaReadyBanner readyAt={teaReady.readyAt} onDismiss={teaReady.dismiss} />}

      {cutoff.state !== "open" && (
        <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <Bi t={cutoff.state === "closed" ? T.pastCutoff : T.preOrder} />
        </p>
      )}

      {/* 1 — Name */}
      <SectionCard step={1} title={T.yourName}>
        {names.length > 0 && (
          <div className="mb-3">
            <p className="mb-2 text-xs font-bold text-stone-500">
              <Bi t={T.recentNames} inline />
            </p>
            <div className="flex flex-wrap gap-2">
              {names.map((n) => {
                const active = hostName.toLowerCase() === n.toLowerCase();
                return (
                  <span
                    key={n}
                    className={`flex max-w-full items-center rounded-full border text-sm font-bold transition ${
                      active
                        ? "border-stone-900 bg-stone-900 text-amber-50"
                        : "border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-300 hover:bg-amber-50"
                    }`}
                  >
                    <button type="button" onClick={() => setName(n)} className="truncate py-1.5 pl-3.5 pr-1.5">
                      {n}
                    </button>
                    <button
                      type="button"
                      onClick={() => onForgetName(n)}
                      aria-label={`Remove ${n} from recent names`}
                      className="mr-1.5 rounded-full p-0.5 opacity-40 transition hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <label htmlFor="name" className="sr-only">
          {tr(T.yourName, lang)}
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
          <input
            id="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            maxLength={NAME_MAX}
            placeholder={tr(T.namePlaceholder, lang)}
            autoComplete="off"
            className="w-full rounded-2xl border-2 border-stone-200 bg-stone-50 py-3.5 pl-12 pr-4 text-lg font-bold text-stone-900 outline-none transition placeholder:font-medium placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15"
          />
        </div>

        {/* Guest toggle */}
        <div className="mt-3 rounded-2xl border border-dashed border-stone-300 p-3">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={isGuest}
              onChange={(e) => {
                setIsGuest(e.target.checked);
                setEditingId(null);
                setError(null);
              }}
              className="peer sr-only"
            />
            <span className="relative h-6 w-11 shrink-0 rounded-full bg-stone-300 transition peer-checked:bg-amber-500 peer-focus-visible:ring-4 peer-focus-visible:ring-amber-500/25 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
            <UserPlus className="h-5 w-5 shrink-0 text-amber-600" />
            <span className="min-w-0 text-sm font-bold text-stone-800">
              <Bi t={T.guestToggle} />
            </span>
          </label>
          {isGuest && (
            <div className="mt-3 animate-pop-in space-y-1.5">
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                maxLength={NAME_MAX}
                placeholder={tr(T.guestName, lang)}
                className="w-full rounded-xl border-2 border-stone-200 bg-white px-3.5 py-2.5 text-base font-semibold outline-none transition placeholder:text-sm placeholder:font-medium placeholder:text-stone-400 focus:border-amber-500"
              />
              {hostName && (
                <p className="truncate text-xs font-semibold text-stone-500">
                  → <span className="text-stone-800">{displayName}</span>
                </p>
              )}
              <p className="text-xs text-stone-500">
                <Bi t={T.guestMultiHint} inline />
              </p>
            </div>
          )}
        </div>
      </SectionCard>

      <MyOrderStatus orders={myOrders} readyAt={teaReady.readyAt} onEdit={startEdit} onCancel={setCancelTarget} />

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div ref={formTopRef} className="scroll-mt-40" />

        {locked ? (
          <p className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <Bi t={T.lockedNotice} />
          </p>
        ) : (
          (editingId || existing) && (
            <p className="flex items-start gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-900">
              <Pencil className="mt-0.5 h-4 w-4 shrink-0" />
              <Bi t={editingId ? T.editing : T.replacesExisting} />
            </p>
          )
        )}

        <fieldset disabled={locked} className={`min-w-0 space-y-4 transition ${locked ? "pointer-events-none opacity-50" : ""}`}>
          {/* 2 — Drink */}
          <SectionCard step={2} title={T.chooseDrink}>
            {drinks.length === 0 ? (
              <EmptyNote t={T.noDrinksToday} />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {drinks.map((d) => {
                  const Icon = iconFor(d.icon);
                  const tone = TONES[d.tone] ?? TONES.amber;
                  const active = drinkId === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => set({ drink: d.id })}
                      className={`relative flex min-w-0 flex-col items-center gap-2.5 rounded-2xl border-2 px-2 py-4 text-center transition duration-200 active:scale-95 ${
                        active ? `${tone.active} scale-[1.02] shadow-lg` : `${tone.idle} hover:-translate-y-0.5`
                      }`}
                    >
                      {active && (
                        <span className={`absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full ${tone.iconActive}`}>
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}
                      <span className={`grid h-14 w-14 place-items-center rounded-2xl transition ${active ? tone.iconActive : tone.icon}`}>
                        <Icon className="h-7 w-7" />
                      </span>
                      <Bi t={d} className="w-full items-center text-sm font-extrabold leading-tight text-stone-900" subClassName="text-[0.85em]" />
                    </button>
                  );
                })}
              </div>
            )}
          </SectionCard>

          {/* 3 — Sugar */}
          {sugars.length > 0 && (
            <SectionCard step={3} title={T.sugarLevel}>
              <div className={`grid gap-2 sm:gap-3 ${sugars.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                {sugars.map((s) => {
                  const active = sugarId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => set({ sugar: s.id })}
                      className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border-2 px-1 py-3 text-center transition duration-200 active:scale-95 sm:px-1.5 ${
                        active
                          ? "scale-[1.02] border-amber-500 bg-amber-50 shadow-md ring-4 ring-amber-500/20"
                          : "border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50"
                      }`}
                    >
                      <SugarCubes level={s.level} active={active} />
                      <Bi t={s} className="w-full items-center text-[13px] font-extrabold leading-tight text-stone-900 sm:text-sm" subClassName="text-[0.82em]" />
                    </button>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {/* 4 — Preferences */}
          <SectionCard
            step={sugars.length > 0 ? 4 : 3}
            title={T.preferences}
            aside={
              <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-bold text-stone-500">
                {tr(T.optional, lang)}
              </span>
            }
          >
            {extrasMenu.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {extrasMenu.map((x) => {
                  const active = extraIds.includes(x.id);
                  return (
                    <button
                      key={x.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleExtra(x.id)}
                      className={`flex max-w-full items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-left text-sm font-bold transition active:scale-95 ${
                        active
                          ? "border-stone-900 bg-stone-900 text-amber-50"
                          : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                      }`}
                    >
                      {active && <Check className="h-4 w-4 shrink-0 text-amber-400" strokeWidth={3} />}
                      <Bi t={x} inline subClassName={active ? "text-amber-200" : ""} />
                    </button>
                  );
                })}
              </div>
            )}
            <input
              value={fields.note}
              onChange={(e) => set({ note: e.target.value })}
              maxLength={NOTE_MAX}
              placeholder={tr(T.notePlaceholder, lang)}
              className="w-full rounded-xl border-2 border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium outline-none transition placeholder:text-stone-400 focus:border-amber-500 focus:bg-white"
            />
          </SectionCard>

          {/* 5 — Snacks / Tea-Time Bites */}
          <SectionCard
            step={sugars.length > 0 ? 5 : 4}
            title={T.snacks}
            aside={
              <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-bold text-stone-500">
                {tr(T.optional, lang)}
              </span>
            }
          >
            {snacks.length === 0 ? (
              <EmptyNote t={T.noSnacksToday} icon={CircleOff} />
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                {[{ id: "none", ...T.justTea, icon: null }, ...snacks].map((s) => {
                  const Icon = s.id === "none" ? CircleOff : iconFor(s.icon, "cookie");
                  const active = snackId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => set({ snack: s.id })}
                      className={`flex min-w-0 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition duration-200 active:scale-95 ${
                        active
                          ? "border-orange-600 bg-orange-50 shadow-md ring-4 ring-orange-600/15"
                          : "border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                          active ? "bg-orange-600 text-white" : "bg-stone-100 text-stone-500"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <Bi t={s} className="text-sm font-extrabold leading-tight text-stone-900" />
                    </button>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </fieldset>

        {/* Submit */}
        <div className="sticky bottom-3 z-10 space-y-2">
          {error && (
            <p role="alert" className="flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg">
              <TriangleAlert className="h-4 w-4 shrink-0" />
              <Bi t={error} subClassName="opacity-90" />
            </p>
          )}
          <div className="flex items-center gap-2 rounded-3xl border border-stone-200/80 bg-white/90 p-2 shadow-xl shadow-stone-900/10 backdrop-blur">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                aria-label="Stop editing"
                className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-stone-200 text-stone-500 transition hover:bg-stone-50"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            <div className="hidden min-w-0 flex-1 px-2 text-xs font-semibold text-stone-500 sm:block">
              {summaryParts.length ? (
                <>
                  <p className="truncate text-sm font-extrabold text-stone-900">{displayName || "—"}</p>
                  <p className="truncate">{summaryParts.map((p) => tr(p, lang)).join(" · ")}</p>
                </>
              ) : (
                <Bi t={T.chooseDrink} />
              )}
            </div>
            <button
              type="submit"
              disabled={locked}
              className={`flex min-h-14 min-w-0 flex-1 items-center justify-center gap-2.5 rounded-2xl px-5 py-2 text-base font-black text-white shadow-lg transition active:scale-[0.98] disabled:cursor-not-allowed sm:flex-none ${
                locked
                  ? "bg-emerald-700/80 shadow-none"
                  : existing
                    ? "bg-stone-900 shadow-stone-900/25 hover:bg-stone-800"
                    : "bg-amber-600 shadow-amber-600/30 hover:bg-amber-700"
              }`}
            >
              {locked ? <Lock className="h-5 w-5 shrink-0" /> : <Send className="h-5 w-5 shrink-0" />}
              <Bi
                t={locked ? T.servedLocked : existing ? T.updateOrder : T.placeOrder}
                className="items-start text-left leading-tight"
              />
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title={T.cancelOrderQ}
        body={cancelTarget ? { en: cancelTarget.name } : null}
        confirm={T.yesCancel}
        cancel={T.keepIt}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
