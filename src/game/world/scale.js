/* ── gova167 ── world/scale.js — ONE place for the size of people against the Temple (spec docs/specs/proportziot-he.md v1.0,
 * approved by the owner 10.12.2026 for a one-day prototype).
 *
 * The buildings and vessels are already drawn to the sources (1 unit = 1 amah). The people were not one size: the player's
 * kohen 1.6× life (≈ 6 amot), the crews 3.6, the shift's kohanim 2.9. A man is ≈ 3½ amot ("גופו שלש אמות" and the head).
 *
 * THE SWITCH (prototype): `?gova=` in the address.
 *   60  today: the player's kohen 1.6× (the default with no `gova` at all: the game is byte-for-byte what it was)
 *   40  the player's kohen 4 amot (×1.15 over life), the shift's kohanim 3½
 *   35  everyone 3½ amot
 *   35k everyone 3½ amot + the work camera over the shoulder (the kohen in the side third, the hands and the work in the middle)
 * The follow camera comes closer in the same ratio, so the kohen keeps his size on the screen and the house grows around him.
 * With `gova` in the address a small switch shows on the screen, to flip between the four on the phone.
 *
 * Pure: no three.js, no DOM at import time. */

/** the hero's model height in its own units (stages.js buildHero: feet at 0, the top of the migba'at), measured by the
 *  prototype robot (tools/p167/scene.cjs: the skinned mesh box at HERO_S = 1: −0.08 to 4.05) */
export const HERO_MODEL_H = 4.1;
/** the shift's kohen (h157/kit157.js kohenMesh): the turban's top */
export const KOHEN_MESH_H = 2.87;
/** a man's height in amot (Eruvin 48a: "גופו שלש אמות", and the head) */
export const ADAM = 3.5;

export const MODES = Object.freeze({
  60: { id: '60', label: '6 אמות (היום)', hero: 1.6, kohen: 1, shoulder: false },
  40: { id: '40', label: '4 אמות', hero: 4.0 / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false },
  35: { id: '35', label: '3½ אמות', hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false },
  '35k': { id: '35k', label: '3½ + כתף', hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: true },
});

const qs = () => { try { return String(globalThis.__QS56 || location.search || '') + String(globalThis.__QH56 || location.hash || ''); } catch (e) { return ''; } };
const pick = () => { const m = /[?&#]gova=(60|40|35k|35)\b/.exec(qs()); return m ? m[1] : null; };

const ID = pick();
const HASH0 = (() => { try { return location.hash || ''; } catch (e) { return ''; } })();   // (main.js clears a deep link's hash after boot: the switch keeps it)
/** the mode now: { id, label, hero (HERO_S), kohen (kohenMesh's scale), shoulder, cam (the follow camera's distance ×), lab } */
export const SCALE = Object.freeze({
  ...(MODES[ID] || MODES[60]),
  lab: ID != null,
  cam: (MODES[ID] || MODES[60]).hero / 1.6,
});

/** the lab's switch: four buttons over the game (only with `gova` in the address); a tap reloads with the other mode */
export function scaleSwitch() {
  if (!SCALE.lab || typeof document === 'undefined' || document.getElementById('gova167')) return;
  const box = document.createElement('div'); box.id = 'gova167';
  box.style.cssText = 'position:fixed;top:108px;left:8px;z-index:99999;display:flex;flex-direction:column;gap:4px;direction:rtl;font:600 12px system-ui,sans-serif;pointer-events:auto';
  for (const k of ['60', '40', '35', '35k']) {
    const b = document.createElement('button'), on = k === SCALE.id;
    b.textContent = MODES[k].label;
    b.style.cssText = `padding:5px 8px;border-radius:14px;border:1px solid #C9A24A;background:${on ? '#C9A24A' : 'rgba(30,22,12,.72)'};color:${on ? '#2A2016' : '#F4E6C0'}`;
    b.onclick = (e) => { e.stopPropagation(); try { const u = new URL(location.href); u.searchParams.set('gova', k); u.hash = HASH0; location.replace(u.toString()); } catch (err) { /* */ } };
    box.appendChild(b);
  }
  document.body.appendChild(box);
}
// ── /gova167 ──
