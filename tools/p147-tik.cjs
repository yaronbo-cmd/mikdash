// p147 — build 147 robot: תיק קרבן. Card 1: a near miss (2 wrong) then right; the rest right on the first try. Stills.
module.exports = async ({ pg, shot, log, wait }) => {
  await pg.waitForSelector('.mt-scr', { timeout: 60000 });
  await wait(1200);
  log('still', await shot('tik-start'));
  for (let n = 0; n < 6; n++) {
    const card = await pg.evaluate(() => { const X = globalThis.__M147_TIK; const c = X.cards[X.i]; return X.T.card(c.a).filter((b) => !c.given.has(b.slot)); });
    const fill = async (words) => { for (const [slot, w] of words) { await pg.click(`.mt-slot[data-slot="${slot}"]`); await pg.click(`.mt-w:text-is("${w}")`).catch(async () => { await pg.evaluate((w) => [...document.querySelectorAll('.mt-w')].find((b) => b.textContent === w).click(), w); }); await wait(60); } };
    if (n === 0) {
      const wrong = card.map((b) => [b.slot, b.slot === 'where' ? (b.right === 'בעזרה' ? 'בכל העיר' : 'בעזרה') : b.slot === 'name' ? (b.right === 'שלמים' ? 'תודה' : 'שלמים') : b.right]);
      await fill(wrong); log('still', await shot('tik-filled'));
      await pg.click('.mt-go'); await wait(500); log('still', await shot('tik-near'));
      log('msg', await pg.evaluate(() => document.querySelector('.mt-msg')?.textContent));
      for (const s of ['where', 'name']) await pg.click(`.mt-slot[data-slot="${s}"]`);
      await fill(card.filter((b) => b.slot === 'where' || b.slot === 'name').map((b) => [b.slot, b.right]));
    } else await fill(card.map((b) => [b.slot, b.right]));
    await pg.click('.mt-go'); await wait(1300);
    if (n === 0) log('still', await shot('tik-solved'));
    await pg.click('.mt-pgo'); await wait(300);
    await pg.click('.mt-next'); await wait(300);
  }
  await wait(1500); log('still', await shot('tik-summary'));
  log('state', (await pg.evaluate(() => JSON.stringify(window.__MIDRASH.state()))).slice(0, 500));
};
