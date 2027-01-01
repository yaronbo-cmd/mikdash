// The builders' camp (items.json section `machane`): #stage=1#machane and #machane=a|b|c|dagam|keshet. A child's session by
// touch / mouse: arrive, the build mode ("לבנות"), blocks placed by a tap where the camp's own aim says a block can go (window.__MCH.aim:
// the shadow), a tap where it cannot (the miss), a block removed (the camp's remove tool if it shows one, else a long press on the
// block), the materials / inventory opened, back to the Temple ("למקדש"). The block count is read from __MCH.state() before / after.
const D = require('./_c/dom.cjs');

const ev = (S, fn, a) => S.pg.evaluate(fn, a).catch((e) => ({ err: e.message }));
const st = (S) => ev(S, () => { const M = window.__MCH; if (!M) return null; const s = M.state(); return { on: s.on, mode: s.mode, fly: s.cam && s.cam.fly, blocks: s.blocks, items: s.items, inv: s.inv, sel: s.sel, tier: s.tier, open: s.open }; });

async function waitIn(ctx) {
  const t = Date.now(); let onT = 0;
  while (Date.now() - t < 45000) { const s = await st(ctx.S); if (s && s.on) { onT = onT || Date.now(); if (!s.fly || Date.now() - onT > 6000) { ctx.notes.camFlyStillTrue = !!s.fly; return s; } } await ctx.unmodal(); await ctx.wait(700); }
  return null;
}
// screen points where a tap would put a block (the camp's own aim), scanned over the middle of the screen
// (under the harness's pacing the camp's camera moves only in a drawn frame: one frame is drawn before aiming, as a still would)
const frame = (S) => ev(S, () => { try { const T = window.__T; if (T.simulate) T.simulate(false); T.render(); if (T.game && T.game.frame) T.game.frame(performance.now()); T.render(); if (T.simulate) T.simulate(true); } catch (e) { /* */ } return true; });
async function aimPoints(S, want = true, n = 4) {
  await frame(S); await new Promise((r) => setTimeout(r, 300)); await frame(S);
  return ev(S, ([want, n]) => {
    const M = window.__MCH, out = []; const W = innerWidth, H = innerHeight;
    for (let gy = 0.2; gy <= 0.9 && out.length < n; gy += 0.06) for (let gx = 0.08; gx <= 0.92 && out.length < n; gx += 0.05) {
      const x = Math.round(W * gx), y = Math.round(H * gy); const h = document.elementFromPoint(x, y); if (!h || h.closest('button, .sheet, [class*=hud], [class*=bar]')) continue;
      let a = null; try { a = M.aim(x, y); } catch (e) { a = null; }
      if (want ? a && a.ok : !a || !a.ok) { if (!out.some((p) => Math.abs(p.x - x) < 40 && Math.abs(p.y - y) < 30)) out.push({ x, y, at: a && [a.x, a.y, a.z], why: a && a.why }); }
    }
    return out;
  }, [want, n]);
}

async function realLoop(ctx, ms) {
  await ev(ctx.S, () => { try { window.__T.pause(false); } catch (e) { /* */ } return true; });
  try { await ctx.wait(ms); } finally { await ev(ctx.S, () => { try { window.__T.pause(true); } catch (e) { /* */ } return true; }); }
}
module.exports = {
  name: 'machane',
  match(row, section) { return section.id === 'machane'; },
  async play(ctx) {
    const S = ctx.S; await D.inject(S);
    // the camp's camera is moved only by the game's real loop (main.js animate → the camp's camera hook), which __START_PAUSED stops and
    // __T.simulate / __T.render do not call: without it the camp's arrival flight never lands and no tap can place a block. So for this
    // row the real loop is let run (__T.pause(false), ~1 frame/s here) for the whole session, and paused again at the end.
    ctx.notes.pacing = 'the real render loop is let run for ~8 s after arriving and after entering build mode (__T.pause(false), then paused again): the camp camera hook lives only there';
    ctx.notes.plan = 'arrive → "לבנות" → blocks placed by taps where __MCH.aim says ok → a tap where it is not → remove a block → materials / inventory → "למקדש"';
    const s0 = await waitIn(ctx); if (!s0) { ctx.notes.why = 'the camp did not open (no __MCH.state().on in 45 s)'; await ctx.still('play', 'no-camp'); return; }
    ctx.notes.arrive = s0;
    await realLoop(ctx, 8000);
    const L0 = await D.list(S, '.mch'); ctx.notes.hudWalk = Array.isArray(L0) ? L0.map((b) => `${D.short(b)} ${b.box[2]}x${b.box[3]}`) : L0;
    // build mode
    const bm = await D.tapMatch(S, /לבנות|🔨/, '.mch'); ctx.notes.alreadyBuild = !bm && (await st(S) || {}).mode === 'build';
    if (bm) { ctx.drivenBy = 'pointer'; await ctx.wait(1500); }
    await realLoop(ctx, 8000);
    const s1 = await st(S); ctx.notes.buildMode = { pressed: D.short(bm), mode: s1 && s1.mode };
    const L1 = await D.list(S, '.mch'); ctx.notes.hudBuild = Array.isArray(L1) ? L1.map((b) => `${D.short(b)} ${b.box[2]}x${b.box[3]}`) : L1;
    await ctx.shot('build-mode');
    // place: taps where the aim is ok
    const pts = await aimPoints(S, true, 5); ctx.notes.aimOk = Array.isArray(pts) ? pts.length : pts;
    const placed = [];
    let cand = Array.isArray(pts) ? pts.slice(0, 4) : [];
    if (!cand.length) {
      // the aim says no everywhere (see notes.camFlyStillTrue): taps where the game's hand points, and where build mode aims (W/2, 36 %)
      const h = await ev(S, () => (window.__audHint ? window.__audHint() : null));
      cand = [...(h && h.at ? [{ x: h.at[0], y: h.at[1], why: 'the hand hint' }] : []), { x: S.W / 2, y: Math.round(S.H * 0.36) }, { x: S.W / 2, y: Math.round(S.H * 0.55) }, { x: Math.round(S.W * 0.4), y: Math.round(S.H * 0.45) }];
      ctx.notes.aimFallback = 'no screen point with __MCH.aim ok: tapped the hand hint and the build-mode aim point instead';
    }
    for (const p of cand) {
      const b0 = (await st(S)).blocks; await S.tap(p.x, p.y); ctx.drivenBy = 'pointer'; await ctx.wait(900);
      const b1 = (await st(S)).blocks; placed.push({ at: [p.x, p.y], cell: p.at, before: b0, after: b1 });
      if (b1 > b0 && !ctx.done.hit) { ctx.done.hit = 1; await ctx.still('play', 'hit', { event: `a block placed by a tap at ${p.x},${p.y}: blocks ${b0}→${b1}` }); }
    }
    ctx.notes.placed = placed;
    // a tap where no block can go
    const bad = await aimPoints(S, false, 1);
    if (Array.isArray(bad) && bad[0]) { const b0 = (await st(S)).blocks; await S.tap(bad[0].x, bad[0].y); await ctx.wait(800); const b1 = (await st(S)).blocks; ctx.done.miss = 1; await ctx.still('play', 'miss', { event: `a tap where the aim says no (${bad[0].why || 'no cell'}): blocks ${b0}→${b1}` }); ctx.notes.badTap = { at: [bad[0].x, bad[0].y], why: bad[0].why, before: b0, after: b1 }; }
    // remove: a remove tool if the HUD has one, then a tap on a placed block; else a long press on it
    const last = placed.filter((p) => p.after > p.before).pop();
    if (last) {
      const tool = await D.tapMatch(S, /הסר|מחק|פרק|🗑|remove|erase|הורד/, '.mch');
      const b0 = (await st(S)).blocks;
      if (tool) { await ctx.wait(600); await S.tap(last.at[0], last.at[1] - 6); }
      else { if (S.prof === 'phone') { await S.touch('touchStart', [[last.at[0], last.at[1] - 6]]); await ctx.wait(900); await S.touchEnd(); } else { await S.pg.mouse.move(last.at[0], last.at[1] - 6); await S.pg.mouse.down(); await ctx.wait(900); await S.pg.mouse.up(); } }
      await ctx.wait(1000); const b1 = (await st(S)).blocks;
      ctx.notes.remove = { how: tool ? 'tool ' + D.short(tool) + ' + tap' : 'long press on the block', before: b0, after: b1 };
      // a confirm on the way
      const y = await D.tapMatch(S, /^.*(כן|הסר|אישור).*$/, '.mch'); if (y) { await ctx.wait(800); ctx.notes.remove.confirm = D.short(y); ctx.notes.remove.after2 = (await st(S)).blocks; }
      await ctx.shot('removed');
    }
    // inventory / materials: a material slot or the inventory button
    const inv = await D.tapMatch(S, /מלאי|חומרים|📦|m-sel|slot|mat/, '.mch') || await D.tapMatch(S, /📜/, '.mch');
    if (inv) { await ctx.wait(1300); ctx.notes.inventory = { pressed: D.short(inv), state: (await st(S)).inv }; await ctx.shot('inventory'); const x = await D.tapMatch(S, /✕|סגור/, '.mch'); if (x) await ctx.wait(700); }
    // back to the Temple
    const out = await D.tapMatch(S, /למקדש|⛪/, '.mch');
    await ctx.wait(1200);
    const yes = await D.tapMatch(S, /כן|yes|^y\b/, null); if (yes) { ctx.notes.leaveConfirm = D.short(yes); await ctx.wait(800); }
    await ctx.wait(2500);
    ctx.done.end = 1; ctx.ended = true;
    await ctx.still('play', 'end', { event: 'leave: ' + (out ? D.short(out) : 'no "למקדש" button') + ' · camp on: ' + JSON.stringify((await st(S) || {}).on) });
    ctx.notes.final = await st(S);
  },
};
