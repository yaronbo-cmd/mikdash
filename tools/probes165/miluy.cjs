// build 165 — the fill act at 640×360. Levels A/B: the pour point TAPPED, the wagon TILTED by a right-hand drag up and stopped by a drag
// down, the roller dragged across the whole width by touch; the raking between (the rake is the model's drag, as the left hand's
// relative drag calls it). Level C: the flag by a left drag, the channel and the pit dug by the model's dig (as the right hand's drag
// calls it), the berm tapped, the cloud tapped, "סיימנו" tapped. Then the oxen and the site's record.
module.exports = async ({ pg, st, shot, log, wait }) => {
  const A = () => pg.evaluate(() => { const a = window.__T.game.h109.act(); const P = a && a.probe && a.probe(); if (!P || !P.model || !P.bot || !P.landed) return null; const M = P.model; return { lv: M.lv, line: M.line, layer: M.layer, done: M.done, wagon: M.wagon && { load: M.wagon.load, pt: M.wagon.pt }, tops: Array.from({ length: 44 }, (_, x) => M.top(x) + 1), roll: P.bot.roller(), pts: [0, 1, 2].map((i) => P.bot.point(i)), kinds: ['rubble', 'earth'].map((k) => P.bot.kind(k)), P: P.bot.P(), rain: M.lastRain, cloud: P.bot.cloud(), doneB: P.bot.done() }; });
  let s = null; for (let i = 0; i < 60; i++) { s = await A(); if (s) break; await wait(500); }
  if (!s) { log('no act'); return; }
  await shot('start');
  const tap = async (p) => { await pg.mouse.click(p.x, p.y); await wait(100); };
  const drag = async (pts) => { await pg.mouse.move(pts[0].x, pts[0].y); await pg.mouse.down(); for (const p of pts.slice(1)) await pg.mouse.move(p.x, p.y); await pg.mouse.up(); await wait(80); };
  if (s.lv < 3) {
    for (let layer = 0; layer < 3; layer++) {
      for (let g = 0; g < 60; g++) {
        s = await A(); if (s.done || s.layer > layer) break;
        const t = s.tops, stripLow = s.lv === 2 && (t[0] < s.line + 1 || t[1] < s.line + 1 || t[2] < s.line);
        const def = t.reduce((a, v) => a + Math.max(0, s.line - v), 0), sur = t.reduce((a, v) => a + Math.max(0, v - s.line), 0);
        if (def > sur || stripLow || (g % 4 === 3 && t.some((v, x) => x >= (s.lv === 2 ? 2 : 0) && v < s.line))) {
          let lo = 0; if (!stripLow) { let w = 1e9; for (let x = s.lv === 2 ? 2 : 0; x < 44; x++) if (t[x] < w) { w = t[x]; lo = x; } }
          const pt = [7, 22, 37].map((p, i) => [Math.abs(p - lo), i]).sort((a, b) => a[0] - b[0])[0][1];
          if (s.lv === 2) await tap(s.kinds[stripLow ? 0 : 1]);
          await tap(s.pts[pt]);
          await drag([{ x: 500, y: 190 }, { x: 500, y: 220 }, { x: 500, y: 250 }]);   // tilt: pull down (0.5)
          await wait(400);
          await drag([{ x: 500, y: 330 }, { x: 500, y: 260 }, { x: 500, y: 200 }]);   // and up: stop
        }
        await pg.evaluate((lv) => { const M = window.__T.game.h109.act().probe().model; M.settle(120); const H = () => Array.from({ length: 44 }, (_, x) => M.top(x) + 1);
          for (let it = 0; it < 80; it++) { const u = H(); let bx = -1, b = 0; for (let x = lv === 2 ? 2 : 0; x < 44; x++) { const c = M.at(x, u[x] - 1); if ((c === 2 || c === 5) && u[x] - M.line > b) { b = u[x] - M.line; bx = x; } } if (bx < 0) break; const rub = M.at(bx, u[bx] - 1) === 5; let tgt = -1, d = 99; for (let x = lv === 2 && !rub ? 2 : 0; x < 44; x++) if (u[x] < M.line && Math.abs(x - bx) < d) { d = Math.abs(x - bx); tgt = x; } if (tgt < 0 || !M.drag(bx, tgt)) break; } }, s.lv);
        s = await A(); if (s.tops.every((h) => h >= s.line && h <= s.line + 1)) break;
      }
      // the roller: its button, then one drag across the whole width (it starts in the right zone)
      s = await A(); await tap(s.roll);
      const L = s.P.ox + 2, R = s.P.ox + s.P.w - 2;
      await drag([{ x: 400, y: 200 }, { x: R, y: 200 }, { x: (L + R) / 2, y: 200 }, { x: L, y: 200 }]);
      s = await A(); log('layer', layer, 'line', s.line, 'layer now', s.layer, 'done', s.done);
      if (layer === 0) await shot('layer1');
    }
  } else {
    const C = await pg.evaluate(() => window.__T.game.h109.act().probe().model.C);
    // the flag: a left drag from its start (30) to the pit − 6
    const cell = s.P.cell; await drag([{ x: 140, y: 200 }, { x: 140 + (C.pit - 6 - 30) * cell / 2, y: 200 }, { x: 140 + (C.pit - 6 - 30) * cell, y: 200 }]);
    // the digging by REAL right-hand drags (rule 67 round 2, ChatGPT): the lens starts where it is; one drag in the right zone moves it
    // (relative, a cell = the panel's cell) straight to the next cell, which is dug. The plan is the same as the model robot's.
    const G = () => pg.evaluate(() => { const P = window.__T.game.h109.act().probe(), M = P.model; return { cells: Array.from({ length: 44 }, (_, x) => Array.from({ length: 20 }, (_, y) => M.at(x, y))), tops: Array.from({ length: 44 }, (_, x) => M.top(x)), pitY: M.pitY, dig: P.bot.digAt ? P.bot.digAt() : null, c: P.bot.P().cell }; });
    let g = await G(); let dug = 0, miss = 0;
    const digAt = async (x, y) => {
      const cur = g.dig, c = g.c, dx = (x - cur.x) * c, dy = -(y - cur.y) * c;
      const sx = dx >= 0 ? 360 : 610, sy = dy >= 0 ? 150 : 250;
      if (sx + dx < 0 || sx + dx > 640 || sy + dy < 0 || sy + dy > 360) { miss++; return false; }
      await pg.mouse.move(sx, sy); await pg.mouse.down(); await pg.mouse.move(sx + dx, sy + dy); await pg.mouse.up(); await wait(40);
      const ng = await G(); const ok = ng.cells[x][y] !== g.cells[x][y]; g = ng; if (ok) dug++; else miss++; return ok;
    };
    const top = (x) => g.tops[x] + 1, rockTop = (x) => { let r = -1; for (let y = 3; y < 20; y++) if (g.cells[x][y] === 1) r = y; return r; };
    for (let x = C.pit - 1; x <= C.pit + 1; x++) for (let y = g.tops[x]; y > g.pitY[1]; y--) await digAt(x, y);
    let p = top(43); const want = {}; for (let x = 43; x >= C.pit + 2; x--) { p = Math.min(p, top(x)); p = Math.max(p, rockTop(x) + 1); want[x] = p; }
    for (let x = C.pit + 2; x <= C.pit + 7 && x < 44; x++) if (want[x] - 1 > rockTop(x)) want[x] = Math.min(want[x], want[C.pit + 8] != null ? want[C.pit + 8] - 1 : want[x]);
    for (let x = C.pit + 2; x < 44; x++) for (let y = g.tops[x]; y >= want[x]; y--) await digAt(x, y);
    let k = 0; while (top(C.pit - 6) - top(C.pit - 9) < 3 && k++ < 12) { const x = C.pit + 2 + (k % 3); if (!(await digAt(x, g.tops[x]))) break; }
    log('dug by touch', dug, 'missed', miss);
    s = await A(); const bm = await pg.evaluate(() => window.__T.game.h109.act().probe().bot.berm()); await tap(bm);
    await shot('dug');
    await tap(s.cloud);
    for (let i = 0; i < 60; i++) { s = await A(); if (s.rain) break; await wait(500); }
    log('rain', JSON.stringify(s.rain && { pit: s.rain.pit, foot: s.rain.foot, puddle: s.rain.puddle, stable: s.rain.stable }));
    await shot('rain');
    await tap(s.doneB);
  }
  await wait(1500); await shot('oxen');
  for (let i = 0; i < 30; i++) { const q = await st(); if (!q.act) break; await wait(500); }
  const site = await pg.evaluate(() => { const g = window.__T.game; const s7 = (g.G || g.state || {}).h165 || {}; return { v7: s7.v7 && { cfgWins: s7.v7.cfgWins, press: s7.v7.press }, sw: s7.regions && s7.regions.sw, res: s7.res }; });
  log('site', JSON.stringify(site).slice(0, 700));
};
