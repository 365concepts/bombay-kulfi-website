/* ============ Xmas: "Click to Celebrate" string lights ============
   Pressing any .js-celebrate button hangs colourful string lights around the
   edges of the screen: they flicker on for 2 s, stay lit for 3 s, then fade out.
   The lights never touch the middle of the page and never block clicks. */
(function () {
  const buttons = document.querySelectorAll('.js-celebrate');
  if (!buttons.length) return;

  const FLICKER_MS = 2000;  // bulbs sputter on
  const STEADY_MS  = 3000;  // fully lit
  const FADE_MS    = 700;   // fade out (matches .bk-lights transition)
  const COLOURS  = ['#FF3B3B', '#FFC531', '#3DDC84', '#3FA9F5', '#FF7AC6', '#FF8A1F', '#B77CFF'];
  const NS = 'http://www.w3.org/2000/svg';

  let layer = null;
  let hideTimer = null;
  let removeTimer = null;

  function el(name, attrs) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // One edge of lights: a scalloped wire from (x0,y0) to (x1,y1), sagging
  // towards the page (nx,ny = inward direction), with bulbs at each low point.
  function edge(svg, wires, bulbs, x0, y0, x1, y1, nx, ny, startIdx) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const spans = Math.max(2, Math.round(len / 92));     // hook to hook ≈ 92px
    const step = len / spans;
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    const SAG = 18;
    let d = 'M' + x0 + ' ' + y0;
    let idx = startIdx;
    for (let s = 0; s < spans; s++) {
      const ax = x0 + ux * step * s,       ay = y0 + uy * step * s;
      const bx = x0 + ux * step * (s + 1), by = y0 + uy * step * (s + 1);
      // control point pulled inward makes the droop
      const cx = (ax + bx) / 2 + nx * SAG * 2, cy = (ay + by) / 2 + ny * SAG * 2;
      d += ' Q' + cx + ' ' + cy + ' ' + bx + ' ' + by;
      // bulbs on the curve at t = .25, .5, .75
      [0.25, 0.5, 0.75].forEach((t) => {
        const px = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx;
        const py = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
        bulbs.push({ x: px, y: py, nx: nx, ny: ny, colour: COLOURS[idx % COLOURS.length] });
        idx++;
      });
    }
    wires.appendChild(el('path', { d: d }));
    return idx;
  }

  function build() {
    const W = window.innerWidth, H = window.innerHeight, I = 4;
    const svg = el('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    const defs = el('defs', {});
    const f = el('filter', { id: 'bk-glow', x: '-100%', y: '-100%', width: '300%', height: '300%' });
    f.appendChild(el('feGaussianBlur', { stdDeviation: '5' }));
    defs.appendChild(f);
    svg.appendChild(defs);

    const wires = el('g', { class: 'bk-wire' });
    const bulbs = [];
    let i = 0;
    i = edge(svg, wires, bulbs, I, I, W - I, I, 0, 1, i);             // top
    i = edge(svg, wires, bulbs, W - I, I, W - I, H - I, -1, 0, i);    // right
    i = edge(svg, wires, bulbs, W - I, H - I, I, H - I, 0, -1, i);    // bottom
    edge(svg, wires, bulbs, I, H - I, I, I, 1, 0, i);                 // left
    svg.appendChild(wires);

    const glows = el('g', { filter: 'url(#bk-glow)' });
    const lamps = el('g', {});
    bulbs.forEach((b, k) => {
      const angle = Math.atan2(b.ny, b.nx) * 180 / Math.PI - 90;   // bulb hangs inward
      const fk = 'bk-f' + ((k * 7) % 3);   // three flicker patterns, mixed along the string
      const glow = el('circle', { cx: b.x + b.nx * 11, cy: b.y + b.ny * 11, r: 11, fill: b.colour, class: 'bk-glow ' + fk });
      glows.appendChild(glow);
      const g = el('g', { transform: 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + angle.toFixed(1) + ')' });
      g.appendChild(el('rect', { x: -3, y: -1, width: 6, height: 6, rx: 1.2, class: 'bk-cap' }));
      const bulb = el('path', { d: 'M0 4 C5 4 6.5 11 6.5 14 C6.5 19 3.5 21.5 0 21.5 C-3.5 21.5 -6.5 19 -6.5 14 C-6.5 11 -5 4 0 4Z', fill: b.colour, class: 'bk-bulb ' + fk });
      g.appendChild(bulb);
      g.appendChild(el('ellipse', { cx: -2.2, cy: 11, rx: 1.6, ry: 3.2, class: 'bk-shine' }));
      lamps.appendChild(g);
    });
    svg.appendChild(glows);
    svg.appendChild(lamps);

    const wrap = document.createElement('div');
    wrap.className = 'bk-lights';
    wrap.appendChild(svg);
    return wrap;
  }

  function celebrate() {
    clearTimeout(hideTimer);
    clearTimeout(removeTimer);
    if (layer) layer.remove();
    layer = build();
    document.body.appendChild(layer);
    layer.classList.add('is-on');            // on at once; the bulbs' flicker does the switching-on
    hideTimer = setTimeout(() => layer && layer.classList.remove('is-on'), FLICKER_MS + STEADY_MS);
    removeTimer = setTimeout(() => { if (layer) { layer.remove(); layer = null; } }, FLICKER_MS + STEADY_MS + FADE_MS);
  }

  buttons.forEach((b) => b.addEventListener('click', celebrate));
  window.addEventListener('resize', () => {
    if (!layer) return;
    const on = layer.classList.contains('is-on');
    const fresh = build();
    if (on) fresh.classList.add('is-on', 'is-steady');
    layer.replaceWith(fresh);
    layer = fresh;
  });
})();
