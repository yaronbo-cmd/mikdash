/* ── build 159 ── h159/world159.js — what wave 3 leaves in the world, on top of waves 1–2 (world157/158.js, unchanged): the chavitin's
 * two trays by Nikanor, the parts burning on the great pyre, the wine's trace on the SW corner, the chambers' DELIVERIES seen where they
 * go (the nesachim jars by the seals' table, the new garment's kohen at his station, the incense jar filling at Beit Avtinas, the
 * caravan's logs by the wood chamber), and עוזר ההר's short clips for the five new stations (≤ 3 s each, SEEN). */
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-10 ──
import * as NISH from '../olam/tnu-nish.js';
import { share } from '../olam/tnu-ezrach.js';
import { BOOK } from '../world/grid.js';
import { helperKohen, initWorld } from '../h157/world157.js';

const S3 = BOOK.sB3, FL = S3.floor, TOP = S3.top;
export const W9 = { g: null, key: '' };
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
function group(X) { const g0 = initWorld(X); if (W9.g && W9.g.parent === g0) return W9.g; const T = X.THREE; W9.g = new T.Group(); W9.g.name = 'h159-world'; g0.add(W9.g); W9.key = ''; return W9.g; }
export function sync9(X, M) {
  const g = group(X), T = X.THREE;
  const s = M && M.shift ? M.shift() : null, res = (s && s.res) || {}, link = (s && s.link) || {}, helped = (s && s.helped) || [];
  const st = (M && M.st) || {};
  const did = (k) => !!res[k] || helped.includes(k);
  const key = JSON.stringify([did('chavitin'), did('haalaa'), did('nisuch'), link.nesachim || 0, link.begged || 0, st.stock | 0, link.caravan || 0]);
  if (key === W9.key) return; W9.key = key;
  while (g.children.length) g.remove(g.children[0]);
  if (TNUOT) { NISH.w9(T, g, { did, link, st, S3, TOP, FL }); if (link.begged) { const k = helperKohen(T); k.position.set(S3.malbish.x + 2, FL, S3.malbish.z + 3); k.rotation.y = 0.6; g.add(k); } return; }
  if (did('chavitin')) { const C = S3.chavitin; for (let t = 0; t < 2; t++) { const tr = new T.Mesh(new T.BoxGeometry(1.6, 0.1, 1), mat(T, '#B9A98A')); tr.position.set(C.x + 3 + t * 1.8, FL + 1.05, C.z); g.add(tr); for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 8), mat(T, '#C89858')); c.position.set(C.x + 2.5 + t * 1.8 + (i % 3) * 0.45, FL + 1.14, C.z - 0.2 + Math.floor(i / 3) * 0.4); g.add(c); } } }
  if (did('haalaa')) { const P = S3.haalaa.pyre; for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.BoxGeometry(1, 0.45, 0.8), mat(T, '#6A4A3A', { emissive: '#FF5A10', emissiveIntensity: 0.5 })); b.position.set(P.x - 2 + i * 1.3, TOP + 0.5, P.z); g.add(b); } const f = new T.Mesh(new T.ConeGeometry(1.6, 3, 9), new T.MeshBasicMaterial({ color: '#FFA040', transparent: true, opacity: 0.7 })); f.position.set(P.x, TOP + 2, P.z); f.name = 'h159-blaze'; g.add(f); }
  if (did('nisuch')) { const c = S3.nisuch.cups; const w = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.06, 12), mat(T, '#7A1A3A')); w.position.set(c.x, TOP + 0.56, c.z); g.add(w); }
  if (link.nesachim) { const C = S3.chotamot; for (let i = 0; i < 3; i++) { const j = new T.Mesh(new T.CylinderGeometry(0.3, 0.24, 0.8, 10), mat(T, ['#EDE3C8', '#C8A43A', '#7A1A3A'][i])); j.position.set(-24 + i * 0.8, FL + 0.4, 14); g.add(j); } void C; }
  if (link.begged) { const k = helperKohen(T); k.position.set(S3.malbish.x + 2, FL, S3.malbish.z + 3); k.rotation.y = 0.6; g.add(k); }
  { const A = S3.avtinas, n = Math.min(12, st.stock | 0); if (n) { const j = new T.Mesh(new T.CylinderGeometry(0.4, 0.34, 1.2, 12), mat(T, '#8A7A6A', { transparent: true, opacity: 0.6 })); j.position.set(A.door.x + 2, FL + 0.6, A.door.z + 1); g.add(j); const p = new T.Mesh(new T.CylinderGeometry(0.36, 0.32, 1.1 * n / 12, 12), mat(T, '#C8962A')); p.position.set(A.door.x + 2, FL + 0.05 + 0.55 * n / 12, A.door.z + 1); g.add(p); } }
  if (link.caravan) { for (let i = 0; i < 12; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 2.6, 7), mat(T, ['#A7A39C', '#6B4A2E', '#8A6A3A'][i % 3])); l.rotation.z = Math.PI / 2; l.position.set(-27, FL + 0.25 + Math.floor(i / 4) * 0.45, 44 + (i % 4) * 0.5); g.add(l); } }
}
export function frame9() { const g = W9.g; if (!g) return; if (TNUOT) NISH.tick(g); const f = g.getObjectByName('h159-blaze'); if (f) { const t = performance.now() / 1000; f.scale.set(1, 1 + 0.2 * Math.sin(t * 11), 1); } }
/** עוזר ההר's clip for a new station of rank 3: SEEN, fast (≈ 2.6 s) */
export async function helperLive9(X, M, h, wait) {
  const g0 = group(X), T = X.THREE, g = new T.Group(); g.name = 'h159-helper'; g0.add(g);
  const k = helperKohen(T); g.add(k);
  try {
    if (h === 'chavitin') { const C = S3.chavitin; X.shot(C.cam.eye, C.cam.aim, 0.6); k.position.set(C.x + 2, FL, C.z + 1.5); for (let i = 0; i < 6; i++) { const c = TNUOT ? NISH.loaf(T, 0.3, i) : new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.08, 10), mat(T, '#C89858')); c.position.set(C.pan.x - 0.8 + (i % 3) * 0.8, FL + 1.3, C.pan.z - 0.4 + Math.floor(i / 3) * 0.8); g.add(c); try { X.play('pop'); } catch (e) { /* */ } await wait(300); } await wait(700); }
    else if (h === 'dam') { const D = S3.dam; X.shot(D.cam.ne.eye, D.cam.ne.aim, 0.6); k.position.set(D.ne.x + 2, FL, D.ne.z + 2); await wait(900); try { X.sparks(D.ne.x, D.line - 1.5, D.ne.z, 14); X.play('chime'); } catch (e) { /* */ } await wait(1200); }
    else if (h === 'nituach') { const N = S3.nituach; X.shot(N.cam.eye, N.cam.aim, 0.6); k.position.set(N.x + 1, FL, N.z + 2); for (let i = 0; i < 6; i++) { const b = TNUOT ? share(i) : new T.Mesh(new T.BoxGeometry(0.7, 0.4, 0.6), mat(T, '#E8E0CC')); b.position.set(N.x - 1.8 + i * 0.7, FL + 1.3, N.z); g.add(b); try { X.play('thud'); } catch (e) { /* */ } await wait(300); } await wait(600); }
    else if (h === 'haalaa') { const P = S3.haalaa; X.shot(P.cam.eye, P.cam.aim, 0.6); k.position.set(P.pyre.x + 4, TOP, P.pyre.z + 4); for (let i = 0; i < 3; i++) { try { X.sparks(P.pyre.x - 2 + i * 2, TOP + 1, P.pyre.z, 16); X.play('thud'); } catch (e) { /* */ } await wait(600); } await wait(700); }
    else if (h === 'nisuch') { const N = S3.nisuch; X.shot(N.cam.song.eye, N.cam.song.aim, 0.6); k.position.set(N.cups.x + 1.6, TOP, N.cups.z + 1); try { X.play('fanfare'); X.line('עוזר ההר: הסודרין! הלויים בשיר', 1600); } catch (e) { /* */ } await wait(2400); }
    else await wait(2600);
  } finally { g0.remove(g); }
}
