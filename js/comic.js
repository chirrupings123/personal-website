/* The resume page: the real LaTeX PDF page (phone number masked), with a comic-style entrance.
   To update it, replace assets/resume-page.webp and assets/Pratyush_Kumar_Mahato_Resume.pdf with new masked copies. */
(function () {
  const { $ } = P, paper = $('#paper'), zoom = $('#paper-zoom'), view = $('#v-resume'); let timers = [];
  const setZoom = (on, e) => {
    const r = paper.getBoundingClientRect(), fx = e ? (e.clientX - r.left) / r.width : 0, fy = e ? (e.clientY - r.top) / r.height : 0;
    view.classList.toggle('zoomed', on); zoom.textContent = on ? 'Fit the page' : 'Zoom in'; zoom.setAttribute('aria-pressed', on);
    if (e) { const n = paper.getBoundingClientRect(), v = view.getBoundingClientRect(); view.scrollLeft += n.left + fx * n.width - (v.left + v.width / 2); view.scrollTop += n.top + fy * n.height - (v.top + v.height / 2); } else if (!on) view.scrollLeft = 0;
  };
  paper.addEventListener('click', (e) => { if (!e.target.closest('a')) setZoom(!view.classList.contains('zoomed'), e); });
  zoom.addEventListener('click', () => setZoom(!view.classList.contains('zoomed')));
  const me = P.figure('spider', 1.2); $('#cx-me').append(me.cv);
  P.layoutResume = () => { // the entrance replays each time the page opens
    setZoom(false); timers.forEach(clearTimeout); if (!P.motion()) return; const c = $('.cx'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
    timers = [setTimeout(() => P.snd.hit(), 60), setTimeout(() => P.snd.slam(), 1080)];
  };
})();
