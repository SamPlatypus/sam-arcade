/*
 * The twelve principles: a decision-making framework
 * --------------------------------------------------
 * Single source of truth for the course. Everything the site shows, and the
 * generated JSON and Markdown in content/, comes from this file.
 *
 * Distilled from the Understory permaculture course into five modules of
 * three lessons. Each lesson is one tool. Quizzes use the Understory format:
 * { q, choices[4], a (index of the right choice), why }.
 *
 * Principles and proverbs: David Holmgren, Permaculture: Principles and
 * Pathways Beyond Sustainability (2002). Ethics: Bill Mollison and David
 * Holmgren.
 */
const COURSE = {
  title: "The twelve principles",
  subtitle: "A decision-making framework",
  level: "Beginner",
  passRatio: 0.8,
  intro:
    "Permaculture is a way of designing homes, gardens and communities so they meet people’s needs while looking after the living systems they depend on. Its twelve design principles are usually taught as ideas. Here, each one is a tool: a question to ask, a few steps to follow, and something to try tomorrow.",
  howItWorks: [
    "Five modules, each answering a question you face in almost any decision.",
    "Three short lessons per module. Each lesson is one tool: read it in five minutes, try it tomorrow in fifteen.",
    "A five-question quiz at the end of each module. Pass mark 80%; retakes keep your best score.",
    "A decision card that puts all twelve questions on one page, for the next real choice you make.",
  ],
  order:
    "The principles are numbered 1 to 12, but you don’t use them in that order. This course groups them by the moment in a decision when you reach for them: look, gather, connect, act, adapt.",

  ethics: [
    {
      id: "earth",
      name: "Earth care",
      line: "Look after the soil, water and living things — including the ones you didn’t plant — so they can keep going.",
      ask: "What happens to soil, water and the living things here? Does anything get poisoned, stripped or left bare?",
    },
    {
      id: "people",
      name: "People care",
      line: "Make sure the people involved, you included, can get what they need and keep it up.",
      ask: "Who does the work, lives with the result, or keeps it running — including future you on a tired Tuesday?",
    },
    {
      id: "fair",
      name: "Fair share",
      line: "Set limits on what you take, and send the surplus back to the earth and to people.",
      ask: "What am I taking, and from whom? Where do the extra and the costs end up?",
    },
  ],

  principles: [
    { n: 1, name: "Observe and interact", proverb: "Beauty is in the eye of the beholder", question: "What is already happening here?", tool: "The twenty-minute sit", lesson: "m1-l2" },
    { n: 2, name: "Catch and store energy", proverb: "Make hay while the sun shines", question: "What’s passing through here that I could keep?", tool: "The flows-and-stores audit", lesson: "m2-l1" },
    { n: 3, name: "Obtain a yield", proverb: "You can’t work on an empty stomach", question: "What will this give back, and how soon?", tool: "The early-payoff test", lesson: "m4-l2" },
    { n: 4, name: "Apply self-regulation and accept feedback", proverb: "The sins of the fathers are visited on the children unto the seventh generation", question: "What is this telling me, and what’s the smallest response?", tool: "The signal log", lesson: "m4-l3" },
    { n: 5, name: "Use and value renewable resources and services", proverb: "Let nature take its course", question: "Could something alive, or the sun, do this job?", tool: "The living-helper swap", lesson: "m2-l2" },
    { n: 6, name: "Produce no waste", proverb: "A stitch in time saves nine", question: "Where does this go next?", tool: "Give every output an address", lesson: "m2-l3" },
    { n: 7, name: "Design from patterns to details", proverb: "Can’t see the forest for the trees", question: "What’s the big shape, before the small choices?", tool: "Zoom out first", lesson: "m1-l3" },
    { n: 8, name: "Integrate rather than segregate", proverb: "Many hands make light work", question: "What does this need, what does it give, and what can it connect to?", tool: "The needs, yields and behaviours table", lesson: "m3-l1" },
    { n: 9, name: "Use small and slow solutions", proverb: "Slow and steady wins the race", question: "What’s the smallest move that would make a real difference?", tool: "The finishable first step", lesson: "m4-l1" },
    { n: 10, name: "Use and value diversity", proverb: "Don’t put all your eggs in one basket", question: "What happens if this one thing fails?", tool: "The basket check", lesson: "m3-l2" },
    { n: 11, name: "Use edges and value the marginal", proverb: "Don’t think you are on the right track just because it’s a well-beaten path", question: "What’s happening at the edges, and who is on them?", tool: "The margin scan", lesson: "m3-l3" },
    { n: 12, name: "Creatively use and respond to change", proverb: "Vision is not seeing things as they are but as they will be", question: "What will this become, and what shock is most likely?", tool: "The what’s-coming sketch", lesson: "m5-l1" },
  ],

  modules: [
    /* ------------------------------------------------------------------ */
    {
      id: "m1",
      n: 1,
      short: "Look",
      title: "Look before you change anything",
      question: "What’s really going on here?",
      summary:
        "The cheapest mistakes are the ones you never make. These tools slow you down just long enough to see what a place — and the people in it — are already doing, and to check an idea against the three ethics before you act.",
      principles: [1, 7],
      fieldNote:
        "Pick one real place you’ll make a decision about. Record your twenty-minute sit, then describe your sketch: north, two sector arrows, your zone 1, and three places things must not go.",
      lessons: [
        {
          id: "m1-l1",
          title: "Three questions before any decision",
          principle: null,
          tool: "The ethics filter",
          question: "Is this good for the ground, good for the people, and fair?",
          proverb: null,
          blurb: "The three ethics, used as a test rather than a poster.",
          ethics: ["earth", "people", "fair"],
          idea:
            "Permaculture rests on three ethics: earth care, people care and fair share. The twelve principles are the how; the ethics are the why. In this course every principle is a question you ask about a decision, and the ethics are the filter you run your answer through before you act. If an idea fails one of the three, it isn’t ready yet — however clever it looks.",
          when: [
            "Before you buy, build, plant or remove anything",
            "When an idea seems obviously great — that’s when checks get skipped",
            "When two options look equally good and you need a tie-breaker",
          ],
          steps: [
            "Write the decision as one sentence: “I’m going to…”",
            "Earth care: what happens to soil, water and the living things you didn’t plant? Does anything get poisoned, stripped or left bare?",
            "People care: who does the work, lives with the result, or keeps it running? Include future you on a tired Tuesday.",
            "Fair share: what are you taking, and from whom? Where do the extra and the costs end up — the runoff, the surplus, the bill?",
            "If any answer makes you wince, change the plan, not the answer.",
          ],
          example: {
            title: "The rain tank",
            text: "Maya wants the biggest rain tank that fits her yard. Earth care: good — it slows stormwater off the roof. People care: the gutters feeding it are already clogged, and she’s the one on the ladder, so she adds gutter guards and a first-flush diverter. Fair share: the overflow pipe points at the shared fence, so in a storm the water would land in next door’s yard. She keeps the tank and runs the overflow to a mulched bed on her own side instead.",
          },
          trap:
            "Treating the ethics as decoration. “It’s organic” or “it’s natural” is not an answer to any of the three questions. Neither is “everyone does it this way.”",
          tomorrow:
            "Pick one decision you’re already halfway into — a purchase, a project, a change at home. Write it as one sentence and answer the three questions in a line each. Notice which one you wanted to skip.",
          pairs: [1, 4],
        },
        {
          id: "m1-l2",
          title: "Observe and interact",
          principle: 1,
          tool: "The twenty-minute sit",
          question: "What is already happening here?",
          proverb: "Beauty is in the eye of the beholder",
          blurb: "Find out what a place is doing before you rearrange it.",
          ethics: ["earth", "people"],
          idea:
            "Every place is already doing something. Water runs somewhere, wind comes from somewhere, people cut the same corner every day. Observing means finding that out before you rearrange it. Interacting means you’re allowed to poke — dig a small hole, ask a neighbour, try one pot in the corner — but you look first. Your taste isn’t data: the “messy” patch might be the only place bees feed, and the perfect spot for a bench might flood every winter.",
          when: [
            "Arriving at a new place, or looking at an old one with fresh eyes",
            "Before choosing where anything goes",
            "When something keeps failing in the same spot",
          ],
          steps: [
            "Sit in one spot for twenty minutes, phone away, notebook out.",
            "Write what moves: sun and shade, wind, water, animals, people.",
            "Write what repeats: worn paths, wet patches, plants that turn up on their own, the corner that’s always cold.",
            "Ask one person who uses the place what they’d hate to lose, and what has already been tried and failed.",
            "Come back at a different time of day, or after rain, and add to the same page. Before you leave, write one thing you almost “fixed” before you understood it.",
          ],
          example: {
            title: "The worn path",
            text: "Sam planned a neat lawn across the whole backyard. After two sits, the notes kept saying the same thing: everyone — including the dog — cuts diagonally from the back door to the shed. Instead of fighting it, the diagonal became a mulched path, and the lawn shrank to the part nobody walks on. Less mowing, no bald strip.",
          },
          trap:
            "Starting with a shopping list. If your first move is choosing plants or products, you’ve skipped the looking. The other trap: deciding a patch is “scruffy” before asking what it’s doing.",
          tomorrow:
            "Do one twenty-minute sit somewhere you’ll be making a decision — a yard, a balcony, a shared garden, even a kitchen. Write at least five observations and one question you can’t answer yet.",
          pairs: [4, 7],
        },
        {
          id: "m1-l3",
          title: "Design from patterns to details",
          principle: 7,
          tool: "Zoom out first",
          question: "What’s the big shape, before the small choices?",
          proverb: "Can’t see the forest for the trees",
          blurb: "Settle sun, water, access and attention before choosing a single product.",
          ethics: ["people", "earth"],
          idea:
            "Beginners usually start with details — which tomato, which tank, which paint. This principle says start with the big pattern: where the sun comes from, where water flows, where you actually walk, what you visit every day. Details chosen first tend to fight the pattern; details chosen last tend to fit it. Two quick patterns do most of the work. Zones are about how often you visit a spot. Sectors are the outside energies that cross your place: sun, wind, water, noise, fire.",
          when: [
            "Planning anything with more than two parts",
            "When you catch yourself comparing products before you’ve decided where things go",
            "When a layout feels wrong but you can’t say why",
          ],
          steps: [
            "Sketch the place roughly — boxes and arrows, no artistry. Mark north.",
            "Draw sector arrows: where winter and summer sun come from, the strong wind, where water runs in a downpour, noise or a view worth keeping.",
            "Shade zones by how often you go there: daily (zone 1) nearest the door, weekly further out, rarely at the edge.",
            "Cross out where things must not go: the flood line, the frost pocket, deep shade, under the neighbour’s bedroom window. This is design by exclusion.",
            "Only now choose the details — species, sizes, products — for the space that’s left.",
          ],
          example: {
            title: "The herb bed",
            text: "Priya wanted a herb spiral in the far corner because it looked great online. Her sketch showed that corner was zone 3 — she went there once a fortnight — and in afternoon shade. The herbs moved to a plain box by the kitchen step, where she walks past six times a day and actually picks them. The spiral waited for a spot that earned it.",
          },
          trap:
            "Pretty patterns for their own sake. A spiral isn’t more “permaculture” than a straight bed. If a shape fights the person who has to maintain it, the pattern was wrong.",
          tomorrow:
            "Draw a one-page sketch of a space you’re making a decision about. Add north, two sector arrows and your zone 1. Then list three details you’re not allowed to choose until the sketch is honest.",
          pairs: [1, 8],
        },
      ],
      quiz: [
        {
          q: "You’ve just moved into a rental with a small backyard. Using the twenty-minute sit, what should you do first?",
          choices: [
            "Buy seedlings so the season isn’t wasted",
            "Sit and record what moves and repeats — sun, water, wind, paths — before changing anything",
            "Clear every weed so you can see the soil properly",
            "Copy a layout from a garden you admire online",
          ],
          a: 1,
          why: "Observe before you rearrange. Buying, clearing and copying are all decisions made before you know what the place is doing — and clearing can remove things that were working.",
        },
        {
          q: "Your “messy” corner is full of flowering weeds that bees visit all day. What does “beauty is in the eye of the beholder” suggest?",
          choices: [
            "Your sense of tidy isn’t data — find out what the patch is doing before you decide",
            "Remove it, because a tidy garden is a productive garden",
            "Beauty doesn’t matter in permaculture",
            "Leave every weed everywhere, always",
          ],
          a: 0,
          why: "The proverb cuts both ways: your taste isn’t evidence, and a scruffy edge may be doing real work — here, feeding pollinators. That doesn’t mean never weed. It means look first.",
        },
        {
          q: "Which question belongs to the fair share ethic?",
          choices: [
            "Who will maintain this on a tired Tuesday?",
            "What happens to the soil and the creatures living in it?",
            "What am I taking, and where do the surplus and the costs end up?",
            "Will it look good from the street?",
          ],
          a: 2,
          why: "Fair share is about limits and surplus: what you take, and where the extra — and the cost — goes. Maintenance is people care, soil and creatures are earth care, and looks aren’t one of the three.",
        },
        {
          q: "Priya is choosing between three tomato varieties before she knows where her garden bed will go. What does “design from patterns to details” say?",
          choices: [
            "Pick the highest-yielding variety first; placement can follow",
            "Plant all three in the far corner and compare",
            "Buy whatever the garden centre has on special",
            "Settle the big pattern — sun, water, how often she’ll visit — then choose the variety",
          ],
          a: 3,
          why: "Pattern first, details last. Where the bed goes (sun, water, zone) decides which variety will thrive. Choosing the variety first lets a detail drive the design.",
        },
        {
          q: "On your sketch, the herb bed you pick from every day sits at the far end of the yard. What’s the zone-thinking fix?",
          choices: [
            "Move the things you use daily close to where you already walk",
            "Visit the herb bed more often so it becomes zone 1",
            "Redraw the zones as perfect circles",
            "Put the least-visited things nearest the door",
          ],
          a: 0,
          why: "Zones are about how often you visit. Put daily things on your daily path — willpower is not a design strategy.",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: "m2",
      n: 2,
      short: "Gather",
      title: "Work with what’s already flowing",
      question: "What do I have to work with?",
      summary:
        "Sun, rain, scraps, prunings, a neighbour’s skill — most places are given more than they use. These tools help you catch what’s passing, prefer what renews itself, and give every leftover a next job.",
      principles: [2, 5, 6],
      fieldNote:
        "List three flows leaving your place unused, one job a living helper could share, and your one-day output track — with a new address for the biggest output.",
      lessons: [
        {
          id: "m2-l1",
          title: "Catch and store energy",
          principle: 2,
          tool: "The flows-and-stores audit",
          question: "What’s passing through here that I could keep?",
          proverb: "Make hay while the sun shines",
          blurb: "Notice what flows past unused, and keep a fair share while it’s on offer.",
          ethics: ["earth", "fair"],
          idea:
            "Energy arrives in pulses: sun in summer, rain in a storm, a glut of zucchini in February, a free afternoon. A store holds the pulse until you need it — a tank, a mulched soil, a pantry shelf, a woodpile, a skill you’ve practised. This principle asks you to notice what’s flowing past unused, and to keep a fair share of it while it’s on offer. Not all of it: the overflow, the neighbour downhill and the wildlife need some too.",
          when: [
            "When something is abundant right now — rain, fruit, sunshine, time",
            "When you’re buying something you were given for free earlier in the year",
            "When you’re planning for a lean season",
          ],
          steps: [
            "List the stores you already have: tanks, trees, soil, pantry, freezer, compost, skills.",
            "List the flows that leave unused: roof runoff, summer heat, autumn leaves, garden gluts, kitchen scraps, the cold water you run while waiting for the shower to warm.",
            "Pick one flow and name a store that would hold it: a barrel, a mulched bed, a jar, a compost bay.",
            "Check the overflow. When the store is full, where does the extra go? Make sure it isn’t against your wall or onto someone else.",
            "Use what you store at its highest value first, then let it cascade — clean rainwater for seedlings before it’s for the path.",
          ],
          example: {
            title: "Autumn leaves",
            text: "Every autumn Jo’s street bags its leaves for the council truck, and every spring Jo buys bags of mulch. This year Jo asked two neighbours for their leaves, piled them in a wire cage, and by spring had free, crumbly leaf mulch. The flow was always there. It just needed a store.",
          },
          trap:
            "Hoarding instead of storing. A store needs a purpose and an overflow. Capturing every drop — or every “free” thing — until it rots, or until someone downhill goes without, isn’t catching energy. It’s moving a problem.",
          tomorrow:
            "Walk around your home once and write down three flows that leave unused. Pick the easiest and set up the smallest store that catches it — a bucket in the shower, a leaf pile, a labelled jar.",
          pairs: [6, 9],
        },
        {
          id: "m2-l2",
          title: "Use and value renewable resources and services",
          principle: 5,
          tool: "The living-helper swap",
          question: "Could something alive, or the sun, do this job?",
          proverb: "Let nature take its course",
          blurb: "Need less first, then hand part of the job to something that renews itself.",
          ethics: ["earth", "people"],
          idea:
            "Lots of jobs around a home are done with fuel, plastic or a repeat purchase: mowing, fertilising, weeding, cooling a room. Many could be done, at least partly, by things that renew themselves — sun, wind, rain, plants, soil life, animals. A deciduous climber shades a window in summer and lets light through in winter. Clover feeds nitrogen to the soil. Ladybirds eat aphids if they have somewhere to live. These helpers aren’t free — they have needs — but they keep working without deliveries. And renewable still has limits: you can overwork a living thing.",
          when: [
            "Whenever you’re about to buy an input you’ll need to buy again",
            "When a job needs doing every week, forever",
            "When a machine or a chemical is your first idea",
          ],
          steps: [
            "Name one job currently done by fuel, plastic or a repeat purchase: mowing, fertiliser, weed control, cooling.",
            "First, can you need less of it? Shade before air-conditioning, mulch before watering, a smaller lawn before a bigger mower.",
            "Then ask which living or renewable helper could do part of the job: a plant, a tree, soil life, an animal, the sun or the wind.",
            "Write what that helper needs from you: water, space, time, habitat, a fence, care when you’re away.",
            "Write where it would fail if you neglected it. If that would be a disaster, keep a backup.",
          ],
          example: {
            title: "The hot west window",
            text: "Lee’s bedroom baked every summer afternoon, and the plan was a bigger air-conditioner. Instead Lee grew a deciduous climber on a frame set a little out from the window. By its second summer it shaded the glass; in winter it dropped its leaves and let the sun back in. The air-conditioner still exists. It just runs a lot less.",
          },
          trap:
            "“Let nature take its course” isn’t permission to neglect. Abandoning pruning, animal care or fire safety and calling it natural fails everyone. And a living helper in the wrong place — a thirsty tree beside a small tank — costs more than it gives.",
          tomorrow:
            "Pick one weekly chore or repeat purchase. Write one way to need less of it and one living helper that could share the job. Do the “need less” part this week.",
          pairs: [2, 8],
        },
        {
          id: "m2-l3",
          title: "Produce no waste",
          principle: 6,
          tool: "Give every output an address",
          question: "Where does this go next?",
          proverb: "A stitch in time saves nine",
          alsoProverb: "Waste not, want not",
          blurb: "Every output becomes an input somewhere safe — and small fixes beat big repairs.",
          ethics: ["earth", "people", "fair"],
          idea:
            "Waste is a resource with nowhere to go, or a harm nobody owns. Every household and garden produces outputs: food scraps, prunings, grey water, packaging, broken things, spare time. This principle asks you to give each output a destination where it becomes something else’s input — compost, mulch, a neighbour, a repair, a swap. It also covers maintenance: fixing a small leak or a worn path now prevents a big, wasteful repair later. That’s the stitch in time.",
          when: [
            "Whenever you put something in a bin",
            "When you bring something new home — where does it go when you’re done with it?",
            "When a small problem shows up: a drip, a crack, a bare patch of soil",
          ],
          steps: [
            "Track one day’s outputs: scraps, water, packaging, prunings, broken things.",
            "For each, write where it goes now.",
            "Write a better address: compost, worm farm, mulch, a neighbour, a repair, reuse, the right recycling stream.",
            "Before buying something new, ask where it goes when you’re finished. If the only answer is landfill, look for another option.",
            "Find one small fix you’ve been putting off and do it this week, before it grows.",
          ],
          example: {
            title: "The scrap bucket",
            text: "Ana’s household threw out a full bin of food scraps every week and bought potting mix every month. A small worm farm on the balcony now takes most of the scraps, and the castings go into the pots. The citrus peel and onion skins the worms don’t like go in the council’s green bin. Nothing new to buy, and the rubbish bin is lighter.",
          },
          trap:
            "Closing a loop unsafely. Grey water, pet or human waste, old treated timber and leftover paint carry real health risks and local rules. “No waste” means a safe next home, not an improvised one — check what’s allowed before you reuse them.",
          tomorrow:
            "Do the one-day output track. Pick the output with the biggest volume and give it one new address this week.",
          pairs: [2, 4],
        },
      ],
      quiz: [
        {
          q: "Every autumn your street bags its leaves for collection, and every spring you buy mulch. In a flows-and-stores audit, the leaves are best described as:",
          choices: [
            "A store you already have",
            "A sector to screen out",
            "A flow leaving unused that a simple store could catch",
            "Waste that can’t be used",
          ],
          a: 2,
          why: "The leaves are energy — carbon and nutrients — passing through. A wire cage turns that flow into a store: next spring’s mulch, instead of a purchase.",
        },
        {
          q: "You want to catch every drop of rain from your roof, so you plan a tank with no overflow. What’s the problem?",
          choices: [
            "Tanks are never a good idea",
            "A store needs an overflow — when it’s full, the extra must go somewhere safe, not against a wall or onto a neighbour",
            "Rainwater shouldn’t be stored at all",
            "There’s no problem; more storage is always better",
          ],
          a: 1,
          why: "Catch a fair share and design the overflow. A store without one becomes a flood, a soggy foundation, or someone else’s problem.",
        },
        {
          q: "Lee’s bedroom overheats every summer. Following the order taught in this module, what comes first?",
          choices: [
            "Reduce the heat coming in — shade the window, for example with a deciduous climber",
            "Buy a bigger air-conditioner",
            "Add solar panels to run the air-conditioner",
            "Keep the window shut and wait for winter",
          ],
          a: 0,
          why: "Need less before you supply more. Shading the glass cuts the demand; generation and machines come after.",
        },
        {
          q: "In this course, “let nature take its course” means:",
          choices: [
            "Stop pruning, caring for animals and managing fire risk — nature knows best",
            "Only ever use native plants",
            "Never use a machine or tool",
            "Prefer helpers that renew themselves, while still meeting their needs",
          ],
          a: 3,
          why: "The proverb values living, self-renewing processes. It isn’t permission to neglect your duty of care, and a living helper still has needs and limits.",
        },
        {
          q: "Ana wants to give her household’s outputs a new address. Which plan follows the principle safely?",
          choices: [
            "Pour laundry water straight onto her lettuce bed",
            "Build a vegetable bed from old treated sleepers of unknown origin, because they were free",
            "Feed vegetable scraps to a worm farm and use the castings in her pots",
            "Put everything in the general bin — sorting is too fiddly",
          ],
          a: 2,
          why: "Scraps to worms to castings to pots is a closed loop with a safe address. Grey water on leafy greens and old treated timber under food plants are “loops” with real health risks — no waste means a safe next home.",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: "m3",
      n: 3,
      short: "Connect",
      title: "Connect the pieces",
      question: "How should things fit together?",
      summary:
        "A design is the relationships, not the shopping list. These tools help you place things so they help each other, avoid single points of failure, and notice the edges and margins that ordinary plans skip.",
      principles: [8, 10, 11],
      fieldNote:
        "Write a needs, yields and behaviours table for one element, your basket check for three things you depend on, and one margin you found.",
      lessons: [
        {
          id: "m3-l1",
          title: "Integrate rather than segregate",
          principle: 8,
          tool: "The needs, yields and behaviours table",
          question: "What does this need, what does it give, and what can it connect to?",
          proverb: "Many hands make light work",
          blurb: "Place things so one’s output meets another’s need — and your walking does the carrying.",
          ethics: ["people", "earth"],
          idea:
            "Every element — a plant, a tank, a chicken, a person — has needs (what it takes), yields (what it gives) and behaviours (what it does whether you like it or not). Integrating means placing elements so one’s yield meets another’s need, and your daily walking does the carrying. A compost bin by the kitchen gets fed; one at the back fence doesn’t. Keep everything in separate boxes and the only thing left to connect them is your unpaid labour.",
          when: [
            "Adding anything new: a plant, an animal, a tank, a habit",
            "When a chore feels like hauling things from one place to another",
            "When something you own does only one job",
          ],
          steps: [
            "Pick one element and make three columns: needs, yields, behaviours.",
            "Be honest in the behaviours column: chickens scratch up seedlings, trees drop leaves, teenagers sleep in.",
            "Draw arrows. Which of its yields meets another element’s need? Which of its needs could another element supply?",
            "Move it — on paper first — so those arrows are short: next to the thing it helps, on a path you already walk.",
            "Aim for every element to do at least two jobs, and every important job (water, food, shade) to be covered by at least two elements.",
          ],
          example: {
            title: "The chicken run",
            text: "Ravi’s hens lived in a pen by the side fence. He carried scraps out and carried manure back. On paper, their yields — manure, bug-eating, scratching — matched the needs of the vegetable beds right next door. He added a gate between them: after each harvest the hens get a week in the old bed to clear bugs and weeds, then it’s replanted. The behaviours column mattered too, so the seedlings stay fenced off.",
          },
          trap:
            "Integrating by accident. Some things belong apart: compost beside a well, a chicken house under your bedroom window, chemicals near the vegetable beds. Check the harmful connections as carefully as the helpful ones.",
          tomorrow:
            "Do a needs, yields and behaviours table for one thing you already have — a pot plant, a bike, a fruit tree, a pet. Find one yield that’s currently wasted and one need you’re currently buying.",
          pairs: [6, 10],
        },
        {
          id: "m3-l2",
          title: "Use and value diversity",
          principle: 10,
          tool: "The basket check",
          question: "What happens if this one thing fails?",
          proverb: "Don’t put all your eggs in one basket",
          blurb: "Find the single points of failure, and give the scariest one a backup.",
          ethics: ["earth", "people"],
          idea:
            "One variety, one water source, one income, one person who knows how everything works — each is a basket. Diversity spreads risk: a disease that wipes out one tomato variety misses the other two, and a garden watered by mulch, a tank and the tap survives the tank running dry. Timing counts as diversity too — sowing in batches gives food over months instead of one glut. But diversity has to do a job. Adding rare plants for their own sake is a collection, not a system.",
          when: [
            "Planning anything you’ll depend on: food, water, money, care",
            "When a single failure would cause a crisis",
            "When everything you planted came from one packet",
          ],
          steps: [
            "List the important things you depend on: water for the garden, food for a season, shade, income, know-how.",
            "For each, count how many independent sources meet it.",
            "Circle anything with only one source. That’s an egg basket.",
            "Add one more source to the scariest circle — a second variety, a second water store, a backup person who knows the routine.",
            "Check each addition earns its place: does it yield, protect, feed wildlife or cover a gap?",
          ],
          example: {
            title: "The single-variety bed",
            text: "Kai planted twelve of the same zucchini because the seed packet was big. Powdery mildew hit most of them in a single week, and then there were no zucchini for a month. Next season: three varieties, beans and leafy greens planted in between, and sowings two weeks apart. Less glut, fewer gaps — and the mildew only took one row.",
          },
          trap:
            "Diversity as decoration. Twenty species you can’t name the job of, or a plant on your local weed list added “for variety”, isn’t resilience. It’s a maintenance headache or someone else’s future weed. Check local weed lists before adding anything new.",
          tomorrow:
            "List three things you depend on at home — water, food, a skill, a person. Count the backups for each. Add one backup to the weakest, even if it’s just writing down how something works so someone else can do it.",
          pairs: [8, 12],
        },
        {
          id: "m3-l3",
          title: "Use edges and value the marginal",
          principle: 11,
          tool: "The margin scan",
          question: "What’s happening at the edges, and who is on them?",
          proverb: "Don’t think you are on the right track just because it’s a well-beaten path",
          blurb: "Edges are where life gets busy, and margins are where plans forget to look.",
          ethics: ["earth", "people", "fair"],
          idea:
            "Where two things meet — water and land, lawn and hedge, path and bed — life gets busy. Edges collect seeds, moisture, insects and ideas from both sides. Margins are the bits plans skip: the narrow side passage, the shady corner, the balcony rail. They’re often underused simply because nobody looked. There’s a social side too: the renter, the elderly neighbour, the person downhill who receives your runoff. Ordinary plans serve the middle. Good ones check the edges.",
          when: [
            "When you think you’ve run out of space",
            "Designing boundaries: fences, paths, bed edges",
            "Checking who a plan leaves out",
          ],
          steps: [
            "Walk the boundaries — fences, walls, paths, bed edges, the balcony rail — and note what collects there: water, leaves, weeds, warmth, wildlife.",
            "Mark the marginal spaces: the strip the mower misses, the side passage, the wall that catches afternoon sun.",
            "Decide whether each edge should be richer (a hedge instead of bare wire, a wavy bed edge for more reach) or kept clean (a fire break, a path that has to stay a path).",
            "List the people at the edge of the plan: who uses the space but wasn’t asked? Who is downhill or next door?",
            "Pick one margin and give it a small, low-risk use.",
          ],
          example: {
            title: "The side passage",
            text: "The narrow side passage of a rental was where the bins lived and nothing grew. Now pots hang on the sunny upper half of the fence, growing herbs and strawberries, and a trough at the base grows mint and ferns that like the shade. The bins are still there. They just moved a metre.",
          },
          trap:
            "Romanticising every tangle, or grabbing every margin. Some edges should stay clean — around a house in fire country, along a path that must stay open. Some margins should be left alone, like a patch of remnant bush or a verge you don’t have permission to plant.",
          tomorrow:
            "Do a ten-minute margin scan of your place. Find one forgotten strip and one person at the edge of your plans. Give the strip one small use, or ask the person one question.",
          pairs: [1, 10],
        },
      ],
      quiz: [
        {
          q: "In a needs, yields and behaviours table, why does the behaviours column matter?",
          choices: [
            "It doesn’t — needs and yields are enough",
            "It lists what the element costs to buy",
            "It records what the element does whether you like it or not — which is where plans usually break",
            "It’s only used for animals",
          ],
          a: 2,
          why: "Chickens scratch, trees drop leaves, people get tired. Leave the behaviours column empty and the surprise arrives later, usually in a ruined bed.",
        },
        {
          q: "Ravi’s compost bin sits at the back fence and rarely gets fed. What does “integrate rather than segregate” suggest?",
          choices: [
            "Move it near the kitchen path, so feeding it happens on the way",
            "Buy a bigger compost bin",
            "Stop composting",
            "Add a second bin at the back fence",
          ],
          a: 0,
          why: "Placement is the design. Put elements where their needs are met by things that already happen — here, your daily walk out of the kitchen.",
        },
        {
          q: "Your whole garden is watered by one tank and one pump. What does the basket check say?",
          choices: [
            "That’s efficient — one perfect system is best",
            "Water less often",
            "Get rid of the pump",
            "Add an independent second support for watering, such as mulch or a second store",
          ],
          a: 3,
          why: "Important functions should be supported by more than one element. One pump is one point of failure.",
        },
        {
          q: "Which addition is diversity in the sense this course teaches?",
          choices: [
            "A rare ornamental that’s on the local weed list",
            "Twenty species you can’t name the job of",
            "A second, disease-resistant tomato variety, sown two weeks after the first",
            "One very high-yielding variety, perfectly managed",
          ],
          a: 2,
          why: "Diversity earns its place — here it spreads disease risk and spreads the harvest over time. Rarity, novelty or a long list are not the point, and weeds are a cost to everyone.",
        },
        {
          q: "Why does “don’t think you are on the right track just because it’s a well-beaten path” belong with edges?",
          choices: [
            "Because paths should never be used",
            "Because familiar plans serve the middle and skip the margins — the forgotten strip, the renter, the neighbour downhill",
            "Because every edge should be as wild and tangled as possible",
            "Because only large properties have useful edges",
          ],
          a: 1,
          why: "The beaten path is the standard plan. Margins, physical and social, are where it pays to look again — though some edges, like a fire break, should still be kept clean.",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: "m4",
      n: 4,
      short: "Act",
      title: "Start small, harvest early, listen",
      question: "How do I start, and how will I know it’s working?",
      summary:
        "Once you’ve looked, gathered and connected, you act. These tools keep the first move small enough to finish, make sure it pays you back soon, and turn whatever happens next into information.",
      principles: [9, 3, 4],
      fieldNote:
        "Write your finishable first step, every yield your project will give and when it arrives, and your first three signal-log entries.",
      lessons: [
        {
          id: "m4-l1",
          title: "Use small and slow solutions",
          principle: 9,
          tool: "The finishable first step",
          question: "What’s the smallest move that would make a real difference?",
          proverb: "Slow and steady wins the race",
          alsoProverb: "The bigger they are, the harder they fall",
          blurb: "Keep the dream, but make the first step one you can actually finish.",
          ethics: ["people", "fair"],
          idea:
            "Big plans fail big: the weekend you dig up the whole yard, the hundred trees that die in a dry spring, the loan for equipment you didn’t need. Small solutions are cheap to get wrong, easy to fix and easy to repeat once they work. Slow solutions let living things — soil, trees, habits — grow at their own pace. Bill Mollison put it as “make the least change for the greatest effect.” Move the path before you move the hill.",
          when: [
            "When a plan feels exciting and huge",
            "When you don’t yet know whether something will work here",
            "When money, time or energy are limited — which is always",
          ],
          steps: [
            "Write the big dream at the top of the page. Keep it — it’s the direction.",
            "Under it, write the smallest version that would still teach you something or produce something within one season.",
            "Check it’s finishable: one weekend, within budget, no heroics.",
            "List what you’re deliberately not doing yet, and what you’d want to see before you do it.",
            "Do the first step. Review after a season before you scale up.",
          ],
          example: {
            title: "The food forest",
            text: "Tom wanted to turn the whole backyard into a food forest in one autumn. His first step became one fruit tree, well mulched, with three support plants around it, beside the back door where it would actually get watered. A year later he knew which spots stayed wet, what the wildlife ate, and how much watering he’d really do. The second tree went somewhere better.",
          },
          trap:
            "Using small as an excuse never to start, or slow as a reason to miss a real deadline. Some things need doing this season — like catching the rain before summer. Small and slow is about scale, not putting things off.",
          tomorrow:
            "Take one plan you’re excited about. Write a finishable first step you could complete this weekend, and one thing you’ll wait to see before going bigger.",
          pairs: [3, 4],
        },
        {
          id: "m4-l2",
          title: "Obtain a yield",
          principle: 3,
          tool: "The early-payoff test",
          question: "What will this give back, and how soon?",
          proverb: "You can’t work on an empty stomach",
          blurb: "Build an early return into every project, and decide where the surplus goes.",
          ethics: ["people", "fair", "earth"],
          idea:
            "A yield is anything useful a system gives back: food, water, shade, money, skills, time, enjoyment. People quit projects that don’t pay them back — and when the people quit, the care for the land goes with them. So design an early yield into every project: salad greens while the fruit trees grow, eggs while the soil improves, a skill you can trade while you save. And decide in advance where the surplus goes. A glut with no plan becomes waste.",
          when: [
            "Starting any long-term project",
            "When motivation is fading",
            "Before a harvest you know will be more than you can use",
          ],
          steps: [
            "List everything the project will yield: food, materials, shade, money, learning, enjoyment, connection.",
            "Mark when each yield arrives: this month, this season, this year, in five years.",
            "If nothing arrives in the first season, add something that does — quick greens, herbs, a skill, a small sale.",
            "Check the yield isn’t borrowed. Is something being used up to get it — the soil, someone’s unpaid time, a neighbour’s water?",
            "Decide where the surplus goes before it arrives: eat, store, give, swap, compost.",
          ],
          example: {
            title: "The slow orchard",
            text: "A community garden planted an orchard that would take five years to fruit, and the volunteers drifted away by year two. When they regrouped, they sowed fast salad greens and herbs between the young trees, started a monthly harvest-share table, and put up a sign saying where spare fruit would go. People came back, because they went home with something every week.",
          },
          trap:
            "Yield at any cost: a harvest that strips the soil, burns out the volunteers or uses a neighbour’s water isn’t a yield, it’s a loan. The opposite trap is turning down early, humble yields — annual vegetables, a small sale — because they don’t look permanent enough.",
          tomorrow:
            "For one project you’re running or planning, write every yield and when it arrives. If the first one is more than three months away, add one quick win this week.",
          pairs: [9, 6],
        },
        {
          id: "m4-l3",
          title: "Apply self-regulation and accept feedback",
          principle: 4,
          tool: "The signal log",
          question: "What is this telling me, and what’s the smallest response?",
          proverb: "The sins of the fathers are visited on the children unto the seventh generation",
          blurb: "Treat what goes wrong as information, and set your own limits before the system does.",
          ethics: ["earth", "people", "fair"],
          idea:
            "Every system talks back. A plant wilts, aphids arrive, a path turns to mud, the water bill jumps, the person who promised to help stops turning up. That’s feedback. Accepting it means treating signals as information rather than insults, and changing the design instead of defending it. Self-regulation means setting your own limits before the system sets them for you: not taking more than the place, or you, can sustain. The proverb is blunt on purpose — the mistakes we refuse to correct get paid for by the people who come after us.",
          when: [
            "When something keeps going wrong in the same way",
            "A season after starting anything",
            "When you notice you feel defensive about a plan",
          ],
          steps: [
            "Keep a simple log: date, what you noticed, what you think it means.",
            "When a signal repeats, write two or three possible causes before picking one. Aphids might mean stressed plants, no predators nearby, or too much of one crop.",
            "Choose the smallest response that tests your best guess. Don’t buy anything first.",
            "Write down what you changed, and check again in two weeks.",
            "Once a season, read the whole log and ask: what limit should I set myself?",
          ],
          example: {
            title: "The aphids",
            text: "Mei’s broad beans were covered in aphids every spring, and every spring she sprayed them. Her log showed the outbreaks always started in the bed she watered least, and there were no flowers nearby for ladybirds or hoverflies. She mulched and watered that bed properly and sowed a strip of flowers beside it. The next spring there were still some aphids — and ladybirds eating them.",
          },
          trap:
            "Defending the original plan: “it should work” is not evidence. The other trap is over-reacting — spraying, ripping out or buying something the first time a signal appears, before you’ve read it.",
          tomorrow:
            "Start a signal log today, in a notebook or on your phone. Write down one thing that keeps bugging you about a place or routine, three possible causes, and the smallest test you could run.",
          pairs: [1, 12],
        },
      ],
      quiz: [
        {
          q: "Tom wants to plant a whole food forest this autumn. Using the finishable first step, which is the best start?",
          choices: [
            "Plant a hundred trees in one weekend to save time",
            "Plant one well-mulched tree with a few support plants where it’s easy to water, then learn from a season",
            "Wait five years until he knows everything",
            "Hire an excavator to reshape the yard first",
          ],
          a: 1,
          why: "Small enough to finish, real enough to teach. Small and slow is about scale — it isn’t a reason never to start.",
        },
        {
          q: "Small and slow is about scale, not putting things off. Which choice shows that best?",
          choices: [
            "Catching this season’s rain with one barrel now, and sizing a bigger tank once you’ve seen how much you use",
            "Waiting until the plan is perfect before doing anything",
            "Installing the biggest tank you can afford this week",
            "Ignoring the rain until next year",
          ],
          a: 0,
          why: "Act at a small scale when the moment is right — rain only falls when it falls. Then let what you learn size the next step.",
        },
        {
          q: "A community garden’s orchard won’t fruit for five years, and volunteers are drifting away. What does “obtain a yield” suggest?",
          choices: [
            "Remind volunteers that patience is a virtue",
            "Cut down the trees and plant lawn",
            "Stop relying on volunteers",
            "Plant fast greens and herbs between the young trees and share harvests now",
          ],
          a: 3,
          why: "You can’t work on an empty stomach. Early, humble yields keep people involved long enough for the slow yields to arrive.",
        },
        {
          q: "Which of these is a borrowed yield rather than a real one?",
          choices: [
            "A big harvest from a bed that gets no compost or rest, year after year",
            "Herbs from a pot by the back door",
            "Eggs from well-cared-for hens",
            "A skill you learned and can now teach others",
          ],
          a: 0,
          why: "If a yield uses up a store — soil fertility, someone’s unpaid time, a neighbour’s water — it’s a loan you’ll repay later.",
        },
        {
          q: "Aphids come back to the same bed every spring. Using the signal log, what’s the best first response?",
          choices: [
            "Spray at the first sighting, as usual",
            "Pull out the whole bed",
            "Note possible causes — plant stress, no habitat for predators, too much of one crop — and test the smallest fix",
            "Accept that pests mean the garden has failed",
          ],
          a: 2,
          why: "A repeated signal is information. Read it, guess the cause, and test the smallest response before buying or spraying anything.",
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: "m5",
      n: 5,
      short: "Adapt",
      title: "Decide, and keep deciding",
      question: "How do I put it all together?",
      summary:
        "Change is coming whether you plan for it or not. This module adds the last principle, shows what to do when two principles pull in opposite directions, and walks one real decision through all twelve questions.",
      principles: [12],
      fieldNote:
        "Write your “now” and “in five years” notes, your most likely shock, and one tension you resolved. Then run one real decision through the decision card.",
      lessons: [
        {
          id: "m5-l1",
          title: "Creatively use and respond to change",
          principle: 12,
          tool: "The what’s-coming sketch",
          question: "What will this become, and what shock is most likely?",
          proverb: "Vision is not seeing things as they are but as they will be",
          blurb: "Design for where things are heading, and for the shock your place is known for.",
          ethics: ["earth", "people"],
          idea:
            "Gardens grow, trees shade out the vegetable bed, children grow up, the climate shifts, a storm flattens the fence. Change is the one thing you can count on. This principle asks two things: look ahead — what is this place becoming? — and prepare for the shock that’s typical where you live, whether that’s heat, flood, drought, fire, frost or a lost job. Then use change creatively. A fallen tree opens a gap for new planting; a wetter year is a chance to try different crops. Respond, don’t just resist.",
          when: [
            "Planting anything that will grow large",
            "Making any decision that will last more than a year",
            "After a disruption: a storm, a move, a new baby, a lost job",
          ],
          steps: [
            "Sketch the place as it is now. Then sketch it in five years: how big will the trees be, where will shade fall, who will live there?",
            "Name the most likely shock for your area and household: heat, flood, drought, fire, frost, illness, money.",
            "List one thing that makes that shock less harmful: water stored, a second way out, plants that regrow, a neighbour who knows your routine.",
            "For serious hazards, follow your local fire, flood and emergency services. Their advice outranks any course, this one included.",
            "Ask: if this goes wrong, what opportunity does it open? Write one down.",
          ],
          example: {
            title: "The growing shade",
            text: "Eli’s vegetable patch got less sun every year as the neighbour’s tree grew. Instead of fighting it, Eli moved the sun-loving crops to the front yard and turned the shady patch into a bed of leafy greens with a cool seat for summer — useful, since the hottest days were getting hotter.",
          },
          trap:
            "Nostalgia and panic: defending the garden exactly as it was, or freezing because the future is uncertain. Watch the direction things are moving, and nudge them at the smallest point.",
          tomorrow:
            "Draw a quick “now” and “in five years” sketch of one place you care about. Name its most likely shock and one small thing you can do this month to soften it.",
          pairs: [4, 10],
        },
        {
          id: "m5-l2",
          title: "When principles disagree",
          principle: null,
          tool: "The tension check",
          question: "Which principle matters most for this decision, here and now?",
          proverb: null,
          blurb: "Principles are tools, not commandments — and tools sometimes pull in opposite directions.",
          ethics: ["earth", "people", "fair"],
          idea:
            "The principles are tools, not commandments, and tools sometimes disagree. Small and slow says wait; make hay while the sun shines says act now. Use edges says let the hedge grow wild; your fire plan says keep the edge near the house clean. That’s normal. Good decisions come from noticing the tension and choosing on purpose, rather than following whichever principle you read about most recently.",
          when: [
            "When two good ideas point in opposite directions",
            "When someone quotes a principle to win an argument",
            "When you’re stuck between acting now and waiting",
          ],
          steps: [
            "Name the two principles pulling against each other.",
            "Run both options through the ethics filter. Which one puts the earth, people or fairness at more risk?",
            "Ask which choice is harder to undo, and prefer the one you can reverse. A pot can move; a dug pond can’t.",
            "Look for a smaller option that does both: act now, but small; add diversity, but only what you can maintain.",
            "Decide, write one sentence about why, and set a date to check your signal log.",
          ],
          tensions: [
            { between: [9, 2], note: "Wait and see, or act while the resource is here? Usually: act now, but small." },
            { between: [11, 12], note: "A rich, wild edge, or a clean fire break? The local hazard and official advice decide." },
            { between: [10, 9], note: "More species, or a system you can actually look after? Diversity that you can maintain wins." },
            { between: [3, 4], note: "Harvest more now, or let the soil recover? A yield that drains a store is a loan." },
          ],
          example: {
            title: "Act now, or wait?",
            text: "Sara had just moved in and wanted to observe for a full year before changing anything. But it was the start of the wet season, and runoff from the roof was already eroding the side path — a stitch in time, and energy worth catching. She did both, small: one barrel and a mulched soak area at the downpipe now, and the bigger garden decisions after a year of notes.",
          },
          trap:
            "Principle-shopping: picking whichever principle supports what you already wanted. If a principle only ever shows up when it agrees with you, that’s a signal worth logging.",
          tomorrow:
            "Think of a decision where you’ve been stuck between two good options. Name the principle behind each, run the five steps, and write down your decision and the date you’ll check it.",
          pairs: [2, 9, 11],
        },
        {
          id: "m5-l3",
          title: "Twelve questions, one decision",
          principle: null,
          tool: "The decision card",
          question: "Have I asked the questions that would change my mind?",
          proverb: null,
          blurb: "The whole course on one card, run on a real decision.",
          ethics: ["earth", "people", "fair"],
          idea:
            "This is the whole course on one card. Each principle becomes a question. You won’t need all twelve for every decision — a balcony pot doesn’t need a five-year shock plan — but running through them takes about ten minutes and catches the mistakes that cost the most: the overflow that floods the neighbour, the lovely plan nobody has time to maintain, the single point of failure. Use the card on a real decision, then keep it somewhere you’ll see it.",
          when: [
            "Any decision bigger than a pot plant",
            "When you’re about to spend real money or time",
            "When you need to explain your reasoning to someone else",
          ],
          steps: [
            "Write the decision in one sentence at the top.",
            "Run the ethics filter: earth care, people care, fair share.",
            "Go through the twelve questions in course order — look, gather, connect, act, adapt. Write a line for each one that matters; skip any that truly don’t apply.",
            "Circle the one or two answers that change your plan.",
            "Write your decision, your finishable first step, and the date you’ll check your signal log.",
          ],
          example: {
            title: "Should we get chickens?",
            text: "A household ran the card before buying hens. Two answers changed the plan; the rest confirmed it.",
            lines: [
              "Observe: a neighbour’s dog roams at night, and one corner of the yard floods.",
              "Patterns: the run goes on the high, dry side, near the kitchen — not in the wet corner.",
              "Catch and store: the shed roof can fill their water.",
              "Renewable helpers: they eat kitchen scraps and garden bugs.",
              "No waste: their manure goes into the compost.",
              "Integrate: the run sits beside the vegetable beds, with a gate between.",
              "Diversity: a neighbour learns the routine, so someone can cover holidays.",
              "Edges: the dry strip along the shady fence becomes their dust bath.",
              "Small and slow: three hens, not twelve.",
              "Yield: eggs within weeks, compost within months.",
              "Feedback: a log of eggs, feed and any complaints.",
              "Change: what happens when they stop laying? Decided now, not later.",
              "Ethics: a fox- and dog-proof coop; hens only, no rooster, so the neighbours sleep.",
              "Decision: yes — three hens in spring, with a check-in after three months.",
            ],
          },
          trap:
            "Turning the card into box-ticking. The point isn’t twelve answers — it’s the one or two that change your mind. If none did, either the decision was already good, or you weren’t really asking.",
          tomorrow:
            "Open the decision card in this course and run one real decision through it. Keep the result: it’s the first entry in a habit, not a test.",
          pairs: [1, 7, 2, 5, 6, 8, 10, 11, 9, 3, 4, 12],
        },
      ],
      quiz: [
        {
          q: "“Vision is not seeing things as they are but as they will be” asks you to:",
          choices: [
            "Plan only for how the place looks today",
            "Plant the final, mature design all at once",
            "Picture what the place is becoming — tree size, shade, people, likely shocks — and design for that",
            "Ignore change, because it can’t be planned for",
          ],
          a: 2,
          why: "Look at the direction of change — growth, shade, people, shocks — and design for where things are heading, not just where they are.",
        },
        {
          q: "You live in a fire-prone area. A friend says “use edges” means letting a dense hedge grow right up to the house. What should guide the decision?",
          choices: [
            "The edges principle always wins",
            "Your local fire service’s advice and the likely shock — keep the edge near the house clean",
            "Whatever looks most natural",
            "Planting more species to increase diversity",
          ],
          a: 1,
          why: "Principles sometimes disagree. Here the characteristic shock (fire) and people care outweigh a richer edge, and official hazard advice outranks any course.",
        },
        {
          q: "When two principles pull in opposite directions, which tie-breaker does the tension check suggest?",
          choices: [
            "Prefer the option that’s easier to undo, and look for a smaller version that does both",
            "Follow whichever principle has the lower number",
            "Go with the principle you read about most recently",
            "Choose the most expensive option",
          ],
          a: 0,
          why: "Reversible choices leave room for feedback, and a smaller option often respects both principles. The numbering of the principles is not a ranking.",
        },
        {
          q: "Sara wants to observe her new yard for a year, but roof runoff is eroding a path right now. What’s the best resolution?",
          choices: [
            "Do nothing for a year — observation always comes first",
            "Redesign the whole yard this weekend",
            "Pave over the side of the house",
            "Act small on the erosion now, and leave the bigger decisions until she’s observed more",
          ],
          a: 3,
          why: "Both principles are respected at a smaller scale: a small, reversible fix stops the damage — a stitch in time — and the big decisions still wait for observation.",
        },
        {
          q: "What’s the main purpose of the twelve-question decision card?",
          choices: [
            "To tick all twelve boxes for every decision",
            "To find the one or two answers that change your plan before you commit",
            "To prove a design is officially permaculture",
            "To replace observing the place",
          ],
          a: 1,
          why: "The card is a quick way to catch costly mistakes. Its value is in the answers that change your mind, not in a completed checklist.",
        },
      ],
    },
  ],

  credits: [
    "The twelve design principles and their proverbs are David Holmgren’s, from Permaculture: Principles and Pathways Beyond Sustainability (2002).",
    "The three ethics — earth care, people care, fair share — come from Bill Mollison and David Holmgren’s founding work.",
    "Content distilled and rewritten for beginners from the Understory permaculture course.",
  ],
};

globalThis.COURSE = COURSE;
