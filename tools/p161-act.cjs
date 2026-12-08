// probe161 (build 161): one wave-5 page (#b161=<kind><lv>): the act's first frames, then its phases driven through act.bot(), a
// screenshot at each new phase, and the act's own end. Run: node tools/probe138.cjs dist/temple3d.html OUT '#b161=gazit2' tools/p161-act.cjs
const RAY = () => {
  const T = window.__T, cam = T.camera, sc = T.scene, out = { cam: [cam.position.x, cam.position.y, cam.position.z].map(Math.round) }, rc = new T.Raycaster(), hits = [];
  for (const [x, y] of (window.__RAYPTS || [[0, 0], [0, -0.4], [0.3, 0.2]])) { rc.setFromCamera({ x, y }, cam); hits.push(rc.intersectObjects(sc.children, true).filter((q) => q.object.visible).slice(0, 3).map((q) => { let n = q.object, p = []; while (n && p.length < 6) { p.push(n.name || n.type); n = n.parent; } return [Math.round(q.distance), q.point.toArray().map(Math.round).join(','), p.join('<')]; })); }
  out.hits = hits; return out;
};
module.exports = async ({ pg, shot: shot0, log, errs }) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = (n) => Promise.race([shot0(n), wait(30000)]);
  const D = (f, a) => Promise.race([pg.evaluate(f, a), new Promise((r) => setTimeout(() => r({ __to: 1 }), 20000))]);
  for (let i = 0; i < 120; i++) { const ok = await D(() => !!((window.__B161 || window.__B160) && window.__T.game.h109 && window.__T.game.h109.site === 'mishmar')); if (ok === true) break; await wait(1000); }
  const seen = new Set(); let lastPh = '', acted = false;
  for (let i = 0; i < 200; i++) {
    const s = await D(() => { const H = window.__T.game.h109; const q = (x) => document.querySelector(x); return { ph: H && H.phase(), m: H && H.state().mission, card: !!q('.h160-card'), sum: !!q('.b41-sum, .b41-dlg, .b41-cer'), line: (q('.h109-line') || {}).textContent || '', act: H && H.act && H.act() && H.act().dbg ? H.act().dbg() : null }; });
    if (s && s.__to) { log('timeout', i); continue; }
    if (i % 5 === 0) log('s', JSON.stringify(s).slice(0, 260));
    if (s.card) { await shot('card'); await D(() => { const b = [...document.querySelectorAll('.h160-card button')].find((x) => !x.disabled); b && b.click(); }); await wait(1200); continue; }
    if (s.sum) { log('summary'); await shot('summary'); break; }
    if (s.ph === 'walk' && s.m && process.env.NAV && i % 3 === 0) log('nav', JSON.stringify(await D(() => { const S0 = window.__T.stages; let h = null; try { h = S0.heroXYZ ? S0.heroXYZ() : null; } catch (e) { h = String(e); } return { h, nav: S0.navLog ? S0.navLog().slice(-6) : null }; })).slice(0, 900));
    if (s.ph === 'walk' && s.m) { await D(() => window.__T.game.h109.goTo()); await wait(2500); continue; }
    if (acted && s.ph !== 'act') { log('act over'); await shot('after'); break; }   // (build 161: the page's own act is done; the rest of the shift is other waves')
    if (s.ph === 'act' && s.act) {
      acted = true;
      const ph = s.act.phase || 'act';
      if (ph !== lastPh) { lastPh = ph; await wait(1600); await shot('act-' + (s.act.id || s.m) + '-' + ph); log('act', JSON.stringify(s.act).slice(0, 400)); if (process.env.LIST) log('list', JSON.stringify(await D((nm) => { const o = window.__T.scene.getObjectByName(nm); if (!o) return 'none'; const out = []; o.traverse((c) => { if (out.length < 60 && c !== o && c.parent === o) out.push((c.name || c.type) + (c.visible ? '' : '(h)') + ':' + c.position.toArray().map(Math.round).join(',')); }); return out; }, process.env.LIST)).slice(0, 2500)); if (process.env.FIND) log('find', JSON.stringify(await D((r) => { const [x0, x1, z0, z1, y0, y1] = r.split(',').map(Number), V = window.__T.Vector3, v = new V(), out = {}; window.__T.scene.traverseVisible((c) => { if (c.isInstancedMesh) { const m = new c.matrixWorld.constructor(), w = new V(); let hit = 0; for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, m); m.premultiply(c.matrixWorld); w.setFromMatrixPosition(m); const sc = m.elements[0] * m.elements[0] + m.elements[1] * m.elements[1] + m.elements[2] * m.elements[2]; if (sc > 1e-6 && w.x > x0 && w.x < x1 && w.z > z0 && w.z < z1 && w.y > y0 && w.y < y1) hit++; } if (hit) { let n = c, p = []; while (n && p.length < 5) { p.push(n.name || n.type); n = n.parent; } out['INST ' + p.join('<') + ' n' + c.count + ' ' + c.geometry.type + ' ' + (c.material.color ? c.material.color.getHexString() : '') + ' ' + (c.userData && Object.keys(c.userData).join('.'))] = hit; } return; } if (!c.isMesh && !c.isSprite && !c.isPoints) return; c.getWorldPosition(v); if (v.x < x0 || v.x > x1 || v.z < z0 || v.z > z1 || v.y < y0 || v.y > y1) return; let n = c, p = []; while (n && p.length < 7) { p.push(n.name || n.type); n = n.parent; } const k = p.slice(1).join('<'); out[k] = (out[k] || 0) + 1; }); return out; }, process.env.FIND)).slice(0, 3000)); if (process.env.RAY) log('ray', JSON.stringify(await D(RAY)).slice(0, 1800)); }
      const r = await D(() => { try { const a = window.__T.game.h109.act(); const b = a.bot && a.bot(); return window.__P161STEP ? window.__P161STEP(a, b) : 'nostep'; } catch (e) { return 'err ' + e.message; } });
      if (r === 'end' || r === 'nostep') { await wait(1500); await shot('act-end'); await D(() => window.__T.game.h109._end({ stars: 3, q: 1, perfect: false })); await wait(2500); break; }
      await wait(900); continue;
    }
    if (s.ph === 'off' || s.ph === 'end') break;
    await wait(1500);
  }
  log('errs', errs.filter((e) => !/toNonIndexed|GPU stall|WebGL|GL_/.test(e)).slice(0, 12).join(' | '));
};
