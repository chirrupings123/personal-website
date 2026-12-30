/* The shell: pages, command line, keyboard, boot sequence and the button nobody should press. */
(function () {
  const { $, $$, el, btn } = P, VIEWS = ['home', 'work', 'now', 'about', 'skills', 'contact'], MAIL = 'pratyush10506@gmail.com';
  const byId = (id) => P.projects.find((p) => p.id === id);

  /* ---- work list ---- */
  let picked = null;
  function pick(p) {
    if (p === picked) return; picked = p; $$('.w-row').forEach((r) => r.classList.toggle('on', r.dataset.id === p.id));
    $('#w-lead').textContent = p.lead; $('#w-sum').textContent = p.sum; const t = $('#w-tags'); t.textContent = ''; p.stack.forEach((s) => t.append(el('li', '', s)));
  }
  P.projects.forEach((p) => { const a = el('a', 'w-row'); a.href = '#/work/' + p.id; a.dataset.id = p.id; a.append(el('b', '', p.name), el('small', '', p.kind)); a.addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) { if (document.activeElement.classList.contains('w-row') && document.activeElement !== a) document.activeElement.blur(); pick(p); } }); a.addEventListener('focus', () => pick(p)); $('#w-list').append(a); });
  pick(P.projects[0]);

  /* ---- skills ---- */
  Object.entries(P.skills).forEach(([name, list]) => { const s = el('div'), ul = el('ul'); s.append(el('h2', '', name), ul); list.forEach(([skill, ...ids]) => { const li = el('li', '', skill), d = el('div'); if (skill === 'Java') { const j = el('button', 'hid', skill); j.type = 'button'; j.dataset.ace = 1; li.textContent = ''; li.append(j); } ids.forEach((id) => { const a = el('a', '', byId(id).name); a.href = '#/work/' + id; d.append(a); }); if (ids.length) li.append(d); ul.append(li); }); $('#skills').append(s); });

  /* ---- project page ---- */
  let stop = null;
  function openProject(p) { // text for every project; the poker bot also gets its table
    const v = $('#v-project'); v.textContent = ''; v.setAttribute('aria-label', p.name); v.classList.toggle('reading', !p.poker);
    const f = el('ul', 'feat'), t = el('ul', 'tags'), foot = el('div', 'row foot'), next = P.projects[(P.projects.indexOf(p) + 1) % P.projects.length]; p.feat.forEach((x) => f.append(el('li', '', x))); p.stack.forEach((x) => t.append(el('li', '', x)));
    if (p.url) { const l = el('a', 'btn loud', 'See the code'); l.href = p.url; l.target = '_blank'; l.rel = 'noopener'; foot.append(l); } const n = el('a', 'btn', 'Next: ' + next.name); n.href = '#/work/' + next.id; foot.append(n);
    const head = el('h2', 'sr', p.name), sum = el('p', '', p.sum), note = p.note ? el('p', 'note', p.note) : ''; v.hidden = false;
    if (!p.poker) {
      const w = el('div', 'about text'), a = el('div', 'prose'), b = el('dl', 'facts'), fact = (k, node) => { const d = el('div'), dd = el('dd'); dd.append(node); d.append(el('dt', '', k), dd); b.append(d); };
      a.append(head, el('p', 'big', p.lead), sum, note, foot); fact('What it is', document.createTextNode(p.kind)); fact('What it does', f); fact('Built with', t); w.append(a, b); v.append(w); return;
    }
    const wrap = el('div', 'proj'), side = el('div', 'win active'), at = el('div', 'wt'), demo = el('div', 'demo'), b = el('article', 'win'), bt = el('div', 'wt'), body = el('div', 'wbody info');
    at.append(el('b', '', 'The table')); side.append(at, demo); bt.append(el('b', '', 'Read me'), el('small', '', p.kind)); body.append(head, el('p', 'lead', p.lead), sum, f, t, note, foot); b.append(bt, body); wrap.append(side, b); v.append(wrap); stop = P.table(demo);
  }

  /* ---- router ---- */
  let first = true;
  function route() {
    const [, r = '', id] = location.hash.split('/'), p = r === 'work' && id ? byId(id) : null, view = p ? 'project' : VIEWS.includes(r) ? r : 'home';
    if (stop) { stop(); stop = null; } $$('.view').forEach((v) => { v.hidden = true; v.classList.remove('in'); });
    const v = $('#v-' + view), name = p ? p.name : view; if (p) openProject(p); else { $('#v-project').textContent = ''; v.hidden = false; } v.scrollTop = 0;
    const m = $('#mod-name'); m.textContent = name; const lab = $('#mod-label'); lab.textContent = ''; if (p) { const back = el('a', '', 'back to all work'); back.href = '#/work'; lab.append(back); } else lab.textContent = 'Pratyush Kumar Mahato';
    document.title = view === 'home' ? 'Pratyush Kumar Mahato' : name[0].toUpperCase() + name.slice(1) + ', Pratyush Kumar Mahato';
    $$('#nav a').forEach((a) => (a.dataset.r === (p ? 'work' : view) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    if (view === 'home') P.layoutHome(); if (view === 'now') P.layoutNow(); if (first) { first = false; return; }
    m.classList.remove('frag'); void m.offsetWidth; m.classList.add('frag'); v.classList.add('in'); P.snd.nav(); P.log('opened ' + name.toLowerCase()); if (document.activeElement !== $('#cmd-in')) v.focus({ preventScroll: true });
  }
  const go = (h) => { if (location.hash === h || (!location.hash && h === '#/')) route(); else location.hash = h; };
  addEventListener('hashchange', () => { if (!$('#hijack').hidden) endHijack(); route(); });

  /* ---- contact ---- */
  const say = (t, bad) => { const s = $('#form-say'); s.textContent = t; s.classList.toggle('err', !!bad); };
  const direct = !!P.formEndpoint; // with an endpoint the form sends by itself; without one it opens the visitor's mail app
  if (direct) { $('#form-how').textContent = 'straight to my inbox'; $('#form-email').hidden = false; $('#form-go').textContent = 'Send message'; }
  $('#form').addEventListener('submit', async (e) => {
    e.preventDefault(); const form = e.target, f = form.elements, go = $('#form-go'), v = (k) => f[k].value.trim(); if (go.disabled) return;
    const bad = !v('name') ? ['name', 'Add your name.'] : direct && (!v('email') || !f.email.checkValidity()) ? ['email', 'Add a working email address so I can reply.'] : !v('message') ? ['message', 'Write a message first.'] : null;
    if (bad) { say(bad[1], true); f[bad[0]].focus(); P.snd.err(); return; }
    const subject = v('subject') || 'Hello from ' + v('name');
    if (!direct) { location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(v('message') + '\n\n' + v('name')); say('Your mail app should be open with the message ready. Nothing opened? Copy the address instead.'); P.mood('love', 4000); return; }
    const data = new FormData(form); data.set('subject', subject); go.disabled = true; go.textContent = 'Sending...'; say('');
    try {
      const r = await fetch(P.formEndpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw r.status;
      form.reset(); say('Message sent.'); P.snd.ok(); P.mood('love', 4000);
    } catch { say('That did not send. Your message is still here, so try again, or email ' + MAIL + '.', true); P.snd.err(); } // keep what they wrote
    go.disabled = false; go.textContent = 'Send message';
  });
  const copyMail = async () => { try { await navigator.clipboard.writeText(MAIL); return 'Copied ' + MAIL; } catch { return 'Copying is blocked here. The address is ' + MAIL; } };
  $('#copy-mail').addEventListener('click', async () => { say(await copyMail()); P.snd.ok(); });
  $('#c-skin').addEventListener('click', () => { P.nextSkin(); P.snd.ok(); }); $('#c-crt').addEventListener('click', () => P.set('crt', document.documentElement.dataset.crt === 'on' ? 'off' : 'on')); $('#c-sound').addEventListener('click', () => P.setSound(!P.snd.on)); $('#dont').addEventListener('click', () => hijack());

  /* ---- command line ---- */
  const inp = $('#cmd-in'), drop = $('#drop'), sugg = $('#sugg'), out = $('#cmdout'); let items = [], si = 0, hist = P.store.get('hist', []), hi = -1;
  const print = (t, c) => out.append(el('div', 'out-line' + (c ? ' ' + c : ''), t));
  const find = (q) => { q = (q || '').toLowerCase().replace(/[^a-z]/g, ''); return q && (P.projects.find((p) => p.id === q || p.name.toLowerCase().replace(/\W/g, '') === q) || P.projects.find((p) => (p.id + p.name).toLowerCase().replace(/[^a-z]/g, '').includes(q))); };
  const CMDS = {
    help: ['list every command', () => Object.entries(CMDS).forEach(([k, v]) => v[0] && print(k.padEnd(11) + v[0]))],
    open: ['open a project or page: open knights', (a) => { let q = a.join(''); if (q === 'fed' || q === 'keephimfed') q = 'now'; if (q === 'resume' || q === 'cv') return CMDS.resume[1](); const p = VIEWS.includes(q) ? null : find(q); if (!q) throw 'open what? try: open ' + P.projects[1].id; if (!p && !VIEWS.includes(q)) throw 'nothing called ' + a.join(' ') + '. type ls to see everything'; go(p ? '#/work/' + p.id : '#/' + (q === 'home' ? '' : q)); return true; }],
    ls: ['list the projects', () => P.projects.forEach((p) => print(p.id.padEnd(14) + p.kind))],
    resume: ['open my resume', () => { $('#nav-resume').click(); print('opened in a new tab'); }],
    home: ['', () => CMDS.open[1](['home'])], work: ['all projects', () => CMDS.open[1](['work'])], now: ['what I am working on', () => CMDS.open[1](['now'])], about: ['who I am', () => CMDS.open[1](['about'])], skills: ['what I use', () => CMDS.open[1](['skills'])], contact: ['write to me', () => CMDS.open[1](['contact'])],
    email: ['copy my address', async () => print(await copyMail(), 'acc')],
    github: ['open my GitHub', () => { window.open('https://github.com/chirrupings123', '_blank', 'noopener'); print('opened in a new tab'); }],
    theme: ['noir, bleach or infrared', (a) => { if (!a[0]) P.nextSkin(); else if (P.SKINS.includes(a[0])) P.set('skin', a[0]); else throw 'no theme called ' + a[0] + '. pick ' + P.SKINS.join(', '); print('theme is now ' + document.documentElement.dataset.skin); }],
    wallpaper: ['signal, lattice, static or void', (a) => { const w = a[0] || P.WALLS[(P.WALLS.indexOf(P.wall) + 1) % 4]; if (!P.WALLS.includes(w)) throw 'no wallpaper called ' + w; P.setWall(w); print('wallpaper is now ' + w); }],
    crt: ['turn the old monitor on or off', (a) => { P.set('crt', a[0] === 'on' || a[0] === 'off' ? a[0] : document.documentElement.dataset.crt === 'on' ? 'off' : 'on'); print('crt ' + document.documentElement.dataset.crt); }],
    motion: ['stop or start the animation', (a) => { P.set('motion', a[0] === 'on' || a[0] === 'off' ? a[0] : document.documentElement.dataset.motion === 'on' ? 'off' : 'on'); print('motion ' + document.documentElement.dataset.motion); }],
    sound: ['turn sound on or off', (a) => { P.setSound(a[0] ? a[0] === 'on' : !P.snd.on); print('sound ' + (P.snd.on ? 'on' : 'off')); }],
    boot: ['play the start-up again', () => { P.boot(true); return true; }],
    aces: ['four are hidden here. how many do you have?', (a) => { if (a[0] === 'reset') { P.resetAces(); return print('all four are back in hiding'); } print(P.acesFound() + ' of 4 found'); P.HINTS.forEach((h, i) => print((P.hasAce(i) ? 'found    ' : 'missing  ') + h, P.hasAce(i) ? 'acc' : 'dim')); }],
    please: ['', () => { if (P.findAce(3)) print('since you asked so nicely.', 'acc'); else print('so polite. you already have that one.'); }],
    hack: ['please do not', () => { hijack(); return true; }],
    whoami: ['', () => print('guest. but you have the look of someone who is hiring.')], sudo: ['', () => { throw 'guest is not in the sudoers file. this incident will be framed and hung on a wall.'; }], exit: ['', () => print('there is no exit, only more projects.')], vim: ['', () => print('opened vim. good luck leaving.')], pwd: ['', () => print('/home/pratyush/portfolio')], clear: ['', () => true],
  };
  function suggest() {
    const v = inp.value, q = v.trimStart().toLowerCase(), [c, ...r] = q.split(/\s+/); items = [];
    if (q) { if (!r.length) Object.entries(CMDS).forEach(([k, x]) => k.startsWith(c) && x[0] && items.push([k, x[0]])); const arg = r.join(' '), opts = c === 'theme' ? P.SKINS : c === 'wallpaper' ? P.WALLS : ['crt', 'sound', 'motion'].includes(c) ? ['on', 'off'] : null;
      if (r.length && opts) opts.filter((o) => o.startsWith(arg)).forEach((o) => items.push([c + ' ' + o, ''])); else if (!r.length || c === 'open') P.projects.filter((p) => { const w = r.length ? arg : c; return (p.id + ' ' + p.name.toLowerCase()).split(' ').some((x) => x.startsWith(w)); }).forEach((p) => items.push(['open ' + p.id, p.kind])); }
    si = 0; items = items.slice(0, 8); const g = items[0] && items[0][0].startsWith(q) ? items[0][0].slice(q.length) : ''; $('#g-t').textContent = v; $('#g-g').textContent = g;
    sugg.textContent = ''; items.forEach(([k, d], i) => { const b = el('button', 'sg' + (i === si ? ' on' : '')); b.type = 'button'; b.tabIndex = -1; b.append(el('span', '', k), el('small', '', d)); b.addEventListener('pointerdown', (e) => e.preventDefault()); b.addEventListener('click', () => { if (k === 'open') { inp.value = 'open '; suggest(); } else run(k); }); sugg.append(b); });
    out.hidden = !!q; drop.hidden = !items.length && (out.hidden || !out.childElementCount);
  }
  async function run(line) {
    line = line.trim(); inp.value = ''; if (!line) { suggest(); return; } hist = [line, ...hist.filter((h) => h !== line)].slice(0, 50); P.store.set('hist', hist); hi = -1; out.textContent = ''; print('guest@pratyush › ' + line, 'dim');
    const [c, ...a] = line.toLowerCase().split(/\s+/); let quiet = false;
    try { if (Object.hasOwn(CMDS, c)) quiet = await CMDS[c][1](a); else if (find(c)) quiet = CMDS.open[1]([c]); else throw c + ': command not found. type help for the ones that exist'; P.snd.ok(); } catch (e) { print(String(e), 'err'); P.snd.err(); P.interfere(); P.mood('dead'); }
    if (quiet === true) out.textContent = ''; suggest(); P.log('ran ' + line.slice(0, 40)); if (quiet === true && matchMedia('(pointer: coarse)').matches) inp.blur();
  }
  const mark = () => $$('.sg', sugg).forEach((b, i) => { b.classList.toggle('on', i === si); if (i === si) b.scrollIntoView({ block: 'nearest' }); });
  inp.addEventListener('input', () => { suggest(); P.snd.key(); }); inp.addEventListener('focus', suggest); inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) drop.hidden = true; }, 80));
  inp.addEventListener('keydown', (e) => {
    const q = inp.value.trim();
    if (e.key === 'Enter') { const pickd = items[si]; run(q && pickd && (si > 0 || (!Object.hasOwn(CMDS, q.split(/\s+/)[0]) && !find(q))) ? pickd[0] : q); }
    else if (e.key === 'Tab' && !e.shiftKey && items.length && q) { e.preventDefault(); inp.value = items[si][0] + (items[si][0] === 'open' ? ' ' : ''); suggest(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; if (q && hi < 0 && items.length) { si = P.clamp(si + d, 0, items.length - 1); mark(); } else { hi = P.clamp(hi - d, -1, hist.length - 1); inp.value = hist[hi] || ''; suggest(); } }
    else if (e.key === 'Escape') { e.stopPropagation(); if (inp.value) { inp.value = ''; suggest(); } else inp.blur(); } else hi = -1;
  });

  /* ---- keys for the whole page ---- */
  addEventListener('keydown', (e) => {
    if (!$('#boot').hidden || e.metaKey || e.ctrlKey || e.altKey) return; if (!$('#hijack').hidden) { if (e.key === 'Escape') endHijack(); return; }
    const t = e.target; if (/^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
    if (e.key === '/') { e.preventDefault(); inp.focus(); } else if (e.key === '7') $('#nav-resume').click(); else if (/^[1-6]$/.test(e.key)) go('#/' + (e.key === '1' ? '' : VIEWS[e.key - 1])); else if (e.key === 'Escape') { if (/^#\/work\/./.test(location.hash)) go('#/work'); else if (location.hash.length > 2) go('#/'); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !$('#v-work').hidden) { e.preventDefault(); const rows = $$('.w-row'), i = rows.indexOf(document.activeElement); rows[i < 0 ? 0 : P.clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, rows.length - 1)].focus(); }
    else if (/^[a-z]$/i.test(e.key) && !t.closest('.demo')) inp.focus(); // the letter then lands in the command line
  });

  /* ---- boot ---- */
  function shutter() { if (!P.motion()) return; const s = el('div', 'shutter'); for (let i = 0; i < 14; i++) { const k = el('i'); k.style.setProperty('--k', i); s.append(k); } $('#screen').append(s); setTimeout(() => s.remove(), 1000); }
  P.boot = async (force) => {
    const b = $('#boot'); if (!P.motion() || !b.hidden) return; if (!force && P.store.get('seen')) return shutter();
    P.store.set('seen', true); let done = false; const skip = (e) => { if (e.type === 'keydown') { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); } finish(); }, app = $('#app'), log = $('#boot-log');
    const finish = () => { if (done) return; done = true; b.hidden = true; b.className = ''; app.inert = false; removeEventListener('keydown', skip, true); b.removeEventListener('pointerdown', skip); shutter(); P.snd.slam(); };
    log.textContent = ''; b.hidden = false; b.className = 's0'; app.inert = true; addEventListener('keydown', skip, true); b.addEventListener('pointerdown', skip); P.snd.slam(); await P.sleep(480); if (done) return; b.className = 's1';
    const rows = [['your screen', innerWidth + ' x ' + innerHeight], ['your cpu threads', navigator.hardwareConcurrency || 'shy'], ['your clock', new Date().toTimeString().slice(0, 5)], ['projects', P.projects.length + ' loaded'], ['colliders', 'suspicious'], ['sleep schedule', 'undefined'], ['aces', '4 missing']];
    for (const [k, v] of rows) { const li = el('li'); li.append(el('span', '', k), el('i'), el('b', '', v)); log.append(li); P.snd.key(); await P.sleep(190); if (done) return; }
    await P.sleep(260); if (done) return; b.className = 's2'; P.snd.hit(); await P.sleep(1050); finish();
  };

  /* ---- do not press ---- */
  let hj = 0, back = null;
  async function hijack() {
    const h = $('#hijack'), id = ++hj, c = P.col; back = document.activeElement; h.textContent = ''; h.hidden = false; $('#app').inert = true; P.log('someone pressed it'); P.mood('angry', 60000);
    if (P.motion()) { // hard cuts, kept under three a second
      for (const [word, bg, fg] of [['I said', 'ground', 'ink'], ['do not', 'ink', 'ground'], ['press', 'flesh', 'on-acc'], ['since you', 'ground', 'flesh'], ['are here', 'acc', 'on-acc']]) {
        h.style.background = c[bg]; h.style.color = c[fg]; h.textContent = ''; const s = el('div', 'slam'), w = el('span', '', word); s.append(w); h.append(s); w.style.display = 'inline-block'; w.style.fontSize = '100px'; const k = Math.min((innerWidth * 0.94) / w.offsetWidth, (innerHeight * 0.9) / 74); w.style.fontSize = 100 * k + 'px'; P.snd.slam(); await P.sleep(430); if (id !== hj) return;
      }
    }
    h.textContent = ''; h.style.background = c.acc; h.style.color = c['on-acc']; const cv = el('canvas'), g = cv.getContext('2d'), e = el('div', 'end'), low = el('div'), row = el('div', 'row'); cv.setAttribute('aria-hidden', 'true');
    const size = () => { const s = Math.max(2, Math.floor((innerHeight * 0.72) / P.ME.h)); cv.width = Math.ceil(innerWidth / s); cv.height = P.ME.h; cv.style.width = cv.width * s + 'px'; cv.style.height = cv.height * s + 'px'; cv.style.left = 0; }; size(); addEventListener('resize', size);
    const w = el('a', 'btn', 'Email me'); w.href = 'mailto:' + MAIL; row.append(w, btn('Give me my screen back', endHijack)); low.append(el('p', '', "I build games, shells and posters, and I'm open to work."), row); e.append(el('b', '', 'Hire me'), low); h.append(cv, e); w.focus({ preventScroll: true }); P.snd.slam();
    let x = 0; stopHj = P.every(20, (t, dt) => { g.clearRect(0, 0, cv.width, cv.height); if (P.motion()) x += dt * 26; const step = P.ME.w - 26, n = Math.ceil(cv.width / step) + 1; for (let i = 0; i < n; i++) P.paintMe(g, Math.round(i * step - (x % step)), 0, t); }); offSize = () => removeEventListener('resize', size);
  }
  let stopHj = null, offSize = null;
  function endHijack() { hj++; if (stopHj) stopHj(); if (offSize) offSize(); stopHj = offSize = null; $('#hijack').hidden = true; $('#hijack').textContent = ''; $('#app').inert = false; P.mood('happy', 2500); shutter(); if (back && back.isConnected) back.focus({ preventScroll: true }); }

  route(); P.boot();
})();
