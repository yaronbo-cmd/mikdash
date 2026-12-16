// probe172 (build 172): a fork page (#tzomet172=ptiha|ketoret &role172=…): the fork's opening (wide shot), the two paths from the
// child's feet, the walk to one side (SIDE=A|B) and the hand print near it, the act's first second (the wide "צל חי" picture), the
// act's own camera, then the rest of the shift's next work. Run:
//   SIDE=B node tools/probe138.cjs dist/temple3d.html OUT '#tzomet172=ptiha&role172=madshen' tools/p172-fork.cjs
module.exports = async ({ pg, shot: shot0, log, errs }) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = (n) => Promise.race([shot0(n), wait(30000)]);
  const D = (f, a) => Promise.race([pg.evaluate(f, a), new Promise((r) => setTimeout(() => r({ __to: 1 }), 20000))]);
  const SIDE = process.env.SIDE || 'A';
  for (let i = 0; i < 150; i++) { const ok = await D(() => !!(window.__T.game.h109 && window.__T.game.h109.site === 'mishmar')); if (ok === true) break; await wait(1000); }
  log('mishmar');
  const st = () => D(() => { const H = window.__T.game.h109; const s = H.state(); const q = (x) => document.querySelector(x); return { ph: s.phase, m: s.mission, open: s.open, line: (q('.h109-line') || {}).textContent || '', act: H.act && H.act() && H.act().dbg ? H.act().dbg() : null }; });
  let filmShot = false;
  for (let i = 0; i < 60; i++) {
    const s = await st(); if (i % 3 === 0) log('s', JSON.stringify(s).slice(0, 300));
    if (s.ph === 'film' && /✋/.test(s.line) && !filmShot) { await wait(1200); await shot('fork-opening'); filmShot = true; }
    if (s.ph === 'walk' && s.open && s.open.length === 2) break;
    await wait(800);
  }
  await wait(1500); await shot('fork-paths');
  // walk to the side: the hero dashed to a point 8 amot short of the side's stake (the hand print shows), then onto it
  const P = await D((side) => { const B = window.__T.BOOK || null; return null; }, SIDE);
  const pos = await D((side) => {
    const H = window.__T.game.h109; const S0 = window.__T.stages; const hero = S0.hero;
    const f = /ketoret/.test(location.hash) ? 'ketoret' : 'ptiha';
    const book = { ptiha: { A: [-44, -29.5], B: [-118.8, 1.6], stand: [-54.5, -17] }, ketoret: { A: [-58.2, 53.6], B: [-36, 17], stand: [-44, 50] } }[f];
    const [x, z] = book[side], [sx, sz] = book.stand; const L = Math.hypot(x - sx, z - sz), u = Math.max(0, (L - 9) / L);
    try { hero.dash({ x: sx + (x - sx) * u, z: sz + (z - sz) * u, face: [x, z] }); } catch (e) { return 'nodash ' + e.message; }
    return [sx + (x - sx) * u, sz + (z - sz) * u];
  }, SIDE);
  log('near', JSON.stringify(pos));
  await wait(4500); await shot("near-" + SIDE);
  await D((side) => { const f = /ketoret/.test(location.hash) ? 'ketoret' : 'ptiha'; const book = { ptiha: { A: [-44, -29.5], B: [-118.8, 1.6] }, ketoret: { A: [-58.2, 53.6], B: [-36, 17] } }[f]; const [x, z] = book[side]; window.__T.stages.hero.dash({ x, z, face: [x - 1, z] }); }, SIDE);
  let shots = 0;
  for (let i = 0; i < 40; i++) {
    const s = await st(); if (i % 2 === 0) log('s2', JSON.stringify(s).slice(0, 300));
    if (s.ph === 'act' && shots === 0) { await wait(500); await shot('act-wide'); shots++; await wait(2600); await shot('act-own'); shots++; break; }
    await wait(600);
  }
  log('fork', JSON.stringify(await D(() => { const H = window.__T.game.h109; const M = H.M; const s = M && M.shift(); return s ? { fork: s.fork, seq: s.seq.slice(s.i, s.i + 5), helped: s.helped, shadow: s.shadow } : 'noM'; })));
  if (process.env.FINISH) {
    await D(() => window.__T.game.h109._end({ stars: 3, q: 1, perfect: false })); await wait(6000);
    for (let i = 0; i < 20; i++) { const s = await st(); log('s3', JSON.stringify(s).slice(0, 300)); if (s.ph === 'walk') break; await wait(1000); }
    await shot('after');
  }
};
