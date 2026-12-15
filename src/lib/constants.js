import { Sun, Sunset } from "lucide-react";

/** Morning orders close and afternoon orders open at this local hour (1:00 PM). */
export const CUTOFF_HOUR = 13;

/** How long the "Tea is ready" banner stays visible after the kitchen broadcasts it. */
export const READY_BANNER_MS = 15 * 60 * 1000;

export const NAME_MAX = 40;
export const NOTE_MAX = 120;
export const ITEM_NAME_MAX = 40;

export const SESSIONS = {
  morning: { id: "morning", en: "Morning Tea", si: "උදේ තේ", ta: "காலை தேநீர்", icon: Sun },
  afternoon: { id: "afternoon", en: "Afternoon Tea", si: "හවස තේ", ta: "பிற்பகல் தேநீர்", icon: Sunset },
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
    en: "Morning orders closed at 1:00 PM — the kitchen may have finished.",
    si: "උදේ ඇණවුම් ප.ව. 1:00 ට වසා ඇත — මුළුතැන්ගෙයි වැඩ අවසන් වෙලා ඇති.", // TODO(si)
    ta: "காலை ஆர்டர்கள் பி.ப. 1:00 க்கு மூடப்பட்டன — சமையலறை வேலை முடிந்திருக்கலாம்.",
  },
  preOrder: {
    en: "You're ordering ahead for the afternoon session.",
    si: "ඔබ හවස තේ සඳහා කලින් ඇණවුම් කරනවා.", // TODO(si)
    ta: "நீங்கள் பிற்பகல் தேநீருக்கு முன்கூட்டியே ஆர்டர் செய்கிறீர்கள்.",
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
};
