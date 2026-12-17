// build 171 run 6 — rule 69: THE REMOVAL SEEN. Boots #stage=13 with REAL timers (no pg.clock), plays the lintels' act (maltra) to its
// summary, clicks the summary's own "next", and from that click an in-page requestAnimationFrame trace records per drawn frame: the game
// time (the director's clamp, dt ≤ 0.25 s), the director's phase, the camera's position and how far it moved, the held record
// (__K69.K69.hold.h136: its ready time), the fades running and the stand-in's opacity, the puffs. Meanwhile a burst of screenshots
// (/home/user/scratch/k69/fade2/g-N.jpg). SLOW=x sets __K69_SLOW (the robots' slower fade, to photograph it at SwiftShader's ~2 fps).
//   [SLOW=0.15] [N=14] [TIME=noon] [PINCH=1] node tools/p171/k69-fade2.cjs   (PINCH: right after the click, a two-finger pinch out on the canvas; BTN=home|next|again: the summary's button; PUFF=1: first shot at the release; CAP=n: the canvas after each of n frames, c-NN.jpg)
const { chromium } = require('playwright'); const fs = require('fs');
const N = +(process.env.N || 14);
const OUT = '/home/user/scratch/k69/fade2/'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
  const wait = (ms) => pg.waitForTimeout(ms); const H = (f, a) => pg.evaluate(f, a);
  await pg.goto('file:///home/user/mikdash/dist/test.html#stage=13');
  await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 400000, polling: 1000 });
  for (let i = 0; i < 150; i++) { if (await H(() => !!(__T.game.h109 && __T.game.h109.pack && __T.game.h109.pack.key === 'h136' && __T.game.h109.state().phase === 'walk'))) break; await wait(2000); }
  log('walk');
  const shut = () => H(() => { let n = 0; for (const m of document.querySelectorAll('.gm-modal.on')) { const k = m.querySelector('button'); if (k) { k.click(); n++; } } return n; });   // (the stage's opening fact card: the player closes it — open, it holds the follow camera)
  for (let i = 0; i < 4; i++) { if (!(await shut())) break; await wait(1500); }
  if (process.env.TIME) { const r = await H((t) => { try { __T.setTime(t); return 'ok'; } catch (e) { return String(e); } }, process.env.TIME); log('setTime', process.env.TIME, r); }
  const id = await H(() => { const q = __T.game.h109.openList().find((x) => x.k === 'maltra'); return q && q.id; });
  await H((id) => __T.game.h109._goId(id), id); await wait(1500); await H(() => __T.game.h109._tp());
  for (let i = 0; i < 60; i++) { if ((await H(() => __T.game.h109.state().phase)) === 'act') break; await wait(1500); if (i % 5 === 4) await H(() => __T.game.h109._tp()); }
  log('act', id); await wait(4000);
  await H(() => { __T.game.h109._end({ stars: 3 }); return 1; });
  for (let i = 0; i < 150; i++) {
    if (await H(() => !!document.querySelector('.b41-sumL button[data-a="next"]'))) break;
    await H(() => { const k = document.querySelector('.b41-cer [data-a="skip"]') || document.querySelector('[data-a="pick"]'); if (k) k.click(); });
    for (const sel of ['.b41-cer [data-a="later"]', '.b41-cer .pk', '.b41-sumL [data-a="p0"]']) { const el = await pg.$(sel); if (el && await el.isVisible()) { try { await el.click({ timeout: 4000, force: true }); } catch (e) { /* */ } break; } }
    await wait(1000);
  }
  log('summary up', 'modals closed before', await H(() => document.querySelectorAll('.gm-modal.on').length));
  if (process.env.SLOW) await H((s) => { globalThis.__K69_SLOW = +s; }, process.env.SLOW);
  // the trace: one row per drawn frame, from the click
  await H((btn) => {
    const R = (globalThis.__TR = []); let last = 0, gt = 0, pp = null;
    const f = (ms) => {
      const dt = last ? Math.min(0.25, Math.max(0, (ms - last) / 1000)) : 0; last = ms; gt += dt;
      const c = __T.camera.position, mv = pp ? Math.hypot(c.x - pp[0], c.y - pp[1], c.z - pp[2]) : 0; pp = [c.x, c.y, c.z];
      const Hd = __K69.K69.hold.h136; const cp = __T.scene.children.find((o) => o.name === 'k69-fade'); let op = null;
      if (cp) cp.traverse((q) => { if (q.isMesh && op == null) op = +(Array.isArray(q.material) ? q.material[0] : q.material).opacity.toFixed(2); });
      R.push({ ms: Math.round(ms), gt: +gt.toFixed(2), ph: __T.game.h109.state().phase, cam: pp.map((v) => +v.toFixed(1)), mv: +mv.toFixed(2), held: Hd ? +Hd.t.toFixed(2) : null, fades: __K69.FX.fades, op, puffs: __K69.FX.puffs | 0, sum: !!document.querySelector('.b41-sumL'), modal: !!document.querySelector('.gm-modal.on') });
      if (R.length < 400) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    const k = document.querySelector('.b41-sumL button[data-a="' + btn + '"]'); if (k) k.click();
  }, process.env.BTN || 'next');
  if (process.env.PINCH) {   // (the player's own pinch, out: the follow camera 6× farther — twin.js zoom, up to 6 outside a work)
    const r = await H(() => { const cv = __T.renderer.domElement; const ev = (type, id, x) => cv.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 11, clientX: x, clientY: 320, bubbles: true, cancelable: true }));
      ev('pointerdown', 11, 500); ev('pointerdown', 12, 780); for (const [a, b] of [[540, 740], [580, 700], [620, 660], [630, 650]]) { ev('pointermove', 11, a); ev('pointermove', 12, b); } ev('pointerup', 11, 630); ev('pointerup', 12, 650); return 'pinched'; });
    log(r);
  }
  if (process.env.CAP) {   // (CAP=n: the canvas itself after each of the next n drawn frames — __T.afterFrame, the world only, no HTML layer)
    await H((n) => { const C = (globalThis.__CAP = []); const f = () => { const R = globalThis.__TR || []; const r = R[R.length - 1] || {}; try { C.push({ r, url: __T.renderer.domElement.toDataURL('image/jpeg', 0.8) }); } catch (e) { C.push({ r, err: String(e) }); } if (C.length < n) __T.afterFrame(f); }; __T.afterFrame(f); }, +process.env.CAP);
  }
  const t0 = Date.now(); log('clicked');
  const rows = [];
  if (process.env.PUFF) { for (let i = 0; i < 200; i++) { if (await H(() => (__K69.FX.puffs | 0) > 0 || !__K69.K69.hold.h136)) break; await wait(50); } log('released', JSON.stringify(await H(() => { const R = globalThis.__TR; return R[R.length - 1]; }))); }   // (PUFF: the first shot at the release itself, for the dust)
  for (let i = 1; i <= N; i++) {
    const s = await H(() => { const R = globalThis.__TR; const r = R[R.length - 1] || {}; return { ...r, last: __K69.FX.last, n: R.length }; });
    try { await pg.screenshot({ path: OUT + `g-${i}.jpg`, type: 'jpeg', quality: 85, timeout: 30000 }); } catch (e) { s.shot = 'failed'; }
    const a = await H(() => { const R = globalThis.__TR; const r = R[R.length - 1] || {}; return { gt: r.gt, op: r.op, fades: r.fades, held: r.held, puffs: r.puffs }; });
    s.after = a; s.wall = Date.now() - t0; rows.push(s); log('shot', i, JSON.stringify(s));
    if (!process.env.SLOW && i > 3 && a.fades === 0 && a.held == null && s.held == null) await wait(300);
  }
  await wait(3000);
  if (process.env.CAP) { const C = await H(() => globalThis.__CAP.map((c) => ({ r: c.r, url: c.url, err: c.err }))); C.forEach((c, i) => { if (c.url) fs.writeFileSync(OUT + `c-${String(i + 1).padStart(2, '0')}.jpg`, Buffer.from(c.url.split(',')[1], 'base64')); log('cap', i + 1, JSON.stringify(c.r), c.err || ''); }); }
  const tr = await H(() => globalThis.__TR);
  fs.writeFileSync(OUT + 'trace' + (process.env.SLOW ? '-slow' : '') + '.json', JSON.stringify({ rows, tr, errs, last: await H(() => __K69.FX.last) }, null, 1));
  log('frames', tr.length, 'pageerrors', errs.length, errs.slice(0, 3).join(' | '));
  await b.close();
})();
