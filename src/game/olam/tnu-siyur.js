/* ── tzevet-10 (24.12.2026) ── olam/tnu-siyur.js — what is "not in its place" on the night's round, each as the very thing the words name
 * (they were all one small grey cube). Every group stands on the floor; userData.tick moves what swings, smokes or drips. */
import { kliMesh } from '../dmuyot/kelim.js';
import { stoneMesh } from './tnu-props.js';
const silver = (k) => { for (const m of k.userData.kli.mats) { m.map = null; m.color.set('#CDD1D8'); m.metalness = 0.45; m.roughness = 0.35; m.needsUpdate = true; } };
const soft = new Map();
/** a soft round spot, painted once */
function spot(T, c) {
  if (soft.has(c)) return soft.get(c); const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, c); q.addColorStop(0.65, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; soft.set(c, t); return t;
}
export function findMesh(T, f) {
  const g = new T.Group(), M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }), w = f.what, has = (s) => w.includes(s), iron = M('#54483C', { metalness: 0.65, roughness: 0.5 }), wood = M('#8A5E36');
  const add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const flat = (r, c, y, op = 0.9, o = {}) => { const m = add(new T.CircleGeometry(r, 32), new T.MeshStandardMaterial({ map: spot(T, c), transparent: true, opacity: op, depthWrite: false, roughness: 1, ...o }), 0, y, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
  if (has('הוו')) {   // a vessel on the wrong hook: the rail, three hooks, one hangs askew
    for (const x of [-0.95, 0.95]) add(new T.BoxGeometry(0.14, 2.7, 0.14), wood, x, 1.35, 0); add(new T.BoxGeometry(2.1, 0.2, 0.12), wood, 0, 2.6, 0);
    for (const x of [-0.6, 0, 0.6]) { const h = add(new T.TorusGeometry(0.09, 0.022, 8, 16, Math.PI * 1.4), iron, x, 2.44, 0.1); h.rotation.z = Math.PI * 0.8; }
    const a = kliMesh('42-mizrak-v3', { h: 0.34, onReady: silver }); a.position.set(-0.6, 2.0, 0.16); a.rotation.x = 1.2; g.add(a); const b = new T.Group(); b.position.set(0.6, 2.38, 0.14); g.add(b); const c = kliMesh('46-kaf-v4', { h: 0.34 }); c.position.y = -0.42; c.rotation.z = 1.1; b.add(c); g.userData.tick = (t) => { b.rotation.z = 0.35 * Math.sin(t * 3.4); };
  } else if (has('טבעת')) {   // a slaughter ring in its floor plate; one swings, one is wound with a strap
    const p = add(new T.CylinderGeometry(0.34, 0.38, 0.08, 24), iron, 0, 0.04, 0); void p; const h = new T.Group(); h.position.y = 0.1; g.add(h); add(new T.TorusGeometry(0.5, 0.065, 12, 40), iron, 0, 0.5, 0, h);
    if (has('רצועה')) { const l = M('#7A4A24'); for (let i = 0; i < 5; i++) { const s = add(new T.TorusGeometry(0.11, 0.035, 8, 16), l, Math.cos(1.1 + i * 0.16) * 0.5, 0.5 + Math.sin(1.1 + i * 0.16) * 0.5, 0, h); s.rotation.y = Math.PI / 2; s.rotation.x = 1.1 + i * 0.16; } const e = add(new T.BoxGeometry(0.09, 0.62, 0.03), l, 0.28, 0.66, 0.07, h); e.rotation.z = 0.2; h.rotation.x = 0.25; }
    else g.userData.tick = (t) => { h.rotation.x = 0.55 * Math.sin(t * 4.2); };
  } else if (has('פתילה')) {   // a lamp left on its stone, its wick smoking
    g.add(stoneMesh(T, 0.9, 1.1, 0.7, 3, '#CFC8BA')); const c = M('#B26A3E'), b = add(new T.SphereGeometry(0.24, 24, 14).scale(1.25, 0.5, 1), c, 0, 1.24, 0); void b; const n = add(new T.ConeGeometry(0.1, 0.26, 16), c, 0.36, 1.25, 0); n.rotation.z = -Math.PI / 2; const k = add(new T.CylinderGeometry(0.022, 0.022, 0.12, 8), M('#1A1410', { emissive: '#FF5A10', emissiveIntensity: 0.5 }), 0.46, 1.32, 0); k.rotation.z = -0.4;
    const S = [0, 1, 2, 3, 4].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: spot(T, 'rgba(214,212,208,.5)'), transparent: true, depthWrite: false })); g.add(s); return s; }); g.userData.tick = (t) => S.forEach((s, i) => { const u = (t * 0.32 + i / 5) % 1; s.position.set(0.48 + 0.12 * Math.sin(t * 1.3 + u * 5) * u, 1.4 + u * 1.3, 0); s.scale.setScalar(0.12 + 0.5 * u); s.material.opacity = 0.55 * (1 - u); });
  } else if (has('עלה')) {
    const s = new T.Shape(); s.moveTo(0, -0.42); s.bezierCurveTo(0.34, -0.2, 0.26, 0.2, 0, 0.46); s.bezierCurveTo(-0.26, 0.2, -0.34, -0.2, 0, -0.42); const q = new T.ShapeGeometry(s, 12), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0.35 * Math.abs(P.getX(i)) - 0.12 * P.getY(i) * P.getY(i)); q.computeVertexNormals(); const l = add(q, M('#6C9440', { side: T.DoubleSide }), 0, 0, 0); l.rotation.set(-1.25, 0, 0.6); const v = add(new T.CylinderGeometry(0.012, 0.018, 0.95, 6), M('#A8B870'), 0, -0.02, 0.02, l); void v;
  } else if (has('שבב')) { const s = add(new T.TorusGeometry(0.2, 0.075, 4, 22, 4.9), M('#CFA06A', { side: T.DoubleSide }), 0, 0.27, 0); s.scale.z = 2.4; g.userData.tick = (t) => { s.rotation.z = 0.8 * Math.sin(t * 1.4); s.position.x = -0.22 * Math.sin(t * 1.4); }; }
  else if (has('הבריח')) {   // the bolt stops short of its last staple
    for (const x of [-0.7, 0.7]) add(new T.BoxGeometry(0.2, 2.1, 0.2), wood, x, 1.05, -0.12); for (const x of [-0.7, 0.7]) { const t = add(new T.TorusGeometry(0.19, 0.045, 8, 20), iron, x, 1.5, 0.1); t.rotation.y = Math.PI / 2; } const b = add(new T.BoxGeometry(1.35, 0.2, 0.2), M('#6E4522'), -0.42, 1.5, 0.1); g.userData.tick = (t) => { b.position.x = -0.42 + 0.03 * Math.max(0, Math.sin(t * 2.1)); };
  } else if (has('הפוך')) { const a = kliMesh('42-mizrak-v3', { h: 0.6, onReady: silver }); a.rotation.x = Math.PI; a.position.y = 0.6; g.add(a); }
  else if (has('אבק')) { flat(0.95, 'rgba(176,160,132,1)', 0.03, 0.85); const r = add(new T.RingGeometry(0.34, 0.4, 36), M('#EDE6D6', { transparent: true, opacity: 0.8, depthWrite: false }), 0, 0.045, 0); r.rotation.x = -Math.PI / 2; r.castShadow = false; }
  else if (has('זרזיף') || has('שלולית')) {
    const p = flat(has('זרזיף') ? 0.8 : 1.15, 'rgba(120,160,186,1)', 0.03, 0.75, { roughness: 0.05, metalness: 0.25 }); p.scale.set(1.25, 0.8, 1);
    if (has('זרזיף')) { const s = add(new T.CylinderGeometry(0.03, 0.045, 1.6, 10), M('#BFE0F2', { transparent: true, opacity: 0.65, roughness: 0.05 }), 0, 0.8, 0), r = add(new T.RingGeometry(0.1, 0.13, 28), M('#E6F6FF', { transparent: true, opacity: 0.8, depthWrite: false }), 0, 0.05, 0); r.rotation.x = -Math.PI / 2; g.userData.tick = (t) => { s.scale.x = s.scale.z = 1 + 0.2 * Math.sin(t * 17); const u = (t * 1.4) % 1; r.scale.setScalar(1 + u * 4); r.material.opacity = 0.8 * (1 - u); }; }
  } else if (has('אבן')) { const s = stoneMesh(T, 0.5, 0.36, 0.42, 5, '#B8AB92'); g.add(s); g.userData.tick = (t) => { s.rotation.z = 0.14 * Math.sin(t * 2.6); }; }
  else if (has('נוצה')) { const s = new T.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(0.2, -0.3, 0.16, 0.35, 0, 0.55); s.bezierCurveTo(-0.12, 0.3, -0.12, -0.3, 0, -0.5); const h = new T.Group(); h.position.set(0.12, 1.15, 0.1); h.scale.setScalar(1.35); g.add(h); add(new T.ShapeGeometry(s, 14), M('#F3F1EA', { side: T.DoubleSide }), 0, 0, 0, h); add(new T.CylinderGeometry(0.008, 0.014, 1.25, 6), M('#CFC8B4'), 0, -0.08, 0.005, h); for (const y of [0.7, 1.1, 1.5]) add(new T.CylinderGeometry(0.03, 0.03, 1.2, 8), iron, 0, y, -0.06).rotation.z = Math.PI / 2; for (const x of [-0.4, 0, 0.4]) add(new T.CylinderGeometry(0.03, 0.03, 1.7, 8), iron, x, 0.86, -0.06); g.userData.tick = (t) => { h.rotation.z = 0.4 + 0.25 * Math.sin(t * 1.9); h.rotation.y = 0.3 * Math.sin(t * 1.2); }; }
  else return null;
  return g;
}
/** the thing found by its sound glows for a moment */
export function glowFind(g, on) { if (g.userData.on === on) return; g.userData.on = on; g.traverse((o) => { const m = o.material; if (!m || !m.emissive) return; if (!o.userData.e10) { o.material = m.clone(); o.userData.e10 = [m.emissive.getHex(), m.emissiveIntensity]; } const q = o.material; if (on) { q.emissive.set('#FFB040'); q.emissiveIntensity = 0.7; } else { q.emissive.setHex(o.userData.e10[0]); q.emissiveIntensity = o.userData.e10[1]; } }); }
