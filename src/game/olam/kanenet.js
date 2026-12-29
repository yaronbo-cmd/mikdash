/* ── kanenet (29.12.2026) ── olam/kanenet.js — the laver's mukhni as a real machine. ירון 29.12: "צריך לשפר את הכננת של הכיור היא נראית גרסת בטא אפורה. לא
 * קנינו משהו דומה במשי?" — we had one: the wheel here is cut from the Meshy community winch (kehila-29, CC0; tools/kanenet.mjs: two of its spokes with their
 * rim, set eight times round). Its stand is a low winch's and ours is thirteen amot high, so the timbers are ours: squared beams with their arrises taken off,
 * real grain (tools/etz.py), pegs, and bands of COPPER where the model has iron. The two chains are links, not rods. Every measure is the address book's
 * (BOOK.s12.mukhni): the play, the walls and the cameras stay as they were. The form is המחשה (Yoma 37a "גילגלא"). Off: ?kanenet=yashan.
 *   kanenet(cb) → the parts, or null (cb when they have come) · mukhniEtz(P, D, MK, F) → the same R as h135/world.js mukhni() + R.chain(i, points) */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadKli, kelimOn } from '../dmuyot/kelim.js';
import ETZ from '../../../assets/olam/etz.webp';
import ETZN from '../../../assets/olam/etz-n.webp';

export const OLD = (() => { try { return /[?&#]kanenet=yashan\b/.test(String(location.search) + String(location.hash)) || !kelimOn(); } catch (e) { return true; } })();
const V3 = THREE.Vector3, V2 = THREE.Vector2, TAU = Math.PI * 2, UP = new V3(0, 1, 0);
let P = null, wait = null; const cbs = [];
const pic = (u, srgb) => new Promise((ok, no) => new THREE.TextureLoader().load(u, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; ok(t); }, undefined, no));
/** the packed numbers opened to plain ones (scaled as they are they would be cut at 1) */
function plain(g) { const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const A = g.attributes[k], v = new Float32Array(A.count * A.itemSize); for (let i = 0; i < A.count; i++) for (let j = 0; j < A.itemSize; j++) v[i * A.itemSize + j] = A.getComponent(i, j); o.setAttribute(k, new THREE.BufferAttribute(v, A.itemSize)); } o.setIndex(g.index); return o.toNonIndexed(); }
export function kanenet(cb) {
  if (OLD) return null; if (P) return P;
  if (cb && !cbs.includes(cb)) cbs.push(cb);
  if (!wait) wait = Promise.all([loadKli('29-kanenet-galgal'), pic(ETZ, true), pic(ETZN)]).then(([s, map, normalMap]) => {
    const q = {}; let m = null; s.updateMatrixWorld(true);
    s.traverse((o) => { if (!o.isMesh) return; const n = o.name || (o.parent && o.parent.name); q[/^b/.test(n) ? 'b' : 'a'] = plain(o.geometry).applyMatrix4(o.matrixWorld); m = m || o.material.clone(); });
    m.map.anisotropy = 4; m.metalness = 0; m.metalnessMap = null; m.side = THREE.DoubleSide; m.color.setRGB(1, 1, 1);
    // (the model's grey iron → copper: the grey is where the picture has no warmth)
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      { vec3 q = diffuseColor.rgb; float iron = 1. - smoothstep(.36, .56, (q.r - q.b) / max(q.r, .004)); diffuseColor.rgb = mix(min(q * vec3(2.75, 2.25, 1.75), vec3(.9)), vec3(.62, .27, .1) * (.55 + 5. * q.g), iron); metalnessFactor = .6 * iron; roughnessFactor = mix(roughnessFactor, .42, iron); }`); };
    m.customProgramCacheKey = () => 'kanenet';
    const wood = (c) => new THREE.MeshStandardMaterial({ color: c, map, normalMap, normalScale: new V2(0.9, 0.9), roughness: 0.86 });
    P = { galgal: q, gm: m, wood: wood('#EAD9C6'), dark: wood('#B79C84'), light: wood('#FBF0E2'), cu: new THREE.MeshStandardMaterial({ color: '#B0703F', roughness: 0.4, metalness: 0.7 }), red: new THREE.MeshStandardMaterial({ color: '#A8342A', roughness: 0.9 }) };
    for (const f of cbs.splice(0)) try { f(P); } catch (e) { /* */ }
  }).catch((e) => { try { console.warn('kanenet', e && e.message); } catch (x) { /* */ } });
  return P;
}

let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** a squared beam along +y (0 … L), w × d, its four arrises and its ends taken off; the grain runs along it (a tile = 2 amot × 6) */
export function timber(L, w, d, c = Math.min(w, d) * 0.13) {
  const x = w / 2, z = d / 2, S = [[x - c, -z], [x, -z + c], [x, z - c], [x - c, z], [-x + c, z], [-x, z - c], [-x, -z + c], [-x + c, -z]], p = [], n = [], u = [], u0 = rnd(), v0 = rnd();
  const tri = (a, b, e, ua, ub, ue) => { const N = b.clone().sub(a).cross(e.clone().sub(a)).normalize(); for (const q of [a, b, e]) { p.push(q.x, q.y, q.z); n.push(N.x, N.y, N.z); } u.push(...ua, ...ub, ...ue); };
  const quad = (a, b, e, f, ...t) => { tri(a, b, e, t[0], t[1], t[2]); tri(a, e, f, t[0], t[2], t[3]); };
  let s = 0; const k = (q) => 1 - (c * 1.4) / Math.max(w, d) * q, at = (i, y, q) => new V3(S[i % 8][0] * k(q), y, S[i % 8][1] * k(q));
  for (let i = 0; i < 8; i++) { const j = i + 1, l = Math.hypot(S[j % 8][0] - S[i][0], S[j % 8][1] - S[i][1]), a = u0 + s / 2, b = u0 + (s + l) / 2; s += l;
    const ys = [0, c, L - c, L], e = [1, 0, 0, 1]; for (let r = 0; r < 3; r++) quad(at(i, ys[r], e[r]), at(i, ys[r + 1], e[r + 1]), at(j, ys[r + 1], e[r + 1]), at(j, ys[r], e[r]), [a, v0 + ys[r] / 6], [a, v0 + ys[r + 1] / 6], [b, v0 + ys[r + 1] / 6], [b, v0 + ys[r] / 6]);
    for (const [y, sg] of [[0, 1], [L, -1]]) { const A = at(i, y, 1), B = at(j, y, 1), O = new V3(0, y, 0), t = (q) => [u0 + q.x / 2, v0 + q.z / 2]; sg > 0 ? tri(O, A, B, t(O), t(A), t(B)) : tri(O, B, A, t(O), t(B), t(A)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g;
}
/** a turned piece: the profile [r, y] about +y, the grain along it */
function turned(pts, seg = 20, a0 = 0, a1 = TAU) { const L = new THREE.LatheGeometry(pts.map(([r, y]) => new V2(r, y)), seg, a0, a1), U = L.attributes.uv, Q = L.attributes.position, R = Math.max(...pts.map((q) => q[0])); for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * Math.max(1, Math.round(TAU * R / 2)), Q.getY(i) / 6 + 0.3); return L; }
/** pieces by material, joined into one mesh each at the end */
class Bag {
  constructor() { this.m = new Map(); }
  add(mat, g, mx) { if (g.index) g = g.toNonIndexed(); if (mx) g.applyMatrix4(mx); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this; }
  beam(mat, a, b, w, d = w, turn = 0) { const A = new V3(...a), B = new V3(...b), dir = B.clone().sub(A), L = dir.length(); dir.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(UP, dir); if (turn) q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, turn)); return this.add(mat, timber(L, w, d), new THREE.Matrix4().compose(A, q, new V3(1, 1, 1))); }
  box(mat, x0, y0, z0, x1, y1, z1, along = 'y') { const q = new THREE.Matrix4(), X = x1 - x0, Y = y1 - y0, Z = z1 - z0; let g;
    if (along === 'x') { g = timber(X, Y, Z); q.makeRotationZ(-Math.PI / 2).setPosition(x0, (y0 + y1) / 2, (z0 + z1) / 2); } else if (along === 'z') { g = timber(Z, X, Y); q.makeRotationX(Math.PI / 2).setPosition((x0 + x1) / 2, (y0 + y1) / 2, z0); } else { g = timber(Y, X, Z); q.makeTranslation((x0 + x1) / 2, y0, (z0 + z1) / 2); }
    return this.add(mat, g, q); }
  /** a turned piece whose axis is z, its 0 at (x, y, z) */
  turnZ(mat, pts, x, y, z, seg, a0, a1) { return this.add(mat, turned(pts, seg, a0, a1), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, z)); }
  stud(mat, x, y, z, nx, ny, nz, r = 0.055) { const g = new THREE.SphereGeometry(r, 8, 4, 0, TAU, 0, Math.PI / 2); return this.add(mat, g, new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromUnitVectors(UP, new V3(nx, ny, nz)), new V3(1, 0.7, 1))); }
  /** a copper band round a standing beam, with its studs */
  band(mat, x, z, w, y, h = 0.3) { const o = w / 2 + 0.025; for (const [a, b, c, d] of [[-o, -o, o, -w / 2 + 0.01], [-o, w / 2 - 0.01, o, o], [-o, -o, -w / 2 + 0.01, o], [w / 2 - 0.01, -o, o, o]]) this.add(mat, new THREE.BoxGeometry(c - a, h, d - b), new THREE.Matrix4().makeTranslation(x + (a + c) / 2, y, z + (b + d) / 2)); for (const s of [-1, 1]) for (const t of [-0.17, 0.17]) { this.stud(mat, x + s * o, y, z + t * w / 0.6, s, 0, 0); this.stud(mat, x + t * w / 0.6, y, z + s * o, 0, 0, s); } return this; }
  into(G, name) { for (const [mat, L] of this.m) { const g = mergeGeometries(L), o = new THREE.Mesh(g, mat); for (const q of L) q.dispose(); o.castShadow = o.receiveShadow = true; o.name = name; G.add(o); } return G; }
}
/* one link of the chain, long along y */
const LINK = 0.18; let LG = null, CG = null;
function linkGeo() { if (!LG) { LG = new THREE.TorusGeometry(0.07, 0.026, 5, 10); LG.scale(1, 1.62, 1); LG.userData.shared = true; } return LG; }
/** one turn of the chain round the drum (its axis z) */
function coilGeo(r) { if (CG) return CG; const n = Math.round(TAU * r / LINK), L = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, m = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(r, 0, 0)).multiply(new THREE.Matrix4().makeRotationY(i % 2 ? 0.8 : -0.8)); L.push(linkGeo().clone().applyMatrix4(m)); } CG = mergeGeometries(L); CG.userData.shared = true; return CG; }

export function mukhniEtz(P, D, MK, F) {
  seed = 5; const R = {}, B = new Bag(), x = MK.x, AX = MK.axle.y, w = MK.postW, h = w / 2, WZ = MK.wheel.z, WR = MK.wheel.r, { wood, dark, light, cu } = P, tor = (r, t, X, Y, Z) => B.add(cu, new THREE.TorusGeometry(r, t, 8, 24), new THREE.Matrix4().makeTranslation(X, Y, Z));
  // the two posts on their soles, the head of each round the axle; the double arm from each post to under the axle
  for (const [z, s] of [[MK.posts[0], 1], [MK.posts[1], -1]]) {
    B.box(wood, x - h, F, z - h, x + h, AX + 0.75, z + h); B.box(dark, x - 0.5, F, z - 0.42, x + 0.5, F + 0.34, z + 0.42, 'x');
    for (const y of [F + 1.2, MK.arm.y0 - 0.45, AX - 0.62]) B.band(cu, x, z, w, y); B.band(cu, x, z, w, AX + 0.56, 0.16);
    for (const q of [-1, 1]) { tor(0.27, 0.06, x, AX, z + q * (h + 0.03)); }
    for (const dx of [-0.24, 0.24]) { B.beam(wood, [x + dx, MK.arm.y0, z + s * h], [x + dx, AX - 0.15, z + s * 2.6], 0.2); B.stud(cu, x + dx + Math.sign(dx) * 0.1, MK.arm.y0 + 0.2, z + s * (h + 0.14), Math.sign(dx), 0, 0); }
    B.box(wood, x - 0.42, AX - 0.52, z + s * 2.5 - 0.12, x + 0.42, AX - 0.28, z + s * 2.5 + 0.12, 'x');   // (the cross-piece that joins the pair under the drum)
  }
  // the guide of each chain, on its arm
  for (const cz of MK.chains.z) { B.add(dark, new THREE.TorusGeometry(0.19, 0.07, 8, 18), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, MK.chains.guideY, cz)); B.box(dark, x + 0.18, MK.chains.guideY - 0.07, cz - 0.07, x + 0.95, MK.chains.guideY + 0.07, cz + 0.07, 'x'); }
  // the brake's post
  const bz = MK.brake.z, [pvx, pvy] = MK.brake.pivot, [shx, shy] = MK.brake.shoe, [hx, hy] = MK.brake.handle;
  B.box(wood, pvx - 0.17, F, bz - 0.17, pvx + 0.17, pvy + 0.1, bz + 0.17); B.box(dark, pvx - 0.36, F, bz - 0.3, pvx + 0.36, F + 0.26, bz + 0.3, 'x'); B.band(cu, pvx, bz, 0.34, pvy - 0.32, 0.18); B.band(cu, pvx, bz, 0.34, F + 1, 0.18);
  // the platform: planks on two bearers, legs with their braces, a rail on either side; the stairs with their strings
  const [px0, pz0, px1, pz1] = MK.platform.box, PY = MK.platform.y, n = 6, pw = (pz1 - pz0) / n;
  for (let i = 0; i < n; i++) B.box(i % 3 === 1 ? light : wood, px0 - 0.06 * (i % 2), PY - 0.14, pz0 + i * pw + 0.012, px1 + 0.05 * ((i + 1) % 2), PY, pz0 + (i + 1) * pw - 0.012, 'x');
  for (const X of [px0 + 0.2, px1 - 0.2]) { B.box(dark, X - 0.14, PY - 0.42, pz0 - 0.1, X + 0.14, PY - 0.14, pz1 + 0.1, 'z'); for (const Z of [pz0 + 0.2, pz1 - 0.2]) { B.box(wood, X - 0.17, F, Z - 0.17, X + 0.17, PY - 0.42, Z + 0.17); B.band(cu, X, Z, 0.34, PY - 0.62, 0.16); } }
  for (const Z of [pz0 + 0.2, pz1 - 0.2]) { B.beam(dark, [px0 + 0.2, F + 5.5, Z], [px0 + 1.9, PY - 0.3, Z], 0.17); B.beam(dark, [px1 - 0.2, F + 5.5, Z], [px1 - 1.9, PY - 0.3, Z], 0.17); B.box(dark, px0 + 0.2, F + 5.3, Z - 0.09, px1 - 0.2, F + 5.54, Z + 0.09, 'x'); }
  for (const Z of [pz0 + 0.06, pz1 - 0.06]) { for (const X of [px0 + 0.45, (px0 + px1) / 2 + 0.2, px1 - 0.08]) B.box(wood, X - 0.075, PY, Z - 0.075, X + 0.075, PY + 1.06, Z + 0.075); B.box(light, px0 + 0.34, PY + 1.02, Z - 0.09, px1 + 0.04, PY + 1.16, Z + 0.09, 'x'); B.box(wood, px0 + 0.4, PY + 0.5, Z - 0.045, px1, PY + 0.62, Z + 0.045, 'x'); }
  const [sx0, sz0, sx1, sz1] = MK.stairs.box, ns = 18, dx = (sx1 - sx0) / ns;
  for (let i = 0; i < ns; i++) { const y = F + ((PY - F) * (i + 1)) / ns; B.box(i % 4 === 2 ? wood : light, sx0 + i * dx - 0.05, y - 0.12, sz0 + 0.3, sx0 + (i + 1) * dx + 0.03, y, sz1 - 0.3, 'z'); }
  for (const Z of [sz0 + 0.36, sz1 - 0.36]) B.beam(dark, [sx0 - 0.05, F, Z], [sx1, PY - 0.36, Z], 0.34, 0.14);
  B.into(D, 'h135-etz');

  // the axle and all that turns with it
  const axle = new THREE.Group(), C = new Bag(); axle.position.set(x, AX, 0); D.add(axle); R.axle = axle;
  const rd = MK.drum.rDraw, z0 = MK.axle.z0, z1 = MK.axle.z1;
  C.turnZ(dark, [[0, z0], [MK.axle.r - 0.04, z0], [MK.axle.r, z0 + 0.05], [MK.axle.r, z1 - 0.05], [MK.axle.r - 0.04, z1], [0, z1]], 0, 0, 0, 18);
  const a = MK.drum.z - MK.drum.L / 2, b = MK.drum.z + MK.drum.L / 2, m0 = MK.chains.grooves[0][1] + 0.12, m1 = MK.chains.grooves[1][0] - 0.12;
  C.turnZ(light, [[rd, a], [rd, m0], [rd + 0.07, m0 + 0.12], [rd + 0.07, m1 - 0.12], [rd, m1], [rd, b]], 0, 0, 0, 22);
  const disc = (z, r, t, rim) => { C.turnZ(wood, [[0.1, z - t], [r - 0.03, z - t], [r, z - t + 0.03], [r, z + t - 0.03], [r - 0.03, z + t], [0.1, z + t]], 0, 0, 0, 26); if (rim) C.turnZ(cu, [[r - 0.01, z - t * 0.6], [r + 0.025, z - t * 0.6], [r + 0.025, z + t * 0.6], [r - 0.01, z + t * 0.6]], 0, 0, 0, 26); };
  for (const [g0, g1] of MK.chains.grooves) { disc(g0 - 0.05, 0.42, 0.045); disc(g1 + 0.05, 0.42, 0.045); } disc(a, 0.47, 0.07, true); disc(b, 0.47, 0.07, true);
  for (const z of [m0 + 0.3, m1 - 0.3]) C.turnZ(cu, [[rd + 0.06, z - 0.08], [rd + 0.1, z - 0.08], [rd + 0.1, z + 0.08], [rd + 0.06, z + 0.08]], 0, 0, 0, 22);
  C.into(axle, 'h135-axle'); R.drum = axle.children[axle.children.length - 1];
  R.wound = []; for (const [g0] of MK.chains.grooves) for (let i = 0; i < MK.chains.coils; i++) { const c = new THREE.Mesh(coilGeo(rd + 0.05), cu); c.rotation.z = i * 0.27; c.position.z = g0 + MK.chains.pitch * (i + 0.5); c.userData.i = i; axle.add(c); R.wound.push(c); }

  // the wheel: eight spokes with their felloes (the model), the nave, the copper clasps over the joints, the eight turned handles
  const wheel = new THREE.Group(), W = new Bag(), S = WR + 0.16; wheel.position.z = WZ; axle.add(wheel); R.wheel = wheel;
  { const L = []; for (let i = 0; i < 8; i++) { const g = P.galgal[i % 2 ? 'b' : 'a'].clone(); g.applyMatrix4(new THREE.Matrix4().makeRotationZ(i * TAU / 8).multiply(new THREE.Matrix4().makeScale(S, S, S * 0.8))); L.push(g); } const o = new THREE.Mesh(mergeGeometries(L), P.gm); o.castShadow = o.receiveShadow = true; o.name = 'h135-galgal'; wheel.add(o); }
  W.turnZ(wood, [[0.2, -0.3], [0.9, -0.3], [0.97, -0.23], [0.97, 0.23], [0.9, 0.3], [0.2, 0.3]], 0, 0, 0, 36);
  for (const q of [-1, 1]) { const s = (y) => q * y, prof = [[0.12, s(0.29)], [0.74, s(0.29)], [0.74, s(0.33)], [0.7, s(0.35)], [0.42, s(0.35)], [0.38, s(0.5)], [0.3, s(0.56)], [0, s(0.56)]]; W.turnZ(cu, q > 0 ? prof : prof.slice().reverse(), 0, 0, 0, 32); for (let i = 0; i < 8; i++) { const t = (i + 0.5) * TAU / 8; W.stud(cu, Math.cos(t) * 0.57, Math.sin(t) * 0.57, s(0.35), 0, 0, q, 0.06); } }
  for (let i = 0; i < 8; i++) { const t = (i + 0.5) * TAU / 8, half = 0.085, r0 = S * 0.835, r1 = S * 0.985, hz = 0.262, prof = [[r0, -hz], [r1, -hz], [r1, hz], [r0, hz], [r0, -hz]];
    // (a lathe piece's angle runs from +z to +x about y; turned onto z it runs from −y to +x)
    W.turnZ(cu, prof, 0, 0, 0, 4, t + Math.PI / 2 - half, half * 2); for (const q of [-1, 1]) { const g = new THREE.RingGeometry(r0, r1, 4, 1, t - half, half * 2); if (q < 0) g.rotateY(Math.PI).rotateZ(2 * t - Math.PI); W.add(cu, g, new THREE.Matrix4().makeTranslation(0, 0, q * hz)); for (const e of [0.87, 0.95]) W.stud(cu, Math.cos(t) * S * e, Math.sin(t) * S * e, q * hz, 0, 0, q, 0.05); } }
  for (let i = 0; i < MK.wheel.handles; i++) { const t = (i / MK.wheel.handles) * TAU + 0.2, X = Math.cos(t) * (WR - 0.02), Y = Math.sin(t) * (WR - 0.02);
    W.turnZ(light, [[0.05, 0.2], [0.065, 0.3], [0.09, 0.42], [0.095, 0.55], [0.07, 0.7], [0.095, 0.78], [0.08, 0.85], [0, 0.87]], X, Y, 0, 12); W.turnZ(cu, [[0.06, 0.24], [0.12, 0.24], [0.12, 0.3], [0.06, 0.31]], X, Y, 0, 12); if (!i) W.turnZ(P.red, [[0.09, 0.44], [0.106, 0.46], [0.106, 0.62], [0.08, 0.64]], X, Y, 0, 12); }   // (the red cord on one: the eye counts the turns)
  W.into(wheel, 'h135-wheel');

  // the two chains: links, hung from their lugs up (so that they go down with the laver, and do not slide)
  const cap = Math.ceil((MK.chains.len + 3) / LINK), M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), tw = [new THREE.Quaternion().setFromAxisAngle(UP, 0.35), new THREE.Quaternion().setFromAxisAngle(UP, 0.35 + Math.PI / 2)], one = new V3(1, 1, 1), at = new V3(), dir = new V3();
  R.links = MK.chains.z.map((cz, i) => { const o = new THREE.InstancedMesh(linkGeo(), cu, cap); o.castShadow = true; o.frustumCulled = false; o.name = 'h135-chain'; D.add(o); return { o, key: '', userData: { cz, side: i ? 1 : -1 } }; });
  R.chain = (c, pts) => { const key = pts.map((p) => p.x.toFixed(3) + p.y.toFixed(3) + p.z.toFixed(3)).join(); if (key === c.key) return; c.key = key; let k = 0, left = 0;
    for (let i = 0; i < pts.length - 1; i++) { const L = pts[i].distanceTo(pts[i + 1]); if (L < 1e-4) continue; dir.copy(pts[i + 1]).sub(pts[i]).divideScalar(L); q0.setFromUnitVectors(UP, dir); let s = left; for (; s < L && k < cap; s += LINK, k++) { at.copy(pts[i]).addScaledVector(dir, s); c.o.setMatrixAt(k, M4.compose(at, q0.clone().multiply(tw[k % 2]), one)); } left = s - L; }
    c.o.count = k; c.o.instanceMatrix.needsUpdate = true; };

  // the brake: the lever on its copper pin, the shoe, the turned knob in the hand
  const lever = new THREE.Group(), V = new Bag(); lever.position.set(pvx, pvy, bz); D.add(lever); R.lever = lever;
  V.beam(dark, [0, -0.1, 0], [shx + 0.2 - pvx, shy - pvy, 0], 0.2); V.beam(wood, [0, -0.1, 0], [hx - pvx, hy - pvy, 0], 0.18); V.turnZ(cu, [[0, -0.26], [0.13, -0.26], [0.13, 0.26], [0, 0.26]], 0, 0, 0, 16);
  { const d = new V3(hx - pvx, hy - pvy, 0).normalize(), m = new THREE.Matrix4().compose(new V3(hx - pvx, hy - pvy, 0), new THREE.Quaternion().setFromUnitVectors(UP, d), one); V.add(light, turned([[0.1, -0.42], [0.15, -0.36], [0.12, -0.3], [0.2, -0.24], [0.29, -0.12], [0.32, 0.02], [0.28, 0.17], [0.17, 0.28], [0, 0.32]], 24), m); V.add(cu, turned([[0.09, -0.5], [0.14, -0.5], [0.14, -0.41], [0.09, -0.41]], 20), m); }
  V.into(lever, 'h135-lever'); const knob = new THREE.Object3D(); knob.position.set(hx - pvx, hy - pvy, 0); lever.add(knob); R.knob = knob;
  const shoe = new THREE.Group(), H = new Bag(); H.box(wood, -0.04, -0.48, -0.2, 0.16, 0.48, 0.2); H.box(dark, -0.14, -0.44, -0.17, -0.02, 0.44, 0.17); for (const y of [-0.3, 0.3]) H.stud(cu, 0.16, y, 0, 1, 0, 0); H.into(shoe, 'h135-shoe'); shoe.position.set(shx + 0.12 - pvx, shy - pvy, 0); lever.add(shoe); R.shoe = shoe; shoe.userData.x0 = shoe.position.x;
  // the tongue the spokes pass
  const tg = new THREE.Group(), G = new Bag(); tg.position.set(...MK.tongue); G.box(light, -0.9, -0.03, -0.04, 0, 0.03, 0.04, 'x'); G.into(tg, 'h135-tongue'); D.add(tg); R.tongue = tg;
  return R;
}
/** the rack of the plugs, of the same timber */
export function rackEtz(P, D, rx, rz, y, r, F) { const B = new Bag(); B.box(P.wood, rx - 0.12, F, rz - 0.12, rx + 0.12, y, rz + 0.12); B.box(P.wood, rx - 0.15, y - 0.08, rz - r - 0.15, rx + 0.15, y + 0.06, rz + r + 0.15, 'z'); B.band(P.cu, rx, rz, 0.24, y - 0.25, 0.12); B.into(D, 'h135-rack'); }
