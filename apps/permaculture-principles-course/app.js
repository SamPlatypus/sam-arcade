/*
 * Course player for content/course.js.
 * Views live on the URL hash: #home, #m1 … #m5, #m1-l1 …, #m1-quiz …, #card.
 * Progress, quiz scores, field notes and the decision card are kept in this
 * browser's localStorage under one key.
 */
{
  const C = window.COURSE;
  const app = document.getElementById("main");
  const progEl = document.getElementById("prog");
  const KEY = "twelve-principles:v1";
  const PASS = C.passRatio;

  const lessons = [];
  C.modules.forEach((m) => m.lessons.forEach((l, i) => lessons.push({ l, m, i })));
  const lessonById = new Map(lessons.map((x) => [x.l.id, x]));
  const moduleById = new Map(C.modules.map((m) => [m.id, m]));
  const pr = (n) => C.principles.find((p) => p.n === n);

  const blank = () => ({ done: {}, quizzes: {}, notes: {}, card: {} });
  const tidy = (v) => ({ ...blank(), ...(v && typeof v === "object" ? v : {}) });
  let store = blank();
  let drafts = {}; // module id -> answers in progress
  let marked = {}; // module id -> true once the current answers are marked
  let canStore = true;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pct = (x) => Math.round(x * 100);

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? tidy(JSON.parse(raw)) : null;
    } catch {
      canStore = false;
      return null;
    }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
    } catch {
      canStore = false;
    }
    hot();
  }
  function hot() {
    try {
      window.claude?.hot?.snapshot?.(() => ({ store, drafts, marked }));
    } catch {
      /* not running inside a host that keeps state */
    }
  }

  const tried = () => lessons.filter((x) => store.done[x.l.id]).length;
  const passed = (id) => (store.quizzes[id]?.best ?? 0) >= PASS;
  const passedCount = () => C.modules.filter((m) => passed(m.id)).length;
  function updateProg() {
    progEl.textContent = `${tried()} of ${lessons.length} tools tried · ${passedCount()} of ${C.modules.length} quizzes passed`;
  }

  /* ------------------------------------------------------------ home */
  function scene() {
    const stops = [
      [86, 412],
      [190, 384],
      [290, 346],
      [370, 300],
      [440, 268],
    ];
    const pts = [[22, 444], ...stops, [498, 254]];
    let d = `M${pts[0]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1.map((n) => n.toFixed(1))} ${c2.map((n) => n.toFixed(1))} ${p2}`;
    }
    const labelPos = [
      [114, 421, "start"],
      [218, 393, "start"],
      [318, 355, "start"],
      [398, 309, "start"],
      [412, 262, "end"],
    ];
    const stopsSvg = C.modules
      .map((m, i) => {
        const [x, y] = stops[i];
        const [lx, ly, anchor] = labelPos[i];
        return `<a href="#${m.id}" aria-label="Module ${m.n}: ${esc(m.title)}">
          <circle class="stop" cx="${x}" cy="${y}" r="21" fill="var(--sun)" stroke="#fff" stroke-width="3"/>
          <text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="central" font-family="Archivo, sans-serif" font-weight="800" font-size="22" fill="var(--sun-ink)">${m.n}</text>
          <text class="lbl" x="${lx}" y="${ly}" text-anchor="${anchor}" font-family="Archivo, sans-serif" font-weight="800" font-size="21" fill="#fff" stroke="rgb(0 0 0 / .35)" stroke-width="4" paint-order="stroke">${esc(m.short)}</text>
        </a>`;
      })
      .join("");
    return `<svg viewBox="0 0 640 440" role="img" aria-labelledby="scene-t">
      <title id="scene-t">A hillside path with five numbered stops leading up to a small house with a rain tank, past a fruit tree, a vegetable bed and a pond.</title>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
      </defs>
      <rect width="640" height="440" fill="url(#sky)"/>
      <circle cx="560" cy="92" r="74" fill="var(--sun)" opacity=".22"/>
      <circle cx="560" cy="92" r="46" fill="var(--sun)"/>
      <g fill="var(--wall)" opacity=".7"><ellipse cx="170" cy="86" rx="46" ry="15"/><ellipse cx="204" cy="74" rx="30" ry="16"/><ellipse cx="140" cy="78" rx="22" ry="11"/></g>
      <path d="M0 232C90 192 180 202 260 222S430 182 520 202 610 216 640 206V440H0Z" fill="var(--hill-far)"/>
      <g fill="var(--canopy)" opacity=".55"><circle cx="300" cy="204" r="11"/><circle cx="318" cy="200" r="13"/><circle cx="560" cy="200" r="10"/><circle cx="58" cy="214" r="12"/></g>
      <path d="M0 292C120 252 230 252 330 272S520 232 640 252V440H0Z" fill="var(--hill-mid)"/>
      <g>
        <rect x="470" y="212" width="56" height="40" fill="var(--wall)"/>
        <path d="M526 212H470L498 186Z" fill="var(--wall)" opacity=".6"/>
        <path d="M460 215L498 183 536 215Z" fill="var(--roof)"/>
        <rect x="492" y="230" width="13" height="22" rx="2" fill="var(--trunk)"/>
        <rect x="476" y="222" width="11" height="11" fill="var(--sky1)" stroke="var(--roof)" stroke-width="2"/>
        <path d="M534 215V226" stroke="var(--roof)" stroke-width="3"/>
        <rect x="530" y="224" width="20" height="28" rx="5" fill="var(--wall)" stroke="var(--roof)" stroke-width="2"/>
        <path d="M532 236H548" stroke="var(--roof)" stroke-width="1.5" opacity=".6"/>
        <ellipse cx="498" cy="253" rx="40" ry="4" fill="#000" opacity=".12"/>
      </g>
      <g>
        <rect x="380" y="234" width="46" height="12" rx="6" fill="var(--trunk)"/>
        <g fill="var(--canopy-lit)"><circle cx="390" cy="231" r="6"/><circle cx="403" cy="229" r="7"/><circle cx="416" cy="231" r="6"/></g>
      </g>
      <path d="M0 362C140 332 260 342 380 362S560 342 640 352V440H0Z" fill="var(--hill-near)"/>
      <ellipse cx="114" cy="312" rx="54" ry="8" fill="#000" opacity=".15"/>
      <rect x="105" y="238" width="15" height="74" rx="4" fill="var(--trunk)"/>
      <g fill="var(--canopy)"><circle cx="112" cy="214" r="50"/><circle cx="80" cy="240" r="32"/><circle cx="146" cy="236" r="34"/></g>
      <g fill="var(--canopy-lit)"><circle cx="98" cy="198" r="22"/><circle cx="74" cy="230" r="12"/></g>
      <g fill="var(--sun)"><circle cx="128" cy="222" r="5"/><circle cx="92" cy="244" r="5"/><circle cx="150" cy="246" r="5"/><circle cx="116" cy="186" r="4"/></g>
      <path d="M408 394C410 372 452 364 482 371S544 380 536 399 472 422 442 416 406 410 408 394Z" fill="var(--water)" stroke="var(--water-edge)" stroke-width="7" stroke-linejoin="round"/>
      <path d="M446 384C462 380 482 381 500 386" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45" fill="none"/>
      <g stroke="var(--canopy-lit)" stroke-width="3" stroke-linecap="round"><path d="M540 396V374"/><path d="M548 398V380"/><path d="M533 400V384"/></g>
      <path d="${d}" fill="none" stroke="var(--path)" stroke-width="15" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 12" stroke-linecap="round" opacity=".55"/>
      ${stopsSvg}
    </svg>`;
  }

  function homeView() {
    const next = lessons.find((x) => !store.done[x.l.id]);
    const cta = next
      ? `<a class="btn sun" href="#${next.l.id}">${tried() ? "Continue" : "Start"} · ${esc(next.l.tool)}</a>`
      : `<a class="btn sun" href="#card">Open the decision card</a>`;
    const rows = C.modules
      .map((m) => {
        const n = m.lessons.filter((l) => store.done[l.id]).length;
        const q = store.quizzes[m.id];
        const quiz = q ? (passed(m.id) ? `Quiz passed · best ${pct(q.best)}%` : `Quiz best ${pct(q.best)}% · not passed yet`) : "Quiz not taken";
        return `<li><a class="mod" href="#${m.id}">
          <span class="num" aria-hidden="true">${m.n}</span>
          <div><h3>${esc(m.title)}</h3><p class="q">${esc(m.question)}</p></div>
          <ul class="tools" aria-label="Lessons">${m.lessons
            .map((l) => `<li>${l.principle ? `<b>${l.principle}</b> ${esc(pr(l.principle).name)}` : `<b>+</b> ${esc(l.tool)}`}</li>`)
            .join("")}</ul>
          <div class="stat"><span>${n} of 3 tools tried</span><span class="bar"><i style="width:${(n / 3) * 100}%"></i></span><span>${quiz}</span></div>
        </a></li>`;
      })
      .join("");
    return `
    <section class="band hero">
      <div class="wrap hero-grid">
        <div>
          <p class="kick">A beginner permaculture course</p>
          <h1>${esc(C.title)}</h1>
          <p class="sub">${esc(C.subtitle)}</p>
          <p class="lede">${esc(C.intro)}</p>
          <div class="actions">${cta}<a class="btn ghost" href="#card">Open the decision card</a></div>
          <p class="meta">5 modules · 15 tools · 5 quizzes · about five minutes to read each tool and fifteen to try it.</p>
        </div>
        <figure class="scene">${scene()}
          <figcaption>Five stops on one path: look, gather, connect, act, adapt. Tap a stop to open its module.</figcaption>
        </figure>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <div class="sec-head"><h2>Five questions every decision asks</h2><p class="muted">${esc(C.order)}</p></div>
        <ol class="mods">${rows}</ol>
      </div>
    </section>
    <section class="band ethics">
      <div class="wrap">
        <h2>Run every idea through three ethics</h2>
        <p class="muted" style="margin-top:8px;max-width:62ch">The principles tell you how. The ethics tell you whether. Lesson 1 turns them into a three-question filter that every other tool feeds into.</p>
        <div class="eth-grid">${C.ethics
          .map((e) => `<div class="eth"><h3>${esc(e.name)}</h3><p>${esc(e.line)}</p><p class="ask">Ask: ${esc(e.ask)}</p></div>`)
          .join("")}</div>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <h2>Five minutes to read, fifteen to try</h2>
        <ol class="how">${C.howItWorks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
      </div>
    </section>`;
  }

  /* ------------------------------------------------------------ module */
  function moduleView(m) {
    const prev = moduleById.get(`m${m.n - 1}`);
    const next = moduleById.get(`m${m.n + 1}`);
    const q = store.quizzes[m.id];
    const quizTag = q ? (passed(m.id) ? `Passed · ${pct(q.best)}%` : `Best ${pct(q.best)}%`) : "Not taken";
    const note = store.notes[m.id] ?? "";
    return `
    <section class="band phead">
      <div class="wrap">
        <p class="crumb"><a href="#home">Course</a> · Module ${m.n} of ${C.modules.length}</p>
        <h1>${esc(m.title)}</h1>
        <p class="q">${esc(m.question)}</p>
        <p class="lede">${esc(m.summary)}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap mgrid">
        <div>
          <h2>Three tools</h2>
          <ol class="lessons">${m.lessons
            .map((l, i) => {
              const done = !!store.done[l.id];
              return `<li><a class="lcard" href="#${l.id}">
                <div><p class="meta">Lesson ${i + 1}${l.principle ? ` · Principle ${l.principle}: ${esc(pr(l.principle).name)}` : ""}</p><h3>${esc(l.tool)}</h3></div>
                <span class="tag${done ? " done" : ""}">${done ? "Tried" : "Not tried"}</span>
                <p class="ask">“${esc(l.question)}”</p>
              </a></li>`;
            })
            .join("")}</ol>
          <a class="quizcard" href="#${m.id}-quiz">
            <div><h3>Module quiz · five questions</h3><p>Pass mark ${pct(PASS)}%. Retakes keep your best score.</p></div>
            <span class="tag${passed(m.id) ? " done" : ""}">${quizTag}</span>
          </a>
        </div>
        <aside class="note">
          <h2>Field note</h2>
          <p>${esc(m.fieldNote)}</p>
          <label class="small" for="note-${m.id}" style="display:block;margin-top:12px">Your note</label>
          <textarea id="note-${m.id}" data-note="${m.id}" rows="8" placeholder="Write from the place you actually have.">${esc(note)}</textarea>
          <p class="small" id="note-count">${note.trim().length} characters · ${canStore ? "saved in this browser" : "this browser won’t keep notes, so copy them somewhere safe"}</p>
        </aside>
      </div>
      <nav class="wrap pn" aria-label="Modules">
        ${prev ? `<a class="btn quiet" href="#${prev.id}">Module ${prev.n} · ${esc(prev.title)}</a>` : `<a class="btn quiet" href="#home">Course overview</a>`}
        ${next ? `<a class="btn" href="#${next.id}">Module ${next.n} · ${esc(next.title)}</a>` : `<a class="btn" href="#card">Open the decision card</a>`}
      </nav>
    </section>`;
  }

  /* ------------------------------------------------------------ lesson */
  function lessonView({ l, m, i }) {
    const p = l.principle ? pr(l.principle) : null;
    const nextL = m.lessons[i + 1];
    const prevL = m.lessons[i - 1];
    const next = nextL ? [`#${nextL.id}`, `Next · ${nextL.tool}`] : [`#${m.id}-quiz`, "Take the module quiz"];
    const prev = prevL ? [`#${prevL.id}`, `Back · ${prevL.tool}`] : [`#${m.id}`, `Module ${m.n} overview`];
    const done = !!store.done[l.id];
    const proverb = l.proverb
      ? `<p class="proverb"><b>Holmgren’s proverb:</b> “${esc(l.proverb)}”${l.alsoProverb ? ` — and “${esc(l.alsoProverb)}”` : ""}</p>`
      : "";
    const tensions = l.tensions?.length
      ? `<h2>Common tensions</h2><ul class="tension">${l.tensions
          .map((t) => `<li><b>${esc(pr(t.between[0]).name)} vs ${esc(pr(t.between[1]).name)}</b>${esc(t.note)}</li>`)
          .join("")}</ul>`
      : "";
    const lines = l.example.lines?.length ? `<ul>${l.example.lines.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    const all = l.pairs.length >= 12;
    const pairs = l.pairs
      .filter((n) => n !== l.principle)
      .map((n) => {
        const q = pr(n);
        return `<li><a href="#${q.lesson}"><b>${q.n}</b><span>${esc(q.name)}<br><span class="muted">${esc(q.tool)}</span></span></a></li>`;
      })
      .join("");
    return `
    <section class="band phead">
      <div class="wrap">
        <p class="crumb"><a href="#${m.id}">Module ${m.n} · ${esc(m.title)}</a> · Lesson ${i + 1} of 3</p>
        <p class="kick">${p ? `Principle ${p.n} of 12 · ${esc(p.name)}` : "Framework tool"}</p>
        <h1>${esc(l.tool)}</h1>
        <p class="q">“${esc(l.question)}”</p>
        ${proverb}
      </div>
    </section>
    <section class="band">
      <div class="wrap lgrid">
        <article class="lesson">
          <h2>The idea</h2>
          <p>${esc(l.idea)}</p>
          <h2>Reach for it when</h2>
          <ul>${l.when.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>
          <h2>How to use it</h2>
          <ol class="steps">${l.steps.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol>
          ${tensions}
          <h2>Example: ${esc(l.example.title)}</h2>
          <div class="example"><p>${esc(l.example.text)}</p>${lines}</div>
          <h2>Watch out for</h2>
          <p class="trap">${esc(l.trap)}</p>
        </article>
        <aside>
          <div class="tomorrow">
            <h2>Try it tomorrow</h2>
            <p>${esc(l.tomorrow)}</p>
            <button type="button" class="btn" id="tried" data-lesson="${l.id}" aria-pressed="${done}">${done ? "Tried · mark as not yet" : "I’ve tried this tool"}</button>
            ${l.id === "m5-l3" ? `<a class="btn" href="#card">Open the decision card</a>` : ""}
          </div>
          <div class="pairs">
            <h3>${all ? "All twelve tools" : "Works well with"}</h3>
            <ul>${pairs}</ul>
          </div>
        </aside>
      </div>
      <nav class="wrap pn" aria-label="Lesson">
        <a class="btn quiet" href="${prev[0]}">${esc(prev[1])}</a>
        <a class="btn" href="${next[0]}">${esc(next[1])}</a>
      </nav>
    </section>`;
  }

  /* ------------------------------------------------------------ quiz */
  function quizView(m) {
    const qz = m.quiz;
    const ans = drafts[m.id] || (drafts[m.id] = qz.map(() => -1));
    const isMarked = !!marked[m.id];
    const score = qz.reduce((s, q, i) => s + (ans[i] === q.a ? 1 : 0), 0) / qz.length;
    const complete = ans.every((a) => a >= 0);
    const prior = store.quizzes[m.id];
    const next = moduleById.get(`m${m.n + 1}`);
    const items = qz
      .map(
        (q, i) => `<li><fieldset>
          <legend>${i + 1}. ${esc(q.q)}</legend>
          <div class="opts">${q.choices
            .map((c, k) => {
              const sel = ans[i] === k;
              const cls = isMarked ? (k === q.a ? " right" : sel ? " wrong" : "") : "";
              const mark = isMarked ? (k === q.a ? (sel ? "Your answer · right" : "Right answer") : sel ? "Your answer" : "") : "";
              return `<label class="opt${cls}" for="${m.id}-q${i}-${k}">
                <input type="radio" name="${m.id}-q${i}" id="${m.id}-q${i}-${k}" data-module="${m.id}" data-q="${i}" value="${k}"${sel ? " checked" : ""}>
                <span>${esc(c)}</span>${mark ? `<span class="mark">${mark}</span>` : ""}
              </label>`;
            })
            .join("")}</div>
          ${isMarked ? `<p class="why">${esc(q.why)}</p>` : ""}
        </fieldset></li>`,
      )
      .join("");
    const ok = score >= PASS;
    const after =
      isMarked && ok
        ? next
          ? `<a class="btn sun" href="#${next.id}">Next module · ${esc(next.title)}</a>`
          : `<a class="btn sun" href="#card">Open the decision card</a>`
        : "";
    return `
    <section class="band phead">
      <div class="wrap">
        <p class="crumb"><a href="#${m.id}">Module ${m.n} · ${esc(m.title)}</a> · Quiz</p>
        <h1>Quiz · ${esc(m.title)}</h1>
        <p class="lede">Five questions on this module’s tools. Pass mark ${pct(PASS)}%.${
          prior ? ` Best so far: ${pct(prior.best)}% from ${prior.attempts} sitting${prior.attempts === 1 ? "" : "s"}.` : ""
        }</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <ol class="quiz">${items}</ol>
        <div class="result" id="result">
          <button type="button" class="btn" id="mark" data-module="${m.id}"${complete ? "" : " disabled"}>Mark this sitting</button>
          ${
            isMarked
              ? `<p class="score ${ok ? "pass" : "fail"}" tabindex="-1" id="score">${pct(score)}% · ${ok ? "Pass" : "Not yet — the notes above say why"}</p>
                 <button type="button" class="btn quiet" id="retake" data-module="${m.id}">Start a fresh sitting</button>`
              : `<p class="small" id="hint">${complete ? "Ready to mark." : `Answer all ${qz.length} to mark.`}</p>`
          }
          ${after}
        </div>
      </div>
    </section>`;
  }

  function markQuiz(id) {
    const m = moduleById.get(id);
    const ans = drafts[id];
    const score = m.quiz.reduce((s, q, i) => s + (ans[i] === q.a ? 1 : 0), 0) / m.quiz.length;
    const prev = store.quizzes[id];
    store.quizzes[id] = {
      best: Math.max(prev?.best ?? 0, score),
      attempts: (prev?.attempts ?? 0) + 1,
      answers: ans.slice(),
      last: score,
    };
    marked[id] = true;
    save();
    render();
    const el = document.getElementById("score");
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center" });
  }

  /* ------------------------------------------------------------ decision card */
  function cardView() {
    const v = (id) => esc(store.card[id] ?? "");
    const field = (id, label, hint, rows = 2) =>
      `<div class="field"><label for="${id}">${label}<span class="hint">${hint}</span></label><textarea id="${id}" rows="${rows}">${v(id)}</textarea></div>`;
    const groups = C.modules
      .map(
        (m) => `<section class="group">
          <h2>${esc(m.short)}<small>${esc(m.question)}</small></h2>
          ${m.principles
            .map((n) => {
              const p = pr(n);
              return `<div class="field">
                <label for="card-p${n}">${n}. ${esc(p.name)}<span class="hint">${esc(p.question)}</span></label>
                <textarea id="card-p${n}" rows="2">${v(`card-p${n}`)}</textarea>
                <a class="tool" href="#${p.lesson}">Tool: ${esc(p.tool)}</a>
              </div>`;
            })
            .join("")}
        </section>`,
      )
      .join("");
    return `
    <section class="band phead">
      <div class="wrap">
        <p class="crumb"><a href="#home">Course</a> · Decision card</p>
        <h1>Decision card</h1>
        <p class="q">Twelve questions, one decision.</p>
        <p class="lede">All twelve principles as questions, in the order you’d use them. Write a line for the ones that matter and skip the ones that don’t. Look for the one or two answers that change your plan. ${
          canStore ? "Your answers stay in this browser." : "This browser won’t keep your answers, so copy them when you’re done."
        }</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap card-grid">
        <div class="field">
          <label for="card-decision">The decision<span class="hint">One sentence: “I’m going to…”</span></label>
          <input type="text" id="card-decision" value="${v("card-decision")}" placeholder="I’m going to…" autocomplete="off">
        </div>
        <section class="group">
          <h2>The ethics filter<small>If any answer makes you wince, change the plan, not the answer.</small></h2>
          ${C.ethics.map((e) => field(`card-${e.id}`, esc(e.name), esc(e.ask))).join("")}
        </section>
        ${groups}
        <section class="group decide">
          <h2>Your call</h2>
          <div class="cols">
            ${field("card-choice", "Decision", "What you’ll do, and the answer that changed your mind.", 3)}
            ${field("card-first", "Finishable first step", "Small enough to do this weekend.", 3)}
          </div>
          <div class="field" style="max-width:260px">
            <label for="card-check">Check the signal log on<span class="hint">A date to look at what happened.</span></label>
            <input type="date" id="card-check" value="${v("card-check")}">
          </div>
        </section>
        <div class="actions" style="margin-top:0">
          <button type="button" class="btn" id="copy">Copy as text</button>
          <button type="button" class="btn quiet" id="clear">Clear the card</button>
          <span id="clear-confirm" hidden>
            <button type="button" class="btn" id="clear-yes" style="background:var(--bad)">Yes, clear every answer</button>
            <button type="button" class="btn quiet" id="clear-no">Keep them</button>
          </span>
          <p class="status" id="status" aria-live="polite"></p>
        </div>
        <textarea class="copybox" id="copybox" readonly hidden aria-label="Decision card as text"></textarea>
      </div>
    </section>`;
  }

  function cardText() {
    const c = store.card;
    const out = [];
    const line = (label, id) => out.push(`${label}: ${(c[id] || "").trim() || "—"}`);
    out.push(`DECISION CARD — ${C.title}`, "");
    line("Decision", "card-decision");
    out.push("", "Ethics filter");
    C.ethics.forEach((e) => line(`  ${e.name}`, `card-${e.id}`));
    C.modules.forEach((m) => {
      out.push("", `${m.short}: ${m.question}`);
      m.principles.forEach((n) => line(`  ${n}. ${pr(n).name}`, `card-p${n}`));
    });
    out.push("", "Your call");
    line("  Decision", "card-choice");
    line("  Finishable first step", "card-first");
    line("  Check the signal log on", "card-check");
    return out.join("\n");
  }

  /* ------------------------------------------------------------ routing */
  function view() {
    const h = location.hash.replace(/^#/, "");
    const quiz = /^(m\d)-quiz$/.exec(h);
    if (h === "card") return ["card", cardView()];
    if (moduleById.has(h)) return ["module", moduleView(moduleById.get(h))];
    if (quiz && moduleById.has(quiz[1])) return ["quiz", quizView(moduleById.get(quiz[1]))];
    if (lessonById.has(h)) return ["lesson", lessonView(lessonById.get(h))];
    return ["home", homeView()];
  }

  function render() {
    const keep = document.activeElement?.id;
    const [name, html] = view();
    app.innerHTML = html;
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === "card" ? name === "card" : name !== "card";
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    updateProg();
    if (keep) document.getElementById(keep)?.focus({ preventScroll: true });
  }

  addEventListener("hashchange", () => {
    document.activeElement?.blur();
    render();
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  });

  app.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const id = b.dataset.module;
    if (b.id === "tried") {
      const key = b.dataset.lesson;
      store.done[key] = !store.done[key];
      if (!store.done[key]) delete store.done[key];
      save();
      render();
    } else if (b.id === "mark" && id) {
      markQuiz(id);
    } else if (b.id === "retake" && id) {
      drafts[id] = moduleById.get(id).quiz.map(() => -1);
      marked[id] = false;
      hot();
      render();
      window.scrollTo(0, 0);
      document.querySelector(".quiz input")?.focus({ preventScroll: true });
    } else if (b.id === "copy") {
      const text = cardText();
      const status = document.getElementById("status");
      const box = document.getElementById("copybox");
      const fallback = () => {
        box.hidden = false;
        box.value = text;
        box.focus();
        box.select();
        status.textContent = "Copying isn’t allowed here — the text is selected below, ready to copy.";
      };
      try {
        navigator.clipboard.writeText(text).then(() => {
          status.textContent = "Copied. Paste it into a note or an email.";
        }, fallback);
      } catch {
        fallback();
      }
    } else if (b.id === "clear") {
      document.getElementById("clear-confirm").hidden = false;
      document.getElementById("clear-no").focus();
    } else if (b.id === "clear-no") {
      document.getElementById("clear-confirm").hidden = true;
      document.getElementById("clear").focus();
    } else if (b.id === "clear-yes") {
      store.card = {};
      save();
      render();
      document.getElementById("status").textContent = "Card cleared.";
      document.getElementById("card-decision").focus();
    }
  });

  app.addEventListener("change", (e) => {
    const t = e.target;
    if (t.type !== "radio" || !t.dataset.module) return;
    const id = t.dataset.module;
    drafts[id][Number(t.dataset.q)] = Number(t.value);
    hot();
    if (marked[id]) {
      marked[id] = false;
      render();
      return;
    }
    const complete = drafts[id].every((a) => a >= 0);
    document.getElementById("mark").disabled = !complete;
    const hint = document.getElementById("hint");
    if (hint) hint.textContent = complete ? "Ready to mark." : `Answer all ${drafts[id].length} to mark.`;
  });

  app.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.note) {
      store.notes[t.dataset.note] = t.value;
      const count = document.getElementById("note-count");
      if (count) count.textContent = `${t.value.trim().length} characters · ${canStore ? "saved in this browser" : "this browser won’t keep notes, so copy them somewhere safe"}`;
      save();
    } else if (t.id?.startsWith("card-")) {
      if (t.value) store.card[t.id] = t.value;
      else delete store.card[t.id];
      save();
    }
  });

  function start(data) {
    const saved = load();
    if (saved) store = saved;
    else if (data?.store) store = tidy(data.store);
    if (data?.drafts && typeof data.drafts === "object") drafts = data.drafts;
    if (data?.marked && typeof data.marked === "object") marked = data.marked;
    document.getElementById("credits").innerHTML =
      C.credits.map((c) => `<p>${esc(c)}</p>`).join("") + `<p>Your progress, notes and answers are kept in this browser only.</p>`;
    render();
    hot();
  }

  const host = window.claude?.hot;
  if (host?.ready) host.ready(start);
  else start(host?.data ?? {});
}
