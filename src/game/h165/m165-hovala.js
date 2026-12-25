/* ── build 165 ── h165/m165-hovala.js — minigame ב "מהמחצבה לאתר", the rules exactly as docs/specs/shlav-01-he.md v7 §4.
 * Pure: the view passes the wraps the right hand asks for (0..3), a tap on the post (the full stop), the left hand's steering (−1..1,
 * level B up) and the beam's notch (level C: −1 / 0 / 1), dt. Units: amot, seconds. No meter: the view shows the rope (slack in a
 * bow / taut / shaking with dust off the post), the wraps on the post, the stone's jolts.
 *  · THE GEARS: the rope's wraps on the post, 0..3; a wrap takes 0.4 s to wind (one after another); the wraps stay when the finger lifts.
 *  · THE SPEED: the road in sections of 10 amot; on a section v(x) = clamp(v0 + (Δground + Δwraps) · x / 10, vmin, vmax), with
 *    vmin 0.2 with no wrap (the slope always carries it) and 0 with one or more. Δ per 10 amot: smooth rock +0.30, packed earth +0.15,
 *    gravel −0.05, rock steps 0, after the edge +0.50, the heap's soft bed (the last 8 amot) −0.60; wraps 1 / 2 / 3: −0.10 / −0.25 / −0.45. The start
 *    (and a bay's restart): 0.55; the flow's lower bound counts once up to speed, never in the bed.
 *  · THE BANDS: 0.5–1.4 flow · 1.4–1.8 neutral (shake, no bonus, no damage) · over 1.8 for 0.8 s the stone runs off to the road's side
 *    (medium; it is hauled back and goes on; in the east the side is the Kidron: the stone is lost, severe). Rock steps entered over
 *    0.8: the stone jumps and is scratched (light). Back under 1.4 within the 0.8 s: "you saved the stone!" (10).
 *  · THE FULL STOP: a tap on the post locks the rope; the stone stops within 2 amot. Always allowed; that section loses its flow bonus.
 *    Locked over 1.4: a fibre tears; three = a new rope (light). Any change of the wraps releases.
 *  · REWARDS: a section wholly in 0.5–1.4 with no full stop = "a flowing section" (20) and it is CONQUERED (it stays a paved road).
 *    "Gear in time!": a change of the wraps in the 3 amot before a change of ground, toward the next ground's need (up before smooth
 *    rock / the edge, down before gravel), kept to the crossing = 10, once per crossing; a reversal voids it. The parking: the stone
 *    enters the heap's bed under 0.3 = 40 (to 0.5: 20). Every section flowing = "a perfect descent".
 *  · LEVEL B: 100 amot, a bend, 3 posts (0, 40, 80). The left hand steers (the stone answers half a second late); a bend pushes the
 *    stone out ∝ v²; off the road's half width = it runs off (medium). The jutting rock: passing within its side scratches (light).
 *    By every post a gold bay of 6 amot: stopped in it, the right hand drags the rope's end to the next post (the rollers go on by
 *    themselves); a stop in the bay keeps the flow; in its middle (±1) = 20. Past the bay with the rope not moved: at 45 amot from its
 *    post the rope's end stops the stone at once (light), then it is moved.
 *  · LEVEL C: 120 amot, each section tilted L / 0 / R (changes only at a section's start); two ropes on one beam in the right hand: its
 *    notch (−1 / 0 / 1) must match the tilt; else one rope slackens and the stone turns: 4 s = light, 8 s = it overturns (severe). The
 *    fork: the left hand chooses short-and-steep (as given) or long-and-gentle (two packed sections more instead of the edge).
 *  Score: a flowing section 20 · gear in time 10 · a bay's middle 20 · the parking 40 (20) · a rescue 10 (a bonus, not in the max). */
import { cfgOf } from './cfg165.js';

export const HV = {
  sec: 10, v0: 0.55, vmax: 2.6, wrapSecs: 0.4,
  ground: { s: 0.30, p: 0.15, g: -0.05, t: 0, e: 0.50, b: -0.60 },
  wraps: [0, -0.10, -0.25, -0.45],
  need: { s: 2, p: 1, g: 0, t: 2, e: 3, b: 0 },
  flow: [0.5, 1.4], run: 1.8, runSecs: 0.8, steps: 0.8, park: [0.3, 0.5], stopIn: 2, fibreV: 1.4, fibres: 3,
  gearAhead: 3, bay: 3, bayMid: 1, rope: 45, half: 1, steerLag: 0.5, push: 0.45, rockNear: 0.45,
  turnSecs: [4, 8], bed: 8,
  pts: { flow: 20, gear: 10, bay: 20, park: 40, parkGood: 20, rescue: 10 }, dmg: { light: 0, medium: 20, severe: 40 },
};
const GROUND_NAME = { s: 'סלע חלק', p: 'עפר כבוש', g: 'חצץ', t: 'מדרגות סלע', e: 'קצה מדרון' };
export const groundName = (c) => GROUND_NAME[c] || '';

export function makeHv({ lv = 1, region = 'sw', cfg = 0, noLose = false } = {}) {
  const C = cfgOf('hovala', lv, cfg);
  let road = C.road.split('');
  const posts = lv >= 2 ? [0, 40, 80] : [0];
  const M = { lv, region, C, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 },
    s: 0, v: HV.v0, want: 0, wraps: 0, wrapT: 0, lock: false, fibres: 0, over: 0, overT: 0, overSaved: false,
    secMin: 9, secMax: 0, secStopped: false, conquered: [], flowing: 0, gear: null, gearDone: {}, y: 0, steer: 0, steerLag: 0,
    post: 0, ropeMoved: [true], bayStop: {}, ropeEndHit: false, beam: 0, turnT: 0, turnHurt: 0, forked: null, done: false, park: null,
    lost: false, scratches: 0, runOff: 0, rescues: 0, inSteps: false, warm: false, startSec: 0, bayHold: false };
  for (let i = 1; i < posts.length; i++) M.ropeMoved.push(false);
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n) => { M.pts += n; return n; };
  const hurt = (level, why) => { M.dmg[level]++; ev({ k: 'damage', level, why }); };
  M.road = () => road;
  M.L = () => road.length * HV.sec;
  M.posts = posts;
  M.sec = () => Math.min(road.length - 1, Math.floor(M.s / HV.sec));
  M.groundAt = (s) => road[Math.max(0, Math.min(road.length - 1, Math.floor(s / HV.sec)))];
  M.tiltAt = (s) => (lv === 3 && C.tilt ? ({ L: -1, R: 1 })[C.tilt[Math.max(0, Math.min(C.tilt.length - 1, Math.floor(s / HV.sec)))]] || 0 : 0);
  M.bendAt = (s) => (lv === 2 && C.bend ? C.bend[Math.floor(s / HV.sec)] || 0 : 0);
  function setMax() {
    const L = road.length, crossings = road.reduce((n, c, i) => n + (i && road[i - 1] !== c && HV.need[c] !== HV.need[road[i - 1]] ? 1 : 0), 0);
    M.max = L * HV.pts.flow + crossings * HV.pts.gear + HV.pts.park + (lv === 2 ? (posts.length - 1) * HV.pts.bay : 0);
  }
  setMax();
  /** the right hand: the wraps it asks for (they wind one by one, 0.4 s each) */
  M.ask = (n) => {
    n = Math.max(0, Math.min(3, n | 0)); if (n === M.want) return;
    const dir = Math.sign(n - M.want); M.want = n; M.lock = false;
    // gear in time: in the 3 amot before a change of ground, toward the next ground's need
    const b = (M.sec() + 1) * HV.sec, cur = road[M.sec()], nxt = road[M.sec() + 1];
    if (nxt && b - M.s <= HV.gearAhead && HV.need[nxt] !== HV.need[cur]) {
      const right = Math.sign(HV.need[nxt] - HV.need[cur]);
      if (M.gear && M.gear.b === b && dir !== M.gear.dir) M.gear = null;          // (a reversal voids it)
      else if (dir === right && !M.gearDone[b]) M.gear = { b, dir, n };
    }
  };
  /** a tap on the post: the full stop */
  M.stop = () => { if (M.done) return; M.lock = true; if (!M.inBay()) M.secStopped = true; else M.bayHold = true; if (M.v > HV.fibreV) { M.fibres++; ev({ k: 'fibre', n: M.fibres }); if (M.fibres >= HV.fibres) { M.fibres = 0; hurt('light', 'rope'); } } };
  /** level B: the left hand's steering −1..1 */
  M.steerTo = (u) => { M.steer = Math.max(-1, Math.min(1, u)); };
  /** level C: the beam's notch */
  M.beamTo = (k) => { M.beam = Math.max(-1, Math.min(1, Math.round(k))); };
  /** level B: in a bay, drag the rope's end to the next post */
  M.moveRope = () => {
    const k = M.post + 1; if (k >= posts.length || M.ropeMoved[k]) return false;
    const p = posts[k]; if (Math.abs(M.s - p) > HV.bay || M.v > 0.05) return false;
    M.ropeMoved[k] = true; M.post = k; M.ropeEndHit = false; M.lock = false; M.bayHold = false; M.warm = false; M.startSec = M.sec(); M.v = Math.max(M.v, HV.v0);
    if (Math.abs(M.s - p) <= HV.bayMid) ev({ k: 'score', why: 'bay', pts: gain(HV.pts.bay), grade: 'good' });
    ev({ k: 'rope', post: k }); return true;
  };
  M.inBay = () => { const k = M.post + 1; return k < posts.length && !M.ropeMoved[k] && Math.abs(M.s - posts[k]) <= HV.bay; };
  /** level C: at the fork the left hand chose (−1 short and steep · 1 long and gentle) */
  function fork() {
    if (lv !== 3 || M.forked != null || C.fork == null || M.sec() < C.fork - 1) return;
    M.forked = M.steer > 0.3 ? 'long' : 'short';
    if (M.forked === 'long') { road = road.slice(0, C.fork).concat(['p', 'p'], road.slice(C.fork).map((c) => (c === 'e' ? 'p' : c))); setMax(); }
  }
  function endSection(i) {
    const okFlow = !M.secStopped && M.secMin >= HV.flow[0] - 1e-9 && M.secMax <= HV.flow[1] + 1e-9;
    if (okFlow) { M.flowing++; M.conquered.push(i); ev({ k: 'score', why: 'flow', pts: gain(HV.pts.flow), grade: 'good', sec: i }); }
    M.secMin = 9; M.secMax = 0; M.secStopped = false;
  }
  M.step = (dt) => {
    if (M.done) return;
    // the wraps wind one by one
    if (M.wraps !== M.want) { M.wrapT += dt; if (M.wrapT >= HV.wrapSecs) { M.wrapT = 0; M.wraps += Math.sign(M.want - M.wraps); ev({ k: 'wrap', n: M.wraps }); } } else M.wrapT = 0;
    const i = M.sec(), g = M.s >= M.L() - HV.bed ? 'b' : road[i];   // the last 8 amot: the heap's soft bed brakes
    // the speed: dv/dx = (Δground + Δwraps) / 10, so dv/dt = that × v; the floor 0.2 with no wrap
    if (M.lock) { const d = Math.max(0.6, (M.v * M.v) / (2 * HV.stopIn)); M.v = Math.max(0, M.v - d * dt); }
    else {
      const k = (HV.ground[g] + HV.wraps[M.wraps]) / HV.sec;
      M.v += k * Math.max(M.v, 0.05) * dt;
      M.v = Math.max(M.wraps === 0 ? 0.2 : 0, Math.min(HV.vmax, M.v));
    }
    // level B: the rope's end (45 amot past its post, the next post's rope not moved)
    if (lv === 2) { const k = M.post + 1; if (k < posts.length && !M.ropeMoved[k] && M.s >= posts[M.post] + HV.rope && !M.ropeEndHit) { M.ropeEndHit = true; M.v = 0; M.lock = true; hurt('light', 'ropeEnd'); } }
    const s0 = M.s; M.s += M.v * dt;
    // the flow's lower bound counts once the stone is up to speed after a start (the road's start, a bay's restart: that section only),
    // never while held in a bay, never in the bed's last 8 amot (the parking)
    if (M.bayHold && !M.inBay()) M.bayHold = false;
    if (M.sec() !== M.startSec || M.v >= HV.flow[0]) M.warm = true;
    if (M.v > 0.05 && !M.bayHold) { if (M.warm && M.s < M.L() - HV.bed) M.secMin = Math.min(M.secMin, M.v); M.secMax = Math.max(M.secMax, M.v); }
    // rock steps entered fast
    const inSteps = M.groundAt(M.s) === 't';
    if (inSteps && !M.inSteps && M.v > HV.steps) { M.scratches++; hurt('light', 'jump'); }
    M.inSteps = inSteps;
    // the bands: over 1.8 for 0.8 s runs off; back under 1.4 in time = a rescue
    if (M.v > HV.run) { M.overT += dt; if (M.overT >= HV.runSecs) { M.overT = 0; return runOff(); } }
    else if (M.overT > 0 && M.v < HV.flow[1]) { M.overT = 0; M.rescues++; ev({ k: 'score', why: 'rescue', pts: gain(HV.pts.rescue), grade: 'ok', bonus: true }); }
    else if (M.v <= HV.run) M.overT = Math.max(0, M.overT - dt * 0.5);
    // level B: steering, the bend's push, the jutting rock
    if (lv === 2) {
      M.steerLag += (M.steer - M.steerLag) * Math.min(1, dt / HV.steerLag);
      const bend = M.bendAt(M.s);
      M.y += (bend * HV.push * M.v * M.v - M.steerLag * 0.9 * Math.max(0.4, M.v)) * dt * 0.8;
      M.y = Math.max(-1.3, Math.min(1.3, M.y));
      if (C.rock && Math.floor(M.s / HV.sec) === C.rock[0] && Math.sign(M.y) === C.rock[1] && Math.abs(M.y) > HV.rockNear && !M.rockHit) { M.rockHit = true; M.scratches++; hurt('light', 'rock'); }
      if (Math.abs(M.y) > HV.half) { M.y = 0; return runOff(); }
    }
    // level C: the tilt against the beam
    if (lv === 3) {
      fork();
      const t = M.tiltAt(M.s);
      if (t !== M.beam) { M.turnT += dt; if (M.turnT >= HV.turnSecs[1] && M.turnHurt < 2) { M.turnHurt = 2; hurt('severe', 'overturn'); M.turnT = 0; M.turnHurt = 0; } else if (M.turnT >= HV.turnSecs[0] && M.turnHurt < 1) { M.turnHurt = 1; hurt('light', 'turn'); } }
      else { M.turnT = 0; M.turnHurt = 0; }
    }
    // a section crossed
    const j = Math.floor(M.s / HV.sec);
    if (j > Math.floor(s0 / HV.sec) && j - 1 < road.length) {
      endSection(j - 1);
      const b = j * HV.sec;
      if (M.gear && M.gear.b === b && M.wraps === M.gear.n || (M.gear && M.gear.b === b && M.want === M.gear.n)) { M.gearDone[b] = true; ev({ k: 'score', why: 'gear', pts: gain(HV.pts.gear), grade: 'ok' }); }
      M.gear = null;
    }
    // the bed
    if (M.s >= M.L()) {
      M.done = true; const v = M.v; M.v = 0;
      M.park = v <= HV.park[0] ? 'gold' : v <= HV.park[1] ? 'good' : 'hard';
      if (M.park === 'gold') ev({ k: 'score', why: 'park', pts: gain(HV.pts.park), grade: 'gold' });
      else if (M.park === 'good') ev({ k: 'score', why: 'park', pts: gain(HV.pts.parkGood), grade: 'good' });
      ev({ k: 'parked', v });
      if (M.flowing === road.length) ev({ k: 'perfectRun' });
    }
  };
  function runOff() {
    M.runOff++;
    if (region === 'e' && !noLose) { M.lost = true; M.done = true; hurt('severe', 'lost'); return; }
    if (region === 'e') { hurt('severe', 'edge'); M.v = 0; M.secStopped = true; M.y = 0; ev({ k: 'edge' }); return; }   // ── tnufa (round 3): the stone catches on the Kidron's edge; it is hauled back, the points are lost, the stone is not ──
    hurt('medium', 'run'); M.v = 0.2; M.secStopped = true; M.y = 0; ev({ k: 'back' });
  }
  M.result = () => {
    const share = M.max ? Math.min(1, M.pts / M.max) : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !M.done ? 0 : M.lost ? 1 : !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, lost: M.lost, perfect: stars === 3 && !M.dmg.light && M.flowing === road.length && M.park === 'gold',
      conquered: [...M.conquered], scratches: M.scratches };
  };
  return M;
}
