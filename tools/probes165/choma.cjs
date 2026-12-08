// build 165 — the wall act played by touch at 640×360: the solver's arrangement laid stone by stone — a tap on the pile, the left hand
// brings the arm over the place, the right hand lowers (down) and, without lifting, slides sideways to tighten. Then the signature.
module.exports = async ({ pg, st, shot, log, wait }) => {
  const A = () => pg.evaluate(() => { const a = window.__T.game.h109.act(); const P = a && a.probe && a.probe(); if (!P || !P.model || !P.bot) return null; const M = P.model; const S = P.bot.S(); return { lv: M.lv, k: M.k, row: M.row, rows: M.rows, pile: M.pile.map((t) => ({ id: t.id, len: t.len, mine: t.mine })), done: M.done, arm: S.arm, th: S.th, w: S.w, h: S.h, hook: S.hook && S.hook.len, landed: !!S.landed, gaps: M.gaps(), cfg: P.bot && M.C, W: P.W, H: P.H, sign: S.sign, lead: !!S.lead, landedNow: P.landed }; });
  let s = null; for (let i = 0; i < 40; i++) { s = await A(); if (s && s.landedNow) break; await wait(500); }
  if (!s) { log('no act'); return; }
  const plan = await pg.evaluate(() => { const P = window.__T.game.h109.act().probe(); return P.model.C; });
  log('cfg', JSON.stringify(plan));
  // the solver's first arrangement, computed in node
  const { solveCh } = await import(require('path').resolve('src/game/h165/m165-choma.js'));
  const lvl = s.lv, cfgN = await pg.evaluate(() => window.__T.game.h109.act().dbg().cfg);
  const sol = solveCh(lvl, cfgN, { cap: 5, full: true })[0];
  log('plan', sol.key);
  const pos = (u) => pg.evaluate((u) => window.__T.game.h109.act().probe().bot.place(u), u);
  await shot('start');
  const signIf = async () => { const q = await A(); if (!q || !q.sign || q.sign.done) return; const c = await pg.evaluate(() => window.__T.game.h109.act().probe().bot.mine()); if (!c) return; await pg.mouse.move(c.x + 40, c.y); await pg.mouse.down(); for (let a = 0; a <= 40; a++) { const t = a / 40 * Math.PI * 2.1; await pg.mouse.move(c.x + 40 * Math.cos(t), c.y + 30 * Math.sin(t)); } await pg.mouse.up(); await wait(300); log('signed', JSON.stringify((await A()).sign)); };
  for (const course of sol.seqs) for (let r = 0; r < course.length; r++) {
    await signIf();
    s = await A(); if (s.row !== r) { const t = await pg.evaluate(() => window.__T.game.h109.act().probe().bot.turn()); await pg.mouse.click(t.x, t.y); await wait(200); }
    let x = s.rows[r].start;
    for (const l of course[r]) {
      s = await A(); const t = s.pile.find((q) => q.len === l && q.mine) || s.pile.find((q) => q.len === l);
      const i = s.pile.indexOf(s.pile.find((q) => q.id === t.id)); const p = await pg.evaluate((i) => window.__T.game.h109.act().probe().bot.pile(i), i);
      await pg.mouse.click(p.x, p.y); await wait(150); log('pick', l, JSON.stringify((await A()).hook));
      // the arm over the place's middle (left hand, relative), then let the swing calm
      s = await A(); const a0 = await pos(s.arm), a1 = await pos(x + l / 2); const dpx = a1.x - a0.x;
      await pg.mouse.move(140, 250); await pg.mouse.down(); for (let k = 1; k <= 4; k++) { await pg.mouse.move(140 + dpx * k / 4, 250); } await pg.mouse.up();
      for (let k = 0; k < 20; k++) { s = await A(); if (Math.abs(s.th) < 0.05 && Math.abs(s.w) < 0.08) break; await wait(100); }
      // lower, then slide left without lifting
      await pg.mouse.move(500, 120); await pg.mouse.down(); for (let k = 1; k <= 4; k++) { await pg.mouse.move(500, 120 + k * 30); }
      for (let k = 1; k <= 2; k++) { await pg.mouse.move(500 - k * 20, 240); }
      await pg.mouse.up(); await wait(150);
      s = await A(); log(s.hook ? 'NOT laid' : 'laid', l, 'at', x, JSON.stringify({ landed: s.landed, h: +s.h.toFixed(2), arm: +s.arm.toFixed(2), th: +s.th.toFixed(3) }));
      x += l;
    }
  }
  await signIf();
  await shot('laid');
  s = await A(); log('done', s && s.done, 'sign', JSON.stringify(s && s.sign && { done: s.sign.done }));
  if (s && s.sign && !s.sign.done) { const c = await pg.evaluate(() => { const P = window.__T.game.h109.act().probe(); const M = P.model; for (let k = 0; k < M.wall.length; k++) { const t = M.wall[k].stones.find((q) => q.mine); if (t) return true; } return false; }); log('mine in wall', c); const cs = await pg.evaluate(() => { const a = window.__T.game.h109.act().probe(); return a.bot; }); void cs; }
  for (let i = 0; i < 20; i++) { const q = await st(); if (!q.act) break; await wait(500); }
  const site = await pg.evaluate(() => { const g = window.__T.game; const s7 = (g.G || g.state || {}).h165 || {}; return { v7: s7.v7, sw: s7.regions && s7.regions.sw, res: s7.res }; });
  log('site', JSON.stringify(site).slice(0, 700));
};
