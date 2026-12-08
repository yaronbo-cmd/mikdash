// probe162 steps (build 162): INIT code for tools/p162-act.cjs — window.__P162STEP(act) drives the act's own model one chunk at a
// time (the same moves as test/b162-model.test.mjs), so every phase's frame and draw run in the page and get a screenshot.
// Run: INIT="$(cat tools/p162-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b162=panim2' tools/p162-act.cjs
window.__P162STEP = function (a) {
  const A = a.probe(), D = A.model, id = String(a.dbg().id || '').replace(/\d$/, '');
  if (!D) return 'nomodel';
  if (A.finished) return 'end';
  if (D.done) return 'wait';
  const n = (window.__P162N = (window.__P162N || 0) + 1);
  if (n > 120) return 'end';
  const S = (window.__P162S = window.__P162S || {});
  try {
    if (id === 'tekiot') {
      const b = D.blast(); if (!b) return 'ok';
      if (b.k === 'teruah') { for (let i = 0; i < 9; i++) D.tap(i * 0.3); return 'ok'; }
      if (D.target() != null) D.setAim(D.target());
      for (let t = 0; t < 0.2; t += 0.05) D.blow(t * 3, 0.05); for (let t = 0; t < 1.6; t += 0.05) D.blow(0.8, 0.05); for (let s = 0.8; s > 0; s -= 0.2) D.blow(s, 0.05); D.blow(0.2, 0.05); D.lift(); return 'ok';
    }
    if (id === 'panim') { const it = D.item(); if (!it) return 'ok'; if (it.grip) D.setGrip(it.grip); const k = (S.pk = (S.pk || 0) + 1); const u = Math.min(1, (k % 4 + 1) / 4); D.move(u, u, 0.05); return 'ok'; }
    if (id === 'musafs') {
      if (D.phase === 'lanes') { for (let i = 0; i < 12; i++) { D.time(0.1); D.lanes.forEach((L, j) => { if (D.waiting(j)) D.tap(j); }); } return 'ok'; }
      if (D.phase === 'order') { D.put(['tamid', 'musaf', 'bazichin', 'erev'][D.order.length]); return 'ok'; }
      if (D.phase === 'bazich') { D.burn(); return 'ok'; }
      return 'ok';
    }
    if (id === 'chaluka') {
      if (D.phase === 'carry') { if (!D.hand) { D.pick(); D.walk(0.5, 0, false, 0.1); return 'ok'; } const i = D.groups.findIndex((g) => g.got < g.want); D.put(i); return 'ok'; }
      if (D.phase === 'keys') { D.keys(); return 'ok'; }
      return 'ok';
    }
    if (id === 'musafrc') {
      if (D.phase === 'goat') { D.first('seir'); return 'ok'; }
      if (D.phase === 'assign') { for (let r = 0; r < 4 && D.phase === 'assign'; r++) { const L = D.load(); const pi = L.parts.findIndex((p) => p.got < p.want); D.assign(pi); } return 'ok'; }
      if (D.phase === 'horn') { D.horn(1.2); return 'ok'; }
      if (D.phase === 'march') { S.mt = (S.mt || 0) + 0.6; D.step(S.mt); return 'ok'; }
      return 'ok';
    }
    if (id === 'masuot') {
      if (D.phase === 'wrap') { D.wrap(['erez', 'kanim', 'pishtan', 'mshicha'][D.wraps.length]); return 'ok'; }
      const L = D.link(); if (!L) return 'ok'; if (L.spot) D.setSpot(L.spot); if (L.tall) D.setTall(true); if (L.via) D.setVia(L.via);
      for (let i = 0; i < 200; i++) D.wave(Math.sin(i * 0.05), 0.03); D.light(); return 'ok';
    }
    if (id === 'regel') {
      const plan = { 6: ['chagiga', 'olah', 'home', 'home', 'home'], 2: ['olah', 'home', 'olah', 'chagiga', 'home'], 4: ['olah', 'home', 'chagiga', 'simcha', 'home'] };
      if (D.phase === 'choose') { plan[D.fam().eaters].forEach((w, j) => D.place(j, w)); D.send(); return 'ok'; }
      if (D.phase === 'kohen') { if (!D.view().tables) D.act('zerika'); else D.act(['out', 'in', 'up', 'down'][D.kohen.length]); return 'ok'; }
      if (D.phase === 'lift') { D.lift(1); return 'ok'; }
      return 'ok';
    }
    if (id === 'regluach') {
      const sol = { 1: { reiyah: [0], chagiga: [0], simcha: [1] }, 2: { reiyah: [0], chagiga: [0], simcha: [1, 3] }, 3: { kinim: [0], reiyah: [0], chagiga: [0], simcha: [2, 4], todah: [1] } }[D.lv];
      const t = D.tiles.find((q) => q.day == null); if (!t) return 'ok'; const used = D.tiles.filter((q) => q.k === t.k && q.day != null).length; D.drop(t.id, sol[t.k][used]); return 'ok';
    }
    if (id === 'kitot') {
      if (D.phase === 'gate') { D.gate(); return 'ok'; }
      if (D.phase === 'throw') { S.kt = (S.kt || 0) + 1; D.throwAt(0, S.kt); return 'ok'; }
      S.kt = (S.kt || 0) + 1; D.take(S.kt); D.giveBack(); D.pass(D.full); return 'ok';
    }
    if (id === 'omer') {
      if (D.phase === 'call') { D.ask(); D.time(1); return 'ok'; }
      if (D.phase === 'reap') { D.reap(); return 'ok'; }
      if (D.phase === 'roast') { D.turn(true); for (let i = 0; i < 12 && D.color < 0.6; i++) D.time(0.1); if (D.color >= 0.6) D.off(); return 'ok'; }
      if (D.phase === 'grind') { D.mill(Math.PI * 2.1); return 'ok'; }
      if (D.phase === 'sieve') { const mv = { lumps: 'tap', edge: 'turn', flow: 'shake' }; D.sift(mv[D.state()]); return 'ok'; }
      if (D.phase === 'tnufa') { D.tnufa(['out', 'in', 'up', 'down'][D.wave.length]); return 'ok'; }
      return 'ok';
    }
    if (id === 'sefalim') {
      if (D.phase === 'walk') { for (let i = 0; i < 30; i++) D.walk(1, 0, 0.1); return 'ok'; }
      for (let i = 0; i < 60 && !D.done; i++) D.pour(D.cups.map((c) => (c.lvl < 0.5 ? (c.out / 0.9) * 1.3 : 0.1)), 0.9, 0.05); return 'ok';
    }
    if (id === 'pach') {
      if (D.phase === 'search') { const i = D.jugs.findIndex((j) => j.dust === 'whole' && j.wax === 'whole' && j.seal === 'kg'); if (!D.jugs[i].up) D.lift(i); else if (!D.jugs[i].lens) D.lens(i); else D.take(i); return 'ok'; }
      if (D.phase === 'menorah') { const l = D.lit.length; D.fill(l, 1); D.light(l); return 'ok'; }
      if (D.phase === 'carry') { D.carryOne(); return 'ok'; }
      if (D.phase === 'stones') { const s = D.stones.find((q) => q.flaw == null && !q.used); if (s) D.lay(s.i); return 'ok'; }
      return 'ok';
    }
  } catch (e) { return 'err ' + e.message; }
  return 'nostep';
};
