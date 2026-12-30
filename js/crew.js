/* The other photos: same one-bit look as the hero, each with its own running gag drawn on top in pixels.
   oops = wrong command, as a comic panel; stare = checking on you when nothing moves; smug = About and winning at poker; poker = at the table;
   lean = leaning over the contact form; spider = losing at poker and the resume entrance; close = the "do not press" screen. */
(function () {
  const { $ } = P, crew = {}, figs = new Set(), M = 12, T = 26; // room round each photo for the gags
  Object.entries(window.CREW).forEach(([name, d]) => {
    const s = (crew[name] = { w: d.w, h: d.h, cv: document.createElement('canvas'), px: null }); s.cv.width = d.w; s.cv.height = d.h;
    s.bake = () => { s.hands = null; if (s.px) P.dither(s.cv.getContext('2d'), s.px, d.w, d.h); };
    const im = new Image(); im.onload = () => { s.px = P.readPhoto(im, d.w, d.h); s.px.soft = true; s.bake(); figs.forEach((f) => f.name === name && f.draw(performance.now())); }; im.src = d.src;
  });
  P.onSkin.push(() => { Object.values(crew).forEach((s) => s.bake()); figs.forEach((f) => f.draw(performance.now())); });
  P.crewSprite = (n) => crew[n];

  /* ---- pixel props ---- */
  const HUH = ['.###.', '#...#', '..##.', '.....', '..#..'], BIRD = ['...###...', '..##.##..', '..######.', '..####...', '######...', '.######..', '..####...', '...#.#...'], DROP = ['..#..', '.###.', '#####', '#.###', '.###.'], BUG = ['#.#.#.#', '.#####.', '#######', '.#####.', '#.#.#.#'];
  const glyph = (g, rows, cx, cy, s, c) => { g.fillStyle = c; const x0 = Math.round(cx - (rows[0].length * s) / 2), y0 = Math.round(cy - (rows.length * s) / 2); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') g.fillRect(x0 + i * s, y0 + j * s, s, s); })); };
  const glass = (g, x, y, rx, ry) => { g.fillStyle = P.col['on-acc']; for (let j = -ry; j <= ry; j++) { const k = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 4)); g.fillRect(Math.round(x) - k, Math.round(y) + j, k * 2 + 1, 1); } };
  P.pixGlyph = glyph; P.pixGlass = glass;

  /* a real poker chip: striped rim, inner ring, a suit in the middle, and an edge you can see when it tilts.
     turn = how far it has flipped, lean = which way it is leaning. Every pose is drawn once and kept. */
  const CHIPS = [['#D8362F', '#F0EAD6'], ['#1D201B', '#F0EAD6'], ['#F0EAD6', '#D8362F']], poses = new Map();
  function chip(g, x, y, R, turn, lean, kind) {
    const step = ((Math.round((turn / Math.PI) * 14) % 14) + 14) % 14, dir = ((Math.round((lean / Math.PI) * 8) % 8) + 8) % 8, id = [R, step, dir, kind].join(); let cv = poses.get(id);
    if (!cv) {
      const N = R * 2 + 9, m = N >> 1, q = document.createElement('canvas').getContext('2d'); cv = q.canvas; cv.width = cv.height = N; const [main, trim] = CHIPS[kind], suit = P.SUIT[(kind + 2) % 4].split('|'), ink = '#0B0D0A';
      const k = Math.max(0.16, Math.abs(Math.cos((step / 14) * Math.PI))), deep = Math.round((1 - k) * R * 0.34), co = Math.cos((dir / 8) * Math.PI), si = Math.sin((dir / 8) * Math.PI), px = new Array(N * N).fill(null), stripe = (a) => ((a / Math.PI / 2 + 2) * 8) % 1 < 0.44;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const dx = i - m, dy = j - m, a = dx * co + dy * si, b = -dx * si + dy * co + deep / 2, v = b / k, d = Math.hypot(a, v) / R;
        if (d <= 1) { // the face
          const sx = Math.floor((a * co - v * si) / (R * 0.105) + 3.5), sy = Math.floor((a * si + v * co) / (R * 0.105) + 3); let c = main;
          if (d > 0.7) c = stripe(Math.atan2(v, a)) ? trim : main; else if (d > 0.6) c = trim; else if (k > 0.3 && suit[sy] && suit[sy][sx] === '#') c = trim;
          px[j * N + i] = c;
        } else for (let n = 1; n <= deep; n++) if (Math.hypot(a, (b - n) / k) <= R) { px[j * N + i] = n === 1 ? ink : stripe(Math.acos(P.clamp(a / R, -1, 1))) ? trim : main; break; } // the edge
      }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const n = j * N + i; let c = px[n]; if (!c && ((i && px[n - 1]) || (i < N - 1 && px[n + 1]) || (j && px[n - N]) || (j < N - 1 && px[n + N]))) c = ink; if (c) { q.fillStyle = c; q.fillRect(i, j, 1, 1); } }
      if (poses.size > 900) poses.clear(); poses.set(id, cv);
    }
    g.drawImage(cv, Math.round(x) - (cv.width >> 1), Math.round(y) - (cv.height >> 1));
  }
  P.chip = chip;

  /* one gag per photo; t = ms since he showed up, x and y = where the photo starts */
  const GAG = {
    oops(g, x, y, t) { const m = t < 350 ? null : t < 1500 ? HUH : t < 1620 ? P.FACE.blink : P.FACE.dead; if (m) [[123, 64], [163, 65]].forEach(([a, b]) => { glass(g, x + a, y + b, 15, 9); glyph(g, m, x + a, y + b, m === HUH ? 3 : 2, m === HUH ? P.col.acc : P.col.flesh); }); },
    talk(g, x, y, t, f) { // pookie eyes: huge, wet, sparkly. They blink, follow the pointer, and go to hearts on a new project
      const [lx, ly] = f.look || [0, 0], blink = t > 1500 && t % 3700 < 140, disc = (cx, cy, rx, ry, c) => { g.fillStyle = c; for (let j = -ry; j <= ry; j++) { const k = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.6)) ** 2)); g.fillRect(cx - k, cy + j, k * 2 + 1, 1); } }, dark = '#0B0D0A', milk = '#F4F0DF';
      [[123, 65, -1], [163, 66, 1]].forEach(([a, b, out]) => {
        const X = x + a, Y = y + b; disc(X, Y, 17, 15, dark);
        if (blink) { g.fillStyle = milk; for (let k = -11; k <= 11; k++) g.fillRect(X + k, Y + 3 - Math.round((k * k) / 20), 1, 3); }
        else {
          disc(X, Y, 15, 13, milk); const px = X + Math.round(lx * 3), py = Y + 1 + Math.round(ly * 2);
          if (t < 1000) glyph(g, P.FACE.love, X, Y + 1, t % 400 < 200 ? 3 : 4, P.col.flesh);
          else { disc(px, py, 11, 11, dark); disc(px, py + 6, 7, 3, P.col.acc); disc(px - 4, py - 4, 4, 4, milk); disc(px + 5, py + 2, 2, 2, milk); if (t % 1800 < 900) g.fillRect(px + 4, py - 6, 2, 2); }
        }
        g.fillStyle = dark; for (let k = 0; k < 3; k++) for (let n = 0; n < 5; n++) g.fillRect(X + out * (12 + k * 2 + n) - 1, Y - 11 + k * 4 - (3 - k) * (n >> 1), 2, 2); // lashes
        g.fillStyle = P.col.flesh; for (let k = 0; k < 3; k++) for (let n = 0; n < 5; n++) g.fillRect(X + out * 5 - 6 + k * 5 - (n >> 1), Y + 20 + n, 2, 1); // blush
      });
    },
    stare(g, x, y, t) {
      const k = t % 5200, l = [[116, 65], [148, 65]]; if (k < 420) return; const m = k < 1700 ? HUH : k < 1820 ? P.FACE.blink : k < 3300 ? P.FACE.dead : null;
      if (m) l.forEach(([a, b]) => { glass(g, x + a, y + b, 12, 7); glyph(g, m, x + a, y + b, 2, m === HUH ? P.col.acc : P.col.flesh); });
      const d = (k - 900) / 1500; if (d > 0 && d < 1) glyph(g, DROP, x + 180, y + 30 + Math.round(d * d * 46), 2, P.col.acc);
    },
    smug(g, x, y, t) { // the shades come down, do their job, and lift off again
      const k = t % 9000, up = k < 420 ? 1 : k < 1150 ? 1 - (k - 420) / 730 : k < 7600 ? 0 : k < 8100 ? (k - 7600) / 500 : 1; if (up === 1) return;
      const dy = -Math.round(up * 78) + (k > 1150 && k < 1230 ? 2 : 0), col = (a, b, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b + dy - Math.round((a - 67) * 0.1), 1, h); };
      for (let a = 51; a < 118; a++) col(a, 50, 4, P.col['on-acc']); for (const c of [67, 97]) for (let a = -13; a <= 13; a++) col(c + a, 50, Math.abs(a) > 11 ? 10 : Math.abs(a) > 8 ? 13 : 16, P.col['on-acc']);
      for (const c of [67, 97]) for (let j = 0; j < 3; j++) { for (let a = 0; a < 3; a++) { col(c - 8 + j * 3 + a, 53 + j * 3, 3, P.col.acc); col(c + j * 3 + a, 53 + j * 3, 3, P.col.acc); } }
      if (k > 1250 && k < 1900) { const r = Math.round((k - 1250) / 90) + 3; g.fillStyle = P.col.ink; g.fillRect(x + 110 - r, y + 47, r * 2 + 1, 1); g.fillRect(x + 110, y + 47 - r, 1, r * 2 + 1); }
    },
    poker(g, x, y, t) { if (t % 3100 > 140) { g.fillStyle = P.col.acc; g.fillRect(x + 120, y + 71, 7, 3); g.fillRect(x + 135, y + 70, 6, 3); } },
    lean(g, x, y, t) {
      const k = t % 6400, hop = k < 700 ? Math.abs(Math.sin(k / 111)) * 7 : 0, land = Math.min(1, t / 900), bx = x + 238 + Math.round((1 - land) * 46), by = y + 98 - Math.round(hop) - Math.round((1 - land) * 80); glyph(g, k % 3200 < 1600 ? BIRD : BIRD.map((r) => [...r].reverse().join('')), bx, by, 3, P.col.acc);
    },
    spider(g, x, y, t) {
      const drop = Math.round(34 + Math.sin(t / 620) * 22 + Math.min(1, t / 700) * 14); g.fillStyle = P.col.ink; g.fillRect(x + 18, y + 72, 1, drop); glyph(g, BUG, x + 18.5, y + 76 + drop, 2, P.col.flesh);
    },
  };

  /* the chip trick at the table: it slips out edge-first between his fingers, spins up, and goes back into his hands.
     His hands are painted again over the chip, so it really comes from behind them. */
  const HANDS = [[[91, 181], [107, 183], [113, 186], [118, 191], [125, 197], [127, 202], [135, 203], [133, 209], [127, 215], [121, 213], [111, 212], [107, 207], [101, 200], [91, 194]], [[128, 172], [132, 169], [137, 168], [143, 171], [147, 176], [146, 188], [141, 195], [135, 204], [129, 204], [125, 200], [121, 193], [120, 187], [121, 180], [124, 176]]];
  const hands = (s) => { // cut from the finished pixels, whole cells only
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = s.w; c.height = s.h; g.drawImage(s.cv, 0, 0);
    const d = g.getImageData(0, 0, s.w, s.h), inside = (x, y) => HANDS.some((p) => { let hit = false; for (let i = 0, k = p.length - 1; i < p.length; k = i++) { const [ax, ay] = p[i], [bx, by] = p[k]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit; } return hit; });
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (!inside(x + 0.5, y + 0.5)) d.data[(y * s.w + x) * 4 + 3] = 0; g.putImageData(d, 0, 0); return c;
  };
  const LAYER = {
    poker(g, s, t) {
      const FLY = 1150, k = t % 2700, n = Math.floor(t / 2700); if (k < 260 || k > 260 + FLY) return; // the rest of the time it is tucked away
      const q = (k - 260) / FLY, z = P.clamp((q - 0.17) / 0.66, 0, 1), spin = z * z * (3 - 2 * z) * 3; chip(g, 127 - Math.sin(q * Math.PI) * 11, 196 - 4 * q * (1 - q) * 82, 13, Math.PI / 2 + spin * Math.PI, Math.PI / 2, n % 2 ? 2 : 0);
      if (q < 0.2) { g.fillStyle = '#F0EAD6'; const o = Math.round(q * 30); for (const [a, b, dx, dy] of [[113, 176, -1, -1], [118, 171, 0, -1], [109, 183, -1, 0]]) for (let m = 0; m < 6; m++) g.fillRect(a + dx * (m + o), b + dy * (m + o), 2, 2); } // pop!
      s.hands = s.hands || hands(s); g.drawImage(s.hands, 0, 0);
    },
  };

  /* a figure on the page: tears sideways when the pointer runs over it, twitches now and then */
  P.figure = (name, cell, gag = name) => {
    const s = crew[name], cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'fig'; cv.setAttribute('aria-hidden', 'true'); cv.width = s.w + M * 2; cv.height = s.h + T;
    const f = { name, cv, vx: 0, py: -99, off: Math.random() * 5000, t0: performance.now(), seen: false };
    f.size = (c) => { const q = Math.max(1, devicePixelRatio || 1); c = Math.max(0.5, Math.round(c * q) / q); cv.style.width = cv.width * c + 'px'; cv.style.height = cv.height * c + 'px'; f.cell = c; };
    f.restart = () => { f.t0 = performance.now(); };
    f.draw = (t) => {
      const calm = !P.motion(), tw = !calm && (t + f.off) % 5400 < 150, live = Math.abs(f.vx) > 0.4; g.clearRect(0, 0, cv.width, cv.height); let pic = s.cv;
      if (LAYER[name] && s.px && !calm) { if (!f.mix) { f.mix = document.createElement('canvas'); f.mix.width = s.w; f.mix.height = s.h; } pic = f.mix; const x = pic.getContext('2d'); x.clearRect(0, 0, s.w, s.h); x.drawImage(s.cv, 0, 0); LAYER[name](x, s, t - f.t0); }
      if (!live && !tw) g.drawImage(pic, M, T);
      else { const b = ((t / 5400) | 0) * 53 % s.h; for (let y = 0; y < s.h; y += 2) { let o = live ? f.vx * Math.exp(-((y - f.py) ** 2) / 380) : 0; if (tw && y > b && y < b + 18) o += 7; g.drawImage(pic, 0, y, s.w, 2, M + P.clamp(Math.round(o), -M, M), T + y, s.w, 2); } }
      if (s.px && GAG[gag]) GAG[gag](g, M, T, calm ? 1400 : t - f.t0, f); // with motion off each gag holds one frame
    };
    cv.addEventListener('pointermove', (e) => { f.vx = P.clamp(f.vx + e.movementX * 0.3, -14, 14); f.py = (e.clientY - cv.getBoundingClientRect().top) / f.cell - T; });
    f.size(cell); f.draw(performance.now()); figs.add(f); return f;
  };
  P.every(20, (t) => figs.forEach((f) => { const on = f.cv.isConnected && !!f.cv.offsetParent; if (!on) { f.seen = false; return; } if (!f.seen) { f.seen = true; f.t0 = t; } f.vx *= 0.82; if (f.tick) f.tick(); if (P.motion() || Math.abs(f.vx) > 0.3) f.draw(t); }));
  const small = () => innerWidth <= 900;

  /* the end of a poker hand: a full comic splash over the page, then `done` runs and the next hand is dealt.
     Click, Enter, Space or Escape skips ahead. Returns a function that takes it down without calling `done`. */
  const SPLASH = { // photo, rows of it on show, words, colours: two sets of rays, the burst, what falls past
    win: { who: 'smug', rows: 262, face: 90, words: ['You', 'win!'], rays: ['acc', '#E2DCC4'], burst: 'flesh', fall: ['chip'] },
    lose: { who: 'spider', rows: 235, face: 70, words: ['You', 'lose!'], rays: ['flesh', 'on-acc'], burst: 'acc', fall: ['card', 'chip'] },
    tie: { who: 'stare', rows: 221, face: 75, words: ['Split', 'pot!'], rays: ['#E2DCC4', 'dim'], burst: 'acc', fall: ['chip'] },
  };
  P.splash = (kind, text, won, done) => {
    const { el } = P, S = SPLASH[kind], s = crew[S.who], stage = $('#stage'), SW = stage.clientWidth, SH = stage.clientHeight, wide = SW > 700, col = (c) => (c[0] === '#' ? c : P.col[c]), ink = '#0B0D0A';
    const c = Math.max(1, Math.floor(Math.min((SH * (wide ? 0.99 : 0.66)) / S.rows, (SW * (wide ? 0.62 : 1.05)) / s.w) * 4) / 4), d = el('div', 'splash ' + kind + (wide ? '' : ' tall')), bg = document.createElement('canvas'), fall = document.createElement('canvas'), f = P.figure(S.who, c);
    const w = (bg.width = fall.width = Math.ceil(SW / f.cell)), h = (bg.height = fall.height = Math.ceil(SH / f.cell)), fx = Math.round(w * (wide ? 0.69 : 0.5) - s.w / 2), fy = h - S.rows, cx = fx + s.w / 2, cy = fy + S.face + 30, g = bg.getContext('2d'); d.setAttribute('aria-hidden', 'true');
    const A = col(S.rays[0]), Z = col(S.rays[1]), burst = col(S.burst), R = Math.min(h * 0.62, w * 0.5), far = Math.hypot(w, h) * 0.7;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) / Math.PI / 2 + 1, n = (a * 15) % 1, k = Math.abs(n - 0.5) * 2, spike = R * (0.66 + (1 - k) * (0.3 + ((Math.floor(a * 15) % 15) * 7 % 5) * 0.06)), u = (x + y) % 12 - 6, v = (x - y + 6000) % 12 - 6, dot = Math.hypot(u, v);
      if (r < spike) g.fillStyle = r > spike - 5 ? ink : dot < P.clamp((r / spike - 0.35) * 7, 0, 4.6) ? ink : burst; // the burst, halftone thickening to its edge
      else { const ray = (a * 22) % 1 < 0.5; g.fillStyle = ray ? A : Z; if (dot < P.clamp((r / far - 0.45) * 8, 0, 4.4)) g.fillStyle = ray ? (kind === 'lose' ? ink : Z) : A; }
      g.fillRect(x, y, 1, 1);
    }
    const im = document.createElement('canvas'), ig = im.getContext('2d'); im.width = w; im.height = h; im.className = 'inked'; ig.fillStyle = ink; // heavy contour, moves with him
    if (s.px) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.px.rim[y * s.w + x]) ig.fillRect(fx + x - 4, fy + y - 4, 9, 9);
    for (const n of [bg, fall, im]) { n.style.width = w * f.cell + 'px'; n.style.height = h * f.cell + 'px'; }
    f.cv.style.left = (fx - M) * f.cell + 'px'; f.cv.style.top = (fy - T) * f.cell + 'px';
    const him = el('div', 'him'), b = el('b'); S.words.forEach((x) => b.append(el('span', '', x))); b.style.fontSize = (wide ? Math.min(SW * 0.17, SH * 0.3) : Math.min(SW * 0.25, SH * 0.17)) + 'px'; him.append(im, f.cv); d.append(bg, fall, him, b); if (won) d.append(el('em', '', '+' + won)); d.append(el('p', '', text), el('small', '', 'tap to deal')); stage.append(d); f.restart();
    // chips rain down behind him; a loss drops the cards too
    const fg = fall.getContext('2d'), bits = S.fall && P.motion() ? Array.from({ length: wide ? 26 : 14 }, (_, k) => ({ x: (k + Math.random()) * (w / (wide ? 26 : 14)), y: -24 - Math.random() * h * 1.3, v: P.rand(3.4, 7), a: Math.random() * 6, da: P.rand(0.16, 0.34), lean: Math.random() * 3.1, R: 10 + (k % 3) * 3, what: S.fall[k % S.fall.length], k })) : [];
    f.tick = () => {
      if (!bits.length) return; fg.clearRect(0, 0, w, h);
      bits.forEach((q) => { q.y += q.v; q.a += q.da; if (q.what === 'chip') { chip(fg, q.x, q.y, q.R, q.a, q.lean, q.k % 3); return; } const x = Math.round(q.x), y = Math.round(q.y), t = Math.max(1, Math.round(Math.abs(Math.cos(q.a)) * 8));
        fg.fillStyle = ink; fg.fillRect(x - t - 1, y - 12, t * 2 + 3, 25); fg.fillStyle = '#E2DCC4'; fg.fillRect(x - t, y - 11, t * 2 + 1, 23); if (t > 4) { const z = t > 6 ? 2 : 1; P.bitmap(fg, P.SUIT[(q.k >> 1) % 4], x - Math.floor(3.5 * z), y - 3 * z, z, (q.k >> 1) % 4 < 2 ? '#B3224F' : ink); } });
    };
    const notes = kind === 'win' ? [[330, 0], [440, 90], [554, 180], [880, 270]] : kind === 'lose' ? [[330, 0], [262, 140], [196, 280], [98, 420]] : [[330, 0], [330, 160]]; P.snd.slam(); const timers = notes.map(([n, at]) => setTimeout(() => P.snd.tone(n, kind === 'lose' ? 0.24 : 0.14, kind === 'lose' ? 'sawtooth' : 'square', 0.045), 320 + at));
    let gone = false; const clean = () => { gone = true; timers.forEach(clearTimeout); removeEventListener('keydown', key, true); figs.delete(f); d.remove(); };
    const leave = () => { if (gone) return; gone = true; if (!P.motion()) { clean(); done(); return; } d.classList.add('gone'); timers.push(setTimeout(() => { clean(); done(); }, 300)); };
    const key = (e) => { if (!['Enter', ' ', 'Escape'].includes(e.key) || /INPUT|TEXTAREA/.test(e.target.tagName)) return; e.preventDefault(); e.stopPropagation(); leave(); };
    d.addEventListener('pointerdown', leave); addEventListener('keydown', key, true); timers.push(setTimeout(leave, 3400)); return clean;
  };

  /* the comic burst behind his own selfie, with the inked contour */
  const W = 300, H = 262;
  function burst(bg) {
    const g = bg.getContext('2d'), px = crew.oops.px; bg.width = W; bg.height = H;
    const star = (x, y, cx, cy, n, r0, r1, sq) => { const a = (Math.atan2((y - cy) / sq, x - cx) / Math.PI / 2 + 1) * n, i = Math.floor(a) % n, k = Math.abs((a % 1) - 0.5) * 2; return Math.hypot(x - cx, (y - cy) / sq) - (r0 + (r1 - r0) * (1 - k) * (0.72 + ((i * 37) % 11) / 36)); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // outer burst, inner burst, halftone fading in from the edge
      const o = star(x, y, 150, 158, 17, 104, 172, 0.92); if (o > 0) continue; const q = star(x, y, 150, 158, 13, 78, 128, 0.92), u = (x + y) % 10 - 5, v = (x - y + 1000) % 10 - 5, dot = Math.hypot(u, v) < P.clamp(4.6 + q / 9, 0, 4.4);
      g.fillStyle = o > -4 ? P.col['on-acc'] : q > 0 ? P.col.acc : q > -3 ? P.col['on-acc'] : dot ? P.col['on-acc'] : P.col.flesh; g.fillRect(x, y, 1, 1);
    }
    if (px) { g.fillStyle = P.col['on-acc']; for (let y = 0; y < crew.oops.h; y++) for (let x = 0; x < crew.oops.w; x++) if (px.rim[y * crew.oops.w + x]) g.fillRect(x + 6 - 4, y + H - crew.oops.h - 4, 9, 9); } // the inked contour
  }

  const host = $('#w-me');

  /* a mistyped command: his own selfie in a comic burst, saying what they typed back to them */
  let oops = null, oopsT = 0;
  P.oops = (word) => {
    clearTimeout(oopsT); if (oops) { figs.delete(oops.f); oops.d.remove(); } const { el } = P, c = small() ? 1 : 1.5, d = el('div', 'oops'), bg = document.createElement('canvas'), f = P.figure('oops', c); bg.style.width = W * c + 'px'; bg.style.height = H * c + 'px'; d.setAttribute('aria-hidden', 'true');
    burst(bg);
    const sit = () => { const r = $('#drop'); d.style.bottom = $('.cmd').clientHeight + (r.hidden ? 0 : r.offsetHeight - 6) + 'px'; }; f.tick = sit; sit(); requestAnimationFrame(sit); f.cv.style.left = (6 - M) * c + 'px'; // he stands behind the message box, however tall it is
    const said = String(word).slice(0, 14); d.append(bg, f.cv, el('b', '', 'Nope!'), el('span', 'huh', said + '?!')); d.style.width = W * c + 'px'; d.style.height = H * c + 'px'; $('.cmd').append(d); host.classList.add('away'); const mine = (oops = { d, f });
    oopsT = setTimeout(() => { d.classList.add('gone'); oopsT = setTimeout(() => { figs.delete(f); d.remove(); if (oops === mine) { oops = null; host.classList.remove('away'); } }, 260); }, 3400);
  };

  /* fixed spots: the ledge he leans on is the top edge of the form, 147 rows down the photo */
  const lean = P.figure('lean', 1.4), about = P.figure('smug', 2); $('#lean').append(lean.cv); $('#about-me').append(about.cv);
  const place = () => about.size(small() ? 1.35 : 2); place(); addEventListener('resize', place);
  let leanW = 0; lean.tick = () => { const w = $('#lean').clientWidth; if (!w || w === leanW) return; leanW = w; lean.size(Math.floor(Math.min(1.5, w / lean.cv.width) * 4) / 4); $('#lean').style.height = Math.round((147 + T) * lean.cell) + 'px'; }; // never wider than the form

  /* the Work page: he stands beside the list and does the talking, whichever project is picked */
  const talk = P.figure('oops', 1.5, 'talk'), tbg = document.createElement('canvas'), say = $('#w-say'); host.append(tbg, talk.cv); let sized = '';
  const ink = () => { burst(tbg); sized = ''; }; P.onSkin.push(ink); ink(); const wait = setInterval(() => { if (crew.oops.px) { clearInterval(wait); ink(); } }, 60);
  const tallest = () => { // the longest thing he has to say, so he keeps one size while the bubble changes
    const n = say.cloneNode(true), [lead, sum, tags] = n.children; n.removeAttribute('id'); n.style.cssText = 'position:absolute;visibility:hidden;left:0;right:0'; $('#w-peek').append(n);
    const h = Math.max(...P.projects.map((p) => { lead.textContent = p.lead; sum.textContent = p.sum; tags.textContent = ''; p.stack.forEach((x) => tags.append(P.el('li', '', x))); return n.offsetHeight; })); n.remove(); return h;
  };
  let ptr = null; addEventListener('pointermove', (e) => (ptr = [e.clientX, e.clientY]), { passive: true });
  talk.tick = () => {
    if (ptr) { const q = talk.cv.getBoundingClientRect(); talk.look = [P.clamp((ptr[0] - q.left - q.width * 0.55) / 260, -1, 1), P.clamp((ptr[1] - q.top - q.height * 0.4) / 200, -1, 1)]; }
    const box = $('#w-peek'), wide = innerWidth > 1060, key = box.clientWidth + ',' + (wide ? $('#v-work').clientHeight : 0); if (!box.clientWidth || key === sized) return; sized = key;
    const fit = () => (box.clientHeight - tallest() - 20) / 196; box.classList.remove('tight'); if (wide && fit() < 0.95) box.classList.add('tight'); // short windows: he says the headline only
    const room = wide ? fit() : 1.25, c = Math.floor(P.clamp(Math.min(room, box.clientWidth / W), 0.75, 1.75) * 4) / 4; // his top spikes tuck behind the bubble
    talk.size(c); talk.cv.style.left = (6 - M) * talk.cell + 'px'; tbg.style.width = host.style.width = W * talk.cell + 'px'; tbg.style.height = host.style.height = H * talk.cell + 'px'; host.style.left = wide ? (box.clientWidth - W * talk.cell) / 2 + 'px' : '';
  };
  P.sayWork = () => { talk.restart(); for (const n of [say, host]) { n.classList.remove('new'); void n.offsetWidth; n.classList.add('new'); } };

  /* nobody has touched anything for a while: he comes to check on you */
  const peek = P.figure('stare', 2); peek.cv.classList.add('peek'); $('#stage').append(peek.cv); let last = performance.now(), rest = 0;
  const wake = () => { last = performance.now(); if (peek.cv.classList.contains('up')) { peek.cv.classList.remove('up'); rest = last + 45000; } };
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((k) => addEventListener(k, wake, { passive: true, capture: true }));
  setInterval(() => {
    const n = performance.now(), v = document.documentElement.dataset.view; if (!P.motion() || document.hidden || n - last < 25000 || n < rest || !$('#boot').hidden || !$('#hijack').hidden || !['home', 'work', 'now', 'skills'].includes(v) || peek.cv.classList.contains('up')) return;
    peek.size(Math.min($('#stage').clientHeight * 0.8 / peek.cv.height, $('#stage').clientWidth / peek.cv.width)); peek.restart(); peek.cv.classList.add('up'); P.snd.tone(70, 0.5, 'sawtooth', 0.05, 120);
  }, 1000);
  P.peekNow = () => { last = performance.now() - 26000; rest = 0; };

  /* the "do not press" screen: the goofy selfie, edge to edge. Real eyes first, then they light up and follow the pointer. */
  P.fullFace = (host) => {
    const s = crew.close, cv = document.createElement('canvas'), g = cv.getContext('2d'), bg = document.createElement('canvas'), LENS = [[148, 213, 31, 26], [262, 217, 38, 29]], t0 = performance.now(); let x0 = 0, y0 = 0, look = [0, 0], mood = null; cv.setAttribute('aria-hidden', 'true'); host.append(cv);
    const size = () => {
      const q = Math.max(1, devicePixelRatio || 1), wide = innerWidth > innerHeight, c = Math.ceil((wide ? Math.max(innerWidth / 530, innerHeight / 350) : innerHeight / 440) * Math.max(4, q)) / Math.max(4, q);
      cv.width = bg.width = Math.ceil(innerWidth / c); cv.height = bg.height = Math.ceil(innerHeight / c); cv.style.width = cv.width * c + 'px'; cv.style.height = cv.height * c + 'px'; cv.style.left = cv.style.top = 0;
      x0 = Math.round(cv.width * (wide ? 0.63 : 0.5) - 205); y0 = wide ? Math.round(cv.height * 0.5 - 205) : 0; if (y0 + s.h < cv.height) y0 = cv.height - s.h; if (y0 > 0) y0 = 0;
      const b = bg.getContext('2d'), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; b.fillStyle = P.col.ground; b.fillRect(0, 0, bg.width, bg.height); b.fillStyle = P.col.acc; // light behind him, thinning out to the corners
      for (let y = 0; y < bg.height; y++) for (let x = 0; x < bg.width; x++) { const d = Math.hypot(x - x0 - 205, (y - y0 - 170) * 1.1), a = Math.atan2(y - y0 - 170, x - x0 - 205), ray = ((a / Math.PI) * 12 + 24) % 2 < 1 ? 0.2 : 0; if (0.92 - d / 330 + ray > (B[(y % 4) * 4 + (x % 4)] + 0.5) / 16) b.fillRect(x, y, 1, 1); }
    };
    const move = (e) => { const r = cv.clientWidth / cv.width; look = [P.clamp((e.clientX - (x0 + 205) * r) / 420, -1, 1), P.clamp((e.clientY - (y0 + 215) * r) / 300, -1, 1)]; }; size(); addEventListener('resize', size); addEventListener('pointermove', move, { passive: true });
    const stop = P.every(20, (now) => {
      const t = now - t0, calm = !P.motion(), k = t % 12000, led = mood || (calm ? null : k > 1300 && k < 9800 ? (k % 3100 < 130 ? 'blink' : 'open') : null); g.drawImage(bg, 0, 0); if (s.px) g.drawImage(s.cv, x0, y0);
      if (!led) return; LENS.forEach(([a, b, rx, ry]) => { const X = x0 + a, Y = y0 + b, o = led === 'open'; glass(g, X, Y, rx, ry); const lx = o ? Math.round(look[0] * 8) : 0, ly = o ? Math.round(look[1] * 5) : 0; glyph(g, P.FACE[led], X + lx, Y + ly, 6, led === 'open' || led === 'blink' ? P.col.acc : P.col.flesh); if (o) { g.fillStyle = P.col['on-acc']; g.fillRect(X + lx * 2 - 6, Y + ly * 2 - 6, 12, 12); } });
    });
    return { mood: (m) => (mood = m), stop: () => { stop(); removeEventListener('resize', size); removeEventListener('pointermove', move); } };
  };
})();
