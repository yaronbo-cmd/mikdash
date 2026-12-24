/* ── m168 (build 168) ── dmuyot/gova.js — THE ONE PLACE for the Meshy figures' heights (in amot, 1 unit = 1 amah).
 *
 * The player's kohen is NOT sized here: his Meshy body follows the old figure's skeleton (stages.js buildHero × HERO_S), so his
 * size stays wherever HERO_S (or the proportions spec's world/scale.js, branch claude/project-thread-3a2w7j) puts it.
 * Every other person (the crews, the shift's kohanim, the camp, the pilgrims) takes GOVA.adam × the role's factor.
 *
 * ירון has not yet chosen the height (proportziot-he.md: a man ≈ 3½ amot; today's crowd ≈ 3.9). Change ADAM here, or try it on the
 * phone with `?dmutH=3.5` in the address (any number 2–7). `?dmut=0` turns the Meshy figures off: the game as build 166.
 * Pure: no three.js, no DOM at import time. ── /m168 ── */
const qs = () => { try { return String(globalThis.__QS56 || location.search || '') + String(globalThis.__QH56 || location.hash || ''); } catch (e) { return ''; } };
const num = (() => { const m = /[?&#]dmutH=([0-9.]+)/.exec(qs()); const v = m ? +m[1] : NaN; return v >= 2 && v <= 7 ? v : null; })();

/** a man's height today in the game's crowd: the actors' model (3.555) × ACTOR_S (1.1) ≈ 3.9 amot — the figures keep the world's
 *  look until ירון chooses (3.5 = the spec's) */
// ── bamai-1 ── (24.12, the director's first fix: one size of man. The player was 6.96 amot, the crews 3.9, the kohanim 2.87.) ?gova=0 = as before
export const GOVA1 = !/[?&#]gova=0\b/.test(qs());
export const ADAM = num || (GOVA1 ? 3.5 : 3.9);
/** the player's figure: model units (4.35 high) → amot. Half a head over a man, so that the child finds himself (question 18, answer א) */
export const HERO_K = GOVA1 ? 0.86 : 1.6;
/** the men of an act's crew stood 1.25 × a man, to go with the giant player */
export const CREW_K = GOVA1 ? 1 : 1.25;
export const GOVA = Object.freeze({
  adam: ADAM,
  /** the shift's kits (h157 kohenMesh): today's 2.87 amot (world/scale.js KOHEN_MESH_H), kept until ירון chooses the height */
  kit: num || (GOVA1 ? 3.5 : 2.87),
  /** the role's factor over ADAM: the young (נער/נערה) a little shorter; the Kohen Gadol as the rest */
  role: Object.freeze({ naar: 0.94, naara: 0.9, isha: 0.95, gadol: 1, kohen: 1, levi: 1 }),
});
/** the Meshy figures are on when the page carries them (dmuyot/files.js) and not `?dmut=0` (or globalThis.__DMUT_OFF) */
export function dmutOn() {
  try { if (globalThis.__DMUT_OFF || !globalThis.__DMUT_FILES) return false; } catch (e) { return false; }   // (no files: the node tests, a page without main.js)
  return !/[?&#]dmut=0\b/.test(qs());
}
