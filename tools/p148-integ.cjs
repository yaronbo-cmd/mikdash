// ── u148 ── tools/p148-integ.cjs — build 148's integration robot over the BUILT page WITH the shared base up (the build-143 driver,
// tools/p143-integ.cjs, with the wave-3 helpers of tools/p148-integ-bot.js): '#stage=1' → walk until the base runs → the phases.
// A phase name is tools/p148-integ-<name>.cjs, else p143-integ-<name>.cjs, else p142-integ-<name>.cjs.
//   LINE=new FILM=1 node build.mjs
//   INIT='window.__CF_BOT={};window.__U142_TEST=1;window.__U148_TEST={songClock:"frames",dt:4/60};' W=844 H=390 \
//     PHASE=hall,shir,regel,shayara,endless,daily,naive,screens node tools/probe138.cjs dist/temple3d.html OUT '#stage=1' tools/p148-integ.cjs
// (one or two phases a call: each call is a fresh browser and a fresh save)
const path = require('path'), fs = require('fs');
module.exports = async (o) => {
  const { pg, st, log, wait, unmodal } = o;
  const esbuild = require('esbuild');
  const bundle = (f) => esbuild.buildSync({ entryPoints: [path.join(__dirname, f)], bundle: true, format: 'iife', write: false, target: 'es2020', logLevel: 'error', charset: 'utf8' }).outputFiles[0].text;
  const U = () => pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state())));
  const box = async (sel) => pg.evaluate((s) => { const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
  const click = async (sel, what) => { let b = null; for (let i = 0; i < 40 && !(b && b.w > 0); i++) { b = await box(sel); if (!(b && b.w > 0)) await wait(250); } if (!(b && b.w > 0)) throw new Error('no ' + (what || sel)); await pg.mouse.click(b.x, b.y); await wait(350); return b; };
  for (let i = 0; i < 80; i++) { await unmodal(); const s = await st(); if (s && s.phase === 'walk' && await pg.evaluate(() => !!(window.__T.game.base141 && window.__BASE141 && window.__BASE141.ready))) break; await pg.mouse.click(450, 200); await wait(1500); }
  const ready = await pg.evaluate(() => !!(window.__BASE141 && window.__BASE141.ready));
  log('BASE.ready', ready);
  await pg.evaluate(bundle('p148-integ-bot.js'));
  await pg.evaluate(() => window.__ULAM && window.__ULAM.ready);
  o.U = U; o.box = box; o.click = click; o.ready = ready;
  o.results = [];
  o.ok = (name, c, d = '') => { o.results.push({ name, ok: !!c }); log(`${name}: ${c ? 'OK' : 'FAIL'} ${d}`); };
  const phases = (process.env.PHASE || 'hall').split(',');
  for (const p of phases) {
    log('── phase', p);
    const f = ['p148', 'p143', 'p142'].map((v) => `${v}-integ-${p}.cjs`).find((x) => fs.existsSync(path.join(__dirname, x)));
    try { await require(path.join(__dirname, f))(o); } catch (e) { log('PHASE ERROR', p, e && e.stack ? e.stack.slice(0, 900) : e); o.results.push({ name: 'phase ' + p, ok: false }); await o.shot('phase-error-' + p).catch(() => {}); }
  }
  const bad = o.results.filter((r) => !r.ok);
  log(`SUMMARY: ${o.results.length - bad.length}/${o.results.length} checks OK${bad.length ? ' — FAILED: ' + bad.map((r) => r.name).join(' | ') : ''}`);
  const errs = o.errs.filter((e) => !/GPU stall|toNonIndexed|fonts\.g/.test(e));
  log('console errors/warnings', errs.length, JSON.stringify(errs.slice(0, 14)));
};
