// build 145: prototype 2 robot (tools/probe138.cjs PAGE OUT '#proto2' tools/p145-proto2.cjs): plays Α Ο Ε clean, then ΑΛΛΟΓΕΝΗ, then ΜΗΘΕΝΑ
module.exports = async ({ pg, st, shot, log, wait }) => {
  for (let i = 0; i < 80; i++) { const s = await st(); if (s && s.phase === 'act' && s.act && s.act.landed) break; await wait(500); }
  const P = (f, a) => pg.evaluate(f, a);
  const W = await P(() => innerWidth), H = await P(() => innerHeight);
  const dbg = () => P(() => window.__T.game.h109.act().dbg());
  const click = async (x, y, hold = 60) => { await pg.mouse.move(x, y); await pg.mouse.down(); await wait(hold); await pg.mouse.up(); };
  const menu = async (i) => { const fold = await P(() => { const a = window.__T.game.h109.act().dbg(); return !!a.st && !a.done; }); if (fold) { await click(70, 148); await wait(200); } return click(70, 136 + i * 27 + 12); };
  await shot('menu');
  // put the brush over a word point (the robot's hand moves the brush directly; the drops go through the right hand)
  const brushTo = (x, y) => P(([x, y]) => { const Q = window.__T.game.h109.act().probe145(); const p = Q.toScr(x, y); Q.S.brush.x = p.x; Q.S.brush.y = p.y - 10; }, [x, y]);
  const plan = () => P(() => { const S = window.__T.game.h109.act().probe145().S; return S.W.letters.map((L) => ({ x0: L.x0, y0: L.y0, nodes: L.G.nodes, feeds: L.G.feeds, segs: L.segs.map((s) => ({ id: s.id, a: s.a, h: s.h, pts: s.pts, n: s.n })) })); });
  const play = async (tag) => {
    const Ls = await plan();
    for (let li = 0; li < Ls.length; li++) {
      const L = Ls[li];
      for (const [k, n] of Object.entries(L.feeds)) {
        const seg = L.segs.find((s) => s.id === k);
        if (seg && seg.h) { const a = seg.pts[0], b = seg.pts[seg.pts.length - 1]; for (const u of [0.25, 0.75]) { await brushTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); await wait(80); await click(W - 120, H / 2); await wait(120); } }
        else { const q = L.nodes[k]; await brushTo(L.x0 + q[0], L.y0 + q[1]); await wait(80); for (let i = 0; i < n; i++) { await click(W - 120, H / 2); await wait(120); } }
      }
      await wait(Math.max(1500, 0)); if (li < 2) await shot(`${tag}-L${li}`);
    }
    await wait(2500); await shot(tag + '-done'); log(tag, JSON.stringify(await dbg()).slice(0, 500));
  };
  await menu(0); await wait(1500); await shot('aoe'); await play('aoe');
  await menu(1); await wait(1500); await shot('allogenh'); await play('allogenh');
  await menu(2); await wait(1500); await play('methena');
  // a mistake: overfill the first letter of a fresh ΜΗΘΕΝΑ, then sponge
  await menu(2); await wait(1500); const Ls = await plan(); const q = Ls[0].nodes.a; await brushTo(Ls[0].x0 + q[0], q[1]);
  await click(W - 120, H / 2, 700); await wait(9000); await click(W - 120, H / 2); await wait(2500); await shot('stream-over'); log('over', JSON.stringify(await dbg()).slice(0, 400));
};
