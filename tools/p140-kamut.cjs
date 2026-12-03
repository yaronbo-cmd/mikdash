// probe140 script: the quantities' loop (stage 0, build 140) played with real mouse drags through the act's own screen points (A.bot):
// the rod on a silhouette, the rail to the row's kind, a sweep from the tray to the tablet, the press pulled to the bottom, the seal.
//   env: BAD=1 — the first sweep with the wrong rail (a jump), and at level B the first press in the wrong frame (a mark, scraped)
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1200);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function("A", "M", "return (" + e + ")")(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(140); };
  const drag = async (a, b, n = 12) => { await pg.mouse.move(a.x, a.y); await pg.mouse.down(); for (let i = 1; i <= n; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(30); } await wait(80); await pg.mouse.up(); await wait(200); };
  log('start', JSON.stringify(await A('A.dbg ? 0 : 0') , null) , JSON.stringify((await st()).act));
  await shot('start');
  let bad = !!process.env.BAD, n = 0;
  for (let step = 0; step < 80; step++) {
    const d = await A(`({ done: M.done, sel: M.sel, g: M.g ? { row: M.g.row, pits: M.g.pits.length, pressed: M.g.pressed, mark: M.g.mark, ids: M.g.pits.map(t=>t.t) } : null, rows: M.rows.map(r => ({ t: r.type, f: r.filled, g: r.groups, split: r.split, dir: r.dir })), lv: M.lv, splitDue: M.splitDue, fly: 0 })`);
    if (!d || d.done) break;
    const row = d.rows.findIndex((r) => r.f < r.g);
    if (d.splitDue) { for (const k of ['chisel', 'saw']) { const a = await A(`A.bot.tool('${k}')`), b = await A('A.bot.splitAt()'); await drag(a, b); } await wait(400); continue; }
    if (!d.g || d.sel !== (d.g ? d.g.row : -1) || d.sel < 0) { await tap(await A(`A.bot.sil(${row})`)); continue; }
    const r = d.rows[d.g.row];
    if (d.g.mark) { const c = await A(`A.bot.pit(4)`); for (let k = 0; k < 4; k++) await drag({ x: c.x - 70, y: c.y }, { x: c.x + 70, y: c.y }, 5), await drag({ x: c.x + 70, y: c.y }, { x: c.x - 70, y: c.y }, 5); await wait(300); continue; }
    if (!d.g.pressed && d.g.pits < 10) {
      const want = d.lv === 3 ? (r.t === 'cart' ? 'cart' : r.t === 'garment' ? 'garment' : 'people') : r.t;
      const rail = bad ? (await A(`M.rail === ${JSON.stringify(want)} ? null : 1`), (d.lv === 3 ? 'cart' : (r.t === 'long' ? 'short' : 'long'))) : want;
      if (bad && d.lv === 2) { /* (B: the bad one is the frame, below) */ } else { await tap(await A(`A.bot.rail(${JSON.stringify(rail)})`)); }
      if (bad && d.lv !== 2) bad = false;
      if (d.lv !== 2 || !bad) await tap(await A(`A.bot.rail(${JSON.stringify(want)})`));
      const tr = await A('A.bot.tray()'), tb = await A(`A.bot.pit(4)`);
      await drag({ x: (tr.x0 + tr.x1) / 2, y: (tr.y0 + tr.y1) / 2 }, tb, 14);
      await wait(1400);
      // (level C: a token of the other people in the row — tap it out)
      const wrong = await A(`M.g ? M.g.pits.map((t, j) => t.t !== M.rows[M.g.row].type ? j : -1).filter(j => j >= 0) : []`);
      for (const j of (wrong || []).reverse()) { if (process.env.KEEP) break; await tap(await A(`A.bot.pit(${j})`)); }
      if (++n === 1) await shot('swept');
      continue;
    }
    if (!d.g.pressed) {
      if (d.lv === 2) { const fr = r.dir === 'in' ? 'small' : 'big'; await tap(await A(`A.bot.frame(${JSON.stringify(bad ? (fr === 'small' ? 'big' : 'small') : fr)})`)); bad = false; }
      const h = await A('A.bot.handle()'); await drag({ x: h.x, y: h.y - 100 }, { x: h.x, y: h.y + 80 }, 10); await wait(500);
      if (n === 1) await shot('pressed');
      continue;
    }
    await tap(await A('A.bot.seal()')); await wait(700);
    if (n === 1) await shot('stamped');
  }
  log('end', JSON.stringify(await A(`({ done: M.done, pts: M.pts, max: M.max, dmg: M.dmg, q: M.quality(), rows: M.rows.map(r => r.type + ':' + r.filled + '/' + r.groups + (r.marks ? ' marks ' + r.marks : '') + (r.jumps ? ' jumps ' + r.jumps : '')) })`)));
  await wait(1500); await shot('end');
  for (let i = 0; i < 16; i++) { const s = await st(); if (s.phase !== 'act') break; await wait(1200); }
  await shot('after');
  log('save', await pg.evaluate(() => { const M = window.__T.game.h109.M; return JSON.stringify({ s0: { sheets: M.st.s0.sheets, heaps: M.st.s0.heaps, lv: M.st.s0.lv, three: M.st.s0.three } }); }));
};
