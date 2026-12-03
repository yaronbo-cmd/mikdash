const L = require('./lib.cjs');
module.exports = async (o) => {
  const { pg, st, shot, log, wait } = o;
  await L.enter(o); const R = await L.dims(pg); const S = { down: false }; let t0 = Date.now(), k = 0, shots = 0;
  await wait(800); await shot('start');
  const rx = R.W - 104, ry = R.H - 104;
  while (Date.now() - t0 < 200000) {
    const s = await st(), a = s && s.act; if (!a || a.finished || s.phase !== 'act') { log('out', s && s.phase); break; }
    if (a.crane) { await L.crane(pg, a.crane, R, S); await wait(120); continue; }
    if (a.phase === 'lower' || (a.phase === 'test' && !a.crane)) { if (!S.down) { await pg.mouse.move(rx, ry); await pg.mouse.down(); S.down = true; } await pg.mouse.move(rx, ry + 140); await wait(200); continue; }
    if (S.down) { await pg.mouse.up(); S.down = false; }
    if (a.phase === 'seat') { const p = await pg.evaluate(() => { const A = window.__T.game.h109.act().probe(); return null; }); void p; await pg.mouse.click(R.W * (k % 2 ? 0.35 : 0.65), R.H * 0.45); k++; await wait(600); continue; }
    if (a.phase === 'release') {
      if (a.guide != null && a.guide < 5) { await wait(400); continue; }
      if (shots < 1) { shots++; await shot('release'); }
      // pick: level 3 the most loaded; else alternate the side with fewer steps (the stuck one gets a double knock)
      let i; if (a.F && a.F.length === 3) { const alive = a.F.map((f, j) => [f, j]).filter(([f, j]) => f > 1e-6 || a.n[j] === 0); i = alive.sort((p, q) => q[0] - p[0])[0][1]; } else i = a.n[0] <= a.n[1] ? 0 : 1;
      const [px, py] = a.ps[i]; await pg.mouse.click(px, py); await wait(200);
      const s2 = (await st()).act;
      await pg.mouse.move(rx - 40, ry - 60); await pg.mouse.down(); await pg.mouse.move(rx + 10, ry - 60, { steps: 4 }); await pg.mouse.up(); await wait(250);
      const s3 = (await st()).act; if (s3 && s3.n && s2 && s2.n && s3.n[i] === s2.n[i]) { await pg.mouse.click(rx, ry - 60); await wait(120); await pg.mouse.click(rx, ry - 60); }
      await wait(250); continue;
    }
    if (a.phase === 'recover') { await pg.mouse.move(rx, ry); await pg.mouse.down(); await pg.mouse.move(rx, ry - 100, { steps: 5 }); await pg.mouse.up(); await wait(300); const [px, py] = a.ps[a.broken | 0]; await pg.mouse.click(px, py); await wait(300); continue; }
    if (a.phase === 'finish' && a.zf && a.zf.stage) { await L.blow(pg, { stage: a.zf.stage, adv: null, steep: a.zf.steep }, R); await wait(300); if (shots < 2) { shots++; await shot('finish'); } continue; }
    await wait(250);
  }
  await wait(1200); await shot('end'); log(JSON.stringify(await st()).slice(0, 400));
};
