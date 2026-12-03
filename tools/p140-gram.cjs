// probe140 script: the drafting table (stage 0, build 140, "הגרמושקה") played with real mouse taps/drags through the act's screen points (A.bot):
//   level A/B: each required segment drawn as a path (tap the anchor, drag its end onto the next cross), the fold's tab pulled; level C: two
//   folds and the view turned to 30°.  env: BAD=1 — one wrong pair first (a crease)
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function("A", "M", "return (" + e + ")")(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(200); };
  const drag = async (a, b, n = 6) => { await pg.mouse.move(a.x, a.y); await pg.mouse.down(); for (let i = 1; i <= n; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(40); } await wait(80); await pg.mouse.up(); await wait(300); };
  log('start', JSON.stringify(await A('A.dbg ? 0 : 0')), JSON.stringify((await st()).act).slice(0, 400));
  await shot('start');
  const need = await A('M.need.slice()');
  if (process.env.BAD && need.length) { const a = need[0].split('-')[0]; await tap(await A(`A.bot.cross(${JSON.stringify(a)})`)); const bad = await A(`M.crosses().find(k => k !== ${JSON.stringify(a)} && !M.need.includes([${JSON.stringify(a)}, k].sort().join('-')))`); await drag(await A(`A.bot.cross(${JSON.stringify(a)})`), await A(`A.bot.cross(${JSON.stringify(bad)})`)); log('bad', bad, JSON.stringify(await A('M.creases'))); await shot('crease'); }
  let k = 0;
  for (const s of need) {
    const [a, b] = s.split('-'); const anc = await A('M.anchor');
    const [from, to] = anc === b ? [b, a] : [a, b];
    if (anc !== from) await tap(await A(`A.bot.cross(${JSON.stringify(from)})`));
    const pa = await A(`A.bot.cross(${JSON.stringify(from)})`), pb = await A(`A.bot.cross(${JSON.stringify(to)})`);
    await drag(pa, pb); log('seg', s, JSON.stringify(pa), JSON.stringify(pb), JSON.stringify(await A('M.locked.length + "/" + M.need.length + " a=" + M.anchor')));
    if (++k === 2) await shot('two-lines');
  }
  for (let f = 0; f < 3; f++) {
    for (let i = 0; i < 10 && (await A('M.phase')) === 'fold' && !(await A('A.bot.tab()')); i++) await wait(400);
    if ((await A('M.phase')) !== 'fold') break;
    await shot('tab' + f); const t = await A('A.bot.tab()'); await drag(t, { x: t.x, y: t.y - 140 }, 8); await wait(2500); log('fold', JSON.stringify(await A('({ f: M.foldsDone, leaf: M.leaf, phase: M.phase })')));
  }
  if ((await A('M.phase')) === 'view') { await shot('view'); const l = await A('A.bot.left()'); await drag(l, { x: l.x + 100, y: l.y }, 8); await wait(1800); await shot('turned'); }
  await wait(2500); await shot('end');
  log('end', JSON.stringify(await A('A.dbg ? M.result() : 0')), JSON.stringify((await st())).slice(0, 300));
  for (let i = 0; i < 12; i++) { await wait(1000); const s = await st(); if (!s.act) break; }
  await shot('after'); log('errs', JSON.stringify(errs.slice(0, 8)));
};
