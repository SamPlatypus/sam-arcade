# Eon Deep-Time Globe

A tiny HTML globe game wrapped as an installable Progressive Web App (PWA).
The game itself is unchanged in `index.html`; the wrapper adds:

- `manifest.webmanifest`: app name, colors and icons so browsers offer "Install" / "Add to Home Screen"
- `sw.js`: a service worker that caches everything so the game plays offline after the first visit
- `icons/`: app icons (SVG source plus PNGs at 180, 192 and 512 px)

## Play locally

Service workers need `http://` (not `file://`), so serve the folder:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works for playing, just without install/offline support.

## Install it

Host it over HTTPS (the included GitHub Pages workflow does this; enable it under
**Settings → Pages → Source: GitHub Actions**, then push to `main`). Then:

- **Chrome / Edge (desktop or Android):** click the install icon in the address bar, or menu → *Install app*.
- **iPhone / iPad (Safari):** Share → *Add to Home Screen*.

If you change any file, bump `CACHE_VERSION` in `sw.js` so installed copies pick up the update.
