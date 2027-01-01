/* ── bamai-3 (24.12.2026) ── h109/bimui.js — the director's eye: shots that stood too far or too steep for the men to be seen (reports
 * docs/brainstorm/tzevet/32-bamai-bniya.md §C). A shot whose eye is one of these (within an amah) is taken from here instead; everything
 * else about it (the easing, the thumb's look, the lens) stays the act's own. ?gova=0: the shots as they were. */
import { GOVA1 } from '../dmuyot/gova.js';
import { MK } from '../world/mekomot.js';
const T = MK.bimui;   // ([the act's shot: eye, aim], [taken from: eye, aim])
const near = (a, b) => Math.abs(a[0] - b[0]) < 1 && Math.abs(a[1] - b[1]) < 1 && Math.abs(a[2] - b[2]) < 1;
export const bimui = (p, t) => { if (GOVA1) for (const q of T) if (near(p, q[0]) && near(t, q[1])) return [q[2], q[3]]; return null; };
