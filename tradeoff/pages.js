// Old addresses ending in .html show the clean one
if (location.pathname.endsWith('.html')) history.replaceState(null, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// The film window
{
  const d = $('#dlg'), v = d.querySelector('video');
  $$('[data-film]').forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.film;
    d.setAttribute('aria-label', b.dataset.title);
    v.setAttribute('aria-label', b.dataset.title);
    d.querySelector('span').textContent = b.dataset.note;
    v.poster = f + '.jpg';
    v.src = f + '.mp4';
    d.showModal();
    v.play().catch(() => {});
  }));
  d.querySelector('button').addEventListener('click', () => d.close());
  d.addEventListener('close', () => v.pause());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}

// Tick each part in the green panel once its end has been on screen
{
  const links = $$('#list a');
  const check = () => links.forEach(a => {
    const part = $(a.getAttribute('href'));
    if (part.getBoundingClientRect().bottom < innerHeight * 1.02) a.classList.add('on');
  });
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  check();
}

// Show one kind of decision
$('#kinds')?.addEventListener('change', e => {
  $$('.deals li[data-kind]').forEach(li => { li.hidden = !!e.target.value && li.dataset.kind !== e.target.value; });
});

// You run Notion
{
  const answers = [
    ['That is what Notion did.', 'New free accounts get 5,000 blocks for life. It is one simple rule, but people who never touch AI pay for it too.'],
    ['That is my pick.', 'The cost comes from AI, so I would meter that first, tell people inside the product a month ahead, then watch upgrades and invites. The catch: the rules get harder to explain.'],
    ['Then the bill keeps growing.', 'Free personal use is how more than half of Notion’s business customers started, so it is worth protecting. But someone still pays for the storage.'],
  ];
  $('#calls')?.addEventListener('change', e => {
    const [head, text] = answers[+e.target.value], b = document.createElement('b');
    b.textContent = head;
    $('#callo').replaceChildren(b, text);
  });
}

// How long until the next locked one opens (midnight in India)
{
  const next = $('.vault [data-opens]'), line = $('#next');
  if (next && line) {
    const days = Math.ceil((new Date(next.dataset.opens + 'T00:00:00+05:30') - Date.now()) / 864e5), b = document.createElement('b');
    b.textContent = days > 1 ? ` The next one opens in ${days} days.` : days === 1 ? ' The next one opens tomorrow.' : ' The next one opens today.';
    line.append(b);
  }
}

// The stars on a locked name flicker now and then
{
  const masks = $$('.mask');
  masks.forEach(m => { m.replaceChildren(...[...m.textContent].map(c => { const i = document.createElement('i'); i.textContent = c; return i; })); });
  const stars = $$('.mask i');
  if (stars.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
    if (document.hidden) return;
    stars.forEach(i => { i.classList.toggle('dim', Math.random() < .22); });
  }, 900);
}
