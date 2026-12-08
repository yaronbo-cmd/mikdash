/* ── build 139 ── h139/m-bkia.js — minigame 1 "מבקעים את הסלע + המצפן", the rules exactly as docs/specs/shlav-01-he.md v6 §12.1
 * (approved by ChatGPT, Gemini and Perplexity 29.11 21:50 UTC). Pure: no screen, no time of its own — the view measures distances on
 * the screen (dp, after the world's projection at the minigame's fixed angle) and passes them in; nothing is random but the rock's
 * grain and fire spots, from the seed.
 *  · the compass (a control, left): releasing the ring LOCKS the current angle (a sound) and updates the crack's forecast at once; it
 *    may be touched again and corrected until the first tool is placed. The deviation is the angle between the line and the grain
 *    (0°..90°): ≤ 5° perfect (20), ≤ 12° good, beyond — the crack deviates by that angle.
 *  · wedges (objects, right): by region and level (A: sw 3, e 4, n 5; C: 2). Taps: 1 = 30% shallow, 2 = 60% and 3 = 90% in range,
 *    4 = 120% a chip (light damage) and the wedge counts out of range.
 *  · the separation blow (a slider, right — never a timing test): pull back 0..160 dp, release to strike. The band's centre is 80%
 *    less 5 points per wedge in range; its full width A 40 dp, B 32, C 26 (the north 4 dp less). Under: no crack, again (the third
 *    weak blow chips, light). Over: the crack deviates (medium). In: all wedges in range = a clean split; one out = jagged (no 40);
 *    two or more out = deviates (medium).
 *  · level B, fire and water: a fire spot; the heat spreads 6 s along the grain; the weak point appears ON THE GRAIN at the end and
 *    the bellows (left, a 2-D slider: direction = wind, distance = strength) move it along the grain in the wind's direction, up to
 *    8 dp/s at full strength; released, it stops and stays. On the compass line = within 24 dp. The water (right): released within
 *    48 dp of the weak point and the point on the line = clean; within 48 off the line = a split toward the point (no 40); 48–96 the
 *    crack turns aside (light); beyond 96 a crater (medium).
 *  · level C: first two wedges (they fix the direction: the weak point then moves only on the line between them), then fire, bellows,
 *    water. Fire before both wedges are in range = the crack forks in two (medium).
 *  Score (the one old system, accumulated): compass ≤ 5° 20 · a wedge in range 10 · all wedges in range / the weak point on the line
 *  20 · a clean split 40. Damage: light = no points for that act; medium −20; severe −40 (§12.5).
 */
export const BKIA = {
  wedges: { 1: { sw: 3, e: 4, n: 5 }, 2: { sw: 0, e: 0, n: 0 }, 3: { sw: 2, e: 2, n: 2 } },
  tapDepth: 0.3, inRange: [0.6, 0.9],
  slider: 160, bandCentre: 0.8, perWedge: 0.05, bandW: { 1: 40, 2: 32, 3: 26 }, northLess: 4,
  perfectDeg: 5, goodDeg: 12,
  heatSecs: 6, bellowsMax: 8, onLine: 24, water: [48, 96],
  pts: { compass: 20, wedge: 10, all: 20, online: 20, clean: 40 }, dmg: { light: 0, medium: 20, severe: 40 },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const fold = (d) => { let a = Math.abs(d) % 180; if (a > 90) a = 180 - a; return a; };

/** a rock to split. region: 'sw' | 'e' | 'n'; lv 1..3. The rock's frame: u along the grain's mean direction (dp on the screen,
 *  centred on the rock), its grain a gentle curve v = bend·sin(πu/span) around it. */
export function makeBkia({ lv = 1, region = 'sw', seed = 1, span = 220, bridge = false } = {}) {
  const R = rng(seed * 7919 + lv * 31 + region.length);
  const grain = (R() < 0.5 ? -1 : 1) * (6 + R() * 14);           // the grain's direction on the screen, degrees
  const bend = (R() < 0.5 ? -1 : 1) * (18 + R() * 16);            // how far the grain curves off its mean line, dp
  const nW = BKIA.wedges[lv][region] != null ? BKIA.wedges[lv][region] : BKIA.wedges[lv].sw;
  const M = {
    lv, region, grain, bend, span, nW,
    ang: 0, locked: false, compassFinal: false, deviation: null,
    wedges: [], toolDown: false, weakBlows: 0,
    fire: null, heatT: 0, weak: null, water: null,
    split: null, almost: null, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false,
  };
  M.max = BKIA.pts.compass + (nW ? nW * BKIA.pts.wedge + BKIA.pts.all : 0) + (lv >= 2 ? BKIA.pts.online : 0) + BKIA.pts.clean;
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why) => { M.pts += n; return n; };
  const hurt = (k, why) => { M.dmg[k]++; ev({ k: 'damage', level: k, why, pts: -BKIA.dmg[k] }); };

  // ── the compass ──
  M.turn = (deg) => { if (M.compassFinal) return false; M.ang = ((M.ang + deg + 540) % 360) - 180; M.locked = false; return true; };
  M.setAngle = (deg) => { if (M.compassFinal) return false; M.ang = deg; M.locked = false; return true; };
  M.dev = () => fold(M.ang - grain);
  M.forecast = () => { const d = M.dev(); return { deviation: d, grade: d <= BKIA.perfectDeg ? 'perfect' : d <= BKIA.goodDeg ? 'good' : 'off', deviates: d > BKIA.goodDeg ? d : 0 }; };
  /** releasing the ring: the angle locks (and may be unlocked by touching again, until the first tool) */
  M.release = () => { if (M.compassFinal) return null; M.locked = true; return ev({ k: 'lock', ...M.forecast() }); };
  function finalCompass() {
    if (M.compassFinal) return; M.compassFinal = true; M.locked = true; M.deviation = M.dev();
    const f = M.forecast(); if (f.grade === 'perfect') ev({ k: 'score', why: 'compass', pts: gain(BKIA.pts.compass), grade: 'good' });
  }
  M.canTool = () => M.locked;

  // ── wedges ──
  M.slots = () => Array.from({ length: nW }, (_, i) => (nW === 1 ? 0 : -0.7 + (1.4 * i) / (nW - 1)) * span);   // u of each channel slot
  M.place = (slot) => {
    if (!M.locked || slot < 0 || slot >= nW || M.wedges.some((w) => w.slot === slot) || M.split || M.almost) return null;
    finalCompass(); M.toolDown = true;
    const w = { slot, taps: 0, depth: 0, chipped: false }; M.wedges.push(w);
    return ev({ k: 'place', slot });
  };
  M.inRange = (w) => !w.chipped && w.depth >= BKIA.inRange[0] - 1e-9 && w.depth <= BKIA.inRange[1] + 1e-9;
  M.tap = (slot) => {
    const w = M.wedges.find((x) => x.slot === slot); if (!w || w.chipped || M.split || M.almost) return null;
    w.taps++; w.depth = +(w.taps * BKIA.tapDepth).toFixed(2);
    if (w.taps >= 4) { w.chipped = true; hurt('light', 'chip'); return ev({ k: 'chip', slot }); }
    return ev({ k: 'tap', slot, depth: w.depth, inRange: M.inRange(w) });
  };
  M.nIn = () => M.wedges.filter(M.inRange).length;
  M.allPlaced = () => M.wedges.length === nW;
  /** the separation blow's band, as fractions of the slider (lv 1 only: with wedges and no water) */
  M.band = () => {
    const c = BKIA.bandCentre - BKIA.perWedge * M.nIn(), w = (BKIA.bandW[lv] - (region === 'n' ? BKIA.northLess : 0)) / BKIA.slider;
    return { centre: c, lo: c - w / 2, hi: c + w / 2, w };
  };
  M.blowable = () => lv === 1 && M.allPlaced() && !M.split && !M.almost;
  /** the blow, released at p (0..1 of the 160 dp slider) */
  M.blow = (p) => {
    if (!M.blowable()) return null; const B = M.band();
    if (p < B.lo) { M.weakBlows++; if (M.weakBlows >= 3) { M.weakBlows = 0; hurt('light', 'chip'); return ev({ k: 'weak', chip: true }); } return ev({ k: 'weak' }); }
    scoreWedges();
    if (p > B.hi) return splitAs('deviated', 'over');
    const out = nW - M.nIn();
    return splitAs(out === 0 ? (M.dev() > BKIA.goodDeg ? 'deviated' : 'clean') : out === 1 ? 'jagged' : 'deviated', 'band');
  };
  function scoreWedges() {
    if (!nW) return; for (const w of M.wedges) if (M.inRange(w)) ev({ k: 'score', why: 'wedge', pts: gain(BKIA.pts.wedge), grade: 'ok' });
    if (M.allPlaced() && M.nIn() === nW) ev({ k: 'score', why: 'allWedges', pts: gain(BKIA.pts.all), grade: 'good' });
  }
  function splitAs(kind, how) {
    if (M.split || M.almost) return null;
    if (kind === 'deviated' && how !== 'compass') hurt('medium', 'deviated');
    if (kind === 'crater') hurt('medium', 'crater');
    if (kind === 'fork') hurt('medium', 'fork');
    if (kind === 'aside') hurt('light', 'aside');
    // build 152 (rule-67 ב3, the view asks for it with bridge: true): the crack runs and stops short — one last point of resistance stays,
    // and one blow on it parts the rock. The faults are known at once; the clean 40 comes with the parting.
    if (bridge && kind !== 'crater' && kind !== 'fork') { M.almost = { kind, how, deviation: M.dev() }; return ev({ k: 'almost', kind }); }
    return parted(kind, how);
  }
  function parted(kind, how) {
    if (kind === 'clean') ev({ k: 'score', why: 'clean', pts: gain(BKIA.pts.clean), grade: 'gold' });
    M.split = { kind, how, deviation: M.dev() }; M.almost = null; M.done = true;
    return ev({ k: 'split', kind });
  }
  /** build 152: the blow on the last point of resistance (no timer, no aim beyond touching it: the view finds the touch) */
  M.strike = () => (M.almost && !M.split ? parted(M.almost.kind, M.almost.how) : null);

  // ── fire, bellows, water (levels B and C) ──
  /** the grain's curve at u (dp from the rock's middle, along its mean direction): its offset v */
  M.grainV = (u) => bend * Math.sin((Math.PI * u) / (span * 1.6));
  /** a point (u along the grain's mean direction, v across) → its distance to the compass line (through the middle, at ang) */
  M.toLine = (u, v) => { const a = ((M.ang - grain) * Math.PI) / 180; return Math.abs(-u * Math.sin(a) + v * Math.cos(a)); };
  M.fires = (() => { const best = Math.floor(R() * 3); return [-0.55, 0, 0.55].map((t, i) => ({ i, u: t * span, near: i === best })); })();
  M.light = (i) => {
    if (lv === 1 || M.fire || !M.locked || !M.fires[i] || M.almost) return null;
    finalCompass(); M.toolDown = true;
    if (lv === 3 && !(M.allPlaced() && M.nIn() === nW)) { M.fire = { i, fork: true }; scoreWedges(); return splitAs('fork', 'order'); }
    M.fire = { i }; M.heatT = 0; return ev({ k: 'fire', i });
  };
  M.heating = () => M.fire && !M.fire.fork && !M.weak;
  /** time passes (the heat spreads; the bellows move the weak point). wind: { x, y } in dp of the bellows' pull (0..160 long) */
  M.step = (dt, wind) => {
    if (!M.fire || M.fire.fork || M.split) return;
    if (!M.weak) {
      M.heatT += dt;
      if (M.heatT >= BKIA.heatSecs) {   // the weak point appears where the heat met the grain, near the fire's own place along it
        const f = M.fires[M.fire.i], u0 = f.u + (R() - 0.5) * span * 0.5;
        M.weak = { u: Math.max(-span, Math.min(span, u0)) };
        if (lv === 3) { const [a, b] = M.wedgeSpan(); M.weak.u = Math.max(a, Math.min(b, M.weak.u)); }
        ev({ k: 'weak', u: M.weak.u });
      }
      return;
    }
    if (M.water || !wind) return;
    const len = Math.min(BKIA.slider, Math.hypot(wind.x, wind.y)); if (len < 4) return;
    const g = (grain * Math.PI) / 180, along = (wind.x * Math.cos(g) + wind.y * Math.sin(g)) / Math.max(1e-6, Math.hypot(wind.x, wind.y));
    const du = along * BKIA.bellowsMax * (len / BKIA.slider) * dt;
    let u = M.weak.u + du; u = Math.max(-span, Math.min(span, u));
    if (lv === 3) { const [a, b] = M.wedgeSpan(); u = Math.max(a, Math.min(b, u)); }
    M.weak.u = u;
  };
  M.wedgeSpan = () => { const S = M.slots(), us = M.wedges.map((w) => S[w.slot]); return us.length >= 2 ? [Math.min(...us), Math.max(...us)] : [-span, span]; };
  /** the weak point's own place: on the grain (B), or on the compass line between the two wedges (C) */
  M.weakAt = () => { if (!M.weak) return null; const u = M.weak.u; if (lv === 3) { const a = ((M.ang - grain) * Math.PI) / 180; return { u, v: Math.tan(a) * u }; } return { u, v: M.grainV(u) }; };
  M.weakOnLine = () => { const p = M.weakAt(); return !!p && M.toLine(p.u, p.v) <= BKIA.onLine; };
  /** the water released at distance d (dp on the screen) from the weak point */
  M.pour = (d) => {
    if (!M.weak || M.water || M.split || M.almost) return null;
    const on = M.weakOnLine(); M.water = { d, on };
    if (lv === 3 && M.nW) scoreWedges();
    if (on) ev({ k: 'score', why: 'online', pts: gain(BKIA.pts.online), grade: 'good' });
    if (d <= BKIA.water[0]) return splitAs(on && M.dev() <= BKIA.goodDeg ? 'clean' : 'toward', 'water');
    if (d <= BKIA.water[1]) return splitAs('aside', 'water');
    return splitAs('crater', 'water');
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    const perfect = stars === 3 && !M.dmg.light && M.split && M.split.kind === 'clean' && M.pts === M.max;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect, kind: M.split ? M.split.kind : null };
  };
  return M;
}
