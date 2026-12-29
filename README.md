<div align="center">

# ☕ TeaMate

**The office pantry, sorted. Every department orders in seconds; every tea maker sees exactly what to brew.**

*TeaMate is the first module of **OfficeMate**, a small suite of everyday office utilities.*

English · සිංහල · தமிழ்

### 🌐 Live app: **[tea-mate-1dac5.web.app](https://tea-mate-1dac5.web.app)**

[![Tests](https://github.com/PulasthiTharaka/TeaMate-Office-Tea-Counting-System/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PulasthiTharaka/TeaMate-Office-Tea-Counting-System/actions/workflows/tests.yml)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_+_Firestore-ffca28?logo=firebase&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-no_TypeScript-f7df1e?logo=javascript&logoColor=black)

</div>

---

## The problem

Twice a day, the office tea maker walks from desk to desk asking who wants what. *Milk tea or plain? Sugar? Two coffees for the visitors?* Orders get forgotten, departments get mixed up, and nobody knows when the tea is ready.

**TeaMate fixes this for the whole building.** Each department gets its own invite QR code. Staff sign up once, the admin approves them, and they order from their phones in English, Sinhala or Tamil, several items at a time, with quantities. Each department's tea makers get a live board that says exactly what to make (*"14× Milk Tea · Normal Sugar"*), tick orders off as they're served, and ring a chime on every device in the department when tea is ready. The admin sees consumption across every department.

## Screenshots

*Captured from TeaMate v4.5 with sample data for a Sri Lankan office (local mode).*

| Sign in / sign up (trilingual, **All** mode) | Super Admin: multi-department overview |
| :---: | :---: |
| <img src="docs/screenshots/auth-signin.png" alt="Sign In and Sign Up screen with the EN, Sinhala, Tamil and All language switcher" width="420"> | <img src="docs/screenshots/admin-dashboard.png" alt="Admin 7-day overview: cups, orders, snacks, people, pending and Received tiles, ranked bars per department, most popular drinks and snacks, and recent orders with search, department, status, type and date filters and the average serve time" width="420"> |

| Staff: the Order tab starts at the menu, with a one-line summary | Tea Maker: kitchen board with search & filters, per-group Mark Served / Undo |
| :---: | :---: |
| <img src="docs/screenshots/staff-order-screen.png" alt="Staff Order tab: a one-line summary (1 Pending, 1 Ready to Confirm, View in My History), then the drink and snack menu and a tray holding items for me and for a guest; the My History tab shows a red badge" width="420"> | <img src="docs/screenshots/kitchen-board.png" alt="Kitchen board: search and status and type filters with a result count, each group with its Ordered, Served and Confirmed times and durations, Total 8 cups, 4 Staff, 4 Guests; person cards with a Mark Served or Undo button per group, Served awaiting confirmation and Received by employee badges, and Serve All" width="420"> |

| Super Admin: Users (employees, tea makers, requests) | Staff: My History, the home for placed orders, with search & filters |
| :---: | :---: |
| <img src="docs/screenshots/admin-users.png" alt="Users tab: pending Tea Maker request with Approve and Reject, search and role, department and status filters, employees and tea makers with Edit, Disable or Re-enable and Remove" width="420"> | <img src="docs/screenshots/order-history.png" alt="My History with search, status, type and date filters; today pinned first with My Order (Ordered, Served 6 min, Confirmed, Total 6 min), guest Kamal awaiting Confirm Received and guest Mr. Silva pending with Edit and Cancel; earlier days grouped by date and session, each group with their own Received, awaiting confirmation or Pending badges, Confirm Received and Reorder same" width="420"> |

| Tea Maker: menu & items manager | Super Admin: departments & invite QR codes |
| :---: | :---: |
| <img src="docs/screenshots/menu-manager.png" alt="Menu and items manager with drinks, sugar levels, quick preferences and snacks, in-stock toggles, reorder, edit and delete" width="420"> | <img src="docs/screenshots/admin-departments.png" alt="Department cards with ?dept= invite codes, member counts, assigned tea makers, sign-up toggle and QR, edit and delete buttons" width="420"> |

| Mobile (375px, no horizontal overflow) |
| :---: |
| <img src="docs/screenshots/mobile-view.png" alt="Staff order screen on a 375px-wide phone with no horizontal overflow" width="220"> |

---

## Roles

| | **Super Admin** | **Tea Maker** | **Staff** |
| --- | --- | --- | --- |
| How they get an account | First-run *Set up TeaMate* screen | Created by the admin, or a sign-up request the admin approves | Sign up via a department link / QR and wait for the admin's approval, or created by the admin |
| Departments | All | The ones the admin assigns (one or more; switch in the header) | Exactly one |
| Order tea (self and guests) | – | – | ✅ |
| Edit / cancel own **pending** orders | – | – | ✅ |
| **Confirm Received** on own served orders | – | – | ✅ |
| Live kitchen board, Mark Served / Undo, delete | ✅ (via rules) | ✅ their departments | – |
| Notify Tea Ready 🔔, Reset Session | ✅ (via rules) | ✅ their departments | – |
| Menu & items CRUD | ✅ (via rules) | ✅ per department | – |
| History | Every department (Overview) | Department history (30 days) | My History + *Reorder same* |
| Departments, users (add / edit / disable / approve), statistics | ✅ | – | – |

Every permission in this table is enforced by `firestore.rules`, not just hidden in the UI.

## Features

### Staff: order tea
- **Sign up with a department link.** Scan the department's QR code (`?dept=it-dept`). The department is pre-selected, so you only pick a username, your full name and a password. The admin approves the account before the first sign-in. Sessions persist across reloads; **Sign Out** is in the header.
- **Multi-item orders with quantities.** Tap a drink, choose the sugar level and quick preferences (*Extra Ginger, Strong, Less Milk*), set the quantity with the `− 1 +` stepper (1–10) and **Add to order**. Snacks work the same. One order can hold *1× Milk Tea (Less Sugar) + 1× Coffee (No Sugar) + 2× Wade*. Identical lines merge automatically.
- **A clean Order tab.** The Order tab opens straight at the menu. Orders you've placed today don't stack on top of it any more; one line sums them up (*2 Pending · 1 Ready to Confirm*) with **View in My History →**.
- **Edit until served.** While the tea maker hasn't served it, change quantities, add or remove items, or cancel (from My History). Adding more items later in the session adds them to your pending order.
- **Served = locked.** Once served, the order can't be changed or cancelled (in the UI, the service layer and the security rules). You can still send a new order in the same session.
- **Your order and your guests', kept apart.** Switch to *Order for a Guest* (name optional, e.g. *Kamal*, *Mr. Silva*, *Client*) before adding a drink or snack; every item remembers who it is for. Send *1× Milk Tea* for you plus drinks for several guests in one go: your items show under **My Order (Kasun Perera)** with no Guest badge, and each guest gets their own block, *[Guest] Kamal (by Kasun Perera)*. Each of these groups is its own order, so it is served, confirmed, edited or cancelled on its own: your tea can be served and confirmed while Kamal's coffee is still pending (and still editable).
- **Confirm Received, per group.** When the tea maker marks a group served (yours, or a guest's), that group gets its own **Confirm Received / මට ලැබුණා / பெற்றுக்கொண்டேன்** button in My History, and the My History tab shows a red badge while anything from today is waiting. Tap it and the group shows **Received ✓ 10:42**, on your screen and the kitchen's; the other groups keep their own status.
- **My History: one home for every placed order.** Today's groups are pinned first (My Order, then each guest) with **Edit / Cancel** while pending, **Confirm Received** once served and **Received ✓** after. Earlier orders follow, grouped by date and session, with exact items, quantities, sugar levels, snacks, guests and status. **Reorder same** copies a past favourite into today's tray (items no longer on the menu are skipped).
- **Order timeline.** Every group shows when it was placed, served and confirmed, and how long each step took: *Ordered 9:50 · Served 10:00 (10 min) · Confirmed 10:04 (4 min) · Total: 14 min*. Steps appear as the order moves on, and *Undo* removes them again. Orders without a time (older versions) just show what they have.
- **Search & filters.** Search by item, guest or note; filter by status (*Pending / Served, awaiting confirmation / Received ✓*), type (*Personal / Guest*) and date (*Today / Last 7 days / Last 30 days / All time*, or **Custom dates** with **From / To** pickers: one day, a range, or open-ended "from" or "to"; dates are local calendar days, so an order at 11:55 PM stays on its own day). The bar shows *Showing 4 of 12 orders* and a **Clear filters** button.
- **Live status and Tea is ready.** *Pending → Ready — come collect → Served · awaiting confirmation → Received ✓*, plus a banner and chime when the tea maker taps 🔔.

### Tea makers: the kitchen board
- **Batch summary with real quantities.** Pending items are summed by drink + sugar level across every order: *"14× Milk Tea · Normal Sugar · 6× Extra Ginger"*, with drink totals, snack totals and the total cups to make, split into staff and guests (*Total: 6 cups · 1 Staff · 5 Guests*).
- **One card per person, one button per group.** The person's own order and each guest's order are separate, badged groups, each with its own *Mark Served* / *Undo* and two-tap delete, plus **Serve All** when several groups are ready together. **Search** by employee, guest or drink and filter by status (*To serve / Served, awaiting confirmation / Received ✓*) and type (*Staff / Guest*); filters apply per group. A served group shows **Served · awaiting confirmation** until the employee confirms it, then **Received by employee ✓** with the time. *Undo* on one group puts only that group back to pending and clears its confirmation. The batch summary counts only groups still pending. Each group shows its timeline too (*Ordered 0:14 · Served 0:26 (11 min)*), so the kitchen sees what has waited longest.
- **🔔 Notify Tea Ready** (banner + chime on every open device in the department) and **Reset Session**.
- **Menu & Items per department.** Drinks, sugar levels, quick preferences and snacks: add, edit, delete, reorder, trilingual names, icons and colours, In stock / Out of stock. Each department has its own menu.
- **Department history** for the last 30 days, with the same search and filters plus a date range (presets or custom From / To) and the **average serve time** of the orders shown (*Avg serve: 6 min*), and a department switcher for tea makers who serve several departments.

### Admin: departments, people and statistics
- **Overview dashboard.** Today / 7 days / 30 days, all departments or one: cups, orders, snacks, people and pending orders, then ranked bars per department, most popular drinks and snacks, and the recent order log (30 days, every department) with search by employee, guest, department, tea maker or drink, and filters by department, status, type and date (presets or custom From / To), plus the **average serve time** (placed → served) of the orders shown.
- **Departments.** Create, rename (trilingual), close for sign-up, or delete (removes its menu, orders and history). Each has a code, an invite link and a printable **QR code**.
- **Users** (*පරිශීලකයින් / பயனர்கள்*). One list of every account, with search and filters by **role**, **department** and **status** (*Active / Disabled / Pending approval*):
  - **Add user:** create an **Employee** (one department) or a **Tea Maker** (one or more departments) with a username and password. The admin stays signed in (a second, in-memory Firebase Auth instance creates the account).
  - **Edit:** display name, department(s) and **role** (Employee ↔ Tea Maker). Order history is kept, because orders belong to the account, not the role.
  - **Disable / Re-enable:** *Disable* sets `active: false` and stamps `disabledAt`. The person is signed out at once on every open device, can't sign in again (*"Account disabled by Admin"*), and the security rules refuse all of their reads and writes. *Re-enable* restores everything.
  - **Remove:** deletes the TeaMate profile (see the note under the rules below).
- **Sign-up approvals.** Every self sign-up, as staff or (with **Request Tea Maker access** ticked) as a tea maker, creates an account that is **disabled and pending** (`active: false`, `approvalStatus: "pending"`), so it can't do anything yet. The Users tab shows a badge and a **Pending sign-up requests** card. **Approve** lets you confirm the role and departments and activates the account; **Reject** keeps it blocked (it can still be approved later).

### Everywhere
- **Trilingual UI.** `EN | සිං | தமிழ் | All` on every screen, including sign-in. A single language shows English as a subtitle; **All** shows English with Sinhala and Tamil beneath.
- **Automatic sessions.** **Morning Tea** before 1:00 PM and **Evening Tea** from 1:00 PM, using local time (Sri Lanka, UTC+5:30). Dates are built from local date parts, never `toISOString()`.
- **Works with or without a backend.** Firebase mode syncs live across devices with an offline cache. Local mode (no Firebase config) keeps everything in that browser, which is ideal for a demo.
- **Responsive.** Tested at 375px phones and 1280px desktops in all four language modes.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | **React 19** (function components and hooks), **plain JavaScript** (no TypeScript) |
| Build / dev server | **Vite 8** |
| Styling | **Tailwind CSS v4** via `@tailwindcss/vite` (`@import "tailwindcss"`, no `tailwind.config.js`) |
| Icons | **lucide-react** |
| Backend (optional) | **Firebase**: Authentication (Email/Password, used for usernames) + Cloud Firestore |
| QR codes | `qrcode` |
| Sound | Web Audio API (generated chime, no audio files) |
| Tests | Node's built-in test runner; Firebase Emulator (Auth + Firestore) for security rules |

## Project structure

```
OfficeMate/
├── firebase.json               # Firestore rules, Hosting (dist/) and emulator config
├── firestore.rules             # Roles, department isolation and data validation
├── .env.example                # Firebase web config + admin username template (copy to .env)
├── tests/
│   ├── logic.test.js           # Tray/quantities, batch sums, history, reorder, stats, users, time
│   └── firestore.rules.test.js # Rules tests: setup, roles, departments, orders, lock, isolation
└── src/
    ├── App.jsx                 # Auth gate and role routing (Admin / Tea Maker / Staff)
    ├── services/               # THE ONLY code that talks to a backend (Firebase or localStorage)
    │   ├── backend.js          #   Firebase init, connection status, local store
    │   ├── authService.js      #   setup, sign in/up/out, tea maker accounts, users
    │   ├── deptService.js      #   departments and per-department menus
    │   └── orderService.js     #   orders, board/history subscriptions, served, reset, tea ready
    ├── hooks/useData.js        # Live subscriptions as React hooks
    ├── lib/
    │   ├── orders.js           # Order bundles, tray merging, batch summary, history, statistics
    │   ├── filters.js          # Search & filters for order lists (status, type, date, department, text)
    │   ├── timeline.js         # Placed / served / confirmed times, durations, average serve time
    │   ├── users.js            # Usernames, roles, profiles, departments, invite links
    │   ├── menu.js             # Default menu, icons, menu normalisation
    │   ├── constants.js        # Sessions, limits, colours and every UI string in en/si/ta
    │   ├── i18n.js, time.js, storage.js, chime.js
    └── components/
        ├── AuthScreen.jsx                     # Sign in / sign up / first-run admin setup
        ├── StaffView.jsx, HistoryList.jsx     # Ordering tray, My History, Reorder same
        ├── KitchenView.jsx, BatchSummary.jsx, OrderCard.jsx, MenuManager.jsx, MenuItemEditor.jsx
        ├── AdminView.jsx                      # Overview, Departments, Tea Makers, People
        ├── OrderFilters.jsx                   # Filter state, filter selects, filtered history list
        ├── Header.jsx, ShareModal.jsx, OrderItems.jsx, ui.jsx, Bi.jsx, …
```

---

## Data model

### Firestore

| Path | Contents |
| --- | --- |
| `config/setup` | `{ adminUid, createdAt }`, written once by the first-run setup. Readable by anyone (so the app knows whether to show setup). |
| `users/{uid}` | `{ uid, username, displayName, role: admin \| teamaker \| staff, departmentIds[], active, disabledAt, approvalStatus: none \| pending \| approved \| rejected, createdAt, updatedAt }` |
| `departments/{deptId}` | `{ id, name: { en, si, ta }, active, createdAt, updatedAt }`. `deptId` is the code used in `?dept=`. Readable by anyone (the sign-up form lists them). |
| `departments/{deptId}/menu/current` | `{ drinks[], sugars[], extras[], snacks[], updatedAt }`, that department's menu |
| `departments/{deptId}/sessions/{date}_{session}` | `{ date, session, readyAt, readyCount }`, the *Tea is ready* signal |
| `departments/{deptId}/orders/{date}_{session}_{uid}_{random}` | One order: one person's items for one group (themself, or one guest) in one session (see below) |

An **order** (since v4.3 one per group, so each group has its own status and receipt; v4.2 orders that bundle several groups still read and display correctly):

| Field | Type | Notes |
| --- | --- | --- |
| `id`, `dept`, `uid` | string | Document id, department, who placed it |
| `userName` | string | Their display name |
| `guestName` | string | Always empty since v4.2 (older orders: the guest the whole order was for; the app moves it onto the items) |
| `date`, `session` | string | Local `YYYY-MM-DD`; `morning` or `evening` |
| `items` | list (1–20) | `{ kind: drink \| snack, id, qty (1–10), sugar, extras[], isGuest, guestName, snap }`. `isGuest`/`guestName` say who the item is for. `snap` keeps names/icons so old orders read correctly after menu changes. |
| `note` | string | Max 120 characters |
| `status` | string | `pending` or `served` |
| `servedAt`, `createdAt`, `updatedAt` | number | Epoch milliseconds |
| `servedBy` | string | The tea maker (or admin) who marked it served; `null` while pending |
| `receivedAt`, `confirmedBy` | number, string | Set when the employee taps *Confirm Received* (served orders only); `null` otherwise |

**Usernames** are Firebase Authentication Email/Password accounts with the address `username@<project-id>.firebaseapp.com`. Nothing is ever emailed; it is just how Firebase stores a username + password.

### How `firestore.rules` protects the data

- **Profiles drive everything.** Each request reads the caller's `users/{uid}`. A missing profile, or one with `active == false` (disabled by the admin, or a sign-up awaiting approval), can do nothing but read its own profile: no orders (not even their own history), menus, boards or tea-ready flags.
- **Setup can happen once.** `config/setup` and the first admin profile are written together and only while no admin exists.
- **No self-promotion.** Self sign-up can only create a `staff` or `teamaker` profile that is **inactive and pending**, for one open department, with the username the account actually signs in with; nobody can approve or re-activate themselves. Only the admin creates accounts for others, approves requests, and switches roles (only between `staff` and `teamaker`). Usernames never change, nobody becomes admin this way, and the admin can't disable or delete themselves.
- **Department isolation.** Staff read their own orders only; tea makers read and manage only their assigned departments; menus and tea-ready flags are visible to department members.
- **Orders.** Created by the owner, in their own department, as `pending`, with a valid shape (1–20 items, known session, date format, id prefix `date_session_uid_`). The owner may edit or cancel only while pending (and can't move it to another day or session). Tea makers may change only `status`, `servedAt` and `servedBy` (= themself) (Mark Served / Undo, which may also clear the receipt), one group's order at a time, or delete. The owner of a **served** order may set only `receivedAt` and `confirmedBy` (= themself), once; items, quantities and status stay untouched. A pending order can never carry a receipt.
- **Everything else is closed**, including the TeaMate v3 collections (`orders`, `config/menu`, `kitchenDevices`).

> **Limits worth knowing.** The rules can't look inside the `items` list, so a hand-crafted request could store an odd item name in your own order (it can't touch anyone else's data). Removing an account deletes its TeaMate profile; the Firebase login stays in *Authentication → Users* until you delete it there (deleting other users needs the Admin SDK). Password resets also happen there.

---

## Getting started

### 1. Clone and install

Requires **Node.js 20.19+ or 22.12+** (what Vite 8 needs).

```bash
git clone https://github.com/PulasthiTharaka/TeaMate-Office-Tea-Counting-System.git
cd TeaMate-Office-Tea-Counting-System
npm install
```

### 2. Try it in Local Mode (no setup)

Create `.env.local` with just the admin you want:

```ini
VITE_ADMIN_USERNAME=admin
VITE_ADMIN_PASSWORD=admin123
```

```bash
npm run dev       # http://localhost:5173
```

With no Firebase values, TeaMate runs in **local mode**: everything is stored in this browser, and the admin above is created automatically. Sign in as `admin`, create a department and a tea maker, then open the department's invite link to sign up as staff, and approve the request as `admin` in the Users tab. (Without `VITE_ADMIN_PASSWORD` you get the setup screen instead.)

> Local mode is for demos: data stays in one browser, and the browser tabs share one signed-in account.
>
> Local mode starts with no orders. To start over without losing users, departments or menus, sign in as the admin and use **Clear all orders on this device** at the bottom of the Overview.

### 3. Connect Firebase (shared, real-time)

1. **Create a project** at <https://console.firebase.google.com>. The free *Spark* plan is plenty.
2. **Create the database.** *Build → Firestore Database → Create database*, pick a nearby location (e.g. `asia-south1`), start in **production mode**.
3. **Enable Email/Password sign-in.** *Build → Authentication → Sign-in method → Email/Password →* turn on the first switch (**Email/Password**) → **Save**. This is the only provider TeaMate v4 needs: **Google and Anonymous sign-in are not required** (v3's Anonymous sign-in can be switched off). Until it's enabled, account creation fails with *"Enable Email/Password sign-in"* (`PASSWORD_LOGIN_DISABLED`).
4. **Register a web app.** *Project settings → General → Your apps → Web (`</>`)*, then copy the `firebaseConfig` values.
5. **Configure `.env`:**
   ```bash
   cp .env.example .env
   ```
   ```ini
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_ADMIN_USERNAME=admin
   ```
   `.env` is git-ignored. **Do not put `VITE_ADMIN_PASSWORD` here**: every `VITE_*` value is compiled into the public JavaScript, so anyone could read it.
6. **Publish the security rules:**
   ```bash
   firebase login          # Windows PowerShell: firebase.cmd login
   npm run deploy:rules
   ```
   (Firebase CLI: `npm install -g firebase-tools`. If PowerShell says *running scripts is disabled*, use `firebase.cmd`; the npm scripts already work.)
7. **Create the Super Admin.** Run `npm run dev` (or open the deployed site) right away. The first visit shows **Set up TeaMate**; choose the admin's username, name and password. This screen disappears for good once an admin exists, so do it before sharing the link.
8. As admin: **Departments → Add department**, then **Tea Makers → Add Tea Maker** (assign departments), then print each department's **QR code** for its pantry.

If the header shows **Sync error**, hover it (or read the red banner) for the fix: usually Email/Password isn't enabled, the database doesn't exist, the rules aren't published, or the network blocks `firestore.googleapis.com` (some corporate proxies do).

### 4. Deploy (Firebase Hosting)

```bash
npm run deploy     # build + deploy Hosting and firestore.rules to the project in .firebaserc
```

`firebase.json` serves `dist/` as a single-page app (every path falls back to `index.html`; hashed assets are cached for a year, `index.html` is always revalidated). The build bakes in your local `.env`, so deploy from a machine that has it. Rules only: `npm run deploy:rules`.

On **Vercel** instead: import the repo, add the `VITE_FIREBASE_*` and `VITE_ADMIN_USERNAME` variables, and add the Vercel domain under *Authentication → Settings → Authorized domains*.

### Clearing test orders on Firebase

Orders live under each department (`departments/{deptId}/orders`), so clear them per department. This removes orders only: users, departments, menus and Auth accounts stay. Check the project id first.

```bash
firebase firestore:delete departments/it-dept/orders --recursive --project tea-mate-1dac5 --force
```

### Upgrading from TeaMate v3

v4 stores data per department, so v3's top-level `orders`, `config/menu`, `config/security` and `kitchenDevices` are no longer used (and the new rules close them). After setup, create your departments; you can delete the old collections in the Firebase Console. In local mode, the first department you create inherits v3's menu from that browser.

---

## Testing

```bash
npm test            # 26 logic tests: tray merging & quantities, guest items, per-group orders, search & filters, custom dates, order timeline, batch sums, receipts, reorder, history, stats, users & access, Sri Lanka time
npm run test:rules  # 14 security-rules tests (Auth + Firestore emulators, needs Java 21+): roles, isolation, approvals, disabling, Confirm Received, per-group serve/undo
```

GitHub Actions runs both test suites and a production build on every pull request and every push to `main`.

`test:rules` uses the demo project `demo-teamate` and never touches a real Firebase project. If Java can't start the emulator on Windows (*"Unable to establish loopback connection"*), point it at a short folder first:

```powershell
$env:JAVA_TOOL_OPTIONS = "-Djdk.net.unixdomain.tmpdir=$PWD\.jt"; mkdir .jt -Force; npm run test:rules
```

### Try the Firebase version locally (emulators)

Run the real Firebase code path (Authentication, Firestore, rules, live sync) without touching a real project:

1. Create `.env.emulator.local`:
   ```ini
   VITE_USE_EMULATORS=true
   VITE_FIREBASE_API_KEY=demo-key
   VITE_FIREBASE_AUTH_DOMAIN=demo-teamate.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=demo-teamate
   VITE_FIREBASE_APP_ID=demo-app
   ```
2. In one terminal: `npm run emulators` (needs Java 21+; the scripts pin `firebase-tools@15`, since v16 needs Java 25). In another: `npm run dev:emulator`.
3. Open `http://localhost:5173` for one user and `http://127.0.0.1:5173` for a second one (different origins keep separate sign-ins), e.g. a tea maker and a staff member side by side.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` / `dev:lan` | Dev server on `localhost:5173` / reachable from your LAN |
| `npm run build` | Production build into `dist/` |
| `npm run preview` / `preview:lan` | Serve the production build |
| `npm test` | Logic tests |
| `npm run test:rules` | Security-rules tests (emulators) |
| `npm run emulators` / `dev:emulator` | Local Auth + Firestore emulators / the app connected to them |
| `npm run deploy` | Build, then deploy Hosting + `firestore.rules` |
| `npm run deploy:rules` | Publish `firestore.rules` only |

## Translations

UI strings live in `src/lib/constants.js` (default menu names in `src/lib/menu.js`) as `{ en, si, ta }` objects. The v4 strings and others marked `// TODO(si)` / `// TODO(ta)` would benefit from a native speaker's review. Pull requests welcome.

## Roadmap ideas

- Password reset and account deletion through a Cloud Function (Admin SDK)
- Monthly consumption exports (CSV)
- More OfficeMate modules: lunch orders, meeting-room booking, visitor log

## Author

**Pulasthi Gunasekara** · [GitHub](https://github.com/PulasthiTharaka) · [Portfolio](https://portfolio-9b9f7.web.app)
