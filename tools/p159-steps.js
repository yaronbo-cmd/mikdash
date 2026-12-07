// probe159 steps (build 159): INIT code for tools/p159-act.cjs — window.__P159STEP(act) drives the act's own model one chunk at a
// time (the same moves as test/b159-model.test.mjs), so every phase's frame and draw run in the page and get a screenshot.
// Run: INIT="$(cat tools/p159-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b159=dam2' tools/p159-act.cjs
window.__P159STEP = function (a) {
  const A = a.probe(), D = A.model, id = String(a.dbg().id || '').replace(/\d$/, '');
  if (!D) return 'nomodel';
  if (A.finished) return 'end';
  if (D.done) return 'wait';
  const n = (window.__P159N = (window.__P159N || 0) + 1);
  if (n > 80) return 'end';
  try {
    if (id === 'chavitin') {
      if (D.phase === 'oil' || D.phase === 'water') { D.pour(0.5); D.stirBy(1.1); return 'ok'; }
      if (D.phase === 'cut') { D.halve(0.5); return 'ok'; }
      if (D.phase === 'comb') { D.comb(0.5); return 'ok'; }
      if (D.phase === 'shape') { D.rollRow(D.rowsDone.length, 0.5, 300); return 'ok'; }
      if (D.phase === 'fry') { for (let g = 0; g < 400 && D.phase === 'fry'; g++) { D.time(0.05); for (const c of D.cakes) if (!c.out && c.c >= 1.0) D.flip(c.i); if (g % 100 === 99) break; } return 'ok'; }
      if (D.phase === 'split') { D.halfTo('boker'); D.halfTo('erev'); D.halfTo('boker'); D.halfTo('erev'); return 'ok'; }
      return 'ok';
    }
    if (id === 'dam') {
      if (D.phase === 'akeda') { D.foldLeg(0, true); D.foldLeg(1, true); return 'ok'; }
      if (D.phase === 'screen') return 'ok';
      if (D.phase === 'kabbala') { D.moveCup(D.streamX); return 'ok'; }
      if (D.phase === 'holacha') { D.walk(true); D.level(D.tilt * 2, 0.3); return 'ok'; }
      if (D.phase === 'zerika') { D.strokeAt(-0.5, 0.4); D.strokeAt(0.5, 0.4); D.strokeEnd(); return 'ok'; }
      if (D.phase === 'rest') { for (let i = 0; i < 8; i++) D.pour(0.5, 0.1); return 'ok'; }
      return 'ok';
    }
    if (id === 'nituach') {
      if (D.phase === 'cut') { D.cut(D.nextJoint(), false); return 'ok'; }
      if (D.phase === 'rinse') { if (!D.solved()) { const c = D.board.cells.flat().find((q) => q.kind !== '.' && q.kind !== 'x' && q.r !== q.good); if (c) D.turn(c.x, c.y); return 'ok'; } D.run(); return 'ok'; }
      return 'ok';
    }
    if (id === 'haalaa') { let best = -1, bh = -1; for (let i = 0; i < 9; i++) if (D.canUse(i) && D.heat[i] > bh) { bh = D.heat[i]; best = i; } D.lay(best); return 'ok'; }
    if (id === 'nisuch') {
      if (D.phase === 'pour') { D.tilt(1, 2.1); D.stopPour(); return 'ok'; }
      if (D.phase === 'call') return 'ok';
      if (D.phase === 'answer') { const s = D.seq()[D.answer.length]; if (s === 'N' && !D.bowed) return 'ok'; D.sign(s); return 'ok'; }
      if (D.phase === 'song') { if (D.state === 'rest') D.sign('T'); return 'ok'; }
      return 'ok';
    }
    if (id === 'todah') {
      if (D.phase === 'sort') { const q = D.left()[0]; if (q) D.toTray(q.id, q.kind); else D.giveBack(); return 'ok'; }
      if (D.phase === 'teruma') { for (const k of ['chala', 'rakik', 'revucha', 'chametz']) D.lift(k); return 'ok'; }
      if (D.phase === 'wave') { D.wave(); return 'ok'; }
      if (D.phase === 'strip') { D.giveStrip('todah'); return 'ok'; }
      return 'ok';
    }
    if (id === 'asham') {
      if (D.phase === 'age') { D.sayAge(D.okAge() ? 'ayil' : 'keves'); return 'ok'; }
      if (D.phase === 'value') { D.sayValue(D.okValue() ? 'shaveh' : 'lo'); return 'ok'; }
      if (D.phase === 'place') { D.toPlace('north'); return 'ok'; }
      if (D.phase === 'blood') { D.gift('ne', 0.4); D.gift('sw', 0.4); return 'ok'; }
      if (D.phase === 'eat') { D.meatTo('kohanim'); return 'ok'; }
      return 'ok';
    }
    if (id === 'kinim') {
      if (D.phase === 'sortOwners') { const b = D.birds.find((q) => !q.sorted); D.toOwner(b.id, b.owner); return 'ok'; }
      if (D.phase === 'name') { const b = D.birds.find((q) => !q.role); D.setRole(b.id, b.named || (D.birds.find((q) => q !== b && q.owner === b.owner && q.named) ? 'olah' : 'chatat')); return 'ok'; }
      if (D.phase === 'melika') return 'ok';
      if (D.phase === 'blood') { const b = D.birds.find((q) => !q.bloodDone); if (b.role === 'chatat') D.blood(b.id, 'sw', 0.4, b.blood.length ? 'mitzui' : 'haza'); else D.blood(b.id, 'se', 1.5, 'mitzui'); return 'ok'; }
      if (D.phase === 'end') { const b = D.birds.find((q) => !q.gone); D.send(b.id, b.role === 'olah' ? 'altar' : 'kohen'); return 'ok'; }
      return 'ok';
    }
    if (id === 'chotamot') {
      if (D.phase === 'pour') { for (const v of ['solet', 'shemen', 'yayin']) { const t = D.target(v); let g = 0; while (D.portion() && !D.portion().graded[v] && D.portion().fill[v] < t - 0.03 && g++ < 2000) D.pour(v, 0.4, 1 / 60); D.stop(v); } return 'ok'; }
      if (D.phase === 'table') { const T = D.table(); for (const s of T.seals) { const c = T.coins.find((q) => q.seal === s.seal && !Object.values(D.links).includes(q.id)); if (c && !D.links[s.id]) D.link(s.id, c.id); } D.settle(D.odd === 'surplus' ? 'hekdesh' : 'yochanan'); return 'ok'; }
      return 'ok';
    }
    if (id === 'malbish') {
      if (D.phase === 'dress') { const k = D.cur(), it = ['michnasayim', 'ketonet', 'avnet', 'migbaat'][k.on.length]; D.dress(it, it === 'avnet' ? k.g : it === 'migbaat' ? 1 : k.h); return 'ok'; }
      if (D.phase === 'wicks') { D.kohanim.forEach((_, i) => D.worn(i, 'wicks')); return 'ok'; }
      return 'ok';
    }
    if (id === 'avtinas') { for (let i = 0; i < 6; i++) D.stroke({ resin: 'scrape', bark: 'pound', crystal: 'circle' }[D.top()]); return 'ok'; }
    if (id === 'shayara') {
      if (D.phase !== 'plan') return 'ok';
      const M = D.map, pz = M.plaza[0], K = (c) => c[0] + ',' + c[1];
      const bfs = (a, b, ban) => { const prev = new Map([[K(a), null]]), q = [a]; while (q.length) { const c = q.shift(); if (K(c) === K(b)) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + dx, c[1] + dy]; if (!D.free(n) || prev.has(K(n)) || (ban && ban.has(K(n)))) continue; prev.set(K(n), c); q.push(n); } } const p = []; let c = b; while (c) { p.unshift(c); c = prev.get(K(c)); } return p; };
      const near = new Set([K([pz[0], pz[1] + 1]), K([pz[0], pz[1] - 1]), K([pz[0] + 1, pz[1]])].filter((k) => k !== K(M.narrow[0])));
      D.villages.forEach((v, i) => { D.clear(v.id); const P = i === 0 ? bfs(v.at, M.gate, new Set([K(pz)])) : bfs(v.at, pz, near).concat(bfs(pz, M.gate).slice(1)); for (const c of P.slice(1)) D.draw(v.id, c); if (i > 0) D.wait(v.id, pz); });
      const r = D.go(); return r === 'done' ? 'ok' : 'end';
    }
  } catch (e) { return 'err ' + e.message; }
  return 'end';
};
