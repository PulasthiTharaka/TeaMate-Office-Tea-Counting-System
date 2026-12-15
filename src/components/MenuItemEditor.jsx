import { useId, useState } from "react";
import { Check } from "lucide-react";
import Modal from "./Modal.jsx";
import Bi from "./Bi.jsx";
import { T, TONES, TONE_IDS, ITEM_NAME_MAX } from "../lib/constants.js";
import { CATEGORIES, ICONS } from "../lib/menu.js";
import { tr, useLang } from "../lib/i18n.js";

/** Add / edit one menu item: names in three languages, plus icon, colour or sugar cubes by category. */
export default function MenuItemEditor({ open, category, item, onSave, onClose }) {
  const lang = useLang();
  const titleId = useId();
  const cat = CATEGORIES[category];
  const [draft, setDraft] = useState(() => ({
    en: item?.en ?? "",
    si: item?.si ?? "",
    ta: item?.ta ?? "",
    icon: item?.icon ?? cat.defaultIcon,
    tone: item?.tone ?? "amber",
    level: item?.level ?? 1,
  }));
  const [error, setError] = useState(null);
  const set = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    setError(null);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!draft.en.trim()) return setError(T.errNameEn);
    const next = { ...item, en: draft.en.trim(), si: draft.si.trim(), ta: draft.ta.trim(), active: item?.active ?? true };
    if (cat.hasIcon) next.icon = draft.icon;
    if (cat.hasTone) next.tone = draft.tone;
    if (cat.hasLevel) next.level = draft.level;
    onSave(next);
  };

  const fields = [
    { key: "en", t: T.nameEn, lang: "en", placeholder: "e.g. Ginger Tea" },
    { key: "si", t: T.nameSi, lang: "si", placeholder: "උදා: ඉඟුරු තේ" },
    { key: "ta", t: T.nameTa, lang: "ta", placeholder: "உ.ம்: இஞ்சி தேநீர்" },
  ];

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} size="max-w-lg">
      <form onSubmit={submit} noValidate className="max-h-[80vh] space-y-4 overflow-y-auto pr-1">
        <h2 id={titleId} className="pr-8 text-xl font-black text-stone-900">
          <Bi t={item ? T.editItem : T.addItem} />
        </h2>

        {fields.map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1 block text-xs font-bold text-stone-500">
              {tr(f.t, lang)}
              {f.key === "en" && <span className="text-red-500"> *</span>}
            </span>
            <input
              lang={f.lang}
              value={draft[f.key]}
              onChange={(e) => set({ [f.key]: e.target.value })}
              maxLength={ITEM_NAME_MAX}
              placeholder={f.placeholder}
              className="w-full rounded-xl border-2 border-stone-200 bg-stone-50 px-3.5 py-2.5 text-base font-semibold outline-none transition placeholder:font-medium placeholder:text-stone-400 focus:border-amber-500 focus:bg-white"
            />
          </label>
        ))}

        {cat.hasIcon && (
          <fieldset>
            <legend className="mb-1.5 text-xs font-bold text-stone-500">{tr(T.icon, lang)}</legend>
            <div className="grid grid-cols-5 gap-2">
              {cat.iconKeys.map((key) => {
                const Icon = ICONS[key];
                const active = draft.icon === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    aria-label={key}
                    onClick={() => set({ icon: key })}
                    className={`grid h-12 place-items-center rounded-xl border-2 transition ${
                      active ? "border-amber-500 bg-amber-50 text-amber-700" : "border-stone-200 text-stone-500 hover:border-stone-300"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {cat.hasTone && (
          <fieldset>
            <legend className="mb-1.5 text-xs font-bold text-stone-500">{tr(T.colour, lang)}</legend>
            <div className="flex flex-wrap gap-2">
              {TONE_IDS.map((id) => {
                const active = draft.tone === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    aria-label={TONES[id].label}
                    title={TONES[id].label}
                    onClick={() => set({ tone: id })}
                    className={`grid h-10 w-10 place-items-center rounded-full ${TONES[id].swatch} text-white ring-offset-2 transition ${
                      active ? "ring-4 ring-amber-400" : "hover:scale-110"
                    }`}
                  >
                    {active && <Check className="h-5 w-5" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {cat.hasLevel && (
          <fieldset>
            <legend className="mb-1.5 text-xs font-bold text-stone-500">{tr(T.sugarCubes, lang)}</legend>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={draft.level === n}
                  onClick={() => set({ level: n })}
                  className={`rounded-xl border-2 py-2.5 text-base font-black transition ${
                    draft.level === n ? "border-amber-500 bg-amber-50 text-amber-800" : "border-stone-200 text-stone-500"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700">
            <Bi t={error} />
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border-2 border-stone-200 px-3 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
          >
            {tr(T.cancel, lang)}
          </button>
          <button
            type="submit"
            className="rounded-2xl bg-amber-600 px-3 py-3 text-sm font-black text-white shadow-lg shadow-amber-600/25 transition hover:bg-amber-700"
          >
            {tr(T.save, lang)}
          </button>
        </div>
      </form>
    </Modal>
  );
}
