/* ── build 144 ── h144/m-bariach.js — minigame 3 "הבריח והמפתח" (docs/specs/shlav-04-he.md nusach 7 §3.3): the rules, pure.
 * THE SOURCE: "נגר הנגרר, נועלים בו במקדש" (Eruvin 10:11; Rambam: a beam laid across the doors "from wall to wall"; Bartenura: tied to
 * the door by a long rope and dragged on the ground). OURS (a mechanical illustration, not a reconstruction): a beam 13 amot long on ONE
 * axis 0.7 amah off the wall's face: a stone BRACKET west of the opening (open on top), the PIN HOUSE on the west leaf's back, a wooden
 * LOOP on the east leaf's back, a stone POCKET east of the opening (the beam goes into it from the side).
 *  THE PIN HOUSE in place (~5 s): left moves it up and down on the leaf; through its passage, as through a sight, the pocket's mouth;
 *    all of it seen (16 dp → 40, 32 dp → 20) → right taps two pegs. Out of tolerance: the beam will pass it with friction (20 at most).
 *  THE BEAM (level A's skill): left raises its head along the GUIDE to the bracket; holding its tail, right slides it east through the
 *    bracket, the pin house, the loop, into the pocket. It passes only when BOTH leaves are shut to the stop: a leaf a finger open puts
 *    the house's passage (west) or the loop (east) off the axis: the beam stops and stammers; left presses the leaf's edge, right goes
 *    on. 40 = through in one motion (or one correction without stopping) · 20 = stopped once or twice · 10 = through. Forcing a stuck
 *    beam scratches the pin house (light).
 *  THE LOCK (an illustration: a wooden pin lock as old wooden locks; that the key is needed to lock too: a game design choice after the
 *    Mishnah's order of locking). Pins in the house over the passage; a pin down goes 2.5 fingers from the passage's roof: ½ the slide
 *    gap and 2 into the beam's hole. Each pin has a SHOULDER whose underside stands 3 … 7 fingers over the key slot's floor; the key is
 *    a board with upright pegs 3 … 7 long, measured from the same floor (the zero point). A pin's lift = the key's lift − (shoulder −
 *    peg); the key rises until the first pin meets its roof (2.5); a pin lifted 2 or more is out of the beam; the beam moves only when
 *    ALL are out (one triple click). A peg too long meets the shoulder's front: the key does not go all the way in.
 *    1 THE LOCK ARMS: the beam's head in the pocket pushes the setting peg out; the pins drop: tok, tok, tok.
 *    2 THE SOOT MARKS: the side cover still open; left stands a soft plate on the slot's floor, right presses: each shoulder leaves a line.
 *    3 THE KEY: its board on the shelf against the plate, on the same line; left drags a peg from the tray into its hole (short, right,
 *      long: seen against the black line before it is set); right sets it with one press.
 *    4 THE TRIAL: left pushes the key in and lifts; the pins rise and cross the release line together; right pulls: the beam frees.
 *    5 ONE LOCKING BLIND: the cover shut; key in and up, beam in, key out (the pins drop); left pulls: it does not move.
 *    then THE GATE OPENS (§1): key in and up, the beam out and down the guide, both leaves open by his push; the key on its hook.
 *    40 = the key worked first time · 20 = after one peg changed · 10 = it worked.
 *  LEVEL C (Beit HaMoked): the wicket's small lock, its house shut: the key from the soot plate alone (two pins), tested by what it does
 *    (not all the way in: too long; one click instead of two: too short — the peg that touched comes out sooty). Then THE SLAB (Middot
 *    1:9: a marble slab, its ring and chain): set in its place (left aims, right lowers), the keys hung on the chain, and the order:
 *    lift the slab by its ring, take the wicket's key, open the wicket (Tamid 1:3), shut and lock it, the key back, the slab back. */
export const BR = { tol40: 16, tol20: 32, boltTravel: 300, stations: [0, 0.33, 0.6, 1], force: 30, roof: 2.5, out: 2, lengths: [3, 4, 5, 6, 7] };
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
/** the pins' shoulders (fingers over the slot's floor) */
export function shouldersOf(n, seed) { const R = rng(seed * 2246822519 + n); const out = []; while (out.length < n) { const v = BR.lengths[Math.floor(R() * 5) % 5]; if (n < 3 || !out.includes(v) || out.length >= 2) out.push(v); } return out; }
/** the key in the pins: pegs[i] against shoulders[i] → { blocked, lift, pins: [lift], out: bool, clicks } */
export function tryKey(sh, pegs) {
  if (pegs.some((p, i) => p == null || p > sh[i])) return { blocked: true, lift: 0, pins: sh.map(() => 0), out: false, clicks: 0, long: pegs.map((p, i) => p != null && p > sh[i]) };
  const lift = Math.min(...sh.map((s, i) => BR.roof + (s - pegs[i])));
  const pins = sh.map((s, i) => Math.max(0, lift - (s - pegs[i])));
  const clicks = pins.filter((p) => p >= BR.out).length;
  return { blocked: false, lift, pins, out: clicks === sh.length, clicks, touched: pins.map((p) => p >= BR.roof - 1e-9) };
}
export const look = (peg, sh) => (peg < sh ? 'short' : peg > sh ? 'long' : 'fit');

export function makeBariach(o = {}) {
  const lv = Math.max(1, Math.min(3, o.lv | 0 || 1)), seed = (o.seed | 0) || 13;
  const n = lv === 1 ? 1 : lv === 2 ? 3 : 2;
  const M = {
    lv, events: [], pts: 0, max: 120, dmg: { light: 0, medium: 0, severe: 0 }, done: false,
    part: lv === 3 ? 'soot' : 'box', ajar: (o.ajar || [false, false]).slice(),
    box: { y: o.boxOff != null ? o.boxOff : 44, set: false, pts: 0 },
    bolt: { head: 0, x: 0, stops: 0, stuck: null, scratched: false, forcedFrom: null },
    sh: shouldersOf(n, seed), pegs: new Array(n).fill(null), set: new Array(n).fill(false), marks: false, plate: false, trials: 0, swaps: 0, keyPts: 0,
    key: { in: false, lift: 0, res: null }, cover: true, seq: 0, slab: { x: 26, set: false, low: false }, hung: 0, keys: o.keys | 0 || 6,
  };
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (k, why, at) => { M.pts += k; ev({ k: 'score', why, pts: k, grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', at }); };
  const hurt = (level, why) => { M.dmg[level]++; ev({ k: 'damage', level, why }); };
  if (lv === 3) { M.cover = false; M.coverShut = true; }

  /* ── the pin house ── */
  M.boxY = (dp) => { if (M.part !== 'box' || M.box.set) return null; M.box.y = Math.max(-80, Math.min(80, dp)); return M.box.y; };
  M.boxPeg = () => {
    if (M.part !== 'box' || M.box.set) return null;
    const e = Math.abs(M.box.y); M.box.set = true; M.box.pts = e <= BR.tol40 ? 40 : e <= BR.tol20 ? 20 : 10; M.box.rub = e > BR.tol20;
    gain(M.box.pts, 'box'); M.part = 'head'; return ev({ k: 'boxSet', e, pts: M.box.pts });
  };
  /** out of tolerance: the pegs out, set again (before the beam goes through) */
  M.boxAgain = () => { if (M.part !== 'head' || M.bolt.x > 0) return null; M.box.set = false; M.pts -= M.box.pts; M.box.pts = 0; M.part = 'box'; return ev({ k: 'boxAgain' }); };

  /* ── the beam ── */
  M.headUp = (k) => { if (M.part !== 'head') return null; M.bolt.head = Math.max(M.bolt.head, Math.max(0, Math.min(1, k))); if (M.bolt.head >= 0.999) { M.part = 'slide'; ev({ k: 'onBracket' }); } return M.bolt.head; };
  /** the leaf's edge pressed: it shuts to the stop */
  M.press = (leaf) => { if (!M.ajar[leaf]) return false; M.ajar[leaf] = false; if (M.bolt.stuck != null) M.bolt.stuck = null; ev({ k: 'shut', leaf }); return true; };
  /** right slides the beam east by dp more (accumulated over strokes) */
  M.slide = (dp) => {
    const B = M.bolt; if (M.part !== 'slide') return null;
    const want = Math.max(B.x, Math.min(1, B.x + dp / BR.boltTravel));
    // the stations it must pass: the pin house (the west leaf shut), the loop (the east leaf shut)
    const block = [[BR.stations[1], 0], [BR.stations[2], 1]].find(([s, leaf]) => B.x < s && want >= s && M.ajar[leaf]);
    if (block) {
      if (B.stuck == null) { B.stuck = block[1]; B.stops++; B.forcedFrom = 0; ev({ k: 'stammer', leaf: block[1] }); }
      B.forcedFrom += Math.max(0, dp);
      if (B.forcedFrom > BR.force && !B.scratched) { B.scratched = true; hurt('light', 'scratch'); }
      B.x = block[0] - 0.004; return B.x;
    }
    B.x = want;
    if (B.x >= 0.999) {
      B.x = 1; const n0 = B.stops; let pts = n0 === 0 ? 40 : n0 <= 2 ? 20 : 10; if (M.box.rub) pts = Math.min(20, pts);
      gain(pts, 'bolt'); M.part = 'armed'; ev({ k: 'inPocket' }); ev({ k: 'armed', pins: n });
      M.part = 'soot';
    }
    return B.x;
  };
  M.slideEnd = () => { if (M.bolt.stuck != null) M.bolt.forcedFrom = 0; };
  /** left tries to pull the beam: locked? */
  M.pullTry = () => { const locked = !M.key.res || !M.key.res.out || !M.key.in; ev({ k: 'pullTry', locked }); return locked; };

  /* ── the soot and the key ── */
  M.plateIn = () => { if (M.part !== 'soot' || M.plate) return null; M.plate = true; return ev({ k: 'plate' }); };
  M.pressPlate = () => { if (M.part !== 'soot' || !M.plate) return null; M.marks = true; M.part = 'key'; return ev({ k: 'marks', at: M.sh.slice() }); };
  /** left drags a peg of length L into hole i (before it is set its look against the line: short, fit, long) */
  M.place = (i, L) => {
    if (M.part !== 'key' && M.part !== 'trial') return null; if (i < 0 || i >= n) return null;
    if (M.part === 'trial') { M.part = 'key'; M.key.in = false; M.key.lift = 0; M.key.res = null; }
    if (M.trials > 0 && M.pegs[i] !== L) M.swaps++;
    M.pegs[i] = L; M.set[i] = false; return ev({ k: 'place', i, L, look: look(L, M.sh[i]) });
  };
  M.setPeg = (i) => { if (M.part !== 'key' || M.pegs[i] == null || M.set[i]) return null; M.set[i] = true; ev({ k: 'setPeg', i }); if (M.set.every(Boolean)) { M.part = 'trial'; ev({ k: 'keyReady' }); } return true; };
  /** the trial: left pushes the key in and lifts (k 0 … 1 of the drag) */
  M.keyIn = (k) => {
    if (M.part !== 'trial' && M.part !== 'tlock' && M.part !== 'open' && M.part !== 'wtrial' && M.part !== 'seq') return null;
    const r = tryKey(M.sh, M.pegs); M.key.in = !r.blocked; M.key.res = r;
    if (r.blocked) { ev({ k: 'keyLong', which: r.long }); return r; }
    const was = M.key.lift; M.key.lift = Math.max(0, Math.min(1, k)) * r.lift;
    if (was < r.lift * 0.98 && M.key.lift >= r.lift * 0.98) ev({ k: 'clicks', n: r.clicks, of: n, out: r.out });
    return r;
  };
  M.keyOut = () => { M.key.in = false; M.key.lift = 0; ev({ k: 'keyOut' }); };
  /** right pulls the beam (the trial): it frees only with every pin out */
  M.pullBolt = () => {
    if (M.part !== 'trial') return null;
    const r = M.key.res; if (!M.key.in || !r || M.key.lift < r.lift * 0.98) return ev({ k: 'noKey' });
    M.trials++;
    if (!r.out) { ev({ k: 'stillLocked', short: M.sh.map((s, i) => r.pins[i] < BR.out) }); M.key.lift = 0; return false; }
    M.keyPts = M.trials === 1 && M.swaps === 0 ? 40 : M.swaps <= 1 ? 20 : 10;
    gain(M.keyPts, 'key'); ev({ k: 'freed' });
    if (lv === 3) { M.part = 'slab'; return ev({ k: 'slabNow' }); }
    M.part = 'tlock'; M.seq = 0; return true;
  };
  /** the trial locking, blind: cover shut · key in and up · beam in · key out · pull: it holds */
  const TLOCK = ['cover', 'keyUp', 'boltIn', 'keyOut', 'pull'];
  M.tlockStep = () => TLOCK[M.seq];
  M.tlock = (what) => {
    if (M.part !== 'tlock' || TLOCK[M.seq] !== what) return null;
    if (what === 'cover') M.cover = false;
    M.seq++; ev({ k: 'tlock', what });
    if (M.seq >= TLOCK.length) { M.part = 'open'; M.seq = 0; ev({ k: 'held' }); }
    return true;
  };
  /** the gate opens: key in and up · the beam out (down the guide) · the west leaf pushed open · the east · the key on its hook */
  const OPEN = ['keyUp', 'boltOut', 'leafA', 'leafB', 'hook'];
  M.openStep = () => OPEN[M.seq];
  M.open = (what) => {
    if (M.part !== 'open' || OPEN[M.seq] !== what) return null;
    M.seq++; ev({ k: 'open', what });
    if (M.seq >= OPEN.length) { M.done = true; ev({ k: 'gateOpen' }); return ev({ k: 'done' }); }
    return true;
  };

  /* ── level C: the wicket's lock (built blind) and the slab ── */
  M.wtry = () => {   // (the key in the shut house: what it does tells which peg)
    if (lv !== 3 || M.part !== 'trial') return null;
    const r = tryKey(M.sh, M.pegs); M.trials++;
    if (r.blocked) { ev({ k: 'keyLong', which: r.long }); return r; }
    ev({ k: 'clicks', n: r.clicks, of: n, out: r.out, soot: M.sh.map((s, i) => M.pegs[i] === s) });
    if (r.out) { M.keyPts = M.trials === 1 ? 40 : M.swaps <= 1 ? 20 : 10; gain(M.keyPts, 'key'); M.part = 'slab'; ev({ k: 'slabNow' }); }
    return r;
  };
  M.slabX = (dp) => { if (M.part !== 'slab' || M.slab.set) return null; M.slab.x = Math.max(-80, Math.min(80, dp)); return M.slab.x; };
  M.slabDown = () => {
    if (M.part !== 'slab' || M.slab.set) return null; const e = Math.abs(M.slab.x);
    if (e > BR.tol20) return ev({ k: 'slabOff' });
    M.slab.set = true; gain(e <= BR.tol40 ? 40 : 20, 'slab'); M.part = 'hang'; return ev({ k: 'slabSet' });
  };
  M.hangKey = () => { if (M.part !== 'hang') return null; M.hung++; ev({ k: 'hung', n: M.hung }); if (M.hung >= M.keys + 1) { M.part = 'seq'; M.seq = 0; ev({ k: 'order' }); } return M.hung; };
  const SEQ = ['ring', 'take', 'wopen', 'wlock', 'back', 'down'];
  M.seqStep = () => SEQ[M.seq];
  M.order = (what) => {
    if (M.part !== 'seq') return null;
    if (SEQ[M.seq] !== what) { M.seqMiss = (M.seqMiss | 0) + 1; return ev({ k: 'notYet', want: SEQ[M.seq] }); }
    M.seq++; ev({ k: 'seq', what });
    if (M.seq >= SEQ.length) { gain(M.seqMiss ? 20 : 40, 'order'); M.done = true; return ev({ k: 'done' }); }
    return true;
  };
  M.result = () => {
    const share = M.max ? Math.max(0, M.pts) / M.max : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.pts >= M.max };
  };
  M.out = () => ({ key: M.pegs.slice(), box: M.box.pts, sh: M.sh.slice() });
  M.n = n;
  return M;
}
