// ── u142 ── the fallback path (the base NOT up: a fresh save on '#ulam', before the director starts): the hall's own purse and its own
// end chain; the locks at 0 crowns (chevel 100, chafira 200); a direct link (#chevel1) opens a locked game.
//   W=1280 H=720 node tools/probe138.cjs dist/temple3d.html OUT '?h109=0#ulam' tools/p142-integ-fallback.cjs   (h109=0: no director, so the base never comes up)
const path = require('path');
const L = require('./p142-integ-lib.cjs');
module.exports = async ({ pg, shot, log, wait, errs }) => {
  const esbuild = require('esbuild');
  await pg.evaluate(esbuild.buildSync({ entryPoints: [path.join(__dirname, 'p142-integ-bot.js')], bundle: true, format: 'iife', write: false, logLevel: 'error' }).outputFiles[0].text);
  const click = async (sel) => { let b = null; for (let i = 0; i < 40 && !b; i++) { b = await pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel); if (!b) await wait(250); } if (!b) throw new Error('no ' + sel); await pg.mouse.click(b.x, b.y); await wait(350); };
  await pg.waitForSelector('.u142 .u-hall', { timeout: 120000 }); await wait(1500);
  const r = await pg.evaluate(() => ({ ready: !!(window.__BASE141 && window.__BASE141.ready), own: !!document.querySelector('.u142 .u-purse .u-pline'), chevel: document.querySelector('.u142 .u-card.g-chevel').className, chafira: document.querySelector('.u142 .u-card.g-chafira').className, road: window.__ULAM.model.roadTotal(window.__ULAM.state()) }));
  log('fallback hall:', JSON.stringify(r));
  await shot('fallback-hall');
  await pg.evaluate(() => document.querySelector('.u142 .u-card.g-chafira').scrollIntoView({ inline: 'center' })); await wait(500);
  await click('.u142 .u-card.g-chevel'); await wait(200); await shot('fallback-locked-cards');
  log('tap on the locked chevel: still the hall =', !!(await pg.$('.u142 .u-hall')) && !(await pg.$('.u142 .u-game')));
  await pg.evaluate(() => document.querySelector('.u142 .u-card.g-gazit').scrollIntoView({ inline: 'center' })); await wait(400);
  await click('.u142 .u-card.g-gazit'); await wait(700); await click('.u142 [data-u="lv-1"]'); await click('.u142 .u-side [data-u=play]');
  const s0 = await L.snap(pg);
  await pg.waitForFunction(() => { const r = document.querySelector('.u142-run'); return r && r.__gazit; }, null, { timeout: 20000 }); await wait(800);
  for (let i = 0; i < 200; i++) {
    const m = await pg.evaluate(() => { const z = document.querySelector('.u142-run') && document.querySelector('.u142-run').__gazit; if (!z || z.over || z.game.status !== 'play') return null; const p = window.__GZB.pick(z.game); return p && { from: z.grab(p.slot), to: z.dropAt(p.slot, p.r, p.c) }; });
    if (!m) break;
    await pg.mouse.move(m.from.x, m.from.y); await pg.mouse.down(); await pg.mouse.move(m.to.x, m.to.y, { steps: 8 }); await pg.mouse.up(); await wait(250);
  }
  const end = await L.waitEnd(pg, wait, shot, 'fallback-gazit-l1');
  const last = await pg.evaluate(() => window.__ULAM_LAST), s1 = await L.snap(pg);
  const c = L.compare(s0.u, s1.u, last.rc, s1.score - s0.score, { game: 'gazit', level: '1', grade: last.result.grade });
  log(`fallback gazit l1: grade ${last.result.grade}, end ${end.kind}, pts ${last.rc.pts}`, c.ok ? 'MODEL OK' : 'MODEL MISMATCH ' + c.bad.join('; '));
  await L.answer(pg, wait, 'home'); await wait(800);
  await pg.evaluate(() => { location.hash = '#chevel1'; }); await wait(2500);
  log('direct #chevel1 on a locked chevel → its screen:', !!(await pg.$('.u142 .u-game.g-chevel')));
  await shot('fallback-direct-chevel');
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
