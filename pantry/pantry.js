/* Puts the words (words.js), the jars (drawings.js) and the forest (forest.js) together. */
(() => {
  const { note, signature, shelves, pageTitle } = WORDS;
  const $ = s => document.querySelector(s);
  const safe = t => String(t).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
  const online = location.protocol.startsWith('http');

  document.title = pageTitle;

  /* the pinned note */
  const [hello, body, made, ...signoff] = note;
  $('#note').innerHTML = `<h1>${safe(hello)}</h1><p>${safe(body)}</p><p>${safe(made)}</p><p class="signoff">${signoff.map(safe).join('<br>')}</p>`;

  /* who sits on which shelf sign, and what fills the spare spots at the end of a shelf */
  const onSign = ['', 'goblinPeek', 'gnomeSit', 'goblinSit', 'gnomePeek', 'goblinPeek', 'gnomeSit', 'goblinSit', 'gnomePeek'];
  const spare = [['goblinJar', 'toadstools', 'candles'], ['gnomeBroom', 'candles', 'books'], ['goblinRead', 'toadstools', 'candles'], ['gnomeNap', 'books', 'toadstools'], ['gnomeBroom', 'candles', 'toadstools'], ['gnomeNap', 'candles', 'books'], ['goblinJar', 'books', 'candles'], ['goblinRead', 'candles', 'toadstools'], ['goblinJar', 'candles', 'books']];

  const address = app => `apps/${encodeURIComponent(app.folder)}/${app.openFolder && online ? '' : 'index.html'}`;
  const spot = app => {
    const inner = `<span class="thing">${DRAWINGS.draw(app.jar || app.folder)}</span><span class="plank"></span><span class="tag"><b>${safe(app.name)}</b> <span>${safe(app.line)}</span></span>`;
    return `<li>${app.folder ? `<a href="${address(app)}">${inner}</a>` : `<div class="resting">${inner}</div>`}</li>`;
  };
  $('#shelves').innerHTML = shelves.map((shelf, i) => {
    const n = shelf.apps.length;
    // a spare spot shows only at the column counts that would leave a gap there
    const gaps = [0, 1, 2].map(g => [2, 3, 4].filter(cols => (cols - n % cols) % cols > g).map(cols => `gap${cols}`).join(' '));
    const fill = gaps.map((cls, g) => cls && `<li class="spare ${cls}" aria-hidden="true"><span class="thing">${FOREST.who(spare[i % spare.length][g])}</span><span class="plank"></span></li>`).join('');
    const guest = onSign[i % onSign.length];
    return `<section class="shelf ${i % 2 ? 'odd' : 'even'}" aria-labelledby="shelf-${i}"><div class="sign"><div class="board">${guest ? `<span class="guest ${guest}" aria-hidden="true">${FOREST.who(guest)}</span>` : ''}<h2 id="shelf-${i}">${safe(shelf.name)}</h2></div><span class="lamp">${FOREST.who('hangingLantern')}</span></div><ul role="list">${shelf.apps.map(spot).join('')}${fill}</ul></section>`;
  }).join('');
  document.body.insertAdjacentHTML('afterbegin', DRAWINGS.defs);

  $('#signature').textContent = signature;
  $('#camp').innerHTML = FOREST.camp();
  $('#fork').innerHTML = `<span class="on-fork gnome">${FOREST.who('gnomeSit')}</span><span class="on-fork goblin">${FOREST.who('goblinSit')}</span><span class="owl">${FOREST.who('owl')}</span>`;
  $('#behind-note').innerHTML = FOREST.who('gnomePeek');
  $('#fireflies').innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37 + 9) % 97}%;top:${(i * 53 + 6) % 94}%;animation-duration:${11 + i % 5 * 3}s,${3 + i % 4}s;animation-delay:${-i * 2.3}s,${-i * 1.1}s"></i>`).join('');

  /* the tree and forest are drawn to fit the page, and redrawn if its size changes */
  const tree = $('#tree');
  let drawn = '', drawnSky = '';
  const grow = () => {
    const w = tree.clientWidth, h = tree.offsetHeight, hollow = $('#hollow'), sky = $('#fork').offsetHeight;
    const size = [w, h, sky, hollow.offsetTop].join();
    if (size !== drawn) { drawn = size; $('#trunk').innerHTML = FOREST.tree(w, h, sky, hollow.offsetTop, hollow.offsetTop + hollow.offsetHeight); }
    // phones change height as their address bar slides away; draw tall enough once and leave it
    const vw = document.documentElement.clientWidth, vh = Math.max(innerHeight, vw < 700 ? screen.height : 0), view = vw + ',' + (vw < 700 ? '' : vh);
    if (view !== drawnSky) { drawnSky = view; $('#forest').innerHTML = FOREST.backdrop(vw, vh, sky); }
  };
  grow();
  new ResizeObserver(grow).observe(tree);
  addEventListener('resize', grow);

  if (online && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
