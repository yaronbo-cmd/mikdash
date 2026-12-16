/* ── gova167 ── world/scale.js — ONE place for the size of people against the Temple (spec docs/specs/proportziot-he.md v1.0,
 * approved by the owner 10.12.2026 for a one-day prototype).
 *
 * The buildings and vessels are already drawn to the sources (1 unit = 1 amah). The people were not one size: the player's
 * kohen 1.6× life (≈ 6 amot), the crews 3.6, the shift's kohanim 2.9. A man is ≈ 3½ amot ("גופו שלש אמות" and the head).
 *
 * THE GAME'S MODE (ירון 16.12.2026: "3.5 עם גרסת גיבוי של 4"): 3½ amot, with no `gova` in the address.
 *   35  (default) the player's kohen, his partner, the shift's kohanim, the crowd and crews, the glTF kohen: 3½ amot; his head ×1.08
 *       and hands ×1.15 (the tools in them ≈ true size); his stone and banker at true size
 *   40  the backup: the player's kohen (and partner, glTF kohen) 4 amot, everyone else 3½
 *   60  the old game: the player's kohen 1.6× (≈ 6½ amot), crowd 1.1 (≈ 3.9), shift kohanim 2.9: byte-for-byte what it was
 *   35k as 35 + the WALK camera set to the side (the prototype's experiment)
 * With `gova` in the address a small switch shows on the screen. The follow camera comes nearer in the hero's ratio (and lets go of
 * the orbit's 35-amah floor only while it holds the view), so the kohen keeps his size on the screen and the house grows around him.
 * Left as they are, by design (the acts draw them at their own close cameras): stage 13's climber (h136), stage 14's walker (h137,
 * the cells' corridors are sized to him), the ship's Nicanor (h128 HOLD_S, larger to read at the act's lift).
 *
 * Pure: no three.js, no DOM at import time. */

/** the hero's model height in its own units (stages.js buildHero: feet at 0, the top of the migba'at), measured by the
 *  prototype robot (tools/p167/scene.cjs: the skinned mesh box at HERO_S = 1: −0.08 to 4.05) */
export const HERO_MODEL_H = 4.1;
/** the shift's kohen (h157/kit157.js kohenMesh): the turban's top */
export const KOHEN_MESH_H = 2.87;
/** a man's height in amot (Eruvin 48a: "גופו שלש אמות", and the head) */
export const ADAM = 3.5;
/** the crowd's actor model (actors.js, a kohen to the mitznefet's top) in its own units, before ACTOR_S 1.1 (rule 67 round 2,
 *  ChatGPT: 3.555; so the crowd stands ≈ 3.9 amot, a little over the audit's 3.6) */
export const ACTOR_MODEL_H = 3.555;
/** the glTF kohen (avodah/shift/hero35.js; the camp, the old shift) was set at 1.6 to stand in for the world's hero at 1.6: it
 *  stands to its own true size. Its height, measured from assets/kohen.glb itself (rule 67 step 2, Gemini: "measure it"): the
 *  skinned mesh at rest 0 to 2.203 (meshopt decoded, joints × inverse bind), and our cap (מצנפת) on the head bone (bone at
 *  1.241, cap centre +0.98, half-height 0.21) tops it at ≈ 2.43. So at the old 1.6 it already stood ≈ 3.9 amot, not 6. */
export const KOHEN_GLB_H = 2.43;

export const MODES = Object.freeze({
  60: { id: '60', label: '6 אמות (היום)', hero: 1.6, kohen: 1, shoulder: false, headK: 1, handK: 1, wp: 1.6, partner: 1.6, actor: 1.1, hero35: 1.6 },
  40: { id: '40', label: '4 אמות', partner: 4.0 / ACTOR_MODEL_H, hero: 4.0 / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false, headK: 1.08, handK: 1.15, wp: 1, actor: ADAM / ACTOR_MODEL_H, hero35: 4.0 / KOHEN_GLB_H },
  35: { id: '35', label: '3½ אמות', partner: ADAM / ACTOR_MODEL_H, hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false, headK: 1.08, handK: 1.15, wp: 1, actor: ADAM / ACTOR_MODEL_H, hero35: ADAM / KOHEN_GLB_H },
  '35k': { id: '35k', label: '3½ + מצלמה מהצד', partner: ADAM / ACTOR_MODEL_H, hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: true, headK: 1.08, handK: 1.15, wp: 1, actor: ADAM / ACTOR_MODEL_H, hero35: ADAM / KOHEN_GLB_H },
});

const qs = () => { try { return String(globalThis.__QS56 || location.search || '') + String(globalThis.__QH56 || location.hash || ''); } catch (e) { return ''; } };
const pick = () => { const m = /[?&#]gova=(60|40|35k|35)\b/.exec(qs()); return m ? m[1] : null; };

const ID = pick();
/** the game's own mode (ירון 16.12.2026: "3.5 עם גרסת גיבוי של 4"): 3½ amot; `?gova=40` the backup, `?gova=60` the old 1.6 */
export const DEFAULT_MODE = '35';
const HASH0 = (() => { try { return location.hash || ''; } catch (e) { return ''; } })();   // (main.js clears a deep link's hash after boot: the switch keeps it)
/** the mode now: { id, label, hero (HERO_S), kohen (kohenMesh's scale), shoulder, cam (the follow camera's distance ×), lab } */
export const SCALE = Object.freeze({
  ...(MODES[ID || DEFAULT_MODE]),
  lab: ID != null,
  cam: MODES[ID || DEFAULT_MODE].hero / 1.6,
});

/** the lab's switch (only with `gova` in the address): one small pill with the mode now ("גובה: 3½ אמות"); a tap opens the four
 *  modes under it, a tap on one reloads with it at the same place, a tap on the pill again closes them. Closed, it stays clear of
 *  the acts' hint cards on the left (rule 67: four open buttons covered the quarry's hint) */
export function scaleSwitch() {
  if (!SCALE.lab || typeof document === 'undefined' || document.getElementById('gova167')) return;
  const box = document.createElement('div'); box.id = 'gova167';
  box.style.cssText = 'position:fixed;top:108px;left:8px;z-index:99999;display:flex;flex-direction:column;align-items:flex-start;gap:6px;direction:rtl;font:600 13px system-ui,sans-serif;pointer-events:auto';
  const btn = (text, on) => { const b = document.createElement('button'); b.textContent = text; b.style.cssText = `min-height:40px;min-width:96px;padding:6px 12px;border-radius:20px;border:1px solid #C9A24A;background:${on ? '#C9A24A' : 'rgba(30,22,12,.78)'};color:${on ? '#2A2016' : '#F4E6C0'};font:inherit`; return b; };
  const pill = btn('📏 ' + SCALE.label + ' ▾', true); box.appendChild(pill);
  const list = document.createElement('div'); list.style.cssText = 'display:none;flex-direction:column;gap:6px'; box.appendChild(list);
  for (const k of ['60', '40', '35', '35k']) {
    const b = btn(MODES[k].label, k === SCALE.id);
    b.onclick = (e) => { e.stopPropagation(); if (k === SCALE.id) { list.style.display = 'none'; return; } try { const u = new URL(location.href); u.searchParams.set('gova', k); u.hash = HASH0; location.replace(u.toString()); } catch (err) { /* */ } };
    list.appendChild(b);
  }
  pill.onclick = (e) => { e.stopPropagation(); list.style.display = list.style.display === 'none' ? 'flex' : 'none'; };
  for (const t of ['pointerdown', 'touchstart']) box.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  document.body.appendChild(box);
}
