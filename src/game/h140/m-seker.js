/* ── build 140 ── h140/m-seker.js — document 1 "דו"ח 0", the survey scroll: the rules exactly as docs/specs/shlav-00-he.md v5 §3.1, §12.1,
 * §14.6, §15.3, §15.5, §15.8.7. Pure. (Return of the Obra Dinn, Etrian Odyssey: every measurement is pressed into the scroll at once.)
 *  · THREE SEPARATE THINGS (§14.6): the chorobates sets a level line (Vitruvius 8.5); the water channel on its back serves only to level
 *    when the wind swings the plumbs; the marked rope measures the depth under the level line (the game's widening: an illustration).
 *  · A STATION (levels A–C): AIM — the left hand turns the chorobates toward the staff of the station before (the first: the wall's
 *    corner c1); it locks within 4°. LEVEL — the right pulls the leg (a slider, 0..160 dp): the two plumbs move against their marks;
 *    LOCKED when both are within 12 dp of the mark and stay 0.8 s. 40 if it locked without crossing the mark more than once (§12.1,
 *    §15.5: counted from the first touch at the station, even if the finger left). SEAL — a tap on the scroll's seal: the line is drawn.
 *  · LEVEL B "מה שמתחת": the wind swings the plumbs ±18 dp (more than the mark's 12: no lock by them); a tap on the channel's cover pours
 *    the water, and the level is read by the water line against the channel's lip (no swing). Then THREE DEPTH POINTS: the right pulls
 *    the rope down, a knot a 22 dp; at the right knot the bob touches the ground (the rope slackens, a buzz); a knot early or late is
 *    a one-knot error saved in the sheet (the bob hangs / the rope coils on the ground). The fill's ghost grows with every knot.
 *  · LEVEL C "לאן המים הולכים": after the depth points the JUG: the right holds it 1.5 s over the marked point, the water runs its fixed
 *    way (the act computes it on the world's 25-amah cells, §15.8.7) and stays as a blue line 3 s; the left drags the drain's sign to
 *    one of three outlets — the right one is the lowest (two within an amah both right). Then THE LOOP: the last station must come back
 *    to the first's height — the sum of the stations' leftover deviations more than one mark (12 dp) lights them all yellow; he picks one
 *    to measure again; the one that was off most is the wrong one, and turns red when measured again (§12.1).
 *  · quality (§14.11): 0 knots of error exact, 1 partial, 2+ wrong; level C a wrong drain is wrong.
 *  Score: a station levelled 40 / 20 (≤ 3 crossings) / 10; a depth at its knot 40, off by one 10 (and the error); the drain right at once
 *  40, else 10; the loop closed at once 40. Damage: a knot's error medium; the loop not closed severe (measure one again). */
export const SEKER = { aimTol: 4, mark: 12, hold: 0.8, legGain: 0.9, sway: 18, knotDp: 22, jug: 1.5, pts: { gold: 40, good: 20, ok: 10 } };

/** the stations' hidden leg settings (0..1) and their first aims (deg off), by region — fixed, never random */
export function stationsOf(region, lv) {
  const base = { sw: [0.62, 0.38, 0.71, 0.47], s: [0.44, 0.66, 0.35, 0.58], e: [0.69, 0.41, 0.56, 0.33], n: [0.36, 0.6, 0.45, 0.72] }[region] || [0.6, 0.4, 0.7, 0.5];
  return base.map((k, i) => ({ i, kT: k, aim0: (i % 2 ? -1 : 1) * (26 + 9 * i + 4 * lv), ...TERRAIN[i % TERRAIN.length] }));
}
/** (the rule-67 review of build 140, round 2: four stations, four grounds — the same hands, a different touch) the leg's gain and the
 *  marks' width by the ground: flat; a slope (the leg moves the plumbs fast: pull slowly); rock (narrow marks); the valley's lip (both) */
export const TERRAIN = [
  { ground: 'flat', name: 'מישור', gain: 0.9, mark: 12 },
  { ground: 'slope', name: 'מדרון: הרגל רגישה, משכו לאט', gain: 1.45, mark: 12 },
  { ground: 'rock', name: 'סלע: הסימנים צרים', gain: 0.9, mark: 8 },
  { ground: 'lip', name: 'שפת הגיא: רגישה וצרה', gain: 1.45, mark: 8 },
];

export function makeSeker(o = {}) {
  const lv = Math.max(1, Math.min(3, o.lv | 0 || 1)), region = o.region || 'sw';
  const ST = stationsOf(region, lv), knotsT = (o.knots || [3, 5, 4]).slice(0, 3), exits = o.exits || { ids: ['o1', 'o2', 'o3'], ok: ['o2'] };
  const M = {
    lv, region, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false,
    phase: 'station', i: 0, st: ST.map((s) => ({ ...s, yaw: s.aim0, aimed: false, k: 0, dev: 0, held: 0, cross: 0, lastSign: 0, locked: false, sealed: false, touched: false, pts: 0, devAt: 0, red: false })),
    water: false, depth: knotsT.map((t, j) => ({ j, target: Math.max(1, t | 0), pull: 0, knots: 0, sealed: false, err: 0 })), knotErr: 0,
    jug: { held: 0, flowed: false, drain: null, sealed: false, tries: 0 }, exits,
    loop: { checked: false, yellow: false, redo: null, wrong: null, tries: 0 }, swayT: 0,
  };
  M.max = ST.length * SEKER.pts.gold + (lv >= 2 ? M.depth.length * SEKER.pts.gold : 0) + (lv >= 3 ? 2 * SEKER.pts.gold : 0);
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why) => { M.pts += n; ev({ k: 'score', pts: n, grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', why }); return n; };
  M.cur = () => (M.phase === 'station' ? M.st[M.i] : M.phase === 'depth' ? M.depth[M.i] : null);
  /** AIM (left): turn by d degrees; locks within the tolerance (a click) */
  M.aim = (d) => { const s = M.cur(); if (M.phase !== 'station' || !s || s.aimed) return null; s.yaw = Math.max(-80, Math.min(80, s.yaw + d)); if (Math.abs(s.yaw) <= SEKER.aimTol) { s.yaw = 0; s.aimed = true; return ev({ k: 'aimed', i: s.i }); } return null; };
  /** the plumbs' deviation now (dp): the leg's error, and the wind's swing at level B and up until the channel is poured */
  M.swing = () => (lv >= 2 && !M.water ? SEKER.sway * Math.sin(M.swayT * 2.6) : 0);
  M.devOf = (s) => (s.k - s.kT) * 160 * (s.gain || SEKER.legGain);
  /** LEVEL (right): the leg's slider; step(dt, holding) runs the lock */
  M.leg = (k) => { const s = M.cur(); if (M.phase !== 'station' || !s || !s.aimed || s.locked) return null; s.touched = true; s.k = Math.max(0, Math.min(1, k)); return s; };
  M.pour = () => { if (lv < 2 || M.water) return null; M.water = true; return ev({ k: 'water' }); };
  M.step = (dt, holding) => {
    M.swayT += dt;
    const s = M.cur(); if (M.phase !== 'station' || !s || !s.aimed || s.locked) return;
    const dev = M.devOf(s), seen = dev + M.swing(); s.dev = seen;
    const mk = s.mark || SEKER.mark, sg = Math.abs(dev) <= mk ? 0 : Math.sign(dev);
    if (s.touched && sg && s.lastSign && sg !== s.lastSign) s.cross++;
    if (sg) s.lastSign = sg;
    if (Math.abs(seen) <= mk && Math.abs(dev) <= mk && s.touched) { s.held += dt; if (s.held >= SEKER.hold) { s.locked = true; s.devAt = dev; s.pts = gain(s.cross <= 1 ? 40 : s.cross <= 3 ? 20 : 10, 'level'); ev({ k: 'locked', i: s.i, dev }); } }
    else s.held = 0;
    void holding;
  };
  /** SEAL (right): the measurement pressed into the scroll */
  M.seal = () => {
    if (M.phase === 'station') {
      const s = M.cur(); if (!s || !s.locked || s.sealed) return null; s.sealed = true; ev({ k: 'sealed', i: s.i });
      if (M.loop.redo != null) { M.loop.redo = null; return checkLoop(); }
      if (M.i + 1 < M.st.length) { M.i++; return ev({ k: 'next', phase: 'station', i: M.i }); }
      if (lv >= 2) { M.phase = 'depth'; M.i = 0; return ev({ k: 'next', phase: 'depth', i: 0 }); }
      return finish();
    }
    if (M.phase === 'depth') {
      const d = M.cur(); if (!d || d.sealed || d.knots <= 0) return null;
      d.sealed = true; d.err = d.knots - d.target; const e = Math.abs(d.err);
      if (e === 0) gain(40, 'depth'); else { gain(10, 'depth'); M.knotErr += e; M.dmg.medium++; ev({ k: 'damage', level: 'medium', why: 'קשר של טעות' }); }
      ev({ k: 'depthSealed', j: d.j, err: d.err });
      if (M.i + 1 < M.depth.length) { M.i++; return ev({ k: 'next', phase: 'depth', i: M.i }); }
      if (lv >= 3) { M.phase = 'drain'; M.i = 0; return ev({ k: 'next', phase: 'drain' }); }
      return finish();
    }
    if (M.phase === 'drain') {
      const J = M.jug; if (!J.flowed || !J.drain || J.sealed) return null; J.sealed = true; J.tries++;
      const ok = M.exits.ok.includes(J.drain); J.ok = ok;
      gain(ok ? 40 : 10, 'drain'); ev({ k: 'drainSealed', ok, id: J.drain });
      M.phase = 'loop'; return checkLoop();
    }
    return null;
  };
  /** the rope (B, C): the pull in dp (cumulative; up takes it back); the knots it gives */
  M.pull = (dp) => { const d = M.cur(); if (M.phase !== 'depth' || !d || d.sealed) return null; d.pull = Math.max(0, d.pull + dp); const was = d.knots; d.knots = Math.floor(d.pull / SEKER.knotDp); if (d.knots !== was) ev({ k: 'knot', n: d.knots, touch: d.knots === d.target, past: d.knots > d.target, near: d.knots === d.target - 1 }); return d; };
  /** the jug (C): held over the point; flows after 1.5 s */
  M.jugHold = (dt) => { if (M.phase !== 'drain' || M.jug.flowed) return null; M.jug.held += dt; if (M.jug.held >= SEKER.jug) { M.jug.flowed = true; return ev({ k: 'flow' }); } return null; };
  M.jugLet = () => { if (!M.jug.flowed) M.jug.held = 0; };
  M.drainTo = (id) => { if (M.phase !== 'drain' || !M.jug.flowed || M.jug.sealed || !M.exits.ids.includes(id)) return null; M.jug.drain = id; return ev({ k: 'drainSet', id }); };
  /** THE LOOP (C): the stations' leftover deviations add up; more than a mark = not closed */
  function checkLoop() {
    const sum = M.st.reduce((a, s) => a + s.devAt, 0);
    if (Math.abs(sum) <= SEKER.mark) { if (!M.loop.checked) gain(40, 'loop'); M.loop.checked = true; M.loop.yellow = false; ev({ k: 'loopClosed', sum }); return finish(); }
    M.loop.checked = true; M.loop.yellow = true; M.loop.tries++;
    let w = 0; M.st.forEach((s, i) => { if (Math.abs(s.devAt) > Math.abs(M.st[w].devAt)) w = i; }); M.loop.wrong = w;
    if (M.loop.tries === 1) { M.dmg.severe++; ev({ k: 'damage', level: 'severe', why: 'המעגל לא נסגר' }); }   // (once: measuring again is the mending, not a new damage)
    return ev({ k: 'loopOpen', sum, wrong: w });
  }
  /** measure station i again (the loop's yellow): back to it, its lock and seal again */
  M.remeasure = (i) => {
    if (M.phase !== 'loop' || !M.loop.yellow || !M.st[i]) return null;
    const s = M.st[i]; s.red = i === M.loop.wrong; s.locked = false; s.sealed = false; s.held = 0; s.cross = 0; s.touched = false; s.lastSign = 0; s.devAt = 0; s.k = 0;
    M.phase = 'station'; M.i = i; M.loop.redo = i; M.loop.yellow = false;
    return ev({ k: 'remeasure', i, red: s.red });
  };
  function finish() { if (M.done) return null; M.done = true; return ev({ k: 'sheet' }); }
  M.quality = () => (lv >= 3 && M.jug.sealed && !M.jug.ok ? 'wrong' : M.knotErr === 0 ? 'exact' : M.knotErr === 1 ? 'partial' : 'wrong');
  M.result = () => {
    const share = M.max ? Math.min(1, M.pts / M.max) : 0, big = M.dmg.medium + M.dmg.severe, q = M.quality();
    const stars = !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    const perfect = stars === 3 && M.pts >= M.max;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect, q, errs: M.knotErr };
  };
  return M;
}
