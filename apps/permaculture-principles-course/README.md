# The twelve principles: a decision-making framework

A beginner permaculture course. It takes David Holmgren’s twelve design principles and turns each one into a **tool** — a question to ask, a few steps to follow, a worked example, the trap to avoid, and something to try tomorrow.

Content is distilled from the Understory permaculture course into five modules of three lessons, with a five-question quiz per module in the same format Understory uses.

## The course

| Module | The question it answers | Lessons (tools) |
| --- | --- | --- |
| 1. Look before you change anything | What’s really going on here? | The ethics filter · The twenty-minute sit (P1) · Zoom out first (P7) |
| 2. Work with what’s already flowing | What do I have to work with? | The flows-and-stores audit (P2) · The living-helper swap (P5) · Give every output an address (P6) |
| 3. Connect the pieces | How should things fit together? | The needs, yields and behaviours table (P8) · The basket check (P10) · The margin scan (P11) |
| 4. Start small, harvest early, listen | How do I start, and how will I know it’s working? | The finishable first step (P9) · The early-payoff test (P3) · The signal log (P4) |
| 5. Decide, and keep deciding | How do I put it all together? | The what’s-coming sketch (P12) · The tension check · The decision card |

The principles are grouped by the moment in a decision when you reach for them (look → gather → connect → act → adapt), not by their numbers. Each of the twelve is taught by exactly one lesson. The three extra lessons are the ones that make the twelve work together as a framework: the ethics filter, what to do when principles disagree, and the twelve-question decision card.

**Every lesson has:** the tool and the question it asks · Holmgren’s proverb · the idea in plain words · when to reach for it · how to use it (five steps) · a worked example · what to watch out for · *try it tomorrow*.

**Every quiz:** five multiple-choice questions, four choices each, one right answer and an explanation shown after marking. Pass mark 80%; retakes keep your best score. Questions are mostly short scenarios, so they test using the tool rather than remembering wording.

**Also:** a field-note prompt per module and an interactive decision card (all twelve questions on one page, with *Copy as text*).

## What’s in this repo

```
index.html, styles.css, app.js   the course site (no build step, no dependencies)
content/course.js                single source of truth for all course content
content/course.json              the same content as JSON (generated)
content/markdown/                readable Markdown, one file per module + the decision card (generated)
scripts/export.mjs               checks the content and regenerates the JSON and Markdown
.github/workflows/pages.yml      publishes the site to GitHub Pages on every push to main
```

## Editing the content

Edit `content/course.js`, then run:

```sh
node scripts/export.mjs          # check the content, then regenerate content/course.json and content/markdown/
node scripts/export.mjs --check  # check only
```

The check makes sure there are 5 modules, 3 lessons each, 5 questions per quiz with 4 choices and a valid answer, that every principle is taught by exactly one lesson, and that every cross-link points somewhere real. It also prints how the right answers are spread across positions A–D, so a quiz doesn’t end up with every answer in the same slot.

Quiz questions use the Understory shape:

```js
{ q: "Question text", choices: ["A", "B", "C", "D"], a: 1, why: "Shown after marking." }
```

## Running it

Open `index.html` in a browser, or serve the folder with anything static, for example:

```sh
python3 -m http.server 8000
```

Progress, quiz scores, field notes and the decision card are stored in the learner’s browser (`localStorage`); nothing is sent anywhere.

## Publishing on GitHub Pages

In the repository’s **Settings → Pages**, set **Source** to **GitHub Actions**. Every push to `main` then deploys the site.

## Credits

- The twelve design principles and their proverbs: David Holmgren, *Permaculture: Principles and Pathways Beyond Sustainability* (2002).
- The three ethics — earth care, people care, fair share — from Bill Mollison and David Holmgren’s founding work.
- Content distilled and rewritten for beginners from the Understory permaculture course.
