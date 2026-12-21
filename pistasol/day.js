// A real day at a club: its courts, the houses and trees around it, and their shadows, worked out by the app itself.
// Drag the slider; until it is touched the day goes by on its own while the picture is on screen.
(async () => {
  const root = document.getElementById('day'); if (!root) return;
  const canvas = root.querySelector('canvas'), range = root.querySelector('input'), clock = root.querySelector('.clock'),
    says = root.querySelector('.says'), track = root.querySelector('.track'), play = root.querySelector('.play');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let data;
  try { data = await (await fetch('day.json?v=1')).json(); } catch { root.hidden = true; return; }
  const C = {land: '#F3E4CB', building: '#E7A47C', crown: '#93AB74', sun: '#FFC53D', shade: '#5B7CFA', ink: '#2B2D5C', line: '#fff', ring: '#E9DFD0'};
  const steps = data.steps, half = data.half, first = steps[0].m, last = steps[steps.length - 1].m;
  const path = pts => { const p = new Path2D(); p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]); p.closePath(); return p; };
  const roofs = data.roofs.map(path), shadows = steps.map(s => { const p = new Path2D(); s.s.forEach(r => p.addPath(path(r))); return p; });
  const courts = data.courts.map(c => { const t = new DOMMatrix().translate(c.x, c.y).rotate(c.b - 90), p = new Path2D(), l = new Path2D(), L = c.l / 2, W = c.w / 2;
    const box = new Path2D(); box.rect(-L, -W, 2 * L, 2 * W); p.addPath(box, t);
    const lines = new Path2D(); lines.moveTo(0, -W); lines.lineTo(0, W); lines.moveTo(-L * .7, -W); lines.lineTo(-L * .7, W); lines.moveTo(L * .7, -W); lines.lineTo(L * .7, W); lines.moveTo(-L * .7, 0); lines.lineTo(L * .7, 0); l.addPath(lines, t);
    return {...c, p, l}; });
  const time = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;

  // the slider's track in the club's own colours: how many courts are in the shade at each quarter
  const mix = share => share >= .6 ? '#8499F2' : share <= .2 ? C.sun : '#C9B27F';
  track.style.background = `linear-gradient(90deg, ${steps.map((s, i) => `${mix([...s.c].filter(x => x === 'h').length / s.c.length)} ${(i / (steps.length - 1) * 100).toFixed(1)}%`).join(',')})`;
  range.min = first; range.max = last;

  let now = 18.5 * 60, size = 0;
  const g = canvas.getContext('2d');
  function draw() {
    const w = canvas.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w) return;
    if (size !== w * dpr) { size = canvas.width = canvas.height = Math.round(w * dpr); }
    const f = (now - first) / 15, i = Math.min(Math.floor(f), steps.length - 1), j = Math.min(i + 1, steps.length - 1), k = f - i, a = steps[i], b = steps[j], near = k < .5 ? a : b;
    const view = half * .9, scale = size / (2 * view);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.land; g.fillRect(0, 0, size, size);
    g.setTransform(scale, 0, 0, scale, size / 2, size * .475);   // the board covers the foot of the picture
    // two neighbouring quarters melt into one another, so that the shadows glide
    const shade = strength => { g.fillStyle = C.ink; g.globalAlpha = strength * (1 - k); g.fill(shadows[i], 'evenodd'); g.globalAlpha = strength * k; if (k) g.fill(shadows[j], 'evenodd'); g.globalAlpha = 1; };
    shade(.25);
    g.fillStyle = C.building; roofs.forEach(p => g.fill(p));
    courts.forEach((c, n) => {
      g.save(); g.clip(c.p);
      g.fillStyle = near.c[n] === 'h' ? C.shade : C.sun; g.fill(c.p);
      if (near.c[n] !== 'h') shade(.42); else shade(.2);
      g.restore();
      g.lineWidth = .3; g.strokeStyle = C.line; g.globalAlpha = .9; g.stroke(c.l); g.globalAlpha = 1; g.lineWidth = .6; g.stroke(c.p);
    });
    g.fillStyle = C.crown; g.globalAlpha = .92;
    data.trees.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.globalAlpha = 1;
    courts.forEach(c => { g.beginPath(); g.arc(c.x, c.y, 2.5, 0, 7); g.fillStyle = '#FFFAF0'; g.fill(); g.fillStyle = C.ink; g.font = '700 3.1px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.n, c.x, c.y + .15); });
    // the ring with the sun on it, where it stands by the compass
    const R = view * .84, az = (a.a + (b.a - a.a) * k) * Math.PI / 180, x = Math.sin(az) * R, y = -Math.cos(az) * R;
    g.lineWidth = 2.6; g.strokeStyle = '#FFFAF0'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = C.ring; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
    const beam = g.createLinearGradient(x, y, x * .45, y * .45); beam.addColorStop(0, 'rgba(255,197,61,.55)'); beam.addColorStop(1, 'rgba(255,197,61,0)');
    g.strokeStyle = beam; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x * .45, y * .45); g.stroke();
    g.strokeStyle = '#F0A02C'; g.lineWidth = .8; g.lineCap = 'round';
    for (let q = 0; q < 12; q++) { const t = q * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(t) * 5.6, y + Math.sin(t) * 5.6); g.lineTo(x + Math.cos(t) * 7.2, y + Math.sin(t) * 7.2); g.stroke(); }
    g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fillStyle = C.sun; g.fill(); g.strokeStyle = '#FFFAF0'; g.lineWidth = 1; g.stroke();

    const n = [...near.c].filter(q => q === 'h').length, some = [...near.c].filter(q => q === 'p').length;
    const shown = Math.round(now / 5) * 5;
    clock.textContent = time(shown);
    says.textContent = n === near.c.length ? 'All the courts are in the shade' : n + some === 0 ? 'All the courts are in the sun'
      : [n && `${n} in the shade`, some && `${some} partly`, `${near.c.length - n - some} in the sun`].filter(q => q && !q.startsWith('0 ')).join(' · ');
    range.value = now; range.setAttribute('aria-valuetext', `${time(shown)}. ${says.textContent}`);
    root.style.setProperty('--at', (now - first) / (last - first));
  }

  let going = !still.matches, seen = false, before = 0, back = false;
  const label = () => { play.setAttribute('aria-label', going ? 'Pause' : 'Play the day'); play.dataset.on = going; };
  function frame(t) {
    if (!going || !seen) { before = 0; return; }
    if (before) { now += (t - before) / 1000 * 55; if (now >= last) now = first; draw(); }
    before = t; requestAnimationFrame(frame);
  }
  const run = () => { before = 0; requestAnimationFrame(frame); };
  range.addEventListener('input', () => { going = false; label(); now = +range.value; draw(); });
  play.addEventListener('click', () => { going = !going; label(); if (going) run(); });
  new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) run(); }, {threshold: .25}).observe(canvas);
  new ResizeObserver(draw).observe(canvas);
  label(); draw();
})();
