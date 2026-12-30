/* Shared helpers: DOM, colours, settings, sound, wallpaper, clock, frame meter, ticker. */
(function () {
  const root = document.documentElement;
  P.$ = (s, r) => (r || document).querySelector(s);
  P.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
  P.el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  P.btn = (text, fn, cls) => { const b = P.el('button', 'btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  P.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  P.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  P.rand = (a, b) => a + Math.random() * (b - a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  P.motion = () => root.dataset.motion !== 'off' && !reduce.matches;

  /* canvases cannot read CSS variables, so keep the current ones here */
  P.col = {};
  P.readColours = () => { const s = getComputedStyle(root); ['ground', 'raise', 'ink', 'dim', 'faint', 'acc', 'on-acc', 'flesh', 'signal', 'alarm'].forEach((k) => (P.col[k] = s.getPropertyValue('--' + k).trim())); };
  P.onSkin = [];
  P.SKINS = ['noir', 'bleach', 'infrared'];
  P.set = (key, val) => {
    root.dataset[key] = val; P.store.set(key, val);
    const c = P.$('#c-' + key + ' span'); if (c) c.textContent = val;
    if (key === 'skin') { P.readColours(); P.$('meta[name=theme-color]').content = P.col.acc; P.onSkin.forEach((f) => f()); }
  };
  P.nextSkin = () => P.set('skin', P.SKINS[(P.SKINS.indexOf(root.dataset.skin) + 1) % P.SKINS.length]);

  /* draws a 16-row string bitmap: '#' ink, 'a' accent */
  P.bitmap = (ctx, map, x, y, s, ink, acc) => map.split('|').forEach((row, j) => [...row].forEach((c, i) => { if (c === '#' || c === 'a') { ctx.fillStyle = c === 'a' ? acc : ink; ctx.fillRect(x + i * s, y + j * s, s, s); } }));

  /* ---- sound: synthesised, on unless the visitor turned it off. Browsers stay silent until the first click or key,
     so nothing is queued before that; otherwise it would all play at once ---- */
  let ac = null, touched = false; ['pointerdown', 'keydown', 'touchend'].forEach((k) => addEventListener(k, () => (touched = true), { capture: true, passive: true }));
  const snd = (P.snd = {
    on: P.store.get('sound', 'on') !== 'off',
    tone(f, d = 0.06, type = 'square', v = 0.035, to) {
      if (!this.on || !touched) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
    },
    key() { this.tone(1700 + Math.random() * 500, 0.012, 'square', 0.012); }, ok() { this.tone(880, 0.05); setTimeout(() => this.tone(1320, 0.07), 55); },
    err() { this.tone(240, 0.24, 'sawtooth', 0.05, 80); }, nav() { this.tone(260, 0.1, 'triangle', 0.06, 900); }, hit() { this.tone(180, 0.09, 'square', 0.05, 60); }, slam() { this.tone(90, 0.3, 'sawtooth', 0.08, 40); },
  });
  P.setSound = (on) => { snd.on = on; P.store.set('sound', on ? 'on' : 'off'); P.$('#c-sound span').textContent = on ? 'on' : 'off'; if (on) snd.ok(); };
  P.$('#c-sound span').textContent = snd.on ? 'on' : 'off';

  /* ---- wallpaper: quarter resolution, 10 frames a second ---- */
  const wall = P.$('#wall'), wc = wall.getContext('2d'); let W = 0, H = 0, cols = [];
  P.wall = P.store.get('wall', 'signal'); P.WALLS = ['signal', 'lattice', 'static', 'void'];
  P.setWall = (w) => { P.wall = w; P.store.set('wall', w); drawWall(performance.now()); };
  function drawWall(t) {
    const c = P.col, s = t / 1000; wc.globalAlpha = 1; wc.fillStyle = c.ground; wc.fillRect(0, 0, W, H);
    if (P.wall === 'signal') {
      wc.fillStyle = c.ink; wc.globalAlpha = 0.06; for (let x = 0; x < W; x += 24) wc.fillRect(x, 0, 1, H); for (let y = 0; y < H; y += 24) wc.fillRect(0, y, W, 1);
      cols.forEach((k, i) => { const y0 = Math.floor((k.y + s * k.v) % (H + k.n * 3)) - k.n * 3; for (let j = 0; j < k.n; j++) { const head = j === k.n - 1; wc.globalAlpha = head ? 0.5 : 0.04 + (j / k.n) * 0.15; wc.fillStyle = head && i % 5 === 0 ? c.acc : c.ink; if ((i * 7 + j * 3 + ((s * 3) | 0)) % 4) wc.fillRect(k.x, y0 + j * 3, 2, 2); } });
    } else if (P.wall === 'lattice') {
      const z = 14, h = 8;
      for (let y = -h, r = 0; y < H + h; y += h, r++) for (let x = ((r % 2) * z) / 2 - z; x < W + z; x += z) { const p = 0.5 + 0.5 * Math.sin(Math.hypot(x - W * 0.7, y - H * 0.4) / 24 - s * 0.9); wc.globalAlpha = 0.05 + p * 0.12; wc.strokeStyle = p > 0.96 ? c.acc : c.ink; wc.beginPath(); wc.moveTo(x, y); wc.lineTo(x + z / 2, y + h); wc.lineTo(x + z, y); wc.stroke(); }
    } else if (P.wall === 'static') { wc.fillStyle = c.ink; for (let i = 0; i < (W * H) / 9; i++) { wc.globalAlpha = Math.random() * 0.14; wc.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1); } }
    wc.globalAlpha = 1;
  }
  const sizeWall = () => { W = wall.width = Math.ceil(innerWidth / 4); H = wall.height = Math.ceil(innerHeight / 4); cols = []; for (let x = 2; x < W; x += 6) if (Math.random() < 0.3) cols.push({ x, y: Math.random() * H, v: P.rand(2, 9), n: 3 + ((Math.random() * 9) | 0) }); drawWall(performance.now()); };
  addEventListener('resize', sizeWall); P.onSkin.push(() => drawWall(performance.now()));
  P.set('skin', P.SKINS.includes(P.store.get('skin')) ? P.store.get('skin') : 'noir'); P.set('crt', P.store.get('crt', 'on') === 'off' ? 'off' : 'on'); sizeWall();

  /* one animation loop for the whole site; everything that draws registers here with its own rate */
  const jobs = new Set(); let frames = 0;
  P.every = (fps, fn) => { const j = { gap: 1000 / fps - 2, last: 0, fn }; jobs.add(j); return () => jobs.delete(j); };
  requestAnimationFrame(function loop(t) { frames++; jobs.forEach((j) => { if (t - j.last >= j.gap) { const dt = Math.min(0.1, (t - j.last) / 1000); j.last = t; j.fn(t, dt); } }); requestAnimationFrame(loop); });
  P.every(10, (t) => { if (P.motion() && P.wall !== 'void') drawWall(t); });

  const hist = []; let since = performance.now();
  setInterval(() => {
    const n = performance.now(), fps = Math.round((frames * 1000) / (n - since)); frames = 0; since = n;
    hist.push(fps); if (hist.length > 26) hist.shift(); P.$('#fps').textContent = fps + ' fps';
    const b = P.$('#bars'); b.textContent = ''; hist.forEach((v) => { const i = P.el('i', v < 30 ? 'low' : ''); i.style.height = P.clamp((v / 60) * 100, 6, 100) + '%'; b.append(i); });
  }, 700);

  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const clock = () => { const [h, m, s] = fmt.format(new Date()).split(':'); P.$('#hm').textContent = h + ':' + m; P.$('#ss').textContent = s; }; clock(); setInterval(clock, 1000);

  const log = [];
  P.log = (s) => { log.unshift(s); log.length = Math.min(log.length, 3); const tr = P.$('#tick'); tr.textContent = ''; for (let r = 0; r < 2; r++) [...log, ...P.ticker].forEach((x) => tr.append(P.el('span', '', x))); };
  P.log('welcome');

  P.interfere = () => { if (!P.motion()) return; const a = P.$('#app'); a.classList.remove('interfere'); void a.offsetWidth; a.classList.add('interfere'); };
  P.fit = (canvas, scale) => { const r = canvas.getBoundingClientRect(); canvas.width = Math.max(1, Math.round(r.width / scale)); canvas.height = Math.max(1, Math.round(r.height / scale)); };
})();
