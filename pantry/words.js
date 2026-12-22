/*
  All the words on the landing page live in this one file.

  To change a tag:     edit its name or line below.
  To add an app:       copy a line, set "folder" to its folder name inside apps/.
  To link a fermenting app: fill in its empty "folder". It turns into a link by itself.

  Each app can also have:
    jar:  which drawing to use (see drawings.js). Without it, the folder name is used,
          and an app with no drawing of its own gets a plain jar.
    openFolder: true  for apps that show "Not Found" when opened as index.html on a website.
*/
window.WORDS = {
  pageTitle: "Freedom Studio pantry shelves",

  note: [
    "Hello, my beloved Cosmic Cable Family,",
    "I've been quiet these last few months, and this is what I've been doing. Out in the forest with Caeley, on one small phone, I've been growing little apps: games, calm walks, music toys, maths and space things, and a few tools for the courses I'm building. Here's the harvest, laid out on the pantry shelves. Tap whatever catches your eye, have a little play, and move on to the next jar.",
    "Made with an assorted team working collaboratively.",
    "Forever yours in cosmic absurdity,",
    "Freedom Studio"
  ],

  signature: "Sam Platypus and Caeley NinjaCat",

  shelves: [
    {
      name: "Games and play",
      apps: [
        { name: "AEGIS Run", folder: "aegis-run", line: "a fast running game." },
        { name: "Cozy Camp", folder: "Cozy-Camp-Builder", line: "tap to build up a cosy campsite, bit by bit." },
        { name: "Gem Maze", folder: "Gem-Maze-Game", line: "wander a little 3D maze collecting gems, with a minimap to help." },
        { name: "Desert Pals", folder: "gneissthenicepetrock", line: "a pet rock under a Joshua tree to feed and chat with." },
        { name: "Mood Buddy", folder: "moodspacebuddy", line: "pick a mood sticker and get a space joke back." },
        { name: "Starfield Flight", folder: "Starfield-Flight", line: "fly through a field of stars." },
        { name: "Pixel Draw", folder: "Pixel-Draw", line: "draw pixel art with your finger." }
      ]
    },
    {
      name: "Calm walks and rides",
      apps: [
        { name: "Forest Walk", folder: "liminalforestwalk", line: "tap to walk through the forest to a campfire clearing." },
        { name: "Long Grass Cat Walk", folder: "Long-Grass-Cat-Walk", line: "see through a grey cat's eyes, through long grass to a cosy bed." },
        { name: "Night Train Window", folder: "nighttrainride", line: "ride the red caboose at night, and watch for the coyote and Bigfoot." },
        { name: "Campfire", folder: "erinscampfire", line: "sit by a crackling fire, made for Erin." }
      ]
    },
    {
      name: "Music and sound",
      apps: [
        { name: "Musical Fireflies", folder: "musicalfireflies", line: "tap rainbow fireflies to make music, or learn a song." },
        { name: "Pocket Synth Pro", folder: "Pocket-Synth", line: "a little synth keyboard in your pocket." },
        { name: "Chord Loop", folder: "Chord-Progression", line: "pick some chords and let them loop." },
        { name: "Theremin", folder: "Theramin", line: "slide your finger to play a spooky theremin." },
        { name: "Auralis", folder: "Audio-Visualiser", line: "turns sound into moving light." },
        { name: "The Observer", folder: "Ani-Sound-Observer", line: "listens to sound and answers with visuals.", openFolder: true }
      ]
    },
    {
      name: "Maths and patterns",
      apps: [
        { name: "Mandelbrot", folder: "mandelbrot", line: "dive deep into the Mandelbrot set, first made in Grok Build." },
        { name: "Mandelbrot", folder: "Mandelbrot-Build", line: "another Mandelbrot explorer, built its own way." },
        { name: "Fourier Draw", folder: "Fourier-Drawing-Game", line: "spinning circles that draw pictures." },
        { name: "Fourier Series Toy", folder: "Fourier-Game-Simple", line: "watch spinning circles add up to waves." },
        { name: "Game of Life", folder: "Game-Of-Life-Game", line: "Conway's classic, with cells living, dying and making patterns." },
        { name: "Prime Explorer", folder: "Prime-Number-Explorer-Game", line: "sieve out the prime numbers and see where they fall." },
        { name: "Probability Lab", folder: "Probability-Simulator", line: "roll dice, flip coins and watch chance at work." },
        { name: "Vector Plotter", folder: "Vector-Plotter", line: "plot vectors and play with them." },
        { name: "Boids", folder: "Boids-Flock-Big", line: "a flock of birds moving with three simple rules." },
        { name: "Fluid Ripple", folder: "Fluid-Ripple", line: "touch the water and watch the ripples spread." }
      ]
    },
    {
      name: "Space and physics",
      apps: [
        { name: "Orbital Gravity Simulator", folder: "Gemini-Gravity-Sim", line: "place planets and watch gravity pull them into orbit." },
        { name: "Rainbow Gravity", folder: "Rainbow-Gravity-Sim-Game", line: "fling rainbow planets around and watch them swing." },
        { name: "Planet 3D", folder: "Planet-3D", line: "a 3D solar system to spin around." },
        { name: "Helios", folder: "Helios", line: "a model of the solar system.", openFolder: true },
        { name: "Star Sky", folder: "Star-Sky", line: "a star map of the sky where you are." },
        { name: "Starflight Atlas", folder: "Starflight-Atlas", line: "travel between real stars." },
        { name: "Starflight Atlas: Warp", folder: "starflight-warp-atlas", line: "the warp-drive version of the star atlas." }
      ]
    },
    {
      name: "Earth and time",
      apps: [
        { name: "Eon", folder: "Eon-Deep-Time", line: "Earth's continents drifting through deep time on a globe." },
        { name: "Eon Deep-Time Globe", folder: "Tiny-Deep-Time-Gl9be", line: "a smaller deep-time globe." },
        { name: "Topo Globe", folder: "Topo-Globe", line: "a 3D globe that zooms into topographic maps." },
        { name: "Choropleth", folder: "Choropleth-Globe-Map", line: "a globe coloured by data, country by country." },
        { name: "Brahma Muhurta", folder: "Brahmamurta-Clock", line: "a clock for the sacred hour before dawn, and the doshas of the day." }
      ]
    },
    {
      name: "Learning",
      apps: [
        { name: "TerraBot", folder: "Course-terrabot", line: "a helper bot for the Understory permaculture course." },
        { name: "The Twelve Principles", folder: "permaculture-principles-course", line: "permaculture's twelve principles as everyday tools." },
        { name: "What the Heck", folder: "permaculture-what-the-heck-course", line: "a gentle first look at what permaculture is.", openFolder: true },
        { name: "Budget Planner", folder: "Budget-Planner", line: "plan every dollar, simply." }
      ]
    },
    {
      name: "Studio",
      apps: [
        { name: "Slipway", folder: "Kanban", line: "Freedom Studio's pipeline board for moving work along." },
        { name: "Studio KPIs", folder: "kpi-dashboard", line: "a studio's numbers on one dashboard, shown with sample data." },
        { name: "Studio Brain Map", folder: "Network-Graph", line: "a map of how all the studio's work connects." },
        { name: "Overprint '27", folder: "Event-Site", line: "a site for an event." }
      ]
    },
    {
      name: "Still fermenting",
      apps: [
        { name: "Physics Playground", folder: "", jar: "physics-playground", line: "still fermenting." },
        { name: "Latimer's Jar", folder: "", jar: "latimers-jar", line: "still fermenting." }
      ]
    }
  ]
};
