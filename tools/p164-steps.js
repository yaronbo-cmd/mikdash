// probe164 steps (build 164): INIT code for tools/p164-act.cjs — window.__P164STEP(act) drives the act's own model one chunk at a
// time (the perfect-run moves of test/b164-moadim.test.mjs and test/b164-shana.test.mjs), so every phase's frame and draw run in the
// page and get a screenshot. A time-critical move (a rise, a carry, a pour) is one chunk: the act's own frame would undo it between calls.
// Run: INIT="$(cat tools/p164-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b164=kupot2' tools/p164-act.cjs
window.__P164STEP = function (a) {
  const A = a.probe(), D = A.model, id = String(a.dbg().id || (A.S && A.S.k) || (D && D.kind) || '').replace(/\d$/, '');
  if (!D) return 'nomodel';
  if (A.finished) return 'end';
  if (D.done) return 'wait';
  const n = (window.__P164N = (window.__P164N || 0) + 1);
  if (n > 160) return 'end';
  const S = (window.__P164S = window.__P164S || {});
  const ph = D.phase;
  try {
    /* ── moadim ── */
    if (id === 'shtei' || ph === 'rise' || ph === 'shape' || ph === 'horns' || ph === 'bake') {
      const LEANS = [[0.5, -0.4], [-0.6, 0.3], [0.2, 0.7], [-0.45, -0.6]], W4 = ['out', 'in', 'up', 'down'];
      if (ph === 'rise') { let g = 0; while (D.h < 0.9 && g++ < 1000) D.rise(0.6, 0.05); D.take(); return 'ok'; }
      if (ph === 'shape') { D.stretch(7, 4); D.lay(); return 'ok'; }
      if (ph === 'horns') { const i = D.horns.findIndex((h) => h == null); D.pinch(i, 4); return 'ok'; }
      if (ph === 'bake') { D.bake(); return 'ok'; }
      if (ph === 'tnufa') { const s = D.step; D.hold(0, LEANS[s][0]); D.hold(1, LEANS[s][1]); D.wave(W4[s]); return 'ok'; }
      return 'ok';
    }
    if (id === 'bikurim') {
      const MINIM = ['seorim', 'chitim', 'zeitim', 'tmarim', 'rimonim', 'teenim', 'anavim'], W4 = ['out', 'in', 'up', 'down'];
      if (ph === 'choose') { if (!D.basket) D.choose('nitzarim'); else if (!D.decor) D.decorate('zayit'); else D.ready(); return 'ok'; }
      if (ph === 'arrange') { D.pick(MINIM[D.basketIn.length]); return 'ok'; }
      if (ph === 'carry') { let g = 0; while (D.phase === 'carry' && g++ < 5000) D.carry(1, (Math.sin(D.walked * 9) * 0.5) / 0.8, 0.05); return 'ok'; }
      if (ph === 'read') { D.repeat(D.listen()); return 'ok'; }
      if (ph === 'wave') { D.wave(W4[D.step]); return 'ok'; }
      return 'ok';
    }
    if (id === 'tekiotrh' || id === 'tekiot') {
      if (ph === 'listen') { D.heard(); return 'ok'; }
      let t = S.tt || 0;
      if (D.blast() === 'terua') { for (let i = 0; i < 3; i++) { D.press('R', t + i * 0.3); D.release('R', t + i * 0.3 + 0.2); } t += 2; }
      else { const dur = D.ter * 3 + 0.1; D.press('L', t); D.press('R', t + 0.05); D.release('L', t + 0.9); D.release('R', t + 0.05 + dur); t += 5; }
      S.tt = t; return 'ok';
    }
    if (id === 'yk') {
      if (ph === 'bow') { if (!D.bowed) { let g = 0; while (D.crowd < 0.7 && g++ < 1000) D.time(0.05); D.bow(); } else D.rise(); return 'ok'; }
      if (ph === 'darkiyot') {
        if (!S.ylook) { S.ylook = 1; D.look((D.prev + 1) % D.hills.length); return 'ok'; }
        if (!D.found) { D.look(D.prev); return 'ok'; }
        D.wave(); return 'ok';
      }
      if (ph === 'lashon') { if (!D.spot) { D.stand('ulam'); return 'ok'; } D.approach(0.1); let g = 0; while (D.phase === 'lashon' && g++ < 400) D.time(0.1); return 'ok'; }
      if (ph === 'tahalucha') { if (!D.place) { D.choosePlace('kg'); return 'ok'; } for (let i = 0; i < 12 && !D.done; i++) D.walkOn(1, 0.5); return 'ok'; }
      return 'ok';
    }
    if (id === 'aravot') {
      if (ph === 'motza') { D.cut(2); return 'ok'; }
      if (ph === 'gate') { let g = 0; while (D.phase === 'gate' && g++ < 5000) D.carry(1, D.p > 0.4 && D.p < 0.8 ? 1 : 0, 0.05); return 'ok'; }
      if (ph === 'stand') { D.release((Math.hypot(3, 9) + 0.1) / D.L, 3); return 'ok'; }
      if (ph === 'settle') return 'ok';
      if (ph === 'hakafa') { for (let i = 0; i < 40 && D.phase === 'hakafa'; i++) D.walkRound(1, 0.1); return 'ok'; }
      if (ph === 'chibut') { D.beatOne(); return 'ok'; }
      return 'ok';
    }
    /* ── shana ── */
    if (id === 'shoeva') {
      if (ph === 'climb') { for (let i = 0; i < 20; i++) D.time(0.05, { hold: true }); D.step(D.last === 'L' ? 'R' : 'L'); return 'ok'; }
      if (ph === 'pour') { D.pour(true); const B = [0, 0.8, 0.86, 0.92][D.lv || 1] || 0.92; let g = 0; while (D.cup < B + 0.02 && g++ < 1000) D.time(0.02); D.lift(); return 'ok'; }
      if (ph === 'wick') { const W = [null, [0.3, 0.8], [0.4, 0.7], [0.47, 0.63]][D.lv || 1] || [0.47, 0.63]; D.tear((W[0] + W[1]) / 2); return 'ok'; }
      if (ph === 'light') { D.light(); return 'ok'; }
      if (ph === 'juggle') {
        if (S.jug) { D.enough(); return 'ok'; }
        S.jug = 1; while (D.floor > 0) D.pickup();
        const want = Math.min(D.cap || 3, 4); let g = 0;
        while (!D.done && g++ < 20000) {
          if (D.best >= D.torches && D.torches < want) D.more();
          if (D.best >= want) break;
          const h = D.hands.L >= D.hands.R ? 'L' : 'R';
          if (D.hands[h] > 0 && !D.air.some((q) => q.t < 0.18)) D.toss(h, 0.2 + 0.8 * (D.torches - 2) / 6, h === 'L' ? 'R' : 'L');
          D.time(0.02, { L: true, R: true });
        }
        return 'ok';
      }
      return 'ok';
    }
    if (id === 'parim') {
      if (ph === 'pais') { D.finger(); return 'ok'; }
      if (ph === 'one') { D.offer(); return 'ok'; }
      if (ph === 'flag') { D.flag(D.bullDay || 0); return 'ok'; }
      if (ph === 'pair') { D.pick2(D.pair.length ? 23 : 22); return 'ok'; }
      if (ph === 'start') { D.begin(D.plan.s0); return 'ok'; }
      if (ph === 'sow') { for (let i = 0; i < 6 && D.phase === 'sow'; i++) D.sow(); return 'ok'; }
      if (ph === 'lambs') { const k = D.plan.give[D.plan.rem[D.ri]].lamb; while (D.on[D.ri] < k) if (D.lamb() !== 'ok') break; D.next(); return 'ok'; }
      return 'ok';
    }
    if (id === 'pesach2') {
      if (ph === 'gate') { if (S.looked !== D.gi) { S.looked = D.gi; D.look(); return 'ok'; } D.judge(D.who().v); return 'ok'; }
      if (ph === 'houses') { const s = D.spots.find((x) => x.kind === 'diff' && !x.found); D.spot(s.id); return 'ok'; }
      if (ph === 'kat') { D.pass(); return 'ok'; }
      return 'ok';
    }
    if (id === 'kupot') {
      const SUS = { sandal: 'floor', shoe: 'floor', tefillin: 'niche', amulet: 'niche', hem: 'peg' };
      if (ph === 'karoz') { D.send(D.roads.find((r) => !D.sent.includes(r))); return 'ok'; }
      if (ph === 'table') { let g = 0; while (D.weight() < 12 && D.purse.dinar > 0 && D.weight() + 6 <= 12 && g++ < 20) D.put('dinar'); while (D.weight() < 12 && g++ < 40) D.put('maah'); D.seal(); return 'ok'; }
      if (ph === 'strip') { const x = D.body.find((q) => SUS[q]); if (x) D.strip(x, SUS[x]); return 'ok'; }
      if (ph === 'ask') { if (!D.asked) D.ask(); for (let i = 0; i < 10 && D.phase === 'ask'; i++) D.time(0.25); return 'ok'; }
      if (ph === 'rsg') { if (!D.rsg) D.rsgThrow(); const dt = 1.3 * 0.7 - D.rsg.t; if (dt > 0) D.time(dt); D.push(); return 'ok'; }
      if (ph === 'pick') { D.pick(D.order[D.ki]); return 'ok'; }
      if (ph === 'fill') { if (D.lvl < 0.9) { D.pour(0.5); D.pour(0.49); return 'ok'; } if (D.ki < 2) D.cover(); else D.leave(); return 'ok'; }
      return 'ok';
    }
    if (id === 'hakhel') {
      if (ph === 'bima') { const bi = D.beams.findIndex((b) => !b.used); const b = D.beams[bi]; const si = D.slots.findIndex((s) => s.beam == null && s.s.join() === b.s.join()); D.fit(bi, si); return 'ok'; }
      if (ph === 'gather') { const used = {}; D.groups.forEach((g, gi) => { for (const p of g.via) for (let w = 1; w <= D.waves; w++) if (!used[p + w] && !g.p) { used[p + w] = 1; D.route(gi, p, w); } }); D.go(); return 'ok'; }
      if (ph === 'handoff') { const CH = ['chazan', 'rosh', 'segan', 'kg', 'king']; S.hk = (S.hk || 0) + 1; D.give(CH[S.hk], true); return 'ok'; }
      if (ph === 'read') { D.next(); return 'ok'; }
      return 'ok';
    }
  } catch (e) { return 'err ' + e.message; }
  return 'nostep ' + id + ' ' + ph;
};
