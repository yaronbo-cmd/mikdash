// ── u142 review round 1 ── tools/p142-stills.cjs — fresh stills for the reviewers (docs/brainstorm/build-142/stills/11-…19-…png),
// on the BUILT page without the base (the hall's own purse), 1280×720:
//   INIT='window.__CHEVEL_DEBUG=true;window.__CHEVEL_SPEED=1;window.__CF_BOT={};' W=1280 H=720 \
//     node tools/probe138.cjs dist/temple3d.html OUT '?h109=0#ulam' tools/p142-stills.cjs
// Set-ups made by the robot for a still (said here so nobody mistakes them for play): the hall's save gets 130 building crowns and four
// treasure-board results; chevel places one opponent's head 5 cells from my rope (the danger warning) and calls the grade moment
// directly (window.__chevel.gradeMoment); chafira's panel still sets this entry's strikes to B − 2 (the "about to end" hint).
const path = require('path'), fs = require('fs');
module.exports = async ({ pg, log, wait, errs }) => {
  const esbuild = require('esbuild');
  await pg.evaluate(esbuild.buildSync({ entryPoints: [path.join(__dirname, 'p142-integ-bot.js')], bundle: true, format: 'iife', write: false, logLevel: 'error' }).outputFiles[0].text);
  const DIR = process.env.STILLS || path.join(__dirname, '..', 'docs/brainstorm/build-142/stills');
  fs.mkdirSync(DIR, { recursive: true });
  const shot = async (name) => { const p = path.join(DIR, name + '.png'); await pg.screenshot({ path: p }); log('still', p, fs.statSync(p).size); return p; };
  const only = (process.env.ONLY || 'hall,otzar,gazit,chevel,chafira').split(',');
  const xy = (sel) => pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  const click = async (sel) => { let b = null; for (let i = 0; i < 40 && !b; i++) { b = await xy(sel); if (!b) await wait(250); } if (!b) throw new Error('no ' + sel); await pg.mouse.click(b.x, b.y); await wait(350); };
  const reopen = async () => { await pg.evaluate(() => { window.__ULAM.close(); }); await wait(400); await pg.evaluate(() => { window.__ULAM.open(); }); await pg.waitForSelector('.u142 .u-hall', { timeout: 20000 }); await wait(1200); };
  await pg.waitForSelector('.u142 .u-hall', { timeout: 120000 }); await wait(1500);
  await pg.evaluate(() => { const u = window.__ULAM.state(); u.bniya.c = 130; u.picks = Math.max(u.picks, 6); u.best.otzar = Object.assign(u.best.otzar || {}, { 'otzar:quarry:1': 'perfect', 'otzar:quarry:2': 'good', 'otzar:quarry:3': 'perfect', 'otzar:quarry:4': 'ok', 'otzar:quarry:5': 'good' }); });
  await reopen();

  if (only.includes('hall')) {
    // the crown-road bar and the "אתגר היום" card in one view (the row scrolled to its end, RTL: the daily card is the leftmost)
    await pg.evaluate(() => document.querySelector('.u142 .u-card.g-daily').scrollIntoView({ inline: 'end' })); await wait(900);
    await shot('11-ulam-road-daily');
  }
  if (only.includes('otzar')) {
    await pg.evaluate(() => document.querySelector('.u142 .u-card.g-otzar').scrollIntoView({ inline: 'center' })); await wait(400);
    await click('.u142 .u-card.g-otzar'); await wait(1400);
    await shot('12-otzar-map');
    await click('.u142 .u-otzpath [data-u=node-4]'); await wait(700);
    await shot('13-otzar-level-stars');
    await pg.evaluate(() => { window.__ULAM.close(); }); await wait(300); await reopen();
  }
  if (only.includes('gazit')) {
    const gz = () => pg.waitForFunction(() => { const r = document.querySelector('.u142-run'); return r && r.__gazit; }, null, { timeout: 20000 });
    const leave = async () => {
      await pg.evaluate(() => { const b = document.querySelector('.u142-run .gz-pause'); if (b) b.click(); }); await wait(300);
      await pg.evaluate(() => { const b = document.querySelector('.u142-run .gz-btn.out'); if (b) b.click(); }); await wait(1500);
      await reopen();
    };
    // one move: the placement that completes the most courses (≥ need), else the greedy bot's pick
    const move = (need) => pg.evaluate((nd) => {
      const z = document.querySelector('.u142-run') && document.querySelector('.u142-run').__gazit; if (!z || z.over || z.game.status !== 'play') return null;
      const g = z.game; let best = null;
      for (let s = 0; s < 3; s++) { if (g.used[s] || !g.canUse(s)) continue; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = g.preview(s, r, c); if (!p.ok) continue; const n = p.rows.length + p.cols.length; if (n >= nd && (!best || n > best.n)) best = { s, r, c, n }; } }
      const p = best ? { slot: best.s, r: best.r, c: best.c, n: best.n } : window.__GZB.pick(g);
      return p && { n: p.n || 0, from: z.grab(p.slot), to: z.dropAt(p.slot, p.r, p.c) };
    }, need);
    // the ghost: a level (its goal panel shows), held over a place that completes a course, the finger a little off the cell centre
    await pg.evaluate(() => { window.__ULAM.play('gazit', 8); }); await gz(); await wait(2600);
    let ghost = false, dbl = false;
    for (let i = 0; i < 80 && !ghost; i++) {
      const m = await move(1); if (!m) break;
      await pg.mouse.move(m.from.x, m.from.y); await pg.mouse.down(); await pg.mouse.move(m.to.x + 9, m.to.y - 7, { steps: 10 });
      if (m.n >= 1) { await wait(350); await shot('14-gazit-drag-ghost'); ghost = true; }
      await pg.mouse.move(m.to.x, m.to.y, { steps: 2 }); await pg.mouse.up(); await wait(300);
    }
    await wait(800);
    await leave();
    // the double clear: endless games until a placement completes two courses at once
    for (let game = 0; game < 6 && !dbl; game++) {
      await pg.evaluate(() => { window.__ULAM.play('gazit', 'endless'); }); await gz(); await wait(1500);
      for (let i = 0; i < 300 && !dbl; i++) {
        const m = await move(2); if (!m) break;
        await pg.mouse.move(m.from.x, m.from.y); await pg.mouse.down(); await pg.mouse.move(m.to.x, m.to.y, { steps: 6 }); await pg.mouse.up();
        if (m.n >= 2) { await wait(450); await shot('15-gazit-double-clear'); dbl = true; await wait(2000); }
        await wait(200);
      }
      log('gazit endless game', game, 'double', dbl);
      if (await pg.$('.u142-run .gz-pause')) await leave(); else { await wait(4000); await pg.evaluate(() => { window.__ULAM.close(); }); await reopen(); }
    }
    log('gazit stills: ghost', ghost, 'double', dbl);
  }
  if (only.includes('chevel')) {
    await pg.evaluate(() => { window.__ULAM.play('chevel', 7); });
    await pg.waitForFunction(() => window.__chevel, null, { timeout: 20000 }); await wait(600);
    await pg.evaluate(() => { window.__chevel.start(); const h = document.querySelector('.chv-hint'); if (h) h.style.opacity = '0'; }); await wait(1300);
    // out of my land with an open rope (up, then left), then a hunter's head 5 cells above its newest part
    await pg.evaluate(() => window.__chevel.M.input(-Math.PI)); await wait(450);
    const r = await pg.evaluate(() => {
      const M = window.__chevel.M, me = M.player; if (!me.trail.length) return { trail: 0 };
      const c = me.trail[Math.max(0, me.trail.length - 4)], x = (c % 96) + 0.5, y = Math.floor(c / 96) + 0.5;
      const k = M.kohanim.find((o) => o.id && o.alive && o.ch === 'c') || M.kohanim.find((o) => o.id && o.alive);
      M.test.place(k.id, x + 1, y - 5.5, Math.PI / 2);
      return { trail: me.trail.length, id: k.id };
    });
    await wait(160);
    log('chevel danger set-up', JSON.stringify(r));
    await shot('16-chevel-edge-arrows-danger');
    // the grade moment, for real: the robot hands me the plaza's middle (a disc of radius 36, ~56%) — the model crosses רגיל, טוב and
    // מושלם in one step; the screen shows one moment, for the highest (the flag's sparks, the pulse, the ribbon)
    const got = await pg.evaluate(() => { const M = window.__chevel.M; if (M.over) return null; for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) if ((x + 0.5 - 48) ** 2 + (y + 0.5 - 48) ** 2 < 36 * 36 && M.map.free[y * 96 + x] && M.trail[y * 96 + x] < 0) M.test.setOwner(y * 96 + x, 0); return M.pct; });
    log('chevel pct handed', got);
    await wait(420);
    await shot('17-chevel-grade-ribbon');
    await pg.evaluate(() => { const d = window.__chevel; if (d) d.finish('quit'); }); await wait(1500);
    await reopen();
  }
  if (only.includes('chafira')) {
    await pg.evaluate(() => { window.__ULAM.play('chafira', 's6'); });
    await pg.waitForFunction(() => window.__CF_BOT && window.__CF_BOT.game, null, { timeout: 20000 }); await wait(900);
    const S = (e) => pg.evaluate((x) => new Function('B', 'return (' + x + ')')(window.__CF_BOT), e);
    const cellClick = async (i) => { const p = await S(`B.cell(${i})`); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await wait(40); await pg.mouse.up(); };
    const C = await S('B.game.site.cols'), R = await S('B.game.site.rows');
    await cellClick(Math.floor(R / 2) * C + Math.floor(C / 2)); await wait(900);
    // the tiles (two parts): every cell but the very last, then the last one
    const cells = await S(`B.game.layout.filter((s) => s.find === 'arichim').flatMap((s) => s.cells).filter((i) => !B.game.isOpen(i))`);
    log('arichim closed cells', JSON.stringify(cells));
    for (const i of cells.slice(0, -1)) { await cellClick(i); await wait(450); for (let k = 0; k < 8 && await pg.$('.cf-ov.on, .cf-cer'); k++) await wait(250); }
    if (cells.length) { await cellClick(cells[cells.length - 1]); await wait(480); await shot('19-chafira-last-cell'); }
    for (let k = 0; k < 40; k++) { const cb = await pg.$('.cf-cer .cf-txt.on button'); if (cb) { await cb.click(); await wait(900); break; } await wait(250); }
    await S('(() => { const G = B.game; G.state.entryStrikes = G.B - 2; G.state.totalStrikes = Math.max(G.state.totalStrikes, G.site.P + 2); return 1; })()');
    // one more strike on a cell of the bell so the list shows a part in colour, and the panel redraws
    const bell = await S(`B.game.layout.filter((s) => s.find === 'paamon').flatMap((s) => s.cells).filter((i) => !B.game.isOpen(i))[0]`);
    if (bell != null) { await S(`(() => { B.game.state.entryStrikes--; B.game.state.totalStrikes--; return 1; })()`); await cellClick(bell); }
    await wait(900);
    await shot('18-chafira-panel-list');
  }
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed/.test(e)).slice(0, 8)));
};
