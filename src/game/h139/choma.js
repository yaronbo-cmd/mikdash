/* ── build 139 ── h139/choma.js — minigame 3, "חומת הענקים" (spec §3.3; World of Goo: the structure's physics; Manor Lords: supply).
 * Every placing offers two stones from the heap beside the wall: SHORT (goes in at once, easily, but may leave a joint over a joint)
 * and LONG (binds two joints, but its placing window is narrower). The long is not always right: at a course's end or in a tight
 * corner the short is better. The left hand picks a stone and moves it along the wall; the right hand lowers it (the further the
 * finger is pulled down, the faster — and a hard landing chips it). No mark beforehand gives the answer away: the result shows AFTER
 * the placing — the joint locks in gold, or stays open in dull red; the load line runs down through the stones; in the next course
 * the place over an open joint trembles and asks for a long stone. 3 open joints one above the other = the top course slips (a
 * medium damage). Scoring: a bound joint 20; a whole course without an open joint 40.
 * Levels: A the foundation and the first courses (find the lengths' rhythm); B a corner at each end (the courses run between two
 * corners: a course's end decides); C the south wall, lead binding: after a course, mark its joints — one short act each
 * (Antiquities 15.11.3; the exact method is a reconstruction); a bound joint does not count toward a collapse.
 */
export const CH = { u: 60, ch: 40, ground: 352, x0: 210, tol: { 1: 0.24, 2: 0.13 }, hard: 150 };
const LV = { 1: { W: 7, courses: 2 }, 2: { W: 8, courses: 3, corners: true }, 3: { W: 9, courses: 3, lead: true } };
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

export function makeChoma(lv = 1, seed = 1) {
  const R = rng(seed * 15485863 + lv), P = LV[lv];
  // the foundation: joints at some places (a course is a list of stones { x, len }); its joints set the first decisions
  const found = []; { let x = 0; while (x < P.W) { const len = x + 2 <= P.W && R() < 0.55 ? 2 : 1; found.push({ x, len }); x += len; } }
  const M = {
    lv, P, rows: [found], cur: [], cursor: 0, bound: [new Set()], open: [new Set()],
    events: [], earned: 0, max: 0, dmg: 0, done: false, leadMode: false, leadLeft: 0,
  };
  const ev = (e) => { M.events.push(e); return e; };
  M.joints = (row) => { const out = []; for (const s of row) if (s.x > 0) out.push(s.x); return out; };
  M.rowIdx = () => M.rows.length;    // the course being built (0 = the foundation, given)
  M.below = () => M.rows[M.rows.length - 1];
  M.belowJoint = (x) => M.joints(M.below()).includes(x);
  /** how many open (and not bound) joints stand one above the other at x, counting this course */
  M.stack = (x) => { let n = 0; for (let r = M.rows.length - 1; r >= 1; r--) { if (M.open[r] && M.open[r].has(x) && !(M.bound[r] && M.bound[r].has(x))) n++; else break; } return n; };
  M.trembles = (x) => M.belowJoint(x) && M.stack(x) >= 1;
  /** a stone lowered with its left edge at xs (units), landing at speed sp (dp/s) */
  M.lower = (len, xs, sp) => {
    if (M.done || M.leadMode) return null;
    if (M.cursor + len > P.W) return ev({ k: 'nofit', len });
    const e = Math.abs(xs - M.cursor);
    if (e > CH.tol[len]) { M.dmg++; return ev({ k: 'knock', len, e }); }
    if (sp > CH.hard) { M.dmg++; M.cur.push({ x: M.cursor, len, chip: true }); }
    else M.cur.push({ x: M.cursor, len, exact: e < CH.tol[len] / 3 });
    const x0 = M.cursor; M.cursor += len; const end = M.cursor;
    const res = { k: 'placed', len, x: x0, e, chip: sp > CH.hard };
    if (end < P.W) {   // the new joint at the stone's end
      const r = M.rows.length; if (!M.open[r]) { M.open[r] = new Set(); M.bound[r] = new Set(); }
      if (M.belowJoint(end)) { M.open[r].add(end); res.joint = 'open'; M.max += 20; if (M.stack(end) >= 3) { res.collapse = true; } }
      else { res.joint = 'tied'; M.max += 20; M.earned += 20; }
      res.at = end;
    }
    ev(res);
    if (res.collapse) {   // the top course slips: its stones fall, the course is laid again (the courses below stay)
      M.dmg++; M.cur = []; M.cursor = 0; M.open[M.rows.length] = new Set(); M.bound[M.rows.length] = new Set();
      return ev({ k: 'collapse', at: res.at });
    }
    if (M.cursor >= P.W) return finishRow();
    return res;
  };
  function finishRow() {
    const r = M.rows.length, opens = M.open[r] ? M.open[r].size : 0;
    M.max += 40; if (!opens) M.earned += 40;
    M.rows.push(M.cur); const row = M.cur; M.cur = []; M.cursor = 0; M.open[r] = M.open[r] || new Set(); M.bound[r] = M.bound[r] || new Set();
    const e = ev({ k: 'row', r, clean: !opens, opens });
    if (P.lead) { M.leadMode = true; M.leadLeft = M.joints(row).length; M.leadRow = r; if (!M.leadLeft) M.leadMode = false; }
    if (!M.leadMode && M.rows.length - 1 >= P.courses) { M.done = true; ev({ k: 'done' }); }
    return e;
  }
  /** level C: one lead act at x (units) on the top of the course just laid */
  M.lead = (x) => {
    if (!M.leadMode) return null; const r = M.leadRow, J = M.joints(M.rows[r]);
    let best = null, bd = 1; for (const j of J) if (!M.bound[r].has(j) && Math.abs(j - x) < bd) { bd = Math.abs(j - x); best = j; }
    M.max += 0;
    if (best == null || bd > 0.16) return ev({ k: 'leadMiss', x });
    M.bound[r].add(best); M.leadLeft--; const grade = bd < 0.07 ? 'gold' : 'good'; M.max += 40; M.earned += grade === 'gold' ? 40 : 20;
    const e = ev({ k: 'lead', at: best, grade });
    if (M.leadLeft <= 0) { M.leadMode = false; if (M.rows.length - 1 >= P.courses) { M.done = true; ev({ k: 'done' }); } }
    return e;
  };
  M.result = () => {
    const q = M.max ? M.earned / M.max : 0; const stars = M.dmg ? (q >= 0.6 ? 2 : 1) : q >= 0.85 ? 3 : q >= 0.6 ? 2 : 1;
    let clean = true; for (let r = 1; r < M.rows.length; r++) if (M.open[r] && M.open[r].size) clean = false;
    return { stars, q, dmg: M.dmg, perfect: !M.dmg && clean, courses: M.rows.length - 1 };
  };
  return M;
}

/* ───────── the view ───────── */
export function chomaView(K, lv, { onEnd, seed = (Date.now() & 0xffff) } = {}) {
  const M = makeChoma(lv, seed), { g, C } = K, P = M.P;
  const X = (u) => CH.x0 + u * CH.u, Yrow = (r) => CH.ground - (r + 1) * CH.ch;
  const PILE = { 1: [60, 250], 2: [60, 320] };
  let hold = null, lowerF = null, endT = -1, msg = '', msgT = 0, flashJ = [], loadT = 0, lastLoad = null;
  const say = (s) => { msg = s; msgT = 2.8; };
  say('שמאל: בחרו אבן (קצרה או ארוכה) וגררו אותה מעל החומה. ימין: החזיקו להורדה');
  function claim(f) {
    if (Math.hypot(f.x - PILE[1][0], f.y - PILE[1][1]) < 46 || Math.hypot(f.x - PILE[2][0], f.y - PILE[2][1]) < 46) return 'L';
    if (hold && !hold.f && Math.abs(f.x - (X(hold.u) + hold.len * CH.u / 2)) < hold.len * CH.u / 2 + 20 && f.x < 560) return 'L';
    if (M.leadMode) return 'R';
    return null;
  }
  function down(f) {
    if (M.done || K.busy) return;
    if (f.hand === 'L') {
      for (const len of [1, 2]) if (Math.hypot(f.x - PILE[len][0], f.y - PILE[len][1]) < 46) { hold = { len, u: Math.max(0, (f.x - CH.x0) / CH.u), y: 120, f, dx: 0 }; hold.u = M.cursor + 0.6; K.snd('tick'); return; }
      if (hold) { hold.f = f; hold.dx = (X(hold.u)) - f.x; }
      return;
    }
    if (M.leadMode) { const u = (f.x - CH.x0) / CH.u; const e = M.lead(u); if (e && e.k === 'lead') { K.snd('ting', 1.2); K.hit(f.x, Yrow(M.leadRow) - 10, e.grade, 'lead'); } else if (e) { K.snd('tap'); say('שם אין מפגש בין אבנים'); } return; }
    if (hold) lowerF = { f, y0: f.y };
  }
  function move(f) {
    if (hold && hold.f && hold.f.id === f.id) hold.u = Math.max(-0.5, Math.min(P.W - hold.len + 0.5, (f.x + hold.dx - CH.x0) / CH.u));
  }
  function up(f) {
    if (hold && hold.f && hold.f.id === f.id) { hold.f = null; if (hold.dx === 0) hold.dx = 0; }
    if (lowerF && lowerF.f.id === f.id) lowerF = null;
  }
  const seen = new Set();
  function frame(dt, T) {
    // the right hand lowers the held stone
    if (hold && lowerF) {
      const sp = 50 + Math.max(0, lowerF.f.y - lowerF.y0) * 2.2; hold.sp = sp; hold.y += sp * dt;
      const land = Yrow(M.rows.length) ;
      if (hold.y >= land) {
        const e = M.lower(hold.len, hold.u, sp);
        if (e && e.k === 'knock') { K.loss(X(hold.u) + hold.len * 30, land - 10, 10, 'שריטה'); K.snd('crack'); say(hold.len === 2 ? 'האבן הארוכה פגעה בשכנה: החלון שלה צר' : 'לא מיושר: האבן פגעה בשכנה'); hold.y = 150; lowerF = null; }
        else if (e && e.k === 'nofit') { K.snd('tap'); say('הארוכה לא נכנסת בסוף הנדבך'); hold.y = 150; lowerF = null; }
        else { hold = null; lowerF = null; }
      }
    }
    for (let i = 0; i < M.events.length; i++) {
      if (seen.has(i)) continue; seen.add(i); const e = M.events[i];
      if (e.k === 'placed') {
        K.snd('thud'); if (e.chip) K.loss(X(e.x) + e.len * 30, Yrow(M.rows.length) + 4, 10, 'פינה סדוקה');
        if (e.joint) { flashJ.push({ x: e.at, r: M.rows.length, t: 0, open: e.joint === 'open' }); if (e.joint === 'tied') K.hit(X(e.at), Yrow(M.rows.length) - 14, 'good', 'tie'); else { K.snd('bad'); say('תפר מעל תפר: נשאר פתוח'); } }
        lastLoad = { x: e.x + e.len / 2, r: M.rows.length }; loadT = 1.2;
      }
      if (e.k === 'collapse') { K.loss(X(e.at), Yrow(M.rows.length) - 10, 30, 'הנדבך גלש'); K.buzz(120); say('שלושה תפרים פתוחים זה מעל זה: הנדבך העליון גלש. בונים אותו מחדש'); }
      if (e.k === 'row') { if (e.clean) { K.hit(X(P.W / 2), Yrow(e.r) - 20, 'gold', 'row'); say('נדבך שלם בלי תפר פתוח!'); } else say(`הנדבך עומד, עם ${e.opens} תפרים פתוחים`); if (M.leadMode) say('שמאל חופשי. ימין: הקישו בדיוק על כל מפגש בין האבנים — עופרת'); }
      if (e.k === 'done') endT = 0;
    }
    g.fillStyle = '#3B352C'; g.fillRect(0, 0, 800, 400); g.fillStyle = '#4C463B'; g.fillRect(0, CH.ground, 800, 48);
    // the blueprint: the courses still to build, in gold outline
    for (let r = M.rows.length; r <= P.courses; r++) K.rr(X(0), Yrow(r), P.W * CH.u, CH.ch, 2, null, 'rgba(232,185,74,.45)');
    if (P.corners) { [0, P.W].forEach((u) => K.line([[X(u), CH.ground], [X(u), Yrow(P.courses)]], 'rgba(232,185,74,.7)', 3)); K.text('פינה', X(0) - 18, Yrow(P.courses) - 10, 12, C.gold); K.text('פינה', X(P.W) + 18, Yrow(P.courses) - 10, 12, C.gold); }
    // the laid courses
    const drawRow = (row, r) => row.forEach((s) => { K.rr(X(s.x) + 1, Yrow(r) + 1, s.len * CH.u - 2, CH.ch - 2, 3, r === 0 ? '#6F685E' : C.rock, '#4A453C'); if (s.chip) { g.fillStyle = '#4A453C'; g.beginPath(); g.moveTo(X(s.x) + 2, Yrow(r) + 2); g.lineTo(X(s.x) + 14, Yrow(r) + 2); g.lineTo(X(s.x) + 2, Yrow(r) + 12); g.fill(); } });
    M.rows.forEach((row, r) => drawRow(row, r)); drawRow(M.cur, M.rows.length);
    // the joints' marks: gold (tied), dull red (open), lead (bound)
    for (let r = 1; r <= M.rows.length; r++) {
      const op = M.open[r]; if (!op) continue;
      for (const x of op) { const b = M.bound[r] && M.bound[r].has(x); K.line([[X(x), Yrow(r) + 3], [X(x), Yrow(r) + CH.ch - 3]], b ? '#9AA6B4' : '#A0483C', 4); }
    }
    for (let r = 1; r < M.rows.length; r++) { const J = M.joints(M.rows[r]); for (const x of J) if (!(M.open[r] && M.open[r].has(x))) K.line([[X(x), Yrow(r) + 4], [X(x), Yrow(r) + CH.ch - 4]], 'rgba(232,185,74,.8)', 2); if (M.bound[r]) for (const x of M.bound[r]) { g.fillStyle = '#B8C2CE'; g.beginPath(); g.arc(X(x), Yrow(r) + 2, 5, 0, 7); g.fill(); } }
    flashJ = flashJ.filter((j) => (j.t += dt) < 0.8); flashJ.forEach((j) => { g.globalAlpha = 1 - j.t / 0.8; K.line([[X(j.x), Yrow(j.r) - 6], [X(j.x), Yrow(j.r) + CH.ch + 6]], j.open ? C.red : '#FFE08A', 8); g.globalAlpha = 1; });
    // the load line, after a placing
    if (loadT > 0 && lastLoad) { loadT -= dt; g.globalAlpha = Math.min(1, loadT); K.line([[X(lastLoad.x), Yrow(lastLoad.r) + CH.ch / 2], [X(lastLoad.x), CH.ground]], '#9EF08A', 2, [4, 4]); g.globalAlpha = 1; }
    // the trembling places over an open joint below (the next course asks for a long stone there)
    if (!M.leadMode && !M.done) for (const x of M.joints(M.below())) if (M.trembles(x) && x > M.cursor) { const w = Math.sin(T * 30) * 2; K.rr(X(x) - 14 + w, Yrow(M.rows.length) + 6, 28, CH.ch - 12, 4, 'rgba(217,96,76,.18)'); }
    // the cursor (where the next stone goes)
    if (!M.done && !M.leadMode) K.line([[X(M.cursor), Yrow(M.rows.length) - 4], [X(M.cursor), Yrow(M.rows.length) + CH.ch]], 'rgba(255,255,255,.35)', 1, [3, 3]);
    // the heap (left hand)
    for (const len of [1, 2]) { const [x, y] = PILE[len]; K.rr(x - len * 22, y - 18, len * 44, 36, 4, C.rock, hold && hold.len === len ? C.gold : '#5A544A'); K.text(len === 1 ? 'קצרה' : 'ארוכה', x, y + 30, 12, '#DDD'); }
    // the held stone
    if (hold) { K.rr(X(hold.u), hold.y, hold.len * CH.u, CH.ch, 3, 'rgba(180,172,160,.92)', C.gold); K.line([[X(hold.u) + hold.len * CH.u / 2, hold.y], [X(hold.u) + hold.len * CH.u / 2, 30]], '#CDBF9E', 1.5); }
    if (lowerF) { const sp = hold ? hold.sp || 0 : 0; K.rr(770, 120, 14, 160, 6, 'rgba(0,0,0,.4)'); K.rr(770, 280 - Math.min(160, sp / 2.4), 14, Math.min(160, sp / 2.4), 6, sp > CH.hard ? C.red : '#D9C9A0'); K.text('מהירות', 777, 296, 11, '#DDD'); }
    K.text(`נדבך ${Math.min(P.courses, M.rows.length)} מתוך ${P.courses}`, 400, 52, 15, C.gold);
    K.handTag('L', 'בחירת אבן והזזה', !!hold || !M.leadMode); K.handTag('R', M.leadMode ? 'עופרת במפגש' : 'הורדה (החזיקו)', !!hold || M.leadMode);
    K.scoreBar(`חומת הענקים · רמה ${'אבג'[lv - 1]}`);
    if (msgT > 0) { msgT -= dt; K.hint(msg); }
    if (endT >= 0) { endT += dt; if (endT > 1.6 && onEnd) { const r = M.result(); r.words = r.perfect ? 'חומה בלי תפר פתוח אחד' : 'החומה עלתה ' + r.courses + ' נדבכים'; onEnd(r); onEnd = null; } }
  }
  return { claim, down, move, up, frame, M };
}
