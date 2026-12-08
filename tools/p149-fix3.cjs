// p149-fix3 — build 149, rule-67 round 3: the keystone is last; a cancelled touch never places
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=1#machane=c' tools/p149-fix3.cjs
module.exports = async ({ pg, shot, log, wait }) => {
  const S = () => pg.evaluate(() => (window.__MCH ? window.__MCH.state() : null));
  for (let i = 0; i < 120; i++) { const s = await S(); if (s && s.on && !s.cam.fly && !s.crates) break; await wait(1000); }
  await wait(1200);
  await pg.evaluate(() => window.__MCH.setMode('build')); await wait(900);
  // 1. pointercancel after a short touch: nothing placed
  const b0 = (await S()).blocks;
  const r = await pg.evaluate(async () => {
    const c = document.querySelector('canvas.mch-keep') || document.querySelector('canvas'); const t = c.parentElement ? document.elementFromPoint(422, 140) : c;
    const o = { pointerId: 7, clientX: 422, clientY: 140, bubbles: true, pointerType: 'touch', isPrimary: true };
    t.dispatchEvent(new PointerEvent('pointerdown', o)); await new Promise((r) => setTimeout(r, 120)); t.dispatchEvent(new PointerEvent('pointercancel', o)); await new Promise((r) => setTimeout(r, 300));
    t.dispatchEvent(new PointerEvent('pointerdown', { ...o, pointerId: 8 })); await new Promise((r) => setTimeout(r, 120)); t.dispatchEvent(new PointerEvent('pointerup', { ...o, pointerId: 8 })); return t.tagName;
  });
  await wait(300); const b1 = (await S()).blocks; log('target', r, 'cancel+up placed', b1 - b0, '(expect 1: only the real release)');
  // 2. the arch: a keystone early in a bad arch, then another stone is refused
  await pg.evaluate(() => window.__MCH.openArch()); await wait(1500);
  await pg.evaluate(() => { const M = window.__MCH; for (const [i, j] of [[0, 0], [1, 0], [3, 0], [4, 0]]) M.archPut(i, j); M.archPut(2, 2); M.archPut(1, 1); });
  await wait(600); log('stones after key', JSON.stringify((await S()).keshet), await pg.evaluate(() => [...document.querySelectorAll('.mch .m-toast,.mch [class*=toast]')].map((t) => t.innerText).join(' | ')));
  log(await shot('keystone-last'));
};
