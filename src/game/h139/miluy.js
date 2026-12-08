/* ── build 139 ── h139/miluy.js — minigame 4, "ממלאים את העמק" (spec §3.4; Construction Simulator, Terra Nil; Manor Lords: oxen).
 * The view: a cut through the ground beside the wall — the fill's height, what is not yet pressed (soft, hatched), the pressure on the
 * wall. The cycle: the LEFT hand sends an ox wagon to one of two dumping points; the RIGHT hand holds to dump (as long as it holds);
 * then one roller pass (the left hand drags the roller across) presses the top — a layer thicker than the roller can press leaves soft
 * earth buried below, and the oxen's check (they walk over the surface) finds it: a soft place sinks and stays a hollow until filled
 * and pressed again. Fill is allowed only up to the SAFE LINE marked on the wall (the wall's courses decide it).
 * Levels: A the level — reach the target height; B two sides of an inner wall, filled in turns: one side too fast leans the wall (seen
 * in the cut); C the water: three possible outlets (the waste pit — right; the wall's foot — wrong; the fill's middle — wrong), none
 * marked; the left hand draws the channel's course to an outlet, the right hand digs along it (the further the finger is pulled down,
 * the deeper), the cut shows the depth and the slope at every point; then the rain — the water really runs by the channel: too shallow
 * overflows, a slope the wrong way leaves a puddle that softens the fill (a hollow), an outlet at the wall's foot cracks it (medium);
 * a good channel to the pit = 40, and the permanent mark (Terra Nil): the level line lights in gold along the fill, the last hollows
 * level out, the surface turns pressed, the channel stays lined in stone — "העמק יציב".
 */
export const ML = { N: 12, cw: 46, x0: 168, base: 350, uy: 22, T: 8, rollDepth: 0.9, load: 7, rate: 3.2, repose: 0.7 };
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

export function makeMiluy(lv = 1, seed = 1, opt = {}) {
  const R = rng(seed * 32452843 + lv), N = ML.N;
  const ground = Array.from({ length: N }, (_, i) => Math.max(0, 0.6 * i - 0.6 + (R() - 0.5) * 0.6));
  const safe = opt.safe != null ? opt.safe : ML.T;
  const M = {
    lv, N, ground, fill: new Array(N).fill(0), soft: new Array(N).fill(0), buried: new Array(N).fill(0), hollow: new Array(N).fill(0),
    safe, T: ML.T, points: lv === 2 ? [2, 9] : [3, 8], wagon: null, wagonsSent: 0, tilt: 0, cracked: 0,
    phase: lv === 3 ? 'plan' : 'fill', rolling: null, layers: 0, events: [], earned: 0, max: 0, dmg: 0, done: false, stable: false,
  };
  const ev = (e) => { M.events.push(e); return e; };
  M.top = (i) => M.ground[i] + M.fill[i];
  M.cap = () => Math.min(M.safe, M.T + 0.3);
  M.send = (p) => { if (M.phase !== 'fill' || M.rolling) return null; if (M.wagon && M.wagon.left > 0.2) { M.wagon.at = p; return ev({ k: 'move', p }); } M.wagon = { at: p, left: ML.load }; M.wagonsSent++; return ev({ k: 'send', p }); };
  const relax = (lo, hi) => {   // earth flows to the angle of repose inside [lo, hi]
    for (let it = 0; it < 30; it++) { let moved = false;
      for (let i = lo; i < hi; i++) { const d = M.top(i) - M.top(i + 1); if (Math.abs(d) > ML.repose) { const m = (Math.abs(d) - ML.repose) / 2; const [a, b] = d > 0 ? [i, i + 1] : [i + 1, i]; const take = Math.min(m, M.fill[a]); if (take <= 0) continue; M.fill[a] -= take; M.fill[b] += take; M.soft[b] += take; M.soft[a] = Math.max(0, M.soft[a] - take); moved = true; } }
      if (!moved) break; }
  };
  const cell = (i) => (lv === 2 ? (i < 6 ? [0, 5] : [6, 11]) : [0, N - 1]);
  /** the right hand dumps the wagon at its point for dt seconds */
  M.dump = (dt) => {
    if (M.phase !== 'fill' || !M.wagon || M.wagon.left <= 0) return 0;
    const i = M.wagon.at, [lo, hi] = cell(i); let v = Math.min(M.wagon.left, ML.rate * dt);
    if (M.top(i) >= M.cap()) { return ev({ k: 'full', i }) && 0; }
    M.wagon.left -= v; M.fill[i] += v; M.soft[i] += v; relax(lo, hi);
    for (let k = lo; k <= hi; k++) if (M.top(k) > M.cap()) { const ex = M.top(k) - M.cap(); M.fill[k] -= ex; M.soft[k] = Math.max(0, M.soft[k] - ex); M.wagon.left += ex * 0.9; }
    if (lv === 2) M.lean(dt);
    return v;
  };
  M.side = (a, b) => { let s = 0; for (let i = a; i <= b; i++) s += M.top(i); return s / (b - a + 1); };
  M.lean = (dt) => {
    const d = M.side(0, 5) - M.side(6, 11);
    if (Math.abs(d) > 1.1) M.tilt += Math.sign(d) * (Math.abs(d) - 1.1) * dt * 0.6; else M.tilt *= 1 - dt * 0.2;
    if (Math.abs(M.tilt) > 1) { M.tilt = Math.sign(M.tilt) * 0.4; M.cracked++; M.dmg++; ev({ k: 'crack' }); }
  };
  /** the roller: the left hand drags it; a pass presses every column it crosses once */
  M.rollStart = () => { if (M.phase !== 'fill') return null; M.rolling = { seen: new Set() }; return ev({ k: 'roll' }); };
  M.rollAt = (i) => {
    if (!M.rolling || i < 0 || i >= N || M.rolling.seen.has(i)) return;
    M.rolling.seen.add(i);
    if (M.soft[i] > ML.rollDepth) { M.buried[i] += M.soft[i] - ML.rollDepth; } M.soft[i] = 0;
  };
  M.rollEnd = () => {
    if (!M.rolling) return null; const n = M.rolling.seen.size; M.rolling = null; if (n < N * 0.8) return ev({ k: 'rollShort', n });
    M.layers++;
    const worst = Math.max(...M.buried.map((b, i) => b));
    const grade = worst < 0.05 ? 'gold' : worst < 0.6 ? 'good' : 'ok'; M.max += 40; M.earned += { gold: 40, good: 20, ok: 10 }[grade];
    const e = ev({ k: 'layer', grade, worst });
    if (M.reached()) M.check();
    return e;
  };
  M.reached = () => { for (let i = 0; i < N; i++) if (M.top(i) < Math.min(M.T, M.safe) - 0.2) return false; return M.soft.every((s) => s < 0.05); };
  /** the oxen's check: a soft place sinks and stays a hollow */
  M.check = () => {
    const sank = [];
    for (let i = 0; i < N; i++) if (M.buried[i] > 0.2) { const d = M.buried[i] * 0.6; M.fill[i] -= d; M.hollow[i] += d; M.buried[i] = 0; sank.push(i); }
    if (sank.length) { M.dmg += 1; return ev({ k: 'sink', sank }); }
    if (M.safe < M.T - 0.1) { M.done = true; return ev({ k: 'safeLine' }); }
    // the level: how even is the top
    let dev = 0; for (let i = 0; i < N; i++) dev += Math.abs(M.top(i) - M.T); dev /= N;
    const grade = dev < 0.12 ? 'gold' : dev < 0.3 ? 'good' : 'ok'; M.max += 40; M.earned += { gold: 40, good: 20, ok: 10 }[grade];
    M.done = true; M.stable = true; return ev({ k: 'level', grade, dev });
  };
  // ── level C: the channel and the rain (a top view of the fill: NX × NZ cells) ──
  const NX = 12, NZ = 6;
  M.top2 = { NX, NZ, h: [] };
  if (lv === 3) {
    for (let i = 0; i < N; i++) { M.fill[i] = M.T - M.ground[i]; }
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) M.top2.h.push(M.T + 0.25 * Math.sin(x * 0.9 + z * 1.3) + (x > 7 ? (x - 7) * 0.22 : 0) - (x < 3 ? 0.1 * (3 - x) : 0));
    M.start = [5, 1];   // where the rain gathers
    M.exits = [{ id: 'pit', name: 'בור הפינוי', at: [11, 3] }, { id: 'wall', name: 'רגל החומה', at: [0, 3] }, { id: 'mid', name: 'אמצע המילוי', at: [5, 5] }];
    M.path = [M.start.slice()]; M.depth = [0];
  }
  M.h2 = (x, z) => M.top2.h[z * NX + x];
  /** the left hand draws: the next cell of the course (a neighbour of the last) */
  M.drawTo = (x, z) => {
    if (M.phase !== 'plan') return null; const L = M.path[M.path.length - 1];
    if (x === L[0] && z === L[1]) return null; if (Math.abs(x - L[0]) + Math.abs(z - L[1]) !== 1) return null;
    if (M.path.length > 1) { const P2 = M.path[M.path.length - 2]; if (P2[0] === x && P2[1] === z) { M.path.pop(); M.depth.pop(); return ev({ k: 'back' }); } }
    if (M.path.some((p) => p[0] === x && p[1] === z)) return null;
    M.path.push([x, z]); M.depth.push(0);
    const ex = M.exits.find((e) => e.at[0] === x && e.at[1] === z); if (ex) { M.exit = ex; M.phase = 'dig'; M.digI = 0; M.digT = 0; return ev({ k: 'planned', exit: ex.id }); }
    return ev({ k: 'draw' });
  };
  M.replan = () => { if (M.phase === 'dig') { M.phase = 'plan'; M.exit = null; M.path = [M.start.slice()]; M.depth = [0]; } };
  /** the right hand digs along the course: the cursor moves while it holds; the depth is how far the finger is pulled down */
  M.dig = (dt, pressure) => {
    if (M.phase !== 'dig') return; M.digT += dt;
    const i = Math.min(M.path.length - 1, Math.floor(M.digT / 0.45));
    for (let k = M.digI; k <= i; k++) M.depth[k] = Math.max(M.depth[k], Math.min(1.8, 0.2 + pressure * 1.6));
    M.digI = i;
  };
  M.bottom = (k) => M.h2(M.path[k][0], M.path[k][1]) - M.depth[k];
  M.dug = () => M.phase === 'dig' && M.digI >= M.path.length - 1;
  M.rain = () => {
    if (!M.dug()) return null;
    const issues = [];
    for (let k = 0; k < M.path.length; k++) {
      if (M.depth[k] < 0.35) issues.push({ k, kind: 'over' });
      else if (k > 0 && M.bottom(k) > M.bottom(k - 1) + 0.04) issues.push({ k, kind: 'pool' });
    }
    let result = M.exit.id === 'wall' ? 'crack' : M.exit.id === 'mid' ? 'puddle' : issues.length ? 'partial' : 'good';
    if (result === 'crack') M.dmg++; if (issues.length || result === 'puddle') M.dmg += 0;
    M.max += 40; if (result === 'good') { M.earned += 40; M.stable = true; } else if (result === 'partial') M.earned += 10;
    M.phase = 'rain'; M.rainRes = { result, issues };
    for (const s of issues) { const x = M.path[s.k][0]; const col = Math.round(x / (NX - 1) * (N - 1)); M.hollow[col] += 0.4; }
    if (result !== 'good' && issues.length) M.dmg++;
    M.done = true; return ev({ k: 'rain', result, issues });
  };
  M.result = () => {
    const q = M.max ? M.earned / M.max : 0; const stars = M.dmg ? (q >= 0.6 ? 2 : 1) : q >= 0.85 ? 3 : q >= 0.6 ? 2 : 1;
    return { stars, q, dmg: M.dmg, perfect: !M.dmg && q >= 0.95, stable: M.stable, level: M.T };
  };
  return M;
}

/* ───────── the view ───────── */
export function miluyView(K, lv, { onEnd, seed = (Date.now() & 0xffff), safe } = {}) {
  const M = makeMiluy(lv, seed, { safe }), { g, C } = K, N = M.N;
  const X = (i) => ML.x0 + i * ML.cw, Y = (h) => ML.base - h * ML.uy;
  const G2 = { x0: 170, y0: 86, cw: 40, ch: 30 };
  let dumpF = null, roller = null, endT = -1, msg = '', msgT = 0, rainT = -1, digF = null, drawF = null, ox = -1, wagonX = -1;
  const say = (s) => { msg = s; msgT = 3; };
  say(lv === 3 ? 'שמאל: שרטטו את התעלה מנקודת האיסוף אל אחת היציאות' : 'שמאל: שלחו עגלת שוורים לנקודת שפיכה. ימין: החזיקו לשפיכה');
  const pointXY = (p) => [X(p) + ML.cw / 2, Y(M.top(p)) - 30];
  function claim(f) {
    if (lv === 3) return f.x < 660 && f.y < 280 && M.phase === 'plan' ? 'L' : null;
    for (const p of M.points) { const [x, y] = pointXY(p); if (Math.hypot(f.x - x, f.y - y) < 36) return 'L'; }
    if (Math.abs(f.y - 70) < 30 && f.x < 330) return 'L';   // the roller's handle
    return null;
  }
  function down(f) {
    if (M.done) return;
    if (lv === 3) {
      if (M.phase === 'plan' && f.hand === 'L') { drawF = f; return; }
      if (M.phase === 'dig' && f.hand === 'R') { if (M.dug()) { M.rain(); rainT = 0; K.snd('water'); return; } digF = { f, y0: f.y }; return; }
      if (M.phase === 'dig' && f.hand === 'L') { M.replan(); say('מתחילים לשרטט מחדש'); }
      return;
    }
    if (f.hand === 'L') {
      for (const p of M.points) { const [x, y] = pointXY(p); if (Math.hypot(f.x - x, f.y - y) < 36) { const e = M.send(p); if (e) { K.snd('tick'); wagonX = X(p); say('ימין: החזיקו לשפיכה'); } return; } }
      if (Math.abs(f.y - 70) < 30 && f.x < 330) { if (M.rollStart()) { roller = { f, i: -1 }; say('גררו את המכבש לאורך כל המילוי'); } return; }
      return;
    }
    if (M.wagon && M.wagon.left > 0) dumpF = f; else say('שמאל: שלחו קודם עגלה');
  }
  function move(f) {
    if (roller && roller.f.id === f.id) { const i = Math.floor((f.x - ML.x0) / ML.cw); roller.x = f.x; if (i !== roller.i) { roller.i = i; M.rollAt(i); K.snd('roll', 0.8 + Math.random() * 0.2); } }
    if (drawF && drawF.id === f.id) { const x = Math.floor((f.x - G2.x0) / G2.cw), z = Math.floor((f.y - G2.y0) / G2.ch); if (x >= 0 && x < 12 && z >= 0 && z < 6) { const e = M.drawTo(x, z); if (e && e.k === 'planned') { K.snd('good'); say('ימין: החזיקו כדי לחפור לאורך התעלה. משכו למטה = עמוק יותר'); } else if (e) K.snd('tick', 1.3); } }
  }
  function up(f) {
    if (dumpF && dumpF.id === f.id) dumpF = null;
    if (drawF && drawF.id === f.id) drawF = null;
    if (digF && digF.f.id === f.id) { digF = null; if (M.dug()) say('התעלה חפורה. ימין: הקישו — גשם!'); }
    if (roller && roller.f.id === f.id) {
      roller = null; const e = M.rollEnd();
      if (e && e.k === 'rollShort') say('המכבש עבר רק על חלק מהמילוי. עוד מעבר');
    }
  }
  const seen = new Set();
  function frame(dt, T) {
    if (dumpF) { const v = M.dump(dt); if (v > 0 && Math.random() < 0.3) K.snd('pour', 0.8 + Math.random() * 0.3); if (M.wagon && M.wagon.left <= 0) { dumpF = null; say('העגלה ריקה. שלחו עוד אחת, או מכבש (שמאל, ידית למעלה)'); } }
    if (digF) M.dig(dt, Math.max(0, digF.f.y - digF.y0) / 110);
    for (let i = 0; i < M.events.length; i++) {
      if (seen.has(i)) continue; seen.add(i); const e = M.events[i];
      if (e.k === 'layer') { K.hit(400, 120, e.grade, 'layer'); say(e.grade === 'gold' ? 'שכבה מהודקת עד הסוף' : 'שכבה עבה מדי: מתחת נשאר עפר רך'); }
      if (e.k === 'full') say('עד הקו הבטוח על החומה. יותר מזה אסור');
      if (e.k === 'crack') { K.loss(X(6), Y(6), 30, 'החומה נטתה'); say('צד אחד מהר מדי: החומה הפנימית נסדקה. מלאו את הצד השני'); }
      if (e.k === 'sink') { ox = 0; K.loss(400, 140, 15, 'שקע'); say('השוורים מצאו מקום רך: הוא שקע. מלאו והדקו שוב'); }
      if (e.k === 'level') { ox = 0; K.hit(400, 110, e.grade, 'level'); endT = 0; }
      if (e.k === 'safeLine') { endT = 0; say('המילוי הגיע לקו הבטוח. צריך עוד נדבכים בחומה'); }
      if (e.k === 'rain') { if (e.result === 'good') K.hit(600, 120, 'gold', 'rain'); else if (e.result === 'crack') K.loss(200, 140, 30, 'החומה נסדקה'); }
    }
    g.fillStyle = '#3B352C'; g.fillRect(0, 0, 800, 400);
    if (lv === 3 && M.phase !== 'rain') return drawTop(dt, T);
    // the cut: rock (ground), the fill (pressed vs soft), the wall at the left, the target level, the safe line
    g.fillStyle = '#4A443A'; g.beginPath(); g.moveTo(X(0), ML.base + 40); for (let i = 0; i < N; i++) { g.lineTo(X(i), Y(M.ground[i])); g.lineTo(X(i + 1), Y(M.ground[i])); } g.lineTo(X(N), ML.base + 40); g.fill();
    for (let i = 0; i < N; i++) {
      const g0 = Y(M.ground[i]), t = Y(M.top(i)), s = M.soft[i] * ML.uy, b = M.buried[i];
      const stableC = M.stable ? '#9A8C74' : C.earth;
      if (t < g0) { g.fillStyle = stableC; g.fillRect(X(i), t, ML.cw + 0.5, g0 - t); }
      if (b > 0.05) { g.fillStyle = 'rgba(156,132,98,.6)'; g.fillRect(X(i) + 4, t + s + 6, ML.cw - 8, Math.min(g0 - t - s - 6, b * ML.uy)); }
      if (s > 0) { g.fillStyle = C.soft; g.fillRect(X(i), t, ML.cw + 0.5, s); g.strokeStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < s; k += 5) { g.beginPath(); g.moveTo(X(i), t + k); g.lineTo(X(i) + ML.cw, t + k + 3); g.stroke(); } }
      if (M.hollow[i] > 0.05) { g.fillStyle = '#2F2A22'; g.beginPath(); g.ellipse(X(i) + ML.cw / 2, t, ML.cw / 2 - 4, 5, 0, 0, Math.PI); g.fill(); }
    }
    // the outer wall (left), its safe line; level B: the inner wall leaning by the tilt
    K.rr(X(0) - 30, Y(10.5), 30, ML.base - Y(10.5) + 40, 2, '#8E877C', '#5A544A');
    K.line([[X(0) - 34, Y(M.safe)], [X(0) + 4, Y(M.safe)]], '#9EF08A', 3); K.text('קו בטוח', X(0) - 40, Y(M.safe), 11, '#9EF08A', 'right');
    K.line([[X(0), Y(M.T)], [X(N) + 20, Y(M.T)]], M.stable ? '#FFD24A' : 'rgba(232,185,74,.8)', M.stable ? 4 : 2, M.stable ? null : [8, 6]); K.text(M.stable ? 'העמק יציב' : 'מפלס היעד', X(N) + 10, Y(M.T) - 12, 13, C.gold);
    if (lv === 2) { g.save(); g.translate(X(6), ML.base + 10); g.rotate(M.tilt * 0.12); K.rr(-6, -(ML.base + 10 - Y(9.5)), 12, ML.base + 10 - Y(9.5), 2, M.cracked ? '#9A6B60' : '#8E877C'); g.restore(); const d = M.side(0, 5) - M.side(6, 11); K.text('הפרש: ' + Math.abs(d).toFixed(1), X(6), Y(10.3), 13, Math.abs(d) > 1.1 ? C.red : '#DDD'); }
    // the pressure on the wall (soft fill pushes more)
    const press = M.fill.slice(0, 3).reduce((a, b) => a + b, 0) / 3 + M.soft.slice(0, 3).reduce((a, b) => a + b, 0);
    for (let k = 0; k < 4; k++) { const y = Y(M.top(0)) + 20 + k * 24; if (y > ML.base) break; K.line([[X(0) + 14 + press * 2, y], [X(0) + 2, y]], 'rgba(255,170,120,.55)', 2); }
    // the dumping points and the wagon
    if (lv !== 3) for (const p of M.points) { const [x, y] = pointXY(p); const on = M.wagon && M.wagon.at === p; g.strokeStyle = on ? C.gold : '#BBB'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 18, 0, 7); g.stroke(); K.text('▼', x, y, 14, on ? C.gold : '#BBB'); }
    if (M.wagon && lv !== 3) { const [x, y] = pointXY(M.wagon.at); wagonX = wagonX < 0 ? x : wagonX + (x - wagonX) * Math.min(1, dt * 4); K.rr(wagonX - 26, y - 62, 52, 22, 4, '#7A5E3A'); K.rr(wagonX - 24, y - 62 - Math.min(14, M.wagon.left * 2), 48, Math.min(14, M.wagon.left * 2), 3, C.soft); g.fillStyle = '#3A2E20'; [-16, 16].forEach((d) => { g.beginPath(); g.arc(wagonX + d, y - 38, 6, 0, 7); g.fill(); }); if (dumpF) { g.fillStyle = C.soft; for (let k = 0; k < 5; k++) g.fillRect(wagonX - 4 + Math.random() * 8, y - 36 + k * 6 + (T * 80 % 6), 3, 3); } }
    // the roller (its handle at the top left; dragged across)
    if (lv !== 3) { K.rr(170, 52, 150, 36, 10, roller ? 'rgba(232,185,74,.85)' : 'rgba(255,255,255,.14)'); K.text('מכבש ← גררו', 245, 70, 14, roller ? '#2A2016' : '#EEE'); if (roller && roller.x) { const i = Math.max(0, Math.min(N - 1, Math.floor((roller.x - ML.x0) / ML.cw))); g.fillStyle = '#8E877C'; g.beginPath(); g.arc(roller.x, Y(M.top(i)) - 14, 14, 0, 7); g.fill(); } }
    // the oxen's check (a pair of oxen walk over the top)
    if (ox >= 0) { ox += dt * 0.5; const i = Math.min(N - 1, Math.floor(ox * N)); K.text('🐂🐂', X(0) + ox * N * ML.cw, Y(M.top(i)) - 14, 22); if (ox > 1) ox = -1; }
    if (lv === 3 && M.phase === 'rain') drawRain(dt, T);
    K.handTag('L', 'עגלה לנקודה · מכבש', !roller && !dumpF); K.handTag('R', 'שפיכה (החזיקו)', !!dumpF);
    K.scoreBar(`ממלאים את העמק · רמה ${'אבג'[lv - 1]}`);
    if (msgT > 0) { msgT -= dt; K.hint(msg); }
    if (endT >= 0) { endT += dt; if (endT > 2.4 && onEnd) { const r = M.result(); r.words = M.stable ? 'המילוי מגיע למפלס, מהודק ויציב' : 'המילוי הגיע לקו הבטוח'; onEnd(r); onEnd = null; } }
  }
  function drawTop(dt, T) {
    const { x0, y0, cw, ch } = G2;
    for (let z = 0; z < 6; z++) for (let x = 0; x < 12; x++) { const h = M.h2(x, z) - M.T; const c = Math.round(120 + h * 70); g.fillStyle = `rgb(${c},${c - 14},${c - 34})`; g.fillRect(x0 + x * cw, y0 + z * ch, cw - 1, ch - 1); }
    K.rr(x0 - 26, y0, 22, 6 * ch, 2, '#8E877C'); K.text('חומה', x0 - 15, y0 - 10, 11);
    M.exits.forEach((e) => { const [x, z] = e.at; g.strokeStyle = '#CFE4FA'; g.lineWidth = 2; g.setLineDash([3, 3]); g.strokeRect(x0 + x * cw + 3, y0 + z * ch + 3, cw - 7, ch - 7); g.setLineDash([]); K.text(e.name, x0 + x * cw + cw / 2, y0 + z * ch + ch + 10 - (z === 5 ? 44 : 0), 11, '#CFE4FA'); });
    const [sx, sz] = M.start; g.fillStyle = C.water; g.beginPath(); g.arc(x0 + sx * cw + cw / 2, y0 + sz * ch + ch / 2, 8, 0, 7); g.fill();
    K.line(M.path.map(([x, z]) => [x0 + x * cw + cw / 2, y0 + z * ch + ch / 2]), M.phase === 'dig' ? '#E8D6A8' : C.gold, 6);
    if (M.phase === 'dig') M.path.forEach(([x, z], k) => { if (M.depth[k] > 0) { g.fillStyle = `rgba(40,30,20,${Math.min(0.9, M.depth[k] / 1.6)})`; g.beginPath(); g.arc(x0 + x * cw + cw / 2, y0 + z * ch + ch / 2, 6, 0, 7); g.fill(); } if (k === M.digI) { g.strokeStyle = '#FFF'; g.lineWidth = 2; g.beginPath(); g.arc(x0 + x * cw + cw / 2, y0 + z * ch + ch / 2, 10, 0, 7); g.stroke(); } });
    // the cut along the course: the surface and the channel's bottom, the depth and the slope at every point
    const py = 300, sc = 28, L = M.path.length, px = (k) => 180 + k * Math.min(40, 460 / Math.max(1, L - 1));
    K.rr(160, 270, 500, 110, 8, 'rgba(0,0,0,.3)'); K.text('חתך לאורך התעלה', 410, 280, 12, '#DDD');
    K.line(M.path.map(([x, z], k) => [px(k), py + 30 - (M.h2(x, z) - M.T) * sc]), '#C9B890', 2);
    if (M.phase === 'dig') { const pts = M.path.map((_, k) => [px(k), py + 30 - (M.bottom(k) - M.T) * sc]); K.line(pts, '#6FA8DC', 3); for (let k = 1; k < L; k++) if (M.depth[k] > 0 && M.depth[k - 1] > 0 && M.bottom(k) > M.bottom(k - 1) + 0.04) { g.fillStyle = C.red; g.beginPath(); g.arc(px(k), pts[k][1], 4, 0, 7); g.fill(); } }
    if (digF) { const p = Math.max(0, digF.f.y - digF.y0) / 110; K.rr(770, 120, 14, 160, 6, 'rgba(0,0,0,.4)'); K.rr(770, 280 - Math.min(160, p * 100), 14, Math.min(160, p * 100), 6, '#D9C9A0'); K.text('עומק', 777, 296, 11, '#DDD'); }
    K.handTag('L', M.phase === 'plan' ? 'שרטוט התעלה' : 'שרטוט מחדש', M.phase === 'plan'); K.handTag('R', M.dug() ? 'גשם!' : 'חפירה (החזיקו)', M.phase === 'dig');
    K.scoreBar('ממלאים את העמק · רמה ג');
    if (msgT > 0) { msgT -= dt; K.hint(msg); }
  }
  function drawRain(dt, T) {
    rainT += dt; const R = M.rainRes;
    for (let k = 0; k < 60; k++) { const x = (k * 137 + T * 300) % 800, y = (k * 71 + T * 500) % 400; K.line([[x, y], [x - 3, y + 10]], 'rgba(160,200,240,.5)', 1); }
    const words = { good: 'המים זורמים בתעלה אל בור הפינוי. העמק יציב!', partial: 'המים הגיעו לבור, אבל עלו על הגדות ועשו שלולית', crack: 'המים יצאו לרגל החומה: היא נסדקה', puddle: 'המים נעצרו באמצע המילוי: שלולית מרככת אותו' };
    K.rr(160, 40, 480, 40, 12, 'rgba(0,0,0,.55)'); K.text(words[R.result], 400, 60, 16, R.result === 'good' ? '#FFE08A' : '#FFB0A0');
    if (rainT > 3 && endT < 0) endT = 0;
    if (endT >= 0) { endT += dt; if (endT > 1.2 && onEnd) { const r = M.result(); r.words = words[R.result]; onEnd(r); onEnd = null; } }
  }
  return { claim, down, move, up, frame, M };
}
