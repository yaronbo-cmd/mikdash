// probe160 steps (build 160): INIT code for tools/p160-act.cjs — window.__P160STEP(act) drives the act's own model one chunk at a
// time (the same moves as test/b160-model.test.mjs), so every phase's frame and draw run in the page and get a screenshot.
// Run: INIT="$(cat tools/p160-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b160=shaar2' tools/p160-act.cjs
window.__P160STEP = function (a) {
  const A = a.probe(), D = A.model, id = String(a.dbg().id || '').replace(/\d$/, '');
  if (!D) return 'nomodel';
  if (A.finished) return 'end';
  if (D.done) return 'wait';
  const n = (window.__P160N = (window.__P160N || 0) + 1);
  if (n > 80) return 'end';
  try {
    if (id === 'shaar') {
      if (D.phase === 'key') { if (D.lv === 1) D.turnSimple(); else { D.reach(D.target()); D.turn(); } return 'ok'; }
      if (D.phase === 'bar') { D.slide(0.5); return 'ok'; }
      if (D.phase === 'gate') { for (let i = 0; i < 2; i++) if (D.leaves[i].at == null && D.leaves[i].v < 0.01) D.push(i, 0.75, 1); for (let i = 0; i < 20; i++) D.time(0.05); return 'ok'; }
      return 'ok';
    }
    if (id === 'zahav') {
      if (D.phase === 'scoop') { D.scoop(); return 'ok'; }
      for (const g of D.grits.slice()) D.tapGrit(g);
      if (D.wind()) D.setShield(D.wind());
      D.setWide(false);
      const N = 8; for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) D.pass(x, y, 1); D.pass(N - 1, Math.min(N - 3, Math.max(2, y)), 1); if (D.lift() === 'done') return 'ok'; }
      return 'ok';
    }
    if (id === 'nerot') {
      if (D.phase === 'plan') { for (let i = 0; i < 7; i++) D.mark(i, i >= 2 ? 'now' : i === 0 ? 'later' : D.lamps[1].lit ? 'later' : 'altar'); return 'ok'; }
      const p = D.pass(), five = D.phase === 'late' ? D.late : [2, 3, 4, 5, 6];
      for (const i of five) { if (p === 'oil') { for (let k = 0; k < 80 && D.lamps[i].oil < 1; k++) D.over(i, 0.016); D.leave(i); } else for (let k = 0; k < 40; k++) D.over(i, 0.016); }
      return 'ok';
    }
    if (id === 'machta') {
      if (D.phase === 'take') { D.pushAside(); D.pushAside(); D.scoop(); D.scoop(); D.scoop(); D.scoop(); return 'ok'; }
      if (D.phase === 'pour') { for (let i = 0; i < 60 && D.phase === 'pour'; i++) { D.setAim(D.drift); D.pour(0.8, 0.05); } return 'ok'; }
      if (D.phase === 'sweep') { D.coals.forEach((c, i) => { if (!c.in) { D.tap(i); D.push(i, 1, 0); } }); return 'ok'; }
      if (D.phase === 'psachter') { const c = D.centre(); D.psachter(c.x, c.y); return 'ok'; }
      return 'ok';
    }
    if (id === 'magrefa') { if (D.phase === 'throw') D.throw(0.5, 0); return 'ok'; }
    if (id === 'chatat') {
      if (D.phase === 'check') { D.check(D.animal.sex === 'female'); return 'ok'; }
      if (D.phase === 'north') { D.north('north'); return 'ok'; }
      if (D.phase === 'horns') { const h = D.horn(); D.touch(h, 'dip'); D.touch(h, 'stroke'); D.touch(h, 'wipe'); return 'ok'; }
      if (D.phase === 'rest') { D.restAt('south'); return 'ok'; }
      if (D.phase === 'eat') { D.eatAt('azara'); return 'ok'; }
      return 'ok';
    }
    if (id === 'yoledet') {
      if (D.phase === 'id') { const b = D.basket(); D.say(b === 'mixed' ? 'return' : b); return 'ok'; }
      if (D.phase === 'order') { D.first('chatat'); return 'ok'; }
      if (D.phase === 'blood') { D.blood(D.birds.length ? 1.5 : 0.5); return 'ok'; }
      if (D.phase === 'home') { D.goHome(); return 'ok'; }
      return 'ok';
    }
    if (id === 'lechem') {
      if (D.phase === 'mold') { D.raise(0, 0.8); D.raise(1, 0.8); D.hornUp(0, 0.8); D.hornUp(1, 0.8); D.setMold(); return 'ok'; }
      if (D.phase === 'oven') { for (let i = 0; i < 300 && D.phase === 'oven'; i++) { D.time(0.02); if (D.bake > 0.5) D.swap(); } return 'ok'; }
      if (D.phase === 'rada') { D.rada(1, 1); return 'ok'; }
      return 'ok';
    }
    if (id === 'benachiya') {
      if (D.phase === 'sort') { D.pourSample(1); D.swirlBy(1); D.sort(D.jug().good); return 'ok'; }
      if (D.phase === 'serve') { D.serve(D.jugs.findIndex((q) => q.good), 0.7); return 'ok'; }
      return 'ok';
    }
    if (id === 'neilah') {
      if (D.phase === 'tablet') { D.lift(); return 'ok'; }
      if (D.phase === 'gates') { const g = D.gates.filter((q) => !D.done.includes(q) && (q !== 'moked' || D.done.length === D.gates.length - 1))[0]; D.pick(g); D.close(); D.bar(); D.key(D.keyOf(g)); return 'ok'; }
      if (D.phase === 'chain') { D.hang(); return 'ok'; }
      return 'ok';
    }
    if (id === 'shichin') {
      // a channel down a free column to a pit; a pit at each vein end
      const W = 10, H = 6; const col = [...Array(W).keys()].find((x) => [...Array(H).keys()].every((y) => D.cell(x, y) === 's' || D.cell(x, y) === 'f'));
      if (D.dug.length === 0 && col != null) for (let y = 0; y < H - 1; y++) D.dig(col, y);
      if (D.pits.length === 0) { if (col != null) D.pit(col, H - 1); for (let i = 0; i < W * H; i++) if (D.field[i] === 'v') D.pit(i % W, Math.floor(i / W)); }
      D.rain(); return 'ok';
    }
    if (id === 'ama') {
      if (D.phase === 'find') { let lo = -1, hi = D.shafts; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (D.open(m) === 'flow') lo = m; else hi = m; } D.mark(Math.max(0, lo)); return 'ok'; }
      if (D.phase === 'fix') { D.fix(D.kind === 'leak' ? 'seal' : 'sweep'); return 'ok'; }
      return 'ok';
    }
  } catch (e) { return 'err ' + e.message; }
  return 'ok';
};
