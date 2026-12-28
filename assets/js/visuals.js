/* Navigation visuals, project tabs and interactive badge. */
/* ============ letras giratórias em 3D (painel de partidas e objetivo) ============
   delay: número = quadros de espera antes de girar; -1 = aparece direto; 'blank' = placas vazias */
const Flap = (() => {
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const live = new Set();
  let timer = null;
  const put = (tile, ch) => { tile.textContent = ch; tile.dataset.f = tile.dataset.f === 'a' ? 'b' : 'a'; };
  function tick() {
    for (const c of live) {
      if (c.w > 0) { c.w--; continue; }
      if (c.n > 0) { c.n--; put(c.tile, CH[Math.floor(Math.random() * CH.length)]); continue; }
      put(c.tile, c.ch); live.delete(c);
    }
    if (!live.size) { clearInterval(timer); timer = null; }
  }
  function render(el, text, delay) {
    for (const c of live) if (c.root === el) live.delete(c);
    const words = String(text).toUpperCase().split(/\s+/).filter(Boolean);
    el.innerHTML = words.map(w => `<span class="fw">${'<span class="ft"></span>'.repeat([...w].length)}</span>`).join('');
    const chars = [...words.join('')], tiles = $$('.ft', el);
    tiles.forEach((tile, k) => {
      if (delay === 'blank') return;
      if (typeof delay !== 'number' || delay < 0 || reduce.matches) { tile.textContent = chars[k]; return; }
      live.add({ root: el, tile, ch: chars[k], w: delay + Math.floor(k / 2), n: 3 + Math.floor(Math.random() * 7) });
    });
    if (live.size && !timer) timer = setInterval(tick, 50);
  }
  return { render };
})();

/* ===================== painel de partidas ===================== */
const Board = (() => {
  const list = $('#board');
  if (!list) return { render() {} };
  function render(mode) {
    list.innerHTML = t('board').map(r => {
      const st = t('bs.' + r[4]);
      return `<li><a class="board-row" href="${r[0]}" aria-label="${esc(`${r[1]} · ${r[2]} · ${r[3]} · ${st}`)}"><span class="flap b-year" data-t="${esc(r[1])}"></span><span class="flap b-dest" data-t="${esc(r[2])}"></span><span class="b-info" aria-hidden="true">${esc(r[3])}</span><span class="flap b-st st-${r[4]}" data-t="${esc(st)}"></span></a></li>`;
    }).join('');
    $$('.flap', list).forEach((f, k) => Flap.render(f, f.dataset.t, mode === 'flip' ? Math.floor(k / 3) * 3 : mode === 'blank' ? 'blank' : -1));
  }
  return { render };
})();

/* ===================== crachá pendurado no cordão (física) =====================
   Cordão = corrente de pontos (integração de Verlet); crachá = segmento rígido no fim.
   Arraste para puxar, solte para balançar; clique sem arrastar para virar.          */
const Lanyard = (() => {
  const stage = $('#lny'), hero = $('#hero');
  if (!stage || !hero) return { label() {}, drop() {} };
  const card = $('#idc', stage), band = $('#lnyBand', stage), edge = $('#lnyEdge', stage);
  const btn = $('#idcFlip'), hint = $('#lnyHint');
  const front = $('.idc-front', card), back = $('.idc-back', card), img = $('#photo', card);
  const N = 12, ITER = 10, DT = 1 / 60, G = 9000, DAMP = .992, DROP = 1.05;
  let P = [], ax = 0, ay = 0, seg = 10, R = 0, W = 0, H = 0, restY = 40, wide = true;
  let live = false, running = false, last = 0, acc = 0, calm = 0, seen = true, pending = false, hinted = false, stale = false;
  let flipped = false, psi = 0, psiV = 0, drag = null, dropT = -1, dropFrom = 0, dropX = 0;
  const pt = (x, y, w) => ({ x, y, px: x, py: y, w });
  const out3 = k => 1 - Math.pow(1 - k, 3);
  const easeBack = k => { const c = 1.15; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

  function measure() {
    const s = stage.getBoundingClientRect(), h = hero.getBoundingClientRect();
    W = card.offsetWidth; H = card.offsetHeight;
    restY = 2.5 * (parseFloat(getComputedStyle(root).fontSize) || 16);
    wide = s.left > h.left + h.width * .4;
    ax = s.width / 2;
    ay = wide ? (h.top - s.top) - 260 : -36;
    R = restY - ay; seg = R / N;
  }
  function remeasure() { stale = false; measure(); P[0].x = ax; P[0].y = ay; }
  function pose(dx, dy) {
    P = [];
    for (let i = 0; i <= N; i++) P.push(pt(ax + dx, ay + dy + i * seg, i ? 1 : 0));
    P[N].w = .3;
    P.push(pt(ax + dx, ay + dy + R + H, .3));
  }
  function link(a, b, len) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, w = a.w + b.w;
    if (!w) return;
    const f = (d - len) / (d * w);
    a.x += dx * f * a.w; a.y += dy * f * a.w;
    b.x -= dx * f * b.w; b.y -= dy * f * b.w;
  }
  function hold() {
    const A = P[N], B = P[N + 1], s = drag.s;
    const px = A.x + (B.x - A.x) * s, py = A.y + (B.y - A.y) * s;
    const dx = drag.tx - px, dy = drag.ty - py, q = (1 - s) * (1 - s) + s * s;
    A.x += dx * (1 - s) / q; A.y += dy * (1 - s) / q;
    B.x += dx * s / q; B.y += dy * s / q;
  }
  function twist() {
    const A = P[N], B = P[N + 1], vx = ((A.x - A.px) + (B.x - B.px)) / 2 / DT;
    psiV += (-(psi - (flipped ? 180 : 0)) * 70 - psiV * 9) * DT + vx * .012;
    psiV = Math.max(-900, Math.min(900, psiV));
    psi += psiV * DT;
  }
  function step() {
    const a = P[0];
    if (dropT >= 0) {
      dropT = Math.min(DROP, dropT + DT);
      const k = dropT / DROP;
      a.x = ax + dropX * (1 - out3(k)); a.y = ay - dropFrom * (1 - easeBack(k));
      if (dropT >= DROP) { dropT = -1; a.x = ax; a.y = ay; if (stale) remeasure(); }
    }
    const g = G * DT * DT;
    for (let i = 1; i < P.length; i++) {
      const p = P[i], vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g;
    }
    for (let k = 0; k < ITER; k++) {
      for (let i = 0; i < N; i++) link(P[i], P[i + 1], seg);
      link(P[N], P[N + 1], H);
      if (drag) hold();
    }
    twist();
  }
  function draw() {
    if (!P.length) return;
    const A = P[N], B = P[N + 1], deg = -Math.atan2(B.x - A.x, B.y - A.y) * 57.29578;
    card.style.transform = `translate3d(${(A.x - W / 2).toFixed(2)}px, ${A.y.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) perspective(900px) rotateY(${psi.toFixed(2)}deg)`;
    card.style.setProperty('--sh', (deg / 40 + Math.sin(psi * Math.PI / 180)).toFixed(3));
    let d = `M${P[0].x.toFixed(1)} ${P[0].y.toFixed(1)}`;
    for (let i = 1; i < N; i++) {
      const p = P[i], q = P[i + 1];
      d += ` Q${p.x.toFixed(1)} ${p.y.toFixed(1)} ${((p.x + q.x) / 2).toFixed(1)} ${((p.y + q.y) / 2).toFixed(1)}`;
    }
    d += ` L${A.x.toFixed(1)} ${A.y.toFixed(1)}`;
    band.setAttribute('d', d); edge.setAttribute('d', d);
  }
  function frame(now) {
    if (!running) return;
    acc += Math.min(.05, (now - last) / 1000); last = now;
    let n = 0;
    while (acc >= DT && n < 4) { step(); acc -= DT; n++; }
    if (n === 4) acc = 0;
    draw();
    const A = P[N], B = P[N + 1], target = flipped ? 180 : 0;
    const m = Math.abs(A.x - A.px) + Math.abs(A.y - A.py) + Math.abs(B.x - B.px) + Math.abs(B.y - B.py) + Math.abs(psiV) * .004 + Math.abs(psi - target) * .01;
    calm = m < .04 && !drag && dropT < 0 ? calm + 1 : 0;
    if (calm > 40) { running = false; psi = target; psiV = 0; draw(); return; }
    if (!seen || document.hidden) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() {
    calm = 0;
    if (!live || reduce.matches || running) return;
    running = true; last = performance.now(); acc = 0;
    requestAnimationFrame(frame);
  }
  function label() { btn.textContent = t(flipped ? 'badgeBack' : 'badgeFlip'); hint.textContent = t('lnyHint'); }
  function setFlip(f) {
    flipped = f;
    btn.setAttribute('aria-pressed', String(f));
    front.inert = f; back.inert = !f;
    front.setAttribute('aria-hidden', String(f)); back.setAttribute('aria-hidden', String(!f));
    label();
    if (live && reduce.matches) { psi = f ? 180 : 0; draw(); }
    if (!live) card.style.transform = f ? 'rotateY(180deg)' : '';
    wake();
  }
  const showHint = () => { if (!hinted) hint.classList.add('is-on'); };
  const hideHint = () => { hinted = true; hint.classList.remove('is-on'); };
  function go() {
    live = true;
    stage.classList.add('is-live'); stage.classList.remove('is-wait');
    draw(); wake();
    setTimeout(showHint, 2400);
  }
  function drop() {
    try {
      measure();
      if (reduce.matches) { pose(0, 0); psi = flipped ? 180 : 0; go(); return; }
      const s = stage.getBoundingClientRect(), h = hero.getBoundingClientRect();
      if (!wide && (s.top > innerHeight || s.bottom < 0)) { pending = true; return; }
      dropFrom = wide ? restY + H - (h.top - s.top) + 80 : 220;
      dropX = wide ? 46 : 24;
      pose(dropX, -dropFrom); dropT = 0;
      go();
    } catch (e) {
      live = false; stage.classList.remove('is-wait', 'is-live'); card.style.transform = '';
    }
  }

  card.addEventListener('pointerdown', e => {
    if (!live || reduce.matches || e.button > 0) return;
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const A = P[N], B = P[N + 1], vx = B.x - A.x, vy = B.y - A.y;
    const s = Math.max(0, Math.min(1, ((x - A.x) * vx + (y - A.y) * vy) / (vx * vx + vy * vy || 1)));
    const gx = A.x + vx * s, gy = A.y + vy * s;
    drag = { id: e.pointerId, s, ox: x - gx, oy: y - gy, tx: gx, ty: gy, x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: false };
    try { card.setPointerCapture(e.pointerId); } catch (_) {}
    stage.classList.add('is-drag'); wake();
  });
  card.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const r = stage.getBoundingClientRect();
    let tx = e.clientX - r.left - drag.ox, ty = e.clientY - r.top - drag.oy;
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) drag.moved = true;
    const dx = tx - P[0].x, dy = ty - P[0].y, d = Math.hypot(dx, dy), max = R * 1.2 + drag.s * H;
    if (d > max) { tx = P[0].x + dx / d * max; ty = P[0].y + dy / d * max; }
    drag.tx = tx; drag.ty = ty; wake();
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = e.type === 'pointerup' && !drag.moved && performance.now() - drag.t0 < 450;
    drag = null; stage.classList.remove('is-drag');
    if (stale) remeasure();
    if (tap) setFlip(!flipped); else hideHint();
    wake();
  };
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', end);
  card.addEventListener('lostpointercapture', end);
  card.addEventListener('click', () => { if (!live || reduce.matches) setFlip(!flipped); });
  card.addEventListener('dragstart', e => e.preventDefault());
  btn.addEventListener('click', () => { setFlip(!flipped); if (live && !reduce.matches) { P[N + 1].px -= 5; wake(); } });
  if (img) { const fail = () => img.remove(); if (img.complete && img.naturalWidth === 0) fail(); else img.addEventListener('error', fail); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => {
      seen = es[es.length - 1].isIntersecting;
      if (seen && pending) { pending = false; drop(); } else if (seen) wake();
    }).observe(stage);
  }
  if ('ResizeObserver' in window) {
    let w0 = 0;
    new ResizeObserver(() => {
      const w = stage.offsetWidth;
      if (w === w0) return; w0 = w;
      if (!live) return;
      if (drag || dropT >= 0) { stale = true; return; }
      measure(); pose(0, 0); draw(); wake();
    }).observe(stage);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  stage.classList.add('is-wait');
  setFlip(false);
  return { label, drop };
})();

/* ===================== objetivo (destinos girando) ===================== */
const Goal = (() => {
  const el = $('#goalFlap');
  if (!el) return { restart() {} };
  let i = 0, timer = null, visible = false;
  const words = () => t('goalWords');
  const show = anim => Flap.render(el, words()[i % words().length], anim ? 0 : -1);
  function loop() {
    clearInterval(timer); timer = null;
    if (visible && !reduce.matches) timer = setInterval(() => { i++; show(true); }, 3600);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const v = entries[entries.length - 1].isIntersecting;
      if (v && !visible) show(true);
      visible = v; loop();
    }, { threshold: .4 }).observe(el);
  }
  return { restart() { i = 0; show(false); loop(); } };
})();

/* ===================== abas dos projetos ===================== */
const Projects = (() => {
  const tabs = $$('.pj-tab');
  function select(id, focus) {
    tabs.forEach(b => {
      const on = b.dataset.pj === id;
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $$('.project').forEach(p => { p.hidden = p.id !== `pj-${id}`; });
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(b.dataset.pj));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].dataset.pj, true);
    });
  });
  return { select };
})();

/* ===================== cartões com inclinação 3D e brilho ===================== */
(() => {
  if (reduce.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('.tilt').forEach(el => {
    const max = +el.dataset.tilt || 8, glare = document.createElement('span');
    glare.className = 'glare'; glare.setAttribute('aria-hidden', 'true'); el.appendChild(glare);
    el.addEventListener('pointerenter', () => el.classList.add('is-tilting'));
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      const rx = -y * max, ry = x * max, a = Math.hypot(rx, ry);
      el.style.rotate = a > .05 ? `${rx.toFixed(3)} ${ry.toFixed(3)} 0 ${a.toFixed(2)}deg` : '';
      el.style.translate = '0 0 16px';
      el.style.setProperty('--gx', `${((x + .5) * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${((y + .5) * 100).toFixed(1)}%`);
    });
    el.addEventListener('pointerleave', () => { el.classList.remove('is-tilting'); el.style.rotate = ''; el.style.translate = ''; });
  });
})();


/* Fictional inventory only. */
document.getElementById('skuPrefix')?.addEventListener('change', event => {
  const prefix = event.currentTarget.value;
  document.querySelectorAll('#skuResult span').forEach((row, i) => {
    const suffix = ['01', '06'][i];
    row.textContent = 'DEMO-' + suffix + ' → ' + prefix + '-' + suffix;
  });
});
