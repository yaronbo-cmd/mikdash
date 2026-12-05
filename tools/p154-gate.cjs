// probe154 gate (build 154): stage 3's stone works take stone from the hill's store; an empty store → "חסרה אבן" → the quarry by hand
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=3' tools/p154-gate.cjs
module.exports = async ({ pg, shot, log, wait, errs, unmodal }) => {
  const H = (f, a) => pg.evaluate(f, a);
  for (let i = 0; i < 40; i++) { await unmodal(); const r = await H(() => { const D = window.__T.game.h109; return D && window.__N154 && D.phase() === 'walk' && D.openList().length ? D.openList().map((q) => q.k).join('/') : ''; }); if (r) { log('open list', r); break; } await wait(2000); }
  await H(() => { const N = window.__N154.n150(); window.__N154.W.opening(); N.n.store.even.have = 0; });
  log('stones', await H(() => window.__N154.stones()));
  const kinds = await H(() => window.__T.game.h109.openList().map((q) => q.k));
  const stoneK = kinds.find((k) => k === 'maalot' || k === 'ot') || 'gvul';
  log('stone kind open', stoneK || 'none');
  if (!stoneK) { await H(() => window.__T.game.h109.M.st && 0); }
  await wait(3500); log('need hint', JSON.stringify(await H(() => window.__N154.needNow())), await H(() => { const d = document.querySelector('.n154-need'); return d && d.style.display !== 'none' ? d.innerText.replace(/\s+/g, ' ') : 'hidden'; })); await shot('need-hint');
  await H((k) => window.__T.game.h109.goKind(k), stoneK || kinds[0]);
  for (let i = 0; i < 20; i++) { const on = await H(() => !!document.querySelector('.n150-why')); if (on) break; await wait(1500); }
  await shot('gate-card');
  log('gate card', await H(() => { const d = document.querySelector('.n150-why'); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 300) : 'none'; }), 'act?', await H(() => !!window.__T.game.h109.act()));
  await H(() => { const b = document.querySelector('.n150-why [data-g="q"]'); b && b.click(); });
  for (let i = 0; i < 40; i++) { await unmodal(); const r = await H(() => { const D = window.__T.game.h109; if (!D) return ''; if (D.act()) return D.site + ':' + (D.X.mission && D.X.mission.k); if (D.phase() === 'walk') { try { D.goTo(); } catch (e) { /* */ } } return ''; }); if (r) { log('visit act', r); break; } await wait(2000); }
  await wait(1500); await shot('quarry-act');
  H(() => window.__T.game.h109._end({ stars: 3, q: 1 }));
  for (let i = 0; i < 40; i++) { await H(() => { const q = (s) => document.querySelector(s); const b = q('[data-a="pick"]') || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="next"]'); if (b) b.click(); }); const site = await H(() => window.__T.game.h109 && window.__T.game.h109.site); if (site === 'sorag') break; await wait(1500); }
  await wait(3000);
  log('back at', await H(() => window.__T.game.h109.site), 'stones', await H(() => window.__N154.stones()), 'quarried', await H(() => window.__N154.W.n.quarried));
  await shot('back-with-stones');
  log('status', JSON.stringify(await H(() => window.__N154.W.status())), 'n150 same?', await H(() => !!globalThis.__N150 && globalThis.__N150.model === window.__N154.n150()), 'gate direct', JSON.stringify(await H(() => window.__N154_GATE({ id: 'gvul1', k: 'gvul' }, { key: 'h145' }))));
  log('backTo after return', await H(() => window.__N154.backTo()), 'chip', await H(() => { const c = [...document.querySelectorAll('.n150-m')].pop(); return c ? c.innerText.replace(/\s+/g, ' ') : 'none'; }));
  if (stoneK) {
    for (let i = 0; i < 8; i++) { const a = await H(() => !!window.__T.game.h109.act() || window.__T.game.h109.phase()); log('auto back', a); if (a === true) break; await wait(1500); }
    for (let i = 0; i < 25; i++) { const a = await H(() => !!window.__T.game.h109.act()); if (a) break; await wait(1500); }
    log('stone act on', await H(() => !!window.__T.game.h109.act()), 'held', JSON.stringify(await H(() => window.__N154.W.n.held)));
    H(() => window.__T.game.h109._end({ stars: 2, q: 0.6 })); await wait(6000);
    log('stones after the stone work', await H(() => window.__N154.stones()));
  }
  log('errs', JSON.stringify(errs.filter((e) => !/GPU stall|toNonIndexed|hero.act/.test(e)).slice(0, 12)));
};
