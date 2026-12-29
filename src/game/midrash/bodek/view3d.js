/* ── m147 ── bodek/view3d.js — the animal at the gate, in real 3D (the world's own animals.js rig, the same low-poly flock), turned by
 * the child's finger like a product page (model-viewer: drag = turn around it, pinch / wheel = zoom, double tap = the first view) with
 * hotspots on the body (model-viewer's hotspots / Sketchfab's numbered points): a tap on one inspects that part.
 *   createView(host, { kind, onSpot(check), onFar(n unchecked spots behind) }) → { setSpots([{ id, label, done }]), focus(id), walkIn(), dispose() }
 * Hotspot positions are in the model's own frame, read from the rig's pivots (d.piv: body, neck, 4 legs, tail, 2 ears; birds: body,
 * head, 2 wings, tail), so they follow each kind's size.
 * ──────────────────────────────────────────────────────────────────────────── */
import * as THREE from 'three';
import { createAnimals } from '../../../animals.js';
import { ambientDmut, dmutOn } from '../../dmuyot/index.js'; import { GOVA1 } from '../../dmuyot/gova.js';   // ── bamai-2 ──

/* ── bamai-2 ── the game's own animals (with bones and motion) stand where the old low-poly flock's stood: they follow its place and turn, and
 * the numbered points sit on their bones. Birds keep the old points (their size is the same). */
const REAL = { lamb: 'keves', ram: 'keves', goat: 'sair', bull: 'par', calf: 'par', dove: 'ben-yona', turtledove: 'tor' };
function realBeast(scene, herd, h, d, kind) {
  const id = REAL[kind]; if (!GOVA1 || !dmutOn() || !id || !(globalThis.__DMUT_FILES && globalThis.__DMUT_FILES[id])) return null;
  const P = d.piv, H = d.bird ? (P[1][1] + 0.12) * 1.15 : P[7][1] * 1.12, G = new THREE.Group(); scene.add(G); const F = ambientDmut(G, id, H), S = { G, F, H, B: null };
  const v = new THREE.Vector3();
  F.ready.then(() => { h.K.mesh.visible = false; const B = []; F.root.updateWorldMatrix(true, true); F.root.traverse((n) => { if (n.isBone) B.push(n); }); S.B = B; });
  S.step = () => { G.position.set(h.x, h.y, h.z); G.rotation.y = h.yaw; };
  const at = (n) => G.worldToLocal(n.getWorldPosition(v)).toArray();
  S.spot = (sid) => {
    if (!S.B || !S.B.length || d.bird) return null; const T = S.T || (S.T = {}), t = performance.now(); if (S.t0 && t - S.t0 < 30) return T[sid] || null; S.t0 = t;
    const pick = (re, f) => { let b = null, q = -1e9; for (const n of S.B) { if (!re.test(n.name)) continue; const p = at(n), k = f(p); if (k > q) { q = k; b = p; } } return b || [0, H * 0.6, 0]; };
    const nose = pick(/^head/, (p) => p[2]), top = pick(/^head/, (p) => p[1]), sp = pick(/^spine/, (p) => -Math.abs(p[2])), tail = pick(/^tail/, (p) => -p[2]), leg = pick(/^frontLeg/, (p) => p[0] - Math.abs(p[1] - H * 0.3) * 2), hind = pick(/^rearLeg/, (p) => p[0] - Math.abs(p[1] - H * 0.35) * 2), w = 0.2 * H;
    T.min = [w * 0.9, sp[1] + 0.02 * H, sp[2] + 0.12 * H]; T.or = [w, sp[1] - 0.1 * H, sp[2] - 0.16 * H]; T.shalem = [hind[0] + 0.04 * H, H * 0.2, hind[2]]; T.regel = [leg[0] + 0.05 * H, H * 0.18, leg[2]];
    T.ozen = [0.13 * H, top[1], top[2] - 0.03 * H]; T.ayin = [0.09 * H, (top[1] + nose[1]) / 2 + 0.03 * H, (top[2] + nose[2]) / 2]; T.chotem = [0, nose[1], nose[2] + 0.03 * H]; T.keren = [0.02 * H, top[1] + 0.1 * H, top[2]]; T.gil = [0.1 * H, (nose[1] + sp[1]) / 2, (nose[2] + sp[2]) / 2 + 0.04 * H];
    T.zanav = [0.02 * H, tail[1], tail[2] - 0.02 * H]; T.zachar = [0.08 * H, sp[1] - 0.24 * H, sp[2] - 0.16 * H]; return T[sid] || null;
  };
  return S;
}

function spotLocal(d, id) {
  const P = d.piv, k = P[0][1];
  if (d.bird) {
    const [body, head, wR, wL, tail] = P;
    return ({ min: [body[0], body[1] + 0.06, body[2]], shalem: [wL[0] - 0.05, wL[1], wL[2]], zachar: [tail[0], tail[1] - 0.02, tail[2] - 0.05] })[id] || head;
  }
  const [body, neck, fr, , , br, tail, earR] = P;
  const S = { ...{} };
  S.min = [body[0] + 0.32 * k, body[1] + 0.12 * k, body[2] + 0.1 * k];
  S.shalem = [fr[0] + 0.08 * k, 0.32 * fr[1], br[2] * 0.95];
  S.zachar = [0.12 * k, tail[1] * 0.72, tail[2] * 0.92];
  S.gil = [0.18 * k, neck[1] * 0.92, (neck[2] + earR[2]) * 0.5];
  S.ozen = [earR[0] * 1.5, earR[1] + 0.02 * k, earR[2] - 0.05 * k];
  S.ayin = [earR[0] * 0.95, earR[1] - 0.12 * k, earR[2] + 0.17 * k];
  S.chotem = [0, earR[1] - 0.3 * k, earR[2] + 0.3 * k];
  S.zanav = [0.04 * k, tail[1] - 0.12 * k, tail[2] - 0.1 * k];
  S.regel = [fr[0] + 0.06 * k, 0.24 * fr[1], fr[2]];
  S.or = [body[0] + 0.38 * k, body[1] - 0.05 * k, body[2] - 0.22 * k];
  S.keren = [0, earR[1] + 0.16 * k, earR[2] - 0.08 * k];
  return S[id] || body;
}

export function createView(host, o = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'mb-cv';
  host.appendChild(canvas);
  const layer = document.createElement('div'); layer.className = 'mb-spots'; host.appendChild(layer);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 200);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a7350, 1.25));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.4); sun.position.set(4, 8, 5); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xbfd8ff, 0.9); rim.position.set(-5, 3, -6); scene.add(rim);
  // the stone floor of the gate (Jerusalem stone: warm, a soft ring of joints)
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({ color: 0xe6d6b4, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.68, 64), new THREE.MeshBasicMaterial({ color: 0xc9b48a })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005; scene.add(ring);
  const herd = createAnimals({ scene, camera });
  const h = herd.add(o.kind || 'lamb', 0, 0, { yaw: 0.95 - Math.PI / 2 + 0.3, y: 0, calm: true, scale: 1, exact: true });
  const d = h.K.d, RB = realBeast(scene, herd, h, d, o.kind || 'lamb'), spotAt = (id) => (RB && RB.spot(id)) || spotLocal(d, id);   // ── bamai-2 ──
  const R0 = Math.max(0.6, d.r);
  const target = new THREE.Vector3(0, d.bird ? d.piv[0][1] : d.piv[0][1] * 0.78, 0);
  // the orbit: theta around, phi up, dist
  const home = { th: 0.95, ph: 0.3, dist: R0 * (d.bird ? 2.7 : 2.5) };
  const cam = { ...home }, want = { ...home };
  let W = 1, H = 1, shiftPx = 0, shiftWant = 0, lastBack = -1;
  // while the loupe covers one side of the stage, the picture slides to the free side (a view offset: the animal stays whole)
  function applyShift() {
    if (Math.abs(shiftPx) < 0.5) camera.clearViewOffset(); else camera.setViewOffset(W, H, shiftPx, 0, W, H);
    camera.updateProjectionMatrix();
  }
  function resize() {
    const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false); camera.aspect = W / H; applyShift();
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  // the finger: drag = turn, two fingers = zoom, double tap = home
  const ptr = new Map(); let lastTap = 0, pinch0 = 0, dist0 = 0, moved = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); dist0 = want.dist; } });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 1) { want.th -= dx * 0.011; want.ph = Math.max(-0.05, Math.min(1.25, want.ph + dy * 0.008)); moved += Math.abs(dx) + Math.abs(dy); }
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const s = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0) want.dist = Math.max(R0 * 1.1, Math.min(R0 * 4.5, dist0 * pinch0 / s)); }
  });
  const up = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch0 = 0; if (moved < 6) { const t = performance.now(); if (t - lastTap < 320) { Object.assign(want, home); } lastTap = t; } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); want.dist = Math.max(R0 * 1.1, Math.min(R0 * 4.5, want.dist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });
  // the hotspots
  let spots = [];
  const dots = new Map();
  function setSpots(list) {
    spots = list;
    for (const s of list) {
      let b = dots.get(s.id);
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'mb-spot'; b.dataset.spot = s.id;
        b.innerHTML = '<i></i><span></span>';
        b.addEventListener('click', (e) => { e.stopPropagation(); if (o.onSpot) o.onSpot(s.id); });
        layer.appendChild(b); dots.set(s.id, b);
      }
      b.querySelector('span').textContent = s.label;
      b.classList.toggle('done', !!s.done); b.classList.toggle('bad', !!s.bad);
    }
    for (const [id, b] of dots) if (!list.some((s) => s.id === id)) { b.remove(); dots.delete(id); }
  }
  /** turn the camera to a part (the "next point" of a tour) */
  function focus(id) {
    const p = spotAt(id);
    const a = Math.atan2(p[0], p[2]);
    want.th = a; want.ph = Math.max(0.1, Math.min(0.8, (p[1] - target.y) / R0 + 0.25)); want.dist = R0 * (d.bird ? 2.6 : 2.5);
  }
  const v = new THREE.Vector3(), c0 = new THREE.Vector3();
  let raf = 0, t0 = performance.now(), alive = true, inT = 0;
  function walkIn() { h.x = -5; h.z = 0.4; h.yaw = Math.PI / 2; inT = 1; herd.walk(h, [[0, 0]]).then(() => { h.yaw = home.th - Math.PI / 2 + 0.3; }); }
  function frame() {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const t = performance.now(), dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    const k = 1 - Math.pow(0.0015, dt);
    if (Math.abs(shiftWant - shiftPx) > 0.3) { shiftPx += (shiftWant - shiftPx) * k; applyShift(); }
    cam.th += (want.th - cam.th) * k; cam.ph += (want.ph - cam.ph) * k; cam.dist += (want.dist - cam.dist) * k;
    target.x += ((inT && h.path ? h.x * 0.6 : 0) - target.x) * k;
    camera.position.set(target.x + Math.sin(cam.th) * Math.cos(cam.ph) * cam.dist, target.y + Math.sin(cam.ph) * cam.dist, target.z + Math.cos(cam.th) * Math.cos(cam.ph) * cam.dist);
    camera.lookAt(target);
    herd.update(dt); if (RB) { RB.step(); if (RB.B) h.K.mesh.visible = false; }   /* the flock's update shows its old body again: one beast, not two */
    renderer.render(scene, camera);
    // the dots follow the body (hidden on the far side and while it walks in)
    const cy = Math.cos(h.yaw), sy = Math.sin(h.yaw);
    c0.set(h.x, target.y, h.z);
    const dc = camera.position.distanceTo(c0);
    const pos = [];
    for (const s of spots) {
      const b = dots.get(s.id); if (!b) continue;
      const p = spotAt(s.id);
      v.set(h.x + p[0] * cy + p[2] * sy, h.y + p[1], h.z - p[0] * sy + p[2] * cy);
      const far = camera.position.distanceTo(v) > dc + R0 * 0.18;
      v.project(camera);
      pos.push({ b, far: far || !!h.path, back: far && !s.done, x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H });
    }
    // labels never sit on each other (the head's ear, eye, nose and horns crowd at a side view): push apart, two passes
    const GAP = 40;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
        const a = pos[i], c = pos[j]; if (a.far || c.far) continue;
        let dx = c.x - a.x, dy = c.y - a.y; const dd = Math.hypot(dx, dy);
        if (dd >= GAP) continue;
        if (dd < 0.5) { dx = 0; dy = 1; } else { dx /= dd; dy /= dd; }
        const push = (GAP - dd) / 2;
        a.x -= dx * push; a.y -= dy * push; c.x += dx * push; c.y += dy * push;
      }
    }
    // how many unchecked spots hide on the far side (the stage says "turn it"); told only when it changes
    const nBack = h.path ? 0 : pos.filter((q) => q.back).length;
    if (nBack !== lastBack) { lastBack = nBack; if (o.onFar) o.onFar(nBack); }
    for (const q of pos) {
      q.b.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;
      q.b.classList.toggle('far', q.far);
    }
  }
  frame();
  return {
    setSpots, focus, walkIn, home: () => Object.assign(want, home),
    /** px: slide the picture left by px (the loupe covers the right side in RTL); 0 = centred */
    shift(px) { shiftWant = px || 0; },
    dispose() { alive = false; if (RB) { scene.remove(RB.G); } cancelAnimationFrame(raf); ro.disconnect(); try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* */ } canvas.remove(); layer.remove(); },
  };
}
