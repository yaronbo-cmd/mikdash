// p147 wave 3 — build 147 robot (wave 3 of בית המדרש): groups 3, 6, 8 live in the hub; סדר העבודה 6-1 (ארבע עבודות הדם), מפת העזרה
// 6-2 (the corners of the altar), שמות 8-1; the full "קרבן" (with the blood), the new "עבודת המקדש" (one card solved, one wrong);
// the viewer's "שיטות" (table, altar, menorah); "איפה אני" (look mode: a right pin, a far pin; frozen mode); the ladder 1–10. Stills.
module.exports = async ({ pg, shot, log, wait, errs }) => {
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForFunction(() => globalThis.__MIDRASH, null, { timeout: 60000 }); await wait(1500);
  const home = async () => { await ev(() => { globalThis.__MIDRASH.close(); }); await wait(200); };
  await ev(() => { globalThis.__M147_ALL = true; localStorage.removeItem('m147w-tab'); globalThis.__MIDRASH.open(); });
  await pg.waitForSelector('.mx'); await wait(600);
  log('still', await shot('hub-play'));
  await pg.evaluate(() => document.querySelector('.mx-main').scrollTo(0, 9999)); await wait(300); log('still', await shot('hub-advanced'));
  await pg.click('.mx-g[data-g="6"]'); await wait(400); log('still', await shot('sheet-g6'));
  await pg.click('.mx-sheet', { position: { x: 5, y: 5 } }).catch(() => {}); await wait(200);
  await pg.click('.mx-g[data-g="8"]'); await wait(400); log('still', await shot('sheet-g8'));
  await pg.click('.mx-sheet', { position: { x: 5, y: 5 } }).catch(() => {}); await wait(200);
  await home();

  await ev(() => { globalThis.__MIDRASH.play('seder', 1, { group: 6 }); }); await wait(900); log('still', await shot('seder-6-1')); await home();
  await ev(() => { globalThis.__MIDRASH.play('mapa', 2, { group: 6 }); }); await wait(900);
  for (let i = 0; i < 4; i++) { const q = await ev(() => { const X = globalThis.__M147W_MAPA; return X.tasks[X.ti].q; }); if (/av-2-04-2/.test(q)) break; await ev(() => document.querySelector('.mg-x') && 0); break; }
  log('still', await shot('mapa-6-2')); await home();
  await ev(() => { globalThis.__MIDRASH.play('shemot', 1, { group: 8 }); }); await wait(900); log('still', await shot('shemot-8-1')); await home();
  await ev(() => { globalThis.__MIDRASH.play('seder', 2, { group: 8 }); }); await wait(900); log('still', await shot('seder-8-2')); await home();
  // round 2: groups 10 and 12 level 2 play (map tasks on verified items; the night watch chain)
  await ev(() => { globalThis.__MIDRASH.play('mapa', 2, { group: 10 }); }); await wait(900); log('still', await shot('mapa-10-2')); await home();
  await ev(() => { globalThis.__MIDRASH.play('mapa', 2, { group: 12 }); }); await wait(900); log('still', await shot('mapa-12-2')); await home();
  await ev(() => { globalThis.__MIDRASH.play('seder', 2, { group: 12 }); }); await wait(900); log('still', await shot('seder-12-2')); await home();

  // ── "קרבן" full: the card with the blood blank
  await ev(() => { globalThis.__MIDRASH.combo('tik', { seed: 5 }); }); await pg.waitForSelector('.mt-scr'); await wait(500);
  log('still', await shot('korban-card'));
  const ch = await ev(() => globalThis.__M147_TIK.cards.findIndex((c) => c.a === 'חטאת'));
  log('chatat at', ch);
  // round 2 (ChatGPT): the proof of a solved "קרבן" card, on the חטאת card
  const fillK = async () => {
    const right = await ev(() => { const X = globalThis.__M147_TIK, c = X.cards[X.i]; return X.T.card(c.a).filter((b) => !c.given.has(b.slot)).map((b) => [b.slot, b.right]); });
    for (const [slot, w] of right) { await pg.click(`.mt-slot[data-slot="${slot}"]`).catch(() => {}); await wait(60); await pg.evaluate((t) => [...document.querySelectorAll('.mt-w')].find((b) => b.textContent === t)?.click(), w); await wait(60); }
  };
  for (let n = 0; n < 6 && ch >= 0; n++) {
    await fillK(); await pg.click('.mt-go'); await wait(1200);
    if (n === ch) { log('still', await shot('korban-proof')); break; }
    await pg.click('.mt-pgo').catch(() => {}); await wait(300); await pg.click('.mt-next').catch(() => {}); await wait(400);
  }
  await home();

  // ── "עבודת המקדש": card 1 right (by the rules), card 2 one word wrong
  await ev(() => { globalThis.__MIDRASH.combo('tik3', { seed: 3 }); }); await pg.waitForSelector('.mt-scr'); await wait(500);
  log('still', await shot('avoda-scene'));
  const fill = async (wrong) => {
    const right = await ev(() => { const X = globalThis.__M147_TIK, c = X.cards[X.i]; return X.T.card(c.a).map((b) => [b.slot, b.right]); });
    for (const [slot, w] of right) {
      await pg.click(`.mt-slot[data-slot="${slot}"]`).catch(() => {}); await wait(80);
      const word = wrong && slot === 'where' ? await ev((w2) => [...document.querySelectorAll('.mt-w')].map((b) => b.textContent).find((t) => t !== w2), w) : w;
      await pg.evaluate((t) => [...document.querySelectorAll('.mt-w')].find((b) => b.textContent === t)?.click(), word); await wait(80);
    }
  };
  await fill(false); log('still', await shot('avoda-filled'));
  await pg.click('.mt-go'); await wait(1200); log('still', await shot('avoda-proof'));
  await pg.click('.mt-pgo'); await wait(300); await pg.click('.mt-next'); await wait(400);
  await fill(true); await pg.click('.mt-go'); await wait(500); log('still', await shot('avoda-near'));
  await home();

  // ── the viewer: שיטות
  for (const [v, k] of [['table', 'ry'], ['altar', 'b1'], ['menorah', 'titus']]) {
    await ev((x) => { globalThis.__MIDRASH.tsofe(x); }, v); await pg.waitForSelector('.mv-scr'); await wait(1200);
    await pg.click('[data-u="m-shitot"]'); await wait(1500); log('still', await shot(`shitot-${v}-a`));
    await pg.click(`[data-u="sh-${k}"]`); await wait(700); log('still', await shot(`shitot-${v}-b`));
    await pg.click('.mv-x'); await wait(400); await home();
  }

  // ── איפה אני
  await ev(() => { globalThis.__MIDRASH.eifo({ mode: 'look', seed: 4 }); }); await pg.waitForSelector('.me-wrap'); await wait(1500);
  log('still', await shot('eifo-look'));
  const L0 = await ev(() => { const X = globalThis.__M147W_EIFO; return X.locs[X.li]; });
  const box = await pg.locator('.me-view').boundingBox();
  await pg.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await pg.mouse.down(); await pg.mouse.move(box.x + box.width / 2 - 260, box.y + box.height / 2, { steps: 8 }); await pg.mouse.up(); await wait(500);
  log('still', await shot('eifo-turned'));
  await ev((L) => globalThis.__M147W_EIFO.guess(L.x + 5, L.z + 4), L0); await wait(200); log('still', await shot('eifo-pin'));
  await ev(() => globalThis.__M147W_EIFO.go()); await wait(700); log('still', await shot('eifo-right'));
  await pg.click('[data-u="me-next"]'); await wait(1200);
  const L1 = await ev(() => { const X = globalThis.__M147W_EIFO; return X.locs[X.li]; });
  log('still', await shot('eifo-2'));
  await ev((L) => globalThis.__M147W_EIFO.guess(L.x > -50 ? L.x - 80 : L.x + 80, L.z), L1); await ev(() => globalThis.__M147W_EIFO.go()); await wait(700); log('still', await shot('eifo-far'));
  await home();
  await ev(() => { globalThis.__MIDRASH.eifo({ mode: 'frozen', seed: 2 }); }); await pg.waitForSelector('.me-wrap'); await wait(1500);
  log('still', await shot('eifo-frozen'));
  await home();
  await ev(() => { globalThis.__MIDRASH.eifo({ mode: 'move', seed: 9 }); }); await pg.waitForSelector('.me-wrap'); await wait(1500);
  await pg.click('[data-u="me-f"]'); await pg.click('[data-u="me-f"]'); await wait(400); log('still', await shot('eifo-move'));
  await home();

  // ── the ladder 1–10
  await ev(() => { localStorage.setItem('m147w-tab', 'ach'); globalThis.__MIDRASH.open(); }); await pg.waitForSelector('.mx'); await wait(500);
  await pg.click('.mx-tab[data-tab="ach"]').catch(() => {}); await wait(400);
  await pg.click('[data-u="rank-10"]').catch(() => {}); await wait(300); log('still', await shot('ladder-10'));
  // round 2: the Yom Kippur test's hearts (rank 10, the memune's report)
  await ev(() => { const m = globalThis.__MIDRASH.state(); m.rank = 9; }); await home();
  await ev(() => { globalThis.__MIDRASH.open(); globalThis.__MIDRASH.memune && globalThis.__MIDRASH.memune(10); }); await wait(1500); log('still', await shot('memune-yk'));
  log('errors', JSON.stringify(errs.slice(0, 12)));
};
