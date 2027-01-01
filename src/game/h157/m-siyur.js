/* ── build 157 ── h157/m-siyur.js — station 1 "הסיור באבוקות" (docs/specs/shlav-b-he.md §3.1; detail round 2, docs/brainstorm/
 * shlav-b-gal-1/04). The rules. Pure (no THREE, no DOM): the act (act-siyur.js) draws it and feeds it the fingers.
 * Tamid 1:1–3 ✓: the overseer knocks, the wicket opens, two groups go out with torches, one east along the portico, one west;
 * "הגיעו אלו ואלו... אמרו שלום, הכל שלום". The findings are a game's illustration (§3.1: there are no faults in the source).
 *  · LEFT = the walk on the fixed route (a parameter s along it, forward and back: one may go back and look again).
 *  · RIGHT = the torch: the light's centre (x, z) within REACH of the kohen. A place the light rests on 0.8 s steady is CHECKED (the
 *    beam narrows, the flame straightens, a small sound: the act's). A tap on the torch = a PULSE of light: a finding within PULSE amot
 *    of the light trembles (and its hint sounds from where it is). A tap on a finding = "לא שלום": the second kohen mends it at once.
 *  · LEVEL A: the route's places, ONE finding (the visit's fixed scenario); a tap on a place with nothing: "כאן הכל שלום", no cost.
 *    LEVEL B: more places, TWO findings, each seen only from one side (its `from` range of s); a wrong report −10 (never under 0).
 *    LEVEL C: the two groups (§3.1): left drives the east group, right the west one; each group's torch rests on the place it stands
 *    by; both must reach the meeting place together — when the first arrives the other within MEET amot of it = 40.
 *  · SCORE (§3.0): 40 a finding found; 40 the route with no place skipped; at C 40 the meeting. Stars from the base (40 × actions).
 *  · NO TIMER: nothing is lost by waiting; the steadiness is the light's own rest, not a window that closes.
 *  · NOTHING RANDOM: the scenario of a visit is the level's list in order (n = the visits played). */
export const SIY = { REST: 0.8, STEADY: 0.6, NEAR: 2.6, REACH: 9, PULSE: 4, HIT: 2.4, MEET: 2, SPEED: 9 };

/** the scenarios (detail round 1, both tools): level A one finding, level B two (each seen from one side only) */
export const SCEN = Object.freeze({
  1: [
    [{ at: 'kelim', what: 'כלי כסף תלוי על הוו הלא נכון', hint: 'ring', fix: 'הכלי הוחזר לווו שלו' }],
    [{ at: 'rings', what: 'טבעת שחיטה מתנדנדת', hint: 'clink', fix: 'הטבעת נעצרה' }],
    [{ at: 'tables', what: 'פתילה מעשנת על שולחן השיש', hint: 'smoke', fix: 'הפתילה כובתה ונלקחה' }],
    [{ at: 'kiyor', what: 'עלה בשפת הכיור', hint: 'drip', fix: 'העלה הוצא מהכיור', leaf: 1 }],
    [{ at: 'kevesh', what: 'שבב עץ מתגלגל על הכבש', hint: 'wood', fix: 'השבב הורם מהכבש' }],
    [{ at: 'nikanor', what: 'הבריח של שער ניקנור לא נסגר עד הסוף', hint: 'creak', fix: 'הבריח נסגר' }],
  ],
  2: [
    [{ at: 'kelim', what: 'כלי הפוך מאחורי הדלת', hint: 'ring', from: 'after' }, { at: 'tables', what: 'כתם אבק במקום שכלי עמד בו', hint: 'glint', from: 'before' }],
    [{ at: 'rings', what: 'רצועה כרוכה הפוך על טבעת', hint: 'clink', from: 'before' }, { at: 'rings2', what: 'טבעת שממשיכה להתנדנד', hint: 'clink', from: 'after' }],
    [{ at: 'kiyor', what: 'זרזיף מים מאחורי הכיור', hint: 'drip', from: 'after', leaf: 1 }, { at: 'pillar', what: 'שלולית דקה מתחת לעמוד', hint: 'glint', from: 'before' }],
    [{ at: 'kevesh', what: 'אבן קטנה זזה בשולי הכבש', hint: 'wood', from: 'after' }, { at: 'nikanor', what: 'נוצה בסבכת השער', hint: 'creak', from: 'before' }],
  ],
});
/** the places of each level, in the route's order (level A 6, B 12: §8.3; the first learning shift walks A's first four) */
export const PLACES = Object.freeze({
  1: ['kelim', 'tables', 'rings', 'kiyor', 'kevesh', 'nikanor'],
  2: ['kelim', 'shulchan2', 'tables', 'rings', 'rings2', 'pillar', 'kiyor', 'kiyorB', 'kevesh', 'keveshE', 'nikanor', 'chavitin'],
});
export const PLACE_NAME = Object.freeze({ kelim: 'לשכת הכלים', tables: 'שולחנות השיש', shulchan2: 'השולחן הצפוני', rings: 'הטבעות', rings2: 'הטבעות המערביות', pillar: 'הננסין', kiyor: 'הכיור', kiyorB: 'מאחורי הכיור', kevesh: 'הכבש', keveshE: 'צד הכבש', nikanor: 'שער ניקנור', chavitin: 'לשכת עושי החביתין' });

/** the route: a polyline [[x, z]…] and the places by id → { x, z }. o: { lv, n (visit no.), route, routeW (the west group's, C),
 *  places, short (the first learning shift: the first 4 places) } */
export function makeSiyur(o = {}) {
  const lv = o.lv | 0 || 1;
  const R = polyline(o.route || [[0, 0], [100, 0]]);
  const RW = lv === 3 ? polyline(o.routeW || o.route || [[0, 0], [100, 0]]) : null;
  const P = o.places || {};
  const ids = (lv >= 2 ? PLACES[2] : PLACES[1]).slice(0, o.short ? 4 : 99).filter((id) => P[id]);
  const scen = lv === 3 ? [] : (SCEN[lv === 2 ? 2 : 1][(o.n | 0) % SCEN[lv === 2 ? 2 : 1].length] || []);
  const places = ids.map((id) => ({ id, name: PLACE_NAME[id] || id, x: P[id].x, z: P[id].z, s: R.project(P[id].x, P[id].z), checked: false, rest: 0, group: lv === 3 ? (P[id].group || 'E') : 'E' }));
  if (lv === 3) for (const p of places) { if (p.group === 'W' && RW) p.s = RW.project(p.x, p.z); }
  const finds = scen.filter((f) => places.some((p) => p.id === f.at)).map((f, i) => { const p = places.find((q) => q.id === f.at); return { i, ...f, x: p.x, z: p.z, s: p.s, found: false, fixed: false }; });
  for (const f of finds) { if (f.from === 'after') f.vis = [f.s + 0.5, Infinity]; else if (f.from === 'before') f.vis = [-Infinity, f.s - 0.5]; else f.vis = [-Infinity, Infinity]; }
  const nAct = finds.length + 1 + (lv === 3 ? 1 : 0);
  const M = {
    lv, R, RW, places, finds, events: [], pts: 0, max: o.scoreless ? 0 : 40 * nAct, dmg: { light: 0, medium: 0 }, wrong: 0, done: false,
    s: 0, sW: 0, aim: null, aimStill: 0, lastAim: null, arrivedE: false, arrivedW: false, meet: null,
    get end() { return R.len; },
  };
  const emit = (e) => { M.events.push(e); return e; };
  const kohen = () => R.at(M.s);
  const visible = (f) => M.s >= f.vis[0] && M.s <= f.vis[1];
  M.kohen = kohen; M.kohenW = () => (RW ? RW.at(M.sW) : null); M.visible = visible;
  /** LEFT: walk by ds (signed amot); at C the east group (left) */
  M.walk = (ds) => { if (M.done) return M.s; const was = M.s; M.s = clamp(M.s + ds, 0, R.len); if (lv === 3 && M.s >= R.len - 0.01 && !M.arrivedE) arrive('E'); if (lv !== 3 && was < R.len - 0.01 && M.s >= R.len - 0.01) emit({ k: 'atEnd' }); return M.s; };
  /** RIGHT at C: the west group walks */
  M.walkW = (ds) => { if (M.done || !RW) return M.sW; M.sW = clamp(M.sW + ds, 0, RW.len); if (M.sW >= RW.len - 0.01 && !M.arrivedW) arrive('W'); return M.sW; };
  function arrive(g) {
    if (g === 'E') M.arrivedE = true; else M.arrivedW = true;
    emit({ k: 'arrive', g });
    if (M.arrivedE && M.arrivedW) {
      const other = g === 'E' ? RW.len - M.sWAtFirst : R.len - M.sAtFirst;
      M.meet = other <= SIY.MEET + 1e-6 ? 'together' : 'late';
      if (M.meet === 'together') { add(40, 'meet'); emit({ k: 'meet', good: true }); } else emit({ k: 'meet', good: false });
      finish();
    } else { M.sAtFirst = M.s; M.sWAtFirst = M.sW; }
  }
  /** RIGHT: the torch's light at (x, z) (clamped to the kohen's reach) */
  M.aimAt = (x, z) => {
    const k = kohen(); let dx = x - k.x, dz = z - k.z; const L = Math.hypot(dx, dz);
    if (L > SIY.REACH) { dx *= SIY.REACH / L; dz *= SIY.REACH / L; }
    M.aim = { x: k.x + dx, z: k.z + dz };
    return M.aim;
  };
  M.aimOff = () => { M.aim = null; M.aimStill = 0; M.lastAim = null; };
  /** the model's time: the light's rest on a place (0.8 s steady), and at C each group's torch on the place it stands by */
  M.step = (dt) => {
    if (M.done) return;
    if (lv === 3) {
      for (const [g, s] of [['E', M.s], ['W', M.sW]]) {
        const pos = g === 'E' ? kohen() : M.kohenW(); if (!pos) continue;
        for (const p of places) { if (p.group !== g || p.checked) continue; if (Math.hypot(p.x - pos.x, p.z - pos.z) < SIY.NEAR + 2) { p.rest += dt; if (p.rest >= SIY.REST) check(p); } else p.rest = 0; }
        void s;
      }
      return;
    }
    if (!M.aim) return;
    const moved = M.lastAim ? Math.hypot(M.aim.x - M.lastAim.x, M.aim.z - M.lastAim.z) : 0;
    M.lastAim = { ...M.aim };
    for (const p of places) {
      if (p.checked) continue;
      const d = Math.hypot(p.x - M.aim.x, p.z - M.aim.z);
      if (d < SIY.NEAR && moved < SIY.STEADY * dt * 10) { p.rest += dt; if (p.rest >= SIY.REST) check(p); } else p.rest = Math.max(0, p.rest - dt * 2);
    }
  };
  function check(p) { p.checked = true; p.rest = 0; emit({ k: 'checked', id: p.id, x: p.x, z: p.z }); }
  /** a tap on the torch: the pulse — a finding within PULSE of the light trembles (if it can be seen from here) */
  // (the same thumb holds the light and presses the pulse: with the light let go it goes out from the kohen himself, as far as he sees)
  M.pulse = () => {
    if (M.done) return [];
    const k = kohen(), c = M.aim || k, R = M.aim ? SIY.PULSE : lv === 1 ? SIY.REACH + 3 : SIY.REACH;
    const hit = finds.filter((f) => !f.found && visible(f) && Math.hypot(f.x - c.x, f.z - c.z) <= R);
    emit({ k: 'pulse', x: c.x, z: c.z, n: hit.length });
    for (const f of hit) emit({ k: 'tremble', i: f.i, x: f.x, z: f.z, hint: f.hint });
    return hit;
  };
  /** a tap in the world at (x, z): a report. The finding there (seen, in the light or by the kohen) → found; else "הכל שלום" */
  M.report = (x, z) => {
    if (M.done) return null;
    const lit = (q) => (M.aim && Math.hypot(q.x - M.aim.x, q.z - M.aim.z) <= SIY.PULSE + 1) || Math.hypot(q.x - kohen().x, q.z - kohen().z) <= SIY.NEAR + 2 || (lv === 3 && M.kohenW() && Math.hypot(q.x - M.kohenW().x, q.z - M.kohenW().z) <= SIY.NEAR + 2);
    const f = finds.filter((q) => !q.found && visible(q) && lit(q)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    if (f && Math.hypot(f.x - x, f.z - z) <= SIY.HIT * (lv === 1 ? 1.7 : 1)) {
      f.found = true; f.fixed = true; add(40, 'find');
      const p = places.find((q) => q.id === f.at); if (p && !p.checked) check(p);
      emit({ k: 'found', i: f.i, x: f.x, z: f.z, what: f.what, fix: f.fix || '', leaf: !!f.leaf });
      return f;
    }
    M.wrong++;
    if (lv >= 2) { const n = Math.min(10, M.pts); M.pts -= n; emit({ k: 'wrong', x, z, cost: n }); } else emit({ k: 'wrong', x, z, cost: 0 });
    return null;
  };
  function add(n, why) { if (o.scoreless) return; M.pts += n; emit({ k: 'score', grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', n, why }); }
  /** the end of the route (levels A and B): the round closes; the places not checked are skipped */
  M.finishRoute = () => { if (M.done || lv === 3) return; finish(); };
  M.canFinish = () => lv !== 3 && M.s >= R.len - 0.5;
  function finish() {
    if (M.done) return;
    const skipped = places.filter((p) => !p.checked).map((p) => p.id);
    if (!skipped.length) add(40, 'route');
    M.skipped = skipped; M.done = true;
    emit({ k: 'done', skipped, missed: finds.filter((f) => !f.found).map((f) => f.at), meet: M.meet });
  }
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max && !M.wrong, dmg: { ...M.dmg }, out: { leaf: finds.some((f) => f.leaf && f.found), found: finds.filter((f) => f.found).length, of: finds.length, wrong: M.wrong } };
  };
  /** the save point (§3.0: between actions): where he stands, what was checked and found */
  M.snapshot = () => ({ s: M.s, sW: M.sW, checked: places.filter((p) => p.checked).map((p) => p.id), found: finds.filter((f) => f.found).map((f) => f.i), pts: M.pts, wrong: M.wrong });
  M.restore = (d) => { if (!d) return; M.s = +d.s || 0; M.sW = +d.sW || 0; for (const p of places) p.checked = (d.checked || []).includes(p.id); for (const f of finds) f.found = f.fixed = (d.found || []).includes(f.i); M.pts = d.pts | 0; M.wrong = d.wrong | 0; };
  return M;
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** a polyline of [x, z] points: length, the point at s, the nearest s to a point */
export function polyline(pts) {
  const seg = []; let len = 0;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az); seg.push({ ax, az, bx, bz, L, s0: len }); len += L; }
  const at = (s) => {
    const q = clamp(s, 0, len); const g = seg.find((x) => q <= x.s0 + x.L + 1e-9) || seg[seg.length - 1];
    if (!g) return { x: pts[0][0], z: pts[0][1], yaw: 0 };
    const u = g.L ? (q - g.s0) / g.L : 0; return { x: g.ax + (g.bx - g.ax) * u, z: g.az + (g.bz - g.az) * u, yaw: Math.atan2(g.bx - g.ax, g.bz - g.az) };
  };
  const project = (x, z) => {
    let best = 0, bd = Infinity;
    for (const g of seg) { const dx = g.bx - g.ax, dz = g.bz - g.az, L2 = dx * dx + dz * dz || 1; const u = clamp(((x - g.ax) * dx + (z - g.az) * dz) / L2, 0, 1); const px = g.ax + dx * u, pz = g.az + dz * u, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; best = g.s0 + g.L * u; } }
    return best;
  };
  return { pts, len, at, project };
}
