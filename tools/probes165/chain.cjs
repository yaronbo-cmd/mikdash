// build 165 — the full chain (spec v7 §12.9) by touch in ONE save: the quarry split → the haul → the wall → the fill, and the stone's
// record at every step (G.h165.v7.stones: where it is, its marks). Each step is the minigame's own touch probe after a page reload.
const path = require('path');
module.exports = async (ctx) => {
  const { pg, log, wait } = ctx;
  const rec = async (tag) => { const v = await pg.evaluate(() => { const g = window.__T.game; const s7 = (g.G || g.state || {}).h165 || {}; return s7.v7 && { stones: s7.v7.stones, roads: s7.v7.roads, mark: s7.v7.mark }; }); log('RECORD', tag, JSON.stringify(v).slice(0, 900)); };
  const steps = [['#bkia1', 'bkia.cjs'] /* the quarry's split: the stone's record is born (the regions' rocks set done first, so the split is the quarry's) */, ['#hovala1', 'hovala.cjs'], ['#choma1', 'choma.cjs'], ['#miluy1', 'miluy.cjs']];
  for (let i = 0; i < steps.length; i++) {
    const [h, f] = steps[i];
    if (!i) { await pg.evaluate(() => { const g = window.__T.game; const s = (g.G || g.state).h165; for (const r of ['sw', 's', 'e', 'n']) if (s.regions[r]) s.regions[r].rock = 1; try { g.save && g.save(); } catch (e) { /* */ } }); await wait(800); await pg.reload(); await pg.waitForFunction(() => window.__T && window.__T.booted && window.__T.game, null, { polling: 250, timeout: 200000 }); }
    if (i) { const u = new URL(pg.url()); u.hash = h; await pg.goto(u.toString()); await pg.reload(); await pg.waitForFunction(() => window.__T && window.__T.booted && window.__T.game, null, { polling: 250, timeout: 200000 }); }
    log('STEP', h); await require(path.resolve('tools/probes165', f))(ctx); await wait(1500); await rec(h);
  }
};
