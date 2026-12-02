// probe142 script — "לוח האוצר" (#otzar): its winding map, three levels played to the end chain with the MOUSE (level 1, then
// "לשלב הבא" twice: the hinted swap dragged from tile to tile), and a quit in the middle of a board (no result, nothing in the ledger).
//   INIT='window.__U142_TEST=1;window.__U142_GOALSCALE=0.3' node tools/probe138.cjs dist/temple3d.html OUT '#otzar' tools/p142-otzar.cjs
module.exports = async ({ pg, shot, log, wait, errs }) => {
  const st = () => pg.evaluate(() => JSON.parse(JSON.stringify(window.__ULAM.state())));
  const click = async (sel, what) => { const b = await pg.$(sel); if (!b) throw new Error('no ' + (what || sel)); const r = await b.boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(350); };
  await pg.waitForSelector('.u142 .u-otzmap .u-node', { timeout: 120000 });
  await wait(900); await shot('map');
  log('tabs', JSON.stringify(await pg.evaluate(() => [...document.querySelectorAll('.u-otztab')].map((t) => t.textContent.trim()))));
  await click('.u-otzside [data-u=play]', 'play');
  const P = { fail: 0, ok: 100, good: 200, perfect: 400 };
  for (let k = 1; k <= 3; k++) {
    await pg.waitForFunction(() => window.__M3_TEST && document.querySelector('.m3 .m3-hit'), null, { timeout: 30000 });
    await wait(700); if (k === 1) await shot('board' + k);
    for (let i = 0; i < 200 && !(await pg.$('.u-chain')); i++) {
      const sw = await pg.evaluate(() => {
        const T = window.__M3_TEST, m = T.hint(); if (!m) return null;
        const r = document.querySelector('.m3 .m3-hit').getBoundingClientRect(), s = T.s, cw = r.width / s.C, ch = r.height / s.R;
        const xy = (i) => [r.left + (i % s.C + 0.5) * cw, r.top + (Math.floor(i / s.C) + 0.5) * ch];
        return [xy(m[0]), xy(m[1])];
      });
      if (sw) { await pg.mouse.move(sw[0][0], sw[0][1]); await pg.mouse.down(); await pg.mouse.move((sw[0][0] + sw[1][0]) / 2, (sw[0][1] + sw[1][1]) / 2, { steps: 3 }); await pg.mouse.move(sw[1][0], sw[1][1], { steps: 3 }); await pg.mouse.up(); }
      await wait(800);
    }
    await pg.waitForSelector('.u-cfoot.on', { timeout: 60000 }); await wait(300); await shot('chain' + k);
    const L = await pg.evaluate(() => window.__ULAM_LAST), u = await st();
    log('level', k, L.result.grade, 'pts', L.rc.pts, 'crowns', L.rc.crowns, 'best', JSON.stringify(u.best.otzar), L.rc.pts === Math.round(P[L.result.grade] * L.rc.mult) ? 'OK' : 'CHECK');
    if (k < 3) await click('.u-cfoot [data-u=next]', 'next');
  }
  // a quit in the middle: again, then "יציאה" → "לצאת": no result, the ledger unchanged
  const n0 = (await st()).ledger.length;
  await click('.u-cfoot [data-u=again]', 'again');
  await pg.waitForFunction(() => window.__M3_TEST && document.querySelector('.m3-exit'), null, { timeout: 30000 }); await wait(600);
  await click('.m3-exit', 'exit'); await wait(400); await shot('exit-card');
  for (const b of await pg.$$('.m3-card button')) if ((await b.textContent()).includes('לצאת')) { const r = await b.boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); break; }
  await wait(1200); await shot('after-quit');
  const n1 = (await st()).ledger.length;
  log('quit: ledger', n0, '->', n1, n0 === n1 ? 'OK (no result)' : 'MISMATCH', '; back on the map:', !!(await pg.$('.u-otzmap')));
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
