// ── u143 ── tools/p143-integ.cjs — build 143's integration robot over the BUILT page (dist/temple3d.html) WITH the shared base up
// (the build-142 driver, tools/p142-integ.cjs, with the wave-2 helpers): '#stage=1' → walk until the base runs → the phases.
// A phase name is tools/p143-integ-<name>.cjs, or tools/p142-integ-<name>.cjs when there is no 143 file (base, gazit, …).
//   LINE=new node build.mjs
//   W=844 H=390 PHASE=base,kela,migdal,daily,prize,reload node tools/probe138.cjs dist/temple3d.html OUT '#stage=1' tools/p143-integ.cjs
const path = require('path'), fs = require('fs');
module.exports = async (o) => {
  const { pg, st, log, wait, unmodal } = o;
  const esbuild = require('esbuild');
  const bot = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'p143-integ-bot.js')], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8' }).outputFiles[0].text;
  const U = () => pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state())));
  const box = async (sel) => pg.evaluate((s) => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
  const click = async (sel, what) => { let b = null; for (let i = 0; i < 40 && !(b && b.w > 0); i++) { b = await box(sel); if (!(b && b.w > 0)) await wait(250); } if (!(b && b.w > 0)) throw new Error('no ' + (what || sel)); await pg.mouse.click(b.x, b.y); await wait(350); return b; };
  for (let i = 0; i < 80; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && await pg.evaluate(() => !!(window.__T.game.base141 && window.__BASE141 && window.__BASE141.ready))) break; await pg.mouse.click(450, 200); await wait(1500); }
  const ready = await pg.evaluate(() => !!(window.__BASE141 && window.__BASE141.ready));
  log('BASE.ready', ready);
  await pg.evaluate(bot);
  await pg.evaluate(() => window.__ULAM && window.__ULAM.ready);
  o.U = U; o.box = box; o.click = click; o.ready = ready;
  o.results = [];
  const phases = (process.env.PHASE || 'base').split(',');
  for (const p of phases) {
    log('── phase', p);
    const f = fs.existsSync(path.join(__dirname, 'p143-integ-' + p + '.cjs')) ? 'p143-integ-' + p + '.cjs' : 'p142-integ-' + p + '.cjs';
    try { await require(path.join(__dirname, f))(o); } catch (e) { log('PHASE ERROR', p, e && e.stack ? e.stack.slice(0, 900) : e); o.results.push({ name: 'phase ' + p, ok: false }); await o.shot('phase-error-' + p).catch(() => {}); }
  }
  const bad = o.results.filter((r) => !r.ok);
  log(`SUMMARY: ${o.results.length - bad.length}/${o.results.length} checks OK${bad.length ? ' — FAILED: ' + bad.map((r) => r.name).join(' | ') : ''}`);
  log('errs', JSON.stringify(o.errs.filter((e) => !/GPU stall|toNonIndexed|fonts\.g/.test(e)).slice(0, 12)));
};
