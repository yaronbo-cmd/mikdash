/* ── build 139 ── h139/hovala.js — minigame 2, "מהמחצבה לאתר" (spec §3.2; SnowRunner: anchors and the winch).
 *  1. detach: the right hand taps along the channel, then the dry beams and the water (Ritmeyer) — the block comes free.
 *  2. the destination: big arrows to the regions, each says what is missing there and what it opens; a stone may go back, no penalty.
 *  3. the descent: the left hand drags the rope to the anchor post beside the road; the right hand HOLDS to brake — the further the
 *     finger is pulled down, the harder the brake. Rollers, never both hands at once: when the stone stands still, letting go of the
 *     brake at once LOCKS the rope on the anchor (a sound and a small shake of the rope) and the stone is held; the right hand is free and
 *     taps the marked roller place before the stone; a new touch on the brake unlocks and on we go. A worn roller reddens and breaks the
 *     next time (the left hand can toss it from the pile).
 *  Levels: A one anchor, the straight; B moving the rope to the next anchor WHILE MOVING, in the bend (its own speed limit); C the
 *  steep: the load split between two anchors (the left hand sets the split; a rope over its limit slips).
 *  Damage: a scratch stays on the stone (grinding on no roller, a broken roller); a slip throws the stone off the road and it is winched
 *  back (too fast, or a jerk at the rope's end); every stop exact on the roller place is a 40.
 */
export const HV = { px: 8, x0: 40, unitsLen: 6, spot: 7, vmax: 3.2, vbend: 1.9, g: 1.4, B: 3.2, ropeLimit: 0.62 };
const LV = {
  1: { L: 84, slope: 0.09, anchors: [0], rope: 999, bend: null, two: false },
  2: { L: 90, slope: 0.11, anchors: [0, 48], rope: 58, bend: [44, 62], two: false },
  3: { L: 84, slope: 0.19, anchors: [0, 0], rope: 999, bend: null, two: true },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

export function makeHovala(lv = 1, seed = 1) {
  const R = rng(seed * 104729 + lv), P = LV[lv];
  const M = {
    lv, P, phase: 'detach', marks: 0, beams: false, wet: false, dest: null,
    s: HV.unitsLen, v: 0, brake: 0, locked: false, attached: false, anchor: 0, transferring: false, split: 0.5,
    splitBest: lv === 3 ? 0.38 + R() * 0.24 : 0.5, ropeOver: [0, 0], ropeSlip: [false, false],
    spots: [], rollers: [], pile: [], over: 0, offRoad: false, winch: 0, scratches: 0,
    events: [], earned: 0, max: 0, dmg: 0, done: false, lastStop: null, transferGrade: null,
  };
  for (let x = 0; x <= P.L + 1; x += HV.spot) M.spots.push(x);
  M.spots.forEach((x) => { if (x <= HV.unitsLen) M.rollers.push({ at: x, wear: 0 }); });
  for (let i = 0; i < 5; i++) M.pile.push({ wear: i === 3 ? 2 : R() < 0.3 ? 1 : 0 });
  const ev = (e) => { M.events.push(e); return e; };
  const score = (grade) => { M.max += 40; M.earned += { gold: 40, good: 20, ok: 10 }[grade] || 0; };
  // ── 1. detach ──
  M.tapMark = () => { if (M.phase !== 'detach' || M.marks >= 4) return null; M.marks++; return ev({ k: 'mark', n: M.marks }); };
  M.addBeams = () => { if (M.marks < 4 || M.beams) return null; M.beams = true; return ev({ k: 'beams' }); };
  M.addWater = () => { if (!M.beams || M.wet) return null; M.wet = true; M.phase = 'dest'; return ev({ k: 'free' }); };
  // ── 2. destination ──
  M.choose = (d) => { if (M.phase !== 'dest') return null; M.dest = d; M.phase = 'rope'; return ev({ k: 'dest', d }); };
  M.back = () => { if (M.phase === 'rope') { M.phase = 'dest'; M.dest = null; } };
  // ── 3. the descent ──
  M.attach = () => { if (M.phase !== 'rope') return null; M.attached = true; M.phase = 'down'; M.locked = true; return ev({ k: 'attach' }); };
  M.slopeAt = (s) => P.slope * (lv === 2 && s > 30 ? 1.15 : 1);
  M.limit = (s) => (P.bend && s >= P.bend[0] && s <= P.bend[1] ? HV.vbend : HV.vmax);
  M.nextSpot = () => { for (const x of M.spots) if (x > M.s - 0.05 && !M.rollers.some((r) => r.at === x)) return x; return null; };
  M.ropeLeft = () => P.anchors[M.anchor] + P.rope - M.s;
  /** the right hand: brake 0..1 (0 = let go). Touching it while locked unlocks. */
  M.setBrake = (b) => {
    if (M.phase !== 'down' || M.offRoad) return;
    if (b > 0 && M.locked) { M.locked = false; ev({ k: 'unlock' }); }
    if (b <= 0 && M.brake > 0 && M.v < 0.08 && !M.locked) { M.locked = true; M.v = 0; M.lastStop = M.s; ev({ k: 'lock', s: M.s }); }
    M.brake = Math.max(0, Math.min(1, b));
  };
  /** the right hand taps the marked roller place before the stone — only while the rope holds it */
  M.placeRoller = () => {
    if (!M.locked || M.phase !== 'down') return null;
    const x = M.nextSpot(); if (x == null || x - M.s > 4) return ev({ k: 'tooFar' });
    const r = M.pile.shift(); if (!r) return ev({ k: 'noRoller' });
    M.rollers.push({ at: x, wear: r.wear });
    const d = x - M.s, grade = d <= 0.9 ? 'gold' : d <= 2 ? 'good' : 'ok'; score(grade);
    return ev({ k: 'roller', grade, d, worn: r.wear >= 2 });
  };
  M.toss = () => { const r = M.pile[0]; if (!r || r.wear < 2) return null; M.pile.shift(); M.pile.push({ wear: 0 }); return ev({ k: 'toss' }); };
  /** level B: the rope moves to the next anchor (the left hand drags it there) */
  M.transfer = () => {
    if (lv !== 2 || M.anchor !== 0 || M.s < P.anchors[1] - 6) return null;
    M.anchor = 1; const grade = !M.locked && M.v > 0.25 && M.v < M.limit(M.s) ? 'gold' : M.locked ? 'good' : 'ok'; score(grade); M.transferGrade = grade;
    return ev({ k: 'transfer', grade });
  };
  M.setSplit = (k) => { M.split = Math.max(0, Math.min(1, k)); };
  M.winchBack = (dt) => { if (!M.offRoad) return; M.winch += dt; if (M.winch > 1.6) { M.offRoad = false; M.winch = 0; M.v = 0; M.locked = true; ev({ k: 'back' }); } };
  M.step = (dt) => {
    if (M.phase !== 'down' || M.done || M.offRoad || M.locked) { if (M.locked) M.v = 0; return; }
    const front = M.nextSpot(); const onRoller = front == null || front - M.s > 0.05;
    let brakeF = M.brake * HV.B;
    if (P.two) {   // two ropes: each holds its share; over its limit for 0.7 s it slips (that rope stops holding until let go)
      const need = M.brake, share = [M.split, 1 - M.split], far = Math.abs(M.split - M.splitBest);
      let hold = 0;
      for (let i = 0; i < 2; i++) {
        const load = need * share[i] * (1 + far * 1.4);
        if (load > HV.ropeLimit) { M.ropeOver[i] += dt; if (M.ropeOver[i] > 0.7 && !M.ropeSlip[i]) { M.ropeSlip[i] = true; ev({ k: 'slip', i }); } } else M.ropeOver[i] = Math.max(0, M.ropeOver[i] - dt);
        if (M.brake === 0) M.ropeSlip[i] = false;
        if (!M.ropeSlip[i]) hold += share[i];
      }
      brakeF *= hold;
    }
    if (M.transferring) brakeF = 0;
    let a = HV.g * M.slopeAt(M.s) * 10 * 0.1 - 0.05 - brakeF;
    if (!onRoller) { a -= 8; if (M.v > 0.05) { M.scratches++; M.dmg++; M.v = 0; M.locked = true; return void ev({ k: 'grind' }); } }
    M.v = Math.max(0, M.v + a * dt); M.s += M.v * dt;
    // the rope's end (level B: the first anchor's rope runs out)
    if (P.rope < 900 && M.ropeLeft() <= 0) {
      if (M.v > 1.2) { M.offRoad = true; M.dmg++; M.v = 0; return void ev({ k: 'offroad', why: 'jerk' }); }
      M.s = P.anchors[M.anchor] + P.rope; M.v = 0; M.locked = true; ev({ k: 'ropeEnd' });
    }
    // too fast
    if (M.v > M.limit(M.s)) { M.over += dt; if (M.over > 0.6) { M.offRoad = true; M.dmg++; M.v = 0; M.over = 0; return void ev({ k: 'offroad', why: 'fast', bend: M.limit(M.s) < HV.vmax }); } } else M.over = Math.max(0, M.over - dt * 2);
    // a roller left behind comes free (back to the pile, more worn); a red one breaks under the stone
    for (let i = M.rollers.length - 1; i >= 0; i--) {
      const r = M.rollers[i];
      if (r.wear >= 2 && r.at < M.s - 1 && r.at > M.s - 3 && !r.broke) { r.broke = true; M.scratches++; M.dmg++; ev({ k: 'break' }); }
      if (r.at < M.s - HV.unitsLen - 0.5) { M.rollers.splice(i, 1); if (!r.broke) M.pile.push({ wear: r.wear + 1 }); }
    }
    if (M.s >= P.L) { M.s = P.L; M.done = true; M.phase = 'done'; M.max += 40; if (!M.dmg) M.earned += 40; ev({ k: 'arrive', dest: M.dest }); }
  };
  M.result = () => {
    const q = M.max ? M.earned / M.max : 0; const stars = M.dmg ? (q >= 0.6 ? 2 : 1) : q >= 0.8 ? 3 : q >= 0.55 ? 2 : 1;
    return { stars, q, dmg: M.dmg, perfect: !M.dmg && q >= 0.95, dest: M.dest };
  };
  return M;
}

/* ───────── the view ───────── */
export function hovalaView(K, lv, { onEnd, dests, seed = (Date.now() & 0xffff) } = {}) {
  const M = makeHovala(lv, seed), { g, C } = K, P = M.P;
  const D = dests || [{ id: 'sw', name: 'דרום־מערב', need: 'חסרות אבנים לחומה', opens: 'נדבך חדש' }, { id: 's', name: 'דרום', need: 'הערימה ריקה', opens: 'שורת חומה' }];
  const y0 = 120, yAt = (s) => y0 + s * HV.px * (P.slope * 2.4), xAt = (s) => HV.x0 + s * HV.px;
  const anchorPos = (i) => (P.two ? [xAt(4), yAt(4) + (i ? 34 : -34)] : [xAt(P.anchors[i] + 2), yAt(P.anchors[i] + 2) - 34]);
  let brakeF = null, ropeDrag = null, endT = -1, msg = '', msgT = 0, shake = 0, splitF = null;
  const say = (s) => { msg = s; msgT = 2.8; };
  say('ימין: הקישו לאורך התעלה כדי לנתק את הגוש');
  const MARK = (i) => [120 + i * 34, 150];
  function claim(f) {
    if (M.phase === 'dest') return 'R';
    if (M.phase === 'rope') return Math.hypot(f.x - xAt(M.s), f.y - yAt(M.s)) < 60 ? 'L' : null;
    if (M.phase === 'down') {
      const x = M.nextSpot(); if (x != null && M.locked && Math.hypot(f.x - xAt(x), f.y - yAt(x)) < 30) return 'R';
      if (Math.hypot(f.x - 70, f.y - 330) < 40) return 'L';   // the pile
    }
    if (M.phase === 'detach') return 'R';
    return null;
  }
  function down(f) {
    if (M.done) return;
    if (M.phase === 'detach') {
      if (M.marks < 4) { const e = M.tapMark(); if (e) { K.snd('tap', 0.8 + M.marks * 0.1); K.pop(MARK(M.marks - 1)[0], 130, '✓', '#EEE'); if (M.marks === 4) say('עכשיו קורות עץ יבש לתעלה (ימין)'); } }
      else if (!M.beams) { M.addBeams(); K.snd('thud'); say('ומים על הקורות: העץ תופח והגוש נפרד (ימין)'); }
      else { M.addWater(); K.snd('water'); K.snd('crack'); K.hit(200, 120, 'good', 'free'); say('הגוש חופשי! לאן הוא נוסע?'); }
      return;
    }
    if (M.phase === 'dest') { const i = f.y < 200 ? 0 : 1; M.choose(D[i].id); K.snd('good'); say('שמאל: גררו את החבל אל העוגן שבצד הדרך'); return; }
    if (M.phase === 'rope' && f.hand === 'L') { ropeDrag = { f, to: 0 }; return; }
    if (M.phase !== 'down') return;
    if (f.hand === 'R') {
      if (M.offRoad) { brakeF = { f, y0: f.y, winch: true }; return; }
      const x = M.nextSpot();
      if (x != null && M.locked && Math.hypot(f.x - xAt(x), f.y - yAt(x)) < 30) {
        const e = M.placeRoller();
        if (e && e.k === 'roller') { K.snd('thud'); K.hit(xAt(x), yAt(x) - 30, e.grade, 'stop'); if (e.worn) say('זה גליל שחוק! הוא יישבר מתחת לאבן'); }
        else if (e && e.k === 'tooFar') say('רחוק מדי: התקרבו עוד קצת למקום הגליל');
        return;
      }
      brakeF = { f, y0: f.y }; M.setBrake(0.3); return;
    }
    if (Math.hypot(f.x - 70, f.y - 330) < 40) { if (M.toss()) { K.snd('tick'); say('הגליל השחוק הוצא'); } else say('הגליל העליון עוד טוב'); return; }
    if (P.two) { splitF = f; return; }
    if (P.anchors.length > 1 && M.anchor === 0) { ropeDrag = { f, to: 1 }; M.transferring = true; return; }
  }
  function move(f) {
    if (brakeF && brakeF.f.id === f.id && !brakeF.winch) M.setBrake(0.3 + Math.max(0, f.y - brakeF.y0) / 110);
    if (splitF && splitF.id === f.id) M.setSplit((f.y - 120) / 200);
  }
  function up(f) {
    if (brakeF && brakeF.f.id === f.id) { const was = M.locked; M.setBrake(0); if (!was && M.locked) { K.snd('rope'); shake = 0.35; K.buzz(25); const x = M.nextSpot(); say(x != null && x - M.s < 4 ? 'החבל ננעל. ימין: הקישו על מקום הגליל' : 'החבל ננעל על העוגן'); } brakeF = null; }
    if (splitF && splitF.id === f.id) splitF = null;
    if (ropeDrag && ropeDrag.f.id === f.id) {
      M.transferring = false;
      const [ax, ay] = anchorPos(ropeDrag.to);
      if (Math.hypot(f.x - ax, f.y - ay) < 44) {
        if (ropeDrag.to === 0) { M.attach(); K.snd('rope'); say(P.two ? 'ימין: החזיקו לבלימה. שמאל: חלוקת העומס בין שני החבלים' : 'ימין: החזיקו כדי לבלום. משכו למטה = בלימה חזקה'); }
        else { const e = M.transfer(); if (e) { K.snd('rope'); K.hit(ax, ay - 20, e.grade, 'transfer'); say(e.grade === 'gold' ? 'העברת עוגן בתנועה!' : 'החבל עבר לעוגן השני'); } else say('העוגן השני רחוק עדיין'); }
      }
      ropeDrag = null;
    }
  }
  const seen = new Set();
  function frame(dt, T) {
    if (brakeF && brakeF.winch) M.winchBack(dt);
    M.step(dt);
    for (let i = 0; i < M.events.length; i++) {
      if (seen.has(i)) continue; seen.add(i); const e = M.events[i];
      if (e.k === 'grind') { K.loss(xAt(M.s), yAt(M.s) - 40, 15, 'שריטה'); say('אין גליל! האבן נגררה ונשרטה. עצרו לפני המקום המסומן'); }
      if (e.k === 'break') { K.loss(xAt(M.s), yAt(M.s) - 40, 15, 'גליל נשבר'); }
      if (e.k === 'offroad') { K.loss(xAt(M.s), yAt(M.s) - 40, 30, 'גלישה'); say(e.why === 'jerk' ? 'החבל נגמר בתנופה: האבן קפצה מהדרך. ימין: החזיקו לחילוץ' : e.bend ? 'מהר מדי בעיקול: האבן גלשה. ימין: החזיקו לחילוץ' : 'מהר מדי: האבן גלשה מהדרך. ימין: החזיקו לחילוץ'); }
      if (e.k === 'back') say('חולצה. ממשיכים');
      if (e.k === 'slip') { K.snd('creak'); say('חבל ' + (e.i ? 'תחתון' : 'עליון') + ' מחליק! שנו את החלוקה'); }
      if (e.k === 'ropeEnd') { say('החבל נגמר. שמאל: העבירו אותו לעוגן הבא'); K.snd('rope'); }
      if (e.k === 'arrive') { endT = 0; K.snd('thud'); if (!M.dmg) K.hit(xAt(M.s), yAt(M.s) - 40, 'gold', 'arrive'); say('האבן הגיעה לערימה ב' + (D.find((d) => d.id === M.dest) || {}).name); }
    }
    g.fillStyle = '#3B352C'; g.fillRect(0, 0, 800, 400);
    // the road (gold: the bend's limit; the steep)
    g.beginPath(); g.moveTo(xAt(0), yAt(0)); g.lineTo(xAt(P.L + 6), yAt(P.L + 6)); g.lineTo(xAt(P.L + 6), 400); g.lineTo(xAt(0), 400); g.closePath(); g.fillStyle = '#4C463B'; g.fill();
    K.line([[xAt(0), yAt(0)], [xAt(P.L + 6), yAt(P.L + 6)]], '#9A917F', 4);
    if (P.bend) { K.line([[xAt(P.bend[0]), yAt(P.bend[0]) + 4], [xAt(P.bend[1]), yAt(P.bend[1]) + 4]], '#E09A4A', 6); K.text('עיקול', xAt((P.bend[0] + P.bend[1]) / 2), yAt(P.bend[0]) + 30, 13, '#E09A4A'); }
    K.text('ערימה: ' + (D.find((d) => d.id === M.dest) || { name: '?' }).name, xAt(P.L), yAt(P.L) + 34, 13, C.gold);
    K.rr(xAt(P.L) - 4, yAt(P.L) - 26, 40, 26, 4, 'rgba(232,185,74,.25)', C.gold);
    // the roller places and the rollers
    for (const x of M.spots) { if (x > P.L) continue; const r = M.rollers.find((q) => q.at === x); const X = xAt(x), Y = yAt(x) + 2; if (r) { g.fillStyle = r.broke ? '#5A3A30' : r.wear >= 2 ? C.red : '#B39A70'; g.beginPath(); g.arc(X, Y, 5, 0, 7); g.fill(); } else if (x > M.s - 0.5) { g.strokeStyle = M.locked && x === M.nextSpot() && x - M.s < 4 ? C.gold : '#7E776B'; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.arc(X, Y, M.locked && x === M.nextSpot() ? 12 + 2 * Math.sin(T * 6) : 7, 0, 7); g.stroke(); g.setLineDash([]); } }
    // the anchors and the rope
    const anchors = P.two ? [0, 1] : P.anchors.map((_, i) => i);
    anchors.forEach((i) => { const [ax, ay] = anchorPos(i); K.rr(ax - 6, ay - 14, 12, 28, 3, '#6B5536'); });
    if (M.attached || M.phase === 'down') {
      const sx = xAt(M.s - HV.unitsLen / 2), sy = yAt(M.s - 3) - 18, wob = shake > 0 ? Math.sin(T * 60) * 3 * shake / 0.35 : 0;
      const ropes = P.two ? [0, 1] : [M.anchor];
      ropes.forEach((i) => { const [ax, ay] = anchorPos(i); const col = P.two ? (M.ropeSlip[i] ? C.red : M.ropeOver[i] > 0.2 ? '#F0B060' : '#D9C9A0') : M.transferring ? '#777' : M.locked ? C.gold : '#D9C9A0'; K.line([[ax, ay], [(ax + sx) / 2, (ay + sy) / 2 + 8 + wob], [sx, sy]], col, 2.5); });
    }
    if (shake > 0) shake -= dt;
    if (ropeDrag) { const [ax, ay] = anchorPos(ropeDrag.to); K.line([[xAt(M.s - 3), yAt(M.s - 3) - 18], [ropeDrag.f.x, ropeDrag.f.y]], '#D9C9A0', 2.5); g.strokeStyle = C.gold; g.lineWidth = 2; g.beginPath(); g.arc(ax, ay, 22 + 3 * Math.sin(T * 6), 0, 7); g.stroke(); }
    if (M.phase === 'rope' && !ropeDrag) { const [ax, ay] = anchorPos(0); g.strokeStyle = C.gold; g.lineWidth = 2; g.beginPath(); g.arc(ax, ay, 20 + 3 * Math.sin(T * 6), 0, 7); g.stroke(); }
    if (lv === 2 && M.anchor === 0 && M.phase === 'down' && M.s > P.anchors[1] - 10) { const [ax, ay] = anchorPos(1); g.strokeStyle = C.gold; g.lineWidth = 2; g.beginPath(); g.arc(ax, ay, 20 + 3 * Math.sin(T * 6), 0, 7); g.stroke(); }
    // the stone
    const ang = Math.atan2(yAt(1) - yAt(0), HV.px), sx = xAt(M.s - HV.unitsLen), sy = yAt(M.s - HV.unitsLen);
    g.save(); g.translate(sx, sy); g.rotate(ang); K.rr(0, -38, HV.unitsLen * HV.px, 36, 4, M.offRoad ? '#8E6E5E' : C.rock, '#5A544A');
    for (let i = 0; i < M.scratches; i++) K.line([[8 + i * 9, -30], [16 + i * 9, -12]], '#E8D8C0', 1.5);
    g.restore();
    if (M.phase === 'detach') { for (let i = 0; i < 4; i++) { const [x, y] = MARK(i); g.fillStyle = i < M.marks ? '#EEE' : C.gold; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } K.rr(90, 100, 180, 60, 6, null, '#AAA'); K.text(M.marks < 4 ? 'תעלה' : !M.beams ? 'קורות' : 'מים', 180, 90, 14, C.gold); }
    if (M.phase === 'dest') D.forEach((d, i) => { const y = i ? 260 : 140; K.rr(430, y - 50, 330, 100, 16, 'rgba(232,185,74,.18)', C.gold); K.text('← ' + d.name, 595, y - 22, 22, C.gold, 'center', 900); K.text('חסר: ' + d.need, 595, y + 6, 14); K.text('ייפתח: ' + d.opens, 595, y + 28, 13, '#CFC6B8'); });
    // the gauges: speed (with its limit) and brake
    if (M.phase === 'down') {
      const lim = M.limit(M.s), sp = Math.min(1.3, M.v / lim);
      K.rr(560, 50, 200, 16, 6, 'rgba(0,0,0,.4)'); K.rr(560, 50, 200 * Math.min(1, sp), 16, 6, sp > 1 ? C.red : sp > 0.8 ? '#F0B060' : C.green); K.line([[560 + 200 / 1.0 * 1, 46], [760, 70]], '#FFF', 1);
      K.text('מהירות', 530, 58, 12, '#DDD'); K.text(M.locked ? 'החבל נעול' : M.offRoad ? 'מחלצים…' : '', 660, 84, 13, M.locked ? C.gold : C.red);
      K.rr(770, 120, 14, 160, 6, 'rgba(0,0,0,.4)'); K.rr(770, 280 - 160 * M.brake, 14, 160 * M.brake, 6, '#D9C9A0'); K.text('בלימה', 777, 296, 11, '#DDD');
      if (P.two) { [0, 1].forEach((i) => { const load = M.brake * (i ? 1 - M.split : M.split) * (1 + Math.abs(M.split - M.splitBest) * 1.4) / HV.ropeLimit; K.rr(20 + i * 50, 60, 30, 100, 6, 'rgba(0,0,0,.4)'); K.rr(20 + i * 50, 160 - Math.min(100, load * 70), 30, Math.min(100, load * 70), 6, load > 1 ? C.red : load > 0.8 ? '#F0B060' : '#D9C9A0'); K.line([[18 + i * 50, 90], [52 + i * 50, 90]], '#FFF', 1); K.text(i ? 'תחתון' : 'עליון', 35 + i * 50, 172, 11); }); }
      // the pile of rollers (the left hand tosses a worn one)
      K.rr(30, 306, 80, 46, 10, 'rgba(0,0,0,.35)', '#8A7F6E'); M.pile.slice(0, 5).forEach((r, i) => { g.fillStyle = r.wear >= 2 ? C.red : r.wear ? '#C9A974' : '#E0CFA4'; g.beginPath(); g.arc(46 + i * 12, 330, 5, 0, 7); g.fill(); }); K.text('גלילים', 70, 296, 11, '#DDD');
    }
    K.handTag('L', M.phase === 'rope' ? 'חבל לעוגן' : P.two ? 'חלוקת עומס' : lv === 2 && M.anchor === 0 ? 'העברת עוגן' : 'זריקת גליל שחוק', M.phase === 'rope' || (lv === 2 && M.anchor === 0 && M.s > P.anchors[1] - 10) || P.two);
    K.handTag('R', M.phase === 'detach' ? 'הקשה' : M.phase === 'dest' ? 'בחירת יעד' : M.offRoad ? 'חילוץ (החזיקו)' : M.locked && M.nextSpot() != null && M.nextSpot() - M.s < 4 ? 'הנחת גליל' : 'בלימה (החזיקו)', M.phase !== 'rope');
    K.scoreBar(`מהמחצבה לאתר · רמה ${'אבג'[lv - 1]}`);
    if (msgT > 0) { msgT -= dt; K.hint(msg); }
    if (endT >= 0) { endT += dt; if (endT > 1.8 && onEnd) { const r = M.result(); r.words = M.dmg ? 'האבן הגיעה, עם נזק' : 'האבן הגיעה שלמה לערימה'; onEnd(r); onEnd = null; } }
  }
  return { claim, down, move, up, frame, M };
}
