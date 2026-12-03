// probe144 script: "הבריח והמפתח" (build 144) with real mouse gestures through A.bot: the pin house aimed by the left thumb and pegged,
//   the beam's head up the guide, the slide east (an ajar leaf pressed), the soot plate, the key's pegs against the black lines, the
//   trial, the trial locking and the opening step by step. Level C: the wicket's key tried in the shut house, the slab, the keys, the order.
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function('A', 'M', 'return (' + e + ')')(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(200); };
  const path = async (pts, n = 5) => { await pg.mouse.move(pts[0].x, pts[0].y); await pg.mouse.down(); for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; for (let i = 1; i <= n; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(30); } } await wait(80); await pg.mouse.up(); await wait(250); };
  const lv = await A('M.lv'); log('start lv', lv);
  const W = await A('A.W'), H = await A('A.H');
  const SQ = ['ring', 'take', 'wopen', 'wlock', 'back', 'down'];
  for (let guard = 0; guard < 80; guard++) {
    const s = await A('({ part: M.part, done: M.done, box: M.box, bolt: M.bolt, ajar: M.ajar, plate: M.plate, sh: M.sh, pegs: M.pegs, set: M.set, n: M.n, key: M.key, seq: M.seq, slab: M.slab, step: M.part === "tlock" ? M.tlockStep() : M.part === "open" ? M.openStep() : null })');
    if (!s || s.done) break;
    if (process.env.SHOTS && s.part !== globalThis.__shotP) { globalThis.__shotP = s.part; await wait(900); await shot(String(s.part).replace(/\W/g, '_')); } log('step', s.part, s.step || '', JSON.stringify(s.pegs));
    if (s.part === 'box') { const a = { x: W * 0.25, y: H * 0.45 }; await path([a, { x: a.x, y: a.y - s.box.y }], 8); await tap(await A('A.bot.right()')); continue; }
    if (s.part === 'head') { const a = { x: W * 0.25, y: H * 0.8 }; await path([a, { x: a.x, y: a.y - 130 }], 8); continue; }
    if (s.part === 'slide') {
      if (s.bolt.stuck != null) { await tap(await A(`A.bot.edge(${s.bolt.stuck})`)); continue; }
      for (const i of [0, 1]) if (s.ajar[i] && !process.env.BAD) { await tap(await A(`A.bot.edge(${i})`)); }
      const a = { x: W * 0.55, y: H * 0.5 }; await path([a, { x: a.x + 320, y: a.y }], 10); continue;
    }
    if (s.part === 'soot') { await tap(await A('A.bot.left()')); await tap(await A('A.bot.right()')); continue; }
    if (s.part === 'key') {
      const i = s.pegs.findIndex((p, k) => p == null || !s.set[k]);
      await tap(await A(`A.bot.hole(${i})`));
      if (s.pegs[i] == null) await tap(await A(`A.bot.lens(${s.sh[i]})`));
      await tap(await A('A.bot.right()')); continue;
    }
    if (s.part === 'trial') {
      if (lv === 3) { await tap(await A('A.bot.right()')); continue; }
      // (one hand: the key stays where the left thumb left it, spec §3.0; then the right pulls)
      const a = { x: W * 0.2, y: H * 0.8 }; await path([a, { x: a.x, y: a.y - 110 }], 6);
      await tap(await A('A.bot.right()')); continue;
    }
    if (s.part === 'tlock' || s.part === 'open') { await tap(await A('A.bot.step()')); continue; }
    if (s.part === 'slab') { const a = { x: W * 0.25, y: H * 0.6 }; await path([a, { x: a.x - s.slab.x, y: a.y }], 8); await tap(await A('A.bot.right()')); continue; }
    if (s.part === 'hang') { await tap(await A('A.bot.right()')); continue; }
    if (s.part === 'seq') { await tap(await A(`A.bot.seq('${SQ[s.seq]}')`)); continue; }
    log('stuck at', JSON.stringify(s)); break;
  }
  log('end', await A('JSON.stringify({ done: M.done, pts: M.pts, max: M.max, dmg: M.dmg, res: M.result() })'));
  await shot('end'); await wait(3000); log('state', JSON.stringify(await st()).slice(0, 300));
};
