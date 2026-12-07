/* Skills keyboard, flight animation and page startup. */
/* ===================== teclado 3D de skills =====================
   As teclas espelham um teclado de verdade: 1–0, Q–P, A–; (Ç no ABNT2) e Z–/.
   Em telas estreitas o teclado vira 5 colunas, mas os atalhos continuam os mesmos. */
const Keys = (() => {
  const wrap = $('#kbWrap'), kb = $('#kb'), info = $('#kbInfo'), stage = $('#kbStage'), cats = $('#kbCats'), printList = $('#kbPrint');
  if (!wrap || !kb || !info || !stage || !cats) return { render() {} };
  const SHORT = '1234567890QWERTYUIOPASDFGHJKL;ZXCVBNM,./';
  const BY_ID = {};
  SKILLS.forEach((s, i) => { s.i = i; s.key = SHORT[i] || ''; BY_ID[s.id] = s; });
  let sel = null, hl = -1, focusId = SKILLS[0].id, cols = 0, built = false, visible = false;
  const L = () => (lang === 'pt' ? 1 : 0);
  const legend = s => (s.key === ';' && lang === 'pt' ? 'Ç' : s.key);
  const fit = n => (n <= 1 ? .42 : n === 2 ? .32 : n === 3 ? .27 : n === 4 ? .22 : .18);
  const colsFor = () => (stage.clientWidth > 560 ? 10 : 5);

  function keyHTML(s, row, col, rows) {
    const l = L(), g = s.glyph, k = legend(s);
    let main;
    if (typeof g === 'string' && g[0] === '@') main = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[g.slice(1)]}</svg>`;
    else { const txt = Array.isArray(g) ? g[l] : g; main = `<span class="k-code" style="--fs:${fit(txt.length)}">${esc(txt)}</span>`; }
    const lab = s.label ? `<span class="k-lab">${esc(s.label[l])}</span>` : '';
    const cls = hl < 0 ? 'key' : s.cat === hl ? 'key is-hl' : 'key is-dim';
    const d = ((rows - 1 - row) * .1 + col * .045).toFixed(2);
    return `<button type="button" class="${cls}" data-id="${s.id}" style="--kc:${s.color};--kink:${s.ink};--d:${d}s" aria-label="${esc(s.name[l])}" aria-pressed="${sel === s.id}" aria-keyshortcuts="${esc(k)}" tabindex="${s.id === focusId ? 0 : -1}"><span class="cap"><span class="cap-l"></span><span class="cap-b"></span><span class="cap-t"><b class="k-letter" aria-hidden="true">${esc(k)}</b>${main}${lab}${s.cat === 6 ? '<i class="k-led" aria-hidden="true"></i>' : ''}</span></span></button>`;
  }
  function catsHTML() {
    const btn = (ci, label, n) => `<button type="button" data-cat="${ci}" aria-pressed="${hl === ci}">${esc(label)} <small>${n}</small></button>`;
    return btn(-1, t('kbAll'), SKILLS.length) + t('kbCats').map((nm, ci) => btn(ci, nm, SKILLS.filter(s => s.cat === ci).length)).join('');
  }
  function panel() {
    const s = BY_ID[sel], l = L();
    if (!s) { info.innerHTML = `<div class="kb-card kb-guide"><h3>${esc(t('kbGuideT'))}</h3><p>${esc(t('kbGuideP'))}</p></div>`; return; }
    info.innerHTML = `<div class="kb-card" style="--k:${s.color}"><p class="kb-cat"><span class="kb-dot"></span>${esc(t('kbCats')[s.cat])}${s.cat === 6 ? `<span class="kb-learn">${esc(t('kbLearning'))}</span>` : ''}</p><h3 class="kb-name">${esc(s.name[l])}</h3><dl class="kb-dl"><div><dt>${esc(t('kbWhat'))}</dt><dd>${esc(s.what[l])}</dd></div><div><dt>${esc(t('kbHow'))}</dt><dd>${esc(s.how[l])}</dd></div></dl><p class="kb-keyhint">${esc(t('kbPress'))} <kbd>${esc(legend(s))}</kbd></p></div>`;
  }
  function render() {
    cols = colsFor();
    const rows = Math.ceil(SKILLS.length / cols);
    let html = '<span class="kb-floor" aria-hidden="true"></span>';
    for (let r = 0; r < rows; r++) html += `<div class="kb-row">${SKILLS.slice(r * cols, (r + 1) * cols).map((s, c) => keyHTML(s, r, c, rows)).join('')}</div>`;
    kb.innerHTML = html;
    cats.innerHTML = catsHTML();
    panel();
    if (printList) printList.innerHTML = t('kbCats').map((c, ci) => `<li><b>${esc(c)}:</b> ${SKILLS.filter(s => s.cat === ci).map(s => esc(s.name[L()])).join(', ')}</li>`).join('');
  }
  function select(id) {
    if (sel === id) return;
    sel = id;
    $$('.key', kb).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    panel();
  }
  function press(id) {
    const b = kb.querySelector(`[data-id="${id}"]`); if (!b) return;
    b.classList.add('is-down'); setTimeout(() => b.classList.remove('is-down'), 150);
    select(id);
  }
  function highlight(ci) {
    hl = ci;
    $$('.key', kb).forEach(b => { const c = BY_ID[b.dataset.id].cat; b.classList.toggle('is-hl', ci >= 0 && c === ci); b.classList.toggle('is-dim', ci >= 0 && c !== ci); });
    $$('[data-cat]', cats).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cat === ci)));
  }
  function build() {
    if (built) return; built = true;
    kb.classList.add('is-built');
    if (reduce.matches) { kb.classList.add('is-done'); return; }
    setTimeout(() => kb.classList.add('is-done'), 1900);
  }

  kb.addEventListener('pointerover', e => { const b = e.target.closest('.key'); if (b && e.pointerType !== 'touch') select(b.dataset.id); });
  kb.addEventListener('click', e => { const b = e.target.closest('.key'); if (b) { focusId = b.dataset.id; press(b.dataset.id); } });
  kb.addEventListener('focusin', e => {
    const b = e.target.closest('.key'); if (!b) return;
    focusId = b.dataset.id;
    $$('.key', kb).forEach(k => { k.tabIndex = k === b ? 0 : -1; });
    select(b.dataset.id);
  });
  kb.addEventListener('keydown', e => {
    const b = e.target.closest('.key'); if (!b) return;
    const i = BY_ID[b.dataset.id].i, n = SKILLS.length, start = i - (i % cols);
    let j = -1;
    if (e.key === 'ArrowRight') j = i % cols < cols - 1 ? i + 1 : -1;
    else if (e.key === 'ArrowLeft') j = i % cols > 0 ? i - 1 : -1;
    else if (e.key === 'ArrowUp') j = i - cols;
    else if (e.key === 'ArrowDown') j = i + cols;
    else if (e.key === 'Home') j = start;
    else if (e.key === 'End') j = Math.min(n - 1, start + cols - 1);
    else return;
    e.preventDefault();
    if (j >= 0 && j < n) { const k = kb.querySelector(`[data-id="${SKILLS[j].id}"]`); if (k) k.focus(); }
  });
  cats.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; const ci = +b.dataset.cat; highlight(ci === hl ? -1 : ci); });
  document.addEventListener('keydown', e => {
    if (!visible || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (!e.key || e.key.length !== 1) return;
    const tg = e.target;
    if (tg instanceof Element && tg.closest('input, textarea, select, [contenteditable="true"]')) return;
    let ch = e.key.toUpperCase(); if (ch === 'Ç') ch = ';';
    const i = SHORT.indexOf(ch); if (i < 0 || !SKILLS[i]) return;
    e.preventDefault(); press(SKILLS[i].id);
  });
  if (!reduce.matches && window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      kb.style.setProperty('--tz', `${(x * 6).toFixed(2)}deg`); kb.style.setProperty('--tx', `${(-y * 6).toFixed(2)}deg`);
    });
    stage.addEventListener('pointerleave', () => { kb.style.removeProperty('--tz'); kb.style.removeProperty('--tx'); });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => {
      visible = e.isIntersecting;
      if (e.isIntersecting && e.intersectionRatio >= .25) build();
    }), { threshold: [0, .25] }).observe(stage);
  } else { visible = true; build(); }
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (cols && colsFor() !== cols) render(); }).observe(stage);
  return { render };
})();

/* ===================== avião da seção Internacional (com sombra no mapa 3D) ===================== */
const Flight = (() => {
  const box = $('#flight');
  if (!box) return { play() {} };
  const out = $('#trailOut', box), back = $('#trailBack', box), next = $('#routeNext', box), plane = $('#plane', box), shadow = $('#planeShadow', box);
  const Lo = out.getTotalLength(), Lb = back.getTotalLength();
  let token = 0, started = false;
  const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function at(path, len) {
    const L = path.getTotalLength(), c = v => Math.max(0, Math.min(L, v));
    const p = path.getPointAtLength(c(len)), a = path.getPointAtLength(c(len - 1)), b = path.getPointAtLength(c(len + 1));
    return { x: p.x, y: p.y, deg: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI };
  }
  const put = q => {
    plane.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.deg.toFixed(1)})`);
    if (shadow) shadow.setAttribute('transform', `translate(${(q.x + 8).toFixed(1)} ${(q.y + 14).toFixed(1)}) rotate(${q.deg.toFixed(1)}) scale(.92)`);
  };
  const trail = (p, L, k) => { p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = String(L * (1 - k)); };
  function fly(path, L, dur, my) {
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        if (my !== token) { res(false); return; }
        const k = Math.min(1, (now - t0) / dur), e = ease(k);
        trail(path, L, e); put(at(path, L * e));
        if (k < 1) requestAnimationFrame(step); else res(true);
      };
      requestAnimationFrame(step);
    });
  }
  function park() { const s = at(next, 0); put({ x: s.x, y: s.y, deg: at(next, 6).deg }); }
  function finish() { trail(out, Lo, 1); trail(back, Lb, 1); box.classList.add('f-out', 'f-back', 'f-next', 'f-park'); park(); }
  function reset() { box.classList.remove('f-out', 'f-back', 'f-next', 'f-park'); trail(out, Lo, 0); trail(back, Lb, 0); put(at(out, 0)); }
  async function play() {
    const my = ++token; reset();
    if (reduce.matches) { finish(); return; }
    await wait(300); if (my !== token) return;
    if (!(await fly(out, Lo, 3300, my))) return;
    box.classList.add('f-out');
    await wait(700); if (my !== token) return;
    if (!(await fly(back, Lb, 2800, my))) return;
    box.classList.add('f-back');
    await wait(300); if (my !== token) return;
    box.classList.add('f-next', 'f-park'); park();
  }
  reset();
  $('#flightReplay', box).addEventListener('click', play);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (!started && entries.some(e => e.isIntersecting)) { started = true; io.disconnect(); play(); }
    }, { threshold: .35 });
    io.observe(box);
  } else finish();
  return { play };
})();

/* ===================== página ===================== */
$$('.lang button').forEach(b => b.addEventListener('click', () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang, true, true); }));
$('#themeBtn').addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'));
$$('[data-linkedin]').forEach(a => { a.href = PROFILE.linkedin; });
$$('[data-email]').forEach(a => { a.href = `mailto:${PROFILE.email}`; });
$('#year').textContent = new Date().getFullYear();

const menuBtn = $('#menuBtn'), nav = $('#siteNav');
const setMenu = open => { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
document.addEventListener('click', e => { if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false); });

/* herói: luz que segue o mouse + nome em 3D que inclina e projeta profundidade */
const hero = $('#hero'), nameEl = $('.name');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
hero.addEventListener('pointermove', e => {
  const r = hero.getBoundingClientRect();
  hero.style.setProperty('--mx', `${e.clientX - r.left}px`); hero.style.setProperty('--my', `${e.clientY - r.top}px`);
  if (!nameEl || !finePointer || reduce.matches) return;
  const n = nameEl.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, (e.clientX - n.left - n.width / 2) / (n.width / 2)));
  const y = Math.max(-1, Math.min(1, (e.clientY - n.top - n.height / 2) / n.height));
  nameEl.style.setProperty('--nx', x.toFixed(3)); nameEl.style.setProperty('--ny', y.toFixed(3));
  nameEl.style.setProperty('--sx', (-x * 1.1).toFixed(3)); nameEl.style.setProperty('--sy', (-y * .9 + .35).toFixed(3));
});
hero.addEventListener('pointerleave', () => {
  hero.style.setProperty('--mx', '-999px'); hero.style.setProperty('--my', '-999px');
  if (nameEl) ['--nx', '--ny', '--sx', '--sy'].forEach(p => nameEl.style.removeProperty(p));
});

/* botões que seguem levemente o mouse */
if (!reduce.matches && finePointer) {
  $$('.hero-actions .btn, .contact-actions .btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(((e.clientX - r.left) / r.width) - .5) * 12}px ${(((e.clientY - r.top) / r.height) - .5) * 10}px`; });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
}

const bar = $('#progressBar'), tl = $('#timeline');
let ticking = false;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0})`;
    if (tl) { const r = tl.getBoundingClientRect(); tl.style.setProperty('--fill', Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / Math.max(1, r.height))).toFixed(3)); }
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

const navLinks = $$('#siteNav a'), byId = new Map(navLinks.map(a => [a.hash.slice(1), a]));
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.removeAttribute('aria-current'));
    const a = byId.get(e.target.id); if (a) a.setAttribute('aria-current', 'true');
  }), { rootMargin: '-40% 0px -55% 0px' });
  ['hero', ...byId.keys()].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });
  const rev = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); rev.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .06 });
  $$('.reveal').forEach(el => rev.observe(el));
} else {
  $$('.reveal').forEach(el => el.classList.add('is-in'));
}
setInterval(clock, 10000);

/* ===================== início ===================== */
(function boot() {
  let initial = /^pt\b/i.test(navigator.language || '') ? 'pt' : 'en';
  try { const s = localStorage.getItem('gk-lang'); if (s === 'en' || s === 'pt') initial = s; } catch (e) {}
  if (reduce.matches) booted = true;
  setLang(initial, false, false);
  syncThemeColor();
  onScroll();
  const fonts = document.fonts && document.fonts.ready
    ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))])
    : Promise.resolve();
  const start = () => requestAnimationFrame(() => {
    root.classList.add('is-ready');
    setTimeout(() => Lanyard.drop(), reduce.matches ? 0 : 450);
    setTimeout(() => { booted = true; Board.render('flip'); }, 550);
  });
  fonts.then(start);
})();
