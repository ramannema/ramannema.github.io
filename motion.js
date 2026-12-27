// Motion shared by every page. Does nothing for people who ask their device for less motion.
{
  const calmer = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = (s, r = document) => [...r.querySelectorAll(s)];

  // Smooth scrolling on pages that don't already have it (the main page starts its own)
  if (!calmer && typeof lenis === 'undefined' && window.Lenis) {
    document.documentElement.style.scrollBehavior = 'auto';
    window.lenis = new Lenis({ lerp: .095, wheelMultiplier: .95, anchors: { offset: -58 } });
    const tick = t => { window.lenis.raf(t); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  if (!calmer) {
    // The case charts play once, when they are on screen
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      seen.unobserve(e.target);
      e.target.matches('.nums dt') ? count(e.target) : e.target.classList.add('go');
    }), { rootMargin: '0px 0px -22% 0px' });
    all('.sq > div i').forEach((el, i) => el.style.setProperty('--i', i));
    all('.scale, .sq, .nums dt').forEach(el => seen.observe(el));

    // Results count up to their real value, then the original text is put back
    const count = dt => {
      const node = (dt.querySelector('mark') || dt).firstChild, text = node.data, n = text.match(/\d+/g);
      const from = text.includes(' to ') ? +n[0] : 0, to = +n.at(-1), start = performance.now();
      const write = v => text.includes(' of ') ? v + text.slice(n[0].length) : text.includes(' to ') ? n[0] + ' to ' + v : v + text.slice(n[0].length);
      const step = t => {
        const k = Math.min(1, Math.max(0, (t - start) / 1100)), v = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
        node.data = k < 1 ? write(v) : text;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
  }

  // A ring that glides after the pointer. The normal pointer stays.
  if (!calmer && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const ring = document.createElement('div');
    ring.id = 'ring'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<i><b>Play</b></i>';
    document.body.append(ring);
    const label = ring.querySelector('b');
    let x = 0, y = 0, rx = 0, ry = 0, last = 0, moving = false, shown = false;
    const glide = t => {
      const k = 1 - Math.exp(-(Math.min(50, t - last) || 16) / 70); last = t;
      rx += (x - rx) * k; ry += (y - ry) * k;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      moving = Math.abs(x - rx) + Math.abs(y - ry) > .1;
      if (moving) requestAnimationFrame(glide);
    };
    const mood = el => {
      const over = el?.closest?.('.film, .pick button, button.disc');
      const row = el?.closest?.('.jobs summary, #more summary');
      if (over) label.textContent = 'Play';
      else if (row) label.textContent = row.parentElement.open ? 'Close' : 'Read';
      ring.className = document.querySelector('dialog[open]') || el?.closest?.('video') ? 'off' : over ? 'play' : row ? 'read' : el?.closest?.('a, button, summary, label') ? 'link' : '';
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!shown) { rx = x; ry = y; shown = true; ring.style.opacity = 1; }
      mood(e.target);
      if (!moving) { moving = true; last = performance.now(); requestAnimationFrame(glide); }
    }, { passive: true });
    addEventListener('scroll', () => shown && mood(document.elementFromPoint(x, y)), { passive: true });
    addEventListener('click', () => setTimeout(() => shown && mood(document.elementFromPoint(x, y))));
    document.documentElement.addEventListener('mouseleave', () => { shown = false; ring.style.opacity = 0; });
  }
}
