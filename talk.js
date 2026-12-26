// The "Let's talk" window, shared by every page. Any link with data-talk opens it.
{
  const TO = 'ramannema07@gmail.com';
  const topics = [
    ['I’d like to interview you', 'Hiring for a role', 'Interview for a role',
      'Hi Raman,\n\nI’d like to talk to you about a role.\n\nCompany:\nRole:\nLocation or remote:\nA good time to talk:\n\n'],
    ['Let’s work together', 'A project or a collaboration', 'Working together',
      'Hi Raman,\n\nI have something we could work on together.\n\nWhat it is:\nWhat I need help with:\nWhen it should start:\n\n'],
    ['It’s about The Tradeoff', 'Suggest a product, or tell me I’m wrong', 'The Tradeoff',
      'Hi Raman,\n\nThe product or post I’m writing about:\nWhat I think:\n\n'],
    ['I’d like career advice', 'Product, delivery or getting into AI', 'Career advice',
      'Hi Raman,\n\nWhat I do now:\nWhat I want to do next:\nMy question:\n\n'],
    ['Something else', 'Just say hello', 'Hello', 'Hi Raman,\n\n'],
  ];
  const mail = t => `mailto:${TO}?subject=${encodeURIComponent(t[2])}&body=${encodeURIComponent(t[3].replace(/\n/g, '\r\n'))}`;
  const gmail = t => `https://mail.google.com/mail/?view=cm&fs=1&to=${TO}&su=${encodeURIComponent(t[2])}&body=${encodeURIComponent(t[3])}`;

  const style = document.createElement('style');
  style.textContent = `
#lets-talk{width:min(94vw,560px);max-height:94vh;max-height:94dvh;overflow:auto;background:var(--paper);color:var(--ink);padding:28px 30px 26px;border-radius:16px;line-height:1.4}
#lets-talk div{display:block;padding:0}#lets-talk h2{font-size:1.65rem;padding-right:48px}#lets-talk h2+p{color:var(--soft);margin:8px 0 18px}
#lets-talk .x{position:absolute;right:16px;top:18px;width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--ink);font-size:1.7rem;line-height:1}#lets-talk .x:hover{background:var(--mist)}
#lets-talk li+li{margin-top:8px}#lets-talk li a{display:block;text-decoration:none;background:var(--mist);border-radius:12px;padding:12px 18px}#lets-talk li a:hover{background:var(--green);color:#fff}#lets-talk li b{display:block;font-weight:650}#lets-talk li span{color:var(--soft);font-size:.92em}#lets-talk li a:hover span{color:#C5DBD2}
#lets-talk .other{margin-top:18px;font-size:.95em}#lets-talk .other p+p{margin-top:8px}#lets-talk .copy{border:0;background:none;padding:6px 0;font-weight:600;color:var(--leaf);text-decoration:underline;text-underline-offset:3px}#lets-talk .other a{color:var(--leaf);font-weight:600}#lets-talk .sent{background:var(--mark);border-radius:10px;padding:10px 14px}#lets-talk .sent a{color:var(--ink)}
@media(max-width:480px){#lets-talk{padding:22px 18px 20px}#lets-talk .x{right:8px;top:10px}}`;
  document.head.append(style);

  const d = document.createElement('dialog');
  d.id = 'lets-talk';
  d.setAttribute('aria-labelledby', 'talk-title');
  d.setAttribute('data-lenis-prevent', '');
  d.innerHTML = `<button class="x" type="button" aria-label="Close">×</button><h2 id="talk-title">What would you like to talk about?</h2><p>Pick one and your email opens with a short draft to fill in.</p>
<ul>${topics.map((t, i) => `<li><a href="${mail(t).replace(/&/g, '&amp;')}" data-i="${i}"><b>${t[0]}</b><span>${t[1]}</span></a></li>`).join('')}</ul>
<div class="other"><p class="sent" hidden>No email window? <a target="_blank" rel="noopener">Open the same draft in Gmail</a></p><p>${TO} <button class="copy" type="button" aria-live="polite">Copy address</button></p><p>Or <a href="https://linkedin.com/in/ramannema" target="_blank" rel="noopener">message me on LinkedIn</a></p></div>`;
  document.body.append(d);

  const sent = d.querySelector('.sent'), copy = d.querySelector('.copy');
  d.querySelectorAll('li a').forEach(a => a.addEventListener('click', () => {
    sent.querySelector('a').href = gmail(topics[a.dataset.i]);
    sent.hidden = false;
  }));
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(TO); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Couldn’t copy, please select it'; }
    setTimeout(() => { copy.textContent = 'Copy address'; }, 2500);
  });
  const smooth = on => { if (typeof lenis !== 'undefined' && lenis) on ? lenis.start() : lenis.stop(); };
  d.querySelector('.x').addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => smooth(true));
  document.querySelectorAll('[data-talk]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    e.stopImmediatePropagation();
    sent.hidden = true;
    d.showModal();
    smooth(false);
  }, true));
}
