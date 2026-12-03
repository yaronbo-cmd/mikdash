// probe144 script: "הכנף נתלית ושטה" (build 144) with real mouse gestures through A.bot: the soot (check, rub the black, rock both
//   sides), the stone slid under the dome and wedged, the lever down, the trestles, the peg, the lowering up, the collar, the latch;
//   afloat: wedges tapped against the tilt until the leaf stands (by the model's L), then a push in the soft window (m-swing windowOf).
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(800); }
  await wait(1500);
  const A = (expr) => pg.evaluate((e) => { const a = window.__T.game.h109.act(); const A = a && a.probe ? a.probe() : null; if (!A) return null; const M = A.model; return new Function('A', 'M', 'return (' + e + ')')(A, M); }, expr);
  const tap = async (p) => { if (!p) return; await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); await wait(200); };
  const path = async (pts, n = 5) => { await pg.mouse.move(pts[0].x, pts[0].y); await pg.mouse.down(); for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; for (let i = 1; i <= n; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(30); } } await wait(80); await pg.mouse.up(); await wait(250); };
  const lv = await A('M.lv'); log('start lv', lv); let pushes = 0; await pg.evaluate(() => { globalThis.__H139_FF = 4; });
  const W = await A('A.W'), H = await A('A.H');
  for (let guard = 0; guard < 400; guard++) {
    const s = await A('(() => { const f = M.cur(); return { part: M.part, leaf: M.leaf, done: M.done, black: f.black, ring: f.ring, rock: f.rock, stone: f.stone, collar: f.collar, L: f.L, still: f.swing ? f.swing.still() : null, th: f.swing ? f.swing.th : null, band: M.part === "band" ? M.bandNow() : null, W: M.wicket }; })()');
    if (!s || s.done) break;
    if (process.env.SHOTS && s.part !== globalThis.__shotP) { globalThis.__shotP = s.part; await wait(900); await shot(String(s.part).replace(/\W/g, '_')); } log('step', s.part, s.leaf, s.th != null ? 'th ' + s.th.toFixed(3) + ' still ' + s.still : '', s.L ? s.L.map((v) => v.toFixed(2)).join(',') : '', s.part === 'soot' ? JSON.stringify({ b: s.black, r: s.ring, k: s.rock }) : '');
    const P = await A('A.bot.loupe()');
    if (s.part === 'soot') {
      if (!s.black) { await tap(await A('A.bot.left()')); continue; }
      if (!s.black.every(Boolean)) { const k = s.black.findIndex(Boolean); const a = (k * Math.PI) / 4; await tap({ x: P.x + Math.cos(a) * P.R * 0.55, y: P.y + Math.sin(a) * P.R * 0.55 }); continue; }
      await tap({ x: P.x - (P.R - 14), y: P.y }); await tap({ x: P.x + (P.R - 14), y: P.y }); continue;
    }
    if (s.part === 'stone') { const a = { x: W * 0.48, y: H * 0.6 }; await path([a, { x: a.x - 2 * s.stone, y: a.y }], 10); const off = await A('M.cur().stone'); log('stone', off); if (Math.abs(off) <= 4) await tap(await A('A.bot.right()')); continue; }
    if (s.part === 'lift') { const R = await A('A.bot.right()'); await path([{ x: R.x, y: H * 0.35 }, { x: R.x, y: H * 0.35 + 100 }]); continue; }
    if (s.part === 'trestle') { for (const i of [0, 1]) await tap(await A(`A.bot.trestle(${i})`)); continue; }
    if (s.part === 'peg') { await tap(await A('A.bot.peg()')); continue; }
    if (s.part === 'lower') { const R = await A('A.bot.right()'); await path([{ x: R.x, y: H * 0.85 }, { x: R.x, y: H * 0.85 - 175 }], 12); continue; }
    if (s.part === 'collar') { if (!s.collar) { await tap(await A('A.bot.left()')); await tap(await A('A.bot.right()')); } else await tap(await A('A.bot.latch()')); continue; }
    if (s.part === 'swing' || s.part === 'wtune' || s.part === 'wtest' || s.part === 'band') {
      if (s.part === 'band') {
        if (Math.abs(s.band) > 1.5) { const leaf = 0, w = s.band > 0 ? 0 : 0; void w; await tap(await A(`A.bot.band(${leaf}, ${s.band > 0 ? 0 : 0})`)); log('band', s.band); }
        await tap({ x: P.x, y: P.y }); continue;
      }
      // the wedge against the tilt: the housing moves away from wedge w (direction w+180): pick the w whose opposite best cancels L
      const m = Math.hypot(s.L[0], s.L[1]);
      if (m >= 1.8 && s.part !== 'wtest') {
        const best = await A(`(() => { const L = M.cur().L; let b = 0, bd = 1e9; for (let w = 0; w < 3; w++) for (const d of [1, 1.5, 2, 2.5, 3]) { const a = ([0,120,240][w] + 180) * Math.PI / 180, x = L[0] + Math.cos(a) * d, y = L[1] + Math.sin(a) * d, h = Math.hypot(x, y); if (h < bd) { bd = h; b = { w, d }; } } return b; })()`);
        await tap(await A(`A.bot.wedge(${best.w})`));
        const dp = 12 + (best.d - 1) / 2 * 84; const R = await A('A.bot.right()'); const a = { x: P.x + P.R * 0.2, y: P.y - 10 };
        await path([a, { x: a.x, y: a.y + dp }], 6); continue;
      }
      if (s.part === 'wtune') { await tap(await A('A.bot.right()')); continue; }
      if (!s.still) { await wait(500); continue; }
      if (s.th < 0.05) { const e = await A('A.bot.edgeAt(0.02)'), e2 = await A('A.bot.edgeAt(0.6)'); log('open by edge', JSON.stringify(e), JSON.stringify(e2)); await path([e, e2], 8); await wait(600); continue; }
      // the push: as a child learns it — from a middle pull, longer after a push that stopped short (the windows move with the tilt)
      const short = await A('M.cur().short | 0'); const dp = Math.min(150, 30 + 14 * short);
      const R = await A('A.bot.right()'); const a = { x: R.x - 20, y: R.y - 140 };
      await path([a, { x: a.x - dp, y: a.y }], 6); await wait(4500); continue;
    }
    if (s.part === 'wicket') {
      if (!s.W.stood) { await tap(await A('A.bot.hole()')); continue; }
      if (!s.W.up) { await tap(await A('A.bot.right()')); continue; }
      const i = Math.abs(s.W.pins[0]) >= Math.abs(s.W.pins[1]) ? 0 : 1; await tap(await A(`A.bot.pin(${i})`)); continue;
    }
    log('stuck at', JSON.stringify(s)); break;
  }
  log('end', await A('JSON.stringify({ done: M.done, pts: M.pts, max: M.max, dmg: M.dmg, res: M.result() })'));
  await shot('end'); await wait(3000); log('state', JSON.stringify(await st()).slice(0, 300));
};
