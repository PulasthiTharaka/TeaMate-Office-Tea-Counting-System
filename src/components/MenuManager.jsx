import { useEffect, useState } from "react";
import { Coffee, Candy, ListChecks, Cookie, Plus, Pencil, Trash2, ChevronUp, ChevronDown, RotateCcw, Info } from "lucide-react";
import Bi from "./Bi.jsx";
import MenuItemEditor from "./MenuItemEditor.jsx";
import ConfirmModal from "./ConfirmModal.jsx";
import { T, TONES } from "../lib/constants.js";
import { CATEGORIES, cloneDefaultMenu, iconFor, newItemId } from "../lib/menu.js";
import { tr, useLang } from "../lib/i18n.js";

const TABS = [
  { id: "drinks", t: T.catDrinks, icon: Coffee },
  { id: "sugars", t: T.catSugars, icon: Candy },
  { id: "extras", t: T.catExtras, icon: ListChecks },
  { id: "snacks", t: T.snacks, icon: Cookie },
];

function StockToggle({ active, stockLabels, onToggle }) {
  const lang = useLang();
  const on = stockLabels ? T.inStock : T.shown;
  const off = stockLabels ? T.outOfStock : T.hidden;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={onToggle}
      className={`flex items-center gap-2 rounded-full border px-2 py-1 text-xs font-extrabold transition ${
        active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-stone-200 bg-stone-100 text-stone-500"
      }`}
    >
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${active ? "bg-emerald-500" : "bg-stone-300"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${active ? "left-[18px]" : "left-0.5"}`} />
      </span>
      {tr(active ? on : off, lang)}
    </button>
  );
}

function ItemRow({ item, category, index, count, onToggle, onEdit, onMove, onDelete }) {
  const lang = useLang();
  const cat = CATEGORIES[category];
  const [armed, setArmed] = useState(false);
  const Icon = cat.hasIcon ? iconFor(item.icon, cat.defaultIcon) : null;
  const tone = TONES[item.tone] ?? TONES.amber;
  const others = [item.si, item.ta].filter(Boolean).join(" · ");

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <li className={`flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap sm:p-4 ${item.active ? "" : "bg-stone-50"}`}>
      <div className={`flex min-w-0 flex-1 basis-56 items-center gap-3 ${item.active ? "" : "opacity-55"}`}>
        {Icon ? (
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${cat.hasTone ? tone.icon : "bg-orange-100 text-orange-700"}`}>
            <Icon className="h-5 w-5" />
          </span>
        ) : cat.hasLevel ? (
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-lg font-black text-amber-800">
            {item.level}
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="break-words text-base font-extrabold leading-tight text-stone-900">{item.en}</p>
          {others ? (
            <p className="break-words text-sm font-medium text-stone-500">{others}</p>
          ) : (
            <p className="text-xs italic text-stone-400">
              <Bi t={T.noTranslation} inline />
            </p>
          )}
        </div>
      </div>

      <div className="flex w-full items-center gap-1.5 sm:w-auto">
        <StockToggle active={item.active} stockLabels={cat.stockLabels} onToggle={onToggle} />
        <div className="ml-auto flex items-center gap-0.5 sm:ml-2">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label={T.moveUp.en}
            className="rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 disabled:opacity-25"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === count - 1}
            aria-label={T.moveDown.en}
            className="rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 disabled:opacity-25"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`${T.edit.en} ${item.en}`}
            className="rounded-lg p-2 text-stone-600 transition hover:bg-amber-50 hover:text-amber-700"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => (armed ? onDelete() : setArmed(true))}
            aria-label={`${T.delete.en} ${item.en}`}
            className={`flex items-center gap-1 rounded-lg p-2 text-xs font-bold transition ${
              armed ? "bg-red-600 text-white" : "text-stone-400 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            <Trash2 className="h-4 w-4" />
            {armed && tr(T.tapAgain, lang)}
          </button>
        </div>
      </div>
    </li>
  );
}

/** Kitchen CRUD for today's menu. Every change saves the whole menu and syncs live. */
export default function MenuManager({ menu, onSave }) {
  const lang = useLang();
  const [tab, setTab] = useState("drinks");
  const [editor, setEditor] = useState(null); // { item | null }
  const [confirmRestore, setConfirmRestore] = useState(false);
  const list = menu[tab] ?? [];

  const saveList = (next, toast) => onSave({ ...menu, [tab]: next }, toast);

  const saveItem = (item) => {
    if (item.id) {
      saveList(list.map((i) => (i.id === item.id ? item : i)), T.itemSaved);
    } else {
      saveList([...list, { ...item, id: newItemId(item.en), active: true }], T.itemSaved);
    }
    setEditor(null);
  };

  const move = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    saveList(next);
  };

  return (
    <div className="space-y-4">
      <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <Bi t={T.menuHint} />
      </p>

      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-stone-200/80 bg-white p-1.5 shadow-sm sm:grid-cols-4">
        {TABS.map(({ id, t, icon: Icon }) => {
          const active = tab === id;
          const items = menu[id] ?? [];
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={active}
              className={`relative flex min-w-0 items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-sm font-bold transition sm:px-3 ${
                active ? "bg-stone-900 text-amber-50 shadow" : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? "text-amber-400" : ""}`} />
              <Bi t={t} className="flex-1 leading-tight" />
              <span className="absolute -right-1 -top-1.5 shrink-0 rounded-full bg-amber-500 px-1.5 text-[11px] font-black tabular-nums text-stone-950 shadow-sm sm:static sm:shadow-none">
                {items.filter((i) => i.active).length}/{items.length}
              </span>
            </button>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm shadow-stone-900/5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-4 py-3 sm:px-5">
          <h2 className="min-w-0 text-lg font-black text-stone-900">
            <Bi t={TABS.find((x) => x.id === tab).t} />
          </h2>
          <button
            type="button"
            onClick={() => setEditor({ item: null })}
            className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-sm font-black text-white shadow-md shadow-amber-600/25 transition hover:bg-amber-700"
          >
            <Plus className="h-4 w-4" />
            {tr(T.addItem, lang)}
          </button>
        </div>

        {list.length === 0 ? (
          <p className="px-6 py-10 text-center text-base font-bold text-stone-400">
            <Bi t={T.emptyCategory} className="items-center" />
          </p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {list.map((item, index) => (
              <ItemRow
                key={item.id}
                item={item}
                category={tab}
                index={index}
                count={list.length}
                onToggle={() => saveList(list.map((i) => (i.id === item.id ? { ...i, active: !i.active } : i)))}
                onEdit={() => setEditor({ item })}
                onMove={(dir) => move(index, dir)}
                onDelete={() => saveList(list.filter((i) => i.id !== item.id), T.itemDeleted)}
              />
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        onClick={() => setConfirmRestore(true)}
        className="mx-auto flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <Bi t={T.restoreMenu} inline subClassName="hidden sm:inline" />
      </button>

      {editor && (
        <MenuItemEditor
          key={`${tab}-${editor.item?.id ?? "new"}`}
          open
          category={tab}
          item={editor.item}
          onSave={saveItem}
          onClose={() => setEditor(null)}
        />
      )}

      <ConfirmModal
        open={confirmRestore}
        title={T.restoreMenuQ}
        body={T.restoreMenuBody}
        confirm={T.yesRestore}
        cancel={T.cancel}
        onConfirm={() => {
          setConfirmRestore(false);
          onSave(cloneDefaultMenu(), T.itemSaved);
        }}
        onClose={() => setConfirmRestore(false)}
      />
    </div>
  );
}
