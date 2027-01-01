/* ── tzevet-10 (24.12.2026) ── midrash/tsofe/vessels10.js — the viewer's vessels in their real shape: the menorah, the table and the golden
 * altar are the House's own models, cut into the parts the child takes apart (every triangle goes to one part by the place of its middle);
 * the laver and Ben Katin's wheel are turned and hung as in the court. The parts, their items and their places stay those of vessels.js;
 * nothing is said here that the items do not say.  ?or=0 / ?kelim=0 = the old primitives. */
import * as THREE from 'three';
import { VESSELS as OLD } from './vessels.js';
import { loadKli, kelimOn } from '../../dmuyot/kelim.js';
import { OR } from '../../olam/tnu-or.js';
import { kiyor12, finished, OLD as POT } from '../../olam/kiyor12.js';   // ── maavar ── (the good laver, as in the court)
import { flameMesh, mound, lumps, coalLook } from '../../olam/tnu-props.js'; import { logMesh10 } from '../../olam/tnu-even.js'; import { GOVA1 } from '../../dmuyot/gova.js';   // ── bamai-2 ──

import { breadParts } from '../../../sanctuary.js';
const BAKED = new Map();
/** the model, also when the viewer opened before the models' files came in (a link opens it at once: the vessel stayed empty for good) */
const whenIn = (id, n = 0) => loadKli(id).catch((e) => { if (n > 60) throw e; return new Promise((r) => setTimeout(r, 250)).then(() => whenIn(id, n + 1)); });
/** a model baked into the vessel's own units (its foot on 0, its middle on the axis): [{ geo, mat, mid: Float32Array of triangle middles }] */
function baked(id, h) {
  const k = id + h; if (BAKED.has(k)) return BAKED.get(k);
  const p = whenIn(id).then((src) => {
    const m = src.clone(true); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m), s = h / (b.max.y - b.min.y), c = b.getCenter(new THREE.Vector3()), out = [];
    const W = new THREE.Matrix4().makeScale(s, s, s).multiply(new THREE.Matrix4().makeTranslation(-c.x, -b.min.y, -c.z));
    m.traverse((n) => { if (!n.isMesh) return; const g = n.geometry.clone(); for (const a of ['position', 'normal']) { const A = g.attributes[a]; if (!A) continue; const f = new Float32Array(A.count * 3); for (let i = 0; i < A.count; i++) { f[i * 3] = A.getX(i); f[i * 3 + 1] = A.getY(i); f[i * 3 + 2] = A.getZ(i); } g.setAttribute(a, new THREE.BufferAttribute(f, 3)); }
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(W, n.matrixWorld)); const P = g.attributes.position, I = g.index, N = I.count / 3, mid = new Float32Array(N * 3);
      for (let t = 0; t < N; t++) for (let v = 0; v < 3; v++) { const q = I.getX(t * 3 + v); mid[t * 3] += P.getX(q) / 3; mid[t * 3 + 1] += P.getY(q) / 3; mid[t * 3 + 2] += P.getZ(q) / 3; }
      const mat = n.material.clone(); mat.metalness = 0.5; mat.roughness = 0.38; mat.color.setRGB(1.45, 1.22, 0.86); mat.side = THREE.DoubleSide; out.push({ geo: g, mat, mid }); });
    return out;
  });
  BAKED.set(k, p); return p;
}
/** the part of a model whose triangles answer `pick(x, y, z)`; `more(group)` adds to it */
function cut(id, h, pick, more) {
  const g = new THREE.Group(); if (more) more(g);
  baked(id, h).then((L) => { for (const { geo, mat, mid } of L) { const I = geo.index, a = []; for (let t = 0; t < mid.length / 3; t++) if (pick(mid[t * 3], mid[t * 3 + 1], mid[t * 3 + 2])) a.push(I.getX(t * 3), I.getX(t * 3 + 1), I.getX(t * 3 + 2)); if (!a.length) continue; const q = new THREE.BufferGeometry(); for (const k in geo.attributes) q.setAttribute(k, geo.attributes[k]); q.setIndex(a); q.computeBoundingSphere(); g.add(new THREE.Mesh(q, mat)); } }).catch(() => { /* the part stays empty; its label is still there */ });
  return g;
}
const put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const smooth = (M, k, o = {}) => { const m = M[k].clone(); Object.assign(m, o); return m; };
/** a flame with its bright heart */
function flame(g, M, x, y, z, s = 1) { const sh = [[0, 0], [0.034, 0.03], [0.042, 0.07], [0.03, 0.13], [0.012, 0.19], [0, 0.23]].map(([r, h]) => [r * s, h * s]); put(g, lathe(sh, 14), M.fire, x, y, z); }

/* the menorah: 18 tefachim = 3 amot (kl-3-05); the model's stem r ≈ 0.11, its arms leave it at y 1.6–2.25 of 3 */
const MH = 3, XS = [-1.14, -0.76, -0.38, 0, 0.38, 0.76, 1.14], stem = (x, z) => Math.hypot(x, z) < 0.15;
const cups = (x, y, z) => stem(x, z) && y > 0.78 && y < 2.86 && !(y > 1.5 && y < 1.66) && [0.95, 1.25, 1.72, 2.0, 2.3, 2.55].some((c) => Math.abs(y - c) < 0.075);
const PICK = {
  kane: (x, y, z) => y <= 2.93 && (y < 0.78 || stem(x, z)),
  gviim: cups,
  kanim: (x, y, z) => y > 0.78 && y <= 2.93 && !stem(x, z),
  nerot: (x, y) => y > 2.93,
};
function straight(M) { const g = new THREE.Group(); [0.42, 0.78, 1.14].forEach((w, i) => { for (const s of [1, -1]) { const y0 = 1.25 + i * 0.25, L = Math.hypot(w, 2.95 - y0), o = put(g, new THREE.CylinderGeometry(0.05, 0.05, L, 18), M.gold, s * w / 2, (y0 + 2.95) / 2, 0); o.rotation.z = -s * Math.atan2(w, 2.95 - y0); for (const u of [0.3, 0.62]) put(g, new THREE.SphereGeometry(0.085, 20, 14), M.gold, s * w * u, y0 + (2.95 - y0) * u, 0); } }); return g; }
function lamps(g, M) { for (const x of XS) { const b = put(g, lathe([[0, 0], [0.05, 0.01], [0.1, 0.05], [0.115, 0.09], [0.1, 0.1], [0.085, 0.09], [0.06, 0.05], [0, 0.045]], 24), M.gold, x, MH - 0.01, 0); b.scale.z = 1.15; if (x) flame(g, M, x, MH + 0.07, 0.05); } }
function stepStone(M) {   // the stone and its three steps (Tamid 3:9), dressed: worn edges, a chiselled margin
  const g = new THREE.Group(); [[0.36, 0.55], [0.24, 0.85], [0.12, 1.15]].forEach(([h, z], i) => { const s = new THREE.Shape(), w = 0.5, r = 0.03; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); const q = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); put(g, q, i % 2 ? M.stone2 : M.stone, 0, 0, z - 0.15); }); return g;
}

/* the laver: a turned bronze basin on a fluted foot; twelve spouts with their taps (kl-3-04) */
function basin(M) {
  const g = new THREE.Group(), br = smooth(M, 'bronze', { metalness: 0.55, roughness: 0.36, side: THREE.DoubleSide });
  put(g, lathe([[0, 1.42], [0.42, 1.42], [0.74, 1.5], [1.02, 1.68], [1.14, 1.9], [1.17, 2.06], [1.27, 2.1], [1.28, 2.17], [1.2, 2.2], [1.12, 2.17], [1.08, 2.0], [0.95, 1.78], [0.7, 1.62], [0, 1.56]], 72), br);
  put(g, new THREE.TorusGeometry(1.09, 0.028, 10, 72), br, 0, 1.79, 0).rotation.x = Math.PI / 2;
  const w = put(g, new THREE.CircleGeometry(1.07, 56), smooth(M, 'water', { opacity: 0.82 }), 0, 2.05, 0); w.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const h = put(g, new THREE.TorusGeometry(0.17, 0.035, 10, 28), br, 0, 2.03, s * 1.36); h.rotation.y = Math.PI / 2; }
  return g;
}
function spouts(M) {
  const g = new THREE.Group(), br = smooth(M, 'bronze', { color: new THREE.Color(0xd9a05a), metalness: 0.6, roughness: 0.3 });
  for (let i = 0; i < 12; i++) { const s = new THREE.Group(); s.rotation.y = -(i / 12) * Math.PI * 2 - 0.13; g.add(s); const c = new THREE.CatmullRomCurve3([[0.98, 1.68], [1.2, 1.7], [1.36, 1.66], [1.41, 1.54]].map(([x, y]) => new THREE.Vector3(x, y, 0))); put(s, new THREE.TubeGeometry(c, 14, 0.042, 12), br); put(s, new THREE.TorusGeometry(0.046, 0.016, 8, 18), br, 1.41, 1.545, 0).rotation.x = Math.PI / 2; put(s, new THREE.CylinderGeometry(0.02, 0.02, 0.13, 10), br, 1.22, 1.78, 0); const t = put(s, new THREE.CylinderGeometry(0.018, 0.018, 0.17, 10), br, 1.22, 1.845, 0); t.rotation.x = Math.PI / 2; }
  return g;
}
function foot(M) {
  const g = new THREE.Group(), br = smooth(M, 'bronze', { metalness: 0.55, roughness: 0.4 });
  put(g, lathe([[0, 0], [0.82, 0], [0.84, 0.1], [0.76, 0.16], [0.7, 0.18], [0.56, 0.28], [0.44, 0.5], [0.38, 0.8], [0.4, 1.1], [0.5, 1.28], [0.56, 1.34], [0.56, 1.42], [0, 1.42]], 56), br);
  for (const [r, y] of [[0.42, 0.62], [0.4, 0.98]]) put(g, new THREE.TorusGeometry(r, 0.035, 10, 48), br, 0, y, 0).rotation.x = Math.PI / 2;
  return g;
}
/** ── maavar ── the good laver in its parts: 'agan' = the bowl with its water, 'basis' = the foot, 'dadim' = the twelve spouts */
function laver(part, M) {
  const g = new THREE.Group(), S = 0.55, go = (p) => {
    const all = finished(p), inn = new THREE.Group(); inn.scale.setScalar(S); g.add(inn); const mat = p.mat.clone(); mat.onBeforeCompile = p.mat.onBeforeCompile; mat.customProgramCacheKey = p.mat.customProgramCacheKey; mat.metalness = 0.55; mat.side = THREE.DoubleSide;
    const kids = all.children.slice(), body = kids[0]; if (part === 'dadim') { for (const k of kids.slice(1)) { k.children[0].material = mat; inn.add(k); } return; }
    const o = body.children[0]; o.updateMatrix(); const P = o.geometry.attributes.position, I = o.geometry.index, v = new THREE.Vector3(), a = []; for (let i = 0; i < I.count; i += 3) { let y = 0; for (let j = 0; j < 3; j++) y += v.fromBufferAttribute(P, I.getX(i + j)).applyMatrix4(o.matrix).y / 3; if ((y > 1.75) === (part === 'agan')) a.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); }
    const q = new THREE.BufferGeometry(); for (const k of Object.keys(o.geometry.attributes)) q.setAttribute(k, o.geometry.attributes[k]); q.setIndex(a); o.geometry = q; o.material = mat; inn.add(body);
  }; if (part === 'agan') { const w = put(g, new THREE.CircleGeometry(2.2 * S, 56), smooth(M, 'water', { opacity: 0.82 }), 0, 3.6 * S, 0); w.rotation.x = -Math.PI / 2; }
  const p = kiyor12(go); if (p) go(p); return g;
}
function winch(M) {   // the wheel that lets the laver down into the water (kl-4-07; the shape is an illustration)
  const g = new THREE.Group(), w = smooth(M, 'wood'), d = smooth(M, 'wood', { color: new THREE.Color(0x6a4220) }), rope = smooth(M, 'wood', { color: new THREE.Color(0xcdb07a), roughness: 1 });
  for (const z of [-0.62, 0.62]) { put(g, new THREE.BoxGeometry(0.16, 1.5, 0.16), d, 0, 0.75, z); put(g, new THREE.BoxGeometry(0.8, 0.12, 0.2), d, 0, 0.06, z); for (const s of [-1, 1]) { const b = put(g, new THREE.BoxGeometry(0.08, 0.72, 0.08), d, s * 0.2, 0.38, z); b.rotation.z = s * 0.52; } }
  const ax = put(g, new THREE.CylinderGeometry(0.1, 0.1, 1.72, 20), w, 0, 1.25, 0.12); ax.rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) put(g, new THREE.TorusGeometry(0.125, 0.028, 8, 24), rope, 0, 1.25, -0.24 + i * 0.056);
  const W = new THREE.Group(); W.position.set(0, 1.25, 0.92); g.add(W); put(W, new THREE.TorusGeometry(0.62, 0.055, 12, 48), w); put(W, new THREE.CylinderGeometry(0.13, 0.13, 0.16, 20), d).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const s = put(W, new THREE.CylinderGeometry(0.032, 0.032, 1.5, 12), w); s.rotation.z = i * Math.PI / 4; }
  const r = put(g, new THREE.CylinderGeometry(0.03, 0.03, 1.25, 10), rope, -0.125, 0.62, 0.02); void r; g.position.set(2.1, 0, 0); return g;
}

/* ── bamai-2 ── the outer altar (Middot 3:1): whole stones under plaster, their edges soft; on it real wood crossed in rows, real fire, the
 * heap of ash (Tamid 2:2). The measures are those of vessels.js. */
let PLS = null;
/** white plaster laid by hand with a linen cloth, not an iron trowel (Middot 3:4): wide soft strokes, hair lines, a breath of grey */
function plasterTex() {
  const c = document.createElement('canvas'), S = 512; c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#F6F3EC'; g.fillRect(0, 0, S, S); let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) { const x = R() * S, y = R() * S, a = R() * 6.283, l = 30 + 70 * R(), w = 8 + 16 * R(), d = R() < 0.5; for (const ox of [0, x > S / 2 ? -S : S]) for (const oy of [0, y > S / 2 ? -S : S]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); const G = g.createLinearGradient(0, -w, 0, w); G.addColorStop(0, d ? 'rgba(150,140,122,0)' : 'rgba(255,255,255,0)'); G.addColorStop(0.7, d ? 'rgba(150,140,122,.09)' : 'rgba(255,255,255,.2)'); G.addColorStop(1, 'rgba(120,110,95,0)'); g.fillStyle = G; g.beginPath(); g.ellipse(0, 0, l, w, 0, 0, 7); g.fill(); g.restore(); } }
  g.fillStyle = 'rgba(110,98,80,.22)'; for (let i = 0; i < 500; i++) g.fillRect(R() * S, R() * S, 1 + R() * 1.6, 1 + R());
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function plaster(M, k, rx, ry) { if (!PLS) PLS = plasterTex(); const t = PLS.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return smooth(M, k, { map: t, bumpMap: t, bumpScale: 0.8, roughness: 0.95 }); }
function slab(M, k, w, h, d, x, y, z) { const e = Math.min(0.22, h * 0.3), s = new THREE.Shape(), a = w / 2 - e, b = d / 2 - e; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.lineTo(-a, -b); const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(0, e, 0); const o = new THREE.Mesh(g, plaster(M, k, 0.16, 0.16)); o.position.set(x, y, z); return o; }
function pyre(x, z, w, rows) {   // logs crossed, two hand-breadths between them so that the fire takes (Tamid 2:4)
  const g = new THREE.Group(); g.position.set(x, 9.12, z); const r = w * 0.055, n = 5;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const o = logMesh10(w * (0.96 + 0.06 * Math.sin(i * 3 + j)), r, ['#6E4A2C', '#5C3C24', '#7A5432'][(i + j) % 3], i + j * 7), H = new THREE.Group(); H.add(o); H.position.set(j % 2 ? 0 : 0, r + j * r * 1.85, 0); if (j % 2) { H.rotation.y = Math.PI / 2; H.position.x = (i - (n - 1) / 2) * w * 0.22; } else H.position.z = (i - (n - 1) / 2) * w * 0.22; g.add(H); }
  const c = put(g, lumps(THREE, w * 0.9, 3, 40, 0.3), coalLook(new THREE.MeshStandardMaterial({ color: 0x2a1a14, emissive: 0xff5a14, emissiveIntensity: 1.6, roughness: 1 })), 0, 0.02, 0); void c;
  for (let i = 0; i < 5; i++) { const f = flameMesh(THREE, w * 0.13, w * (0.42 + 0.12 * Math.sin(i * 4))); f.position.set(w * 0.27 * Math.cos(i * 2.4) * (i ? 1 : 0), rows * r * 1.3, w * 0.27 * Math.sin(i * 2.4) * (i ? 1 : 0)); g.add(f); }
  return g;
}
function outerAltar(v) {
  const G = (...a) => { const g = new THREE.Group(); a.forEach((o) => g.add(o)); return g; };
  return swap(v, {
    yesod: { make: (T, M) => G(slab(M, 'stone2', 32, 1, 1.3, 0, 0, -15.35), slab(M, 'stone2', 1.3, 1, 31, -15.35, 0, 0.5), slab(M, 'stone2', 1.3, 1, 1, 15.35, 0, -14.5), slab(M, 'stone2', 1, 1, 1.3, -14.5, 0, 15.35)) },
    guf: { make: (T, M) => { const g = G(slab(M, 'stone', 30, 5, 30, 0, 1, 0)); put(g, new THREE.BoxGeometry(30.06, 0.22, 30.06), smooth(M, 'red', { roughness: 1 }), 0, 3.5, 0); return g; } },
    elyon: { make: (T, M) => G(slab(M, 'stone', 28, 3, 28, 0, 6, 0), slab(M, 'stone2', 24.1, 0.16, 24.1, 0, 8.94, 0)) },
    sovev: { make: (T, M) => slab(M, 'stone2', 30, 0.14, 30, 0, 6, 0) },
    kevesh: { make: (T, M) => { const s = new THREE.Shape(); s.moveTo(0.08, 0); s.lineTo(31.6, 0); s.lineTo(0.08, 8.9); s.lineTo(0.08, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 15.8, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3 }), o = new THREE.Mesh(g, plaster(M, 'stone2', 0.16, 0.16)); o.rotation.y = -Math.PI / 2; o.position.set(7.9, 0.02, 15); return o; } },
    keranot: { make: (T, M) => G(...[[-13.5, -13.5], [13.5, -13.5], [-13.5, 13.5], [13.5, 13.5]].map(([x, z]) => slab(M, 'stone', 1, 1, 1, x, 9, z))) },
    maaracha: { make: (T, M) => { const g = G(pyre(-6, -6, 6, 5), pyre(6, -6, 3.4, 4), pyre(6, 6, 2.4, 3)), a = mound(THREE, 11, 0.12, '#8E8880', 3, 0.5); a.position.y = 9.1; g.add(a); return g; } },
    tapuach: { make: () => { const o = mound(THREE, 3.6, 2.3, '#A7A19A', 2, 0.07), c = new THREE.Mesh(lumps(THREE, 6.4, 5, 46, 0.22), new THREE.MeshStandardMaterial({ color: 0x4e4843, roughness: 1 })); o.position.set(0, 9.08, 0); o.add(c); return o; } },
  });
}
const swap = (v, makes, extra = {}) => ({ ...v, ...extra, parts: v.parts.map((p) => (makes[p.id] ? { ...p, ...makes[p.id] } : p)) });
const TS = 2.48;   // (the table's own top is 0.39 of its height and 2 amot long at this scale: 12 tefachim, kl-4-06)
/** the showbread on the table: two stacks of six loaves and the two bowls of frankincense (Leviticus 24:5–7; Menachot 11:5), the House's own */
function showbread() { const g = new THREE.Group(), B = breadParts(); for (const i of [0, 1]) g.add(B.stack(i), B.cup(i)); g.position.y = TS * 0.39 - 1.5; return g; }
const LECHEM = { id: 'lechem', he: 'לחם הפנים ושני הבזיכים', at: [0.4, 2.2, 0.5], ex: [0, 1.6, 0], note: 'שתי מערכות, שש חלות בכל אחת, ושני בזיכים של לבונה. כל שבת מחליפים (ויקרא כד, ה–ח; משנה מנחות יא, ה–ז).', make: showbread };
const wrap = (o, s) => { const g = new THREE.Group(); g.scale.set(...s); g.add(o); return g; };
function build(v) {
  if (v.id === 'menorah') return swap(v, {
    kane: { make: () => cut('67-menora', MH, PICK.kane) }, gviim: { make: () => cut('67-menora', MH, PICK.gviim) },
    kanim: { illus: 'קנים מעוגלים, כמו בתבליט שנמצא ברומא. יש שיטות שהקנים ישרים באלכסון; המקור כאן קובע רק שיש שישה קנים ושבעה נרות.', make: () => cut('67-menora', MH, PICK.kanim) },
    nerot: { make: (T, M) => cut('67-menora', MH, PICK.nerot, (g) => lamps(g, M)) },
    maaravi: { make: (T, M) => { const g = new THREE.Group(); flame(g, M, 0, MH + 0.07, 0.05, 1.35); return g; } }, even: { make: (T, M) => stepStone(M) },
  }, { shitot: v.shitot.map((s) => (s.id === 'rashi' ? { ...s, parts: { kanim: (T, M) => straight(M) } } : { ...s, parts: null })) });
  if (v.id === 'altar' && GOVA1) return outerAltar(v);   // ── bamai-2 ──
  if (v.id === 'kiyor') return swap(v, !POT ? { agan: { at: [0.9, 1.9, 0.9], make: (T, M) => laver('agan', M) }, dadim: { at: [1.36, 1.55, 0.3], make: (T, M) => laver('dadim', M) }, basis: { make: (T, M) => laver('basis', M) }, mochani: { at: [2.3, 1.3, 0.95], make: (T, M) => { const g = winch(M); g.position.x = 2.3; return g; } } } : { agan: { make: (T, M) => basin(M) }, dadim: { at: [1.41, 1.6, 0], make: (T, M) => spouts(M) }, basis: { make: (T, M) => foot(M) }, mochani: { at: [2.1, 1.3, 0.95], make: (T, M) => winch(M) } }, { fit: 5 });
  if (v.id === 'zahav') return swap(v, { guf: { make: () => cut('69-mizbach-zahav', 2, (x, y) => y < 1.77) }, keranot: { make: () => cut('69-mizbach-zahav', 2, (x, y) => y >= 1.77) }, makom: { make: (T, M) => { const g = new THREE.Group(); for (let i = 0; i < 30; i++) { const o = put(g, new THREE.IcosahedronGeometry(0.028 + 0.012 * ((i * 7) % 3), 0), i % 3 ? M.fire : M.red, Math.cos(i * 2.4) * 0.05 * Math.sqrt(i), 1.84, Math.sin(i * 2.4) * 0.05 * Math.sqrt(i)); o.scale.y = 0.7; } return g; } } });
  if (v.id === 'table') {
    const top = () => cut('68-shulchan', TS, (x, y) => y >= 0.85), legs = () => cut('68-shulchan', TS, (x, y) => y < 0.85), s = [10 / 12, 1, 10 / 12];
    return swap({ ...v, parts: [...v.parts, LECHEM] }, { tavla: { make: top }, raglaim: { make: legs } }, { shitot: v.shitot.map((q) => (q.id === 'ry' ? { ...q, parts: { tavla: () => wrap(top(), s), raglaim: () => wrap(legs(), s), lechem: () => wrap(showbread(), s) } } : q)), look: [0, 1.5, 0], fit: 4.8 });
  }
  return v;
}
let NEW = null;
export function vessels() { return OR && kelimOn() ? (NEW = NEW || OLD.map(build)) : OLD; }   // (asked when the viewer opens: the models' files are in by then)
