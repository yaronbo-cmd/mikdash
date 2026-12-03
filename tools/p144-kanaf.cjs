// probe144 script: "הכנף נבנית" (build 144) played with real mouse drags through the act's screen points (A.bot): every joint (the
//   height by the left thumb, the push along the screen's direction with the thick tenon's pulses, the sweep — the convex from the
//   middle), the batten (A: the sweep; B: the offset and the pegs from the tray), the test, the fix. Level C: the floor by the model.
module.exports = async (o) => { if (process.env.LVC) return module.exports.floor(o); return main(o); };
const main = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function('A', 'M', 'return (' + e + ')')(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(250); };
  const path = async (pts, n = 5) => { await pg.mouse.move(pts[0].x, pts[0].y); await pg.mouse.down(); for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; for (let i = 1; i <= n; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(30); } } await wait(80); await pg.mouse.up(); await wait(300); };
  const lv = await A('M.lv'); log('start lv', lv); await shot('start');
  const W = await A('A.W'), H = await A('A.H');
  for (let guard = 0; guard < 80; guard++) {
    const s = await A('({ part: M.part, leaf: M.leaf, j: M.j, done: M.done, J: M.join && M.join() ? { y: M.join().y, h: M.join().h, ch: M.join().ch } : null, peg: M.peg && M.peg() ? { ...M.peg() } : null, loose: M.cur() ? M.cur().loose : null, fixing: M.cur() ? M.cur().fixing : null, fixOut: M.cur() ? M.cur().fixOut : null, stump: M.cur() && M.cur().batten ? M.cur().batten.stump : null })');
    if (!s || s.done) break;
    if (process.env.SHOTS && s.part !== globalThis.__shotP) { globalThis.__shotP = s.part; await wait(900); await shot(String(s.part).replace(/\W/g, '_')); } log('step', s.part, s.leaf, s.j, s.J ? JSON.stringify(s.J) : '');
    if (s.part === 'join') {
      const up = (-s.J.h - s.J.y) / 0.5; const a = { x: W * 0.25, y: H * 0.62 };
      await path([a, { x: a.x, y: a.y - up }]);
      const seam = await A('A.bot.seam()'), u = await A('A.bot.push()'); const p0 = { x: W * 0.78, y: seam[1].y };
      await pg.mouse.move(p0.x, p0.y); await pg.mouse.down(); let d = 0;
      for (let k = 0; k < 60; k++) { d += 7; await pg.mouse.move(p0.x + u.x * d, p0.y + u.y * d); await wait(25); const q = await A('({ stuck: M.join().stuckAt != null, part: M.part })'); if (q.part !== 'join') break; if (q.stuck) { d -= 12; await pg.mouse.move(p0.x + u.x * d, p0.y + u.y * d); await wait(40); } }
      await pg.mouse.up(); await wait(300);
      continue;
    }
    if (s.part === 'sweep') { const P = await A('A.bot.seam()'); const J = await A('M.join().ch'); await path(J === 'convex' ? [P[1], P[0], P[2]] : [P[0], P[1], P[2]]); continue; }
    if (s.part === 'batten') {
      if (lv === 1) { const P = await A('A.bot.batten()'); await path([P[0], P[1], P[2]]); continue; }
      if (s.stump) { await tap(await A('A.bot.right()')); continue; }
      if (s.peg.kind === 'off') { const a = { x: W * 0.2, y: H * 0.55 }; await path([a, { x: a.x + (2 - s.peg.off) * 32, y: a.y }], 8); }
      else await tap(await A(`A.bot.tray(${process.env.BAD ? s.peg.eye - 1 : s.peg.eye + 1})`));
      await tap(await A('A.bot.right()')); continue;
    }
    if (s.part === 'test') { await tap(await A('A.bot.right()')); await wait(900); continue; }
    if (s.part === 'fix') {
      if (lv === 1) { const P = await A('A.bot.seam()'); await path([P[0], P[1], P[2]]); continue; }
      if (s.fixing == null) { const P = await A('A.bot.batten()'); await tap(P[s.loose[0]]); continue; }
      if (!s.fixOut) { await tap(await A('A.bot.right()')); continue; }
      const t = await A(`(() => { const p = M.cur().batten.pegs[${s.fixing}]; return p.kind === 'eye' ? p.eye + 1 : 10; })()`); await tap(await A(`A.bot.tray(${t})`)); continue;
    }
    log('stuck at', JSON.stringify(s)); break;
  }
  log('end', await A('JSON.stringify({ done: M.done, pts: M.pts, max: M.max, dmg: M.dmg, res: M.result() })'));
  await shot('end'); await wait(4000); log('state', JSON.stringify(await st()).slice(0, 300));
};
// level C (the floor): run with LVC=1 — the same file exports the floor's robot as .floor
module.exports.floor = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function('A', 'M', 'return (' + e + ')')(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(200); };
  const path = async (pts, n = 5) => { await pg.mouse.move(pts[0].x, pts[0].y); await pg.mouse.down(); for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; for (let i = 1; i <= n; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(30); } } await wait(80); await pg.mouse.up(); await wait(250); };
  const W = await A('A.W'), H = await A('A.H'); await shot('floor0');
  for (let g = 0; g < 60; g++) {
    const s = await A('({ part: M.part, done: M.done, b: M.floor.b, beam: M.beam(), board: M.board(), faults: M.floor.faults, fixed: M.floor.fixed })');
    if (!s || s.done) break; if (process.env.SHOTS && s.part !== globalThis.__shotP) { globalThis.__shotP = s.part; await wait(900); await shot(String(s.part).replace(/\W/g, '_')); } log('step', s.part, s.b);
    if (s.part === 'beam' || (s.part === 'board' && !s.board.in)) {
      const it = s.part === 'beam' ? s.beam : s.board, e0 = s.part === 'beam' ? it.e0 : it.h, up = (-e0 - it.y) / 0.5, a = { x: W * 0.25, y: H * 0.6 };
      await path([a, { x: a.x, y: a.y - up }], 6); await tap(await A('A.bot.right()')); continue;
    }
    if (s.part === 'board') { const P = await A(`A.bot.boardPts(${s.b})`); await path([P[0], P[1], P[2]]); continue; }
    if (s.part === 'walk') {
      const a = { x: W * 0.2, y: H * 0.6 }; await path([a, { x: a.x + 110, y: a.y - 60 }], 8); await shot('walk');
      if (s.faults && !s.faults.quiet) { if (s.faults.board != null && !s.fixed.peg) { await tap((await A(`A.bot.boardPts(${s.faults.board})`))[1]); continue; } if (s.faults.beam != null && !s.fixed.beam) { await tap(await A(`A.bot.beamEnd(${s.faults.beam})`)); continue; } }
      await tap(await A('A.bot.right()')); continue;
    }
    log('stuck', JSON.stringify(s)); break;
  }
  log('end', await A('JSON.stringify({ done: M.done, pts: M.pts, max: M.max, res: M.result() })')); await shot('floorEnd');
};
