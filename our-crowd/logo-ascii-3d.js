/* Crowd mark, extruded in 3D, rotating, rendered as an ASCII halftone in brand orange. */
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { LOGO_ICON } from './logo-path.js';

export function logoAscii3D(container, o = {}) {
  const color = o.color || '255,95,15';
  const cell = o.cell ?? 15;
  const chars = o.chars || ' .:-=+*o#%@';
  const speed = o.speed ?? 0.35;
  const lattice = o.lattice ?? 0.03;
  const align = o.align ?? 0.5;   /* 0 left .. 1 right */
  const fill = o.fill ?? 0.8;     /* share of height the mark fills */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 5.2);
  const rig = new THREE.Group(); rig.position.x = 0;

  let geo;
  if (o.shape === 'knot') geo = new THREE.TorusKnotGeometry(0.85, 0.3, 160, 22);
  else if (o.shape === 'globe') geo = new THREE.IcosahedronGeometry(1.15, 3);
  else {
    const shapes = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${LOGO_ICON}"/></svg>`)
      .paths.flatMap(p => SVGLoader.createShapes(p));
    geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 10, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.2, bevelSegments: 8, curveSegments: 26
    });
    geo.center(); geo.rotateX(Math.PI); geo.computeBoundingBox();
    const bb = geo.boundingBox, span = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y);
    geo.scale(2.1 / span, 2.1 / span, 2.1 / span);
  }
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .25, roughness: .35 }));
  rig.add(mesh); scene.add(rig);
  scene.add(new THREE.AmbientLight(0xffffff, .55));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.5); rim.position.set(-4, -1, 2); scene.add(rim);

  let target = null, cols = 0, rows = 0, W = 0, H = 0, ox = 0, oy = 0, buf = null;
  let raf = 0, vis = true, tx = 0, ty = 0;
  const ptr = { x: 0, y: 0 }, px = { x: -1e4, y: -1e4 };

  const build = () => {
    const r = container.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(2, Math.ceil(W / cell)); rows = Math.max(2, Math.ceil(H / cell));
    ox = (W - (cols - 1) * cell) / 2; oy = (H - (rows - 1) * cell) / 2;
    if (target) target.dispose();
    target = new THREE.WebGLRenderTarget(cols, rows, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    buf = new Uint8Array(cols * rows * 4);
    renderer.setSize(cols, rows, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const half = Math.tan(camera.fov * Math.PI / 360) * camera.position.z * camera.aspect;
    rig.position.x = (align - .5) * 2 * half * .78;
    const k = fill * 1.25; rig.scale.setScalar(k);
  };

  const draw = t => {
    raf = 0;
    tx += (ptr.x - tx) * .05; ty += (ptr.y - ty) * .05;
    const spin = o.shape && o.shape !== 'logo';
    const sw = spin ? t * 0.001 * speed : (reduce ? 0.45 : Math.sin(t * 0.001 * speed) * 0.72);
    mesh.rotation.set(0.08 + ty * 0.45 + Math.sin(t * 0.0004) * (spin ? 0.25 : 0.07), sw + tx * 0.5, spin ? t * 0.0002 : 0.05);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, cols, rows, buf);
    renderer.setRenderTarget(null);

    ctx.clearRect(0, 0, W, H);
    if (lattice > 0) {
      ctx.strokeStyle = `rgba(255,255,255,${lattice})`; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < cols; i += 3) { const x = Math.round(ox + i * cell) + .5; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let j = 0; j < rows; j += 3) { const y = Math.round(oy + j * cell) + .5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    }
    ctx.font = `${Math.round(cell * 1.05)}px "SF Mono",ui-monospace,Menlo,Consolas,monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const last = chars.length - 1;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const p = ((rows - 1 - j) * cols + i) * 4;          /* GL rows are bottom-up */
        const a = buf[p + 3] / 255;
        const cx = ox + i * cell, cy = oy + j * cell;
        const dx = cx - px.x, dy = cy - px.y;
        const near = Math.max(0, 1 - (dx * dx + dy * dy) / 26000);
        const lum = (buf[p] * 0.2126 + buf[p + 1] * 0.7152 + buf[p + 2] * 0.0722) / 255 * a;
        const k = Math.min(last, Math.round(Math.pow(Math.min(1, lum + near * .5), 0.72) * last));
        if (k < 1) continue;
        ctx.globalAlpha = Math.min(1, 0.26 + k / last * 0.74 + near * .35);
        ctx.fillStyle = `rgba(${color},1)`;
        ctx.fillText(chars[k], cx, cy);
      }
    }
    ctx.globalAlpha = 1;
    if (vis) raf = requestAnimationFrame(draw);
  };
  const wake = () => { if (!raf && vis) raf = requestAnimationFrame(draw); };

  const onResize = () => { build(); wake(); };
  const onMove = e => { ptr.x = e.clientX / innerWidth - .5; ptr.y = e.clientY / innerHeight - .5; const r = container.getBoundingClientRect(); px.x = e.clientX - r.left; px.y = e.clientY - r.top; };
  const ro = new ResizeObserver(onResize); ro.observe(container);
  const io = new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); wake(); }); io.observe(container);
  addEventListener('pointermove', onMove, { passive: true });
  build(); wake();

  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    removeEventListener('pointermove', onMove);
    geo.dispose(); mesh.material.dispose(); target && target.dispose(); renderer.dispose(); canvas.remove();
  };
}
