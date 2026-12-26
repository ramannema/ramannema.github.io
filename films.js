// Films: a short silent preview plays once when a film is on screen, one at a time.
// A click still opens the full film. No previews for people who ask for less motion or less data.
{
  const films = [...document.querySelectorAll('.film')], dialog = document.querySelector('#dlg');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const seen = new Map(), played = new Set();
  let now = null;

  const stop = () => {
    if (!now) return;
    const v = now.querySelector('.shot video');
    now = null;
    if (v) { v.classList.remove('on'); v.pause(); }
  };
  const play = f => {
    if (now === f || dialog.open || document.hidden) return;
    stop();
    now = f;
    played.add(f);
    let v = f.querySelector('.shot video');
    if (!v) {
      v = document.createElement('video');
      v.muted = v.playsInline = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('aria-hidden', 'true');
      v.tabIndex = -1;
      v.addEventListener('playing', () => { if (now === f) v.classList.add('on'); });
      v.addEventListener('ended', () => { if (now === f) { stop(); next(); } });
      v.addEventListener('error', () => { if (now === f) stop(); });
      v.src = f.dataset.film + '-preview.mp4';
      f.querySelector('.shot img').after(v);
    }
    v.currentTime = 0;
    v.play().catch(() => { if (now === f) stop(); });   // for example, a phone in low power mode: the picture stays
  };
  // The film nearest the middle of the screen that hasn't had its turn yet
  const next = () => {
    if (now) return;
    const middle = f => { const r = f.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); };
    const ready = films.filter(f => seen.get(f) >= .6 && !played.has(f)).sort((a, b) => middle(a) - middle(b));
    if (ready[0]) play(ready[0]);
  };

  if (!still) {
    const o = new IntersectionObserver(list => {
      list.forEach(e => {
        const f = e.target.closest('.film');
        seen.set(f, e.intersectionRatio);
        if (!e.isIntersecting) played.delete(f);   // it may play again the next time it scrolls into view
        if (now === f && e.intersectionRatio < .3) stop();
      });
      next();
    }, { threshold: [0, .3, .6, .9] });
    films.forEach(f => {
      o.observe(f.querySelector('.shot'));
      f.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') play(f); });
    });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : next(); });
    dialog.addEventListener('close', next);
  }
  films.forEach(f => f.addEventListener('click', stop));

  // The speeches: a play button over the picture until it starts
  const talk = document.querySelector('#closefilm'), disc = document.querySelector('#closeplay');
  if (talk && disc) {
    disc.addEventListener('click', () => { talk.play().catch(() => {}); talk.focus(); });
    talk.addEventListener('play', () => { disc.hidden = true; });
  }
}
