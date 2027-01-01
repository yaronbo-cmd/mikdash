/* ── build 115 ── world/grid.js — the Mount's address grid and the address book of stage 01 (ירון 10.11: "העולם צריך להיות מחולק
 * לנ.צ מדויקים קודם כול"; spec "שלב 01: רשת נ.צ ואפיון", approved 10.11; docs/specs/build115-brief.md).
 * Pure: no three.js, no DOM. The grid is the world's order behind the scenes: it is NEVER drawn in the game (ירון 10.11: "בתוך
 * המשחקים אני בתוך העולם שלי. אין רשתות"); only the management phase's map shows it.
 *
 *   cell 25 × 25 amot · column k = floor((277 − x) / 25) from the east wall westward (א, ב, …) · row r = floor((z + 183.5) / 25) from
 *   the 500-amah square's north edge southward (1, 2, … inside it; ד1… south of it; צ1… north of it)
 *   cellOf(x, z) → { k, r } · rectOf(k, r) → { x0, x1, z0, z1, cx, cz } · nameOf(k, r) → 'יב־6' · parse(name) → { k, r } | null
 *   addr(x, z) → { cell, west, south } (amot inside the cell from its north-east corner, to half an amah)
 *   BOOK → the world's one address book (frozen; the same on every load): stage 01's sectors as before, and (build 124 B, rule 65:
 *          "ספר כתובות אחד הוא הבסיס לכל העבודה") a section per stage, BOOK.s02 … BOOK.s05, each { stage, name, bounds, entries, … }:
 *          entries [{ id, kind, x, z, y?, cell, label, src }] (cell = nameOf(cellOf(x, z)); src: the source, or "המחשה"), and the
 *          stage's own tables the code reads its places from (stage 05: h120/layout.js, routes.js and model.js read BOOK.s05)
 */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai ──
import { MK } from './mekomot.js';
import { KIYOR, KIYOR_MECHANISM, GAZIT, ULAM, HEICHAL_DOOR, ULAM_STEPS, LEVEL, ULAM_TABLES, HEICHAL, KODESH, UPPER_OPENINGS, AMAH_TRAKSIN } from '../../places.js';
import { MENORAH as B160_MENORAH, MENORAH_STONE as B160_STONE, GOLD_ALTAR as B160_GALTAR, SHULCHAN as B160_SHULCHAN, GATES as B160_GATES } from '../../places.js';   // ── b160 ── (build 160: the Heichal's vessels and the court's gates for wave 4) ── /b160 ──   // ── h136 ── (+ stage 13's: the Ulam, the Heichal's door, the steps, the levels, the tables) ── /h136 ──   // ── h135 ── (stage 12's places are derived from the shared map) ── /h135 ──
export const CELL = 25;
export const EAST = 277;          // mount.js PLAT.X1: the east wall's face
export const NORTH = -183.5;      // mount.js SQUARE.z0: the 500-amah square's north edge
export const SQ_N = 20;           // the square is 20 × 20 cells (Middot 2:1)

const ONES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
/** a Hebrew numeral (1..99), 15 and 16 as ט״ו ט״ז are written */
export function heb(n) {
  n = n | 0; if (n <= 0 || n > 99) return String(n);
  if (n === 15) return 'טו'; if (n === 16) return 'טז';
  return TENS[Math.floor(n / 10)] + ONES[n % 10];
}
const unheb = (s) => { for (let n = 1; n < 100; n++) if (heb(n) === s) return n; return 0; };

export function cellOf(x, z) { return { k: Math.floor((EAST - x) / CELL), r: Math.floor((z - NORTH) / CELL) }; }
export function rectOf(k, r) { const x1 = EAST - k * CELL, x0 = x1 - CELL, z0 = NORTH + r * CELL, z1 = z0 + CELL; return { x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 }; }
export function rowName(r) { return r < 0 ? 'צ' + -r : r >= SQ_N ? 'ד' + (r - SQ_N + 1) : String(r + 1); }
export function nameOf(k, r) { return heb(k + 1) + '־' + rowName(r); }
export function parse(name) {
  const m = /^([א-ת]+)[־-](צ|ד)?(\d+)$/.exec(String(name || '').trim()); if (!m) return null;
  const k = unheb(m[1]) - 1, n = +m[3]; if (k < 0 || !(n >= 1)) return null;
  const r = m[2] === 'צ' ? -n : m[2] === 'ד' ? SQ_N + n - 1 : n - 1;
  return { k, r };
}
export function addr(x, z) {
  const { k, r } = cellOf(x, z), R = rectOf(k, r), h = (v) => Math.round(v * 2) / 2;
  return { cell: nameOf(k, r), k, r, west: h(R.x1 - x), south: h(z - R.z0) };
}

/** the rock cells of the 500-amah square: [k, r, highest rock over the platform's level] — every cell whose rock stands 3 amot or
 *  more over level 0 (the hill as stages.js hillY0 draws it; test/grid.test.mjs and tools/grid-probe check it against the world) */
export const ROCK_CELLS = Object.freeze([[11,2,5],[11,3,7],[11,4,6],[11,5,5],[11,6,3],[11,7,6],[11,8,5],[11,9,4],[12,0,10],[12,1,13],[12,2,15],[12,3,17],[12,4,17],[12,5,17],[12,6,16],[12,7,16],[12,8,15],[12,9,12],[12,10,5],[12,11,3],[13,0,17],[13,1,17],[13,2,24],[13,3,26],[13,4,28],[13,5,29],[13,6,26],[13,7,26],[13,8,22],[13,9,18],[13,10,12],[13,11,9],[13,12,3],[14,0,24],[14,1,28],[14,2,31],[14,3,33],[14,4,34],[14,5,33],[14,6,32],[14,7,31],[14,8,28],[14,9,23],[14,10,17],[14,11,10],[14,12,5],[15,0,28],[15,1,32],[15,2,34],[15,3,38],[15,4,39],[15,5,37],[15,6,36],[15,7,32],[15,8,30],[15,9,26],[15,10,21],[15,11,14],[15,12,9],[15,13,5],[16,0,28],[16,1,32],[16,2,35],[16,3,37],[16,4,39],[16,5,37],[16,6,36],[16,7,35],[16,8,33],[16,9,29],[16,10,23],[16,11,17],[16,12,11],[16,13,5],[17,0,26],[17,1,30],[17,2,33],[17,3,36],[17,4,38],[17,5,38],[17,6,36],[17,7,35],[17,8,33],[17,9,32],[17,10,24],[17,11,18],[17,12,10],[17,13,4],[18,0,23],[18,1,24],[18,2,26],[18,3,28],[18,4,30],[18,5,31],[18,6,34],[18,7,31],[18,8,31],[18,9,27],[18,10,22],[18,11,15],[18,12,8],[19,0,10],[19,1,11],[19,2,10],[19,3,14],[19,4,18],[19,5,22],[19,6,23],[19,7,24],[19,8,23],[19,9,18],[19,10,16],[19,11,8]].map((a) => Object.freeze(a)));

/** the nine cells the kohen cuts in stage 01, in the order of its sectors 0..8: the east column first (the rock is cut from its low
 *  edge inward), יב־6 … יד־8 */
export const KOHEN_CELLS = Object.freeze([[11, 5], [11, 6], [11, 7], [12, 5], [12, 6], [12, 7], [13, 5], [13, 6], [13, 7]].map((a) => Object.freeze(a)));

const rnd = (seed) => { let t = (seed * 2654435761) >>> 0; return () => { t = (t + 0x6D2B79F5) >>> 0; let q = Math.imul(t ^ (t >>> 15), 1 | t); q ^= q + Math.imul(q ^ (q >>> 7), 61 | q); return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; };
const TAU = Math.PI * 2;

/** the big rock and the five small rocks of each of the kohen's cells, and their stands: all a pure function of the cells (every
 *  rock inside its own cell, none touching another, every stand clear of every rock) */
function kohenRocks(CELLS = KOHEN_CELLS, NS = 5, s0 = 0, all = [], stands = []) {
  const out = [];
  CELLS.forEach(([k, r], i) => { const s = s0 + i;
    const R = rectOf(k, r), rn = rnd(k * 97 + r * 13 + 7);
    const a0 = rn() * TAU, d0 = 1 + rn() * 1.8, br = 5.6 + rn() * 1.0;
    const big = { x: +(R.cx + Math.cos(a0) * d0).toFixed(2), z: +(R.cz + Math.sin(a0) * d0).toFixed(2), r: +br.toFixed(2) };
    all.push({ x: big.x, z: big.z, r: big.r });
    out.push({ s, k, r, name: nameOf(k, r), rect: R, big, small: [] });
  });
  // the small rocks: round each big rock, the places with most room, inside their cell; the kohen's stand on the side with room
  const room = (x, z) => { let d = 60; for (const o of all) d = Math.min(d, Math.hypot(x - o.x, z - o.z) - o.r); return d; };
  for (const C of out) {
    const rn = rnd(C.k * 31 + C.r * 7 + 3), R = C.rect, b = C.big, cand = [];
    for (let i = 0; i < 36; i++) for (let ri = 0; ri < 4; ri++) {
      const a = (i / 36) * TAU + C.s * 0.37, rr = 1.6 + rn() * 0.45, d = b.r + 2.4 + rr + ri * 1.1;
      const x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d;
      if (x - rr < R.x0 + 0.6 || x + rr > R.x1 - 0.6 || z - rr < R.z0 + 0.6 || z + rr > R.z1 - 0.6) continue;
      cand.push({ x, z, r: rr, a, ri, sc: rn() * 0.5 - ri * 0.3 });
    }
    cand.sort((p, q) => q.sc - p.sc);
    for (const c of cand) {
      if (C.small.length >= NS) break;
      if (room(c.x, c.z) < c.r + 1.4) continue;
      // the stand: of 12 sides, the one with most room, 3.4 amot out from the rock's face
      let best = null, bc = -1;
      for (let q = 0; q < 12; q++) { const qa = (q / 12) * TAU, sx = c.x + Math.cos(qa) * (c.r * 0.75 + 3.4), sz = c.z + Math.sin(qa) * (c.r * 0.75 + 3.4), cl = Math.min(room(sx, sz), ...C.small.map((o) => Math.hypot(sx - o.x, sz - o.z) - o.r)); if (cl > bc) { bc = cl; best = { qa, sx, sz }; } }
      if (bc < 1.3) continue;
      if (stands.some((o) => Math.hypot(o.sx - c.x, o.sz - c.z) < c.r + 1.6)) continue;
      const o = { x: +c.x.toFixed(2), z: +c.z.toFixed(2), r: +c.r.toFixed(2), ux: +Math.cos(best.qa).toFixed(4), uz: +Math.sin(best.qa).toFixed(4), sx: +best.sx.toFixed(2), sz: +best.sz.toFixed(2) };
      C.small.push(o); all.push({ x: o.x, z: o.z, r: o.r }); stands.push(o);
    }
    // walk order: round the big rock
    C.small.sort((p, q) => Math.atan2(p.z - b.z, p.x - b.x) - Math.atan2(q.z - b.z, q.x - b.x));
    C.small.forEach((o, i) => { o.i = i; });
  }
  return out;
}

/** ── h116 ── (build116-brief §D: every rock cell is playable) every other rock cell of the square in the crews' order (the east columns
 *  first, each from the north), its big rock and three small rocks; the kohen's nine first and exactly as in 115 ── /h116 ── */
const OTHER_CELLS = ROCK_CELLS.filter(([k, r]) => !KOHEN_CELLS.some(([a, b]) => a === k && b === r)).map(([k, r]) => [k, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
function allSectors() {
  const all = [], stands = [];
  const K = kohenRocks(KOHEN_CELLS, 5, 0, all, stands);
  const O = kohenRocks(OTHER_CELLS, 3, KOHEN_CELLS.length, all, stands);
  return K.concat(O);
}
/* ── tzevet-5 (24.12.2026) ── batch 2 of docs/brainstorm/tzevet/05-reshima-meuchedet.md (roots R22, R23): Phase B's men out of the stone
 * and its cameras out of the walls. Every eye below was tested by rays against the world's solids (09-ayin-fizika.md F9-36, F9-47).
 * ?pB=0 / #pB=0 = the places before it */
export const PB = (() => { try { return !/[?&#]pB=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
function placesB(S) {
  const { sB, sB2, sB3, sB4, sB5, sB6, sB8 } = S, FL = 16;
  const gate = { eye: [-17, 27, 7], aim: [-4, 14.5, 0] };   // (over the Levites' heads into Nikanor's gate, from the open court)
  // the patrol: along the north wall on the court's floor, not in the wall's thickness
  sB.route.splice(0, 2, [-38, -64], [-8, -62]); sB.routeW.splice(0, 2, [-38, -64], [-8, -62]);
  sB.places.kelim = { ...sB.places.kelim, x: -24, z: -63 };
  sB.kiyor.stand = { x: -53.5, z: 20 };   // (east of the Ulam's lowest step)
  sB2.barkai.eye = [-75.6, 118.6, -20];   // (tzevet-10: on the top of the front wall, 115; behind it half the east was hidden)
  sB2.card.cam.eye = [-20, 21.5, 9];
  Object.assign(sB2.etzim, { x: 121.6, cam: { eye: [131, 19, -31.5], aim: [119, 7, -45] } });   // (tzevet-8: between the wood chamber's own stacks, not under one)
  sB2.kelim.x = -19; Object.assign(sB2.kelim.cam, { eye: [-10, 24.5, -50.5], aim: [-20, 16.5, -63] });   // (on the court's floor: the east stands hung over the steps down)
  Object.assign(sB3.chotamot, { x: -64, z: 53.4, cam: { eye: [-53, 24, 43.5], aim: [-64, 17.4, 53.4] } });   // (before the south wall: the table stood inside it)
  Object.assign(sB3.chavitin, { x: -14, pan: { x: -12, z: 14 }, cam: { eye: [-2, 27, 26], aim: [-14, 17, 12] } });   // (the bench on the court's flat floor, out of the gate house)
  Object.assign(sB3.malbish, { z: 53, cam: { eye: [-60.5, 20, 54], aim: [-71, 17.8, 52.6] } });   // (south of the Ulam's stairs)
  sB3.nisuch.duchan.x = -11.5;
  Object.assign(sB4.machta, { pour: { x: -50, z: 20 }, stand: { x: -52, z: 24 }, cam: { eye: [-58, 23, 32], aim: [-50, 17, 20] } });   // (beside the ramp's foot, west of it)
  Object.assign(sB.moked, { wicket: { x: -159, z: -58.4 }, cam: { eye: [-150.5, 21.8, -42.5], aim: [-159.4, 18.4, -59] } });   // (R29: from the court, before its small gate to it)
  Object.assign(sB.deshen.cam, { eye: [-23.5, 32.2, -1.5], aim: [-36.6, 25.6, -3.3] });   // (tzevet-10: from a man's height beside the heap, the court behind it; it looked straight down on a bare white field)
  sB8.hakhel.cam = { eye: [79, 19.5, 17], aim: [61, 7.6, 0.6] };   // (tzevet-10: the platform fills the picture)
  Object.assign(sB.olah.gate.cam, { eye: [-14.2, 19.4, 9], aim: [-11.6, 17.4, 0.6] });   // (tzevet-10: at the lamb's side; from the altar's corner its ear was a dot)
  sB.deshen.place.x = -26.7;   // (O7-deshen-4: beside the small ramp, not inside it)
  Object.assign(sB4.magrefa.cam, { eye: [-54.2, 20.6, 8.5], aim: [-62.5, 17, 0] });
  sB4.card4.sovev = 22; sB4.card4.cam.gate = gate;
  // ── bamai-3 (24.12) ── the kohanim's works seen from a man's height and near him (docs/brainstorm/tzevet/33-bamai-kohanim.md §B: each
  // eye 55–60° off his side and 15–20° down; they were filmed from the roofs, 8–20 % of the picture's height)
  if (GOVA1) {
    const C = (o, eye, aim) => { if (o && o.cam && o.cam.eye) Object.assign(o.cam, { eye, aim }); };
    C({ cam: sB.olah.salt.cam }, [-30.5, 23.4, 38.6], [-38, 20.7, 34]);   // (the salting: the four shares in the picture's middle)
    sB.kiyor.stand = { x: -59.1, z: 20 }; C(sB.kiyor, [-65.5, 21.7, 28.8], [-60.9, 18.6, 20]);
    C(sB.deshen, [-27.2, 29.2, -6.8], [-36, 26.3, -1.5]); C(sB.maaracha, [-21.4, 30, 1], [-31.8, 26.5, -2.8]);
    C(sB2.tapuach, [-42.4, 38, 9.7], [-42.4, 26.5, -3.4]);   // (27.12, the testers: the remains, the sides and the heap's middle all in one picture)
    C(sB2.maaracha2, [-46.4, 34.5, 16.2], [-46.4, 26.2, 5]);   // (27.12: the heap of logs, the lines and the se'ah side by side; the heap was outside the picture)
    C(sB2.payis, [-81, 26.4, 59.4], [-81, 18.6, 71]); C(sB5.gazit, [-81, 25.4, 60.2], [-81, 17, 71.5]);
    C(sB2.etzim, [121.9, 16.4, -34], [121.9, 8.4, -44.6]); C(sB2.kelim, [-17.6, 25, -49.8], [-17.6, 18.4, -62.4]); sB2.tlaim.x = sB2.taleh.x = -19.4; C(sB2.tlaim, [-19.4, 20.8, -48.2], [-19.4, 18, -58]);   // (27.12, the testers: the log, the 12th stand and the third lamb's buttons were outside the picture)
    C(sB3.chotamot, [-57.4, 21.2, 47.2], [-63.5, 17.9, 53.9]); C(sB2.taleh, [-19.4, 20.8, -48.2], [-19.4, 18, -58]);
    C(sB3.nituach, [-32, 20.6, -49.6], [-37.1, 17.9, -57]); C(sB3.haalaa, [-21.1, 30, 3.1], [-32, 26.4, -0.3]);
    C(sB3.malbish, [-65.3, 19.8, 59.7], [-70.5, 18.2, 53]); C(sB3.chavitin, [-11.4, 20.4, 23.3], [-11.7, 17.7, 13.8]);
    C(sB4.magrefa, [-63.7, 20.6, 9.6], [-58.5, 17.4, 0]);
  }
  sB5.card5.sovev = 22; sB5.card5.cam.gate = gate;
  sB5.card5.cam.nazir = { eye: [109, 14.5, 38], aim: [121, 8, 49] };   // (the women's court's floor is 6)
  sB5.birkat.cam.eye = [-54.2, 21, 5];
  sB6.chaluka.cam.eye = [-80, FL + 12, 8];
  sB6.musafs.cam = { eye: [-6, 40, -40], aim: [-38, 20, 0] };   // (from the north-east: both lanes seen)
  sB6.regel.cam = gate;
  { const m = S.sB7.madaf; Object.assign(m.etzim, { y: S.s10.rampY(m.etzim.z) }); Object.assign(m.machta, { x: -56.7, y: 16.5 }); }   // (the shelves: on the slope; beside the altar, not in it)
  sB8.tokea.cam.eye = [-5, FL + 5, 8];
  sB8.pesach2.cam = { eye: [60, 12, 10], aim: [45, 8, 0] };
  sB8.kupot.cam = { eye: [18, 12, -52], aim: [10, 7.5, -63] };
}
const deepFreeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const k of Object.keys(o)) deepFreeze(o[k]); } return o; };
function makeBook() {
  const SECTORS = allSectors();
  const stages = { s02: s02(), s03: s03(), s04: s04(), s05: s05() };   // ── build 124 B ── ── /build 124 B ──
  stages.s01 = s01(SECTORS);   // ── h127 ── (build 127: stage 01's section, shaped as the others; its old keys below stay as they were) ── /h127 ──
  stages.s06 = s06();   // ── h128 ── (build 128: stage 06's section, and its sea sheet) ── /h128 ──
  stages.s07 = s07(stages.s04);   // ── h129 ── (build 129: stage 07's section; the gates that lock at night are read from s04's entries) ── /h129 ──
  stages.s08 = s08();   // ── h131 ── (build 131: stage 08's section, and the pit's sheet at Beit Kerem) ── /h131 ──
  stages.s09 = s09();   // ── h132 ── (build 132: stage 09's section, derived from stage 08's) ── /h132 ──
  stages.s10 = s10(stages.s09);   // ── h133 ── (build 133: stage 10's section, derived from stage 09's block) ── /h133 ──
  stages.s11 = s11(stages.s10, stages.s07);   // ── h134 ── (build 134: stage 11's section, derived from stage 10's upper block) ── /h134 ──
  stages.s12 = s12(stages.s10, stages.s07);
  stages.s13 = s13(stages.s12);   // ── h136 ── (build 136: stage 13's section, derived from places.js ULAM, HEICHAL_DOOR, ULAM_STEPS, LEVEL) ── /h136 ──   // ── h135 ── (build 135: stage 12's section, derived from places.js KIYOR, KIYOR_MECHANISM, GAZIT) ── /h135 ──
  stages.s14 = s14(stages.s13, stages.s05);   // ── h137 ── (build 137: stage 14's section, derived from places.js HEICHAL, KODESH, UPPER_OPENINGS and stage 05's wood chamber) ── /h137 ──
  stages.s00 = s00();   // ── h140 ── (build 140: stage 0 "התכנון", spec docs/specs/shlav-00-he.md v5 §6, §14.10, §15.2–15.3, §15.8.4) ── /h140 ──
  stages.s03n = s03n();   // ── h145 ── (build 145: the new stage 03 "הסורג והחיל", spec docs/specs/shlav-03-he.md nusach 15 §5; s03 above stays for h112) ── /h145 ──
  stages.nihul = nihul150();   // ── b150 ── (build 150: the management layer's things in the world — docs/specs/nihul-habniya-v2-he.md v8 §3, §11) ── /b150 ──
  stages.sB8 = sB8();   // ── b164 ── (build 164: Phase B wave 8 = the year's remaining festivals, the shekel year, hakhel, the closing flight; table docs/specs/sefer-ktovot-he.md) ── /b164 ──
  stages.sB7 = sB7();   // ── b163 ── (build 163: Phase B wave 7 = together without a server — the four handoff shelves, the roles board, the marble slab and its chain, the flag pole, the week's locked chamber; table docs/specs/sefer-ktovot-he.md) ── /b163 ──
  stages.sB6 = sB6();   // ── b162 ── (build 162: Phase B wave 6 = the calendar — Shabbat, Rosh Chodesh, the regalim, Chanukah; table docs/specs/sefer-ktovot-he.md) ── /b162 ──
  stages.sB5 = sB5();   // ── b161 ── (build 161: Phase B wave 5 = rank 5 "מצטיין המשמרת", the peak — stations 16, 19, 20, 21, 24, the four cards, two chambers, the roads and the flock; table docs/specs/sefer-ktovot-he.md) ── /b161 ──
  stages.sB4 = sB4();   // ── b160 ── (build 160: Phase B wave 4 = rank 4 "מומחה", the Heichal — stations 10, 11, 12, 17, 18, the cards, three chambers, the water map; table docs/specs/sefer-ktovot-he.md) ── /b160 ──
  stages.sB3 = sB3();   // ── b159 ── (build 159: Phase B wave 3 = rank 3 — stations 3, 13, 14, 22, 23, the cards, three chambers, the wood caravan's map; table docs/specs/sefer-ktovot-he.md) ── /b159 ──
  stages.sB2 = sB2();   // ── b158 ── (build 158: Phase B wave 2 = rank 2 — stations 2, 6, 8, 9, 15, the cards, the three chambers; table docs/specs/sefer-ktovot-he.md) ── /b158 ──
  stages.sB = sB();   // ── b157 ── (build 157: Phase B wave 1, one shift — docs/specs/shlav-b-he.md §3.1–3.7, §13.2; table docs/specs/sefer-ktovot-he.md) ── /b157 ──
  if (PB) placesB(stages);   // ── tzevet-5 ── (batch 2: Phase B stands on its floor; ?pB=0 = the old places)
  stages.camp = camp();   // ── m149 ── (build 149: "מחנה הבונים", spec docs/specs/machane-habonim-he.md §5 — BOOK.camp at כב־צ9) ── /m149 ──
  stages.s15 = s15(stages.s14);   // ── h138 ── (build 138: stage 15's section, derived from places.js KODESH, AMAH_TRAKSIN, UPPER_OPENINGS) ── /h138 ──
  const pit = (k, r) => { const R = rectOf(k, r); return { name: nameOf(k, r), x: R.cx, z: R.cz, w: 12, d: 10, depth: 4.5 }; };
  return deepFreeze({
    ...stages,
    cell: CELL,
    rockCells: ROCK_CELLS.map(([k, r, h]) => ({ k, r, h, name: nameOf(k, r) })),
    sectors: SECTORS,
    kohen: SECTORS.slice(0, KOHEN_CELLS.length),
    // the waste: tipped into pits down the slope east of the kohen's cells (one pit for each of the three waste works); the pile
    // where the cut cells' chips are heaped, on the slope at the east edge of his cells
    pile: { name: nameOf(10, 6), x: 9, z: -21 },
    pits: [pit(9, 6), pit(9, 5), pit(9, 7), pit(9, 4), pit(9, 8), pit(8, 6)],   // ── h116 ── (three more for the free waste works, brief §D) ── /h116 ──
    // the stone yard by the east wall, where the dressed building stones wait for the wall
    yard: { name: nameOf(2, 20), ...(({ cx, cz }) => ({ x: cx, z: cz }))(rectOf(2, 20)) },
    // the corner stone: the REAL south-east corner of the retaining wall (mount.js PLAT.X1, PLAT.Z1), the lowest ground of the
    // Mount; the two stretches of the east wall beside it for the courses (north of it)
    corner: { name: nameOf(0, 23), x: 277, z: 400 },
    courses: [{ name: nameOf(0, 22), z: 383 }, { name: nameOf(0, 21), z: 358 }],
    letters: { name: nameOf(22, 22), x: -281, z: 383 },
    // ── m168e ── the white doves over the court (ירון 14.12: "כמה יונים לבנות שמתעופפות ברחבה, לא רק כקרבן"): the flock circles an
    // ellipse round the court over the altar (−38, −3.5), kept east of the Ulam's face (x −81, places.js ULAM) by 10+ amot even at
    // its widest (rx + 5 of drift + 8 inside the flock), 40–75 amot over the court's floor (16); no place on the ground
    yonim: { name: (({ k, r }) => nameOf(k, r))(cellOf(-34, 0)), x: -34, z: 0, rx: 28, rz: 42, y0: 56, y1: 91 },
    // ── m168g ── the world's props from the Meshy community (free, CC0; ירון 15.12 "כן מאשר הכול", the placement doc
    // https://claude.ai/artifact/4eELZdEb5XQMEHX6bNN143). Each: [file, x, z, height in amot, yaw]. המחשה; the ground's height is read
    // from the world at run time. shuk = the market west of the pens (places.js PENS x 20…150, z −570…−505; the Sheep Gate, Nehemiah
    // 3:1, 3:32), a lane along x at z −520; camp = the builders' camp's store, just north of the camp
    // (BOOK.camp z −476) off the platform (mount.js: x −300…277, z −480…400); derech = olives on the Kidron slope east of the platform;
    // kidron = date palms on the valley floor. Heights follow the site's ground as it is SHOWN (stages.groundAt: the hill's cut and fill)
    olam: {
      name: (({ k, r }) => nameOf(k, r))(cellOf(-14, -520)),
      shuk: [
        ['k01-duchan-dagim', -30, -529, 5.5, 0], ['k02-duchan-kadim', -13, -529, 5.5, 0.15], ['k17-sakei-tvua', -1, -527.5, 1.4, 0.6],
        ['k06-kad-cheres-atik', -6.5, -524, 1.6, 0.4], ['k09-sal-netzarim', -23.5, -524, 0.8, 1.2], ['k07-klei-cheres', -20, -512, 1.3, Math.PI],
        ['k08-kad-mechuse', -35, -512.5, 1.6, 2.1], ['k06-kad-cheres-atik', -33, -511, 1.5, 0.9], ['k12-chamor', 5, -514, 2.7, -1.2],
        ['k14-chamor-masa', 9, -523, 2.9, -1.9], ['k04-agalat-shvarim-katzir', -50, -519, 3.6, -Math.PI / 2], ['k18-sak', 2, -511.5, 1.3, 0.3],
      ],
      camp: [
        ['k03-beit-melacha', -276, -494, 8, Math.PI], ['k10-sal-gavoha', -268, -490.5, 1.6, 0.5], ['k10-sal-gavoha', -266.5, -492.5, 1.5, 2.2],
        ['k18-sak', -264.5, -489.5, 1.3, 1.1], ['k18-sak', -263, -490.8, 1.25, 2.4], ['k08-kad-mechuse', -270, -488.5, 1.6, 0.2],
        ['k07-klei-cheres', -284, -489, 1.2, 1.4], ['k05-agalat-shvarim-etzim', -248, -492, 3.6, Math.PI / 2],
      ],
      derech: [[290, -250], [300, -200], [288, -150], [305, -90], [292, 140], [300, 200], [310, 260], [288, 320]].map(([x, z], i) => ['k11-etz-zayit', x, z, 12 + (i % 3) * 2, i * 1.7]),
      kidron: [[335, -40], [345, 20], [332, 80], [350, -110], [355, 60]].map(([x, z], i) => ['k15-dekel-tamar', x, z, 20 + (i % 2) * 4, i * 2.3]),
      // ── m168k ── fig and pomegranate trees (Meshy 95, 96; 16.12) among the olives on the Kidron slope: the fruit of the Land
      // (Deut 8:8), height 7–9 amot; never on the platform
      peirot: [['k95-etz-teena', 296, -30, 8.5, 0.4], ['k96-etz-rimon', 284, 30, 7, 1.9], ['k95-etz-teena', 303, 100, 9, 3.1], ['k96-etz-rimon', 297, 170, 6.5, 0.8],
        ['k95-etz-teena', 286, 230, 8, 2.2], ['k96-etz-rimon', 302, -120, 7, 4.0], ['k96-etz-rimon', 312, -170, 6.5, 5.1], ['k95-etz-teena', 296, 290, 8.5, 1.3]],
      // ── m168n ── (ירון 16.12 "עיר שוקקת", round 2b of the placement doc): the market's well and big mill, a small village of two
      // stone houses north of the lane with a hand mill in the court, the harnessed donkey by the cart; two pilgrims' tents on the
      // Kidron slope. המחשה
      kfar: [['k19-beer-even', -42, -514, 1.6, 0.3], ['k37-rechayim-gdolot', 7, -532, 3.6, 1.1], ['k20-bayit-even', -32, -561, 8.5, Math.PI],
        ['k21-bayit-chatzer', -4, -564, 9, Math.PI], ['k38-rechayim-yad', -16, -553, 1.1, 0.6], ['k13-chamor-ritma', -55, -525, 2.7, 1.4],
        ['k39-ohel-pasim', 320, -210, 5, 0.5], ['k41-ohel-shachor', 338, -190, 3.8, 2.0]],
      near: 200,   // (amot: beyond it a prop is not drawn)
    },
    // ── m168n ── "עיר שוקקת" (ירון 16.12; brainstorm docs/brainstorm/ir-shokeket): people living their day round the props, each doing a
    // real thing (rule: no idle figures). Each spot [x, z, yaw]; each path a list of [x, z] (the ground is read from the world).
    //   shuk.sell: the sellers behind the stalls (k01 fish, k02 pottery) and at the sacks; shuk.buy: the buyers' lap from the village
    //   lane along the stalls to the well and back; shuk.well: the women drawing water; shuk.mill: grinding at the big mill and at the
    //   hand mill; shuk.porter: porters with sacks and jars between the cart and the stalls; road: from the market down to the Sheep
    //   Gate side of the Mount (north) and along the Kidron road (east, by the olives); city: the stepped street from Siloam up to
    //   the Chuldah plaza (city.js PLAN.STEPPED + OPHEL), pilgrims and townsfolk both ways. המחשה (the market's place: Neh 3:1, 3:32)
    hamon: {
      name: (({ k, r }) => nameOf(k, r))(cellOf(-20, -525)),
      sell: [[-30, -526.5, 0], [-13, -526.5, 0.15], [-1, -524.5, Math.PI * 0.9]],
      buy: [[-60, -519], [-40, -520], [-30, -522.5], [-20, -521], [-13, -522.5], [-2, -521], [12, -519], [20, -515]],
      well: [[-40.6, -514.6, -1.2], [-43.2, -512.8, 2.3]],
      mill: [[7, -529.6, Math.PI], [-16, -551.5, Math.PI]],
      porter: [[-48, -517], [-38, -518], [-24, -523], [-6, -522], [-1, -525]],
      village: [[-32, -556], [-24, -540], [-18, -522], [-4, -540], [-4, -558]],
      north: [[20, -515], [60, -498], [110, -470], [170, -440], [230, -420], [262, -380]],
      kidron: [[300, -260], [296, -200], [292, -120], [300, -40], [296, 40], [302, 120], [298, 200], [306, 280]],
      tents: [[326, -206, 0.5], [333, -194, 2.6]],
      near: 260, max: 34,
      // ── m168n ── stage 1's crews (ירון 16.12: "צוותים מקבילים של המחשב… שהשחקן לא ירגיש שהוא בונה לבד"): the computer's own crews at
      // the v7 stations the child is not working now (the stations' places above, stations[]); [anchor x, z, [[x, z, yaw, act]…], carry
      // lap or null]. act: hammer (cutting/dressing), dig, pull (a rope); a lap = a carrier both ways. Hidden while the child's own
      // minigame is within 45 amot (his act has its own crew), and gone when stage 1 ends.
      s1: [
        [60, -470, [[52, -468, Math.PI, 'hammer'], [60, -473, Math.PI, 'hammer'], [68, -468, Math.PI, 'hammer'], [74, -462, -Math.PI / 2, 'dig']], [[60, -464], [55, -450], [48, -436]]],
        [-120, -300, [[-116, -296, 2.4, 'pull'], [-112, -292, 2.4, 'pull']], [[-60, -380], [-90, -340], [-120, -300], [-170, -220]]],
        [0, 392, [[-8, 393, 0, 'hammer'], [8, 393, 0, 'hammer'], [3, 398, Math.PI, 'pull']], [[0, 380], [-4, 386], [-6, 390]]],
        [245, 100, [[240, 106, -1.2, 'dig'], [250, 108, -2, 'dig']], [[262, 100], [254, 102], [246, 98]]],
        [-292, 340, [[-298, 336, 0.9, 'hammer'], [-288, 333, 1.3, 'hammer']], [[-285, 330], [-292, 334], [-296, 338]]],
        // ── prusa1 (ירון 22.12: "כשאני מזיז מצלמה אני צריך לראות תנופת בנייה… והכול בנ.צ"): more crews at stage 1's own
        //  stations (the station table below), so that every turn of the camera shows work: the steep road's rope team, the SW
        //  wall's masons, the SW fill's diggers, a second shelf beside the SW rock, the bend, the S fill, the E wall. ──
        [-262, 249, [[-258, 244, 2.5, 'pull'], [-255, 240, 2.5, 'pull'], [-252, 236, 2.5, 'pull'], [-268, 256, -0.6, 'hammer']], [[-262, 260], [-240, 228], [-215, 210]]],
        [-291, 334, [[-286, 328, 0.8, 'hammer'], [-282, 324, 0.8, 'hammer'], [-296, 326, 1.6, 'pull'], [-300, 330, 1.6, 'pull']], [[-276, 320], [-262, 300], [-262, 270]]],
        [-247, 342, [[-243, 338, -0.4, 'dig'], [-251, 336, 0.3, 'dig'], [-247, 348, 3.0, 'dig'], [-240, 346, -1.2, 'dig']], [[-238, 330], [-232, 312], [-240, 290]]],
        [-222, 172, [[-226, 168, 0.7, 'hammer'], [-218, 166, 0.2, 'hammer'], [-222, 178, 3.4, 'dig']], [[-214, 182], [-206, 190]]],
        [-168, 232, [[-172, 236, 2.2, 'hammer'], [-164, 238, 2.6, 'hammer'], [-160, 228, -1.8, 'dig']], [[-176, 226], [-186, 214]]],
        [-233, -97, [[-229, -101, 2.0, 'pull'], [-226, -104, 2.0, 'pull'], [-223, -107, 2.0, 'pull']], [[-240, -90], [-250, -70]]],
        [0, 362, [[-6, 358, 0.2, 'dig'], [6, 360, -0.3, 'dig'], [0, 368, 3.1, 'dig']], [[12, 352], [20, 340]]],
        [265, 97, [[260, 92, -1.4, 'hammer'], [262, 102, -1.6, 'hammer'], [270, 104, -2.2, 'pull']], [[252, 92], [240, 84]]],
        // the quarry yard behind the opening's two stakes (h139/pack.js ropeStretch, rockSpot('n:quarry') = (45, −408)): the child's
        //  first picture is a quarry at work, not a rock alone: cutters at the face beyond the rock, a rope team, a carrier to the yard
        [45, -425, [[37, -424.8, Math.PI, 'hammer'], [45, -424.8, Math.PI, 'hammer'], [53, -424.8, Math.PI, 'hammer'], [28, -420, 0.9, 'dig']], [[28, -414], [18, -404], [10, -396]]],
        [64, -414, [[66, -418, -1.9, 'pull'], [69, -415, -1.9, 'pull'], [72, -412, -1.9, 'pull']], [[60, -404], [56, -394]]],
        // (the opening's camera looks north over the two stakes at the rock: men on both sides of it, in the picture)
        [33, -412, [[33, -410, 1.4, 'hammer'], [30, -415, 1.0, 'hammer'], [36, -418, 0.3, 'dig']], [[28, -404], [20, -396]]],
        [57, -412, [[57, -410, -1.4, 'hammer'], [60, -415, -1.0, 'hammer'], [54, -418, -0.3, 'dig']], [[62, -404], [70, -396]]],
        // ── prusa1 ── the north road below road:n (the hauling's own way, heading (−0.51, 0.86)): a gang levelling the road's edge, masons
        //  dressing a pile of blocks by it, a carrier walking the road's side: the stone goes down a road at work, not across a bare hill
        [-121, -280, [[-123, -283, -2.6, 'dig'], [-119, -279, -2.6, 'dig'], [-117, -274, -2.4, 'dig']], [[-114, -292], [-128, -266], [-142, -242]]],
        [-147, -275, [[-150, -272, 1.0, 'hammer'], [-145, -279, 0.6, 'hammer'], [-152, -279, 1.6, 'hammer']], [[-150, -262], [-158, -248]]],
        [-133, -236, [[-131, -232, -2.2, 'dig'], [-127, -238, -2.0, 'hammer']], [[-126, -226], [-136, -210]]],
      ],
      // ── tnufa ── (ירון 23.12 05:48: "שלב 0… חסר פועלים ברקע, אין תנופת בנייה… הכול בנ.צ, אף אחד לא זז סתם") stage 0's crews, each at a
      //  fixed address doing one visible work (the brainstorm's three: road east, surveyors west, the quarry north = stage 1's quarry
      //  groups above, shown in stage 0 too): clearing the house's place, hammering the survey stakes along the west and south lines,
      //  dressing the first blocks by the SW corner, levelling the east road; a carrier on a fixed lap between heap and work.
      s0: [
        [250, -100, [[246, -104, -1.4, 'dig'], [252, -96, -1.6, 'dig'], [258, -104, -1.8, 'dig']], [[262, -120], [256, -100], [262, -80]]],
        [250, 60, [[246, 56, -1.5, 'dig'], [254, 64, -1.5, 'dig']], [[262, 40], [262, 70]]],
        [-282, -40, [[-282, -44, 1.57, 'hammer'], [-282, -36, 1.57, 'hammer']], null],
        [-282, 120, [[-282, 116, 1.57, 'hammer'], [-282, 124, 1.57, 'hammer'], [-276, 120, 1.57, 'dig']], null],
        [-120, 382, [[-124, 382, 0, 'hammer'], [-116, 382, 0, 'hammer']], null],
        [-118, 50, [[-124, 46, 0.4, 'dig'], [-114, 48, -0.3, 'dig'], [-120, 56, 3.0, 'dig']], [[-110, 60], [-96, 70], [-80, 76]]],
        [-250, 330, [[-254, 326, 0.8, 'hammer'], [-246, 326, 0.6, 'hammer'], [-250, 336, 3.1, 'hammer']], [[-240, 320], [-226, 300]]],
        [-200, 250, [[-204, 246, 2.5, 'pull'], [-200, 242, 2.5, 'pull'], [-196, 238, 2.5, 'pull']], null],
        [60, 382, [[56, 382, 0, 'dig'], [64, 382, 0, 'dig']], [[70, 370], [80, 356]]],
        [-240, -330, [[-244, -334, 2.2, 'hammer'], [-236, -334, 2.0, 'hammer'], [-240, -326, -0.8, 'dig']], [[-230, -340], [-214, -360]]],
        // round the SW corner, where all three of stage 0's works stand (the measuring, the plan's board, the cart): the corner's
        //  first course being dressed along the west line, the south line's stakes, the ground cleared inside, a rope team bringing
        //  a block to the corner, a dressing yard behind the cart's way
        [-290, 350, [[-290, 346, 1.57, 'hammer'], [-290, 354, 1.57, 'hammer']], [[-276, 352], [-262, 356]]],
        [-292, 300, [[-292, 296, 1.57, 'hammer'], [-292, 304, 1.57, 'hammer']], null],
        [-262, 392, [[-266, 392, 0, 'hammer'], [-258, 392, 0, 'hammer']], null],
        [-262, 338, [[-266, 334, 0.6, 'dig'], [-258, 334, -0.4, 'dig']], [[-250, 330], [-236, 322]]],
        [-232, 372, [[-236, 372, 1.57, 'pull'], [-240, 372, 1.57, 'pull']], null],
        [-226, 330, [[-230, 330, 0.4, 'hammer'], [-222, 330, -0.4, 'hammer']], [[-216, 320], [-206, 310]]],
      ],
      // ── tnufa ── stage 2's crews round the Azarah's ring (x −193…8, z ±76; h146/site2.js), outside the courses the child sets: masons
      //  dressing blocks on the west and south sides, a rope team hauling a block on its sled along the north side, diggers filling
      //  behind the south wall, a dressing yard east of the ring; the quarry north (stage 1's groups) keeps cutting.
      s2: [
        [-212, -40, [[-212, -44, 1.57, 'hammer'], [-212, -36, 1.57, 'hammer'], [-218, -40, 1.57, 'hammer']], null],
        [-212, 40, [[-212, 36, 1.57, 'hammer'], [-212, 44, 1.57, 'hammer']], [[-222, 50], [-230, 70]]],
        [-100, -98, [[-104, -98, 1.57, 'pull'], [-108, -98, 1.57, 'pull'], [-112, -98, 1.57, 'pull'], [-116, -98, 1.57, 'pull']], null],
        [-40, -96, [[-44, -96, 0, 'hammer'], [-36, -96, 0, 'hammer']], [[-30, -110], [-20, -130]]],
        [-140, 94, [[-144, 94, 3.14, 'hammer'], [-136, 94, 3.14, 'hammer'], [-140, 100, 3.14, 'hammer']], null],
        [-60, 96, [[-64, 92, 3.0, 'dig'], [-56, 92, 3.2, 'dig'], [-60, 100, 0, 'dig']], [[-50, 110], [-40, 126]]],
        [30, -60, [[26, -60, -1.57, 'hammer'], [34, -60, -1.57, 'hammer'], [30, -54, -1.57, 'dig']], [[40, -70], [56, -84]]],
        [30, 60, [[26, 60, -1.57, 'hammer'], [34, 60, -1.57, 'hammer']], null],
      ],
      // ── tnufa ── stage 3's crews round the soreg's ring (x −211.5…165.5, z ±92; S03.ring), outside the lattice the child sets: post
      //  dressers on the east line north and south of the flight, a rope team bringing a step block to the flight, carpenters at the
      //  lattice panels, levellers on the chel between the ring and the courts' wall, masons on the north, south and west sides
      // ── tnufa ── the machines and stores (olam/hamon-props.js): [stages, kind, x, z, yaw] — treadwheel cranes over the soreg's corners,
      //  beam piles and stone carts by the crews (Gemini on build 68: "a crane over the wall, beams and carts by the work")
      props: [
        ['3', 'crane', 128, 56, Math.PI], ['3', 'crane', -172, -52, 0], ['3', 'crane', 128, -56, 0],   // (23.12: kept 35+ amot inside the ring, off every sighting line)
        ['3', 'beams', 140, 62, 0], ['3', 'beams', -60, 88, 0], ['3', 'beams', 60, -88, 0],
        ['3', 'cart', 140, 100, 1.57], ['3', 'cart', -140, -100, 1.57], ['3', 'cart', 196, 30, 0],
        ['4', 'crane', -74, -100, 0], ['4', 'beams', -80, -76, 0], ['4', 'beams', -66, -76, 0], ['4', 'cart', 0, 40, 1.57],
        ['5', 'beams', 128, -36, 0], ['5', 'cart', 140, 8, 1.57], ['5', 'beams', 56, -60, 0], ['5', 'beams', 56, 60, 0], ['5', 'beams', 76, -60, 0],
        ['6', 'crane', 66, -34, 0], ['6', 'beams', 58, 18, 0], ['6', 'cart', 72, -10, 1.57], ['6', 'crane', -2, 26, Math.PI],
        ['7', 'crane', -108, 46, 0], ['7', 'beams', -122, 50, 0], ['7', 'cart', -60, 48, 1.57],
        ['8', 'cart', -8, -30, 1.57], ['8', 'cart', -8, 24, 1.57], ['8', 'beams', -62, 22, 0], ['8', 'crane', -14, 34, Math.PI],
      ],
      s3: [
        [180, -50, [[180, -54, -1.57, 'hammer'], [180, -46, -1.57, 'hammer']], [[188, -60], [196, -76]]],
        [180, 50, [[180, 46, -1.57, 'hammer'], [180, 54, -1.57, 'hammer']], null],
        [192, 20, [[196, 20, -1.57, 'pull'], [200, 20, -1.57, 'pull']], null],
        [150, -60, [[150, -64, 1.57, 'dig'], [150, -56, 1.57, 'dig']], [[146, -78], [140, -86]]],
        [150, 60, [[150, 56, 1.57, 'hammer'], [150, 64, 1.57, 'hammer']], null],
        [-60, -100, [[-64, -100, 0, 'hammer'], [-56, -100, 0, 'hammer']], [[-50, -110], [-40, -124]]],
        [60, -100, [[56, -100, 0, 'dig'], [64, -100, 0, 'dig']], null],
        [-60, 100, [[-64, 100, 3.14, 'hammer'], [-56, 100, 3.14, 'hammer']], null],
        [60, 100, [[56, 100, 1.57, 'pull'], [52, 100, 1.57, 'pull']], null],
        [-222, 0, [[-222, -4, 1.57, 'hammer'], [-222, 4, 1.57, 'hammer']], [[-230, 14], [-236, 30]]],
      ],
      // ── tnufa ── stage 4's crews (S04): the carpenters' yard on the chel north (x −84…−64, z −80) planing and joining the wings, a
      //  team carrying planks to it; at each gate in the north and south walls (outside, on the chel) the smiths fitting hinges and
      //  sockets; a rope team at Nikanor's gate (x 3) and masons at the east gate
      s4: [
        [-74, -88, [[-78, -88, 0, 'hammer'], [-70, -88, 0, 'hammer']], [[-60, -96], [-46, -104]]],
        [-92, -94, [[-96, -94, 1.57, 'pull'], [-100, -94, 1.57, 'pull']], null],
        [-38, -88, [[-42, -88, 0, 'hammer'], [-34, -88, 0, 'hammer']], null],
        [-128, -88, [[-132, -88, 0, 'hammer'], [-124, -88, 0, 'hammer']], null],
        [-160, -86, [[-164, -86, 0, 'hammer'], [-156, -86, 0, 'hammer']], null],
        [-38, 88, [[-42, 88, 3.14, 'hammer'], [-34, 88, 3.14, 'hammer']], null],
        [-118, 88, [[-122, 88, 3.14, 'hammer'], [-114, 88, 3.14, 'hammer']], [[-110, 100], [-100, 112]]],
        [-160, 88, [[-164, 88, 3.14, 'dig'], [-156, 88, 3.14, 'dig']], null],
        [16, 18, [[16, 22, -1.57, 'pull'], [20, 22, -1.57, 'pull']], null],
        [160, 14, [[160, 10, -1.57, 'hammer'], [160, 18, -1.57, 'hammer']], null],
        // inside the court, beside each gate the acts look at from the court's side: the wing's carriers and the hinge smiths at
        //  the gate's foot, in the act's picture (it looks out from the court)
        [-56, -58, [[-60, -58, 0.4, 'hammer'], [-52, -58, -0.4, 'hammer']], null],
        [-20, -58, [[-24, -58, 0.4, 'hammer'], [-16, -58, -0.4, 'hammer']], null],
        [-38, -48, [[-42, -48, 1.57, 'pull'], [-46, -48, 1.57, 'pull']], null],
        [-110, -58, [[-114, -58, 0, 'hammer'], [-106, -58, 0, 'hammer']], null],
        [-56, 58, [[-60, 58, 3.14, 'hammer'], [-52, 58, 3.14, 'hammer']], null],
        [-20, 58, [[-24, 58, 3.14, 'dig'], [-16, 58, 3.14, 'dig']], null],
      ],
      // ── tnufa ── stage 5's crews in the women's court (x 6…141, z ±67): carpenters raising the gallery's beams along the north and
      //  south walls, a rope team hoisting a beam, wood carriers between the wood chamber's corner and the gate, lamp-stand masons
      s5: [
        [40, -58, [[36, -58, 0, 'hammer'], [44, -58, 0, 'hammer']], null],
        [100, -58, [[96, -58, 0, 'hammer'], [104, -58, 0, 'hammer']], null],
        [40, 58, [[36, 58, 3.14, 'hammer'], [44, 58, 3.14, 'hammer']], null],
        [100, 58, [[96, 58, 3.14, 'pull'], [104, 58, 3.14, 'pull']], null],
        [120, -40, [[124, -40, -1.57, 'dig'], [124, -32, -1.57, 'dig']], [[110, -30], [90, -10], [70, 0]]],
        [70, 30, [[66, 30, 0.8, 'hammer'], [74, 30, -0.8, 'hammer']], [[80, 40], [96, 46]]],
        // ── tnufa (23.12, Gemini stage 5 §4: three fixed crews that answer the child's work) ──
        // the wood chamber: beam checkers by the trestles, the clean heap carried on
        [120, -40, [[116, -40, 3.14, 'hammer'], [126, -40, 3.14, 'hammer']], [[128, -44], [112, -30]]],
        // the gallery wall, north and south: men on the props, a rope team lifting the joists
        [64, -54, [[60, -54, 0, 'hammer'], [68, -54, 0, 'hammer']], null],
        [84, -54, [[80, -54, 0, 'pull'], [88, -54, 0, 'pull']], null],
        [64, 54, [[60, 54, 3.14, 'hammer'], [68, 54, 3.14, 'hammer']], null],
        [84, 54, [[80, 54, 3.14, 'pull'], [88, 54, 3.14, 'pull']], null],
        // the lamps' plaza: bases set, ropes stretched, jars of oil made ready round the great lamp
        [73.5, 34, [[69, 34, 3.14, 'pull'], [78, 34, 3.14, 'pull']], null],
        [62, 24, [[62, 20, 1.57, 'hammer'], [62, 28, 1.57, 'dig']], null],
        // (Gemini's loop "מהלשכה אל האור": the clean wood goes up to the gallery) a carrier from the wood chamber to each gallery wall
        [118, -44, [[118, -46, 3.14, 'dig']], [[116, -42], [96, -50], [72, -52]]],
        [118, -34, [[120, -30, 3.14, 'dig']], [[116, -34], [100, 10], [72, 52]]],
      ],
      // ── tnufa 6–8 (ירון 23.12 "סער 6-8 באותו נוהל"; Gemini: crews by the ramp, the steps and the gate; the chambers' court; the altar)
      // stage 6, Nikanor: the ramp's rope team, masons in the steps' yard, a carrier from the yard to the steps, scaffold masons on the
      // gate house north and south, the doors' supply from the east gate
      s6: [
        [60, 12, [[58, 12, -1.57, 'pull'], [62, 14, -1.57, 'pull'], [66, 12, -1.57, 'pull']], null],
        [40, -16, [[38, -18, 0.6, 'hammer'], [43, -15, -0.6, 'hammer'], [40, -20, 0, 'dig']], null],
        [36, -12, [[38, -12, -1.57, 'dig']], [[40, -12], [30, -6], [24, -2]]],
        [-2, -18, [[-4, -18, 1.57, 'hammer'], [0, -19, 1.57, 'hammer']], null],
        [-2, 18, [[-4, 18, 1.57, 'hammer'], [0, 19, 1.57, 'climb']], null],
        [110, 8, [[112, 8, -1.57, 'dig']], [[128, 8], [96, 10], [70, 12]]],
      ],
      // stage 7, the chambers: masons along the north court wall under the Gazit and the Golah, a water carrier between them, diggers
      s7: [
        [-90, 52, [[-92, 52, 3.14, 'hammer'], [-88, 53, 3.14, 'hammer']], null],
        [-72, 52, [[-74, 52, 3.14, 'hammer'], [-70, 52, 3.14, 'dig']], null],
        [-139, 52, [[-141, 52, 3.14, 'pull'], [-137, 52, 3.14, 'pull']], null],
        [-115, 50, [[-117, 50, 1.57, 'dig']], [[-135, 52], [-115, 49], [-95, 51]]],
        [-150, -62, [[-152, -62, 0, 'hammer'], [-148, -61, 0, 'hammer']], null],
      ],
      // stage 8, the altar's foundation: lime mixers west of the frame, stone carriers from the cart to the frame's edge, masons at corners
      s8: [
        [-62, -26, [[-63, -27, 0.8, 'dig'], [-60, -28, -0.8, 'dig']], null],
        [-14, -28, [[-12, -28, -1.57, 'dig']], [[-10, -30], [-20, -24], [-30, -22]]],
        [-14, 20, [[-12, 20, -1.57, 'dig']], [[-10, 22], [-18, 18], [-30, 15]]],
        [-58, 16, [[-58, 18, 0.8, 'hammer'], [-56, 18, 0, 'hammer']], null],
        [-20, -24, [[-19, -24, -0.8, 'hammer'], [-18, -22, -1.57, 'pull']], null],
      ],
    },
    mk: MK,   // (the places of single minigames: world/mekomot.js)
    // ── h116 ── the great stone "down the slope" (build116-brief §A): it lies on its rollers on the rock in יט־6 and is let down
    // west, off the rock, then turned north along the west wall's top into its course (north of the causeway's gate, z −66…−52).
    // The rock it starts on (the cells round its way, k 17..19 r 4..6) stays standing until it is down. ── /h116 ──
    great: {
      name: nameOf(18, 5), end: (({ k, r }) => nameOf(k, r))(cellOf(-298.1, -150)), x: -185.5, z: -46, endX: -298.1, endZ: -150,
      track: [[-185.5, -46], [-200, -46], [-216, -46], [-232, -46.5], [-246, -52], [-258, -63], [-270, -76], [-282, -90], [-292, -103], [-297.3, -116], [-298.1, -130], [-298.1, -150]],
      keep: [[17, 4], [17, 5], [17, 6], [18, 4], [18, 5], [18, 6], [19, 4], [19, 5], [19, 6]],
    },
  });
}
/* ───────── ── build 124 B ── the stages' sections (rule 65) ───────── */
const cellName = (x, z) => { const { k, r } = cellOf(x, z); return nameOf(k, r); };
const ent = (id, kind, x, z, label, src, more = {}) => ({ id, kind, x, z, ...(more.y != null ? { y: more.y } : {}), cell: cellName(x, z), label, src, ...(more.extra || {}) });
const ILL = 'המחשה';

/** stage 02, the Azarah's wall (h111/model.js, stakes.js, bond.js: registered here, their code not yet reading it; test/book.test.mjs
 *  holds the two equal number for number). The ring's sides, the nine stretches (the gap's middle on the side's centre line) and
 *  the bond act's stand of each (standTop: 1.4 back along the stretch, 0.4 out), the corner stakes, the gate openings. */
const S02 = {
  side: { N: { c: -70.5, n: [0, -1] }, S: { c: 70.5, n: [0, 1] }, W: { c: -190, n: [-1, 0] }, E: { c: 144, n: [1, 0] } },
  stretch: [[1, 'N', -66, 8], [2, 'N', -128, 9], [3, 'W', -42, 10], [4, 'W', 14, 10], [5, 'S', -140, 11], [6, 'S', -80, 12], [7, 'S', -118, 22], [8, 'S', -38, 22], [9, 'S', -14, 12]],
  stakes: { A: [-187, -67.5], B: [-187, 67.5], C: [0, 67.5], D: [0, -67.5] },
  // (build 125) the ring's thickness (h111/model.js H111.T) and its finished top as the world builds it (stages.js ST.wall: the
  // closing stone's course, 42.5 + a course's half height, rounded up) — the look's walls (world/look.js ringBoxes)
  ring: { T: 6, top: 44 },
  gates: [['N', -160, 'בית המוקד'], ['N', -95, 'שער הקרבן'], ['N', -38, 'שער הניצוץ'], ['S', -160, 'שער הדלק'], ['S', -118, 'שער הבכורות'], ['S', -38, 'שער המים'], ['E', 3, 'שער ניקנור']],
  // ── h126 ── (build 126, rule 65: "הכול יושב על העולם" — every other place stage 02's code used to type itself, read from here)
  // the great stones' places beside stretches 4, 6, 8 (side, along it; h111/model.js GIANT keeps their lengths)
  giant: { 4: ['W', 38], 6: ['S', -64], 8: ['S', -66] },
  // the openings' band across the wall on the north and south sides (h111/world.js holeRects: the wall's 6 and a tenth more)
  band: { N: [-73.6, -67.4], S: [67.4, 73.6] },
  // the gates' act (h111/acts2.js GATES): the court's middle, the kohen's stand, the two west slots where no gate is, the frames' yard
  // (its first token; 14 apart in fours, 12 between the rows, the second row 7 in), the carrying crew's walk, the pointing crewman and
  // where he points, the three tallies, the shot over the court (eye, target)
  gatesAct: {
    mid: [-95, 0], stand: [-95, 9], west: [[-190, -30], [-190, 30]], yard: [-126, -6], carry: [[-104, 14], [-112, 30]], point: [-84, -10], pointAt: [-95, -40],
    tally: { N: [-125, -56], S: [-125, 56], E: [-14, 0] }, shot: [[-95, 330, 72], [-95, 0, -14]],
  },
  // the closing stone's place when the world gives none (h111/acts2.js closingSlot: the west wall's outer face, course 19, at y 42.5)
  closing: [-192, -4.8],
  // the cameras: the film's shots [eye, target, seconds], the stage's opening, the night, the end's round (its middle, radius, height),
  // the stakes act's two shots ([eye with its height over the ground, target likewise, the ground's sample points])
  cam: {
    film: [[[-95, 230, 210], [-95, 10, 0], 3.0], [[-95, 60, -150], [-95, 14, -70], 2.6], [[-260, 70, 0], [-190, 20, 0], 2.4], [[-60, 60, 160], [-95, 14, 70], 2.4], [[60, 300, 260], [-60, 0, 0], 1.6]],
    intro: [[[-60, 520, 520], [-40, 0, 0]], [[-95, 260, 230], [-95, 0, 0]], [[-30, 60, -20], [-4, 0, -64]]],
    night: [[-95, 120, 150], [-95, 14, 0]],
    round: { c: [-95, 0], R: 210, y: 120 },
    stakesTop: [[-93, 150, 150], [-93, 0, 4], [-93, 0], [-93, 0]],
    stakesNorth: [[-120, 40, -40], [-60, 0, -67.5], [-120, -67], [-60, -67]],
  },
  // ── /h126 ──
};
// ── h146 ── build 146: the NEW stage 02 (docs/specs/shlav-02-he.md v5 §2, §5). The ring as it stands in the world (temple.js 'wall':
// the west wall x −193 … −187, the north and south z ∓73.5 … ∓67.5, the east wall x 0 … 6; the court's floor y 6, the top y 44) cut
// into the places of the new stage: each piece [side, from, to] along the side (x on N and S, z on W and E), whole height unless said.
// CORRECTED against the world (rule 65, "הספר והעולם קובעים"): the old stretch7 (S −118) and stretch8 (S −38) of S02 lie on the
// bechorot and water gates' openings, and giant6/giant8 both lie at S −65; the new stage's stretches 6, 7, 8 share the south's long
// piece between the bechorot and water gates (−109 … −47), and its NE / SE corners go to stretches 10 / 9. The old entries stay for h111.
const S02N = {
  y0: 0, top: 44, T: 6,   // (the wall from the Mount's floor — its footings 0 … 6 are the wall's, temple.js — to its top 44)
  sideName: { N: 'הצפונית', W: 'המערבית', S: 'הדרומית', E: 'המזרחית' },
  line: { N: -70.5, S: 70.5, W: -190, E: 3 },
  seg: [
    { id: 'seg1', place: 's1', label: 'קטע 1: בין שער הקרבן לשער הניצוץ', parts: [['N', -86, -47]] },
    { id: 'seg2', place: 's2', label: 'קטע 2: בין בית המוקד לשער הקרבן', parts: [['N', -151, -104]] },
    { id: 'seg3', place: 's3', label: 'קטע 3: החומה המערבית, צפון', parts: [['W', -55.5, -4.8]] },
    { id: 'seg4', place: 's4', label: 'קטע 4: החומה המערבית, דרום (האבן הגדולה)', parts: [['W', -4.8, 55.5]] },
    { id: 'seg5', place: 's5', label: 'קטע 5: בין שער הדלק לשער הבכורות', parts: [['S', -151, -127]] },
    { id: 'seg6', place: 's6', label: 'קטע 6: מזרחית לשער הבכורות (האבן הגדולה)', parts: [['S', -109, -88]] },
    { id: 'seg7', place: 's7', label: 'קטע 7: באמצע הצלע הדרומית', parts: [['S', -88, -68]] },
    { id: 'seg8', place: 's8', label: 'קטע 8: מערבית לשער המים (האבן הגדולה)', parts: [['S', -68, -47]] },
    { id: 'seg9', place: 's9', label: 'קטע 9: מזרחית לשער המים, עד הפינה', parts: [['S', -29, 6]] },
    { id: 'seg10', place: 's10', label: 'קטע 10: הצלע המזרחית מצפון לשער ניקנור, והפינה', parts: [['E', -67.5, -14], ['N', -29, 6]] },
    { id: 'seg11', place: 's11', label: 'קטע 11: הצלע המזרחית מדרום לשער ניקנור', parts: [['E', 14, 67.5]] },
    { id: 'segNW', place: 'cNW', label: 'הפינה הצפונית-מערבית', parts: [['N', -193, -169], ['W', -67.5, -55.5]] },
    { id: 'segSW', place: 'cSW', label: 'הפינה הדרומית-מערבית', parts: [['S', -193, -169], ['W', 55.5, 67.5]] },
    { id: 'segG0', place: 'g0', label: 'פתח בית המוקד', parts: [['N', -169, -151]], gate: 0 },
    { id: 'segG1', place: 'g1', label: 'פתח שער הקרבן', parts: [['N', -104, -86]], gate: 1 },
    { id: 'segG2', place: 'g2', label: 'פתח שער הניצוץ', parts: [['N', -47, -29]], gate: 2 },
    { id: 'segG3', place: 'g3', label: 'פתח שער הדלק', parts: [['S', -169, -151]], gate: 3 },
    { id: 'segG4', place: 'g4', label: 'פתח שער הבכורות', parts: [['S', -127, -109]], gate: 4 },
    { id: 'segG5', place: 'g5', label: 'פתח שער המים', parts: [['S', -47, -29]], gate: 5 },
    { id: 'segG6', place: 'g6', label: 'פתח שער ניקנור', parts: [['E', -14, 14]], gate: 6 },
  ],
  // the closing stone (§3.5): the top course's gap in the west wall between stretches 3 and 4 (z from, to; y from, to)
  closing: { z: [-8, -1.6], y: [41, 44] },
  // the opening: 10 wide and 20 high (Middot 2:3), its foot on the court's floor as the finished world has it (stages.js groundAt: 16
  // west of x −11; Nicanor at the top of its fifteen steps, 13.5); the lintel 14 long and 2 high over it, a course stone over the lintel.
  // (The stage-4 thread, build 144, hangs its leaves from this foot to this head: the same numbers there.)
  opening: { w: 10, h: 20, foot: { N: 16, S: 16, E: 13.5 }, lintel: [14, 2], course: 2.5 },
  // the cranes (§5): on the inner floor, 8 amot from the wall
  crane: { N: [-95, -62.5], W: [-182, 0], S: [-95, 62.5], E: [-8, -30] },
  corner: { NW: [-190, -70.5], SW: [-190, 70.5] },
  propsYard: [-126, 6],
};
const segMid = (q) => { const [k, a, b] = q.parts[0], m = (a + b) / 2, c = S02N.line[k]; return k === 'N' || k === 'S' ? { x: m, z: c } : { x: c, z: m }; };
/** the kohen's stand in an opening: 3 amot into the court from the wall's inner face */
function lintelStand(k, at) { if (k === 'E') return { x: -3, z: 0 }; return { x: at, z: k === 'N' ? -64.5 : 64.5 }; }
// ── /h146 ──
function s02() {
  const sp = (k, at) => { const S = S02.side[k], ns = k === 'N' || k === 'S'; return { x: ns ? at : S.c, z: ns ? S.c : at, nx: S.n[0], nz: S.n[1], ux: ns ? (k === 'N' ? -1 : 1) : 0, uz: ns ? 0 : (k === 'W' ? 1 : -1) }; };
  const E = [];
  for (const [n, k, at, G] of S02.stretch) {
    const P = sp(k, at), O = { x: P.x - P.ux * (G / 2), z: P.z - P.uz * (G / 2) }, r2 = (v) => +v.toFixed(4);
    E.push(ent('stretch' + n, 'stretch', P.x, P.z, `קטע ${n} של החומה`, ILL, { extra: { side: k, at, G } }));
    E.push(ent('stand:stretch' + n, 'stand', r2(O.x + P.ux * -1.4 + P.nx * 0.4), r2(O.z + P.uz * -1.4 + P.nz * 0.4), `עמדת הכהן בקטע ${n}`, ILL));
  }
  for (const [k, [x, z]] of Object.entries(S02.stakes)) E.push(ent('stake' + k, 'stake', x, z, `יתד פינה ${k}`, 'מידות ה, א'));
  E.push(ent('stand:stakes', 'stand', S02.stakes.D[0] - 5.1, S02.stakes.D[1] + 3.9, 'עמדת הכהן ביתד הצפונית-מזרחית', ILL));
  S02.gates.forEach(([k, at, n], i) => E.push(ent('gate' + i, 'gate', at, k === 'E' ? 0 : S02.side[k].c, n, 'מידות א, ד', { extra: { side: k } })));
  // ── h126 ── the places moved into the book in build 126
  for (const [s, [k, at]] of Object.entries(S02.giant)) { const P = sp(k, at); E.push(ent('giant' + s, 'stone', P.x, P.z, `האבן הגדולה ליד קטע ${s}`, ILL, { extra: { side: k, at } })); }
  const GA = S02.gatesAct;
  E.push(ent('stand:gates', 'stand', GA.stand[0], GA.stand[1], 'עמדת הכהן בתבניות הפתחים', ILL));
  GA.west.forEach(([x, z], i) => E.push(ent('gates:west' + i, 'slot', x, z, 'מקום בלי שער בחומה המערבית', ILL)));
  E.push(ent('gates:yard', 'yard', GA.yard[0], GA.yard[1], 'תבניות הפתחים מחכות באמצע העזרה', ILL));
  E.push(ent('gates:point', 'crew', GA.point[0], GA.point[1], 'איש הצוות שמראה את הפתחים', ILL));
  E.push(ent('closing', 'stone', S02.closing[0], S02.closing[1], 'אבן הסגירה בחומה המערבית', ILL, { y: 42.5 }));
  // ── /h126 ──
  // ── h146 ── (build 146: the NEW stage 02, docs/specs/shlav-02-he.md v5 §5) the ring as the new stage builds it: every piece of the
  // courts' wall belongs to exactly one place — eleven stretches, seven gates, two west corners, the closing stone (S02N below)
  for (const q of S02N.seg) { const c = segMid(q); E.push(ent(q.id, 'seg', c.x, c.z, q.label, ILL, { extra: { place: q.place } })); }
  E.push(ent('stretch10', 'stretch', 3, -40, 'קטע 10 של החומה: הצלע המזרחית מצפון לשער ניקנור', ILL, { extra: { side: 'E', at: -40 } }));
  E.push(ent('stretch11', 'stretch', 3, 40, 'קטע 11 של החומה: הצלע המזרחית מדרום לשער ניקנור', ILL, { extra: { side: 'E', at: 40 } }));
  for (const [k, [x, z]] of Object.entries(S02N.crane)) E.push(ent('crane:' + k, 'crane', x, z, `מקום העגורן בצלע ${S02N.sideName[k]}`, ILL));
  for (const [k, [x, z]] of Object.entries(S02N.corner)) E.push(ent('corner:' + k, 'corner', x, z, `אבני הפינה ה${k === 'NW' ? 'צפונית' : 'דרומית'}-מערבית`, ILL));
  S02.gates.forEach(([k, at, n], i) => { const p = lintelStand(k, at); E.push(ent('stand:lintel' + i, 'stand', p.x, p.z, `עמדת הכהן בפתח ${n}`, ILL)); });
  E.push(ent('props:yard', 'yard', S02N.propsYard[0], S02N.propsYard[1], 'ערימת התומכות והטריזים', ILL));
  // ── /h146 ──
  return { stage: 2, name: 'חומת העזרה', bounds: { x0: -200, x1: 150, z0: -80, z1: 80 }, side: S02.side, ring: S02.ring, stretch: S02.stretch, stakes: S02.stakes, gates: S02.gates, giant: S02.giant, band: S02.band, gatesAct: S02.gatesAct, closing: S02.closing, cam: S02.cam, n146: S02N, entries: E };   // ── h146 ── (n146) ── /h146 ──   // ── h126 ── (giant … cam) ── /h126 ──
}

/** stage 03, the soreg and the chel (h112/model.js RUNS, STEPS; registered): each run's posts (who sets each), the sighting's eye,
 *  the posts act's stand (2.4 out of the near post's line, 0.6 along the sighting), the kohen's flight of steps */
const S03 = {
  line: { E: [1, 0], N: [0, -1], S: [0, 1] },
  runs: {
    1: { posts: [[165, -31.86, 'E'], [165, -29, 'E'], [165, -26, 'E'], [165, -23, 'E'], [165, -20, 'E'], [165, -17, 'E', 'k'], [165, -14, 'E', 'k'], [165, -11, 'E', 'k'], [165, -8, 'E']], eye: [165, -22.6], dir: [0, 1], near: 4 },
    2: { posts: [[160.98, -91.5, 'N'], [165, -91.5, 'E'], [165, -88.5, 'E'], [165, -85.5, 'E', 'k'], [165, -82.5, 'E', 'k'], [165, -79.5, 'E', 'k'], [165, -76.5, 'E', 'k'], [165, -73.5, 'E'], [165, -71.62, 'E']], eye: [165, -93.6], dir: [0, 1], near: 1 },
    3: { posts: [[165, 71.62, 'E'], [165, 73.5, 'E'], [165, 76.5, 'E'], [165, 79.5, 'E'], [165, 82.5, 'E'], [165, 85.5, 'E', 'k'], [165, 88.5, 'E', 'k'], [165, 91.5, 'E', 'k'], [162, 91.5, 'S'], [159, 91.5, 'S'], [156.96, 91.5, 'S']], eye: [165, 80.0], dir: [0, 1], near: 4 },
  },
  steps: { z0: -4, z1: 4, x0: 156.5 },
  // ── h126 ── (build 126, rule 65: every other place stage 03's code used to type itself, read from here)
  // each run's openings in the Mount's floor under its posts (h112/model.js RUNS hole: x0, z0, x1, z1), the corner run's second sighting
  holes: { 1: [[164.2, -31.86, 165.8, -7.55]], 2: [[164.2, -92.2, 165.8, -71.4], [160.2, -92.2, 165.8, -90.8]], 3: [[164.2, 71.62, 165.8, 92.2], [156.96, 90.8, 165.8, 92.2]] },
  eye2: { 3: [154.6, 91.5] },
  stepsHole: [156.5, -4, 163.2, 4],   // (the flight's opening in the floor: x0, z0, x1, z1)
  ring: [-211.5, -92, 165.5, 92],    // the soreg's ring on the Mount's floor (stages.js sorag foot): x0, z0, x1, z1
  east: [165, 0],                    // the soreg's east line at the entrance (the posts act's view when no bay is open)
  flight: [160, 0],                  // the flight's middle (the steps' and the closing's view)
  podium: 157,                       // the podium's ashlar core behind the flight begins here (x; h112/world.js stepsBuild, flightFloor)
  stepStand: [155.9, -2.6],          // the kohen's stand at the top steps (11, 12: x) and beside the flight (z) (h112/acts2.js stepStand)
  stepsKeep: 182,                    // the steps act keeps the floor clear east to here (x)
  // the cameras: the film [eye, target, seconds]; the opening; the walk down the east line (eye and target x and height, their z
  // offsets, the z's); a post seen close; the north from above; the reader's walk (x's: from, at the slab, away); the finale on
  // the flight (the hero's foot of the flight and its top, x and z; the two shots)
  cam: {
    film: [[[40, 260, 260], [-20, 0, 0], 3.0], [[186, 14, 10], [160, 3, 0], 2.6], [[180, 22, -110], [160, 2, -80], 2.4], [[180, 22, 110], [160, 2, 80], 2.4], [[260, 300, 300], [-20, 0, 0], 1.6]],
    intro: [[[-40, 520, 520], [-20, 0, 0]], [[-20, 300, 260], [-20, 0, 0]], [[196, 26, 30], [165, 0, -10]]],
    walk: { eye: [176, 7, 6], t: [165, 1.2, -8], z: [-6, -30, -55, -80] },
    north: [[150, 60, -150], [150, 0, -80]],
    post: [[173.5, 2.6, 4.5], [165, 1.6, 0]],
    reader: [181, 166.9, 182],
    foot: [164.6, 0.6], top: [155.2, 0.6],
    side: [[164, 9, 21], [160, 3, 0]], end: [[167, 12, 10], [140, 6, 0]],
    steps: [[171, 13], [159.5, 0]],   // the steps act's shot: eye and target x, z (their heights over the laid step)
  },
  // ── /h126 ──
};
function s03() {
  const E = [];
  for (const [lv, R] of Object.entries(S03.runs)) {
    R.posts.forEach(([x, z, line, k], i) => E.push(ent(`post${lv}.${i}`, 'post', x, z, `${k ? 'עמוד הכהן' : 'עמוד הצוות'} ${i + 1} במסלול ${lv}`, ILL, { extra: { line, run: +lv } })));
    E.push(ent('eye' + lv, 'eye', R.eye[0], R.eye[1], `נקודת הכיוון של מסלול ${lv}`, ILL));
    const n = S03.line[R.posts[R.near][2]];
    E.push(ent('stand:posts' + lv, 'stand', R.eye[0] + n[0] * 2.4 + R.dir[0] * 0.6, R.eye[1] + n[1] * 2.4 + R.dir[1] * 0.6, `עמדת הכהן בעמודי מסלול ${lv}`, ILL));
  }
  E.push(ent('steps', 'steps', S03.steps.x0, (S03.steps.z0 + S03.steps.z1) / 2, 'שתים עשרה המעלות מן החיל', 'מידות ב, ג'));
  // ── h126 ── the places moved into the book in build 126
  for (const [lv, [x, z]] of Object.entries(S03.eye2)) E.push(ent('eye' + lv + 'b', 'eye', x, z, `נקודת הכיוון השנייה של מסלול ${lv} (מעבר לפינה)`, ILL));
  E.push(ent('soreg:east', 'line', S03.east[0], S03.east[1], 'קו הסורג המזרחי מול הכניסה', ILL));
  E.push(ent('flight', 'steps', S03.flight[0], S03.flight[1], 'אמצע המעלות', ILL));
  E.push(ent('flight:foot', 'stand', S03.cam.foot[0], S03.cam.foot[1], 'רגלי המעלות: מכאן הכהן עולה', ILL));
  E.push(ent('flight:top', 'stand', S03.cam.top[0], S03.cam.top[1], 'ראש המעלות, על החיל', ILL));
  // ── /h126 ──
  return { stage: 3, name: 'הסורג והחיל', bounds: { x0: 150, x1: 175, z0: -100, z1: 100 }, runs: S03.runs, steps: S03.steps, holes: S03.holes, eye2: S03.eye2, stepsHole: S03.stepsHole, ring: S03.ring, east: S03.east, flight: S03.flight, podium: S03.podium, stepStand: S03.stepStand, stepsKeep: S03.stepsKeep, cam: S03.cam, entries: E };   // ── h126 ── (holes … cam) ── /h126 ──
}

/* ───────── ── h145 ── the new stage 03 (build 145; spec shlav-03 nusach 15 §5 "ספר הכתובות"). Every number on the soreg's MIDDLE
 * line (x 165 / −211, z ∓91.5 — temple.js; S03.ring above is the outer rectangle of its foot). The anchors are the drawing's; in the game
 * an anchor inside a side is where the group before it really ended (h145/ring.js, the line model). ───────── */
const S03N = {
  line: { x0: -211, x1: 165, z0: -91.5, z1: 91.5 },
  gap: [-4.5, 4.5],                                   // the one east opening, 9 amot (ירון 2.12.2026 21:34 UTC), before the steps
  targets: { E: [165, 93.5], NE: [165, -93.5], N: [-213, -91.5], 'N:e': [167, -91.5], S: [-213, 91.5], 'S:e': [167, 91.5], W: [-211, 93.5], 'W:n': [-211, -93.5] },
  anchors: {
    E: [165, -6.5], E2: [165, 6.5], N: [120, -91.5], S: [120, 91.5], 'N:2': [39, -91.5], 'S:2': [39, 91.5], 'N:3': [-101, -91.5], 'S:3': [-101, 91.5],
    W1: [-211, -69], 'W:2': [-211, -33.2], 'W:3': [-211, 2.6], closing: [-211, 42.15],
    'NE:e': [165, -90.5], 'SE:e': [165, 90.5], 'NE:n': [164, -91.5], 'SE:s': [164, 91.5], 'NW:n': [-210, -91.5], 'SW:s': [-210, 91.5], 'NW:w': [-211, -90.5], 'SW:w': [-211, 90.5],
  },
  corners: { NE: [165, -91.5], SE: [165, 91.5], NW: [-211, -91.5], SW: [-211, 91.5] },
  tablets: { E1: [165, -5.458], E2: [165, 5.458], N1: [40, -91.5], N2: [-100, -91.5], S1: [40, 91.5], S2: [-100, 91.5] },
  eyesW: { n: [-211, -93], s: [-211, 93] },
  poleClosing: [-212, 69],
  // the 13 memory marks' starting points (§3.5): south and north x 90, 15, −61, −136; east z −46, 0, 46; west z −31, 31 (each moves
  // to the nearest joint between two sills: h145/ring.js marksOf)
  marks: [['S', 90], ['S', 15], ['S', -61], ['S', -136], ['N', 90], ['N', 15], ['N', -61], ['N', -136], ['E', -46], ['E', 0], ['E', 46], ['W', -31], ['W', 31]],
  steps: { x0: 156.5, x1: 163.2, z0: -4, z1: 4, podium: 157, rise: 0.5, tread: 0.5, n: 12 },
  // the steps' work (1.1.2027, h145/act-madregot.js): the crane's mast (at least this x, and always `reach` east of the step in work), the ox
  // cart, the raw rock (its line x + y, its east edge), the two measuring posts' side, the stand; the figures stand by these
  maalot: { crane: [170.6, 0], reach: 10.1, cart: [172.6, -10.4], rock: [161.5, 161.75], post: 4.3, post2: 4.95, stand: [166.4, 5.5] },
  // the four places where the stands are kept off the ring (the kohen beside each work: on the Mount's side of the line, 2.4 amot out)
  out: 2.4,
};
function s03n() {
  const E = [];
  const lab = { E: 'המזרח הצפוני', E2: 'המזרח הדרומי', N: 'הצפון', S: 'הדרום', W1: 'המערב', closing: 'סגירת הטבעת' };
  for (const [id, [x, z]] of Object.entries(S03N.anchors)) E.push(ent('anchor:' + id, 'anchor', x, z, lab[id] ? `תחילת ${lab[id]}` : `עוגן ${id}`, ILL));
  for (const [id, [x, z]] of Object.entries(S03N.targets)) E.push(ent('target:' + id, 'target', x, z, `מוט המטרה ${id}`, ILL));
  for (const [id, [x, z]] of Object.entries(S03N.corners)) E.push(ent('corner:' + id, 'corner', x, z, `פינה ${id}`, ILL));
  for (const [id, [x, z]] of Object.entries(S03N.tablets)) E.push(ent('tablet:' + id, 'tablet', x, z, `עמוד כתובת ${id}`, 'יוספוס, מלחמות ה, 193–194; המחשה'));
  E.push(ent('eye:W:n', 'eye', S03N.eyesW.n[0], S03N.eyesW.n[1], 'העין הצפונית של הצלע המערבית', ILL));
  E.push(ent('eye:W:s', 'eye', S03N.eyesW.s[0], S03N.eyesW.s[1], 'העין הדרומית של הצלע המערבית', ILL));
  E.push(ent('pole:closing', 'pole', S03N.poleClosing[0], S03N.poleClosing[1], 'מוט הסגירה', ILL));
  E.push(ent('gap:E', 'gap', 165, 0, 'הפתח שמול המעלות', ILL));
  E.push(ent('flight3', 'steps', (S03N.steps.x0 + S03N.steps.x1) / 2, 0, 'שתים עשרה המעלות', 'מידות ב, ג'));
  const Q = S03N.maalot, foot = S03N.steps.x1;
  E.push(ent('maalot:crane', 'crane', Q.crane[0], Q.crane[1], 'תורן המנוף של המעלות', ILL));
  E.push(ent('maalot:cart', 'cart', Q.cart[0], Q.cart[1], 'עגלת האבנים של המעלות', ILL));
  E.push(ent('maalot:post:s', 'post', foot, Q.post, 'עמוד המדידה הדרומי', ILL));
  E.push(ent('maalot:post:n', 'post', foot, -Q.post, 'עמוד המדידה הצפוני', ILL));
  for (const s of [1, -1]) E.push(ent('maalot:post2:' + (s > 0 ? 's' : 'n'), 'post', foot - S03N.steps.tread, s * Q.post2, 'עמוד המדידה של המדרגה השנייה', ILL));
  E.push(ent('maalot:stand', 'stand', Q.stand[0], Q.stand[1], 'הנער והאומן לרגלי המעלות', ILL));
  return { stage: 3, name: 'הסורג והחיל', ...S03N, entries: E };
}
/* ───────── ── /h145 ── ───────── */

/** stage 04, the Azarah's gates (h113/model.js GATES, SOUTH, YARD; h111's Nikanor; registered): the frame's outer face at the
 *  opening's middle, the carpenters' yard on the chel */
const S04 = {
  gates: [['nitzotz', 'שער הניצוץ', -38, -78], ['korban', 'שער הקרבן', -95, -78], ['moked', 'שער בית המוקד', -160, -76], ['mayim', 'שער המים', -38, 78], ['bechorot', 'שער הבכורות', -118, 78], ['delek', 'שער הדלק', -160, 78]],
  nikanor: [3, 0],
  yard: { x0: -84.4, x1: -64.4, z: -80.2 },
  // ── h126 ── (build 126, rule 65: every other place stage 04's code used to type itself, read from here)
  // the carpenters' yard: its trestles' post line (z), the rack's two ends (x), the wall line behind it (z); the yard's keep (z from, to)
  yardMore: { post: -77.6, rack: [-62.6, -47.8], wall: -73.95, keep: [-84, -73] },
  // the gatehouses the crews keep clear round the kohen's north frames and the south three (z from, to) and the north porch's band
  houses: { N: [-79, -63], porch: [-79.2, -75.3], S: [63, 79], inner: -64, court: -67.5, passS: [67.5, 78.2] },   // (inner: a gatehouse's inner face over the lintel; court: the court's north face, the passage's end; passS: the south passages' floor, z from, to)
  // the cameras: the film [eye, target, seconds]; the opening; the gilding's and the third level's walks; Nikanor across the court;
  // the end's round (middle, radius, height); the yard's two shots (eye and target: x off the yard's middle, height, z)
  cam: {
    film: [[[-60, 260, 260], [-80, 0, 0], 3.0], [[-66, 20, -112], [-66, 12, -78], 2.6], [[-100, 20, 112], [-100, 12, 78], 2.6], [[-60, 300, 300], [-80, 0, 0], 1.6]],
    intro: [[[-60, 520, 520], [-80, 0, 0]], [[-80, 280, 240], [-80, 0, 0]]],
    toKorban: [[-66, 34, -116], [-80, 8, -78]],
    toMoked: [[-130, 40, -118], [-150, 8, -76]],
    nikanor: [[120, 60, 90], [40, 8, 0]],
    round: { c: [-80, 0], R: 330, y: 200 },
    rack: [[2, 36, -110], [0, 11, -79.5]],
    lintel: [[3, 15, -103], [0, 12, -78]],
  },
  // ── /h126 ──
  // ── h144 ── (build 144: the new stage 4, docs/specs/shlav-04-he.md nusach 7 §5; verified against the world before the code, rule 65:
  // the courts' wall's band (s02.band, stages.js S20_IN) puts the court's face of the wall at z ∓67.5; the openings are 10 amot wide,
  // from the court's floor (y 6) to the stone over them (y 26: stages.js HOLE_Y). The gates' own ids above stay on the old gatehouse
  // line (z ∓78, ∓76 at Beit HaMoked); the new places stand on the wall's face, as the spec's table. The wall's top: s02.ring.top)
  w4: {
    face: { N: -67.5, S: 67.5 }, floor: 16, head: 36, top: 44, boltOff: 0.7, half: 5,   // (build 146's openings: foot on the court's finished floor 16, lintel underside 36: BOOK.s02.n146.opening)
    // the upper storey of שער הניצוץ (Middot 1:5): on build 146's three ascent stones that sit on the lintel (y 38 … 40.5, at −4, 0, +4
    // along the gate: h146/geom2.js gateOf('g2').seats); Beit HaMoked's slab on the chel side, where its house will stand (s07.door.chel)
    floorY: 40.5, slab: [-160, -82], wicket: [-157.5, -67.5],
  },
  // ── /h144 ──
};
const BOOK_W4_N = -70.5;   // ── h144 ── (the north side's wall line: s02.side.N.c) ── /h144 ──
function s04() {
  const E = S04.gates.map(([key, n, c, zf]) => ent('gate:' + key, 'gate', c, zf, n, 'מידות א, ד'));
  E.push(ent('nikanor', 'gate', S04.nikanor[0], S04.nikanor[1], 'שער ניקנור', 'מידות ב, ו'));
  E.push(ent('yard', 'yard', (S04.yard.x0 + S04.yard.x1) / 2, S04.yard.z, 'חצר הנגרים על החיל', ILL));
  // ── h126 ── the places moved into the book in build 126
  E.push(ent('yard:rack', 'rack', (S04.yardMore.rack[0] + S04.yardMore.rack[1]) / 2, S04.yard.z, 'מתלה הקרשים בחצר הנגרים', ILL));
  // ── /h126 ──
  // ── h144 ── (build 144: the new stage 4's places, spec nusach 7 §5 — on the wall's court face, the bolt's line 0.7 amah off it)
  const W4 = S04.w4;
  for (const [key, n, c] of S04.gates) {   // (the inward sign k: north + (into the court), south −)
    const s = S04.gates.find((g) => g[0] === key)[3] < 0 ? 'N' : 'S', f = W4.face[s], k = s === 'N' ? 1 : -1;
    const zs = +(f + k * 0.3).toFixed(4), zb = +(f + k * W4.boltOff).toFixed(4);
    E.push(ent('frame:' + key, 'frame', c, f, `מסגרת הבנייה והכנפיים, ${n}`, ILL));
    E.push(ent(`socket:${key}:a`, 'socket', c - W4.half, zs, `אבן הציר של הכנף המערבית, ${n}`, ILL));
    E.push(ent(`socket:${key}:b`, 'socket', c + W4.half, zs, `אבן הציר של הכנף המזרחית, ${n}`, ILL));
    E.push(ent(`collar:${key}:a`, 'collar', c - W4.half, zs, `החבק של הכנף המערבית, ${n}`, ILL, { y: 20.5 }));
    E.push(ent(`collar:${key}:b`, 'collar', c + W4.half, zs, `החבק של הכנף המזרחית, ${n}`, ILL, { y: 20.5 }));
    E.push(ent('stop:' + key, 'stop', c, f, `מדרגת הסף, ${n}`, ILL));
    E.push(ent('lockbox:' + key, 'lockbox', c - 1.5, zb, `בית הפינים, ${n}`, ILL, { y: 3 }));
    E.push(ent('loop:' + key, 'loop', c + 1.5, zb, `לולאת העץ על הכנף המזרחית, ${n}`, ILL, { y: 3 }));
    E.push(ent('bracket:' + key, 'bracket', c - 6, zb, `תושבת הנגר והמוביל, ${n}`, ILL, { y: 3 }));
    E.push(ent('bolt:' + key, 'bolt', c + 6, zb, `כיס האבן של הנגר, ${n}`, 'עירובין י, יא (המקום המחשה)', { y: 3 }));
  }
  E.push(ent('nitzotz:floor', 'floor', -38, BOOK_W4_N, 'רצפת העלייה של שער הניצוץ', 'מידות א, ה', { y: W4.floorY }));
  E.push(ent('moked:slab', 'slab', W4.slab[0], W4.slab[1], 'הטבלה, הטבעת והשלשלת', 'מידות א, ט', { y: 0 }));
  E.push(ent('moked:wicket', 'wicket', W4.wicket[0], W4.wicket[1], 'הפשפש בכנף המזרחית של שער בית המוקד', 'מידות א, ז; תמיד א, ג', { y: 0 }));
  // ── /h144 ──
  return { stage: 4, name: 'שערי העזרה', bounds: { x0: -175, x1: 10, z0: -90, z1: 90 }, gates: S04.gates, nikanor: S04.nikanor, yard: S04.yard, yardMore: S04.yardMore, houses: S04.houses, cam: S04.cam, w4: S04.w4, entries: E };   // ── h126 ── (yardMore … cam) ── /h126 ──
}

/** stage 05, the women's court (Middot 2:5: 135 × 135, a chamber of 40 in each corner): THE source of its places — h120/layout.js,
 *  routes.js and model.js read them from here. The gallery's columns, beams, runs and ladders; the four chambers and their doors;
 *  the lepers' chamber's mikveh (the basin, the rod, the inlet and outlet, the source hollows of the three levels, the plasterers'
 *  lime pit, the vessels); the carpenters' yard and its trestles; the lime pit by the wood chamber; every act's stand (as the acts'
 *  own stand() makes it: test/book.test.mjs holds them equal) */
const S05 = {
  court: { x0: 6, x1: 141, z0: -67.5, z1: 67.5, floor: 6 },
  cols: { S1: [57, 62.5, 'S', 'x'], S2: [68, 62.5, 'S', 'x'], S3: [79, 62.5, 'S', 'x'], S4: [90, 62.5, 'S', 'x'], N1: [57, -62.5, 'N', 'x'], N2: [68, -62.5, 'N', 'x'], N3: [79, -62.5, 'N', 'x'], N4: [90, -62.5, 'N', 'x'], EN: [136, -16.25, 'E', 'z'], ES: [136, 16.25, 'E', 'z'] },
  beams: [['SB0', null, 'S1', [46, 62.5], [57, 62.5]], ['SB1', 'S1', 'S2', [57, 62.5], [68, 62.5]], ['SB2', 'S2', 'S3', [68, 62.5], [79, 62.5]], ['SB3', 'S3', 'S4', [79, 62.5], [90, 62.5]], ['SB4', 'S4', null, [90, 62.5], [101, 62.5]],
    ['NB0', null, 'N1', [46, -62.5], [57, -62.5]], ['NB1', 'N1', 'N2', [57, -62.5], [68, -62.5]], ['NB2', 'N2', 'N3', [68, -62.5], [79, -62.5]], ['NB3', 'N3', 'N4', [79, -62.5], [90, -62.5]], ['NB4', 'N4', null, [90, -62.5], [101, -62.5]],
    ['ENB0', null, 'EN', [136, -27.5], [136, -16.25]], ['ENB1', 'EN', null, [136, -16.25], [136, -13]], ['ESB0', null, 'ES', [136, 27.5], [136, 16.25]], ['ESB1', 'ES', null, [136, 16.25], [136, 13]]],
  runs: [{ side: 'S', axis: 'x', wall: 67.5, line: 62.5, a0: 46, a1: 101, dir: -1 }, { side: 'N', axis: 'x', wall: -67.5, line: -62.5, a0: 46, a1: 101, dir: 1 }, { side: 'EN', axis: 'z', wall: 141, line: 136, a0: -27.5, a1: -13, dir: -1 }, { side: 'ES', axis: 'z', wall: 141, line: 136, a0: 13, a1: 27.5, dir: -1 }],
  ladders: [[47.4, 60.2, 47.4, 64], [99.6, 60.2, 99.6, 64], [47.4, -60.2, 47.4, -64], [99.6, -60.2, 99.6, -64], [133.8, -14.6, 137, -14.6], [133.8, 26, 137, 26]],
  chambers: [
    { id: 'lepers', label: 'לשכת המצורעים', x0: 6, x1: 44, z0: -67.5, z1: -29.5, door: [22, 30], doorZ: -29.5 },
    { id: 'wood', label: 'לשכת דיר העצים', x0: 103, x1: 141, z0: -67.5, z1: -29.5, door: [117, 125], doorZ: -29.5 },
    { id: 'oils', label: 'לשכת בית שמניה', x0: 6, x1: 44, z0: 29.5, z1: 67.5, door: [22, 30], doorZ: 29.5 },
    { id: 'nazirites', label: 'לשכת הנזירים', x0: 103, x1: 141, z0: 29.5, z1: 67.5, door: [117, 125], doorZ: 29.5 },
  ],
  // (build 130: the basin as a built thing — the old mikveh station's pit and source hollows went with it)
  mik: { x0: 12, x1: 14, z0: -42, z1: -39, stair: 18, rod: [12.35, -40.5], inlet: [13, -42.25], outlet: [13.4, -38.75] },
  // the raising's stand (build 120's level 3, kept for the gallery's level 3: h130/raise.js) ({ x, z, face }); build 130: the old
  // stage's other stands went with it
  stands: { col3: [131.7, -2.4, 132.6, -3.5] },
  // ── h127 ── (build 127, rule 65: every other place stage 05's code used to type itself, read from here)
  // the raising's rig (build 120's level 3, h130/raise.js): the brake post, the block on the wood chamber's south wall the pull rope turns
  // in ([x, y, z]) and the four pullers on the rope's line
  rig: { 3: { post: [132.6, -3.5], block: [131.2, 9.5, -27.35], pull: [[129.8, -25.4], [129.1, -24.1], [128.5, -22.7], [127.8, -21.4]] } },
  // the court's walls and the chambers' [x0, z0, x1, z1] (the look's boxes, the sight rules)
  walls: [
    [0, -76, 150, -67.5], [0, 67.5, 150, 76], [-2, -76, 6, 76], [141, -76, 152, -13], [141, 13, 152, 76], [138, -13, 152, 13], [6, -14, 24, 14],
    [101, 27.5, 103, 67.5], [101, 27.5, 117, 29.5], [125, 27.5, 141, 29.5],
    [101, -67.5, 103, -27.5], [101, -29.5, 117, -27.5], [125, -29.5, 141, -27.5],
    [44, -67.5, 46, -27.5], [6, -29.5, 22, -27.5], [30, -29.5, 46, -27.5],
    [44, 27.5, 46, 67.5], [6, 27.5, 22, 29.5], [30, 27.5, 46, 29.5],
  ],
  // where a broken column's halves lie (the stone pile by the east gate: h130/world.js, gal.column)
  brokeAt: [110.5, -18.5],
  // the cameras (build 130: the old stage's film and opening went with it)
  cam: {
    // ── h130 ── the new stage's cameras [eye, aim]: each stand's view (the lifted view is the look's shape over it; the test's views are
    // the spectators' and the seat's own eyes), the stage's opening; the wood and light stations' stand views
    // (build 130, after its first still: seen through the act's own wider lens — gallery.js FOV — the whole run, the sledges and the
    //  kohen in the left third)
    gal: { N: [[80, 30, -8], [82, 6, -55]], S: [[67, 30, 8], [65, 6, 55]], E: [[84, 30, 6], [130, 6, 8]] },
    open130: [[[40, 420, 400], [73, 0, 0]], [[150, 110, 100], [73, 6, 0]], [[110, 40, 34], [73, 8, 0]]],
    wood: [[112, 14, -36], [122, 7.6, -46]],
    light: { 1: [[90, 22, 46], [99.6, 12, 62]], 2: [[56, 30, 2], [73.5, 30, 24]], 3: [[50, 34, -6], [73.5, 34, 24]], measures: [[30, 12, 22], [26, 7, 31.5]], wicks: [[34, 11, 17], [30, 7, 24]] },
    // level 3's raising (build 120's COL shots, kept): [eye, aim] in the column's own frame — [along from the foot, across toward the
    // court, height] — the whole rig from the side, the macro of the last degrees, the plumb lines
    // the opening of gal1 (the crowd's showing): the whole court from over its south-east corner, the gate in it; the kohen's look up
    // to the north wall ("ואם נעלה קומה?")
    open1: [[128, 80, 72], [86, 6, 0]],
    galUp: [[76, 9.5, -40], [73.5, 24, -67.5]],
    raise: { wide: [[1.8, 55, 13], [1.8, 0, 9.4]], macro: [[2.2, 11, 8.6], [0.3, 0, 7.0]], plumb: [[10, 14, 10.5], [0.3, 0, 7.6]] },
    // ── /h130 ──
  },
  // ── /h127 ──
  // ── h130 ── (build 130: the NEW stage 05, docs/specs/shlav-05-hadash-he.md "כתובות על העולם", docs/specs/build130-brief.md §1). Every
  // place the new stage's code reads; the rows the spec marks "קיים" are the built world's own (court, runs, ladders, walls, chambers,
  // mik, rig.3, stands.col3, brokeAt, above), the rows it marks "חדש" are checked here against the built world:
  //  · the column lines run on the line itself (z ∓62.5, x 136); a ladder's foot (z ∓60.2, x 133.8) lies 2.3 off the line on the court's
  //    side and the ladder leans across it to the gallery's floor: so "within 1.5 of a ladder's foot" is measured ALONG the line (the
  //    ladder's own x, or its z on the east), where the ladder crosses it;
  //  · the east line is one line z −27.5 … 27.5 with the gate's passage (z −13 … 13: the east gate house, walls [138, −13, 152, 13])
  //    cut out of it: the beams of its two segments bear on the gate's jambs, and no column may stand in it;
  //  · the spectators below stand between the column line and the wall (z ∓65; on the east x 139), each level's own fixed table (lv):
  //    tuned so that the even spacing fails, the least number of columns has a solution with 1.5 … 3 amot of room, one more column makes
  //    it easy, and no spectator-to-torch line passes within 2 of the menorah (h130/model.js; test/h130-model.test.mjs holds them);
  //  · the menorah stands at (73.5, 24), not on the court's axis: z 0 is stage 06's sledge lane (the spec's correction of 15.11);
  //  · the site's crews (crewSite) are re-planned off the wood chamber and its door: the scaffold that stood on the wood chamber's
  //    south wall by its door goes to the lepers' chamber's south wall (x 32 … 38), the pile at (70, 42) (on the south sleds' way and by
  //    the menorah) goes to the Nazirites' chamber's west wall (99, 46), and the sledges' lane ends at the Nazirites' door (121, 29.2),
  //    not the wood chamber's. (Build 130 part 3: the old keys scaff, piles, lane, laneCrew went with the old stage.)
  gal: {
    // the run of each side: axis, the column line, its two ends (the walls the beams bear on), the wall the gallery hangs from, the
    // passage cut out of it (the east), the gallery's direction from the line toward the wall (+1 / −1 in the line's normal)
    runs: {
      N: { axis: 'x', line: -62.5, a0: 46, a1: 101, wall: -67.5, cut: null },
      S: { axis: 'x', line: 62.5, a0: 46, a1: 101, wall: 67.5, cut: null },
      E: { axis: 'z', line: 136, a0: -27.5, a1: 27.5, wall: 141, cut: [-13, 13] },
    },
    // the gate's passage (מעבר השער המזרחי: x 138 … 152, z −13 … 13)
    passage: { x0: 138, x1: 152, z0: -13, z1: 13 },
    // the kohen's stand in the puzzle, and where the torch bearer waits in the picture until he is tapped
    stand: { N: [73.5, -52], S: [73.5, 52], E: [126, 0] },
    bearer: { N: [80.5, -50.5], S: [66.5, 50.5], E: [127.5, 7] },
    // the spectators below stand by the wall: z −65 (N), z 65 (S), x 139 (E); the other coordinate is each level's own (lv.watch)
    watch: { N: -65, S: 65, E: 139 },
    // the torch bearer's three stops (the court's floor)
    torch: [[73.5, 0], [40, 0], [107, 0]],
    // the sledges the columns wait on: five per stand (four and one spare), four amot toward the court from the stand, side by side
    // along the run (the column lying across the run, its foot toward the line)
    sleds: {
      N: [[67.5, -48], [70.5, -48], [73.5, -48], [76.5, -48], [79.5, -48]],
      S: [[67.5, 48], [70.5, 48], [73.5, 48], [76.5, 48], [79.5, 48]],
      E: [[122, -4.5], [122, -1.5], [122, 1.5], [122, 4.5], [122, 7.5]],
    },
    // the levels (the spec's "הרמות"): the side, the columns in stock (the least that can solve it) and the spare, the spectators below
    // (by the wall), the torch's stops (indices into torch), and level 3's raised column (the north segment's: the rig is rig.3's)
    lv: {
      1: { side: 'N', stock: 4, spare: 1, watch: [[57.5, -65], [84, -65]], torch: [0] },
      2: { side: 'S', stock: 4, spare: 1, watch: [[52, 65], [64, 65], [82, 65]], torch: [0, 1, 2] },
      3: { side: 'E', stock: 2, spare: 1, watch: [[139, -22], [139, 21.5]], torch: [0, 2], raise: 'N' },
    },
    // the camera's seat for the test from above: the last seat of each run, on the gallery's floor by the wall
    seat: { N: [99.5, -66], S: [99.5, 66], E: [140, 26.5] },
    // the gallery the crews built for an old save whose stage 05 was finished (brief §8): the old default columns, along each run
    crewCols: { N: [57, 68, 79, 90], S: [57, 68, 79, 90], E: [-16.25, 16.25] },
    // the opening's drawn line (the left hand draws it on the court's floor: inside and outside) and the crowd's gate
    ring: [[34, -40], [113, -40], [113, 40], [34, 40]],
    gate: [140, 0],
    // the tops of the court's walls as the world builds them (heights for the look's boxes; the order of walls above)
    wallTops: [40.3, 44.3, 6, 22.3, 38.3, 38.3, 6, 20.4, 20.4, 20.4, 20.4, 20.4, 20.4, 20.4, 20.4, 20.4, 20.4, 20.4, 20.4],
  },
  // (the wood chamber: the kohen's stand behind the log's left end, no nearer the camera than the log — build 130 part 3: the log a
  //  third of the screen with the kohen whole beside it)
  wood: { trestles: [121, -46], stand: [117.2, -46.4], second: [124, -50], clean: [128, -44], out: [112, -58] },
  light: {
    // the golden menorah (its place: המחשה), 50 amot high, four bowls at its head; its four ladders' feet 6 amot from it to the NE, NW,
    // SE and SW (6 / √2 = 4.243 on each axis), each leaning toward it
    menorah: [73.5, 24], h: 50,
    ladders: [[77.743, 19.757], [69.257, 19.757], [77.743, 28.243], [69.257, 28.243]],
    // level 1: the south gallery's east ladder and a clay bowl on the gallery's floor above it
    practice: { ladder: [99.6, 60.2], bowl: [99.6, 65] },
    measures: [26, 31.5], wicks: [30, 24],
  },
  eve: {
    // the ending's cameras [eye, aim]: the rise with the flames over the wall, the look over the city, the descent to the court
    cam: { rise: [[73.5, 70, 70], [73.5, 52, 24]], city: [[73.5, 150, 160], [-120, 20, -60]], down: [[118, 30, 30], [70, 12, 30]] },
  },
  // the world's site crews, re-planned off the wood chamber (see above): scaffolds [x0, z0, x1, z1], stone piles [x, z, stones], the
  // sledges' lane from outside the east gate to the Nazirites' door, its crew outside the gate
  crewSite: {
    scaff: [[46.2, -47, 48.4, -41], [32, -27.3, 38, -25.3], [107, 25.3, 113, 27.3], [46.2, 38, 48.4, 44]],
    piles: [[64, -40, 7], [109, -14, 6], [99, 46, 6], [112, 40, 5]],
    lane: [[156, 5.5], [139, 5.5], [128, 12], [121, 21], [121, 29.2]],
    laneCrew: { pull: [150, 5.5], drover: [150, 8] },
    // the world's crews in the court while the stage builds (crews.js SITES.nashim.stand: [x, z, face x, face z]): the north ones as they
    // stood; the three that stood at and round the menorah (73.5, 24) moved to the lepers' chamber's south wall (outside it, facing it),
    // every one at least 12 amot from the menorah and out of every station's own frame (build 130 part 3)
    stand: [[68, -20, 69, -26], [75, -24, 77, -30], [10, -24.5, 10, -28.5], [16, -24.5, 16, -28.5], [57, -24, 55, -30], [41, -24.5, 41, -28.5]],
  },
  // ── /h130 ──
};
function s05() {
  const E = [], C = S05;
  E.push(ent('court', 'court', (C.court.x0 + C.court.x1) / 2, 0, 'עזרת הנשים', 'מידות ב, ה'));
  for (const [id, [x, z]] of Object.entries(C.cols)) E.push(ent('col:' + id, 'column', x, z, `עמוד ${id} של הגזוזטרא`, ILL, { y: C.court.floor }));
  for (const [id, , , pa, pb] of C.beams) E.push(ent('beam:' + id, 'beam', (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, `קורה ${id}`, ILL));
  C.ladders.forEach(([x, z], i) => E.push(ent('ladder' + i, 'ladder', x, z, 'סולם אל הגזוזטרא', ILL)));
  for (const c of C.chambers) {
    E.push(ent('chamber:' + c.id, 'chamber', (c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2, c.label, 'מידות ב, ה'));
    E.push(ent('door:' + c.id, 'door', (c.door[0] + c.door[1]) / 2, c.doorZ, 'הפתח של ' + c.label, ILL));
  }
  const M = C.mik;
  E.push(ent('mik:basin', 'basin', (M.x0 + M.x1) / 2, (M.z0 + M.z1) / 2, 'המקווה החצוב בלשכת המצורעים', 'נגעים יד, ח'));
  E.push(ent('mik:rod', 'rod', M.rod[0], M.rod[1], 'הקנה עם סימני הגובה', ILL));
  E.push(ent('mik:inlet', 'inlet', M.inlet[0], M.inlet[1], 'פתח הכניסה של המים', ILL));
  E.push(ent('mik:outlet', 'outlet', M.outlet[0], M.outlet[1], 'פתח הגלישה', ILL));
  // ── h127 ── the places moved into the book in build 127 (build 130: the raising's stand and rig of level 3 stay; the rest went with the
  // old stage 05)
  { const [x, z] = C.stands.col3; E.push(ent('stand:col3', 'stand', x, z, 'עמדת הכהן בהרמת העמוד בחבלים', ILL, { extra: { acts: ['gal3'] } })); }
  { const R = C.rig[3]; E.push(ent('rig:post3', 'brake', R.post[0], R.post[1], 'עמוד הבלם של העמוד המורם', ILL)); E.push(ent('rig:block3', 'block', R.block[0], R.block[2], 'הגלגלת על קיר לשכת העצים', ILL, { y: R.block[1] })); }
  E.push(ent('broke', 'heap', C.brokeAt[0], C.brokeAt[1], 'מקום חצאי עמוד שנשבר, ליד ערמת האבנים', ILL));
  // ── /h127 ──
  // ── h130 ── the new stage's places (ids prefixed 'n:')
  const G = C.gal, SIDE = { N: 'בצפון', S: 'בדרום', E: 'במזרח' };
  for (const [s, R] of Object.entries(G.runs)) {
    const p = (a) => (R.axis === 'x' ? [a, R.line] : [R.line, a]);
    E.push(ent('n:run:' + s + '0', 'run', ...p(R.a0), `קצה קו העמודים ${SIDE[s]}`, ILL));
    E.push(ent('n:run:' + s + '1', 'run', ...p(R.a1), `קצה קו העמודים ${SIDE[s]}`, ILL));
  }
  E.push(ent('n:passage', 'passage', (G.passage.x0 + G.passage.x1) / 2, (G.passage.z0 + G.passage.z1) / 2, 'מעבר השער המזרחי', ILL));
  for (const [s, [x, z]] of Object.entries(G.stand)) E.push(ent('n:stand:gal' + s, 'stand', x, z, `עמדת הכהן בחידת העמודים ${SIDE[s]}`, ILL));
  for (const [s, [x, z]] of Object.entries(G.bearer)) E.push(ent('n:bearer:' + s, 'crew', x, z, `נושא האבוקה מחכה ${SIDE[s]}`, ILL));
  G.torch.forEach(([x, z], i) => E.push(ent('n:torch' + i, 'torch', x, z, `עצירה ${i + 1} של נושא האבוקה`, ILL)));
  for (const [s, L] of Object.entries(G.sleds)) L.forEach(([x, z], i) => E.push(ent(`n:sled:${s}${i}`, 'sled', x, z, `מזחלת עמוד ${i + 1} ${SIDE[s]}`, ILL)));
  for (const [lv, V] of Object.entries(G.lv)) V.watch.forEach(([x, z], i) => E.push(ent(`n:watch${lv}.${i}`, 'watch', x, z, `צופה ${i + 1} למטה, רמה ${lv}`, ILL)));
  for (const [s, [x, z]] of Object.entries(G.seat)) E.push(ent('n:seat:' + s, 'seat', x, z, `המושב האחרון בגזוזטרא ${SIDE[s]}`, ILL, { y: 17.4 }));
  G.ring.forEach(([x, z], i) => E.push(ent('n:ring' + i, 'mark', x, z, 'פינת הקו של הפתיחה (פנים וחוץ)', ILL)));
  E.push(ent('n:crowdGate', 'gate', G.gate[0], G.gate[1], 'הקהל המצויר נכנס בשער', ILL));
  const W = C.wood;
  E.push(ent('n:wood:trestles', 'trestles', W.trestles[0], W.trestles[1], 'חמורי העץ של הבדיקה', ILL));
  E.push(ent('n:wood:stand', 'stand', W.stand[0], W.stand[1], 'עמדת הכהן בלשכת העצים', ILL));
  E.push(ent('n:wood:second', 'crew', W.second[0], W.second[1], 'הכהן השני שבודק בול משלו', ILL));
  E.push(ent('n:wood:clean', 'heap', W.clean[0], W.clean[1], 'הערימה הנקייה', ILL));
  E.push(ent('n:wood:out', 'heap', W.out[0], W.out[1], 'ערימת הפסולים', ILL));
  const Lt = C.light;
  E.push(ent('n:menorah', 'menorah', Lt.menorah[0], Lt.menorah[1], 'מנורת הזהב, גובה חמישים אמה', 'סוכה נב ע"ב (מקומה: המחשה)'));
  Lt.ladders.forEach(([x, z], i) => E.push(ent('n:mladder' + i, 'ladder', x, z, `סולם ${i + 1} של המנורה`, 'סוכה ה, ב (מקומו: המחשה)')));
  E.push(ent('n:practice', 'practice', Lt.practice.ladder[0], Lt.practice.ladder[1], 'סולם האימון (סולם הגזוזטרא)', ILL));
  E.push(ent('n:bowl', 'bowl', Lt.practice.bowl[0], Lt.practice.bowl[1], 'קערת החרס על הגזוזטרא', ILL, { y: 17.4 }));
  E.push(ent('n:measures', 'measures', Lt.measures[0], Lt.measures[1], 'כלי המידה בפתח בית שמניה', 'מנחות ט, ב (מקומם: המחשה)'));
  E.push(ent('n:wicks', 'table', Lt.wicks[0], Lt.wicks[1], 'שולחן הפתילות', ILL));
  const CS = C.crewSite;
  CS.scaff.forEach(([x0, z0, x1, z1], i) => { E.push(ent('n:scaff' + i, 'scaffold', (x0 + x1) / 2, (z0 + z1) / 2, 'פיגום על קיר הלשכה', ILL)); });
  CS.piles.forEach(([x, z, n], i) => { E.push(ent('n:pile' + i, 'pile', x, z, 'ערמת אבנים', ILL)); });
  E.push(ent('n:lane:gate', 'lane', CS.lane[0][0], CS.lane[0][1], 'שביל המזחלות: מחוץ לשער המזרחי', ILL));
  E.push(ent('n:lane:crew', 'crew', CS.laneCrew.pull[0], CS.laneCrew.pull[1], 'מושכי המזחלת מחוץ לשער המזרחי', ILL));
  E.push(ent('n:lane:door', 'lane', CS.lane[CS.lane.length - 1][0], CS.lane[CS.lane.length - 1][1], 'שביל המזחלות: פתח לשכת הנזירים', ILL));
  // ── /h130 ──
  return { stage: 5, name: 'עזרת הנשים', bounds: { x0: -2, x1: 160, z0: -76, z1: 76 }, ...C, entries: E };
}
// ── /build 124 B ──

/* ───────── ── h127 ── stage 01's section (build 127, rule 65: every place stage 01's code used to type itself, read from here) ───────── */
/** stage 01, the Mount's levelling (h109): the Mount's platform (mount.js PLAT) and the 500-amah square (mount.js SQUARE, made from the
 *  grid's own EAST and NORTH: the surveyors' rope act, h109/acts.js); the corner stone's act (the stone square in the real south-east
 *  corner, the treadwheel crane, the stock, the kohen on the guide rope); the courses on the east wall north of it (their wall line x,
 *  the two stretches' north ends z0, the free courses every step further north); the trumpeting place on the south-west corner (the
 *  corner's outer point, the trumpeter, the corner block's top, its parts [x, height over the top, z] and boxes); the cameras: the end
 *  film [eye, target, seconds], the overview's middle (the director's lift over the Mount, every stage's), the inscription's two shots */
const S01 = {
  platform: { x0: -300, x1: EAST, z0: -480, z1: 400 },
  corner: { stone: { x: 275.5, z: 398.7 }, crane: { x: 264, z: 392.6 }, stock: { x: 253.5, z: 392 }, kohen: { x: 268.6, z: 389.2 } },
  courses: { wallX: 276.1, z0: [352, 316], step: 36, n: 8 },
  letters: {
    face: { x: -300, z: 400 }, trumpeter: { x: -298.4, z: 398.4 }, top: { y0: 31.6, y: 38.2 },
    block: [-300.05, -289, 389, 400.05],                 // the corner block: x0, x1, z0, z1 (from the top's y0 to its y)
    parapet: { x: -299.45, z0: 389, z1: 396.9 },          // the parapet's blocks along the west edge (x; z from, to)
    stone: [-293.2, 1.2, 399.45], fill: [-289.4, 1.2, 399.45], faceAt: [-293.2, 1.25, 398.83],
    niche: [[-300.05, -296.9, 0.9, 399.6, 400.05], [-300.05, -299.6, 0.9, 396.9, 400.05]],   // [x0, x1, height, z0, z1]
    coping: [[-294.6, 400.15, 11.4], [-300.15, 394.6, 11.4]],                              // [x, z, length]
    pole: [-299.75, 1.5, 396.3], flag: [-299.75, 2.75, 396.3],
  },
  cam: {
    film: [[[60, 260, 520], [0, 0, -40], 3.0], [[60, 55, 70], [-30, -4, -21], 2.8], [[306, -36, 372], [277, -46, 399], 2.2], [[322, 14, 352], [277, -12, 398], 2.4], [[-200, 60, -260], [-280, 10, -150], 2.4], [[-352, 62, 456], [-296, 38, 396], 2.4], [[180, 300, 620], [27, 0, 66], 1.4]],
    over: [27, 0, 66],
    letters: [[-352, 58, 456], [-296, 396]],   // (eye; the target's x and z, at the corner block's top)
    shabbat: [[-372, 120, 470], [-150, 0, 250]],
  },
};
function s01() {
  const E = [], C = S01.corner, K = S01.courses, L = S01.letters;
  E.push(ent('corner:stone', 'stone', C.stone.x, C.stone.z, 'אבן הפינה בפינה הדרומית-מזרחית של ההר', ILL));
  E.push(ent('corner:crane', 'crane', C.crane.x, C.crane.z, 'מנוף הגלגל ליד אבן הפינה', ILL));
  E.push(ent('corner:stock', 'stock', C.stock.x, C.stock.z, 'האבנים המחכות למנוף', ILL));
  E.push(ent('stand:corner', 'stand', C.kohen.x, C.kohen.z, 'עמדת הכהן בחבל ההכוונה', ILL));
  for (let c = 0; c < K.n; c++) { const z0 = c < K.z0.length ? K.z0[c] : K.z0[1] - K.step * (c - 1); E.push(ent('course' + c, 'course', K.wallX, z0 + 7, `נדבך ${c + 1} בחומה המזרחית`, ILL)); }
  E.push(ent('letters:corner', 'corner', L.face.x, L.face.z, 'הפינה הדרומית-מערבית של ההר: בית התקיעה', 'מלחמות ד, ט, יב'));
  E.push(ent('letters:trumpeter', 'crew', L.trumpeter.x, L.trumpeter.z, 'מקום התוקע בפינה', ILL));
  E.push(ent('letters:stone', 'stone', L.stone[0], L.stone[2], 'אבן הכתובת "לבית התקיעה"', 'חפירות ב. מזר, 1968'));
  return { stage: 1, name: 'שיטוח ההר', bounds: S01.platform, square: { x0: EAST - SQ_N * CELL, x1: EAST, z0: NORTH, z1: NORTH + SQ_N * CELL }, ...S01, entries: E, site: s01site() };   // ── h139 ── site ── /h139 ──
}
// ── /h127 ──

/* ───────── ── h139 ── the new stage 01, "אתר הר הבית" (build 139, rule 65: the addresses before the code) ───────── */
/** docs/specs/shlav-01-he.md v2 §5 (BOOK.s01, המחשה): every minigame has a station in every region where its work exists, so the child
 *  walks the whole Mount. The old stage 01's keys above (the corner stone, the crane, the east courses, the trumpeting corner) stay as
 *  they were; whether they show as part of the east region is decided in the build and shown to the owner. `site.regions`: the four
 *  regions (its centre, its problem); `site.road`: the quarry road's line (x, z), north to south-west, the south branch and the east
 *  branch; `site.proto`: what the gray prototype holds (two regions, the quarry, two wagons on the road, wall and fill). */
const S01_SITE = {
  regions: {
    sw: { name: 'דרום־מערב', x: -240, z: 300, problem: 'עמק עמוק. החומה גבוהה, והמילוי לוחץ עליה' },
    s: { name: 'דרום', x: 0, z: 360, problem: 'חומה ארוכה, הרבה עגלות. ערימה במקום לא נכון חוסמת את הדרך' },
    e: { name: 'מזרח', x: 240, z: 0, problem: 'שפת הקדרון. סלע שנופל לא נכון מתגלגל לתהום' },
    n: { name: 'צפון', x: 0, z: -380, problem: 'סלע קשה, והמחצבה הקרובה שמספקת לכל ההר' },
  },
  // [id, minigame, region, x, z, what one sees from here]
  stations: [
    ['n:quarry', 'quarry', 'n', 60, -440, 'צפונה לבזתא. דרומה כל ההר בירידה'],
    ['n:rock', 'bkia', 'n', -50, -350, 'ראש ההר, הסלע הגבוה ביותר'],
    ['e:rock', 'bkia', 'e', 230, -60, 'הקדרון והר הזיתים. סלע שנופל לא נכון מתגלגל לתהום'],
    ['sw:rock', 'bkia', 'sw', -200, 200, 'הגיא והעיר העליונה'],
    ['road:n', 'hovala', 'n', -120, -300, 'השיירה יורדת מהמחצבה'],
    ['road:bend', 'hovala', 'w', -240, -100, 'העיקול מעל הגיא'],
    ['road:steep', 'hovala', 'sw', -270, 250, 'הירידה לעמק העמוק'],
    ['road:e', 'hovala', 'e', 240, -100, 'שפת הקדרון'],
    ['sw:wall', 'choma', 'sw', -296, 340, 'החומה מעל הגיא. מכאן רואים אותה עולה'],
    ['s:wall', 'choma', 's', 0, 396, 'עיר דוד והעופל מדרום'],
    ['e:wall', 'choma', 'e', 273, 100, 'הקדרון והר הזיתים'],
    ['sw:fill', 'miluy', 'sw', -255, 345, 'חתך העמק מול החומה'],
    ['s:fill', 'miluy', 's', 0, 370, 'המשטח הרחב מתמלא'],
    ['e:fill', 'miluy', 'e', 245, 100, 'המילוי שלוחץ על החומה מעל התהום'],
    ['sw:corner', 'corner', 'sw', -300, 400, 'פינת בית התקיעה. נשארת במקומה; האבן "לבית התקיעה" עוברת לשלב של ראש הפינה'],
    ['giant', 'giant', 'w', -300, 0, 'החומה המערבית. האבן המערבית, 13.55 מ\', 250–300 טון (המחשה לגבי המקום)'],
    // ── h165 ── build 165 (spec v7 §8, rule 65: the book before the code; המחשה, checked against the ground the world shows) ──
    ['n:quarry:steps', 'quarry', 'n', 60, -470, 'מדרגות המחצבה: 6 מדרגות של 10 אמות צפונה מהחזית (z −440 עד −500); בקיעה = מדרגה'],
    ['n:quarry:wagons', 'quarry', 'n', 48, -432, 'המזחלת הטעונה מחכה ל"צאו!" של הילד'],
    ['sw:pile', 'pile', 'sw', -285, 335, 'מיטת הערימה: יעד החנייה של ההובלה'],
    ['s:pile', 'pile', 's', 0, 385, 'מיטת הערימה בדרום'],
    ['e:pile', 'pile', 'e', 262, 100, 'מיטת הערימה במזרח'],
    ['sw:crane', 'crane', 'sw', -292, 340, 'בסיס המנוף של החומה'],
    ['s:crane', 'crane', 's', 0, 392, 'בסיס המנוף בדרום'],
    ['e:crane', 'crane', 'e', 270, 100, 'בסיס המנוף במזרח'],
    ['sw:pit', 'pit', 'sw', -245, 350, 'בור הפינוי של המילוי'],
    ['s:pit', 'pit', 's', 12, 366, 'בור הפינוי בדרום'],
    ['e:pit', 'pit', 'e', 240, 106, 'בור הפינוי במזרח'],
    ['sw:weep', 'weep', 'sw', -296, 345, 'פתח הניקוז ברגל החומה'],
    ['s:weep', 'weep', 's', 0, 396, 'פתח הניקוז בדרום'],
    ['e:weep', 'weep', 'e', 273, 104, 'פתח הניקוז במזרח'],
    ['road:steep:fork', 'hovala', 'sw', -270, 250, 'המזלג: קצר = ישר ותלול; ארוך = עיקוף מזרחה, שני קטעי עפר כבוש'],
    // ── /h165 ──
  ],
  // the quarry road (המחשה): from the quarry down the west side to the deep valley; the south branch off it; the east branch
  road: {
    main: [[60, -440], [-120, -300], [-240, -100], [-262, 100], [-270, 250], [-255, 345]],
    south: [[-262, 100], [-180, 230], [-80, 320], [0, 370]],
    east: [[60, -440], [180, -300], [240, -100], [245, 100]],
  },
  proto: { regions: ['sw', 's'], wagons: 2 },
  // ── h165 ── the road's sections (spec v7 §8: road:n:seg0…5, road:bend:seg0…9 + post0…2, road:steep:seg0…11, road:e:seg0…9): 10 amot
  // each along the road line from its station (h139 act-hovala roadOf); a section conquered stays paved (the save: G.h165.v7.roads) ── /h165 ──
  v7: { seg: 10, segs: { 'road:n': 6, 'road:bend': 10, 'road:steep': 12, 'road:e': 10 }, posts: { 'road:bend': [0, 40, 80] }, steps: { n: 6, d: 10, x: 60, z0: -440 } },
};
function s01site() {
  const src = (id) => (id === 'giant' ? 'האבן המערבית: 13.55 מ\', 250–300 טון' : id === 'sw:corner' ? 'מלחמות ד, ט, יב' : ILL);
  const entries = S01_SITE.stations.map(([id, game, region, x, z, view]) => ent(id, game, x, z, view, src(id), { extra: { region } }));
  return { ...S01_SITE, entries };
}
// ── /h139 ──

/* ───────── ── b150 ── the management layer on the Mount (build 150, rule 65: the addresses before the code) ───────── */
/** docs/specs/nihul-habniya-v2-he.md v8 §3.2 (המחשה): a FLAG by every work site of stage 01, in one of five states (פנוי, חסר חומר, צוות
 *  בעבודה, מוכן לידיים, שחקן עובד); a done site gets the completion seal in the flag's place. Each flag stands 8–10 amot from its
 *  station toward the Mount's middle (the road 6+ amot away, the wall line 8+ amot away: test/b150-book.test.mjs), so it never blocks
 *  the kohen's way to the work nor the minigame's own things. The hovala flag of a road is shown only where the transport works now.
 *  §11: the tables are SCREENS, not places — they have no address here. The main store (`stock:main`) is the quarry's yard, where the
 *  split blocks wait (stage 01 has no other store); the unloading area (`unload`) waits for the first supply contract (§13). */
const OLD5 = (() => { try { return /[?&#]olam=old\b/.test(String(location.search) + String(location.hash)); } catch (e) { return false; } })();   // ── tzevet-5 ──
const NIHUL_FLAGS = [
  // [station, x, z]  (from tools: the station + 8–10 amot toward the Mount's middle, checked against the roads and the walls)
  ['n:quarry', 59, -430], ['n:rock', -49, -342], ['e:rock', 222, -58], ['sw:rock', -194, 194],
  ['road:n', -117, -293], ['road:bend', ...(OLD5 ? [-233, -97] : [-230, -92])], ['road:steep', -262, 249], ['road:e', 233, -97],
  ['sw:wall', ...(OLD5 ? [-291, 334] : [-286, 332])], ['s:wall', 0, 388], ['e:wall', 265, 97],
  ['sw:fill', -247, 342], ['s:fill', 0, 362], ['e:fill', 238, 97],
];
function nihul150() {
  const st = (id) => S01_SITE.stations.find((q) => q[0] === id);
  const flags = NIHUL_FLAGS.map(([id, x, z]) => { const q = st(id); return ent('flag:' + id, 'flag', x, z, `דגל העבודה: ${q[5]}`, ILL, { extra: { station: id, game: q[1], region: q[2] } }); });
  const E = [...flags,
    ent('stock:main', 'stock', 72, -424, 'המחסן של שלב 01: חצר המחצבה, שם מחכות האבנים שנבקעו', ILL),
    ent('unload', 'unload', 96, -452, 'אזור הפריקה של המשלוחים, מצפון לחצר המחצבה (נפתח עם החוזה הראשון)', ILL)];
  return { name: 'ניהול הבנייה', entries: E, flags };
}
// ── /b150 ──

/* ───────── ── h140 ── stage 0 "התכנון" (build 140, rule 65: the addresses before the code) ───────── */
/** docs/specs/shlav-00-he.md v5 §6 (המחשה): the yard of the preparations by the quarry road in the west (the approvals board, the scroll's
 *  stand, the wax tablets' table, the test rig, the sample wall facing south to the sun), the drafting table south of the old house, the
 *  survey's zero station at the centre of the 500 square, and each region's survey station on its stage-01 address. §14.10: the old
 *  house on the Heichal's address (places.js HEICHAL), 60 × 60 and 60 high (Ezra 6:3, as an illustration of its look), its door east.
 *  §15.2 / §15.8.4: every region's points — c1, c2 the ends of its wall line; p1 … p4 the survey stations on a line parallel to it,
 *  30 amot in, at 0, 1/3, 2/3, 1 of its length; d1 … d3 the depth points at 1/4, 1/2, 3/4, 15 amot in; §15.3: o1, o2, o3 the drain's
 *  three outlets on the wall line (near c1, the middle, near c2). y is read from the ground at (x, z) at run time, never kept here.
 *  `sun`: the sun's fixed direction for "the waves of the sea" (§15.8.6: from the south, 35° over the horizon). */
const S00_WALLS = {
  // [c1, c2, inward unit (x, z)] — the stage-01 walls: the south-west's west wall to its corner, the south's long wall, the east's over
  // the Kidron, the north's line by the quarry (it has no wall in stage 01: levelled by splitting; its plan is the Mount's edge)
  sw: [[-300, 250], [-300, 400], [1, 0]],
  s: [[-120, 398], [120, 398], [0, -1]],
  e: [[273, -60], [273, 160], [-1, 0]],
  n: [[-150, -400], [50, -400], [0, 1]],
};
function s00() {
  const E = [], r2 = (v) => +v.toFixed(2);
  E.push(ent('yard', 'yard', -262, -140, 'חצר ההכנות: לוח האישורים, מעמד המגילה, הערימות. מזרחה הבית הישן, דרומה כל ההר', ILL));
  E.push(ent('yard:board', 'board', -258, -132, 'לוח האישורים עם שלושת החריצים', ILL));
  E.push(ent('yard:scroll', 'stand', -266, -128, 'מעמד מגילת הסקר', ILL));
  E.push(ent('yard:wax', 'table', -270, -155, 'שולחן לוחות השעווה. הערימות והעגלות מתמלאות מולו', ILL));
  E.push(ent('yard:heaps', 'heap', -250, -168, 'הערימות ושורות העגלות של כתב הכמויות', ILL));
  E.push(ent('yard:rig', 'rig', -250, -120, 'מתקן אבן הניסיון', ILL));
  E.push(ent('yard:wall', 'wall', -240, -105, 'קיר הדוגמה, פונה דרומה לשמש. רואים אותו מהחצר ומהמרכז', ILL));
  E.push(ent('table', 'table', 27, 200, 'שולחן השרטוט של הגרמושקה, מדרום לבית הישן על שטח פתוח: צפונה הבית הישן, ומסביב כל הקווים', ILL));
  E.push(ent('datum', 'stake', 27, 66, 'תחנת האפס של הסקר: מרכז הריבוע של 500', ILL));
  const SURVEY = { sw: [-255, 345, 'העמק העמוק'], s: [0, 370, 'המדרון הארוך'], e: [245, 100, 'שפת הקדרון'], n: [-50, -350, 'ראש ההר'] };
  for (const [r, [x, z, v]] of Object.entries(SURVEY)) E.push(ent(r + ':survey', 'stand', x, z, `תחנת הסקר: ${v}`, ILL, { extra: { region: r } }));
  const H = { x0: -148, x1: -88, z0: -30, z1: 30, h: 60 };
  E.push(ent('oldhouse', 'house', (H.x0 + H.x1) / 2, 0, 'הבית הישן, מוגן. עומד שלם לאורך שלב 0 ושלב 1', 'קדמוניות טו 388–389; המראה המחשה (עזרא ו, ג)'));
  // the regions' points (§15.8.4: the coordinates themselves, computed by the rule)
  const pts = {};
  for (const [r, [c1, c2, inn]] of Object.entries(S00_WALLS)) {
    const P = {}, at = (f, d) => ({ x: r2(c1[0] + (c2[0] - c1[0]) * f + inn[0] * d), z: r2(c1[1] + (c2[1] - c1[1]) * f + inn[1] * d) });
    P.c1 = at(0, 0); P.c2 = at(1, 0);
    [0, 1 / 3, 2 / 3, 1].forEach((f, i) => { P['p' + (i + 1)] = at(f, 30); });
    [0.25, 0.5, 0.75].forEach((f, i) => { P['d' + (i + 1)] = at(f, 15); });
    [0.1, 0.5, 0.9].forEach((f, i) => { P['o' + (i + 1)] = at(f, 0); });
    pts[r] = { ...P, inward: { x: inn[0], z: inn[1] }, len: r2(Math.hypot(c2[0] - c1[0], c2[1] - c1[1])) };
    for (const [k, p] of Object.entries(P)) E.push(ent(`${r}:${k}`, k[0] === 'c' ? 'corner' : k[0] === 'p' ? 'stake' : k[0] === 'd' ? 'mark' : 'outlet', p.x, p.z,
      k[0] === 'c' ? `קצה קו החומה (${k})` : k[0] === 'p' ? `תחנת סקר ${k.slice(1)}` : k[0] === 'd' ? `נקודת עומק ${k.slice(1)}` : `יציאת ניקוז ${k.slice(1)}`, ILL, { extra: { region: r } }));
  }
  return {
    stage: 0, name: 'התכנון', bounds: { x0: -320, x1: 300, z0: -480, z1: 420 }, entries: E, points: pts, oldhouse: H,
    sun: { from: 'south', elev: 35 },
    regions: ['sw', 's', 'e', 'n'],
  };
}
// ── /h140 ──

/* ───────── ── h128 ── stage 06's section (build 128, rule 65: the book first; docs/specs/build128-brief.md §1) ───────── */
/** stage 06, Nicanor's gate and the fifteen steps. Every row of the brief's §1 checked against what the world draws (build 128):
 *  · the gate house (temple.js nikanor: batch.js gate('E', −4, −14, 10, 14, …)) is one solid from x −4 to 10, z ±14; its two bronze
 *    leaves hang on its EAST face, x 10 … 10.34, the opening z ±5 from y 13.5 to 33.5 (10 × 20, Middot 2:3). So the sill, where the
 *    door crosses and is hung, is x 10 (the brief had x 3, inside the solid), and the wickets stand in the gate house's west face, x −4,
 *    toward the Azarah (the brief's x 3 / stands x 0 were inside the solid);
 *  · the Azarah's floor (stages.js groundAt) is 13.5 only for −8 < x < 0; at x ≤ −8 the duchan's half steps rise to 16 at x ≤ −11, so
 *    the capstan at x −12 stands at y 16, and the stand facing both wickets is x −7 (x −8 is the first half step, 14.5);
 *  · the court's east gate house (temple.js 'gates' E: x 138 … 150) is solid: the place where the doors are awaited is on the court's
 *    floor in front of it, x 134 (the brief's x 141 was inside it), between the gallery's two east runs (z ±13);
 *  · the ramp keeps the spec's 43 amot and 7.5 up, its head on the true sill: ramp.low x 53, the sledge's head waiting 2 before it
 *    (x 55); the six notches keep the spec's spacing of 7 (x 49 … 14: the spec's x 7 is inside the gate house). The notches are where
 *    the sledge's TAIL is wedged; the sledge is the door's length (20), so its tail starts at x 75 and the climb is the player's up to
 *    the last notch (tail x 14, head x −6, on the Azarah's flat floor west of the gate house); the crew lands it from there;
 *  · the steps (temple.js: fifteen half cylinders round (10, 0), the j-th radius 6.5 + 0.5 j, top 13.5 − 0.5 j; stages.js line 1731):
 *    ring i (1 the lowest) has outer radius 13.5 − 0.5 (i − 1), its top y 6 + 0.5 i and its base y 5.5 + 0.5 i; ring 15's tread is
 *    the landing r ≤ 6.5 at 13.5 — the brief's rows agree;
 *  · the stone yard, the table, the gaps and the stands of rings 1, 8, 15, the pushing place and the sunrise view: as the brief.
 *  The sea is outside the Mount: its own sheet (20 × 20 cells of 30 km, column from the east, row from the north, as the Mount's) and
 *  the deck's own frame (amot from the mast foot on the deck: x forward to the bow, z to starboard, y up). */
const S06 = {
  eastGate: [134, 0, 6],
  // the timber work ramp (המחשה): low end on the court's floor → the sill; the six stop notches (x of the sledge's tail, on z 0); the two
  // rough timbers (x from, to); its width; the sledge (its length, the door's; its head's and its tail's x at the start)
  ramp: { foot: [55, 0, 6], low: [53, 0, 6], sill: [10, 0, 13.5], notch: [49, 42, 35, 28, 21, 14], rough: [[31, 38], [10, 17]], w: 6, sledge: { L: 20, head: 55, tail: 75 } },
  capstan: [-12, 0, 16],
  // the fifteen steps: the half threshing floor's centre, the lowest ring's outer radius, tread and rise, the court's floor; the yard and
  // the templates' table; the gaps and stands of the player's three rings ([x, z, y]: the gap's centre on the tread's middle at the
  // ring's base; the stand)
  steps: {
    c: [10, 0], R1: 13.5, tread: 0.5, rise: 0.5, n: 15, floor: 6, ends: [[10, -13.5], [10, 13.5]],
    yard: [40, -14, 6], table: [36, -10, 6],
    gap: { 1: [23.25, 0, 6], 8: [19.75, 0, 9.5], 15: [16.25, 0, 13] },
    stand: { 1: [28, 0, 6], 8: [23.5, 0, 6.5], 15: [20, 0, 10] },
  },
  // the two wickets (המחשה: size 2 × 4 and place) in the gate house's west face, and the stands behind them inside the Azarah
  wicket: { N: [-4, -11, 13.5], S: [-4, 11, 13.5], standN: [-6, -11, 13.5], standS: [-6, 11, 13.5], standBoth: [-7, 0, 13.5], w: 2, h: 4 },
  close: { stand: [-6, 0, 13.5], view: [40, 0, 6] },
  // (part 2) the gate's passage through the gate house (x from, to; z half width; the sill's y; the opening's top), the two leaves' hinges
  // on its east end (the leaves open inward, west, each against its side of the passage), the place the doors stand waiting on the
  // Azarah's floor before they are hung, the Levites' line in the court before dawn (המחשה)
  gate: { x: [-4, 10], half: 5, sill: 13.5, top: 33.5, hinge: { N: [9.6, -5], S: [9.6, 5] }, leafW: 5, leafH: 20, leafT: 0.35 },
  levites: { from: [27, -4, 6], to: [12, 0, 13.5] },
  // (part 3) the caravan from Akko: the two wagons with the doors come in through the court's east gate house (from outside it to the
  // place the doors are awaited; המחשה)
  // (build 128, B2: one side shot that goes with them) from: the lead wagon's middle when the film starts; to: where it is when the 5 s
  // end (v amot a second, the oxen's walk); gap: from the lead wagon's middle to the second's; the wagon: its bed's length and width,
  // its wheels' radius and the two axles' x (front first: they go west, −x); the oxen: their middle's x from the wagon's middle, half
  // the yoke's spread, their size, the yoke before their middle and its height over the road; the men beside it: how far out on the
  // near (south) side, their x from the wagon's middle, the hand on the rail (arm raise, spread); after: where the kohen stands when
  // it is over (near the capstan, outside its pull: its walk line shows). (The road east of the court's gate: the floor 6 to x 155, down
  // to 0 by x 165, flat beyond: the film keeps to the flat, x 160 and more)
  caravan: { from: [198, 0, 0], to: [185.5, 0, 0], gap: 28, v: 2.4, len: 21, w: 5.8, wheel: 1.2, axles: [-8, 8], ox: -13.6, oxZ: 1.0, oxS: 1.25, yokeX: 1.2, yokeY: 2.5,
    side: 4.0, men: [-5, 5], hand: [0.35, 0.9], after: [-28, 4],   // (part 3: the stage's bounds reach x 200 for the caravan's approach)
    clear: [120, 300, -260, 120] },   // (clear: x0, x1, z0, z1 round the road in the film's frame, where the standing pilgrims step out while it plays)
  // the Ulam and the House as one block (avodah/day/cam28.js's own: the camera is never in the porch): the right thumb's lifted view
  // from inside the Azarah keeps out of it
  house: [-177, 15.5, -50.5, -76.7, 116, 50.5],
  // the stage's cameras on the Mount ([eye], [aim]; every shot, opening and film reads its eye and aim from here)
  cam: {
    // the opening (rule 3: where am I): the Mount from high, the gate house with no doors, the bare slope where the steps will be
    open: [[[170, 120, 96], [8, 12, 0]], [[124, 92, 74], [20, 22, 0]], [[40, 21, 24], [16, 8, 0]]],
    // §5: behind and above the capstan, looking east through the open gate down the ramp; the lifted view from above; the hanging
    capstan: [[-37, 32, 8], [34, 3, -1]] /* (build 128 fix: a step back and a little lower, the bar man nearest the lens whole at u 0) */, capLift: [[-14, 82, 34], [30, 7, 0]], hang: [[46, 24, 16], [9, 20, 0]],
    // §6: per ring, the yard (the template), the row and the closing stone; the whole half threshing floor from high (ring 15's moment)
    ring: {
      1: { yard: [[50, 22, 0], [39, 6, -13]], row: [[38, 22, 0], [24.5, 6.2, 0]], key: [[31, 13, 2], [23.2, 6.3, 0]] },
      8: { yard: [[50, 22, 0], [39, 6, -13]], row: [[40, 30, 0], [21.5, 9.2, 0]], key: [[27.5, 16, 2], [19.7, 9.8, 0]] },
      15: { yard: [[50, 22, 0], [39, 6, -13]], row: [[34, 28, 0], [17.5, 12.6, 0]], key: [[23.5, 19, 2], [16.2, 13.2, 0]] },
    },
    ringAll: [[48, 42, 0], [14, 8, 0]],
    // §7: close behind each wicket in the Azarah; both from further back
    wicketN: [[-11, 17.6, -11], [-4, 15.6, -11]], wicketS: [[-11, 17.6, 11], [-4, 15.6, 11]], wickets: [[-34.7, 26.8, 0], [-4, 15.2, 0]] /* (build 128 fix: as close as shows both leaves whole, about 2 amot to spare each side at 960×600) */,
    // §8: behind and above the twenty men, looking east through the opening; the lifted view from above
    close: [[-21, 27, 0], [9, 18, 0]], closeLift: [[-6, 62, 0], [5, 13.5, 0]],
    // the end: the Levites on the steps before dawn, the sun on the closed doors, the north leaf near
    endSteps: [[48, 11, 3], [15, 10, 0]],
    // (part 3) the camera's short flight out to the sea from the court's east gate, and the caravan coming in through it
    toSea: [[150, 70, 24], [420, 40, 0]], caravan: [[209, 22, 66], [209, 2.5, 0]] /* (B2: eye and aim at the film's start; their y over the road under the aim; both move west with the lead wagon) */, endSun: [[34, 15, 2], [10, 22, 0]], endSalt: [[15.5, 18, -6], [9.6, 19, -2.6]],
    // the director's last shots (eye, aim, seconds): the gate and its steps from the court, then high
    film: [[[52, 24, 18], [10, 16, 0], 3], [[120, 90, 70], [10, 10, 0], 3]],
  },
  // ── the sea sheet ──
  sea: {
    sheet: { name: 'גיליון הים', n: 20, km: 30 },
    // [column index from the east (0 = א), row index from the north (0 = 1)]
    places: { alexandria: [18, 12], storm: [3, 9], akko: [2, 5] },
    // the ship (המחשה): a merchant ship of one mast and one square sail, in the deck's frame. hull: the stern post's and the stem's x,
    // the beam and where it is widest, the depth from the keel to the deck at the mast, the freeboard over the water there, the sheer
    // (how much the deck rises at each end)
    hull: { stern: -38, stem: 22, beam: 16, wide: -14, depth: 7, free: 3.4, sheer: [2.2, 2.8] },
    mast: { at: [0, 0], h: 34, yard: 30 },
    deck: {
      // the two doors (each 5 × 20 × 0.35, lying fore and aft, one each side of the mast line): centre, length along x, width along z
      doors: { port: [-12, -3.2], stbd: [-12, 3.2], L: 20, W: 5, T: 0.35 },
      // each door's two ring handles (x, z)
      handles: { port: [[-16, -3.2], [-8, -3.2]], stbd: [[-16, 3.2], [-8, 3.2]] },
      // the four lashing rings in the deck (inboard, between the doors), the four cleats at the rails, the four tails' grips (the free
      // ends the player takes: aft of each cleat along the rail)
      rings: { portFore: [-5, -0.35], portAft: [-19, -0.35], stbdFore: [-5, 0.35], stbdAft: [-19, 0.35] },
      cleats: { portFore: [-5, -6.7], portAft: [-19, -6.7], stbdFore: [-5, 6.7], stbdAft: [-19, 6.7] },
      tails: { portFore: [-8, -6.1], portAft: [-22, -6.1], stbdFore: [-8, 6.1], stbdAft: [-22, 6.1] },
      rail: [-12, -7.1],            // where the port door goes over the side (the throw)
      nicanor: [-26, 0],            // he stands aft of the doors, facing forward
      // six sailors at work: [x, z, his work] — two at the doors' aft lashings ('lash'), two bailing over the rail ('bail'), one at the
      // port rudder's lashing in its housing ('steer': he keeps the turns tight, he does not steer), one hauling the brail hand over hand ('haul')
      sailors: [[-23, -5.4, 'lash'], [-23, 5.4, 'lash'], [4, -5.6, 'bail'], [7, 5.4, 'bail'], [-33.6, -3.9, 'steer'], [14, 1.2, 'haul']],
      hook: [-31, 6.2],             // the boat hook's rest by the starboard rail
      // the ship's rudder (המחשה, build 128 sea look 2): two broad-bladed quarter rudders, each on its stout post through a housing
      // on the quarter: the posts where they pass the housings (x, z); the cross tiller that joins the two tillers: its line across
      // the deck (x, from z, to z); the seventh sailor, the helmsman, who holds it with both hands (x, z: aft of the bar, to starboard
      // of the middle line so Nicanor stays in sight)
      steer: [[-33, -6.5], [-33, 6.5]],
      tiller: [-29.4, -4.3, 4.3],
      helm: [-30.25, 2.2],
      // (part 3, the play; המחשה) where a sailor stands to make each rope fast on its cleat (forward of it and inboard: never between the
      // play camera and a rope); the two lashers' own places in the play are the aft ones
      fast: { portFore: [-3.6, -6.4], portAft: [-14.5, -6.4], stbdFore: [-3.6, 6.4], stbdAft: [-14.5, 6.4] },
      // a ring pulled out of the deck: the next ring the rope is tied to (amot along x from the old one: aft for a fore ring, fore for an aft one)
      next: 1.6,
      // (part 3, the play) each tail's end coiled on the deck toward the player: the grip (x, z), two to port and two to starboard,
      // forward of the play camera and clear of every figure (the aft pair laid forward along the rail: aft of their cleats the deck
      // is under the frame's foot)
      coil: { portFore: [-7.5, -6.1], portAft: [-16.5, -6.1], stbdFore: [-7.5, 6.1], stbdAft: [-16.5, 6.1] },
      // the throw: the four sailors round the port door (two at its inboard edge, two at the rail) and where the door goes over the side
      lift: [[-15.5, -0.4], [-8.5, -0.4], [-19, -0.2], [-5, -0.2]],   // (B3: all four at its inboard edge: the rail side is the camera's)
      // (B6) the hold: the four sailors on the far side of the second door, by the starboard rail (never between the camera and the rings)
      help: [[-19.5, 6.5], [-14.5, 6.7], [-9.5, 6.7], [-4.5, 6.5]],
      // the hold: Nicanor down on the starboard door (his chest at its middle), the sailor who keeps the other ring for a mouse's
      // player (beside it, fore and inboard), and the empty place he stands before afterwards (by the port door's timbers)
      hold: [-12, 3.2], keeper: [-6.1, 4.5], sorry: [-12, 0.2],
    },
    // Akko (sea3): the ship moored port side to the quay, in the deck's frame then. The quay's edge (z) and top (y over the deck at the
    // mast), its stretch along x; the derrick's foot and its head over the water; the place the thrown door rises under the side; the
    // door's landing place on the quay
    // ── gal6 ── (all of the quay's places moved 3.2 amot inland: her side lay against the edge, and the door's ring rose where no one could see it)
    quay: { edge: -11.8, top: 0.6, x: [-70, 40], derrick: { foot: [-12, -16.7], head: [-12, -10.3, 27] }, bob: [-12, -10.3], land: [-12, -21.7],
      // (part 3) the hoisting rope's hauling end on the quay (where the derrick's crew and the player's thumb haul: x, z), the hook's rest
      // over the water before it is taken (x, z, y over the deck), the quay's width inland, the derrick's crew (x, z). (The derrick's
      // head was 16 over the deck in part 1; a leaf 20 long hung by its ring must clear the quay: 27.)
      haul: [-4.5, -16.8], hookRest: [-17.5, -10.5, 5], hookRest2: [-12, -14.6, 4.6] /* gal6: over the quay's edge, seen from aft */, w: 26, crew: [[-6.5, -17.8], [-3, -16.0], [-4.8, -19.4]],
      // (part 3, illustration) the windlass between the derrick's men (x, z), the bollards on the edge (x), the houses beyond the
      // harbour wall, where Akko's camera sees them past the quay's end ([x, z, width, depth, height])
      // (build 128 tuning T5, illustration) the quay hand by the edge, aft of the door's swing and clear of its landing place (x, z): he
      // reaches out his arms as the hung door swings toward the quay and drops them as it swings back
      reach: [-22, -13],
      windlass: [-4.8, -17.6], bollards: [-30, 12], houses: [[46, -14, 9, 7, 6], [50, -26, 7, 8, 8], [58, -38, 10, 6, 5], [30, -40, 8, 8, 7], [12, -42, 9, 7, 6]] },
    // (part 3) the opening picture: Alexandria's low shore astern as the ship leaves (המחשה: its x behind the stern, its length)
    coast: { x: -420, w: 1400, h: 7 },
    // the sea's cameras in the deck's frame ([eye], [aim]): the play camera behind and above Nicanor (the doors and four ropes in frame,
    // the horizon in the upper third); the lifted one, set for a swell over the bow (the whole ship and the next swell: the act turns it round the ship to face the
    // swell's heading); the look
    // sample's round (radius, height, aim)
    cam: { play: [[-41, 11, 0], [-3, 0, 0]], lift: [[-78, 42, 0], [6, 0, 0]], round: { R: 82, y: 34, t: [-8, 2, 0] },
      // (part 3, the play) the lifted view's top (u 0.45: the ship's whole length and the next swell's way, turned toward it), the
      // throw (the door over the rail and down), the hold (from starboard across the door: its two rings side by side), the empty
      // place, the opening picture (from ahead of her, looking aft: the shore she leaves behind her), Akko (from the quay, far aft of the
      // derrick, so its head, the hung door and its landing place are all in frame: the gap between her side and the quay where the door rises, the hook on the right, the hauling end on the left) and
      // its lifted view (the derrick, the door and the quay from above)
      // (the play's own deck shot: low and close over the two doors from aft, forward of the helmsman and the tiller (they are behind
      //  it), so the doors and their four ropes fill the frame; lifted, it rises and pulls back over the stern)
      deck: [[-28.6, 14, 0], [-12, 0, 0]],
      liftTop: { d: 56, el: 0.55, t: [-8, 0, 0] },
      // (B4) the lift inside the play zone, at u 0.45: distance and elevation over the aim, the aim, and how much of the way round toward
      // the next swell's side it turns (the rest past the play zone)
      liftPlay: { d: 28, el: 0.85, t: [-11, 0, 0], turn: 0.15 },
      // (the lift at u 0.2: risen and pulled back aft, the stern whole in the frame: its tiller, the helmsman, the quarter rudders)
      stern: [[-56, 19, 0], [-14, 0, 0]], throw: [[-5, 10, -23], [-12, 0, -9]] /* (B3: outboard of the port rail and above it, looking down at the water beside her side) */, hold: [[-12, 10.5, -3.6], [-12, 0.6, 3.4]],
      sorry: [[-27, 6.5, 7], [-12, 1, -3.4]], open: [[64, 22, 46], [-18, 4, 0]],
      akko: [[-52, 15, -38], [-12, 9, -13]], /* gal6: the hook's own close look, from aft along the gap between her side and the quay (from the quay the ring hid behind its edge) */ akkoHook: [[-31, 11, -11.2], [-12, 3.4, -10.6]], akkoLift: [[-42, 52, -52], [-12, 6, -12]] },
    // the cloud break (המחשה, build 128 sea look 2), in the sea's frame: where the bright patch of light first falls on the water
    // (far ahead, under the low sun) before it runs to the doors; the patch's radius; the torn hole's radius in the ceiling as seen
    // from the ship (radians, round the low sun)
    light: { from: [330, -150], r: 36, hole: 0.2 },
  },
};
const seaName = (k, r) => 'ים־' + heb(k + 1) + '־' + (r + 1);
function s06() {
  const E = [], C = S06, S = C.steps, R = C.ramp, W = C.wicket;
  const e3 = (id, kind, p, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y: p[2], extra }));
  e3('eastGate', 'gate', C.eastGate, 'לפני השער המזרחי של עזרת הנשים: כאן מחכים לדלתות', ILL);
  e3('ramp:foot', 'sledge', R.foot, 'רגל כבש העבודה: הדלת על המזחלת', ILL);
  e3('ramp:low', 'ramp', R.low, 'הקצה התחתון של כבש העבודה', ILL);
  e3('ramp:sill', 'sill', R.sill, 'סף שער ניקנור, ראש הכבש', 'מידות ב, ג');
  const yOn = (x) => R.low[2] + (R.sill[2] - R.low[2]) * (R.low[0] - x) / (R.low[0] - R.sill[0]);
  R.notch.forEach((x, i) => E.push(ent('ramp:notch' + (i + 1), 'notch', x, 0, `שקע עצירה ${i + 1}`, ILL, { y: +yOn(x).toFixed(4) })));
  R.rough.forEach(([a, b], i) => E.push(ent('ramp:rough' + (i + 1), 'rough', (a + b) / 2, 0, `קורה מחוספסת ${i + 1} בכבש`, ILL, { y: +yOn((a + b) / 2).toFixed(4) })));
  e3('capstan', 'capstan', C.capstan, 'הכננת, על רצפת העזרה', ILL);
  E.push(ent('steps:c', 'steps', S.c[0], S.c[1], 'מרכז חצי הגורן של חמש עשרה המעלות', 'מידות ב, ה'));
  S.ends.forEach(([x, z], i) => E.push(ent('steps:end' + 'NS'[i], 'end', x, z, `הקצה ה${i ? 'דרומי' : 'צפוני'} של המעלה התחתונה`, 'מידות ב, ה', { y: S.floor })));
  e3('steps:yard', 'yard', S.yard, 'מגרש האבנים של המעלות', ILL);
  e3('steps:table', 'table', S.table, 'שולחן התבניות', ILL);
  for (const i of [1, 8, 15]) {
    e3('steps:gap' + i, 'gap', S.gap[i], `רווח הסגירה במעלה ${i}`, ILL);
    e3('stand:ring' + i, 'stand', S.stand[i], `עמדת השחקן מול מעלה ${i}`, ILL);
  }
  e3('wicket:N', 'wicket', W.N, 'הפשפש הצפוני', 'מידות ב, ו');
  e3('wicket:S', 'wicket', W.S, 'הפשפש הדרומי', 'מידות ב, ו');
  e3('stand:wicketN', 'stand', W.standN, 'עמדת השחקן מאחורי הפשפש הצפוני', ILL);
  e3('stand:wicketS', 'stand', W.standS, 'עמדת השחקן מאחורי הפשפש הדרומי', ILL);
  e3('stand:wickets', 'stand', W.standBoth, 'עמדת השחקן מול שני הפשפשים', ILL);
  e3('stand:close', 'stand', C.close.stand, 'עמדת הדחיפה בתוך העזרה', ILL);
  e3('close:view', 'view', C.close.view, 'נקודת המבט לזריחה בעזרת הנשים', ILL);
  E.push(ent('gate:hingeN', 'hinge', C.gate.hinge.N[0], C.gate.hinge.N[1], 'ציר הכנף הצפונית של שער ניקנור', ILL, { y: C.gate.sill }));
  E.push(ent('gate:hingeS', 'hinge', C.gate.hinge.S[0], C.gate.hinge.S[1], 'ציר הכנף הדרומית של שער ניקנור', ILL, { y: C.gate.sill }));
  e3('levites:from', 'levites', C.levites.from, 'הלויים מחכים בעזרת הנשים לפני עלות השחר', ILL);
  e3('caravan:from', 'wagon', C.caravan.from, 'השיירה מעכו: העגלות עם הדלתות מחוץ לשער המזרחי', ILL);
  e3('caravan:to', 'wagon', C.caravan.to, 'העגלות עם הדלתות נכנסות בשער המזרחי', ILL);
  // the sea sheet's own entries: { id, kind, cell, k, r, km [east, south of the sheet's north-east corner, the cell's middle], label, src }
  const SEA = C.sea, km = SEA.sheet.km, SL = { alexandria: ['יציאה מאלכסנדריא (רואים ולא משחקים)', 'יומא לח ע"א'], storm: ['הסערה והנחשול', ILL], akko: ['נמלה של עכו', 'יומא לח ע"א'] };
  const seaE = Object.entries(SEA.places).map(([id, [k, r]]) => ({ id, kind: 'sea', cell: seaName(k, r), k, r, km: [-(k + 0.5) * km, (r + 0.5) * km], label: SL[id][0], src: SL[id][1] }));
  return { stage: 6, name: 'שער ניקנור וחמש עשרה המעלות', bounds: { x0: -20, x1: 200, z0: -30, z1: 30 }, ...C, sea: { ...SEA, entries: seaE }, entries: E };
}
/** a ring of the fifteen steps (i 1 … 15, 1 the lowest): its outer radius, its tread's middle radius, its base and its top (amot) */
export function ringOf(i) { const S = S06.steps, R = S.R1 - S.tread * (i - 1); return { i, R, mid: R - S.tread / 2, base: S.floor + S.rise * (i - 1), top: S.floor + S.rise * i }; }
/** a cell's name on the sea sheet (ים־<column>־<row>) */
export { seaName };
// ── /h128 ──

/* ───────── ── h129 ── stage 07's section (build 129, rule 65: the book first; docs/specs/build129-brief.md §1) ───────── */
/** stage 07, the chambers (world stage id 'lishka'). Every row of the brief's §1 checked against what the world draws (build 129):
 *  · the Gazit: temple.js box('ash', −100, 6, 58, −62, 28, 82) — one solid today; places.js GAZIT the same rectangle. Its room
 *    inside 1-amah walls, its floor at 16 (the Azarah's), the holy line on the mid-line of the Azarah's south wall (temple.js
 *    wall(−187, 67.5, 0, 73.5, 6, 44): z 67.5 … 73.5). That wall runs THROUGH both south chambers' rooms (6 … 44 high): the stage's
 *    temple.js block must cut it inside them (x −99 … −63 and x −146 … −132), as it must hollow the Gazit's solid;
 *  · the Gazit's east door (−63, 76) is in the chol half, over the Chel's terrace (6): the floor inside is 16, so outside that door
 *    there is a drop of 10 — it is read as the door of an inner stair (המחשה); the crowd stands inside it (−65, 76);
 *  · the Golah: x −147 … −131 is free between the Delek gate house (temple.js gate('S', −169, 64, −151, 78)) and Bechorot (−127 …
 *    −109); it crosses the south wall as the Gazit does (its south face z 74, half an amah beyond the wall's outer face). Its walls
 *    rise to 28 as the Gazit's (המחשה); its door to the Azarah in its north wall at x −139, where the channel goes out (המחשה, added:
 *    the stand looks north through it to the channel and the troughs). The Azarah's walkers (stages.js AZ_WP) use a corner point
 *    (−140, 58) on the room's north face and the aisle z 53 west of x −95, over the channel's line: the stage's world must move that
 *    point off the room and let the walkers step over the channel (it is a groove in the floor);
 *  · the three troughs at z 50 stand on the Azarah's floor 14 amot south of the House's south wall (avodah3d.js: the House z ±35.9
 *    west of the Ulam, x −176.9 … −91.2; the Ulam x −92 … −76.5): free;
 *  · the instruments chambers: temple.js wall(0, −26, 8, −14, 6, 32) and wall(0, 14, 8, 26, 6, 32), the two blocks by Nicanor; the
 *    Nikanor wall (x 0 … 6) runs inside them: their lower storey must be cut. The ground before their east faces (x 8) is the women's
 *    court at 6 (stages.js groundAt); the fifteen steps reach z ±13.5 only, the openings are at |z| 17 … 23: free;
 *  · Beit HaMoked: temple.js buildMoked — walls 1 amah round x −178 … −142, z −83 … −58, floor 16, the dome one half cylinder of
 *    radius 12.5 round the axis x (centre y 30.2, z −70.5), 36 long (x −178 … −142). Its rings, 3 deep, run from its EAST end (x −142)
 *    west, so ring 1 is x −145 … −142 (the brief's "x −142 … −139" lay outside the hall, east of its east wall); the deck's stand
 *    (−146, −70.5) stands just west of ring 1, under it, looking east and up;
 *  · the Levite who sleeps outside (the brief's (−160, −86, 6)): the Chel's terrace at 6 ends at z −83.5 (stages.js groundAt: from
 *    there its half-amah steps go down; z −86 is the step at 3.5). He lies along the north wall across the door to the Chel, on the
 *    half amah of terrace before it: (−160, −83.25, 6);
 *  · the hearth (−160, −70.5), the marble slab (−160.5 … −159.5, −76.5 … −75.5, its ring at (−160, −76)), the two doors and the six
 *    ledges are buildMoked's own numbers. */
const S07 = {
  floors: { azara: 16, nashim: 6, israel: 13.5 },
  gazit: {
    block: [-100, 58, -62, 82], in: [-99, 59, -63, 81], floor: 16, holy: 70.5, chol: [70.5, 81],
    // the opening straight row: the seven bench stones' centres (x) on z 79; a stone is 4 long, 1.5 deep, 1.2 high (המחשה)
    row0: { z: 79, xs: [-92.5, -88.5, -84.5, -80.5, -76.5, -72.5, -68.5], L: 4, D: 1.5, H: 1.2 },
    door: [-63, 76], crowd: [-65, 76], wait: [-81, 66], stand: [-81, 72, 16], face: 'S',
    // (build 129, part 2: the room's door from the Azarah in its north wall, the holy half — temple.js h129Gazit: x −83 … −79, 16 … 24;
    //  the judges and the kohen come in by it; המחשה)
    doorN: [-81, 58.5], doorNW: 4, doorNH: 8,
    // (closing round, F5: where the kohen stands while the film after a Gazit work looks at the court at work — the holy half's east part)
    filmKohen: [-69, 67.5],
  },
  golah: {
    room: [-147, 58, -131, 74], floor: 16, top: 28, wallT: 1,
    // its door to the Azarah in the north wall (x middle, z of the wall's middle; width; height over the floor) — added in build 129
    door: [-139, 58.5], doorW: 4, doorH: 8,
    // the well's mouth: its centre, the shaft's radius, the rim's height and thickness; the wheel over it: its centre, the axle over the
    // floor, along x; the wheel's radius (the two rope lines hang 0.9 either side of the shaft's axis, along z); the frame's posts (x off
    // the centre, either side)
    well: [-139, 65], shaftR: 2.5, rimH: 0.8, rimT: 0.6,
    wheel: { at: [-139, 65], axle: 5, along: 'x', R: 0.9, post: 3.2 },
    depth: [10, 20, 30],
    // the trough by the well, the channel's head; its size (x, z, the rim over the floor)
    head: [-139, 60], headSize: [2.2, 1.2, 0.8],
    // the channel in the floor: the main line, and the three spurs (x; from z, to z) into the troughs; its width
    channel: { main: [[-139, 60], [-139, 52], [-111, 52]], spurs: [[-139, 52, 50], [-125, 52, 50], [-111, 52, 50]], w: 0.5 },
    troughs: { A: [-139, 50], B: [-125, 50], C: [-111, 50] }, troughSize: [3, 1.6, 0.9],
    sluice: { A: [-139, 52], B: [-125, 52], C: [-111, 52] },
    stand: [-139, 69, 16], face: 'N',
    // (build 129, part 3) the plank laid over the well's mouth along the axle, between the two ropes (length, width, thickness), the two
    // crew men who haul standing on it either side of the ropes; where a flood's puddle lies beside its basin (offset from its centre);
    // where the kohen stands to wash his hands over the first trough's water (build 129 G11: on the court's pavement by its east end,
    // facing west over it; the trough's middle is what he faces) — all המחשה
    plank: { L: 5.9, w: 0.5, h: 0.14 }, crew: [[-140.35, 65], [-137.65, 65]], puddle: [1.9, -2.1], wash: [-136.9, 50],
  },
  vault: {
    // the small arches: the opening's middle in the block's east face (x 8); the arch from z, to z; floor, springing, the crown's
    // underside, top (the Israel court's level); the stones in the arch; the leg on rock (z, the south one)
    N: { at: [8, -20], z: [-23, -17], floor: 6, spring: 9.5, crown: 12.5, top: 13.5, stones: 7, block: [0, -26, 8, -14] },
    S: { at: [8, 20], z: [17, 23], floor: 6, spring: 9.5, crown: 12.5, top: 13.5, stones: 9, rock: 23, block: [0, 14, 8, 26] },
    standN: [3, -20, 6], standS: [3, 20, 6], face: 'E',
    // Beit HaMoked's great vault: the hall; the barrel's axis (east–west) at z, its springing and radius; the legs' walls (z from, to);
    // the rings: 3 deep, 12 from the east end x −142 westward; ring 1 x −145 … −142; 11 stones in a ring
    M: { hall: [-177, -82, -143, -59], floor: 16, axisZ: -70.5, spring: 30.2, R: 12.5, legs: [[-83, -82], [-59, -58]], east: -142, ringD: 3, rings: 12, stones: 11 },
    deck: { y: 29, stand: [-146, -70.5, 29], face: 'E' },
    // (closing round, F1–F2: the work's moment as it stands, "עשיתי את זה" (the brief): the centering carried out, the stones in the air.
    //  In a small chamber the Levite stands with his nevel in the low door (the arch's opening, beside its middle) and the kohen in the
    //  women's court beside the arch's jamb, never before it; the arch is the face of the upper storey's wall, which rises flush over
    //  it (temple.js nikanor:cut), so no man can stand on it there. On the great vault's ring a crew man stands on its crown (its
    //  extrados, the spring + R + 1); the kohen is out of that picture (from the hall's west end he could not stand whole in it))
    after: { N: { kohen: [9.9, -13.6], levi: [7.6, -18.6] }, S: { kohen: [11.2, 24.6], levi: [7.6, 18.6] }, M: { man: [-143.5, -65.9, 42.9] } },   // (closing round 2: the vault's man on the ring's south shoulder, 20° off the crown, clear of the north wall's band z −73.5 … −67.5: from the low after-eye the sky is behind him)
  },
  night: {
    hearth: [-160, -70.5, 16], slab: [-160, -76, 16], slabSize: 1,
    // the camera at each gate he locks: back from the gate's inner face into the court and up (amot), the torch beside the gateway
    // (round 2: the gate a quarter of the frame or more); the gateway's size from inside, as the Mishnah's gates (מידות ב, ג: twenty
    // high, ten wide); the gate houses' depth (temple.js gate(): 14, its outer face the entry's z); Nikanor's half depth and the Israel
    // court's floor; Beit HaMoked's door to the Chel from inside the hall (its wall 1 amah, the hall's floor 16; temple.js door('N', −83 …):
    // 6 wide inside, between the two north ledges)
    // (round 3) the whole gateway in the frame, its top not cut: the lens (degrees), the share of the frame's height the gateway's height
    // takes (back from its face as far as that needs), the aim's height on the gateway (share of its height), the eye over the aim, the
    // torch's light (the full-size gates; a smaller gateway less) and the torch's height
    gateCam: { fov: 60, fill: 1.5, mid: 0.55, up: 1.5, lamp: 18, torch: 6.5 },
    // (closing round, F3: a gate whose foot a built thing hides from that eye gets its own: back from the gate's face, the eye over the
    //  aim. The gate of the spark: the eight dwarf pillars with their cedar beam north of the altar (temple.js, Middot 3:5: z −60.4 …
    //  −59.6, the beam's top 20.5) stand 3.5 amot before its inner face across its whole width — from 12 back and 17 over the aim (55° down; the director keeps an eye
    //  35 from its aim back along the same line — main.js minDistance — and from either the line to the gateway's foot passes over the beam)
    gateEye: { 'gate:nitzotz': { back: 12, up: 17 } },
    // (round 3) the מדורה: long logs (3–4 amot) crosswise in three layers (offsets across each layer), their radius; the ring of hearth
    // stones; the coals between; the flames (how many, within what radius of the middle, their heights)
    fire: { layers: [[-0.85, 0, 0.85], [-0.85, 0, 0.85], [-0.45, 0.45]], len: [3.1, 3.9], r: 0.2, ringN: 13, ringR: 2.4, embers: 40, flames: 24, flameR: 1.25, flameH: [0.8, 2.5] },
    // (round 3) who sleeps where: the elders on ledges 3–6 (the two by the Azarah's door, the two in the hall's arms; none by the door to
    // the Chel, the gate he locks); the young on the floor round the fire, their feet to it ([angle in half-turns from east toward the
    // south, the feet's distance from the hearth's middle]); the kohen kneels at the slab's south-west corner, toward
    // the fire (whole in the hall's frame, off the fire's line and off the sleep picture's line)
    elderOn: [2, 3, 4, 5], youngAt: [[0, 3.1], [0.2, 3.1], [0.4, 3.1], [0.6, 3.1], [0.8, 3.1], [1, 3.1]], kneel: [-1.4, 1.4],
    // (round 3) the door the Levite sleeps outside: temple.js door('N', −83, −160, 10, 6, 24): its width and height, its leaves set out
    // from its face
    leviDoor: { w: 10, h: 18, out: 0.6 },
    fireLight: { dist: 34, decay: 1.6 }, moon: { at: [-60, 120, 70], aim: [-80, 16, 0] },
    gateIn: { w: 10, h: 20, depth: 14, nikHalf: 7, mokedWall: 1, mokedW: 6, mokedH: 8 },
    door: { azara: [-160, -58], chel: [-160, -83] },
    // buildMoked's six stone ledges (x0, z0, x1, z1; from the floor 16 to 17)
    ledges: [[-166, -82, -163.2, -80.4], [-156.8, -82, -154, -80.4], [-166, -60.6, -163.2, -59], [-156.8, -60.6, -154, -59], [-177, -72.5, -175.4, -68.5], [-144.6, -72.5, -143, -68.5]],
    ledgeY: 17,
    levi: [-160, -83.25, 6],
    // (closing round 2) where he sits: on that half amah, his back to the wall east of the door (the door 10 wide on x −160: its jamb at
    // −155), clear of the lamp before the door; the landing's flat ends at z −83.5, he takes −83 … −83.5
    leviSeat: [-153.6, -83.2, 6],
  },
  // what stands round the Golah in the built world, as the look sample draws it (the numbers are the world's own): the Azarah's south
  // wall (temple.js wall(−187, 67.5, 0, 73.5, 6, 44)), the Delek and Bechorot gate houses (temple.js gate('S', …, 6, 50)), the House's
  // south face west of the Ulam and the Ulam (avodah3d.js: z ±35.9 for x −176.9 … −91.2; x −92 … −76.5, z ±50.9), the Chel's terrace (6)
  around: {
    southWall: { z: [67.5, 73.5], y: [6, 44] },
    gateHouses: [[-169, 64, -151, 78], [-127, 64, -109, 78]], gateTop: 50,
    house: { x: [-176.9, -91.2], z: 35.9, top: 116 }, ulam: [-92, -50.9, -76.5, 50.9],
    chel: 6,
  },
  // (part 2) the right thumb's look (world/look.js, rule 66): the walls of the rooms the acts play in, as [x0, z0, x1, z1, bottom, top]
  // with the walls' thickness — the Gazit (temple.js's walls to the cornice), the two instruments chambers, Beit HaMoked's hall — so a
  // lifted camera rises over them instead of looking at their outside
  lookRooms: { T: 1, rooms: [[-100, 58, -62, 82, 6, 28.4], [0, -26, 8, -14, 6, 32], [0, 14, 8, 26, 6, 32], [-178, -83, -142, -58, 6, 30.25]] },
  // the stage's cameras ([eye], [aim]). Part 1: the Golah's play view behind the kohen at the stand and its lifted view; the water
  // look sample's keyframes [[eye], [aim], at s]. (The other stations' cameras join in part 2.)
  cam: {
    // (part 2) the stage's opening: from high over the Mount, down to the two south chambers, then Beit HaMoked's hall open to the sky
    // (closing round 2: four cuts, each one built thing of this stage whole, from high outside (a probe at 32° showed the instruments
    //  chambers and the Golah cut at the frame's edges: the lens 44°)
    //  the House: the instruments chambers by Nicanor, the Gazit, the Golah's well house (steep, over the Azarah's south wall), Beit
    //  HaMoked from the north)
    open: [[[70.2, 103.2, 54.1], [4, 19, 0]], [[-52.8, 112.6, 2.3], [-81, 28, 70]], [[-125.9, 84.2, 73.9], [-139, 22, 66]], [[-127.9, 108.7, -124], [-160, 23, -70.5]]], openFov: 44,
    // (part 2) the Gazit's play view: from high over the north wall, down on the chol half (the roof is not on yet); its lens (degrees)
    gazit: GOVA1 ? [[-81, 39, 54], [-81, 16.5, 78.4]] : [[-81, 44, 59], [-81, 16, 75.5]], gazitFov: GOVA1 ? 34 : 40,
    // (the rows: nearly overhead, the holy half's strip by the line in the frame where the mats wait; from so high a kneeling student
    //  covers only his own place, never the bench behind him)
    gazitRows: GOVA1 ? [[-81, 42, 54.5], [-81, 16.5, 77.2]] : [[-81, 50, 64], [-81, 16, 74.5]],
    // (part 2) the instruments chambers from inside, at the stand, looking east at the arch against the day (a wide lens: the room is 6
    // deep); Beit HaMoked's great vault from the hall west of ring 1, at the deck's height
    vaultN: [[1.4, 9.6, -20], [8, 10.2, -20]], vaultS: [[1.4, 9.6, 20], [8, 10.2, 20]], vaultFov: 64,
    // (closing round 2: the great vault's ring is the subject — from the hall's west end at the deck's height, the whole ring and both
    //  masons on the deck in the frame. The Azarah's north wall runs east from the ring's own east face (temple.js wall(−142, −73.5,
    //  0, −67.5, 6, 44)): from any eye inside the hall its end stands behind the ring's middle; from here its top is level with the crown)
    vaultM: [[-174, 29.5, -70.5], [-143.5, 31, -70.5]], vaultMFov: 60,
    // (part 2) the night: the slab over the fire from the nave (the fire lights it); the hall with the fire and the sleepers, from
    // the nave's south end (x −166 … −154: the four chambers' partitions stand east and west of it, up to 27)
    night: [[-159, 22.5, -65.5], [-160, 16.3, -76]], nightFov: 50, nightHall: [[-160, 23, -81], [-160, 16.5, -67]],
    // (round 2) the slab close: from 2.5 south of it and 1.6 over the floor, the slab a quarter of the frame and its ring for two thumbs,
    // the two ledges by the north wall with their elders, the young kohanim on the floor beyond it; its lens. The Levite outside, from
    // the Chel's terrace before the hall's north door
    // (round 3: from the north of the slab looking south, so the gate he locks in the hall's north wall has no sleepers at its foot: over
    // the slab the kohen kneeling beyond it, the fire and the young round it, the elders on the ledges by the Azarah's door)
    nightSlab: [[-160, 17.7, -78.6], [-160, 16.2, -74.6]], nightSlabFov: 52,
    // (closing round 2: back and a little east, so the Levite seated east of the door (leviSeat) is whole in the frame's left part and
    //  the shut door with its lamp in the middle)
    nightLevi: [[-156.5, 11, -95], [-159.5, 7.5, -84]],
    // (round 3) where he sleeps on the slab: from the south-east, the fire beside the camera lighting him
    // (closing round: from (−153.8, 19.6, −71.8) the frame's edge cut the young sleeper east of the fire, the one west of it and the
    //  elder on the west ledge, and the figures gate took them out and reported them. From the north, between the two north ledges and
    //  low, as the slab's own picture: he lies on the slab in the front, the fire and the young round it beyond, the elders on their
    //  ledges — every sleeper whole in the frame at 960×600 and 1600×900, and at the hall's own look lifted a third (night.js lookFn))
    nightSleep: [[-160, 18.5, -81], [-160, 16.4, -75.5]], nightSleepFov: 58,
    // the night's last three pictures (round 3): from the hall's floor at its west end looking east and up — the fire in the lower
    // third with the sleepers round it, the barrel over it; low over the first trough along the channel — the water, the other
    // troughs behind, the Azarah's wall and the House beyond; inside the Gazit at eye height from its north side — the round bench whole
    // (round 4: the trough picture from five amot up and west of the first trough, so all three troughs lie in the frame's lower half)
    end: [[[-174.5, 25, -70.5], [-140.5, 23.8, -70.5]], [[-150, 21, 56], [-118, 16.4, 49]], [[-80.5, 19.6, 61.2], [-80.5, 16.8, 79]]],
    // (round 3) each picture's lens: the hall's barrel whole over the fire; along the troughs; the round bench whole
    endFov: [74, 60, 64],
    // ── h129 round 4 ── the stage's last picture, held under the frontier card: the court and the chambers from high — never the
    // Gazit's inside with its roof on, nor the follow camera against a wall ── /h129 ──
    // (round 5: far and high from the south over the Gazit and the Golah, the House in the middle, Beit HaMoked at the far north-west:
    //  the whole court of this stage in the world's 32° lens around the card at 960×600)
    after: [[-150, 210, 230], [-125, 16, 0]],
    // ── h129 round 4 ── each work's picture after it (the director's pull-back): a small arch from the women's court through its opening
    // (the chamber is under the Israel court: from above it is stone); the great vault and the night from the hall's floor ── /h129 ──
    done: { night: [[-159, 22.5, -65.5], [-160, 16.3, -76]] },
    // ── h129 closing round ── (F1, F2, F4) each work's composed picture, [eye, aim, lens]: the moment as it stands is played in it
    // (vault.js finish: a cut, the bot's still '<id>-stands') and the film after the work opens on the same picture (a cut, no swing
    // through the hero). A small arch three-quarter from the women's court on the side of the Levites' steps (beyond the arch the lepers'
    // chamber's wall stands at z ∓27.5: no eye there), the eye outside the steps' half circle (radius 13.5 round (10, 0)), the arch
    // whole and large in the middle, the kohen whole in the left third; the great vault's ring from the hall's west end over the four
    // chambers' partitions (27.6), the ring whole and the man on its crown against the sky (behind the ring's middle the Azarah's north
    // wall's end, temple.js wall(−142, −73.5, 0, −67.5, 6, 44), stands on the vault's axis: it is the court's wall, not a stray); the
    // Gazit three-quarter from high over its north-west corner (over the north wall's top, 28.4): the bench, the rows, the scribes and
    // the kohen in the holy half in the left third ── /h129 ──
    stands: { vaultN: [[24, 11, -8], [9.5, 9.8, -18.6], 32], vaultS: [[24, 11, 8], [9.5, 9.8, 19], 32], vaultM: [[-174, 22, -70.5], [-143.5, 35.5, -70.5], 60], gazit: [[-100, 40, 52], [-80, 17, 73], 44] },
    golah: [[-139, 21.6, 73.2], [-139, 15.4, 61]],
    // (build 129, part 3, G5: the play in the built world, its walls whole) the shaft from the kohen's stand, as the water look's first
    // frame (cam.look[0]): the eye over the stand, tilted down into the well — the wheel at the top, the rope down to the bucket; the eye
    // comes in over the mouth (to `mouth` amot of the axis at the rim for each amah below) as the bucket is deeper; the aim on the axis
    // (x off aim[0]) between the bucket and the axle (aim[1] of the way up), never deeper than aim[2] under the floor
    // (closing round 2: the eye on the well's own x, south of the mouth — the two haulers on the plank (x ∓1.35) at the picture's two
    //  sides, the mouth, the ropes and the bucket between them clear; from x −141.2 the west hauler stood over the mouth)
    golahShaft: { eye: [-139, 26, 68.2], mouth: 1.9, aim: [0, 0.25, 9.5] },
    // the pour: high by the room's south wall, west of the wheel's plane, looking north and down under the frame's cap and through the
    // door: the bucket at the rim, the trough by the well, the channel out by the door, trough A beyond it in the court
    golahPour: [[-140.8, 31, 69.2], [-139.3, 16, 57.5]],
    // (the sharing: from the north over the troughs in use, as close as they all fit the frame's width (margin m amot each side, at
    //  least dmin), el degrees down; the aim on their row at z, y over the floor); the moment (G11): the kohen standing at the first
    //  trough's east end, from the north-north-west at his chest's height, three-quarter from his side — his arms out over the trough,
    //  the whole figure, the trough's water beside him; the film after a work (G13, G15): the Golah as it stands, in two pictures
    //  cut one after the other — the court from the north-west at a three-quarter height (about 33° down): the three troughs in a row
    //  with their water, the channel along them and out of the chamber's door; then from high over the court north of the chamber (its
    //  walls are 12 amot: only from this steep can the eye see over them) the wheel and the well's mouth, the channel, the troughs below
    golahShare: { el: 52, dmin: 8.5, m: 0.8, z: 50.6, y: 0.2 }, golahWash: [[-141.5, 18.8, 42.1], [-138.1, 17.8, 50]],
    golahFilm: [[[-157, 37, 42], [-127, 16, 53]], [[-126, 70, 44], [-127, 16, 58]]],
    golahFov: 50,
    // the one golden light over the Golah: light B (main.js TIMES.dusk: its colour #FFBA6E, low from the west), its elevation and
    // azimuth in degrees (the world's convention, main.js setTime: from +x toward +z): low and golden, from the west a little to the
    // north, so it runs along the court between the House and the south wall and over the cut-down west wall into the room (illustration)
    sun: { el: 24, az: 186 },
    // the look sample's camera: down the shaft from the lit (west) side, the pour from the side, over the cut-down north wall, up the
    // channel from the east toward the coming water, the basin from the east with the sun's glint on it
    look: [
      [[-141.2, 26, 67.6], [-138.9, 6.5, 64.7], 0],
      [[-141.5, 25.6, 67.8], [-138.9, 8.4, 64.6], 3.5],
      [[-143.2, 23.6, 67.4], [-139, 14.4, 64.4], 6.8],
      [[-142.2, 22, 57.2], [-139, 18, 61], 8.6],
      [[-141.8, 21.4, 57.3], [-139, 17.5, 60.4], 11.2],
      [[-134.8, 20.5, 54.6], [-134, 15.8, 52.1], 12.9],
      [[-122.4, 18.4, 52.7], [-129.5, 15.8, 52], 14.4],
      [[-120.6, 17.6, 50.6], [-125.2, 15.3, 50], 16.4],
      [[-120.9, 17.5, 50.2], [-125.3, 15.3, 49.9], 20],
    ],
  },
};
function s07(s04) {
  const E = [], C = S07, G = C.gazit, W = C.golah, V = C.vault, N = C.night;
  const e3 = (id, kind, p, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y: p[2], extra }));
  const mid = (r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  // the Gazit
  e3('gazit', 'chamber', [...mid(G.block), G.floor], 'לשכת הגזית', 'מידות ה, ד');
  e3('gazit:holy', 'line', [(G.in[0] + G.in[2]) / 2, G.holy, G.floor], 'קו הקודש בלשכת הגזית (מקומו המחשה)', 'יומא כה ע"א');
  G.row0.xs.forEach((x, i) => e3('gazit:stone' + (i + 1), 'bench', [x, G.row0.z, G.floor], `אבן ספסל ${i + 1} בשורת הפתיחה`, ILL));
  e3('gazit:door', 'door', [...G.door, G.floor], 'הפתח בקיר המזרחי של הגזית', ILL);
  e3('gazit:doorN', 'door', [...G.doorN, G.floor], 'הפתח מן העזרה אל לשכת הגזית', ILL);
  e3('gazit:crowd', 'crowd', [...G.crowd, G.floor], 'הקהל בפתח', ILL);
  e3('gazit:wait', 'stand', [...G.wait, G.floor], 'הדיינים מחכים עומדים, בחצי הקודש', ILL);
  e3('stand:gazit', 'stand', G.stand, 'עמדת השחקן בגזית', ILL);
  // the Golah
  e3('golah', 'chamber', [...mid(W.room), W.floor], 'לשכת הגולה (מקומה המחשה)', 'מידות ה, ד');
  e3('golah:well', 'well', [...W.well, W.floor], 'פי הבור', 'מידות ה, ד');
  e3('golah:wheel', 'wheel', [...W.wheel.at, W.floor + W.wheel.axle], 'הגלגל שעל הבור (צורתו המחשה)', 'מידות ה, ד');
  e3('golah:door', 'door', [...W.door, W.floor], 'הפתח מלשכת הגולה אל העזרה', ILL);
  e3('golah:head', 'trough', [...W.head, W.floor], 'השוקת שליד הבור, ראש התעלה', ILL);
  e3('golah:bend', 'channel', [...W.channel.main[1], W.floor], 'התעלה פונה מזרחה', ILL);
  e3('golah:end', 'channel', [...W.channel.main[2], W.floor], 'סוף התעלה', ILL);
  for (const k of ['A', 'B', 'C']) {
    e3('golah:trough' + k, 'trough', [...W.troughs[k], W.floor], `שוקת ${k === 'A' ? 'א' : k === 'B' ? 'ב' : 'ג'} בעזרה`, ILL);
    e3('golah:sluice' + k, 'sluice', [...W.sluice[k], W.floor], `אבן הסכר של שוקת ${k === 'A' ? 'א' : k === 'B' ? 'ב' : 'ג'}`, ILL);
  }
  e3('stand:golah', 'stand', W.stand, 'עמדת השחקן בגולה', ILL);
  W.crew.forEach((p, i) => e3('golah:crew' + (i + 1), 'crew', [...p, W.floor + W.rimH + W.plank.h], `מושך בחבל ${i + 1}, על הקרש שעל פי הבור`, ILL));
  e3('golah:wash', 'kohen', [...W.wash, W.floor], 'הכהן נוטל ידיו מן השוקת הראשונה', ILL);
  // the vault
  e3('vault:N', 'arch', [...V.N.at, V.N.floor], 'הקשת של לשכת כלי השיר הצפונית (מידותיה המחשה)', 'מידות ב, ו');
  e3('vault:S', 'arch', [...V.S.at, V.S.floor], 'הקשת של לשכת כלי השיר הדרומית (מידותיה המחשה)', 'מידות ב, ו');
  e3('stand:vaultN', 'stand', V.standN, 'עמדת השחקן בלשכת כלי השיר הצפונית', ILL);
  e3('stand:vaultS', 'stand', V.standS, 'עמדת השחקן בלשכת כלי השיר הדרומית', ILL);
  e3('vault:M', 'vault', [(V.M.hall[0] + V.M.hall[2]) / 2, V.M.axisZ, V.M.spring], 'הקמרון הגדול של בית המוקד ("כיפה", בעולם קמרון חבית: המחשה)', 'מידות א, ח');
  e3('vault:ring1', 'ring', [V.M.east - V.M.ringD / 2, V.M.axisZ, V.M.spring], 'הטבעת הראשונה של הקמרון', ILL);
  e3('stand:vaultM', 'stand', V.deck.stand, 'עמדת השחקן על במת הפיגום', ILL);
  // the night
  e3('night:hearth', 'hearth', N.hearth, 'המדורה בבית המוקד', 'שבת א, יא');
  e3('night:slab', 'slab', N.slab, 'טבלת השיש, אמה על אמה, והטבעת', 'מידות א, ט');
  e3('night:doorAzara', 'door', [...N.door.azara, C.floors.azara], 'הפתח מבית המוקד אל העזרה', 'מידות א, ז');
  e3('night:doorChel', 'door', [...N.door.chel, C.floors.azara], 'הפתח מבית המוקד אל החיל', 'מידות א, ז');
  N.ledges.forEach((b, i) => e3('night:ledge' + (i + 1), 'ledge', [...mid(b), N.ledgeY], `רובד אבן ${i + 1}`, 'מידות א, ח'));
  e3('night:levi', 'levi', N.levi, 'בן לוי ישן לו מבחוץ', 'מידות א, ט');
  // the gates that lock at night: stage 04's own entries (never retyped here)
  const gates = s04.entries.filter((e) => e.kind === 'gate').map((e) => e.id);
  // (round 2) where each gate is locked from inside: its gateway's inner face (middle, at the floor), the way into the court, its size —
  // read from stage 04's entries: the gate houses of the north and south walls 14 deep (their entry the outer face), Nikanor's from its
  // middle, Beit HaMoked's own door to the Chel (its entry stands in the hall)
  const GI = N.gateIn, locks = {};
  for (const e of s04.entries.filter((q) => q.kind === 'gate')) {
    if (e.id === 'nikanor') locks[e.id] = { at: [e.x - GI.nikHalf, C.floors.israel, e.z], n: [-1, 0], w: GI.w, h: GI.h };
    else if (e.id === 'gate:moked') locks[e.id] = { at: [N.door.chel[0], C.floors.azara, N.door.chel[1] + GI.mokedWall], n: [0, 1], w: GI.mokedW, h: GI.mokedH };
    else { const s = e.z < 0 ? 1 : -1; locks[e.id] = { at: [e.x, C.floors.azara, e.z + s * GI.depth], n: [0, s], w: GI.w, h: GI.h }; }
  }
  return { stage: 7, name: 'הלשכות', bounds: { x0: -185, x1: 30, z0: -90, z1: 90 }, ...C, night: { ...N, gates, locks }, entries: E };
}
// ── /h129 ──

/* ───────── ── h131 ── stage 08's section (build 131, rule 65: the book first; docs/specs/shlav-08-he.md "טבלת הכתובות") ───────── */
/** stage 08, the altar's foundation (world stage id 'yesod'). Every row of the spec's table checked against what the world draws:
 *  · the altar (temple.js 'The Altar'): x −54 … −22, z −19.5 … 12.5 on the Azarah's floor 16 — as the spec;
 *  · the yesod as the world builds it (temple.js S('yesod') and stages.js groundAt's `yes`): the whole north (x −54 … −22, z −19.5 …
 *    −18.5), the whole west (x −54 … −53, z −18.5 … 12.5), ONE MORE AMAH into the south beyond the west strip (x −53 … −52, z 11.5 …
 *    12.5) and one more into the east beyond the north strip (x −23 … −22, z −18.5 … −17.5), and the first course under the body (x −53
 *    … −23, z −18.5 … 11.5). The spec read "אוכל בדרום/במזרח אמה" as the corner cells of the strips themselves; the built world reads
 *    it as one amah past them. The world decides (the spec: "אם העולם הבנוי אומר אחרת, הוא קובע"), so: the east timber starts at z
 *    −17.5 (spec −18.5) and the south timber at x −52 (spec −53); each is 30 / 29 long (spec 31). The south timber takes the south-east
 *    corner cell (x −23 … −22, z 11.5 … 12.5) and the east one butts on it there: the joint the player fixes is that cell's middle
 *    (−22.5, 12), as the spec;
 *  · the two holes (מידות ג, ב): the world draws them at (−53.55, 12) and (−52.5, 12) (places.js LIBATION_BOWLS.holes, shown with the
 *    altar's body, set 'guf'): the reeds stand there (spec (−53.7, 12), (−53.3, 12)); both on the yesod (the west strip's last cell
 *    and the south amah), clear of the south timber;
 *  · north of the altar the slaughter place's floor rings (temple.js 'North of the altar': x −47, −41, −35, −29; z −29.5 … −49.5 every
 *    4): the spec's fire (−30, −32) stood on the rings at (−29, −29.5) and (−29, −33.5); it moves to the open square between them
 *    (−32, −31.5); the pile from the pit (−46, −32) likewise to (−44, −31.5). Between the altar's north face and the first ring row
 *    (z −19.5 … −29.5) the floor is free: the stands and the witness are there;
 *  · the Ulam's twelve steps begin at x −55 (temple.js xr[0]): one amah west of the frame's west face. The frame's west timber lies
 *    against the altar's edge (x −54.5 … −54); a man at a west corner stands on the first tread (y 16.5) — the frame coder places them;
 *  · the south stand (−48, 17): west of the kevesh (x −46 … −30, set 'guf', not built yet) and east of the ring slab (−54.3, 14.2): free.
 *  The pit at Beit Kerem has its own small sheet (4 × 4 cells of 25, its middle the pit's middle) set on the one world grid: its middle
 *  is written ONCE here (pit.origin) and every place of the sheet is local to it (lx east, lz south). */
const S08 = {
  floor: 16, top: 17,
  altar: [-54, -19.5, -22, 12.5], mid: [-38, -3.5],
  // the yesod as the world builds it ([x0, z0, x1, z1]) — מידות ג, א; רמב"ם בית הבחירה ב, י
  yesod: { N: [-54, -19.5, -22, -18.5], W: [-54, -18.5, -53, 12.5], S1: [-53, 11.5, -52, 12.5], E1: [-23, -18.5, -22, -17.5], body: [-53, -18.5, -23, 11.5] },
  // the witness's four stakes at the frame's corners (illustration of רמב"ם ב, א–ד)
  stakes: { NW: [-54, -19.5], NE: [-22, -19.5], SE: [-22, 12.5], SW: [-54, 12.5] },
  // the frame (רש"י זבחים נד ע"א: "דפוס מרובע עשוי מארבע קרשים, וכל אחת ארוכה ל"ב"): four timbers of 32 round the altar's edge, their
  // thickness (המחשה) outside it, an amah high (16 … 17)
  frame: { L: 32, T: 0.5, y0: 16, y1: 17 },
  // the two timbers that keep the place with no yesod empty (רמב"ם ב, טז: "גוף של עץ או אבן"; their length המחשה, see above)
  wood: { E: [-23, -17.5, -22, 11.5], S: [-52, 11.5, -22, 12.5], joint: [-22.5, 12] },
  reeds: [[-53.55, 12], [-52.5, 12]],
  // the player's three sections (המחשה). Each is the approved pour sample's segment as it is — 12 × 8 amot inside its boards
  // (samples/yetzika/sim.js: its grid and its tuning are kept, so the section takes its size; the spec's 10 × 10.5 / 11 × 10 were
  // illustration) — set where the spec puts it: 1 in the north's middle, its near board the frame's north timber; 2 south of it, in
  // the middle; 3 in the south-west corner, its near board the frame's south timber, with the south amah (z 11.5 … 12.5) inside it: the
  // two reeds in its west end (x −54 … −52) and the south timber along the rest (x −52 … −42). `near`: the side of the near board, where
  // the cauldron's crew stand and the spout comes over (N: the player north of it, facing south; S: south of it, facing north)
  sections: { 1: [-44, -19.5, -32, -11.5], 2: [-44, -11.5, -32, -3.5], 3: [-54, 4.5, -42, 12.5] },
  near: { 1: 'N', 2: 'N', 3: 'S' },
  fire: [-32, -31.5], pile: [-44, -31.5],
  // (b131 look round, המחשה) the pour's work places in each section's own frame (lx across, lz toward the near board; pourlv.js toWorld):
  // the hearth with the next cauldron left of the near board (the approved sample's place), the stones' heap right of it, where two
  // pairs of porters take each stone and carry it in
  pourAt: { hearth: [-8.6, 5.6], heap: [7.9, 0.3] },
  // ── h131 frame ── the frame's three works and the finale (all המחשה): level 1 the joined frame as the crew set it down — its shift
  // [dx, dz] and turn (degrees) from the stakes; level 2 the four loose beams as the crew laid them inside the place — each its middle
  // and its turn (0 along x, 90 along z); level 3 the frame pegged at three corners, the one pegged off its stake turned about NW;
  // the diagonal beam's rest north of the frame ([x0, z0, x1, z1]); the frame men's place out from each corner (amot along the
  // diagonal); the finale: the lime trough, the water jar's place on the yesod (the kohen pours there), the pile of the pulled timbers
  // and the frame's boards (east of the altar, on the kevesh's free ground)
  work: {
    frame1: { shift: [7, -2], turn: -12 },
    frame2: { N: [[-37, -14.5], 4], E: [[-27, -3], 95], S: [[-38, 7.5], -3], W: [[-48.5, -2.5], 86] },
    frame3: { pegs: ['NW', 'NE', 'SW'], wrong: 'NE', turn: 4.5 },
    diag: [-54, -25.5, -22, -25.5], men: 2.2,
    lime: [-49, 15.2], jar: [-42, 13.6], water: [-43, 9.5], logs: [-12, 18],
    // the works' cameras ([eye], [aim]; b131 look round: close and low, the men a fifth of the frame where they work): the frame's whole
    // (the diagonal's beat) low and oblique from the south-east (the court's rings on the north far behind it, not underfoot); the finale: its opening behind the crew taking the frame down, the kohen
    // at the left; the south timber pulled east and the east one pulled south, each seen from the side (the east one from the west: the
    // court's stairs far behind, not across the foreground); the cloth
    // (eye = where it works + whiteOff); the white when the crew finishes; the jar and the south-west corner's two holes; the rise over
    // the whole white yesod from the south-east (its empty south and east strips nearest)
    cam: { frame: [[-26, 28, 40], [-38, 16, -2]], down: [[-36, 23, 31], [-40, 16.6, 11]], pullS: [[-16, 22.5, 30], [-24, 16.5, 11]], pullE: [[-40, 22.5, 17], [-24, 16.5, 14]],
      whiteOff: [0, 7.5, 9], white: [[-38, 34, 34], [-38, 16.5, -2]], water: [[-58, 23, 26], [-47, 17, 10.5]], rise: [[-14, 38, 32], [-37, 16.5, -1]], riseMen: [[-32, 15], [-46, 15], [-19.5, 6]], riseKohen: [-19.5, -2],
      // (the box north of the altar where the court's slaughter rings lie on the floor: out of the finale's pictures while it runs)
      rings: [-52, -50, -24, -30] },
  },
  // ── /h131 frame ──
  stand: { frame: [-38, -27, 'S'], witness: [-38, -22, 'N'], pour: [-38, -24, 'S'], south: [-48, 17, 'N'], pit: [-48, -27, 'N'] },
  // the stage's cameras on the Mount ([eye], [aim]): the opening from high down to the altar's site (rule 3); the site from the frame's
  // stand; the end: high over the altar's middle, the whole Azarah round it
  cam: {
    // (b131 look round: no bird's-eye — a short low oblique beat over the court onto the altar's place, then close and low behind the
    //  men at the north stand, the place of the yesod before them in the day's light)
    open: [[[-4, 37, -60], [-38, 16, -6]], [[-29, 21.5, -37], [-38, 16.4, -17]]],
    site: [[-38, 40, -46], [-38, 16, -6]],
    end: [[-10, 44, 38], [-38, 16.5, -3.5]],   // (b131 look round: farther — the white yesod whole under the card)   // (b131 fix round 1: the end card on the white yesod, near and lit — not the dim top view of the Mount)
  },
  // ── the pit at Beit Kerem (מידות ג, ד: "ממקום שחופרין למטה מהבתולה"): the sheet on the one world grid ──
  pit: {
    // the pit's middle in the world (amot: x east, z south, the Mount's origin): Ein Kerem — "זיהוי מוצע, לא ודאי" (the owner,
    // 17.11). Exactly the spec's centre (shlav-08-he.md, "הכתובת העולמית של אמצע הבור": about −13,900, +2,200 — about 7 km west and
    // 1 km south of the Mount); the sheet is derived from it. Not yet checked against OpenStreetMap (no map service reachable here).
    origin: { x: -13900, z: 2200, y: 0, place: 'עין כרם', status: 'זיהוי מוצע, לא ודאי' },
    sheet: { name: 'גיליון הבקעה', n: 4, cell: 25 },
    // the pit: its middle, diameter, depth, the dark top layer's depth (below it the virgin soil)
    hole: { at: [0, 0], d: 16, depth: 4, dark: 2 },
    stones: { 1: [[-3, -2]], 2: [[3, -1]], 3: [[-1.3, 3], [0, 3.5], [1.3, 3]] },
    cradle: [-10, 4], rejects: [12, 6], stand: [0, 9, 'N'],
    // (build 131, the pit lane: the work round the pit, המחשה) the places beside the cradle where the stones raised whole wait (one per
    // stone of a level); the four carriers' places on the rim round the cradle (they hoist with ropes, and carry the cradle by its
    // poles); the two diggers' places in the pit (they throw the scraped earth onto the spoil on the north rim); the road the carriers
    // take toward the Mount (round the pit's south and on east-north-east, where the valley opens)
    row: [[-10.6, 7.8], [-13.4, 6.4], [-13.4, 1.8]],
    carriers: [[-8.7, 0.3], [-8.7, 7.7], [-11.3, 0.3], [-11.3, 7.7]],   // (3.7 either side of the cradle: from the hoist's eye due east the stone's way runs between them)
    diggers: [[-4.5, -5], [5.5, -4.2]],
    road: [[-10, 4], [-8, 12.5], [4, 14], [22, 10], [48, 0]],
    // the ground round the pit (המחשה): the valley's floor patch drawn round the sheet — its radius, the flat floor's radius round the
    // pit, how far out the hillsides rise and how high (the valley lies about 140 m under the Mount: the hills round it rise that much)
    ground: { R: 3000, flat: 60, rise: 1400, top: 260 },
    // the opening view: facing the Mount on the horizon (it lies east-north-east: 13,900 east and 2,200 north) — (build 131, the pit
    // lane: composed from the south-west of the pit, so the pit and its crew stand in the lower half, the valley opens beyond them toward
    // the north-east where its hills are lowest, and their skyline and the sky are clear of the top bar) [eye, aim], [lx, y, lz]
    // (look round 131: from the east rim, a little above it, down and west across the pit — the kohen whole on its floor before the far
    //  wall, the cradle and its crew on the far rim, the hills only a band at the top; the rejects' shot keeps the look toward the Mount)
    cam: { open: [[9, 5.5, 4.5], [-6, -2.4, 0]], play: [[0, 11, 21], [0, -1, 0]] },   // (b131 fix round 1: the opening nearer and lower, from behind the kohen: the pit, the kohen and the crew fill the frame, the hills behind)
  },
};
const pitName = (k, r) => 'כרם־' + heb(k + 1) + '־' + (r + 1);
/** a place of the pit's sheet (lx east, lz south of the pit's middle) in the world, and its sheet cell */
export function pitWorld(lx, lz) { const O = S08.pit.origin; return { x: O.x + lx, z: O.z + lz, y: O.y }; }
export function pitCell(lx, lz) { const c = S08.pit.sheet.cell, h = (S08.pit.sheet.n * c) / 2; const k = Math.floor((h - lx) / c), r = Math.floor((lz + h) / c); return { k, r, name: pitName(k, r) }; }
function s08() {
  const E = [], C = S08, mid = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], y = C.floor;
  const e2 = (id, kind, p, label, src, more) => E.push(ent(id, kind, p[0], p[1], label, src, { y, ...(more || {}) }));
  e2('altar', 'altar', C.mid, 'תחום המזבח, 32 על 32', 'רמב"ם בית הבחירה ב, ז');
  const SIDE = { NW: 'הצפונית מערבית', NE: 'הצפונית מזרחית', SE: 'הדרומית מזרחית', SW: 'הדרומית מערבית' };
  for (const [k, p] of Object.entries(C.stakes)) e2('stake:' + k, 'stake', p, `יתד העד בפינה ${SIDE[k]}`, 'רמב"ם ב, א–ד (היתד המחשה)');
  const A = C.altar, t = C.frame.T / 2;
  e2('frame:N', 'beam', [(A[0] + A[2]) / 2, A[1] - t], 'קורת המסגרת הצפונית, 32', 'רש"י זבחים נד ע"א');
  e2('frame:S', 'beam', [(A[0] + A[2]) / 2, A[3] + t], 'קורת המסגרת הדרומית, 32', 'רש"י זבחים נד ע"א');
  e2('frame:W', 'beam', [A[0] - t, (A[1] + A[3]) / 2], 'קורת המסגרת המערבית, 32', 'רש"י זבחים נד ע"א');
  e2('frame:E', 'beam', [A[2] + t, (A[1] + A[3]) / 2], 'קורת המסגרת המזרחית, 32', 'רש"י זבחים נד ע"א');
  const YL = { N: ['היסוד בצפון, כל הצפון', 'רמב"ם ב, י'], W: ['היסוד במערב, כל המערב', 'רמב"ם ב, י'], S1: ['היסוד אוכל בדרום אמה אחת', 'רמב"ם ב, י; מידות ג, א'], E1: ['היסוד אוכל במזרח אמה אחת', 'רמב"ם ב, י; מידות ג, א'], body: ['האזור שנוצק תחת גוף המזבח', 'זבחים נד ע"א'] };
  for (const [k, b] of Object.entries(C.yesod)) e2('yesod:' + k, 'yesod', mid(b), YL[k][0], YL[k][1]);
  e2('wood:E', 'timber', mid(C.wood.E), 'קורת העץ המזרחית (שם אין יסוד)', 'רמב"ם ב, טז (אורכה המחשה)');
  e2('wood:S', 'timber', mid(C.wood.S), 'קורת העץ הדרומית (שם אין יסוד)', 'רמב"ם ב, טז (אורכה המחשה)');
  e2('wood:joint', 'joint', C.wood.joint, 'המפגש של שתי הקורות בקרן הדרומית מזרחית', ILL);
  C.reeds.forEach((p, i) => e2('reed' + (i + 1), 'reed', p, `הקנה ${i ? 'השני' : 'הראשון'}: כאן יישאר נקב`, 'מידות ג, ב (המקום המדויק המחשה)'));
  for (const k of ['1', '2', '3']) e2('section' + k, 'section', mid(C.sections[k]), `מקטע היציקה של רמה ${k}` + (k === '3' ? ', עם הקנים וקורת העץ הדרומית' : ''), ILL, { extra: { near: C.near[k] } });
  e2('fire', 'hearth', C.fire, 'האש והקדרה', ILL);
  e2('pile', 'pile', C.pile, 'ערימת האבנים מהבור', ILL);
  // ── h131 frame ── ── /h131 frame ──
  const W8 = C.work;
  e2('diag', 'beam', mid(W8.diag), 'קורת האלכסון, מונחת עד שהמסגרת רבועה', ILL);
  e2('lime', 'trough', W8.lime, 'ערבת הסיד והמפה (הליבון במפה, לא בכף ברזל)', 'מידות ג, ד (בזמן הבנייה המחשה)');
  e2('jar', 'jar', W8.jar, 'כד המים בסיום', ILL);
  e2('water', 'pour', W8.water, 'כאן נשפכים המים על היסוד', ILL);
  e2('logs', 'pile', W8.logs, 'ערימת קורות העץ שנשלפו', ILL);
  const SL = { frame: 'עמדת השחקן במלבן', witness: 'עמדת העד', pour: 'עמדת השחקן ביציקה, רמות 1 ו-2', south: 'עמדת השחקן ביציקה, רמה 3 ובסיום', pit: 'כאן יוצאים אל הבור בבית כרם (קפיצת מצלמה)' };
  for (const [k, p] of Object.entries(C.stand)) e2('stand:' + k, 'stand', p, SL[k], ILL, { extra: { face: p[2] } });
  // the pit's sheet: its own entries { id, kind, lx, lz (on the sheet), x, z (in the world), cell (the sheet's), label, src }
  const P = C.pit, pe = [];
  const pp = (id, kind, [lx, lz], label, src) => { const w = pitWorld(lx, lz); pe.push({ id, kind, lx, lz, x: w.x, z: w.z, cell: pitCell(lx, lz).name, label, src }); };
  pp('pit', 'pit', P.hole.at, `הבור: קוטר ${P.hole.d}, עומק ${P.hole.depth}, שכבה כהה עד ${P.hole.dark} ומתחתיה הבתולה`, 'מידות ג, ד (המידות המחשה)');
  pp('stone1', 'stone', P.stones[1][0], 'אבן רמה 1, כמעט גלויה', ILL);
  pp('stone2', 'stone', P.stones[2][0], 'אבן רמה 2, באלכסון', ILL);
  P.stones[3].forEach((p, i) => pp('stone3.' + (i + 1), 'stone', p, `אבן ${i + 1} מהשלוש של רמה 3, נשענות זו על זו`, ILL));
  pp('cradle', 'cradle', P.cradle, 'עריסת העץ: כאן בדיקת הציפורן', 'חולין יח ע"א (העריסה המחשה)');
  pp('rejects', 'heap', P.rejects, 'ערימת הפסולות, נשארת לתמיד', ILL);
  pp('stand', 'stand', P.stand, 'עמדת השחקן בבור', ILL);
  return { stage: 8, name: 'יסוד המזבח', bounds: { x0: -60, x1: 0, z0: -40, z1: 25 }, ...C, pit: { ...P, entries: pe }, entries: E };
}
export { pitName };
// ── /h131 ──

/* ───────── ── h132 ── stage 09 "הסובב וחוט הסיקרא" (build 132; spec docs/specs/shlav-09-he.md, "המקום בעולם: טבלת הכתובות").
 * Every exact place is DERIVED from BOOK.s08 (the altar's point, the yesod's strips, the pour's edge), never typed again: the block is
 * the poured body of stage 08 (S08.yesod.body: x −53 … −23, z −18.5 … 11.5) raised from the yesod's top (S08.top, 17) by five amot
 * (Zevachim 54a; Rambam 2:7: thirty tefachim) to 22; the line six tefachim (one amah) under its top, at 21 (Middot 3:1; Rambam 2:8–9);
 * the shoulder rods start at the yesod's outer corners (S08.altar) and slide in to the block's corners. What the spec marks "המחשה" is
 * typed here as the spec has it (the book is the one place a place is typed).
 * Read against the built world (lead's check, build 132 phase 0; see the report):
 *  · the spurs: the spec's table types E as x −23 … −22, z −19.5 … −18.5 and S as x −54 … −53, z 11.5 … 12.5 (the strips' own corner
 *    cells); the built world (BOOK.s08.yesod.E1 / S1, temple.js) has them one amah past those: E z −18.5 … −17.5, S x −53 … −52. The
 *    spec says "נקראת מתוך BOOK.s08": read from there (the world decides);
 *  · the Ulam's lowest tread is x −56 … −55 at y 16.5 (temple.js xr[0]): the west brace's foot is on it; between the yesod's west edge
 *    (−54) and that tread lies one amah of floor (y 16), where the west walk runs (path:W, x −54.3);
 *  · south and east of the block the pour's edge is the block's face, and past it the strip with no yesod (stage 08's two timbers,
 *    pulled in its finale): floor at 16, one amah under the walls' foot (17) — the sills (S08.wood.E / S) are the proposed footing.
 * Units: amot; T is two tefachim (1/3 amah). Nothing random (rule 56). */
const TEF = 1 / 6;
function s09() {
  const C = S08, B = C.yesod.body, y0 = C.top, H = 5, y1 = y0 + H, T = 2 * TEF, lineY = y1 - 6 * TEF, side = B[2] - B[0];
  const mid = [(B[0] + B[2]) / 2, (B[1] + B[3]) / 2];
  const r3 = (v) => Math.round(v * 1000) / 1000;
  // the block's corners [x, z] and its four faces (each face's own line, as the walk meets it)
  const corner = { NE: [B[2], B[1]], SE: [B[2], B[3]], SW: [B[0], B[3]], NW: [B[0], B[1]] };
  // the form's walls: their foot is the outer face (spec "רגל הדופן (הפאה החיצונית)"), T out from the block's face, along the block's side
  const wall = {
    E: { x: r3(B[2] + T), z0: B[1], z1: B[3], socket: true }, W: { x: r3(B[0] - T), z0: B[1], z1: B[3], socket: true },
    N: { z: r3(B[1] - T), x0: B[0], x1: B[2], tongue: true }, S: { z: r3(B[3] + T), x0: B[0], x1: B[2], tongue: true },
  };
  // lying: each wall tipped about the foot edge it turns on — the three outer ones outward about their outer foot (half their height,
  // 2.5, out from it), the west one inward about its inner foot (the block's face, −53) onto the yesod's top: (−50.5, −3.5)
  const lie = { N: [mid[0], r3(wall.N.z - H / 2)], S: [mid[0], r3(wall.S.z + H / 2)], E: [r3(wall.E.x + H / 2), mid[1]], W: [r3(B[0] + H / 2), mid[1]] };
  // the shoulder rods: from the yesod's outer corner (the frame's corner of stage 08: S08.altar) diagonally in to the block's corner
  const A = C.altar;
  const rod = { NW: { from: [A[0], A[1]], to: corner.NW }, NE: { from: [A[2], A[1]], to: corner.NE }, SW: { from: [A[0], A[3]], to: corner.SW } };
  // work 2's zones: the four corners' middles a quarter of the side in, and the middle
  const q = side / 4;
  const zone = { NE: [B[2] - q, B[1] + q], NW: [B[0] + q, B[1] + q], SE: [B[2] - q, B[3] - q], SW: [B[0] + q, B[3] - q], C: mid };
  const gauge = { N: [mid[0], wall.N.z], S: [mid[0], wall.S.z], E: [wall.E.x, mid[1]], W: [wall.W.x, mid[1]] };
  // work 4: the walk from the south-east corner (Mishnah Zevachim 5:3): east (north along it), north (west), west (south), south (east)
  const ORDER = ['E', 'N', 'W', 'S'];
  const run = { E: { from: corner.SE, to: corner.NE }, N: { from: corner.NE, to: corner.NW }, W: { from: corner.NW, to: corner.SW }, S: { from: corner.SW, to: corner.SE } };
  const along = (k, d) => { const R = run[k], L = Math.hypot(R.to[0] - R.from[0], R.to[1] - R.from[1]); return [r3(R.from[0] + ((R.to[0] - R.from[0]) * d) / L), r3(R.from[1] + ((R.to[1] - R.from[1]) * d) / L)]; };
  const SEG = 6, segL = side / SEG;   // (six segments of 5 on every wall; the dots on their bounds: five a wall, the north's every second)
  const dots = {}; for (const k of ORDER) dots[k] = [1, 2, 3, 4, 5].map((i) => along(k, i * segL));
  const sparse = { N: [2, 4] };   // (the north wall: only after the second and the fourth segment)
  // the west wall's flaw slots (spec, work 4, "הפגמים שעוברים לקיר המערבי"), amot from the NW corner where the walk begins that wall
  const SLOT = { tornA: 2.5, bulge: [5, 7, 9, 11], nest: [14, 16, 18, 20], patch: 24, tornB: 27.8, rough: side / 2 };
  const slot = (d) => along('W', d);
  const S09 = {
    T, tef: TEF, H, floor: C.floor, base: y0, top: y1, lineY, side, mid,
    block: [...B], corner, spur: { E: [...C.yesod.E1], S: [...C.yesod.S1] },
    perimeter: 4 * side, order: ORDER, run, seg: { n: SEG, L: segL, corner: 1 },
    wall, lie, rod, stakeY: y0,
    // (the sills: the proposed footing of the south and east walls over the strip with no yesod — stage 08's timbers, as the book has them)
    sill: { E: [...C.wood.E], S: [...C.wood.S] },
    flag: [-14, -24],
    zone, gauge, gaugeY: y1,
    ramp: { foot: [mid[0], -43], footY: C.floor, head: [mid[0], wall.N.z], headY: y1, w: 6 },
    sleds: [[mid[0], -23], [mid[0], -29], [mid[0], -35]],
    oxen: { from: [-13, -46], to: [mid[0], -46] },   // (phase 1 decision 4: from x −13, west of the Duchan's steps — the spec's −8 is on them)
    brace: { N: [-47, -22], S: [mid[0], 15], E: [-19.5, mid[1]], W: [-55.5, mid[1]], wY: C.floor + 0.5 },   // (phase 1 decision 3: W on the middle of the Ulam's lowest step)
    belt: { ...gauge }, beltY: y0 + 2.5,
    wedge: [...corner.SE], wedgeY: y0 + 2.5,
    pile: [-12, -26],
    // (phase 1 decision 3) after work 3 the west wall, lowered off the Ulam's steps, lies flat beside the timber pile: its middle, along x
    // (its length the wall's own, 30 and its two socket housings), 2 amot west of the pile and 4 north of it
    wallRest: { W: [r3(-12 - 2 - (side + 2 * T) / 2), -26 - 4], along: 'x' },
    sikra: {
      rod: [-21.0, 13.5], rodY: C.floor, stakes: corner, stakeY: lineY, start: corner.SE, dots, sparse, bowl: [-21.3, 6.5], bowlY: C.floor,
      pathW: { x: -54.3, z0: B[1], z1: B[3] },
      slots: { tornA: slot(SLOT.tornA), bulge: SLOT.bulge.map(slot), nest: SLOT.nest.map(slot), patch: slot(SLOT.patch), tornB: slot(SLOT.tornB) },
      slotD: SLOT, rough: slot(SLOT.rough),
      // (lane B, build 132) the helper's wooden ladder at each corner while the stake is driven: its foot on the ground, its head leaned on
      // one face beside the corner (not on the diagonal, where the figure gate would hide the helper before the rod); he stands 2 amot up
      ladder: { NE: { foot: [-25.4, -20.7], head: [-25.4, 21.65, -18.62] }, SE: { foot: [-20.8, 8.7], head: [-22.88, 21.65, 8.7] },
        SW: { foot: [-49.6, 13.7], head: [-49.6, 21.65, 11.62] }, NW: { foot: [-49.6, -20.7], head: [-49.6, 21.65, -18.62] } },
    },
    stand: { w1: [-16, -25], w2: [-34, -46], w3: [-16, 18], w4: [-21.8, 11.5] }, standY4: C.floor,
    // (build 132, review R8) what stays at each work's station, one more for each of its levels done (the save's done list): the form's
    // wedges, the fill's baskets, the strip's belts, the line's bowls; beside the station, off the block's side, the lying walls, the
    // ramp, the oxen's lane and the pile
    keep: { form: [-13, -21.5], fill: [-29, -40], strip: [-19, 21], sikra: [-16, 6] },
    // (build 132, review P9) where the kohen stands when the opening ends: on the court east of the block, facing its middle, 15 amot
    // and more from every station — the follow camera behind him sees the block and the court, not a board or a wall up close
    start: [-7, -3.5],
    // the cameras ([eye x, y, z], [aim x, y, z]); the end: a round over the middle
    cam: {
      w1: [[-8, 34, -36], [mid[0], 18, mid[1]]], w2: [[mid[0] + 1, 47, 35], [mid[0] + 1, 17, -17]],   // (work 2, build 132 round 5 — spec line 92 "מבט מלמעלה באלכסון … על הרמפה יש תמיד שלוש מזחלות גלויות, ושוורים מושכים אותן": from the south, 30° down, the whole block near, the ramp and its three sleds over its far edge, the oxen and their two drivers whole beyond; a man on the fill about a seventh of the frame's height more than before. Before: the block's top two thirds of the frame's width, the ramp's head and its sleds at the right edge, the oxen and their drivers wholly out)
      // (review P4) the fill's closing film: low from the south-east, the block's south and east faces and its filled top together (from
      // the work's own high shot the full form read as a brown top alone)
      w2after: [[-16, 36, 41.5], [mid[0], 20.5, mid[1]]],
      w3: [[-10, 30, 26], [mid[0], 19.5, mid[1]]],
      // (review P9, round 8) the opening's last picture: behind the kohen where he stands (stand:start), east of him and above, the block
      //  ahead of him — the follow camera takes him from here whole (from cam:w1 its ease had him under the frame's foot)
      start: [[8, 40, -2], [-16.3, 18, -3.5]], startFov: 50,   // (its lens wider than the walk's 32°: him whole at the foot and the block's near edge at the head)
      w4measure: [[-6, 32, 28], [mid[0], lineY, mid[1]]], w4: [[-12, 22.5, 17], [B[2], lineY, 9]],
      // (lane B, build 132) the measuring shot at each corner: the aim 2 amot in from the corner, 1.5 under the line; the west corners
      // seen from the north and the south (the Ulam's steps are west of the block); SE's eye is w4measure's
      w4corner: { SE: [[-6, 32, 28], [-25, 19.5, 9.5]], NE: [[-14, 27.5, -31.5], [-22.5, 19.4, -18.5]], NW: [[-62, 32, -33], [-51, 19.5, -19.5]], SW: [[-62, 32, 26], [-51, 19.5, 12.5]] },   // (round 8: the west corners from over the Ulam's lowest steps, north-west and south-west — from due north and south the helper on his ladder stood between the eye and the corner, and the figure gate took him out)
      end: { c: mid, R: 40, y: 50 },
      // (build 132, the ending's peak) low at the south-east, 12 out from the corner on each axis, 4 over the court, its lens 45°: the
      // east and south faces fill the frame's width with the whole line on them, the block in the lower half and the court's air above
      // it for the fireworks; the aim on the same diagonal 1.5 out from the corner, so the camera's guard (cam28: the line from the look
      // point to the eye kept clear of the altar's mass) does not lift it over the top; the camera then rises into the round (end)
      peak: [[corner.SE[0] + 12, 20, corner.SE[1] + 12], [corner.SE[0] + 1.5, 22.5, corner.SE[1] + 1.5]], peakFov: 45,
    },
    // the Ulam's lowest tread as the world builds it (temple.js xr[0]: x −56 … −55, top 16.5): the west brace leans on it
    step1: { x0: -56, x1: -55, y: C.floor + 0.5 },
  };
  const E = [];
  const e3 = (id, kind, p, y, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y, extra }));
  const SIDE = { NE: 'הצפונית מזרחית', SE: 'הדרומית מזרחית', SW: 'הדרומית מערבית', NW: 'הצפונית מערבית' };
  const RU = { N: 'הצפונית', S: 'הדרומית', E: 'המזרחית', W: 'המערבית' };
  const mb = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  e3('yesod:spur:E', 'yesod', mb(C.yesod.E1), C.floor, 'שלוחת היסוד במזרח ("אוכל במזרח אמה אחת"), מתוך BOOK.s08', 'רמב"ם ב, י');
  e3('yesod:spur:S', 'yesod', mb(C.yesod.S1), C.floor, 'שלוחת היסוד בדרום ("אוכל בדרום אמה אחת"), מתוך BOOK.s08', 'רמב"ם ב, י');
  e3('block', 'mass', mid, y0, `הגוש, ${side} על ${side}, מ-${y0} עד ${y1}`, 'זבחים נד ע"א; רמב"ם ב, ז');
  for (const k of ['NE', 'SE', 'SW', 'NW']) e3('block:' + k, 'corner', corner[k], y0, `פינת הגוש ${SIDE[k]}`, 'זבחים נד ע"א');
  e3('sikra', 'line', mid, lineY, `חוט הסיקרא סביב ארבע הפאות, היקף ${4 * side}`, 'מידות ג, א; רמב"ם ב, ט');
  for (const k of ['E', 'W', 'N', 'S']) {
    const w = wall[k], p = w.x != null ? [w.x, mid[1]] : [mid[0], w.z];
    e3('form:wall:' + k, 'wall', p, y0, `רגל הדופן ${RU[k]} (הפאה החיצונית), ${w.socket ? 'עם שקעים' : 'עם לשונות'}`, ILL);
  }
  for (const k of ['N', 'S', 'E']) e3('form:lie:' + k, 'lie', lie[k], C.floor, `מרכז הדופן ${RU[k]} כשהיא שוכבת בחוץ`, ILL);
  e3('form:lie:W', 'lie', lie.W, y0, 'מרכז הדופן המערבית, שוכבת על ראש היסוד כלפי פנים', ILL);
  for (const k of ['NW', 'NE', 'SW']) e3('form:rod:' + k, 'shoulder', rod[k].to, y0, `מוט הכתף בפינה ${SIDE[k]}: מתחיל בפינה החיצונית של היסוד ונגרר באלכסון פנימה עד כאן`, ILL, { from: rod[k].from });   // (the entry where it stops — the spec's cell is the block's corner's; `from` where it starts)
  for (const k of ['NE', 'SE', 'SW', 'NW']) e3('form:stake:' + k, 'stake', corner[k], y0, `יתד התבנית בפינה ${SIDE[k]}` + (k === 'SE' ? ', על קו היציקה של שלב 08' : ''), ILL);
  e3('form:flag', 'flag', S09.flag, C.floor, 'הדגל של משב הרוח (רמה ג)', ILL);
  for (const k of ['NE', 'NW', 'SE', 'SW', 'C']) e3('fill:zone:' + k, 'zone', zone[k], y0, k === 'C' ? 'מרכז האזור האמצעי' : `מרכז אזור הפינה ${SIDE[k]}`, ILL);
  for (const k of ['N', 'S', 'E', 'W']) e3('fill:gauge:' + k, 'gauge', gauge[k], y1, `לשון המד באמצע הדופן ${RU[k]}`, ILL);
  e3('ramp', 'ramp', S09.ramp.foot, C.floor, `הרמפה מצפון: רגלה כאן, ראשה בדופן הצפונית ב-y ${y1}, רוחב ${S09.ramp.w}`, ILL, { head: S09.ramp.head });
  S09.sleds.forEach((p, i) => e3('ramp:sled' + (i + 1), 'sledge', p, C.floor, `מזחלת ${i + 1} בתור`, ILL));
  e3('oxen', 'lane', S09.oxen.from, C.floor, 'דרך השוורים אל רגל הרמפה, ממזרח', ILL, { to: S09.oxen.to });
  for (const k of ['N', 'S', 'E']) e3('strip:brace:' + k, 'brace', S09.brace[k], C.floor, `רגל התומכה ${RU[k]} על הקרקע`, ILL);
  e3('strip:brace:W', 'brace', S09.brace.W, S09.brace.wY, 'התומכה המערבית: קצרה ותלולה, רגלה על המעלה התחתונה של האולם', ILL);
  for (const k of ['N', 'S', 'E', 'W']) e3('strip:belt:' + k, 'belt', S09.belt[k], S09.beltY, `קורת החגורה ${RU[k]}, על הפאה החיצונית`, ILL);
  e3('strip:wedge', 'wedge', S09.wedge, S09.wedgeY, 'הטריז (רמה ג), בין דופן דרום לשקע של מזרח', ILL);
  e3('strip:pile', 'heap', S09.pile, C.floor, 'ערימת העץ', ILL);
  e3('strip:wallW', 'lie', S09.wallRest.W, C.floor, 'הדופן המערבית אחרי השליפה: הורדה מהמעלות ושוכבת ליד ערימת העץ', ILL);
  // (phase 1 decision 2) the sills under the south and east walls: stage 08's timbers, laid by the crew in work 1's prepare, carried to
  // the pile at the end of work 3
  for (const k of ['E', 'S']) e3('form:sill:' + k, 'sill', mb(S09.sill[k]), C.floor, `הסף ${RU[k]}: קורת העץ של שלב 08 תחת הדופן, מעל הרצועה שבלי יסוד`, ILL);
  const K9 = S09.sikra;
  e3('sikra:rod', 'measure', K9.rod, K9.rodY, 'המוט עם ששת החריצים, מקום ההתחלה', ILL);
  for (const k of ['NE', 'SE', 'SW', 'NW']) e3('sikra:stake:' + k, 'linestake', corner[k], lineY, `יתד הקו בפינה ${SIDE[k]}`, 'רמב"ם ב, ט');
  e3('sikra:start', 'start', K9.start, lineY, 'נקודת ההתחלה והסגירה, בקרן הדרומית מזרחית', 'משנה זבחים ה, ג');
  for (const k of ORDER) dots[k].forEach((p, i) => e3(`sikra:dot:${k}${i + 1}`, 'dot', p, lineY, `נקודת פחם ${i + 1} בקיר ${RU[k]}` + (sparse[k] && !sparse[k].includes(i + 1) ? ' (לא מסומנת: הקיר הדליל)' : ''), ILL, { d: (i + 1) * segL, wall: k }));
  e3('sikra:bowl', 'bowl', K9.bowl, K9.bowlY, 'העוזר והקערה, מקום ההתחלה', ILL);
  e3('sikra:path:W', 'path', [K9.pathW.x, mid[1]], C.floor, 'דרך העובד במערב, ברווח שבין הגוש למעלות', ILL, { z0: K9.pathW.z0, z1: K9.pathW.z1 });
  const SL9 = [['tornA', K9.slots.tornA, 'פינה קרועה ראשונה'], ...K9.slots.bulge.map((p, i) => ['bulge' + (i + 1), p, `סימן לוח מתנפח ${i + 1}`]),
    ...K9.slots.nest.map((p, i) => ['nest' + (i + 1), p, `"קן" ${i + 1}`]), ['patch', K9.slots.patch, 'כתם קרוע'], ['tornB', K9.slots.tornB, 'פינה קרועה שנייה']];
  for (const [k, p, lab] of SL9) e3('sikra:west:' + k, 'flawslot', p, lineY, `מקום הפגם בקיר המערבי: ${lab}`, ILL);
  e3('sikra:rough', 'roughpatch', K9.rough, lineY, 'המשטח המחוספס הקבוע, במרכז הקיר המערבי', ILL);
  for (const k of ['NE', 'SE', 'SW', 'NW']) e3('sikra:ladder:' + k, 'ladder', K9.ladder[k].foot, C.floor, `הסולם של העוזר בפינה ${SIDE[k]}: רגלו כאן, ראשו נשען על הפאה ליד הפינה`, ILL, { head: K9.ladder[k].head });
  const ST = { w1: 'התחנה של עבודה 1', w2: 'התחנה של עבודה 2, ליד רגל הרמפה', w3: 'התחנה של עבודה 3', w4: 'העובד בתחילת הקו' };
  for (const k of ['w1', 'w2', 'w3', 'w4']) e3('stand:' + k, 'stand', S09.stand[k], C.floor, ST[k], ILL);
  const KP = { form: 'ערמת הטריזים בתחנה של עבודה 1: ערמה לכל רמה שנגמרה', fill: 'סלי האבנים בתחנה של עבודה 2: סל לכל רמה שנגמרה',
    strip: 'קורות החגורה המסודרות בתחנה של עבודה 3: שכבה לכל רמה שנגמרה', sikra: 'קערות הסיקרא בתחנה של עבודה 4: קערה לכל רמה שנגמרה' };
  for (const k of ['form', 'fill', 'strip', 'sikra']) e3('keep:' + k, 'keep', S09.keep[k], C.floor, KP[k], ILL);
  e3('stand:start', 'stand', S09.start, C.floor, 'הכהן בסוף הפתיחה: ממזרח לגוש, פניו אל אמצעו', ILL);
  return { stage: 9, name: 'הסובב וחוט הסיקרא', bounds: { x0: -62, x1: -4, z0: -50, z1: 22 }, ...S09, entries: E };
}
// ── /h132 ──

/* ───────── ── h133 ── stage 10 "גוף המזבח והכבש" (build 133; spec docs/specs/shlav-10-he.md, "המקום בעולם: טבלת הכתובות").
 * Every exact place is DERIVED from BOOK.s09's block (x −53 … −23, z −18.5 … 11.5, y 17 … 22), never typed again: the upper block one
 * amah in from every face of it (Zevachim 54a: the frame of 28 after the frame of 30; Middot 3:1), 3 amot high (Bartenura on Middot
 * 3:1); the kevesh in the middle of the south side (Rashi Zevachim 64a by Wikimikdash: NOT checked), 16 wide, its foot 30 amot south of
 * the yesod's south edge on the ground and its head two amot "פורח" over the empty strip and the sovev's step, one slope 9 on 32
 * (Zevachim 63a and Rashi). What the spec marks "המחשה" is typed here as the spec has it (the book is the one place a place is typed).
 * Read against the built world (build 133 phase 0): the yesod has only its SW spur in the south (BOOK.s08.yesod.S1: x −53 … −52,
 * z 11.5 … 12.5, top 17) — the spec's table puts the spur at x −54 … −53; the built world decides: the small kevesh to the yesod ends
 * on S1 (its tip x −53 … −52, the lane's middle x −52.5). Units: amot (x east, z south, y up). Nothing random (rule 56). */
function s10(S9) {
  const B = S9.block, y0 = S9.top, H = 3, y1 = y0 + H, F = S9.floor, mid = S9.mid.slice();
  const r4 = (v) => Math.round(v * 10000) / 10000;
  const upper = [B[0] + 1, B[1] + 1, B[2] - 1, B[3] - 1];   // (−52, −17.5, −24, 10.5)
  const fire = [upper[0] + 2, upper[1] + 2, upper[2] - 2, upper[3] - 2];   // (the horns' amah and the priests' walk: 24 × 24)
  const GAP = 0.01;   // (the gap in the world, every one of the three: "אויר מעט" / "מלא נימא"; under a tenth of a tefach, 1/60 amah — המחשה)
  const TEF = 1 / 6;
  // the kevesh: x −46 … −30, foot z 42.5 at the floor, head at the upper block's south face (z 10.5) plus the gap
  const R = { x0: mid[0] - 8, x1: mid[0] + 8, foot: upper[3] + 32, footY: F, head: upper[3], headY: y1, ground: B[3] + 1, len: 32, rise: H + (y0 - F) };
  const rampY = (z) => r4(F + (R.rise / R.len) * (R.foot - z));   // (9 over 32, one slope, the head "פורח" too)
  const slabs = [1, 2, 3, 4, 5, 6].map((i) => { const z1 = R.foot - (i - 1) * 5, z0 = z1 - 5; return { i, z0, z1, y0: rampY(z1), y1: rampY(z0) }; });   // (z0 the north = upper edge: the stop line)
  const head = { x0: R.x0, x1: R.x1, z0: R.head + GAP, z1: R.ground, wait: [17, 15] };
  const rabuva = { x: R.x0, z0: 29.5, z1: 30.5, y0: 17.5, y1: 18.5 };
  // the small kevesh to the sovev: east of the kevesh, 2 wide, from the floor at the kevesh's foot up to the sovev's step (y 22) at the
  // block's south face (z 11.5) plus the gap, in the strip with no yesod (Rashi Zevachim 62b: "לסובב, במזרח הכבש")
  const KS = { x0: R.x1, x1: R.x1 + 2, z0: B[3] + GAP, z1: R.foot, y: (z) => r4(F + ((y0 - F) * (R.foot - z)) / (R.foot - B[3])) };
  // the small kevesh to the yesod: west of the kevesh (Rashi: "ליסוד, במערבו, ומתחיל רחוק מן המזבח"), three lanes, 2 wide (its tip 1):
  // north along the kevesh's west side, west along z 13.5 … 15.5, north onto the SW spur's south face (BOOK.s08 S1) plus the gap;
  // its height by the distance s along the middle line, y = 16 + s / L (L the whole middle line: the tip at the spur's top, 17)
  const S1 = S9.spur.S, spurTop = S9.base;   // (x −53 … −52, z 11.5 … 12.5; its top is the yesod's, 17)
  const tipX = (S1[0] + S1[2]) / 2;   // (−52.5)
  const ML = [[R.x0 - 1, R.foot], [R.x0 - 1, 14.5], [tipX, 14.5], [tipX, S1[3] + GAP]];
  const mlLen = ML.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - ML[i][0], p[1] - ML[i][1]), 0);
  const KY = {
    lanes: [{ x0: R.x0 - 2, x1: R.x0, z0: 13.5, z1: R.foot }, { x0: tipX - 0.5, x1: R.x0 - 2, z0: 13.5, z1: 15.5 }, { x0: S1[0], x1: S1[2], z0: S1[3] + GAP, z1: 13.5 }],
    mid: ML.map((p) => p.slice()), L: r4(mlLen), top: spurTop,
  };
  const S10 = {
    stage: 10, name: 'גוף המזבח והכבש', tef: TEF, gap: GAP, H, floor: F, base: y0, top: y1, mid, block9: [...B],
    upper, fire, ledge: { y: y0, outer: [...B], inner: [...upper] },
    frame: { c: mid.slice(), side: upper[2] - upper[0], y: y0 },
    crew: { N: [mid[0], B[1] - 2], S: [mid[0], B[3] + 2], E: [B[2] + 2, mid[1]], W: [B[0] - 2, mid[1]] },   // (two amot out from each face: the N crew north of the yesod's north strip; W on the Ulam's lowest tread)
    mat: [[-32, -24], [-38, -24], [-44, -24]],
    ramp: R, slabs, head, rabuva,
    ks: { x0: KS.x0, x1: KS.x1, z0: r4(KS.z0), z1: KS.z1 }, ky: KY,
    stock: [-22, 47], shards: [-20, 51], roll: [mid[0], 12.6], salt: [-34, 45], champion: [-25, 46], start: [-18, 30],
    // the stations: work 1 at the pit's sheet (lx, lz: BOOK.s08.pit's frame), the walk's exit on the Mount BOOK.s08.stand.pit; works 2–4 on the Mount
    w1: { a: [-16, 9], b: [14, 9], c: [30, 12], exit: null },
    w2: { a: [-14, -14], b: [-30, -30], c: [-12, 0] },
    w3: { a: [mid[0], 45.5], b: [-26, 28], c: [-50, 30] },
    w4: { a: [mid[0], 20], b: [-26, 40], c: [-51, 18] },
    keep: { w1: [-18, 11], w2: [-12, -16], w3: [-36, 47], w4: [-27, 41] },
    // the small kevesh's last stones (work 4 levels 2 and 3): where the crew pulls them back on their rollers, and the lane they run
    nima: { a: { from: [mid[0], 16], to: [mid[0], R.ground - 1] }, b: { from: [R.x1 + 1, 20], to: [R.x1 + 1, B[3] + 0.5] },
      c: { from: [R.x0 - 0.5, 14.5], turn: [tipX, 14.5], to: [tipX, S1[3] + 0.5] } },
    cam: {
      open: [[-5, 40, 60], [mid[0], 20, 10]],
      w2: [[mid[0], 60, 0], [mid[0], 22, mid[1]]],
      w3: [[-5, 26, 34], [mid[0], 20, 26]],
      end: { c: mid.slice(), R: 50, y: 55 },
    },
    bounds: { x0: -62, x1: -4, z0: -40, z1: 55 },
  };
  S10.rampY = rampY; S10.ksY = KS.y;
  S10.kyY = (s) => r4(F + s / mlLen);
  const E = [];
  const e3 = (id, kind, p, y, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y, extra }));
  const mb = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  e3('upper', 'mass', mb(upper), y0, `הגוש העליון, ${upper[2] - upper[0]} על ${upper[3] - upper[1]}, מ-${y0} עד ${y1}`, 'זבחים נד ע"א; מידות ג, א', { box: [...upper] });
  e3('upper:top', 'top', mb(upper), y1, `ראש המזבח; מקום המערכה ${fire[2] - fire[0]} על ${fire[3] - fire[1]} במרכזו (לאור בלבד)`, 'מידות ג, א', { fire: [...fire] });
  e3('sovev:ledge', 'ledge', [mid[0], B[3] - 0.5], y0, 'מדרגת הסובב: הרצועה של אמה בין הגוש של שלב 09 לגוש העליון', 'מידות ג, א');
  e3('frame', 'frame', mid, y0, `המלבן התלוי, ${upper[2] - upper[0]} על ${upper[2] - upper[0]}, ונקודת הנחיתה`, 'זבחים נד ע"א (החבלים המחשה)');
  const RU = { N: 'הצפוני', S: 'הדרומי', E: 'המזרחי', W: 'המערבי' };
  for (const k of ['N', 'S', 'E', 'W']) e3('frame:crew:' + k, 'crew', S10.crew[k], k === 'W' ? F + 0.5 : F, `הצוות ${RU[k]} על פיגום קצר`, ILL);
  S10.mat.forEach((p, i) => e3('w2:mat:' + (i + 1), 'heap', p, F, `ערימת מילוי ${i + 1}: חלוקי אבנים, סיד, זפת וקוניא`, ILL));
  e3('ramp', 'ramp', [mid[0], (R.foot + R.head) / 2], F, `הכבש: x ${R.x0} עד ${R.x1}, רגלו z ${R.foot}, ראשו z ${R.head} ועוד הרווח, y = ${F} + 9/32 × (${R.foot} − z)`, 'מידות ג, ג; רמב"ם ב, יג (המקום באמצע הצד: לא נבדק)', { foot: R.foot, head: R.head });
  for (const s of slabs) e3('ramp:slab' + s.i, 'slab', [mid[0], (s.z0 + s.z1) / 2], s.y0, `לוח ${s.i}: z ${s.z1} עד ${s.z0}, y ${s.y0} עד ${s.y1}; קו העצירה בקצה הצפוני`, ILL, { z0: s.z0, z1: s.z1 });
  e3('ramp:head', 'head', [mid[0], (head.z0 + head.z1) / 2], y1, '"פורח": האבן הפורחת, מעל מדרגת הסובב והרצועה שבלי יסוד; מחכה על גלילים ב-z 17 עד 15', 'רמב"ם ב, יג', { wait: head.wait.slice() });
  e3('gap', 'gap', [mid[0], R.head], y1, `הרווח בכל שלושת המקומות: ${GAP} אמה בעולם (פחות מעשירית טפח), מוגדל בתקריב`, 'רמב"ם ב, יג; זבחים סב ע"ב (הגודל המחשה)');
  e3('rabuva', 'window', [rabuva.x, (rabuva.z0 + rabuva.z1) / 2], rabuva.y0, 'הרבובה: חלון אמה על אמה בדופן המערבית', 'מידות ג, ג; רמב"ם ב, יד (המקום המדויק המחשה)');
  e3('kevesh:sovev', 'kevesh', [(KS.x0 + KS.x1) / 2, (KS.z0 + KS.z1) / 2], F, 'הכבש הקטן לסובב, ממזרח לכבש, עד מדרגת הסובב', 'רש"י זבחים סב ע"ב (רוחב ומסלול המחשה)', { y1: y0 });
  e3('kevesh:yesod', 'kevesh', [R.x0 - 1, (13.5 + R.foot) / 2], F, 'הכבש הקטן ליסוד, ממערב לכבש: צפונה, מערבה ושוב צפונה אל שלוחת היסוד', 'רש"י זבחים סב ע"ב (רוחב ומסלול המחשה)', { y1: spurTop });
  e3('stock', 'heap', S10.stock, F, 'ערימת הלוחות ואבני התחזוקה', ILL);
  e3('stock:shards', 'heap', S10.shards, F, 'ערימת השברים', ILL);
  e3('roll', 'roll', S10.roll, rampY(S10.roll[1]), 'נקודת שחרור האבן המתגלגלת', ILL);
  e3('finale:salt', 'basket', S10.salt, F, 'סל המלח וצרור העצים', 'עירובין י, יד (המקום המחשה)');
  e3('champion', 'seal', S10.champion, F, 'חותם האלוף, בכניסה לשלב', ILL);
  e3('start', 'stand', S10.start, F, 'הכהן כשהשלב נפתח', ILL);
  for (const L of ['a', 'b']) { /* (the Mount's stations; work 1's are on the pit's sheet, below) */ }
  const LV = { a: 'א', b: 'ב', c: 'ג' };
  for (const w of ['w2', 'w3', 'w4']) for (const L of ['a', 'b', 'c']) e3(`${w}:${L}`, 'stand', S10[w][L], w === 'w4' && L === 'a' ? rampY(S10.w4.a[1]) : F, `עמדה, עבודה ${w[1]}, רמה ${LV[L]}`, ILL);
  for (const k of ['w2', 'w3', 'w4']) e3('keep:' + k, 'keep', S10.keep[k], F, `חפצי הרמות שהושלמו, עבודה ${k[1]}`, ILL);
  return { ...S10, entries: E };
}
// ── /h133 ──

/* ───────── ── h134 ── stage 11 "הקרנות" (build 134; spec docs/specs/shlav-11-he.md, "המקום בעולם: טבלת הכתובות (BOOK.s11)").
 * Every place on the altar is DERIVED from BOOK.s10's upper block (x −52 … −24, z −17.5 … 10.5, its top y 25), never typed again:
 * each horn the outer amah's corner square (Middot 3:1 "מקום הקרנות אמה"), 5 tefachim high (Rambam Beit HaBechira 2:8); its body
 * (the core, Rambam 2:16) half an amah square in the middle, one tefach over the horn; the kohen's stand the diagonal square on the
 * priests' walk; the basket beside it. The two silver cups east of the SW horn on the outer amah (Sukkah 4:9; the exact spot המחשה).
 * The goldsmith's bench in the south of the women's court: NO source for where the Temple's smith worked (Tamid 3:4 לשכת הכלים is a
 * store), so the whole workshop is המחשה. Units: amot (x east, z south, y up). Nothing random (rule 56). */
function s11(S10, S7) {
  const U = S10.upper, Y = S10.top, F = S10.floor, T = 1 / 6, HH = 5 * T, r4 = (v) => Math.round(v * 10000) / 10000;
  const CORNERS = ['SE', 'NE', 'NW', 'SW'];   // (the order of Zevachim 5:3: the circuit's)
  const xs = { E: [U[2] - 1, U[2]], W: [U[0], U[0] + 1] }, zs = { S: [U[3] - 1, U[3]], N: [U[1], U[1] + 1] };
  const horns = {};
  for (const c of CORNERS) {
    const ew = c.includes('E') ? 'E' : 'W', ns = c.includes('S') ? 'S' : 'N', [x0, x1] = xs[ew], [z0, z1] = zs[ns];
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, sx = ew === 'E' ? -1 : 1, sz = ns === 'S' ? -1 : 1;   // (inward: toward the altar's middle)
    horns[c] = { id: 'horn:' + c, c, box: [x0, z0, x1, z1], y0: Y, y1: r4(Y + HH), core: [cx, cz], coreY1: r4(Y + 1 * T + HH),
      coreHalf: 0.25, stand: [cx + sx, cz + sz], basket: [cx + sx, cz + 2 * sz], in: [sx, sz], noYesod: c === 'SE' };
  }
  const SW = horns.SW;
  const cups = { water: [r4(SW.box[2] + 0.25), SW.core[1]], wine: [r4(SW.box[2] + 0.75), SW.core[1]], y: Y, r: 0.125 };
  const NY = (S7 && S7.floors && S7.floors.nashim) || 6;
  const tz = { bench: [95, 20], stand: [95, 22], kohen: [93.5, 22.5], basin: [95, 22], shelf: [98, 20], spare: [98, 18], y: NY,
    benchBox: [93.5, 19.25, 96.5, 20.75], basinBox: [94.5, 21.75, 95.5, 22.25], basinDrop: 0.5 };
  const S11 = {
    stage: 11, name: 'הקרנות', tef: T, hornH: r4(HH), floor: F, top: Y, upper: [...U], mid: S10.mid.slice(), corners: CORNERS, horns, cups, tz,
    drain: { at: [cups.water[0], cups.water[1]], hidden: true },
    finale: { start: [S10.ramp.x0 + 8, S10.ramp.foot] }, champion: [-28, 49], start: S10.start.slice(),
    cam: { open: [[-12, 46, 40], [S10.mid[0], 25, S10.mid[1]]], end: { c: S10.mid.slice(), R: 46, y: 50 }, tz: [[95, NY + 2.2, 24.6], [95, NY + 1.05, 22]] },
  };
  const E = [];
  const e3 = (id, kind, p, y, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y, extra }));
  const RU = { SE: 'הדרומית מזרחית', NE: 'המזרחית צפונית', NW: 'הצפונית מערבית', SW: 'המערבית דרומית' };
  for (const c of CORNERS) {
    const h = horns[c];
    e3(h.id, 'horn', [(h.box[0] + h.box[2]) / 2, (h.box[1] + h.box[3]) / 2], Y, `הקרן ${RU[c]}: x ${h.box[0]} עד ${h.box[2]}, z ${h.box[1]} עד ${h.box[3]}, y ${Y} עד ${h.y1}`, 'מידות ג, א; רמב"ם בית הבחירה ב, ח', { box: [...h.box] });
    e3(h.id + ':core', 'core', h.core, Y, `הגוף בתוך הקרן ${RU[c]}, חצי אמה על חצי אמה, עד y ${h.coreY1}`, 'רמב"ם בית הבחירה ב, טז (המידה המחשה)');
    e3(h.id + ':stand', 'stand', h.stand, Y, `עמדת הכהן ליד הקרן ${RU[c]}, על הילוך הרגליים`, ILL);
    e3(h.id + ':basket', 'basket', h.basket, Y, `סל החלוקים ליד הקרן ${RU[c]}`, ILL);
  }
  e3('cups:water', 'cup', cups.water, Y, 'הספל המערבי, של מים, ממזרח לקרן המערבית דרומית', 'משנה סוכה ד, ט (המקום המדויק המחשה)');
  e3('cups:wine', 'cup', cups.wine, Y, 'הספל המזרחי, של יין, צמוד לספל המים ממזרח', 'משנה סוכה ד, ט (המקום המדויק המחשה)');
  e3('cups:drain', 'drain', cups.water, Y, 'ערוץ נסתר אל השיתין, מתחת לספלים (לא נקבי היסוד של שלב 08)', ILL);
  e3('tzoref', 'bench', tz.bench, NY, 'שולחן הצורף בדרום עזרת הנשים (אין מקור למקום)', ILL, { box: [...tz.benchBox] });
  e3('tzoref:stand', 'stand', tz.stand, NY, 'מעמד הבדיקה; הכהן עומד ליד הצורף', ILL);
  e3('tzoref:kohen', 'stand', tz.kohen, NY, 'הכהן בבית המלאכה של הצורף', ILL);
  e3('tzoref:basin', 'basin', tz.basin, NY, 'אגן הבדיקה תחת המעמד, אמה על חצי אמה', ILL, { box: [...tz.basinBox] });
  e3('tzoref:shelf', 'shelf', tz.shelf, NY, 'מדף הספלים הפסולים', ILL);
  e3('tzoref:spare', 'shelf', tz.spare, NY, 'מדף הספלים הרזרביים', ILL);
  e3('salt', 'worker', horns.SE.stand, Y, 'העובד עם בול המלח: בעמדת הקרן הפגומה', 'סוכה מח ע"ב (המקום המחשה)');
  e3('finale:start', 'stand', S11.finale.start, F, 'הכהן בתחילת ההקפה: רגל הכבש', 'משנה זבחים ה, ג');
  e3('champion', 'seal', S11.champion, F, 'חותם האלוף של שלב 11, ממזרח לרגל הכבש', ILL);
  return { ...S11, entries: E };
}
// ── /h134 ──
/* ───────── ── h135 ── stage 12 "הכיור" (build 135; spec docs/specs/shlav-12-he.md v7, "המקום בעולם: טבלת הכתובות (BOOK.s12)").
 * Every place is DERIVED from places.js (KIYOR, KIYOR_MECHANISM, GAZIT) and the earlier sections (BOOK.s07's Golah well, BOOK.s10's
 * floor and kevesh), never typed twice. The kiyor at (−63.5, 20), its bottom at y 19 and rim 4 amot above it (the old model's 22.95);
 * the posts at z 16.2 and 23.8 on x −63.5, the beam at y 28.6, the wheel's radius 2.3 (KIYOR_MECHANISM; the old vertical wheel at z 25
 * is Phase B's — the known mismatch, left for the notes round after stage 16).
 * SPEC v8 (20:30 UTC, the owner's picture from Wikimikdash, "מוכני"): the machine is Phase B's (KIYOR_MECHANISM) — two wooden posts at
 * z 16.2 and 23.8 on the pit's stone rim, a horizontal wooden axle between them at y 28.6 along z, beyond the south post a great
 * VERTICAL wheel (radius 2.3, at z 25, in the x-y plane) with handles on its rim; over the kiyor a wooden drum on the axle (radius 0.16:
 * one amah round, one turn = one amah; drawn 0.25 with the chain wound on it), two COPPER chains from it to the kiyor's rim at x −65.4
 * and −61.6; a double arm (two diagonal beams from each post to the axle, y 26 … 28.6). The screw, the nut, the yoke, the hangers and
 * the cradle of v7 are out; the pit is back to 6 × 6 (z 17 … 23).
 * ONE CHANGE FROM THE SPEC'S v7 NUMBERS, found in step 0 (docs/specs/shlav-12-kinematika-he.md), kept in v8:
 *   · the Golah's water: stage 07 plays its well 10 / 20 / 30 amot down (its levels' depths); for the flow by gravity the cistern is
 *      full on this night — its level 15.9, over the mouths (15.7), over the channel's bed at the basin (15.2) and the sink line (15)
 *      (המחשה; the anchor Yoma 31a: Ein Eitam 23 amot above the court's floor).
 * Units: amot (x east, z south, y up). Nothing random (rule 56). */
function s12(S10, S7) {
  const F = S10.floor, K = KIYOR, KM = KIYOR_MECHANISM, G = GAZIT, W7 = S7.golah, r4 = (v) => Math.round(v * 10000) / 10000;
  const H = 4, R1 = 2.3, R0 = 2.0;   // (the kiyor: 4 amot high, its rim's radius 2.3, its foot's 2.0 — המחשה)
  const y0 = K.y, travel = 9, stop = y0 - travel;   // (the bottom from 19 down to 10: nine amot, one a turn)
  const kiyor = { x: K.x, z: K.z, y0, h: H, rim: r4(y0 + H), r0: R0, r1: R1, stop, travel, dry: 3 };
  const pit = { box: [K.x - 3, K.z - 3, K.x + 3, K.z + 3], floor: 8, sink: 15, rimH: 0.35, rimT: 0.45 };
  // the twelve seats on the kiyor's east half: six upper (morning), six lower (evening), each pair on one bearing (deg from east, toward south)
  const BEAR = [-62.5, -37.5, -12.5, 12.5, 37.5, 62.5];
  const seats = [];
  // ── maavar ── (29.12: the good laver, olam/kiyor12.js: its bowl is round and high on its foot, so both rows are on the bowl; r = its wall there)
  const old = (() => { try { return /[?&]kiyor=yashan\b/.test(location.search); } catch (e) { return false; } })();
  for (const [row, y, rw] of old ? [['up', 21.9], ['down', 20.2]] : [['up', 22.15, 2.25], ['down', 21.4, 1.87]]) BEAR.forEach((b, i) => { const a = (b * Math.PI) / 180, k = (y - y0) / H, r = rw || R0 + (R1 - R0) * k + 0.08; seats.push({ id: `seat:${row}${i + 1}`, row, i, n: seats.length, bear: b, x: r4(K.x + Math.cos(a) * r), z: r4(K.z + Math.sin(a) * r), y }); });
  const rings = { sun: 22.6, moon: old ? 21.2 : 21.8 };   // (the morning's full level over the upper row, the evening's between the rows — המחשה)
  // the six stone stations east of the kiyor (spec v6): their places; each faces the kiyor; its low step's height by level
  const ST = [[-59.5, 15], [-58.5, 17], [-58, 19], [-58, 21], [-58.5, 23], [-59.5, 25]];
  const HT = { 1: [0, 0.25, 0, 0.25, 0, 0.25], 2: [0, 0.25, 0, 0.25, 0, 0.25], 3: [0.1, 0.5, 0.15, 0.6, 0.3, 0.1] };
  const stations = ST.map(([x, z], i) => ({ id: `station:${i + 1}`, i, x, z, yaw: r4(Math.atan2(K.x - x, K.z - z)), h: { 1: HT[1][i], 2: HT[2][i], 3: HT[3][i] } }));
  const slab = { w: 1.5, d: 1.3, hands: { r: 0.24, rL1: 0.32, side: 0.27, fwd: 0.3 }, feet: { w: 0.26, l: 0.7, side: 0.27, fwd: -0.05 } };
  const rack = { at: [K.x - 4, K.z], r: 0.95, y: F + 1.1 };   // (west of the kiyor, out of the pit's rim: twelve knobs on a half circle — המחשה)
  const basket = [-59, 27];   // (27.12: it stood under the picture's edge: nobody of the four testers found it)
  const dadimStand = [-62.5, 28.6];   // (the kohen in work 1: west of the camera's line, so that the stations stay clear — b135 probe)
  // the mukhni (spec v8): the posts on the rim, the axle along z at y 28.6, the drum over the kiyor, the vertical wheel beyond the south post,
  // the double arm, the two copper chains to the rim; the brake's lever east of the wheel, its shoe on the rim from outside, its handle
  // out of the rim; the tongue that clicks at every spoke
  const AX = KM.axleY, WZ = KM.wheel.z, WR = KM.wheel.r;
  const M = {
    x: KM.x, z: KM.z, posts: KM.posts.slice(), postW: 0.6, axle: { y: AX, z0: r4(KM.posts[0] - 0.4), z1: r4(WZ + 0.5), r: 0.22 },
    // (spec v8 §14–15: the chain's centre radius √(1−0.12²)/(2π) ≈ 0.158 — one amah a turn exactly along the helix; 0.25 is only the drawn shell; L to hold both grooves)
    drum: { z: KM.z, r: r4(Math.sqrt(1 - 0.12 * 0.12) / (2 * Math.PI)), rDraw: 0.25, L: 5.4 }, wheel: { z: WZ, r: WR, y: AX, spokes: 8, handles: 8 },
    // (spec v8 §13a: two grooves on the drum, north at z 18.1 and south at z 21.9; each chain hangs PLUMB from its groove to a lug on the
    // kiyor's rim right under it, at x −63.5: no slant, no tilting moment)
    arm: { y0: 26, y1: AX }, chains: { z: [18.1, 21.9], grooves: [[17.4, 18.8], [21.2, 22.6]], pitch: 0.12, coils: 11, guideY: 27.8, len: r4(AX - (y0 + H) + travel + 1) },
    // (spec v8 §13b: the wooden platform by the wheel (no iron), its top at y 25 — the handles on the rim at his hands — and the wooden
    // stairs up to it from the west; המחשה)
    platform: { box: [-67, 25.3, -62, 27.8], y: 25 }, stairs: { box: [-72, 25.3, -67, 27.8] },
    // (spec v8 §12d: the handle at the upper right of the wheel's rim as seen from the south, out of the rim, far from the pit's lip and the
    // screen's bottom; the shoe on the rim from outside, a little over the axle)
    brake: { pivot: [r4(KM.x + 3.0), r4(AX - 1.4)], shoe: [r4(KM.x + 2.38), r4(AX + 0.4)], handle: [r4(KM.x + 2.9), r4(AX + 1.7)], z: r4(WZ - 0.35) },   // (handle at ~30° up the rim's right, 1.06 out of it: under the HUD's row; the lever behind the wheel, not over it — b135 probe)
    tongue: [r4(KM.x - 0.6), r4(AX + 0.55), r4(WZ - 0.3)],
    stand: [-66.2, 26.1],   // (on the platform's west end: the camera from the south-east sees him by the wheel's left rim, not over it)
  };
  // work 3 (spec v7): the covered stone conduit from the Golah's east wall along z 57.5, the two mouths with their wooden sluices, the strip
  // of earth before the paving, the basin of forty se'ah (1 × 1 × 3, hewn in the rock), the spill to the pit, the drain's chute
  const golah = { well: W7.well.slice(), level: 15.9, conduit: { z: 57.5, x0: W7.room[2], x1: -60, w: 0.8 }, mouth1: [-69, 57.5], mouth2: [-60, 57.5], mouthY: 15.7 };
  const field = { x0: -72, x1: -57, z0: 28, z1: 57, y: F, cell: 0.5, bed0: 15.7, bed1: 15.2, depth: 0.3 };
  const basin = { at: [-60.5, 27.5], box: [-61, 27, -60, 28], depth: 3, line: F - 0.12 };
  const spill = { from: [-60.5, 27], to: [-60.5, pit.box[3]] };
  const drain = { at: [-58.5, 27.5], to: [-57.2, 27.5] };
  // the strip's hard stones and the old trough, per level (rectangles [x0, z0, x1, z1]: amot; המחשה). Level 1 asks for two turns; levels
  // 2–3 two streams that must meet before the basin; level 3 a hairpin round the last ridge
  const STONES = {
    1: [[-66, 44, -57, 46], [-72, 36, -63, 38], [-70.5, 51, -69.5, 52], [-59, 40, -58, 41.5]],
    2: [[-64.5, 47, -57, 49], [-72, 40, -65.5, 42], [-60.5, 34, -57, 36], [-69, 32, -66, 33], [-71, 52, -70, 53.5], [-58.5, 52, -57.5, 53]],
    3: [[-64.5, 47, -57, 49], [-72, 40, -65.5, 42], [-64, 33.5, -57, 35.5], [-72, 30.5, -64.5, 32], [-62.5, 41, -61.5, 43], [-71, 52, -70, 53.5], [-58.5, 52, -57.5, 53]],
  };
  const TROUGH = { 1: [-66.5, 30.5, -64.5, 31.5], 2: [-63.5, 30, -61.5, 31], 3: [-61.5, 38, -59.5, 39] };
  const paversAt = [-74.5, 34];   // (the lifted slabs stacked west of the strip, out of the dig and out of the view)
  const S12 = {
    stage: 12, name: 'הכיור', floor: F, kiyor, pit, seats, rings, stations, slab, rack, basket, dadimStand, mukhni: M, golah, field, basin, spill, drain,
    stones: STONES, trough: TROUGH, paversAt,
    champion: [-59, 11], start: [-52, 40],
    finale: { start: M.stand.slice(), jericho: [-20, 60, 20] },
    cam: {
      open: [[-38, 40, 52], [K.x + 1, F + 3, K.z + 6]],
      dadim: [[-50.5, 27.5, 22.5], [-60, 20.9, 21.6]],
      mukhni: [[-56.3, 31.3, 38.5], [-63.2, 27.4, 21.5]],   // (spec v8: from the south-east, ~20° up: the wheel at the left, the chains, the kiyor and the pit at the right)
      pip: [[-57.2, 24.5, 21.5], [K.x - 0.5, 13, K.z]],   // (from over the pit's east lip, down into it: the water, the kiyor's rim; the kohen out of it)
      geshem: [[-42, 46, 42.5], [-64.5, F, 42.5]],
      end: { c: [K.x, F, K.z + 8], R: 44, y: 46 },
    },
  };
  const E = [];
  const e3 = (id, kind, p, y, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y, extra }));
  e3('kiyor', 'kiyor', [K.x, K.z], y0, `הכיור: תחתית y ${y0}, שפה y ${kiyor.rim}`, 'מדות ג, ו');
  e3('kiyor:pit', 'pit', [K.x, K.z], pit.floor, `הבור שמתחת לכיור: x ${pit.box[0]} עד ${pit.box[2]}, z ${pit.box[1]} עד ${pit.box[3]}; רצפה y ${pit.floor}, קו השקיעה y ${pit.sink}; עצירת הבורג: תחתית הכיור ב-y ${stop}`, 'רמב"ם ביאת מקדש ה, יד (המידות המחשה)', { box: [...pit.box] });
  for (const s of seats) e3(s.id, 'seat', [s.x, s.z], s.y, `מושב ${s.row === 'up' ? 'עליון' : 'תחתון'} ${s.i + 1}`, 'יומא ג, י; לז ע"א (הפריסה המחשה)');
  e3('kiyor:rack', 'rack', rack.at, rack.y, 'מתלה הפקקים, שנים עשר כפתורים', ILL);
  for (const s of stations) e3(s.id, 'station', [s.x, s.z], F, `עמדת קידוש באבן ${s.i + 1}`, 'רמב"ם ביאת מקדש ה, טז (העמדות המחשה)');
  e3('kiyor:basket', 'basket', basket, F, 'סל הדדים', ILL);
  e3('mukhni:postN', 'post', [M.x, M.posts[0]], F, 'עמוד צפוני, על שפת האבן של הבור', 'KIYOR_MECHANISM (המחשה)');
  e3('mukhni:postS', 'post', [M.x, M.posts[1]], F, 'עמוד דרומי, על שפת האבן של הבור', 'KIYOR_MECHANISM (המחשה)');
  e3('mukhni:axle', 'axle', [M.x, M.z], M.axle.y, `הציר האופקי לאורך z, y ${M.axle.y}`, 'KIYOR_MECHANISM (המחשה)');
  e3('mukhni:drum', 'drum', [M.x, M.drum.z], M.axle.y, `התוף מעל הכיור, רדיוס ${M.drum.r} (היקף אמה)`, ILL);
  e3('mukhni:wheel', 'wheel', [M.x, M.wheel.z], M.wheel.y, `הגלגל האנכי, רדיוס ${M.wheel.r}`, 'יומא לז ע"א "גילגלא"; ויקימקדש, האיור (צורתו המחשה)');
  e3('mukhni:chainN', 'chain', [M.x, M.chains.z[0]], K.y + H, 'שרשרת נחושת צפונית, אנכית מהחריץ בתוף לזיז בשפת הכיור', 'ויקימקדש, האיור (המחשה)');
  e3('mukhni:chainS', 'chain', [M.x, M.chains.z[1]], K.y + H, 'שרשרת נחושת דרומית, אנכית מהחריץ בתוף לזיז בשפת הכיור', 'ויקימקדש, האיור (המחשה)');
  e3('mukhni:platform', 'platform', [(M.platform.box[0] + M.platform.box[2]) / 2, (M.platform.box[1] + M.platform.box[3]) / 2], M.platform.y, `במת עץ ליד הגלגל, משטחה y ${M.platform.y}; מדרגות עץ ממערב`, ILL, { box: [...M.platform.box] });
  e3('mukhni:brake', 'brake', [M.brake.handle[0], M.brake.z], M.brake.handle[1], 'ידית הבלם, מחוץ להיקף הגלגל', ILL);
  e3('mukhni:stand', 'stand', M.stand, M.platform.y, 'עמדת הכהן על הבמה ליד הגלגל', ILL);
  e3('golah:bor', 'well', golah.well, golah.level, `בור הגולה: מפלס המים בלילה הזה y ${golah.level}`, 'מדות ה, ד; רש"י זבחים כ ע"א (המפלס המחשה)');
  e3('golah:conduit', 'conduit', [(golah.conduit.x0 + golah.conduit.x1) / 2, golah.conduit.z], F, `תעלת האבן המכוסה, z ${golah.conduit.z}, x ${golah.conduit.x0} עד ${golah.conduit.x1}`, ILL);
  e3('golah:mouth1', 'mouth', golah.mouth1, golah.mouthY, 'המוצא הראשון, עם סכר עץ', ILL);
  e3('golah:mouth2', 'mouth', golah.mouth2, golah.mouthY, 'המוצא השני (רמות ב-ג)', ILL);
  e3('rain:field', 'field', [(field.x0 + field.x1) / 2, (field.z0 + field.z1) / 2], F, `רצועת העפר: x ${field.x0} עד ${field.x1}, z ${field.z0} עד ${field.z1}`, ILL, { box: [field.x0, field.z0, field.x1, field.z1] });
  e3('rain:basin', 'basin', basin.at, F - basin.depth, 'אגן הארבעים: אמה על אמה ברום שלוש', 'רמב"ם מקואות ד, א (המקום המחשה)', { box: [...basin.box] });
  e3('rain:spill', 'spill', spill.from, F, 'השפך מהאגן לבור הכיור', ILL);
  e3('rain:drain', 'drain', drain.at, F, 'מגלש הניקוז', ILL);
  e3('champion', 'seal', S12.champion, F, 'חותם האלוף של שלב 12', ILL);
  e3('stand:start', 'stand', S12.start, F, 'הכהן בתחילת השלב, ממערב לרגל הכבש', ILL);
  return { ...S12, entries: E };
}
// ── /h135 ──

/* ───────── ── h136 ── stage 13 "האולם" (build 136; spec docs/specs/shlav-13-he.md v4, approved by ChatGPT and Gemini 26.11 ~00:40 UTC,
 * by the owner 26.11 14:18 UTC; "המקום בעולם: טבלת הכתובות (BOOK.s13)").
 * Every place is DERIVED from places.js (ULAM, HEICHAL_DOOR, ULAM_STEPS, LEVEL, ULAM_TABLES) and temple.js's lintels (x −76 … −75.3, the
 * lowest at y 62.3, one every 2 amot, 1.1 high), never typed twice. The Ulam's hall x −92 … −81 (11 amot), z ±30, its floor y 22; its
 * front wall x −81 … −76, z ±50, y 16 … 112; the opening z ±10, y 22 … 62; the Heichal's east wall x −98 … −92, z ±35.
 * Units: amot (x east, z south, y up). Nothing random (rule 56). */
function s13(S12) {
  const r4 = (v) => Math.round(v * 10000) / 10000;
  const F = LEVEL.azara, FL = LEVEL.heichal, U = ULAM, HD = HEICHAL_DOOR, ST = ULAM_STEPS;
  const hall = { x0: U.x0, x1: U.x1, z0: U.z0, z1: U.z1, y0: U.y0, ceil: U.y1 };
  const front = { x0: U.x1, x1: -76, z0: -50, z1: 50, y0: F, roof: 112, parapet: 115, top: 116, face: -76 };
  const opening = { z0: -10, z1: 10, y0: FL, y1: 62 };
  const heichalWall = { x0: -98, x1: U.x0, z0: -35, z1: 35, y0: F, roof: 112 };
  const sideWalls = { n: [U.x0, -50, U.x1, U.z0], s: [U.x0, U.z1, U.x1, 50] };   // (the Ulam's wings north and south of the hall: its 100 by 100)
  // the walls rise by themselves at the stage's start to 62 and on to 70 (spec "הסדר"); after works 1 and 2 to the ceiling and the roof
  const rise = { first: 62, then: 70, ceil: U.y1, roof: front.roof };
  // the five lintels (Middot 3:7; Bartenura: 22, 24, 26, 28, 30, each an amah past the one under it on each side, not touching)
  const BEAM_H = 1.1, BEAM_D = 0.7;
  const beams = [0, 1, 2, 3, 4].map((i) => ({ id: `maltra:${i + 1}`, i, len: 22 + 2 * i, y: r4(62.3 + 2 * i), h: BEAM_H, x0: front.face, x1: r4(front.face + BEAM_D), z: 0 }));
  // the stone course under each lintel (the first under the lowest: the opening's head, 62 … 62.3) and between them (Middot 3:7: "ונדבך של אבנים היה בין כל אחת ואחת")
  const courses = beams.map((b) => ({ id: `maltra:course${b.i + 1}`, i: b.i, y0: b.i ? r4(b.y - (2 - BEAM_H)) : opening.y1, y1: b.y, half: b.i ? r4(beams[b.i - 1].len / 2 + 1) : 11 }));
  const topCourse = { y0: r4(beams[4].y + BEAM_H), y1: r4(beams[4].y + 2), half: 15 };
  const restGap = 0.3;   // (the hook holds the beam's centre 0.3 off the face, 1.5 amot over its course — המחשה)
  const maltra = {
    beams, courses, topCourse, restGap, hang: 1.5, Lp: 3,
    rest: (i) => ({ x: r4(front.face + restGap + BEAM_D / 2), y: r4(beams[i].y + 1.5), z: 0 }),
    crane: { x: -70, z: 0, armTo: -75.6, y: ST.x0 > -80 ? F + 6 : F + 6 },   // (on the steps' top, small: he passes it on both sides)
    handler: [-54.5, 0], handlerY: F,
    cam: [[-52, 70, 0], [-76, 66.1, 0]],   // (from the east at the lintels' height, a little over them, down 10° to the course)
    flag: [front.face + 0.4, 71.5, -15],   // (on the wall's head north of the opening: the gusts' herald)
  };
  // the cedar poles (Middot 3:8; R' Shemaiah: over the opening, above 40; Melekhet Shelomoh: 11 and a little; Tiferet Yisrael: round and thick)
  const KY = 66, KL = 11.6, KR = 0.5;
  const kelonsa = {
    y: KY, len: KL, r: KR, zs: [-20, 0, 20], half: r4(KL / 2), pocket: { x0: -93, x1: U.x0, d: 1.0, dia: 1.2 }, seat: { x0: U.x1, x1: -80.7, d: 0.3, dia: 1.2 },
    lock: { w: -92.3, e: -80.7 }, rail: { x0: -91.5, x1: -81.5, y: 72 }, scaffold: { y: 63, half: 2.2 },
    tilt0: 20,   // (degrees, the east end up: 11.6 amot across the 11-amah gap clear both walls only from ~18.5°; the spec's 15° would sink both ends 0.1 into the walls)
    // the camera south of each pole looking north (the Heichal's wall at the screen's left, the Ulam's front at its right: the spec's picture)
    cam: (z) => [[-86.5, 65.6, z + 11.5], [-86.5, 65.4, z - 4]],   // (build 136's stills: 8 amot left the ring at the screen's edge)
    stand: [-86.5, 0],
  };
  // the golden chains (Middot 3:8) — one pair (המחשה), the four crowns over the Heichal's windows (Tiferet Yisrael; Zechariah 6:14)
  const chains = { x: -86.5, z: [-15.4, -14.6], zc: -15, top: U.y1, bottom: 23, link: 0.25, start: { 1: 72, 2: 62, 3: 42 }, hands: 86, eye: 87.2 };
  const windows = [-20, -8, 8, 20].map((z) => ({ z, x: U.x0, y0: 80, y1: 85, w: 2 }));
  const CR = [['helem', 'חלם', -20], ['tuviah', 'טוביה', -8], ['yedaiah', 'ידעיה', 8], ['hen', 'חן', 20]];
  const crowns = CR.map(([k, he, z]) => ({ id: `crown:${k}`, k, he, x: -91.8, y0: 86, y1: 89, y: 87.5, z }));
  const glint = { x: chains.x, y: chains.eye, z: r4(chains.zc + 0.6), r: 0.25 };
  const scaffolds = [72, 62, 42].map((y) => ({ y, x: chains.x, z: chains.zc, half: 1.6 }));
  const finale = { rail: { x: 40, y: 66, z0: -40, z1: 40 }, look: [-78, 80, 0], sun: [60, 14, 6] };   // (28.12: far enough for the whole front with its four columns; from x −38 only the opening filled the frame)
  const steps = { x0: ST.x0, x1: ST.x1, z0: ST.z0, z1: ST.z1, xr: [-55, -56, -57, -60, -61, -62, -65, -66, -67, -70, -71, -72], rise: 0.5 };
  const S13 = {
    stage: 13, name: 'האולם', floor: F, hallFloor: FL, hall, front, opening, heichalWall, heichalDoor: { x0: HD.x0, x1: HD.x1, z0: HD.z0, z1: HD.z1, y0: HD.y0, y1: HD.y1 },
    sideWalls, rise, maltra, kelonsa, chains, windows, crowns, glint, scaffolds, finale, steps, tables: { marble: [ULAM_TABLES.marble.x, ULAM_TABLES.marble.z], gold: [ULAM_TABLES.gold.x, ULAM_TABLES.gold.z] },
    champion: [-57, -24], start: [-50, 30],
    stands: { maltra: [-54.5, 0], kelonsa: [-56.5, -22], sharsheret: [-56.5, 22] },   // (build 136's stills: at ±10 the three signs overlapped)   // (the last two on the steps' lowest treads, west of the altar)
    cam: { open: [[-10, 70, 60], [-80, 50, 0]], end: { c: [-80, 40, 0], R: 60, y: 60 } },
  };
  const E = [];
  const e3 = (id, kind, p, y, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y, extra }));
  e3('ulam:hall', 'hall', [(hall.x0 + hall.x1) / 2, 0], hall.y0, `חלל האולם: x ${hall.x0} עד ${hall.x1}, z ±30, y ${hall.y0} עד ${hall.ceil}`, 'מדות ד, ז', { box: [hall.x0, hall.z0, hall.x1, hall.z1] });
  e3('ulam:front', 'wall', [(front.x0 + front.x1) / 2, 0], F, `כותל האולם (החזית): x ${front.x0} עד ${front.x1}, z ±50, y ${F} עד ${front.roof}`, 'מדות ד, ז', { box: [front.x0, front.z0, front.x1, front.z1] });
  e3('ulam:opening', 'opening', [(front.x0 + front.x1) / 2, 0], FL, 'פתח האולם: z ±10, y 22 עד 62 (ארבעים על עשרים)', 'מדות ג, ז');
  e3('heichal:eastwall', 'wall', [(heichalWall.x0 + heichalWall.x1) / 2, 0], F, `כותל ההיכל המזרחי: x ${heichalWall.x0} עד ${heichalWall.x1}, z ±35`, 'מדות ד, ז', { box: [heichalWall.x0, heichalWall.z0, heichalWall.x1, heichalWall.z1] });
  e3('heichal:door', 'door', [(HD.x0 + HD.x1) / 2, 0], HD.y0, 'פתח ההיכל, פתוח, בלי דלתות (הן בשלב 14)', 'מדות ד, א');
  for (const w of windows) e3(`heichal:window${w.z}`, 'window', [w.x, w.z], w.y0, `חלון בפני כותל ההיכל, y ${w.y0} עד ${w.y1}`, 'תפארת ישראל (המקום המחשה)');
  for (const c of crowns) e3(c.id, 'crown', [c.x, c.z], c.y0, `עטרת ${c.he}, מעל החלון`, 'מדות ג, ח; זכריה ו, יד (המקום והשיוך המחשה)');
  e3('crown:hen:glint', 'glint', [glint.x, glint.z], glint.y, 'אזור הברק של חן: כדור ברדיוס 0.25, 0.6 אמה דרומה מהעיניים במנוחה', ILL);
  for (const b of beams) e3(b.id, 'beam', [(b.x0 + b.x1) / 2, b.z], b.y, `מלתרא ${b.i + 1}: אורך ${b.len}, y ${b.y}`, 'מדות ג, ז; ברטנורא');
  for (const c of courses) e3(c.id, 'course', [front.face + 0.35, 0], c.y0, `הנדבך שתחת מלתרא ${c.i + 1}`, 'מדות ג, ז');
  e3('maltra:crane', 'crane', [maltra.crane.x, maltra.crane.z], F + 6, 'מכונת ההרמה, עגורן עץ על המעלות', ILL);
  e3('maltra:handlerPos', 'stand', maltra.handler, F, 'עמדת הכהן בעזרה, למרגלות המעלות', ILL);
  e3('maltra:rest', 'rest', [maltra.rest(0).x, 0], maltra.rest(0).y, 'נקודת המנוחה של מרכז הקורה: 0.3 מפני החזית, 1.5 מעל הנדבך', ILL);
  e3('maltra:cam', 'cam', [maltra.cam[0][0], maltra.cam[0][2]], maltra.cam[0][1], 'מצלמת המלתראות', ILL);
  for (const z of kelonsa.zs) e3(`kelonsa:${z}`, 'pole', [(kelonsa.lock.w + kelonsa.lock.e) / 2, z], KY, `כלונס ארז, z ${z}: x ${kelonsa.lock.w} עד ${kelonsa.lock.e} בנטייה 0`, 'מדות ג, ח; ר\' שמעיה; מלאכת שלמה (המחשה)');
  e3('kelonsa:pockets', 'pocket', [(kelonsa.pocket.x0 + kelonsa.pocket.x1) / 2, 0], KY, 'השקעים העמוקים בכותל ההיכל, x −93 עד −92', ILL);
  e3('kelonsa:seats', 'seat', [(kelonsa.seat.x0 + kelonsa.seat.x1) / 2, 0], KY, 'המושבים הרדודים בכותל האולם, x −81 עד −80.7', ILL);
  e3('kelonsa:rail', 'rail', [(kelonsa.rail.x0 + kelonsa.rail.x1) / 2, 0], kelonsa.rail.y, 'מסילת הגררה הזמנית, מוסרת בסוף', ILL);
  e3('kelonsa:scaffold', 'scaffold', [-86.5, 0], kelonsa.scaffold.y, 'הפיגום שמתחת לכלונסות', ILL);
  e3('chains:pair', 'chain', [chains.x, chains.zc], chains.bottom, `זוג שרשראות הזהב: z ${chains.z[0]} ו-${chains.z[1]}, מ-y ${chains.top} עד ${chains.bottom}`, 'מדות ג, ח (הזוג המחשה)');
  for (const s of scaffolds) e3(`chains:start${s.y}`, 'scaffold', [s.x, s.z + 1.2], s.y, `נקודת ההתחלה בשרשראות, y ${s.y}`, ILL);
  e3('finale:rail', 'cam', [finale.rail.x, 0], finale.rail.y, 'מסלול המצלמה בסיום, z −40 עד 40', ILL);
  for (const [k, p] of Object.entries(S13.stands)) e3(`stand:${k}`, 'stand', p, F, `היתד של עבודת ${k}`, ILL);
  e3('champion', 'seal', S13.champion, F, 'חותם האלוף של שלב 13', ILL);
  e3('stand:start13', 'stand', S13.start, F, 'הכהן בתחילת השלב', ILL);
  void S12;
  return { ...S13, entries: E };
}
// ── /h136 ──
// ── h137 ── build 137: stage 14 "ההיכל" (spec docs/specs/shlav-14-he.md v3, approved by ChatGPT and Gemini 26.11, by the owner 26.11
// 22:22 UTC). THE source of the stage's places (rule 65): the cells' wing (38 cells, Middot 4:3–4), the junction's five openings, the
// northern pishpash and its passage, the hatches to the cell above, the mesibah and the route on the cells' roofs (Middot 4:5, 7), the
// upper chamber's door; the carpenters' yard in the wood chamber of the women's court (Middot 2:5 "לשכת דיר העצים"; outside the Azarah:
// 1 Kings 6:7), its bench and its pile; the two ceilings (Middot 4:6); the walls to gild, the doors, the mask's track, the scaffolds, the
// finale's seam, the parapet's spikes. Derived from places.js HEICHAL, KODESH, UPPER_OPENINGS, HEICHAL_DOOR, LEVEL and BOOK.s05.
//
// THE MAZE as rooms: every walkable place an axis-aligned rectangle [x0, z0, x1, z1] with its floor y (a number, or a ramp
// { x0: y0, x1: y1 } linear in x). Two rooms join where they share an edge and their floors meet there (within 0.6): that shared stretch
// is an opening (a portal); every other edge is a wall. A room's kind: 'cell' (a cell or the junction: a step when he enters it on the
// route), 'door' (the doorway through a wall: its sides and the corners of its mouths are the jambs — the stone corners of the spec's
// damage), 'hall' (a long place: the passage, the Heichal, the ramp's pieces, the roofs: the camera follows on a lift), 'corner' (a turn
// of the route on the roofs: a step), 'end' (the upper chamber's door: the last step). Units: amot; x east, z south (as everywhere).
function s14(S13, S05) {
  const r4 = (v) => Math.round(v * 10000) / 10000;
  const F = LEVEL.azara, FL = LEVEL.heichal, H = HEICHAL, KD = KODESH, HD = HEICHAL_DOOR;
  const FLOORS = [FL, FL + 5, FL + 10];   // (three storeys of 5: 1 Kings 6:10, said of the First House — המחשה)
  const ROOF = FL + 15;                  // (37: the cells' roof)
  // the north side, from the Heichal's north wall outward (Middot 4:7: wall 6, cell 6, cell wall 5, mesibah 3, wall 5); the Heichal's
  // wall narrows an amah at each storey (Middot 4:4, Bartenura: "הולך ומצר כלפי מעלה"): the cell's inner face −17, −16, −15
  const IN = [-17, -16, -15], OUT = -22;
  const CL = 10, PW = 3.4, X1 = -98;       // (each cell 10 long, the partition 3.4: five cells from −98 to −161.6 — the lengths המחשה)
  const DW = 2.4;                          // (a doorway 2.4 wide: the kohen 0.9 across — המחשה)
  const cellX = (i) => [r4(X1 - i * (CL + PW) - CL), r4(X1 - i * (CL + PW))];
  const rooms = [];
  const room = (id, kind, r, y, o = {}) => { rooms.push({ id, kind, r: r.map(r4), y, ...o }); return id; };
  for (let f = 0; f < 3; f++) {
    const z0 = OUT, z1 = IN[f], zc = r4((z0 + z1) / 2);
    for (let i = 0; i < 5; i++) {
      const [x0, x1] = cellX(i);
      const hatch = f < 2 ? { x: r4(x1 - 2.5), z: r4(OUT + 1.6), to: `n${f + 1}c${i}` } : null;   // (by the outer wall, not on a ledge's beam)
      room(`n${f}c${i}`, 'cell', [x0, z0, x1, z1], FLOORS[f], { f, i, hatch, sign: i === 0 && f === 0 ? 'junction' : null });
      if (i < 4) room(`n${f}d${i}`, 'door', [r4(x0 - PW), r4(zc - DW / 2), x0, r4(zc + DW / 2)], FLOORS[f], { f, axis: 'x', sign: i === 0 && f === 0 ? 'cell' : null });
    }
  }
  // the junction's other four openings (Middot 4:3: "ובקרן מזרחית צפונית היו חמשה פתחים")
  const JX = [-104.2, -101.8];
  room('jMes', 'door', [JX[0], -27, JX[1], OUT], FL, { axis: 'z', sign: 'mesibah' });
  room('jHei', 'door', [JX[0], IN[0], JX[1], -10], FL, { axis: 'z', sign: 'heichal' });
  room('jPp', 'door', [-98, -20.7, -96, -18.3], FL, { axis: 'x', sign: 'pishpash' });
  room('pp', 'hall', [-96, -20.7, -93.6, -7], FL, { cam: 'follow' });                       // (the passage in the wall's thickness: R' Yehuda)
  room('ppOut', 'door', [-93.6, -9, -92, -7], FL, { axis: 'x' });                          // (the pishpash's mouth on the Ulam: z −9 … −7, y 22 … 26)
  room('ulam', 'hall', [-92, -12, -86, -4], FL, { cam: 'follow', outside: 1 });             // (the Ulam's floor before it: only so that he may step back out)
  room('heichal', 'hall', [H.x0, H.z0, H.x1, H.z1], FL, { cam: 'follow' });
  // the mesibah: from the junction's door a landing, then the ramp west along the north (z −30 … −27, 3 wide: Middot 4:7) up to the
  // cells' roof (37) at the north-west corner; the roofs: south over the west cells, east over the south ones, to the upper door
  const MZ = [-30, -27], RX = [-165, -104.2];
  room('mLand', 'hall', [-104.2, MZ[0], -98, MZ[1]], FL, { cam: 'follow' });
  const RP = 6, rw = (RX[1] - RX[0]) / RP, yAt = (x) => r4(FL + ((RX[1] - x) / (RX[1] - RX[0])) * (ROOF - FL));
  for (let k = 0; k < RP; k++) { const x1 = r4(RX[1] - k * rw), x0 = r4(RX[1] - (k + 1) * rw); room(`mR${k}`, 'hall', [x0, MZ[0], x1, MZ[1]], { x0: yAt(x0), x1: yAt(x1) }, { cam: 'follow' }); }
  room('rNW', 'corner', [-171, MZ[0], -165, MZ[1]], ROOF);
  room('rW', 'hall', [-171, MZ[1], -165, 17], ROOF, { cam: 'follow' });
  room('rSW', 'corner', [-171, 17, -165, 22], ROOF);
  room('rS', 'hall', [-165, 17, -150.2, 22], ROOF, { cam: 'follow' });
  room('rS2', 'hall', [-147.8, 17, -138, 22], ROOF, { cam: 'follow' });
  room('rSd', 'hall', [-150.2, 17, -147.8, 22], ROOF, { cam: 'follow' });
  room('upDoor', 'end', [-150.2, 15, -147.8, 17], ROOF, { axis: 'z' });                        // ("שפתחה של עלייה פתוח לדרום": entered northward)
  // the routes of the three levels (spec "טבלת הרמות"): the rooms that are steps, in order; a cut = the kohen brought back (a short film)
  const routes = {
    1: { start: { room: 'pp', x: -94.8, z: -8.6, yaw: -Math.PI / 2 }, steps: ['n0c0', 'n0c1', 'n1c1'] },
    // level 2 "find the way": only the cell he is sent to glows; beams stacked in two doorways (the cells' ceilings waiting to go up — המחשה);
    // a hatch takes him up only, so a wrong climb is a dead end (brought back to the step's start). Level 3 "by name": no light at all,
    // the cell named and the floors' plan shown until he moves; three doorways blocked; then the mesibah to the roofs as before.
    2: { start: { room: 'heichal', x: -103, z: -7.5, yaw: -Math.PI / 2 }, steps: ['n0c0', 'n1c3', 'n2c1'], mode: 'beacon', blocked: ['n0d1', 'n2d1'] },
    3: { start: { room: 'n0c1', x: -113.4, z: -19.5, yaw: Math.PI }, steps: ['n1c3', 'n2c0', { cut: 1, room: 'n0c0', x: -103, z: -19.5, yaw: -Math.PI / 2 }, 'mLand', 'rNW', 'rSW', 'upDoor'], mode: 'name', blocked: ['n0d2', 'n1d1', 'n2d2'] },
  };
  // the camera (spec "taim:cam"): isometric from the north-east, 30° over; 10 amot from the aim keeps him 120 dp tall (lens 40°)
  const tcam = { el: 48, dist: 16, dir: [0.7071, -0.7071], fov: 40, lift: 1.2 };
  const west = { x0: -171, x1: -165, z0: -16, z1: 16, per: [3, 3, 2] };   // ("שלשה על גבי שלשה ושנים על גביהן", Middot 4:3)
  const wing = { n: { z0: -35, z1: -10 }, s: { z0: 10, z1: 35 }, x0: -176, x1: X1, outer: [-27, -22], mWall: [-35, -30], drain: [27, 30] };
  const taim = { floors: FLOORS, roof: ROOF, inner: IN, outer: OUT, cellLen: CL, part: PW, doorW: DW, cells: [0, 1, 2, 3, 4].map(cellX), rooms, routes, cam: tcam, west, wing,
    junction: { x0: -108, x1: X1, z0: OUT, z1: IN[0] }, pishpash: { x0: -93.6, x1: -92, z0: -9, z1: -7, y0: FL, y1: FL + 4 }, mesibah: { z0: MZ[0], z1: MZ[1], x0: -171, x1: -98 },
    upDoor: { x0: -150.2, x1: -147.8, z: 16, poles: [[-150.6, 16.6], [-147.4, 16.6]] }, r: 0.45, h: 2.4 };
  // the carpenters' yard: in the wood chamber of the women's court (the chamber's free north-east part, away from stage 05's trestles
  // at (121, −46), its clean pile (128, −44) and its door 117 … 125 on z −29.5)
  const WC = S05.chambers.find((c) => c.id === 'wood');
  const yard = { chamber: [WC.x0, WC.z0, WC.x1, WC.z1], floor: S05.court.floor, bench: { x: 134, z: -40, len: 7, w: 1.6, h: 1.1 }, pile: [138.6, -40], chips: [130.4, -42.6], stand: [134, -37.4], face: [134, -40],
    cam: [[134.9, 8.6, -34.6], [134, 7.2, -40]] };   // (45° over the board, 15° from its side — the spec's view)
  // the two ceilings (Middot 4:6: כיור 1, בית דלפה 2, תקרה 1, מעזיבה 1) over the Heichal and the Kodesh, x −159 … −98, z ±10
  const tikra = { x0: KD.x0, x1: H.x1, z0: H.z0, z1: H.z1, one: [62, 63, 65, 66, 67], two: [107, 108, 110, 111, 112], upper: UPPER_OPENINGS.y };
  // the gilding: the inner faces of the three walls, y 22 … 62; segments in a row along each (המחשה), the mask's track, the doors
  const zahav = {
    north: { face: H.z0, axis: 'x', a0: H.x0, a1: H.x1, y0: FL, y1: H.y1, n: 4, normal: [0, 1] },
    east: { face: H.x1, axis: 'z', a0: H.z0, a1: H.z1, y0: FL, y1: H.y1, n: 6, normal: [-1, 0], line: HD.y1 },   // (line: the inner leaves' tops: level 2's band runs along it)
    south: { face: H.z1, axis: 'x', a0: H.x0, a1: H.x1, y0: FL, y1: H.y1, n: 8, normal: [0, -1] },
    seg: { y0: 30, y1: 38 },   // (the band he gilds by hand, eye height on the scaffold: the rest gilds itself by the same strokes — המחשה)
    doors: { inner: { hinge: [[H.x1, -5], [H.x1, 5]], lie: [[-10, -5], [5, 10]], y0: HD.y0, y1: HD.y1, w: 5 }, outer: { hinge: [[-92, -5], [-92, 5]], lie: [-97, -92] } },
    mask: { x: H.x1 - 0.05, z: [-5, 5], y: HD.y1 },
    scaffold: { north: [-118, -8.2], east: [-99.8, 0], south: [-118, 8.2], h: 8 },
    seam: { x: -118, z: H.z1, y0: 32, y1: 36 },
    cam: { north: [[-118, 34.6, 2.4], [-118, 34, -10]], east: [[-110.5, 34.6, 0], [-98, 34, 0]], south: [[-118, 34.6, -2.4], [-118, 34, 10]] },
  };
  const roof = { y: S13.front.roof, parapet: S13.front.parapet, top: S13.front.top, spikes: { n: 24 } };
  const S14 = {
    stage: 14, name: 'ההיכל', floor: F, hallFloor: FL, heichal: { x0: H.x0, x1: H.x1, z0: H.z0, z1: H.z1, y0: H.y0, y1: H.y1 }, kodesh: { x0: KD.x0, x1: KD.x1 },
    taim, yard, tikra, zahav, roof,
    stands: { taim: [-90, -8.6], hakzaa: yard.stand, zahav: [-104, 0] },
    champion: [-62, -24], start: [-70, 20],
    cam: { open: [[-60, 120, 90], [-130, 40, 0]], end: { c: [-128, 60, 0], R: 80, y: 120 } },
  };
  const E = [];
  const e3 = (id, kind, p, y, label, src, extra) => E.push(ent(id, kind, p[0], p[1], label, src, { y, extra }));
  for (const R of rooms) { const [x0, z0, x1, z1] = R.r; e3(`taim:${R.id}`, R.kind === 'door' ? 'doorway' : R.kind, [(x0 + x1) / 2, (z0 + z1) / 2], typeof R.y === 'number' ? R.y : R.y.x1, `מקום במבוך (${R.kind}): x ${x0} עד ${x1}, z ${z0} עד ${z1}`, R.kind === 'cell' ? 'מדות ד, ג–ד (האורך המחשה)' : R.id.startsWith('m') || R.id.startsWith('r') ? 'מדות ד, ה ו-ז (הצורה המחשה)' : 'מדות ד, ג; תמיד ג, ז (המקום המחשה)', { box: [x0, z0, x1, z1] }); }
  for (const R of rooms) if (R.hatch) e3(`taim:hatch:${R.id}`, 'hatch', [R.hatch.x, R.hatch.z], R.y, 'פתח בתקרת התא אל התא שמעליו', 'מדות ד, ג ("אחד לתא שעל גביו"; המקום המחשה)');
  e3('taim:west', 'cells', [(west.x0 + west.x1) / 2, 0], FL, 'שמונה תאי המערב, שלושה, שלושה ושניים', 'מדות ד, ג');
  e3('taim:south', 'cells', [-130, 19], FL, 'חמישה עשר תאי הדרום, תמונת ראי', 'מדות ד, ג');
  e3('taim:upDoor:poles', 'pole', taim.upDoor.poles[0], ROOF, 'שני כלונסות ארז סטטיים בפתח העלייה', ILL);
  e3('hakzaa:yard', 'yard', [(WC.x0 + WC.x1) / 2 + 6, -40], yard.floor, 'חצר הנגרים, בלשכת דיר העצים שבעזרת הנשים, מחוץ לעזרה', 'מדות ב, ה; מלכים א ו, ז (המקום המחשה)');
  e3('hakzaa:bench', 'bench', [yard.bench.x, yard.bench.z], yard.floor, 'ספסל הנגרים והכנות', ILL);
  e3('hakzaa:pile', 'pile', yard.pile, yard.floor, 'ערמת הקרשים', ILL);
  e3('hakzaa:chips', 'chips', yard.chips, yard.floor, 'ערמת השבבים, נשארת בחצר', ILL);
  e3('hakzaa:cam', 'cam', [yard.cam[0][0], yard.cam[0][2]], yard.cam[0][1], 'מצלמת ההקצעה: 45° מעל הלוח, 15° מהצד', ILL);
  e3('tikra:1', 'ceiling', [(tikra.x0 + tikra.x1) / 2, 0], 62, 'התקרה הראשונה: כיור, בית דלפה, תקרה, מעזיבה, y 62 עד 67', 'מדות ד, ו');
  e3('tikra:2', 'ceiling', [(tikra.x0 + tikra.x1) / 2, 0.5], 107, 'התקרה השנייה, y 107 עד 112', 'מדות ד, ו');
  for (const k of ['north', 'east', 'south']) { const W = zahav[k]; e3(`zahav:${k}`, 'gildwall', W.axis === 'x' ? [(W.a0 + W.a1) / 2, W.face] : [W.face, (W.a0 + W.a1) / 2], W.y0, `הקיר להזהבה (${k}), ${W.n} מקטעים`, 'מדות ד, א (המקטעים המחשה)'); }
  e3('doors:inner', 'door', [H.x1, 0], HD.y0, 'שתי הדלתות הפנימיות, פתוחות 180° ונחות על הכותל המזרחי מבפנים', 'מדות ד, א (הרוחב והפתיחה המחשה)');
  e3('doors:outer', 'door', [-92, 0], HD.y0, 'שתי הדלתות החיצוניות, פתוחות לתוך הפתח', 'מדות ד, א (הרוחב המחשה)');
  e3('zahav:mask:track', 'track', [zahav.mask.x, -5], zahav.mask.y, 'מסלול מסכת העץ לאורך גבול "אחר הדלתות"', ILL);
  for (const [k, p] of Object.entries(zahav.scaffold)) if (Array.isArray(p)) e3(`zahav:scaffold:${k}`, 'scaffold', p, FL, `פיגום נמוך ליד הקיר (${k})`, ILL);
  e3('zahav:seam', 'seam', [zahav.seam.x, zahav.seam.z - 0.01], zahav.seam.y0, 'התפר של הסיום, במרכז הכותל הדרומי', ILL);
  e3('roof:keleorev', 'spikes', [-120, -10.5], roof.parapet, 'קוצי "כלה עורב" על המעקה', 'מדות ד, ו; ברטנורא; מלחמות ה (המספר המחשה)');
  for (const [k, p] of Object.entries(S14.stands)) e3(`stand:${k}`, 'stand', p, k === 'hakzaa' ? yard.floor : FL, `היתד של עבודת ${k}`, ILL);
  e3('champion14', 'seal', S14.champion, F, 'חותם האלוף של שלב 14', ILL);
  e3('stand:start14', 'stand', S14.start, F, 'הכהן בתחילת השלב', ILL);
  return { ...S14, entries: E };
}
// ── h138 ── stage 15 "קודש הקדשים" (spec docs/specs/shlav-15-he.md v4, "המקום בעולם: טבלת הכתובות (BOOK.s15)"). Derived from places.js
// KODESH, AMAH_TRAKSIN, UPPER_OPENINGS and LEVEL — nothing typed twice. The Holy of Holies' room is NEVER drawn (Josephus, Wars 5.219:
// "לא היה בו דבר כלל"): kodesh.void is the box the camera checks against; only the work patch before the teivah's opening is drawn.
function s15(S14) {
  const KD = KODESH, AT = AMAH_TRAKSIN, UO = UPPER_OPENINGS, FL = LEVEL.heichal;
  const ZN = KD.z0, ZS = KD.z1, Y1 = KD.y1, UP = UO.y;
  return {
    src: 'מדות ד, ה; ד, ז; יומא ה, א; נא ע"ב; שקלים ד, ד; ח, ה; כלים א, ט; יוסף, מלחמות ה 219',
    kodesh: { void: { x0: KD.x0, x1: AT.x0 - 0.25, z0: ZN, z1: ZS, y0: FL, y1: Y1 }, room: { x0: KD.x0, x1: KD.x1, z0: ZN, z1: ZS, y0: FL, y1: Y1 } },
    walls: {   // (the faces with the gold plating: Shekalim 4:4; the defects are illustration) — each face's plane and its "into the room" normal
      north: { axis: 'x', face: ZN, normal: [0, 1], a0: KD.x0, a1: KD.x1 },
      west: { axis: 'z', face: KD.x0, normal: [1, 0], a0: ZN, a1: ZS },
      south: { axis: 'x', face: ZS, normal: [0, -1], a0: KD.x0, a1: KD.x1 },
    },
    aliyah: {
      y: UP,
      lul: {   // (three lulin over the north, west and south walls + one over the amah: their number, place and size are illustration; Middot 4:5)
        1: { x: -149, z: ZN + 1, w: 1.5, wall: 'north' }, 2: { x: KD.x0 + 1, z: 0, w: 1.5, wall: 'west' }, 3: { x: -150, z: ZS - 1, w: 1.5, wall: 'south' },
        amah: { x: (AT.x0 + AT.x1) / 2, z: ZN + 1, w: 1, wall: 'amah' },
      },
      pispasin: { x0: AT.x0, x1: AT.x1, z0: ZN, z1: ZS, y: UP },   // (ראשי פספסין: a light row of stones — the form is illustration)
    },
    teivah: { w: 1.2, h: 1.6, cam: { fov: 40, dist: 0.8, patch: 0.35 }, y: { 1: [44, 50, 38], 2: [46, 40, 52, 34], 3: [42, 48, 36, 54, 30] } },
    teivahAmah: { w: 0.8, h: 1.6, x: (AT.x0 + AT.x1) / 2, z: ZN + 1, y: FL + 1, faces: 'east' },
    parochet: { outer: { x: AT.x1, z0: ZN, z1: ZS, y0: FL, y1: Y1, open: 'south' }, inner: { x: AT.x0, z0: ZN, z1: ZS, y0: FL, y1: Y1, open: 'north' }, thick: 0.1 },
    keres: { south: { x: AT.x1 + 0.5, z: ZS - 0.1, y: FL + 2 }, north: { x: AT.x0 + 0.5, z: ZN + 0.1, y: FL + 2 } },
    amah: { x0: AT.x0, x1: AT.x1, z0: ZN, z1: ZS, y: FL, cam: { eye: [AT.x1 + 10, FL + 12, ZS + 6], aim: [(AT.x0 + AT.x1) / 2, FL + 4, 0] } },
    stand: { heichal: { x: AT.x1 + 1.2, z: ZS - 1.2, y: FL } },   // (where the kohen stands in the Heichal by the south wall, before the outer's edge)
  };
}
// ── /h138 ──
// ── /h137 ──

// ── b157 ── Phase B, wave 1 (build 157): the shift's places at night. From the stages' known places (rule 65: every place here before
// code): בית המוקד and its wicket (s04 w4), the kiyor (places.js KIYOR, −63.5, 20), the altar (centre −38, −3.5, top 25; its corners
// x −51.5 … −24.5, z −17 … 10), the kevesh (x −46 … −30, z 42.5 → 10.5), the slaughter rings north of the altar (temple.js: x −47 … −29,
// z −29.5 … −49.5), Nikanor's gate (x ≈ 3). Floors: the Azarah 16.
function sB() {
  const FL = 16, TOP = 25;
  return {
    src: 'תמיד א, א–ד; ב, א–ד; ד, ג; זבחים ה, ד; מידות א, ט',
    floor: FL, top: TOP,
    // (the opening from outside the north wall: the moked's own hall is inside the solid rows of the north chambers in this world)
    moked: { x: -160, z: -70.5, wicket: { x: -157.5, z: -67.5 }, cam: { eye: [-148, 32, -116], aim: [-157, 18, -74] } },
    // the patrol (§3.1): from the north passage into the court, east along the north side, round the rings and the altar's east, the
    // kevesh and the kiyor, to Nikanor and the chavitin's chamber. All on the court's floor (x ≥ −56 in this world: west of it the
    // Ulam's block and the chambers stand solid); the places within the torch's reach of the route
    route: [[-40, -72], [-8, -70], [-4, -48], [-28, -38], [-40, -26], [-20, -22], [-16, 0], [-16, 14], [-24, 46], [-48, 50], [-52, 34], [-48, 24], [-50, 46], [-24, 50], [-10, 30], [-6, 4], [-8, 16]],
    routeW: [[-40, -72], [-8, -72], [-4, -48], [-6, 0], [-8, 16]],
    meet: { x: -8, z: 16 },
    places: {
      kelim: { x: -24, z: -76, group: 'W' }, shulchan2: { x: -30, z: -46, group: 'W' }, tables: { x: -36, z: -44 }, rings: { x: -40, z: -33.5 }, rings2: { x: -42, z: -44 },
      pillar: { x: -34, z: -24 }, kiyor: { x: -56, z: 22 }, kiyorB: { x: -54, z: 28 }, kevesh: { x: -38, z: 44 },
      keveshE: { x: -26, z: 40 }, nikanor: { x: -6, z: 0, group: 'W' }, chavitin: { x: -8, z: 16, group: 'W' },
    },
    kiyor: { x: -63.5, z: 20, stand: { x: -57, z: 20 }, cam: { eye: [-41, 24, 31], aim: [-61, 19.5, 20] } },
    altar: { x: -38, z: -3.5, x0: -51.5, x1: -24.5, z0: -17, z1: 10 },
    deshen: { heap: { x: -36, z: -3.5 }, place: { x: -29.3, z: 32.5 }, stand: { x: -38, z: 14 }, cam: { eye: [-22, 36, -3.5], aim: [-36, 26.8, -3.5] }, down: { eye: [-16, 30, 30], aim: [-34, 18, 30] } },
    maaracha: { x: -29.5, z: -3.5, stand: { x: -38, z: 12 }, cam: { eye: [-14, 37, -3.5], aim: [-30, 25.5, -3.5] } },
    olah: {
      gate: { x: -12, z: 0, stand: { x: -17, z: 0 }, cam: { eye: [-20.2, 21.8, 11], aim: [-11.4, 17, 0.5] } },   // (inside the court, before the gate house: its solid runs x −4 … 10)
      rings: { x: -41, z: -33.5, north: -17, cam: { eye: [-30, 26, -16], aim: [-41, 16, -33.5] } },
      salt: { x: -38, z: 34, cam: { eye: [-24, 27, 40], aim: [-38, 19.5, 34] } },
      pyre: { x: -29.5, z: -3.5, cam: { eye: [-14, 37, -3.5], aim: [-30, 25.5, -3.5] } },
    },
    finale: { eye: [40, 70, 90], aim: [-60, 20, 0] },
  };
}
// ── /b157 ──

// ── b158 ── Phase B wave 2 (build 158): every new place of rank 2 in the book before its code (rule 65). The court's floor 16, the altar's
// top 25 (as sB). The chambers' work happens at their doors in the court where their own rooms are inside the solid rows (המחשה) ──
function sB2() {
  const FL = 16, TOP = 25;
  return {
    src: 'תמיד ב, א–ה; ג, א–ד; ד, ג; יומא ב, א; זבחים ה, ז; מנחות ה; מידות ב, ה; ה, ד',
    floor: FL, top: TOP,
    // station 2: the lot in the Gazit's holy half (stage 07's room, its roof off for the play view from above the north wall)
    payis: { x: -81, z: 70, r: 4.2, cam: { eye: [-81, 47, 59], aim: [-81, 16, 71] }, src: 'יומא ב, א; כה, א; מידות ה, ד' },
    // station 6: the altar's top — the ash field round the תפוח, the sides strip on the west edge, the sovev's ledge
    tapuach: { x: -38, z: -3.5, cell: 1.5, sides: { x: -49.5, z: -3.5 }, sovev: { x: -53, z: 8 }, cam: { eye: [-20, 41, 9], aim: [-39, 25, -3.5] }, src: 'תמיד ב, א–ב' },
    // station 8: the second pyre (SW corner of the top, 4 amot north of the corner), the se'ah by it, the heap of logs
    maaracha2: { x: -49.5, z: 6.5, seah: { x: -43, z: 7.6 }, heap: { x: -44, z: 3 }, great: { x: -29.5, z: -3.5 }, cam: { eye: [-34, 37, 24], aim: [-47, 25, 4.5] }, src: 'תמיד ב, ה' },
    // station 9: barkai on the Heichal's roof, looking east; Hebron SSE of east (yaw +28°), the moon in the west, the shepherds' fire;
    // the lamb in the court before the chamber's door, the gold cup, the upper gate for the three blasts
    barkai: { eye: [-95, 98, -20], far: 900, hebron: { x: 760, z: 400, y: 30 }, fire: { x: 330, z: 640, y: 60 }, moon: { x: -800, z: -60, y: 260 } },
    taleh: { x: -24, z: -58, cam: { eye: [-14, 22, -46], aim: [-25, 17, -58] } },
    shaar: { x: -8, z: 0, cam: { eye: [-30, 40, 30], aim: [-8, 18, 0] } },
    // station 15: the kevesh (x −46…−30, from z 42.5 at the floor up to 10.5 at the top); the parts' places on its west half, from
    // half the kevesh down (z 26.5 … 42.5); the three stability stones on the way
    evarim: { x0: -46, x1: -30, zTop: 10.5, zFoot: 42.5, west: -42.5, start: { x: -38, z: 50 }, stones: [46, 40, 34, 28], cam: { eye: [-14, 30, 48], aim: [-40, 19, 34] }, src: 'תמיד ד, ג; עירובין י, יד' },
    // the cards: Nikanor's gate (the olah's), the court's places for the shelamim, the bowls' table, the pyre; the mincha's table
    card: { gate: { x: -12, z: 0 }, cam: { eye: [-20.2, 21.8, 11], aim: [-11.4, 17, 0.5] }, court: { eye: [-37, 58, -2], aim: [-7, 16, -2] }, table: { x: -18, z: 16, cam: { eye: [-8, 23, 24], aim: [-18, 17, 16] } }, board: { x: -6, z: 6 } },
    // the chambers (rank 2): their doors in the court (המחשה) — the wood chamber in the women's court's NE corner (Middot 2:5),
    // the lambs' chamber of Beit HaMoked (Middot 1:6) at its door, the vessels' chamber by the north passage
    etzim: { x: 118, z: -44, floor: 6, cam: { eye: [128, 20, -30], aim: [116, 7, -44] }, src: 'מידות ב, ה; תענית ד, ה' },
    tlaim: { x: -24, z: -58, cam: { eye: [-14, 22, -46], aim: [-25, 17, -58] }, src: 'מידות א, ו; תמיד ג, ג' },
    kelim: { x: -10, z: -63, cam: { eye: [2, 25, -50], aim: [-11, 16.5, -63] }, src: 'תמיד ג, ד' },
    // the rank-up ceremony: the wood chamber's door bolt, then the camera over the five new stations
    rankUp: { door: { x: 112, z: -44, y: 6 }, tour: [[-81, 16, 70], [-38, 25, -3.5], [-49.5, 25, 6.5], [-95, 95, -20], [-38, 19, 34]] },
  };
}
// ── /b158 ──

// ── b159 ── build 159: Phase B wave 3 = rank 3 "ותיק" (docs/specs/shlav-b-he.md v4.4 §3.3, §3.13, §3.14, §3.22, §3.23, §4.2, §6.1, §6.2;
// the wave's detail docs/brainstorm/shlav-b-gal-3/). The places are the spec's own (§3.x נ.צ rows); the altar's body x −54 … −22,
// z −19.5 … 12.5 (BOOK.s08), its corners on the body 2.5 in, the line (חוט הסיקרא) at y 21, the sovev's ledge at y 21 too.
function sB3() {
  const FL = 16, TOP = 25, LINE = 21;
  return {
    src: 'תמיד ד, א–ג; ה, ב; ז, ג–ד; זבחים ה, ד–ה; ו, ב–ה; מנחות ז; ט; שקלים ה, א–ד; כריתות ו; תענית ד, ה; רמב"ם מעשה הקרבנות ב, ד; יג, ב–ד',
    floor: FL, top: TOP, line: LINE,
    // station 3: the chamber of the chavitin makers by Nikanor's gate, south of it (Middot 1:4 [ב]) — its bench in the court [מח]
    chavitin: { x: -6, z: 12, pan: { x: -4, z: 14 }, cam: { eye: [6, 27, 26], aim: [-6, 17, 12] }, src: 'תמיד א, ג; מנחות יא, ג; רמב"ם מעשה הקרבנות יג, ב–ד' },
    // station 13: the dawn's ring north of the altar, the NE corner (the gift under the line), the SW corner, the south yesod and its holes
    dam: {
      ring: { x: -47, z: -33.5 }, ne: { x: -24.5, z: -17 }, sw: { x: -51.5, z: 10 }, se: { x: -24.5, z: 10 }, nw: { x: -51.5, z: -17 },
      yesodS: { x: -38, z: 12.5 }, holes: { x: -53.5, z: 12 }, line: LINE,
      cam: { ring: { eye: [-40, 22, -27], aim: [-47, 16.8, -33.5] }, ne: { eye: [0, 26, -40], aim: [-24.5, 20, -17] }, sw: { eye: [-76, 26, 33], aim: [-51.5, 20, 10] }, se: { eye: [-2, 28, 33], aim: [-24.5, 22.5, 10] }, yesod: { eye: [-68, 24, 28], aim: [-53.5, 17, 12] } },
      src: 'תמיד ד, א; זבחים ה, ד; מידות ג, א–ב',
    },
    // station 14: the marble tables (x −50 … −26, z −56), the hooks and dwarf pillars (z −60), the rinsing chamber's door
    nituach: { x: -38, z: -56, x0: -50, x1: -26, hooks: -60, rinse: { x: -61.5, z: -62 }, cam: { eye: [-38, 30, -40], aim: [-38, 16.5, -57] }, src: 'תמיד ד, ב–ג' },
    // station 22: the parts on the kevesh's west (BOOK.sB2.evarim) up to the great pyre on the top
    haalaa: { pyre: { x: -29.5, z: -3.5 }, kevesh: { x: -42.5, z: 30 }, cam: { eye: [-14, 40, 12], aim: [-30, 25, -3.5] }, src: 'תמיד ה, ב; ז, ג' },
    // station 23: the SW corner's cups (the wine), the table of the fats (the two trumpets), the Levites' duchan by the Ulam's steps
    nisuch: { cups: { x: -49.1, z: 9.3, y: TOP }, chalavim: { x: -56, z: 8 }, duchan: { x: -8.5, z0: -25, z1: 25 }, people: { x: 8, z: 0 },
      cam: { pour: { eye: [-60, 33, 24], aim: [-49.1, 25, 9.3] }, song: { eye: [-40, 34, 42], aim: [-30, 17, 0] }, high: { eye: [40, 90, 70], aim: [-30, 16, 0] } }, src: 'תמיד ז, ג–ד; סוכה ה, ה' },
    // the cards of rank 3: the corners of the bird offerings (SW under the line, SE over it), the scale's table at Nikanor (BOOK.sB2.card)
    card3: { swLow: { x: -51.5, z: 10, y: 18.5 }, seHigh: { x: -24.5, z: 10, y: 23 }, scale: { x: -16, z: 14 }, north: { x: -38, z: -40 }, cam: { birds: { eye: [-38, 30, 36], aim: [-38, 20, 10] }, scale: { eye: [-6, 22, 24], aim: [-16, 17, 14] }, north: { eye: [-20, 34, -16], aim: [-38, 16, -40] } }, src: 'זבחים ה, ה; ו, ב–ה; מנחות ז; קינים א' },
    // the chambers of rank 3 (their work at the door in the court, [מח]): the seals, the dresser, Beit Avtinas
    chotamot: { x: -70, z: 62, cam: { eye: [-57, 26, 49], aim: [-70, 17, 62] },   // (the probe: the eye stood outside the court's wall)
      src: 'שקלים ה, א; ה, ג–ד' },
    malbish: { x: -70, z: 44, cam: { eye: [-58, 24, 40], aim: [-70, 17.8, 44] }, src: 'שקלים ה, א; תמיד ה, ג' },   // (the probe: at (5, −12) it stood in the Ulam's porch; moved to the court's west, by the seals' chamber)
    avtinas: { x: -38, z: 71, y: 50, door: { x: -38, z: 62 }, cam: { eye: [-29, 26, 48], aim: [-38, 17, 62] }, src: 'שקלים ה, א; יומא א, ה; כריתות ו, א–ב' },
    // layer 3, the wood caravan: the map round Jerusalem (the camera high over the Mount); the map's grid on the screen
    shayara: { cam: { eye: [420, 900, 700], aim: [0, 0, 0] }, src: 'תענית ד, ה' },
    // the rank-up ceremony "ותיק": the sudar handed at the SW corner, then the camera over the five new stations
    rankUp: { corner: { x: -51.5, z: 10, y: TOP }, tour: [[-6, 16, 12], [-24.5, 21, -17], [-38, 16, -56], [-29.5, 25, -3.5], [-49.1, 25, 9.3]] },
  };
}
// ── /b159 ──

// ── b160 ── build 160: Phase B wave 4 = rank 4 "מומחה", the Heichal (docs/specs/shlav-b-he.md v4.4 §3.10–3.12, §3.17–3.18, §4.2, §6.1,
// §6.2; the wave's detail docs/brainstorm/shlav-b-gal-4/). The Heichal from places.js: inside x −138 … −98, z ±10, floor y 22; its door
// (the great gate) x −98 … −92, z ±5, 20 high; the wicket and the cell north of it (Tamid 3:7: "בא לו לפשפש הצפוני... נכנס לתא ומן
// התא להיכל"), places [מח] by the spec's rows. The menorah (−125, 7.5), its stone (−122.8, 7.5), the golden altar (−121, 0), the table
// (−125, −7.5): places.js (illustrations). The machta's pour at the kevesh's foot and the amah south of the altar: the spec's rows.
/* ── b161 ── BOOK.sB5 — Phase B wave 5 = rank 5 "מצטיין המשמרת" (docs/specs/shlav-b-he.md v4.4 §7, §13.1 item 5; the wave's detail
 * docs/brainstorm/shlav-b-gal-5/). Every place is the spec's §7 table (the Gazit, the Heichal's vessels, the Ulam's steps, the women's
 * court's chambers, the gate of Nikanor) or marked [מח] (an illustration of ours, checked against the built world of build 151). */
function sB5() {
  const FL = 16, HF = 22, GA = B160_GALTAR, MN = B160_MENORAH, ST = ULAM_STEPS;
  return {
    src: 'תמיד ה, א–ב; ו, ב–ג; ז, ב; ג, ט; נזיר ו, ז–ט; נגעים יד, ט–י; זבחים ה, ח; שקלים א, א; ה, א; ח, ה; יומא כ, ב; עא, ב',
    floor: FL, hfloor: HF,
    // station 16: the lots' circle in the Gazit (the payis of wave 2 stands at the same spot)
    gazit: { x: -81, z: 70, r: 5.2, stand: { x: -81, z: 63.5 }, cam: { eye: [-81, 40, 58], aim: [-81, 16, 70.5] }, src: 'תמיד ה, א–ב; יומא כו, א' },
    // stations 19 and 20: the golden altar (places.js GOLD_ALTAR); the priests withdraw to between the Ulam and the altar (Tamid 6:3)
    ketoret: { x: GA.x, z: GA.z, y: HF + GA.h, stand: { x: GA.x + 2.2, z: GA.z - 1.4 }, cam: { eye: [GA.x + 2.6, HF + 3.8, GA.z - 1.6], aim: [GA.x, HF + GA.h, GA.z] },
      out: { eye: [-60, 60, 34], aim: [-110, 40, 0] }, withdraw: { x: -70, z: 0 }, src: 'תמיד ו, ב–ג' },
    // station 21: the Ulam's steps (x −76 at the top … −55 at the foot); the five stand south of their brothers; the people east of the steps
    birkat: { steps: { x0: ST.x0, x1: ST.x1, z0: -12, z1: 12, top: HF, foot: FL }, row: [-6, -3, 0, 3, 6].map((z) => ({ x: -74.5, z })), people: { x: -40, z: 0 },
      cam: { eye: [-36, FL + 3, 2], aim: [-74, HF + 2.4, 0] }, near: { eye: [-60.5, HF + 3.4, 1.2], aim: [-74.5, HF + 2.3, 0] }, sun: { eye: [-30, 60, 40], aim: [-70, 20, 0] }, src: 'תמיד ז, ב' },
    // station 24: the menorah in the evening (places.js MENORAH, MENORAH_STONE); the way out to the outer altar for level C
    menorah: { x: MN.x, z: MN.z, top: HF + MN.h, stone: { x: -122.8, z: MN.z }, stand: { x: -121.6, z: MN.z - 1.5 }, altar: { x: -38, z: -3.5, y: 25 }, door: { x: -95, z: 0 },
      cam: { eye: [MN.x + 3.4, HF + 4.2, MN.z - 2.8], aim: [MN.x, HF + MN.h - 0.2, MN.z] }, front: { eye: [MN.x + 0.3, HF + 4.3, MN.z - 4.9], aim: [MN.x + 0.3, HF + 2.5, MN.z] }, night: { eye: [80, 160, 160], aim: [-80, 30, 0] }, src: 'תמיד ג, ט; ו, א' },
    // the cards of rank 5: the Nazirites' chamber (SE of the women's court) and its cauldron, the lepers' chamber (NE) and Nikanor's gate,
    // the altar's yesod (none under the SE horn, Middot 3:1)
    card5: { nezirim: { x: 122, z: 48.5, pot: { x: 119, z: 46 } }, metzoraim: { x: 25, z: -48.5 }, nikanor: { x: -6, z: 0 }, yesodSE: { x: -24.5, z: 10 }, yesodW: { x: -51.5, z: -3.5 }, sovev: 23,
      cam: { nazir: { eye: [132, 26, 60], aim: [120, 17, 47] }, gate: { eye: [8, 20, 8], aim: [-5, 18, 0] }, yesod: { eye: [-20, 19, 20], aim: [-38, 17, 6] } }, src: 'מידות ב, ה; ג, א; נזיר ו, ח; נגעים יד, ח–ט; זבחים ה, ח' },
    // the chambers of rank 5: the curtain mended in place, at the Heichal's west end [מח: the spot]; the crier on the duchan's step
    parochet: { x: -136.5, z: 0, y: HF, cam: { eye: [-131, HF + 4, 3], aim: [-137.5, HF + 4, 0] }, src: 'שקלים ה, א; ח, ה; יומא עא, ב' },
    karoz: { at: { x: -10, z: 0, y: FL + 1.5 }, kohanim: { x: -38, z: 20 }, leviim: { x: -8.5, z: -18 }, israel: { x: -2, z: 14 },
      cam: { eye: [-32, 27, 12], aim: [-8, 17.5, 0] }, src: 'שקלים ה, א; יומא כ, ב; תמיד ג, ח' },
    // layer 3: the roads and graves, the flock to the sheep gate (the map round Jerusalem, as the water works)
    map: { cam: { eye: [420, 900, 700], aim: [0, 0, 0] }, sheepGate: { x: 60, z: -150 }, src: 'שקלים א, א; מועד קטן א, ב; מעשר שני ה, א; נחמיה ג, א' },
    // the rank-up ceremony "מצטיין המשמרת": the lot stops on him in the Gazit, then the five new stations
    rankUp: { gazit: { x: -81, z: 70, y: FL }, tour: [[-81, FL + 2, 70], [GA.x, HF + 2, GA.z], [GA.x, HF + 3, GA.z], [-70, HF + 2, 0], [MN.x, HF + 3, MN.z]] },
  };
}
function sB4() {
  const FL = 16, TOP = 25, HF = 22, H = HEICHAL, HD = HEICHAL_DOOR, MN = B160_MENORAH, ST = B160_STONE, GA = B160_GALTAR, SH = B160_SHULCHAN, G = B160_GATES;
  return {
    src: 'תמיד ג, ו–ט; ה, ה–ו; ו, א; מידות א, ד; א, ט; זבחים ה, ג; י, ד; צג, ב; מנחות יא, א–ד; צד, א; ויקרא יב; שקלים ה, א; ירושלמי שקלים ה, א; יומא לא, א',
    floor: FL, top: TOP, hfloor: HF,
    heichal: { x0: H.x0, x1: H.x1, z0: H.z0, z1: H.z1, y0: HF },
    // station 10: the great gate (its leaves hinge at the inner face x −98, z ±5), the north wicket in the Ulam's face and the cell
    shaar: { gate: { x: H.x1, z: 0, y: HF, w: HD.z1 - HD.z0, h: HD.y1 - HD.y0 }, wicket: { x: -93, z: -8 }, ta: { x: -95, z: -12 }, stand: { x: -104, z: -3 },
      cam: { key: { eye: [-106, HF + 5, -6.5], aim: [-98.2, HF + 3.6, -1] }, gate: { eye: [-116, HF + 8, 0], aim: [-98, HF + 6, 0] }, jericho: { eye: [60, 140, 40], aim: [400, 0, 0] } },
      src: 'תמיד ג, ו–ח' },
    // station 11: the golden altar, a cubit square and two high (places.js GOLD_ALTAR)
    zahav: { x: GA.x, z: GA.z, y: HF + GA.h, w: GA.w, stand: { x: GA.x + 2.2, z: GA.z + 1.6 }, cam: { eye: [GA.x + 2.4, HF + 4.2, GA.z + 1.6], aim: [GA.x, HF + GA.h, GA.z] }, src: 'תמיד ג, ט; ו, א' },
    // station 12: the menorah and the stone of three steps before it (places.js MENORAH, MENORAH_STONE); the lamps run east–west (Rashi Shabbat 22b)
    nerot: { x: MN.x, z: MN.z, top: HF + MN.h, stone: { x: ST.x, z: ST.z }, stand: { x: ST.x + 1.2, z: ST.z - 1.5 }, cam: { eye: [MN.x + 3.2, HF + 4.4, MN.z - 2.6], aim: [MN.x, HF + MN.h - 0.1, MN.z] }, front: { eye: [MN.x + 0.3, HF + 4.3, MN.z - 4.9], aim: [MN.x + 0.3, HF + 3.65, MN.z] }, src: 'תמיד ג, ט; רמב"ם תמידין ג, יב–יד; ו, ג–ד' },
    shulchan: { x: SH.x, z: SH.z },
    // station 17: the second pyre on the altar's top, the pour at the kevesh's foot, the amah south of it
    machta: { pyre: { x: -49.5, z: 6.5 }, pour: { x: -38, z: 14 }, amah: { x: -54.6, z: 12 }, stand: { x: -36, z: 17 }, cam: { eye: [-33, FL + 7, 21], aim: [-39, FL + 0.6, 13] }, src: 'תמיד ה, ה; יומא ד, ד' },
    // station 18: the throw between the Ulam and the altar (x −76 … −55, z −10 … 10)
    magrefa: { zone: { x0: -76, x1: -55, z0: -10, z1: 10 }, from: { x: -57, z: 0 }, stand: { x: -56, z: 2 }, cam: { eye: [-50, FL + 3.2, 3], aim: [-66, FL, 0] }, high: { eye: [60, 160, 120], aim: [-60, 16, 0] }, src: 'תמיד ה, ו' },
    // the cards of rank 4: the sovev's four corners (Rambam Maaseh haKorbanot 5:10: from the SE round to the SW), the gate of Nikanor
    card4: { corners: { se: { x: -24.5, z: 10 }, ne: { x: -24.5, z: -17 }, nw: { x: -51.5, z: -17 }, sw: { x: -51.5, z: 10 } }, sovev: 23, nikanor: { x: -6, z: 0 }, north: { x: -38, z: -40 },
      cam: { sovev: { eye: [-14, 36, 28], aim: [-38, 23, -3.5] }, gate: { eye: [8, 22, 10], aim: [-4, 17, 0] } }, src: 'זבחים ה, ג; צג, ב; י, ד; סוטה א, ה' },
    // the chambers of rank 4: the shewbread makers (בית גרמו), Ben Achiya's, and the locking (בית המוקד, the court's seven gates)
    lechem: { x: -148, z: -63, door: { x: -148, z: -56 }, cam: { eye: [-138, 26, -44], aim: [-148, 17, -57] }, src: 'מנחות יא, א–ד; צד, א; שקלים ה, א' },
    benachiya: { x: -55, z: -62, door: { x: -55, z: -56 }, cam: { eye: [-45, 25, -44], aim: [-55, 17, -57] }, src: 'שקלים ה, א; ירושלמי שקלים ה, א' },
    neilah: { moked: { x: -160, z: -70.5 }, gates: [['moked', G.moked], ['korban', G.korban], ['nitzotz', G.nitzotz], ['nikanor', G.nikanor], ['mayim', G.mayim], ['bechorot', G.bechorot], ['delek', G.delek]].map(([k, p]) => ({ k, x: p.x, z: p.z })),
      cam: { night: { eye: [60, 240, 200], aim: [-70, 16, -12] } }, src: 'מידות א, ד; א, ט; שקלים ה, א' },
    // layer 3: the water works on the map round Jerusalem (the camera high over the Mount, as the caravan's)
    mayim: { cam: { eye: [420, 900, 700], aim: [0, 0, 0] }, src: 'שקלים ה, א; ירושלמי שקלים ה, א; יומא לא, א' },
    // the rank-up ceremony "מומחה": the two keys at the great gate, then the five new stations
    rankUp: { gate: { x: -92, z: 0, y: HF }, tour: [[-98, HF + 4, 0], [GA.x, HF + 2, GA.z], [MN.x, HF + 3, MN.z], [-38, FL, 14], [-66, FL, 0]] },
  };
}
// ── /b160 ──

// ── b162 ── build 162: Phase B wave 6 = the calendar (docs/specs/shlav-b-he.md v4.4 §2, §5.1–5.3; the wave's detail
// docs/brainstorm/shlav-b-gal-6/, tools 9.0–9.5). Every place is either one the world already has (the table in the Heichal, the
// Ulam's tables, the SW cups, the altar's corners, the kevesh, the slaughter rings, the SW corner of the Mount with its trumpeter's
// place from stage 01, the oil chamber of the women's court from stage 05) or a new one checked against the built world (build 151):
// the day's board in בית המוקד by the wicket, the rows of the Pesach kitot north of the altar, the bull's 24 at the kevesh's foot, the
// Water Gate on the court's south side, and layer 3's map points (the Shiloach, the Omer field, the beacons' five hills) [מח].
function sB6() {
  const FL = 16, TOP = 25, HF = 22, SH = B160_SHULCHAN;
  return {
    src: 'מנחות יא, ז; סוכה ד, ט; ה, ה–ח; פסחים ה, ה–י; מנחות ו, ז; י, א–ד; ראש השנה ב, ב–ד; יומא ב, ז; חגיגה א, א–ו; זבחים ה, ו–ז; י, ב; שבת כא, ב; מנחות כח, ב; מידות א, ו',
    floor: FL, top: TOP, hfloor: HF,
    // the day's board: a wooden board on the wall of בית המוקד, by the wicket (the child passes it before the shift) [מח]
    luach: { x: -158.5, z: -64.5, y: FL, cam: { eye: [-151, FL + 4.5, -58], aim: [-158.5, FL + 2.2, -64.5] } },
    // Shabbat: the table in the Heichal (north side), the two tables in the Ulam (marble for the new, gold for the old: Menachot 11:7)
    panim: { table: { x: SH.x, z: SH.z, y: HF + 1.4 }, marble: { x: -89.5, z: -7 }, gold: { x: -89.5, z: 7 }, north: { x: SH.x, z: SH.z - 2.2 }, south: { x: SH.x, z: SH.z + 2.2 },
      cam: { eye: [SH.x + 3.6, HF + 4.6, SH.z + 0.2], aim: [SH.x, HF + 1.2, SH.z] }, near: { eye: [SH.x + 6.4, HF + 4.6, SH.z + 0.3], aim: [SH.x, HF + 2.5, SH.z] }, src: 'מנחות יא, ז; יומא לג, ב' },
    // the bread's division: the incoming mishmar in the north, the outgoing in the south (Sukkah 5:8), on the Ulam's floor [מח]
    chaluka: { table: { x: -89.5, z: 7 }, north: { x: -84, z: -9 }, south: { x: -84, z: 9 }, cam: { eye: [-80, FL + 12, 12], aim: [-89.5, FL + 6.5, 7] }, near: { eye: [-78.6, HF + 6, 7.4], aim: [-89.5, HF + 1.6, 7] }, src: 'סוכה ה, ז–ח' },
    // the Shabbat musaf: two lanes — the north rings to the NE corner, the kevesh to the top — the Levites on the duchan
    musafs: { laneA: { x: -42, z: -33.5 }, laneB: { x: -38, z: 30 }, ne: { x: -24.5, z: -17 }, top: { x: -38, z: -3.5 }, duchan: { x: -8.5, z: 0 },
      cam: { eye: [-6, 44, 40], aim: [-38, 20, 0] }, src: 'במדבר כח, ט–י; ראש השנה לא, א' },
    // erev Shabbat: the six blasts from the top of the Mount's SW corner (the trumpeter's place of stage 01) over the city
    tekiot: { x: -298.4, z: 398.4, y: 38.2, cam: { eye: [-262, 84, 362], aim: [-470, 0, 560] }, over: { eye: [-330, 70, 430], aim: [-240, 20, 330] }, src: 'סוכה ה, ה; שבת לה, ב; מלחמות ד, ט, יב' },
    // Rosh Chodesh: the 24 carriers stand by the parts at the kevesh's foot, then go up as one line
    par: { foot: { x: -38, z: 46 }, top: { x: -38, z: 12 }, cam: { eye: [-12, 30, 64], aim: [-38, 18, 34] }, src: 'יומא ב, ז; במדבר כח, יא–טו; י, י' },
    // Pesach: the rows of kohanim from the slaughter rings (north) to the altar's north base; the doors of the court
    kitot: { rows: [{ x: -44, z0: -30, z1: -20 }, { x: -32, z0: -30, z1: -20 }], yesod: { x: -38, z: -19.5 }, gate: { x: 3, z: 0 },
      cam: { eye: [-14, 32, -48], aim: [-38, 17, -25] }, near: { eye: [-28.6, 21.4, -35.3], aim: [-38, 18.3, -26.3] }, src: 'פסחים ה, ה–י' },
    // Sukkot: the Water Gate (the court's south side), the cups on the SW corner (the world's own, stage 09)
    sefalim: { gate: { x: B160_GATES.mayim.x, z: B160_GATES.mayim.z }, cups: { x: -49.1, z: 9.3, y: TOP }, cam: { eye: [-60, 33, 24], aim: [-49.1, 25, 9.3] }, walk: { eye: [-40, 40, 110], aim: [-50, 16, 60] }, src: 'סוכה ד, ט' },
    // Chanukah: the oil chamber of the women's court (stage 05's), the menorah, the defiled stones' chamber in בית המוקד (NE room: Middot 1:6)
    pach: { lishka: { x: 22, z: 30 }, menorah: { x: B160_MENORAH.x, z: B160_MENORAH.z }, geniza: { x: -148, z: -63 }, altar: { x: -38, z: -3.5 },
      cam: { lishka: { eye: [34, 28, 10], aim: [22, 14, 32] }, menorah: { eye: [B160_MENORAH.x + 3.2, HF + 4.4, B160_MENORAH.z - 2.6], aim: [B160_MENORAH.x, HF + 2.6, B160_MENORAH.z] }, altar: { eye: [-14, 40, 28], aim: [-38, 20, -3.5] } },
      src: 'שבת כא, ב; מנחות כח, ב; מידות א, ו; מקבים א ד' },
    // the regel queue at Nikanor's gate and the family's table in the court of Israel [מח]
    regel: { gate: { x: -6, z: 0 }, table: { x: 30, z: 20 }, cam: { eye: [18, 26, 26], aim: [-4, 17, 4] }, src: 'חגיגה א, א–ו' },
    // layer 3, the map round Jerusalem (as the caravan's): the Shiloach, the Omer field, the beacons' hills [מח: map points]
    map: { cam: { eye: [420, 900, 700], aim: [0, 0, 0] }, shiloach: { x: 120, z: 900 }, omer: { x: 1400, z: 300 },
      hills: [['הר המשחה', 700, 0], ['סרטבא', 5200, -9000], ['גרופינא', 9800, -15000], ['חוורן', 16000, -20000], ['בית בלתין', 23000, -27000]], src: 'ראש השנה ב, ד; מנחות י, ב' },
  };
}
// ── /b162 ──

// ── b163 ── build 163: Phase B wave 7 = together (docs/specs/shlav-b-he.md v4.4 §9, §13.1 item 7; the wave's detail
// docs/brainstorm/shlav-b-gal-7/, tools 9.0–9.7). Every new place checked against the built world (sB … sB6): the kevesh's top end
// z 10.5 at the altar's top 25; the slaughter rings (−41, −33.5); the marble tables (−36, −44); the altar's west edge x −51.5 and the
// Ulam's steps west of it; בית המוקד (−160, −70.5) with wave 6's board on its wall (−158.5, −64.5).
function sB7() {
  const FL = 16, TOP = 25;
  return {
    src: 'פסחים ה, ו; תמיד ד, ג; מידות א, ט; תוספתא שקלים ב, טו; ברכות יב, א; רמב"ם תמידין ומוספין ו, ג–ד',
    floor: FL, top: TOP,
    // the four handoff shelves [מח: the shelf; the passing itself is Pesachim 5:6 / Tamid 4:3]
    madaf: {
      etzim: { x: -35.5, z: 13, y: TOP, from: { x: -38, z: 44 }, to: { x: -29.5, z: -3.5 }, cam: { eye: [-20, 34, 30], aim: [-36, 24, 12] } },
      mizrak: { x: -31, z: -26, y: FL, from: { x: -41, z: -33.5 }, to: { x: -24.5, z: -17 }, cam: { eye: [-16, 28, -40], aim: [-32, 17, -26] } },
      evarim: { x: -33, z: -40, y: FL, from: { x: -36, z: -44 }, to: { x: -38, z: 34 }, cam: { eye: [-18, 28, -52], aim: [-34, 17, -40] } },
      machta: { x: -53.5, z: 6, y: FL, from: { x: -49.5, z: 6.5 }, to: { x: -98, z: 0 }, cam: { eye: [-44, 26, 22], aim: [-54, 17, 5] } },
    },
    // the roles board on the wall of בית המוקד, beside wave 6's day board [מח]
    tafkidim: { x: -161.5, z: -64.5, y: FL, cam: { eye: [-153, FL + 4.5, -58], aim: [-161.5, FL + 2.2, -64.5] } },
    // the marble slab, a cubit square with its ring, and the chain of the court's keys under it (Middot 1:9) — in the moked's floor
    tavla: { x: -163, z: -68.5, y: FL, cam: { eye: [-158, FL + 6, -63], aim: [-163, FL, -68.5] } },
    // the band's flag on its pole by the wicket; the three hooks of the week's deeds [מח]
    mot: { x: -155.5, z: -66, y: FL, h: 7, cam: { eye: [-146, FL + 6, -56], aim: [-155.5, FL + 4.5, -66] } },
    // the week's locked chamber: one of the built chambers' doors in turn, by the week's number [מח]
    neula: [
      { name: 'לשכת הכלים', x: -10, z: -63, cam: { eye: [2, 25, -50], aim: [-11, 16.5, -63] } },
      { name: 'לשכת הטלאים', x: -24, z: -58, cam: { eye: [-14, 22, -46], aim: [-25, 17, -58] } },
      { name: 'לשכת בן אחיה', x: -55, z: -56, cam: { eye: [-45, 25, -44], aim: [-55, 17, -57] } },
      { name: 'בית גרמו', x: -148, z: -56, cam: { eye: [-138, 26, -44], aim: [-148, 17, -57] } },
    ],
    // the mishmar change: the outgoing head hands the ring of keys to the incoming on the Ulam's floor (Berachot 12a; the keys
    // Middot 1:9) [מח: the handing of the keys at the change]
    chilufa: { out: { x: -84, z: 9 }, in: { x: -84, z: -9 }, cam: { eye: [-72, FL + 9, 0], aim: [-86, FL + 6, 0] } },
  };
}
// ── /b163 ──

// ── b164 ── build 164: Phase B wave 8 = the remaining festivals, the shekel year, hakhel, and the closing flight (docs/specs/shlav-b-he.md
// v4.4 §5.3–5.4, §13.1 item 8; the wave's detail docs/brainstorm/shlav-b-gal-8/, tools 9.0–9.6). Checked against the built world
// (sB … sB7, places.js): the court's axis z 0, east = +x (Nikanor x 3), south = +z (the south gates z 71, the Gazit z 58…82); the altar
// x −51.5 … −24.5 centred −38, its top 25 and the yesod's step; the women's court east of Nikanor, its golden menorah (73.5, 24) of
// stage 05; בית המוקד (−160, −70.5). The two hall games (שערי עולי הרגל, משמרות השומרים) draw their own top-down map: no places here.
function sB8() {
  const FL = 16, TOP = 25, YS = 17;
  return {
    src: 'מנחות ה, ו; יא, א–ד; ביכורים ג; רמב"ם ביכורים ג, ז; ראש השנה ג, ג–ד; ד, ט; יומא ו, ב–ח; ז, ד; סוכה ד, ה; ה, א–ו; נה, ב; פסחים ט, א–ג; רמב"ם שקלים ב, ד–ח; סוטה ז, ח; רמב"ם חגיגה ג, ד',
    floor: FL, top: TOP,
    // Shavuot: the two loaves kneaded and baked in the court's north side by the Ulam [מח: the spot]; the waving east of the altar (Menachot 5:6 "במזרח")
    shtei: { tanur: { x: -70, z: -14, y: FL }, tnufa: { x: -16, z: 6 }, cam: { eye: [-60, FL + 7, -4], aim: [-70, FL + 1.5, -14] }, tcam: { eye: [-4, FL + 6, 14], aim: [-16, FL + 1.5, 6] } },
    // bikkurim: the basket set down by the altar's SW corner (Rambam Bikkurim 3:12 "בצד המזבח") after the waving; the procession enters by Nikanor
    bikurim: { mizbe: { x: -50, z: 12 }, gate: { x: 3, z: 0 }, road: { eye: [60, 34, 40], aim: [10, 16, 0] }, cam: { eye: [-36, 26, 26], aim: [-50, 17, 12] } },
    // Rosh Hashana: the shofar between two trumpets, east of the altar facing the court [מח: the spot]
    tokea: { x: -18, z: 0, y: FL, cam: { eye: [0, FL + 5, 10], aim: [-18, FL + 3, 0] } },
    // Yom Kippur: the people's place in the court of Israel; the Heichal's door (the scarlet tongue, R. Yishmael); the stations' hills on the map [מח: map points]
    yk: { am: { x: -6, z: 12 }, petach: { x: -96, z: 0 }, cam: { eye: [8, FL + 6, 26], aim: [-60, FL + 8, 0] },
      darkiyot: [[300, -1200], [900, -3200], [1600, -5600], [2400, -8200]], map: { eye: [600, 1400, 1200], aim: [1200, 0, -4000] } },
    // Sukkot: the willows stood at the altar's sides on the yesod, heads bent over the top; Motza on the map [מח: the map point]
    arava: { x: -52.5, z: 0, y: YS, side: [[-52.5, -8], [-52.5, 8], [-23.5, -8], [-23.5, 8]], motza: { x: -4200, z: 600 }, cam: { eye: [-70, 30, 22], aim: [-50, 22, 0] } },
    // simchat beit hashoeva: the golden menorah of the women's court (stage 05) and its four ladders; the 15 steps (stage 06) west of it
    shoeva: { menorah: { x: 73.5, z: 24 }, steps: { x: 9, z: 0 }, cam: { eye: [96, 34, 48], aim: [73.5, 30, 24] }, city: { eye: [300, 160, 420], aim: [60, 20, 0] } },
    // the bulls: the round table of the 24 mishmarot's tablets in the Gazit [מח: the table]
    parim: { x: -81, z: 66, y: FL, cam: { eye: [-81, FL + 9, 74], aim: [-81, FL, 66] } },
    // pesach sheni: the gate of the women's court (east), the one kat's row as wave 6's (sB6.kitot)
    pesach2: { gate: { x: 45, z: 0 }, cam: { eye: [60, FL + 6, 10], aim: [45, FL + 2, 0] } },
    // the shekel year: the chamber of the terumah on the court's north side [מח: which door], the money changers' tables (25 Adar) at the women's court
    kupot: { lishka: { x: 10, z: -63 }, shulchani: { x: 40, z: -20 }, cam: { eye: [18, FL + 6, -52], aim: [10, FL + 1.5, -63] } },
    // hakhel: the wooden bima in the middle of the women's court (Rambam Chagiga 3:4; the Mishna: "בעזרה")
    hakhel: { bima: { x: 62, z: 0 }, cam: { eye: [86, 30, 26], aim: [62, 10, 0] } },
    // the closing flight "המקדש שלך חי": over the Mount from the east, low over the House
    chai: { path: [[600, 260, 500], [200, 120, 160], [-20, 70, 60], [70, 135, -190]], aim: [-60, 20, 0] },
  };
}
// ── /b164 ──
// ── m149 ── "מחנה הבונים" (spec docs/specs/machane-habonim-he.md §2.1, §5): the builders' camp at כב־צ9, north of the 500-amah square,
// west of the Mount, over the quarry road. Ten plots 28 × 28 in two columns of five along north–south, a 4-amah path between and
// round them; the main street is the middle path (x −264 … −260). Plot 1 (the west column's southern, nearest the gate) is always the
// player's own until there is a server. The ground's height is NEVER stored here: the camp reads it from the world at run time. המחשה.
function camp() {
  const P = 28, W = 4, MV = OLD5 ? 0 : 30, X0 = -296 + MV, X1 = -228 + MV, Z0 = -476 + MV, Z1 = -312 + MV, CX = -262 + MV, CZ = -394 + MV;   // ── tzevet-5 ── (30 east and south: it stood in the columns of the porticoes; ?olam=old)
  const colX = { w: X0 + W + P / 2, e: X1 - W - P / 2 };   // −278, −246
  const plotZ = (k) => Z1 - W - P / 2 - (k - 1) * (P + W);   // k 1 … 5 from the south: −330, −362, −394, −426, −458
  const plots = {};
  for (let n = 1; n <= 10; n++) {
    const col = n <= 5 ? 'w' : 'e', k = n <= 5 ? n : n - 5, x = colX[col], z = plotZ(k), side = col === 'w' ? 1 : -1;   // (side: the street's side of the plot, +x for the west column)
    plots[n] = { n, col, x, z, x0: x - P / 2, x1: x + P / 2, z0: z - P / 2, z1: z + P / 2,
      stand: { x: CX - side * 1, z }, table: { x: CX - side * 1, z: z + 8 }, face: side };
  }
  const C = {
    src: 'קדמוניות טו, יא, ב (אומנים ועגלות; המחנה עצמו המחשה)',
    centre: { x: CX, z: CZ }, box: { x0: X0, x1: X1, z0: Z0, z1: Z1 }, plot: P, path: W,
    street: { x0: CX - 2, x1: CX + 2, z0: Z0, z1: Z1 },
    gate: { x: CX, z: -314 + MV },
    unload: { x: CX, z: -307 + MV, x0: CX - 4, x1: CX + 4, z0: -310 + MV, z1: -304 + MV },
    road: { from: { x: CX, z: -314 + MV }, to: { x: -120, z: -300 + (MV ? 15 : 0) } },   // (to: BOOK.s01's road:n, the quarry road)
    plots,
    tiers: { a: { area: 12, h: 6 }, b: { area: 20, h: 8 }, c: { area: 28, h: 10 } },
  };
  const E = [];
  const e = (id, kind, x, z, label, more) => E.push(ent(id, kind, x, z, label, ILL, more));
  e('camp', 'camp', CX, CZ, 'מרכז מחנה הבונים: שני טורי המגרשים; דרומה ההר והמקדש');
  e('camp:gate', 'gate', C.gate.x, C.gate.z, 'הכניסה מדרום, תחילת הרחוב הראשי');
  e('camp:street', 'street', CX, (Z0 + Z1) / 2, 'הרחוב הראשי, x −264 עד −260, לכל האורך', { extra: { box: [CX - 2, Z0, CX + 2, Z1] } });
  for (const p of Object.values(plots)) {
    e(`camp:plot:${p.n}`, 'plot', p.x, p.z, `מגרש ${p.n} (${p.col === 'w' ? 'הטור המערבי' : 'הטור המזרחי'}), 28×28`, { extra: { box: [p.x0, p.z0, p.x1, p.z1] } });
    e(`camp:plot:${p.n}:stand`, 'stand', p.stand.x, p.stand.z, `עמדת הכהן מול מגרש ${p.n}`);
    e(`camp:plot:${p.n}:table`, 'table', p.table.x, p.table.z, `שולחן הדגמים של מגרש ${p.n}, ברחוב, צמוד לגבול המגרש`);
  }
  e('camp:unload', 'bay', C.unload.x, C.unload.z, 'מפרץ הפריקה של העגלה, מחוץ למחנה מדרום לכניסה (8×6)', { extra: { box: [C.unload.x0, C.unload.z0, C.unload.x1, C.unload.z1] } });
  e('camp:road', 'road', (C.road.from.x + C.road.to.x) / 2, (C.road.from.z + C.road.to.z) / 2, 'חיבור לדרך המחצבה: מהכניסה אל road:n');
  return { ...C, entries: E };
}
// ── /m149 ──

export const BOOK = makeBook();
