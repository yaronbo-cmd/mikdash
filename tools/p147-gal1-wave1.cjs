// p147 wave 1 — build 148 robot (wave 1): the hub's 3 tabs, a group sheet, one round of each wave-1 game (with one deliberate miss in
// each), the summary; then the memune: rank 2 forced by state (two level-1 "baki"), the call, the report, the ceremony. Stills.
module.exports = async ({ pg, shot, log, wait }) => {
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForFunction(() => globalThis.__MIDRASH, null, { timeout: 60000 }); await wait(1500);
  await ev(() => { localStorage.removeItem('m147w-tab'); globalThis.__MIDRASH.open(); });
  await pg.waitForSelector('.mx'); await wait(600);
  log('still', await shot('hub-play'));
  await pg.click('.mx-g[data-g="1"]'); await wait(400); log('still', await shot('sheet-g1'));
  await pg.click('.mx-sheet', { position: { x: 5, y: 5 } }).catch(() => {}); await wait(200);
  await pg.click('.mx-tab[data-tab="learn"]'); await wait(400); log('still', await shot('hub-learn'));
  // the proof of an entry: tap the second entry, its "מה המקור מוכיח / מה אי אפשר להסיק" opens under it
  await ev(() => { const e = document.querySelectorAll('.mx-it')[1]; e.click(); e.scrollIntoView({ block: 'center' }); }); await wait(400);
  log('open-proof', await ev(() => [...document.querySelectorAll('.mx-it em')].filter((x) => !x.hidden).length));
  log('still', await shot('learn-proof'));
  await pg.click('.mx-tab[data-tab="ach"]'); await wait(400); log('still', await shot('hub-ach'));
  await pg.click('.mx-tab[data-tab="play"]'); await wait(300);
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

  // ── שמות 1-1: one wrong pair first, then all right
  await ev(() => { globalThis.__MIDRASH.play('shemot', 1, { group: 1 }); });
  await pg.waitForSelector('.ms-board'); await wait(400); log('still', await shot('shemot-start'));
  const pairs = async (miss) => {
    const P = await ev(() => { const X = globalThis.__M147W_SHEMOT; return X.boards[X.bi].map((q) => [q.id, X.answerOf(q)]); });
    let first = true;
    for (const [id, ans] of P) {
      if (miss && first) {
        const other = P.find((p) => p[1] !== ans);
        if (other) { await ev(([id, t]) => { document.querySelector(`.ms-c.q[data-q="${id}"]`).click(); [...document.querySelectorAll('.ms-c.a')].find((b) => b.dataset.text === t).click(); }, [id, other[1]]); await wait(300); log('still', await shot('shemot-miss')); }
        first = false;
      }
      await ev(([id, t]) => { document.querySelector(`.ms-c.q[data-q="${id}"]`).click(); [...document.querySelectorAll('.ms-c.a:not(.ok):not(.gone)')].find((b) => b.dataset.text === t).click(); }, [id, ans]);
      await wait(250);
    }
  };
  const nB = await ev(() => globalThis.__M147W_SHEMOT.boards.length);
  for (let b = 0; b < nB; b++) { await pairs(b === 0); await wait(b + 1 < nB ? 1700 : 1200); }
  await pg.waitForSelector('.mg-proof', { timeout: 4000 }).then(async () => { log('still', await shot('shemot-proof')); await pg.click('.mg-pgo'); }).catch(() => {});
  await summary('shemot-summary');

  // ── מפת העזרה 1-2: first question missed once, the rest right
  await ev(() => { globalThis.__MIDRASH.play('mapa', 2, { group: 1 }); });
  await pg.waitForSelector('.mm-svg'); await wait(600); log('still', await shot('mapa-start'));
  const nT = await ev(() => globalThis.__M147W_MAPA.tasks.length);
  let shotMount = false;
  for (let t = 0; t < nT; t++) {
    const ok = await ev(() => { const X = globalThis.__M147W_MAPA; return X.tasks[X.ti].Q.ok; });
    const view = await ev(() => { const X = globalThis.__M147W_MAPA; return X.tasks[X.ti].view; });
    if (view === 'mount' && !shotMount) { shotMount = true; log('still', await shot('mapa-mount')); }
    if (t === 0) { await ev((k) => document.querySelector(`.mm-r[data-k="${k}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), (ok + 1) % 3); await wait(400); log('still', await shot('mapa-miss')); }
    await ev((k) => document.querySelector(`.mm-r[data-k="${k}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), ok); await wait(900);
    if (t === 0) log('still', await shot('mapa-proof'));
    await pg.click('.mg-pgo'); await wait(400);
  }
  await summary('mapa-summary');

  // ── סדר העבודה 9-2 (the order of the tamid's work): the first card placed wrong once
  await ev(() => { globalThis.__MIDRASH.play('seder', 2, { group: 9 }); });
  await pg.waitForSelector('.mq-row'); await wait(500); log('still', await shot('seder-start'));
  let missed = false, guard = 0;
  while (guard++ < 60) {
    const st = await ev(() => { const X = globalThis.__M147W_SEDER; if (!X || !document.querySelector('.mq-row')) return null; return { placed: X.placed, k: X.deck[0], ci: X.ci }; });
    if (!st) { if (await pg.$('.mg-proof')) { if (guard < 20) log('still', await shot('seder-chain')); await pg.click('.mg-pgo'); await wait(600); continue; } break; }
    if (st.k == null) { await wait(400); continue; }
    let g = 0; while (g < st.placed.length && st.placed[g] < st.k) g++;
    if (!missed) { missed = true; const bad = g === 0 ? st.placed.length : 0; await pg.click(`.mq-gap[data-gap="${bad}"]`); await wait(500); log('still', await shot('seder-miss')); await wait(1300); continue; }
    await pg.click(`.mq-gap[data-gap="${g}"]`); await wait(260);
    if (guard === 4) log('still', await shot('seder-mid'));
  }
  await summary('seder-summary');

  // ── the memune: two level-1 groups "baki" (one game) by state → rank 2 calls
  await ev(() => { const m = globalThis.__MIDRASH.state(); m.rank = 1; for (const g of [1, 2]) { const s = globalThis.__MIDRASH.model.level(m, g, 1); s.st = 'baki'; s.one = 1; } globalThis.__MIDRASH.open(); });
  await wait(600); log('still', await shot('hub-call'));
  await ev(() => { globalThis.__MIDRASH.memune(2); }); await pg.waitForSelector('.mm-scene'); await wait(500);
  log('still', await shot('memune-report'));
  await pg.click('[data-u="mm-go"]'); await wait(1600); log('still', await shot('memune-ceremony'));
  await pg.click('[data-u="mm-done"]'); await wait(600);
  log('still', await shot('hub-after'));
  // ── rank 3 in wave 1: all five open groups "baki" → the memune gives the passage test early; it is recorded, the rank waits
  await ev(() => { const m = globalThis.__MIDRASH.state(); for (const g of [1, 2, 9, 10, 12]) { const s = globalThis.__MIDRASH.model.level(m, g, 1); s.st = 'baki'; s.one = 1; } globalThis.__MIDRASH.open(); });
  await wait(400); await pg.click('.mx-tab[data-tab="ach"]'); await wait(500); log('still', await shot('ach-prep'));
  await ev(() => { globalThis.__MIDRASH.memune(3); }); await pg.waitForSelector('.mm-scene'); await wait(500);
  log('still', await shot('memune-prep'));
  await pg.click('[data-u="mm-go"]'); await wait(800);
  for (let guard = 0; guard < 8; guard++) {
    if (!(await pg.$('.ms-board'))) break;
    const nb = await ev(() => globalThis.__M147W_SHEMOT.boards.length);
    for (let b = 0; b < nb; b++) { await pairs(false); await wait(b + 1 < nb ? 1700 : 1200); }
    await wait(600);
  }
  await pg.waitForSelector('[data-u="mm-back"]', { timeout: 8000 }).catch(() => {}); await wait(400);
  log('still', await shot('memune-prep-done'));
  await pg.click('[data-u="mm-back"]').catch(() => {}); await wait(600);
  await pg.click('.mx-tab[data-tab="ach"]').catch(() => {}); await wait(500);
  log('still', await shot('ach-after'));
  log('state', (await ev(() => JSON.stringify({ rank: globalThis.__MIDRASH.state().rank, tests: globalThis.__MIDRASH.state().tests }))).slice(0, 600));
};
