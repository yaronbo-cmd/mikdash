// probe144 script: the ending "הגיע זמן הנעילה" (build 144) by real mouse: the slab lifted by its ring (drag up from it), then every
//   step touched on its part (A.bot.step: the keys, each leaf's edge, the pin house, the beam, the chain, the slab).
module.exports = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; return new Function('A', 'return (' + e + ')')(A); }, expr);
  const dbg = () => pg.evaluate(() => { const a = window.__T.game.h109.act(); return a && a.dbg ? a.dbg() : null; });
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(350); };
  let last = null, same = 0;
  for (let g = 0; g < 80; g++) {
    const d = await dbg(); if (!d || !d.step) break;
    if (d.step === last) { if (++same > 4) { log('stuck at', JSON.stringify(d)); break; } } else { same = 0; last = d.step; }
    if (process.env.SHOTS && d.step !== globalThis.__shotP) { globalThis.__shotP = d.step; await wait(900); await shot(String(d.step).replace(/\W/g, '_')); } log('step', d.step, d.i, '/', d.n);
    const p = await A('A.bot.step()');
    if (d.step === 'ring') { await pg.mouse.move(p.x, p.y); await pg.mouse.down(); for (let k = 1; k <= 12; k++) { await pg.mouse.move(p.x, p.y - 15 * k); await wait(40); } await pg.mouse.up(); await wait(400); continue; }
    if (/keyUp/.test(d.step) && !globalThis.__glided) { globalThis.__glided = 1; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); for (let k = 1; k <= 4; k++) { await pg.mouse.move(p.x, p.y - 10 * k); await wait(40); } await wait(200); const b = await A('A.bot.step()'); for (let k = 1; k <= 8; k++) { await pg.mouse.move(p.x + (b.x - p.x) * k / 8, p.y - 40 + (b.y - p.y + 40) * k / 8); await wait(40); } await pg.mouse.up(); await wait(500); log('glide', JSON.stringify(await dbg())); continue; }
    await tap(p); if (/keyOut/.test(d.step)) await wait(1300);
  }
  log('end', JSON.stringify(await dbg())); await shot('end'); await wait(3500); log('state', JSON.stringify(await st()).slice(0, 300));
};
