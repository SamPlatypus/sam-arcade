/* The drawn jars and objects, one per app, keyed by the app's folder name.
   Every drawing sits in a 120 x 120 box and stands on the line y = 116. */
window.DRAWINGS = (() => {
  const INK = '#1d110a';
  let id = 0;
  // small drawing helpers. Shapes are ink-outlined by default; plain() drops the outline.
  const p = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const c = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const e = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
  const r = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
  const line = (d, colour, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" ${more}/>`;
  const plain = (...s) => `<g stroke="none">${s.join('')}</g>`;
  const glow = (x, y, rad, name) => c(x, y, rad, `url(#glow-${name})`, 'stroke="none"');
  const inside = (d, ...s) => { const k = 'in' + (++id); return `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${s.join('')}</g>`; };
  const each = (list, f) => list.map(f).join('');
  const star = (x, y, s, fill = '#fff1c4') => p(`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`, fill, 'stroke="none"');
  const dots = (list, fill = '#fff1c4') => plain(each(list, ([x, y, s]) => c(x, y, s || 1, fill)));
  const flame = (x, y, s) => plain(
    p(`M${x} ${y}C${x - s} ${y} ${x - s * .9} ${y - s * .9} ${x - s * .3} ${y - s * 1.3}C${x - s * .3} ${y - s * .9} ${x} ${y - s * 1.2} ${x + s * .1} ${y - s * 2.1}C${x + s * .6} ${y - s * 1.4} ${x + s} ${y} ${x} ${y}Z`, '#e8662c'),
    p(`M${x} ${y}C${x - s * .6} ${y} ${x - s * .5} ${y - s * .6} ${x} ${y - s * 1.2}C${x + s * .5} ${y - s * .6} ${x + s * .55} ${y} ${x} ${y}Z`, '#ffc44d'));
  const pine = (x, y, h, fill) => p(`M${x} ${y - h}L${x + h * .2} ${y - h * .6}H${x + h * .1}L${x + h * .3} ${y - h * .28}H${x + h * .14}L${x + h * .36} ${y}H${x - h * .36}L${x - h * .14} ${y - h * .28}H${x - h * .3}L${x - h * .1} ${y - h * .6}H${x - h * .2}Z`, fill, 'stroke="none"');

  // glassware
  const SHAPE = {
    mason: 'M31 38C23 42 20 49 20 58V103Q20 116 33 116H87Q100 116 100 103V58C100 49 97 42 89 38Z',
    round: 'M47 32V41C27 45 13 60 13 80C13 102 32 116 60 116S107 102 107 80C107 60 93 45 73 41V32Z',
    tall: 'M44 28V40C34 44 31 50 31 58V105Q31 116 42 116H78Q89 116 89 105V58C89 50 86 44 76 40V28Z',
    flask: 'M50 28V50L20 100Q12 116 28 116H92Q108 116 100 100L70 50V28Z',
    dome: 'M20 104V58C20 30 38 14 60 14S100 30 100 58V104Z',
    squat: 'M26 60C14 66 11 77 11 88C11 106 21 116 36 116H84C99 116 109 106 109 88C109 77 106 66 94 60Z'
  };
  const SHINE = {
    mason: 'M28 54V98M34 48C31 50 29 52 28.5 54',
    round: 'M24 88C20 74 26 60 40 52',
    tall: 'M38 58V102',
    flask: 'M54 54L31 94',
    dome: 'M29 92V60C29 46 34 36 42 29',
    squat: 'M20 92C18 80 22 72 30 67'
  };
  const lid = (a = '#b9b4a6', b = '#7f7a6e') => r(28, 23, 64, 15, a, 3) + plain(r(29, 32, 62, 5, b), r(33, 25.5, 20, 3, 'rgba(255,255,255,.45)', 1.5)) + line('M28 31H92', INK, 1.2);
  const cork = (x1, x2, y, h = 14) => p(`M${x1 - 1} ${y}H${x2 + 1}L${x2 - 2} ${y + h}H${x1 + 2}Z`, 'url(#cork)') + plain(c(x1 + 6, y + 4, 1.2, '#7b4f28'), c(x2 - 8, y + 7, 1.4, '#7b4f28'), c(x1 + 14, y + 8, 1, '#7b4f28'));
  const stopper = (fill = '#9fc3c4') => c(60, 14, 8, fill) + r(50, 21, 20, 8, fill, 2) + plain(c(57, 11, 2.4, 'rgba(255,255,255,.7)'));
  const cloth = (a, b, y = 0) => {
    const d = `M22 ${54 + y}C28 ${28 + y} 92 ${28 + y} 98 ${54 + y}C93 ${62 + y} 87 ${54 + y} 81 ${61 + y}C75 ${54 + y} 69 ${62 + y} 61 ${56 + y}C53 ${62 + y} 47 ${54 + y} 40 ${61 + y}C34 ${54 + y} 27 ${62 + y} 22 ${54 + y}Z`;
    return p(d, a) + inside(d, plain(each([28, 42, 56, 70, 84], x => r(x, 25 + y, 6, 40, b)), each([34, 46, 58], h => r(20, h + y, 80, 4, b)))) + p(d) + line(`M27 ${50 + y}C40 ${45 + y} 80 ${45 + y} 93 ${50 + y}`, '#e8d9b4', 2.5);
  };
  const jar = (kind, contents, top = '', tint = 'rgba(176,214,208,.16)') =>
    p(SHAPE[kind], tint) + inside(SHAPE[kind], contents) + p(SHAPE[kind], 'url(#glass)') +
    line(SHINE[kind], 'rgba(255,255,255,.62)', 3) + (kind === 'dome' ? r(14, 103, 92, 13, 'url(#wood)', 4) + c(60, 10, 5, 'url(#brass)') + line('M18 108H102', 'rgba(255,220,160,.35)', 1.5) : '') + top;
  const night = plain(r(0, 0, 120, 120, 'url(#night)'));
  const stand = (x = 60, w = 44) => p(`M${x - 5} 96H${x + 5}V106H${x + w / 2}Q${x + w / 2 + 3} 116 ${x + w / 2} 116H${x - w / 2}Q${x - w / 2 - 3} 116 ${x - w / 2} 106H${x - 5}Z`, 'url(#wood)');
  const globe = (x, y, rad, sea, ...land) => { const d = `M${x - rad} ${y}a${rad} ${rad} 0 1 0 ${rad * 2} 0a${rad} ${rad} 0 1 0 ${-rad * 2} 0Z`; return p(d, sea) + inside(d, ...land, plain(c(x, y, rad, 'url(#ball)'))) + p(d); };
  const ball = (x, y, rad, fill) => c(x, y, rad, fill) + plain(c(x, y, rad, 'url(#ball)'));
  const gem = (x, y, s, a, b) => p(`M${x - s} ${y}L${x - s * .5} ${y - s * .7}H${x + s * .5}L${x + s} ${y}L${x} ${y + s}Z`, a) + plain(p(`M${x - s * .4} ${y}L${x} ${y + s}L${x + s * .4} ${y}Z`, b), p(`M${x - s * .5} ${y - s * .7}H${x}L${x - s * .4} ${y}H${x - s}Z`, 'rgba(255,255,255,.4)'));

  // the Mandelbrot set's outline, worked out from its real shape
  const mandel = (() => {
    let d = '';
    for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2; d += (i ? 'L' : 'M') + ((Math.cos(t) / 2 - Math.cos(2 * t) / 4) * 100).toFixed(1) + ' ' + ((Math.sin(t) / 2 - Math.sin(2 * t) / 4) * 100).toFixed(1); }
    const bulb = (x, y, q) => `M${x - q} ${y}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`;
    return d + 'Z' + bulb(-100, 0, 26) + bulb(-12.5, 74, 10.5) + bulb(-12.5, -74, 10.5) + bulb(-131, 0, 7) + bulb(-100, 29, 4.5) + bulb(-100, -29, 4.5) + bulb(28, 53, 5) + bulb(28, -53, 5) + bulb(-48, 58, 4.5) + bulb(-48, -58, 4.5);
  })();
  const mandelAt = (x, y, s, turn, fill, more = '') => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="${mandel}" fill="${fill}" ${more}/></g>`;

  const face = (x, y, mood = 'smile') => plain(c(x - 4, y - 1, 1.5, INK), c(x + 4, y - 1, 1.5, INK)) + line({ smile: `M${x - 4} ${y + 3}Q${x} ${y + 7} ${x + 4} ${y + 3}`, flat: `M${x - 3} ${y + 4}H${x + 3}`, oh: `M${x - 1.5} ${y + 4}a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0`, sad: `M${x - 4} ${y + 6}Q${x} ${y + 2} ${x + 4} ${y + 6}` }[mood], INK, 1.6);
  const note = (x, y, fill, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + plain(e(0, 0, 4, 3, fill, 'transform="rotate(-18)"')) + line('M3.5 -1V-14Q9 -12 9 -6', fill, 2) + '</g>';
  const digit = (x, y, t, fill = '#fff4d6', size = 11) => `<text x="${x}" y="${y}" fill="${fill}" stroke="none" font-size="${size}" font-family="Alegreya Sans,sans-serif" font-weight="700" text-anchor="middle">${t}</text>`;

  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="glass"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity=".02"/><stop offset=".8" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#ffdca0" stop-opacity=".26"/></linearGradient>
    <linearGradient id="cork"><stop stop-color="#dcb078"/><stop offset="1" stop-color="#93663a"/></linearGradient>
    <linearGradient id="brass" x2="1" y2="1"><stop stop-color="#ffe49a"/><stop offset=".5" stop-color="#d49f45"/><stop offset="1" stop-color="#87591f"/></linearGradient>
    <linearGradient id="wood" x2=".3" y2="1"><stop stop-color="#bd8450"/><stop offset="1" stop-color="#70451f"/></linearGradient>
    <linearGradient id="dark-wood" x2=".3" y2="1"><stop stop-color="#8a5732"/><stop offset="1" stop-color="#4a2b15"/></linearGradient>
    <linearGradient id="iron" x2="1" y2="1"><stop stop-color="#8b8f99"/><stop offset="1" stop-color="#363a45"/></linearGradient>
    <linearGradient id="clay" x2="1" y2=".4"><stop stop-color="#e0906a"/><stop offset="1" stop-color="#9a4a2c"/></linearGradient>
    <linearGradient id="cream" x2="1" y2="1"><stop stop-color="#f7ead0"/><stop offset="1" stop-color="#c9ae83"/></linearGradient>
    <linearGradient id="night" x2="0" y2="1"><stop stop-color="#141a45"/><stop offset="1" stop-color="#46508f"/></linearGradient>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#5a3f7a"/><stop offset=".55" stop-color="#d9795f"/><stop offset="1" stop-color="#f7c274"/></linearGradient>
    <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#1c2357"/><stop offset=".6" stop-color="#7a4f8c"/><stop offset="1" stop-color="#f2a56b"/></linearGradient>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="#5cc3bd"/><stop offset="1" stop-color="#1b6570"/></linearGradient>
    <linearGradient id="rainbow"><stop stop-color="#ef6a6a"/><stop offset=".25" stop-color="#f5b34c"/><stop offset=".5" stop-color="#8fd07a"/><stop offset=".75" stop-color="#62b6e8"/><stop offset="1" stop-color="#b98be0"/></linearGradient>
    <radialGradient id="ball" cx=".35" cy=".3" r=".8"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0a0520" stop-opacity=".55"/></radialGradient>
    ${each([['amber', '#ffc25c'], ['blue', '#7fc6ff'], ['green', '#b5f08a'], ['pink', '#ff8fc0'], ['violet', '#b69bff'], ['red', '#ff7a6a']], ([n, col]) => `<radialGradient id="glow-${n}"><stop stop-color="#fffbe6"/><stop offset=".2" stop-color="${col}" stop-opacity=".9"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`)}
  </defs></svg>`;

  const D = {};

  /* ---------- Games and play ---------- */
  D['aegis-run'] = () => glow(60, 64, 62, 'blue') +
    p('M60 14C74 22 88 25 102 25V62C102 90 82 108 60 116C38 108 18 90 18 62V25C32 25 46 22 60 14Z', 'url(#iron)') +
    p('M60 25C71 31 82 34 92 34V62C92 84 76 98 60 105C44 98 28 84 28 62V34C38 34 49 31 60 25Z', '#1c2350') +
    line('M60 25C71 31 82 34 92 34V62C92 84 76 98 60 105C44 98 28 84 28 62V34C38 34 49 31 60 25Z', '#8f7bff', 2.5) +
    plain(c(69, 43, 6, '#7feaff')) + line('M65 53L55 69L67 78L62 93M55 69L42 80L34 77M64 55L77 61L85 55M62 55L49 53L44 62', '#7feaff', 5) + line('M33 56H42M30 65H37M36 47H46', '#8f7bff', 2.5);
  D['Cozy-Camp-Builder'] = () => jar('mason', night + dots([[34, 50], [52, 46, 1.3], [70, 54], [46, 60], [62, 64]]) + plain(c(82, 56, 8, '#fbeec2'), c(79, 54, 2, '#e2d09a')) + pine(28, 100, 34, '#1e3f3c') + pine(94, 102, 36, '#1e3f3c') +
    plain(p('M10 100Q60 88 110 100V120H10Z', '#3f6a41')) + glow(80, 98, 24, 'amber') + p('M30 106L50 72L70 106Z', '#e9a552') + p('M50 72L45 106H57Z', '#5b3216') + flame(82, 107, 6) + line('M75 108H89', '#5b3216', 3), lid('#c9774f', '#8e4c30'));
  D['Gem-Maze-Game'] = () => glow(60, 54, 44, 'pink') + gem(38, 54, 15, '#ec5f8d', '#b8386a') + gem(82, 54, 15, '#58b9dd', '#2c7fae') + gem(60, 44, 17, '#f5c451', '#c98a22') + gem(50, 62, 12, '#7fd08a', '#3f9458') + gem(72, 63, 12, '#a58bea', '#6b4fc0') +
    p('M10 66H110L104 116H16Z', 'url(#wood)') + line('M14 72H106', '#e6b981', 1.5) + line('M26 80V108H50V98M26 80H42V90H34V98M50 80V90H60V108M58 80H76V90H68V100H76V108M84 80H96V108H84V98H88V90H84Z', '#43250f', 2.4);
  D['gneissthenicepetrock'] = () => jar('dome', plain(r(0, 0, 120, 120, 'url(#dusk)'), c(46, 40, 9, '#ffe6a8'), p('M0 82Q30 70 60 80T120 76V120H0Z', '#c98a54'), p('M0 94Q50 84 120 96V120H0Z', '#e0ad70')) +
    line('M82 100V66M82 82L70 72V60M82 74L93 64V52', '#5b3a22', 6) + each([[82, 58], [70, 54], [93, 46]], ([x, y]) => line(`M${x} ${y}l-8 -4M${x} ${y}l8 -4M${x} ${y}l-4 -9M${x} ${y}l4 -9M${x} ${y}l0 -10M${x} ${y}l-8 3M${x} ${y}l8 3`, '#4f7a4a', 2.6)) +
    p('M28 102C26 84 36 74 50 75C64 76 72 88 70 102Z', '#a69a94') + plain(p('M33 90C36 80 44 78 50 79', 'none', 'stroke="#c9beb6" stroke-width="3"')) + face(49, 90));
  D['moodspacebuddy'] = () => jar('round', plain(r(0, 0, 120, 120, '#2b2560')) + dots([[34, 58], [60, 50], [88, 62], [76, 54]]) + each([[34, 100, '#f5a04c', 'smile'], [58, 103, '#6fb7e6', 'flat'], [83, 100, '#ef7fa8', 'oh'], [46, 82, '#a58bea', 'sad'], [73, 81, '#f3cf5c', 'smile']], ([x, y, col, m]) => ball(x, y, 12, col) + face(x, y, m)) + line('M55 86C62 92 92 80 91 74', '#fff1c4', 2.5), cork(46, 74, 20));
  D['Starfield-Flight'] = () => jar('tall', night + glow(60, 76, 26, 'blue') + line('M60 70V44M56 72L38 50M64 72L82 48M54 77L34 72M66 77L88 74M56 82L38 104M64 82L83 106M60 84V112M50 66L45 60M71 88L76 94', '#d9ecff', 2) + dots([[44, 90, 1.5], [76, 62, 1.5], [70, 100, 1.5], [48, 56, 1.5]]) + star(60, 76, 11, '#ffffff'), p('M60 1L64 10L74 11L66 18L69 28H51L54 18L46 11L56 10Z', '#f3cf5c'));
  D['Pixel-Draw'] = () => {
    const rows = ['..rrrr..', '.rrwrrr.', 'rrrrrwrr', 'rwrrrrrr', '.cccccc.', '.ckcckc.', '.cccccc.', '..cccc..'], col = { r: '#d8513f', w: '#fff1d8', c: '#eddcb8', k: INK };
    return r(16, 18, 80, 86, 'url(#wood)', 3) + r(24, 26, 64, 64, '#2b3a5e') + plain('<g shape-rendering="crispEdges">', each(rows, (row, y) => each([...row], (ch, x) => col[ch] ? r(24 + x * 8, 26 + y * 8, 8.2, 8.2, col[ch]) : '')), '</g>') +
      line('M22 104L14 116M90 104L98 116', '#70451f', 6) + line('M104 116L86 68', INK, 7) + line('M104 116L86 68', '#e0b070', 4) + p('M88 72L81 74C76 68 80 60 77 54C86 56 92 64 88 72Z', '#d8513f');
  };

  /* ---------- Calm walks and rides ---------- */
  D['liminalforestwalk'] = () => c(60, 12, 7, 'none', 'stroke-width="4"') + p('M28 38L60 18L92 38Z', 'url(#iron)') + r(33, 38, 54, 66, '#16303a') +
    inside('M33 38H87V104H33Z', plain(r(33, 38, 54, 66, '#29545a'), c(72, 50, 5, '#fbeec2')) + glow(60, 76, 26, 'amber') + pine(42, 84, 34, '#1b3d3d') + pine(78, 84, 34, '#1b3d3d') + pine(34, 96, 48, '#0f2727') + pine(88, 96, 48, '#0f2727') + plain(p('M33 90Q60 78 87 90V104H33Z', '#3c5f3c'), p('M57 82H63L74 104H46Z', '#d8b07a')) + flame(60, 82, 4.5)) +
    r(33, 38, 54, 66, 'url(#glass)') + line('M60 38V44', INK) + p('M26 104H94L98 116H22Z', 'url(#iron)') + line('M38 44V96', 'rgba(255,255,255,.5)', 2.5);
  D['Long-Grass-Cat-Walk'] = () => line('M26 90C18 60 14 44 6 34M34 90C28 56 26 34 20 14M50 60C50 40 46 26 42 12M88 90C92 60 96 36 104 18M94 90C100 70 108 58 116 50M74 60C74 40 78 24 84 8', '#7da052', 5) +
    p('M30 92V32L46 46H74L90 32V92Z', '#8f939c') + plain(p('M34 41V38L43 46ZM86 41V38L77 46Z', '#d49a9a'), p('M56 46H58V55H56ZM62 46H64V55H62Z', '#6b6f78')) + e(47, 62, 8, 7.5, '#d3ea74') + e(73, 62, 8, 7.5, '#d3ea74') + plain(e(47, 62, 2.4, 6, INK), e(73, 62, 2.4, 6, INK), c(49.5, 59, 1.6, '#fff'), c(75.5, 59, 1.6, '#fff'), p('M56 71H64L60 75.5Z', '#d49a9a')) + line('M60 75V78M60 78Q55 82 52 78M60 78Q65 82 68 78', INK, 1.6) + line('M40 73L22 70M40 77L23 79M80 73L98 70M80 77L97 79', '#e9e4da', 1.4) +
    line('M34 92C34 78 30 66 26 56M46 92C46 86 44 82 42 78M60 92C61 86 60 84 62 82M76 92C76 86 80 82 82 76M88 92C88 76 94 66 98 56', '#a3c268', 4.5) + p('M22 90H98L90 116H30Z', 'url(#clay)') + p('M18 84H102V95H18Z', 'url(#clay)') + line('M34 105C46 99 54 111 66 105S82 101 86 105', '#f0c09c', 2);
  D['nighttrainride'] = () => plain(e(60, 78, 58, 34, 'rgba(255,190,90,.13)')) + r(40, 26, 40, 24, '#a93327', 2) + p('M34 26H86L82 19H38Z', '#4b2a20') + r(12, 50, 96, 44, '#c24434', 3) + p('M6 50H114L108 42H12Z', '#4b2a20') + plain(r(13, 84, 94, 5, '#e6b34e')) +
    each([[46, 31, 11, 13], [63, 31, 11, 13], [22, 58, 16, 18], [52, 58, 16, 18], [82, 58, 16, 18]], ([x, y, w, h]) => r(x, y, w, h, '#ffd37a', 2)) + plain(p('M52 76V68C55 63 61 63 64 68V76Z', '#4b2a20'), c(58, 65, 3.5, '#4b2a20'), p('M84 76L88 66L90 69L96 66L95 72L97 76Z', '#4b2a20')) +
    r(6, 92, 108, 5, '#3a2118', 2) + each([28, 44, 76, 92], x => c(x, 102, 8, 'url(#iron)') + c(x, 102, 2.5, '#e6b34e')) + line('M2 113H118', '#9aa0ac', 4) + r(88, 28, 6, 14, '#3a2118', 1);
  D['erinscampfire'] = () => glow(60, 60, 58, 'amber') + flame(60, 90, 30) + flame(41, 90, 13) + flame(80, 90, 12) + line('M36 94L84 78M84 94L36 78', INK, 11) + line('M36 94L84 78M84 94L36 78', '#8a5732', 7) + dots([[36, 34, 1.6], [84, 28, 1.6], [70, 16, 1.3], [46, 20, 1.3]], '#ffc44d') +
    each([[20, 104, 14, 10], [44, 108, 14, 9], [70, 108, 14, 9], [98, 104, 14, 10]], ([x, y, a, b], i) => e(x, y, a, b, ['#7c7f86', '#969089', '#74777f', '#8a857f'][i])) + plain(e(16, 100, 5, 2, 'rgba(255,220,160,.45)'), e(42, 103, 6, 2, 'rgba(255,220,160,.6)'), e(72, 103, 6, 2, 'rgba(255,220,160,.6)'), e(96, 99, 5, 2, 'rgba(255,220,160,.45)'));

  /* ---------- Music and sound ---------- */
  D['musicalfireflies'] = () => jar('mason', plain(r(0, 0, 120, 120, '#1b3440'), p('M10 104Q60 94 110 104V120H10Z', '#34583a')) + line('M46 106C44 88 52 74 46 58M46 82L60 72M47 74L36 66', '#7a5230', 3) +
    each([[36, 60, 'red'], [62, 52, 'amber'], [82, 64, 'green'], [64, 74, 'blue'], [34, 90, 'violet'], [84, 92, 'pink'], [58, 98, 'green']], ([x, y, g]) => glow(x, y, 15, g) + plain(e(x, y - 2, 1.6, 2.6, INK))) + note(78, 80, '#fff1c4', .8) + note(50, 92, '#fff1c4', .7), lid('#d6a24c', '#956526') + plain(c(44, 27, 1.2, INK), c(60, 27, 1.2, INK), c(76, 27, 1.2, INK)));
  D['Pocket-Synth'] = () => r(8, 50, 104, 66, 'url(#dark-wood)', 7) + r(15, 57, 90, 52, '#22384f', 3) + r(20, 61, 34, 15, '#0d2a2c', 2) + line('M23 69Q27 60 31 69T39 69T47 69T51 68', '#74e6c8', 2) + each([[64, '#ef7a5a'], [78, '#f3cf5c'], [92, '#62b6e8']], ([x, col]) => c(x, 69, 5.5, 'url(#brass)') + line(`M${x} 69L${x + 2} 65`, col, 2)) +
    r(20, 80, 80, 27, '#fbf1da') + line('M30 80V107M40 80V107M50 80V107M60 80V107M70 80V107M80 80V107M90 80V107', INK, 1.3) + plain(each([26.5, 36.5, 56.5, 66.5, 76.5], x => r(x, 80, 7, 16, INK, 1))) + note(40, 42, '#74e6c8', 1.2) + note(70, 34, '#f3cf5c', 1.3) + note(92, 44, '#ef7a5a', 1);
  D['Chord-Progression'] = () => e(54, 38, 38, 20, 'none', 'stroke="#f0d9a4" stroke-width="3" stroke-dasharray="1 6"') + each([[16, 38, '#62b6e8'], [54, 18, '#f3cf5c'], [92, 38, '#ef7a5a'], [54, 58, '#a58bea']], ([x, y, col]) => ball(x, y, 8, col)) +
    r(12, 74, 84, 42, 'url(#wood)', 4) + r(20, 81, 68, 17, '#3a2010', 2) + r(24, 83, 60, 13, 'url(#brass)', 5) + plain(each([[30, 86], [38, 91], [46, 87], [54, 92], [61, 86], [69, 90], [77, 87]], ([x, y]) => c(x, y, 1.5, '#6b451a'))) + line('M20 107H88', '#e6b981', 1.5) + line('M96 92H108V78', INK, 6) + line('M96 92H108V78', '#d49f45', 3) + c(108, 74, 5, '#c24434');
  D['Theramin'] = () => glow(48, 40, 34, 'violet') + line('M14 48C24 30 34 60 44 42S62 26 74 40', '#8fe3ff', 3) + line('M18 34C28 20 38 44 48 28S64 16 74 24', '#ff9ed0', 3) + line('M88 66V14', INK, 6) + line('M88 66V14', '#e7bd62', 3) + c(88, 12, 4, 'url(#brass)') +
    line('M26 82H16C4 82 4 66 16 66H26', INK, 6) + line('M26 82H16C4 82 4 66 16 66H26', '#e7bd62', 3) + p('M24 60H100L104 104H20Z', 'url(#dark-wood)') + p('M34 104L30 116M90 104L94 116', 'none', 'stroke-width="6"') + r(38, 70, 48, 22, '#e6c691', 3) + plain(each([44, 50, 56, 62, 68, 74, 80], x => r(x - 1, 73, 2, 16, '#6b4322'))) + c(30, 96, 3, 'url(#brass)') + c(94, 96, 3, 'url(#brass)');
  D['Audio-Visualiser'] = () => glow(42, 40, 44, 'pink') + line('M24 14C10 26 10 54 24 66', '#ff8fc0', 4) + line('M14 10C-2 26 -2 56 14 70', '#a58bea', 4) + line('M34 22C24 30 24 50 34 58', '#7fc6ff', 4) +
    p('M38 18C52 34 68 42 84 48L90 60C84 72 74 74 70 70C58 62 48 62 38 66C30 54 30 30 38 18Z', 'url(#brass)') + e(38, 42, 9, 24, '#5e2f63') + plain(e(38, 42, 5, 15, 'url(#glow-violet)')) + line('M84 50C100 58 96 76 82 82V90', INK, 8) + line('M84 50C100 58 96 76 82 82V90', '#d49f45', 5) +
    e(62, 91, 32, 6, '#241a2c') + r(24, 94, 76, 22, 'url(#wood)', 3) + line('M30 105H94', '#e6b981', 1.5) + line('M56 84L68 90', '#e7bd62', 3);
  D['Ani-Sound-Observer'] = () => line('M60 44V26', INK, 9) + line('M60 44V26', '#d49f45', 5) + p('M34 6C44 14 50 20 54 30H66C70 20 76 14 86 6Z', 'url(#brass)') + e(60, 7, 26, 5, '#4b2a14') + p('M22 44H98Q108 44 108 54V106Q108 116 98 116H22Q12 116 12 106V54Q12 44 22 44Z', '#3f5a55') + plain(r(16, 48, 88, 5, 'rgba(255,255,255,.14)', 2)) +
    c(60, 74, 22, 'url(#brass)') + c(60, 74, 17, '#f7ead0') + c(60, 74, 11, '#2f8f86') + plain(c(60, 74, 5.5, INK), c(56, 69, 3, '#fff')) + r(20, 101, 80, 9, '#10251f', 2) + plain(each([5, 3, 7, 4, 6, 2, 5, 7, 3, 6, 4, 5], (h, i) => r(24 + i * 6.2, 109 - h, 4, h, '#7ff0c8'))) + c(24, 60, 3.5, '#ef7a5a') + c(96, 60, 3.5, '#f3cf5c');

  /* ---------- Maths and patterns ---------- */
  D['mandelbrot'] = () => jar('round', plain(r(0, 0, 120, 120, '#274a8f')) + mandelAt(76, 81, .37, 0, '#4aa7c9', 'stroke="#4aa7c9" stroke-width="66"') + mandelAt(76, 81, .37, 0, '#8fd07a', 'stroke="#8fd07a" stroke-width="44"') + mandelAt(76, 81, .37, 0, '#f3cf5c', 'stroke="#f3cf5c" stroke-width="25"') + mandelAt(76, 81, .37, 0, '#ef7a5a', 'stroke="#ef7a5a" stroke-width="11"') + mandelAt(76, 81, .37, 0, '#170f1f', 'stroke="none"'), cork(46, 74, 20));
  D['Mandelbrot-Build'] = () => glow(60, 66, 52, 'red') + mandelAt(60, 80, .54, 90, '#d2452f', 'stroke-width="4"') + mandelAt(60, 80, .54, 90, 'url(#ball)', 'stroke="none"') + line('M60 10C60 4 63 2 66 1', '#5b3a22', 4) + p('M61 9C66 0 78 -1 84 4C78 12 68 14 61 9Z', '#7da052') + line('M44 78C44 72 46 69 50 67', '#ffd2bd', 3.5) +
    e(60, 109, 40, 7, 'url(#cream)') + plain(e(60, 107, 30, 3.5, 'rgba(90,50,20,.4)')) + mandelAt(60, 80, .54, 90, 'none', 'stroke-width="4"');
  D['Fourier-Drawing-Game'] = () => stand(46, 46) + line('M46 98V84', INK, 6) + c(46, 56, 34, 'none', 'stroke-width="7"') + c(46, 56, 34, 'none', 'stroke="#d49f45" stroke-width="4"') + c(76, 40, 17, 'none', 'stroke-width="6"') + c(76, 40, 17, 'none', 'stroke="#f0c869" stroke-width="3.5"') + c(91, 32, 8, 'none', 'stroke-width="5"') + c(91, 32, 8, 'none', 'stroke="#ffe49a" stroke-width="3"') +
    line('M46 56L76 40L91 32L99 30', '#ffe9b8', 2) + c(46, 56, 4, 'url(#brass)') + c(76, 40, 3, 'url(#brass)') + line('M46 76C30 62 32 46 42 48C46 49 46 54 46 54C46 54 48 48 53 49C62 52 58 66 46 76', '#ff8fc0', 3) + glow(99, 30, 11, 'pink');
  D['Fourier-Game-Simple'] = () => jar('mason', plain(p('M0 62Q12 48 25 62T50 62T75 62T100 62T125 62V120H0Z', '#7fc6e8'), p('M0 78Q15 66 30 78T60 78T90 78T120 78V120H0Z', '#a58bea'), p('M0 94Q10 86 20 94T40 94T60 94T80 94T100 94T120 94V120H0Z', '#ef6fa3')) + line('M0 62Q12 48 25 62T50 62T75 62T100 62T125 62M0 78Q15 66 30 78T60 78T90 78T120 78M0 94Q10 86 20 94T40 94T60 94T80 94T100 94T120 94', '#fff4dd', 2) + c(72, 53, 5.5, 'none', 'stroke="#ffe49a" stroke-width="2"') + c(79, 51, 2.5, 'none', 'stroke="#ffe49a" stroke-width="2"'), cloth('#f0dfba', '#c24434', -16));
  D['Game-Of-Life-Game'] = () => {
    const rows = ['.......', '..x....', '...x.x.', '.xxx.x.', '.....x.', '.xx....', '.xx....'];
    return r(10, 18, 100, 98, 'url(#wood)', 4) + r(18, 26, 84, 84, '#2e1b0f') + plain(each(rows, (row, y) => each([...row], (ch, x) => ch === 'x' ? glow(24 + x * 12, 32 + y * 12, 12, 'green') : ''))) + plain(each(rows, (row, y) => each([...row], (ch, x) => r(19.5 + x * 12, 27.5 + y * 12, 9, 9, ch === 'x' ? '#c2ea85' : '#4a2e1a', 2)))) + line('M14 22H106', '#e6b981', 1.5);
  };
  D['Prime-Number-Explorer-Game'] = () => each([[46, 36, 4, '#8b8f99'], [62, 33, 6, '#9a948b'], [77, 37, 9, '#8b8f99']], ([x, y, t, col]) => ball(x, y, 9, col) + digit(x, y + 4, t)) + p('M22 40V58C22 70 98 70 98 58V40C98 52 22 52 22 40Z', 'url(#wood)') + line('M97 48L116 42', INK, 8) + line('M97 48L116 42', '#bd8450', 5) + line('M32 64L44 58M46 67L58 58M62 67L74 58M76 66L88 58', '#e6c691', 1.2) +
    each([[36, 80, 2, '#ef6a6a'], [56, 86, 3, '#f0a53e'], [74, 78, 5, '#5fae6a'], [88, 88, 7, '#5a9fd6']], ([x, y, t, col]) => ball(x, y, 9.5, col) + digit(x, y + 4, t)) + p('M16 96H104C102 110 90 116 60 116S18 110 16 96Z', 'url(#clay)') + line('M24 102H96', '#f0c09c', 1.5);
  D['Probability-Simulator'] = () => {
    const die = (x, y, s, turn, fill, spots) => `<g transform="translate(${x} ${y}) rotate(${turn})">` + r(-s, -s, 2 * s, 2 * s, fill, 5) + plain(each(spots, ([a, b]) => c(a * s * .5, b * s * .5, s * .17, INK))) + '</g>';
    return p('M18 28H88L80 110Q79 116 72 116H34Q27 116 26 110Z', 'rgba(176,214,208,.16)') + die(43, 96, 15, -9, '#f7ead0', [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]]) + die(65, 72, 15, 18, '#e2694f', [[-1, -1], [0, 0], [1, 1]]) + p('M18 28H88L80 110Q79 116 72 116H34Q27 116 26 110Z', 'url(#glass)') + line('M27 38L33 98', 'rgba(255,255,255,.62)', 3) + e(53, 28, 35, 5, 'rgba(255,255,255,.12)') +
      c(96, 97, 19, 'url(#brass)') + c(96, 97, 14, 'none', 'stroke="#87591f" stroke-width="1.5"') + p('M96 88L98.5 94L105 94.5L100 98.5L102 105L96 101.5L90 105L92 98.5L87 94.5L93.5 94Z', '#87591f', 'stroke="none"');
  };
  D['Vector-Plotter'] = () => each([['M52 100L24 26', '#4fc0b0', 'M24 26l-3 14l13 -5Z'], ['M58 100L52 12', '#5a9fd6', 'M52 12l-6 13l13 -1Z'], ['M66 100L82 22', '#f0a53e', 'M82 22l-9 11l13 3Z'], ['M72 100L108 44', '#ef6a6a', 'M108 44l-13 6l11 8Z']], ([d, col, head]) => line(d, INK, 6.5) + line(d, col, 3.5) + p(head, col)) +
    jar('mason', '', line('M31 38H89', '#dff2ee', 4)) + r(32, 70, 56, 28, 'url(#cream)', 2) + line('M40 92V76M40 92H80', '#5b3a22', 2) + line('M44 89L68 78M68 78l-7 0M68 78l-4 6', '#c24434', 2.5);
  D['Boids-Flock-Big'] = () => {
    const bird = (x, y, s, turn, fill) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M0 0C-4 -7 -11 -9 -17 -7C-11 -4 -8 1 -3 4L-6 10L2 6C8 5 11 -3 17 -8C10 -9 4 -6 0 0Z" fill="${fill}" stroke-width="1.6"/></g>`;
    return each([[26, 14, .72, -20, '#c5de5a'], [48, 8, .6, -8, '#8fd8e0'], [72, 13, .72, 8, '#b98be0'], [95, 24, .8, 20, '#ef7fa8'], [82, 38, .62, 14, '#c5de5a'], [44, 27, .7, -14, '#f5b34c'], [63, 33, .62, 2, '#8fd8e0']], b => bird(...b)) + jar('squat', plain(r(0, 0, 120, 120, 'rgba(70,120,150,.35)')) + each([[38, 86, .6, 10, '#b98be0'], [58, 76, .66, -10, '#ef7fa8'], [80, 88, .62, -16, '#c5de5a'], [58, 99, .6, 6, '#8fd8e0']], b => bird(...b)), p('M24 54H96V62H24Z', 'rgba(210,235,230,.4)'));
  };
  D['Fluid-Ripple'] = () => p('M60 8C68 22 73 30 73 38A13 13 0 0 1 47 38C47 30 52 22 60 8Z', 'url(#water)') + line('M54 37C54 42 57 45 60 45', 'rgba(255,255,255,.75)', 2.5) + p('M6 74C8 102 30 114 60 114S112 102 114 74Z', 'url(#iron)') + e(60, 74, 54, 17, '#5c6472') + e(60, 74, 47, 13, 'url(#water)') + e(60, 74, 35, 9, 'none', 'stroke="#bff0ea" stroke-width="2"') + e(60, 74, 22, 5.5, 'none', 'stroke="#dcfbf6" stroke-width="2"') + e(60, 74, 9, 2.2, '#eafffb', 'stroke="none"') + r(38, 112, 44, 4, '#3b3f4a', 2) + line('M18 90C26 102 40 107 50 108', 'rgba(255,255,255,.3)', 3);

  /* ---------- Space and physics ---------- */
  D['Gemini-Gravity-Sim'] = () => jar('dome', night + dots([[34, 40], [80, 32, 1.4], [48, 28], [88, 52], [30, 90], [74, 96]]) + e(60, 64, 34, 12, 'none', 'stroke="#9fb4e8" stroke-width="1.8" transform="rotate(-18 60 64)"') + e(60, 64, 21, 26, 'none', 'stroke="#9fb4e8" stroke-width="1.8" transform="rotate(24 60 64)"') + glow(60, 64, 25, 'amber') + ball(60, 64, 10, '#ffc44d') + ball(90, 54, 6, '#ef7fa8') + ball(45, 88, 7, '#74cfa0') + ball(70, 40, 4.5, '#8fd8e0'));
  D['Rainbow-Gravity-Sim-Game'] = () => line('M14 112V20H100V112', INK, 8) + line('M14 112V20H100V112', '#d49f45', 5) + each([[36, '#f0a53e'], [51, '#f3df6c'], [66, '#74c476'], [81, '#5a9fd6']], ([x, col]) => line(`M${x} 22V76`, '#e8d9b4', 1.5) + ball(x, 82, 8, col)) + line('M28 22L4 66', '#e8d9b4', 1.5) + ball(3 + 6, 70, 8.5, '#ef6a6a') + line('M16 84C20 90 24 92 27 91M10 90C16 98 22 100 28 98', '#ffb9a8', 2) + r(4, 106, 108, 10, 'url(#wood)', 3) + star(108, 40, 6) + star(112, 60, 3.5);
  D['Planet-3D'] = () => stand(60, 52) + e(60, 54, 56, 13, 'none', 'stroke-width="9" transform="rotate(-16 60 54)"') + e(60, 54, 56, 13, 'none', 'stroke="#f0cf96" stroke-width="5.5" transform="rotate(-16 60 54)"') + globe(60, 56, 34, '#e39a5c', plain(p('M20 38Q60 50 100 34V44Q60 60 20 48Z', '#f7d39a'), p('M20 62Q60 74 100 58V66Q60 84 20 72Z', '#b9623f'), p('M20 82Q60 90 100 78V90H20Z', '#f7d39a'))) +
    inside('M0 56L120 22V120H0Z', e(60, 54, 56, 13, 'none', 'stroke-width="9" transform="rotate(-16 60 54)"') + e(60, 54, 56, 13, 'none', 'stroke="#f0cf96" stroke-width="5.5" transform="rotate(-16 60 54)"')) + ball(104, 88, 6, '#b9c4d8');
  D['Helios'] = () => glow(60, 42, 42, 'amber') + line('M60 110V50', INK, 8) + line('M60 110V50', '#d49f45', 5) + each([['M60 90H18V74', 18, 68, 8, '#5a9fd6'], ['M60 82H102V60', 102, 53, 9, '#d98a5a'], ['M60 74H34V60', 34, 55, 5.5, '#b9c4d8'], ['M60 68H84V84', 84, 88, 5.5, '#74c476']], ([d, x, y, q, col]) => line(d, INK, 5) + line(d, '#e7bd62', 2.6) + ball(x, y, q, col)) + e(102, 53, 15, 4, 'none', 'stroke="#f7e2b0" stroke-width="2" transform="rotate(-14 102 53)"') +
    each([0, 45, 90, 135, 180, 225, 270, 315], a => `<path d="M60 20L64 28H56Z" fill="#f0a53e" stroke-width="1.5" transform="rotate(${a} 60 42)"/>`) + ball(60, 42, 14, '#ffc44d') + p('M34 116C34 104 48 102 60 102S86 104 86 116Z', 'url(#brass)');
  D['Star-Sky'] = () => star(100, 12, 9) + star(82, 6, 4) + star(112, 32, 5) + line('M56 66L30 114M58 66L62 114M60 66L92 114', INK, 8) + line('M56 66L30 114M58 66L62 114M60 66L92 114', '#a9713f', 4.5) + `<g transform="rotate(-36 58 58)">` + r(4, 50, 26, 14, 'url(#brass)', 2) + r(28, 46, 34, 22, '#2f3f78', 2) + r(60, 41, 38, 32, '#3c4f92', 2) + r(94, 38, 9, 38, 'url(#brass)', 3) + r(56, 41, 6, 32, 'url(#brass)', 1) + plain(r(30, 49, 60, 4, 'rgba(255,255,255,.22)', 2)) + '</g>' + c(58, 66, 6, 'url(#brass)');
  D['Starflight-Atlas'] = () => glow(60, 60, 52, 'blue') + line('M26 50L42 22L62 36L84 14L102 40', '#cfe6ff', 1.8) + each([[26, 50, 5], [42, 22, 7], [62, 36, 5], [84, 14, 8], [102, 40, 6]], ([x, y, s]) => star(x, y, s, '#fffbe6')) + p('M4 76L8 112H112L116 76Z', '#7a2f35') + p('M60 78C46 66 24 66 8 72L12 108C28 102 46 102 60 112Z', '#28356e') + p('M60 78C74 66 96 66 112 72L108 108C92 102 74 102 60 112Z', '#2f3f80') + line('M20 82L32 90L44 84M76 96L84 82L98 90', '#f0d9a4', 1.5) + dots([[20, 82, 2], [32, 90, 2], [44, 84, 2], [26, 98, 1.3], [76, 96, 2], [84, 82, 2], [98, 90, 2]]);
  D['starflight-warp-atlas'] = () => {
    const d = 'M12 66C12 46 26 38 44 38H72C84 38 86 52 96 54H106V78H96C86 80 84 94 72 94H44C26 94 12 86 12 66Z';
    return p('M22 116L30 92H40L36 104H72L68 92H78L86 116Z', 'url(#wood)') + p(d, 'url(#night)') + inside(d, line('M14 50H34M10 60H26M12 74H30M18 86H38M60 46H84M70 88H84M76 58H92M74 78H90', '#9fd4ff', 2) + glow(28, 67, 20, 'amber') + p('M34 58C48 52 62 56 74 67C62 78 48 82 34 76Z', '#f0e2c4') + p('M42 57L30 48V60ZM42 77L30 86V74Z', '#c24434') + c(56, 67, 5, '#7fc6ff')) + p(d, 'url(#glass)') + line('M22 56C26 47 34 45 46 45H66', 'rgba(255,255,255,.65)', 3) + p('M104 55L117 57V75L104 77Z', 'url(#cork)');
  };

  /* ---------- Earth and time ---------- */
  D['Eon-Deep-Time'] = () => {
    const d = 'M28 18H92C92 44 80 54 66 62V68C80 76 92 86 92 110H28C28 86 40 76 54 68V62C40 54 28 44 28 18Z';
    return p(d, 'rgba(176,214,208,.18)') + inside(d, plain(p('M28 110V100C44 90 76 90 92 100V112H28Z', '#c98a54'), p('M28 112V106C44 100 76 100 92 106V112Z', '#8e4c30'), p('M48 94Q60 80 72 94Z', '#e6b981')) + line('M60 60V88', '#e6b981', 2)) + globe(60, 37, 17, '#3f9ab0', plain(p('M46 30C52 22 64 24 66 32C72 34 72 44 64 46C60 54 52 50 53 43C46 42 42 36 46 30Z', '#8fae5a'))) + p(d, 'url(#glass)') + line('M35 26C36 36 40 44 46 50', 'rgba(255,255,255,.62)', 3) + r(18, 8, 84, 10, 'url(#wood)', 4) + r(18, 106, 84, 10, 'url(#wood)', 4) + line('M23 18V106M97 18V106', INK, 6) + line('M23 18V106M97 18V106', '#a9713f', 3);
  };
  D['Tiny-Deep-Time-Gl9be'] = () => {
    const ring = [[0, 0, 22], [2.5, 1.5, 15.5], [4, 1.5, 10], [4.5, 1, 5.5]];
    return p('M30 116H66L62 106H52V98H44V106H34Z', 'url(#brass)') + line('M22 60A30 30 0 0 0 52 98', '#d49f45', 4) + globe(48, 70, 24, '#4aa7c9', plain(p('M36 56C44 48 58 52 56 62C52 70 40 68 36 56ZM48 76C58 72 66 78 60 88C52 92 46 86 48 76Z', '#6fae62'))) + ring.map(([x, y, q], i) => c(90 + x, 94 + y, q, ['#c9a274', '#b58a5a', '#d6b385', '#a47a4c'][i])).join('') + line('M90 72L91 79M102 76L100 82M110 85L106 88M112 96L107 96M108 107L104 104M98 115L98 109M84 115L86 109M74 109L79 105M69 98L75 96M70 87L77 88M78 77L82 83', '#6b4322', 1.6) + star(74, 36, 5) + star(24, 34, 3.5);
  };
  D['Topo-Globe'] = () => stand(60, 50) + line('M84 16A44 44 0 0 1 60 100', INK, 8) + line('M84 16A44 44 0 0 1 60 100', '#d49f45', 5) + globe(56, 54, 36, '#8fb7a0', plain(p('M24 54C30 30 60 26 74 40C88 56 74 84 52 80C34 80 22 70 24 54Z', '#c9c07a'), p('M34 54C38 40 58 36 66 46C74 58 64 74 50 71C38 70 32 64 34 54Z', '#c98a54'), p('M43 54C46 46 56 44 60 51C62 60 56 64 50 63C44 62 42 58 43 54Z', '#f4e6cf')) + line('M20 54C26 26 62 20 80 38C94 58 78 90 50 86C30 86 18 72 20 54ZM29 54C34 35 59 31 70 43C81 57 69 79 51 75.5C36 75 27 67 29 54ZM38 54C42 43 57 40 63 48.5C68 59 60 69 50 67C41 66 37 61 38 54Z', '#5b4322', 1.2)) + c(84, 16, 4, 'url(#brass)');
  D['Choropleth-Globe-Map'] = () => p('M36 84H84C82 98 70 100 66 104C66 108 76 110 80 116H40C44 110 54 108 54 104C50 100 38 98 36 84Z', 'url(#wood)') + globe(60, 50, 40, '#d6ecdf', plain(p('M20 20H52L56 40L34 52L18 44Z', '#2f8f86'), p('M52 8H84L80 34L56 40L48 20Z', '#8fd0b8'), p('M84 14L104 40L92 56L80 34Z', '#f0a53e'), p('M34 52L56 40L68 60L54 76L30 72Z', '#f3df9a'), p('M56 40L80 34L92 56L68 60Z', '#1f5f6e'), p('M68 60L92 56L98 70L76 92L54 76Z', '#5cb7a4'), p('M30 72L54 76L62 94L36 92Z', '#d8694a'), p('M18 44L34 52L30 72L16 62Z', '#79c2c9')) + line('M20 20L34 52L56 40L80 34L104 40M56 40L48 12M34 52L30 72L54 76L68 60L92 56L80 34L86 12M56 40L68 60M54 76L62 94M92 56L98 72M34 52L16 44M30 72L18 70', '#fff4dd', 1.8, 'stroke-dasharray="4 3"'));
  D['Brahmamurta-Clock'] = () => line('M34 108L28 116M86 108L92 116', INK, 8) + c(60, 8, 5, 'none', 'stroke-width="3.5"') + c(60, 64, 50, 'url(#brass)') + c(60, 64, 42, '#241d4a') + each([['#7f6fc0', 0], ['#e0906a', 120], ['#4fb0a8', 240]], ([col, a]) => `<path d="M60 26A38 38 0 0 1 92 82" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="butt" transform="rotate(${a} 60 64)"/>`) + c(60, 64, 32, 'url(#dawn)') + inside('M28 64a32 32 0 1 0 64 0a32 32 0 1 0 -64 0Z', glow(60, 96, 34, 'amber') + plain(p('M28 84Q44 74 60 84T92 82V100H28Z', '#2b2350')), dots([[44, 46], [72, 42, 1.4], [80, 56], [54, 40], [40, 60]])) + p('M74 48A8 8 0 1 0 80 60A7 7 0 0 1 74 48Z', '#fbeec2', 'stroke-width="1.2"') + line('M60 64L44 72', '#fff1c4', 4) + line('M60 64L56 39', '#fff1c4', 3) + c(60, 64, 3.5, 'url(#brass)');

  /* ---------- Learning ---------- */
  D['Course-terrabot'] = () => line('M60 36V20', '#6f9a4a', 4) + p('M60 24C50 22 44 14 44 6C54 6 60 14 60 24Z', '#8fbf5c') + p('M60 22C70 20 78 12 78 3C68 3 60 11 60 22Z', '#7da052') + line('M24 76C12 78 10 88 14 94M96 76C108 72 112 64 108 56', INK, 8) + line('M24 76C12 78 10 88 14 94M96 76C108 72 112 64 108 56', '#9aa0ac', 4.5) + c(14, 97, 5, '#c98a54') + c(108, 53, 5, '#c98a54') + p('M24 50H96L88 108H32Z', 'url(#clay)') + p('M18 36H102V52H18Z', 'url(#clay)') + p('M34 60H86L83 86H37Z', '#2c2018') + glow(49, 71, 12, 'green') + glow(71, 71, 12, 'green') + plain(c(49, 71, 4, '#e6ffc9'), c(71, 71, 4, '#e6ffc9')) + line('M53 80Q60 84 67 80', '#b5f08a', 2.2) + line('M44 97H76', '#f0c09c', 2, 'stroke-dasharray="3 4"') + r(34, 108, 18, 8, 'url(#iron)', 3) + r(68, 108, 18, 8, 'url(#iron)', 3);
  D['permaculture-principles-course'] = () => p('M6 24L14 14H106L114 24Z', 'url(#wood)') + r(10, 24, 100, 88, 'url(#dark-wood)', 2) + each([0, 1, 2, 3], y => each([0, 1, 2], x => (x === 1 && y === 1) ? '' : r(15 + x * 31, 29 + y * 20.5, 28, 17, 'url(#wood)', 2) + c(29 + x * 31, 38 + y * 20.5, 2.6, 'url(#brass)'))) +
    r(46, 49.5, 28, 17, '#24140a', 2) + line('M53 60C52 52 50 48 46 45M60 60V42M67 60C68 52 70 48 75 45', '#7da052', 2.6) + p('M60 44C54 42 52 38 53 34C59 35 61 39 60 44Z', '#8fbf5c') + p('M60 44C66 42 68 37 67 33C61 34 59 39 60 44Z', '#a3c268') + p('M43 58H77L74 73H46Z', 'url(#wood)') + c(60, 66, 2.8, 'url(#brass)') + line('M14 112V116M106 112V116', INK, 8);
  D['permaculture-what-the-heck-course'] = () => line('M60 88V66C60 54 82 52 80 34C78 16 46 14 42 34', INK, 11) + line('M60 88V66C60 54 82 52 80 34C78 16 46 14 42 34', '#7da052', 7) + line('M62 64C64 54 84 50 81 33', '#b5d67c', 2) + p('M42 36C32 38 26 32 25 24C35 22 43 27 42 36Z', '#8fbf5c') + p('M79 26C84 16 94 14 101 18C98 27 88 31 79 26Z', '#8fbf5c') + p('M26 84H94L86 116H34Z', 'url(#clay)') + p('M20 76H100V88H20Z', 'url(#clay)') + plain(e(60, 77, 34, 3.5, '#3a2010')) + line('M60 78V70', '#7da052', 7) + c(60, 101, 5, '#f7ead0') + line('M46 101H50M70 101H74', '#f0c09c', 2);
  D['Budget-Planner'] = () => ball(60, 10, 9, '#e7bd62') + jar('mason', plain(each([[32, 108], [50, 110], [70, 109], [88, 108], [40, 100], [60, 101], [80, 100], [30, 92], [50, 93], [70, 92], [90, 93], [42, 84], [62, 85], [82, 84]], ([x, y]) => e(x, y, 12, 5.5, 'url(#brass)', 'stroke="#5b3a16" stroke-width="1.6"'))), lid('#7f9a8a', '#506a5c') + r(48, 24, 24, 4, INK, 2)) + r(34, 58, 52, 22, 'url(#cream)', 2) + digit(60, 75, '$', '#5b3216', 19) + line('M40 69H50M70 69H80', '#a9713f', 1.5);

  /* ---------- Studio ---------- */
  D['Kanban'] = () => p('M52 14L88 62H52Z', '#f2e3c2') + p('M48 22L28 62H48Z', '#e2694f') + line('M50 8V72', INK, 6) + line('M50 8V72', '#a9713f', 3) + p('M50 6L62 10L50 14Z', '#5a9fd6') + `<g transform="rotate(8 60 80)">` + p('M14 68H102C100 84 90 92 78 92H34C24 92 16 82 14 68Z', 'url(#wood)') + line('M18 76H99', '#5b3216', 2) + p('M10 64H106V71H10Z', '#5a9fd6') + '</g>' + p('M4 92L116 110V116H4Z', 'url(#dark-wood)') + line('M4 92L116 110', '#e6b981', 2) + each([28, 60, 92], (x, i) => c(x, 108 + i * 1.5, 3, ['#ef7a5a', '#f3cf5c', '#8fd07a'][i], 'stroke-width="1.5"'));
  D['kpi-dashboard'] = () => each([[24, 66, '#5a9fd6'], [44, 54, '#4fc0b0'], [64, 62, '#f0a53e'], [84, 36, '#ef7fa8']], ([x, y, col]) => { const d = `M${x - 7} 18V96A8 8 0 0 0 ${x + 9} 96V18Z`; return p(d, 'rgba(176,214,208,.18)') + inside(d, plain(r(x - 9, y, 20, 60, col), e(x + 1, y, 9, 2.5, 'rgba(255,255,255,.5)'), c(x - 2, y + 12, 1.5, 'rgba(255,255,255,.7)'), c(x + 3, y + 20, 1.2, 'rgba(255,255,255,.7)'))) + p(d) + line(`M${x - 9} 18H${x + 11}`, '#dff2ee', 3.5) + line(`M${x - 3} 24V84`, 'rgba(255,255,255,.55)', 2); }) + r(8, 74, 96, 9, 'url(#wood)', 2) + r(4, 106, 104, 10, 'url(#wood)', 3) + line('M10 78V108M102 78V108', INK, 7) + line('M10 78V108M102 78V108', '#a9713f', 4);
  D['Network-Graph'] = () => {
    const n = [[60, 56, '#5a9fd6'], [38, 64, '#74c476'], [82, 64, '#ef7fa8'], [28, 84, '#f0a53e'], [52, 80, '#ef7fa8'], [72, 82, '#74c476'], [94, 84, '#5a9fd6'], [42, 102, '#5a9fd6'], [62, 102, '#f0a53e'], [82, 102, '#f3cf5c']];
    return jar('round', plain(r(0, 0, 120, 120, '#1c2740')) + glow(60, 82, 48, 'violet') + line('M60 56L38 64L28 84L42 102L62 102L82 102L94 84L82 64L60 56L52 80L38 64M52 80L28 84M52 80L42 102M52 80L62 102L72 82L82 64M72 82L94 84M72 82L82 102M60 56L72 82M52 80L72 82', '#e9e2ff', 1.5) + each(n, ([x, y, col], i) => i % 3 === 1 ? r(x - 5, y - 5, 10, 10, col, 1) : i % 3 === 2 ? p(`M${x} ${y - 6}L${x + 6} ${y + 5}H${x - 6}Z`, col) : c(x, y, 5.5, col)), cork(46, 74, 20));
  };
  D['Event-Site'] = () => p('M34 46L24 6H46L52 46Z', '#fbf1da') + p('M52 46L54 2H74L70 46Z', '#ffe04a') + p('M70 46L84 8L102 14L86 46Z', '#fbf1da') + line('M28 14Q34 10 37 16T46 14M31 26Q37 22 40 28T49 26', '#ff48b0', 3) + line('M58 10H70M58 18H70M57 26H69', '#ff48b0', 3) + line('M86 18L96 21M83 27L92 30', '#2f5fd0', 3) + jar('mason', plain(r(0, 74, 120, 50, '#ff5fb6'), e(60, 74, 40, 4, '#ff9ad2')), line('M31 38H89', '#dff2ee', 4)) + r(32, 62, 56, 38, '#fbf1da', 2) + plain(c(52, 81, 13, '#ff48b0'), c(68, 81, 13, '#1fa7d8'), p('M60 70.8A13 13 0 0 1 60 91.2A13 13 0 0 1 60 70.8Z', '#28307a'));

  /* ---------- Still fermenting ---------- */
  D['physics-playground'] = () => line('M60 44C48 38 72 34 60 28S72 20 60 16', INK, 5) + line('M60 44C48 38 72 34 60 28S72 20 60 16', '#c9ced8', 2.5) + ball(60, 10, 9, '#ef7a5a') + plain(c(34, 28, 4, 'rgba(230,245,215,.5)'), c(44, 16, 2.6, 'rgba(230,245,215,.5)'), c(84, 24, 5, 'rgba(230,245,215,.5)'), c(92, 10, 2.6, 'rgba(230,245,215,.5)')) + p('M20 56C10 74 12 104 24 116H96C108 104 110 74 100 56Z', 'url(#cream)') + plain(p('M17 66C14 80 16 86 16 90H104C105 82 104 72 103 66Z', '#8a5a3a')) + line('M17 66H103M16 90H104', INK, 1.5) + p('M16 44H104V58H16Z', 'url(#cream)') + line('M30 78L44 72L58 84L72 72L90 80', '#f3dfb8', 2.5) + c(44, 72, 3, '#f3cf5c') + c(72, 72, 3, '#7fc6ff');
  D['latimers-jar'] = () => jar('round', plain(r(0, 0, 120, 120, '#2c5148'), p('M8 96Q60 84 112 96V120H8Z', '#4a2e1a'), p('M8 94Q36 84 60 92T112 92V99Q60 91 8 101Z', '#6f9a4a')) + line('M60 94C58 76 60 62 56 48M46 94C42 80 34 72 24 70M74 94C78 80 86 70 98 72M66 94C70 78 76 66 78 56', '#5f8a45', 2.6) +
    each([[56, 50, -10], [51, 60, -60], [64, 64, 50], [52, 74, -70], [66, 78, 60], [26, 70, -80], [34, 76, -30], [40, 86, -80], [96, 73, 80], [87, 75, 30], [80, 86, 80], [78, 58, 20], [70, 70, -40], [82, 66, 70]], ([x, y, a], i) => `<path d="M0 0C-6 -4 -6 -11 0 -15C6 -11 6 -4 0 0Z" fill="${['#8fbf5c', '#6fa04c', '#a9cf72'][i % 3]}" stroke-width="1.3" transform="translate(${x} ${y}) rotate(${a})"/>`) + dots([[30, 62, 1.5], [88, 58, 1.3], [94, 90, 1.5], [70, 48, 1.2]], '#dff5ea'), cork(46, 74, 16, 18));

  /* a plain jam jar for any app that has no drawing yet */
  const plainJar = () => jar('mason', plain(r(0, 64, 120, 60, '#9c3f4f'), e(60, 64, 42, 4, '#c25f6c')), cloth('#f0dfba', '#7f9a8a', -16));

  const wrap = inner => `<svg viewBox="-4 -4 128 121" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">${inner}</g></svg>`;
  return { defs: DEFS, has: k => k in D, keys: Object.keys(D), draw: k => wrap((D[k] || plainJar)()) };
})();
