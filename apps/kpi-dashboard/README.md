# Studio KPIs: an offline revenue dashboard for solo app studios

A mobile-first dashboard for a one-person app studio. It answers the questions
you check every morning: *How much did I actually make? Is MRR growing? Are
people cancelling? Which app or store moved the number? Am I on pace for this
month's goal?*

It runs with no server, account or network. It ships with a realistic simulated
studio of five apps, so it works the moment you open it. You can swap in your own
numbers from a CSV export, and they never leave the device.

```
npm start         # http://localhost:4173  (any static server works)
npm test          # unit tests: dates, metrics, CSV, URL state
npm run build     # stamps the service worker + writes dist/studio-kpis.html
npm run smoke     # headless Chromium: phone + desktop, light + dark, offline
```

There are no dependencies: plain ES modules, SVG charts and Node ≥ 18 for the scripts.

## What's on the screen

| Section | What it shows |
|---|---|
| **Filters** | Date range (7/30/90 days, month/quarter/year to date, last month, 12 months, all time, custom), comparison (previous period, same period last year, off), interval (auto/daily/weekly/monthly), apps, platforms. The state lives in the URL, so a view can be bookmarked or shared. |
| **Net revenue** | The hero figure after store fees and refunds, its change vs the comparison, $/day, and a gross → net split bar. |
| **Monthly goal** | Month-to-date vs your goal, with a projection at the last 28 days' pace and the $/day still needed. |
| **KPI tiles** | Growth (MRR compound monthly growth), churn, MRR/ARR, subscribers, ARPU/LTV and profit after running costs and tax. Each has a sparkline and its change. |
| **What changed** | Plain-language notes computed from the numbers: biggest mover, churn shifts, the platform that churns fastest, best day and milestones in range. |
| **Revenue** | A stacked trend by app, platform or stream (net or gross), with the comparison line and milestone dots. Driver bars show what moved net revenue. |
| **Subscriptions** | MRR, MRR movements (new, expansion, churn and downgrades, net), active subscribers, churn rate (7-day trailing when daily) and the install → trial → paid funnel. |
| **Breakdown** | A sortable table by app, platform or stream: revenue, share, change, MRR, subscribers, churn, ARPU and a trend sparkline, with a totals row and CSV export. |

Every chart has hover tooltips on desktop, press-and-drag scrubbing on touch and
arrow-key navigation when focused. Each also has a table view.

## Offline and install

- A service worker precaches every file (cache-first). After the first visit the
  app loads with no connection; the header shows when you are offline.
- Install it from the browser menu ("Add to Home Screen" on iOS) or with the
  Install button in Settings. It then opens full-screen like a native app.
- `dist/studio-kpis.html` is the whole app in one file. Open it straight from
  disk, AirDrop it to a phone or attach it to a note. Imports are kept in
  IndexedDB; filters and settings in localStorage.

## Using your own data

Settings → Data → **Import CSV**. Download the template there, or build one
yourself. Use one row per day × app × platform × revenue stream:

| Column | Required | Notes |
|---|---|---|
| `date` | yes | `YYYY-MM-DD`. `DD/MM/YYYY` and `MM/DD/YYYY` are detected from the column. |
| `app` | yes | App name. |
| `gross` | yes | What customers paid. `$1,234.50`, `(12.00)` and `1.234,50` all parse. |
| `platform` | | App Store, Google Play, Web… |
| `stream` | | Subscriptions, In-app & one-time, Ads… |
| `fees` | | Store or payment fees. Leave blank to estimate them from the store-fee settings (15% small-business rate by default, Stripe 2.9% + 30¢). |
| `refunds`, `units` | | Positive numbers. |
| `installs`, `trials`, `trial_conversions` | | Funnel. |
| `new_subs`, `churned_subs`, `active_subs` | | Subscribers. `active_subs` is the end-of-day count. |
| `mrr`, `new_mrr`, `expansion_mrr`, `contraction_mrr`, `churned_mrr` | | MRR at end of day, plus movements. |

Common aliases are accepted: `revenue`, `commission`, `downloads`,
`cancellations` and others (see `COLUMN_SPEC` in `src/data/importer.js`).
Revenue-only files work. The subscription sections then explain what's missing
instead of showing zeros. Settings → Data → **Export** writes the current slice
in this same format, so a file can go out to a spreadsheet and back in. The
Breakdown card's CSV button exports the table as shown.

## How the metrics are calculated

- **Net revenue** = gross − store/payment fees − refunds.
- **Growth** = (MRR at end ÷ MRR at start)^(30.44 ÷ days) − 1. This is compound
  monthly growth, so ranges of different lengths compare fairly.
- **Churn** = subscribers lost ÷ average active subscribers × 30.44 ÷ days. MRR
  churn uses lost MRR (cancellations + downgrades) ÷ average MRR.
- **MRR** counts annual plans at price ÷ 12, before store fees. **ARR** = MRR × 12.
- **ARPU** = MRR ÷ active subscribers. **LTV** ≈ ARPU × (net ÷ gross
  subscription revenue) ÷ monthly churn.
- **Profit** = net revenue − running costs (Settings, spread per day). "Keep"
  sets aside your tax rate on positive profit.
- **Comparison.** "Previous period" is the same number of days just before.
  Ranges that start on the 1st compare whole calendar months instead (Dec 1–8 vs
  Nov 1–8, all of February vs all of January).
- **Partial weeks/months** at the range edges are faded, or dashed on rate
  lines, and tooltips state how many days they cover.

The same definitions are in the app under *How metrics are calculated*.

## The sample studio

"Northlight Studio" is simulated on the device by a seeded generator
(`src/data/sample.js`), so the history is identical on every load and grows by
a day each day. It models installs → trials → paid conversion, monthly churn,
annual renewals, a price rise, a web-checkout launch, seasonal apps, ad eCPM
swings and an outage. It covers five apps: a budgeting app, a focus timer with a
lifetime unlock, a surf-forecast app with summer peaks, an ad-supported puzzle
game and a paid developer tool. Every figure is fictional.

## Project layout

```
index.html, manifest.webmanifest, sw.js, icons/
src/
  main.js            boot, state ↔ URL, layout, render loop
  view.js            builds one view model per render from data + filters
  state.js           URL hash ⇄ filter state
  metrics/engine.js  aggregation, KPIs, breakdown, goal, insights
  data/              dataset (columnar typed arrays), sample generator,
                     CSV importer/exporter, settings, storage
  charts/            SVG columns, lines, driver bars, sparklines, tooltip,
                     shared scrub controller (mouse, touch, keyboard)
  ui/                filter bar, overview, revenue, subscriptions,
                     breakdown, sheets, settings
  lib/               dates, formatting, CSV, seeded RNG
scripts/             build, static server, icon generator, smoke test
tests/               node:test unit tests
```
