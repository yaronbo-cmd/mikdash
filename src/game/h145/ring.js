/* ── build 145 ── h145/ring.js — the whole soreg ring of stage 03 (docs/specs/shlav-03-he.md nusach 15, §2 the mapping table, §3.1
 * the corners and the closing, §5 the anchors), no THREE. Every place where the child lays beams is a RUN: a start (an anchor, or the
 * end of what came before it), a target mast, and its groups (the child's beam is the first module of each group; the group's real
 * length and its modules as the division table has them). The line model is m-sorag.layRun (an exact vector sum).
 *  · the five straight places: E (route 1, north of the entrance), E2 (south of it), N, S (the long sides), W (west 1);
 *  · the closing C: three beams from the end of W:3 as it really ended, toward target:W; it must meet the west arm of the SW corner;
 *  · the four corners: a corner sill (ר) set by the eye on two lines, and one beam per arm (8 arms).
 * Units: amot. The eye: one tefach after a beam's start, two amot high. */
import { BEAM, layRun, offLine, sightOf, modsOf } from './m-sorag.js';
import { BOOK } from '../world/grid.js';
const B3 = BOOK.s03n, AN = B3.anchors, TG = B3.targets;

const F = (n) => Array(n).fill(BEAM);
/** the eight target masts, two amot past the corner marks on the lines' extensions (§3.1 the table of eight arms; §5) */
export const TARGETS = Object.freeze({
  E: TG.E, NE: TG.NE, N: TG.N, Ne: TG['N:e'], S: TG.S, Se: TG['S:e'], W: TG.W, Wn: TG['W:n'],
});
export const TARGET_NAMES = Object.freeze({ E: 'target:E', NE: 'target:NE', N: 'target:N', Ne: 'target:N:e', S: 'target:S', Se: 'target:S:e', W: 'target:W', Wn: 'target:W:n' });
/** the ring's middle line (temple.js 49–60: x 165 / −211, z ∓91.5) and the east opening (ירון 2.12 21:34 UTC: one entrance, 9 amot) */
export const LINE = Object.freeze({ ...B3.line, gap: B3.gap });

/** the straight places and the closing (§2 the mapping table). side: which side of the ring (the cloth's width: N and S long) */
export const RUNS3 = Object.freeze({
  E: { id: 'E', side: 'E', start: AN.E, target: 'NE', tight: true, groups: [
    { id: 'E:1', len: 8.95, mods: [BEAM] }, { id: 'E:2', len: 8.95, mods: [BEAM] }, { id: 'E:3', len: 21.6, mods: [BEAM, BEAM, 3.7] }] },
  E2: { id: 'E2', side: 'E', start: AN.E2, target: 'E', tight: true, groups: [
    { id: 'E2:1', len: 8.95, mods: [BEAM] }, { id: 'E2:2', len: 8.95, mods: [BEAM] }, { id: 'E2:3', len: 21.6, mods: [BEAM, BEAM, 3.7] }] },
  N: { id: 'N', side: 'N', start: AN.N, target: 'N', groups: [
    { id: 'N:1', len: 79, mods: [...F(8), 7.4], pillar: 'N1' }, { id: 'N:2', len: 138, mods: [...F(15), 3.75], pillar: 'N2' }, { id: 'N:3', len: 65, mods: [...F(6), 5.65, 5.65] }] },
  S: { id: 'S', side: 'S', start: AN.S, target: 'S', groups: [
    { id: 'S:1', len: 79, mods: [...F(8), 7.4], pillar: 'S1' }, { id: 'S:2', len: 138, mods: [...F(15), 3.75], pillar: 'S2' }, { id: 'S:3', len: 65, mods: [...F(6), 5.65, 5.65] }] },
  W: { id: 'W', side: 'W', start: AN.W1, target: 'W', groups: [
    { id: 'W:1', len: 35.8, mods: F(4) }, { id: 'W:2', len: 35.8, mods: F(4) }, { id: 'W:3', len: 39.55, mods: [...F(4), 3.75] }] },
  C: { id: 'C', side: 'W', start: null /* the end of W:3 as it stands */, target: 'W', tight: true, closing: true, groups: [
    { id: 'C:1', len: 8.95, mods: [BEAM] }, { id: 'C:2', len: 8.95, mods: [BEAM] }, { id: 'C:3', len: 8.95, mods: [BEAM] }] },
});
/** the four corners (§3.1 level C): the corner point, its two arms (start = 1 amah from the corner along the arm, before the sill's
 *  shift), each arm's target and its group (one beam per arm: the first module of its group) */
export const CORNERS = Object.freeze({
  NE: { id: 'NE', c: B3.corners.NE, arms: [
    { id: 'NE:e', side: 'E', start: AN['NE:e'], target: 'E', len: 44.5, mods: [...F(4), 8.7] },
    { id: 'NE:n', side: 'N', start: AN['NE:n'], target: 'N', len: 44, mods: [...F(4), 8.2] }] },
  SE: { id: 'SE', c: B3.corners.SE, arms: [
    { id: 'SE:e', side: 'E', start: AN['SE:e'], target: 'NE', len: 44.5, mods: [...F(4), 8.7] },
    { id: 'SE:s', side: 'S', start: AN['SE:s'], target: 'S', len: 44, mods: [...F(4), 8.2] }] },
  NW: { id: 'NW', c: B3.corners.NW, arms: [
    { id: 'NW:n', side: 'N', start: AN['NW:n'], target: 'Ne', len: 44, mods: [...F(4), 8.2] },
    { id: 'NW:w', side: 'W', start: AN['NW:w'], target: 'W', len: 21.5, mods: [...F(2), 3.6] }] },
  SW: { id: 'SW', c: B3.corners.SW, arms: [
    { id: 'SW:s', side: 'S', start: AN['SW:s'], target: 'Se', len: 44, mods: [...F(4), 8.2] },
    { id: 'SW:w', side: 'W', start: AN['SW:w'], target: 'Wn', len: 21.5, mods: [...F(2), 3.6] }] },
});
/** what each arm's far end meets (§3.1 "המפגש עם המקטע השכן"): the start anchor of a place, or the end of a place's last group */
export const MEETS = Object.freeze({
  'NE:e': { run: 'E', at: 'end' }, 'NE:n': { run: 'N', at: 'start' },
  'SE:e': { run: 'E2', at: 'end' }, 'SE:s': { run: 'S', at: 'start' },
  'NW:n': { run: 'N', at: 'end' }, 'NW:w': { run: 'W', at: 'start' },
  'SW:s': { run: 'S', at: 'end' }, 'SW:w': { run: 'C', at: 'end' },
});
export const PLACES = Object.freeze(['E', 'E2', 'N', 'S', 'W']);
export const CORNER_IDS = Object.freeze(['NE', 'SE', 'NW', 'SW']);
/** the six inscription pillars (§3.2): which run's group they follow (the entrance pillars stand at fixed anchors) */
export const TABLETS = Object.freeze({
  N1: { run: 'N', g: 0, lv: 1, word: ['ΑΙΤΙΟΣ'], he: 'אחראי (למותו)', drops: 33, face: [0, -1] },
  S1: { run: 'S', g: 0, lv: 1, word: ['ΕΝΤΟΣ'], he: 'לפנים', drops: 37, face: [0, 1] },
  N2: { run: 'N', g: 1, lv: 2, word: ['ΙΕΡΟΝ'], he: 'המקדש', drops: 32, face: [0, -1] },
  S2: { run: 'S', g: 1, lv: 2, word: ['ΜΗΘΕΝΑ'], he: 'שום איש', drops: 52, face: [0, 1] },
  E1: { at: B3.tablets.E1, dir: [0, 1], lv: 3, word: ['ΑΛΛΟ', 'ΓΕΝΗ'], he: 'נכרי', drops: 57, face: [1, 0], entrance: true, len: 11.5 / 6 },
  E2: { at: B3.tablets.E2, dir: [0, -1], lv: 3, word: ['ΘΑΝΑ', 'ΤΟΝ'], he: 'מוות', drops: 53, face: [1, 0], entrance: true, len: 11.5 / 6 },
});
export const TABLET_IDS = Object.freeze(['N1', 'S1', 'N2', 'S2', 'E1', 'E2']);

export const targetOf = (k) => TARGETS[k];
export const sightOfSide = (side) => sightOf(side);
const norm = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };

/** a run as m-sorag.layRun wants it (start, target point, groups) — the closing's start is the end of W:3 as laid */
export function runOf(id, st) {
  const R = RUNS3[id];
  let start = R.start;
  if (id === 'C') { const w = layPlace('W', st); start = w.length ? w[w.length - 1].end.slice() : AN.closing.slice(); }
  return { id, place: R.side, start, target: TARGETS[R.target], groups: R.groups };
}
/** the place's groups as they stand by the angles in the save (missing = straight) */
export function layPlace(id, st) {
  const ang = (st && st.gv && st.gv[id] && st.gv[id].ang) || [];
  return layRun(runOf(id, st), ang);
}
/** a corner's sill shift [ox, oz] and its arms laid from it (one group each, the arm beam's angle) */
export function layCorner(id, st) {
  const C = CORNERS[id], s = (st && st.gv && st.gv[id]) || {}, o = s.off || [0, 0], ang = s.ang || [];
  return C.arms.map((a, i) => {
    const start = [a.start[0] + o[0], a.start[1] + o[1]];
    const run = { id: a.id, place: a.side, start, target: TARGETS[a.target], groups: [{ id: a.id, len: a.len, mods: a.mods }] };
    return layRun(run, [ang[i] || 0])[0];
  });
}
/** the corner's two sighting axes: for each arm, the line it lies on (the corner sill is set ACROSS it from an eye behind the corner on
 *  the line's extension, 8.78 amot out, looking at the arm's target past the corner post) */
export function cornerAxes(id) {
  const C = CORNERS[id];
  return C.arms.map((a) => {
    const t = TARGETS[a.target], d = norm(t[0] - C.c[0], t[1] - C.c[1]);
    return { arm: a.id, side: a.side, target: a.target, dir: d, across: [-d[1], d[0]], eye: [C.c[0] - d[0] * (BEAM - 1 / 6), C.c[1] - d[1] * (BEAM - 1 / 6)] };
  });
}
/** the lateral step where an arm's far end meets its neighbour (amot; 0 when the neighbour is not built). Across the arm's line. */
export function meetStep(armId, st) {
  const M = MEETS[armId]; if (!M) return 0;
  const cid = armId.split(':')[0], i = CORNERS[cid].arms.findIndex((a) => a.id === armId);
  const s = st && st.gv && st.gv[cid]; if (!s || !s.done) return null;
  const arm = layCorner(cid, st)[i];
  const g = st.gv[M.run]; if (!g || !g.done) return null;
  let p;
  if (M.at === 'start') p = M.run === 'C' ? runOf('C', st).start : RUNS3[M.run].start;
  else { const L = layPlace(M.run, st); p = L[L.length - 1].end; }
  const d = arm.nom, across = [-d[1], d[0]];
  return (arm.end[0] - p[0]) * across[0] + (arm.end[1] - p[1]) * across[1];
}
/** the closing's step: the end of C:3 against the end of the SW corner's west arm, across the west line (the step that is seen) */
export function closingStep(st) {
  const c = layPlace('C', st), sw = layCorner('SW', st)[1];
  const e = c[c.length - 1].end, a = sw.end;
  return e[0] - a[0];   // (the west line runs along z: the step is in x)
}
/** the side's offset of a point from the drawn line (amot) — m-sorag.offLine on the place's own drawn line */
export function offDrawn(id, p, st) { const r = runOf(id, st); return offLine(r, p); }
/** every built group of the ring (for the world): { key, start, dir, len, mods, place, gi, pillar } */
export function builtGroups(st) {
  const out = [];
  for (const id of [...PLACES, 'C']) {
    const s = st && st.gv && st.gv[id]; if (!s || !s.built) continue;
    layPlace(id, st).forEach((g, gi) => { if (gi < (s.built | 0)) out.push({ key: g.id, place: id, gi, start: g.start, dir: g.dir, len: g.len, mods: g.mods, pillar: g.pillar || null, layers: (s.layers && s.layers[gi]) || 1 }); });
  }
  for (const id of CORNER_IDS) {
    const s = st && st.gv && st.gv[id]; if (!s || !s.built) continue;
    layCorner(id, st).forEach((g, i) => { if (i < (s.built | 0)) out.push({ key: g.id, place: id, gi: i, start: g.start, dir: g.dir, len: g.len, mods: g.mods, pillar: null, layers: (s.layers && s.layers[i]) || 2, corner: true }); });
  }
  return out;
}
/** where an inscription pillar stands now: after its group's real end (its centre 1 amah on; §2 "המפגש עם עמוד כתובת") */
export function tabletAt(id, st) {
  const T = TABLETS[id];
  if (T.entrance) return { c: T.at.slice(), dir: T.dir.slice(), face: T.face.slice(), len: T.len };
  const L = layPlace(T.run, st), g = L[T.g];
  if (!g || !g.pillar) return null;
  return { c: g.pillar.c.slice(), dir: g.dir.slice(), face: T.face.slice(), len: 11 / 6 };
}
/** the eye of a beam (one tefach after its start, on the line to its target), and the cloth/pole widths of its side */
export function eyeOf(row) { return [row.start[0] + row.nom[0] / 6, row.start[1] + row.nom[1] / 6]; }

/** the side a place stands on, and the outward normal (toward the Mount, outside the ring) */
export const SIDE_OF = Object.freeze({ E: 'E', E2: 'E', N: 'N', S: 'S', W: 'W', C: 'W', NE: 'E', SE: 'E', NW: 'W', SW: 'W' });
export const OUT = Object.freeze({ E: [1, 0], N: [0, -1], S: [0, 1], W: [-1, 0] });
/** every joint between two sills of the laid ring (a module's start that is not a group's anchor), with its side: for the 13 marks */
export function jointsOf(st) {
  const out = [];
  const take = (g, side) => { const ms = modsOf(g); out.push({ side, p: g.start.slice(), dir: g.dir }); ms.forEach((mm, i) => { if (i === 0) return; out.push({ side, p: [g.start[0] + g.dir[0] * mm.s0, g.start[1] + g.dir[1] * mm.s0], dir: g.dir }); }); out.push({ side, p: g.end.slice(), dir: g.dir, end: true }); };
  for (const id of [...PLACES, 'C']) layPlace(id, st).forEach((g) => take(g, SIDE_OF[id]));
  for (const id of CORNER_IDS) layCorner(id, st).forEach((g, i) => take(g, CORNERS[id].arms[i].side));
  return out;
}
/** the 13 memory marks (§3.5): each start point moved to the nearest joint on its side, 20 amot at least from the one before it on that
 *  side, never on an inscription pillar or the opening */
export function marksOf(st) {
  const J = jointsOf(st), taken = [];
  const along = (side, p) => (side === 'N' || side === 'S' ? p[0] : p[1]);
  const pillars = TABLET_IDS.map((t) => tabletAt(t, st)).filter(Boolean).map((t) => t.c);
  return B3.marks.map(([side, v], i) => {
    const cand = J.filter((j) => j.side === side && !pillars.some((c) => Math.hypot(c[0] - j.p[0], c[1] - j.p[1]) < 0.9) && !(side === 'E' && Math.abs(j.p[1]) < 4.6))
      .filter((j) => taken.every((t) => t.side !== side || Math.abs(along(side, t.p) - along(side, j.p)) >= 20))
      .sort((a, b) => Math.abs(along(side, a.p) - v) - Math.abs(along(side, b.p) - v));
    const j = cand[0] || { side, p: side === 'N' ? [v, B3.line.z0] : side === 'S' ? [v, B3.line.z1] : side === 'E' ? [B3.line.x1, v] : [B3.line.x0, v], dir: [0, 1] };
    taken.push(j); return { i, side, p: j.p.slice(), dir: j.dir.slice() };
  });
}
export { B3 };
