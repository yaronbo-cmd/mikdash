// probe157 (build 157): Phase B wave 1, one shift. Run:
//   node tools/probe138.cjs dist/temple3d.html OUT '#shift157' tools/p157-shift.cjs
// the opening in בית המוקד (the wicket tap), the role card, then each station: its first frames (screenshot), the act ended with 3★,
// the summary's "next", the helper clips, the finale; twice (learning shift 1 and 2).
module.exports = async ({ pg, st, shot: shot0, log, errs }) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = (n) => Promise.race([shot0(n), wait(30000)]);
  for (let i = 0; i < 90; i++) { const ok = await pg.evaluate(() => !!(window.__B157 && window.__T.game.h109 && window.__T.game.h109.site === 'mishmar')); if (ok) break; await wait(1000); }
  log('dir', JSON.stringify(await st()).slice(0, 200));
  const D = (f) => Promise.race([pg.evaluate(f), new Promise((r) => setTimeout(() => r({ __to: 1 }), 20000))]);
  const seen = new Set(); let shots = 0;
  for (let i = 0; i < 260; i++) {
    const s = await D(() => { const H = window.__T.game.h109; const q = (x) => document.querySelector(x); return { ph: H && H.phase(), site: H && H.site, m: H && H.state().mission, card: !!q('.h157-card'), wick: !!q('.h157-wicket'), sum: !!q('.b41-sum, .b41-dlg, .b41-cer'), line: (q('.h109-line') || {}).textContent || '', act: H && H.act && H.act() && H.act().dbg ? H.act().dbg() : null, sh: H && H.M && H.M.st.shift ? { role: H.M.st.shift.role, i: H.M.st.shift.i, seq: H.M.st.shift.seq } : null, learned: H && H.M ? H.M.st.learned : null }; });
    if (s && s.__to) { log('evaluate timeout', i); continue; }
    if (i % 6 === 0) log('s', JSON.stringify(s).slice(0, 300));
    if (s.wick) { if (!seen.has('wick' + s.learned)) { seen.add('wick' + s.learned); await shot('moked-wicket'); } await D(() => { const w = { x: -157.5, z: -67.5 }; const H = window.__T.game.h109; const q = H.X.view.project(w.x, 19, w.z); const c = document.querySelector('.h157-wicket'); c.dispatchEvent(new PointerEvent('pointerdown', { clientX: q.x, clientY: q.y, bubbles: true })); }); await wait(1500); continue; }
    if (s.card) { await shot('card'); await D(() => { const b = [...document.querySelectorAll('.h157-card button')].find((x) => !x.disabled); b && b.click(); }); await wait(1200); continue; }
    if (s.sum) { await D(() => { const q = (x) => document.querySelector(x); const b = q('.b41-sum [data-a="next"]') || q('.b41-dlg [data-a="pick"]') || q('.b41-cer [data-a="skip"]') || q('.b41-sum [data-a="home"]'); b && b.click(); }); await wait(1500); continue; }
    if (s.ph === 'walk' && s.m) { await D(() => window.__T.game.h109.goTo()); await wait(2500); continue; }
    if (s.ph === 'act' && s.act) {
      const key = s.act.id || s.m; if (!seen.has(key + s.learned)) { seen.add(key + s.learned); await wait(1800); await shot('act-' + key); shots++; log('act', key, JSON.stringify(s.act).slice(0, 400)); }
      await D(() => window.__T.game.h109._end({ stars: 3, q: 1, perfect: false }));
      await wait(2500); continue;
    }
    if (s.ph === 'off' || s.ph === 'end') { if (!seen.has('fin' + s.learned)) { seen.add('fin' + s.learned); await wait(3000); await shot('finale'); } }
    if ((s.learned | 0) >= 2 && seen.has('fin2')) break;
    await wait(1500);
  }
  log('done shots', shots, 'G.h157', JSON.stringify(await D(() => window.__T.game.state.h157 && { learned: window.__T.game.state.h157.learned, shifts: window.__T.game.state.h157.shifts, lv: window.__T.game.state.h157.lv })));
};
