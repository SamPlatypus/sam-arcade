# sam-arcade

Copies of Sam's web apps and PWAs, one folder per app under `apps/`. Each runs from its own `index.html` with no server, so the whole repo can be hosted as one static site.

The original repos aren't linked to this one, so later changes to either side don't affect the other. Workflows, Android/iOS projects, APKs and node_modules were left out. Some built apps had their file paths changed so they run from their arcade folder (see Notes).

The landing page is `index.html`. All its words (note, shelves, tags) are in `pantry/words.js`.

The arcade and the original apps share one web address, so each app's `sw.js` in here names its offline copy with `arcade-` at the front (the originals don't). If you copy a newer version of an app in, add that back, or the two will clear each other's offline copies.

| # | App | Page title | Arcade folder | Source | Notes |
|---|---|---|---|---|---|
| 1 | aegis-run | AEGIS RUN | `apps/aegis-run/` | [SamPlatypus/aegis-run](https://github.com/SamPlatypus/aegis-run) @ `main` `live GitHub Pages site` | Built copy taken from the live GitHub Pages site. Paths changed so it runs from its arcade folder. |
| 2 | Ani-Sound-Observer | The Observer | `apps/Ani-Sound-Observer/` | [SamPlatypus/Ani-Sound-Observer](https://github.com/SamPlatypus/Ani-Sound-Observer) @ `main` `dist/` | Built files committed in the repo's dist/ folder. Paths changed so it runs from its arcade folder. |
| 3 | Audio-Visualiser | Auralis | `apps/Audio-Visualiser/` | [SamPlatypus/Audio-Visualiser](https://github.com/SamPlatypus/Audio-Visualiser) @ `ccr-2bdb8969-9yw4ao` `live GitHub Pages site` | Built copy taken from the live GitHub Pages site. |
| 4 | Boids-Flock-Big | Boids · Flocking Simulation | `apps/Boids-Flock-Big/` | [SamPlatypus/Boids-Flock-Big](https://github.com/SamPlatypus/Boids-Flock-Big) @ `ccr-bdd4dc98-6xqhcp` |  |
| 5 | Brahmamurta-Clock | Brahma Muhurta | `apps/Brahmamurta-Clock/` | [SamPlatypus/Brahmamurta-Clock](https://github.com/SamPlatypus/Brahmamurta-Clock) @ `ccr-c7cea543-kzpxrk` |  |
| 6 | Budget-Planner | Budget Planner | `apps/Budget-Planner/` | [SamPlatypus/Budget-Planner](https://github.com/SamPlatypus/Budget-Planner) @ `ccr-fcdaa76d-ket69n` |  |
| 7 | Chord-Progression | Chord Loop | `apps/Chord-Progression/` | [SamPlatypus/Chord-Progression](https://github.com/SamPlatypus/Chord-Progression) @ `gh-pages` | Built copy from gh-pages (ready to run). |
| 8 | Choropleth-Globe-Map | Choropleth | `apps/Choropleth-Globe-Map/` | [SamPlatypus/Choropleth-Globe-Map](https://github.com/SamPlatypus/Choropleth-Globe-Map) @ `main` `android/app/src/main/assets/www/` | Built web files from inside the Android project. |
| 9 | Course-terrabot | TerraBot · Understory | `apps/Course-terrabot/` | [SamPlatypus/Course-terrabot](https://github.com/SamPlatypus/Course-terrabot) @ `main` |  |
| 10 | Cozy-Camp-Builder | Cozy Camp | `apps/Cozy-Camp-Builder/` | [SamPlatypus/Cozy-Camp-Builder](https://github.com/SamPlatypus/Cozy-Camp-Builder) @ `main` |  |
| 11 | Eon-Deep-Time | Eon | `apps/Eon-Deep-Time/` | [SamPlatypus/Eon-Deep-Time](https://github.com/SamPlatypus/Eon-Deep-Time) @ `gh-pages` | Built copy from gh-pages; paths changed so it runs from its arcade folder. |
| 12 | erinscampfire | Campfire | `apps/erinscampfire/` | [SamPlatypus/erinscampfire](https://github.com/SamPlatypus/erinscampfire) @ `main` |  |
| 13 | Event-Site | Overprint ’27 | `apps/Event-Site/` | [SamPlatypus/Event-Site](https://github.com/SamPlatypus/Event-Site) @ `ccr-143d2ac3-s877sl` |  |
| 14 | Fluid-Ripple | Fluid Ripple | `apps/Fluid-Ripple/` | [SamPlatypus/Fluid-Ripple](https://github.com/SamPlatypus/Fluid-Ripple) @ `ccr-9077686c-wh50sp` |  |
| 15 | Fourier-Drawing-Game | Fourier Draw | `apps/Fourier-Drawing-Game/` | [SamPlatypus/Fourier-Drawing-Game](https://github.com/SamPlatypus/Fourier-Drawing-Game) @ `main` `www` |  |
| 16 | Fourier-Game-Simple | Fourier Series Mobile Toy | `apps/Fourier-Game-Simple/` | [SamPlatypus/Fourier-Game-Simple](https://github.com/SamPlatypus/Fourier-Game-Simple) @ `main` |  |
| 17 | Game-Of-Life-Game | Game of Life | `apps/Game-Of-Life-Game/` | [SamPlatypus/Game-Of-Life-Game](https://github.com/SamPlatypus/Game-Of-Life-Game) @ `main` |  |
| 18 | Gem-Maze-Game | Gem Maze | `apps/Gem-Maze-Game/` | [SamPlatypus/Gem-Maze-Game](https://github.com/SamPlatypus/Gem-Maze-Game) @ `main` |  |
| 19 | Gemini-Gravity-Sim | Orbital Gravity Simulator | `apps/Gemini-Gravity-Sim/` | [SamPlatypus/Gemini-Gravity-Sim](https://github.com/SamPlatypus/Gemini-Gravity-Sim) @ `main` |  |
| 20 | gneissthenicepetrock | Desert Pals | `apps/gneissthenicepetrock/` | [SamPlatypus/gneissthenicepetrock](https://github.com/SamPlatypus/gneissthenicepetrock) @ `main` |  |
| 21 | Helios | Helios | `apps/Helios/` | [SamPlatypus/Helios](https://github.com/SamPlatypus/Helios) @ `gh-pages` | Built copy from gh-pages; paths changed so it runs from its arcade folder. |
| 22 | Kanban | Slipway — Studio Pipeline | `apps/Kanban/` | [SamPlatypus/Kanban](https://github.com/SamPlatypus/Kanban) @ `ccr-5e16474f-l5zzjb` `www` |  |
| 23 | kpi-dashboard | Studio KPIs · Revenue | `apps/kpi-dashboard/` | [SamPlatypus/kpi-dashboard](https://github.com/SamPlatypus/kpi-dashboard) @ `ccr-8a2fb9d0-h604t9` |  |
| 24 | liminalforestwalk | Forest Walk | `apps/liminalforestwalk/` | [SamPlatypus/liminalforestwalk](https://github.com/SamPlatypus/liminalforestwalk) @ `main` |  |
| 25 | Long-Grass-Cat-Walk | Long Grass Cat Walk | `apps/Long-Grass-Cat-Walk/` | [SamPlatypus/Long-Grass-Cat-Walk](https://github.com/SamPlatypus/Long-Grass-Cat-Walk) @ `main` |  |
| 26 | mandelbrot | Mandelbrot | `apps/mandelbrot/` | [SamPlatypus/mandelbrot](https://github.com/SamPlatypus/mandelbrot) @ `main` `APK from GitHub Actions (6 Nov)` | Web app pulled out of the Android test APK. |
| 27 | Mandelbrot-Build | Mandelbrot | `apps/Mandelbrot-Build/` | [SamPlatypus/Mandelbrot-Build](https://github.com/SamPlatypus/Mandelbrot-Build) @ `main` `site` |  |
| 28 | moodspacebuddy | Mood Buddy | `apps/moodspacebuddy/` | [SamPlatypus/moodspacebuddy](https://github.com/SamPlatypus/moodspacebuddy) @ `main` |  |
| 29 | musicalfireflies | Musical Fireflies | `apps/musicalfireflies/` | [SamPlatypus/musicalfireflies](https://github.com/SamPlatypus/musicalfireflies) @ `main` |  |
| 30 | Network-Graph | Studio Brain Map | `apps/Network-Graph/` | [SamPlatypus/Network-Graph](https://github.com/SamPlatypus/Network-Graph) @ `ccr-ff711043-onrku4` |  |
| 31 | nighttrainride | Night train window | `apps/nighttrainride/` | [SamPlatypus/nighttrainride](https://github.com/SamPlatypus/nighttrainride) @ `main` |  |
| 32 | permaculture-principles-course | The twelve principles | `apps/permaculture-principles-course/` | [SamPlatypus/permaculture-principles-course](https://github.com/SamPlatypus/permaculture-principles-course) @ `main` |  |
| 33 | permaculture-what-the-heck-course | Permaculture: What the Heck Is It Anyway? | `apps/permaculture-what-the-heck-course/` | [SamPlatypus/permaculture-what-the-heck-course](https://github.com/SamPlatypus/permaculture-what-the-heck-course) @ `main` `live GitHub Pages site` | Built copy taken from the live GitHub Pages site. Paths changed so it runs from its arcade folder. |
| 34 | Pixel-Draw | Pixel Draw | `apps/Pixel-Draw/` | [SamPlatypus/Pixel-Draw](https://github.com/SamPlatypus/Pixel-Draw) @ `ccr-8573d25b-4vk8kb` `www` |  |
| 35 | Planet-3D | Planet 3D | `apps/Planet-3D/` | [SamPlatypus/Planet-3D](https://github.com/SamPlatypus/Planet-3D) @ `ccr-86a143d5-688gbc` `APK from GitHub Actions (7 Nov)` | Web app pulled out of the Android APK build. |
| 36 | Pocket-Synth | Pocket Synth Pro | `apps/Pocket-Synth/` | [SamPlatypus/Pocket-Synth](https://github.com/SamPlatypus/Pocket-Synth) @ `main` |  |
| 37 | Prime-Number-Explorer-Game | Prime Explorer | `apps/Prime-Number-Explorer-Game/` | [SamPlatypus/Prime-Number-Explorer-Game](https://github.com/SamPlatypus/Prime-Number-Explorer-Game) @ `main` |  |
| 38 | Probability-Simulator | Probability Lab | `apps/Probability-Simulator/` | [SamPlatypus/Probability-Simulator](https://github.com/SamPlatypus/Probability-Simulator) @ `ccr-b592e4eb-9fcss6` `www` |  |
| 39 | Rainbow-Gravity-Sim-Game | Rainbow Gravity | `apps/Rainbow-Gravity-Sim-Game/` | [SamPlatypus/Rainbow-Gravity-Sim-Game](https://github.com/SamPlatypus/Rainbow-Gravity-Sim-Game) @ `main` |  |
| 40 | Star-Sky | Star Sky | `apps/Star-Sky/` | [SamPlatypus/Star-Sky](https://github.com/SamPlatypus/Star-Sky) @ `ccr-b6532035-8eje6n` |  |
| 41 | Starfield-Flight | Starfield Flight | `apps/Starfield-Flight/` | [SamPlatypus/Starfield-Flight](https://github.com/SamPlatypus/Starfield-Flight) @ `ccr-8fe7a373-ts56r7` `live GitHub Pages site` | Built copy taken from the live GitHub Pages site. |
| 42 | Starflight-Atlas | Starflight Atlas | `apps/Starflight-Atlas/` | [SamPlatypus/Starflight-Atlas](https://github.com/SamPlatypus/Starflight-Atlas) @ `main` `live GitHub Pages site` | Built copy taken from the live GitHub Pages site. |
| 43 | starflight-warp-atlas | Starflight Atlas | `apps/starflight-warp-atlas/` | [SamPlatypus/starflight-warp-atlas](https://github.com/SamPlatypus/starflight-warp-atlas) @ `main` `live GitHub Pages site` | Built copy taken from the live GitHub Pages site. |
| 44 | Theramin | Theremin | `apps/Theramin/` | [SamPlatypus/Theramin](https://github.com/SamPlatypus/Theramin) @ `ccr-fe1abf82-0uoua7` |  |
| 45 | Tiny-Deep-Time-Gl9be | Eon Deep-Time Globe | `apps/Tiny-Deep-Time-Gl9be/` | [SamPlatypus/Tiny-Deep-Time-Gl9be](https://github.com/SamPlatypus/Tiny-Deep-Time-Gl9be) @ `ccr-28d788a0-pfbhn0` |  |
| 46 | Topo-Globe | Topo Globe | `apps/Topo-Globe/` | [SamPlatypus/Topo-Globe](https://github.com/SamPlatypus/Topo-Globe) @ `ccr-b4fed5af-s3mplh` `GitHub Actions build 'web' (9 Dec)` | Built copy from the saved GitHub Actions web build. |
| 47 | Vector-Plotter | Vector Plotter | `apps/Vector-Plotter/` | [SamPlatypus/Vector-Plotter](https://github.com/SamPlatypus/Vector-Plotter) @ `ccr-3a26836c-i260ih` |  |

## Still cooking

Not built anywhere yet, so not copied:

- Physics-Playground-Big
- Terrarium-Latimers-Jar
