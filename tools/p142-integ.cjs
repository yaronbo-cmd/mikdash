// ── u142 ── tools/p142-integ.cjs — build 142's integration robot over the BUILT page (dist/temple3d.html) WITH the shared base up:
// '#stage=1' → walk until the base runs → its home → the "משחקים" slot → the hall → each game by mouse → the base's summary.
//   W=844 H=390 PHASE=base node tools/probe138.cjs dist/temple3d.html OUT '#stage=1' tools/p142-integ.cjs
const path = require('path');
module.exports = async (o) => {
  const { pg, st, shot, log, wait, errs, unmodal } = o;
  const esbuild = require('esbuild');
  const bot = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'p142-integ-bot.js')], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error' }).outputFiles[0].text;
  const U = () => pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state())));
  const box = async (sel) => pg.evaluate((s) => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null; let r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth || r.left < 0)) { e.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); r = e.getBoundingClientRect(); }   /* ── u143 ── (the hall has 7 cards now: one may be scrolled out of view) */ return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
  const click = async (sel, what) => { let b = null; for (let i = 0; i < 40 && !b; i++) { b = await box(sel); if (!b) await wait(250); } if (!b) throw new Error('no ' + (what || sel)); await pg.mouse.click(b.x, b.y); await wait(350); return b; };
  // 1. walk until the base runs
  for (let i = 0; i < 80; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && await pg.evaluate(() => !!(window.__T.game.base141 && window.__BASE141 && window.__BASE141.ready))) break; await pg.mouse.click(450, 200); await wait(1500); }
  const ready = await pg.evaluate(() => !!(window.__BASE141 && window.__BASE141.ready));
  log('BASE.ready', ready);
  await pg.evaluate(bot);
  o.U = U; o.box = box; o.click = click; o.ready = ready;
  const phases = (process.env.PHASE || 'base').split(',');
  for (const p of phases) { log('── phase', p); await require(path.join(__dirname, 'p142-integ-' + p + '.cjs'))(o); }
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 12)));
};
