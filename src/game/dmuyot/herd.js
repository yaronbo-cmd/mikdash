/* ── m168e ── THE OLD HERD GETS THE MESHY ANIMALS (ירון 14.12 "כל הדמויות במשחק … גיוון"): src/animals.js draws the lambs, rams,
 * goats, calves, bulls and birds of the pens, the market, the court and the offerings as instanced low-poly shapes. Near the camera
 * each one is now drawn by its Meshy model instead, moved by the same state the old one has (its place, its facing, walking, grazing,
 * the head, the tail; a bird's pecking, hop and wings). Far away (or past the limit) the old shape still draws: the many far animals
 * cost nothing. Goats come black, white, brown and spotted (index.js TINT), so a pen is never a row of one goat.
 * herdHook() → { draw(h, dd, dt) → true when the Meshy one drew it, drop(h), state() }. ?chayot=0 or ?dmut=0: the old ones only. */
import { createDmut, dmutOn } from './index.js';
import { makeBird } from './tziporim.js';

const NEAR = 48, FAR = 56;            // amot from the camera: in at NEAR, out past FAR (no flicker at the edge)
const MAXQ = 14, MAXB = 16;           // at most this many Meshy animals and birds at once
const GOATS = ['sair', 'sair', 'sair-lavan', 'sair-chum', 'sair-menumar', 'sair', 'sair-lavan', 'sair-chum'];
/** the old kind → the Meshy figure (its height = the old shape's height × its scale; h only when the old one has none) */
const MAP = {
  lamb: { id: 'keves', h: 0.95 }, ram: { id: 'keves', h: 1.12 }, goat: { id: GOATS, h: 1.05 },
  bull: { id: ['par', 'par', 'shor-masa'], h: 1.75 }, calf: { id: 'shor-masa', h: 1.15 },
  dove: { id: ['ben-yona', 'ben-yona', 'yona-lavan'], h: 0.42, bird: true }, turtledove: { id: 'tor', h: 0.38, bird: true },
};
export function herdOn() {
  if (!dmutOn() || !globalThis.__DMUT_FILES || !globalThis.__DMUT_FILES.keves) return false;
  try { return new URLSearchParams(location.search).get('chayot') !== '0'; } catch (e) { return true; }
}

export function herdHook(scene) {
  const on = herdOn();
  let nq = 0, nb = 0;
  function make(h) {
    const M = MAP[h.kind]; if (!M) return null;
    const ids = Array.isArray(M.id) ? M.id : [M.id], id = ids[Math.floor((h.seed0 != null ? h.seed0 : h.seed) * 7.31) % ids.length];
    if (M.bird) { if (nb >= MAXB) return null; nb++; const B = makeBird(id, { height: (h.K.h0 || M.h) * h.s, blob: false }); scene.add(B.root); return { bird: true, B, ok: false }; }
    if (nq >= MAXQ) return null; nq++;
    const F = createDmut(id, { height: (h.K.h0 || M.h) * h.s, visible: true, blob: false }); scene.add(F.root);
    return { bird: false, F, ok: false };
  }
  function drop(h) {
    const m = h.meshy; if (!m) return; h.meshy = null;
    if (m.bird) { nb--; m.B.destroy(); } else { nq--; m.F.destroy(); }
  }
  function draw(h, dd, dt) {
    if (!on || !MAP[h.kind]) return false;
    if (h.seed0 == null) h.seed0 = (h.seed % 100) / 100;
    if (!h.meshy) { if (dd > NEAR * NEAR || h.vis < 1) return false; h.meshy = make(h); if (!h.meshy) { h.meshy = null; return false; } }
    else if (dd > FAR * FAR) { drop(h); return false; }
    const m = h.meshy;
    if (m.bird) {
      const B = m.B; B.root.position.set(h.x, h.y, h.z); B.root.rotation.y = h.yaw; B.root.visible = true;
      B.set({ wing: h.wing, hp: h.hp, hy: h.hy, tail: h.tail, wk: h.wk, ph: h.ph, hop: h.hop }); B.update(dt);
      if (!B.loaded) return false;
    } else {
      const F = m.F; F.root.position.set(h.x, h.y, h.z); F.root.rotation.y = h.yaw; F.root.visible = true;
      const grazing = h.grazing > 0 && !h.moving;
      if (h.wk > 0.3) F.play('walk', { speed: Math.max(0.5, Math.min(1.6, h.speed / 1.7)) }); else F.play(grazing ? 'graze' : 'idle');
      F.update(dt);
      if (!F.loaded) return false;
    }
    return true;
  }
  return { draw, drop, on, state: () => ({ on, nq, nb }) };
}
