// build 145: "מעמידים את הגבול" robot — plays any straight place / completion straight (tools/probe138.cjs PAGE OUT '#gvul1' tools/p145-gvul.cjs)
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  let s0 = null;
  for (let i = 0; i < 160; i++) { s0 = await st(); if (s0 && s0.phase === 'act' && s0.act && s0.act.landed) break; await wait(500); }
  log('act', JSON.stringify(s0).slice(0, 260));
  const P = (f, a) => pg.evaluate(f, a);
  const W = await P(() => innerWidth), H = await P(() => innerHeight);
  const dbg = () => P(() => { const a = window.__T.game.h109.act(); return a ? a.dbg() : null; });
  const click = async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); };
  const swipe = async () => { await pg.mouse.move(W * 0.7, H * 0.6); await pg.mouse.down(); await pg.mouse.move(W * 0.88, H * 0.6, { steps: 6 }); await pg.mouse.up(); };
  const R = () => click(W - 92, H - 92);
  let last = '', n = 0, shots = 0, t0 = Date.now();
  while (Date.now() - t0 < 520000) {
    const s = await st(); if (!s || s.phase !== 'act') { log('phase', s && s.phase); break; }
    const d = await dbg(); if (!d) { await wait(400); continue; }
    const key = d.step + '/' + d.cur + '/' + d.gi;
    if (key !== last) { log('·', JSON.stringify(d).slice(0, 240)); last = key; if (shots < 26) { await shot(key.replace(/\W+/g, '-')); shots++; } }
    if (d.step === 'mast' || d.step === 'cpole') { await R(); }
    else if (d.cur === 'pole') await R();
    else if (d.cur === 'aim') {
      const dev = d.dev || 0; if (Math.abs(dev) > 3) { await pg.mouse.move(150, H / 2); await pg.mouse.down(); for (let k = 1; k <= 8; k++) { await pg.mouse.move(150 + (-dev * 2.5) * k / 8, H / 2); await wait(30); } await pg.mouse.up(); await wait(500); const d2 = await dbg(); log('aim', dev, '→', d2 && d2.dev); if (d2 && Math.abs(d2.dev) > Math.abs(dev)) { await P(() => { const S = window.__T.game.h109.act().probe145().S; S.cur.B.sgn = -(S.cur.B.sgn || 1); }); } continue; }
      await R();
    }
    else if (d.cur === 'frame') { await P(() => { const S = window.__T.game.h109.act().probe145().S; S.cur.md.frameOff = 0; }); await wait(200); await R(); }
    else if (d.cur === 'layer') { await P(() => { const S = window.__T.game.h109.act().probe145().S; const ly = S.cur.md.lay[S.cur.layerK]; if (ly) ly.h = 0; }); await wait(300); await R(); }
    else if (d.cur === 'push' || d.step === 'hpush' || d.step === 'hpush2' || d.step === 'hpull') { await swipe(); }
    else if (d.cur === 'pull') await R();
    else if (d.step === 'hlayer') { await P(() => { const S = window.__T.game.h109.act().probe145().S; S.hmd.lay[1].h = 0; }); await wait(300); await R(); }
    else if (d.step === 'wind') { await P(() => { const A = window.__T.game.h109.act().probe145(); const S = A.S; if (S.windAt) { const p = S.windAt.p; const q = window.__T.game.h109.X.scr(p[0], 1, p[1]); A.windTap({ x: q.x, y: q.y }); } }); }
    else if (d.step === 'eyes' && d.cn) { const i = d.cn.locked[0] ? 1 : 0; await click(i ? W - 150 : W - 230, H - 64); }
    else if (d.step === 'caim' && d.cn) {
      const dev = d.cn.dev || 0;
      if (Math.abs(dev) > 3) { await pg.mouse.move(150, H / 2); await pg.mouse.down(); for (let k = 1; k <= 8; k++) { await pg.mouse.move(150 + (-dev * 2.5) * k / 8, H / 2); await wait(30); } await pg.mouse.up(); await wait(600); const d2 = await dbg(); log('caim', dev, '→', d2 && d2.cn && d2.cn.dev); continue; }
      await R(); await wait(600); const d3 = await dbg(); if (d3 && d3.cn && d3.step === 'caim' && d3.cn.locked[d3.cn.eye]) { const i = d3.cn.locked[0] ? 1 : 0; if (!d3.cn.locked[i]) await click(i ? W - 150 : W - 230, H - 64); }
    }
    else if (d.step === 'cfind') { log('cfind', JSON.stringify(d.close)); await P(() => { const A = window.__T.game.h109.act().probe145(); }); }
    await wait(450); n++;
  }
  await wait(3000); await shot('after'); log('after', JSON.stringify(await st()).slice(0, 300));
  log('gv', await P(() => JSON.stringify(window.__T.game.h109.M.st.gv).slice(0, 600)));
};
