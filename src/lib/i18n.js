import { createContext, useContext } from "react";

/**
 * Display languages. "all" shows English with Sinhala + Tamil beneath it;
 * a single language shows that language with English beneath it
 * (English alone shows no subtitle).
 */
export const LANGS = [
  { id: "en", label: "EN", name: "English" },
  { id: "si", label: "සිං", name: "සිංහල" },
  { id: "ta", label: "தமிழ்", name: "தமிழ்" },
  { id: "all", label: "All", name: "English · සිංහල · தமிழ்" },
];
export const LANG_IDS = LANGS.map((l) => l.id);
export const DEFAULT_LANG = "all";

/** Locale used for dates and times in each display language. */
export const LOCALES = { en: "en-GB", si: "si-LK", ta: "ta-LK", all: "en-GB" };

export const LangContext = createContext(DEFAULT_LANG);
export const useLang = () => useContext(LangContext);

/** Primary text of a {en, si, ta} entry in `lang`, falling back to English. */
export function tr(t, lang) {
  if (!t) return "";
  if (typeof t === "string") return t;
  const key = lang === "all" ? "en" : lang;
  return t[key] || t.en || "";
}

/** The language code of the text tr() returns (for the lang attribute). */
export function trLang(t, lang) {
  if (!t || typeof t === "string" || lang === "all") return "en";
  return t[lang] ? lang : "en";
}

/** Secondary subtitle: Sinhala · Tamil in "all" mode, English for si/ta, none for en. */
export function sub(t, lang) {
  if (!t || typeof t === "string") return "";
  if (lang === "all") return [t.si, t.ta].filter(Boolean).join(" · ");
  if (lang === "en") return "";
  return t[lang] && t.en && t.en !== t[lang] ? t.en : "";
}
