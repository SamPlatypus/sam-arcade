# TerraBot

TerraBot is an offline permaculture Q&A. It answers from the notes of the Understory course: the ethics, Holmgren's twelve principles, and the 72-hour PDC topics. It's a standalone copy of the Ask screen from the Understory app.

The whole app is one file, `index.html`: the interface, the search, and all the notes. Nothing you type leaves the browser. On the web it installs as an app and keeps working offline.

## Use it

- **On your computer:** open `index.html` in any browser. Install and offline caching need the web version below.
- **On the web:** every push to `main` builds the site and publishes it to GitHub Pages at `https://<your-user>.github.io/<this-repo>/`.

`?topic=m01` through `?topic=m12` on the address opens the chat on that module's principle.

## Install it as an app

- **Chrome, Edge, Android:** an **Install** button appears beside "Browse topics". The browser's own install icon in the address bar works too.
- **iPhone and iPad:** Safari has no install button, so the page shows a tip instead: tap Share, then **Add to Home Screen**.

Once installed, TerraBot opens in its own window and works with no connection.

## Set up GitHub Pages (once)

1. In this repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Re-run the latest **Deploy to GitHub Pages** workflow from the **Actions** tab, or push any commit to `main`.

GitHub Pages works on public repositories on every plan. A private repository needs a paid GitHub plan (Pro, Team or Enterprise).

## How it's built

| File | What it is |
|---|---|
| `index.html` | The app, with the notes embedded |
| `manifest.webmanifest`, `icons/`, `favicon.svg` | The name, colours and icons used when installed |
| `scripts/sw-template.js` | The offline service worker, before the build fills in its file list |
| `scripts/build-pages.mjs` | Copies the site into `_site/` and writes `sw.js` with a version that changes on every deploy |
| `.github/workflows/deploy-pages.yml` | Runs the build and publishes `_site/` to GitHub Pages |

To build locally: `node scripts/build-pages.mjs`, then serve `_site/` with any static file server.

After a deploy, an installed copy picks up the new version the next time it's opened online.

## Update the notes

The notes are copied from `src/lib/terrabot.ts` in the Understory app. After the notes change there, refresh the copy here and push:

```sh
node --experimental-strip-types scripts/sync-notes.mjs ../understory-permaculture
```

The argument is the path to an Understory checkout. This needs Node 22.6 or later.
