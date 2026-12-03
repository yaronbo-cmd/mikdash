/* ── build 139 ── h139/bkia.js — minigame 1, "מבקעים את הסלע + המצפן" (spec §3.1; Teardown: the material answers the tool).
 * The model is pure (makeBkia: no screen; test/h139-models.test.mjs plays it); bkiaView draws it on the kit and reads the two hands.
 *  · the compass (left): rotates the break line; it shows the line and the height difference of its two ends from the target level.
 *    The rock's own grain (the vein) is the angle it wants to split along; the line locks at the first tool.
 *  · level A, wedges (right): drag a wedge into the channel, strike it 2–3 times — the swing's length is the blow's strength; the
 *    sound and the hairline crack show the depth. Every slot's hardness is hidden. After all wedges, ONE separation blow; the crack
 *    opens by the wedges' state, not by a fixed animation.
 *  · level B, fire and water: a heat map spreads unevenly; the fire goes on one of three spots; when the weak point ON THE LINE glows,
 *    drag the water TO IT. Water on the wrong spot = the crack runs another way. (The fire: המחשה, no find on the site.)
 *  · level C, both: wedges for the direction, fire and water for the depth. The wrong order (fire before the wedges) = the crack forks.
 * Damage: a wedge driven too deep chips the face; a split below the level leaves a crater that needs fill; a runaway crack.
 */
export const BK = {
  cx: 400, cy: 210, half: 230,          // the rock's middle and its half width (dp); the target level is y = cy
  pxPerAmah: 46,                        // the compass's height difference shown in amot (המחשה)
  band: [0.72, 0.97], gold: [0.8, 0.92], over: 1.0,
  slotsT: { 1: [-0.62, -0.2, 0.2, 0.62], 3: [-0.55, 0, 0.55] },
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

export function makeBkia(lv = 1, seed = 1) {
  const R = rng(seed * 7919 + lv);
  const vein = (R() < 0.5 ? -1 : 1) * (4 + R() * 9);           // the grain's angle (degrees)
  const M = {
    lv, phase: 'compass', ang: 0, vein, locked: false, compassGrade: null,
    slots: [], active: -1, fires: [], fire: -1, heat: null, weak: null, watered: null, order: [], split: null,
    events: [], earned: 0, max: 0, dmg: 0, fork: false, done: false,
  };
  const ev = (e) => { M.events.push(e); return e; };
  if (lv !== 2) {
    const T = lv === 1 ? BK.slotsT[1] : BK.slotsT[3];
    M.slots = T.map((t) => ({ t, hard: 0.72 + R() * 0.62, depth: 0, placed: false, state: 'empty', strikes: 0 }));
  }
  if (lv >= 2) {   // three fire spots near the line: one near the grain's path (the best), two off it
    const best = Math.floor(R() * 3);
    M.fires = [0, 1, 2].map((i) => { const t = -0.55 + i * 0.55; const off = i === best ? 26 : 62 + R() * 20; return { t, off: (i % 2 ? 1 : -1) * off, best: i === best }; });
  }
  /** the compass: a delta in degrees (left hand); before the first tool only */
  M.turn = (d) => { if (M.locked) return; M.ang = Math.max(-25, Math.min(25, M.ang + d)); };
  M.err = () => M.ang - M.vein;
  /** the two ends' height difference from the target level, in amot (+ = above) — the grain decides where the split really runs */
  M.ends = () => { const e = Math.tan(M.err() * Math.PI / 180) * BK.half / BK.pxPerAmah; return [-e, e]; };
  M.lock = () => {
    if (M.locked) return null; M.locked = true; const a = Math.abs(M.err());
    M.compassGrade = a < 1.2 ? 'gold' : a < 3 ? 'good' : 'ok'; M.max += 40; M.earned += { gold: 40, good: 20, ok: 10 }[M.compassGrade];
    M.phase = 'tools'; return ev({ k: 'compass', grade: M.compassGrade, err: a });
  };
  /** where a slot or a fire spot is on the screen (on the locked line) */
  M.at = (t, off = 0) => { const a = M.ang * Math.PI / 180; return [BK.cx + Math.cos(a) * t * BK.half - Math.sin(a) * off, BK.cy + Math.sin(a) * t * BK.half + Math.cos(a) * off]; };
  M.place = (i) => {
    const s = M.slots[i]; if (!s || s.placed) return null; M.lock(); s.placed = true; s.state = 'in'; M.active = i;
    if (M.fire >= 0) M.fork = true;   // level C: the fire went on before the wedges
    M.order.push('w'); return ev({ k: 'place', i });
  };
  /** a strike on the active wedge; power 0..1 from the swing's length */
  M.strike = (power, i = M.active) => {
    const s = M.slots[i]; if (!s || !s.placed || s.state === 'chipped' || M.split) return null;
    s.strikes++; s.depth += Math.max(0.15, Math.min(1, power)) * 0.42 / s.hard;
    if (s.depth > BK.over) { s.state = 'chipped'; M.dmg++; return ev({ k: 'chip', i, depth: s.depth }); }
    s.state = s.depth >= BK.band[0] ? 'seated' : 'in';
    return ev({ k: 'strike', i, depth: s.depth, seated: s.state === 'seated' });
  };
  M.allPlaced = () => M.slots.every((s) => s.placed);
  // ── fire and water (levels B, C): a heat field over the rock, faster along the grain ──
  const NX = 24, NY = 12, x0 = BK.cx - BK.half, y0 = BK.cy - 120, cw = (2 * BK.half) / NX, ch = 240 / NY;
  M.grid = { NX, NY, x0, y0, cw, ch };
  const veinDist = (x, y) => { const a = M.vein * Math.PI / 180; return Math.abs(-(x - BK.cx) * Math.sin(a) + (y - BK.cy) * Math.cos(a)); };
  M.light = (i) => {
    if (M.fire >= 0 || !M.fires[i]) return null; M.lock(); M.fire = i; M.order.push('f');
    if (M.lv === 3 && !M.allPlaced()) M.fork = true;
    M.heat = new Float32Array(NX * NY); M.cond = new Float32Array(NX * NY);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const px = x0 + (x + 0.5) * cw, py = y0 + (y + 0.5) * ch; M.cond[y * NX + x] = 0.25 + 0.75 * Math.exp(-((veinDist(px, py) / 18) ** 2)) + 0.1 * Math.sin(x * 1.7 + y * 2.3) ** 2; }
    M.src = M.at(M.fires[i].t, M.fires[i].off); M.heatT = 0;
    return ev({ k: 'fire', i, best: M.fires[i].best });
  };
  M.step = (dt) => {
    if (!M.heat || M.watered) return;
    M.heatT += dt; const H = M.heat, Cd = M.cond, n = new Float32Array(H.length);
    const sx = Math.floor((M.src[0] - x0) / cw), sy = Math.floor((M.src[1] - y0) / ch);
    for (let k = 0; k < 3; k++) {
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
        const i = y * NX + x; let s = 0, c = 0;
        if (x > 0) { s += H[i - 1] * Cd[i - 1]; c += Cd[i - 1]; } if (x < NX - 1) { s += H[i + 1] * Cd[i + 1]; c += Cd[i + 1]; }
        if (y > 0) { s += H[i - NX] * Cd[i - NX]; c += Cd[i - NX]; } if (y < NY - 1) { s += H[i + NX] * Cd[i + NX]; c += Cd[i + NX]; }
        n[i] = H[i] + (s / Math.max(0.01, c) - H[i]) * Math.min(1, Cd[i] * dt * 9) - H[i] * 0.02 * dt;
      }
      if (sx >= 0 && sx < NX && sy >= 0 && sy < NY) n[sy * NX + sx] = 1;
      H.set(n);
    }
    // the weak point: the hottest place ON THE LOCKED LINE where the grain carries the heat (not the fire's own glow)
    let best = -1, bt = 0;
    for (let k = -0.7; k <= 0.7; k += 0.05) {
      const [px, py] = M.at(k); const gx = Math.floor((px - x0) / cw), gy = Math.floor((py - y0) / ch); if (gx < 0 || gx >= NX || gy < 0 || gy >= NY) continue;
      const v = H[gy * NX + gx] * Math.exp(-((veinDist(px, py) / 16) ** 2)); if (v > best) { best = v; bt = k; }
    }
    M.weak = { t: bt, glow: Math.min(1, best * 3.2), at: M.at(bt) };
  };
  M.heatAt = (x, y) => (M.heat ? M.heat[y * NX + x] : 0);
  /** the water poured at (x, y) */
  M.pour = (x, y) => {
    if (!M.weak || M.watered) return null; M.order.push('m');
    const d = Math.hypot(x - M.weak.at[0], y - M.weak.at[1]); const ready = M.weak.glow > 0.45;
    const fireBest = M.fires[M.fire].best;
    let grade;
    if (!ready || d > 34) { grade = 'miss'; M.dmg++; }
    else grade = d < 13 && fireBest && M.weak.glow > 0.7 ? 'gold' : 'good';
    M.max += 40 + 20; M.earned += grade === 'gold' ? 40 : grade === 'good' ? 20 : 0; M.earned += fireBest ? 20 : 10;
    M.watered = { x, y, d, grade };
    return ev({ k: 'water', grade, d, ready });
  };
  M.canSplit = () => !M.split && (M.lv === 1 ? M.allPlaced() : M.lv === 2 ? !!M.watered : M.allPlaced() && !!M.watered);
  /** the separation blow: the crack opens by the wedges' state, the compass and the water */
  M.blow = () => {
    if (!M.canSplit()) return null;
    let under = 0, gold = 0;
    for (const s of M.slots) {
      M.max += 40;
      if (s.state === 'chipped') continue;
      if (s.depth >= BK.gold[0] && s.depth <= BK.gold[1]) { gold++; M.earned += 40; s.grade = 'gold'; }
      else if (s.depth >= BK.band[0]) { M.earned += 20; s.grade = 'good'; }
      else { under++; M.earned += 10; s.grade = 'ok'; }
    }
    const a = Math.abs(M.err()), miss = M.watered && M.watered.grade === 'miss';
    let kind = 'clean';
    if (M.fork) kind = 'fork';
    else if (miss) kind = 'runaway';
    else if (a > 4.5 && M.ends().some((e) => e < -0.35)) kind = 'crater';
    else if (under > 0 || a > 3) kind = 'hump';
    if (kind === 'crater' || kind === 'fork') M.dmg++;
    const clean = kind === 'clean' && !M.slots.some((s) => s.state === 'chipped');
    M.max += 40; if (clean) M.earned += 40; else if (kind === 'hump') M.earned += 10;
    M.split = { kind, clean, under, gold }; M.phase = 'done'; M.done = true;
    return ev({ k: 'blow', kind, clean });
  };
  M.result = () => {
    const q = M.max ? M.earned / M.max : 0; const stars = M.dmg ? Math.min(2, q >= 0.6 ? 2 : 1) : q >= 0.85 ? 3 : q >= 0.6 ? 2 : 1;
    const perfect = !M.dmg && M.split && M.split.clean && M.compassGrade === 'gold' && M.slots.every((s) => s.grade === 'gold') && (!M.watered || M.watered.grade === 'gold');
    return { stars, q, dmg: M.dmg, perfect, kind: M.split && M.split.kind };
  };
  return M;
}

/* ───────── the view ───────── */
export function bkiaView(K, lv, { onEnd, seed = (Date.now() & 0xffff) } = {}) {
  const M = makeBkia(lv, seed), { g, C } = K;
  const TRAY = { w: [720, 300], water: [720, 230] };
  let drag = null, swing = null, crackT = 0, endT = -1, msg = '', msgT = 0;
  const say = (s) => { msg = s; msgT = 2.6; };
  const words = {
    clean: 'הסלע נבקע נקי לאורך הקו, בדיוק על המפלס', hump: 'נבקע, אבל נשארה גבשושית מעל המפלס', crater: 'הבקיעה ירדה מתחת למפלס: נשאר מכתש שצריך למלא',
    runaway: 'הסדק ברח לכיוון אחר', fork: 'הסדר הפוך: האש לפני הטריזים, והסדק התפצל',
  };
  function claim(f) {
    // a finger that starts on the wedge tray, on the water jar or on a fire spot is the right hand (the action), wherever it is
    if (Math.hypot(f.x - TRAY.w[0], f.y - TRAY.w[1]) < 44 || Math.hypot(f.x - TRAY.water[0], f.y - TRAY.water[1]) < 44) return 'R';
    if (M.fire < 0) for (const fs of M.fires) { const [x, y] = M.at(fs.t, fs.off); if (Math.hypot(f.x - x, f.y - y) < 30) return 'R'; }
    for (let i = 0; i < M.slots.length; i++) { const s = M.slots[i]; if (s.placed && f.x < 400) { const [x, y] = M.at(s.t); if (Math.hypot(f.x - x, f.y - y) < 30) return 'L'; } }
    return null;
  }
  function down(f) {
    if (M.done) return;
    if (f.hand === 'L') {   // a tap on a placed wedge makes it the active one (left = choose and place)
      for (let i = 0; i < M.slots.length; i++) { const s = M.slots[i]; if (!s.placed) continue; const [x, y] = M.at(s.t); if (Math.hypot(f.x - x, f.y - y) < 30) { M.active = i; K.snd('tick'); return; } }
      drag = { f, kind: 'compass', x: f.x, y: f.y }; return;
    }
    if (Math.hypot(f.x - TRAY.w[0], f.y - TRAY.w[1]) < 44 && M.slots.some((s) => !s.placed)) { drag = { f, kind: 'wedge' }; return; }
    if (Math.hypot(f.x - TRAY.water[0], f.y - TRAY.water[1]) < 44 && M.fire >= 0 && !M.watered) { drag = { f, kind: 'water' }; return; }
    if (M.fire < 0) for (let i = 0; i < M.fires.length; i++) { const [x, y] = M.at(M.fires[i].t, M.fires[i].off); if (Math.hypot(f.x - x, f.y - y) < 30) { const e = M.light(i); if (e) { K.snd('fire'); say(M.fork ? 'רגע… האש לפני הטריזים?' : 'האש בוערת. חכו שהנקודה החלשה על הקו תזהר'); } return; } }
    swing = { f, y0: f.y, x0: f.x };   // a strike (or the separation blow): the swing's length is its strength
  }
  function move(f) {
    if (drag && drag.f.id === f.id && drag.kind === 'compass') { M.turn((f.y - drag.y) * -0.06 + (f.x - drag.x) * 0.02); drag.x = f.x; drag.y = f.y; }
  }
  function up(f) {
    if (drag && drag.f.id === f.id) {
      if (drag.kind === 'wedge') {
        let bi = -1, bd = 40; M.slots.forEach((s, i) => { if (s.placed) return; const [x, y] = M.at(s.t); const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; bi = i; } });
        if (bi >= 0) { const e = M.place(bi); K.snd('thud'); if (e && M.fork) say('הטריז נכנס אחרי האש: הסדק יתפצל'); }
      } else if (drag.kind === 'water') {
        const e = M.pour(f.x, f.y); if (e) { K.snd('water'); if (e.grade === 'miss') { K.loss(f.x, f.y, 20, 'הסדק ברח'); say(e.ready ? 'לא בנקודה החלשה: הסדק ברח הצידה' : 'מוקדם מדי: הסלע עוד לא התחמם שם'); } else { K.hit(f.x, f.y, e.grade, 'water'); say(e.grade === 'gold' ? 'בדיוק בנקודה החלשה!' : 'קרוב לנקודה החלשה'); } }
      } else if (drag.kind === 'compass' && M.fire < 0 && !M.slots.some((s) => s.placed)) { /* stays open until the first tool */ }
      drag = null; return;
    }
    if (swing && swing.f.id === f.id) {
      const len = Math.max(0, f.y - swing.y0), tap = len < 10 && Math.abs(f.x - swing.x0) < 10;
      const power = tap ? 0.45 : Math.min(1, 0.2 + len / 140);
      if (M.canSplit() && (M.lv === 2 || len > 90 || M.active < 0)) blow();
      else if (M.active >= 0) {
        const e = M.strike(power);
        if (e && e.k === 'chip') { K.loss(...M.at(M.slots[e.i].t), 20, 'שבב נשבר'); K.snd('crack'); crackT = 0.4; say('חזק מדי: הטריז שבר שבב מהפנים'); }
        else if (e) { K.snd(e.seated ? 'ting' : 'tap', 0.7 + e.depth * 0.7); crackT = 0.25; }
        if (M.allPlaced() && M.slots.every((s) => s.state !== 'in') && M.lv !== 3) say('כל הטריזים יושבים. מכת הפרדה: החלקה ארוכה למטה ביד ימין');
      }
      swing = null;
    }
  }
  function gradeCompass() { const [x, y] = M.at(-0.9); K.hit(x, y - 20, M.compassGrade, 'compass'); }
  function blow() {
    const e = M.blow(); if (!e) return; K.snd('crack'); K.buzz(60); crackT = 1; endT = 0;
    M.slots.forEach((s) => { if (s.grade) K.hit(...M.at(s.t, -28), s.grade, 'wedge'); });
    if (e.clean) K.hit(BK.cx, BK.cy - 60, 'gold', 'clean'); else if (e.kind === 'crater') K.loss(BK.cx, BK.cy + 40, 30, 'מכתש');
    else if (e.kind === 'fork') K.loss(BK.cx, BK.cy + 40, 20, 'הסדק התפצל');
    say(words[e.kind]);
  }
  let shownC = false, t0 = -1;
  function frame(dt, T) {
    if (t0 < 0) { t0 = T; say('שמאל: סובבו את המצפן עד ששני קצוות הקו על 0.0'); }
    if (M.locked && !shownC) { shownC = true; gradeCompass(); }
    M.step(dt);
    // the sky and the hill
    g.fillStyle = '#3B352C'; g.fillRect(0, 0, 800, 400);
    g.fillStyle = '#4A443A'; g.fillRect(0, 300, 800, 100);
    // the rock (above the level it is to go; after the split its top slides off)
    const off = endT >= 0 && M.split ? Math.min(1, endT / 1.4) : 0;
    const a = M.ang * Math.PI / 180, ts = Math.tan(a);
    const top = [[BK.cx - BK.half, 120], [BK.cx - 120, 92], [BK.cx + 60, 86], [BK.cx + BK.half, 112]];
    const cut = (x) => BK.cy + (x - BK.cx) * ts;
    // the lower part (stays): from the cut line down to the ground
    g.beginPath(); g.moveTo(BK.cx - BK.half, cut(BK.cx - BK.half)); g.lineTo(BK.cx + BK.half, cut(BK.cx + BK.half)); g.lineTo(BK.cx + BK.half, 330); g.lineTo(BK.cx - BK.half, 330); g.closePath(); g.fillStyle = C.rock2; g.fill();
    // the upper part
    g.save(); if (off) { g.translate(off * 260, -off * 40 + off * off * 120); g.rotate(off * 0.25); }
    g.beginPath(); g.moveTo(BK.cx - BK.half, cut(BK.cx - BK.half)); top.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(BK.cx + BK.half, cut(BK.cx + BK.half)); g.closePath(); g.fillStyle = C.rock; g.fill();
    g.restore();
    if (M.split && (M.split.kind === 'hump')) { g.fillStyle = C.rock; g.beginPath(); g.ellipse(BK.cx + 40, cut(BK.cx + 40), 70, 16, a, Math.PI, 0); g.fill(); }
    if (M.split && M.split.kind === 'crater') { g.fillStyle = '#2B2620'; g.beginPath(); g.ellipse(BK.cx + 120, cut(BK.cx + 120) + 6, 60, 20, a, 0, Math.PI); g.fill(); }
    // the grain: a faint lighter line (the rock tells its way)
    const va = M.vein * Math.PI / 180; g.globalAlpha = 0.35; K.line([[BK.cx - BK.half, BK.cy - Math.tan(va) * BK.half], [BK.cx + BK.half, BK.cy + Math.tan(va) * BK.half]], '#D8D0C0', 3, [10, 6]); g.globalAlpha = 1;
    // the heat
    if (M.heat) {
      const { NX, NY, x0, y0, cw, ch } = M.grid;
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const h = M.heatAt(x, y); if (h < 0.03) continue; g.fillStyle = `rgba(255,${Math.round(140 - h * 100)},40,${Math.min(0.7, h * 0.9)})`; g.fillRect(x0 + x * cw, y0 + y * ch, cw + 0.5, ch + 0.5); }
      if (M.weak && M.weak.glow > 0.2 && !M.watered) { const p = 0.5 + 0.5 * Math.sin(T * 6); g.strokeStyle = `rgba(255,240,180,${M.weak.glow * p})`; g.lineWidth = 3; g.beginPath(); g.arc(M.weak.at[0], M.weak.at[1], 12 + 6 * p, 0, 7); g.stroke(); }
    }
    // the target level (gold) and the compass line
    K.line([[BK.cx - BK.half - 30, BK.cy], [BK.cx + BK.half + 30, BK.cy]], C.gold, 2, [8, 6]); K.text('מפלס היעד', BK.cx - BK.half - 4, BK.cy - 12, 12, C.gold, 'right');
    if (!M.split) {
      K.line([[BK.cx - BK.half, cut(BK.cx - BK.half)], [BK.cx + BK.half, cut(BK.cx + BK.half)]], M.locked ? '#FFFFFF' : '#FFF3C4', M.locked ? 2 : 3);
      const [e1, e2] = M.ends(); const lab = (v) => (Math.abs(v) < 0.05 ? '0.0' : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1));
      K.text(lab(e1) + ' אמה', BK.cx - BK.half + 40, cut(BK.cx - BK.half) + 18, 13, Math.abs(e1) < 0.15 ? C.green : '#FFD9A0');
      K.text(lab(e2) + ' אמה', BK.cx + BK.half - 40, cut(BK.cx + BK.half) + 18, 13, Math.abs(e2) < 0.15 ? C.green : '#FFD9A0');
      // the compass rose (left hand)
      g.save(); g.translate(70, 150); K.rr(-52, -52, 104, 104, 52, 'rgba(0,0,0,.35)', M.locked ? '#888' : C.gold); g.rotate(a); K.line([[-40, 0], [40, 0]], M.locked ? '#CCC' : C.gold, 4); g.fillStyle = C.gold; g.beginPath(); g.moveTo(40, 0); g.lineTo(28, -7); g.lineTo(28, 7); g.fill(); g.restore();
      K.text(M.locked ? 'המצפן נעול' : 'מצפן', 70, 218, 13, M.locked ? '#BBB' : C.gold);
    }
    // the slots and the wedges, their hairline cracks
    M.slots.forEach((s, i) => {
      const [x, y] = M.at(s.t);
      if (!s.placed) { if (!M.split) { K.rr(x - 9, y - 4, 18, 8, 3, 'rgba(0,0,0,.4)'); } return; }
      const crack = Math.min(1.1, s.depth) * 46, col = s.state === 'chipped' ? C.red : s.depth >= BK.band[0] ? '#FFF7DA' : '#CFC8BA';
      if (!M.split) { K.line([[x, y], [x + Math.sin(a) * -crack * 0.2, y + crack]], col, 1.5); K.line([[x, y], [x - crack * 0.6, y + Math.sin(a) * -crack * 0.6]], col, 1); K.line([[x, y], [x + crack * 0.6, y + Math.sin(a) * crack * 0.6]], col, 1); }
      const sink = Math.min(1, s.depth) * 14;
      g.fillStyle = i === M.active && !M.split ? C.gold : '#B8AE9C'; g.beginPath(); g.moveTo(x - 8, y - 22 + sink); g.lineTo(x + 8, y - 22 + sink); g.lineTo(x, y + sink - 2); g.closePath(); g.fill();
      if (s.state === 'chipped') { g.fillStyle = C.red; g.beginPath(); g.arc(x + 10, y + 12, 5, 0, 7); g.fill(); }
    });
    // the fire spots
    M.fires.forEach((fs, i) => { const [x, y] = M.at(fs.t, fs.off); if (M.fire === i) { const p = Math.sin(T * 12) * 3; g.fillStyle = '#FF8A2A'; g.beginPath(); g.moveTo(x - 10, y + 8); g.quadraticCurveTo(x, y - 26 + p, x + 10, y + 8); g.fill(); } else if (M.fire < 0) { g.strokeStyle = '#FFB070'; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); g.setLineDash([]); K.text('אש', x, y, 11, '#FFB070'); } });
    // the tray (right hand)
    if (M.slots.some((s) => !s.placed)) { K.rr(TRAY.w[0] - 40, TRAY.w[1] - 30, 80, 60, 12, 'rgba(0,0,0,.35)', '#B8AE9C'); K.text('טריז ×' + M.slots.filter((s) => !s.placed).length, TRAY.w[0], TRAY.w[1], 14, '#EDE5D6'); }
    if (M.fire >= 0 && !M.watered) { K.rr(TRAY.water[0] - 40, TRAY.water[1] - 30, 80, 60, 12, 'rgba(20,40,70,.5)', C.water); K.text('מים', TRAY.water[0], TRAY.water[1], 15, '#CFE4FA'); }
    if (drag && drag.kind === 'wedge') { const f = drag.f; g.fillStyle = C.gold; g.beginPath(); g.moveTo(f.x - 8, f.y - 22); g.lineTo(f.x + 8, f.y - 22); g.lineTo(f.x, f.y); g.fill(); }
    if (drag && drag.kind === 'water') { g.fillStyle = C.water; g.beginPath(); g.arc(drag.f.x, drag.f.y, 10, 0, 7); g.fill(); }
    if (swing) { const len = Math.max(0, swing.f.y - swing.y0); K.rr(770, 120, 14, 160, 6, 'rgba(0,0,0,.4)'); K.rr(770, 120 + 160 - Math.min(160, len), 14, Math.min(160, len), 6, len > 90 && M.canSplit() ? C.gold : '#DDD'); }
    if (crackT > 0) crackT -= dt;
    // the hands' words and the hint
    const wedgesLeft = M.slots.some((s) => !s.placed);
    K.handTag('L', M.locked ? (M.slots.length ? 'בחירת טריז' : '—') : 'סיבוב המצפן', !M.locked);
    K.handTag('R', M.canSplit() ? 'מכת הפרדה ↓' : wedgesLeft ? 'גרירת טריז' : M.fire >= 0 && !M.watered ? 'גרירת מים' : M.fires.length && M.fire < 0 ? 'הדלקת אש' : 'הקשה על הטריז', M.locked || M.lv >= 2);
    K.scoreBar(`מבקעים את הסלע · רמה ${'אבג'[lv - 1]}`);
    if (msgT > 0) { msgT -= dt; K.hint(msg); }
    if (endT >= 0) { endT += dt; if (endT > 2.2 && onEnd) { const r = M.result(); r.words = words[M.split.kind]; onEnd(r); onEnd = null; } }
  }
  return { claim, down, move, up, frame, M };
}
