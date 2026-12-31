{
  const $$ = (s, e = document) => [...e.querySelectorAll(s)], $ = (s, e = document) => e.querySelector(s);
  const all = $$('[data-i]'), alts = $$('[data-a]'), pages = $$('.page');
  let lang = 'be', page = 'home';
  LANG.be = { title: document.title };
  all.forEach(e => { LANG.be[e.dataset.i] = e.innerHTML; });
  alts.forEach(e => { LANG.be[e.dataset.a] ??= e.alt; });
  const ok = l => Object.hasOwn(LANG, l);
  const keep = s => s.replace(/(\d)[ ](?=[а-яіўёa-zśżźćł])/g, '$1\u00a0').replace(/(^|[\s(])([А-Яа-яІіЎў]|[aiouwzAIOUWZ])[ ]/g, '$1$2\u00a0');

  function speak(l) {
    lang = l; document.documentElement.lang = l;
    all.forEach(e => { e.innerHTML = keep(LANG[l][e.dataset.i]); }); alts.forEach(e => { e.alt = LANG[l][e.dataset.a]; });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  }
  /* The address is #page. The site always opens in Belarusian; an old #language/page address still finds its page. */
  function route(first) {
    let [a, b] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (ok(a)) { a = b; history.replaceState(null, '', a ? '#' + a : location.pathname + location.search); }
    const contents = a === 'contents';
    page = document.getElementById('p-' + a) ? a : 'home';
    pages.forEach(p => p.classList.toggle('on', p.id === 'p-' + page));
    document.body.classList.toggle('home', page === 'home');
    $$('nav a').forEach(x => x.getAttribute('href') === '#' + page ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    document.title = (page === 'home' ? '' : LANG[lang]['n_' + page] + '. ') + LANG[lang].title;
    if (contents) $('#contents').scrollIntoView(); else if (first !== true) { scrollTo(0, 0); $('#p-' + page + ' h1').focus({ preventScroll: true }); }
  }
  $$('[data-lang]').forEach(b => { b.onclick = () => { speak(b.dataset.lang); route(true); }; });
  try { localStorage.removeItem('fabian-lang'); } catch {}
  speak('be'); route(true); addEventListener('hashchange', route);

  /* years and engravings: one at a time */
  $$('.years,.pick').forEach(g => $$('button', g).forEach((b, i) => { b.onclick = () => {
    $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.ev', g.parentNode).forEach((e, k) => e.classList.toggle('on', k === i));
  }; }));

  const box = $('#box'), im = $('#box-i'), cap = $('#box-c'); let set = [], at = 0;
  const show = i => { at = (i + set.length) % set.length; const s = $('img', set[at]); im.src = s.src; im.alt = s.alt; cap.textContent = s.alt; };
  $$('.pic').forEach(b => { b.onclick = () => { set = $$('.pic', b.closest('.page')); show(set.indexOf(b)); $$('[data-d="1"],[data-d="-1"]', box).forEach(x => { x.hidden = set.length < 2; }); box.showModal(); }; });
  $$('button', box).forEach(b => { b.onclick = () => +b.dataset.d ? show(at + +b.dataset.d) : box.close(); });
  box.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) show(at + d); };
  box.onclick = e => { if (e.target === box || e.target === im) box.close(); };
}
