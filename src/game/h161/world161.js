/* ── build 161 ── h161/world161.js — what wave 5 leaves in the world, on top of waves 1–4 (unchanged): the golden altar's bed
 * glowing after station 19, a thin white column over it after station 20 (it stays while the shift lasts), the seven lamps lit after
 * station 24, the flock that came through the sheep gate, the mended curtain; and עוזר ההר's short clips for the five new stations
 * (≤ 3 s each, SEEN). */
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-10 ──
import * as NISH from '../olam/tnu-nish.js';
import { BOOK } from '../world/grid.js';
import { helperKohen, initWorld } from '../h157/world157.js';

const S5 = BOOK.sB5, FL = S5.floor, HF = S5.hfloor, KE = S5.ketoret, MR = S5.menorah;
export const W11 = { g: null, key: '' };
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
function group(X) { const g0 = initWorld(X); if (W11.g && W11.g.parent === g0) return W11.g; const T = X.THREE; W11.g = new T.Group(); W11.g.name = 'h161-world'; g0.add(W11.g); W11.key = ''; return W11.g; }
export function sync11(X, M) {
  const g = group(X), T = X.THREE;
  const s = M && M.shift ? M.shift() : null, res = (s && s.res) || {}, helped = (s && s.helped) || [], st = (M && M.st) || {};
  const did = (k) => !!res[k] || helped.includes(k);
  const key = JSON.stringify([did('tzvira'), did('haktara'), did('menorah'), st.flock | 0, (st.deliv && st.deliv.parochet) ? 1 : 0]);
  if (key === W11.key) return; W11.key = key;
  while (g.children.length) g.remove(g.children[0]);
  if (TNUOT) { NISH.w11(T, g, { did, st, KE, G: S5.map.sheepGate, ground: (x, z) => { try { const y = X.ground(x, z); return Number.isFinite(y) ? y : FL; } catch (e) { return FL; } } }); return; }
  if (did('tzvira')) { const b = new T.Mesh(new T.BoxGeometry(0.9, 0.05, 0.9), mat(T, '#FF6A20', { emissive: '#FF5A10', emissiveIntensity: 0.7 })); b.position.set(KE.x, KE.y + 0.06, KE.z); b.name = 'h161-bed'; g.add(b); }
  if (did('haktara')) { const c = new T.Mesh(new T.CylinderGeometry(0.12, 0.3, 5, 8, 1, true), new T.MeshBasicMaterial({ color: '#F2F2F6', transparent: true, opacity: 0.35 })); c.position.set(KE.x, KE.y + 2.6, KE.z); c.name = 'h161-column'; g.add(c); }
  if (did('menorah')) for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.ConeGeometry(0.06, 0.22, 6), new T.MeshBasicMaterial({ color: '#FFB040' })); f.position.set(MR.x + (3 - i) * 0.4, MR.top + 0.12, MR.z); f.name = 'h161-flame'; g.add(f); }
  { const n = Math.min(12, st.flock | 0), G = S5.map.sheepGate; for (let i = 0; i < n; i++) { const l = new T.Mesh(new T.SphereGeometry(0.4, 6, 4), mat(T, '#F2EEE4')); l.position.set(G.x + (i % 4) * 1.1, FL + 0.4, G.z + 2 + Math.floor(i / 4) * 1.1); g.add(l); } }
}
export function frame11() { const g = W11.g; if (!g) return; const t = performance.now() / 1000; g.children.forEach((c, i) => { if (c.name === 'h161-flame') c.scale.set(1, 1 + 0.25 * Math.sin(t * 13 + i), 1); if (c.name === 'h161-column') c.rotation.y = t * 0.3; if (c.name === 'h161-bed') c.material.emissiveIntensity = 0.5 + 0.3 * Math.sin(t * 4); }); }
/** עוזר ההר's clip for a new station of rank 5: SEEN, fast (≈ 2.6 s) */
export async function helperLive11(X, M, h, wait) {
  const g0 = group(X), T = X.THREE, g = new T.Group(); g.name = 'h161-helper'; g0.add(g);
  const k = helperKohen(T); g.add(k);
  try {
    if (h === 'gazit') { const Z = S5.gazit; X.shot(Z.cam.eye, Z.cam.aim, 0.6); k.position.set(Z.x, FL, Z.z); await wait(800); try { X.play('starPop'); X.line('עוזר ההר: הפייס השלישי — חדשים לקטורת', 1600); } catch (e) { /* */ } await wait(1600); }
    else if (h === 'tzvira' || h === 'haktara') { X.shot(KE.cam.eye, KE.cam.aim, 0.6); k.position.set(KE.stand.x, HF, KE.stand.z); await wait(800); try { X.sparks(KE.x, KE.y + 0.4, KE.z, h === 'haktara' ? 24 : 14); X.play('chime'); } catch (e) { /* */ } await wait(1500); }
    else if (h === 'birkat') { const B = S5.birkat; X.shot(B.cam.eye, B.cam.aim, 0.6); k.position.set(B.row[2].x, HF, B.row[2].z); await wait(900); try { X.play('fanfare'); X.line('עוזר ההר: הכהנים על מעלות האולם — ברכה אחת', 1600); } catch (e) { /* */ } await wait(1600); }
    else if (h === 'menorah') { X.shot(MR.cam.eye, MR.cam.aim, 0.6); k.position.set(MR.stone.x, HF + 0.5, MR.stone.z - 0.6); for (let i = 0; i < 6; i++) { try { X.sparks(MR.x + (3 - i) * 0.4, MR.top + 0.1, MR.z, 4); X.play('pop'); } catch (e) { /* */ } await wait(330); } await wait(500); }
    else await wait(2600);
  } finally { g0.remove(g); }
}
