/* ── build 164 ── h164/kit164.js — what wave 8's acts share: wave 6's kit (h162/kit162.js, unchanged: wave 4's act skeleton, the
 * drawing helpers loaf / bazich / flame / purse, dirOf) with the book's new places (BOOK.sB8) and wave 8's titles and icons.
 * feed164(X) = what the day gives a minigame: { yom, mode, day } (mode: the shekel year's part 'karoz' | 'shulchani' | 'truma', the
 * truma's perek 0/1/2 and which big kupah was left open; day: the Sukkot day 1–8 for the bulls / the willows). No randomness. */
import { BOOK } from '../world/grid.js';
import { stationAct as act160 } from '../h160/kit160.js';
import { TITLES, ICONS } from './plan164.js';
export { SB, FL, TOP, kohenMesh, lambMesh, midSave, midGet, finishAct, LIFT, lift, visitOf, either, guide, lost, quiet, panel, inRect, law, bigBtn, hitBtn, S4, S3, S2 } from '../h160/kit160.js';
export { loaf, bazich, flame, purse, dirOf, clamp, S6, S5 } from '../h162/kit162.js';
export const S8 = BOOK.sB8;
export function stationAct(spec) { const a = act160(spec); a.icon = ICONS[spec.k]; a.title = TITLES[spec.k]; a.walkLine = () => spec.walk || TITLES[spec.k]; return a; }
export const feed164 = (X) => { try { return X.M.feed164(); } catch (e) { return { yom: 'chol', mode: 'truma', perek: 0, open: 2, day: 1, hakhelYear: false }; } };
