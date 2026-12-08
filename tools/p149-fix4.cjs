// p149-fix4 — build 149, rule-67 round 3 (Gemini): ↺ is undoable with ↶ אבן; each span stands with its own thing
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=1#machane=c' tools/p149-fix4.cjs
module.exports = async ({ pg, shot, log, wait }) => {
  const S = () => pg.evaluate(() => (window.__MCH ? window.__MCH.state() : null));
  const B = (lbl) => pg.evaluate((l) => { const b = [...document.querySelectorAll('.mch button')].find((x) => x.getAttribute('aria-label') === l); if (b) b.click(); return !!b; }, lbl);
  for (let i = 0; i < 120; i++) { const s = await S(); if (s && s.on && !s.cam.fly && !s.crates) break; await wait(1000); }
  await wait(1200);
  await pg.evaluate(() => window.__MCH.openArch()); await wait(1500);
  await pg.evaluate(() => { const M = window.__MCH; for (const [i, j] of [[0, 0], [1, 1], [3, 1]]) M.archPut(i, j); });
  await B('מההתחלה'); await wait(300); log('after reset', (await S()).keshet.stones);
  await B('להוריד את האבן האחרונה'); await wait(300); log('after ↶', (await S()).keshet.stones, '(expect 3)');
  await pg.evaluate(() => window.__MCH.archPut(4, 0)); await pg.evaluate(() => window.__MCH.archPut(2, 2)); await wait(4500);
  log('gaps', JSON.stringify((await S()).keshet.gaps));
  await pg.evaluate(() => window.__MCH.setMode('walk')); await wait(1500); log(await shot('stand-3'));
  for (const [g, st] of [[4, [[0, 0], [1, 1], [4, 1], [5, 0], [2, 2], [3, 2]]], [5, [[0, 0], [1, 1], [2, 2], [4, 2], [5, 1], [6, 0], [3, 3]]]]) {
    await pg.evaluate(() => window.__MCH.openArch()); await wait(1200); await B(`מרחק ${g}`); await wait(400);
    await pg.evaluate((s) => { for (const [i, j] of s) window.__MCH.archPut(i, j); }, st); await wait(4500);
    log('gap', g, JSON.stringify((await S()).keshet.gaps));
    await pg.evaluate(() => window.__MCH.setMode('walk')); await wait(1500); log(await shot('stand-' + g));
  }
};
