/* ── bamai-3 (24.12.2026) ── h109/bimui.js — the director's eye: shots that stood too far or too steep for the men to be seen (reports
 * docs/brainstorm/tzevet/32-bamai-bniya.md §C). A shot whose eye is one of these (within an amah) is taken from here instead; everything
 * else about it (the easing, the thumb's look, the lens) stays the act's own. ?gova=0: the shots as they were. */
import { GOVA1 } from '../dmuyot/gova.js';
const T = [
  // [the act's shot: eye, aim]            [taken from: eye, aim]
  [[-37, 32, 8], [34, 3, -1], [-30, 25, 4.6], [3, 16, 0.8]],                 // capstan: behind the men at the bars, the sledge beyond them through the gate
  [[-21, 27, 0], [9, 18, 0], [-7.5, 21.8, 5.5], [9, 18.8, -0.4]],            // the great leaves shut: close behind the men who push
  [[-37, 47, 35], [-37, 17, -17], [-37, 36, 17], [-37, 19, -14]],            // the altar's fill
  [[-38, 60, 0], [-38, 22, -3.5], [-38, 41, 17.5], [-38, 22.5, -4]],         // the frame of planks: it was straight down on their turbans
  [[-5, 26, 34], [-38, 20, 26], [-14, 25, 33], [-36.5, 20.5, 25.6]],         // the ramp
  [[-26, 28, 40], [-38, 16, -2], [-29.5, 25, 28], [-38, 16, -2]],            // the four timbers
  [[-42, 46, 42.5], [-64.5, 16, 42.5], [-44.5, 38, 42.5], [-64.5, 16, 42.5]],   // the channel
];
const near = (a, b) => Math.abs(a[0] - b[0]) < 1 && Math.abs(a[1] - b[1]) < 1 && Math.abs(a[2] - b[2]) < 1;
export const bimui = (p, t) => { if (GOVA1) for (const q of T) if (near(p, q[0]) && near(t, q[1])) return [q[2], q[3]]; return null; };
