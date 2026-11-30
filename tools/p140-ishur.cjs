// probe140 script: the approvals (stage 0, build 140, "לוח האישורים") played with real mouse drags through the act's screen points (A.bot).
//   level A: the props to 2 and 4 (BAD=1: first to 1 and 3 — a crack), the pegs, the weight to the gold mark; level B: the turn into the
//   light, the lime on both halves, the carving; level C: the top stone over the seam, two ties, the push then the offset load.
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function("A", "M", "return (" + e + ")")(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(250); };
  const drag = async (a, b, n = 6, hold = 0) => { await pg.mouse.move(a.x, a.y); await pg.mouse.down(); for (let i = 1; i <= n; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(40); } await wait(80 + hold); await pg.mouse.up(); await wait(300); };
  const D = () => A('JSON.stringify(A.dbg ? 0 : 0) && JSON.stringify({ phase: M.phase, props: M.props, pegs: M.pegs, top: M.top, ties: M.ties, load: M.load, cap: M.cap(), results: M.results, cracks: M.cracks, waves: M.waves, limed: M.limed, pts: M.pts, done: M.done })');
  const lv = await A('M.lv'); log('start lv', lv, await D()); await shot('start');
  const load = async () => { const a = await A('A.bot.slider(0)'), b = await A('A.bot.slider(0.7)'); await drag(a, b, 6, 2500); log('loaded', await D()); };
  if (lv === 1) {
    const plan = process.env.BAD ? [[1, 3], [2, 4]] : [[2, 4]];
    for (const [s0, s1] of plan) {
      await drag(await A('A.bot.prop(0)'), await A(`A.bot.slot(${s0})`)); await drag(await A('A.bot.prop(1)'), await A(`A.bot.slot(${s1})`)); log('placed', await D());
      if (s0 === 2) { await tap(await A('A.bot.prop(0)')); await tap(await A('A.bot.prop(1)')); }
      await shot('props' + s0); await load(); await shot('after-load' + s0); await wait(1500);
    }
  } else if (lv === 2) {
    const t = await A('A.bot.turn()'); await drag(t, { x: t.x + 200, y: t.y }, 8, 1500); log('turned', await D()); await shot('waves'); await wait(1200);
    for (const w of ['stone', 'gold']) { const l = await A(`A.bot.lime(${JSON.stringify(w)})`); await drag(l.from, { x: l.to.x + 10, y: l.to.y }, 8); log('lime', w, await D()); }
    await shot('limed'); await tap(await A('A.bot.carve()')); await wait(800); await shot('carved');
  } else {
    await drag(await A('A.bot.top()'), await A('A.bot.topAt("seam")'), 8); await tap(await A('A.bot.socket(0)')); await tap(await A('A.bot.socket(1)')); log('set', await D()); await shot('set');
    await load(); await shot('side'); await wait(800); await load(); await shot('offset');
  }
  await wait(2500); await shot('end'); log('end', await D());
  for (let i = 0; i < 12; i++) { await wait(1000); const s = await st(); if (!s.act || s.act.id === undefined) break; }
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
