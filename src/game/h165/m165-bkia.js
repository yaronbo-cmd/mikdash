/* ── build 165 ── h165/m165-bkia.js — minigame א "מבקעים את הסלע", the rules exactly as docs/specs/shlav-01-he.md v7 §3.
 * Pure: the view passes the line (p, angle), the taps (which wedge, clean or not), the waterskin's doses; the model keeps the wedges'
 * notches, the segments' stages and the score. No meters: the view shows these as the material (the wedge's head, the crack's width).
 *  · THE LINE: p = units from the free face (2 = a short block, 3 = a long one; ±¼ unit snaps, else the nearer length); the angle against
 *    the grain: ≤ 5° (and on its place, ±¼) = ON the grain (20) · ≤ 12° good · more = it CROSSES the grain: one wedge more, and the
 *    segment by the grain needs one stage more. A line at the needed length also gives the 20 (one 20 only).
 *  · THE WEDGES: by region (sw 3, e 4, n 5; + 1 when crossing). 4 notches on each head; a blow = a notch (a hard patch: two blows a notch).
 *  · THE CRACK: between two neighbours a segment of 3 stages (4 when it crosses the grain). After a blow that drove a wedge, each of its
 *    segments goes on a stage if the two neighbours differ by one notch at most, never past min(notches) (+1 when crossing). Two notches
 *    apart: the crack breaks aside (light, the block jagged; once per segment). A fourth notch: a chip (light).
 *  · CLEAN BLOWS: a blow in the head's inner 20 dp is clean (the view says); two clean blows in a row on two balanced neighbours = "the
 *    crack runs": their shared segment one stage more (never past its need; the wedges are not driven deeper).
 *  · THE SPLIT: every segment closed → the bridge; a blow on it splits. Clean (no light damage) = 40, the block SHARP; else jagged.
 *  · LEVEL B, wood and water: the wood wedges' wetness in thirds (a notch = 3; a thirsty one 6); a dose at a wedge: ⅔ stays, ⅓ runs to
 *    its downhill neighbour (the face's slope); the lowest one's runoff is lost. A fifth shade = a flood (a chip).
 *  · LEVEL C, the giant block: 6–7 holes in mixed rock; the player sets iron or wood in each. Wood in a hard hole is crushed (light, set
 *    iron); iron in a soft hole crumbles the rim (light, jagged). Iron is driven first: water while any iron is under notch 2 = the crack
 *    forks (medium). By a wood wedge lower than its iron neighbour the segment waits (no stage, no break aside) until the wood swells.
 *  Score: the line 20 · a segment closed 10 · a clean split 40. */
import { cfgOf } from './cfg165.js';

export const BK = {
  wedges: { sw: 3, s: 3, e: 4, n: 5 }, notches: 4, stages: 3, perfectDeg: 5, goodDeg: 12, snap: 0.25,
  pts: { line: 20, seg: 10, split: 40 }, dmg: { light: 0, medium: 20, severe: 40 },
};
export function makeBk({ lv = 1, region = 'sw', cfg = 0 } = {}) {
  const C = cfgOf('bkia', lv, cfg);
  const M = { lv, region, C, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, jag: false,
    p: 2.5, ang: 0, lineSet: false, cross: false, onGrain: false, len: 0, wedges: [], segs: [], placed: 0, bridge: false, split: null, lastClean: -1, flood: 0 };
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n) => { M.pts += n; return n; };
  const hurt = (level, why) => { M.dmg[level]++; if (level === 'light') M.jag = true; ev({ k: 'damage', level, why }); };
  M.grain = { p: C.gp, a: C.ga };
  /** the line's forecast while the finger draws it (the live gold shadow): its length and how it sits on the grain */
  M.forecast = (p = M.p, ang = M.ang) => {
    const dA = Math.abs(ang - C.ga), dP = Math.abs(p - C.gp);
    const len = Math.abs(p - 2) <= BK.snap ? 2 : Math.abs(p - 3) <= BK.snap ? 3 : (p < 2.5 ? 2 : 3);
    const on = dA <= BK.perfectDeg && dP <= BK.snap, good = dA <= BK.goodDeg;
    return { len, on, good, cross: !on && !good, dA, needed: len === C.need };
  };
  M.draw = (p, ang) => { if (M.placed) return false; M.p = p; M.ang = ang; return true; };
  /** the line is fixed with the first wedge (until then it may be redrawn) */
  function lockLine() {
    if (M.lineSet) return; M.lineSet = true;
    const f = M.forecast(); M.len = f.len; M.cross = f.cross; M.onGrain = f.on;
    if (f.on || f.needed) ev({ k: 'score', why: 'line', pts: gain(BK.pts.line), grade: 'good' });
    build();
  }
  function build() {
    let n = lv === 3 ? (C.rock || []).length : (BK.wedges[region] || 3) + (M.cross ? 1 : 0);
    if (lv === 3 && M.cross) n = Math.min(8, n + 1);
    const rock = lv === 3 ? [...(C.rock || []), ...(n > (C.rock || []).length ? ['h'] : [])] : null;
    M.wedges = Array.from({ length: n }, (_, i) => ({ i, d: 0, hits: 0, kind: lv === 2 ? 'wood' : lv === 3 ? null : 'iron', hard: lv === 1 ? (C.hard || []).includes(i) : lv === 3 ? rock[i] === 'h' : false,
      soft: lv === 3 ? rock[i] === 's' : false, thirsty: lv === 2 && (C.thirsty || []).includes(i), wet: 0, chipped: false }));
    // the segment by the grain's crossing (the middle one) needs one stage more
    const xing = M.cross ? Math.floor((n - 1) / 2) : -1;
    M.segs = Array.from({ length: n - 1 }, (_, i) => ({ i, st: 0, need: BK.stages + (i === xing ? 1 : 0), broke: false, closed: false }));
    M.max = BK.pts.line + BK.pts.seg * M.segs.length + BK.pts.split;
  }
  /** place the next wedge on the line (the tray's wedge snaps to its slot); level C: with its kind */
  M.place = (kind) => {
    lockLine();
    if (M.placed >= M.wedges.length) return null;
    const w = M.wedges[M.placed++];
    if (lv === 3) {
      w.kind = kind === 'wood' ? 'wood' : 'iron';
      if (w.kind === 'wood' && w.hard) { hurt('light', 'crushed'); w.kind = 'iron'; w.crushed = true; }
      else if (w.kind === 'iron' && w.soft) { hurt('light', 'crumble'); }
    }
    return w;
  };
  M.allPlaced = () => M.lineSet && M.placed >= M.wedges.length;
  const maxOf = (s) => Math.min(s.need, Math.min(M.wedges[s.i].d, M.wedges[s.i + 1].d) + (s.need > BK.stages ? 1 : 0));
  function advance(i, extra = false) {
    for (const s of M.segs) {
      if (s.closed || (s.i !== i && s.i + 1 !== i)) continue;
      const a = M.wedges[s.i], b = M.wedges[s.i + 1];
      // level C: by a dry wood wedge the crack waits for the wood to swell (iron first, then water: the spec's order), no break aside
      const wait = lv === 3 && a.kind !== b.kind && (a.kind === 'wood' ? a.d < b.d : b.d < a.d);
      if (wait) continue;
      if (Math.abs(a.d - b.d) >= 2) { if (!s.broke) { s.broke = true; hurt('light', 'aside'); } continue; }
      if (lv === 3 && a.kind !== b.kind) s.st = Math.max(s.st, maxOf(s));   // the waiting crack catches up as the wood swells
      else if (s.st < maxOf(s)) s.st++;
      if (extra && s.st < s.need) s.st = Math.min(s.need, s.st + 1);
      close(s);
    }
  }
  function close(s) {
    if (s.closed || s.st < s.need) return;   // (a normal blow never takes a stage past min(notches), so "both at notch 3" closes it; a run may close it sooner)
    s.closed = true; ev({ k: 'score', why: 'seg', pts: gain(BK.pts.seg), grade: 'ok', seg: s.i });
    if (M.segs.every((q) => q.closed)) M.bridge = true;
  }
  /** a blow on wedge i (iron); clean = in the head's inner 20 dp */
  M.hit = (i, clean = false) => {
    if (!M.allPlaced() || M.split) return null;
    const w = M.wedges[i]; if (!w || w.kind !== 'iron') return null;
    w.hits++;
    if (w.hard && w.hits % 2 === 1) { M.lastClean = clean ? i : -1; return { driven: false }; }
    if (w.d >= 3) { if (!w.chipped) { w.chipped = true; hurt('light', 'chip'); } M.lastClean = -1; return { driven: false, chip: true }; }
    w.d++;
    // two clean blows in a row on two balanced neighbours: the crack runs
    let run = false;
    if (clean && M.lastClean >= 0 && Math.abs(M.lastClean - i) === 1 && Math.abs(M.wedges[M.lastClean].d - w.d) <= 1) run = true;
    advance(i);
    if (run) { const s = M.segs[Math.min(i, M.lastClean)]; if (s && !s.closed && Math.abs(M.wedges[s.i].d - M.wedges[s.i + 1].d) <= 1) { s.st = Math.min(s.need, s.st + 1); close(s); ev({ k: 'run', seg: s.i }); } }
    M.lastClean = clean && !run ? i : -1;
    return { driven: true, run };
  };
  /** level B / C: one dose of water at wood wedge i (⅔ stays, ⅓ runs downhill) */
  M.water = (i) => {
    if (!M.allPlaced() || M.split) return null;
    const w = M.wedges[i]; if (!w || w.kind !== 'wood') return null;
    if (lv === 3 && M.wedges.some((q) => q.kind === 'iron' && q.d < 2)) { if (!M.forked) { M.forked = true; hurt('medium', 'fork'); } }
    const slope = C.slope || 0, down = i + (slope > 0 ? 1 : slope < 0 ? -1 : 0);
    // the shade = floor(wet / per): shades 1–3 are the notches; a fourth shade over-swells the wood (a chip, as a fourth notch)
    const pour = (q, th) => { if (!q || q.kind !== 'wood') return; q.wet += th; const per = q.thirsty ? 6 : 3; const d = Math.floor(q.wet / per);
      const nd = Math.min(3, d); if (nd > q.d) { q.d = nd; advance(q.i); }
      if (d >= 4 && !q.chipped) { q.chipped = true; hurt('light', 'flood'); } };
    if (slope && down >= 0 && down < M.wedges.length && down !== i) { pour(w, 2); pour(M.wedges[down], 1); } else pour(w, slope ? 2 : 3);
    return true;
  };
  /** the last blow, on the bridge */
  M.strike = () => {
    if (!M.bridge || M.split) return null;
    const clean = !M.dmg.light && !M.dmg.medium && !M.dmg.severe;
    M.split = { clean, len: M.len, q: clean && !M.jag ? 'sharp' : 'jag' };
    if (clean) ev({ k: 'score', why: 'split', pts: gain(BK.pts.split), grade: 'gold' });
    return M.split;
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !M.split ? 0 : !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.pts === M.max, stone: M.split ? { len: M.split.len, q: M.split.q } : null };
  };
  return M;
}
