/* ==========================================================================
   Bombay Kulfi Ice Creams — Xmas snow
   - Falling snow in three depth layers
   - Snow settles on the top edge of buttons and the map, and banks up along
     the bottom of every section
   - Mouse (or finger) pushes settled snow aside
   - Fast scroll shakes snow loose; clicking a button knocks its snow off
   - Fewer flakes on phones; on/off toggle; off by default for reduced motion
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- What snow settles on ---------- */
  const BOX_SELECTORS  = '.btn, .locator-map';
  // Headings no longer collect snow (client request 2026-12-01); buttons and the map still do.
  const WORD_SELECTORS = '';
  // Snowbanks along the bottom of every section = the top edge of the section after it
  const BANK_SELECTORS = 'body > section + section, body > section + footer';

  const STORAGE_KEY = 'bk-snow';
  const isTouch  = window.matchMedia('(hover: none)').matches;
  const isSmall  = window.matchMedia('(max-width: 768px)').matches;
  const FLAKES   = isTouch || isSmall ? 65 : 140;
  const DPR      = Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2);
  const CELL     = 3;          // px per heightmap column
  const REPOSE   = 1.6;        // max height step between columns before snow slides
  const MAX_PUFFS = 450;

  /* ---------- Toggle button ---------- */
  const toggle = document.createElement('button');
  toggle.className = 'snow-toggle';
  toggle.type = 'button';
  toggle.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
    '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/>' +
    '<path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>' +
    '<path d="M3.6 10.4L6.8 9.5 5.9 6.3M20.4 13.6l-3.2.9.9 3.2M3.6 13.6l3.2.9-.9 3.2M20.4 10.4l-3.2-.9.9-3.2"/>' +
    '</svg><span class="snow-toggle-slash" aria-hidden="true"></span>';
  document.body.appendChild(toggle);

  /* ---------- Canvas ---------- */
  const canvas = document.createElement('canvas');
  canvas.className = 'snow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width  = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  /* ---------- Flake sprite (white with a cool edge so it reads on cream) ---------- */
  const SPRITE = 64;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = SPRITE;
  (function () {
    const s = sprite.getContext('2d');
    const g = s.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
    g.addColorStop(0,    'rgba(255,255,255,1)');
    g.addColorStop(0.5,  'rgba(255,255,255,0.95)');
    g.addColorStop(0.72, 'rgba(170,195,215,0.85)');
    g.addColorStop(1,    'rgba(130,160,185,0)');
    s.fillStyle = g;
    s.beginPath();
    s.arc(SPRITE / 2, SPRITE / 2, SPRITE / 2, 0, Math.PI * 2);
    s.fill();
  })();

  /* ---------- Falling flakes ---------- */
  const LAYERS = [
    { r: [1.0, 1.7], v: [22, 34], a: 0.55, lands: false },
    { r: [1.8, 2.7], v: [38, 56], a: 0.8,  lands: true  },
    { r: [2.8, 4.0], v: [60, 82], a: 0.95, lands: true  },
  ];
  const rand = (a, b) => a + Math.random() * (b - a);
  const flakes = [];

  function spawnFlake(f, anywhere) {
    const L = LAYERS[f.layer];
    f.r = rand(L.r[0], L.r[1]);
    f.v = rand(L.v[0], L.v[1]);
    f.a = L.a;
    f.x = rand(-20, W + 20);
    f.y = anywhere ? rand(-H * 0.1, H) : rand(-40, -8);
    f.phase = rand(0, Math.PI * 2);
    f.sway = rand(8, 26);
    f.freq = rand(0.4, 1.1);
    f.prevY = f.y;
  }
  function makeFlakes() {
    flakes.length = 0;
    for (let i = 0; i < FLAKES; i++) {
      const layer = i % 10 < 4 ? 0 : i % 10 < 8 ? 1 : 2;
      const f = { layer };
      spawnFlake(f, true);
      flakes.push(f);
    }
  }

  /* ---------- Surfaces (where snow settles) ----------
     Each surface is tied to an element and an offset inside it, so it follows the
     element as the page scrolls. Box surfaces span the element's full top edge;
     word surfaces sit on the cap line of a single headline word. */
  const surfaces = [];
  const header = document.querySelector('.site-header');

  function makeSurface(el, kind, dx, dy, w, maxH, edge) {
    const cols = Math.max(2, Math.round(w / CELL));
    return {
      el, kind, dx, dy, w, maxH, edge,
      inHeader: header ? header.contains(el) : false,
      cols, h: new Float32Array(cols), cap: makeCap(cols, w, maxH, edge),
      x: 0, top: 0, visible: false, total: 0,
    };
  }
  function makeCap(cols, w, maxH, edge) {
    const cap = new Float32Array(cols);
    const cw = w / cols;
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * cw;
      const e = Math.min(x, w - x);
      cap[i] = maxH * Math.pow(Math.min(1, e / edge), 0.55);
    }
    return cap;
  }
  function resampleSurface(s, w) {
    const cols = Math.max(2, Math.round(w / CELL));
    if (cols !== s.cols) {
      const old = s.h, nh = new Float32Array(cols);
      for (let i = 0; i < cols; i++) nh[i] = old[Math.min(old.length - 1, Math.floor(i * old.length / cols))];
      s.h = nh;
      s.cols = cols;
    }
    s.w = w;
    s.cap = makeCap(s.cols, w, s.maxH, s.edge);
  }

  function collectSurfaces() {
    // Keep accumulated snow across rebuilds where the same element/word survives.
    const prev = new Map();
    surfaces.forEach((s) => prev.set(s.el.__snowKey + ':' + s.key, s));
    surfaces.length = 0;
    let uid = 0;

    document.querySelectorAll(BOX_SELECTORS).forEach((el) => {
      if (!el.__snowKey) el.__snowKey = 'e' + (++uid) + Math.random().toString(36).slice(2, 6);
      const r = el.getBoundingClientRect();
      if (r.width < 8) return;
      const isBtn = el.classList.contains('btn');
      const maxH = isBtn ? 17 : 20;
      const old = prev.get(el.__snowKey + ':box');
      let s;
      if (old) { s = old; resampleSurface(s, r.width); }
      else s = makeSurface(el, 'box', 0, 0, r.width, maxH, isBtn ? 11 : 16);
      s.key = 'box';
      s.isBtn = isBtn;
      surfaces.push(s);
    });

    document.querySelectorAll(BANK_SELECTORS).forEach((el) => {
      if (!el.__snowKey) el.__snowKey = 'e' + (++uid) + Math.random().toString(36).slice(2, 6);
      const r = el.getBoundingClientRect();
      if (r.width < 8) return;
      const old = prev.get(el.__snowKey + ':bank');
      let s;
      if (old) { s = old; resampleSurface(s, r.width); }
      else s = makeSurface(el, 'bank', 0, 0, r.width, 26, 60);
      s.key = 'bank';
      surfaces.push(s);
    });

    if (WORD_SELECTORS) document.querySelectorAll(WORD_SELECTORS).forEach((el) => {
      if (!el.__snowKey) el.__snowKey = 'e' + (++uid) + Math.random().toString(36).slice(2, 6);
      const er = el.getBoundingClientRect();
      if (er.width < 8) return;
      const fs = parseFloat(getComputedStyle(el).fontSize) || 32;
      const capOffset = fs * 0.28;                 // content-box top → cap height
      const maxH = Math.max(7, Math.min(15, fs * 0.28));
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let n, wi = 0;
      while ((n = walker.nextNode())) {
        const re = /\S+/g;
        let m;
        while ((m = re.exec(n.data))) {
          range.setStart(n, m.index);
          range.setEnd(n, m.index + m[0].length);
          const rects = range.getClientRects();
          for (let k = 0; k < rects.length; k++) {
            const r = rects[k];
            if (r.width < 6) continue;
            const key = 'w' + (wi++);
            const dx = r.left - er.left, dy = r.top - er.top + capOffset;
            const old = prev.get(el.__snowKey + ':' + key);
            let s;
            if (old && Math.abs(old.w - r.width) < 1) { s = old; s.dx = dx; s.dy = dy; }
            else s = makeSurface(el, 'word', dx, dy, r.width, maxH, 6);
            s.key = key;
            surfaces.push(s);
          }
        }
      }
    });
  }

  /* ---------- Snow physics on a surface ---------- */
  function deposit(s, x, amount) {
    const cw = s.w / s.cols;
    const c = (x - s.x) / cw;
    const spread = 2.2;
    for (let i = Math.floor(c - 6); i <= Math.ceil(c + 6); i++) {
      if (i < 0 || i >= s.cols) continue;
      const d = (i - c) / spread;
      s.h[i] = Math.min(s.cap[i], s.h[i] + amount * Math.exp(-d * d) / (spread * 1.77));
    }
  }
  function relax(s) {
    const h = s.h, cap = s.cap;
    let total = 0;
    for (let i = 0; i < s.cols - 1; i++) {
      const d = h[i] - h[i + 1];
      if (d > REPOSE) { const m = (d - REPOSE) * 0.25; h[i] -= m; h[i + 1] += m; }
      else if (d < -REPOSE) { const m = (-d - REPOSE) * 0.25; h[i] += m; h[i + 1] -= m; }
    }
    for (let i = 0; i < s.cols; i++) {
      if (h[i] > cap[i]) h[i] = cap[i];
      total += h[i];
    }
    s.total = total;
  }

  /* ---------- Puffs (loose snow knocked off) ---------- */
  const puffs = [];
  function puff(x, y, vx, vy, r) {
    if (puffs.length >= MAX_PUFFS) return;
    const life = rand(0.8, 1.5);
    puffs.push({ x, y, vx, vy, r: r || rand(1.2, 2.6), life, max: life });
  }

  /* ---------- Input ---------- */
  const pointer = { x: -999, y: -999, vx: 0, vy: 0, moved: false, t: 0, touch: false };
  function trackPointer(x, y, touch) {
    const now = performance.now();
    const dt = Math.max(8, now - pointer.t) / 1000;
    if (pointer.t && now - pointer.t < 200) {
      pointer.vx = pointer.vx * 0.5 + ((x - pointer.x) / dt) * 0.5;
      pointer.vy = pointer.vy * 0.5 + ((y - pointer.y) / dt) * 0.5;
    } else { pointer.vx = 0; pointer.vy = 0; }
    pointer.x = x; pointer.y = y; pointer.t = now;
    pointer.moved = true; pointer.touch = touch;
  }
  window.addEventListener('mousemove', (e) => trackPointer(e.clientX, e.clientY, false), { passive: true });
  window.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (t) { pointer.t = 0; trackPointer(t.clientX, t.clientY, true); } }, { passive: true });
  window.addEventListener('touchmove',  (e) => { const t = e.touches[0]; if (t) trackPointer(t.clientX, t.clientY, true); }, { passive: true });
  document.addEventListener('mouseleave', () => { pointer.x = pointer.y = -999; });

  // Clicking (or tapping) a button knocks all of its snow off.
  document.addEventListener('pointerdown', (e) => {
    if (!running) return;
    const btn = e.target.closest && e.target.closest('.btn');
    if (!btn) return;
    surfaces.forEach((s) => {
      if (s.el !== btn || !s.visible) return;
      const cw = s.w / s.cols;
      for (let i = 0; i < s.cols; i += 2) {
        const hh = s.h[i];
        if (hh > 0.6) {
          const n = Math.min(3, Math.ceil(hh / 3));
          for (let k = 0; k < n; k++) puff(s.x + i * cw, s.top - rand(0, hh), rand(-200, 200), rand(-360, -140));
        }
      }
      s.h.fill(0);
    });
  }, { passive: true });

  let lastScrollY = window.scrollY, scrollSpeed = 0;

  /* ---------- Frame loop ---------- */
  let running = false, raf = 0, last = 0, layoutTimer = 0, headerBottom = 0;

  function updateSurfaceRects() {
    headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    const rectCache = new Map();
    for (let i = 0; i < surfaces.length; i++) {
      const s = surfaces[i];
      let r = rectCache.get(s.el);
      if (!r) { r = s.el.getBoundingClientRect(); rectCache.set(s.el, r); }
      if ((s.kind === 'box' || s.kind === 'bank') && Math.abs(r.width - s.w) > 0.5 && r.width > 8) resampleSurface(s, r.width);
      s.x = r.left + s.dx;
      s.top = r.top + s.dy;
      s.visible = r.width > 0 && s.top > -40 && s.top < H + 20 && s.x < W && s.x + s.w > 0 &&
                  (s.inHeader || s.top > headerBottom - 2);
    }
  }

  function brush(dt) {
    if (!pointer.moved) return;
    pointer.moved = false;
    const speed = Math.hypot(pointer.vx, pointer.vy);
    const R = pointer.touch ? 36 : 28;
    const k = Math.min(0.85, 0.3 + speed / 1800);
    const dir = Math.abs(pointer.vx) > 40 ? Math.sign(pointer.vx) : 0;
    for (let si = 0; si < surfaces.length; si++) {
      const s = surfaces[si];
      if (!s.visible || s.total < 0.5) continue;
      if (pointer.x < s.x - R || pointer.x > s.x + s.w + R) continue;
      if (pointer.y < s.top - s.maxH - 26 || pointer.y > s.top + 30) continue;
      const cw = s.w / s.cols;
      const c0 = Math.max(0, Math.floor((pointer.x - R - s.x) / cw));
      const c1 = Math.min(s.cols - 1, Math.ceil((pointer.x + R - s.x) / cw));
      let removed = 0;
      for (let i = c0; i <= c1; i++) {
        const dx = (s.x + (i + 0.5) * cw - pointer.x) / R;
        if (dx * dx >= 1) continue;
        const take = s.h[i] * k * (1 - dx * dx);
        if (take <= 0.01) continue;
        s.h[i] -= take;
        removed += take;
        if (Math.random() < take * 0.35) {
          puff(s.x + (i + 0.5) * cw, s.top - s.h[i] - rand(0, 3),
               pointer.vx * 0.35 + rand(-70, 70) + (dx > 0 ? 50 : -50),
               pointer.vy * 0.25 - rand(90, 230));
        }
      }
      // Half of what was brushed off piles up just past the brush, in the push direction.
      const push = removed * 0.5;
      if (push > 0.05) {
        if (dir !== 0) deposit(s, pointer.x + dir * (R + 6), push);
        else { deposit(s, pointer.x - R - 6, push / 2); deposit(s, pointer.x + R + 6, push / 2); }
      }
    }
  }

  function shake(dt) {
    // Fast flick of the page shakes snow loose.
    const s0 = Math.min(1, Math.max(0, (scrollSpeed - 1800) / 4000));
    if (s0 <= 0) return;
    for (let si = 0; si < surfaces.length; si++) {
      const s = surfaces[si];
      if (!s.visible || s.total < 0.5) continue;
      const cw = s.w / s.cols;
      for (let i = 0; i < s.cols; i++) {
        const take = s.h[i] * 0.3 * s0;
        if (take < 0.02) continue;
        s.h[i] -= take;
        if (Math.random() < take * 0.5) puff(s.x + (i + 0.5) * cw, s.top - s.h[i], rand(-90, 90), rand(-160, 40));
      }
    }
  }

  function step(dt) {
    const t = performance.now() / 1000;
    const sy = window.scrollY;
    scrollSpeed = scrollSpeed * 0.6 + (Math.abs(sy - lastScrollY) / dt) * 0.4;
    lastScrollY = sy;

    updateSurfaceRects();
    brush(dt);
    shake(dt);

    // Flakes
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.prevY = f.y;
      f.y += f.v * dt;
      f.x += Math.sin(t * f.freq + f.phase) * f.sway * dt;
      if (f.y > H + 10 || f.x < -40 || f.x > W + 40) { spawnFlake(f, false); continue; }
      if (!LAYERS[f.layer].lands) continue;
      for (let si = 0; si < surfaces.length; si++) {
        const s = surfaces[si];
        if (!s.visible || f.x < s.x || f.x > s.x + s.w) continue;
        const ci = Math.min(s.cols - 1, Math.max(0, Math.floor((f.x - s.x) / (s.w / s.cols))));
        const surfY = s.top - s.h[ci];
        // Some flakes drift past, so lower headline lines and buttons below them still collect snow.
        if (f.prevY <= surfY && f.y >= surfY && Math.random() < (s.kind === 'word' ? 0.6 : 0.95)) {
          deposit(s, f.x, s.isBtn ? 9 + f.r * 4 : s.kind === 'bank' ? 5 + f.r * 2.5 : 7 + f.r * 3.5);
          spawnFlake(f, false);
          break;
        }
      }
    }

    for (let si = 0; si < surfaces.length; si++) if (surfaces[si].visible) relax(surfaces[si]);

    // Puffs
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > H + 20) { puffs.splice(i, 1); continue; }
      p.vy += 520 * dt;
      p.vx *= 1 - 1.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function drawSurface(s) {
    // Only draw where snow has real depth, so thin layers never read as a line.
    const cw = s.w / s.cols, h = s.h, base = s.top + 1.5, MIN = 1.4;
    const grad = ctx.createLinearGradient(0, base - s.maxH, 0, base);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, '#FBFDFF');
    grad.addColorStop(1, '#E4ECF3');
    ctx.fillStyle = grad;
    let i = 0;
    while (i < s.cols) {
      if (h[i] < MIN) { i++; continue; }
      let j = i;
      while (j + 1 < s.cols && h[j + 1] >= MIN) j++;
      const x0 = s.x + i * cw, x1 = s.x + (j + 1) * cw;
      ctx.beginPath();
      ctx.moveTo(x0 - cw * 0.5, base);
      let px = x0, py = base - (h[i] - MIN) * 0.6;
      ctx.quadraticCurveTo(x0 - cw * 0.5, py, px, py);
      for (let k = i; k <= j; k++) {
        const x = s.x + (k + 0.5) * cw, y = base - (h[k] - MIN) * 1.15;
        ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x; py = y;
      }
      ctx.quadraticCurveTo(x1 + cw * 0.5, py, x1 + cw * 0.5, base);
      ctx.closePath();
      ctx.fill();
      i = j + 1;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Flakes
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i], d = f.r * 2;
      ctx.globalAlpha = f.a;
      ctx.drawImage(sprite, f.x - f.r, f.y - f.r, d, d);
    }
    ctx.globalAlpha = 1;

    // Settled snow — content surfaces are clipped below the fixed header.
    ctx.save();
    ctx.shadowColor = 'rgba(50,75,100,0.28)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, headerBottom, W, H - headerBottom);
    ctx.clip();
    for (let i = 0; i < surfaces.length; i++) {
      const s = surfaces[i];
      if (s.visible && !s.inHeader && s.total > 0.3) drawSurface(s);
    }
    ctx.restore();
    for (let i = 0; i < surfaces.length; i++) {
      const s = surfaces[i];
      if (s.visible && s.inHeader && s.total > 0.3) drawSurface(s);
    }
    ctx.restore();

    // Puffs
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i], d = p.r * 2;
      ctx.globalAlpha = Math.min(1, p.life / p.max * 1.4);
      ctx.drawImage(sprite, p.x - p.r, p.y - p.r, d, d);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    canvas.style.display = '';
    resize();
    if (!flakes.length) makeFlakes();
    collectSurfaces();
    lastScrollY = window.scrollY;
    last = performance.now();
    raf = requestAnimationFrame(frame);
    layoutTimer = setInterval(collectSurfaces, 2500);
    setToggle(true);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    clearInterval(layoutTimer);
    ctx.clearRect(0, 0, W, H);
    canvas.style.display = 'none';
    puffs.length = 0;
    setToggle(false);
  }
  function setToggle(on) {
    toggle.setAttribute('aria-pressed', String(on));
    toggle.setAttribute('aria-label', on ? 'Turn snow off' : 'Turn snow on');
    toggle.title = on ? 'Turn snow off' : 'Turn snow on';
    toggle.classList.toggle('is-off', !on);
  }

  toggle.addEventListener('click', () => {
    const on = !running;
    try { localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off'); } catch (e) {}
    on ? start() : stop();
  });

  let resizeT = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (running) { resize(); collectSurfaces(); } }, 150);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (running) collectSurfaces(); });
  window.addEventListener('load', () => { if (running) collectSurfaces(); });

  /* ---------- Initial state ---------- */
  let pref = null;
  try { pref = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (pref === 'on' || (pref === null && !reduced)) start();
  else stop();
})();
