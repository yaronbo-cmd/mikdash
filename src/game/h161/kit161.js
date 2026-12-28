/* ── build 161 ── h161/kit161.js — what wave 5's acts share: wave 4's kit (h160/kit160.js, unchanged) with the book's new places
 * (BOOK.sB5) and wave 5's titles and icons on the same act skeleton. */
import { BOOK } from '../world/grid.js';
import { stationAct as act160 } from '../h160/kit160.js';
import { TITLES, ICONS } from './plan161.js';
export { SB, FL, TOP, kohenMesh, lambMesh, midSave, midGet, finishAct, LIFT, lift, visitOf, either, guide, lost, wrapMesh, dragIcon, ring, onY, near2, quiet, panel, inRect, law, bigBtn, hitBtn, S4, S3, S2 } from '../h160/kit160.js';
export const S5 = BOOK.sB5;
export function stationAct(spec) { const a = act160(spec); a.icon = ICONS[spec.k]; a.title = TITLES[spec.k]; a.walkLine = () => spec.walk || TITLES[spec.k]; return a; }
/** a soft "glow": the colour of a coal bed cell by its thickness h (relative to the mean) and heat — the material is the interface */
export function coalColor(h, heat, t, breath) {
  const thick = Math.max(0, Math.min(2, h)), pulse = 0.5 + 0.5 * Math.sin(t * 4 + (1 - breath) * h * 9);
  const r = 255, g = Math.round(70 + 110 * heat * (1 - Math.abs(thick - 1)) * (0.75 + 0.25 * pulse)), b = Math.round(20 + 20 * heat);
  const a = thick < 0.4 ? 0.35 + 0.4 * pulse : thick > 1.5 ? 0.95 : 0.85;
  return thick > 1.5 ? `rgba(${120 + 60 * heat | 0},${40 + 20 * heat | 0},20,${a})` : `rgba(${r},${g},${b},${a})`;
}
/** a soft, rounded circle-of-people layout on screen (the Gazit, the karoz's groups) */
export function circle(A, n, cx, cy, rx, ry) { return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }; }); }
