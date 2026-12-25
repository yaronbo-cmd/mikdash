/* ── tzevet-10 (24.12.2026) ── olam/tnu-simcha.js — THE PEOPLE OF THE GREAT NIGHTS in the women's court, which stood empty.
 *  feast(A)  the water-drawing (Sukkah 5:4 "חסידים ואנשי מעשה היו מרקדין לפניהם באבוקות של אור שבידיהן"): a ring of men goes round with torches, others
 *            dance inside it each in his own time, the people look on, the women above on the gallery (Middot 2:5; Sukkah 51b)
 *  nation(A) the hakhel (Devarim 31:12 "האנשים והנשים והטף"): the court full, all faces to the wooden bima; seen from the word 'flow'
 * A telephone gets about half of them. Fixed places in the world. ?or=0 = as before. */
import * as THREE from 'three';
import { OR } from './tnu-or.js';
import { ambientDmut, dmutOn } from '../dmuyot/index.js';
import { flameMesh } from './tnu-props.js';
const PHONE = (() => { try { return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 700; } catch (e) { return false; } })();
const MEN = ['ole-regel', 'ole-regel-kehe', 'ole-regel-zaken', 'kohen-shura', 'ole-regel-kehe', 'ole-regel', 'levi-shoer'], WOMEN = ['isha-ola-regel', 'olat-regel', 'naara-chag'], KIDS = ['yalda-a', 'yeled-kehe', 'yalda-b'], F = 6, GAL = 17.4;
const rnd = (i, k = 0) => { const v = Math.sin(i * 53.7 + k * 17.3 + 1.9) * 43758.5453; return v - Math.floor(v); };
function one(A, id, x, y, z, yaw, act = null) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; g.userData.dmutAct = act; g.userData.freeY = true; g.userData.own7 = true; A.G.add(g); ambientDmut(g, id, 3.5 * (KIDS.includes(id) ? 0.7 : 0.97 + 0.06 * rnd(x + z))); return g; }
let WOOD = null;
function torch(A, g, i) {   // the staff in his right hand, over his head; the hand goes with the staff
  WOOD = WOOD || new THREE.MeshStandardMaterial({ color: '#5E4226', roughness: 0.9 }); const t = new THREE.Group(), s = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 1.5, 9), WOOD), f = flameMesh(THREE, 0.2, 0.75); s.position.y = 0.45; f.position.y = 1.2; t.add(s, f); g.add(t); const q = new THREE.Vector3();
  t.userData.tick = (T) => { const u = T * (2.1 + 0.5 * rnd(i)) + i * 1.7; t.position.set(0.62 + 0.12 * Math.sin(u), 3.55 + 0.16 * Math.sin(u * 2), 0.42 + 0.1 * Math.cos(u)); t.rotation.set(0.12 * Math.cos(u), 0, -0.14 - 0.16 * Math.sin(u)); f.scale.set(1, 0.85 + 0.25 * Math.sin(T * 13 + i * 2.3), 1); };
  g.userData.dmutReach = () => { t.updateWorldMatrix(true, false); return { R: q.set(0, 0, 0).applyMatrix4(t.matrixWorld), L: null }; }; return t;
}
export function feast(A) {
  if (!OR || !dmutOn()) return null;
  const C = { x: 40, z: 4 }, R = 7.4, n = PHONE ? 6 : 11, ring = [], mid = [], T = [], stand = [];
  for (let i = 0; i < n; i++) { const g = one(A, MEN[i % MEN.length], C.x, F, C.z, 0); T.push(torch(A, g, i)); ring.push({ g, a: i / n * 6.2832 }); }
  const D = ['cheer', 'bless', 'signal', 'cheer', 'greet']; for (let i = 0; i < (PHONE ? 3 : 5); i++) { const a = i * 1.257 + 0.4, r = i ? 3 : 0.3; mid.push({ g: one(A, MEN[(i * 2 + 2) % MEN.length], C.x + Math.cos(a) * r, F, C.z + Math.sin(a) * r, a), i, t: rnd(i, 3) * 3, a: 0 }); }
  const at = []; for (let i = 0; i < 16; i++) at.push([27 + i * 3.3 + rnd(i) * 1.2, -19 - (i % 3) * 3.1 - rnd(i, 1) * 1.3]); for (let i = 0; i < 6; i++) at.push([52.5 + (i % 2) * 3 + rnd(i, 4), -10 + i * 4.4 + rnd(i, 5)]);
  at.forEach(([x, z], i) => { if (PHONE && i % 3) return; const id = i % 7 === 5 ? KIDS[i % 3] : MEN[(i * 3 + 1) % MEN.length]; stand.push({ g: one(A, id, x, F, z, Math.atan2(C.x - x, C.z - z) + (rnd(i, 6) - 0.5) * 0.3), i }); });
  for (const n of [-1, 1]) for (let i = 0; i < 14; i++) { if (PHONE && i % 3) continue; const k = i + (n > 0 ? 40 : 0); stand.push({ g: one(A, k % 5 === 3 ? KIDS[k % 2 ? 0 : 2] : WOMEN[k % 3], 49.5 + i * 3.6 + rnd(k, 7) * 0.9, GAL, n * (63.7 + 0.5 * (i % 2)), (n > 0 ? Math.PI : 0) + (rnd(k, 8) - 0.5) * 0.5 - 0.1, null), i: k + 30 }); }
  let t0 = 0;
  return { frame(dt) {
    const t = A.t; t0 += dt; for (const q of T) q.userData.tick(t);
    for (const [i, q] of ring.entries()) { const b = q.a - t * 0.27, r = R + 0.45 * Math.sin(t * 0.9 + i * 0.6), p = q.g.position; p.set(C.x + Math.cos(b) * r, F, C.z + Math.sin(b) * r); q.g.rotation.y = Math.atan2(Math.sin(b), -Math.cos(b)) - 0.25; }
    for (const q of mid) { q.t -= dt; if (q.t <= 0) { q.t = 2.6 + 2.4 * rnd(q.i, Math.floor(t)); q.a = (q.a + 1 + q.i) % D.length; q.g.userData.dmutAct = D[(q.a + q.i) % D.length]; } q.g.rotation.y += dt * (q.i % 2 ? 0.5 : -0.42); }
    for (const q of stand) { const u = (t + rnd(q.i, 9) * 17) % 17; q.g.userData.dmutAct = u < 2.6 ? (q.i % 3 ? 'cheer' : 'signal') : null; }
  } };
}
export function nation(A) {
  if (!OR || !dmutOn()) return null;
  const B = { x: 62, z: 0 }, P = []; const put = (x, z, k) => { const i = P.length, id = k === 'W' ? WOMEN[i % 3] : k === 'C' ? KIDS[i % 3] : MEN[(i * 2) % 3]; const g = one(A, id, x, F, z, Math.atan2(B.x - x, B.z - z) + (rnd(i, 2) - 0.5) * 0.24); g.visible = false; P.push({ g, x, z, i, w: 0.15 * (i % 9) + rnd(i) }); };
  for (let r = 0; r < 3; r++) { const m = 10 + r * 3, d = 13 + r * 3.4; for (let i = 0; i < m; i++) { if (PHONE && (i + r) % 2) continue; const a = -2.0 + 4.0 * (i + 0.5 * (r % 2)) / m; if (Math.abs(a) < 0.0) continue; put(B.x + Math.cos(a) * d + rnd(i, r) * 0.8, B.z - Math.sin(a) * d + rnd(i, r + 5) * 0.8, r === 0 && i % 3 === 1 ? 'C' : a > 0.7 ? 'W' : 'M'); } }
  let on = -1;
  return { frame(dt, D) { const want = D.phase !== 'bima' && D.phase !== 'gather'; if (want && on < 0) on = A.t; if (!want) { on = -1; for (const q of P) q.g.visible = false; return; }
    for (const q of P) { const u = Math.min(1, Math.max(0, (A.t - on - q.w) / 3.2)); q.g.visible = u > 0; if (u < 1) { const k = 1 - u; q.g.position.set(q.x + 30 * k, F, q.z + (q.z > 0 ? -1 : 1) * 4 * k * Math.sin(u * 3.14)); } else if (!q.d) { q.d = true; q.g.position.set(q.x, F, q.z); } const s = (A.t + q.i * 2.3) % 23; q.g.userData.dmutAct = u >= 1 && s < 2.4 && q.i % 2 ? 'greet' : null; } } };
}
/** the king's wooden platform in the middle of the court (Sotah 7:8 "בימה של עץ"; its shape is an illustration): its posts stand, the beams wait in a
 *  pile beside them; every beam the child fits lays its share of the floor, and the last one brings the steps, the rail and the seat */
export function bima(A, at) {
  if (!OR) return null;
  const G = new THREE.Group(); G.position.set(at.x, F, at.z); A.G.add(G); const W = [['#9A6B3E', 0.86], ['#A97848', 0.8], ['#8A5D34', 0.9]].map(([c, r]) => new THREE.MeshStandardMaterial({ color: c, roughness: r })), H = 2;
  const box = (p, w, h, d, x, y, z, m = 0, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), W[m]); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  for (const x of [-2.8, 0, 2.8]) for (const z of [-2.6, 0, 2.6]) box(G, 0.34, H, 0.34, x, H / 2, z, 2);   // the posts
  for (const z of [-2.6, 0, 2.6]) box(G, 6.2, 0.28, 0.26, 0, H - 0.14, z, 2);
  for (const s of [-1, 1]) for (const x of [-1.4, 1.4]) { const b = box(G, 0.16, 2.9, 0.12, x, H * 0.48, s * 2.62, 0); b.rotation.z = (x > 0 ? 1 : -1) * 0.95; }
  const deck = [], N = 15; for (let i = 0; i < N; i++) deck.push(box(G, 0.4, 0.14, 5.8 + 0.1 * rnd(i), -2.94 + i * 0.42, H + 0.07, 0.05 * (rnd(i, 2) - 0.5), i % 3));
  const top = new THREE.Group(); G.add(top); for (let i = 0; i < 4; i++) { box(top, 0.52, 0.12, 2.2, 3.4 + i * 0.46, H - 0.4 - i * 0.45, 0, i % 2); } for (const z of [-1.05, 1.05]) { const b = box(top, 2.8, 0.2, 0.14, 4.05, 0.98, z, 2); b.rotation.z = -0.77; }
  for (const z of [-2.8, 2.8]) { box(top, 6, 0.14, 0.14, 0, H + 1.35, z, 0); for (const x of [-2.9, -1, 1, 2.9]) box(top, 0.14, 1.3, 0.14, x, H + 0.72, z, 2); } box(top, 0.14, 0.14, 5.6, -2.95, H + 1.35, 0, 0);
  const S = new THREE.Group(); S.position.set(-1.7, H + 0.14, 0); top.add(S); box(S, 1.1, 0.16, 1.3, 0, 0.95, 0, 1); box(S, 0.16, 1.7, 1.3, -0.5, 1.7, 0, 0); for (const z of [-0.6, 0.6]) { box(S, 0.95, 0.12, 0.14, 0, 1.45, z, 2); for (const x of [-0.45, 0.45]) box(S, 0.15, 0.95, 0.15, x, 0.47, z, 2); }
  const cl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 1.05), new THREE.MeshStandardMaterial({ color: '#7E1F3A', roughness: 0.95 })); cl.position.set(0.04, 1.08, 0); S.add(cl);
  const pile = []; for (let i = 0; i < 9; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][r]; pile.push(box(G, 5.4, 0.32, 0.36, 1 + 0.3 * rnd(i, 4), 0.17 + r * 0.33, 5.2 + k * 0.42 + r * 0.2, i % 3, 0.04 * (rnd(i, 5) - 0.5))); }
  const royal = royalBima(G, H, box); if (royal) { S.visible = false; for (const o of top.children) if (o !== S) o.visible = false; }
  let last = -1; return { set(k) { if (k === last) return; last = k; deck.forEach((o, i) => { o.visible = i < Math.round(k * N); }); pile.forEach((o, i) => { o.visible = i < Math.ceil((1 - k) * 9); }); top.visible = k >= 1; if (royal) royal.visible = k >= 1; } };
}
/** ── yaron 25.12.2026 ── "זה מלך ישראל! הוא לא יישב על הצ'יקמוק הזה": the wooden platform dressed for a king: broad steps with a runner between turned posts,
 *  hangings of purple wool with a gold fringe all round, a woven carpet, a high carved seat with a footstool, a canopy of cloth on four posts.
 *  (The platform of wood: Sotah 7:8; its dress is an illustration.)  ?malchut=0 = the bare one */
const MALCHUT = (() => { try { return !/[?&#]malchut=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
function weave(base, stripe, gold, w, h, fr) {   // a cloth's picture: warp and weft, a border, bands
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(0,0,0,${0.05 + 0.07 * rnd(y, 3)})`; g.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(255,235,210,${0.03 + 0.05 * rnd(x, 5)})`; g.fillRect(x, 0, 1, h); }
  if (stripe) { for (const q of [0.08, 0.92]) { g.fillStyle = stripe; g.fillRect(w * q - w * 0.035, 0, w * 0.07, h); g.fillRect(0, h * q - w * 0.035, w, w * 0.07); } g.strokeStyle = gold; g.lineWidth = w * 0.012; g.strokeRect(w * 0.13, w * 0.13, w * 0.74, h - w * 0.26); const n = Math.round(h / (w * 0.42)); for (let i = 0; i < n; i++) { const y = h * (i + 0.5) / n, r = w * 0.15; g.beginPath(); g.moveTo(w / 2, y - r); g.lineTo(w / 2 + r, y); g.lineTo(w / 2, y + r); g.lineTo(w / 2 - r, y); g.closePath(); g.fillStyle = i % 2 ? stripe : gold; g.fill(); g.fillStyle = base; g.beginPath(); g.moveTo(w / 2, y - r * 0.5); g.lineTo(w / 2 + r * 0.5, y); g.lineTo(w / 2, y + r * 0.5); g.lineTo(w / 2 - r * 0.5, y); g.closePath(); g.fill(); } }
  if (fr) { g.fillStyle = gold; g.fillRect(0, h * 0.8, w, h * 0.05); for (let x = 0; x < w; x += 6) { g.fillStyle = x % 12 ? '#B98A32' : '#E9C66A'; g.fillRect(x, h * 0.85, 4, h * 0.15); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function royalBima(G, H, box) {
  if (!MALCHUT) return null; const R = new THREE.Group(); G.add(R);
  const cedar = new THREE.MeshStandardMaterial({ color: '#7C3F22', roughness: 0.55 }), dark = new THREE.MeshStandardMaterial({ color: '#4E2614', roughness: 0.5 }), gilt = new THREE.MeshStandardMaterial({ color: '#D9A93E', roughness: 0.28, metalness: 0.9 });
  const purple = new THREE.MeshStandardMaterial({ map: weave('#5B1E5E', null, '#D9A93E', 256, 256, true), roughness: 0.95, side: THREE.DoubleSide }), rug = new THREE.MeshStandardMaterial({ map: weave('#7A1526', '#22305E', '#D9A93E', 256, 512), roughness: 1 }), runner = new THREE.MeshStandardMaterial({ map: weave('#7A1526', '#22305E', '#D9A93E', 256, 768), roughness: 1, side: THREE.DoubleSide });
  const add = (geo, m, x, y, z, p = R) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const lathe = (pts, n = 18) => new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), n);
  const newel = (h) => lathe([[0, 0], [0.13, 0], [0.13, 0.12], [0.07, 0.2], [0.1, h * 0.45], [0.06, h * 0.62], [0.09, h * 0.8], [0.12, h * 0.86], [0.12, h * 0.94], [0, h * 0.94]]), knob = lathe([[0, 0], [0.07, 0.02], [0.13, 0.12], [0.11, 0.22], [0.04, 0.28], [0, 0.34]]);
  // the hangings: folds of wool from the deck's edge to the ground on three sides, and beside the steps
  const drape = (len, x, z, ry) => { const n = Math.round(len * 10), g = new THREE.PlaneGeometry(len, H - 0.06, n, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = (H / 2 - P.getY(i)) / H; P.setZ(i, 0.09 * (0.35 + 0.65 * v) * Math.sin(u * 7.3 + 0.8 * Math.sin(u * 2.1))); } g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 2); purple.map.wrapS = THREE.RepeatWrapping; const o = add(g, purple, x, H / 2 + 0.03, z); o.rotation.y = ry; };
  drape(6.3, 0, 3.0, 0); drape(6.3, 0, -3.0, Math.PI); drape(6.0, -3.13, 0, -Math.PI / 2); drape(1.55, 3.13, 2.2, Math.PI / 2); drape(1.55, 3.13, -2.2, Math.PI / 2);
  for (const [w, d, x, z] of [[6.5, 0.16, 0, 3.02], [6.5, 0.16, 0, -3.02], [0.16, 6.2, -3.16, 0], [0.16, 6.2, 3.16, 0]]) add(new THREE.BoxGeometry(w, 0.22, d), cedar, x, H + 0.05, z);
  for (const [w, d, x, z] of [[6.52, 0.05, 0, 3.1], [6.52, 0.05, 0, -3.1], [0.05, 6.2, -3.24, 0], [0.05, 6.2, 3.24, 0]]) add(new THREE.BoxGeometry(w, 0.05, d), gilt, x, H + 0.05, z);
  // the steps, solid from the ground, broad, the runner folded over them
  const SN = 5, sw = 2.9; for (let i = 0; i < SN; i++) { const h = H * (SN - i) / (SN + 1), x = 3.24 + 0.27 + i * 0.52; add(new THREE.BoxGeometry(0.54, h, sw), i % 2 ? cedar : dark, x, h / 2, 0); add(new THREE.BoxGeometry(0.06, 0.07, sw + 0.06), gilt, x + 0.26, h - 0.03, 0); add(new THREE.BoxGeometry(0.55, 0.03, 1.5), runner, x, h + 0.016, 0); }
  // the rail: turned posts with gilt knobs, a round bar over spindles
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.5)), a = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; add(newel(1.35), cedar, x, H + 0.14, z); add(knob, gilt, x, H + 1.4, z); } for (const y of [0.36, 1.12]) { const b = add(new THREE.CylinderGeometry(0.045, 0.045, L, 10).rotateX(Math.PI / 2), y > 1 ? cedar : dark, (x0 + x1) / 2, H + 0.14 + y, (z0 + z1) / 2); b.rotation.y = a; } const m = Math.round(L / 0.3); for (let i = 1; i < m; i++) { const u = i / m; add(new THREE.CylinderGeometry(0.025, 0.035, 0.76, 7), dark, x0 + (x1 - x0) * u, H + 0.88, z0 + (z1 - z0) * u); } };
  rail(-3, 2.9, 3, 2.9); rail(-3, -2.9, 3, -2.9); rail(-3, -2.9, -3, 2.9); rail(3, 1.6, 3, 2.9); rail(3, -1.6, 3, -2.9);
  add(new THREE.BoxGeometry(5.3, 0.03, 2.6).rotateY(0), rug, 0.25, H + 0.16, 0);
  // the seat of the king: carved legs, a high back with a gilt rosette, arms with knobs, a purple cushion, a footstool
  const S = new THREE.Group(); S.position.set(-1.9, H + 0.17, 0); R.add(S); add(new THREE.BoxGeometry(1.5, 0.28, 2.1), dark, 0, 0.14, 0, S); add(new THREE.BoxGeometry(1.52, 0.05, 2.12), gilt, 0, 0.27, 0, S);
  add(new THREE.BoxGeometry(1.0, 0.2, 1.3), cedar, 0, 1.2, 0, S); for (const x of [-0.42, 0.42]) for (const z of [-0.58, 0.58]) add(lathe([[0, 0], [0.12, 0], [0.12, 0.1], [0.06, 0.2], [0.1, 0.5], [0.07, 0.72], [0.1, 0.82], [0, 0.82]]), dark, x, 0.28, z, S);
  const bk = new THREE.Shape(); bk.moveTo(-0.66, 0); bk.lineTo(0.66, 0); bk.lineTo(0.66, 1.85); bk.quadraticCurveTo(0.6, 2.35, 0, 2.55); bk.quadraticCurveTo(-0.6, 2.35, -0.66, 1.85); bk.closePath(); const back = add(new THREE.ExtrudeGeometry(bk, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), cedar, -0.62, 1.2, 0, S); back.rotation.y = Math.PI / 2;
  add(new THREE.BoxGeometry(0.06, 1.25, 0.95), new THREE.MeshStandardMaterial({ color: '#5B1E5E', roughness: 0.9 }), -0.42, 2.1, 0, S); add(new THREE.TorusGeometry(0.2, 0.045, 10, 24).rotateY(Math.PI / 2), gilt, -0.43, 3.08, 0, S); add(new THREE.SphereGeometry(0.1, 14, 10), gilt, -0.43, 3.08, 0, S); for (const z of [-0.66, 0.66]) add(knob, gilt, -0.55, 3.1, z, S);
  for (const z of [-0.62, 0.62]) { add(new THREE.BoxGeometry(1.0, 0.12, 0.16), cedar, 0, 1.85, z, S); add(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 10), dark, 0.42, 1.56, z, S); add(new THREE.SphereGeometry(0.12, 14, 10), gilt, 0.5, 1.89, z, S); }
  { const c = add(new THREE.SphereGeometry(0.5, 24, 14), new THREE.MeshStandardMaterial({ color: '#6E2470', roughness: 0.95 }), 0.04, 1.36, 0, S); c.scale.set(0.98, 0.26, 1.2); } add(new THREE.BoxGeometry(0.62, 0.3, 1.1), dark, 1.15, 0.15, 0, S); add(new THREE.BoxGeometry(0.6, 0.08, 1.06), new THREE.MeshStandardMaterial({ color: '#6E2470', roughness: 0.95 }), 1.15, 0.33, 0, S);
  // the canopy: four posts, a sagging purple cloth with a fringed edge
  for (const x of [-2.75, 0.6]) for (const z of [-2.1, 2.1]) { add(new THREE.CylinderGeometry(0.075, 0.095, 4.4, 14), cedar, x, H + 2.34, z); add(knob, gilt, x, H + 4.52, z); add(new THREE.TorusGeometry(0.1, 0.03, 8, 16).rotateX(Math.PI / 2), gilt, x, H + 3.9, z); }
  { const g = new THREE.PlaneGeometry(3.6, 4.5, 24, 30).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / 1.8, v = P.getZ(i) / 2.25; P.setY(i, -0.42 * (1 - u * u) * (1 - v * v) + 0.03 * Math.sin(v * 14 + u * 3)); } g.computeVertexNormals(); add(g, new THREE.MeshStandardMaterial({ color: '#5B1E5E', roughness: 0.95, side: THREE.DoubleSide }), -1.08, H + 4.5, 0); }
  const val = (len, x, z, ry) => { const g = new THREE.PlaneGeometry(len, 0.55, Math.round(len * 9), 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0.05 * Math.sin(P.getX(i) * 8) * (0.6 - P.getY(i))); g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 2); const o = add(g, purple, x, H + 4.24, z); o.rotation.y = ry; };
  val(3.6, -1.08, 2.25, 0); val(3.6, -1.08, -2.25, Math.PI); val(4.5, 0.72, 0, Math.PI / 2); val(4.5, -2.88, 0, -Math.PI / 2); void box; return R;
}
