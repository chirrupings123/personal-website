/* The hero portrait: a photo dithered to one bit, with the lanyard left in colour.
   Left alone it is just him. Point at it, or do something on the page, and the glasses light up:
   LED eyes that follow the pointer, blink, and react. */
(function () {
  const PW = 216, PH = 276, LENS = [[94, 44], [123, 44]]; // lens centres, in cells
  const FACE = {
    open: ['.#####.', '#######', '#######', '#######', '.#####.'],
    blink: ['.......', '.......', '#######', '.......', '.......'],
    happy: ['..###..', '.#####.', '##...##', '#.....#', '.......'],
    dead: ['##...##', '.##.##.', '..###..', '.##.##.', '##...##'],
    love: ['.##.##.', '#######', '#######', '.#####.', '...#...'],
    angryL: ['##.....', '#####..', '#######', '.######', '..####.'],
    angryR: ['.....##', '..#####', '#######', '######.', '.####..'],
  };
  P.FACE = FACE;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = document.createElement('canvas'); base.width = PW; base.height = PH;
  let ready = false, photo = null;
  const me = (P.me = { mood: 'open', until: 0, look: [0, 0], shake: 0, on: false, py: -1, vx: 0 });
  P.mood = (m, ms = 1600) => { me.mood = m; me.until = performance.now() + ms; if (m === 'dead' || m === 'angry') me.shake = 1; };

  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  P.readPhoto = (im, w, h) => { // red = grey level, green = the part that glows, alpha = cut-out
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { grey: new Uint8Array(n), alpha: new Uint8Array(n), rim: new Uint8Array(n), tape: new Uint8Array(n) };
    for (let i = 0; i < n; i++) { o.grey[i] = d[i * 4]; o.alpha[i] = d[i * 4 + 3] > 127 ? 1 : 0; o.tape[i] = d[i * 4 + 1] > 127 ? 1 : 0; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (o.alpha[i]) o.rim[i] = (x && !o.alpha[i - 1]) || (x < w - 1 && !o.alpha[i + 1]) || (y && !o.alpha[i - w]) ? 1 : 0; }
    return o;
  };
  P.dither = (g, { grey, alpha, rim, tape, soft }, w, h) => { // one-bit pass, redone only when the theme changes
    const im = g.createImageData(w, h), dark = hex(P.col.ground), light = hex(P.col.ink), volt = hex(P.col.acc), paper = document.documentElement.dataset.skin === 'bleach';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!alpha[i]) continue;
      const lit = grey[i] > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) * 13 + 18; // on the paper theme the photo stays positive, so ink fills the shadows
      const c = tape[i] && lit ? volt : paper ? (rim[i] || !lit ? light : dark) : (rim[i] && !soft) || lit ? light : dark;
      im.data.set([c[0], c[1], c[2], 255], i * 4);
    }
    g.putImageData(im, 0, 0);
  };
  const bake = () => { if (photo) P.dither(base.getContext('2d'), photo, PW, PH); };
  const img = new Image();
  img.onload = () => { photo = P.readPhoto(img, PW, PH); bake(); ready = true; draw(performance.now()); };
  img.src = window.PORTRAIT; P.onSkin.push(bake);

  /* paint the portrait into any context at 1 cell per pixel */
  P.paintMe = (g, x0, y0, t, tear) => {
    if (!ready) return;
    const calm = !P.motion();
    if (calm || !tear) g.drawImage(base, x0, y0);
    else for (let y = 0; y < PH; y += 2) { const o = tear(y); g.drawImage(base, 0, y, PW, 2, x0 + o, y0 + y, PW, 2); }
    const shown = t < me.until ? me.mood : me.on ? 'open' : null, m = shown === 'open' && !calm && t % 3400 < 130 ? 'blink' : shown;
    LENS.forEach(([ex, ey], k) => {
      const o = calm || !tear ? 0 : tear(ey), X = x0 + ex + o, Y = y0 + ey;
      if (!m) { // idle: a glint crosses the lenses now and then
        const g0 = (t % 5200) / 26 - 30 - k * 14; if (calm || g0 > 24) return;
        g.fillStyle = P.col.acc; for (let j = 0; j < 12; j++) { const q = Math.round(g0 - j * 0.6); if (q > -9 && q < 8) g.fillRect(X + q, Y - 6 + j, 2, 1); } return;
      }
      g.fillStyle = P.col['on-acc']; g.fillRect(X - 9, Y - 7, 19, 13); g.fillRect(X - 8, Y - 8, 17, 15);
      const f = FACE[m === 'angry' ? (k ? 'angryR' : 'angryL') : m], lx = m === 'open' ? Math.round(me.look[0] * 2) : 0, ly = m === 'open' ? Math.round(me.look[1]) : 0;
      g.fillStyle = m === 'dead' || m === 'angry' || m === 'love' ? P.col.flesh : P.col.acc;
      f.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') g.fillRect(X - 7 + lx + i * 2, Y - 6 + ly + j * 2 + 1, 2, 2); }));
      if (m === 'open') { g.fillStyle = P.col['on-acc']; g.fillRect(X - 2 + lx * 2, Y - 2 + ly * 2, 4, 4); }
    });
  };
  P.ME = { w: PW, h: PH };

  const cv = P.$('#me'), ctx = cv.getContext('2d'), stage = P.$('#stage'), name = P.$('#name'); let cell = 2;
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || P.$('#v-home').hidden) return;
    name.style.fontSize = '200px'; const nw = name.scrollWidth || 1;
    name.style.fontSize = Math.min((200 * (w - 24)) / nw, h * 0.62) + 'px';
    const small = innerWidth <= 900, q = devicePixelRatio || 1; // whole device pixels per cell keep the dither crisp
    const copy = small ? P.$('.home-copy').offsetHeight : 0, tall = small ? (h - copy - name.offsetHeight * 0.8) / 0.8 : h * 0.86; // on phones he stands behind the text block, a fifth hidden
    cell = Math.max(0.5, Math.floor(Math.min(tall / PH, (w * (small ? 0.98 : 0.52)) / (PW + 12)) * q) / q); cv.style.bottom = small ? copy - PH * cell * 0.2 + 'px' : '';
    cv.width = PW + 24; cv.height = PH; cv.style.width = cv.width * cell + 'px'; cv.style.height = PH * cell + 'px'; draw(performance.now());
    P.$$('.sleeve').forEach((b, i) => { b.style.left = cv.offsetLeft + (small ? cv.offsetWidth / 2 : 0) + (12 + (i ? 168 : 4)) * cell + 'px'; b.style.top = cv.offsetTop + 150 * cell + 'px'; b.style.width = 44 * cell + 'px'; b.style.height = 78 * cell + 'px'; });
  }
  P.layoutHome = layout; addEventListener('resize', layout); document.fonts.ready.then(layout);

  addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect(), ex = r.left + r.width * 0.5, ey = r.top + r.height * 0.16;
    me.look = [P.clamp((e.clientX - ex) / 420, -1, 1), P.clamp((e.clientY - ey) / 320, -1, 1)];
    const y = (e.clientY - r.top) / cell; me.on = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; if (me.on) { me.vx = P.clamp(me.vx + e.movementX * 0.25, -14, 14); me.py = y; }
  }, { passive: true });
  cv.addEventListener('pointerdown', () => { P.mood(['happy', 'love', 'dead', 'angry'][(Math.random() * 4) | 0]); me.shake = 1; P.snd.hit(); });

  function draw(t) {
    if (!ready) return; ctx.clearRect(0, 0, cv.width, cv.height);
    const s = me.shake, idle = t % 6100 < 160 ? 1 : 0, band = ((t / 6100) | 0) * 71 % 200 + 40;
    P.paintMe(ctx, 12, 0, t, (y) => {
      let o = Math.abs(me.vx) > 0.4 ? me.vx * Math.exp(-((y - me.py) ** 2) / 380) : 0;
      if (idle && y > band && y < band + 16) o += 7;
      if (s > 0.08) o += Math.round(Math.sin(y * 0.7 + t) * 9 * s) * (((y / 14) | 0) % 2 ? 1 : -1);
      return P.clamp(Math.round(o), -12, 12);
    });
  }
  P.every(20, (t) => { if (!P.$('#v-home').hidden) { me.vx *= 0.82; me.shake *= 0.84; draw(t); } });
})();
