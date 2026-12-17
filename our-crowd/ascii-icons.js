/* Independent animating ASCII icons — one per deck card.
   Pure canvas 2D, no WebGL, no assets. Each instance runs its own loop
   and parks itself when it scrolls out of view. */

const RAMP = ' ..::--==++**##@@';

/* --- shape fields: (x, y) in -1..1, t in seconds -> density 0..1 --- */

const sm = (e0, e1, v) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t) };
const blob = (x, y, cx, cy, r) => sm(r, r * 0.42, Math.hypot(x - cx, y - cy));

/* TEAM — three figures, each bobbing on its own phase */
function team(x, y, t) {
  const P = [[-0.52, 0.10, 0.9], [0.0, -0.02, 1.0], [0.52, 0.12, 0.9]];
  let v = 0;
  for (let i = 0; i < 3; i++) {
    const [cx, cy0, s] = P[i];
    const cy = cy0 + Math.sin(t * 1.1 + i * 2.1) * 0.045;
    const head = blob(x, y, cx, cy - 0.34 * s, 0.21 * s);
    /* shoulders: a wide capsule under the head */
    const sx = (x - cx) / (0.42 * s), sy = (y - (cy + 0.26 * s)) / (0.34 * s);
    const body = sm(1.0, 0.5, Math.hypot(sx, Math.max(0, sy) * 1.6)) * (y > cy - 0.1 ? 1 : 0);
    v = Math.max(v, head, body * 0.92);
  }
  return v;
}

/* R&D — flask with bubbles rising through the neck */
function rnd(x, y, t) {
  let v = 0;
  /* conical body */
  const topY = -0.18, botY = 0.62;
  if (y > topY && y < botY) {
    const k = (y - topY) / (botY - topY);
    const halfW = 0.12 + k * 0.52;
    v = Math.max(v, sm(halfW, halfW * 0.55, Math.abs(x)));
  }
  /* neck */
  if (y >= -0.66 && y <= topY) v = Math.max(v, sm(0.11, 0.06, Math.abs(x)));
  /* lip */
  if (y >= -0.74 && y <= -0.62) v = Math.max(v, sm(0.2, 0.12, Math.abs(x)));
  /* liquid line */
  if (y > 0.3 && y < botY) {
    const k = (y - topY) / (botY - topY), halfW = 0.10 + k * 0.46;
    if (Math.abs(x) < halfW * 0.92) v = Math.max(v, 0.55);
  }
  /* bubbles */
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.42 + i * 0.27) % 1;
    const by = 0.5 - ph * 1.18;
    const bx = Math.sin(i * 2.3 + t * 0.9) * 0.1;
    v = Math.max(v, blob(x, y, bx, by, 0.075) * (1 - ph * 0.55));
  }
  return v;
}

/* SUSTAINABILITY — leaf swaying, with a vein that runs through it */
function leaf(x, y, t) {
  const a = Math.sin(t * 0.6) * 0.17 - 0.72;
  const c = Math.cos(a), s = Math.sin(a);
  const u = x * c - y * s, w = x * s + y * c;
  /* pointed-oval: two arcs meeting at the tips */
  const d = Math.hypot(u / 0.86, w / 0.50);
  let v = sm(1.0, 0.56, d) * sm(1.22, 0.86, Math.abs(u) / 0.86 + Math.abs(w) / 0.50);
  /* midrib */
  if (Math.abs(u) < 0.78) v = Math.max(v, sm(0.055, 0.0, Math.abs(w)) * sm(0.86, 0.6, Math.abs(u) / 0.78));
  /* side veins */
  for (let i = -3; i <= 3; i++) {
    if (!i) continue;
    const vu = i * 0.19, vw = Math.sign(i) * 0;
    const dd = Math.abs((w - vw) - (u - vu) * 0.85 * Math.sign(i));
    if (u * Math.sign(i) > vu * Math.sign(i) - 0.02 && Math.abs(u - vu) < 0.2)
      v = Math.max(v, sm(0.05, 0.0, dd) * 0.6 * sm(1.0, 0.7, d));
  }
  return v;
}

const SHAPES = { team, rnd, leaf };

export function asciiIcon(container, o = {}) {
  const shape = SHAPES[o.shape] || team;
  const cell = o.cell ?? 8;
  const color = o.color || '16,16,16';
  const speed = o.speed ?? 1;
  const floor = o.floor ?? 0.16;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, cols = 0, rows = 0, dpr = 1, live = true, raf = 0;

  const size = () => {
    const r = container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    cols = Math.max(6, Math.floor(W / cell)); rows = Math.max(6, Math.floor(H / cell));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  new ResizeObserver(size).observe(container);
  new IntersectionObserver(e => { live = e[0].isIntersecting; if (live) raf || (raf = requestAnimationFrame(draw)); },
    { threshold: 0 }).observe(container);

  const gw = () => W / cols, gh = () => H / rows;

  function draw(ms) {
    raf = 0;
    if (!W || !H) { raf = requestAnimationFrame(draw); return }
    const t = (reduce ? 1200 : ms) * 0.001 * speed;
    ctx.clearRect(0, 0, W, H);
    const fs = Math.min(gw(), gh()) * 1.3;
    ctx.font = `${fs}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const last = RAMP.length - 1;
    for (let j = 0; j < rows; j++) {
      const y = (j + 0.5) / rows * 2 - 1;
      for (let i = 0; i < cols; i++) {
        const x = (i + 0.5) / cols * 2 - 1;
        let v = shape(x * 0.92, y * 0.92, t);
        if (v <= 0.01) {
          /* faint lattice so the field reads as a grid, like the hero */
          ctx.globalAlpha = floor * 0.3;
          ctx.fillStyle = `rgb(${color})`;
          ctx.fillText('·', (i + 0.5) * gw(), (j + 0.5) * gh());
          continue;
        }
        const k = Math.min(last, Math.round(Math.pow(Math.min(1, v), 0.58) * last));
        ctx.globalAlpha = Math.min(1, floor + v * 1.7);
        ctx.fillStyle = `rgb(${color})`;
        ctx.fillText(RAMP[k], (i + 0.5) * gw(), (j + 0.5) * gh());
      }
    }
    if (live) raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
}
