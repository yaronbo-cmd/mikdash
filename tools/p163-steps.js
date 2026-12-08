// probe163 steps (build 163): INIT code for tools/p163-act.cjs — window.__P163STEP(act) drives the together act's own model one chunk
// at a time (the same moves as test/b163-model.test.mjs), so every phase's frame and draw run in the page and get a screenshot.
// Run: INIT="$(cat tools/p163-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b163=madaf2' tools/p163-act.cjs
window.__P163STEP = function (a) {
  const A = a.probe(), D = A.model;
  if (!D) return 'nomodel';
  if (A.finished) return 'end';
  if (D.done) return 'wait';
  const n = (window.__P163N = (window.__P163N || 0) + 1);
  if (n > 60) return 'end';
  const meet = (max) => { for (let i = 0; i < max && !D.done && D.hand !== undefined; i++) { const H = D.hand; D.hold(H && H.open ? H.s : null); D.time(0.05); if (D.phase !== 'hand0' && D.phase !== 'catch' && D.phase !== 'chain') break; } };
  try {
    if (D.kind && D.prepKind) {   // madaf
      if (D.phase === 'prep') {
        if (D.prepKind === 'pick') { const L = D.pile.find((l) => l.q === 'good' && !l.on); if (L) D.pick(L.id); return 'ok'; }
        if (D.prepKind === 'order') { D.place(D.parts[D.placed.length]); return 'ok'; }
        D.fill(true); for (let i = 0; i < 60 && D.level < 0.98; i++) D.time(0.05); D.fill(false); return 'ok';
      }
      if (D.phase === 'shelf') { for (let i = 0; i < 40 && !D.done; i++) D.time(0.05); return 'ok'; }
      if (D.phase === 'hand0') { meet(30); return 'ok'; }
    }
    if (D.a && D.slam) { for (let i = 0; i < 25 && !D.done; i++) { if (D.a[0] < D.a[1] + 0.02) D.push(0, 0.55); D.time(0.02); } return 'ok'; }   // knafayim
    if (D.K && D.mine) {   // chelki
      if (D.phase === 'clues') { const c = D.theirs.find((x) => !D.got.includes(x)); if (c) { D.ask(c.t === 'machta' ? 'saw' : c.t); return 'ok'; } const i = [...Array(D.N).keys()].find((j) => j !== D.a && !D.crossed.includes(j)); D.cross(i); return 'ok'; }
      if (D.phase === 'lot') { D.lot(); return 'ok'; }
    }
    if (D.rings) {   // mafteach
      if (D.phase === 'lift') { for (let i = 0; i < 4; i++) D.holdLift(true, 0.1); return 'ok'; }
      if (D.phase === 'order') { const i = D.slots.findIndex((x) => !x); D.put(D.rings[i], i); return 'ok'; }
      if (D.phase === 'turn') { const r = D.rings.find((q) => window.__SYMS[q][D.sym[q]] !== D.truth[q]); if (r) { if (!D.knows(r)) D.ask(r); D.turnRing(r); return 'ok'; } D.tryOpen(); return 'ok'; }
    }
    if (D.plates) {   // maftechot
      if (D.phase === 'catch') { meet(30); return 'ok'; }
      if (D.phase === 'plaque') { D.plaque('⭐'); return 'ok'; }
      if (D.phase === 'bless') { D.blessed(); return 'ok'; }
      if (D.phase === 'chain') { for (let i = 0; i < 30 && !D.done; i++) { D.hold(D.hookAt == null ? 0.5 : D.hookAt); D.time(0.02); } return 'ok'; }
    }
  } catch (e) { return 'err ' + e.message; }
  return 'ok';
};
window.__SYMS = { dam: ['🥣', '🏺', '⚱'], five: ['0', '1', '2', '3', '4', '5'], ketoret: ['⬆', '↗', '〰'], two: ['🔥', '💨'] };
