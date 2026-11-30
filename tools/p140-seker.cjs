// probe140 script: the survey (stage 0, build 140, "דו"ח 0") level A played with real mouse drags: the aim (left drag), the leg's slider
// held until the lock, the seal — four stations.
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function("A", "M", "return (" + e + ")")(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(300); };
  await shot('start');
  for (let i = 0; i < 4; i++) {
    const s = await A('({ yaw: M.cur().yaw, k: M.cur().k, kT: M.cur().kT, aimed: M.cur().aimed })'); if (!s) break;
    if (!s.aimed) { const l = await A('A.bot.left()'), dx = -s.yaw / 0.35; await pg.mouse.move(l.x, l.y); await pg.mouse.down(); for (let j = 1; j <= 6; j++) { await pg.mouse.move(l.x + dx * j / 6, l.y); await wait(40); } await pg.mouse.up(); await wait(400); }
    const s2 = await A('({ k: M.cur().k, kT: M.cur().kT, aimed: M.cur().aimed })'); log('aimed', i, JSON.stringify(s2));
    const r = await A('A.bot.leg()'), dy = (s2.kT - s2.k) * 160;
    await pg.mouse.move(r.x, r.y); await pg.mouse.down(); for (let j = 1; j <= 6; j++) { await pg.mouse.move(r.x, r.y + dy * j / 6); await wait(40); } for (let w = 0; w < 30 && !(await A('M.cur() && M.cur().locked')); w++) await wait(500);
    if (i === 0) await shot('held');
    await pg.mouse.up(); await wait(300);
    log('lock', i, JSON.stringify(await A('({ locked: M.st[' + i + '].locked, pts: M.pts })')));
    await tap(await A('A.bot.seal()')); for (let w = 0; w < 20 && (await A('M.cur() ? M.cur().i : -1')) === i; w++) await wait(400);
    if (i === 0) await shot('sealed');
  }
  await wait(2500); await shot('end'); log('end', JSON.stringify(await A('({ done: M.done, pts: M.pts, max: M.max })')));
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
