// p147 wave 2 — build 147 robot (wave 2 of בית המדרש): the hub with 9 live groups, the group-4 sheet (השערים + בודק המומים),
// one round of השערים (a wrong first triple, the book once), one round of בנה במידות (a miss with the ruler, then right) at 11-1 and
// at 1-3 (hundreds), the combined test "מקום ועבודה" (opened by state: groups 1, 2, 9 level 2 baki), the ladder of ranks 1–8. Stills.
module.exports = async ({ pg, shot, log, wait }) => {
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForFunction(() => globalThis.__MIDRASH, null, { timeout: 60000 }); await wait(1500);
  await ev(() => { localStorage.removeItem('m147w-tab'); globalThis.__MIDRASH.open(); });
  await pg.waitForSelector('.mx'); await wait(600);
  log('still', await shot('hub-play'));
  await pg.click('.mx-g[data-g="4"]'); await wait(400); log('still', await shot('sheet-g4'));
  await pg.click('.mx-sheet', { position: { x: 5, y: 5 } }).catch(() => {}); await wait(200);
  await pg.click('.mx-g[data-g="11"]'); await wait(400); log('still', await shot('sheet-g11'));
  await pg.click('.mx-sheet', { position: { x: 5, y: 5 } }).catch(() => {}); await wait(200);
  const summary = async (name) => {
    await pg.waitForSelector('.b41-sumL', { timeout: 15000 }).catch(() => {});
    for (let i = 0; i < 30; i++) {
      const st = await ev(() => { if (!document.querySelector('.b41-sumL')) return 'gone'; if (document.querySelector('.b41-sumL [data-a="home"]')) return 'btns'; document.querySelector('.pk')?.click(); const later = [...document.querySelectorAll('.b41-sumL button')].find((b) => /אחר כך/.test(b.textContent)); if (later) later.click(); return 'wait'; });
      if (st !== 'wait') break; await wait(500);
    }
    await wait(800); log('still', await shot(name));
    await ev(() => document.querySelector('.b41-sumL [data-a="home"]')?.click());
    await pg.waitForSelector('.b41-sumL', { state: 'detached', timeout: 8000 }).catch(() => {}); await wait(500);
  };

  // ── השערים 4-1: the first triple submitted with one wrong gate, then fixed; the book opened once in the second triple
  await ev(() => { globalThis.__MIDRASH.play('shearim', 1, { group: 4 }); });
  await pg.waitForSelector('.mz-row'); await wait(400); log('still', await shot('shearim-start'));
  const nT = await ev(() => globalThis.__M147W_SHEARIM.triples.length);
  for (let t = 0; t < nT; t++) {
    const T = await ev(() => { const X = globalThis.__M147W_SHEARIM; return X.triples[X.ti].map((q) => ({ id: q.id, ok: X.gates.get(q.id).findIndex((g) => g.ok) })); });
    if (t === 1) {
      await pg.click(`[data-u="shearim-book-${T[0].id}"]`); await wait(300); log('still', await shot('shearim-ask'));
      await pg.click('[data-u="shearim-book-yes"]'); await wait(400); log('still', await shot('shearim-book'));
      await pg.click('.mg-pgo'); await wait(200);
    }
    for (const [i, c] of T.entries()) {
      const k = t === 0 && i === 0 ? (c.ok + 1) % 3 : c.ok;
      await pg.click(`[data-u="shearim-${c.id}-${k}"]`); await wait(120);
    }
    if (t === 0) log('still', await shot('shearim-placed'));
    await pg.click('[data-u="shearim-go"]'); await wait(500);
    if (t === 0) {
      log('still', await shot('shearim-wrong'));
      await pg.click(`[data-u="shearim-${T[0].id}-${T[0].ok}"]`); await wait(150);
      await pg.click('[data-u="shearim-go"]'); await wait(400); log('still', await shot('shearim-locked'));
    }
    await wait(1100);
  }
  await pg.waitForSelector('.mg-proof', { timeout: 4000 }).then(async () => { log('still', await shot('shearim-proof')); await pg.click('.mg-pgo'); }).catch(() => {});
  await summary('shearim-summary');

  // ── בנה במידות 11-1: the first build two too many, then right; the rest right
  const buildTo = async (n) => {
    await pg.click('[data-u="midot-clear"]'); await wait(80);
    const tray = await ev(() => [...document.querySelectorAll('.md-add')].map((b) => +b.dataset.u.split('-').pop()));
    let left = n;
    for (const v of tray) { while (left >= v) { await pg.click(`[data-u="midot-add-${v}"]`); left -= v; } }
    // level 3+ ("פירוק והרכבה", no cubes in the tray): one more rod, split it, take the extra cubes away
    if (left > 0 && !tray.includes(1)) {
      await pg.click('[data-u="midot-add-10"]'); await wait(80);
      await pg.locator('.md-blk.md-rd').last().click(); await wait(120);
      if (!globalThis.__splitShot) { globalThis.__splitShot = 1; log('still', await shot('midot-split')); }
      for (let k = 0; k < 10 - left; k++) { await pg.locator('.md-blk.md-cb').last().click(); await wait(40); }
    }
  };
  const midot = async (g, l, tag) => {
    await ev(([g, l]) => { globalThis.__MIDRASH.play('midot', l, { group: g }); }, [g, l]);
    await pg.waitForSelector('.md-wrap'); await wait(400); log('still', await shot(`midot-${tag}-start`));
    const n = await ev(() => globalThis.__M147W_MIDOT.qs.length);
    for (let i = 0; i < n; i++) {
      const need = await ev(() => { const X = globalThis.__M147W_MIDOT; return X.target(X.qs[X.qi]); });
      if (i === 0) {
        await buildTo(need + 2); await wait(200); log('still', await shot(`midot-${tag}-built`));
        await pg.click('[data-u="midot-go"]'); await wait(500); log('still', await shot(`midot-${tag}-miss`));
      }
      await buildTo(need); await wait(150);
      await pg.click('[data-u="midot-go"]'); await wait(500);
      if (i === 0) log('still', await shot(`midot-${tag}-right`));
      await wait(1000);
    }
    await pg.waitForSelector('.mg-proof', { timeout: 4000 }).then(async () => { log('still', await shot(`midot-${tag}-proof`)); await pg.click('.mg-pgo'); }).catch(() => {});
    await summary(`midot-${tag}-summary`);
  };
  await midot(11, 1, '11-1');
  await ev(() => { globalThis.__M147_ALL = true; });
  await midot(1, 3, '1-3');
  await ev(() => { globalThis.__M147_ALL = false; });

  // ── the combined test "מקום ועבודה": groups 1, 2, 9 level 2 "baki" by state → it opens; card 1 near miss, the rest right
  await ev(() => { const m = globalThis.__MIDRASH.state(); for (const g of [1, 2, 9]) globalThis.__MIDRASH.model.level(m, g, 2).st = 'baki'; globalThis.__MIDRASH.open(); });
  await wait(500); await ev(() => document.querySelector('.mx-main').scrollTo(0, 999)); await wait(300); log('still', await shot('hub-combo-open'));
  await pg.click('[data-u="combo-combo-makom"]');
  await pg.waitForSelector('.mt-scr', { timeout: 10000 }); await wait(800);
  log('still', await shot('tik2-start'));
  const fill = async (words) => { for (const [slot, w] of words) { await pg.click(`.mt-slot[data-slot="${slot}"]`); await ev((w) => [...document.querySelectorAll('.mt-w')].find((b) => b.textContent === w).click(), w); await wait(60); } };
  for (let n = 0; n < 6; n++) {
    const card = await ev(() => { const X = globalThis.__M147_TIK; const c = X.cards[X.i]; return X.T.card(c.a).filter((b) => !c.given.has(b.slot)).map((b) => [b.slot, b.right]); });
    if (n === 0) {
      const wrong = card.map(([s, r]) => [s, s === 'in' ? (r === 'בעזרה' ? 'בקודש' : 'בעזרה') : r]);
      await fill(wrong); log('still', await shot('tik2-filled'));
      await pg.click('.mt-go'); await wait(500); log('still', await shot('tik2-near'));
      await fill(card.filter(([s]) => s === 'in'));
    } else await fill(card);
    await pg.click('.mt-go'); await wait(1300);
    if (n === 0) log('still', await shot('tik2-solved'));
    await pg.click('.mt-pgo'); await wait(300);
    await pg.click('.mt-next'); await wait(300);
  }
  await summary('tik2-summary');
  await pg.click('.mx-tab[data-tab="ach"]'); await wait(400);
  log('still', await shot('ach-ladder-default'));
  for (const k of [6, 7, 8]) { await pg.click(`[data-u="rank-${k}"]`); await wait(300); log('still', await shot(`ach-rank-${k}`)); }
  // ── the early "קרבן": groups 5 and 7 level 2 "baki" → it opens as PRACTICE (group 6 comes later); it never counts for rank 6
  await ev(() => { const m = globalThis.__MIDRASH.state(); for (const g of [5, 7]) globalThis.__MIDRASH.model.level(m, g, 2).st = 'baki'; localStorage.removeItem('m147w-tab'); globalThis.__MIDRASH.open(); });
  await wait(500); await pg.click('.mx-tab[data-tab="play"]'); await wait(400);
  await ev(() => document.querySelector('.mx-main').scrollTo(0, 999)); await wait(300); log('still', await shot('hub-korban-practice'));
  await pg.click('[data-u="combo-combo-korban"]');
  await pg.waitForSelector('.mt-scr', { timeout: 10000 }); await wait(800); log('still', await shot('tik-practice-start'));
  for (let n = 0; n < 8; n++) {
    const card = await ev(() => { const X = globalThis.__M147_TIK; if (!X || !document.querySelector('.mt-scr')) return null; const c = X.cards[X.i]; return X.T.card(c.a).filter((b) => !c.given.has(b.slot)).map((b) => [b.slot, b.right]); });
    if (!card) break;
    await fill(card); await pg.click('.mt-go'); await wait(1300);
    await pg.click('.mt-pgo').catch(() => {}); await wait(300);
    await pg.click('.mt-next', { timeout: 3000 }).catch(() => {}); await wait(300);
  }
  await summary('tik-practice-summary');
  await pg.click('.mx-tab[data-tab="ach"]').catch(() => {}); await wait(400);
  await pg.click('[data-u="rank-6"]').catch(() => {}); await wait(300); log('still', await shot('ach-rank-6-after-practice'));
  log('state', (await ev(() => JSON.stringify({ rank: globalThis.__MIDRASH.state().rank, tests: globalThis.__MIDRASH.state().tests }))).slice(0, 600));
};
