/* Self-contained project demonstrations using fictional data. */
/* ===================== DEMO 1: painel de operações (dados fictícios) ===================== */
const Dash = (() => {
  const box = $('#demoDash');
  if (!box) return { render() {} };
  const DAY = 864e5, N = 14;
  const dnum = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY);
  const parts = n => { const d = new Date(n * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay() }; };
  const todayN = () => { const a = new Date(); return dnum(a.getFullYear(), a.getMonth() + 1, a.getDate()); };
  const monday = n => n - ((parts(n).wd + 6) % 7);
  const rng = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const loc = () => (lang === 'pt' ? 'pt-BR' : 'en-US');
  const fmtD = n => { const p = parts(n); return lang === 'pt' ? `${pad(p.d)}/${pad(p.m)}` : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(n * DAY)); };
  const longDate = n => cap(new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(n * DAY)));
  const monthTitle = (y, m) => cap(new Intl.DateTimeFormat(loc(), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1))));
  const AGENTS = [{ n: 'Ana Ribeiro', c: '#6A55E0' }, { n: 'Bruno Tavares', c: '#0E9AA7' }, { n: 'Carla Mendes', c: '#D9468F' }];
  const PRODUCTS = ['Atlas', 'Borealis', 'Cobalt', 'Dune', 'Ember', 'Fjord', 'Glacier', 'Harbor'];
  const ACTS = ['domain', 'wp', 'landing', 'faq', 'bonus', 'checkout', 'upsell', 'review'];
  const ST = ['todo', 'doing', 'wait', 'done', 'cancel'];
  const ORDER = { wait: 0, doing: 1, todo: 2, done: 3, cancel: 4 };
  const DELIV = [{ p: 'Atlas', b: -20, l: -10 }, { p: 'Borealis', b: -25, l: -8 }, { p: 'Cobalt', b: -5 }, { p: 'Dune', b: -11 }, { p: 'Ember', b: -16 }, { p: 'Fjord', b: -13, l: -1 }];
  const COLS = ['task', 'start', 'end', 'status', 'owner'];
  const ui = { tab: 'agenda', filter: new Set(), month: null, sel: null, readAt: Date.now(), next: Date.now() + 3e5, reading: false };
  let tasks = [], seq = 0, dq = [], dqDirty = false;

  function gen() {
    const r = rng(20261204), h = todayN(), pick = a => a[Math.floor(r() * a.length)];
    tasks = []; seq = 0;
    for (let i = 0; i < 46; i++) {
      const start = h - Math.floor(r() * 47) + 2, age = h - start, x = r();
      let st = 'todo';
      if (age > 10) st = x < .9 ? 'done' : 'cancel';
      else if (age > 4) st = x < .6 ? 'done' : x < .8 ? 'wait' : 'doing';
      else if (age >= 0) st = x < .2 ? 'done' : x < .55 ? 'doing' : x < .7 ? 'wait' : 'todo';
      let end = null;
      if (st === 'done' || st === 'cancel') { const y = r(); end = Math.min(h, start + (y < .35 ? 0 : y < .6 ? 1 : y < .8 ? 2 : 3 + Math.floor(r() * 3))); }
      const u = r(), a = r();
      tasks.push({ id: ++seq, start, end, st, agent: a < .4 ? 0 : a < .72 ? 1 : 2, prod: pick(PRODUCTS), act: pick(ACTS), urg: u < .1 ? 'crit' : u < .4 ? 'high' : u < .8 ? 'med' : 'low' });
    }
  }
  const pass = x => !ui.filter.size || ui.filter.has(x.st);
  const av = a => `<span class="dd-av" style="--av:${a.c}" aria-hidden="true">${a.n.split(' ').map(w => w[0]).join('')}</span>`;

  function item(x) {
    const h = todayN(), a = AGENTS[x.agent];
    const tt = x.st === 'done' ? t('tookN')(x.end - x.start) : x.st === 'cancel' ? t('cancelled') : x.start > h ? t('startsOn')(fmtD(x.start)) : t('openN')(h - x.start);
    return `<article class="dd-item s-${x.st}"><div class="dd-item-top"><span class="dd-chip">${esc(t('st.' + x.st))}</span><span>${esc(t('urgL'))}: ${esc(t('urg.' + x.urg))}</span></div><b>${esc(x.prod)} · ${esc(t('act.' + x.act))}</b><div class="dd-meta">${av(a)}<span>${esc(a.n)}</span><span>${esc(tt)}</span></div></article>`;
  }

  function agenda() {
    const h = todayN(), { y, m } = ui.month, first = dnum(y, m, 1), ini = monday(first);
    const dim = new Date(Date.UTC(y, m, 0)).getUTCDate(), weeks = Math.ceil((first - ini + dim) / 7), by = new Map();
    tasks.filter(pass).forEach(x => { if (!by.has(x.start)) by.set(x.start, []); by.get(x.start).push(x); });
    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const n = ini + i, p = parts(n), ts = (by.get(n) || []).sort((a, b) => ORDER[a.st] - ORDER[b.st]);
      const cls = ['dd-day', p.m !== m && 'out', n === h && 'today', n === ui.sel && 'sel'].filter(Boolean).join(' ');
      cells += `<button type="button" class="${cls}" data-day="${n}" aria-pressed="${n === ui.sel}" aria-label="${esc(`${longDate(n)}: ${t('nStarted')(ts.length)}`)}"><span class="dd-dnum">${p.d}</span>${ts.slice(0, 2).map(x => `<span class="dd-line s-${x.st}">${esc(x.prod)}</span>`).join('')}${ts.length > 2 ? `<span class="dd-more">+${ts.length - 2}</span>` : ''}${ts.length ? `<span class="dd-dots" aria-hidden="true">${ts.slice(0, 6).map(x => `<i class="s-${x.st}"></i>`).join('')}</span>` : ''}</button>`;
    }
    const day = tasks.filter(x => pass(x) && x.start === ui.sel).sort((a, b) => ORDER[a.st] - ORDER[b.st]);
    return `<div class="dd-agenda"><div><div class="dd-cal-head"><h4>${esc(monthTitle(y, m))}</h4><div class="dd-cal-nav"><button type="button" class="dd-btn" data-mo="-1" aria-label="${esc(t('prevMonth'))}">‹</button><button type="button" class="dd-btn" data-mo="0">${esc(t('today'))}</button><button type="button" class="dd-btn" data-mo="1" aria-label="${esc(t('nextMonth'))}">›</button></div></div><div class="dd-week" aria-hidden="true">${t('wk').map(d => `<span>${d}</span>`).join('')}</div><div class="dd-grid">${cells}</div><p class="dd-note">${esc(t('calNote'))}</p></div><aside class="dd-side"><h4>${esc(longDate(ui.sel))}</h4><p>${esc(t('startedThatDay'))}</p><div class="dd-list">${day.length ? day.map(item).join('') : `<p class="dd-empty">${esc(t('noneThatDay'))}</p>`}</div></aside></div>`;
  }

  function team() {
    const mon = monday(todayN()), weeks = Array.from({ length: 8 }, (_, i) => mon - (7 - i) * 7);
    const all = tasks.filter(x => x.st === 'done').length || 1;
    const rows = AGENTS.map((a, i) => {
      const ts = tasks.filter(x => x.agent === i), done = ts.filter(x => x.st === 'done'), canc = ts.filter(x => x.st === 'cancel').length;
      const durs = done.map(x => x.end - x.start), wk = weeks.map(w => done.filter(x => x.end >= w && x.end < w + 7).length);
      return { a, done: done.length, base: ts.length - canc, open: ts.length - done.length - canc, avg: durs.length ? durs.reduce((s, d) => s + d, 0) / durs.length : null, wk, mx: Math.max(1, ...wk) };
    }).sort((p, q) => q.done - p.done);
    return `<div class="dd-team">${rows.map((g, i) => `<article class="dd-agent" style="--av:${g.a.c}"><div class="dd-who">${av(g.a)}<div><b>${i + 1}. ${esc(g.a.n)}</b><small>${esc(t('shareOf')(pct(g.done / all)))}</small></div></div><dl class="dd-metrics"><div><dt>${esc(t('mDone'))}</dt><dd>${g.done}</dd></div><div><dt>${esc(t('mRate'))}</dt><dd>${g.base ? pct(g.done / g.base) : '—'}</dd></div><div><dt>${esc(t('mAvg'))}</dt><dd>${g.avg == null ? '—' : `${num(g.avg)} d`}</dd></div><div><dt>${esc(t('mOpen'))}</dt><dd>${g.open}</dd></div></dl><div><div class="dd-spark" role="img" aria-label="${esc(`${t('perWeek')}: ${g.wk.join(', ')}`)}">${g.wk.map(v => `<i class="${v ? '' : 'z'}" style="height:${v ? Math.max(14, Math.round(v / g.mx * 100)) : 6}%"></i>`).join('')}</div><div class="dd-spark-l"><span>${esc(t('perWeek'))}</span><span>${esc(t('thisWeek'))}</span></div></div></article>`).join('')}</div><p class="dd-note">${esc(t('teamNote'))}</p>`;
  }

  function delivery() {
    const h = todayN();
    const L = DELIV.map(d => {
      const b = h + d.b;
      if (d.l != null) { const day = d.l - d.b + 1, ok = day <= N; return { p: d.p, b, day, done: true, cls: ok ? 's-done' : 's-cancel', txt: ok ? t('dOnTime')(day) : t('dLateDone')(day, day - N), ord: ok ? 4 : 3 }; }
      const day = h - b + 1, left = N - day;
      if (day > N) return { p: d.p, b, day, cls: 's-cancel', txt: t('dLate')(day, N), ord: 0 };
      return { p: d.p, b, day, cls: left <= 3 ? 's-wait' : 's-doing', txt: t(left <= 3 ? 'dClose' : 'dTrack')(day, N, left), ord: left <= 3 ? 1 : 2 };
    }).sort((x, y) => x.ord - y.ord);
    const deliv = L.filter(x => x.done), ok = deliv.filter(x => x.day <= N).length, open = L.filter(x => !x.done), late = open.filter(x => x.day > N).length;
    const avg = deliv.length ? deliv.reduce((s, x) => s + x.day, 0) / deliv.length : null;
    const ruler = x => {
      let s = ''; const max = Math.min(Math.max(x.day, N), N + 6);
      for (let d = 1; d <= max; d++) {
        if (d === N + 1) s += '<span class="sep"></span>';
        const c = []; if (d <= x.day) c.push(d > N ? 'x' : 'f'); if (d === x.day && !x.done) c.push('now');
        s += `<i class="${c.join(' ')}"></i>`;
      }
      if (max === N) s += '<span class="sep"></span>';
      return `<div class="ruler" role="img" aria-label="${esc(x.txt)}">${s}</div>`;
    };
    return `<dl class="dd-kpis"><div class="dd-kpi"><dt>${esc(t('kOnTime'))}</dt><dd>${ok}/${deliv.length}</dd></div><div class="dd-kpi"><dt>${esc(t('kAvg'))}</dt><dd>${avg == null ? '—' : `${num(avg)} d`}</dd></div><div class="dd-kpi"><dt>${esc(t('kOpen'))}</dt><dd>${open.length}</dd></div><div class="dd-kpi${late ? ' alert' : ''}"><dt>${esc(t('kLate'))}</dt><dd>${late}</dd></div></dl><div class="dd-rows">${L.map(x => `<article class="dd-row ${x.cls}"><div><b>${esc(x.p)}</b><small>${esc(t('backlog'))} ${esc(fmtD(x.b))}</small></div>${ruler(x)}<span class="dd-tag">${esc(x.txt)}</span></article>`).join('')}</div><p class="dd-note">${esc(t('rulerNote'))}</p>`;
  }

  /* qualidade dos dados: mesma lógica de checagem do painel real */
  function dqInit() {
    const h = todayN(), f = n => { const p = parts(n); return `${pad(p.d)}/${pad(p.m)}/${p.y}`; };
    const us = n => { const p = parts(n); return `${pad(p.m)}/${pad(p.d)}/${p.y}`; };
    let u = h - 2; while (parts(u).d <= 12) u--;
    const task = (p, a) => `${p} — ${t('act.' + a)}`;
    dq = [
      { task: task('Atlas', 'landing'), start: f(h - 9), end: f(h - 7), status: t('st.done'), owner: 'Ana Ribeiro' },
      { task: task('Borealis', 'faq'), start: us(u), end: '', status: t('st.doing'), owner: 'Bruno Tavares' },
      { task: task('Cobalt', 'bonus'), start: f(h - 4), end: f(h - 6), status: t('st.done'), owner: 'Carla Mendes' },
      { task: task('Dune', 'checkout'), start: f(h - 3), end: '', status: t('st.done'), owner: '' },
      { task: task('Ember', 'domain'), start: '', end: '', status: t('dqReview'), owner: 'Ana Ribeiro' },
      { task: task('Fjord', 'review'), start: f(h - 2), end: f(h + 3), status: t('st.done'), owner: 'Bruno Tavares' },
      { task: task('Glacier', 'upsell'), start: f(h - 6), end: f(h - 5), status: t('st.done'), owner: 'Carla Mendes' },
    ];
  }
  function pdate(s, info) {
    s = String(s).trim(); if (!s) return null;
    const ok = (y, mo, d) => { if (mo < 1 || mo > 12 || d < 1 || d > 31) return NaN; const n = dnum(y, mo, d), p = parts(n); return p.m === mo && p.d === d ? n : NaN; };
    let m;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return ok(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/))) {
      const a = +m[1], b = +m[2]; let y = +m[3]; if (y < 100) y += 2000;
      if (b > 12 && a <= 12) { info.us = true; return ok(y, a, b); }
      return ok(y, b, a);
    }
    return NaN;
  }
  function pstatus(s) {
    const u = norm(s);
    if (!u) return { id: 'todo', empty: true };
    if (/^(FEIT|CONCLU|FINALIZ|DONE|COMPLETE|FINISH|OK\b)/.test(u)) return { id: 'done' };
    if (/^(CANCEL|DESCART)/.test(u)) return { id: 'cancel' };
    if (/^(FAZENDO|EM ANDAMENTO|ANDAMENTO|DOING|IN PROGRESS|WORKING)/.test(u)) return { id: 'doing' };
    if (/^(AGUARD|EM ESPERA|PAUSAD|BLOQUEAD|WAIT|ON HOLD|BLOCKED|PAUSED)/.test(u)) return { id: 'wait' };
    if (/^(A FAZER|PENDENTE|NAO INICIAD|TO ?DO|PENDING|NOT STARTED|BACKLOG)/.test(u)) return { id: 'todo' };
    return { id: 'todo', unknown: String(s).trim() };
  }
  function dqCheck() {
    const h = todayN();
    return dq.map(r => {
      const out = [], bad = new Set(), iS = {}, iE = {};
      const s = pdate(r.start, iS), e = pdate(r.end, iE), st = pstatus(r.status);
      const okS = s != null && !Number.isNaN(s), okE = e != null && !Number.isNaN(e);
      if (s == null) { out.push(t('q.noStart')); bad.add('start'); }
      else if (Number.isNaN(s)) { out.push(t('q.badStart')); bad.add('start'); }
      if (e != null && Number.isNaN(e)) { out.push(t('q.badEnd')); bad.add('end'); }
      if (iS.us || iE.us) { out.push(t('q.us')); if (iS.us) bad.add('start'); if (iE.us) bad.add('end'); }
      if (okS && okE && e < s) { out.push(t('q.endBefore')); bad.add('end'); }
      if (st.id === 'done' && e == null) { out.push(t('q.doneNoEnd')); bad.add('end'); }
      if (st.id === 'done' && okE && e > h) { out.push(t('q.doneFuture')); bad.add('end'); }
      if (st.empty) { out.push(t('q.noStatus')); bad.add('status'); }
      if (st.unknown) { out.push(t('q.unknown')(st.unknown)); bad.add('status'); }
      if (!String(r.owner).trim()) { out.push(t('q.noOwner')); bad.add('owner'); }
      return { out, bad };
    });
  }
  const flagCell = r => (r.out.length ? `<span class="dq-flag" title="${esc(r.out.join(' · '))}" aria-label="${esc(r.out.join(' · '))}">${r.out.length}</span>` : '<span class="dq-ok" aria-label="OK">✓</span>');
  function dqSummary(res) {
    const n = res.filter(r => r.out.length).length;
    if (!n) return `<p class="dq-good">✓ ${esc(t('qAllGood'))}</p>`;
    const g = new Map();
    res.forEach((r, i) => r.out.forEach(msg => { if (!g.has(msg)) g.set(msg, []); g.get(msg).push(i + 2); }));
    return `<p><b>${esc(t('qNeed')(n))}</b> ${esc(t('qNote'))}</p><ul class="dq-issues" role="list">${[...g].map(([msg, rows]) => `<li><span>${esc(msg)}</span><span class="dq-rows">${esc(t('rowsL')(rows))}</span></li>`).join('')}</ul>`;
  }
  function quality() {
    const res = dqCheck();
    return `<p class="dd-lead">${esc(t('qLead'))}</p><div class="dq-wrap"><table class="dq"><thead><tr><th scope="col">${esc(t('qc.row'))}</th>${COLS.map(c => `<th scope="col">${esc(t('qc.' + c))}</th>`).join('')}<th scope="col">${esc(t('qc.check'))}</th></tr></thead><tbody>${dq.map((r, i) => `<tr><td>${i + 2}</td>${COLS.map(c => `<td><input data-r="${i}" data-c="${c}" value="${esc(r[c])}" class="${res[i].bad.has(c) ? 'bad' : ''}" aria-label="${esc(`${t('qc.' + c)}, ${t('rowN')(i + 2)}`)}" autocomplete="off" spellcheck="false"></td>`).join('')}<td data-k="${i}">${flagCell(res[i])}</td></tr>`).join('')}</tbody></table></div><div class="dq-sum" aria-live="polite">${dqSummary(res)}</div>`;
  }
  function dqUpdate() {
    const res = dqCheck();
    $$('input[data-r]', box).forEach(inp => inp.classList.toggle('bad', res[+inp.dataset.r].bad.has(inp.dataset.c)));
    $$('[data-k]', box).forEach(td => { td.innerHTML = flagCell(res[+td.dataset.k]); });
    const s = $('.dq-sum', box); if (s) s.innerHTML = dqSummary(res);
  }

  function tiles() {
    const c = {}; tasks.forEach(x => { c[x.st] = (c[x.st] || 0) + 1; });
    const el = $('#ddTiles', box);
    el.innerHTML = ST.map(s => `<button type="button" class="dd-tile s-${s}" data-st="${s}" aria-pressed="${ui.filter.has(s)}"><span>${esc(t('st.' + s))}</span><b>${c[s] || 0}</b></button>`).join('');
    el.classList.toggle('filtering', ui.filter.size > 0);
  }
  function tabs() {
    $$('[data-tab]', box).forEach(b => { const on = b.dataset.tab === ui.tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    $('#ddPanel', box).setAttribute('aria-labelledby', 'ddt-' + ui.tab);
  }
  function panel() { $('#ddPanel', box).innerHTML = ({ agenda, team, delivery, quality })[ui.tab](); }
  function sync() {
    const left = Math.max(0, ui.next - Date.now());
    const at = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date(ui.readAt));
    $('#ddSync', box).dataset.state = ui.reading ? 'reading' : 'ok';
    $('#ddSyncText', box).textContent = ui.reading ? t('reading') : t('live')(at, `${Math.floor(left / 6e4)}:${pad(Math.floor((left % 6e4) / 1000))}`);
  }
  function render() { tiles(); tabs(); panel(); sync(); }
  function refresh() {
    if (ui.reading) return;
    const btn = $('#ddRefresh', box);
    ui.reading = true; btn.disabled = true; sync();
    setTimeout(() => {
      const h = todayN(), doing = tasks.filter(x => x.st === 'doing'); let changed = 0;
      if (doing.length) { const x = doing[Math.floor(Math.random() * doing.length)]; x.st = 'done'; x.end = Math.max(x.start, h); changed = 1; }
      tasks.push({ id: ++seq, start: h, end: null, st: 'todo', agent: Math.floor(Math.random() * AGENTS.length), prod: PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)], act: ACTS[Math.floor(Math.random() * ACTS.length)], urg: 'high' });
      ui.reading = false; ui.readAt = Date.now(); ui.next = ui.readAt + 3e5; btn.disabled = false;
      const p = parts(h); ui.month = { y: p.y, m: p.m }; ui.sel = h;
      render(); toast(t('updated')(1, changed));
    }, reduce.matches ? 60 : 800);
  }

  box.addEventListener('click', e => {
    const tg = e.target;
    const tile = tg.closest('[data-st]');
    if (tile) {
      const s = tile.dataset.st;
      if (ui.filter.has(s)) ui.filter.delete(s); else ui.filter.add(s);
      ui.tab = 'agenda'; render();
      const again = box.querySelector(`[data-st="${s}"]`); if (again) again.focus({ preventScroll: true });
      return;
    }
    const tab = tg.closest('[data-tab]');
    if (tab) { ui.tab = tab.dataset.tab; render(); return; }
    const mo = tg.closest('[data-mo]');
    if (mo) {
      const d = +mo.dataset.mo;
      if (!d) { const h = todayN(), p = parts(h); ui.month = { y: p.y, m: p.m }; ui.sel = h; }
      else { let { y, m } = ui.month; m += d; if (m > 12) { m = 1; y++; } else if (m < 1) { m = 12; y--; } ui.month = { y, m }; }
      panel(); const again = box.querySelector(`[data-mo="${d}"]`); if (again) again.focus({ preventScroll: true });
      return;
    }
    const day = tg.closest('[data-day]');
    if (day) { ui.sel = +day.dataset.day; panel(); const again = box.querySelector(`[data-day="${ui.sel}"]`); if (again) again.focus({ preventScroll: true }); return; }
    if (tg.closest('#ddRefresh')) refresh();
  });
  box.addEventListener('input', e => {
    const i = e.target.closest('input[data-r]'); if (!i) return;
    dq[+i.dataset.r][i.dataset.c] = i.value; dqDirty = true; dqUpdate();
  });
  $('.dd-tabs', box).addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const order = ['agenda', 'team', 'delivery', 'quality'], i = order.indexOf(ui.tab);
    ui.tab = order[e.key === 'Home' ? 0 : e.key === 'End' ? 3 : (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4];
    render(); $(`[data-tab="${ui.tab}"]`, box).focus();
  });
  setInterval(() => {
    if (document.hidden) return;
    if (!ui.reading && Date.now() >= ui.next) { ui.readAt = Date.now(); ui.next = ui.readAt + 3e5; }
    sync();
  }, 1000);

  gen();
  const p0 = parts(todayN()); ui.month = { y: p0.y, m: p0.m }; ui.sel = todayN();
  return { render() { if (!dqDirty) dqInit(); render(); } };
})();

/* ===================== DEMO 2: runbook de lançamento (simulação) ===================== */
const Run = (() => {
  const box = $('#demoRun');
  if (!box) return { relabel() {} };
  const STEPS = [['A1'], ['A2', 'domain'], ['A3', 'check'], ['A4'], ['B1'], ['B2'], ['B3'], ['B4'], ['C1', 'check'], ['C2'], ['C3'], ['C4'], ['D1'], ['D2'], ['D3']].map(([id, kind]) => ({ id, kind, ph: id[0] }));
  const list = $('#rbSteps', box), term = $('#rbTerm', box), runBtn = $('#rbRun', box), okBtn = $('#rbConfirm', box), input = $('#rbName', box);
  let token = 0, running = false, waiting = null, status = {};
  const sleep = ms => new Promise(r => setTimeout(r, reduce.matches ? 0 : ms));

  function draw() {
    let html = '', ph = '';
    for (const s of STEPS) {
      if (s.ph !== ph) { ph = s.ph; html += `<li class="rb-phase">${esc(t('rbp.' + ph))}</li>`; }
      const st = status[s.id] || '', ico = { ok: '✓', fail: '✕', wait: '‖' }[st] || (s.kind === 'check' ? '!' : '');
      html += `<li class="rb-step${st ? ' ' + st : ''}${s.kind === 'check' ? ' check' : ''}"><span class="rb-ico" aria-hidden="true">${ico}</span><span><span class="rb-id">${s.id}</span>${esc(t('rb.' + s.id))}</span></li>`;
    }
    list.innerHTML = html;
  }
  function intro() { term.innerHTML = `<p class="t-dim">${esc(t('rbIntro1'))}</p><p class="t-dim">${esc(t('rbIntro2'))}</p><p><span class="rb-caret"></span></p>`; }
  function line(html) { const p = document.createElement('p'); p.innerHTML = html; term.insertBefore(p, term.lastElementChild); term.scrollTop = term.scrollHeight; }
  function buttons() { runBtn.disabled = running; okBtn.disabled = !waiting; okBtn.classList.toggle('is-waiting', !!waiting); }
  function release(v) { if (waiting) { const w = waiting; waiting = null; w(v); } }
  function reset() { token++; release(false); running = false; status = {}; draw(); intro(); buttons(); }

  async function run() {
    if (running) return;
    const my = ++token, alive = () => my === token;
    running = true; status = {}; draw(); intro(); buttons();
    const name = (input.value.trim() || 'Kestrel Calm').slice(0, 28);
    const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '') || 'kestrelcalm';
    const sku = `${(name.match(/[A-Za-z0-9]+/g) || ['P']).map(w => w[0]).join('').toUpperCase().slice(0, 3)}-${100 + (hash(slug) % 900)}`;
    const c = { name, domain: '', sku };
    line(`<span class="t-cmd">$ runbook launch --product "${esc(name)}"</span>`);
    await sleep(300);
    for (const s of STEPS) {
      if (!alive()) return;
      status[s.id] = 'run'; draw();
      await sleep(380);
      if (!alive()) return;
      if (s.kind === 'domain') {
        for (const [i, pre] of ['', 'my', 'the', 'for'].entries()) {
          const d = `${pre}${slug}.com`;
          const free = i === 0 ? hash(d) % 4 === 0 : i < 3 ? hash(d) % 5 >= 2 : hash(slug) % 7 !== 0;
          line(`<span class="t-id">[A2]</span> ${esc(d)} <span class="t-dim">…</span> <span class="${free ? 't-ok' : 't-bad'}">${esc(t(free ? 'rbFree' : 'rbTaken'))}</span>`);
          await sleep(320);
          if (!alive()) return;
          if (free) { c.domain = d; break; }
        }
        if (!c.domain) {
          status[s.id] = 'fail'; draw();
          line(`<span class="t-bad">✕ ${esc(t('rbNoDomain'))}</span>`); line(`<span class="t-dim">${esc(t('rbEscalated'))}</span>`);
          running = false; buttons(); return;
        }
        status[s.id] = 'ok'; draw(); continue;
      }
      if (s.kind === 'check') {
        status[s.id] = 'wait'; draw();
        line(`<span class="t-wait">‖ [${s.id}] ${esc(t('rbl.' + s.id)(c))}</span>`);
        line(`<span class="t-dim">${esc(t('rbWait'))}</span>`);
        const ok = await new Promise(res => { waiting = res; buttons(); okBtn.focus({ preventScroll: true }); });
        buttons();
        if (!alive() || !ok) return;
        line(`<span class="t-ok">✓ [${s.id}] ${esc(t('rbConfirmed'))}</span>`);
        status[s.id] = 'ok'; draw(); continue;
      }
      line(`<span class="t-id">[${s.id}]</span> ${esc(t('rbl.' + s.id)(c))} <span class="t-ok">✓</span>`);
      status[s.id] = 'ok'; draw();
    }
    line(`<span class="t-ok">✓ ${esc(t('rbClosed')(STEPS.length))}</span>`);
    running = false; buttons(); toast(t('rbToast'));
  }

  runBtn.addEventListener('click', run);
  okBtn.addEventListener('click', () => release(true));
  $('#rbReset', box).addEventListener('click', reset);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
  draw(); intro(); buttons();
  return { relabel() { draw(); if (!running && !Object.keys(status).length) intro(); } };
})();

/* ===================== DEMO 3: manual (conteúdo ilustrativo) ===================== */
const Manual = (() => {
  const box = $('#demoManual');
  if (!box) return { render() {} };
  const wrap = $('.mn', box), content = $('.mn-content', box), search = $('#mnSearch', box);
  const G = MANUAL.gloss, CH = MANUAL.chapters;
  const L2 = p => p[lang === 'pt' ? 1 : 0];
  const done = new Set();
  let ch = CH[0].id, q = '', open = false, flash = '';
  const term = k => { const g = G[k]; return g ? `<span class="term" tabindex="0" data-def="${esc(lang === 'pt' ? g[3] : g[2])}">${esc(lang === 'pt' ? g[1] : g[0])}</span>` : esc(k); };
  const rich = s => esc(s).replace(/\{(\w+)\}/g, (_, k) => term(k));
  const plain = s => s.replace(/\{(\w+)\}/g, (_, k) => (G[k] ? G[k][lang === 'pt' ? 1 : 0] : k));
  const count = c => c.s.filter((_, i) => done.has(`${c.id}-${i}`)).length;
  const mark = (txt, s) => { const i = txt.toLowerCase().indexOf(s.toLowerCase()); return i < 0 ? esc(txt) : `${esc(txt.slice(0, i))}<mark>${esc(txt.slice(i, i + s.length))}</mark>${esc(txt.slice(i + s.length))}`; };

  function toc() {
    const items = CH.map(c => `<li><button type="button" data-ch="${c.id}" aria-current="${!q && ch === c.id}"><span>${esc(L2(c.t))}</span><small>${count(c)}/${c.s.length}</small></button></li>`);
    items.push(`<li><button type="button" data-ch="gloss" aria-current="${!q && ch === 'gloss'}"><span>${esc(t('mnGloss'))}</span><small>${Object.keys(G).length}</small></button></li>`);
    $('#mnToc', box).innerHTML = items.join('');
  }
  function main() {
    const el = $('#mnMain', box);
    if (q) {
      const hits = [];
      CH.forEach(c => c.s.forEach((s, i) => { const txt = plain(L2(s)); if (norm(txt).includes(norm(q))) hits.push({ c, i, txt }); }));
      el.innerHTML = `<p class="mn-crumb">${esc(t('mnResults')(hits.length, q))}</p>${hits.length ? `<ul class="mn-hits" role="list">${hits.map(h => `<li><button type="button" data-go="${h.c.id}-${h.i}"><small>${esc(L2(h.c.t))} · ${pad(h.i + 1)}</small><span>${mark(h.txt, q)}</span></button></li>`).join('')}</ul>` : `<p class="dd-empty">${esc(t('mnNone'))}</p>`}`;
      return;
    }
    if (ch === 'gloss') {
      el.innerHTML = `<p class="mn-crumb">Manual GEX / ${esc(t('mnGloss'))}</p><h4>${esc(t('mnGloss'))}</h4><dl class="mn-gloss">${Object.values(G).map(g => `<div><dt>${esc(lang === 'pt' ? g[1] : g[0])}</dt><dd>${esc(lang === 'pt' ? g[3] : g[2])}</dd></div>`).join('')}</dl>`;
      return;
    }
    const c = CH.find(x => x.id === ch) || CH[0], d = count(c), n = c.s.length;
    el.innerHTML = `<p class="mn-crumb">Manual GEX / ${esc(L2(c.t))}</p><h4>${esc(L2(c.t))}</h4><div class="mn-prog" aria-hidden="true"><span style="width:${Math.round(d / n * 100)}%"></span></div><p class="mn-prog-t">${esc(t('mnProg')(d, n))}</p><ol class="mn-steps" role="list">${c.s.map((s, i) => { const id = `${c.id}-${i}`; return `<li class="${flash === id ? 'flash' : ''}"><label><input type="checkbox" data-step="${id}"${done.has(id) ? ' checked' : ''}><span class="mn-n">${pad(i + 1)}</span><span>${rich(L2(s))}</span></label></li>`; }).join('')}</ol>${c.n ? `<p class="mn-call mn-${c.n[0]}"><b>${esc(t(c.n[0] === 'stop' ? 'mnStop' : 'mnTip'))}</b> ${esc(lang === 'pt' ? c.n[2] : c.n[1])}</p>` : ''}`;
  }
  function render() { wrap.classList.toggle('is-open', open); content.inert = !open; toc(); main(); }

  box.addEventListener('click', e => {
    const tg = e.target;
    if (tg.closest('.term')) { e.preventDefault(); return; }
    if (tg.closest('#mnOpen')) { open = true; render(); search.focus({ preventScroll: true }); return; }
    const c = tg.closest('[data-ch]');
    if (c) { ch = c.dataset.ch; q = ''; search.value = ''; render(); return; }
    const go = tg.closest('[data-go]');
    if (go) {
      const id = go.dataset.go; ch = id.split('-')[0]; q = ''; flash = id; search.value = ''; render();
      setTimeout(() => { flash = ''; }, 1600);
      return;
    }
    if (tg.closest('#mnReset')) { done.clear(); render(); }
  });
  box.addEventListener('change', e => {
    const cb = e.target.closest('input[data-step]'); if (!cb) return;
    const id = cb.dataset.step;
    if (cb.checked) done.add(id); else done.delete(id);
    render();
    const again = box.querySelector(`[data-step="${id}"]`); if (again) again.focus({ preventScroll: true });
  });
  search.addEventListener('input', () => { q = search.value.trim(); toc(); main(); });
  return { render };
})();

