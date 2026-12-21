# Fluid Ripple

A full-screen, touch-driven water surface for phones. Tap to drop a stone, drag
to carve a wake, or hold a finger still to pulse rings. Waves expand, reflect
off the screen edges, interfere and die away under damping. It runs entirely on
the device: no network, no accounts, no tracking, and no dependencies.

- **Installable offline app (PWA):** after the first visit it launches with no
  connection, full screen, from the home screen.
- **Single-file edition:** `dist/fluid-ripple.html` is the whole app in one
  file. Copy it to any device and open it straight from disk.

## Using it

| Gesture | Effect |
| --- | --- |
| Tap | A drop: one ring expands from the touch |
| Drag | A continuous wake. Fast swipes outrun the waves and leave a V-shaped trail |
| Hold still | Rhythmic rings pulse from your finger (can be turned off) |
| Several fingers | Every touch is tracked separately |

Two buttons float in the bottom corners and fade back while you play:
**Clear surface** (left) smoothly calms the water to a mirror, and **Controls**
(right) opens the panel. On landscape phones the panel docks to the side so the
water stays visible. Swipe it away by its handle, or press Esc.

**Controls**

- **Viscosity**: Water → Light oil → Oil → Syrup → Honey. Thicker fluids
  smooth sharp ripples into slow, glossy swells.
- **Wave strength**: Whisper → Storm.
- **Color map**: nine palettes. *Lagoon, Sunset, Mercury, Ink* and *Thermal*
  color by height (troughs vs. crests). *Midnight, Magma, Aurora* and *Neon*
  color by wave energy, so a still surface goes dark and moving wavefronts
  glow.
- **Clear surface** and **Rain** (ambient random drops).
- **Fine-tune**: wave speed, ripple size, damping (shown as the wave's
  half-life), gloss, edges (*Reflect* like a tray of water, or *Absorb* like
  open sea), quality (*Auto* or a fixed level), hold-to-pulse, haptics
  (Android), mouse-hover wakes (desktop), and a performance overlay.

All settings are saved on the device.

**Keyboard (desktop):** `C` clear · `S` controls · `R` rain · `F` full screen ·
`H` hide buttons · `Space` drop · `1`–`9` color maps.

## Installing on a phone

The app is static files, so any HTTPS host works: GitHub Pages, Netlify,
Cloudflare Pages, or your own server. Serve the repository root.

1. Open the hosted URL on the phone once. The service worker caches everything
   ("Ready to work offline").
2. **iPhone/iPad (Safari):** Share → *Add to Home Screen*.
   **Android (Chrome):** use *Install app* in the Controls panel or the
   browser menu.
3. Launch it from the home screen. It opens full screen and works in airplane
   mode.

To try it on a phone over local Wi-Fi without hosting, run `npm run start:lan`
and open `http://<computer-ip>:8080`. Browsers only enable the service worker
on HTTPS or `localhost`, so this mode doesn't install offline. Use the
single-file edition for that case.

## Development

No build step is needed to run it. Node is only used for the helper scripts.

```sh
npm start          # http://localhost:8080
npm test           # end-to-end tests in headless Chromium (needs Playwright)
npm run build      # regenerate dist/fluid-ripple.html
npm run icons      # re-render PNG icons from icons/icon.svg
```

Debug URL parameters: `?stats=1` (performance overlay), `?engine=cpu` (force
the CPU fallback), `?format=16f` (force half-float GPU storage).

When you change any file the service worker caches, bump `VERSION` in `sw.js`.
Installed copies will then show an *Update* prompt.

## How it works

### Physics

The surface is a height field `h` that obeys a damped, viscous wave equation:

```
∂²h/∂t² = c²∇²h + ν∇²(∂h/∂t) − k ∂h/∂t − λh
```

- `c` is the wave speed.
- `ν` is the viscosity. It damps a wave in proportion to the square of its
  wavenumber, so short ripples die fast and long swells survive. That is why
  Honey looks thick and not just "faster to fade".
- `k` is uniform damping.
- `λ` is a tiny leak back to rest, so repeated pushes don't leave a permanent
  dent in a closed basin.

It's integrated with symplectic Euler on a grid using a 9-point isotropic
Laplacian, which keeps rings round instead of diamond-shaped. Each frame is
split into as many substeps as the stability limits need (`c·τ/Δx ≤ 0.62`,
`ν·τ/Δx² ≤ 0.15`). Wave speed is therefore the same physical px/s at 30, 60 or
120 Hz, and no setting combination can blow up. Edges reflect through
clamped (Neumann) reads, or absorb through a graded sponge layer.

### Input that stays smooth

- **Coalesced pointer events** keep the full 120–240 Hz touch sampling, not
  just one point per frame.
- **Drags are line integrals.** Each segment deposits the exact integral of a
  Gaussian swept along it (an `erf` profile). A stroke therefore lays down the
  same amount per unit of path however it was sampled: no beading on fast
  swipes, no build-up on slow ones.
- **Sub-frame deposition.** A frame's drag segment is cut into pieces that
  land between groups of substeps, so a swipe's wake is laid continuously
  *within* the frame.
- **Pending-deposit channel.** Touches go into a buffer that drains into the
  surface over about one frame, so the forcing never pulses at the display
  refresh rate. That pulsing would otherwise show as fine "aliasing" ripples.
- Contact size (touch radius) and pen pressure scale the drop, and faster
  strokes push harder.

### Rendering (WebGL2)

1. **splat:** deposit touches into the state texture (R = height,
   G = velocity, B = pending deposit).
2. **sim:** N substeps, ping-ponging two float textures (RGBA32F, or RGBA16F
   where that's all the GPU offers).
3. **field:** Sobel slopes and curvature, once per frame at grid resolution.
4. **render:** a cubic B-spline upsample of the field (C²-smooth normals, so
   highlights glide instead of showing the grid), then palette lookup,
   diffuse and specular lighting, a fresnel rim, curvature caustics, a
   vignette and dithering against banding.

Palettes are interpolated in OKLab, so gradients stay perceptually even.

### Built for phones

- **Adaptive quality:** in *Auto*, a governor watches frame times and steps the
  grid down if the device can't keep up. A steady 30 fps power-saving cap is
  recognised and left alone. The chosen level is remembered.
- **Sleeps when still:** the loop stops once the water has visibly come to
  rest. No battery is used while you're not touching it.
- **Survives the platform:** WebGL context loss and restore, rotation (the
  existing waves are resampled into the new grid), half-float GPUs (decay is
  batched so tiny factors aren't rounded away), and no WebGL2 at all (a CPU
  engine with the same physics and shading takes over).
- **Behaves like an app:** no pull-to-refresh, pinch-zoom, text selection or
  long-press callouts. Safe areas around notches are respected, and it uses
  the Fullscreen API where available.

## Project layout

```
index.html            app shell and controls markup
css/app.css           interface styles
js/palettes.js        color maps (OKLab ramps → 256-entry LUT)
js/settings.js        settings model, slider → physics mappings, persistence
js/engine-common.js   shared numerics: substep planning, decay batching, splat splitting
js/engine-webgl.js    GPU engine (shaders + passes)
js/engine-cpu.js      CPU fallback engine
js/input.js           pointer handling: taps, drags, pulses, hover
js/ui.js              controls sheet, toasts, install and full-screen support
js/app.js             frame loop, engine selection, adaptive quality, idle sleep
sw.js                 offline cache (service worker)
manifest.webmanifest  install metadata
tools/                dev server, single-file build, icon renderer
tests/e2e.mjs         end-to-end tests (touch input, physics, offline, fallbacks)
dist/                 single-file edition
```

## Browser support

Current Safari (iOS 15+), Chrome, Edge, Firefox and Samsung Internet use the
GPU engine. Older or locked-down browsers fall back to the CPU engine.

## License

MIT
