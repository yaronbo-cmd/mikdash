/* ── build 160 ── h160/m-shaar.js — station 10 "פתיחת השער הגדול" (spec §3.10; wave 4 nusach 1 §א + nusach 2 §1; tools 9.3/9.3). Pure.
 * Tamid 3:6 ✓ "שני מפתחות היו שם, אחד יורד עד אמת השחי ואחד פותח כיון"; 3:7 ✓ "הגיע לשער הגדול, העביר את הנגר ואת הפותחות, ופתחו;
 * לא היה שוחט השוחט עד ששומע קול שער הגדול שנפתח"; 3:8 ✓ "מיריחו היו שומעין קול שער הגדול שנפתח".
 *  · LEVEL A, "פותח כיון": one key straight in, one turn. LEVEL B–C, the key down to the armpit: the LEFT thumb pushes the arm in (depth
 *    0..1); THREE PINS [מח: the source says only "יורד עד אמת השחי"] at three depths, in order. THREE INDEPENDENT CHANNELS give the same
 *    news, each enough alone (nusach 2 §1, "the dark is a mood, not a wall of information"): a GOLD LIGHT BAR in the keyhole that runs
 *    with the depth and lights the pin's mark when on it, a buzz that grows denser and stops on it, a tone that rises and clicks on it.
 *    The model gives near() (0..1) and on() for all three. A turn on the pin = a click; a turn off it = the key sticks (a light damage):
 *    pull back a little to free it. The first visit at B: ONE LIT PIN first (a cut-away lock), then the dark.
 *  · THE BAR: one long drag sideways (its weight: 1 = across).
 *  · THE LEAVES: both thumbs push; each leaf has inertia and friction (Moving Out): too hard slams it into the wall, too soft stops it
 *    short (push again). LEVEL C, "one voice": both leaves must meet the wall TOGETHER (≤ 0.25 s apart) — the hinges' creaks rise with
 *    each leaf's speed and merge to one clean tone when the speeds match [מח: the meeting is the illustration of the voice heard in
 *    Jericho]. SCORE: 40 a pin in one try (20 after a stick); 40 the bar; 40 the gate (C: 40 together, 20 two small sounds; a slam 20). */
import { base, clamp } from './m-common.js';
export const SH = Object.freeze({ PINS: [0.34, 0.6, 0.86], TOL: 0.045, NEAR: 0.22, FREE: 0.08, FR: 0.55, SLAM: 0.95, MEET: 0.35, K: 1.6, WAIT: 1.3 });
export function makeShaar(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const pins = lv === 1 ? [] : SH.PINS.map((p, i) => clamp(p + ((n + i) % 3 - 1) * 0.03, 0.15, 0.95));
  const M = base(o, { phase: 'key', pins, pin: 0, depth: 0, stuck: false, stuckOn: [], lit: lv >= 2 && n === 0, bar: 0,
    leaves: [{ a: 0, v: 0, at: null, slam: false }, { a: 0, v: 0, at: null, slam: false }], t: 0 });
  M.max = o.scoreless ? 0 : (lv === 1 ? 40 : 40 * pins.length) + 40 + 40;
  /** level A: the straight key, one turn */
  M.turnSimple = () => { if (M.phase !== 'key' || lv !== 1) return null; M.add(40, 'key'); M.emit({ k: 'click', pin: 0 }); M.phase = 'bar'; M.emit({ k: 'bar' }); return 'ok'; };
  /** levels B–C: the arm's depth (the left thumb) */
  M.reach = (d) => {
    if (M.phase !== 'key' || lv === 1) return null;
    M.depth = clamp(d, 0, 1);
    if (M.stuck && M.depth < M.stuck - SH.FREE) { M.stuck = false; M.emit({ k: 'freed' }); }
    return M.depth;
  };
  M.target = () => M.pins[M.pin];
  /** 0 far … 1 on the pin (the three channels read this) */
  M.near = () => { const t = M.target(); if (t == null) return 0; return clamp(1 - Math.abs(M.depth - t) / SH.NEAR, 0, 1); };
  M.on = () => { const t = M.target(); return t != null && Math.abs(M.depth - t) <= SH.TOL; };
  /** the right thumb turns the key at the depth it is */
  M.turn = () => {
    if (M.phase !== 'key' || lv === 1 || M.stuck) return null;
    if (!M.on()) { M.stuck = M.depth; M.light = (M.light | 0) + 1; if (!M.stuckOn.includes(M.pin)) M.stuckOn.push(M.pin); M.emit({ k: 'stuck', pin: M.pin }); return 'stuck'; }
    M.add(M.stuckOn.includes(M.pin) ? 20 : 40, 'pin'); M.emit({ k: 'click', pin: M.pin }); M.pin++; M.lit = false;
    if (M.pin >= M.pins.length) { M.phase = 'bar'; M.emit({ k: 'bar' }); }
    return 'click';
  };
  /** the bar, dragged sideways (its share 0..1 per drag piece) */
  M.slide = (d) => { if (M.phase !== 'bar') return null; M.bar = clamp(M.bar + d, 0, 1); if (M.bar >= 1) { M.add(40, 'bar'); M.phase = 'gate'; M.emit({ k: 'gate' }); } return M.bar; };
  /** a thumb pushes leaf i with strength s (0..1) for dt seconds */
  M.push = (i, s, dt) => { if (M.phase !== 'gate') return null; const L = M.leaves[i]; if (L.at != null) return null; L.v += clamp(s, 0, 1) * SH.K * dt; return L.v; };
  M.pitch = (i) => M.leaves[i].v;
  M.time = (dt) => {
    if (M.stuck && M.phase === 'key') { M.stuckT = (M.stuckT || 0) + dt; if (M.stuckT > SH.WAIT) { M.stuck = false; M.stuckT = 0; M.emit({ k: 'freed' }); } } else M.stuckT = 0;   // (27.12: the key was locked for good: it lets go by itself after a moment)
    if (M.phase !== 'gate') return;
    M.t += dt;
    for (let i = 0; i < 2; i++) {
      const L = M.leaves[i]; if (L.at != null) continue;
      L.a += L.v * dt; L.v = Math.max(0, L.v - SH.FR * dt);
      if (L.a >= 1) { L.a = 1; L.at = M.t; L.slam = L.v > SH.SLAM; if (L.slam) M.light = (M.light | 0) + 1; M.emit({ k: 'wall', i, slam: L.slam, v: L.v }); L.v = 0; }
    }
    if (M.leaves.every((L) => L.at != null)) {
      const gap = Math.abs(M.leaves[0].at - M.leaves[1].at), slam = M.leaves.some((L) => L.slam);
      M.one = gap <= SH.MEET && !slam;
      M.add(lv === 3 ? (M.one ? 40 : 20) : slam ? 20 : 40, 'gate');
      M.emit({ k: 'voice', one: M.one, gap });
      M.finish();
    }
  };
  /** a leaf stopped short: it rests (no penalty) and waits for another push */
  M.resting = (i) => { const L = M.leaves[i]; return L.at == null && L.v <= 0.001 && L.a > 0; };
  M.out = () => ({ one: !!M.one });
  return M;
}
