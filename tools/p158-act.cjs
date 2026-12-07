// probe158 (build 158): one wave-2 page (#b158=<kind><lv>): the act's first frames, then its phases driven through act.bot(), a
// screenshot at each new phase, and the act's own end. Run: node tools/probe138.cjs dist/temple3d.html OUT '#b158=payis2' tools/p158-act.cjs
const RAY = () => {
  const T = window.__T, cam = T.camera, sc = T.scene, out = { cam: [cam.position.x, cam.position.y, cam.position.z].map(Math.round) }, rc = new T.Raycaster(), hits = [];
  for (const [x, y] of [[0, 0], [0, -0.4], [0.3, 0.2]]) { rc.setFromCamera({ x, y }, cam); hits.push(rc.intersectObjects(sc.children, true).filter((q) => q.object.visible).slice(0, 3).map((q) => { let n = q.object, p = []; while (n && p.length < 6) { p.push(n.name || n.type); n = n.parent; } return [Math.round(q.distance), q.point.toArray().map(Math.round).join(','), p.join('<')]; })); }
  out.hits = hits; return out;
};
module.exports = async ({ pg, shot: shot0, log, errs }) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = (n) => Promise.race([shot0(n), wait(30000)]);
  const D = (f, a) => Promise.race([pg.evaluate(f, a), new Promise((r) => setTimeout(() => r({ __to: 1 }), 20000))]);
  for (let i = 0; i < 120; i++) { const ok = await D(() => !!((window.__B158 || window.__B157) && window.__T.game.h109 && window.__T.game.h109.site === 'mishmar')); if (ok === true) break; await wait(1000); }
  const seen = new Set(); let lastPh = '';
  for (let i = 0; i < 200; i++) {
    const s = await D(() => { const H = window.__T.game.h109; const q = (x) => document.querySelector(x); return { ph: H && H.phase(), m: H && H.state().mission, card: !!q('.h158-card'), sum: !!q('.b41-sum, .b41-dlg, .b41-cer'), line: (q('.h109-line') || {}).textContent || '', act: H && H.act && H.act() && H.act().dbg ? H.act().dbg() : null }; });
    if (s && s.__to) { log('timeout', i); continue; }
    if (i % 5 === 0) log('s', JSON.stringify(s).slice(0, 260));
    if (s.card) { await shot('card'); await D(() => { const b = [...document.querySelectorAll('.h158-card button')].find((x) => !x.disabled); b && b.click(); }); await wait(1200); continue; }
    if (s.sum) { log('summary'); await shot('summary'); break; }
    if (s.ph === 'walk' && s.m) { await D(() => window.__T.game.h109.goTo()); await wait(2500); continue; }
    if (s.ph === 'act' && s.act) {
      const ph = s.act.phase || 'act';
      if (ph !== lastPh) { lastPh = ph; await wait(1600); await shot('act-' + (s.act.id || s.m) + '-' + ph); log('act', JSON.stringify(s.act).slice(0, 400)); if (process.env.RAY) log('ray', JSON.stringify(await D(RAY)).slice(0, 1800)); }
      const r = await D(() => { try { const a = window.__T.game.h109.act(); const b = a.bot && a.bot(); return window.__P158STEP ? window.__P158STEP(a, b) : 'nostep'; } catch (e) { return 'err ' + e.message; } });
      if (r === 'end' || r === 'nostep') { await wait(1500); await shot('act-end'); await D(() => window.__T.game.h109._end({ stars: 3, q: 1, perfect: false })); await wait(2500); break; }
      await wait(900); continue;
    }
    if (s.ph === 'off' || s.ph === 'end') break;
    await wait(1500);
  }
  log('errs', errs.filter((e) => !/toNonIndexed|GPU stall|WebGL|GL_/.test(e)).slice(0, 12).join(' | '));
};
