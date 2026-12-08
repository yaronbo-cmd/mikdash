// build 165 — the split act played by touch at 640×360: the line drawn with the left hand onto the grain, the wedges from the tray, the
// blows in rounds on the heads' inner 20 dp, water from the skin (level B), the bridge, the mason's mark. Then the site's record.
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  const A = () => pg.evaluate(() => { const a = window.__T.game.h109.act(); const P = a && a.probe && a.probe(); if (!P || !P.model) return null; const M = P.model; return { lv: M.lv, p: M.p, ang: M.ang, gp: M.grain.p, ga: M.grain.a, F: P.bot.F(), placed: M.placed, n: M.wedges.length, w: M.wedges.map((w) => ({ d: w.d, kind: w.kind, soft: w.soft, wet: w.wet, th: w.thirsty })), bridge: M.bridge, split: !!M.split, heads: M.wedges.map((_, i) => P.bot.head(i)), tray: ['iron', 'wood'].map((k) => P.bot.tray(k)), skin: P.bot.skin(), br: P.bot.bridge(), lineSet: M.lineSet, slope: M.C.slope || 0, rock: M.C.rock, H: P.H, W: P.W }; });
  let s = null; for (let i = 0; i < 40; i++) { s = await A(); if (s) break; await wait(500); }
  if (!s) { log('no act'); return; }
  log('act', JSON.stringify({ lv: s.lv, gp: s.gp, ga: s.ga }));
  await shot('start');
  const drag = async (x0, y0, x1, y1, n = 12) => { await pg.mouse.move(x0, y0); await pg.mouse.down(); for (let i = 1; i <= n; i++) { await pg.mouse.move(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await wait(16); } await pg.mouse.up(); await wait(80); };
  const tap = async (p) => { await pg.mouse.click(p.x, p.y); await wait(90); };
  // the line: sideways = length (unit px), up/down = angle (0.22°/dp)
  const dx = (s.gp - s.p) * s.F.unit, dy = (s.ga - s.ang) / 0.22;
  await drag(140, s.H - 120, 140 + dx, s.H - 120 + dy, 16);
  s = await A(); log('line', s.p.toFixed(2), s.ang.toFixed(1), 'grain', s.gp, s.ga);
  // the wedges
  for (let i = 0; i < 8; i++) { s = await A(); if (s.lineSet && s.placed >= s.n) break; const k = s.lv === 3 ? (s.rock && s.rock[s.placed] === 's' ? 1 : 0) : 0; await tap(s.tray[k]); }
  s = await A(); log('placed', s.placed, '/', s.n);
  await shot('wedges');
  // the blows: the shallowest iron, clean
  for (let i = 0; i < 80; i++) { s = await A(); const ir = s.w.map((w, j) => ({ ...w, j })).filter((w) => w.kind === 'iron' && w.d < 3).sort((a, b) => a.d - b.d || a.j - b.j); if (!ir.length) break; await tap(s.heads[ir[0].j]); }
  // the water (B, C): drag the skin over the driest wood (uphill first), let go
  for (let i = 0; i < 120; i++) {
    s = await A(); const wd = s.w.map((w, j) => ({ ...w, j })).filter((w) => w.kind === 'wood' && w.d < 3).sort((a, b) => a.d - b.d || (s.slope > 0 ? a.j - b.j : b.j - a.j)); if (!wd.length) break;
    const h = s.heads[wd[0].j]; const from = { x: 500, y: 200 }; const want = h.x - s.skin.x;
    await drag(from.x, from.y, from.x + want / 1.4, from.y, 10);
  }
  s = await A(); log('wedges d', s.w.map((w) => w.d).join(''), 'bridge', s.bridge);
  await shot('bridge');
  if (s.bridge) await tap(s.br);
  await wait(600);
  // the mark (the first split in the quarry)
  const mk = await pg.evaluate(() => { const P = window.__T.game.h109.act().probe(); return P.W ? { x: P.W / 2 - 165, y: P.H / 2 - 36 } : null; });
  await tap(mk); await wait(300);
  await shot('split');
  for (let i = 0; i < 30; i++) { const q = await st(); if (!q.act || q.phase !== 'act') break; await wait(500); }
  const site = await pg.evaluate(() => { const G = window.__T.game.h109; const M = G.site ? null : null; void M; const g = window.__T.game; const s7 = (g.G || g.state || {}).h165; return s7 ? { v7: s7.v7, lv: s7.lv, blocks: s7.blocks } : JSON.stringify(Object.keys(g)).slice(0, 200); });
  log('site', JSON.stringify(site).slice(0, 600));
  await shot('after');
};
