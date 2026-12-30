/* The resume as a comic page. The words are in index.html; this only draws the portrait in the opening panel. */
(function () {
  const { $ } = P, box = $('#splash'), cv = $('#splash-me'), g = cv.getContext('2d'); let cell = 2;
  const open = () => !$('#v-resume').hidden;
  function draw(t) { g.clearRect(0, 0, cv.width, cv.height); P.paintMe(g, 0, 4, t); }
  function size() {
    const h = box.clientHeight, small = innerWidth <= 900; if (!h) return; const q = devicePixelRatio || 1; cell = Math.max(1, Math.round((small ? 1.15 : Math.min(h / 215, box.clientWidth * 0.4 / P.ME.w)) * q) / q); // whole device pixels keep the dither crisp
    cv.width = P.ME.w; cv.height = Math.min(P.ME.h + 4, Math.ceil((small ? 190 : h) / cell)); cv.style.width = cv.width * cell + 'px'; cv.style.height = cv.height * cell + 'px'; draw(performance.now());
  }
  P.layoutResume = () => { size(); P.mood('happy', 2600); }; addEventListener('resize', () => open() && size());
  P.every(12, (t) => { if (open() && P.motion()) draw(t); }); P.onSkin.push(() => open() && draw(performance.now()));
})();
