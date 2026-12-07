// p147 — the base's home (#stage=1#home): the "בית המדרש" button is there and opens the hub
module.exports = async ({ pg, shot, log, wait }) => {
  await wait(6000);
  log('still', await shot('home'));
  const hit = await pg.evaluate(() => { const e = [...document.querySelectorAll('.b41 *')].filter((x) => /^\s*בית המדרש\s*$/.test(x.textContent || '') && x.offsetParent).pop(); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  if (hit) await pg.mouse.click(hit[0], hit[1] - 12);
  log('tapped', hit); await wait(1500);
  log('hub open', await pg.evaluate(() => !!document.querySelector('.mh')));
  log('still', await shot('after-tap'));
};
