// ── guf ── (30.12.2026, ירון: "הבית עצמו ריק מאחורה. רק חזית") The body of the House behind the Ulam: 70 wide and 100 high, "ההיכל צר מאחריו ורחב מלפניו, ודומה לארי" (Middot 4:7).
// The finished game had only the inner walls and the low cells there, and one saw through. The roof, its parapet and its gold crest are temple.js's own; the walls are the
// front's marble, course after course, round the Holy of Holies' block too: one House of one stone. Used by h137/world.js (the finished House) and by the films. ?guf=0 = as before
import { frontMarble } from '../../look/zricha.js';
export const GUF = (() => { try { return !/[?&]guf=0\b/.test(location.search + location.hash.replace('#', '&')); } catch (e) { return true; } })();
const SKIN = {};
/** of the old model `id` only what is on the outside at the top: [name, geometry, material] */
function skin(T, root, id) {
  if (SKIN[id]) return SKIN[id];
  const st = root.getObjectByName(id); if (!st) return [];
  const out = [];
  for (const m of st.children) {
    if (!m.isMesh || m.isInstancedMesh || m.name === 'cedar' || !m.geometry.attributes.position) continue;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, P = g.attributes.position, keep = [];
    for (let i = 0; i + 2 < P.count; i += 3) { let side = true, up = true; for (let k = 0; k < 3; k++) { if ((Math.abs(P.getZ(i + k)) < 33.9 && P.getX(i + k) > -174) || P.getY(i + k) < 109) side = false; if (P.getY(i + k) < 111.9) up = false; } if (side || up) keep.push(i); }
    if (!keep.length) continue;
    const n = new T.BufferGeometry(); n.userData.keep = true;
    for (const [k, a] of Object.entries(g.attributes)) { const z = a.itemSize, A = new a.array.constructor(keep.length * 3 * z); keep.forEach((i, j) => { for (let q = 0; q < 3 * z; q++) A[j * 3 * z + q] = a.array[i * z + q]; }); n.setAttribute(k, new T.BufferAttribute(A, z, a.normalized)); }
    out.push([m.name, n, m.material]);
  }
  if (out.length) SKIN[id] = out; return out;
}
/** the body, whole. `box`: a 1×1×1 box geometry; `all`: also the roof over the Holy of Holies (where that model itself is not shown) */
export function gufOf(T, root, box, all) {
  const G = new T.Group(); G.name = 'h137-guf';
  for (const id of all ? ['stage-heichal', 'stage-kodesh'] : ['stage-heichal']) for (const [n, g, mt] of skin(T, root, id)) { const m = new T.Mesh(g, mt); m.name = 'h137-guf-' + n; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m); }
  if (!G.children.length) return null;
  const B = [], m4 = new T.Matrix4();
  for (let y = 16, k = 0; y < 112; y += 1.5, k++) {
    const o = 0.1 + (k % 2 ? 0.14 : 0), y1 = Math.min(112, y + 1.5); B.push([-176 - o, y, 33.5, -97.95, y1, 35 + o], [-176 - o, y, -35 - o, -97.95, y1, -33.5], [-176 - o, y, -33.5, -174.5, y1, 33.5]);
    if (y < 96) for (const z of [35, -50]) B.push([-98 - o, y, z, -91.9, Math.min(y1, 96.5), z + 15]);   // (the Ulam's wings, where its roof stood on air behind: 15 beyond the Heichal on each side, Middot 4:7)
  }
  const im = new T.InstancedMesh(box, frontMarble(), B.length); im.name = 'h137-guf-wall'; im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  B.forEach((b, i) => im.setMatrixAt(i, m4.makeScale(b[3] - b[0], b[4] - b[1], b[5] - b[2]).setPosition((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2)));
  G.add(im); return G;
}
