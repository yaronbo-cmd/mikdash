// phase "hall" (build 148, spec gal-3 §1.1–1.2): the hall with ten cards in the order of §1.1 (shir / regel / shayara locked at 0
// crowns, "נפתח ב־400/500/600"), the catalog "10 באולם · 6 בבניות הבאות" (16 tiles), the crown road's labels at 400/500/600, the
// direct links (#ulam #shir #regel #shayara, with a digit, after #stage=1, and #shir-listen), and a veteran past 600 sees all ten open.
module.exports = async (o) => {
  const { pg, shot, log, wait, click, ok } = o;
  const openHall = async () => { if (await pg.$('.u142')) await pg.evaluate(() => window.__ULAM.close()); await wait(300); await pg.evaluate(() => { window.__ULAM.open(); }); await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1300); if (await pg.$('.u-cere')) { await click('.u-cere [data-u=collect]', 'collect'); await wait(800); } };
  await openHall(); await shot('hall');
  const cards = await pg.evaluate(() => [...document.querySelectorAll('.u142 .u-cards .u-card')].map((c) => ({ g: c.dataset.g, locked: c.classList.contains('locked'), soon: c.classList.contains('soon'), txt: c.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) })));
  log('cards:', cards.map((c) => c.g + (c.locked ? '(locked)' : c.soon ? '(soon)' : '')).join(' · '));
  ok('hall: 10 cards in the order of §1.1', cards.map((c) => c.g).join() === 'daily,otzar,kela,gazit,chevel,shir,migdal,regel,shayara,chafira');
  const lk = Object.fromEntries(cards.map((c) => [c.g, c]));
  ok('hall: shir / regel / shayara locked for a new child, none "בקרוב"', ['shir', 'regel', 'shayara'].every((g) => lk[g] && lk[g].locked && !lk[g].soon) && /400/.test(lk.shir.txt) && /500/.test(lk.regel.txt) && /600/.test(lk.shayara.txt), [lk.shir.txt, lk.regel.txt, lk.shayara.txt].join(' | '));
  await pg.evaluate(() => { const r = document.querySelector('.u142 .u-cards'); r.scrollBy({ left: -4000 }); }); await wait(900); await shot('hall-end');
  // the catalog
  await click('.u142 [data-u=all]', 'catalog'); await wait(900); await shot('catalog');
  const cat = await pg.evaluate(() => { const s = document.querySelector('.u142 .u-shead small'); return { head: s ? s.textContent : '', tiles: document.querySelectorAll('.u142 .u-tile').length, soon: [...document.querySelectorAll('.u142 .u-tile.soon b')].map((b) => b.textContent) }; });
  ok('catalog: "10 באולם · 6 בבניות הבאות", 16 tiles, 6 soon', cat.head === '10 באולם · 6 בבניות הבאות' && cat.tiles === 16 && cat.soon.length === 6 && !cat.soon.includes('שיר הלויים'), JSON.stringify(cat));
  await click('.u142 .u-cat [data-u=back]', 'back'); await wait(500);
  // the road: 400 / 500 / 600 say what opens
  await click('.u142 [data-u=road]', 'road'); await wait(1000); await shot('road');
  const road = await pg.evaluate(() => document.querySelector('.u142').textContent.replace(/\s+/g, ' '));
  ok('road: "נפתח: שיר הלויים / עולה הרגל / שיירת הגמלים" under 400 / 500 / 600', /נפתח: שיר הלויים/.test(road) && /נפתח: עולה הרגל/.test(road) && /נפתח: שיירת הגמלים/.test(road));
  await pg.evaluate(() => window.__ULAM.close()); await wait(400);
  // the direct links
  const viaHash = async (h, sel) => { await pg.evaluate((x) => { location.hash = x; }, h); await wait(2600); return pg.evaluate((s) => { const e = document.querySelector(s); return e ? { sel: [...document.querySelectorAll('.u142 .u-lv.sel')].map((b) => b.dataset.u).join(), side: (document.querySelector('.u142 .u-side') || {}).textContent || '' } : null; }, sel); };
  for (const [h, g, lv] of [['#shir', 'shir', null], ['#regel', 'regel', null], ['#shayara', 'shayara', null], ['#shir7', 'shir', 'lv-7'], ['#regel3', 'regel', 'lv-3'], ['#shayara2', 'shayara', 'lv-2'], ['#stage=1#shir2', 'shir', 'lv-2']]) {
    const r = await viaHash(h, `.u142 .u-game.g-${g}`);
    await shot('link-' + h.replace(/[#=]/g, ''));
    ok(`link ${h}: the ${g} screen (locked game opened)${lv ? ', ' + lv + ' chosen' : ''}`, !!r && (!lv || r.sel === lv), r ? `sel ${r.sel} · ${r.side.replace(/\s+/g, ' ').slice(0, 90)}` : 'none');
    await pg.evaluate(() => window.__ULAM.close()); await wait(400);
  }
  {
    await pg.evaluate(() => { location.hash = '#stage=1#ulam'; }); await wait(2400);
    const h = await pg.$('.u142 .u-hall'); await shot('link-stage1-ulam');
    ok('link #stage=1#ulam: the hall', !!h);
    await pg.evaluate(() => window.__ULAM.close()); await wait(400);
  }
  {
    await pg.evaluate(() => { location.hash = '#shir-listen'; }); await wait(2600);
    const li = await pg.evaluate(() => { const e = document.querySelector('[data-shir-listen]'); return e ? { rows: e.querySelectorAll('.sh-li').length, txt: e.textContent.replace(/\s+/g, ' ').slice(0, 120) } : null; });
    await shot('link-shir-listen');
    ok('link #shir-listen: the listening page (24 songs)', !!li && li.rows >= 24, JSON.stringify(li));
    // close it (its own close button, else Escape)
    const closed = await pg.evaluate(() => { const e = document.querySelector('[data-shir-listen] [data-a=close], [data-shir-listen] .sh-close, [data-shir-listen] button'); if (e) { e.click(); return true; } return false; });
    await wait(600);
    log('listen page closed by its button:', closed, 'still there:', !!(await pg.$('[data-shir-listen]')));
  }
  // a veteran past 600: all ten open
  await pg.evaluate(() => { const u = window.__ULAM.state(); u.bniya.c = 620; window.__T.game.save && window.__T.game.save(); });
  await openHall(); await shot('hall-veteran');
  const open = await pg.evaluate(() => [...document.querySelectorAll('.u142 .u-cards .u-card')].filter((c) => c.classList.contains('open')).map((c) => c.dataset.g));
  ok('veteran (620 crowns of building): all ten cards open', open.length === 10, open.join());
  // ── u148 review 1 ── discovery: the row's first view shows a new wave-3 card (gold frame, "חדש!" ribbon), fully in view
  const inView = () => pg.evaluate(() => { const row = document.querySelector('.u142 .u-cards'), r = row.getBoundingClientRect(); return [...row.querySelectorAll('.u-card')].filter((c) => { const b = c.getBoundingClientRect(); return b.left >= r.left - 2 && b.right <= r.right + 2; }).map((c) => c.dataset.g + (c.classList.contains('u-fresh') ? '*' : '') + (c.querySelector('.u-ribbon') ? '!' : '')); });
  const v1 = await inView();
  ok('discovery (620, three new games unplayed): a new wave-3 card in full view, framed and ribboned', v1.some((x) => /^(shir|regel|shayara)\*!$/.test(x)), v1.join(' '));
  await pg.evaluate(() => { const u = window.__ULAM.state(); u.bniya.c = 430; u.best.shir = {}; delete u.best.shir; });
  await openHall(); await shot('hall-discover-shir');
  const v2 = await inView();
  ok('discovery (430: shir just opened): shir in full view with the ribbon', v2.includes('shir*!'), v2.join(' '));
  await pg.evaluate(() => { const u = window.__ULAM.state(); u.bniya.c = 350; for (const g of ['otzar', 'kela', 'gazit', 'chevel', 'chafira', 'migdal']) u.best[g] = u.best[g] && Object.keys(u.best[g]).length ? u.best[g] : { 1: 'ok' }; });
  await openHall(); await shot('hall-discover-next');
  const v3 = await inView();
  ok('discovery (350, all open played): the next to unlock (shir, locked) in full view', v3.includes('shir'), v3.join(' '));
  await pg.evaluate(() => { const u = window.__ULAM.state(); u.bniya.c = 620; });
  const nx = await pg.evaluate(() => { const e = document.querySelector('.u142 .u-roadbar small'); return e ? e.textContent : ''; });
  log('road strip:', nx);
  await pg.evaluate(() => window.__ULAM.close()); await wait(400);
};
