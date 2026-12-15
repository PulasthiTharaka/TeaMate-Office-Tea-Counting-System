<div align="center">

# ☕ TeaMate

**The office tea break, sorted. Order in seconds, and the kitchen sees every cup live.**

*TeaMate is the first module of **OfficeMate**, a small suite of everyday office utilities.*

English · සිංහල · தமிழ்

![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firestore-realtime-ffca28?logo=firebase&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-no_TypeScript-f7df1e?logo=javascript&logoColor=black)

</div>

---

## The problem

Twice a day, the office tea-maker walks from desk to desk (or shouts across the floor) asking who wants what. *Milk tea or plain? Sugar? Coffee for the visitor?* Orders get forgotten, the same person orders twice, and nobody knows when the tea is actually ready.

**TeaMate fixes this.** Staff scan a QR code and order from their phones in English, Sinhala or Tamil. The kitchen gets one live board that says exactly what to make (*"3× Milk Tea, Normal Sugar"*), ticks orders off as they're served, and rings a chime on every device when tea is ready.

## Screenshots

| Order Tea (trilingual, "All" mode) | Kitchen board |
| :---: | :---: |
| <img src="docs/screenshots/order-screen-desktop.png" alt="Order screen with drink, sugar, preference and snack cards, and the live order status card" width="420"> | <img src="docs/screenshots/kitchen-board.png" alt="Kitchen view with batch summary, order cards and the Notify Tea Ready button" width="420"> |

| Kitchen menu & items manager | Mobile (375px) |
| :---: | :---: |
| <img src="docs/screenshots/menu-manager.png" alt="Menu manager showing drinks with in-stock toggles, reorder, edit and delete controls" width="420"> | <img src="docs/screenshots/mobile-view.png" alt="Order screen on a 375px-wide phone" width="200"> |

---

## Features

### For staff: Order Tea
- **Trilingual UI.** Switch between `EN | සිං | தமிழ் | All` in the header. A single language shows English as a small subtitle; **All** shows English with Sinhala and Tamil beneath it. The choice is remembered per device.
- **Fast ordering.** Choose a drink, a sugar level, optional quick preferences (*Extra Ginger, Strong, Less Milk*), a free-text note and a tea-time snack (*Biscuit, Wade, Fish Bun*). Only items the kitchen has in stock are shown.
- **Recent-name pills.** Your name is remembered on your phone, so next time it's one tap.
- **Live order status.** Your order card shows *Pending* → *Served & Locked* in real time, with Edit and Cancel while it's still pending.
- **Guest orders.** Order for a visitor with *Order for a Guest*: they appear as `Mr. Jayasinghe (Guest of Kasun Perera)`.

### For the kitchen: Kitchen View (`/#kitchen`)
- **Batch summary.** Pending orders are grouped by drink + sugar level (*"2× Milk Tea · Less Sugar · 1× Extra Ginger"*), with per-drink totals and a snack count, so the kitchen knows exactly what to brew.
- **Order cards.** Big, readable cards with *Mark Served* / *Undo* and a two-tap delete. Filter by *To serve*, *Served* or *All*.
- **🔔 Notify Tea Ready.** Shows a banner on every open device for 15 minutes and plays a soft Web Audio API chime (no sound files).
- **Reset Session.** Clears the current session's orders after a confirmation dialog. Other sessions, other days, the menu and saved names are untouched.
- **Menu & Items manager.** Full CRUD for **Drinks**, **Sugar levels**, **Quick preferences** and **Snacks / Tea-Time Bites**:
  - add, edit, delete and reorder (move up / down) items
  - name each item in English, Sinhala and Tamil (Sinhala/Tamil fall back to English if left blank)
  - pick an icon and colour for drinks, and a sugar-cube level for sugar options
  - toggle **In stock / Out of stock** to hide an item without deleting it
  - changes appear on everyone's order screen instantly

### Rules the app enforces
- **Automatic sessions.** **Morning Tea** before 1:00 PM and **Afternoon Tea** from 1:00 PM, using the device's local time (Sri Lanka, UTC+5:30). Dates are built from local date parts and never from `toISOString()`, so an order placed at 00:30 isn't filed under yesterday.
- **One order per person per session.** Ordering again *replaces* your earlier order. Names are matched ignoring case and spacing ("Kasun Perera" = " kasun  PERERA "). This is enforced by the database rules, not just the UI.
- **Served = locked.** Once the kitchen marks an order served, it can't be edited, replaced or cancelled, in the UI, in the service layer or by the security rules. The kitchen's **Undo** unlocks it.
- **Guests are separate orders**, so a guest order can still be placed after your own was served. Give each guest a name to order for several.

### Works with or without a backend
- **Firebase mode.** Real-time sync across every phone and PC through Cloud Firestore, with an offline cache that catches up when the network returns.
- **Local mode.** With no Firebase config the app still works fully, saving to `localStorage` on that one device (the header shows *This device only*). Great for trying it out or a single kitchen tablet.

### Extras
- **QR share modal.** *Share* shows a QR code of the app URL to stick on the pantry wall.
- **Responsive.** Designed for 375px phones up to wide kitchen screens, with large tap targets and fonts that render Sinhala and Tamil properly (Noto Sans Sinhala / Tamil).

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | **React 19** (function components and hooks), **plain JavaScript** (no TypeScript) |
| Build / dev server | **Vite 8** |
| Styling | **Tailwind CSS v4** via `@tailwindcss/vite` (`@import "tailwindcss"`, no `tailwind.config.js`) |
| Icons | **lucide-react** |
| Backend (optional) | **Firebase**: Cloud Firestore + Anonymous Authentication |
| QR codes | `qrcode` |
| Sound | Web Audio API (generated chime, no audio files) |
| Tests | Node's built-in test runner; Firebase Emulator for security rules |

## Project structure

```
OfficeMate/
├── index.html                  # Vite entry; loads Inter + Noto Sans Sinhala/Tamil fonts
├── vite.config.js              # React + Tailwind plugins, vendor/firebase chunk split
├── firebase.json               # Firestore rules, Hosting (dist/) and emulator config
├── firestore.rules             # Server-side security & data-validation rules
├── .env.example                # Firebase web config template (copy to .env)
├── docs/screenshots/           # Images used in this README
├── tests/
│   ├── logic.test.js           # Names, one-order ids, batch maths, menu, Sri Lanka time
│   └── firestore.rules.test.js # Rules tests against the local Firestore emulator
└── src/
    ├── main.jsx                # React root
    ├── App.jsx                 # App shell: language, session, tabs, toasts, #kitchen route
    ├── index.css               # Tailwind import, @theme fonts, animations
    ├── services/
    │   └── orderService.js     # THE ONLY file that talks to a database
    │                           #   Firestore backend + localStorage fallback, same API:
    │                           #   subscribeSession, saveOrder/upsertOrder, cancelOrder,
    │                           #   setServed, deleteOrder, resetSession, notifyTeaReady,
    │                           #   subscribeMenu, saveMenu
    ├── hooks/
    │   ├── useNow.js           # Ticking clock
    │   ├── useSessionOrders.js # Live orders + tea-ready flag for a date/session
    │   ├── useTeaReady.js      # Banner visibility + chime once per alert
    │   └── useMenu.js          # Live menu
    ├── lib/
    │   ├── constants.js        # Session cutoff (13:00), limits, colour tones,
    │   │                       #   and every UI string in en/si/ta
    │   ├── menu.js             # Default menu, icon registry, menu normalisation
    │   ├── i18n.js             # Languages, LangContext, tr()/sub() helpers
    │   ├── time.js             # Local date keys, active session, cutoff countdown
    │   ├── orders.js           # Name normalisation, order ids, buildOrder, batch summary
    │   ├── storage.js          # localStorage keys and helpers, recent names
    │   └── chime.js            # Web Audio chime
    └── components/
        ├── Header.jsx, LanguageSwitcher.jsx, TabSwitcher.jsx, TeaReadyBanner.jsx
        ├── OrderView.jsx, MyOrderStatus.jsx          # Staff ordering
        ├── KitchenView.jsx, BatchSummary.jsx, OrderCard.jsx
        ├── MenuManager.jsx, MenuItemEditor.jsx       # Kitchen menu CRUD
        ├── ShareModal.jsx, Modal.jsx, ConfirmModal.jsx, Toast.jsx
        └── Bi.jsx, SectionCard.jsx                   # Trilingual label, card layout
```

To move to Supabase or another backend, re-implement the exported functions in `src/services/orderService.js`. No other file touches the database.

---

## Data model

### Firestore collections

**`orders/{date}_{session}_{nameKey}`** holds one document per person (or guest) per session, for example `orders/2026-12-15_morning_kasun perera`.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Same as the document id |
| `name` | string | Display name, e.g. `Kasun Perera` or `Mr. Jayasinghe (Guest of Kasun Perera)` |
| `nameKey` | string | Normalised name: lowercase, single spaces, `/` → `-` |
| `date` | string | Local `YYYY-MM-DD` |
| `session` | string | `morning` or `afternoon` |
| `drink`, `sugar`, `snack` | string | Menu item ids (`sugar` may be `''`; `snack` is `none` for "just tea") |
| `extras` | string[] | Quick-preference ids (max 10) |
| `note` | string | Max 120 characters |
| `guestOf`, `guestName` | string | Set for guest orders |
| `status` | string | `pending` or `served` |
| `servedAt`, `createdAt`, `updatedAt` | number | Epoch milliseconds |
| `snap` | map | Snapshot of item names/icons at order time, so old orders still read correctly after the kitchen renames or deletes a menu item |

**`sessions/{date}_{session}`** stores the tea-ready signal: `{ date, session, readyAt, readyCount }`.

**`config/menu`** is a single document with the whole menu: `{ version, drinks[], sugars[], extras[], snacks[], updatedAt }`. Each item has `{ id, en, si, ta, active }`, plus `icon`/`tone` for drinks, `icon` for snacks and `level` (0–3) for sugars. If it doesn't exist yet, the built-in default menu is used.

### localStorage keys

| Key | Purpose |
| --- | --- |
| `officemate.orders.v1` | Orders (the store in local mode, a cache in Firebase mode). Older v1/v2 orders are migrated automatically. |
| `officemate.names.v1` | Recent names on this device (max 12) |
| `officemate.lang.v1` | Display language: `en`, `si`, `ta` or `all` |
| `officemate.menu.v1` | Menu (store in local mode, cache in Firebase mode) |
| `officemate.meta.v1` | Tea-ready flags in local mode |
| `officemate.readySeen.v1` | Last tea-ready banner dismissed on this device |

### How `firestore.rules` protects the data

- **Signed-in only.** Every device signs in with Firebase *Anonymous Auth*, so random HTTP clients without a Firebase session can't read or write.
- **Shape validation.** Orders must have exactly the expected fields and types, valid ids, a known session, a `YYYY-MM-DD` date, max 10 extras and a note of at most 120 characters.
- **One order per person.** The document id *must* equal `{date}_{session}_{nameKey}`, so a second order for the same person can only overwrite the first.
- **New orders start pending.** You can't create an order that is already `served`.
- **Served orders are locked.** Updates are allowed only while `status == 'pending'`, **or** when the change touches nothing but `status` and `servedAt` (the kitchen's Mark Served / Undo). A customer's save always writes a new `updatedAt`, so it can never pass as an Undo.
- **Menu.** `config/menu` must have the expected keys and list sizes (≤ 50 items each) and can't be deleted. No other `config` documents are allowed.

> **Security note.** Everyone signs in anonymously, so the rules can't tell staff from the kitchen. They stop malformed data and tampering with served orders, but anyone with the app link can still delete orders or edit the menu. That's fine for a trusted office network. For stricter control, add real sign-in for kitchen staff and check it in the rules.

---

## Getting started

### 1. Clone and install

Requires **Node.js 20.19+ or 22.12+** (what Vite 8 needs).

```bash
git clone https://github.com/<your-username>/OfficeMate.git
cd OfficeMate
npm install
```

### 2. Run in Local Mode (no setup needed)

```bash
npm run dev       # http://localhost:5173 (this computer only)
npm run dev:lan   # also reachable from phones on the office Wi-Fi, e.g. http://192.168.1.20:5173
```

Without a `.env`, the app runs in **local mode**: everything works, but orders are stored only in that browser. Open `http://localhost:5173/#kitchen` for the kitchen board.

### 3. Connect Firebase Firestore (shared, real-time)

1. **Create a project** at <https://console.firebase.google.com>. The free *Spark* plan is plenty.
2. **Create the database.** Go to *Build → Firestore Database → Create database*, choose a nearby location (e.g. `asia-south1`, Mumbai) and start in **production mode**.
3. **Enable Anonymous sign-in.** Go to *Build → Authentication → Get started → Sign-in method → Anonymous → Enable*.
4. **Register a web app.** Go to *Project settings → General → Your apps → Web (`</>`)*, then copy the `firebaseConfig` values.
5. **Configure `.env`:**
   ```bash
   cp .env.example .env
   ```
   Then fill in the values from step 4:
   ```ini
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
   `.env` is git-ignored. Firebase web config values identify your project rather than grant access (the rules do that), but keep them out of the repo anyway.
6. **Publish the security rules**, either by pasting `firestore.rules` into *Firestore → Rules → Publish*, or with the CLI:
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project your-project-id
   ```
7. Restart `npm run dev`. The header pill turns green (**Live**), and orders now sync across every device.

### 4. Deploy for 24/7 office access

Build once, then host the static `dist/` folder anywhere.

```bash
npm run build      # outputs dist/
npm run preview    # optional: test the production build locally
```

**Option A: Firebase Hosting** (same project as your database)

```bash
npx firebase-tools deploy --only hosting,firestore:rules --project your-project-id
```

Your app is then live at `https://your-project-id.web.app`. `firebase.json` already points Hosting at `dist/`.

**Option B: Vercel**

1. Push the repo to GitHub, then *Add New → Project* in Vercel and import it. Vercel detects Vite automatically (build `npm run build`, output `dist`).
2. Under *Settings → Environment Variables*, add the six `VITE_FIREBASE_*` values from your `.env`, then redeploy.
3. In Firebase, add your Vercel domain under *Authentication → Settings → Authorized domains*.

After deploying, open **Share** in the app header, print the QR code and stick it in the pantry.

---

## Testing

```bash
npm test            # 16 logic tests: name matching, order ids, batch maths, menu fallbacks, Sri Lanka time
npm run test:rules  # 7 security-rules tests in the Firestore emulator (needs Java 21+)
```

`test:rules` runs against the local emulator with the demo project `demo-teamate` and never touches a real Firebase project. On some Windows machines Java can't start the emulator (*"Unable to establish loopback connection"*). If that happens, point Java at a short temporary folder first:

```powershell
$env:JAVA_TOOL_OPTIONS = "-Djdk.net.unixdomain.tmpdir=$PWD\.jt"; mkdir .jt -Force; npm run test:rules
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on `localhost:5173` |
| `npm run dev:lan` | Dev server reachable from your LAN |
| `npm run build` | Production build into `dist/` |
| `npm run preview` / `preview:lan` | Serve the production build |
| `npm test` | Logic tests |
| `npm run test:rules` | Firestore security-rules tests (emulator) |

## Translations

All UI strings live in `src/lib/constants.js` (and default menu names in `src/lib/menu.js`) as `{ en, si, ta }` objects. Strings that would benefit from a native speaker's review are marked `// TODO(si)` or `// TODO(ta)`. Pull requests welcome.

## Roadmap ideas

- Kitchen sign-in (separate staff and kitchen roles in the rules)
- Daily and monthly consumption reports
- More OfficeMate modules: lunch orders, meeting-room booking, visitor log
