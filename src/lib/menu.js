/**
 * The kitchen-editable menu: drinks, sugar levels, quick preferences and snacks.
 * Stored as one document (Firestore config/menu, or localStorage officemate.menu.v1).
 */
import {
  Milk,
  GlassWater,
  Coffee,
  Leaf,
  CupSoda,
  Citrus,
  Flame,
  Soup,
  Droplet,
  Cookie,
  Donut,
  Fish,
  CakeSlice,
  Croissant,
  Sandwich,
  Candy,
  Egg,
  Wheat,
  Popcorn,
  Cherry,
} from "lucide-react";
import { ITEM_NAME_MAX, TONE_IDS } from "./constants.js";

/** Icon choices offered in the kitchen editor, stored on items by key. */
export const ICONS = {
  milk: Milk,
  glass: GlassWater,
  coffee: Coffee,
  leaf: Leaf,
  cup: CupSoda,
  citrus: Citrus,
  flame: Flame,
  soup: Soup,
  droplet: Droplet,
  cookie: Cookie,
  donut: Donut,
  fish: Fish,
  cake: CakeSlice,
  croissant: Croissant,
  sandwich: Sandwich,
  candy: Candy,
  egg: Egg,
  wheat: Wheat,
  popcorn: Popcorn,
  cherry: Cherry,
};
export const DRINK_ICON_KEYS = ["milk", "glass", "coffee", "leaf", "cup", "citrus", "flame", "soup", "droplet", "cherry"];
export const SNACK_ICON_KEYS = ["cookie", "donut", "fish", "cake", "croissant", "sandwich", "candy", "egg", "wheat", "popcorn"];

export const iconFor = (key, fallback = "cup") => ICONS[key] ?? ICONS[fallback];

/** Category metadata used by the order form and the kitchen editor. */
export const CATEGORIES = {
  drinks: { id: "drinks", hasIcon: true, hasTone: true, stockLabels: true, defaultIcon: "cup", iconKeys: DRINK_ICON_KEYS },
  sugars: { id: "sugars", hasLevel: true },
  extras: { id: "extras" },
  snacks: { id: "snacks", hasIcon: true, stockLabels: true, defaultIcon: "cookie", iconKeys: SNACK_ICON_KEYS },
};
export const CATEGORY_IDS = Object.keys(CATEGORIES);

export const DEFAULT_MENU = Object.freeze({
  version: 1,
  drinks: [
    { id: "milkTea", en: "Milk Tea", si: "කිරි තේ", ta: "பால் தேநீர்", icon: "milk", tone: "amber", active: true },
    { id: "plainTea", en: "Plain Tea", si: "ප්ලේන් ටී", ta: "பிளைன் டீ", icon: "glass", tone: "orange", active: true },
    { id: "coffee", en: "Coffee", si: "කෝපි", ta: "காபி", icon: "coffee", tone: "espresso", active: true },
    { id: "greenTea", en: "Green Tea / Herbal", si: "ග්‍රීන් ටී", ta: "கிரீன் டீ", icon: "leaf", tone: "emerald", active: true },
  ],
  sugars: [
    { id: "normal", en: "Normal Sugar", si: "සීනි සාමාන්‍ය", ta: "சாதாரண சீனி", level: 2, active: true },
    { id: "less", en: "Less Sugar", si: "සීනි අඩුවෙන්", ta: "குறைந்த சீனி", level: 1, active: true },
    { id: "none", en: "No Sugar", si: "සීනි නැතුව", ta: "சீனி இல்லாமல்", level: 0, active: true },
  ],
  extras: [
    { id: "ginger", en: "Extra Ginger", si: "ඉඟුරු වැඩියෙන්", ta: "இஞ்சி கூடுதலாக", active: true },
    { id: "strong", en: "Strong", si: "කහට වැඩියෙන්", ta: "ஸ்ட்ராங்காக", active: true }, // TODO(ta)
    { id: "lessMilk", en: "Less Milk", si: "කිරි අඩුවෙන්", ta: "பால் குறைவாக", active: true },
  ],
  snacks: [
    { id: "biscuit", en: "Biscuit", si: "බිස්කට්", ta: "பிஸ்கட்", icon: "cookie", active: true },
    { id: "wade", en: "Wade", si: "වඩේ", ta: "வடை", icon: "donut", active: true },
    { id: "fishBun", en: "Fish Bun", si: "මාළු පාන්", ta: "மீன் பன்", icon: "fish", active: true },
  ],
});

const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
const MAX_ITEMS = 50;
const clip = (s) => (typeof s === "string" ? s.trim().replace(/\s+/g, " ").slice(0, ITEM_NAME_MAX) : "");

export function normalizeItem(raw, category) {
  if (!raw || typeof raw !== "object" || !ID_RE.test(String(raw.id ?? ""))) return null;
  const en = clip(raw.en);
  if (!en) return null;
  const cat = CATEGORIES[category];
  const item = { id: String(raw.id), en, si: clip(raw.si), ta: clip(raw.ta), active: raw.active !== false };
  if (cat.hasIcon) item.icon = ICONS[raw.icon] ? raw.icon : cat.defaultIcon;
  if (cat.hasTone) item.tone = TONE_IDS.includes(raw.tone) ? raw.tone : "amber";
  if (cat.hasLevel) item.level = Math.min(3, Math.max(0, Math.round(Number(raw.level) || 0)));
  return item;
}

/** Validates a stored menu; any category that is missing or malformed falls back to its defaults. */
export function normalizeMenu(raw) {
  const menu = { version: 1 };
  for (const cat of CATEGORY_IDS) {
    const list = raw && Array.isArray(raw[cat]) ? raw[cat] : null;
    if (!list) {
      menu[cat] = DEFAULT_MENU[cat].map((i) => ({ ...i }));
      continue;
    }
    const seen = new Set();
    menu[cat] = list
      .map((i) => normalizeItem(i, cat))
      .filter((i) => i && !seen.has(i.id) && seen.add(i.id))
      .slice(0, MAX_ITEMS);
  }
  return menu;
}

export const cloneDefaultMenu = () => normalizeMenu(DEFAULT_MENU);

/** "Ginger Tea" → "ginger-tea-k3f9": readable, and unique enough for one office's menu. */
export function newItemId(en) {
  const slug =
    String(en ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 28) || "item";
  return `${slug}-${Math.random().toString(36).slice(2, 6)}`;
}

export const findItem = (menu, category, id) => menu?.[category]?.find((i) => i.id === id) ?? null;
export const activeItems = (menu, category) => (menu?.[category] ?? []).filter((i) => i.active);

/** The trilingual label fields of an item (what orders keep as a snapshot). */
export const labelOf = (item) => (item ? { en: item.en, si: item.si ?? "", ta: item.ta ?? "" } : null);
