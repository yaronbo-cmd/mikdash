// build 145: the steps (#maalot) and the end (#hishtachavaya) robot
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  let s0 = null;
  for (let i = 0; i < 160; i++) { s0 = await st(); if (s0 && s0.phase === 'act' && s0.act && s0.act.landed) break; await wait(500); }
  log('act', JSON.stringify(s0).slice(0, 260));
  const P = (f, a) => pg.evaluate(f, a);
  const W = await P(() => innerWidth), H = await P(() => innerHeight);
  const dbg = () => P(() => { const a = window.__T.game.h109.act(); return a ? a.dbg() : null; });
  const click = async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); };
  let last = '', shots = 0; const t0 = Date.now();
  while (Date.now() - t0 < 200000) {
    const s = await st(); if (!s || s.phase !== 'act') { log('phase', s && s.phase); break; }
    const d = await dbg(); if (!d) { await wait(400); continue; }
    const key = d.step + '/' + d.i;
    if (key !== last) { log('·', JSON.stringify(d).slice(0, 220)); last = key; if (shots < 24) { await shot(key.replace(/\W+/g, '-')); shots++; } }
    if (d.step === 'align') {
      if (d.gap > 15) { const g0 = d.gap; await pg.mouse.move(150, H / 2); await pg.mouse.down(); await pg.mouse.move(190, H / 2, { steps: 5 }); await pg.mouse.up(); await wait(300); const g1 = (await dbg()).gap; if (g1 > g0) { await pg.mouse.move(150, H / 2); await pg.mouse.down(); await pg.mouse.move(70, H / 2, { steps: 5 }); await pg.mouse.up(); } await wait(300); continue; }
      await click(W - 92, H - 92);
    } else if (d.step === 'mark' && d.i === 1 && !process.env.ALL13) { await P(() => { const A = window.__T.game.h109.act().probe145(); window.__T.game.h109.M.st.marks = 12; A.markGo(12); }); await wait(1500);
    } else if (d.step === 'mark') {
      await pg.mouse.move(W * 0.75, H * 0.4); await pg.mouse.down(); await pg.mouse.move(W * 0.75, H * 0.4 + 70, { steps: 5 }); await wait(2900); await pg.mouse.up();
    } else if (d.step === 'climb') {
      await pg.mouse.move(120, H * 0.7); await pg.mouse.down(); await pg.mouse.move(120, H * 0.7 - 200, { steps: 20 }); await pg.mouse.move(280, H * 0.7 - 200, { steps: 20 }); await pg.mouse.up();
    }
    await wait(400);
  }
  await wait(3000); await shot('after'); log('after', JSON.stringify(await st()).slice(0, 300));
};
// (after the stage: the ring kept — run with KEEP=1)
const base = module.exports;
module.exports = async (o) => {
  await base(o);
  if (!process.env.KEEP) return;
  const { pg, shot, log, wait } = o;
  await wait(12000);
  log('kept', await pg.evaluate(() => { const W = globalThis.__H145_W3; return JSON.stringify({ G: !!(W && W.G && W.G.parent), keeper: !!(W && W.keeper), groups: W ? Object.keys(W.groups).filter((k) => W.groups[k].length).join(',') : '', site: window.__T.game.h109 && window.__T.game.h109.site }); }));
  await shot('kept');
};
