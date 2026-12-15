import { Languages } from "lucide-react";
import { LANGS } from "../lib/i18n.js";
import { T } from "../lib/constants.js";

/** EN | සිං | தமிழ் | All — persisted by the parent in officemate.lang.v1. */
export default function LanguageSwitcher({ lang, onChange }) {
  return (
    <div
      role="radiogroup"
      aria-label={`${T.language.en} / ${T.language.si} / ${T.language.ta}`}
      className="flex items-center gap-0.5 rounded-2xl border border-stone-200/80 bg-white p-1 shadow-sm"
    >
      <Languages className="mx-1.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
      {LANGS.map((l) => {
        const active = lang === l.id;
        return (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={active}
            title={l.name}
            lang={l.id === "all" ? "en" : l.id}
            onClick={() => onChange(l.id)}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition ${
              active ? "bg-stone-900 text-amber-50 shadow-sm" : "text-stone-500 hover:bg-stone-100 hover:text-stone-800"
            }`}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
