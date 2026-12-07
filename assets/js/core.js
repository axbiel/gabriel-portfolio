/* Language, theme and shared presentation helpers. */
/* ===================== idioma ===================== */
const EN = {}, EN_LABEL = {}, EN_PH = {};
$$('[data-i18n]').forEach(el => { EN[el.dataset.i18n] = el.innerHTML; });
$$('[data-i18n-label]').forEach(el => { EN_LABEL[el.dataset.i18nLabel] = el.getAttribute('aria-label'); });
$$('[data-i18n-ph]').forEach(el => { EN_PH[el.dataset.i18nPh] = el.getAttribute('placeholder'); });

function translate() {
  const pt = lang === 'pt';
  $$('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n, v = pt ? (PT[k] ?? EN[k]) : EN[k];
    if (v != null && el.innerHTML !== v) el.innerHTML = v;
  });
  $$('[data-i18n-label]').forEach(el => {
    const k = el.dataset.i18nLabel, v = pt ? (PT[k] ?? EN_LABEL[k]) : EN_LABEL[k];
    if (v) el.setAttribute('aria-label', v);
  });
  $$('[data-i18n-ph]').forEach(el => {
    const k = el.dataset.i18nPh, v = pt ? (PT[k] ?? EN_PH[k]) : EN_PH[k];
    if (v) el.setAttribute('placeholder', v);
  });
  root.lang = pt ? 'pt-BR' : 'en';
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.title = t('title');
  const md = $('meta[name="description"]'); if (md) md.setAttribute('content', t('desc'));
  const ogt = $('meta[property="og:title"]'); if (ogt) ogt.setAttribute('content', t('title'));
  const ogd = $('meta[property="og:description"]'); if (ogd) ogd.setAttribute('content', t('desc'));
  const twt = $('meta[name="twitter:description"]'); if (twt) twt.setAttribute('content', t('desc'));
  const twtitle = $('meta[name="twitter:title"]'); if (twtitle) twtitle.setAttribute('content', t('title'));
  const locale = $('meta[property="og:locale"]'); if (locale) locale.setAttribute('content', pt ? 'pt_BR' : 'en_US');
  const cv = $('#cvDownload');
  if (cv) {
    const file = pt ? 'Gabriel-Klein-CV-PT.pdf' : 'Gabriel-Klein-CV-EN.pdf';
    cv.href = `assets/cv/${file}`;
    cv.download = file;
  }
}
function setLang(next, animate, save) {
  next = next === 'pt' ? 'pt' : 'en';
  if (save) { try { localStorage.setItem('gk-lang', next); } catch (e) {} }
  const go = () => { lang = next; translate(); refreshDynamic(); };
  if (!animate || reduce.matches) { go(); return; }
  root.classList.add('is-swapping');
  setTimeout(() => { go(); requestAnimationFrame(() => root.classList.remove('is-swapping')); }, 170);
}
/* Os módulos usados aqui são definidos mais abaixo; esta função só roda depois de tudo carregado. */
function refreshDynamic() {
  themeLabel(); clock();
  Board.render(booted ? 'flip' : 'blank'); Lanyard.label(); Goal.restart();
  Dash.render(); Run.relabel(); Manual.render(); Keys.render(); if (typeof OpsLab !== "undefined") OpsLab.render();
}

/* ===================== tema ===================== */
function themeLabel() { const dark = root.getAttribute('data-theme') !== 'light'; $('#themeBtn').setAttribute('aria-label', t(dark ? 'toLight' : 'toDark')); }
function syncThemeColor() { const m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', root.getAttribute('data-theme') === 'light' ? '#F4F7FC' : '#070C19'); }
function setTheme(next) {
  try { localStorage.setItem('gk-theme', next); } catch (e) {}
  const apply = () => { root.setAttribute('data-theme', next); syncThemeColor(); themeLabel(); };
  if (reduce.matches) { apply(); return; }
  if (document.startViewTransition) {
    const r = $('#themeBtn').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    return;
  }
  root.classList.add('theme-fade'); apply();
  setTimeout(() => root.classList.remove('theme-fade'), 500);
}

/* ============ relógio, tempo de casa, avisos ============ */
function clock() {
  const el = $('#spClock'); if (!el) return;
  const now = new Date();
  try { el.textContent = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Sao_Paulo' }).format(now); }
  catch (e) { el.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`; }
  el.setAttribute('datetime', now.toISOString());
}

let toastTimer = null;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('is-on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('is-on'), 3400); }
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove(); return ok;
  }
}

