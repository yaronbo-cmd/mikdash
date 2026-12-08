/* ── build 165 ── h165/cfg165.js — the 48 fixed configurations of the new stage 1 (docs/specs/shlav-01-he.md v7 §2.8).
 * 4 minigames × 3 levels × 4 configurations. In turn, never random: a visit takes the next configuration of its minigame and level
 * (site165.js). A configuration changes the DECISION, not the colour. Level-up = 3 stars in 3 different configurations.
 * All numbers are המחשה (a start for tuning). */

// ── א בקיעה ── the line: p (units from the free face: 2 = a short block, 3 = a long one), the grain (gp, ga°), the needed length,
// the hard patches (wedge indices), the face's slope (+1: water runs to the higher index), the thirsty wedge (level B), the holes'
// rock (level C: 'h' hard, 's' soft)
export const BKIA_CFG = {
  1: [
    { need: 2, gp: 2, ga: 8, hard: [1], slope: 0 },            // the grain is where the wall needs it: follow it
    { need: 3, gp: 2, ga: -6, hard: [2], slope: 0 },           // the grain gives a short block, the wall wants a long one: choose
    { need: 2, gp: 3, ga: 14, hard: [0, 2], slope: 0 },        // the grain gives a long block; two hard patches
    { need: 3, gp: 3, ga: -20, hard: [1], slope: 0 },          // the grain at the right place but steep: find its angle
  ],
  2: [
    { need: 2, gp: 2, ga: 5, slope: 1, thirsty: [1] },
    { need: 3, gp: 3, ga: -10, slope: -1, thirsty: [2] },
    { need: 2, gp: 3, ga: 12, slope: 1, thirsty: [0] },
    { need: 3, gp: 2, ga: -4, slope: -1, thirsty: [1, 3] },
  ],
  3: [
    { need: 3, gp: 3, ga: 6, slope: 1, rock: ['h', 's', 's', 'h', 's', 'h'] },
    { need: 3, gp: 2, ga: -9, slope: -1, rock: ['s', 'h', 'h', 's', 's', 'h', 's'] },
    { need: 2, gp: 2, ga: 15, slope: 1, rock: ['h', 'h', 's', 's', 'h', 's'] },
    { need: 3, gp: 3, ga: -12, slope: -1, rock: ['s', 's', 'h', 'h', 's', 's', 'h'] },
  ],
};

// ── ב הובלה ── the road's sections of 10 amot: s smooth rock · p packed earth · g gravel · t rock steps · e the edge (steep after it).
// Level B: the bend's sections (sign = the outward side), the jutting rock (section, side). Level C: the tilt of every section
// (L / 0 / R) and the fork (section index; short = steep, long = two packed sections more).
export const HOVALA_CFG = {
  1: [
    { road: 'ppsgsp' },
    { road: 'psptgp' },
    { road: 'sgpsgp' },
    { road: 'pstpgs' },
  ],
  2: [
    { road: 'ppsgptesgp', bend: { 4: 1, 5: 1, 6: 1 }, rock: [3, -1] },
    { road: 'psgpsepgtp', bend: { 2: -1, 3: -1 }, rock: [6, 1] },
    { road: 'pgsptsegpp', bend: { 5: 1, 6: 1, 7: 1 }, rock: [2, 1] },
    { road: 'spgtpsepgp', bend: { 1: -1, 2: -1, 7: 1 }, rock: [4, -1] },
  ],
  3: [
    { road: 'pspgtespgsep', tilt: 'LL00RR0LL0RR', fork: 6 },
    { road: 'psgsepgtspep', tilt: '0RRLL00RRLL0', fork: 5 },
    { road: 'spgpsetgpsep', tilt: 'RR0LLRR00LL0', fork: 7 },
    { road: 'pgspetpsgsep', tilt: 'L0RR0LL0RR0L', fork: 6 },
  ],
};

// ── ג חומה ── the row's length, the courses to lay, the course under the first (its joints: unit positions from the row's left
// end; [] = the true foundation, everything bound), the pressure points of every course's base (level C: unit indices)
export const CHOMA_CFG = {
  1: [
    { len: 12, courses: 3, base: [] },
    { len: 12, courses: 3, base: [3, 6, 9] },
    { len: 12, courses: 3, base: [2, 4, 6, 8, 10] },
    { len: 12, courses: 3, base: [3, 5, 7, 9] },
  ],
  2: [
    { faces: [8, 7], courses: 2, base: { A: [3, 6], B: [2, 5] } },
    { faces: [8, 7], courses: 2, base: { A: [2, 5], B: [3, 5] } },
    { faces: [8, 7], courses: 2, base: { A: [], B: [] } },
    { faces: [8, 7], courses: 2, base: { A: [2, 4, 6], B: [3, 6] } },
  ],
  3: [
    { len: 12, courses: 3, base: [3, 6, 9], press: [[4], [7], [2, 9]] },
    { len: 12, courses: 3, base: [2, 5, 8, 10], press: [[6], [3, 9], [5]] },
    { len: 12, courses: 3, base: [3, 5, 7, 9], press: [[1, 8], [5], [10]] },
    { len: 12, courses: 3, base: [2, 4, 7, 10], press: [[5], [2, 8], [6]] },
  ],
};

// ── ד מילוי ── the rock bed (cells of height per column group, from the wall), the line's start row, the burried rock (level C:
// [x0, x1, y0, y1] cells), the pit (column), the inlet (level C: the runoff from the Mount's rock, column)
export const MILUY_CFG = {
  1: [
    { bed: [3, 3, 4, 5, 6, 6, 5, 4, 4, 5, 6, 7], line0: 8 },
    { bed: [5, 4, 3, 3, 3, 4, 6, 7, 7, 6, 6, 7], line0: 9 },
    { bed: [6, 6, 5, 3, 2, 2, 3, 5, 6, 6, 7, 7], line0: 8 },
    { bed: [4, 5, 6, 6, 4, 3, 3, 4, 6, 7, 7, 8], line0: 9 },
  ],
  2: [
    { bed: [3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 6], line0: 8 },
    { bed: [4, 3, 3, 3, 4, 5, 6, 6, 5, 5, 6, 7], line0: 9 },
    { bed: [3, 4, 5, 5, 4, 4, 4, 5, 6, 7, 7, 7], line0: 8 },
    { bed: [5, 4, 4, 3, 3, 3, 4, 5, 5, 6, 7, 7], line0: 9 },
  ],
  3: [
    { surf: 12, pit: 14, rock: [26, 30, 9, 11], inlet: 41 },
    { surf: 12, pit: 22, rock: [30, 34, 10, 12], inlet: 41 },
    { surf: 12, pit: 10, rock: [18, 22, 9, 12], inlet: 41 },
    { surf: 12, pit: 28, rock: [34, 37, 10, 11], inlet: 41 },
  ],
};

export const CFG = { bkia: BKIA_CFG, hovala: HOVALA_CFG, choma: CHOMA_CFG, miluy: MILUY_CFG };
/** the configuration n (0..3) of a minigame at a level */
export function cfgOf(k, lv, n) { const L = CFG[k] && CFG[k][lv]; return L ? L[((n | 0) % L.length + L.length) % L.length] : null; }
