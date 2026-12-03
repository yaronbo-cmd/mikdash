const L = require('./lib.cjs');
module.exports = async (o) => {
  const { pg, st, shot, log, wait } = o;
  await L.enter(o); const R = await L.dims(pg); const S = { down: false }; let n = 0, last = -1, t0 = Date.now();
  await wait(1200); await shot('start');
  while (Date.now() - t0 < 160000) {
    const s = await st(), a = s && s.act; if (!a || a.finished || s.phase !== 'act') { log('out', s && s.phase); break; }
    if (a.phase === 'find' && a.find && a.find.a && !a.find.hit) { const A0 = a.find.a, B0 = a.find.b; await pg.mouse.move(A0.x, A0.y); await pg.mouse.down(); await pg.mouse.move(B0.x, B0.y, { steps: 24 }); await pg.mouse.up(); await shot('find'); await wait(600); continue; }
    if (a.phase === 'check' && a.hp && a.found === false) { await wait(1200); await pg.mouse.click(a.hp.x, a.hp.y); await shot('found'); await wait(600); continue; }
    if (a.crane) { await L.crane(pg, a.crane, R, S); await wait(120); continue; }
    if (S.down) { await pg.mouse.up(); S.down = false; }
    if (a.cur < 0 || a.untie > 0 || a.turning > 0 || !a.stage) { await wait(300); continue; }
    if (a.bdone !== last) { last = a.bdone; if (last === 1 || last === 3 || last === 4) await shot('boss' + last); }
    await L.blow(pg, a, R); n++; await wait(250);
  }
  await wait(1200); await shot('end'); log('blows', n, JSON.stringify(await st()).slice(0, 300));
};
