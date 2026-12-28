/* ── s0v2 (23.12) ── s0v2/kit.js — STAGE 0 REBUILT AFTER THE BRAINSTORM (docs/brainstorm/shlav-00-havana/11-sikum-he.md, approved by
 * ירון 23.12 04:53 UTC: "לבנות את הרצף החדש"). Not four documents but one chain in the living world: the measuring (the chorobates with
 * water, the rod, stakes "cut" and "fill", the diggers start there), the plan (the child completes the Temple's drawing on a board and
 * it spreads in gold over the Mount round the old house; real stakes only at the south-west corner, where stage 1 starts), and
 * readiness (pick and balance the stones of the first course in a cart; two men pull it). The approvals board is out.
 * Shared here: the switch, the plan's geometry, the player's own figure for the victory motions, small sequences for the crew.
 * ?s0new=0 (or ?slice1=0): stage 0 as build 174 had it (the four documents). ── /s0v2 ── */
import { giborA } from '../dmuyot/gibor.js';
export { s0v2On } from './on.js';
export const DOCS_V2 = Object.freeze(['seker', 'gram', 'kamut']);
export const TITLES_V2 = Object.freeze({ seker: 'מדידת ההר', gram: 'תוכנית הבית', kamut: 'מוכנים לבנייה' });

/** the Temple's plan on the Mount in world amot (illustration on the world's own addresses: grid.js stage 04/06 — the Azarah's courts
 *  z ±67.5, Nikanor's gate x −4…10, the court's east gate x 138…152; the old house on the Heichal's address). the Mount's outline is the
 *  stage-01 platform the child will build (its four wall lines in BOOK.s00.points: west x −300, east 273, south z 400, north −400).
 *  Mishnah Middot 2:5 (the women's court 135 × 135), 5:1 (the Azarah 187 × 135), 4:6 (the house 100), 3:1 (the altar 32). */
export const MOUNT = { x0: -300, x1: 273, z0: -400, z1: 400 };
const R = (x0, z0, x1, z1, g) => [[x0, z0, x1, z0, g], [x1, z0, x1, z1, g], [x1, z1, x0, z1, g], [x0, z1, x0, z0, g]];
export const PARTS = Object.freeze({
  mount: R(MOUNT.x0, MOUNT.z0, MOUNT.x1, MOUNT.z1, 'mount'),
  courts: R(-177, -67.5, 145, 67.5, 'courts'),
  divider: [[10, -67.5, 10, 67.5, 'divider']],
  house: R(-166, -50, -66, 50, 'house'),
  altar: R(-44, -16, -12, 16, 'altar'),
});
export const PART_NAME = { mount: 'הר הבית', courts: 'העזרות', divider: 'שער ניקנור', house: 'ההיכל', altar: 'המזבח' };
/** what each level asks the child to stretch (the rest is drawn already, so the board always ends with the whole Temple) */
export const ASK = { 1: ['mount', 'courts'], 2: ['courts', 'divider', 'house'], 3: ['courts', 'divider', 'house', 'altar'] };
export const allSegs = () => Object.values(PARTS).flat();
/** the south-west corner of the Mount, where stage 1 begins (its stakes and ropes are real) */
export const SW_CORNER = { x: MOUNT.x0, z: MOUNT.z1 };   // (= BOOK.s00.points.sw.c2)

/** the player's own figure in an act (the hero is hidden while his hands work): idle beside the work, and a real victory motion */
export function twin(CW, id = giborA()) {   // (the very child of the home screen, in work clothes: a boy in the priestly sash stood here)
  const F = CW.man('me', id, 'idle');
  if (F) F.ready.then(() => { try { globalThis.__BASE141 && globalThis.__BASE141.dressFig(F); } catch (e) { /* */ } }).catch(() => {});
  return F;
}
/** run a sequence on one of the crew: [[act, secs], …], the last one held */
export function seq(CW, key, steps) { const F = CW.men[key]; if (!F) return; F.__seq = steps.slice(); F.__seqT = 0; F.__seqI = -1; }
export function tick(CW, dt) {
  for (const F of Object.values(CW.men)) {
    if (F.__seq) {
      F.__seqT -= dt;
      if (F.__seqT <= 0) { F.__seqI++; const s = F.__seq[F.__seqI]; if (!s) { F.__seq = null; continue; } F.__seqT = s[1]; try { F.play(s[0], { restart: true, once: ['kneel', 'pickup', 'cheer', 'bow'].includes(s[0]) }); } catch (e) { /* */ } }
    }
    if (F.__go) {   // walking to a place, then the act there
      const g = F.__go, p = F.root.position, dx = g.x - p.x, dz = g.z - p.z, L = Math.hypot(dx, dz), v = g.v || 6;
      if (L < 0.3) { F.__go = null; p.set(g.x, g.y, g.z); if (g.look) F.root.rotation.y = Math.atan2(g.look.x - g.x, g.look.z - g.z); try { F.play(g.act || 'idle'); } catch (e) { /* */ } continue; }
      const k = Math.min(1, (v * dt) / L), nx = p.x + dx * k, nz = p.z + dz * k; p.set(nx, g.gy ? g.gy(nx, nz) : g.y, nz); F.root.rotation.y = Math.atan2(dx, dz);
      try { if (F.state().act !== 'walk') F.play('walk'); } catch (e) { /* */ }
    }
  }
}
export function walk(CW, key, to, act, look, v, gy) { const F = CW.men[key]; if (!F) return; F.__go = { ...to, act, look, v, gy }; }
