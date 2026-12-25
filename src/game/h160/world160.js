/* ── build 160 ── h160/world160.js — what wave 4 leaves in the world, on top of waves 1–3 (unchanged): the great gate standing open, the
 * menorah's five lamps lit as the child left them (the evening's peek), the second pyre's coals in the gold pan by the kevesh, the
 * chambers' DELIVERIES where they go (the shewbread's two rows on the table's place in the Heichal, Ben Achiya's shelf of jugs at his
 * door, the keys on the chain in בית המוקד), and עוזר ההר's short clips for the five new stations (≤ 3 s each, SEEN). */
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-10 ──
import * as NISH from '../olam/tnu-nish.js';
import { BOOK } from '../world/grid.js';
import { helperKohen, initWorld } from '../h157/world157.js';

const S4 = BOOK.sB4, FL = S4.floor, HF = S4.hfloor;
export const W10 = { g: null, key: '' };
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
function group(X) { const g0 = initWorld(X); if (W10.g && W10.g.parent === g0) return W10.g; const T = X.THREE; W10.g = new T.Group(); W10.g.name = 'h160-world'; g0.add(W10.g); W10.key = ''; return W10.g; }
export function sync10(X, M) {
  const g = group(X), T = X.THREE;
  const s = M && M.shift ? M.shift() : null, res = (s && s.res) || {}, helped = (s && s.helped) || [], st = (M && M.st) || {};
  const did = (k) => !!res[k] || helped.includes(k);
  const key = JSON.stringify([did('shaar'), did('nerot'), did('machta'), st.lamps, Object.keys(st.shelf || {}).length, (st.deliv && st.deliv.lechem) ? 1 : 0, (st.deliv && st.deliv.neilah) ? 1 : 0]);
  if (key === W10.key) return; W10.key = key;
  while (g.children.length) g.remove(g.children[0]);
  if (TNUOT) { NISH.w10(T, g, { did, st, S4, HF, FL }); return; }
  if (did('nerot') || st.lamps) { const N = S4.nerot, L = st.lamps || [0, 0, 1, 1, 1, 1, 1]; for (let i = 0; i < 7; i++) { if (!L[i] && !did('nerot')) continue; const f = new T.Mesh(new T.ConeGeometry(0.06, 0.22, 6), new T.MeshBasicMaterial({ color: '#FFB040' })); f.position.set(N.x + (3 - i) * 0.32, N.top + 0.12, N.z); f.name = 'h160-flame'; g.add(f); } }
  if (did('machta')) { const P = S4.machta.pour; const p = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.12, 10), mat(T, '#C9A23A', { metalness: 0.5 })); p.position.set(P.x, FL + 0.9, P.z); g.add(p); const c = new T.Mesh(new T.SphereGeometry(0.3, 6, 4), mat(T, '#FF5A10', { emissive: '#FF5A10', emissiveIntensity: 0.8 })); c.position.set(P.x, FL + 1.05, P.z); g.add(c); }
  if (st.deliv && st.deliv.lechem) { const H = S4.shulchan; for (let i = 0; i < 12; i++) { const b = new T.Mesh(new T.BoxGeometry(0.5, 0.1, 0.25), mat(T, '#D9B878')); b.position.set(H.x - 0.4 + (i % 2) * 0.8, HF + 1.05 + Math.floor(i / 2) * 0.11, H.z); g.add(b); } }
  { const n = Math.min(10, Object.keys(st.shelf || {}).length), B = S4.benachiya.door; for (let i = 0; i < n; i++) { const j = new T.Mesh(new T.CylinderGeometry(0.18, 0.14, 0.5, 8), mat(T, '#8A5A3A')); j.position.set(B.x - 1 + (i % 5) * 0.45, FL + 0.25 + Math.floor(i / 5) * 0.55, B.z + 0.6); g.add(j); } }
}
export function frame10() { const g = W10.g; if (!g) return; const t = performance.now() / 1000; g.children.forEach((c, i) => { if (c.name === 'h160-flame') c.scale.set(1, 1 + 0.25 * Math.sin(t * 13 + i), 1); }); }
/** עוזר ההר's clip for a new station of rank 4: SEEN, fast (≈ 2.6 s) */
export async function helperLive10(X, M, h, wait) {
  const g0 = group(X), T = X.THREE, g = new T.Group(); g.name = 'h160-helper'; g0.add(g);
  const k = helperKohen(T); g.add(k);
  try {
    if (h === 'shaar') { const R = S4.shaar; X.shot(R.cam.gate.eye, R.cam.gate.aim, 0.6); k.position.set(R.gate.x - 3, HF, 0); await wait(900); try { X.play('creak'); X.line('עוזר ההר: השער הגדול נפתח. השוחט שוחט', 1600); } catch (e) { /* */ } await wait(1500); }
    else if (h === 'zahav') { const Z = S4.zahav; X.shot(Z.cam.eye, Z.cam.aim, 0.6); k.position.set(Z.stand.x, HF, Z.stand.z); await wait(800); try { X.sparks(Z.x, Z.y + 0.3, Z.z, 14); X.play('starPop'); } catch (e) { /* */ } await wait(1400); }
    else if (h === 'nerot') { const N = S4.nerot; X.shot(N.cam.eye, N.cam.aim, 0.6); k.position.set(N.stone.x, HF + 0.5, N.stone.z - 0.6); for (let i = 0; i < 5; i++) { try { X.sparks(N.x + (1 - i) * 0.4, N.top + 0.1, N.z, 4); X.play('pop'); } catch (e) { /* */ } await wait(380); } await wait(500); }
    else if (h === 'machta') { const P = S4.machta; X.shot(P.cam.eye, P.cam.aim, 0.6); k.position.set(P.pour.x + 1.4, FL, P.pour.z + 1.2); await wait(700); try { X.sparks(P.pour.x, FL + 1.2, P.pour.z, 18); X.play('chime'); } catch (e) { /* */ } await wait(1500); }
    else if (h === 'magrefa') { const F = S4.magrefa; X.shot(F.cam.eye, F.cam.aim, 0.6); k.position.set(F.from.x, FL, F.from.z + 1); await wait(700); try { X.play('fanfare'); X.line('עוזר ההר: המגרפה! הכהנים רצים, הלויים לשיר', 1600); } catch (e) { /* */ } await wait(1800); }
    else await wait(2600);
  } finally { g0.remove(g); }
}
