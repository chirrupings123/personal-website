/* The "Now" page: Keep Him Fed. The title is eaten as the hunger bar drains, he shouts, then it fills up and starts over.
   Nothing to play here, it only runs while the page is open. */
(function () {
  const { $ } = P, RED = '#C8352B', DEEP = '#8E1F1B', INK = '#141210', PAPER = '#F1EAD2';
  const box = $('#fed-stage'), cv = $('#fed-title'), g = cv.getContext('2d'), bar = $('#fed-level'), say = $('#fed-say');
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const HOLD = 2, DRAIN = 11, SHOUT = 1.5, FILL = 0.6, REST = 1.4, TOTAL = DRAIN + SHOUT + FILL + REST, BITES = 24;
  let W = 0, H = 0, top = 0, title = null, shout = null, bites = [], crumbs = [], t0 = 0, eaten = 0, lines = [], lineAt = 0;

  /* lay text out in the arrangement that comes out biggest, as hard pixels */
  function build(layouts) {
    const m = mk(8, 8).getContext('2d'); let best = null;
    layouts.forEach((rows) => { m.font = '100px "Jersey 10"'; const w = Math.max(...rows.map((r) => m.measureText(r).width)), s = Math.min((W * 0.9) / w, ((H - top) * 0.86) / (rows.length * 64)); if (!best || s > best.s) best = { rows, s }; });
    const c = mk(W, H), x = c.getContext('2d', { willReadFrequently: true }), size = 100 * best.s, lh = 64 * best.s; x.font = size + 'px "Jersey 10"'; x.textAlign = 'center'; x.fillStyle = '#fff';
    best.rows.forEach((r, i) => x.fillText(r, W / 2, top + (H - top) / 2 - (best.rows.length * lh) / 2 + lh * (i + 0.9)));
    const im = x.getImageData(0, 0, W, H), on = []; for (let i = 3; i < im.data.length; i += 4) { const k = im.data[i] > 110; im.data[i] = k ? 255 : 0; if (k) on.push((i - 3) / 4); } x.putImageData(im, 0, 0);
    return { c, on, unit: size / 10 };
  }
  const blob = (x, cx, cy, r) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); x.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
  function newBites() { // each bite is three overlapping tooth marks somewhere on the letters
    bites = []; if (!title || !title.on.length) return;
    for (let i = 0; i < BITES; i++) { const p = title.on[(Math.random() * title.on.length) | 0], r = Math.max(2, Math.round(title.unit * P.rand(0.55, 0.95))), a = Math.random() * 6.28; bites.push({ x: p % W, y: (p / W) | 0, r, dx: Math.round(Math.cos(a) * r * 0.9), dy: Math.round(Math.sin(a) * r * 0.9) }); }
  }
  const tint = (src, col) => { const c = mk(W, H), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W, H); return c; };
  function inked(src, fill, ox, oy) { // flat fill, heavy outline, hard shadow
    const ink = tint(src, INK), o = Math.max(1, Math.round(title.unit * 0.22)); for (let y = -o; y <= o; y += o) for (let x = -o; x <= o; x += o) g.drawImage(ink, ox + x, oy + y); for (let k = 1; k <= o * 2; k++) g.drawImage(ink, ox + o + k, oy + o + k); g.drawImage(tint(src, fill), ox, oy);
  }
  function draw(now) {
    if (!title) return; const calm = !P.motion(); if (!t0) t0 = now;
    let t = calm ? DRAIN * 0.38 : (now - t0) / 1000; if (t >= TOTAL) { t0 = now; t = 0; eaten = 0; newBites(); }
    const mad = t >= DRAIN && t < DRAIN + SHOUT, level = t < DRAIN ? 1 - t / DRAIN : mad ? 0 : Math.min(1, (t - DRAIN - SHOUT) / FILL), n = t < DRAIN ? Math.floor(Math.max(0, (t - HOLD) / (DRAIN - HOLD)) * BITES) : 0; // the name stays whole long enough to read
    g.fillStyle = mad ? INK : RED; g.fillRect(0, 0, W, H);
    if (now - lineAt > 125 || !lines.length) { lineAt = now; lines = Array.from({ length: 46 }, () => [Math.random() * 6.283, P.rand(0.004, 0.022), P.rand(0.3, 0.47)]); } // speed lines, redrawn on eights like the comic
    const cx = W / 2, cy = H / 2, far = Math.hypot(W, H); g.fillStyle = mad ? RED : DEEP;
    lines.forEach(([a, w, r]) => { const q = (b, d) => [cx + Math.cos(b) * d * (W / far) * 1.1, cy + Math.sin(b) * d * (H / far) * 1.1]; g.beginPath(); g.moveTo(...q(a, far * r)); g.lineTo(...q(a - w, far * 1.3)); g.lineTo(...q(a + w, far * 1.3)); g.fill(); });
    const j = (k) => (calm ? 0 : Math.round(P.rand(-k, k)));
    if (mad) inked(shout.c, PAPER, j(2.4), j(2.4));
    else {
      const c = mk(W, H), x = c.getContext('2d'); x.drawImage(title.c, 0, 0); x.globalCompositeOperation = 'destination-out'; bites.slice(0, n).forEach((b) => { blob(x, b.x, b.y, b.r); blob(x, b.x + b.dx, b.y + b.dy, b.r); blob(x, b.x - b.dx, b.y - b.dy, b.r); });
      const fresh = n > eaten; if (fresh && !calm) { const b = bites[n - 1]; for (let i = 0; i < 12; i++) crumbs.push({ x: b.x + P.rand(-b.r, b.r), y: b.y + P.rand(-b.r, b.r), vx: P.rand(-26, 26), vy: P.rand(-44, 4), s: Math.random() < 0.3 ? 2 : 1 }); } eaten = n;
      inked(c, PAPER, fresh ? j(1.5) : 0, fresh ? j(1.5) : 0);
    }
    crumbs.forEach((p) => { p.x += p.vx / 15; p.y += p.vy / 15; p.vy += 11; g.fillStyle = PAPER; g.fillRect(p.x | 0, p.y | 0, p.s, p.s); }); crumbs = crumbs.filter((p) => p.y < H);
    bar.style.width = Math.max(0, level * 100) + '%'; const s = mad ? 'Feed me!' : t > DRAIN ? 'Tasty!' : level > 0.7 ? 'Mm.' : level > 0.35 ? 'Peckish.' : level > 0.15 ? 'Hungry.' : 'Starving.'; if (say.textContent !== s) say.textContent = s;
  }
  function size() {
    const r = box.getBoundingClientRect(); if (!r.width || !r.height) return; const cell = innerWidth <= 900 ? 3 : 4; W = cv.width = Math.ceil(r.width / cell); H = cv.height = Math.ceil(r.height / cell); top = Math.round((innerWidth <= 900 ? 44 : 58) / cell); // room for the tag
    title = build([['KEEP HIM FED'], ['KEEP HIM', 'FED'], ['KEEP', 'HIM', 'FED']]); shout = build([['FEED ME'], ['FEED', 'ME']]); crumbs = []; eaten = 0; t0 = 0; newBites(); draw(performance.now());
  }
  const open = () => !$('#v-now').hidden;
  P.layoutNow = () => document.fonts.load('100px "Jersey 10"').then(size, size); addEventListener('resize', () => open() && size());
  P.every(15, (now) => { if (open() && P.motion()) draw(now); });
})();
