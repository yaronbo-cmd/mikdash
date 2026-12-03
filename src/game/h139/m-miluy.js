/* ── build 139 ── h139/m-miluy.js — minigame 4 "ממלאים את העמק", the rules exactly as docs/specs/shlav-01-he.md v6 §12.4 (and §3.4).
 * Pure. Units: amot, seconds.
 *  · the ground: 6 fill cells in two columns of 3 (the south: 9 cells in three columns); a dumping point fills ITS column. Each column has
 *    its own depth to the target level (the deep valley is deeper by the wall). Fill is allowed only up to the SAFE LINE on the wall.
 *  · the wagon: tap a dumping point (64 dp); the ox wagon arrives in about 3 s (meanwhile one may work).
 *  · dumping (right, a hold with a gauge): the layer rises 0.5 amah a second. Thickness: < 0.5 not enough (go on); 0.5–0.8 thin (it
 *    presses, no points); 0.8–1.2 THE GOOD ONE (one roller pass; a window of 0.8 s); 1.2–1.5 thick (two passes, and no 20); > 1.5 a soft
 *    pocket stays below even after pressing.
 *  · the roller: the left hand drags it across the layer (an object), the right pushes with a slider; a pass = end to end.
 *  · level B: a gauge on the wall shows the difference between neighbouring columns — leaning and shaking at 2 layers, a crack (medium)
 *    at 3 (the south-west, the deep one: 1.5 and 2.5).
 *  · level C, the channel: the left hand drags from the start toward one of three outlets and the course snaps to that outlet's path, 8
 *    segments of 5 amot. Each segment's END depth 0.5..3 amot in quarter steps (the right slider); the start is 0.5; the fill's face is
 *    flat. THE RULE: every segment's end is deeper than its start by ≥ 0.15 amah (in practice one step). Only the east: rock in the
 *    path to the pit limits the depth at the END of segment 3 to 1.25 and of segment 6 to 2.25 (13 solutions in single and double
 *    steps). A tap on a segment changes only it. The rain falls when he taps the cloud (8 s).
 *    A flat or rising segment = a puddle there and the cell above it becomes a soft pocket · an outlet at the wall's foot = the wall
 *    cracks (medium) · an outlet in the fill's middle = a big soft pocket (2 cells) · ALL 8 segments descending and the outlet the pit
 *    (the only condition for the 40) = "העמק יציב", and the permanent mark of §3.
 *  · the oxen's check: a fixed zigzag through every cell's centre; a cell with a soft pocket sinks half an amah and stays; fill, press and
 *    check that cell again.
 *  Score: a layer of the good thickness 10 · a layer pressed in one pass 20 · a good channel in the rain / an oxen's check with no
 *  sinking 40.
 */
export const MIL = {
  rate: 0.5, thick: { little: 0.5, thin: 0.8, good: 1.2, thickTo: 1.5 }, wagonSecs: 3, layer: 1,
  lean: { sw: [1.5, 2.5], s: [2, 3], e: [2, 3] }, sink: 0.5,
  seg: 8, segLen: 5, d0: 0.5, dMax: 3, step: 0.25, minDrop: 0.15, rock: { 3: 1.25, 6: 2.25 }, rainSecs: 8,
  pts: { thick: 10, pressed: 20, rain: 40, oxen: 40 }, dmg: { light: 0, medium: 20, severe: 40 },
};
/** the columns' depths to the target, by region (המחשה): the south-west deep by the wall */
const COLS = { sw: [4, 3], s: [3, 3, 2], e: [3, 2] };
export const exitsOf = (region) => (region === 'e'
  ? [{ id: 'pit', name: 'בור הפינוי', ok: true, rock: true }, { id: 'wallN', name: 'רגל החומה מצפון', wall: true }, { id: 'wallS', name: 'רגל החומה מדרום', wall: true }]
  : [{ id: 'pit', name: 'בור הפינוי', ok: true }, { id: 'wall', name: 'רגל החומה', wall: true }, { id: 'mid', name: 'אמצע המילוי', mid: true }]);

/** the channel's rule, alone (also for the test): depths = the 8 segments' END depths; start 0.5. → per segment 'down' | 'flat' | 'up' */
export function channelShape(depths) { let prev = MIL.d0; return depths.map((d) => { const s = d - prev >= MIL.minDrop - 1e-9 ? 'down' : Math.abs(d - prev) < 1e-9 ? 'flat' : d > prev ? 'flat' : 'up'; prev = d; return s; }); }
/** the depth's limit at a segment's end (the east's rock on the path to the pit) */
export function limitAt(region, exit, i) { const k = i + 1; return region === 'e' && exit && exit.rock && MIL.rock[k] != null ? MIL.rock[k] : MIL.dMax; }

export function makeMiluy({ lv = 1, region = 'sw', safe = Infinity } = {}) {
  const depth = COLS[region] || COLS.sw, nCol = depth.length;
  const M = {
    lv, region, nCol, depth, safe,
    cols: depth.map((d, c) => ({ c, need: d, cells: [0, 0, 0].map(() => ({ h: 0, pocket: 0, sunk: 0 })), layer: 0, passes: 0, layerAt: 0 })),
    wagon: null, pouring: false, roller: null, phase: lv === 3 ? 'path' : 'fill', exit: null, depths: null, rain: null,
    events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false, stable: false, lean: 0, leanLevel: 'ok', t: 0, checked: false,
  };
  // the possible: every good layer (thickness 10 + one pass 20) to the target, and the oxen's 40 (A, B); the channel's 40 (C)
  if (lv === 3) M.max = MIL.pts.rain; else M.max = depth.reduce((a, d) => a + Math.ceil(d / MIL.layer) * (MIL.pts.thick + MIL.pts.pressed), 0) + MIL.pts.oxen;
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why, grade, c) => { M.pts += n; ev({ k: 'score', why, pts: n, grade, c }); };
  const hurt = (k, why) => { M.dmg[k]++; ev({ k: 'damage', level: k, why, pts: -BIGPTS[k] }); };
  const BIGPTS = MIL.dmg;
  M.heightOf = (c) => Math.min(...M.cols[c].cells.map((x) => x.h));
  M.topOf = (c) => Math.max(...M.cols[c].cells.map((x) => x.h));
  M.full = (c) => M.heightOf(c) >= Math.min(M.cols[c].need, M.safe) - 1e-6;
  /** tap a dumping point: the wagon goes there (about 3 s) */
  M.send = (c) => { if (M.phase !== 'fill' || c < 0 || c >= nCol) return null; M.wagon = { c, eta: MIL.wagonSecs }; return ev({ k: 'send', c }); };
  M.ready = () => !!M.wagon && M.wagon.eta <= 0;
  /** the right hand holds to dump (with the gauge) */
  M.hold = (on) => { if (on && (!M.ready() || M.roller)) return false; if (!on && M.pouring) { M.pouring = false; ev({ k: 'stopPour', c: M.wagon.c, layer: M.cols[M.wagon.c].layer }); } else if (on) M.pouring = true; return true; };
  M.thickness = (c) => M.cols[c].layer;
  M.grade = (t) => (t < MIL.thick.little ? 'little' : t < MIL.thick.thin ? 'thin' : t <= MIL.thick.good + 1e-9 ? 'good' : t <= MIL.thick.thickTo + 1e-9 ? 'thick' : 'pocket');
  /** the roller: the left hand drags it from end to end of a column's layer; the right pushes (the view gives a pass when both did) */
  M.pass = (c) => {
    const C = M.cols[c]; if (!C || C.layer <= 0) return null;
    const t = C.layer, g0 = M.grade(t), g = g0 === 'little' && M.full(c) ? 'thin' : g0;   // (the last thin rest under the line is pressed as a thin layer)
    if (g === 'little') return ev({ k: 'tooLittle', c, t });
    C.passes++;
    const need = g === 'thick' ? 2 : 1;
    if (C.passes < need) return ev({ k: 'passMore', c, t });
    // the layer is pressed: score it, leave its pocket below
    if (g === 'good') { gain(MIL.pts.thick, 'thick', 'ok', c); if (C.passes === 1) gain(MIL.pts.pressed, 'pressed', 'good', c); }
    if (g === 'pocket') for (const cell of C.cells) cell.pocket += t - MIL.thick.thickTo;
    C.layer = 0; C.passes = 0;
    const e = ev({ k: 'pressed', c, t, g });
    if (M.cols.every((x, i) => M.full(i) && x.layer === 0) && lv !== 3) M.oxen();
    return e;
  };
  M.step = (dt) => {
    M.t += dt;
    if (M.wagon && M.wagon.eta > 0) { M.wagon.eta -= dt; if (M.wagon.eta <= 0) ev({ k: 'arrived', c: M.wagon.c }); }
    if (M.rain) { M.rain.t += dt; if (M.rain.t >= MIL.rainSecs && !M.rain.over) { M.rain.over = true; M.done = true; ev({ k: 'rainOver', result: M.rain.result }); } }
    if (!M.pouring || !M.ready()) return;
    const C = M.cols[M.wagon.c], lim = Math.min(C.need, M.safe);
    if (M.heightOf(C.c) >= lim - 1e-6) { M.pouring = false; return void ev({ k: 'full', c: C.c, safe: M.safe < C.need }); }
    const dh = MIL.rate * dt;
    // the sunk cells fill first (a refill after the oxen), else the whole column rises
    const low = Math.min(...C.cells.map((x) => x.h));
    for (const cell of C.cells) if (cell.h <= low + 1e-9) cell.h = Math.min(lim, cell.h + dh);
    C.layer += dh;
    if (lv === 2) leanCheck();
  };
  function leanCheck() {
    const [warn, crack] = MIL.lean[region] || MIL.lean.s; let worst = 0;
    for (let i = 0; i + 1 < nCol; i++) worst = Math.max(worst, Math.abs(M.heightOf(i) - M.heightOf(i + 1)) / MIL.layer);
    M.lean = worst; const lvl = worst >= crack ? 'crack' : worst >= warn ? 'warn' : 'ok';
    if (lvl === 'crack' && M.leanLevel !== 'crack') { hurt('medium', 'crack'); ev({ k: 'crack' }); }
    else if (lvl === 'warn' && M.leanLevel === 'ok') ev({ k: 'leanWarn' });
    M.leanLevel = lvl;
  }
  /** the oxen's check: every cell; a pocket sinks half an amah and stays */
  M.oxen = () => {
    const sank = [];
    M.cols.forEach((C) => C.cells.forEach((cell, j) => { if (cell.pocket > 0.01) { cell.h -= MIL.sink; cell.sunk += MIL.sink; cell.pocket = 0; sank.push([C.c, j]); } }));
    if (sank.length) return ev({ k: 'sank', cells: sank });
    gain(MIL.pts.oxen, 'oxen', 'gold'); M.done = true; M.stable = M.cols.every((C, i) => M.heightOf(i) >= C.need - 1e-6);
    return ev({ k: 'oxenOk' });
  };
  // ── level C: the channel ──
  M.exits = exitsOf(region);
  M.choose = (id) => { if (M.phase !== 'path') return null; const x = M.exits.find((e) => e.id === id); if (!x) return null; M.exit = x; M.depths = new Array(MIL.seg).fill(null); M.phase = 'dig'; return ev({ k: 'path', exit: id }); };
  M.repath = () => { if (M.phase !== 'dig') return null; M.phase = 'path'; M.exit = null; M.depths = null; return ev({ k: 'repath' }); };
  /** the right slider sets segment i's end depth (0..1 of 0.5..3, quarter steps; the east's rock stops it — the slider shakes) */
  M.setDepth = (i, p) => {
    if (M.phase !== 'dig' || i < 0 || i >= MIL.seg) return null;
    const raw = MIL.d0 + Math.max(0, Math.min(1, p)) * (MIL.dMax - MIL.d0), q = Math.round(raw / MIL.step) * MIL.step;
    const lim = limitAt(region, M.exit, i), d = Math.min(q, lim);
    M.depths[i] = d; return ev({ k: 'depth', i, d, rock: q > lim + 1e-9 });
  };
  M.shape = () => channelShape(M.depths.map((d, i) => (d == null ? (i ? M.depths[i - 1] || MIL.d0 : MIL.d0) : d)));
  M.dug = () => M.phase === 'dig' && M.depths.every((d) => d != null);
  /** the cloud tapped: the rain (8 s) — the result is known at once and shown as the water runs */
  M.rainNow = () => {
    if (!M.dug() || M.rain) return null;
    const shape = M.shape(), bad = shape.map((s, i) => (s === 'down' ? -1 : i)).filter((i) => i >= 0);
    let result;
    // build 152 (ChatGPT, rule 67 round 1): the water's path first — a flat or rising segment stops it there (a puddle), and only water
    // that runs the whole way reaches the outlet: the pit, the fill's middle, or the wall's foot (which then cracks)
    if (bad.length) result = 'puddle';
    else if (M.exit.wall) { result = 'wall'; hurt('medium', 'wallCrack'); }
    else if (M.exit.mid) result = 'mid';
    else result = 'good';
    if (result === 'good') { gain(MIL.pts.rain, 'rain', 'gold'); M.stable = true; }
    M.rain = { t: 0, result, bad, shape }; M.phase = 'rain';
    return ev({ k: 'rain', result, bad });
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.pts >= M.max, stable: M.stable };
  };
  return M;
}
