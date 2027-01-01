// Measure every visible skinned figure's standing height (amot) in each row of items.json; write JSON + labelled still per row.
// usage: node measure.cjs <outDir> [rowIdFilter...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const items = JSON.parse(fs.readFileSync('/home/user/mikdash/docs/bdika-klalit/items.json', 'utf8'));
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const want = process.argv.slice(3);
const BASE = process.env.BASE || 'http://localhost:8168/play.html';
const rows = [];
for (const s of items) for (const r of s.rows) {
  if (want.length && !want.some((w) => r.id === w || r.id.startsWith(w + ':') || s.id === w)) continue;
  rows.push({ sec: s.id, secT: s.title, id: r.id, n: r.n, hash: r.l[0][1] });
}
const MEASURE = (doInv) => {
  const T = window.__T; if (!T || !T.scene) return { err: 'no scene' };
  const sc = T.scene, cam = T.camera; sc.updateMatrixWorld(true);
  const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const models = new Map();
  sc.traverse((n) => {
    if (!n.isSkinnedMesh || !vis(n) || !n.geometry) return; if (n.skeleton && n.skeleton.bones[0] && n.skeleton.bones[0].name === 'hero-root') return;
    // the model = nearest ancestor that holds the bones' root
    let m = n.parent; const bone0 = n.skeleton && n.skeleton.bones[0];
    for (let q = bone0; q; q = q.parent) { if (!q.isBone) { m = q; break; } }
    if (!models.has(m)) models.set(m, []); models.get(m).push(n);
  });
  const V = T.Vector3, res = [];
  for (const [m, meshes] of models) {
    let minY = 1e9, maxY = -1e9, cx = 0, cz = 0, k = 0;
    for (const n of meshes) {
      n.computeBoundingBox(); const b = n.boundingBox;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
        const v = new V(x, y, z).applyMatrix4(n.matrixWorld); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y); cx += v.x; cz += v.z; k++; }
    }
    cx /= k; cz /= k;
    const sk = meshes[0].skeleton, bn = {}; for (const b of sk.bones) bn[b.name.replace('mixamorig', '')] = b;
    const chainNames = ['LeftToeBase', 'LeftFoot', 'LeftLeg', 'LeftUpLeg', 'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'];
    let L = 0, prev = null; for (const c of chainNames) { const b = bn[c]; if (!b) { L = 0; break; } const w = new V(); b.getWorldPosition(w); if (prev) L += w.distanceTo(prev); prev = w; }
    const names = []; for (let q = m; q && names.length < 6; q = q.parent) if (q.name) names.push(q.name);
    const p = new V(cx, maxY, cz).project(cam), f = new V(cx, minY, cz).project(cam);
    const onScreen = p.z < 1 && Math.abs(f.x) < 1.05 && Math.abs(f.y) < 1.1;
    const dist = cam.position.distanceTo(new V(cx, (minY + maxY) / 2, cz));
    res.push({ h: +(maxY - minY).toFixed(2), L: +L.toFixed(3), id: (names.find((x) => /^dmut:/.test(x)) || '').slice(5) || (names.some((x) => /hero/.test(x)) ? 'HERO' : ''), x: +cx.toFixed(1), y: +minY.toFixed(1), z: +cz.toFixed(1), names, hero: names.some((s) => /hero/.test(s)), sx: (p.x + 1) / 2, sy: (1 - p.y) / 2, fy: (1 - f.y) / 2, onScreen, dist: +dist.toFixed(0) });
  }
  // inventory of what the screen shows outside the Meshy figures: a grid of rays, the hit object's named chain
  const rc = new T.Raycaster(), seen = {};
  if (doInv) for (let gx = 0; gx < 16; gx++) for (let gy = 0; gy < 9; gy++) {
    rc.setFromCamera({ x: (gx + 0.5) / 8 - 1, y: 1 - (gy + 0.5) / 4.5 }, cam);
    let hits = []; try { hits = rc.intersectObjects(sc.children, true); } catch (e) { continue; }
    const h = hits.find((x) => vis(x.object) && x.object.material && !(Array.isArray(x.object.material)) && x.object.material.visible !== false && (x.object.material.opacity == null || x.object.material.opacity > 0.05)); if (!h) continue;
    const nm = []; let dm = false; for (let q = h.object; q; q = q.parent) { if (q.name) nm.push(q.name); if (/^dmut:|hero-dmut/.test(q.name || '')) dm = true; }
    if (dm || h.object.isSkinnedMesh) continue;
    const key = nm.slice(0, 4).join('<'); seen[key] = (seen[key] || 0) + 1;
  }
  return { figs: res, inv: seen };
};
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const all = fs.existsSync(path.join(out, 'all' + (process.env.PART ? '-' + process.env.PART.replace('/', 'of') : '') + '.json')) ? JSON.parse(fs.readFileSync(path.join(out, 'all' + (process.env.PART ? '-' + process.env.PART.replace('/', 'of') : '') + '.json'))) : {};
  const [pi, pn] = (process.env.PART || '0/1').split('/').map(Number);
  for (const [ri, r] of rows.entries()) {
    if (ri % pn !== pi) continue;
    if (all[r.id] && !process.env.FORCE) continue;
    const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
    const page = await ctx.newPage(); const t0 = Date.now(); let rec = { ...r, shots: [] };
    try {
      await page.goto(BASE + r.hash, { timeout: 120000 });
      await page.waitForFunction(() => window.__T && window.__T.booted !== false && window.__T.scene, null, { timeout: 120000 }).catch(() => {});
      const best = new Map(); const tR = Date.now(); let actSeen = 0; rec.ready = 'timeout';
      const stage = /#stage=/.test(r.hash);
      while (Date.now() - tR < 35000) {
        const q = await page.evaluate(() => { const T = window.__T; if (!T || !T.game) return {}; const H = T.game.h109; if (!H) return { h109: false }; const s = H.state(); return { h109: true, phase: s.phase, act: !!s.act, landed: s.act ? s.act.landed : null, at: s.act ? +s.act.t || 0 : 0 }; }).catch(() => ({}));
        const m = await page.evaluate(() => { const m = document.querySelector('.gm-modal.on'); if (!m) return null; const b = m.querySelector('button'); const r = b && b.getBoundingClientRect(); return r && r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; }).catch(() => null);
        if (m) { await page.mouse.click(m.x, m.y); await page.waitForTimeout(600); continue; }
        if (q.h109 && !stage && q.phase === 'act' && q.act) { if (q.landed === true) { rec.ready = 'landed'; break; } actSeen = actSeen || Date.now(); if (q.landed == null && (q.at > 2 || Date.now() - actSeen > 3000)) { rec.ready = 'act'; break; } if (Date.now() - actSeen > 15000) { rec.ready = 'act-15s'; break; } }
        if (q.h109 && stage && Date.now() - tR > 8000 && (q.phase === 'walk' || q.phase === 'act')) { rec.ready = 'stage.' + q.phase; break; }
        if (q.h109 === false && Date.now() - tR > 15000) { rec.ready = 'no-h109'; break; }
        await page.waitForTimeout(400);
      }
      for (const [wi, wait] of [1500, 3500, 3500].entries()) {
        await page.waitForTimeout(wait);
        const m = await page.evaluate(MEASURE, wi === 2).catch((e) => ({ err: String(e) }));
        if (m.err) { rec.err = m.err; continue; }
        for (const f of m.figs) { if (f.h < 0.5) continue; const key = Math.round(f.x) + ',' + Math.round(f.z) + ',' + f.names[0]; const o = best.get(key); if (!o || f.h > o.h) best.set(key, f); }
        rec.last = m.figs; rec.inv = m.inv;
      }
      rec.figs = [...best.values()];
      // labelled still of the last moment
      const figs = (rec.last || []).filter((f) => f.onScreen);
      const K = process.env.KMAP ? JSON.parse(fs.readFileSync(process.env.KMAP, 'utf8')) : {};
      for (const f of figs) f.est = f.L && K[f.id] ? f.L * K[f.id] : f.h;
      await page.evaluate((figs) => {
        const d = document.createElement('div'); d.id = '__gova'; d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:999999;font:bold 14px sans-serif';
        for (const f of figs.filter((f) => f.dist < 90).slice(0, 40)) {
          const e = document.createElement('div'); e.textContent = (f.hero ? '★ ' : '') + f.est.toFixed(2);
          e.style.cssText = `position:absolute;left:${f.sx * 100}%;top:${f.sy * 100}%;transform:translate(-50%,-120%);background:${f.hero ? '#B8860B' : 'rgba(20,20,20,.75)'};color:#fff;padding:1px 5px;border-radius:4px;direction:ltr`;
          d.appendChild(e); }
        document.body.appendChild(d);
      }, figs).catch(() => {});
      const file = r.id.replace(/[:=#]/g, '_') + '.jpg';
      await page.screenshot({ path: path.join(out, file), type: 'jpeg', quality: 70 });
      rec.shot = file;
    } catch (e) { rec.err = String(e).slice(0, 300); }
    rec.ms = Date.now() - t0;
    all[r.id] = rec; fs.writeFileSync(path.join(out, 'all' + (process.env.PART ? '-' + process.env.PART.replace('/', 'of') : '') + '.json'), JSON.stringify(all, null, 1));
    const hs = (rec.figs || []).map((f) => (f.hero ? '★' : '') + f.h).join(' ');
    console.log(r.id, rec.err || '', '|', hs, '|', Math.round(rec.ms / 1000) + 's');
    await ctx.close();
  }
  await browser.close();
})();
