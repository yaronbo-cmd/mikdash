/* ── build 159 ── h159/m-nituach.js — station 14 "הפשט, ניתוח והדחה" (spec §3.14 nusach 3; wave 3 nusach 1 §ג, tools 9.1/9.1). Pure.
 * Tamid 4:2–3 ✓ (the order of the limbs; "והקרביים מדיחין אותן... על שולחנות של שיש" [ב]). "פגר לא" (DAM25 §2.3): the flaying and the
 * cutting behind the linen screen; on the marble only a GOLD DIAGRAM of the six loads, lines only, no body.
 *  · THE SHORT CUTTING BOARD (Slice It!): the joints in the Mishnah's order; the child draws a line over the next joint: on the joint the
 *    part comes out wrapped (gold line); through the bone band it comes out "broken" (its wrapping not closed: light). A line elsewhere
 *    does not cut, and the right next joint glows softly. No score for the cutting (ChatGPT r2: it is the prelude).
 *  · THE RINSING, the station's heart (Water Connect Flow, Where's My Water?, Railbound's crossing): channel pieces on the marble; a tap
 *    turns one; the water from the tap (the dad) must pass THROUGH every bowl and out at the holes. Three streams per bowl: cloudy → less
 *    → clear (three washings "במיעוטה" [ב]; the three streams are its picture [מח]). A bowl the channel bypasses stays cloudy; an open
 *    end spills on the floor. A wooden crossing (rank B+) lets two channels cross: the same tile used twice.
 *  · LEVEL C: Shabbat with the musaf — two networks on one table; the water of one must not pass a bowl of the other.
 * SCORE: per bowl clear on the first network the child runs 40 (20 later); the network without spill 40. */
// tiles: their open sides as bits N 1, E 2, S 4, W 8. 'x' = the crossing (N–S and E–W, not joined)
export const SIDES = { N: 1, E: 2, S: 4, W: 8 };
const TILE = { I: 5, L: 3, T: 7, x: 15, '.': 0 };
const rot = (m, r) => { let v = m; for (let i = 0; i < (r & 3); i++) v = ((v << 1) | (v >> 3)) & 15; return v; };
export const JOINTS = Object.freeze(['הראש והרגל', 'שתי הידיים', 'העוקץ והרגל', 'החזה והגרה', 'שתי הדפנות', 'הקרביים']);
/** the boards: rows of tiles (kind + its turn when solved), the bowls (a, b = the network), the taps and the holes (sides of the edge) */
export const BOARDS = Object.freeze({
  1: [{ W: 4, H: 2, grid: ['I1 I1 L2 .0', '.0 .0 I0 .0'], bowls: [[1, 0, 'a'], [2, 1, 'a']], taps: [[0, 0, 'W', 'a']], holes: [[2, 1, 'S', 'a']] },
    { W: 4, H: 2, grid: ['L1 I1 I1 L2', '.0 .0 .0 I0'], bowls: [[1, 0, 'a'], [3, 1, 'a']], taps: [[0, 0, 'S', 'a']], holes: [[3, 1, 'S', 'a']] }],
  2: [{ W: 5, H: 3, grid: ['I1 x0 I1 L2 .0', '.0 I0 .0 I0 .0', '.0 L0 I1 L3 .0'], bowls: [[2, 0, 'a'], [3, 1, 'a'], [2, 2, 'a'], [1, 1, 'a']], taps: [[0, 0, 'W', 'a']], holes: [[1, 0, 'N', 'a']] },
    { W: 5, H: 3, grid: ['.0 .0 L1 L2 .0', 'I1 I1 x0 L3 .0', '.0 .0 L0 I1 I1'], bowls: [[1, 1, 'a'], [3, 0, 'a'], [3, 2, 'a']], taps: [[0, 1, 'W', 'a']], holes: [[4, 2, 'E', 'a']] }],
  3: [{ W: 5, H: 3, grid: ['L2 .0 I0 L1 L2', 'I0 .0 I0 I0 I0', 'L0 I1 x0 L3 I0'], bowls: [[1, 2, 'a'], [3, 1, 'a'], [2, 0, 'b'], [2, 1, 'b']], taps: [[0, 0, 'W', 'a'], [2, 0, 'N', 'b']], holes: [[4, 2, 'S', 'a'], [2, 2, 'S', 'b']] },
    { W: 5, H: 3, grid: ['.0 .0 I0 .0 .0', 'I1 I1 x0 I1 I1', '.0 .0 I0 .0 .0'], bowls: [[1, 1, 'a'], [3, 1, 'a'], [2, 0, 'b'], [2, 2, 'b']], taps: [[0, 1, 'W', 'a'], [2, 0, 'N', 'b']], holes: [[4, 1, 'E', 'a'], [2, 2, 'S', 'b']] }],
});
const OPP = { N: 'S', S: 'N', E: 'W', W: 'E' }, DXY = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
export function boardFor(lv, n) {
  const B = BOARDS[lv][n % BOARDS[lv].length];
  const cells = B.grid.map((row, y) => row.split(' ').map((c, x) => {
    const kind = c[0], good = +c[1];
    // the start turn: a fixed scramble (never the solved one for a turnable tile)
    const scramble = kind === '.' || kind === 'x' ? good : (good + 1 + ((x * 3 + y * 5 + n) % 3)) & 3;
    return { x, y, kind, good, r: kind === 'I' ? scramble & 1 : scramble };
  }));
  return { ...B, cells };
}
export function makeNituach(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const nCuts = lv === 1 ? 3 : 6;
  const B = boardFor(lv, n);
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'cut', cuts: [], broken: 0, board: B, runs: 0, washed: {}, spilt: false, firstRun: null,
    max: B.bowls.length * 40 + 40, feat: false,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.nextJoint = () => M.cuts.length;
  M.nCuts = nCuts;
  /** a drawn line: j = the joint it crosses (−1 none), bone = it crosses the bone band */
  M.cut = (j, bone) => {
    if (M.phase !== 'cut') return null;
    if (j !== M.nextJoint()) { emit({ k: 'notYet', want: M.nextJoint() }); return 'no'; }
    M.cuts.push({ j, bone: !!bone }); if (bone) M.broken++;
    emit({ k: 'cut', j, bone: !!bone, name: JOINTS[j] });
    if (M.cuts.length >= nCuts) { M.phase = 'rinse'; emit({ k: 'toRinse' }); }
    return bone ? 'broken' : 'clean';
  };
  M.turn = (x, y) => {
    if (M.phase !== 'rinse') return; const c = B.cells[y] && B.cells[y][x]; if (!c || c.kind === '.' || c.kind === 'x') return;
    c.r = (c.r + 1) & (c.kind === 'I' ? 1 : 3); emit({ k: 'turn', x, y });
  };
  const open = (c) => (c.kind === 'x' ? 15 : rot(TILE[c.kind], c.r));
  /** the water of one network from its tap: the cells it reaches, its bowls, whether it ends at its hole, its spills */
  M.flowOf = (net) => {
    const tap = B.taps.find((t) => t[3] === net); if (!tap) return null;
    const seen = new Set(), bowls = new Set(), spills = []; let out = false, foreign = false;
    const q = [[tap[0], tap[1], tap[2]]];
    while (q.length) {
      const [x, y, from] = q.shift(); const c = B.cells[y] && B.cells[y][x];
      if (!c) { spills.push([x, y]); continue; }
      const m = open(c); if (!(m & SIDES[from])) { spills.push([x, y, from]); continue; }
      const key = c.kind === 'x' ? `${x},${y},${from === 'N' || from === 'S' ? 'v' : 'h'}` : `${x},${y}`;
      if (seen.has(key)) continue; seen.add(key);
      const bowl = B.bowls.find((b) => b[0] === x && b[1] === y); if (bowl) { if (bowl[2] === net) bowls.add(`${x},${y}`); else foreign = true; }
      const exits = c.kind === 'x' ? [OPP[from]] : ['N', 'E', 'S', 'W'].filter((s) => s !== from && m & SIDES[s]);
      for (const s of exits) {
        const hole = B.holes.find((h) => h[0] === x && h[1] === y && h[2] === s && h[3] === net);
        if (hole) { out = true; continue; }
        const [dx, dy] = DXY[s]; q.push([x + dx, y + dy, OPP[s]]);
      }
    }
    return { cells: [...seen], bowls: [...bowls], out, spills: spills.filter((s) => !(B.cells[s[1]] && B.cells[s[1]][s[0]] && B.cells[s[1]][s[0]].kind === '.' && false)), foreign };
  };
  M.nets = () => [...new Set(B.taps.map((t) => t[3]))];
  /** the child opens the tap: one stream through the network(s) as they are now */
  M.run = () => {
    if (M.phase !== 'rinse') return null;
    M.runs++;
    const res = M.nets().map((net) => ({ net, ...M.flowOf(net) }));
    let spill = false, foreign = false;
    for (const r of res) { if (!r.out || r.spills.length) spill = true; if (r.foreign) foreign = true; for (const b of r.bowls) M.washed[b] = (M.washed[b] | 0) + 1; }
    if (spill) M.spilt = true;
    if (foreign) emit({ k: 'mixed' });
    emit({ k: 'stream', res, spill });
    const all = B.bowls.every((b) => (M.washed[`${b[0]},${b[1]}`] | 0) >= 3);
    if (M.firstRun == null) M.firstRun = res;
    if (all) {
      const firstBowls = new Set(); for (const r of M.firstRun) for (const b of r.bowls) firstBowls.add(b);
      for (const b of B.bowls) add(firstBowls.has(`${b[0]},${b[1]}`) ? 40 : 20, 'bowl');
      add(M.spilt ? 10 : 40, 'nospill');
      M.feat = B.bowls.every((b) => firstBowls.has(`${b[0]},${b[1]}`)) && !M.spilt;
      M.done = true; M.phase = 'end'; emit({ k: 'clear' }); emit({ k: 'done' });
    }
    return { spill, res };
  };
  /** a bowl's water now: 0 cloudy, 1 less, 2 nearly, 3 clear */
  M.clarity = (x, y) => Math.min(3, M.washed[`${x},${y}`] | 0);
  M.solved = () => B.cells.every((row) => row.every((c) => c.kind === '.' || c.kind === 'x' || (c.kind === 'I' ? (c.r & 1) === (c.good & 1) : c.r === c.good)));
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1, stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.pts >= M.max, dmg: { light: M.broken, medium: 0 }, out: { feat: M.feat } };
  };
  M.snapshot = () => (M.phase === 'rinse' && M.runs === 0 ? { phase: 'rinse', cuts: M.cuts, broken: M.broken } : null);
  M.restore = (d) => { if (!d) return; M.phase = d.phase; M.cuts = d.cuts || []; M.broken = d.broken | 0; };
  return M;
}
