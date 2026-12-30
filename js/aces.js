/* The secret: four aces hidden around the site. Find them all and the poker table opens.
   Anything with data-ace="n" hands over that ace when clicked. The fourth comes out of the command line. */
(function () {
  const { el, btn, $ } = P, NAMES = ['hearts', 'diamonds', 'spades', 'clubs'], WATCH = new Set();
  P.HINTS = ["One is hiding in the free time I don't have.", 'One is under the coffee in my skills.', 'One is up my sleeve.', 'The last one comes out if you type please.'];
  let got = new Set(P.store.get('aces', [])), timer = 0;
  P.hasAce = (i) => got.has(i); P.acesFound = () => got.size;
  P.resetAces = () => { got = new Set(); P.store.set('aces', []); WATCH.forEach((f) => f()); };
  function mini(i) {
    const c = el('div', 'card mini'), h = el('i'), cv = el('canvas'), red = document.documentElement.dataset.skin === 'bleach' ? '#F07FA8' : '#B3224F'; cv.width = 7; cv.height = 6;
    P.bitmap(cv.getContext('2d'), P.SUIT[i], 0, 0, 1, i < 2 ? red : P.col.ground); if (i < 2) c.style.color = red; h.append(cv); c.append('A', h); return c;
  }
  P.findAce = (i) => {
    if (got.has(i)) return false; got.add(i); P.store.set('aces', [...got]);
    const t = $('#toast'), d = el('div'), all = got.size === 4; t.textContent = ''; d.append(el('b', '', 'Ace of ' + NAMES[i]));
    if (all && location.hash === '#/work/pokerbot') { d.append('All four. The table is yours.'); setTimeout(() => $('#cmd-in').blur(), 900); } else if (all) { const a = el('a', '', 'Take a seat'); a.href = '#/work/pokerbot'; d.append('All four. The poker table is open. ', a); } else d.append(got.size + ' of 4. ' + (got.size === 1 ? 'The poker page knows about the rest.' : 'Keep looking.'));
    t.append(mini(i), d); t.hidden = false; clearTimeout(timer); timer = setTimeout(() => (t.hidden = true), all ? 12000 : 5000);
    P.snd.ok(); P.mood(all ? 'love' : 'happy', 3000); P.log('found the ace of ' + NAMES[i]); if (all) P.interfere(); WATCH.forEach((f) => f()); return true;
  };
  addEventListener('click', (e) => { const a = e.target.closest('[data-ace]'); if (a) P.findAce(+a.dataset.ace); if (e.target.closest('#toast a')) $('#toast').hidden = true; });

  /* the poker page: clues until the aces are in, then the game */
  P.table = (host) => {
    let stop = null;
    const draw = () => {
      if (stop && got.size === 4) return; // a hand is in play; leave it alone
      if (stop) { stop(); stop = null; } host.textContent = '';
      if (got.size === 4) { stop = P.poker(host); const side = el('div', 'seat-me in-play'); side.append(P.figure('poker', 1.25).cv); host.prepend(side); return; }
      const w = el('div', 'locked'), ul = el('ul', 'clues');
      P.HINTS.forEach((h, i) => { const li = el('li', got.has(i) ? 'got' : ''); li.append(got.has(i) ? mini(i) : el('div', 'card mini slot', '?'), el('span', '', got.has(i) ? 'Found the ace of ' + NAMES[i] + '.' : h)); ul.append(li); });
      const fg = P.figure('poker', 1.35), side = el('div', 'seat-me'); side.append(fg.cv); const w0 = el('div', 'locked-in'); w.append(side, w0); w0.append(el('h3', '', 'This table is closed'), el('p', '', 'The deck is short four aces. They are hidden around this site. Bring them back and you can play the bot.'), ul); host.append(w);
    };
    WATCH.add(draw); P.onSkin.push(draw); draw();
    return () => { WATCH.delete(draw); P.onSkin = P.onSkin.filter((f) => f !== draw); if (stop) stop(); };
  };
})();
