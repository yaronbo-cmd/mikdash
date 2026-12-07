// probe158 steps (build 158): INIT code for tools/p158-act.cjs — window.__P158STEP(act) drives the act's own model one chunk at a
// time (the same moves as test/b158-model.test.mjs), so every phase's frame and draw run in the page and get a screenshot.
// Run: INIT="$(cat tools/p158-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b158=payis2' tools/p158-act.cjs
window.__P158STEP = function (a) {
  const A = a.probe(), D = A.model, id = String(a.dbg().id || '').replace(/\d$/, '');
  if (!D) return 'nomodel';
  if (A.finished) return 'end';
  if (D.done) return 'wait';
  const n = (window.__P158N = (window.__P158N || 0) + 1);
  if (n > 60) return 'end';
  try {
    if (id === 'payis') { if (D.phase === 'look' && !D.counting) { D.predict(D.target()); D.counted_(); } return 'ok'; }
    if (id === 'tapuach') {
      if (D.phase === 'pack') { const p = D.pieces.find((q) => !q.at && !q.sovev); if (!p) return 'ok'; const W = D.grid[0].length, H = D.grid.length; for (let r = 0; r < 4; r++) { for (let ay = 0; ay < H; ay++) for (let ax = 0; ax < W; ax++) if (D.canPut(p.i, ax, ay)) { D.put(p.i, ax, ay); return 'ok'; } D.turn(p.i); } D.sovev(p.i); return 'ok'; }
      const G = D.G, c = (G - 1) / 2; for (let d = Math.floor(c); d >= 1 && !D.done; d--) { const k = d === 1 ? 0.3 : 0.8; D.swipe(Array.from({ length: G }, (_, y) => [c - d, y]), 1, 0, k); D.swipe(Array.from({ length: G }, (_, y) => [c + d, y]), -1, 0, k); D.swipe(Array.from({ length: G }, (_, x) => [x, c - d]), 0, 1, k); D.swipe(Array.from({ length: G }, (_, x) => [x, c + d]), 0, -1, k); }
      return 'ok';
    }
    if (id === 'maaracha2') {
      if (D.phase === 'build') {
        if (!window.__P158SUB) { const g = D.heap.filter((q) => q.w === 'teena' && !q.crack && !q.used), pick = []; const go = (i, t) => { if (t === D.target) return true; if (i >= g.length || t > D.target) return false; pick.push(g[i]); if (go(i + 1, t + g[i].thick)) return true; pick.pop(); return go(i + 1, t); }; go(0, 0); window.__P158SUB = pick; }
        const q = window.__P158SUB.shift(); if (q) D.lay(q.id, D.free()[0]); return 'ok';
      }
      if (D.phase === 'two') { D.two(); return 'ok'; }
      if (D.phase === 'light') { for (let g = 0; g < 4 && !D.done; g++) { const w = D.gapWay(D.at); D.lean(w || 0.9, 1); } return 'ok'; }
      return 'ok';
    }
    if (id === 'barkai') {
      if (D.phase === 'barkai') { D.view(28, 2); for (let i = 0; i < 30; i++) D.tick(0.1); if (!D.hidden || !D.hidden()) D.call(); return 'ok'; }
      if (D.phase === 'lamb') { const w = D.lambs.findIndex((q) => !q.mum); D.pick(w); return 'ok'; }
      if (D.phase === 'cup') { D.cup(true); for (let i = 0; i < 40 && D.phase === 'cup'; i++) D.tick(0.1); return 'ok'; }
      if (D.phase === 'blast') { for (let i = 0; i < 60 && !D.done; i++) { D.tick(0.05); if (D.sign) D.blast(); } return 'ok'; }
      return 'ok';
    }
    if (id === 'evarim') {
      if (D.phase === 'kevesh') { for (let i = 0; i < 8; i++) D.saltKevesh(i, 1); return 'ok'; }
      if (D.phase === 'walk') { for (let s = 0; s < 3 && D.phase === 'walk'; s++) { D.time(1.2); if (D.wobble) D.hold(Math.sign(D.cog) * 2, 1); D.hold(Math.sign(D.cog) * Math.min(1, Math.abs(D.cog)), 0.3); D.step(); } return 'ok'; }
      if (D.phase === 'place') { D.place(({ rosh: 0.15, yad: 0.32, dofen: 0.5, kravayim: 0.72 })[D.loadK()] || 0.5); return 'ok'; }
      if (D.phase === 'salt') { for (let i = 0; i < 6; i++) D.shake(i, 1); D.saltDone(); return 'ok'; }
      return 'ok';
    }
    if (id === 'shelamim') {
      if (D.phase === 'inspect') { D.verdict(D.mum ? 'mum' : 'tamim'); return 'ok'; }
      if (D.phase === 'semicha') { D.thumb('L', true, 10); D.thumb('R', true, 10); D.step(1); return 'ok'; }
      if (D.phase === 'place') { const o = D.owner(); if (o && o.kind === 'olah') D.lead(-44, -36); else D.lead(-54, 30); return 'ok'; }
      if (D.phase === 'blood') { D.bloodDone(); return 'ok'; }
      if (D.phase === 'sort') { const p = D.parts.find((q) => !q.bowl); if (p) D.sort(p.id, p.to); return 'ok'; }
      if (D.phase === 'wave') { const need = D.waveNeed[D.wave.length]; if (need) D.waveMove(need); return 'ok'; }
      if (D.phase === 'burn') { D.burn(true); return 'ok'; }
      return 'ok';
    }
    if (id === 'mincha') {
      if (D.phase === 'which') { D.which(D.kind); return 'ok'; }
      if (D.phase === 'oil') { D.pour('oil'); D.pour('levona', 'side'); return 'ok'; }
      if (D.phase === 'kemitza') { D.dig(D.V.depth); D.release(); return 'ok'; }
      if (D.phase === 'wipe') { D.wipe(); return 'ok'; }
      if (D.phase === 'gather') { D.gather(); return 'ok'; }
      if (D.phase === 'burn') { D.burn(true); return 'ok'; }
      if (D.phase === 'rest') { D.rest(true); return 'ok'; }
      return 'ok';
    }
    if (id === 'etzim') {
      const L = D.next(); if (!L) return 'ok';
      if (L.worm || !['teena', 'egoz', 'shemen'].includes(L.w)) D.toSide(L.id); else { const r = { teena: 0, egoz: 1, shemen: 2 }[L.w]; if (D.rows[r].length < 3) D.toRow(L.id, r); else D.toSide(L.id); }
      return 'ok';
    }
    if (id === 'tlaim') { const i = D.flock.findIndex((q) => !q.marked); if (i >= 0) D.mark(i, D.flock[i].mum ? 'mum' : 'tamim'); return 'ok'; }
    if (id === 'kelim') { return 'end'; }
  } catch (e) { return 'err ' + e.message; }
  return 'end';
};
