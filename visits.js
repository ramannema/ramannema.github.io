// Counts visits with GoatCounter: no cookies, no names. Dashboard: https://ramannema.goatcounter.com
// Tagged links such as ramannema.com/?ref=acme show up there under "acme".
// To leave your own visits out, open ramannema.com/?me once in each browser you use (?me=off undoes it).
{
  const CODE = 'ramannema';
  const query = location.search, from = document.referrer, me = new URLSearchParams(query).get('me');
  let skip = false;
  try {
    if (me !== null) {
      me === 'off' ? localStorage.removeItem('skipvisits') : localStorage.setItem('skipvisits', '1');
      alert(me === 'off' ? 'Your visits from this browser are counted again.' : 'Your visits from this browser are no longer counted.');
    }
    skip = !!localStorage.getItem('skipvisits');
  } catch {}

  if (!skip && window === window.top && /^(www\.)?ramannema\.com$/.test(location.hostname)) {
    const send = data => {
      const q = new URLSearchParams({ ...data, s: screen.width, b: navigator.webdriver ? 153 : 0, rnd: Math.random().toString(36).slice(2, 7) });
      navigator.sendBeacon?.(`https://${CODE}.goatcounter.com/count?${q}`);
    };
    const done = new Set();
    const event = name => { if (!done.has(name)) { done.add(name); send({ p: name, t: name, e: true }); } };

    // One visit for the page they arrived on, once it is really on screen
    const first = location.pathname.replace(/(index)?\.html$/, '');
    const arrive = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', arrive);
      send({ p: first, t: document.title, r: from, q: query });
    };
    document.addEventListener('visibilitychange', arrive);
    document.addEventListener('DOMContentLoaded', arrive);

    // The address follows the part being read; five seconds on a part counts as reading it
    let at = first, since = Date.now();
    setInterval(() => {
      if (document.hidden) { since = Date.now(); return; }
      if (location.pathname !== at) { at = location.pathname; since = Date.now(); }
      else if (at !== first && at !== '/' && Date.now() - since >= 5000) event('read ' + at.replace(/^\/|\/$/g, ''));
    }, 1000);

    document.addEventListener('click', e => {
      const a = e.target.closest?.('a,button');
      if (!a) return;
      if (a.dataset.film) event('film ' + a.dataset.film.split('/').pop());
      else if (a.matches('[data-talk]')) event('contact opened');
      else if (a.matches('#lets-talk .copy')) event('contact email copied');
      else if (a.matches('#lets-talk li a')) event('contact email started');
      else if (a.href?.includes('linkedin.com')) event('contact linkedin');
    }, true);
    document.addEventListener('play', e => { if (e.target.id === 'closefilm') event('speech ' + e.target.currentSrc.split('/').pop().replace('.mp4', '')); }, true);
  }
}
