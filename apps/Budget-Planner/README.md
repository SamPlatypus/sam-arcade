# Budget Planner

An offline-first mobile budget planner. Log income and expenses, give categories a monthly budget, track a savings goal and watch your remaining balance update live.

It's an installable Progressive Web App (PWA). Add it to your home screen on iPhone or Android and it opens full screen like a native app. It works with no connection and keeps all data on the device. There are no accounts, servers, trackers or dependencies.

## Features

**Home**
- A live **remaining balance**: income minus expenses minus money set aside, counted up as it changes.
- A daily allowance ("about $243 a day for the 10 days left") and the share of income already used.
- Quick-add buttons for expenses, income and savings.
- Alerts when a category is close to or over its budget.
- A savings goal summary, top spending categories and recent activity.
- A month switcher to browse any past month or plan ahead.

**Transactions**
- A bottom-sheet form with Expense / Income / Savings modes and a large amount field.
- Category tiles, quick date chips and an optional note.
- Before you save, a **live impact preview** shows what's left this month, the category budget after this entry and the goal % after a contribution.
- **Edit** (tap a row), **delete** (swipe left, or the trash button) with **Undo**, **duplicate**, and **Save & new** for entering several in a row.
- Smart defaults: the category you use most is preselected, and new entries land in the month you're viewing.

**Activity**
- Transactions grouped by day, with a running net per day.
- Search across notes, categories and amounts.
- Filters by type, by category, and by month or all time.

**Insights**
- **Spending by category**: a ranked bar chart (or income by source) with share %. The total is compared with last month.
- Tap any category for a detail sheet: total, share, change vs last month, budget meter and its transactions.
- **Budgets**: planned vs spent vs left, with a meter per category. Meters turn amber at 85% and red when over, always with an icon and a label as well as color.
- **Income vs expenses**: a six-month column chart with tap/hover tooltips and a "Show as table" view.

**Savings goal**
- A progress ring, amount left, target date, required monthly saving and your actual 3-month pace.
- A projected finish date with an on-track / behind status.
- A saved-per-month chart and the full contribution history.
- Saving moves money out of your spendable balance into the goal.

**Settings**
- Currency (34 currencies, formatted for your locale) and Auto / Light / Dark theme.
- Optional carry-over of last month's leftover or overspend.
- Manage categories: name, emoji, color and monthly budget. Deleting a category moves its transactions to "Other".
- Back up to JSON, restore from a backup (validated, with a confirmation step) and export transactions to CSV for Excel, Numbers or Sheets.
- Load six months of sample data, or erase everything.

**Mobile-app details**
- A bottom tab bar with a centre add button.
- Bottom sheets that stack and can be dragged down to close. The Android / browser back gesture closes the top sheet.
- Safe-area aware (notches, home indicator) and light haptic feedback on supported phones.
- Home-screen shortcuts for "Add expense" and "Add income" on Android.
- Asks the browser to make storage persistent, so the OS is less likely to clear your data.
- Shows "update available" when a new version is deployed.
- Keyboard friendly on desktop: `N` adds, `←`/`→` change month, `/` searches, `Esc` closes.

## Run it

Requires Node 18 or newer. Nothing to install.

```bash
npm start          # serves the app at http://localhost:5173
npm test           # unit tests for the money, date and budget logic
```

To try it on your phone, open the "on your network" address that `npm start` prints. Offline mode and install need **HTTPS** (or `localhost`), so for real use, host it as described below.

### Install on a phone

1. Host the folder on any static HTTPS host (see below) and open the URL on your phone.
2. **iPhone (Safari):** tap Share, then **Add to Home Screen**.
   **Android (Chrome):** tap **Install app** when prompted, or use ⋮ → **Install app**.
3. Open it once while online. From then on it works fully offline.

### Host it (free)

It's plain static files, so any static host works:

- **GitHub Pages:** in the repo, go to Settings → Pages → *Deploy from a branch*, pick the branch and `/ (root)`.
- **Netlify / Cloudflare Pages / Vercel:** point them at the repo. There is no build command, and the publish directory is the root.

When you change any file, bump `VERSION` in `sw.js` so installed copies pick up the update.

## Tests

- `npm test` runs the unit tests (`tests/model.test.js`, Node's built-in runner). They cover amount parsing and rounding, balances, carry-over, category breakdowns, budget states, trends, goal pace and projection, search, import validation and repair, CSV escaping, and sample-data sanity.
- `tests/e2e.smoke.cjs` drives the real app in a phone-sized Chromium. It adds, edits, deletes and undoes transactions, creates a goal, sets budgets, uses search, filters and the back gesture, exports a backup, reloads, and then runs offline. It needs Playwright (`npm i -D playwright`). Start the app with `npm start`, then run `node tests/e2e.smoke.cjs`.

## How it's built

There's no framework and no build step: native ES modules, one stylesheet and a service worker.

```
index.html            app shell + tab bar
manifest.webmanifest  install metadata, icons, shortcuts
sw.js                 precaches every file; cache-first, versioned
css/app.css           design tokens (light + dark), components, sheets, motion
js/
  app.js              routing, rendering, global actions, theme, boot
  store.js            state + localStorage persistence, cross-tab sync, undo
  model.js            pure logic: validation/migration, balances, budgets, goal maths
  money.js / dates.js amount parsing & formatting (integer cents), local-date helpers
  forms.js            transaction / category / goal / budget sheets, pickers, detail
  charts.js           SVG column chart with tooltips, progress ring, meters
  components.js, ui.js, swipe.js, pwa.js, sample.js, context.js
  views/              home, activity, insights, goal, settings
```

Design notes:
- **Money is stored as integer cents.** Floating-point drift can't creep into the totals.
- **Dates are local calendar days** (`YYYY-MM-DD`), so entries never shift when you travel across time zones.
- **Every number is derived** from the transaction list. Nothing is double-booked, and edits ripple everywhere instantly.
- **All user text is escaped** by the template helper. Imported backups are validated and repaired: bad rows are skipped and unknown categories fall back to "Other". CSV export neutralises spreadsheet formulas.
- **Chart colors** come from a colorblind-checked categorical palette, with separate light and dark steps. Values are always printed in text as well as shown by color, and status always carries an icon and a label.
- **Accessibility:** semantic buttons and landmarks, labelled controls and meters, focus-trapped dialogs, visible focus rings, high-contrast text, and support for `prefers-reduced-motion` and forced colors.

## Your data

Everything is stored in your browser's local storage on that device. Nothing is sent anywhere. Use **Settings → Back up data** now and then. Clearing site data, or uninstalling the app on some platforms, removes it.
