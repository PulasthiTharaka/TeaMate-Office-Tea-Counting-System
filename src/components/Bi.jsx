import { sub, tr, trLang, useLang } from "../lib/i18n.js";

/**
 * Multilingual label for a {en, si, ta} entry (pass it as `t`, or the fields directly).
 * Shows the primary language with the secondary text beneath it (stacked) or
 * after a dot (inline), following the language chosen in the header.
 * Long single words (common in Tamil and Sinhala) may break rather than spill
 * out of narrow tiles and tabs on phones.
 */
const WRAP = "[overflow-wrap:anywhere] hyphens-auto";
export default function Bi({ t, en, si, ta, inline = false, className = "", subClassName = "" }) {
  const lang = useLang();
  const entry = t ?? { en, si, ta };
  const primary = tr(entry, lang);
  const secondary = sub(entry, lang);
  const primaryLang = trLang(entry, lang);

  if (inline) {
    return (
      <span className={`${WRAP} ${className}`}>
        <span lang={primaryLang}>{primary}</span>
        {secondary && <span className={`font-medium opacity-70 ${subClassName}`}> · {secondary}</span>}
      </span>
    );
  }

  return (
    <span className={`flex min-w-0 flex-col ${WRAP} ${className}`}>
      <span lang={primaryLang}>{primary}</span>
      {secondary && (
        <span className={`text-[0.78em] font-medium leading-snug opacity-70 ${subClassName}`}>{secondary}</span>
      )}
    </span>
  );
}
