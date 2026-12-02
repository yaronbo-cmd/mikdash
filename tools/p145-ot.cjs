// build 145: "האות האדומה" robot (tools/probe138.cjs PAGE OUT '#ot1' tools/p145-ot.cjs)
module.exports = async ({ pg, st, shot, log, wait, errs }) => {
  let s0 = null;
  for (let i = 0; i < 120; i++) { s0 = await st(); if (s0 && s0.phase === 'act' && s0.act && s0.act.landed) break; await wait(500); }
  log('act', JSON.stringify(s0).slice(0, 300));
  const P = (f, a) => pg.evaluate(f, a);
  const W = await P(() => innerWidth), H = await P(() => innerHeight);
  const dbg = () => P(() => window.__T.game.h109.act().dbg());
  const click = async (x, y) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(60); await pg.mouse.up(); };
  const drag = async (x0, y0, dx, dy) => { await pg.mouse.move(x0, y0); await pg.mouse.down(); for (let k = 1; k <= 8; k++) { await pg.mouse.move(x0 + dx * k / 8, y0 + dy * k / 8); await wait(30); } await pg.mouse.up(); };
  log('fps', await P(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 > 2000) r(n / 2); else requestAnimationFrame(f); }; requestAnimationFrame(f); })));
  await wait(1500); await shot('blk'); log('blk', JSON.stringify(await dbg()));
  // a push while out of line: a knock
  await click(W - 92, H - 92); await wait(400); log('blk miss', JSON.stringify(await dbg()));
  // the left thumb brings it to the shadow line
  for (let t = 0; t < 6; t++) { const d = await dbg(); if (d.gap != null && d.gap <= 12) break; const before = d.gap; await drag(150, H / 2, 40, 0); await wait(400); const a = (await dbg()).gap; log('drag', before, '→', a); if (a > before) { await drag(150, H / 2, -80, 0); await wait(400); } }
  await shot('blk-aligned'); log('aligned', JSON.stringify(await dbg()));
  await P(() => { const S = window.__T.game.h109.act().probe145().S; if (S.step === 'blk') S.blk.aT = 0; }); await wait(500);
  await click(W - 92, H - 92); await wait(1500); await shot('tab'); log('tab', JSON.stringify(await dbg()));
  // crooked: it sticks; pull; align; push
  await click(W - 92, H - 92); await wait(500); log('tab stuck?', JSON.stringify(await dbg())); await shot('tab-stuck');
  await click(W - 92, H - 92); await wait(500);
  await P(() => { const S = window.__T.game.h109.act().probe145().S; S.tab.dh = 0; }); await wait(300);
  await click(W - 92, H - 92); await wait(1500); await shot('cap'); log('cap', JSON.stringify(await dbg()));
  for (let i = 0; i < 40 && (await dbg()).step !== 'cap'; i++) await wait(500);
  await P(() => { const S = window.__T.game.h109.act().probe145().S; S.capS.a = 0; }); await wait(300);
  await click(W - 92, H - 92); await wait(1400); await shot('pins');
  for (let i = 0; i < 40 && (await dbg()).step !== 'pins'; i++) await wait(500);
  await click(W - 92, H - 92); await wait(400); await click(W - 92, H - 92);
  for (let i = 0; i < 40 && (await dbg()).step !== 'paint'; i++) await wait(500); await wait(1500);
  await shot('paint0'); log('paint', JSON.stringify(await dbg()));
  // the painting: the first letter by the real hands (taps at the apex), then the rest by the model's feeds
  const feed = async (li) => P((li) => {
    const A = window.__T.game.h109.act().probe145(), S = A.S, L = S.W.letters[li];
    const out = [];
    for (const [k, n] of Object.entries(L.G.feeds)) {
      const node = L.G.nodes[k];
      let x, y; if (node) { x = L.x0 + node[0]; y = L.y0 + node[1]; out.push([x, y, n]); }
      else { const s = L.segs.find((q) => q.id === k); const p0 = s.pts[0], p1 = s.pts[s.pts.length - 1]; out.push([p0[0] + (p1[0] - p0[0]) * 0.25, p0[1] + (p1[1] - p0[1]) * 0.25, 1]); out.push([p0[0] + (p1[0] - p0[0]) * 0.75, p0[1] + (p1[1] - p0[1]) * 0.75, 1]); }
    }
    return out.map(([x, y, n]) => { const p = A.toScr(x, y); return [p.x, p.y - 10, n]; });
  }, li);
  const nL = await P(() => window.__T.game.h109.act().probe145().S.W.letters.length);
  for (let li = 0; li < nL; li++) {
    await wait(900);
    for (let q = 0; q < 20; q++) { const a = await P(() => window.__T.game.h109.act().probe145().toScr(0, 0)); await wait(500); const b = await P(() => window.__T.game.h109.act().probe145().toScr(0, 0)); if (Math.hypot(a.x - b.x, a.y - b.y) < 0.5) break; }
    const pts = await feed(li);
    for (const [x, y, n] of pts) {
      const need = await P(() => window.__T.game.h109.act().probe145().S.brush.n);
      if (need < n) { await click(70, H - 54); await wait(1500); }
      await P(([x, y]) => { const S = window.__T.game.h109.act().probe145().S; S.brush.x = x; S.brush.y = y; S.brush.tool = 'brush'; }, [x, y]);
      for (let k = 0; k < n; k++) { await click(W - 60, H / 2 - 60); await wait(120); }
      await wait(250);
    }
    for (let q = 0; q < 30; q++) { const L = await P((li) => { const L = window.__T.game.h109.act().probe145().S.W.letters[li]; return L.done; }, li); if (L) break; await wait(700); }
    log('letter', li, JSON.stringify(await dbg()).slice(0, 220));
    if (li === 0) await shot('letter0');
  }
  await wait(1500); await shot('word'); log('word', JSON.stringify(await dbg()).slice(0, 300));
  await wait(3200); await shot('nakhri');
  for (let i = 0; i < 30; i++) { const s = await st(); if (s && s.phase !== 'act') break; await wait(500); }
  await wait(4000); await shot('after'); log('after', JSON.stringify(await st()).slice(0, 300));
  log('save', await P(() => JSON.stringify(window.__T.game.h109.M ? window.__T.game.h109.M.st.ot : null)));
};
