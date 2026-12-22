/* The night forest, the big tree, and everyone who lives in it. All drawn in code, no images. */
window.FOREST = (() => {
  const INK = '#1d110a';
  const seeded = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const f1 = n => n.toFixed(1);

  /* a smooth line through a list of points */
  const smooth = (pts, closed) => {
    const n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = '';
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
    }
    return d + (closed ? 'Z' : '');
  };

  /* ---------- the forest behind the tree ---------- */
  function backdrop(w, h, sky) {
    const rnd = seeded(77), phone = w < 700, mx = w * .5, my = sky * (phone ? .52 : .47), mr = phone ? 54 : 84;
    const trunk = (x, wide, colour, limbs) => {
      const lean = (rnd() - .5) * 60, foot = wide * 1.7;
      let s = `<path d="M${f1(x - foot)} ${h}C${f1(x - wide * .6)} ${f1(h * .8)} ${f1(x - wide * .5 + lean * .3)} ${f1(h * .4)} ${f1(x - wide * .36 + lean)} -10H${f1(x + wide * .36 + lean)}C${f1(x + wide * .5 + lean * .3)} ${f1(h * .4)} ${f1(x + wide * .6)} ${f1(h * .8)} ${f1(x + foot)} ${h}Z" fill="${colour}"/>`;
      for (let i = 0; i < limbs; i++) {
        const y = h * (.05 + rnd() * .5), side = rnd() < .5 ? -1 : 1, len = 50 + rnd() * 90, bx = x + lean * (1 - y / h) * .8;
        s += `<path d="M${f1(bx)} ${f1(y + 14)}Q${f1(bx + side * len * .5)} ${f1(y)} ${f1(bx + side * len)} ${f1(y - 40 - rnd() * 30)}M${f1(bx + side * len * .5)} ${f1(y)}q${f1(side * 14)} -4 ${f1(side * 30)} 6" fill="none" stroke="${colour}" stroke-width="${f1(wide * .18)}" stroke-linecap="round"/>`;
      }
      return s;
    };
    const layer = (count, wide, colour, limbs, clear) => range(count, i => {
      const x = (i + .15 + rnd() * .7) / count * w;
      return Math.abs(x - mx) < clear ? '' : trunk(x, wide * (.7 + rnd() * .6), colour, limbs);
    });
    const firs = (y, size, colour, n) => range(n, i => {
      const x = (i + rnd()) / n * w, s = size * (.7 + rnd() * .6);
      return `<path d="M${f1(x)} ${f1(y - s)}L${f1(x + s * .16)} ${f1(y - s * .55)}H${f1(x + s * .08)}L${f1(x + s * .25)} ${f1(y - s * .2)}H${f1(x + s * .12)}L${f1(x + s * .3)} ${f1(y + 60)}H${f1(x - s * .3)}L${f1(x - s * .12)} ${f1(y - s * .2)}H${f1(x - s * .25)}L${f1(x - s * .08)} ${f1(y - s * .55)}H${f1(x - s * .16)}Z" fill="${colour}"/>`;
    });
    const fern = (x, y, s, colour) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})" fill="none" stroke="${colour}" stroke-width="7" stroke-linecap="round"><path d="M0 0C-10 -40 -40 -62 -74 -60M0 0C-4 -50 -20 -84 -44 -98M0 0C2 -54 8 -90 4 -118M0 0C6 -48 24 -84 50 -94M0 0C12 -38 42 -60 76 -56"/><path stroke-width="4" d="M-26 -42l-14 12M-38 -51l-16 10M-52 -57l-12 10M-16 -62l-18 6M-26 -80l-16 2M4 -60l-16 -8M5 -84l-14 -8M5 -60l16 -8M6 -84l14 -8M22 -66l18 4M34 -82l16 0M28 -42l14 12M42 -52l16 10M56 -56l12 10"/></g>`;
    const horizon = phone ? sky + 40 : h * .62;
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#171a44"/><stop offset=".45" stop-color="#2a4470"/><stop offset=".8" stop-color="#3f7c86"/><stop offset="1" stop-color="#6fa79a"/></linearGradient>
      <radialGradient id="halo"><stop stop-color="#fff3cc" stop-opacity=".75"/><stop offset=".35" stop-color="#ffe9b0" stop-opacity=".25"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
      <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#8fc0b4" stop-opacity="0"/><stop offset=".7" stop-color="#8fc0b4" stop-opacity=".34"/><stop offset="1" stop-color="#8fc0b4" stop-opacity="0"/></linearGradient>
      <radialGradient id="moon" cx=".4" cy=".35"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#f2dfa9"/></radialGradient></defs>
      <rect width="${w}" height="${h}" fill="#6fa79a"/><rect width="${w}" height="${f1(horizon)}" fill="url(#sky)"/>
      ${range(phone ? 46 : 130, () => `<circle cx="${f1(rnd() * w)}" cy="${f1(rnd() * horizon * .75)}" r="${f1(.6 + rnd() * 1.2)}" fill="#fff6d8" opacity="${f1(.4 + rnd() * .6)}"/>`)}
      <circle cx="${f1(mx)}" cy="${f1(my)}" r="${mr * 2.7}" fill="url(#halo)"/><circle cx="${f1(mx)}" cy="${f1(my)}" r="${mr}" fill="url(#moon)"/>
      <g fill="#e3cd94" opacity=".55"><circle cx="${f1(mx - mr * .4)}" cy="${f1(my - mr * .25)}" r="${f1(mr * .17)}"/><circle cx="${f1(mx + mr * .3)}" cy="${f1(my - mr * .5)}" r="${f1(mr * .1)}"/><circle cx="${f1(mx + mr * .42)}" cy="${f1(my + mr * .1)}" r="${f1(mr * .2)}"/><circle cx="${f1(mx - mr * .12)}" cy="${f1(my + mr * .35)}" r="${f1(mr * .12)}"/></g>
      ${firs(horizon - 14, phone ? 84 : 210, '#4b8085', phone ? 11 : 22)}<rect y="${f1(horizon - 150)}" width="${w}" height="210" fill="url(#mist)"/>
      ${firs(horizon + 14, phone ? 66 : 190, '#33646b', phone ? 9 : 18)}
      ${layer(phone ? 7 : 15, phone ? 13 : 26, '#2f5f68', 2, mr * 1.7)}<rect y="${f1(horizon - 60)}" width="${w}" height="${f1(h * .3)}" fill="url(#mist)"/>
      ${layer(phone ? 5 : 11, phone ? 20 : 44, '#214950', 3, mr * 2.1)}
      <path d="M0 ${f1(h * .86)}Q${f1(w * .25)} ${f1(h * .8)} ${f1(w * .5)} ${f1(h * .86)}T${w} ${f1(h * .84)}V${h}H0Z" fill="#1a3d3c"/>
      ${layer(phone ? 3 : 7, phone ? 28 : 72, '#15323a', 4, mr * 2.9)}
      <path d="M0 ${f1(h * .94)}Q${f1(w * .3)} ${f1(h * .88)} ${f1(w * .55)} ${f1(h * .94)}T${w} ${f1(h * .92)}V${h}H0Z" fill="#102a2a"/>
      ${range(phone ? 5 : 14, i => fern((i + rnd()) / (phone ? 5 : 14) * w, h + 12, .8 + rnd() * .8, i % 2 ? '#1f4c40' : '#173b36'))}</svg>`;
  }

  /* ---------- the big tree: boughs, trunk, and the hollow the shelves sit in ----------
     w, h: size of the tree. sky: height of the open sky at the top.
     top, bottom: where the hollow starts and ends. */
  function tree(w, h, sky, top, bottom) {
    const rnd = seeded(41), phone = w < 700, wob = n => (rnd() - .5) * n;
    const out = phone ? -34 : 26, lip = phone ? 13 : 58, side = phone ? 10 : 30, arch = phone ? 74 : 150;
    const down = (x, from, to, step, sway) => { const a = []; const n = Math.max(2, Math.round((to - from) / step)); for (let i = 0; i <= n; i++) a.push([x + wob(sway), from + (to - from) * i / n]); return a; };

    // outside edge, clockwise from the fork
    const spread = phone ? 60 : 190;
    const right = down(w - out, sky + 170, h - 330, 260, phone ? 0 : 34), left = down(out, sky + 170, h - 330, 260, phone ? 0 : 34).reverse();
    const outline = `M${w * .5} ${sky}C${w * .62} ${sky + 4} ${w * .72} ${sky - 40} ${w * .8} ${sky * .5}C${w * .84} ${sky * .28} ${w * .86} ${sky * .1} ${w * .87} -30H${w * 1.1}C${w * 1.07} ${sky * .4} ${w - out + 20} ${sky * .8} ${f1(right[0][0])} ${right[0][1]}`
      + smooth(right) + `C${w - out} ${h - 180} ${w + spread * .4} ${h - 90} ${w + spread} ${h}H${-spread}C${-spread * .4} ${h - 90} ${out} ${h - 180} ${f1(left[0][0])} ${left[0][1]}`
      + smooth(left) + `C${out - 20} ${sky * .8} ${-w * .07} ${sky * .4} ${-w * .1} -30H${w * .13}C${w * .14} ${sky * .1} ${w * .16} ${sky * .28} ${w * .2} ${sky * .5}C${w * .28} ${sky - 40} ${w * .38} ${sky + 4} ${w * .5} ${sky}Z`;

    const rim = `M${w * .13} -30C${w * .14} ${sky * .1} ${w * .16} ${sky * .28} ${w * .2} ${sky * .5}C${w * .28} ${sky - 40} ${w * .38} ${sky + 4} ${w * .5} ${sky}C${w * .62} ${sky + 4} ${w * .72} ${sky - 40} ${w * .8} ${sky * .5}C${w * .84} ${sky * .28} ${w * .86} ${sky * .1} ${w * .87} -30`;

    // inside edge: an arch, two wandering sides, a rounded sill
    const L = lip, R = w - lip, pts = [];
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); pts.push([w / 2 + Math.cos(a) * (R - L) / 2 * (i % 2 ? 1.01 : 1), top + arch - Math.sin(a) * arch + (i % 8 ? wob(phone ? 7 : 16) : 0)]); }
    pts.push(...down(R, top + arch + 170, bottom - 90, 210, side), [w * .93, bottom - 26], [w * .74, bottom + wob(10)], [w * .5, bottom - 8], [w * .26, bottom + wob(10)], [w * .07, bottom - 26], ...down(L, top + arch + 170, bottom - 90, 210, side).reverse());
    const hole = `M${f1(pts[0][0])} ${f1(pts[0][1])}` + smooth(pts, true);

    // bark: long overlapping plates, drawn so the tile repeats without a seam
    const plate = (x, y, len, wide) => `M${f1(x)} ${f1(y)}C${f1(x + wide)} ${f1(y + len * .25)} ${f1(x + wide * .7)} ${f1(y + len * .7)} ${f1(x + 2)} ${f1(y + len)}C${f1(x - wide * .8)} ${f1(y + len * .7)} ${f1(x - wide)} ${f1(y + len * .3)} ${f1(x)} ${f1(y)}Z`;
    let deep = '', lit = '';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
      const x = i * 20 + wob(5), y = j * 150 + (i % 2) * 75 + wob(24), len = 128 + rnd() * 40, wide = 10 + rnd() * 4;
      for (const dx of [0, 180]) for (const dy of [0, -450]) { if (dx && i > 1) continue; deep += plate(x + dx, y + dy, len, wide); lit += `M${f1(x + dx - wide * .55)} ${f1(y + dy + len * .22)}C${f1(x + dx - wide * .8)} ${f1(y + dy + len * .4)} ${f1(x + dx - wide * .6)} ${f1(y + dy + len * .6)} ${f1(x + dx - wide * .3)} ${f1(y + dy + len * .76)}`; }
    }
    const knot = (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" fill="none" stroke="#24150b" stroke-width="4"><ellipse rx="26" ry="36" fill="#54361f"/><ellipse rx="17" ry="25" fill="#432917"/><ellipse rx="8" ry="13" fill="#24150b"/><path d="M-20 -14C-22 2 -18 16 -10 24" stroke="#8a5f3b" stroke-width="3" stroke-linecap="round"/></g>`;
    const leaf = (x, y, turn, s, c) => `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(turn)}) scale(${s})" d="M0 0C-7 -5 -8 -15 0 -24C8 -15 7 -5 0 0Z" fill="${c}"/>`;
    const greens = ['#3c6644', '#557f48', '#2c5140', '#6f9a52'];
    // leaves hanging along each bough
    const sprig = (x, y, dir, len, drop) => {
      const end = [x + dir * len, y + drop]; let s = `<path d="M${f1(x)} ${f1(y)}Q${f1(x + dir * len * .5)} ${f1(y - 10)} ${f1(end[0])} ${f1(end[1])}" fill="none" stroke="#2c1a0e" stroke-width="${phone ? 4 : 7}" stroke-linecap="round"/>`;
      const n = Math.round(len / (phone ? 9 : 14));
      for (let i = 1; i <= n; i++) { const t = i / n, lx = x + dir * len * t, ly = y + drop * t * t - 10 * 2 * t * (1 - t); for (const up of [1, -1]) s += leaf(lx, ly, dir * (90 + up * (52 + wob(40))), (phone ? .62 : 1.05) * (.8 + rnd() * .5), greens[Math.floor(rnd() * 4)]); }
      return s;
    };
    const moss = (x, y, s) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${s})" d="M-34 6C-36 -4 -26 -10 -20 -6C-16 -15 -4 -15 0 -8C6 -16 18 -12 20 -5C28 -9 37 -2 34 6C24 14 18 8 12 16C6 8 0 20 -6 12C-12 18 -20 8 -34 6Z" fill="#54783f" stroke="${INK}" stroke-width="2"/><path transform="translate(${f1(x)} ${f1(y)}) scale(${s})" d="M-26 -1C-22 -4 -20 -2 -17 -1M-6 -6C-3 -9 0 -6 3 -4M14 -4C18 -7 22 -4 24 -2" fill="none" stroke="#93bb63" stroke-width="3" stroke-linecap="round"/>`;
    const bracket = (x, y, dir, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${dir * s} ${s})" stroke="${INK}" stroke-width="2"><path d="M0 0C20 -16 44 -10 48 4C34 12 14 12 0 10Z" fill="#c98a54"/><path d="M4 26C20 14 36 18 40 30C28 36 14 36 4 34Z" fill="#b9733f"/><path d="M8 -2C20 -9 34 -8 42 1" fill="none" stroke="#f3cf9a" stroke-width="3"/></g>`;
    const extras = [];
    for (let y = top + 520, i = 0; y < bottom - 300; y += phone ? 760 : 540, i++) {
      if (phone) extras.push(moss(i % 2 ? w - 8 : 8, y, .62)); else extras.push(i % 2 ? bracket(w - 58, y, -1, 1) + knot(56, y + 210, 1) : moss(L - 8, y, 1.2) + bracket(L - 30, y + 230, -1, .9) + knot(w - 50, y + 190, .9));
    }
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><defs>
      <pattern id="bark" width="180" height="450" patternUnits="userSpaceOnUse"><rect width="180" height="450" fill="#3a2314"/><path d="${deep}" fill="#4d311d" stroke="#25150b" stroke-width="3"/><path d="${lit}" fill="none" stroke="#72502f" stroke-width="2.5" stroke-linecap="round"/></pattern>
      <linearGradient id="round"><stop stop-color="#8fb9c4" stop-opacity=".3"/><stop offset=".07" stop-color="#0b0a18" stop-opacity=".28"/><stop offset=".3" stop-color="#0b0a18" stop-opacity="0"/><stop offset=".7" stop-color="#0b0a18" stop-opacity="0"/><stop offset="1" stop-color="#0b0a18" stop-opacity=".55"/></linearGradient>
      <linearGradient id="dusky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${f1(sky + 60)}"><stop stop-color="#0c1230" stop-opacity=".72"/><stop offset="1" stop-color="#0c1230" stop-opacity="0"/></linearGradient></defs>
      <path d="${outline}${hole}" fill-rule="evenodd" fill="url(#bark)" stroke="${INK}" stroke-width="3"/>
      <path d="${outline}${hole}" fill-rule="evenodd" fill="url(#round)"/><path d="${outline}${hole}" fill-rule="evenodd" fill="url(#dusky)"/>
      <g fill="none"><path d="${rim}" stroke="${INK}" stroke-width="${phone ? 13 : 30}"/><path d="${rim}" stroke="#5f3f26" stroke-width="${phone ? 9 : 23}"/><path d="${rim}" stroke="#80583a" stroke-width="${phone ? 4 : 10}"/><path d="${rim}" stroke="#d6dcc0" stroke-opacity=".75" stroke-width="${phone ? 1.4 : 2.5}" stroke-dasharray="70 12 34 18"/></g>
      <g fill="none"><path d="${hole}" stroke="${INK}" stroke-width="${phone ? 17 : 40}"/><path d="${hole}" stroke="#6e4527" stroke-width="${phone ? 12 : 31}"/><path d="${hole}" stroke="#94633a" stroke-width="${phone ? 6 : 16}"/><path d="${hole}" stroke="#d99d5c" stroke-width="${phone ? 1.6 : 3}" stroke-dasharray="90 14 40 22 130 18"/></g>
      ${knot(w * (phone ? .9 : .84), sky + (phone ? 30 : 70), phone ? .45 : .9)}${phone ? '' : knot(w * .13, sky + 250, 1.1)}
      ${sprig(w * .15, sky * .3, 1, w * (phone ? .2 : .15), sky * .13)}${sprig(w * .84, sky * .2, -1, w * (phone ? .16 : .13), sky * .1)}${sprig(w * .11, -4, 1, w * .26, sky * .1)}${sprig(w * .89, -6, -1, w * .24, sky * .07)}
      ${moss(w * .3, sky - (phone ? 13 : 19), phone ? .55 : 1.1)}${moss(w * .69, sky - (phone ? 15 : 24), phone ? .5 : 1)}${moss(w * .2, top + arch * .32, phone ? .7 : 1.3)}${moss(w * .8, top + arch * .3, phone ? .62 : 1.1)}${extras.join('')}</svg>`;
  }

  /* ---------- the locals ---------- */
  const art = (box, inner, cls = '') => `<svg class="who ${cls}" viewBox="${box}" aria-hidden="true"><g stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">${inner}</g></svg>`;
  const eyes = (x1, x2, y, r = 2.2) => `<g class="blink" fill="${INK}" stroke="none"><circle cx="${x1}" cy="${y}" r="${r}"/><circle cx="${x2}" cy="${y}" r="${r}"/><circle cx="${x1 + .8}" cy="${y - .8}" r="${r * .35}" fill="#fff"/><circle cx="${x2 + .8}" cy="${y - .8}" r="${r * .35}" fill="#fff"/></g>`;

  // heads are drawn around (50, 60) so any body can wear them
  const gnomeHead = ({ hat = '#a5382f', shade = '#7a2622', beard = '#eee2cb', braids = '', sleep = false }) =>
    (braids ? `<path d="M34 62C26 72 28 86 24 98M66 62C74 72 72 86 76 98" stroke="${INK}" stroke-width="11"/><path d="M34 62C26 72 28 86 24 98M66 62C74 72 72 86 76 98" stroke="${braids}" stroke-width="7.5"/><path d="M29 76l-5 -2M27 84l-5 -2M71 76l5 -2M73 84l5 -2" stroke-width="1.5"/><circle cx="24" cy="99" r="3.5" fill="${hat}"/><circle cx="76" cy="99" r="3.5" fill="${hat}"/>` : '') +
    `<path d="M33 58C33 74 40 80 50 80S67 74 67 58Z" fill="#e2ab82"/>` +
    (braids ? `<path d="M43 72Q50 78 57 72" stroke-width="1.8"/><g stroke="none" fill="#d2796a" opacity=".6"><circle cx="39" cy="69" r="3.5"/><circle cx="61" cy="69" r="3.5"/></g>` :
      `<path d="M31 60C27 78 32 98 48 114C50 108 53 108 55 112C68 98 73 78 69 60C66 68 60 72 50 72S34 68 31 60Z" fill="${beard}"/><path d="M38 80C39 90 43 98 47 103M50 82V98M62 80C61 90 58 97 55 102" stroke="#b7a37f" stroke-width="1.6"/><path d="M50 72C44 70 37 73 35 79C42 81 48 79 50 75C52 79 58 81 65 79C63 73 56 70 50 72Z" fill="#fbf3e0"/>`) +
    (sleep ? `<path d="M39 62Q42 65 45 62M55 62Q58 65 61 62" stroke-width="2"/>` : eyes(42, 58, 62)) + `<ellipse cx="50" cy="67.5" rx="5.5" ry="4.8" fill="#d58a68"/><path d="M48 65.500C49 64.5 50 64.5 51 65" stroke="#f7cdb0" stroke-width="1.6"/>` +
    `<path d="M27 59C31 38 38 20 54 6C61 0 74 2 78 12C70 8 66 11 65 17C67 32 71 45 73 59C60 52 40 52 27 59Z" fill="${hat}"/><path d="M65 17C67 32 71 45 73 59C69 57 65 55.5 61 55C62 40 60 28 57 20C60 14 66 8 78 12C70 8 66 11 65 17Z" fill="${shade}" stroke="none"/><path d="M27 59C31 38 38 20 54 6C61 0 74 2 78 12C70 8 66 11 65 17C67 32 71 45 73 59C60 52 40 52 27 59Z"/><path d="M27 59C40 51 60 51 73 59L74 63C60 56 40 56 26 63Z" fill="#f0dcb0"/><path d="M42 36l8 2M41 41l8 2" stroke="${shade}" stroke-width="2"/>`;

  const goblinHead = ({ skin = '#93ab66', shade = '#6f8850', hood = '#6a4a63', look = 0 }) =>
    `<path d="M30 58C16 44 4 40 -8 40C0 52 12 66 32 70ZM70 58C84 44 96 40 108 40C100 52 88 66 68 70Z" fill="${skin}"/><path d="M26 60C16 51 8 46 1 44C8 54 16 61 27 65ZM74 60C84 51 92 46 99 44C92 54 84 61 73 65Z" fill="#c98d7a" stroke="none"/>` +
    `<path d="M26 60C24 34 38 24 50 24S76 34 74 60C74 78 62 88 50 88S26 78 26 60Z" fill="${skin}"/><path d="M27 66C32 80 42 84 50 84S68 80 73 66C72 80 61 88 50 88S28 80 27 66Z" fill="${shade}" stroke="none"/>` +
    `<path d="M24 58C20 30 36 16 50 14C64 16 80 30 76 58C70 42 62 36 50 36S30 42 24 58Z" fill="${hood}"/><path d="M50 14C54 8 60 6 66 8C64 13 60 16 56 17" fill="${hood}"/>` +
    `<g class="blink"><ellipse cx="39" cy="57" rx="7.5" ry="7" fill="#ffd877"/><ellipse cx="61" cy="57" rx="7.5" ry="7" fill="#ffd877"/><g stroke="none"><circle cx="${39 + look}" cy="57.5" r="3.4" fill="${INK}"/><circle cx="${61 + look}" cy="57.5" r="3.4" fill="${INK}"/><circle cx="${40.5 + look}" cy="56" r="1.2" fill="#fff"/><circle cx="${62.5 + look}" cy="56" r="1.2" fill="#fff"/></g></g>` +
    `<path d="M30 50Q38 46 46 51M70 50Q62 46 54 51" stroke-width="2.6"/><path d="M47 58C45 66 42 70 45 73C49 76 56 75 57 71C58 67 54 64 53 58" fill="${skin}"/><path d="M37 77Q50 86 64 75" stroke-width="2.2"/><path d="M57 79L59 74.500L61.5 77.500Z" fill="#fff6dd" stroke-width="1.2"/>`;

  const lantern = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="14" r="34" fill="url(#glow-amber)" stroke="none" class="flicker"/><path d="M-6 0C-6 -9 6 -9 6 0" stroke-width="2.5"/><path d="M-9 3L0 -3L9 3Z" fill="url(#iron)"/><rect x="-8" y="3" width="16" height="20" fill="#ffdf8c"/><path d="M0 19C-4 17 -3 12 0 8C3 12 4 17 0 19Z" fill="#f08a3c" stroke="none"/><path d="M-8 3V23M8 3V23M-10 23H10V27H-10Z" fill="url(#iron)"/></g>`;
  const boots = (x, y, c = '#4b2c18') => `<path d="M${x} ${y}V${y + 13}H${x - 13}C${x - 14} ${y + 6} ${x - 9} ${y + 5} ${x - 9} ${y}ZM${x + 7} ${y}V${y + 13}H${x + 20}C${x + 21} ${y + 6} ${x + 16} ${y + 5} ${x + 16} ${y}Z" fill="${c}"/>`;
  const jamJar = (x, y, fill) => `<g transform="translate(${x} ${y})"><path d="M-11 -8C-14 -5 -14 -2 -14 2V12Q-14 17 -9 17H9Q14 17 14 12V2C14 -2 14 -5 11 -8Z" fill="${fill}"/><path d="M-13 -14C-8 -19 8 -19 13 -14L11 -8C5 -5 -5 -5 -11 -8Z" fill="#f0dfba"/><path d="M-9 1V9" stroke="rgba(255,255,255,.6)" stroke-width="2.5"/></g>`;

  const WHO = {
    // sitting on an edge at y = 118, legs dangling over it
    gnomeSit: () => art('0 0 118 146', `<path d="M40 116V134M58 116V134" stroke-width="13"/><path d="M40 116V134M58 116V134" stroke="#3d4a63" stroke-width="9"/>${boots(43, 130)}<path d="M26 119C20 96 32 78 50 78S80 96 74 119Z" fill="#40614a"/>${gnomeHead({})}<path d="M70 92C82 92 88 86 92 80" stroke-width="13"/><path d="M70 92C82 92 88 86 92 80" stroke="#40614a" stroke-width="9"/><circle cx="93" cy="77" r="5" fill="#e2ab82"/>${lantern(93, 84, .95)}`),
    goblinSit: () => art('-10 0 124 150', `<path d="M40 118C36 128 36 134 34 138M60 118C64 128 64 134 66 138" stroke-width="10"/><path d="M40 118C36 128 36 134 34 138M60 118C64 128 64 134 66 138" stroke="#93ab66" stroke-width="6.5"/><path d="M36 136C28 136 22 140 22 145H40ZM64 136C72 136 78 140 78 145H60Z" fill="#93ab66"/><path d="M26 119C22 98 34 82 50 82S78 98 74 119Z" fill="#7a5a34"/><path d="M42 108H58M50 100V116" stroke="#c9a55f" stroke-width="2"/>${goblinHead({ look: 2 })}<path d="M30 98C22 106 30 112 42 106M70 98C78 106 70 112 58 106" stroke-width="10"/><path d="M30 98C22 106 30 112 42 106M70 98C78 106 70 112 58 106" stroke="#93ab66" stroke-width="6.5"/><path d="M41 98H59L57 112H43Z" fill="#c26a45"/><path d="M59 101C66 100 66 109 58 109" stroke-width="2.5"/><path d="M46 94C44 90 49 88 47 84M53 94C51 90 56 88 54 84" stroke="#fff4dd" stroke-opacity=".6" stroke-width="1.8"/>`),
    // only the top half, for peeking over things
    gnomePeek: () => art('10 0 82 72', gnomeHead({ hat: '#3f6f8c', shade: '#2a4d66' }) + `<path d="M26 73C26 66 36 66 36 73ZM64 73C64 66 74 66 74 73Z" fill="#e2ab82"/>`),
    goblinPeek: () => art('-10 4 120 68', goblinHead({ hood: '#4d6a4e', look: -2 }) + `<path d="M8 73C8 65 20 65 21 73ZM79 73C80 65 92 65 92 73Z" fill="#93ab66"/>`),
    // standing on the shelf, feet at the bottom
    goblinJar: () => art('-10 6 120 132', `<path d="M40 122V132M60 122V132" stroke="#93ab66" stroke-width="7"/><path d="M42 130C32 129 28 133 27 137H44ZM58 130C68 129 72 133 73 137H56Z" fill="#93ab66"/><path d="M26 126C20 100 34 82 50 82S80 100 74 126C66 122 62 128 56 124C50 129 44 122 38 127C34 123 30 128 26 126Z" fill="#6a4a63"/>${goblinHead({ look: 3 })}${jamJar(50, 105, '#b8405a')}<path d="M29 96C24 108 30 112 38 110M71 96C76 108 70 112 62 110" stroke-width="10"/><path d="M29 96C24 108 30 112 38 110M71 96C76 108 70 112 62 110" stroke="#93ab66" stroke-width="6.5"/>`),
    gnomeBroom: () => art('0 0 118 138', `${boots(46, 124)}<path d="M26 126C20 98 32 78 50 78S80 98 74 126Z" fill="#8c5a35"/><path d="M36 100H64V126H36Z" fill="#e9d6ae"/>${gnomeHead({ hat: '#5d7a45', shade: '#415a31', braids: '#b5602f' })}<path d="M97 40L88 108" stroke-width="7"/><path d="M97 40L88 108" stroke="#c08a52" stroke-width="4"/><path d="M80 106L97 108L100 137H70Z" fill="#dcb55e"/><path d="M82 114L78 136M89 114L88 136M95 115L96 136" stroke="#8f6a2a" stroke-width="1.6"/><path d="M72 92C84 96 88 92 92 82" stroke-width="13"/><path d="M72 92C84 96 88 92 92 82" stroke="#8c5a35" stroke-width="9"/><circle cx="92" cy="79" r="5" fill="#e2ab82"/>`),
    gnomeNap: () => art('0 4 124 114', `<path d="M46 116C40 84 54 66 76 70C104 74 118 92 118 116Z" fill="#5a4a7a"/><path d="M60 84C80 80 98 88 108 100M56 98C80 92 100 98 114 110" stroke="#a593c9" stroke-width="2.5" stroke-dasharray="1 7"/><path d="M96 116V104C96 98 104 98 106 104L108 116Z" fill="#4b2c18"/><path d="M6 116C2 100 14 92 30 96C46 90 58 100 54 116Z" fill="#e9d6ae"/><path d="M14 104C22 100 30 102 36 106" stroke="#b7a37f"/><g transform="translate(-6 24) rotate(-24 50 60) scale(.86)">${gnomeHead({ hat: '#c08a34', shade: '#8d5f1d', sleep: true })}</g>`),
    goblinRead: () => art('-10 6 120 122', `<path d="M22 126C16 100 32 82 50 82S84 100 78 126Z" fill="#8a3f38"/>${goblinHead({ hood: '#8a3f38', skin: '#a3b873', shade: '#7d9457' })}<path d="M50 100C42 93 28 93 18 97L21 122C32 118 42 118 50 125C58 118 68 118 79 122L82 97C72 93 58 93 50 100Z" fill="#f0dfba"/><path d="M50 100V125M26 103L43 105M27 110L43 112M57 105L74 103M57 112L73 110" stroke="#8a6a42" stroke-width="1.8"/><path d="M13 108C13 100 22 101 24 107ZM87 108C87 100 78 101 76 107Z" fill="#a3b873"/>`),
    // still lifes for the leftover shelf space
    candles: () => art('0 0 120 120', `<circle cx="58" cy="40" r="46" fill="url(#glow-amber)" stroke="none" class="flicker"/><path d="M22 116V84H40V116ZM46 116V58H68V116ZM76 116V92H96V116Z" fill="url(#cream)"/><path d="M46 62C48 74 52 74 53 66C56 80 62 76 62 64M22 86C24 94 28 94 29 88M76 94C80 104 84 102 85 95" stroke="#fff8e6" stroke-width="3"/><path d="M31 84V78M57 58V50M86 92V86"/><path d="M31 78C27 74 28 69 31 64C34 69 35 74 31 78ZM57 50C51 45 52 37 57 29C62 37 63 45 57 50ZM86 86C82 82 83 77 86 72C89 77 90 82 86 86Z" fill="#ffc44d"/><path d="M14 116H106"/>`),
    toadstools: () => art('0 0 120 120', `<path d="M48 116C52 98 52 86 48 70H68C66 86 68 98 74 116Z" fill="url(#cream)"/><path d="M18 74C18 46 38 30 58 30S98 46 98 74C84 82 32 82 18 74Z" fill="#b8402f"/><path d="M26 66C28 50 40 40 52 38" stroke="#ec8a6d" stroke-width="4"/><g fill="#fbeed2" stroke="none"><ellipse cx="46" cy="50" rx="7" ry="5"/><ellipse cx="74" cy="56" rx="8" ry="6"/><ellipse cx="56" cy="70" rx="6" ry="3.5"/><ellipse cx="32" cy="66" rx="4" ry="3"/><ellipse cx="66" cy="38" rx="4" ry="2.5"/></g><path d="M92 116C94 108 94 104 92 98H100C99 104 100 108 103 116Z" fill="url(#cream)"/><path d="M82 100C82 88 88 82 97 82S112 88 112 100C104 104 90 104 82 100Z" fill="#d49a3c"/><path d="M8 116C10 106 20 104 24 110C28 104 38 106 40 116Z" fill="#54783f"/>`),
    books: () => art('0 0 120 120', `<rect x="10" y="98" width="86" height="18" rx="3" fill="#7a2f35"/><rect x="18" y="80" width="80" height="18" rx="3" fill="#33566a"/><rect x="12" y="64" width="72" height="16" rx="3" fill="#b98a3c"/><path d="M22 98V116M86 98V116M30 80V98M86 80V98M22 64V80M74 64V80" stroke="#f0dfba" stroke-width="2.5"/><path d="M34 64C28 52 32 40 46 40H60C74 40 78 52 72 64Z" fill="url(#clay)"/><path d="M72 48C88 40 86 60 72 60M34 52C24 50 24 42 18 40" stroke-width="4"/><path d="M42 40C44 34 62 34 64 40Z" fill="url(#clay)"/><circle cx="53" cy="33" r="3" fill="#f0c09c"/><path d="M15 34C11 28 18 24 14 17M22 30C19 25 24 22 22 17" stroke="#fff4dd" stroke-opacity=".6"/>`),
    owl: () => art('0 0 80 92', `<path d="M14 40C10 20 18 12 14 4C24 8 30 10 40 10S56 8 66 4C62 12 70 20 66 40C72 66 58 86 40 86S8 66 14 40Z" fill="#8a6a4a"/><path d="M26 50C30 74 50 74 54 50C58 66 52 84 40 84S22 66 26 50Z" fill="#dcc39a" stroke="none"/><path d="M32 60l4 4l4 -4l4 4l4 -4M34 70l3 3l3 -3l3 3l3 -3" stroke="#8a6a4a"/><path d="M14 42C10 58 16 74 24 80C26 66 22 50 14 42ZM66 42C70 58 64 74 56 80C54 66 58 50 66 42Z" fill="#65492f"/><g class="blink"><circle cx="28" cy="32" r="12" fill="#f4e3bd"/><circle cx="52" cy="32" r="12" fill="#f4e3bd"/><circle cx="29" cy="32" r="6" fill="#ffb93e"/><circle cx="51" cy="32" r="6" fill="#ffb93e"/><circle cx="29" cy="32" r="3" fill="${INK}"/><circle cx="51" cy="32" r="3" fill="${INK}"/></g><path d="M36 38H44L40 46Z" fill="#d49a3c"/><path d="M30 86V91M35 86V91M45 86V91M50 86V91" stroke="#d49a3c" stroke-width="3"/>`),
    hangingLantern: () => art('0 0 60 120', `<path d="M30 0V52" stroke="#c9a56b" stroke-width="2.5"/>${lantern(30, 58, 1.35)}`)
  };

  /* the campfire at the foot of the tree, with Sam Platypus and Caeley NinjaCat */
  const camp = () => art('0 0 420 220', `
    <circle cx="210" cy="148" r="150" fill="url(#glow-amber)" stroke="none" opacity=".55" class="flicker"/>
    <path d="M30 204C80 192 340 192 392 204C400 212 350 219 210 219S20 212 30 204Z" fill="#3b2a18" stroke="none"/>
    <path d="M40 176H150V196H40Z" fill="url(#dark-wood)"/><ellipse cx="40" cy="186" rx="7" ry="10" fill="#c99a63"/><path d="M40 181V191M37 186H43" stroke="#8a5a33" stroke-width="1.5"/>
    <path d="M272 178H384V198H272Z" fill="url(#dark-wood)"/><ellipse cx="384" cy="188" rx="7" ry="10" fill="#c99a63"/><path d="M384 183V193M381 188H387" stroke="#8a5a33" stroke-width="1.5"/>

    <g transform="translate(88 92)">
      <path d="M-22 78C-44 74 -60 82 -58 96C-46 104 -28 96 -18 88Z" fill="#5a3b26"/><path d="M-48 84L-34 96M-40 80L-26 92M-50 94L-38 82" stroke="#8a6242" stroke-width="1.6"/>
      <path d="M-24 90C-32 58 -22 26 4 24C30 26 38 58 30 90Z" fill="#7a5236"/><path d="M-8 90C-14 66 -4 46 8 46C22 48 26 70 22 90Z" fill="#c69c6c" stroke="none"/>
      <path d="M-20 24C-22 2 -8 -10 8 -10S34 2 32 22C30 38 -16 40 -20 24Z" fill="#7a5236"/>
      <path d="M16 12C34 8 58 12 62 20C60 30 34 34 16 28C10 24 10 16 16 12Z" fill="#59606e"/><path d="M20 22C34 26 50 24 60 20" stroke-width="1.8"/><path d="M24 14C34 12 46 13 54 16" stroke="#98a1b2" stroke-width="2.5"/><circle cx="50" cy="16.5" r="1.2" fill="${INK}" stroke="none"/>
      ${eyes(6, 20, 4, 2.6)}<path d="M-22 26C-10 38 20 40 34 28L32 38C18 48 -12 46 -22 36Z" fill="#c2553c"/><path d="M-14 38L-24 62L-10 60L-6 42Z" fill="#c2553c"/><path d="M-21 54l12 -1" stroke="#f0c09c"/>
      <path d="M22 58C36 62 46 58 56 52" stroke-width="13"/><path d="M22 58C36 62 46 58 56 52" stroke="#7a5236" stroke-width="9"/><path d="M52 54L112 36" stroke-width="4.5"/><path d="M52 54L112 36" stroke="#b98a55" stroke-width="2.2"/><rect x="106" y="28" width="13" height="12" rx="4" fill="#fff4e2" transform="rotate(-16 112 34)"/>
      <path d="M-6 88C-16 92 -18 102 -12 106L-2 102L4 107L10 102L18 105C22 96 14 88 4 88ZM16 88C28 88 38 92 40 102L32 101L28 106L20 102L12 105C10 96 10 90 16 88Z" fill="#59606e"/>
    </g>

    <g transform="translate(322 88)">
      <path d="M26 84C52 86 60 62 48 48C44 42 50 34 58 40" stroke-width="13"/><path d="M26 84C52 86 60 62 48 48C44 42 50 34 58 40" stroke="#767c8a" stroke-width="9"/>
      <path d="M-24 92C-30 62 -20 34 2 32C26 34 34 62 28 92Z" fill="#767c8a"/><path d="M-22 74C-8 80 14 80 27 72L28 82C14 88 -8 88 -23 84Z" fill="#a5382f"/><path d="M22 76L38 92L30 96L20 84Z" fill="#a5382f"/>
      <path d="M-24 12L-28 -24L-8 -10H12L32 -24L28 12C28 30 16 38 2 38S-24 30 -24 12Z" fill="#767c8a"/><path d="M-23 -14L-14 -7L-22 0ZM27 -14L18 -7L26 0Z" fill="#d49a9a" stroke="none"/>
      <path d="M-26 -4C-10 -12 14 -12 30 -4V24C22 40 -18 40 -26 24Z" fill="#262b3f"/><path d="M-22 6C-10 0 14 0 26 6V17C14 22 -10 22 -22 17Z" fill="#8f96a4"/>
      <g class="blink"><ellipse cx="-9" cy="11.5" rx="6.5" ry="5" fill="#d3ea74"/><ellipse cx="13" cy="11.5" rx="6.5" ry="5" fill="#d3ea74"/><ellipse cx="-10" cy="11.5" rx="1.9" ry="4.3" fill="${INK}" stroke="none"/><ellipse cx="12" cy="11.5" rx="1.9" ry="4.3" fill="${INK}" stroke="none"/></g>
      <path d="M28 2C40 -6 48 -2 54 -10C54 2 46 8 34 10C42 12 46 18 54 18C46 24 34 20 28 10Z" fill="#a5382f"/>
      <path d="M-14 58C-26 62 -34 58 -40 54" stroke-width="13"/><path d="M-14 58C-26 62 -34 58 -40 54" stroke="#767c8a" stroke-width="9"/><path d="M-54 42H-36L-38 60H-52Z" fill="#40748a"/><path d="M-54 46C-62 44 -62 56 -53 55" stroke-width="2.5"/><path d="M-49 38C-52 33 -46 31 -49 26M-41 38C-44 33 -38 31 -41 26" stroke="#fff4dd" stroke-opacity=".6" stroke-width="1.8"/>
      <path d="M-18 92C-24 94 -24 102 -16 102H-2V92ZM8 92V102H24C32 102 30 94 24 92Z" fill="#8f96a4"/>
    </g>

    <g><path d="M176 204L244 182M244 204L176 182" stroke-width="13"/><path d="M176 204L244 182M244 204L176 182" stroke="#8a5732" stroke-width="9"/>
      <g class="flame" stroke="none"><path d="M210 198C176 198 178 168 196 152C196 164 204 166 206 158C200 140 214 124 216 108C234 128 228 142 232 152C236 150 236 144 236 140C252 164 246 198 210 198Z" fill="#e8662c"/><path d="M210 198C190 198 190 178 206 162C210 172 214 168 216 156C230 172 232 198 210 198Z" fill="#ffc44d"/><path d="M210 198C202 198 202 188 211 178C219 188 219 198 210 198Z" fill="#fff1c4"/></g>
      <g><ellipse cx="166" cy="207" rx="13" ry="8" fill="#7c7f86"/><ellipse cx="192" cy="211" rx="13" ry="7" fill="#969089"/><ellipse cx="220" cy="212" rx="13" ry="7" fill="#74777f"/><ellipse cx="248" cy="208" rx="14" ry="8" fill="#8a857f"/></g></g>`, 'camp');

  const who = (name) => WHO[name]();
  return { backdrop, tree, who, camp };
})();
