// A real day at a club: its courts, the houses and trees around it with their heights, and the sun's way over one day, all
// from the app. The shade is worked out here from them, by the app's own rules, so it glides with the time.
// Drag the slider or the sun itself; until then the day goes by on its own while the picture is on screen.
(async () => {
  const here = document.currentScript.src, T = document.documentElement.lang === 'es'
    ? {shade: 'Todas las pistas están a la sombra', sun: 'Todas las pistas están al sol', inShade: 'a la sombra', partly: 'a medias', inSun: 'al sol', pause: 'Pausa', play: 'Reproducir el día'}
    : {shade: 'All the courts are in the shade', sun: 'All the courts are in the sun', inShade: 'in the shade', partly: 'partly', inSun: 'in the sun', pause: 'Pause', play: 'Play the day'};
  const root = document.getElementById('day'); if (!root) return;
  const canvas = root.querySelector('canvas'), range = root.querySelector('input'), clock = root.querySelector('.clock'),
    says = root.querySelector('.says'), track = root.querySelector('.track'), play = root.querySelector('.play');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let data;
  try { data = await (await fetch(new URL('day.json?v=2', here))).json(); } catch { root.hidden = true; return; }
  const C = {land: '#F3E4CB', crown: '#93AB74', sun: '#FFC53D', shade: '#5B7CFA', glass: 'rgba(174,140,73,.3)', ink: '#2B2D5C', line: '#fff', ring: '#E9DFD0'};
  const steps = data.steps.map(([m, a, h, c]) => ({m, a, h, c})), first = steps[0].m, last = steps[steps.length - 1].m, half = data.half;
  const RAD = Math.PI / 180, WALL = 4, LONGEST = 300, EYE = 215;   // the back wall, the longest shade and the eye over the map, in metres
  const pairs = r => { const p = []; for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]); return p; };
  const area = p => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0);
  const round = p => area(p) < 0 ? p.slice().reverse() : p;
  const box = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];

  const casters = data.casters.map(([h, ...r]) => { const p = round(pairs(r)); return {h, p, b: box(p)}; });
  const trees = data.trees.map(([x, y, r, h]) => ({x, y, r, h: Math.max(h - r, h / 2)}));
  const courts = data.courts.map(c => { const t = new DOMMatrix().translate(c.x, c.y).rotate(c.b - 90), p = new Path2D(), l = new Path2D(), L = c.l / 2, W = c.w / 2;
    const b = new Path2D(); b.rect(-L, -W, 2 * L, 2 * W); p.addPath(b, t);
    const lines = new Path2D(); lines.moveTo(0, -W); lines.lineTo(0, W); lines.moveTo(-L * .7, -W); lines.lineTo(-L * .7, W); lines.moveTo(L * .7, -W); lines.lineTo(L * .7, W); lines.moveTo(-L * .7, 0); lines.lineTo(L * .7, 0); l.addPath(lines, t);
    const walls = [-L, L].map(x => [[x, -W], [x, W]].map(q => { const d = t.transformPoint(new DOMPoint(...q)); return [d.x, d.y]; }));
    return {...c, p, l, walls}; });

  // the houses as they stand up in the app: tier upon tier, darker the taller, the far ones first
  const tones = [[0, 0xEFC7A0], [.4, 0xE7A47C], [.7, 0xCF7556], [1, 0xA94B45]], parts = n => [n >> 16, n >> 8 & 255, n & 255];
  const tint = t => { let i = 1; while (i < 3 && t > tones[i][0]) i++; const [a, x] = tones[i - 1], [b, y] = tones[i], k = Math.min(1, Math.max(0, (t - a) / (b - a))), q = parts(y); return parts(x).map((v, n) => v + (q[n] - v) * k); };
  const blocks = []; let group;
  for (const {z, h, t, o, i} of data.blocks) {
    const at = m => EYE / (EYE - Math.min(m, 120)), low = at(z), high = at(h), roof = new Path2D(), walls = [], colour = tint(t);
    [round(pairs(o)), ...i.map(q => round(pairs(q)).reverse())].forEach(p => {
      p.forEach(([x, y], n) => { roof[n ? 'lineTo' : 'moveTo'](x * high, y * high);
        const [u, v] = p[(n + 1) % p.length], long = Math.hypot(u - x, v - y) || 1, nx = (v - y) / long, ny = (x - u) / long;
        if (nx * (x + u) + ny * (y + v) < 0) walls.push({nx, ny, q: [x * low, y * low, u * low, v * low, u * high, v * high, x * high, y * high]}); });   // only those that face the eye
      roof.closePath(); });
    if (!z || !group) group = {far: Math.hypot(...pairs(o).reduce((s, q) => Math.hypot(...q) < Math.hypot(...s) ? q : s)), all: []}, blocks.push(group);
    group.all.push({roof, walls, colour, flat: `rgb(${colour.map(Math.round)})`});
  }
  blocks.sort((a, b) => b.far - a.far);

  const time = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
  // the slider's track in the club's own colours: how many courts are in the shade at that time
  const mix = share => share >= .6 ? '#8499F2' : share <= .2 ? C.sun : '#C9B27F';
  track.style.background = `linear-gradient(90deg, ${steps.filter((_, i) => i % 3 === 0).map(s => `${mix([...s.c].filter(x => x === 'h').length / s.c.length)} ${((s.m - first) / (last - first) * 100).toFixed(1)}%`).join(',')})`;
  range.min = first; range.max = last;

  let now = 18.5 * 60, size = 0, sunAt = [0, 0], held = false;
  const g = canvas.getContext('2d'), mask = document.createElement('canvas'), s = mask.getContext('2d');
  const sunNow = () => { const f = (now - first) / 5, i = Math.min(Math.floor(f), steps.length - 1), a = steps[i], b = steps[Math.min(i + 1, steps.length - 1)], k = f - i; return {a: a.a + (b.a - a.a) * k, h: a.h + (b.h - a.h) * k, c: (k < .5 ? a : b).c}; };

  // the shade of everything on one plane, as the app casts it: a house sweeps its outline along the shade, a tree throws an ellipse
  function shadePath(dx, dy, alt, view) {
    const p = new Path2D(), stretch = 1 / Math.max(Math.sin(alt), .01), turn = Math.atan2(dy, dx), long = h => Math.min(h / Math.tan(alt), LONGEST);
    for (const {h, p: o, b} of casters) {
      const x = dx * long(h), y = dy * long(h);
      if (Math.max(b[2], b[2] + x) < -view || Math.min(b[0], b[0] + x) > view || Math.max(b[3], b[3] + y) < -view || Math.min(b[1], b[1] + y) > view) continue;
      o.forEach((q, n) => p[n ? 'lineTo' : 'moveTo'](q[0], q[1])); p.closePath();
      for (let n = 0; n < o.length; n++) { const [ax, ay] = o[n], [bx, by] = o[(n + 1) % o.length];
        if ((by - ay) * x - (bx - ax) * y <= 1e-6) continue;   // the light comes through this wall and not out of it
        p.moveTo(ax, ay); p.lineTo(ax + x, ay + y); p.lineTo(bx + x, by + y); p.lineTo(bx, by); p.closePath(); }
    }
    for (const {x, y, r, h} of trees) {
      const l = long(h), u = x + dx * l, v = y + dy * l, a = Math.min(r * stretch, LONGEST / 4);
      if (Math.max(x, u + a) < -view || Math.min(x, u - a) > view || Math.max(y, v + a) < -view || Math.min(y, v - a) > view) continue;
      const foot = Math.min(.3 * r, .8), ox = -dy, oy = dx;
      p.moveTo(u + Math.cos(turn) * a, v + Math.sin(turn) * a); p.ellipse(u, v, a, r, turn, 0, 7); p.closePath();
      // the trunk joins it to its tree, wound the same way
      p.moveTo(x - ox * foot, y - oy * foot); p.lineTo(u - ox * r, v - oy * r); p.lineTo(u + ox * r, v + oy * r); p.lineTo(x + ox * foot, y + oy * foot); p.closePath();
    }
    return p;
  }

  function draw() {
    const w = canvas.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w) return;
    if (size !== Math.round(w * dpr)) size = canvas.width = canvas.height = mask.width = mask.height = Math.round(w * dpr);
    const sun = sunNow(), alt = sun.h * RAD, dx = -Math.sin(sun.a * RAD), dy = Math.cos(sun.a * RAD);   // where the shade goes; y runs south
    const view = half * .9, scale = size / (2 * view), place = c => c.setTransform(scale, 0, 0, scale, size / 2, size * .475);   // the board covers the foot of the picture
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, size, size); place(s);
    s.fillStyle = C.ink; s.fill(shadePath(dx, dy, alt, view * 1.06));
    const lay = () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(mask, 0, 0); g.restore(); };
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.land; g.fillRect(0, 0, size, size);
    g.globalAlpha = .25; lay(); g.globalAlpha = 1; place(g);
    // on the courts the same shade is blue; their own glass dims the sun a little and is no shade
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = C.shade; s.fillRect(0, 0, size, size);
    const glass = Math.min(WALL / Math.tan(alt), LONGEST), gx = dx * glass, gy = dy * glass;
    for (const c of courts) {
      g.save(); g.clip(c.p); g.fillStyle = C.sun; g.fill(c.p);
      g.fillStyle = C.glass; g.beginPath(); for (const w of c.walls) { const [a, b] = (w[1][1] - w[0][1]) * gx - (w[1][0] - w[0][0]) * gy > 0 ? w : [w[1], w[0]]; g.moveTo(...a); g.lineTo(...b); g.lineTo(b[0] + gx, b[1] + gy); g.lineTo(a[0] + gx, a[1] + gy); g.closePath(); } g.fill();
      lay(); g.restore();
      g.lineWidth = .3; g.strokeStyle = C.line; g.globalAlpha = .8; g.stroke(c.l); g.globalAlpha = 1; g.lineWidth = .6; g.stroke(c.p);
    }
    g.fillStyle = C.crown;
    trees.forEach(({x, y, r}) => { if (Math.abs(x) < view + 8 && Math.abs(y) < view + 8) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
    // walls towards the sun are light, those away from it dark
    g.lineWidth = .25; g.lineJoin = 'round';
    for (const {all} of blocks) for (const {roof, walls, colour, flat} of all) {
      for (const {nx, ny, q} of walls) { const lit = (1 - .34 * (1 - Math.max(0, -.74 * (nx * dx + ny * dy)))) / .967;
        g.fillStyle = g.strokeStyle = `rgb(${colour.map(v => Math.min(255, Math.round(v * lit)))})`;
        g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.lineTo(q[4], q[5]); g.lineTo(q[6], q[7]); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = flat; g.fill(roof);
    }
    courts.forEach(c => { g.beginPath(); g.arc(c.x, c.y, 2.5, 0, 7); g.fillStyle = '#FFFAF0'; g.fill(); g.fillStyle = C.ink; g.font = '700 3.1px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.n, c.x, c.y + .15); });
    // the ring with the sun on it, where it stands by the compass
    const R = view * .84, x = -dx * R, y = -dy * R;
    sunAt = [x * scale / dpr + w / 2, y * scale / dpr + w * .475];
    g.lineWidth = 2.6; g.strokeStyle = '#FFFAF0'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = C.ring; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
    const beam = g.createLinearGradient(x, y, x * .45, y * .45); beam.addColorStop(0, 'rgba(255,197,61,.55)'); beam.addColorStop(1, 'rgba(255,197,61,0)');
    g.strokeStyle = beam; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x * .45, y * .45); g.stroke();
    const big = held ? 1.25 : 1;
    g.strokeStyle = '#F0A02C'; g.lineWidth = .8; g.lineCap = 'round';
    for (let q = 0; q < 12; q++) { const t = q * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(t) * 5.6 * big, y + Math.sin(t) * 5.6 * big); g.lineTo(x + Math.cos(t) * 7.2 * big, y + Math.sin(t) * 7.2 * big); g.stroke(); }
    g.beginPath(); g.arc(x, y, 4.4 * big, 0, 7); g.fillStyle = C.sun; g.fill(); g.strokeStyle = '#FFFAF0'; g.lineWidth = 1; g.stroke();

    const n = [...sun.c].filter(q => q === 'h').length, some = [...sun.c].filter(q => q === 'p').length, all = sun.c.length;
    const shown = Math.round(now / 5) * 5;
    clock.textContent = time(shown);
    says.textContent = n === all ? T.shade : n + some === 0 ? T.sun
      : [n && `${n} ${T.inShade}`, some && `${some} ${T.partly}`, `${all - n - some} ${T.inSun}`].filter(q => q && !q.startsWith('0 ')).join(' · ');
    range.value = now; range.setAttribute('aria-valuetext', `${time(shown)}. ${says.textContent}`);
  }

  let going = !still.matches, seen = false, before = 0;
  const label = () => { play.setAttribute('aria-label', going ? T.pause : T.play); play.dataset.on = going; };
  function frame(t) {
    if (!going || !seen) { before = 0; return; }
    if (before) { now += Math.min(t - before, 100) / 1000 * 55; if (now >= last) now = first; draw(); }
    before = t; requestAnimationFrame(frame);
  }
  const run = () => { before = 0; requestAnimationFrame(frame); };
  const stop = () => { going = false; label(); };
  range.addEventListener('input', () => { stop(); now = +range.value; draw(); });
  play.addEventListener('click', () => { going = !going; label(); if (going) run(); });

  // the sun can be taken by the finger, as in the app, and the time goes with it; anywhere else the page scrolls as ever
  const spot = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const near = e => { const [x, y] = spot(e); return Math.hypot(x - sunAt[0], y - sunAt[1]) < 34; };
  canvas.addEventListener('touchstart', e => { if (near(e.touches[0])) e.preventDefault(); }, {passive: false});
  canvas.addEventListener('pointerdown', e => { if (!near(e)) return; held = true; canvas.setPointerCapture(e.pointerId); stop(); draw(); });
  canvas.addEventListener('pointermove', e => {
    canvas.style.cursor = held ? 'grabbing' : near(e) ? 'grab' : '';
    if (!held) return;
    const [x, y] = spot(e), w = canvas.clientWidth, a = (Math.atan2(x - w / 2, w * .475 - y) / RAD + 360) % 360, off = q => Math.abs((q.a - a + 540) % 360 - 180);
    now = steps.reduce((best, q) => off(q) < off(best) ? q : best).m; draw();
  });
  const let_go = () => { if (held) { held = false; draw(); } };
  canvas.addEventListener('pointerup', let_go); canvas.addEventListener('pointercancel', let_go);

  new IntersectionObserver(e => { const was = seen; seen = e[e.length - 1].isIntersecting; if (seen && !was) run(); }, {threshold: .25}).observe(canvas);
  new ResizeObserver(draw).observe(canvas);
  label(); draw();
})();
