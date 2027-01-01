/* ── build 144 ── h144/m-tliya.js — minigame 2 "הכנף נתלית ושטה" (docs/specs/shlav-04-he.md nusach 7 §3.2): the rules, pure.
 * One chain of three parts per leaf, one task at each moment; the visit does both leaves of one gate (west, then east).
 *  PART 1, THE SOOT (~15 s a leaf): the socket stone's cup is fitted to the foot's dome with a pivot pattern. A ring of 8 sectors, each
 *    0 … 3 steps high. A check (left: the pattern down, a quarter turn, up) blackens the sectors at the ring's greatest height; the right
 *    hand rubs a black one down one step. The ring is all black when all are level. Rubbing a sector that is NOT black digs a pit (stone
 *    does not come back): light damage, the pattern rocks toward it, and in part 3 it adds 2 mm of tilt toward that sector. Then the
 *    rocking test (left presses the rim on one side, then the other): it fits when the contact is even AND nothing rocks.
 *    40 = fitted with no needless rub · 20 = one needless rub · 10 = fitted.
 *  PART 2, THE HANGING (~25 s): the stone slides in its groove under the foot (left; 1 dp = ½ mm, the whole way ≈ 240 dp); the dome's
 *    shadow shows where the foot will come down; right taps the wedge that locks it. The lever (1 : 36): right drags its end DOWN 96 dp →
 *    the leaf rises ¼ finger, the lever is caught under the brake post's peg; the two trestles out (right, one and one); the peg out (a
 *    touch); right drags UP (the lowering range, 120 … 192 dp: a balance number) and the kohen pays out the brake rope — the leaf comes
 *    down one finger, exactly as far as the thumb went; a thumb that stops or leaves holds it there (the rope's two turns on the post).
 *    In the second half the dome goes into the cup: a deep sound, dust, the lever suddenly light. Then the collar: left brings its outer
 *    half, right taps it shut; a touch opens the frame's latch: the leaf is free.
 *    40 = the shadow in the cup's middle (≤ 8 mm off = 16 dp) and a clean landing · 20 = ≤ 16 mm (32 dp): the dome slides into the middle
 *    with a squeak · above 16 mm: the dome comes down on the cup's rim and breaks a chip from it (medium damage, + 4 mm of tilt); until
 *    the collar is shut the lever may lift again and the stone move (then 20 at most).
 *  PART 3, AFLOAT (~20 s): m-swing.js — the drift, the wedges, the push to the stop.
 *  LEVEL B: the meeting's band — both leaves shut on the same stop with a finger's gap; its top and foot magnified (8 dp per mm); a band
 *    wider at one end than the other says an axis leans ALONG the wall. 40 = the band even (≤ 2 mm) and both met the stop softly; 20 ≤ 4.
 *  LEVEL C (Beit HaMoked's wicket, a separate visit): the wicket stood in its hole and lifted onto its two small pins; the light line
 *    round it evened by moving a pin; the leaf's collar settled 2 mm (toward 0°): one wedge, one push; the test with the wicket open.
 * Scores go out as events { k: 'score', grade, pts } / { k: 'damage', level, why } (h139/act3d.js drains them). */
import { makeLeaf, tiltOf, vec, mag, dirOf, SW, hammerMm, bandDiff, windowOf } from './m-swing.js';

export const TL = {
  sectors: 8, mmPerDp: 0.5, stoneWay: 240, tol40: 8, tol20: 16,
  liftDp: 96, lowerDp: 168, liftMm: 5, lowerMm: 20,   // (¼ finger up, a finger down; a finger ≈ 20 mm: המחשה)
  pit: 2, chipMm: 4, wicketMm: 2,
  pts: { soot: [40, 20, 10], hang: [40, 20, 10], push: { soft: 40, knock: 20, slam: 10, short: 20 }, band: [40, 20, 10] },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
/** the ring's starting heights of a leaf: two or three high places, three or four checks to level (§3.2 part 1) */
export function ringOf(seed) {
  const R = rng(seed * 2654435761 + 17), h = new Array(TL.sectors).fill(0);
  const top = R() < 0.5 ? 2 : 3; h[Math.floor(R() * 8) % 8] = top;
  const a = Math.floor(R() * 8) % 8; h[a] = Math.max(h[a], top - 1);
  const b = (a + 3 + Math.floor(R() * 3)) % 8; h[b] = Math.max(h[b], 1);
  return h;
}
/** where the stone starts in its groove (mm off the foot's middle, along the groove: + is toward the court) */
export const stoneStart = (seed) => 120;   // (the stone lies at the groove's mouth, ~12 cm out: the whole way ≈ 240 dp)

export function makeTliya(o = {}) {
  const lv = Math.max(1, Math.min(3, o.lv | 0 || 1)), visit = o.visit | 0 || 1, seed = (o.seed | 0) || 7;
  const M = {
    lv, visit, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false,
    leaf: 0, part: lv === 3 ? 'wicket' : 'soot', leaves: [], sub: null, wicket: null, band: null, retried: 0,
  };
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why, at) => { M.pts += n; ev({ k: 'score', why, pts: n, grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', at }); };
  const hurt = (level, why) => { M.dmg[level]++; ev({ k: 'damage', level, why }); };
  for (let i = 0; i < 2; i++) M.leaves.push({ i, ring: ringOf(seed + i * 31 + visit * 7), rubs: 0, extra: 0, pits: [], checks: 0, black: null, fitted: false, rock: null,
    stone: stoneStart(), locked: false, lift: 0, liftCaught: false, trestles: 2, peg: true, low: 0, landed: false, chip: 0, off: null, hangPts: 0, again: false,
    collar: false, latch: false, L: tiltOf(visit, i), swing: null, pushes: 0, pushPts: 0, met: null, stoodOK: false });
  // the possible (the stars' 100 %): per leaf soot 40 + hang 40 + push 40; level B + the band 40; level C its own
  if (lv === 3) M.max = 40 + 40 + 40; else M.max = 2 * 120 + (lv === 2 ? 40 : 0);
  const Lf = () => M.leaves[M.leaf];
  M.cur = Lf;

  /* ── part 1: the soot ── */
  M.check = () => {
    const f = Lf(); if (M.part !== 'soot' || f.fitted) return null;
    const top = Math.max(...f.ring); f.black = f.ring.map((h) => h === top); f.checks++;
    const all = f.black.every(Boolean);
    return ev({ k: 'check', black: f.black.slice(), all });
  };
  M.rub = (s) => {
    const f = Lf(); if (M.part !== 'soot' || f.fitted || !f.black) return null;
    const wasBlack = f.black[s]; f.ring[s]--; f.rubs++;
    // (a rubbed place is no longer in contact: its soot is gone; the others' stays until the next check shows the new contact)
    if (!wasBlack) { f.extra++; f.pits.push(s); f.black = null; hurt('light', 'pit'); return ev({ k: 'pit', s }); }
    f.black[s] = false; if (!f.black.some(Boolean)) f.black = null;
    return ev({ k: 'rub', s });
  };
  /** the rocking test: the pattern pressed on side s (0 … 7): it rocks when a sector there is lower than the rest */
  M.rock = (s) => {
    const f = Lf(); if (M.part !== 'soot') return null;
    const lo = Math.min(...f.ring), hi = Math.max(...f.ring);
    const rocks = hi !== lo; const toward = rocks ? f.ring.indexOf(lo) : null;
    f.rock = f.rock || {}; f.rock[s % 2] = rocks ? 'rock' : 'still';
    ev({ k: 'rock', s, rocks, toward });
    if (!rocks && f.rock[0] === 'still' && f.rock[1] === 'still' && f.black && f.black.every(Boolean)) {
      f.fitted = true; const n = f.extra === 0 ? 40 : f.extra === 1 ? 20 : 10; gain(n, 'soot');
      // a pit is a tilt of 2 mm toward its sector (its direction: sector k at k × 45°, in the leaf's frame)
      for (const p of f.pits) { const v = vec(p * 45, TL.pit); f.L = [f.L[0] + v[0], f.L[1] + v[1]]; }
      M.part = 'stone'; ev({ k: 'fitted', pts: n });
    }
    return rocks;
  };

  /* ── part 2: the hanging ── */
  M.slide = (mm) => { const f = Lf(); if (M.part !== 'stone' || f.locked) return null; f.stone = Math.max(-40, Math.min(140, mm)); return f.stone; };
  M.lockStone = () => { const f = Lf(); if (M.part !== 'stone' || f.locked) return null; f.locked = true; f.off = f.stone; M.part = 'lift'; return ev({ k: 'stone', off: f.stone }); };
  /** the lever's end dragged down by dp (from its rest): the leaf rises; at the full 96 dp it is caught under the brake post's peg */
  M.lift = (dp) => {
    const f = Lf(); if (M.part !== 'lift') return null;
    f.lift = Math.max(0, Math.min(1, dp / TL.liftDp));
    if (f.lift >= 0.999 && !f.liftCaught) { f.liftCaught = true; M.part = 'trestle'; return ev({ k: 'caught' }); }
    return null;
  };
  M.liftLet = () => { const f = Lf(); if (M.part === 'lift' && !f.liftCaught) f.lift = 0; };   // (a thumb that leaves while lifting: the lever goes back up slowly, the leaf back on its trestles)
  M.trestle = () => { const f = Lf(); if (M.part !== 'trestle') return null; f.trestles--; ev({ k: 'trestle', left: f.trestles }); if (f.trestles <= 0) { M.part = 'peg'; ev({ k: 'rope' }); } return f.trestles; };
  M.pegOut = () => { const f = Lf(); if (M.part !== 'peg') return null; f.peg = false; M.part = 'lower'; return ev({ k: 'peg' }); };
  /** the lowering: the thumb's way up (dp, accumulated, never back): the leaf comes down exactly that far; stops when the thumb stops */
  M.lower = (dp) => {
    const f = Lf(); if (M.part !== 'lower') return null;
    const k = Math.max(f.low, Math.min(1, dp / TL.lowerDp));
    const was = f.low; f.low = k;
    if (was < 0.5 && k >= 0.5) ev({ k: 'dome' });   // (the dome goes into the cup: a deep sound, dust, the lever light)
    if (k >= 0.999 && !f.landed) {
      f.landed = true;
      const off = Math.abs(f.off);
      if (off <= TL.tol40) f.hangPts = 40;
      else if (off <= TL.tol20) { f.hangPts = 20; ev({ k: 'slideIn' }); }
      else { f.hangPts = 10; f.chip++; hurt('medium', 'chip'); const v = vec(f.off > 0 ? 90 : 270, TL.chipMm); f.L = [f.L[0] + v[0], f.L[1] + v[1]]; ev({ k: 'chip' }); }
      if (f.again) f.hangPts = Math.min(20, f.hangPts);
      M.part = 'collar'; return ev({ k: 'landed', pts: f.hangPts, off: f.off });
    }
    return null;
  };
  /** until the collar is shut: lift again and move the stone (then 20 at most) */
  M.again = () => { const f = Lf(); if (M.part !== 'collar' || f.collar) return null; f.again = true; f.locked = false; f.liftCaught = false; f.lift = 0; f.trestles = 0; f.peg = true; f.low = 0; f.landed = false; M.part = 'stone'; return ev({ k: 'again' }); };
  M.collar = () => { const f = Lf(); if (M.part !== 'collar' || f.collar) return null; f.collar = true; gain(f.hangPts, 'hang'); return ev({ k: 'collar' }); };
  M.latch = () => {
    const f = Lf(); if (M.part !== 'collar' || !f.collar) return null;
    f.latch = true; M.part = 'swing'; f.swing = makeLeaf({ th: 0.95, L: f.L }); return ev({ k: 'free' });
  };

  /* ── part 3: afloat ── */
  M.sw = () => Lf().swing;
  M.wedge = (w, dp) => { const f = Lf(); if (M.part !== 'swing' && M.part !== 'band' && M.part !== 'wtune') return null; const S = f.swing; const d = hammerMm(dp); S.wedge(w, d); f.L = S.L.slice(); return ev({ k: 'wedge', w, d, L: f.L.slice(), stands: mag(f.L) < SW.STATIC }); };
  M.hold = (th) => { const S = M.sw(); if (S && (M.part === 'swing' || M.part === 'wtest')) S.hold(th); };
  M.release = () => { const S = M.sw(); if (S) S.release(); };
  M.push = (dp) => { const f = Lf(), S = f.swing; if (!S || (M.part !== 'swing' && M.part !== 'wtest')) return null;
    // (a leaf already at its stop: open it by its edge first, then push)
    if (S.th < (f.short ? 0.002 : 0.05)) return ev({ k: 'atStop' });
    // ── bodkim ── (26.12: a leaf that stopped a hand's breadth from its stop took push after push, each going half of what was left; from
    // the second push on the kohen walks with it to the end. The score of a leaf that stopped short is 20 at most all the same)
    if (f.short && mag(S.L) < SW.STATIC) { const W = windowOf(S.th, 'soft', S.L); if (W && dp < W[0]) dp = Math.round((W[0] + W[1]) / 2); }
    f.pushes++; S.pushBy(dp); f.pending = true; return ev({ k: 'push', dp }); };
  M.step = (dt) => {
    const f = Lf(), S = f.swing; if (!S) return;
    const n0 = S.events.length; S.step(dt);
    for (const e of S.events.slice(n0)) {
      if (e.k === 'stop' && f.pending) {
        f.pending = false; f.met = e.grade;
        if (e.grade === 'slam') { hurt('medium', 'slam'); }
        ev({ k: 'met', grade: e.grade, v: e.v });
        if (M.part === 'swing') return leafDone(e.grade);
        if (M.part === 'wtest') return wicketTestDone(e.grade);
      }
    }
    // a push that stopped short of the stop: push again (20 at most)
    if (f.pending && !S.push && S.still() && S.th > 0.002) { f.pending = false; f.short = (f.short | 0) + 1; ev({ k: 'short' }); }
  };
  function leafDone(grade) {
    const f = Lf();
    let n = TL.pts.push[grade] || 10;
    if (f.short) n = Math.min(20, n);
    if (n >= 40 && !(mag(f.L) < SW.STATIC)) n = 20;   // (40 only for a leaf that also stays where it is left)
    f.pushPts = n; gain(n, 'push');
    ev({ k: 'leafDone', i: M.leaf, grade, pts: n });
    if (M.leaf === 0) { M.leaf = 1; M.part = 'soot'; return ev({ k: 'nextLeaf' }); }
    if (lv === 2) { M.part = 'band'; M.band = bandDiff(M.leaves[0].L, M.leaves[1].L); return ev({ k: 'band', diff: M.band }); }
    return finish();
  }
  /** level B: the band's reading now (mm, top minus foot); done when the player says so (a touch on the band) */
  M.bandNow = () => bandDiff(M.leaves[0].L, M.leaves[1].L);
  M.bandWedge = (leaf, w, dp) => { if (M.part !== 'band') return null; const f = M.leaves[leaf]; const d = hammerMm(dp); f.swing.wedge(w, d); f.L = f.swing.L.slice(); M.band = M.bandNow(); return ev({ k: 'wedge', leaf, w, d, band: M.band }); };
  M.bandDone = () => {
    if (M.part !== 'band') return null;
    const d = Math.abs(M.bandNow()), soft = M.leaves.every((f) => f.met === 'soft');
    const n = d <= 2 && soft ? 40 : d <= 4 ? 20 : 10; gain(n, 'band');
    ev({ k: 'bandDone', diff: M.bandNow(), pts: n });
    return finish();
  };

  /* ── level C: the wicket ── */
  if (lv === 3) {
    M.wicket = { stood: false, up: false, pins: [3, -2], fixes: 0, even: false };   // (the light line's two pin errors, mm: top pin, foot pin)
    M.leaf = 1;
    const f = M.leaves[1]; f.L = [0.8, -0.6]; f.swing = makeLeaf({ th: 0, L: f.L });   // (the east leaf is hung already: a small tilt left)
  }
  M.wStand = () => { if (M.part !== 'wicket' || M.wicket.stood) return null; M.wicket.stood = true; return ev({ k: 'wStand' }); };
  M.wLift = () => { if (M.part !== 'wicket' || !M.wicket.stood || M.wicket.up) return null; M.wicket.up = true; return ev({ k: 'wUp' }); };
  /** the light line round the wicket: even when both pins are within 1 mm; a tap on a pin moves it 2 mm toward even */
  M.wLine = () => { const W = M.wicket; return { top: W.pins[0], foot: W.pins[1], even: Math.abs(W.pins[0]) <= 1 && Math.abs(W.pins[1]) <= 1 }; };
  M.wPin = (i) => {
    const W = M.wicket; if (M.part !== 'wicket' || !W.up) return null;
    const p = W.pins[i]; W.pins[i] = Math.abs(p) <= 2 ? 0 : p - Math.sign(p) * 2; W.fixes++;
    const L = M.wLine(); ev({ k: 'wPin', i, line: L });
    if (L.even) { W.even = true; gain(W.fixes <= 3 ? 40 : 20, 'wicket'); const g = M.leaves[1]; const v = vec(0, TL.wicketMm); g.L = [g.L[0] + v[0], g.L[1] + v[1]]; g.swing = makeLeaf({ th: 0.9, L: g.L }); M.part = 'wtune'; ev({ k: 'settled', L: g.L.slice() }); }
    return L;
  };
  /** after the tuning, the test: the wicket open, one push */
  M.wTuned = () => { if (M.part !== 'wtune') return null; M.part = 'wtest'; return ev({ k: 'wTest', stands: mag(M.leaves[1].L) < SW.STATIC }); };
  function wicketTestDone(grade) {
    const g = M.leaves[1];
    // the open wicket moves the leaf's centre of gravity off its plane: with a tilt left in the axis the rest angle moves (§3.2 level C)
    const n = mag(g.L) < SW.STATIC ? (grade === 'soft' ? 40 : 20) : 10; gain(n, 'wpush'); gain(mag(g.L) < SW.STATIC ? 40 : 20, 'wtest');
    ev({ k: 'wDone', pts: n });
    return finish();
  }
  function finish() {
    M.done = true;
    return ev({ k: 'done' });
  }
  M.result = () => {
    const share = M.max ? Math.max(0, M.pts) / M.max : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.pts >= M.max };
  };
  /** what stays in the world: the leaves' tilts, chips, pits, the band */
  M.out = () => ({ hang: M.leaves.map((f) => ({ L: f.L.slice(), chip: f.chip, pits: f.pits.slice(), met: f.met })), band: lv === 2 ? M.bandNow() : null, wicket: lv === 3 ? 1 : 0 });
  void dirOf;
  return M;
}
