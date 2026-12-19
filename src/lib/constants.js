import { Sun, Sunset } from "lucide-react";

/** Morning orders close and evening orders open at this local hour (1:00 PM). */
export const CUTOFF_HOUR = 13;

/** How long the "Tea is ready" banner stays visible after the kitchen broadcasts it. */
export const READY_BANNER_MS = 15 * 60 * 1000;

export const NAME_MAX = 40;
export const NOTE_MAX = 120;
export const ITEM_NAME_MAX = 40;
/** Per order line: 1–10 of the same item. Per order: up to 20 different lines. */
export const QTY_MAX = 10;
export const ITEMS_MAX = 20;

export const SESSIONS = {
  morning: { id: "morning", en: "Morning Tea", si: "උදේ තේ", ta: "காலை தேநீர்", icon: Sun },
  evening: { id: "evening", en: "Evening Tea", si: "සවස තේ", ta: "மாலை தேநீர்", icon: Sunset },
};
export const SESSION_IDS = Object.keys(SESSIONS);

/*
 * Colour badges for menu items. Tailwind only ships classes it can see as full
 * strings, so every tone is spelled out here instead of being built at runtime.
 */
export const TONES = {
  amber: {
    label: "Amber",
    idle: "border-amber-200/80 bg-amber-50/60 hover:border-amber-300 hover:bg-amber-50",
    active: "border-amber-500 bg-amber-50 ring-4 ring-amber-500/20",
    icon: "bg-amber-100 text-amber-700",
    iconActive: "bg-amber-500 text-white",
    solid: "bg-amber-500 text-stone-950",
    swatch: "bg-amber-500",
  },
  orange: {
    label: "Rust",
    idle: "border-orange-200/80 bg-orange-50/60 hover:border-orange-300 hover:bg-orange-50",
    active: "border-orange-600 bg-orange-50 ring-4 ring-orange-600/20",
    icon: "bg-orange-100 text-orange-700",
    iconActive: "bg-orange-600 text-white",
    solid: "bg-orange-700 text-white",
    swatch: "bg-orange-600",
  },
  espresso: {
    label: "Espresso",
    idle: "border-stone-300/80 bg-stone-100/70 hover:border-stone-400 hover:bg-stone-100",
    active: "border-stone-800 bg-stone-100 ring-4 ring-stone-800/15",
    icon: "bg-stone-200 text-stone-800",
    iconActive: "bg-stone-800 text-amber-50",
    solid: "bg-stone-800 text-amber-50",
    swatch: "bg-stone-800",
  },
  emerald: {
    label: "Leaf",
    idle: "border-emerald-200/80 bg-emerald-50/60 hover:border-emerald-300 hover:bg-emerald-50",
    active: "border-emerald-600 bg-emerald-50 ring-4 ring-emerald-600/20",
    icon: "bg-emerald-100 text-emerald-700",
    iconActive: "bg-emerald-600 text-white",
    solid: "bg-emerald-700 text-white",
    swatch: "bg-emerald-600",
  },
  rose: {
    label: "Rose",
    idle: "border-rose-200/80 bg-rose-50/60 hover:border-rose-300 hover:bg-rose-50",
    active: "border-rose-600 bg-rose-50 ring-4 ring-rose-600/20",
    icon: "bg-rose-100 text-rose-700",
    iconActive: "bg-rose-600 text-white",
    solid: "bg-rose-700 text-white",
    swatch: "bg-rose-600",
  },
  sky: {
    label: "Sky",
    idle: "border-sky-200/80 bg-sky-50/60 hover:border-sky-300 hover:bg-sky-50",
    active: "border-sky-600 bg-sky-50 ring-4 ring-sky-600/20",
    icon: "bg-sky-100 text-sky-700",
    iconActive: "bg-sky-600 text-white",
    solid: "bg-sky-700 text-white",
    swatch: "bg-sky-600",
  },
};
export const TONE_IDS = Object.keys(TONES);

/**
 * Trilingual UI strings: English, Sinhala, Tamil.
 * Entries marked TODO(si) / TODO(ta) are worth a native-speaker review.
 */
export const T = {
  appTagline: {
    en: "Office tea break, sorted",
    si: "කාර්යාලයේ තේ වෙලාව පහසුවෙන්", // TODO(si)
    ta: "அலுவலக தேநீர் இடைவேளை, எளிதாக", // TODO(ta)
  },
  language: { en: "Language", si: "භාෂාව", ta: "மொழி" },

  orderTab: { en: "Order Tea", si: "තේ ඇණවුම් කරන්න", ta: "தேநீர் ஆர்டர்" }, // TODO(ta)
  kitchenTab: { en: "Kitchen View", si: "මුළුතැන්ගෙය", ta: "சமையலறை" },

  now: { en: "Now", si: "දැන්", ta: "இப்போது" },
  closesIn: { en: "Closes in", si: "වසා දැමීමට", ta: "மூட இன்னும்" }, // TODO(si) TODO(ta)
  until1pm: { en: "until 1:00 PM", si: "ප.ව. 1:00 දක්වා", ta: "பி.ப. 1:00 வரை" },
  closedAt1pm: { en: "Closed at 1:00 PM", si: "ප.ව. 1:00 ට වසා ඇත", ta: "பி.ப. 1:00 க்கு மூடப்பட்டது" },
  opensAt1pm: { en: "Opens at 1:00 PM", si: "ප.ව. 1:00 ට විවෘත වේ", ta: "பி.ப. 1:00 க்கு திறக்கும்" },
  openAllDay: {
    en: "Open until end of day",
    si: "දවස අවසන් වන තුරු විවෘතයි", // TODO(si)
    ta: "நாள் முடியும் வரை திறந்திருக்கும்",
  },
  pastCutoff: {
    en: "Morning orders closed at 1:00 PM — the tea maker may have finished.",
    si: "උදේ ඇණවුම් ප.ව. 1:00 ට වසා ඇත — මුළුතැන්ගෙයි වැඩ අවසන් වෙලා ඇති.", // TODO(si)
    ta: "காலை ஆர்டர்கள் பி.ப. 1:00 க்கு மூடப்பட்டன — சமையலறை வேலை முடிந்திருக்கலாம்.",
  },
  preOrder: {
    en: "You're ordering ahead for the evening session.",
    si: "ඔබ සවස තේ සඳහා කලින් ඇණවුම් කරනවා.", // TODO(si)
    ta: "நீங்கள் மாலை தேநீருக்கு முன்கூட்டியே ஆர்டர் செய்கிறீர்கள்.",
  },

  live: { en: "Live", si: "සජීවී", ta: "நேரலை" },
  connecting: { en: "Connecting", si: "සම්බන්ධ වෙමින්", ta: "இணைக்கிறது" },
  offline: { en: "Offline", si: "නොබැඳි", ta: "இணைப்பில்லை" },
  localOnly: { en: "This device only", si: "මෙම උපාංගයේ පමණි", ta: "இந்தச் சாதனத்தில் மட்டும்" },
  syncError: { en: "Sync error", si: "සමමුහුර්ත දෝෂය", ta: "ஒத்திசைவுப் பிழை" }, // TODO(si)

  yourName: { en: "Your name", si: "ඔබේ නම", ta: "உங்கள் பெயர்" },
  namePlaceholder: { en: "e.g. Pulasthi", si: "උදා: පුලස්ති", ta: "உ.ம்: புலஸ்தி" },
  recentNames: { en: "Tap your name", si: "ඔබේ නම ඔබන්න", ta: "உங்கள் பெயரைத் தட்டவும்" },
  guestToggle: { en: "Order for a Guest", si: "අමුත්තෙක් සඳහා", ta: "விருந்தினருக்காக" },
  guestName: {
    en: "Guest's name (optional)",
    si: "අමුත්තාගේ නම (අවශ්‍ය නම් පමණක්)",
    ta: "விருந்தினரின் பெயர் (விரும்பினால்)",
  },
  chooseDrink: { en: "Choose your drink", si: "පානය තෝරන්න", ta: "பானத்தைத் தேர்ந்தெடுக்கவும்" },
  sugarLevel: { en: "Sugar level", si: "සීනි ප්‍රමාණය", ta: "சீனி அளவு" },
  preferences: { en: "Quick preferences", si: "විශේෂ කැමැත්ත", ta: "விருப்பங்கள்" }, // TODO(si) TODO(ta)
  optional: { en: "Optional", si: "අවශ්‍ය නම් පමණක්", ta: "விரும்பினால்" },
  notePlaceholder: {
    en: "Short note, e.g. serve in a glass",
    si: "කෙටි සටහනක්, උදා: වීදුරුවකට දාන්න",
    ta: "சிறு குறிப்பு, உ.ம்: கிளாஸில் தரவும்", // TODO(ta)
  },
  snacks: { en: "Snacks / Tea-Time Bites", si: "තේ සමඟ", ta: "சிற்றுண்டி" },
  justTea: { en: "Just tea", si: "තේ විතරයි", ta: "தேநீர் மட்டும்" },
  noSnacksToday: {
    en: "No snacks available right now",
    si: "දැනට තේ සමඟ කෑමට කිසිවක් නැත", // TODO(si)
    ta: "தற்போது சிற்றுண்டி எதுவும் இல்லை",
  },
  noDrinksToday: {
    en: "No drinks available right now — please check with the kitchen.",
    si: "දැනට පාන කිසිවක් නැත — මුළුතැන්ගෙයින් විමසන්න.",
    ta: "தற்போது பானங்கள் இல்லை — சமையலறையில் கேளுங்கள்.",
  },

  placeOrder: { en: "Place Order", si: "ඇණවුම යවන්න", ta: "ஆர்டர் செய்" },
  updateOrder: { en: "Update Order", si: "ඇණවුම යාවත්කාලීන කරන්න", ta: "ஆர்டரைப் புதுப்பி" },
  orderPlaced: { en: "Order placed!", si: "ඇණවුම ලැබුණා!", ta: "ஆர்டர் கிடைத்தது!" },
  orderUpdated: { en: "Order updated!", si: "ඇණවුම යාවත්කාලීන විය", ta: "ஆர்டர் புதுப்பிக்கப்பட்டது!" },
  orderCancelled: { en: "Order cancelled", si: "ඇණවුම අවලංගු කළා", ta: "ஆர்டர் ரத்து செய்யப்பட்டது" },
  replacesExisting: {
    en: "You already have an order this session — submitting will update it.",
    si: "ඔබට මේ සැසියේ ඇණවුමක් තිබේ — යැවීමෙන් එය යාවත්කාලීන වේ.",
    ta: "இந்த அமர்வில் உங்களுக்கு ஏற்கனவே ஒரு ஆர்டர் உள்ளது — சமர்ப்பித்தால் அது புதுப்பிக்கப்படும்.",
  },
  editing: { en: "Editing your order", si: "ඔබේ ඇණවුම වෙනස් කරමින්", ta: "உங்கள் ஆர்டரைத் திருத்துகிறீர்கள்" },
  lockedNotice: {
    en: "Your tea for this session has already been served, so this order is locked. You can still order for a guest.",
    si: "මෙම සැසියේ ඔබේ තේ දැනටමත් පිළිගන්වා ඇති නිසා ඇණවුම අගුළු දමා ඇත. අමුත්තෙක් සඳහා තවමත් ඇණවුම් කළ හැක.",
    ta: "இந்த அமர்வுக்கான உங்கள் தேநீர் ஏற்கனவே வழங்கப்பட்டதால் இந்த ஆர்டர் பூட்டப்பட்டுள்ளது. விருந்தினருக்காக இன்னும் ஆர்டர் செய்யலாம்.",
  },
  alreadyServed: {
    en: "Already served — this order is locked",
    si: "දැනටමත් පිළිගන්වා ඇත — ඇණවුම අගුළු දමා ඇත",
    ta: "ஏற்கனவே வழங்கப்பட்டது — இந்த ஆர்டர் பூட்டப்பட்டுள்ளது",
  },
  itemUnavailable: {
    en: "Something you picked is no longer available — please choose again.",
    si: "ඔබ තෝරාගත් දෙයක් දැන් නොමැත — කරුණාකර නැවත තෝරන්න.",
    ta: "நீங்கள் தேர்ந்தெடுத்த ஒன்று இப்போது கிடைக்கவில்லை — மீண்டும் தேர்ந்தெடுக்கவும்.",
  },

  yourOrder: { en: "Your order", si: "ඔබේ ඇණවුම", ta: "உங்கள் ஆர்டர்" },
  cups: { en: "cups", si: "කෝප්ප", ta: "கோப்பைகள்" },
  pending: { en: "Pending", si: "සූදානම් වෙමින් පවතී", ta: "தயாராகிறது" },
  servedLocked: { en: "Served & Locked", si: "පිළිගන්වා අවසන්", ta: "வழங்கப்பட்டது" },
  readyToCollect: {
    en: "Ready — come collect",
    si: "සූදානම් — ඇවිත් ගන්න", // TODO(si)
    ta: "தயார் — வந்து பெற்றுக்கொள்ளுங்கள்",
  },
  edit: { en: "Edit", si: "වෙනස් කරන්න", ta: "திருத்து" },
  cancelOrder: { en: "Cancel", si: "අවලංගු කරන්න", ta: "ரத்து செய்" },
  cancelOrderQ: { en: "Cancel this order?", si: "මෙම ඇණවුම අවලංගු කරන්නද?", ta: "இந்த ஆர்டரை ரத்து செய்யவா?" },
  keepIt: { en: "Keep it", si: "තබාගන්න", ta: "வைத்திரு" },
  yesCancel: { en: "Yes, cancel", si: "ඔව්, අවලංගු කරන්න", ta: "ஆம், ரத்து செய்" },

  ordersTab: { en: "Orders", si: "ඇණවුම්", ta: "ஆர்டர்கள்" },
  menuTab: { en: "Menu & Items", si: "මෙනුව", ta: "மெனு" },
  batchSummary: { en: "Batch to prepare", si: "සකස් කළ යුතු ප්‍රමාණය", ta: "தயாரிக்க வேண்டியவை" },
  // TODO(ta): short forms chosen so they fit the kitchen tiles on phones; please confirm.
  toServe: { en: "To serve", si: "පිළිගැන්වීමට", ta: "நிலுவையில்" },
  servedCount: { en: "Served", si: "පිළිගැන්වූ", ta: "வழங்கியவை" },
  totalOrders: { en: "Total", si: "මුළු", ta: "மொத்தம்" },
  allServed: { en: "All served!", si: "සියල්ල පිළිගැන්වූවා!", ta: "அனைத்தும் வழங்கப்பட்டன!" },
  noOrders: { en: "No orders yet", si: "තවම ඇණවුම් නැත", ta: "இன்னும் ஆர்டர்கள் இல்லை" },
  noOrdersHint: {
    en: "Orders appear here the moment staff place them.",
    si: "කාර්ය මණ්ඩලය ඇණවුම් කළ සැණින් මෙහි පෙන්වයි.", // TODO(si)
    ta: "ஊழியர்கள் ஆர்டர் செய்தவுடன் இங்கே தோன்றும்.",
  },
  all: { en: "All", si: "සියල්ල", ta: "அனைத்தும்" },
  notes: { en: "notes", si: "සටහන්", ta: "குறிப்புகள்" },
  markServed: { en: "Mark Served", si: "පිළිගැන්වූවා", ta: "வழங்கியதாகக் குறி" }, // TODO(ta)
  undo: { en: "Undo", si: "ආපසු", ta: "செயல்தவிர்" },
  delete: { en: "Delete", si: "ඉවත් කරන්න", ta: "நீக்கு" },
  tapAgain: { en: "Tap again", si: "නැවත ඔබන්න", ta: "மீண்டும் தட்டவும்" },
  resetSession: { en: "Reset Session", si: "සැසිය හිස් කරන්න", ta: "அமர்வை அழி" },
  resetQ: { en: "Reset this session?", si: "මෙම සැසිය හිස් කරන්නද?", ta: "இந்த அமர்வை அழிக்கவா?" },
  resetBody: {
    en: "All orders for this session will be removed for everyone. This can't be undone.",
    si: "මෙම සැසියේ සියලු ඇණවුම් සැමටම ඉවත් වේ. මෙය ආපසු හැරවිය නොහැක.",
    ta: "இந்த அமர்வின் அனைத்து ஆர்டர்களும் அனைவருக்கும் நீக்கப்படும். இதை மீட்க முடியாது.",
  },
  yesReset: { en: "Yes, reset", si: "ඔව්, හිස් කරන්න", ta: "ஆம், அழி" },
  sessionReset: { en: "Session cleared", si: "සැසිය හිස් කළා", ta: "அமர்வு அழிக்கப்பட்டது" },
  notifyReady: { en: "Notify Tea Ready 🔔", si: "තේ සූදානම්!", ta: "தேநீர் தயார்!" },
  notified: { en: "Everyone has been notified", si: "සැමට දැනුම් දුන්නා", ta: "அனைவருக்கும் அறிவிக்கப்பட்டது" },
  lastNotified: { en: "Notified at", si: "දැනුම් දුන් වේලාව", ta: "அறிவித்த நேரம்" },

  teaReadyTitle: { en: "Tea is ready!", si: "තේ සූදානම්!", ta: "தேநீர் தயார்!" },
  teaReadyBody: {
    en: "Please come and collect your cup.",
    si: "කරුණාකර ඇවිත් ඔබේ කෝප්පය ලබාගන්න.",
    ta: "தயவுசெய்து வந்து உங்கள் கோப்பையைப் பெற்றுக்கொள்ளுங்கள்.",
  },

  /* Kitchen menu management */
  catDrinks: { en: "Drinks", si: "පාන", ta: "பானங்கள்" },
  catSugars: { en: "Sugar Levels", si: "සීනි මට්ටම්", ta: "சீனி அளவுகள்" },
  catExtras: { en: "Quick Preferences", si: "විශේෂ කැමැත්ත", ta: "விருப்பங்கள்" }, // TODO(ta)
  menuHint: {
    en: "Changes appear on everyone's order screen instantly.",
    si: "වෙනස්කම් සැමගේ ඇණවුම් තිරයේ වහාම පෙන්වයි.",
    ta: "மாற்றங்கள் அனைவரின் ஆர்டர் திரையிலும் உடனே தோன்றும்.",
  },
  inStock: { en: "In Stock", si: "තොග ඇත", ta: "கையிருப்பில்" },
  outOfStock: { en: "Out of Stock", si: "තොග නැත", ta: "கையிருப்பில் இல்லை" },
  shown: { en: "Active", si: "සක්‍රීයයි", ta: "செயலில்" },
  hidden: { en: "Hidden", si: "සඟවා ඇත", ta: "மறைக்கப்பட்டது" },
  addItem: { en: "Add item", si: "අලුතින් එක් කරන්න", ta: "புதிதாகச் சேர்" },
  editItem: { en: "Edit item", si: "අයිතමය සංස්කරණය", ta: "பொருளைத் திருத்து" },
  newItem: { en: "New item", si: "නව අයිතමය", ta: "புதிய பொருள்" },
  nameEn: { en: "Name in English", si: "ඉංග්‍රීසි නම", ta: "ஆங்கிலப் பெயர்" },
  nameSi: { en: "Name in Sinhala", si: "සිංහල නම", ta: "சிங்களப் பெயர்" },
  nameTa: { en: "Name in Tamil", si: "දෙමළ නම", ta: "தமிழ்ப் பெயர்" },
  icon: { en: "Icon", si: "අයිකනය", ta: "சின்னம்" },
  colour: { en: "Colour", si: "වර්ණය", ta: "நிறம்" },
  sugarCubes: { en: "Sugar cubes shown", si: "පෙන්වන සීනි කැට", ta: "காட்டும் சீனிக் கட்டிகள்" }, // TODO(si) TODO(ta)
  save: { en: "Save", si: "සුරකින්න", ta: "சேமி" },
  cancel: { en: "Cancel", si: "අවලංගු කරන්න", ta: "ரத்து செய்" },
  moveUp: { en: "Move up", si: "ඉහළට", ta: "மேலே நகர்த்து" },
  moveDown: { en: "Move down", si: "පහළට", ta: "கீழே நகர்த்து" },
  emptyCategory: { en: "Nothing here yet", si: "තවම කිසිවක් නැත", ta: "இன்னும் எதுவும் இல்லை" },
  errNameEn: { en: "An English name is required.", si: "ඉංග්‍රීසි නම අවශ්‍යයි.", ta: "ஆங்கிலப் பெயர் தேவை." },
  itemSaved: { en: "Menu updated", si: "මෙනුව යාවත්කාලීන විය", ta: "மெனு புதுப்பிக்கப்பட்டது" },
  itemDeleted: { en: "Item deleted", si: "අයිතමය ඉවත් කළා", ta: "பொருள் நீக்கப்பட்டது" },
  restoreMenu: { en: "Restore default menu", si: "පෙරනිමි මෙනුව යළි පිහිටුවන්න", ta: "இயல்புநிலை மெனுவை மீட்டமை" },
  restoreMenuQ: { en: "Restore the default menu?", si: "පෙරනිමි මෙනුව යළි පිහිටුවන්නද?", ta: "இயல்புநிலை மெனுவை மீட்டமைக்கவா?" },
  restoreMenuBody: {
    en: "Items you added will be removed for everyone. Existing orders are not affected.",
    si: "ඔබ එක් කළ අයිතම සැමටම ඉවත් වේ. පවතින ඇණවුම්වලට බලපෑමක් නැත.",
    ta: "நீங்கள் சேர்த்த பொருட்கள் அனைவருக்கும் நீக்கப்படும். உள்ள ஆர்டர்கள் பாதிக்கப்படாது.",
  },
  yesRestore: { en: "Yes, restore", si: "ඔව්, යළි පිහිටුවන්න", ta: "ஆம், மீட்டமை" },

  share: { en: "Share", si: "බෙදාගන්න", ta: "பகிர்" },
  shareTitle: { en: "Share TeaMate", si: "TeaMate බෙදාගන්න", ta: "TeaMate ஐப் பகிர்" },
  shareBody: {
    en: "Scan to open on your phone",
    si: "දුරකථනයෙන් විවෘත කිරීමට ස්කෑන් කරන්න",
    ta: "தொலைபேசியில் திறக்க ஸ்கேன் செய்யவும்",
  },
  appLink: { en: "App link", si: "යෙදුමේ සබැඳිය", ta: "செயலி இணைப்பு" },
  copyLink: { en: "Copy link", si: "සබැඳිය පිටපත් කරන්න", ta: "இணைப்பை நகலெடு" },
  copied: { en: "Copied!", si: "පිටපත් විය!", ta: "நகலெடுக்கப்பட்டது!" },
  localhostHint: {
    en: "localhost only works on this computer. Run npm run dev:lan and use the Network address, or your deployed URL.",
    si: "localhost මෙම පරිගණකයේ පමණක් ක්‍රියා කරයි. npm run dev:lan ධාවනය කර Network ලිපිනය හෝ ඔබගේ deploy කළ URL එක භාවිතා කරන්න.",
    ta: "localhost இந்தக் கணினியில் மட்டுமே இயங்கும். npm run dev:lan இயக்கி Network முகவரியை அல்லது நீங்கள் deploy செய்த URL ஐப் பயன்படுத்தவும்.",
  },
  close: { en: "Close", si: "වසන්න", ta: "மூடு" },

  errNameRequired: {
    en: "Please enter your name.",
    si: "කරුණාකර ඔබේ නම ඇතුළත් කරන්න.",
    ta: "தயவுசெய்து உங்கள் பெயரை உள்ளிடவும்.",
  },
  noTranslation: {
    en: "No Sinhala / Tamil name yet: English is shown instead",
    si: "සිංහල / දෙමළ නමක් නැත: ඉංග්‍රීසි නම පෙන්වයි",
    ta: "சிங்களம் / தமிழ் பெயர் இல்லை: ஆங்கிலப் பெயர் காட்டப்படும்",
  },
  // Kitchen PIN gate. TODO(si) TODO(ta): please review these new strings.
  errNameInvalid: {
    en: "Please use a name with at least one letter or number.",
    si: "කරුණාකර අවම වශයෙන් එක් අකුරක් හෝ අංකයක් සහිත නමක් භාවිතා කරන්න.",
    ta: "குறைந்தது ஒரு எழுத்து அல்லது எண் கொண்ட பெயரைப் பயன்படுத்தவும்.",
  },
  guestMultiHint: {
    en: "Ordering for more than one guest? Give each one a name.",
    si: "අමුත්තන් කිහිප දෙනෙකුට නම්, එක් එක් අයට නමක් දෙන්න.",
    ta: "ஒன்றுக்கு மேற்பட்ட விருந்தினர்களா? ஒவ்வொருவருக்கும் ஒரு பெயர் கொடுங்கள்.",
  },
  errDrinkRequired: {
    en: "Please choose a drink.",
    si: "කරුණාකර පානයක් තෝරන්න.",
    ta: "தயவுசெய்து ஒரு பானத்தைத் தேர்ந்தெடுக்கவும்.",
  },
  errSave: {
    en: "Couldn't save — please try again",
    si: "සුරැකීමට නොහැකි විය — නැවත උත්සාහ කරන්න",
    ta: "சேமிக்க முடியவில்லை — மீண்டும் முயற்சிக்கவும்",
  },
  /* ------------------------------ v4: accounts & roles ------------------------------ */
  // TODO(si) TODO(ta): v4 strings below were translated without a native review.
  signIn: { en: "Sign In", si: "පිවිසෙන්න", ta: "உள்நுழை" },
  signUp: { en: "Sign Up", si: "ලියාපදිංචි වන්න", ta: "பதிவு செய்" },
  signOut: { en: "Sign Out", si: "ඉවත් වන්න", ta: "வெளியேறு" },
  signInTitle: { en: "Welcome back", si: "නැවත සාදරයෙන් පිළිගනිමු", ta: "மீண்டும் வருக" },
  signInBody: { en: "Sign in to order tea for your department.", si: "ඔබේ අංශයට තේ ඇණවුම් කිරීමට පිවිසෙන්න.", ta: "உங்கள் பிரிவுக்கு தேநீர் ஆர்டர் செய்ய உள்நுழையவும்." },
  signUpTitle: { en: "Join your department", si: "ඔබේ අංශයට එක්වන්න", ta: "உங்கள் பிரிவில் சேருங்கள்" },
  signUpBody: { en: "Create your staff account in a few seconds.", si: "තත්පර කිහිපයකින් ඔබේ කාර්ය මණ්ඩල ගිණුම සාදන්න.", ta: "சில நொடிகளில் உங்கள் ஊழியர் கணக்கை உருவாக்குங்கள்." },
  username: { en: "Username", si: "පරිශීලක නාමය", ta: "பயனர்பெயர்" },
  password: { en: "Password", si: "මුරපදය", ta: "கடவுச்சொல்" },
  confirmPassword: { en: "Confirm password", si: "මුරපදය තහවුරු කරන්න", ta: "கடவுச்சொல்லை உறுதிப்படுத்து" },
  fullName: { en: "Full name", si: "සම්පූර්ණ නම", ta: "முழுப் பெயர்" },
  department: { en: "Department", si: "අංශය", ta: "பிரிவு" },
  chooseDepartment: { en: "Choose your department", si: "ඔබේ අංශය තෝරන්න", ta: "உங்கள் பிரிவைத் தேர்ந்தெடுக்கவும்" },
  createAccount: { en: "Create account", si: "ගිණුම සාදන්න", ta: "கணக்கை உருவாக்கு" },
  noAccount: { en: "New here?", si: "අලුත්ද?", ta: "புதியவரா?" },
  haveAccount: { en: "Already have an account?", si: "දැනටමත් ගිණුමක් තිබේද?", ta: "ஏற்கனவே கணக்கு உள்ளதா?" },
  invitedTo: { en: "You're joining", si: "ඔබ එක්වන්නේ", ta: "நீங்கள் சேருவது" },
  usernameHint: { en: "3–24 characters: lowercase letters, numbers, dot, dash or underscore.", si: "අකුරු 3–24: කුඩා අකුරු, ඉලක්කම්, තිත, ඉර හෝ යටි ඉර.", ta: "3–24 எழுத்துகள்: சிறிய எழுத்துகள், எண்கள், புள்ளி, கோடு அல்லது அடிக்கோடு." },
  errUsername: { en: "Username must be 3–24 characters: lowercase letters, numbers, dot, dash or underscore.", si: "පරිශීලක නාමය අකුරු 3–24ක් විය යුතුය: කුඩා අකුරු, ඉලක්කම්, තිත, ඉර හෝ යටි ඉර.", ta: "பயனர்பெயர் 3–24 எழுத்துகள்: சிறிய எழுத்துகள், எண்கள், புள்ளி, கோடு அல்லது அடிக்கோடு." },
  errPassword: { en: "Password must be at least 6 characters.", si: "මුරපදය අවම වශයෙන් අකුරු 6ක් විය යුතුය.", ta: "கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்." },
  errPasswordMatch: { en: "The two passwords don't match.", si: "මුරපද දෙක නොගැලපේ.", ta: "இரண்டு கடவுச்சொற்களும் பொருந்தவில்லை." },
  errFullName: { en: "Please enter your name (letters or numbers).", si: "කරුණාකර ඔබේ නම ඇතුළත් කරන්න.", ta: "உங்கள் பெயரை உள்ளிடவும்." },
  errDept: { en: "Please choose a department.", si: "කරුණාකර අංශයක් තෝරන්න.", ta: "ஒரு பிரிவைத் தேர்ந்தெடுக்கவும்." },
  errBadLogin: { en: "Incorrect username or password.", si: "පරිශීලක නාමය හෝ මුරපදය වැරදියි.", ta: "பயனர்பெயர் அல்லது கடவுச்சொல் தவறு." },
  errUsernameTaken: { en: "That username is already taken.", si: "එම පරිශීලක නාමය දැනටමත් භාවිතයේ ඇත.", ta: "அந்த பயனர்பெயர் ஏற்கனவே பயன்பாட்டில் உள்ளது." },
  errAuth: { en: "Couldn't complete that. Please try again.", si: "එය සම්පූර්ණ කළ නොහැකි විය. නැවත උත්සාහ කරන්න.", ta: "அதை முடிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்." },
  noDepartments: { en: "No departments yet. Ask your admin to create one.", si: "තවම අංශ නැත. එකක් සාදන ලෙස පරිපාලකගෙන් ඉල්ලන්න.", ta: "இன்னும் பிரிவுகள் இல்லை. ஒன்றை உருவாக்க நிர்வாகியிடம் கேளுங்கள்." },
  accountDisabled: { en: "Account disabled by Admin. Please contact your admin.", si: "පරිපාලක විසින් ගිණුම අක්‍රිය කර ඇත. කරුණාකර පරිපාලක අමතන්න.", ta: "நிர்வாகியால் கணக்கு முடக்கப்பட்டுள்ளது. நிர்வாகியைத் தொடர்பு கொள்ளுங்கள்." },
  profileMissing: { en: "This login has no TeaMate account any more. Please contact your admin.", si: "මෙම පිවිසුමට තවදුරටත් TeaMate ගිණුමක් නැත. පරිපාලක අමතන්න.", ta: "இந்த உள்நுழைவுக்கு இனி TeaMate கணக்கு இல்லை. நிர்வாகியைத் தொடர்பு கொள்ளுங்கள்." },
  noDeptAssigned: { en: "You aren't assigned to a department yet. Ask your admin.", si: "ඔබව තවම අංශයකට පවරා නැත. පරිපාලකගෙන් අසන්න.", ta: "நீங்கள் இன்னும் ஒரு பிரிவுக்கு ஒதுக்கப்படவில்லை. நிர்வாகியிடம் கேளுங்கள்." },
  adminSetupTitle: { en: "Set up TeaMate", si: "TeaMate සකසන්න", ta: "TeaMate-ஐ அமைக்கவும்" },
  adminSetupBody: { en: "Create the Super Admin account. This screen appears only once, before any admin exists.", si: "Super Admin ගිණුම සාදන්න. මෙම තිරය දිස්වන්නේ එක් වරක් පමණි.", ta: "Super Admin கணக்கை உருவாக்குங்கள். இந்தத் திரை ஒருமுறை மட்டுமே தோன்றும்." },
  createAdmin: { en: "Create Admin account", si: "Admin ගිණුම සාදන්න", ta: "Admin கணக்கை உருவாக்கு" },
  loading: { en: "Loading…", si: "පූරණය වෙමින්…", ta: "ஏற்றுகிறது…" },
  roleAdmin: { en: "Admin", si: "පරිපාලක", ta: "நிர்வாகி" },
  roleTeaMaker: { en: "Tea Maker", si: "තේ සාදන්නා", ta: "தேநீர் தயாரிப்பாளர்" },
  roleStaff: { en: "Staff", si: "කාර්ය මණ්ඩලය", ta: "ஊழியர்" },

  /* ------------------------------ v4: navigation ------------------------------ */
  tabHistory: { en: "My History", si: "මගේ ඉතිහාසය", ta: "எனது வரலாறு" },
  tabBoard: { en: "Kitchen Board", si: "මුළුතැන්ගෙයි පුවරුව", ta: "சமையலறைப் பலகை" },
  tabDeptHistory: { en: "History", si: "ඉතිහාසය", ta: "வரலாறு" },
  tabOverview: { en: "Overview", si: "දළ විශ්ලේෂණය", ta: "கண்ணோட்டம்" },
  tabDepartments: { en: "Departments", si: "අංශ", ta: "பிரிவுகள்" },
  tabTeam: { en: "Tea Makers", si: "තේ සාදන්නන්", ta: "தேநீர் தயாரிப்பாளர்கள்" },
  tabPeople: { en: "People", si: "පුද්ගලයින්", ta: "நபர்கள்" },

  /* ------------------------------ v4: ordering ------------------------------ */
  addToOrder: { en: "Add to order", si: "ඇණවුමට එක් කරන්න", ta: "ஆர்டரில் சேர்" },
  qty: { en: "Qty", si: "ප්‍රමාණය", ta: "அளவு" },
  yourTray: { en: "Your order", si: "ඔබේ ඇණවුම", ta: "உங்கள் ஆர்டர்" },
  guestTray: { en: "Guest order", si: "අමුත්තාගේ ඇණවුම", ta: "விருந்தினர் ஆர்டர்" },
  trayEmpty: { en: "Nothing added yet. Pick a drink or snack, set the quantity and tap Add.", si: "තවම කිසිවක් එක් කර නැත. පානයක් හෝ කෑමක් තෝරා ප්‍රමාණය සකසා එක් කරන්න.", ta: "இன்னும் எதுவும் சேர்க்கப்படவில்லை. பானம் அல்லது சிற்றுண்டியைத் தேர்ந்து அளவை அமைத்து சேர்க்கவும்." },
  sendOrder: { en: "Send Order", si: "ඇණවුම යවන්න", ta: "ஆர்டரை அனுப்பு" },
  orderSent: { en: "Order sent to the tea maker", si: "ඇණවුම තේ සාදන්නාට යවන ලදී", ta: "ஆர்டர் தேநீர் தயாரிப்பாளருக்கு அனுப்பப்பட்டது" },
  added: { en: "Added", si: "එක් කළා", ta: "சேர்க்கப்பட்டது" },
  remove: { en: "Remove", si: "ඉවත් කරන්න", ta: "நீக்கு" },
  trayFull: { en: "An order can hold up to 20 different items.", si: "ඇණවුමකට විවිධ අයිතම 20ක් දක්වා තිබිය හැක.", ta: "ஒரு ஆர்டரில் 20 வெவ்வேறு பொருட்கள் வரை இருக்கலாம்." },
  errTrayEmpty: { en: "Add at least one drink or snack first.", si: "මුලින් පානයක් හෝ කෑමක් එක් කරන්න.", ta: "முதலில் ஒரு பானம் அல்லது சிற்றுண்டியைச் சேர்க்கவும்." },
  errGuestName: { en: "Please enter the guest's name.", si: "කරුණාකර අමුත්තාගේ නම ඇතුළත් කරන්න.", ta: "விருந்தினரின் பெயரை உள்ளிடவும்." },
  editingOrder: { en: "Editing your pending order. Change it and tap Update Order.", si: "ඔබේ අපේක්ෂිත ඇණවුම සංස්කරණය කරමින්. වෙනස් කර යාවත්කාලීන කරන්න.", ta: "நிலுவையிலுள்ள ஆர்டரைத் திருத்துகிறீர்கள். மாற்றி புதுப்பிக்கவும்." },
  stopEditing: { en: "Stop editing", si: "සංස්කරණය නවත්වන්න", ta: "திருத்துவதை நிறுத்து" },
  thisSession: { en: "This session", si: "මෙම වාරය", ta: "இந்த அமர்வு" },
  forMyself: { en: "For me", si: "මට", ta: "எனக்கு" },
  forGuest: { en: "For a guest", si: "අමුත්තෙකුට", ta: "விருந்தினருக்கு" },
  reorderSame: { en: "Reorder same", si: "එයම නැවත ඇණවුම් කරන්න", ta: "அதையே மீண்டும் ஆர்டர் செய்" },
  reorderAdded: { en: "Copied into today's order. Check it and tap Send.", si: "අද ඇණවුමට පිටපත් කළා. පරීක්ෂා කර යවන්න.", ta: "இன்றைய ஆர்டருக்கு நகலெடுக்கப்பட்டது. சரிபார்த்து அனுப்பவும்." },
  reorderSkipped: { en: "Some items aren't on today's menu and were skipped.", si: "සමහර අයිතම අද මෙනුවේ නැති නිසා මඟ හැරිණි.", ta: "சில பொருட்கள் இன்றைய மெனுவில் இல்லாததால் தவிர்க்கப்பட்டன." },
  noHistory: { en: "No orders yet. Your past orders will appear here.", si: "තවම ඇණවුම් නැත. ඔබේ පැරණි ඇණවුම් මෙහි දිස්වේ.", ta: "இன்னும் ஆர்டர்கள் இல்லை. உங்கள் பழைய ஆர்டர்கள் இங்கே தோன்றும்." },
  today: { en: "Today", si: "අද", ta: "இன்று" },
  items: { en: "items", si: "අයිතම", ta: "பொருட்கள்" },
  item: { en: "item", si: "අයිතමය", ta: "பொருள்" },
  orderOne: { en: "order", si: "ඇණවුම", ta: "ஆர்டர்" },
  ordersMany: { en: "orders", si: "ඇණවුම්", ta: "ஆர்டர்கள்" },
  guestOf: { en: "Guest of", si: "අමුත්තා:", ta: "விருந்தினர்:" },
  newOrderHint: { en: "Your earlier order was served. Anything you send now is a new order.", si: "ඔබේ කලින් ඇණවුම පිළිගන්වා ඇත. දැන් යවන ඕනෑම දෙයක් නව ඇණවුමකි.", ta: "உங்கள் முந்தைய ஆர்டர் வழங்கப்பட்டது. இப்போது அனுப்புவது புதிய ஆர்டர்." },

  /* ------------------------------ v4: admin ------------------------------ */
  rangeToday: { en: "Today", si: "අද", ta: "இன்று" },
  range7: { en: "7 days", si: "දින 7", ta: "7 நாட்கள்" },
  range30: { en: "30 days", si: "දින 30", ta: "30 நாட்கள்" },
  statOrders: { en: "Orders", si: "ඇණවුම්", ta: "ஆர்டர்கள்" },
  statCups: { en: "Cups", si: "කෝප්ප", ta: "கோப்பைகள்" },
  statSnacks: { en: "Snacks", si: "කෑම", ta: "சிற்றுண்டிகள்" },
  statPeople: { en: "People", si: "පුද්ගලයින්", ta: "நபர்கள்" },
  statPending: { en: "Pending now", si: "දැන් ඉතිරි", ta: "இப்போது நிலுவை" },
  byDepartment: { en: "By department", si: "අංශ අනුව", ta: "பிரிவு வாரியாக" },
  popularDrinks: { en: "Most popular drinks", si: "වැඩිපුරම ඉල්ලූ පාන", ta: "அதிகம் விரும்பிய பானங்கள்" },
  popularSnacks: { en: "Most popular snacks", si: "වැඩිපුරම ඉල්ලූ කෑම", ta: "அதிகம் விரும்பிய சிற்றுண்டிகள்" },
  recentOrders: { en: "Recent orders", si: "මෑත ඇණවුම්", ta: "சமீபத்திய ஆர்டர்கள்" },
  noData: { en: "No orders in this period.", si: "මෙම කාලයේ ඇණවුම් නැත.", ta: "இந்தக் காலத்தில் ஆர்டர்கள் இல்லை." },
  allDepartments: { en: "All departments", si: "සියලු අංශ", ta: "அனைத்துப் பிரிவுகளும்" },
  addDepartment: { en: "Add department", si: "අංශයක් එක් කරන්න", ta: "பிரிவைச் சேர்" },
  editDepartment: { en: "Edit department", si: "අංශය සංස්කරණය", ta: "பிரிவைத் திருத்து" },
  deptName: { en: "Department name", si: "අංශයේ නම", ta: "பிரிவின் பெயர்" },
  deptCode: { en: "Department code", si: "අංශ කේතය", ta: "பிரிவுக் குறியீடு" },
  deptCodeHint: { en: "Used in the invite link (?dept=…). It can't be changed later.", si: "ආරාධනා සබැඳියේ භාවිතා වේ. පසුව වෙනස් කළ නොහැක.", ta: "அழைப்பு இணைப்பில் பயன்படுகிறது. பின்னர் மாற்ற முடியாது." },
  errDeptCode: { en: "Code must be 2–31 characters: lowercase letters, numbers and dashes.", si: "කේතය අකුරු 2–31: කුඩා අකුරු, ඉලක්කම් සහ ඉරි.", ta: "குறியீடு 2–31 எழுத்துகள்: சிறிய எழுத்துகள், எண்கள், கோடுகள்." },
  errDeptExists: { en: "That department code is already in use.", si: "එම අංශ කේතය දැනටමත් භාවිතයේ ඇත.", ta: "அந்தக் குறியீடு ஏற்கனவே பயன்பாட்டில் உள்ளது." },
  errDeptName: { en: "Please enter a department name.", si: "අංශයේ නම ඇතුළත් කරන්න.", ta: "பிரிவின் பெயரை உள்ளிடவும்." },
  openForSignUp: { en: "Open for sign-up", si: "ලියාපදිංචියට විවෘතයි", ta: "பதிவுக்குத் திறந்துள்ளது" },
  closedForSignUp: { en: "Closed for sign-up", si: "ලියාපදිංචියට වසා ඇත", ta: "பதிவுக்கு மூடப்பட்டுள்ளது" },
  inviteQr: { en: "Invite link & QR", si: "ආරාධනා සබැඳිය සහ QR", ta: "அழைப்பு இணைப்பு & QR" },
  deleteDeptQ: { en: "Delete this department?", si: "මෙම අංශය මකන්නද?", ta: "இந்தப் பிரிவை நீக்கவா?" },
  deleteDeptBody: { en: "Its menu, orders and history are deleted for good. Staff accounts stay, but lose this department.", si: "එහි මෙනුව, ඇණවුම් සහ ඉතිහාසය සදහටම මැකේ. කාර්ය මණ්ඩල ගිණුම් පවතී.", ta: "அதன் மெனு, ஆர்டர்கள், வரலாறு நிரந்தரமாக நீக்கப்படும். ஊழியர் கணக்குகள் இருக்கும்." },
  yesDelete: { en: "Yes, delete", si: "ඔව්, මකන්න", ta: "ஆம், நீக்கு" },
  deptSaved: { en: "Department saved", si: "අංශය සුරැකිණි", ta: "பிரிவு சேமிக்கப்பட்டது" },
  deptDeleted: { en: "Department deleted", si: "අංශය මැකිණි", ta: "பிரிவு நீக்கப்பட்டது" },
  members: { en: "members", si: "සාමාජිකයින්", ta: "உறுப்பினர்கள்" },
  addTeaMaker: { en: "Add Tea Maker", si: "තේ සාදන්නෙකු එක් කරන්න", ta: "தேநீர் தயாரிப்பாளரைச் சேர்" },
  editTeaMaker: { en: "Edit Tea Maker", si: "තේ සාදන්නා සංස්කරණය", ta: "தேநீர் தயாரிப்பாளரைத் திருத்து" },
  assignedDepts: { en: "Assigned departments", si: "පවරා ඇති අංශ", ta: "ஒதுக்கப்பட்ட பிரிவுகள்" },
  errPickDept: { en: "Pick at least one department.", si: "අවම වශයෙන් එක් අංශයක් තෝරන්න.", ta: "குறைந்தது ஒரு பிரிவைத் தேர்ந்தெடுக்கவும்." },
  noTeaMakers: { en: "No tea makers yet. Add one and assign their departments.", si: "තවම තේ සාදන්නන් නැත.", ta: "இன்னும் தேநீர் தயாரிப்பாளர்கள் இல்லை." },
  noPeople: { en: "Nobody has signed up yet. Share a department invite link.", si: "තවම කිසිවෙක් ලියාපදිංචි වී නැත.", ta: "இன்னும் யாரும் பதிவு செய்யவில்லை." },
  userSaved: { en: "Account saved", si: "ගිණුම සුරැකිණි", ta: "கணக்கு சேமிக்கப்பட்டது" },
  userRemoved: { en: "Account removed", si: "ගිණුම ඉවත් කළා", ta: "கணக்கு நீக்கப்பட்டது" },
  enable: { en: "Enable", si: "සක්‍රිය කරන්න", ta: "இயக்கு" },
  disable: { en: "Disable", si: "අක්‍රිය කරන්න", ta: "முடக்கு" },
  disabled: { en: "Disabled", si: "අක්‍රියයි", ta: "முடக்கப்பட்டது" },
  removeUserQ: { en: "Remove this account?", si: "මෙම ගිණුම ඉවත් කරන්නද?", ta: "இந்தக் கணக்கை நீக்கவா?" },
  removeUserBody: { en: "They can't use TeaMate any more. Their past orders stay in the history.", si: "ඔවුන්ට තවදුරටත් TeaMate භාවිතා කළ නොහැක. පැරණි ඇණවුම් ඉතිහාසයේ පවතී.", ta: "அவர்களால் இனி TeaMate-ஐப் பயன்படுத்த முடியாது. பழைய ஆர்டர்கள் வரலாற்றில் இருக்கும்." },
  yesRemove: { en: "Yes, remove", si: "ඔව්, ඉවත් කරන්න", ta: "ஆம், நீக்கு" },
  passwordSetOnce: { en: "Share the password with them privately. They can sign in straight away.", si: "මුරපදය ඔවුන්ට පෞද්ගලිකව දෙන්න.", ta: "கடவுச்சொல்லை அவர்களிடம் தனிப்பட்ட முறையில் பகிருங்கள்." },
  liveNow: { en: "Live now", si: "දැන්", ta: "இப்போது" },
  addsToPending: { en: "You have a pending order this session: these items will be added to it.", si: "මෙම වාරයේ ඔබට අපේක්ෂිත ඇණවුමක් ඇත: මෙම අයිතම එයට එක් වේ.", ta: "இந்த அமர்வில் நிலுவையிலுள்ள ஆர்டர் உள்ளது: இவை அதில் சேர்க்கப்படும்." },
  showMore: { en: "Show more", si: "තවත් පෙන්වන්න", ta: "மேலும் காட்டு" },
  whoOrdered: { en: "Ordered by", si: "ඇණවුම් කළේ", ta: "ஆர்டர் செய்தவர்" },
  /* ------------------------------ v4.1: user management ------------------------------ */
  // TODO(si) TODO(ta): v4.1 strings were translated without a native review.
  tabUsers: { en: "Users", si: "පරිශීලකයින්", ta: "பயனர்கள்" },
  addUser: { en: "Add user", si: "පරිශීලකයෙකු එක් කරන්න", ta: "பயனரைச் சேர்" },
  editUser: { en: "Edit user", si: "පරිශීලකයා සංස්කරණය", ta: "பயனரைத் திருத்து" },
  role: { en: "Role", si: "භූමිකාව", ta: "பங்கு" },
  allRoles: { en: "All roles", si: "සියලු භූමිකා", ta: "அனைத்துப் பங்குகளும்" },
  allStatuses: { en: "All statuses", si: "සියලු තත්ත්ව", ta: "அனைத்து நிலைகளும்" },
  statusActive: { en: "Active", si: "සක්‍රියයි", ta: "செயலில்" },
  statusPending: { en: "Pending approval", si: "අනුමැතිය බලාපොරොත්තුවෙන්", ta: "ஒப்புதலுக்காகக் காத்திருக்கிறது" },
  statusRejected: { en: "Rejected", si: "ප්‍රතික්ෂේප කළා", ta: "நிராகரிக்கப்பட்டது" },
  searchUsers: { en: "Search name or username", si: "නම හෝ පරිශීලක නාමය සොයන්න", ta: "பெயர் அல்லது பயனர்பெயரைத் தேடு" },
  reenable: { en: "Re-enable", si: "නැවත සක්‍රිය කරන්න", ta: "மீண்டும் இயக்கு" },
  disabledOn: { en: "Disabled", si: "අක්‍රිය කළේ", ta: "முடக்கப்பட்டது" },
  userDisabled: { en: "Access disabled. They're signed out everywhere.", si: "ප්‍රවේශය අක්‍රිය කළා.", ta: "அணுகல் முடக்கப்பட்டது." },
  userEnabled: { en: "Access restored", si: "ප්‍රවේශය නැවත ලබා දුන්නා", ta: "அணுகல் மீட்டமைக்கப்பட்டது" },
  errOneDept: { en: "An employee belongs to exactly one department.", si: "සේවකයෙකු අයත් වන්නේ එක් අංශයකට පමණි.", ta: "ஒரு ஊழியர் ஒரே ஒரு பிரிவைச் சேர்ந்தவர்." },
  noUsersMatch: { en: "No users match these filters.", si: "මෙම පෙරහන්වලට ගැලපෙන පරිශීලකයින් නැත.", ta: "இந்த வடிகட்டிகளுக்குப் பொருந்தும் பயனர்கள் இல்லை." },
  requestTeaMaker: { en: "Request Tea Maker access", si: "තේ සාදන්නා ප්‍රවේශය ඉල්ලන්න", ta: "தேநீர் தயாரிப்பாளர் அணுகலைக் கோரு" },
  requestTeaMakerHint: { en: "For pantry staff. An admin must approve it before you can sign in.", si: "මුළුතැන්ගෙයි කාර්ය මණ්ඩලය සඳහා. පිවිසීමට පෙර පරිපාලක අනුමත කළ යුතුය.", ta: "சமையலறை ஊழியர்களுக்கு. உள்நுழைவதற்கு முன் நிர்வாகி ஒப்புதல் அளிக்க வேண்டும்." },
  requestSent: { en: "Request sent! An admin must approve your Tea Maker access before you can sign in.", si: "ඉල්ලීම යැව්වා! පිවිසීමට පෙර පරිපාලක ඔබේ ප්‍රවේශය අනුමත කළ යුතුය.", ta: "கோரிக்கை அனுப்பப்பட்டது! உள்நுழைவதற்கு முன் நிர்வாகி ஒப்புதல் அளிக்க வேண்டும்." },
  pendingApproval: { en: "Your Tea Maker access request is still waiting for admin approval.", si: "ඔබේ තේ සාදන්නා ප්‍රවේශ ඉල්ලීම තවමත් පරිපාලක අනුමැතිය බලාපොරොත්තුවෙන්.", ta: "உங்கள் கோரிக்கை இன்னும் நிர்வாகியின் ஒப்புதலுக்காகக் காத்திருக்கிறது." },
  requestRejected: { en: "Your Tea Maker access request was declined. Please contact your admin.", si: "ඔබේ ඉල්ලීම ප්‍රතික්ෂේප කර ඇත. පරිපාලක අමතන්න.", ta: "உங்கள் கோரிக்கை நிராகரிக்கப்பட்டது. நிர்வாகியைத் தொடர்பு கொள்ளுங்கள்." },
  pendingRequests: { en: "Pending Tea Maker requests", si: "අපේක්ෂිත තේ සාදන්නා ඉල්ලීම්", ta: "நிலுவையிலுள்ள தேநீர் தயாரிப்பாளர் கோரிக்கைகள்" },
  approve: { en: "Approve", si: "අනුමත කරන්න", ta: "ஒப்புதல் அளி" },
  reject: { en: "Reject", si: "ප්‍රතික්ෂේප කරන්න", ta: "நிராகரி" },
  approveTeaMaker: { en: "Approve Tea Maker", si: "තේ සාදන්නා අනුමත කරන්න", ta: "தேநீர் தயாரிப்பாளரை ஒப்புக்கொள்" },
  requested: { en: "Requested", si: "ඉල්ලූ", ta: "கோரியது" },
  approvedToast: { en: "Tea Maker approved: they can sign in now", si: "තේ සාදන්නා අනුමත කළා", ta: "தேநீர் தயாரிப்பாளர் ஒப்புக்கொள்ளப்பட்டார்" },
  rejectedToast: { en: "Request rejected", si: "ඉල්ලීම ප්‍රතික්ෂේප කළා", ta: "கோரிக்கை நிராகரிக்கப்பட்டது" },
  roleChangeHint: { en: "Switching between Employee and Tea Maker keeps their order history.", si: "භූමිකාව වෙනස් කළත් ඇණවුම් ඉතිහාසය පවතී.", ta: "பங்கை மாற்றினாலும் ஆர்டர் வரலாறு இருக்கும்." },
  roleEmployee: { en: "Employee", si: "සේවකයා", ta: "ஊழியர்" },

  // v4.2: personal vs. guest items, and "Confirm Received"
  myOrder: { en: "My Order", si: "මගේ ඇණවුම", ta: "எனது ஆர்டர்" },
  guestBadge: { en: "Guest", si: "අමුත්තා", ta: "விருந்தினர்" },
  guestsLabel: { en: "Guests", si: "අමුත්තන්", ta: "விருந்தினர்கள்" },
  staffLabel: { en: "Staff", si: "කාර්ය මණ්ඩලය", ta: "ஊழியர்" },
  trayFor: { en: "Adding items for", si: "අයිතම එක් කරන්නේ", ta: "பொருட்களைச் சேர்ப்பது" },
  confirmReceived: { en: "Confirm Received", si: "මට ලැබුණා", ta: "பெற்றுக்கொண்டேன்" },
  received: { en: "Received ✓", si: "ලැබුණා ✓", ta: "பெறப்பட்டது ✓" },
  receivedByEmployee: { en: "Received by employee ✓", si: "සේවකයාට ලැබුණා ✓", ta: "ஊழியர் பெற்றுக்கொண்டார் ✓" },
  awaitingConfirm: { en: "Awaiting confirmation", si: "තහවුරු කිරීම බලාපොරොත්තුවෙන්", ta: "உறுதிப்படுத்தலுக்குக் காத்திருக்கிறது" },
  markReceived: { en: "Mark order as received", si: "ඇණවුම ලැබුණු බව සලකුණු කරන්න", ta: "ஆர்டர் பெறப்பட்டதாகக் குறிக்கவும்" },
  servedConfirmHint: {
    en: "Served. Tap below once you have it.",
    si: "පිළිගන්වා ඇත. ලැබුණු පසු පහත ඔබන්න.",
    ta: "வழங்கப்பட்டது. பெற்றதும் கீழே தட்டவும்.",
  },
  receivedToast: { en: "Thanks! Marked as received", si: "ස්තුතියි! ලැබුණු බව සටහන් විය", ta: "நன்றி! பெறப்பட்டதாகக் குறிக்கப்பட்டது" },
  receivedCount: { en: "Received", si: "ලැබුණු", ta: "பெறப்பட்டவை" },
  // v4.6: custom date filter
  rangeCustom: { en: "Custom dates", si: "අභිමත දින", ta: "தனிப்பயன் தேதிகள்" },
  dateFrom: { en: "From", si: "සිට", ta: "முதல்" },
  dateTo: { en: "To", si: "දක්වා", ta: "வரை" },
  clearLocalOrders: { en: "Clear all orders on this device", si: "මෙම උපාංගයේ සියලු ඇණවුම් මකන්න", ta: "இந்தச் சாதனத்தின் அனைத்து ஆர்டர்களையும் அழி" },
  clearLocalOrdersQ: { en: "Clear all orders?", si: "සියලු ඇණවුම් මකන්නද?", ta: "அனைத்து ஆர்டர்களையும் அழிக்கவா?" },
  clearLocalOrdersBody: {
    en: "Removes every order and its history saved in this browser. Users, departments and menus stay. This can't be undone.",
    si: "මෙම බ්‍රව්සරයේ ඇති සියලු ඇණවුම් සහ ඉතිහාසය ඉවත් කරයි. පරිශීලකයින්, අංශ සහ මෙනු ඉතිරි වේ. මෙය අහෝසි කළ නොහැක.",
    ta: "இந்த உலாவியில் உள்ள அனைத்து ஆர்டர்களையும் வரலாற்றையும் நீக்கும். பயனர்கள், பிரிவுகள், மெனுக்கள் அப்படியே இருக்கும். இதைச் செயல்தவிர்க்க முடியாது.",
  },
  yesClear: { en: "Yes, clear them", si: "ඔව්, මකන්න", ta: "ஆம், அழி" },
  ordersCleared: { en: "All orders cleared", si: "සියලු ඇණවුම් මකා දැමුණි", ta: "அனைத்து ஆர்டர்களும் அழிக்கப்பட்டன" },
  // v4.5: order timeline
  tlOrdered: { en: "Ordered", si: "ඇණවුම් කළේ", ta: "ஆர்டர் செய்தது" },
  tlServed: { en: "Served", si: "පිළිගැන්වූයේ", ta: "வழங்கியது" },
  tlConfirmed: { en: "Confirmed", si: "තහවුරු කළේ", ta: "உறுதிப்படுத்தியது" },
  tlTotal: { en: "Total", si: "මුළු කාලය", ta: "மொத்தம்" },
  tlLabel: { en: "Order timeline", si: "ඇණවුම් කාලරේඛාව", ta: "ஆர்டர் காலவரிசை" },
  avgServe: { en: "Avg serve", si: "සාමාන්‍ය පිළිගැන්වීම", ta: "சராசரி வழங்கல்" },
  // v4.4: clean Order tab, search & filters
  cup: { en: "cup", si: "කෝප්පය", ta: "கோப்பை" },
  readyToConfirm: { en: "Ready to Confirm", si: "තහවුරු කිරීමට සූදානම්", ta: "உறுதிப்படுத்தத் தயார்" },
  viewInHistory: { en: "View in My History", si: "මගේ ඉතිහාසයේ බලන්න", ta: "எனது வரலாற்றில் பார்" },
  todaysOrders: { en: "Today's orders", si: "අද ඇණවුම්", ta: "இன்றைய ஆர்டர்கள்" },
  searchMyOrders: { en: "Search items, guests or notes", si: "අයිතම, අමුත්තන් හෝ සටහන් සොයන්න", ta: "பொருட்கள், விருந்தினர்கள் அல்லது குறிப்புகளைத் தேடு" },
  searchKitchen: { en: "Search employee, guest or drink", si: "සේවකයා, අමුත්තා හෝ පානය සොයන්න", ta: "ஊழியர், விருந்தினர் அல்லது பானத்தைத் தேடு" },
  searchAdminOrders: {
    en: "Search employee, guest, department, tea maker or drink",
    si: "සේවකයා, අමුත්තා, අංශය, තේ සාදන්නා හෝ පානය සොයන්න",
    ta: "ஊழியர், விருந்தினர், பிரிவு, தேநீர் தயாரிப்பாளர் அல்லது பானத்தைத் தேடு",
  },
  filterStatus: { en: "Status", si: "තත්ත්වය", ta: "நிலை" },
  filterType: { en: "Type", si: "වර්ගය", ta: "வகை" },
  filterDate: { en: "Date", si: "දිනය", ta: "தேதி" },
  allTypes: { en: "All types", si: "සියලු වර්ග", ta: "அனைத்து வகைகளும்" },
  typePersonal: { en: "Personal", si: "පුද්ගලික", ta: "தனிப்பட்டது" },
  rangeLast7: { en: "Last 7 days", si: "පසුගිය දින 7", ta: "கடந்த 7 நாட்கள்" },
  rangeLast30: { en: "Last 30 days", si: "පසුගිය දින 30", ta: "கடந்த 30 நாட்கள்" },
  rangeAll: { en: "All time", si: "සියලු කාලය", ta: "எல்லா காலமும்" },
  clearFilters: { en: "Clear filters", si: "පෙරහන් ඉවත් කරන්න", ta: "வடிகட்டிகளை அழி" },
  showingOf: { en: "Showing {n} of {total} orders", si: "ඇණවුම් {total} න් {n} ක් පෙන්වයි", ta: "{total} ஆர்டர்களில் {n} காட்டப்படுகிறது" },
  noMatches: { en: "No orders match these filters.", si: "මෙම පෙරහන්වලට ගැළපෙන ඇණවුම් නැත.", ta: "இந்த வடிகட்டிகளுக்குப் பொருந்தும் ஆர்டர்கள் இல்லை." },
  awaitingShort: { en: "Awaiting confirmation", si: "තහවුරු කිරීම බලාපොරොත්තුවෙන්", ta: "உறுதிப்படுத்தலுக்குக் காத்திருக்கிறது" },
  serveAll: { en: "Serve All", si: "සියල්ල පිළිගන්වන්න", ta: "அனைத்தையும் வழங்கு" },
  servedAllToast: { en: "All groups marked served", si: "සියලු කණ්ඩායම් පිළිගැන්වූ ලෙස සලකුණු විය", ta: "அனைத்து குழுக்களும் வழங்கப்பட்டதாகக் குறிக்கப்பட்டன" },
  servedAwaiting: {
    en: "Served · awaiting confirmation",
    si: "පිළිගැන්වූවා · තහවුරු කිරීම බලාපොරොත්තුවෙන්",
    ta: "வழங்கப்பட்டது · உறுதிப்படுத்தலுக்குக் காத்திருக்கிறது",
  },
};
