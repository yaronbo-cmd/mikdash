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
  let last = -1; return { set(k) { if (k === last) return; last = k; deck.forEach((o, i) => { o.visible = i < Math.round(k * N); }); pile.forEach((o, i) => { o.visible = i < Math.ceil((1 - k) * 9); }); top.visible = k >= 1; } };
}
