/* ── build 139 ── h139/m-hovala.js — minigame 2 "מהמחצבה לאתר", the rules exactly as docs/specs/shlav-01-he.md v6 §12.2 (and §3.2).
 * Pure: the view passes the sliders (0..1), the taps, dt. Units: amot, seconds.
 *  · the road by level: A 40 straight, 8°; B 100 with a bend, 12°; C 120 steep, 16°. Free acceleration 0.4 / 0.6 / 0.8 a/s²; full
 *    braking decelerates 1.5 a/s² (linear in the slider). Anchors: A one at the top; B at 0, 40, 80; C pairs at 0, 40, 80.
 *  · the brake IS the rope's friction on the post: released, the rope runs free and the stone accelerates freely.
 *  · speed: ≤ 0.5 slow (safe, no bonus) · 0.5–1.5 the good band · 1.5–2.2 warning (shake and sound, no segment bonus, the active roller
 *    wears) · over 2.2 for half a second: the stone slips off the road (medium), stopped, and on from there.
 *  · the rope's tension % = the descent's load (30 / 40 / 50) + brake% × (v / 1.5) × 0.6; over 100% for 0.8 s: the rope tears, the stone
 *    slides to the next post's stop and stops there (medium). The rope is 45 amot from its post: at its end the stone stops at once
 *    (light, a scratch).
 *  · rollers, one exact cycle: 4 under the stone; every 12 amot the rear one comes out behind and returns to the right hand (an icon by
 *    the brake). Stop (v < 0.1) and release the slider: the rope LOCKS (sound and shake). Tap the marked place before the stone (72 dp):
 *    that roller goes in front. A touch on the slider unlocks. Not stopping: the stone runs on 3 rollers one amah more and stops by
 *    itself with a thump — the rear roller loses a life point. Wear: 3 life points; a clean-stop placing costs none; a segment in the
 *    warning band, or a thump, costs one. At 0 the roller reddens and breaks: the stone lands (light); tap the reserve (2) to replace.
 *  · anchors: A before leaving, the left hand drags the rope's end to the post (snap 48 dp). B when the next post is ≤ 10 amot ahead it
 *    blinks; the left hand taps it (64 dp) and the rope moves to it within half a second while the right keeps braking. C at each pair
 *    tap the pair's mark: both ropes join; ONE horizontal balance slider on the left sets how much of the load is on the left rope; its
 *    target = 50% + the bend's signed angle × 1.5% (30..70), every moment by the stone's place (left bends +, right −, straight 0).
 *    Off the target ≤ 10 good; 10–15 warning (no damage); over 15 (to 30) for a second: the stone turns (light); over 30 for a second:
 *    it overturns (severe; the severe threshold wins).
 *  · regions: the east — a slip toward the abyss loses the stone (severe −40; points already earned stay, no stop or chain bonus);
 *    the south — carts cross the road: stop and let them pass (a stone in the crossing while a cart is in it = it slips, medium).
 *  · the target: stop by the mark at the road's end: ≤ 3 amot perfect (40), ≤ 6 good (20).
 *  Score: a roller placed at a clean stop 10 · a rope moved while moving / a 12-amah segment wholly in the good band 20 · the stop 40;
 *  the chain bonus (this stone went into a wall) 50 is the site's.
 */
export const HOV = {
  lv: {
    1: { L: 40, deg: 8, acc: 0.4, posts: [0], pairs: false, rollers: 0, load: 30, bends: [] },   // (the rule-67 review of build 139, both tools: level A is the brake and the rope only; the rollers' cycle comes in at level B)
    2: { L: 100, deg: 12, acc: 0.6, posts: [0, 40, 80], pairs: false, rollers: 8, load: 40, bends: [[44, 70, 24]] },
    3: { L: 120, deg: 16, acc: 0.8, posts: [0, 40, 80], pairs: true, rollers: 10, load: 50, bends: [[18, 38, -20], [62, 84, 26], [96, 112, -14]] },
  },
  dec: 1.5, slow: 0.5, good: 1.5, warn: 2.2, slipSecs: 0.5, tear: 100, tearSecs: 0.8, rope: 45, seg: 12, stopV: 0.1,
  drift: { from: 1.5, rate: 0.9, back: 0.8, danger: 1.0, safe: 0.3, edge: 2.2, east: 0.6, perDeg: 1 / 20, save: 10, brakeBack: 1.8 },   // build 152 (ג6, ו2): המחשה
  runOn: 1, hp: 3, reserve: 2, blink: 10, moveSecs: 0.5, bal: { ok: 10, warn: 15, turn: 30, secs: 1 },
  stop: [3, 6], pts: { roller: 10, move: 20, seg: 20, stop: 40, stopGood: 20, chain: 50 }, dmg: { light: 0, medium: 20, severe: 40 },
  cart: { at: 30, every: 14, cross: 4, half: 3 },   // the south: a cart crosses at the road's 30th amah every 14 s for 4 s (המחשה)
};

export function makeHovala({ lv = 1, region = 'sw', dest = null } = {}) {
  const P = HOV.lv[lv];
  const M = {
    lv, region, P, dest, phase: 'rope',      // 'rope' (attach before leaving) → 'run' → 'done'
    s: 0, v: 0, brake: 0, locked: true, post: 0, ropeOn: false, moving: null, balance: 0.5,
    rollers: [0, 1, 2, 3].map(() => ({ hp: HOV.hp })), back: [], reserve: HOV.reserve, nextOut: HOV.seg, runOn: 0, stuck: false,
    side: 0, danger: false, saves: 0, over: 0, tension: 0, tense: 0, balOff: 0, balSecs: 0, broken: false,
    seg: { from: 0, warn: false, good: 0 }, placed: 0, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false, lost: false, t: 0,
  };
  // the possible: every roller place, every segment, the moves (B: 2), the stop
  const nSeg = Math.floor(P.L / HOV.seg);
  M.max = P.rollers * HOV.pts.roller + nSeg * HOV.pts.seg + (lv === 2 ? 2 * HOV.pts.move : 0) + HOV.pts.stop;
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why, grade) => { M.pts += n; ev({ k: 'score', why, pts: n, grade }); };
  const hurt = (k, why) => { M.dmg[k]++; ev({ k: 'damage', level: k, why, pts: -HOV.dmg[k] }); };

  M.bendAt = (s) => { for (const [a, b, deg] of P.bends) if (s >= a && s <= b) return deg; return 0; };
  M.balTarget = (s = M.s) => Math.max(0.3, Math.min(0.7, 0.5 + (M.bendAt(s) * 1.5) / 100));
  M.postAt = () => P.posts[M.post];
  M.ropeLeft = () => P.posts[M.post] + HOV.rope - M.s;
  M.nextPost = () => (M.post + 1 < P.posts.length ? P.posts[M.post + 1] : null);
  M.blinking = () => lv >= 2 && M.ropeOn && !M.moving && M.nextPost() != null && M.nextPost() - M.s <= HOV.blink;
  M.zone = () => (M.v <= HOV.slow ? 'slow' : M.v <= HOV.good ? 'good' : M.v <= HOV.warn ? 'warn' : 'over');
  M.markAhead = () => M.s + 2;   // the roller's marked place, just before the stone's front (the view draws it there)
  M.pending = () => M.back.length;
  M.cartIn = (t = M.t) => region === 's' && ((t % HOV.cart.every) < HOV.cart.cross);

  /** A/B: the left hand drags the rope's end to the post (the view snaps it within 48 dp) · C: tap the first pair's mark */
  M.attach = () => { if (M.phase !== 'rope') return null; M.ropeOn = true; M.phase = 'run'; M.locked = true; return ev({ k: 'attach', post: 0 }); };
  /** B: the blinking post tapped; C: the next pair's mark tapped */
  M.movePost = () => {
    if (lv < 2 || !M.ropeOn || M.moving || M.nextPost() == null) return null;
    if (M.nextPost() - M.s > HOV.blink && !M.locked) return null;
    const inMotion = M.v > HOV.stopV && !M.locked;
    M.moving = { t: 0, inMotion }; return ev({ k: 'moving', inMotion });
  };
  /** the right hand's brake slider, 0..1 (a touch unlocks; releasing to 0 while standing locks) */
  M.setBrake = (b) => {
    if (M.phase !== 'run' || M.done) return;
    b = Math.max(0, Math.min(1, b));
    if (b > 0 && M.locked && !M.stuck && !M.broken) { M.locked = false; ev({ k: 'unlock' }); }
    if (b === 0 && M.brake > 0 && M.v < HOV.stopV && !M.locked) { M.locked = true; M.v = 0; ev({ k: 'lock', s: M.s }); }
    M.brake = b;
  };
  M.release = () => M.setBrake(0);
  M.setBalance = (k) => { M.balance = Math.max(0, Math.min(1, k)); };
  /** the right hand taps the marked place before the stone: the returned roller goes in front (only while locked) */
  M.placeRoller = () => {
    if (!M.locked || !M.back.length) return null;
    const r = M.back.shift(); M.rollers.push(r); M.stuck = false; M.runOn = 0;
    M.placed++; if (M.placed <= P.rollers) gain(HOV.pts.roller, 'roller', 'ok');
    return ev({ k: 'roller', hp: r.hp });
  };
  /** a broken roller: tap the reserve (2) to replace it */
  M.replace = () => { if (!M.broken || M.reserve <= 0) return null; M.reserve--; M.broken = false; M.rollers.push({ hp: HOV.hp }); M.locked = true; return ev({ k: 'replace', left: M.reserve }); };
  function wear(r, why) { if (!r) return; r.hp--; ev({ k: 'wear', hp: r.hp, why }); if (r.hp <= 0) { M.rollers.splice(M.rollers.indexOf(r), 1); M.broken = true; M.v = 0; M.locked = true; hurt('light', 'roller'); ev({ k: 'break' }); } }
  function slip(why) {
    M.v = 0; M.locked = true; M.over = 0;
    if (region === 'e') { M.lost = true; M.done = true; M.phase = 'done'; hurt('severe', 'lost'); return ev({ k: 'lost' }); }
    hurt('medium', why); return ev({ k: 'slip', why });
  }
  M.step = (dt) => {
    M.t += dt;
    if (M.moving) { M.moving.t += dt; if (M.moving.t >= HOV.moveSecs) { const mv = M.moving; M.moving = null; M.post++; if (mv.inMotion && lv === 2) gain(HOV.pts.move, 'move', 'good'); ev({ k: 'moved', post: M.post }); } }
    if (M.phase !== 'run' || M.done || M.locked || M.broken) { M.tension = M.locked ? P.load : 0; return; }
    // the motion: free acceleration less the brake (linear: full brake = 1.5 a/s² of deceleration)
    const a = P.acc - M.brake * (P.acc + HOV.dec);
    M.v = Math.max(0, M.v + a * dt);
    const ds = M.v * dt; M.s += ds;
    // the rope's tension, its tearing
    M.tension = P.load + M.brake * 100 * (M.v / HOV.good) * 0.6;
    if (M.tension > HOV.tear) { M.tense += dt; if (M.tense >= HOV.tearSecs) { M.tense = 0; const np = M.nextPost(); M.s = np != null ? Math.max(M.s, np - 1) : M.s; if (np != null) M.post++; M.v = 0; M.locked = true; hurt('medium', 'tear'); ev({ k: 'tear' }); return; } } else M.tense = 0;
    // the rope's end
    if (M.ropeLeft() <= 0) { M.s = P.posts[M.post] + HOV.rope; M.v = 0; M.locked = true; hurt('light', 'ropeEnd'); ev({ k: 'ropeEnd' }); return; }
    // speed bands
    const z = M.zone();
    if (z === 'warn' || z === 'over') M.seg.warn = true;
    if (z === 'good') M.seg.good += ds;
    if (z === 'over') { M.over += dt; if (M.over >= HOV.slipSecs) return void slip('fast'); } else M.over = 0;
    // build 152 (rule-67 ג6 + ו2): too fast in a bend, the stone starts to drift to the bend's outer edge (in the east the road leans
    // toward the Kidron, so even on the straight). Braking back into the good band brings it back: a save. At the edge it slips (the
    // east: it falls to the Kidron — the spec's severe loss).
    { const D = HOV.drift, lean = Math.abs(M.bendAt(M.s)) * D.perDeg + (region === 'e' ? D.east : 0);
      if (M.v > D.from && lean > 0) M.side += D.rate * (M.v - D.from) * lean * dt; else M.side = Math.max(0, M.side - D.back * (1 + D.brakeBack * M.brake) * dt);   // build 152 round 2 (Gemini): a firm brake steadies the stone fast
      if (!M.danger && M.side >= D.danger) { M.danger = true; ev({ k: 'drift' }); }
      if (M.danger && M.side <= D.safe) { M.danger = false; M.saves++; M.pts += D.save; ev({ k: 'score', why: 'save', pts: D.save, grade: 'good' }); ev({ k: 'saved' }); }
      if (M.side >= D.edge) { M.side = 0; M.danger = false; ev({ k: 'fall', east: region === 'e' }); return void slip('drift'); } }   // (fall: the view shows the slide off the road — ChatGPT, rule 67 round 1)
    // the south's cart in the crossing
    if (region === 's' && Math.abs(M.s - HOV.cart.at) < HOV.cart.half && M.cartIn() && M.v > HOV.stopV) return void slip('cart');
    // C: the balance between the two ropes
    if (P.pairs) {
      const off = Math.abs(M.balance - M.balTarget()) * 100; M.balOff = off;
      if (off > HOV.bal.warn) { M.balSecs += dt; if (M.balSecs >= HOV.bal.secs) { M.balSecs = 0; if (off > HOV.bal.turn) { hurt('severe', 'overturn'); M.v = 0; M.locked = true; ev({ k: 'overturn' }); return; } hurt('light', 'turn'); ev({ k: 'turn' }); } } else M.balSecs = 0;
    }
    // every 12 amot the rear roller comes out behind and returns to the right hand
    if (M.s >= M.nextOut) {
      M.nextOut += HOV.seg;
      // the segment just ended
      if (!M.seg.warn && M.seg.good >= HOV.seg * 0.5) gain(HOV.pts.seg, 'segment', 'good');
      if (M.seg.warn) wear(M.rollers[0], 'warn');
      M.seg = { from: M.s, warn: false, good: 0 };
      if (M.broken) return;
      if (P.rollers > 0) { const r = M.rollers.shift(); if (r) { M.back.push(r); ev({ k: 'out' }); } }
    }
    // on 3 rollers (one is waiting in the hand): one amah more, then a thump and a stop by itself
    if (M.rollers.length < 4 && !M.locked) {
      M.runOn += ds;
      if (M.runOn >= HOV.runOn) { M.runOn = 0; M.v = 0; M.locked = true; M.stuck = true; wear(M.rollers[0], 'thump'); ev({ k: 'thump' }); }
    }
    // the road's end: the stone runs on to the end stop (8 amot past the mark) — it is judged where it stands still
    if (M.s >= P.L + 8) { M.s = P.L + 8; M.v = 0; M.locked = true; }
  };
  /** the stop by the mark is judged when he locks the stone near the road's end */
  M.canFinish = () => M.locked && !M.done && M.s >= P.L - HOV.stop[1] - 2;
  M.finish = () => {
    if (!M.canFinish()) return null; const d = Math.abs(M.s - P.L);
    if (d <= HOV.stop[0]) gain(HOV.pts.stop, 'stop', 'gold'); else if (d <= HOV.stop[1]) gain(HOV.pts.stopGood, 'stop', 'good');
    M.done = true; M.phase = 'done'; return ev({ k: 'arrive', d });
  };
  M.result = () => {
    const share = M.max ? Math.min(1, M.pts / M.max) : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = M.lost ? 1 : !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && share >= 0.95, lost: M.lost, dest: M.dest };
  };
  return M;
}
