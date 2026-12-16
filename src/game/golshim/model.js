/* ── g170 (build 170) ── golshim/model.js — "גולשי הארזים", the PROTOTYPE model (spec docs/specs/golshei-haarazim-he.md v1.3.1 §12.1).
 * Pure: no three.js, no DOM. The page (index.js) feeds it one input per step and draws what it says; node tests run it alone
 * (tools/g170/test-model.mjs) and the robots play it without a browser (tools/g170/robot.mjs).
 *
 * UNITS (spec §8.1, binding): place, height, A, Lf, Lb, h in amot; time in seconds. Every speed and acceleration in the spec is in
 * METRES (easy to read) and is converted ONCE here, through AMAH = 0.48: amot/s = (m/s) / 0.48. The state's speed `v` is kept in m/s
 * (as the spec writes it); positions move by v / AMAH.
 *
 * What the prototype has (§12.1): a long wave and a steep wave in a loop, the raftlet, three fishermen's gates, one rock, the
 * shore; level 1's full control (no spin, no cargo pick-up; cargo only as a fixed test load, `&bulim=N`).
 * Every number marked "לכיול" in the spec is a starting value here too (CAL below). ── /g170 ── */

export const AMAH = 0.48;
export const G = 9.8;
export const mps = (m) => m / AMAH;            // m/s → amot/s (and m/s² → amot/s²)
export const deg = (r) => (r * 180) / Math.PI;
export const rad = (d) => (d * Math.PI) / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** the wave types (spec §10.1 table; A, Lf, Lb in amot, c in m/s). band = the gold strip on the face (s from crest 0 to foot 1) */
export const WAVES = Object.freeze({
  arokh: { id: 'arokh', he: 'גל ארוך', A: 3, c: 8, Lf: 10, Lb: 22, band: [0.3, 0.7], ride: 5 },
  talul: { id: 'talul', he: 'גל תלול', A: 5, c: 10, Lf: 6, Lb: 18, band: [0.4, 0.6], ride: 4 },
  mitpatzel: { id: 'mitpatzel', he: 'גל מתפצל', A: 4, c: 9, Lf: 8, Lb: 20, band: [0.35, 0.65], ride: 4 },
  namuch: { id: 'namuch', he: 'גל נמוך', A: 1.5, c: 9, Lf: 9, Lb: 16, band: [0.35, 0.65], ride: 4 },
});

/** starting values (spec: "לכיול"); the rules around them (order of clampSpeed, the caps) are binding */
export const CAL = {
  base: 6,               // m/s off the wave (§8.1: never stops)
  decay: 0.03,           // per 0.1 s off the wave, down to base
  cap: 12, capBoost: 15, cargoCapCut: 0.03,
  pumpK: 1.6,            // on the wave, thumb down: 1.6 × 9.8 × slope (m/s²)
  upDecel: 3,            // thumb up: 3 m/s² down to 0.9 c
  carryRate: 1.6,        // no input on the wave: v → c (1/s)
  facePush: 0.6,         // ⚑ not in the spec (§14 open): while the face passes under the raftlet before "תפסת!", gravity along the
                         // face pushes it (0.6 × 9.8 × slope). Without it a child at the base speed (6) can never be within 10% of c
                         // (8 or 10), so a 40 would never come (test 8). 0 = the spec's letter. Owner/tools to confirm.
  turnMax: 50, turnTau: 0.1, cargoTurn: 0.08,
  dead: 8, full: 60,     // left thumb, px
  enterPx: 20, enterHold: 0.2,
  hopT: 0.3, highT: 0.8, airMax: 1.05, gK: 0.75,
  pitchPerPx: 1 / 3, lockPx: 30, selfLevel: 5,
  land: [5, 12, 25], belly: 25, fallDeg: 45, bellyCut: 0.3, fallT: 1.5,
  fullPowerT: 3, fullPowerAcc: 6,
  rockCut: 0.3, rockR: 3.2, rockPts: 20,
  gateW: 14, buoyTouch: 1.3,
  edge: 140, current: 3,  // amot/s back toward the lane
  gaps: [4, 5, 6],        // s between a wave's end and the next birth
  approach: 2.5,          // s from birth to the foot reaching the raftlet (at the birth's r)
  multMax: 5,
};

/** the prototype's course (§12.1; the sheet BOOK.yafoSea shortened to z 0…1,000, §3) */
export const PROTO = Object.freeze({
  shoreZ: 1000, startZ: 30, raftZ: 0, lane: 150,
  gates: [{ x: -18, z: 270 }, { x: 22, z: 545 }, { x: -6, z: 800 }],
  rocks: [{ x: 26, z: 660, r: 3.2 }],
  pattern: ['arokh', 'talul'],
  openT: 3,
});

/* ───────── the water: ONE height function, drawn and surfed alike (spec §10.1) ───────── */
function life(w, t) {
  const a = clamp((t - w.born) / 1, 0, 1);
  const d = w.dieAt != null ? clamp(1 - (t - w.dieAt) / 1, 0, 1) : 1;
  return a * d;
}
export function waveH(w, x, z, t) {
  const L = life(w, t); if (L <= 0) return 0;
  const u = z - w.zc;
  const p = u >= 0 ? Math.exp(-((u / w.Lf) ** 2)) : Math.exp(-((u / w.Lb) ** 2));
  return w.A * L * p * edgeX(x);
}
function edgeX(x) { const ax = Math.abs(x), W = 150; if (ax <= W) return 1; if (ax >= W + 20) return 0; const k = (ax - W) / 20; return 1 - k * k * (3 - 2 * k); }
export function seaH(W, x, z, t = W.t) { let h = W.sea || 0; for (const w of W.waves) h += waveH(w, x, z, t); return h; }
/** downhill slope along the heading (positive = the nose points down the water); finite difference of 0.5 amah (§10.1) */
export function slopeAlong(W, x, z, th, t = W.t) {
  const e = 0.25, sx = Math.sin(th), cz = Math.cos(th);
  return (seaH(W, x - sx * e, z - cz * e, t) - seaH(W, x + sx * e, z + cz * e, t)) / (2 * e);
}
/** the face coordinate of a point on wave w: s 0 = crest … 1 = foot; null off the face */
export function faceS(w, z) { const u = z - w.zc; return u >= 0 && u <= 2 * w.Lf ? u / (2 * w.Lf) : null; }

/* ───────── the speed rule: one function (spec §6.3) ───────── */
/**
 * clampSpeed(v, o) → { v, vEff }: v = the state's speed after the floor and the cap; vEff = what moves the raftlet (with the boost).
 *  o: { floor (m/s, the angle reward on this wave; 0 = none), boost (fraction, 0 = none), full (bool, "כוח מלא"), cargo (0–3) }
 *  1. the physics' v · 2. the floor: max(v, floor) — never slows · 3. the boost: × (1 + p) · 4. the cap: 12 − 3 %·cargo (from 12),
 *  15 while a boost or full power runs. Nothing ever passes 15.
 */
export function clampSpeed(v, o = {}) {
  let s = Math.max(0, v);
  if (o.floor > 0) s = Math.max(s, o.floor);
  const boosted = (o.boost > 0) || !!o.full;
  const cap = boosted ? CAL.capBoost : CAL.cap * (1 - CAL.cargoCapCut * clamp(o.cargo | 0, 0, 3));
  const st = Math.min(s, cap);
  const vEff = Math.min(st * (1 + (o.boost > 0 ? o.boost : 0)), CAL.capBoost, cap);
  return { v: st, vEff };
}

/** the relative speed at which the wave closes on the raftlet, m/s (§6.1): clamp(c − v·cosθ, 0.48·2Lf/5, 0.48·2Lf/0.6) */
export function relR(w, v, th) { return clamp(w.c - v * Math.cos(th), (AMAH * 2 * w.Lf) / 5, (AMAH * 2 * w.Lf) / 0.6); }

/* ───────── grades ───────── */
const GR = ['perfect', 'excellent', 'good'];
export const GRADE_HE = { perfect: 'מושלם', excellent: 'מצוין', good: 'טוב', fail: 'עבר' };
export const GRADE_HE_F = { perfect: 'מושלמת', excellent: 'מצוינת', good: 'טובה', fail: 'עברה' };   // feminine (נחיתה)
export function gradePos(s, band) {
  const [a, b] = band, wdt = b - a, d = s < a ? a - s : s > b ? s - b : 0;
  return d === 0 ? 'perfect' : d <= wdt / 2 + 1e-9 ? 'excellent' : d <= wdt + 1e-9 ? 'good' : 'fail';
}
export function gradeAng(thDeg) { const a = Math.abs(thDeg); return a <= 15 ? 'perfect' : a <= 30 ? 'excellent' : a <= 50 + 1e-9 ? 'good' : 'fail'; }
export function gradeSpd(v, c) { const r = Math.abs(v - c) / c; return r <= 0.1 + 1e-9 ? 'perfect' : r <= 0.3 + 1e-9 ? 'excellent' : r <= 0.6 + 1e-9 ? 'good' : 'fail'; }
const rank = (g) => (g === 'fail' ? 3 : GR.indexOf(g));
/** 40 = all three perfect; 20 = none under excellent; 10 = none under good; else the wave passes (0). alt (§6.2 calibration
 *  alternative): two perfect + one excellent also give 40 */
export function entryPoints(gs, alt = false) {
  const worst = Math.max(...gs.map(rank));
  if (worst === 3) return 0;
  const perf = gs.filter((g) => g === 'perfect').length;
  if (perf === 3) return 40;
  if (alt && perf === 2 && worst === 1) return 40;
  return worst <= 1 ? 20 : 10;
}
const REWARD = {
  pos: { perfect: [0.25, 1.5], excellent: [0.15, 1], good: [0.08, 0.6] },
  ang: { perfect: 1.10, excellent: 1.05, good: 1.0 },
  spd: { perfect: 1.30, excellent: 1.15, good: 1.0 },
};

/* ───────── the world ───────── */
/**
 * createWorld({ course = PROTO, cargo = 0, invertY = false, hints = true, alt = false, round = 0 })
 * step(W, dt, inp): inp = { l: { dx, dy } | null  (left thumb, px from where it touched; dy > 0 = down the screen),
 *                           rDown: bool (a right touch BEGAN this step), r: { dx, dy } | null (right thumb drag, px from its start) }
 * W.fx: what the page shows/plays this step (pops, sounds, haptics), emptied by the page.
 */
export function createWorld(o = {}) {
  const C = o.course || PROTO;
  const W = {
    C, t: 0, phase: 'open', sea: 0,
    x: 0, z: C.raftZ, y: 0, v: CAL.base, vEff: CAL.base, th: 0, thT: 0, pitch: 0, roll: 0,
    cargo: clamp(o.cargo | 0, 0, 3), invertY: !!o.invertY, alt: !!o.alt,
    waves: [], wn: 0, gapUntil: 0.8, ride: null, floor: 0, airK: 1,
    hold: { t: 0, lock: false, wave: null },
    air: null, fallUntil: 0,
    boost: { p: 0, until: 0 }, full: { until: 0 }, power: 0,
    score: 0, base: 0, mult: 1, streak: 0,
    gates: C.gates.map((g) => ({ ...g, done: false, pts: 0 })), rocks: C.rocks.map((r) => ({ ...r, hitAt: -9 })),
    hints: o.hints !== false, hintWave: 0, jumpHinted: false,
    fx: [],
    st: { entries: [], landings: [], gatesHit: 0, falls: 0, jumps: 0, hops: 0, best40: 0, maxV: 0, firstEnterT: null, firstJumpT: null, firstLandT: null, inputs: 0, waves: 0, endT: null },
  };
  return W;
}
const fx = (W, e) => { W.fx.push({ t: W.t, ...e }); };
function addPts(W, base, why, grade) {
  const got = Math.round(base * W.mult);
  W.base += base; W.score = Math.max(0, W.score + got);
  fx(W, { pop: why, pts: got, grade, mult: W.mult });
  return got;
}
function bumpMult(W, grade) {
  const cap = CAL.multMax + W.cargo;
  if (grade === 'perfect' || grade === 'excellent') {
    W.mult = Math.min(cap, W.mult + 1); W.streak++;
    if (W.streak % 3 === 0) fx(W, { pop: 'רצף!', kind: 'streak', sfx: 'streak', haptic: [20, 30, 20] });
  } else if (grade !== 'good') W.streak = 0;
}

function spawnWave(W) {
  const C = W.C, type = WAVES[C.pattern[W.wn % C.pattern.length]];
  const r = relR(type, W.vEff, W.th);
  const dist = mps(r) * CAL.approach;               // amot from the foot to the raftlet
  const w = { ...type, n: W.wn, born: W.t, zc: W.z - 2 * type.Lf - dist, spd: mps(W.vEff * Math.cos(W.th) + r), state: 'come', caught: false, tried: false, windowAt: null, passAt: null, dieAt: null, rideUntil: null, hint: W.hints ? W.hintWave : 9 };
  W.waves.push(w); W.wn++; W.st.waves++; if (W.hints) W.hintWave++;
  fx(W, { sfx: 'waveBorn', wave: w.id });
  return w;
}

/** one step of the world (dt ≤ 1/20 s is split) */
export function step(W, dt, inp = {}) {
  if (dt > 0.05) { const n = Math.ceil(dt / 0.05); for (let i = 0; i < n; i++) step(W, dt / n, i === 0 ? inp : { ...inp, rDown: false }); return W; }
  W.t += dt;
  if (W.phase === 'open') { if (W.t >= W.C.openT || inp.skip) { W.phase = 'play'; W.t0 = W.t; W.z = W.C.startZ; W.gapUntil = W.t + 0.3;   /* (rule 67 r1, Gemini: the first wave comes at once) */ fx(W, { sfx: 'push' }); } else { W.z = W.C.raftZ + (W.C.startZ - W.C.raftZ) * clamp(W.t / W.C.openT, 0, 1); } return W; }
  if (W.phase === 'end') return W;
  const C = W.C;
  if (inp.l || inp.r || inp.rDown) W.st.inputs++;

  /* the left thumb: two separate axes, each normalised from where it touched (dead 8 px, full at 60) */
  const ax = (d) => { const a = Math.abs(d); return a <= CAL.dead ? 0 : Math.sign(d) * Math.min(1, (a - CAL.dead) / (CAL.full - CAL.dead)); };
  const lx = inp.l ? ax(inp.l.dx) : 0;
  const dyRaw = inp.l ? (W.invertY ? -inp.l.dy : inp.l.dy) : 0;
  const ly = inp.l ? ax(dyRaw) : 0;                // + = down (accelerate down the face / "enter the wave")
  const falling = W.t < W.fallUntil;

  /* steering: the heading follows the thumb (±50°), softened over 100 ms (+8 % per cargo log) */
  W.thT = rad(CAL.turnMax) * lx;
  if (!W.air && !falling) { const tau = CAL.turnTau * (1 + CAL.cargoTurn * W.cargo); W.th += (W.thT - W.th) * Math.min(1, dt / tau); }

  /* the waves: birth, approach (always catches: relative speed r), window, ride, break */
  if (!W.waves.some((w) => w.state !== 'gone') && W.t >= W.gapUntil && C.shoreZ - W.z >= 150 + 60) spawnWave(W);
  for (const w of W.waves) {
    if (w.state === 'gone') continue;
    if (w.state === 'come') {
      const r = relR(w, W.vEff, W.th);
      w.spd = mps(W.vEff * Math.cos(W.th) + r);
      w.zc += w.spd * dt;
      const u = W.z - w.zc;
      if (u <= 2 * w.Lf && w.windowAt == null && !w.tried) { w.windowAt = W.t; fx(W, { sfx: 'window', haptic: 45, wave: w.id, hintN: w.hint }); }
      if (u < 0) { w.state = 'passed'; w.passAt = W.t; if (!w.tried) fx(W, { sfx: 'pass' }); }
    } else {
      // after "תפסת!" (or once passed) the wave goes back to its own c over half a second
      const target = mps(w.c); w.spd += (target - w.spd) * Math.min(1, dt / 0.5); w.zc += w.spd * dt;
      if (w.state === 'passed' && w.dieAt == null && W.t - w.passAt > 1.2) w.dieAt = W.t;
      if (w.state === 'ride' && w.dieAt == null && W.t >= w.rideUntil) { w.dieAt = W.t; fx(W, { sfx: 'break' }); }
    }
    if (w.dieAt != null && W.t - w.dieAt >= 1) { w.state = 'gone'; if (W.ride === w) { W.ride = null; W.floor = 0; } W.gapUntil = W.t + CAL.gaps[w.n % CAL.gaps.length]; }
  }
  W.waves = W.waves.filter((w) => w.state !== 'gone');

  const onWater = !W.air && !falling;
  const ridden = W.ride;

  /* "נכנסים לגל": left thumb down ≥ 20 px for 200 ms in a row inside the geometric window (§6.1) */
  const open = onWater && !ridden ? W.waves.find((w) => w.state === 'come' && !w.tried && W.z - w.zc <= 2 * w.Lf && W.z - w.zc >= 0) : null;
  const downPx = inp.l ? dyRaw : 0;
  if (downPx >= CAL.enterPx && onWater && !ridden) {
    const w = W.hold.lock ? W.hold.wave : open;
    if (w && !w.tried) { if (W.hold.t === 0) { W.hold.lock = true; W.hold.wave = w; } W.hold.t += dt; }
    else if (!W.hold.lock) W.hold.t = 0;
  } else { W.hold = { t: 0, lock: false, wave: null }; }
  if (W.hold.lock && W.hold.t >= CAL.enterHold) {
    const w = W.hold.wave; W.hold = { t: 0, lock: false, wave: null };
    tryEnter(W, w);
  }

  /* speed */
  const sl = onWater ? slopeAlong(W, W.x, W.z, W.th) : 0;
  if (onWater && W.ride) {
    const w = W.ride, c = w.c;
    if (ly > 0) W.v += CAL.pumpK * G * Math.max(0, sl) * ly * dt;
    else if (ly < 0) { if (W.v > 0.9 * c) W.v = Math.max(0.9 * c, W.v - CAL.upDecel * -ly * dt); }
    else W.v += (c - W.v) * Math.min(1, CAL.carryRate * dt);
  } else if (onWater) {
    const face = W.waves.find((w) => w.state === 'come' && faceS(w, W.z) != null);
    if (face && CAL.facePush > 0 && sl > 0) W.v += CAL.facePush * G * sl * dt;
    else if (W.v > CAL.base) W.v = Math.max(CAL.base, W.v * Math.pow(1 - CAL.decay, dt / 0.1));
    else if (W.v < CAL.base) W.v = Math.min(CAL.base, W.v + 2 * dt);
  }
  if (W.t < W.full.until) W.v = Math.min(CAL.capBoost, W.v + CAL.fullPowerAcc * dt);
  const boost = W.t < W.boost.until ? W.boost.p : 0;
  // ⚑ the angle reward is a floor (never slows) — except while the child himself pulls UP to climb to the crest: else after a
  // good entry (floor 1.10 c) the raftlet could never climb to the top third, and the high jump (§5.2) would never come
  const cs = clampSpeed(W.v, { floor: W.ride && ly >= 0 ? W.floor : 0, boost, full: W.t < W.full.until, cargo: W.cargo });
  W.v = cs.v; W.vEff = falling ? 0 : cs.vEff;
  W.st.maxV = Math.max(W.st.maxV, W.vEff);

  /* move */
  const sp = mps(W.vEff);
  W.x += sp * Math.sin(W.th) * dt; W.z += sp * Math.cos(W.th) * dt;
  if (Math.abs(W.x) > CAL.edge) W.x -= Math.sign(W.x) * CAL.current * dt;   // a gentle current back in (no wall, no penalty)
  if (W.ride) {
    const w = W.ride, s = (W.z - w.zc) / (2 * w.Lf);
    if (!W.air && s < 0.05) W.z = w.zc + 0.05 * 2 * w.Lf;                    // on the crest: stays there until a jump or a pull down
    if (s > 1.2 && !W.air) { endRide(W, 'ahead'); }
  }

  /* the right thumb: by state, not by the touch's length (§5.2) */
  if (inp.rDown && onWater) jump(W);
  if (W.air) airStep(W, dt, inp);
  else if (!falling) { W.y = seaH(W, W.x, W.z); W.pitch = deg(Math.atan(-slopeAlong(W, W.x, W.z, W.th))); }

  /* the jump hint: the first time on the top third of a face */
  if (W.hints && !W.jumpHinted && W.ride && !W.air) { const s = faceS(W.ride, W.z); if (s != null && s < 0.33) { W.jumpHinted = true; fx(W, { hint: 'jump' }); } }

  /* gates, rocks, shore */
  for (const g of W.gates) {
    if (g.done || W.z < g.z) continue;
    g.done = true; const d = Math.abs(W.x - g.x), half = CAL.gateW / 2;
    if (d > half + 0.4) { W.power = Math.max(0, W.power - 1); fx(W, { pop: 'פספוס', kind: 'miss', sfx: 'miss' }); continue; }
    const pts = d > half - CAL.buoyTouch ? 10 : d <= CAL.gateW / 6 ? 40 : 20, gr = pts === 40 ? 'perfect' : pts === 20 ? 'excellent' : 'good';
    g.base = pts; g.pts = addPts(W, pts, 'שער', gr); W.st.gatesHit++; bumpMult(W, gr);
    W.power = Math.min(5, W.power + 1); fx(W, { sfx: 'bell', haptic: pts === 40 ? [30, 40, 30] : 25, power: W.power });
    if (W.power >= 5) { W.power = 0; W.full.until = W.t + CAL.fullPowerT; fx(W, { pop: 'כוח מלא!', kind: 'full', sfx: 'full', haptic: [10, 20, 10, 20, 10] }); }
  }
  for (const r of W.rocks) {
    if (W.t - r.hitAt < 1.5 || falling) continue;
    const d = Math.hypot(W.x - r.x, W.z - r.z);
    if (d < r.r + 1.6 && (!W.air || W.y - seaH(W, W.x, W.z) < 1.2)) {
      r.hitAt = W.t; W.v *= 1 - CAL.rockCut;
      if (W.cargo > 0) { W.cargo--; W.score = Math.max(0, W.score - CAL.rockPts); W.mult = Math.min(W.mult, CAL.multMax + W.cargo); fx(W, { pop: 'בול נפל לים', kind: 'loss', sfx: 'rock', haptic: 120, cargo: W.cargo }); }
      else fx(W, { pop: 'סלע!', kind: 'rock', sfx: 'rock', haptic: 80 });
      W.x += Math.sign(W.x - r.x || 1) * 1.5;
    }
  }
  if (W.z >= C.shoreZ && W.phase === 'play') { W.phase = 'end'; W.st.endT = W.t - W.t0; W.ride = null; fx(W, { sfx: 'shore', end: true, haptic: [30, 60, 30] }); }
  return W;
}

function tryEnter(W, w) {
  w.tried = true;
  const s = clamp((W.z - w.zc) / (2 * w.Lf), 0, 1);
  const gs = [gradePos(s, w.band), gradeAng(deg(W.th)), gradeSpd(W.vEff, w.c)];
  const pts = entryPoints(gs, W.alt);
  const rec = { t: W.t - W.t0, wave: w.id, s: +s.toFixed(3), th: +deg(W.th).toFixed(1), v: +W.vEff.toFixed(2), c: w.c, gs, pts, tip: tipOf(gs, s, w, W) };
  W.st.entries.push(rec);
  if (!pts) { fx(W, { pop: 'הגל עבר', kind: 'pass', sfx: 'pass', grades: gs, tip: rec.tip }); return false; }
  if (W.st.firstEnterT == null) W.st.firstEnterT = W.t - W.t0;
  if (pts === 40) W.st.best40++;
  const grade = pts === 40 ? 'perfect' : pts === 20 ? 'excellent' : 'good';
  addPts(W, pts, 'תפסת!', grade); bumpMult(W, grade);
  // one boost at a time: a new one replaces a weaker (or equal) running one and renews its time; a weaker one changes nothing
  const pb = REWARD.pos[gs[0]], running = W.t < W.boost.until;
  if (pb && (!running || pb[0] >= W.boost.p)) W.boost = { p: pb[0], until: W.t + pb[1] };
  W.floor = w.c * REWARD.ang[gs[1]];
  W.airK = REWARD.spd[gs[2]];
  w.state = 'ride'; w.caught = true; w.rideUntil = W.t + w.ride; W.ride = w;
  W.hints = false;   // one successful entry: the hint does not come back (§6.5)
  fx(W, { sfx: 'catch', haptic: pts === 40 ? [30, 40, 30] : 30, grades: gs, catch: grade, tip: rec.tip });
  return true;
}
/** ONE short tip on the weakest of the three (rule 67 r1: three chips at every entry were too much to read) */
export function tipOf(gs, s, w, W) {
  const r = gs.map((g) => (g === 'fail' ? 3 : g === 'good' ? 2 : g === 'excellent' ? 1 : 0)), m = Math.max(...r);
  if (m === 0) return '';
  const i = r.indexOf(m);
  if (i === 0) return s > w.band[1] ? 'מוקדם מדי: חכו שהזהב יגיע מתחתיכם' : 'מאוחר מדי: משכו כשהזהב מתחתיכם';
  if (i === 1) return 'ישר יותר אל החוף';
  return W.vEff < w.c ? 'לאט מדי לגל הזה' : 'מהר מדי לגל הזה';
}
function endRide(W, why) { W.ride = null; W.floor = 0; fx(W, { rideEnd: why }); }

function jump(W) {
  const s = W.ride ? faceS(W.ride, W.z) : null;
  const high = s != null && s < 0.33;
  const T = high ? Math.min(CAL.airMax, CAL.highT * W.airK) : CAL.hopT;
  const g = mps(CAL.gK * G);
  W.air = { t: 0, T, high, vy: (g * T) / 2, pitch0: W.pitch, dp: 0, base: 0, axis: null, from: W.ride };
  W.y = seaH(W, W.x, W.z);
  if (high) { W.st.jumps++; if (W.st.firstJumpT == null) W.st.firstJumpT = W.t - W.t0; } else W.st.hops++;
  fx(W, { sfx: high ? 'jump' : 'hop', haptic: high ? 20 : 10 });
}
function airStep(W, dt, inp) {
  const A = W.air, g = mps(CAL.gK * G);
  A.t += dt; A.vy -= g * dt; W.y += A.vy * dt;
  // the right thumb in the air: from 30 px the dominant axis locks until landing; vertical = the nose (1° per 3 px, kept on release)
  if (inp.r) {
    if (!A.axis && Math.hypot(inp.r.dx, inp.r.dy) >= CAL.lockPx) A.axis = Math.abs(inp.r.dy) >= Math.abs(inp.r.dx) ? 'v' : 'h';
    if (A.axis === 'v') { if (A.dragBase == null) A.dragBase = A.dp; A.dp = A.dragBase + -inp.r.dy * CAL.pitchPerPx; }
  } else { A.dragBase = null; }
  W.pitch = A.pitch0 + A.dp;
  if (!inp.r && Math.abs(W.pitch) <= CAL.selfLevel) { const k = Math.min(1, dt / 0.25); A.dp -= W.pitch * k; W.pitch = A.pitch0 + A.dp; }
  const hw = seaH(W, W.x, W.z);
  if (A.vy < 0 && W.y <= hw) land(W, hw);
}
function land(W, hw) {
  const A = W.air; W.air = null; W.y = hw;
  const surf = deg(Math.atan(-slopeAlong(W, W.x, W.z, W.th)));
  const dev = Math.abs(W.pitch - surf);
  if (W.st.firstLandT == null && A.high) W.st.firstLandT = W.t - W.t0;
  const rec = { t: W.t - W.t0, high: A.high, dev: +dev.toFixed(1) };
  W.st.landings.push(rec);
  // still on the face of the wave it left? then the ride goes on; else it ends
  if (W.ride) { const s = faceS(W.ride, W.z); if (s == null) endRide(W, 'landed-off'); }
  if (dev > CAL.fallDeg) { fall(W); rec.res = 'fall'; return; }
  if (dev > CAL.belly) { W.v *= 1 - CAL.bellyCut; fx(W, { pop: 'נחיתת בטן', kind: 'belly', sfx: 'belly', haptic: 60 }); rec.res = 'belly'; return; }
  const grade = dev <= CAL.land[0] ? 'perfect' : dev <= CAL.land[1] ? 'excellent' : 'good';
  rec.res = grade;
  // ⚑ only a HIGH jump's landing scores (a small hop off flat water would land flat every time: 40 points for free)
  if (A.high) { addPts(W, grade === 'perfect' ? 40 : grade === 'excellent' ? 20 : 10, 'נחיתה', grade); bumpMult(W, grade); }
  fx(W, { sfx: 'land-' + grade, haptic: grade === 'perfect' ? 60 : 25, land: grade, high: A.high });
}
function fall(W) {
  W.st.falls++; W.mult = 1; W.streak = 0; W.fallUntil = W.t + CAL.fallT; W.ride = null; W.floor = 0; W.v = CAL.base;
  fx(W, { pop: 'נפלת! שפריץ', kind: 'fall', sfx: 'fall', haptic: 120, fall: true });
}

/** the faces the page draws gold (the strip on each wave that can still be entered) */
export function goldOf(W) {
  const out = [];
  for (const w of W.waves) if (w.state === 'come' && !w.tried) out.push({ z0: w.zc + w.band[0] * 2 * w.Lf, z1: w.zc + w.band[1] * 2 * w.Lf, w });
  return out;
}
/** the HUD's numbers */
export function hudOf(W) {
  const w = W.waves.find((x) => x.state === 'come' && !x.tried);
  const u = w ? W.z - w.zc : null;
  return {
    score: W.score, mult: W.mult, power: W.power, cargo: W.cargo, v: W.vEff,
    full: W.t < W.full.until, riding: !!W.ride, air: !!W.air, falling: W.t < W.fallUntil,
    next: w ? { id: w.id, u, open: u <= 2 * w.Lf && u >= 0, s: u <= 2 * w.Lf && u >= 0 ? u / (2 * w.Lf) : null, band: w.band, hint: w.hint, lead: (u - 2 * w.Lf) / Math.max(0.1, w.spd - mps(W.vEff * Math.cos(W.th))) } : null,
    toShore: W.C.shoreZ - W.z,
  };
}
/** the summary (§2.4, prototype): points, stars (the prototype has ★ = reached the shore), entries, landings, gates */
export function summaryOf(W) {
  const e = W.st.entries.filter((x) => x.pts > 0);
  return {
    score: W.score, base: W.base, stars: W.phase === 'end' ? 1 : 0, time: W.st.endT, entries: e.length, tried: W.st.entries.length, best40: W.st.best40,
    landings: W.st.landings.filter((l) => l.high && l.res !== 'fall' && l.res !== 'belly').length, falls: W.st.falls, gates: W.st.gatesHit, gatesAll: W.gates.length,
    maxV: +W.st.maxV.toFixed(1), cargo: W.cargo, firstEnterT: W.st.firstEnterT, firstJumpT: W.st.firstJumpT, firstLandT: W.st.firstLandT,
  };
}
