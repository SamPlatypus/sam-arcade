// Checks content/course.js and writes the portable copies of it:
//   content/course.json        — the same data as JSON
//   content/markdown/*.md      — one readable file per module, plus the decision card
//
// Run: node scripts/export.mjs          (check + write)
//      node scripts/export.mjs --check  (check only; exits 1 on a problem)

import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "content/course.js"), "utf8");
const sandbox = {};
vm.runInNewContext(source, sandbox, { filename: "content/course.js" });
const course = sandbox.COURSE;

// ---------------------------------------------------------------- checks
const problems = [];
const fail = (msg) => problems.push(msg);

if (course.modules.length !== 5) fail(`Expected 5 modules, found ${course.modules.length}`);
if (course.principles.length !== 12) fail(`Expected 12 principles, found ${course.principles.length}`);

const lessonIds = new Set();
const taught = [];
for (const m of course.modules) {
  if (m.lessons.length !== 3) fail(`${m.id}: expected 3 lessons, found ${m.lessons.length}`);
  if (m.quiz.length !== 5) fail(`${m.id}: expected 5 quiz questions, found ${m.quiz.length}`);
  for (const l of m.lessons) {
    if (lessonIds.has(l.id)) fail(`Duplicate lesson id ${l.id}`);
    lessonIds.add(l.id);
    if (l.principle != null) taught.push(l.principle);
    for (const key of ["title", "tool", "question", "blurb", "idea", "trap", "tomorrow"]) {
      if (!l[key]) fail(`${l.id}: missing ${key}`);
    }
    if (!l.steps?.length) fail(`${l.id}: no steps`);
    if (!l.when?.length) fail(`${l.id}: no “reach for it when” list`);
    if (!l.example?.title || !l.example?.text) fail(`${l.id}: example needs a title and text`);
    for (const n of l.pairs ?? []) {
      if (!course.principles.some((p) => p.n === n)) fail(`${l.id}: pairs with unknown principle ${n}`);
    }
  }
  m.quiz.forEach((q, i) => {
    const where = `${m.id} question ${i + 1}`;
    if (q.choices.length !== 4) fail(`${where}: expected 4 choices, found ${q.choices.length}`);
    if (!Number.isInteger(q.a) || q.a < 0 || q.a >= q.choices.length) fail(`${where}: answer index ${q.a} out of range`);
    if (new Set(q.choices).size !== q.choices.length) fail(`${where}: duplicate choices`);
    if (!q.why) fail(`${where}: missing explanation`);
  });
}

const sorted = [...taught].sort((a, b) => a - b);
if (sorted.join() !== "1,2,3,4,5,6,7,8,9,10,11,12") {
  fail(`Each principle should be taught by exactly one lesson; found ${sorted.join(", ")}`);
}
for (const p of course.principles) {
  const lesson = course.modules.flatMap((m) => m.lessons).find((l) => l.id === p.lesson);
  if (!lesson) fail(`Principle ${p.n} points at missing lesson ${p.lesson}`);
  else if (lesson.principle !== p.n) fail(`Principle ${p.n} points at ${p.lesson}, which teaches ${lesson.principle}`);
}

if (problems.length) {
  console.error(`Course check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

const answers = course.modules.flatMap((m) => m.quiz.map((q) => q.a));
const spread = [0, 1, 2, 3].map((i) => answers.filter((a) => a === i).length);
console.log(
  `Course check passed: ${course.modules.length} modules, ${lessonIds.size} lessons, ${answers.length} questions. ` +
    `Right answers by position A–D: ${spread.join(" / ")}.`,
);

if (process.argv.includes("--check")) process.exit(0);

// ---------------------------------------------------------------- writers
const principle = (n) => course.principles.find((p) => p.n === n);
const letter = (i) => "ABCD"[i];

function moduleMarkdown(m) {
  const out = [];
  out.push(`# Module ${m.n} — ${m.title}`, "");
  out.push(`**The question:** ${m.question}`, "");
  out.push(m.summary, "");
  out.push(`**Principles in this module:** ${m.principles.map((n) => `${n}. ${principle(n).name}`).join(" · ")}`, "");

  m.lessons.forEach((l, i) => {
    out.push(`## Lesson ${i + 1}: ${l.title}`, "");
    if (l.principle) out.push(`*Principle ${l.principle} of 12*`, "");
    out.push(`**The tool:** ${l.tool}  `, `**The question it asks:** ${l.question}`, "");
    if (l.proverb) {
      out.push(`> ${l.proverb}${l.alsoProverb ? `  \n> ${l.alsoProverb}` : ""}`, "");
    }
    out.push("### The idea", "", l.idea, "");
    out.push("### Reach for it when", "", ...l.when.map((w) => `- ${w}`), "");
    out.push("### How to use it", "", ...l.steps.map((s, k) => `${k + 1}. ${s}`), "");
    if (l.tensions?.length) {
      out.push("### Common tensions", "");
      for (const t of l.tensions) {
        out.push(`- **${principle(t.between[0]).name} vs ${principle(t.between[1]).name}.** ${t.note}`);
      }
      out.push("");
    }
    out.push(`### Example: ${l.example.title}`, "", l.example.text, "");
    if (l.example.lines?.length) out.push(...l.example.lines.map((line) => `- ${line}`), "");
    out.push("### Watch out for", "", l.trap, "");
    out.push("### Try it tomorrow", "", l.tomorrow, "");
    if (l.pairs?.length && l.pairs.length < 12) {
      out.push(`**Works well with:** ${l.pairs.map((n) => principle(n).name).join(", ")}`, "");
    }
  });

  out.push("## Field note", "", m.fieldNote, "");
  out.push("## Quiz", "", `Five questions. Pass mark ${Math.round(course.passRatio * 100)}%.`, "");
  m.quiz.forEach((q, i) => {
    out.push(`**${i + 1}. ${q.q}**`, "");
    q.choices.forEach((c, k) => out.push(`- ${letter(k)}. ${c}`));
    out.push("", `<details><summary>Answer</summary>`, "", `**${letter(q.a)}.** ${q.why}`, "", `</details>`, "");
  });
  return out.join("\n");
}

function cardMarkdown() {
  const out = ["# The decision card", "", "All twelve principles as questions, in the order you’d use them.", ""];
  out.push("**The decision:** ____________________________________________", "");
  out.push("## The ethics filter", "");
  for (const e of course.ethics) out.push(`- **${e.name}.** ${e.ask}`);
  out.push("");
  for (const m of course.modules) {
    out.push(`## ${m.short}: ${m.question}`, "");
    for (const n of m.principles) {
      const p = principle(n);
      out.push(`- **${p.n}. ${p.name}** — ${p.question} *(tool: ${p.tool})*`);
    }
    out.push("");
  }
  out.push("## Your call", "", "- **Decision:**", "- **Finishable first step:**", "- **Check the signal log on:**", "");
  return out.join("\n");
}

function readme() {
  const out = [`# ${course.title}: ${course.subtitle}`, "", course.intro, "", course.order, ""];
  out.push("| Module | The question | Lessons |", "| --- | --- | --- |");
  for (const m of course.modules) {
    const file = `${String(m.n).padStart(2, "0")}-${slug(m.title)}.md`;
    out.push(`| [${m.n}. ${m.title}](${file}) | ${m.question} | ${m.lessons.map((l) => l.tool).join(" · ")} |`);
  }
  out.push("", "Plus: [the decision card](decision-card.md).", "");
  out.push("These files are generated from `content/course.js` by `node scripts/export.mjs`. Edit the source, not these.", "");
  return out.join("\n");
}

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const mdDir = join(root, "content/markdown");
rmSync(mdDir, { recursive: true, force: true });
mkdirSync(mdDir, { recursive: true });
for (const m of course.modules) {
  writeFileSync(join(mdDir, `${String(m.n).padStart(2, "0")}-${slug(m.title)}.md`), moduleMarkdown(m));
}
writeFileSync(join(mdDir, "decision-card.md"), cardMarkdown());
writeFileSync(join(mdDir, "README.md"), readme());
writeFileSync(join(root, "content/course.json"), JSON.stringify(course, null, 2) + "\n");
console.log("Wrote content/course.json and content/markdown/");
