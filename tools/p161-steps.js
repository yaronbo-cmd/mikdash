// probe161 steps (build 161): INIT code for tools/p161-act.cjs — window.__P161STEP(act) drives the act's own model one chunk at a
// time (the same moves as test/b161-model.test.mjs), so every phase's frame and draw run in the page and get a screenshot.
// Run: INIT="$(cat tools/p161-steps.js)" node tools/probe138.cjs dist/temple3d.html OUT '#b161=gazit2' tools/p161-act.cjs
window.__P161STEP = function (a) {
  const A = a.probe(), D = A.model, id = String(a.dbg().id || '').replace(/\d$/, '');
  if (!D) return 'nomodel';
  if (A.finished) return 'end';
  if (D.done) return 'wait';
  const n = (window.__P161N = (window.__P161N || 0) + 1);
  if (n > 90) return 'end';
  const fits = (q, p) => { if (q.t === 'belt' || q.t === 'belt2') return p.belt === q.v; if (q.t === 'did') return p.did === q.v; if (q.t === 'not') return p.house !== q.v; if (q.t === 'side') return p.side === 'n'; if (q.t === 'mishmar') return p.mishmar === 'out'; return false; };
  try {
    if (id === 'gazit') {
      if (D.phase === 'read') { D.skipRead(); return 'ok'; }
      if (D.phase === 'filter') { const q = D.clue(), p = D.left().find((x) => fits(q, x)); if (p) D.touch(p.i); return 'ok'; }
      if (D.phase === 'lot') { D.lot(D.lotTarget()); return 'ok'; }
      if (D.phase === 'fourth') { D.fourthLot(D.fourthTarget()); return 'ok'; }
      return 'ok';
    }
    if (id === 'tzvira') {
      if (D.phase === 'pour') { D.pourAt(2, 2); return 'ok'; }
      for (let j = 0; j < D.lumps.length; j++) if (D.lumps[j].hp > 0) { D.tapLump(j); return 'ok'; }
      const N = 6; for (let r = 0; r < 6; r++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (x < N - 1) { D.rake(x, y, 1, 0); D.rake(x + 1, y, -1, 0); } if (y < N - 1) { D.rake(x, y, 0, 1); D.rake(x, y + 1, 0, -1); } }
      if (D.lv === 3) for (const i of D.band()) D.heat[i] = 1;
      if (D.dev() < 0.1 || n > 30) D.bow();
      return 'ok';
    }
    if (id === 'haktara') {
      if (D.phase === 'spoon') { for (let i = 0; i < 12; i++) D.spoon(0.6, 0.2, 0.05); return 'ok'; }
      if (D.phase === 'withdraw' || D.phase === 'wait') return 'ok';   // (the act's own frame withdraws the priests and says "הקטר")
      if (D.phase === 'pour') { for (let i = 0; i < 12 && !D.done; i++) { D.setPos(Math.max(0, D.pos - 0.008)); D.pour(0.5, 0.05); } return 'ok'; }
      return 'ok';
    }
    if (id === 'birkat') {
      if (D.phase === 'vessels') { const v = D.vs.find((x) => D.given[x] == null); D.give(v, D.owner[v]); return 'ok'; }
      if (D.phase === 'stand') { const h = D.hide.find((q) => !q.fixed); D.step(h.who); return 'ok'; }
      if (D.phase === 'bless') { D.hold(true, 1.1); return 'ok'; }
      return 'ok';
    }
    if (id === 'menorah') {
      for (let i = 0; i < 40 && !D.done; i++) { if (!D.burning) D.relight(); const w = D.wind(); D.step(0.05, 0.05, Math.sign(D.lean || w)); D.walk(0.02); if (D.phase === 'light') D.touch(0.05); }
      return 'ok';
    }
    if (id === 'nazir') {
      const SH = { kivsa: 'chatat', keves: 'olah', ayil: 'shelamim', sal: 'sal' };
      if (D.phase === 'sort') { const j = D.items.findIndex((it, k) => !D.placed.includes(k)); const it = D.items[j]; if (D.wrongSet() && it === 'keves' && D.placed.some((q) => D.items[q] === 'keves')) D.sort(j, 'back'); else D.sort(j, SH[it]); return 'ok'; }
      if (D.phase === 'confirm') { D.confirm(D.confNow()[1] === 'up' ? 'up' : D.confNow()[1]); return 'ok'; }
      if (D.phase === 'shave') { const z = ['long', 'right', 'left', 'back'].find((q) => !D.zones[q]); D.pass(z, 0.9); return 'ok'; }
      if (D.phase === 'fire') { D.hairTo('fire'); return 'ok'; }
      if (D.phase === 'wave') { D.wave(['out', 'in', 'up', 'down'][D.waves.length]); return 'ok'; }
      return 'ok';
    }
    if (id === 'metzora') {
      if (D.phase === 'id') { D.say(D.rich ? 'rich' : 'poor'); return 'ok'; }
      if (D.phase === 'wave') { D.wave(); return 'ok'; }
      if (D.phase === 'blood' || D.phase === 'oil') { const L = D.phase === 'blood' ? D.blood : D.oil; D.touch(['ear', 'thumb', 'toe'][L.length], 'R'); return 'ok'; }
      if (D.phase === 'sprinkle') { D.dip(); D.sprinkle('west'); return 'ok'; }
      if (D.phase === 'head') { D.headOil(); return 'ok'; }
      return 'ok';
    }
    if (id === 'bechor') {
      if (D.phase === 'id') { D.say(D.now() === 'mum' ? 'out' : D.now()); return 'ok'; }
      if (D.phase === 'blood') { if (D.at === 'se') D.moveTo('w'); else D.give(); return 'ok'; }
      if (D.phase === 'eat') { D.eatBy(D.now() === 'bechor' ? 'kohen' : 'owner'); return 'ok'; }
      return 'ok';
    }
    if (id === 'tzeruf') {
      if (D.phase === 'sort') { const j = D.items.findIndex((x, k) => !D.placed[k] && !D.back.includes(k)); D.sort(j, D.items[j].as || 'back'); return 'ok'; }
      if (D.phase === 'order') { D.next(D.C.order[D.row.length]); return 'ok'; }
      if (D.phase === 'act') { D.act(D.actNow() === 'chatat' ? 'up' : 'down'); return 'ok'; }
      return 'ok';
    }
    if (id === 'parochet') {
      if (D.phase === 'pull') { D.pull(0.2, 1); return 'ok'; }
      if (D.phase === 'twist') { if (D.turns < 4.2) D.twist(1); else D.startWeave(); return 'ok'; }
      if (D.phase === 'weave') { for (let i = 0; i < 4 && !D.done; i++) D.pass(D.want()); return 'ok'; }
      return 'ok';
    }
    if (id === 'karoz') { const g = Object.keys(D.missing)[0]; if (g) { D.fetch(g); return 'ok'; } D.call(D.now()); return 'ok'; }
    if (id === 'drachim') {
      if (D.phase === 'choose') { D.choose(1); return 'ok'; }
      if (D.phase === 'graves') { const i = D.spots.findIndex((s) => !s.seen || (s.g && !s.lime)); if (i < 0) { D.closeGraves(); return 'ok'; } if (!D.spots[i].seen) D.look(i); else D.mark(i); return 'ok'; }
      if (D.phase === 'pit') { if (D.level < 0.04) D.pour(0.12); else if (D.level > 0.05) D.tamp(); else D.cart(); return 'ok'; }
      return 'ok';
    }
    if (id === 'tzon') { for (let i = 0; i < 40 && !D.done; i++) { const z = D.zone(); D.step(0.05, D.caravan === 'crossing' ? 0 : 0.45, z === 'field' ? 1 : 0); } return 'ok'; }
  } catch (e) { return 'err ' + e.message; }
  return 'nostep';
};
