/* ── build 140 ── h140/world0.js — stage 0 "התכנון" in the one world, drawn from the save (spec v5 §0 "כל פעולה משנה גם את המסמך וגם
 * את העולם", §3 "מה נשאר בעולם", §6, §14.10). Every place from BOOK.s00 (grid.js, rule 65).
 *  · THE OLD HOUSE (§0, §14.10; Ant. 15.388–389): on the Heichal's address, door east, modest — weathered grey stone, a tall porch over a
 *    lower hall, a low court wall round it. Whole and protected all through stage 0 and stage 01: nothing touches it (a solid it keeps).
 *  · THE YARD OF THE PREPARATIONS (§6): the approvals board with its three slots (a document in its slot lights it), the scroll's stand,
 *    the wax tablets' table, the heaps and the rows of wagons that the tablets stamped (§3.3 "חצר ההכנות מתמלאת"), the test rig with the
 *    stone that held, the sample wall in its two halves (gold smooth, drafted rows).
 *  · THE DRAFTING TABLE (§3.2) south of the old house; the golden model on it once all four are at level C (§7).
 *  · ON THE MOUNT: a stake with a pennant at every survey station measured (§3.1), seen from afar; the fill's gold ghost over the depth
 *    points (§3.1, "רוח המילוי"); the plan's locked lines as pale gold on the ground (§3.2) — after the ending a region whose four
 *    level-A sheets are done shows them in full gold (§14.3).
 *  · the act's own things stand where the world's are while it runs (the world's ones at its station hidden then). */
import { BEIT } from '../olam/tnu-beit.js';
import { s0v2On } from '../s0v2/on.js';
import { BOOK } from '../world/grid.js';
import { shownGround } from '../h139/act3d.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

const E0 = (id) => BOOK.s00.entries.find((e) => e.id === id);
export const W0 = { X: null, g: null, key: '', mats: null, house: null, pulse: 0, glow: [] };
const gnd = (X, x, z) => shownGround(X, x, z);
function mats(X) {
  if (W0.mats) return W0.mats; const T = X.THREE, std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  W0.mats = {
    old: std('#A89C86', { flatShading: true }), old2: std('#968A74', { flatShading: true }), roof: std('#8A7C66', { flatShading: true }), dark: std('#2E261C'),
    wood: std('#7A5A3A', { flatShading: true }), wood2: std('#94704A', { flatShading: true }), wax: std('#C9A24A', { roughness: 0.55 }), parch: std('#E8DCC0'),
    papyrus: std('#D9C79A'), stone: std('#E2D6BA', { flatShading: true }), stone2: std('#D6C8AA', { flatShading: true }), gilt: std('#E8C25A', { metalness: 0.6, roughness: 0.35, emissive: '#5A3A00', emissiveIntensity: 0.3 }),
    flag: std('#C8402E', { side: T.DoubleSide }), flagGold: std('#FFD24A', { side: T.DoubleSide, emissive: '#7A5200', emissiveIntensity: 0.4 }),
    ghost: new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.22, depthWrite: false }),
    lineGold: new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.95, depthWrite: false }),
    linePale: new T.MeshBasicMaterial({ color: '#FFE9A0', transparent: true, opacity: 0.42, depthWrite: false }),
    slotOn: std('#FFD24A', { emissive: '#B07A00', emissiveIntensity: 0.7 }), slotOff: std('#3A2C1E'), cart: std('#6A4A2A', { flatShading: true }),
    green: std('#7CC06A', { emissive: '#2A5A20', emissiveIntensity: 0.4 }), yellow: std('#E8C040', { emissive: '#5A4A00', emissiveIntensity: 0.4 }),
  };
  return W0.mats;
}
const clear = (G) => { for (let i = G.children.length - 1; i >= 0; i--) { const o = G.children[i]; G.remove(o); o.traverse && o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } };
function box(X, D, mat, w, h, d, x, y, z, name = 'h140') { const T = X.THREE, m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.name = name; D.add(m); return m; }
function cyl(X, D, mat, r0, r1, h, x, y, z, seg = 10) { const T = X.THREE, m = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; D.add(m); return m; }
/** a ribbon on the shown ground from a to b (w wide), a hand over it */
export function groundLine(X, D, mat, a, b, w = 1.2, up = 0.35) {
  const T = X.THREE, L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.round(L / 5)), sx = -(b.z - a.z) / (L || 1), sz = (b.x - a.x) / (L || 1), pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; for (const k of [-w / 2, w / 2]) { const px = x + sx * k, pz = z + sz * k; pos.push(px, gnd(X, px, pz) + up, pz); } if (i) { const q = i * 2; idx.push(q - 2, q, q - 1, q - 1, q, q + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat); m.renderOrder = 3; m.name = 'h140-line'; D.add(m); return m;
}
/** the region's point by id ('c1', 'p3', 'd2', 'o1') in the world */
export const pointOf = (region, id) => { const P = BOOK.s00.points[region]; return P && P[id] ? { x: P[id].x, z: P[id].z } : null; };

/** the old house (§14.10): the porch 60 wide and 60 high on the east, the hall behind it lower and narrower, the court wall round them */
/** ── tnufa ── (ירון 23.12: "להסיר את הבית מכל המשחקונים עד שנבנה, חוץ מסמן סמלי") in stages 0–2 the house is NOT drawn: only its
 *  place, a low pale podium with a gold rope round the future house on four short stakes. ?bayit=1 brings the old house back. */
const houseOn = () => { try { return new URLSearchParams(location.search).get('bayit') === '1'; } catch (e) { return false; } };
function houseMark(X, D, H, cx, cz, y0) {
  const Mt = mats(X), T = X.THREE, G = new T.Group(); G.name = 'h140-housemark'; D.add(G);
  const b = (mat, w, h, d, x, y, z) => box(X, G, mat, w, h, d, x, y, z, 'h140-housemark');
  const gold = new T.MeshBasicMaterial({ color: '#FFD24A' });
  const c = [[H.x0, H.z0], [H.x1, H.z0], [H.x1, H.z1], [H.x0, H.z1]];
  for (let i = 0; i < 4; i++) {
    const [ax, az] = c[i], [bx, bz] = c[(i + 1) % 4], L = Math.hypot(bx - ax, bz - az);
    const ya = gnd(X, ax, az), yb = gnd(X, bx, bz);
    b(Mt.wood || Mt.old, 0.6, 3, 0.6, ax, ya + 1.5, az);
    const r = new T.Mesh(new T.BoxGeometry(L, 0.18, 0.18), gold); r.position.set((ax + bx) / 2, (ya + yb) / 2 + 2.6, (az + bz) / 2); r.rotation.y = -Math.atan2(bz - az, bx - ax); r.name = 'h140-housemark'; G.add(r);
  }
  W0.house = { x0: H.x0, x1: H.x1, z0: H.z0, z1: H.z1, y0 };
  return G;
}
function oldHouse(X, D) {
  const H = BOOK.s00.oldhouse, Mt = mats(X), cx = (H.x0 + H.x1) / 2, cz = (H.z0 + H.z1) / 2;
  let y0 = Infinity; for (const [x, z] of [[H.x0, H.z0], [H.x1, H.z0], [H.x0, H.z1], [H.x1, H.z1], [cx, cz]]) y0 = Math.min(y0, gnd(X, x, z));
  if (!houseOn()) return houseMark(X, D, H, cx, cz, y0);
  const T = X.THREE, G = new T.Group(); G.name = 'h140-oldhouse'; D.add(G);
  const b = (mat, w, h, d, x, y, z) => box(X, G, mat, w, h, d, x, y, z, 'h140-oldhouse');
  // its podium (the ground under it is not level: the house stands on a low base of its own)
  b(Mt.old2, 64, 4, 64, cx, y0 + 1, cz);
  // the court wall, low, with the opening east
  for (const s of [-1, 1]) b(Mt.old2, 64, 3, 1.5, cx, y0 + 4.5, cz + s * 31.2);
  b(Mt.old2, 1.5, 3, 64, H.x0 - 1.2, y0 + 4.5, cz);
  for (const s of [-1, 1]) b(Mt.old2, 1.5, 3, 22, H.x1 + 1.2, y0 + 4.5, cz + s * 21);
  // the hall (lower, behind) and the porch (tall, east)
  b(Mt.old, 40, 36, 26, cx - 8, y0 + 3 + 18, cz);
  b(Mt.roof, 41, 1.2, 27, cx - 8, y0 + 3 + 36.6, cz);
  b(Mt.old, 10, 54, 46, H.x1 - 9, y0 + 3 + 27, cz);
  b(Mt.roof, 11, 1.4, 47, H.x1 - 9, y0 + 3 + 54.7, cz);
  // the door east (20 high, the opening dark), courses scored on the porch's face
  b(Mt.dark, 0.4, 20, 10, H.x1 - 3.9, y0 + 3 + 10, cz);
  for (let k = 1; k < 9; k++) b(Mt.old2, 0.25, 0.3, 46.2, H.x1 - 3.95, y0 + 3 + k * 6, cz);
  W0.house = { x0: H.x0, x1: H.x1, z0: H.z0, z1: H.z1, y0 };
  return G;
}
/** the approvals board (§3.4, §14.2): an upright wooden board with three slots — the scroll, the plan, the tablets; a slot lit when its
 *  document is in it; the wax strips of the passed checks beside each slot (§15.1) */
function board(X, D, s0) {
  const Mt = mats(X), e = E0('yard:board'), y = gnd(X, e.x, e.z), T = X.THREE, G = new T.Group(); G.position.set(e.x, y, e.z); G.rotation.y = -Math.PI / 2 + 0.5; G.name = 'h140-board'; D.add(G);
  for (const s of [-1, 1]) box(X, G, Mt.wood, 0.5, 6, 0.5, s * 3.4, 3, 0);
  box(X, G, Mt.wood2, 7.4, 4, 0.4, 0, 4.2, 0);
  const IN = s0 ? s0.slots || {} : {};
  ['seker', 'gram', 'kamut'].forEach((k, i) => {
    const x = (i - 1) * 2.3, on = !!IN[k];
    box(X, G, on ? Mt.slotOn : Mt.slotOff, 1.6, 2.6, 0.2, x, 4.3, 0.25);
    if (on) {   // the document in its slot
      if (k === 'seker') cyl(X, G, Mt.parch, 0.32, 0.32, 1.9, x, 4.3, 0.55).rotation.z = Math.PI / 2;
      if (k === 'gram') box(X, G, Mt.papyrus, 1.3, 2.1, 0.15, x, 4.3, 0.5);
      if (k === 'kamut') box(X, G, Mt.wax, 1.2, 1.9, 0.25, x, 4.3, 0.5);
    }
  });
  return G;
}
function lectern(X, D, s0) {   // the scroll's stand, with the scroll open on it
  const Mt = mats(X), e = E0('yard:scroll'), y = gnd(X, e.x, e.z);
  box(X, D, Mt.wood, 0.4, 3, 0.4, e.x, y + 1.5, e.z);
  const top = box(X, D, Mt.wood2, 2.6, 0.2, 1.6, e.x, y + 3.1, e.z); top.rotation.x = -0.35;
  if (!(s0 && s0.slots && s0.slots.seker)) { const s = cyl(X, D, Mt.parch, 0.22, 0.22, 2.4, e.x, y + 3.4, e.z); s.rotation.z = Math.PI / 2; }
}
function waxTable(X, D, B, s0) {
  const Mt = mats(X), e = E0('yard:wax'), y = gnd(X, e.x, e.z);
  if (!(B && B.k === 'kamut')) {
    box(X, D, Mt.wood2, 7, 0.35, 4, e.x, y + 2.6, e.z);
    for (const [dx, dz] of [[-3.2, -1.7], [3.2, -1.7], [-3.2, 1.7], [3.2, 1.7]]) box(X, D, Mt.wood, 0.35, 2.6, 0.35, e.x + dx, y + 1.3, e.z + dz);
    if (!(s0 && s0.slots && s0.slots.kamut)) for (const s of [-1, 1]) { box(X, D, Mt.wood, 2.4, 0.2, 3.2, e.x + s * 1.3, y + 2.9, e.z); box(X, D, Mt.wax, 2.1, 0.08, 2.9, e.x + s * 1.3, y + 3.02, e.z); }
  }
  // the heaps and the rows of wagons that the tablets stamped (a mark per group of ten; at most a few rows)
  const h = (s0 && s0.heaps) || {}, hp = E0('yard:heaps'), hy = gnd(X, hp.x, hp.z);
  const stones = Math.min(24, Math.round(((h.long | 0) + (h.short | 0) + (h.corner | 0)) / 10));
  for (let i = 0; i < stones; i++) box(X, D, i % 2 ? Mt.stone : Mt.stone2, i % 3 ? 3 : 2, 1.3, 1.6, hp.x + (i % 6) * 3.4, hy + 0.65 + Math.floor(i / 12) * 1.3, hp.z + (Math.floor(i / 6) % 2) * 2.2);
  if (h.giant) box(X, D, Mt.stone, 8, 2.4, 3.6, hp.x + 8, hy + 1.2, hp.z - 6);
  const carts = Math.min(10, Math.round((h.cart | 0) / 10));
  for (let i = 0; i < carts; i++) { const x = hp.x - 4 - i * 4.2, z = hp.z + 8; box(X, D, Mt.cart, 3, 1.2, 2, x, hy + 1.2, z); for (const s of [-1, 1]) { const w = cyl(X, D, Mt.wood, 0.7, 0.7, 0.3, x, hy + 0.7, z + s * 1.1, 10); w.rotation.x = Math.PI / 2; } }
}
function rig(X, D, B, s0) {   // the test rig: a base, the stone on its two props, the weight's frame over it
  if (B && B.k === 'ishur' && B.station === 'yard:rig') return;
  const Mt = mats(X), e = E0('yard:rig'), y = gnd(X, e.x, e.z);
  box(X, D, Mt.old2, 9, 0.6, 3, e.x, y + 0.3, e.z);
  const passed = s0 && Object.keys(s0.sheets || {}).some((k) => k.startsWith('ishur:'));
  for (const dx of [-2.2, 2.2]) box(X, D, Mt.wood, 0.6, 1.4, 0.6, e.x + dx, y + 1.3, e.z);
  box(X, D, Mt.stone, 8, 1.2, 1.6, e.x, y + 2.6, e.z);
  for (const dx of [-4.2, 4.2]) box(X, D, Mt.wood, 0.4, 7, 0.4, e.x + dx, y + 3.5, e.z);
  box(X, D, Mt.wood, 8.8, 0.4, 0.4, e.x, y + 7, e.z);
  if (passed) box(X, D, Mt.green, 8.05, 0.12, 0.2, e.x, y + 3.25, e.z + 0.75);
}
function sampleWall(X, D, B, s0) {   // the sample wall (§3.4 level B): the gold-smooth half and the drafted half ("שורה בולטת ושורה שקועה")
  if (B && B.k === 'ishur' && B.station === 'yard:wall') return;
  const Mt = mats(X), e = E0('yard:wall'), y = gnd(X, e.x, e.z);
  box(X, D, Mt.old2, 13, 0.6, 3, e.x, y + 0.3, e.z);
  box(X, D, Mt.gilt, 5.6, 5, 1.2, e.x - 3.2, y + 3.1, e.z);
  for (let r = 0; r < 4; r++) box(X, D, r % 2 ? Mt.stone2 : Mt.stone, 5.6, 1.2, r % 2 ? 1.0 : 1.4, e.x + 3.2, y + 1.2 + r * 1.25, e.z + (r % 2 ? -0.2 : 0));
  if (s0 && s0.carved) box(X, D, Mt.green, 0.3, 0.3, 0.3, e.x + 6.2, y + 6, e.z);
}
function draftTable(X, D, B, s0) {
  const Mt = mats(X), e = E0('table'), y = gnd(X, e.x, e.z);
  if (B && B.k === 'gram') return;
  box(X, D, Mt.wood2, 9, 0.35, 6, e.x, y + 2.7, e.z);
  for (const [dx, dz] of [[-4.2, -2.7], [4.2, -2.7], [-4.2, 2.7], [4.2, 2.7]]) box(X, D, Mt.wood, 0.4, 2.7, 0.4, e.x + dx, y + 1.35, e.z + dz);
  if (!(s0 && s0.slots && s0.slots.gram)) for (let i = 0; i < 3; i++) box(X, D, Mt.papyrus, 2.6, 0.05, 3.6, e.x - 2.9 + i * 2.9, y + 2.92 + i * 0.02, e.z);
  if (s0 && s0.gilded) { box(X, D, Mt.gilt, 3, 0.4, 3, e.x, y + 3.1, e.z); box(X, D, Mt.gilt, 1.2, 1.4, 0.8, e.x - 0.4, y + 3.9, e.z); }
}
/** the survey on the Mount: a stake and pennant at every measured station; the fill's gold ghost; the plan's lines on the ground */
function mountMarks(X, D, s0, B) {
  const Mt = mats(X); if (!s0) return;
  for (const r of BOOK.s00.regions) {
    const done = Object.keys(s0.sheets || {}).some((k) => k.startsWith('seker:' + r + ':'));
    const busy = B && B.k === 'seker' && B.region === r;
    if (done && !busy) for (const id of ['p1', 'p2', 'p3', 'p4']) { const p = pointOf(r, id), y = gnd(X, p.x, p.z); cyl(X, D, Mt.wood, 0.18, 0.12, 4.2, p.x, y + 2.1, p.z, 6); const f = box(X, D, Mt.flag, 1.8, 1.1, 0.05, p.x + 0.9, y + 3.6, p.z); f.castShadow = false; }
    const K = s0.knots && s0.knots[r];
    if (K && !busy) K.forEach((n, i) => { if (!n) return; const p = pointOf(r, 'd' + (i + 1)), y = gnd(X, p.x, p.z), h = n * 0.9; const m = box(X, D, Mt.ghost, 12, h, 12, p.x, y + h / 2, p.z, 'h140-ghost'); m.castShadow = false; });
    const L = s0.lines && s0.lines[r];
    if (L && L.length) {
      const gold = !!s0.ended && BOOK.s00.regions.length && ['seker', 'gram', 'kamut', 'ishur'].every((d) => s0.sheets[`${d}:${r}:1`]);
      for (const sg of L) { const [a, b] = sg.split('-').map((id) => pointOf(r, id)); if (a && b) groundLine(X, D, gold ? Mt.lineGold : Mt.linePale, a, b, gold ? 1.6 : 1.1); }
    }
  }
}
function busy(X) { try { if (!X.acting || !X.acting()) return null; const m = X.mission, w = X.M && X.M.st.where; return m && w ? { k: m.k, region: w.region, station: w.station } : null; } catch (e) { return null; } }

export function sync0(X, M) {
  if (!W0.g || !M || !M.st) return;
  const late = KELIM && (() => { try { return X.stages._dbg.ST.har.status === 'done'; } catch (e) { return false; } })();   // ── tzevet-1 ── (K1-60: the Mount is built: the stakes and ropes of the planning day are pulled out)
  const s0 = M.st.s0, B = busy(X), key = JSON.stringify([late, s0 && s0.sheets, s0 && s0.slots, s0 && s0.heaps, s0 && s0.lines, s0 && s0.knots, s0 && s0.ended, s0 && s0.carved, s0 && s0.gilded, B]);
  if (key === W0.key) return; W0.key = key;
  const D = W0.g; clear(D);
  if (late) return;
  try { oldHouse(X, D); } catch (e) { console.warn('[h140] house', e && e.message); }
  if (BEIT && s0v2On()) { try { lectern(X, D, s0); draftTable(X, D, B, s0); } catch (e) { console.warn('[h140] yard', e && e.message); } }   // ── tzevet-5 ── (O6-0-8, 10, 13: the stands of the cut documents are not drawn)
  else try { board(X, D, s0); lectern(X, D, s0); waxTable(X, D, B, s0); rig(X, D, B, s0); sampleWall(X, D, B, s0); draftTable(X, D, B, s0); } catch (e) { console.warn('[h140] yard', e && e.message); }
  try { mountMarks(X, D, s0, B); } catch (e) { console.warn('[h140] marks', e && e.message); }
  try { beacon(X, D, s0, B); } catch (e) { /* */ }
}
/** (the review of build 140: "the first station must lead") before the ending, a tall pale-gold pillar of light over the next document's
 *  station in the chain, seen from the yard and from afar; gone while that document is played */
function beacon(X, D, s0, B) {
  if (!s0 || s0.ended || B) return;
  const at = { seker: 'sw:survey', gram: 'table', kamut: 'yard:wax', ishur: 'yard:rig' };
  const k = ['seker', 'gram', 'kamut', 'ishur'].find((d) => !(s0.sheets && s0.sheets[d + ':sw:1'])); if (!k) return;
  const e = E0(at[k]); if (!e) return;
  const T = X.THREE, mat = W0.beam || (W0.beam = new T.MeshBasicMaterial({ color: '#FFE27A', transparent: true, opacity: 0.32, depthWrite: false }));
  const y = gnd(X, e.x, e.z), m = cyl(X, D, mat, 1.6, 2.4, 60, e.x, y + 30, e.z, 16); m.castShadow = false; m.name = 'h140-beacon';
}
export function initWorld0(X) {
  W0.X = X; mats(X);
  try { window.__H140_W0 = W0; } catch (e) { /* (the probes' eyes) */ }
  if (!W0.g || !W0.g.parent) { const g = new X.THREE.Group(); g.name = 'h140-world'; X.props.root.add(g); W0.g = g; }
  W0.key = ''; sync0(X, X.M);
}
let jT = 0;
export function frameWorld0(dt, X) { if (!W0.X) return; jT -= dt; if (jT <= 0) { jT = 0.5; sync0(X, X.M); } W0.pulse += dt; }
export function restWorld0(X, M) { W0.X = X; mats(X); if (!W0.g || !W0.g.parent) { const g = new X.THREE.Group(); g.name = 'h140-world'; X.props.root.add(g); W0.g = g; } W0.key = ''; sync0(X, M); }
