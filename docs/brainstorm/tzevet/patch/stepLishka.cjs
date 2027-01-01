// /tmp/TZ/9/stepLishka.cjs — MANY Phase B stations, each one IN ACTION, in ONE page load (agent 9).
// USE:  cd /home/user/sl && flock /tmp/robot.lock env DAY=1 NOACT=1 LIST="tlaim kelim chotamot" STEP=/tmp/TZ/9/stepLishka.cjs \
//         timeout 300 node play.cjs '#b164=tlaim1' /tmp/TZ/<agent>/<name> pc
//   LIST = station kinds; the first one must be the one in the hash (#b164=<kind>1; for madaf knafayim chelki mafteach maftechot use #b163=<kind>1),
//          the others in ANY order. "tekiot:6" = photograph after 6 steps of the act's own model (default CH=3)
//   LV = level 1..3 (default 1) - ALT=0 = no side cameras - FULL=1 = stills by the robot (whole page with the DOM, 9 s each; default: canvas only, 2-3 s)
//   An item that begins with # opens another page in the same run: LIST="form1 sikra1 #stage=10 malben1 kevesh1" (about 15 s a page)
//   QUICK=1 = only the opening still + the numbers (12-15 s a station)
//   BUD = ms budget (default 238000) - FX=1 = keep the gold spark bursts (hidden by default: in slow robot time they cover the stage)
// STAGES 0-15 too: LIST may hold work ids of ONE stage in its plan's order (e.g. '#stage=9' LIST="form1 fill1 strip1 sikra1"); no model steps there
// FILES: <kind>-0.jpg (the act opens) <kind>-s<n>.jpg (after n steps) <kind>-alt.jpg (free side camera, clear sight) <kind>-wide.jpg (from high, 34 amot) phys.json
//   phys.json: figs = act figures (foot against the floor under it) - world = town figures near (gap, wall hits, clip, item) - float = act meshes hanging over
//   what is below - view = 15 rays from the player's camera: first thing hit - txt = the texts on the page
const fs = require('fs'), path = require('path');
const TOOLS = '/home/user/mikdash/tools', OUT = process.argv[3];
const F = {
  P158: 'payis tapuach maaracha2 barkai evarim shelamim mincha etzim tlaim kelim', P159: 'chavitin dam nituach haalaa nisuch todah asham kinim chotamot malbish avtinas shayara',
  P160: 'shaar zahav nerot machta magrefa chatat yoledet lechem benachiya neilah shichin ama', P161: 'gazit tzvira haktara birkat menorah nazir metzora bechor tzeruf parochet karoz drachim tzon',
  P162: 'tekiot panim musafs chaluka musafrc kitot omer regel sefalim pach masuot regluach', P164: 'shtei bikurim tekiotrh yk aravot shoeva parim pesach2 kupot hakhel', P163: 'madaf knafayim chelki mafteach maftechot',
};
const fnOf = (k) => { for (const f in F) if (F[f].split(' ').includes(k)) return f; return null; };
const PHYS = (fx) => {
  globalThis.__B141_NOSUM = true; window.__FX9 = fx;
  globalThis.__N154_GATE = () => null;   // (agent 3: the hill's store is empty in the free page, so works of stages 3-15 are sent back to the walk; tests only)
  // (agent 1's trick: the world's floor read is a ray through every mesh, seconds per tick; remembered on a half-amah grid)
  try { const O = globalThis.__OLAM; if (O && O.floor && !O.__c9) { O.__c9 = 1; const f0 = O.floor, C = new Map(); window.__F9 = f0; window.__F9clear = () => C.clear(); O.floor = (x, z) => { const k = Math.round(x * 2) * 100000 + Math.round(z * 2); let y = C.get(k); if (y === undefined) { y = f0(x, z); C.set(k, y); } return y; }; } } catch (e) { /* */ }
  window.__PHYS9 = (k) => {
    const T = window.__T, H = T.game.h109, THREE = H.X.THREE, S = T.scene; const out = { k, figs: [], float: [], at: null };
    try { S.updateMatrixWorld(true); } catch (e) { /* */ }
    const a = H.act && H.act(), P = a && a.probe && a.probe(); const G = P && P.G; const st = H.state(); out.at = st.at || null; out.mission = st.mission; out.phase = st.phase;
    const v = new THREE.Vector3(), b = new THREE.Box3(), r = new THREE.Raycaster(); r.far = 60;
    const figs = [], figSet = new Set();
    S.traverseVisible((o) => { if (/^dmut/.test(o.name || '')) { figs.push(o); } });
    for (const f of figs) f.traverse((o) => figSet.add(o));
    const solids = []; S.traverseVisible((o) => { if (o.isMesh && !figSet.has(o) && o.material && !(o.material.transparent && o.material.opacity < 0.2)) solids.push(o); });
    const at = out.at || (() => { const h = H.X.hero && H.X.hero.pos; return h ? { x: h.x, y: h.y || 0, z: h.z } : { x: 0, y: 0, z: 0 }; })();
    const cast = (x, y, z, skip) => { r.set(new THREE.Vector3(x, y, z), new THREE.Vector3(0, -1, 0)); let L = []; try { L = r.intersectObjects(skip ? solids.filter((s) => !skip.has(s)) : solids, false); } catch (e) { return null; } const h = L.find((q) => q.object.visible); return h ? { y: +h.point.y.toFixed(2), n: h.object.name || (h.object.parent && h.object.parent.name) || h.object.geometry.type } : null; };
    for (const f of figs) {
      const L = [], R = [], Hd = []; f.traverse((o) => { const n = o.name || ''; if (/LeftToeBase|LeftFoot$/.test(n)) L.push(o); if (/RightToeBase|RightFoot$/.test(n)) R.push(o); if (/Head$/.test(n)) Hd.push(o); });
      f.getWorldPosition(v); const p = { id: f.name, x: +v.x.toFixed(1), y: +v.y.toFixed(2), z: +v.z.toFixed(1), d: +Math.hypot(v.x - at.x, v.z - at.z).toFixed(1) };
      if (p.d > 45) continue;
      let fy = 1e9; for (const q of [...L, ...R]) { q.getWorldPosition(v); fy = Math.min(fy, v.y); } if (fy < 1e8) p.foot = +fy.toFixed(2); if (Hd[0]) { Hd[0].getWorldPosition(v); p.head = +v.y.toFixed(2); }
      const g = cast(p.x, (p.foot != null ? p.foot : p.y) + 1.6, p.z); if (g) { p.g = g.y; p.on = g.n; p.gap = +(((p.foot != null ? p.foot : p.y)) - g.y).toFixed(2); }
      out.figs.push(p);
    }
    for (let i = 0; i < out.figs.length; i++) for (let j = i + 1; j < out.figs.length; j++) { const A = out.figs[i], B = out.figs[j]; const d = Math.hypot(A.x - B.x, A.z - B.z); if (d < 0.6 && Math.abs(A.y - B.y) < 2) (out.pairs || (out.pairs = [])).push([A.id, B.id, +d.toFixed(2), A.x, A.z]); }
    // the world's own figures (every layer registers in __FIGS): their floor, a wall through them, their clip and tool
    try { const W = []; const dirs = [...Array(8).keys()].map((i) => new THREE.Vector3(Math.sin(i * Math.PI / 4), 0, Math.cos(i * Math.PI / 4))); const r3 = new THREE.Raycaster(); r3.far = 0.45;
      for (const F of globalThis.__FIGS || []) for (const q of F.list || []) { if (!q.alive || q.vis < 0.3) continue; const d = Math.hypot(q.x - at.x, q.z - at.z); if (d > 70) continue; const o = { f: F.tag || '', v: q.variant, x: +q.x.toFixed(1), y: +(q.y || 0).toFixed(2), z: +q.z.toFixed(1), d: +d.toFixed(0), act: q.dmutAct || q.pose || '', it: q.item || '', w: q.path ? 1 : 0, crew: q.s1 ? 1 : 0, off: q.keepOff ? 1 : 0, pr: q.perch ? 1 : 0, go: q.gateOff ? 1 : 0 };
        if (d < 40 && W.length < 90) { const g = cast(o.x, o.y + 1.5, o.z); if (g) { o.gap = +(o.y - g.y).toFixed(2); o.on = g.n; } let hit = 0, on = ''; for (const dv of dirs) { r3.set(new THREE.Vector3(q.x, (q.y || 0) + 1.3, q.z), dv); let L = []; try { L = r3.intersectObjects(solids, false); } catch (e) { /* */ } if (L.length) { hit++; on = L[0].object.name || (L[0].object.parent && L[0].object.parent.name) || ''; } } if (hit >= 3) { o.wall = hit; o.wallOn = on; } }
        W.push(o); }
      out.world = W.sort((p, q) => p.d - q.d).slice(0, 120); } catch (e) { out.worldErr = e.message; }
    if (G) {
      const nm = (o) => { let s = o.name, p = o.parent, n = 0; while (!s && p && n++ < 5) { s = p.name; p = p.parent; } return s || ''; };
      const L = []; G.traverseVisible((o) => { if (o.isMesh && !figSet.has(o)) L.push(o); });
      out.nMesh = L.length;
      for (const o of L.slice(0, 260)) {
        b.setFromObject(o); if (b.isEmpty()) continue; const sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z; if (sx > 40 || sz > 40) continue; if (Math.max(sx, sy, sz) < 0.12) continue;
        const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2; const skip = new Set([o]); let best = -1e9, on = '';
        for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) { const h = cast(cx + dx * sx, b.min.y + 0.25, cz + dz * sz, skip); if (h && h.y > best) { best = h.y; on = h.n; } }
        const gap = best < -1e8 ? 99 : b.min.y - best; if (gap > 0.3) out.float.push({ n: nm(o), g: o.geometry.type, c: o.material && o.material.color ? o.material.color.getHexString() : '', size: [sx, sy, sz].map((q) => +q.toFixed(2)), at: [cx, b.min.y, cz].map((q) => +q.toFixed(1)), gap: +gap.toFixed(2), on });
      }
      out.float.sort((p, q) => q.gap - p.gap); out.float = out.float.slice(0, 45);
    }
    // what the player's camera really hits first (5x3 rays): an empty screen or a wall in front of the lens shows here
    try { const cam = T.camera, chain = (o) => { const L = []; let p = o, n = 0; while (p && n++ < 5) { if (p.name) L.push(p.name); p = p.parent; } return L.join('<') || o.geometry.type; }; out.cam = { p: cam.position.toArray().map((q) => +q.toFixed(1)), fov: cam.fov }; out.view = []; const r2 = new THREE.Raycaster(); r2.far = 900; const all = []; S.traverseVisible((o) => { if (o.isMesh) all.push(o); });
      for (const sy of [0.5, 0, -0.5]) for (const sx of [-0.7, -0.35, 0, 0.35, 0.7]) { r2.setFromCamera(new THREE.Vector2(sx, sy), cam); let h = null; try { h = r2.intersectObjects(all, false).find((q) => q.object.material && !(q.object.material.transparent && q.object.material.opacity < 0.15)); } catch (e) { /* */ } out.view.push(h ? [sx, sy, +h.distance.toFixed(1), chain(h.object).slice(0, 60), h.point.toArray().map((q) => +q.toFixed(1)).join(',')] : [sx, sy, null, 'sky']); } } catch (e) { out.viewErr = e.message; }
    const t = [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && e.offsetWidth && getComputedStyle(e).opacity > 0.3 && (e.textContent || '').trim()).map((e) => e.textContent.trim()).join(' | ').slice(0, 500); out.txt = t;
    return out;
  };
  // a still from any camera straight from the canvas (no page screenshot): the GL picture + the act's own 2D layer
  const hideFx = () => { const L = []; if (window.__FX9) return L; T9().scene.traverse((o) => { if (o.isPoints && !o.name && o.visible) { L.push(o); o.visible = false; } }); return L; }; const T9 = () => window.__T;
  window.__SNAP9 = (cam, ui) => {
    const T = window.__T, el = T.renderer.domElement; const L = hideFx(); T.renderer.render(T.scene, cam || T.camera); const cv = window.__CV9 || (window.__CV9 = document.createElement('canvas')); cv.width = 1600; cv.height = 900; const g = cv.getContext('2d');
    g.drawImage(el, 0, 0, 1600, 900); if (ui) for (const c of document.querySelectorAll('canvas')) if (c !== el && c.offsetWidth > 600 && getComputedStyle(c).visibility !== 'hidden') { try { g.drawImage(c, 0, 0, 1600, 900); } catch (e) { /* */ } }
    for (const o of L) o.visible = true; return cv.toDataURL('image/jpeg', 0.84);
  };
  window.__GAME9 = () => { const T = window.__T; T.simulate(false); let u; try { T.render(); u = window.__SNAP9(null, 1); } catch (e) { u = 'ERR ' + e.message; } T.simulate(true); return u; };
  window.__ALT9 = (yawAdd, dist, el) => {
    const T = window.__T, H = T.game.h109, THREE = H.X.THREE; const st = H.state(); const h = H.X.hero && H.X.hero.pos; let c = st.at && Number.isFinite(st.at.x) ? st.at : h ? { x: h.x, y: h.y || 0, z: h.z } : null; if (!c) return 'ERR no place';
    const m = T.camera.position, y0 = Math.atan2(m.x - c.x, m.z - c.z); const tgt = new THREE.Vector3(c.x, c.y + 1.4, c.z); const solids = []; T.scene.traverseVisible((o) => { if (o.isMesh && !o.isSkinnedMesh) solids.push(o); });
    const r = new THREE.Raycaster(); let best = null;
    for (const add of [yawAdd, -yawAdd, yawAdd * 1.6, -yawAdd * 1.6, yawAdd * 0.5, -yawAdd * 0.5, Math.PI]) { const yy = y0 + add, dir = new THREE.Vector3(Math.sin(yy) * Math.cos(el), Math.sin(el), Math.cos(yy) * Math.cos(el)); r.set(tgt.clone().addScaledVector(dir, 2.2), dir); r.far = dist; let L = []; try { L = r.intersectObjects(solids, false); } catch (e) { /* */ } const free = L.length ? L[0].distance + 2.2 : dist; const s = Math.min(free, dist) + (Math.abs(add) > 0.8 ? 0.5 : 0); if (!best || s > best.s + 0.8) best = { s, free: Math.min(free, dist), dir }; }
    const C = new T.camera.constructor(55, 16 / 9, 0.2, 2500); C.position.copy(tgt).addScaledVector(best.dir, Math.max(3, best.free * 0.92)); C.lookAt(tgt); C.updateMatrixWorld(); T.simulate(false); let u; try { u = window.__SNAP9(C, 0); } catch (e) { u = 'ERR ' + e.message; } T.simulate(true); return u;
  };
};

// (agent 9) STAT=1: every station's own camera of the address book tested without opening the acts: 7x5 rays, what they meet first, and the floor at its address
const STATIC = (L) => {
  const T = window.__T, THREE = T.game.h109.X.THREE, all = []; T.scene.updateMatrixWorld(true); T.scene.traverseVisible((o) => { if (o.isMesh && o.material && o.name !== 'sky' && !(o.material.transparent && o.material.opacity < 0.15)) all.push(o); });
  const chain = (o) => { const N = []; let p = o, n = 0; while (p && n++ < 4) { if (p.name) N.push(p.name); p = p.parent; } return N.slice(0, 2).join('<') || o.geometry.type; }; const r = new THREE.Raycaster(); const out = [];
  for (const q of L) { const c = q.cam; if (!c || !c.eye || c.eye[1] > 400) continue; const C = new THREE.PerspectiveCamera(32, 16 / 9, 0.2, 2500); C.position.set(...c.eye); C.lookAt(...c.aim); C.updateMatrixWorld(); const D = Math.hypot(c.eye[0] - c.aim[0], c.eye[1] - c.aim[1], c.eye[2] - c.aim[2]);
    let blk = 0, near = 0, n = 0; const who = {}; let cen = null; for (const sy of [0.8, 0.4, 0, -0.4, -0.8]) for (const sx of [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9]) { r.setFromCamera(new THREE.Vector2(sx, sy), C); r.far = 400; let h = null; try { h = r.intersectObjects(all, false)[0]; } catch (e) { /* */ } n++; const d = h ? h.distance : 999, nm = h ? chain(h.object) : 'sky'; if (sx === 0 && sy === 0) cen = [nm, +d.toFixed(1), h ? h.point.toArray().map((v) => +v.toFixed(1)) : null]; if (d < 3) near++; if (d < 0.6 * D) { blk++; who[nm] = (who[nm] || 0) + 1; } }
    const f = window.__F9 || (globalThis.__OLAM && globalThis.__OLAM.floor); const fl = q.x != null ? +(+f(q.x, q.z)).toFixed(2) : null, fa = +(+f(c.aim[0], c.aim[2])).toFixed(2), fe = +(+f(c.eye[0], c.eye[2])).toFixed(2);
    out.push({ p: q.p, x: q.x, z: q.z, D: +D.toFixed(1), blk, near, n, who, cen, floorAtAddress: fl, floorAtAim: fa, aimY: c.aim[1], floorUnderEye: fe, eyeY: c.eye[1] }); }
  return out;
};
module.exports = async ({ pg, wait, shot }) => {
  for (const f of ['p158', 'p159', 'p160', 'p161', 'p162', 'p164', 'p163']) await pg.evaluate(fs.readFileSync(path.join(TOOLS, f + '-steps.js'), 'utf8')).catch((e) => console.log('inject', f, e.message.slice(0, 120)));
  await pg.evaluate(PHYS, process.env.FX === '1');
  const t0 = Date.now(), BUD = +(process.env.BUD || 238000), list = (process.env.LIST || '').split(/[ ,]+(?=\S)/).filter(Boolean), lv = process.env.LV || '1', CH0 = +(process.env.CH || 3), all = [];
  try { const ex = fs.readFileSync('/tmp/TZ/9/extra-' + path.basename(OUT) + '.txt', 'utf8').trim(); if (ex && /\/TZ\/9\//.test(OUT)) list.unshift(...ex.split(/\s+/)); } catch (e) { /* */ }   // (agent 9 only: extra stills taken first)
  let nn = 0; const save = (name, u) => { if (u && String(u).startsWith('data:')) { fs.writeFileSync(path.join(OUT, name + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); return true; } console.log('SNAP', name, String(u).slice(0, 120)); return false; };
  const pic = async (name) => { nn++; if (process.env.FULL === '1') return shot(name); return save(name, await pg.evaluate(() => window.__GAME9()).catch((e) => 'ERR ' + e.message.slice(0, 90))); };
  if (process.env.STAT || /\/l2$/.test(OUT)) { const ts = Date.now(); const L = JSON.parse(fs.readFileSync('/tmp/TZ/9/stations.json', 'utf8')); const r = await pg.evaluate(STATIC, L).catch((e) => ({ err: e.message.slice(0, 300) })); fs.writeFileSync(path.join(OUT, 'static.json'), JSON.stringify(r, null, 1)); console.log('STATIC', Array.isArray(r) ? r.length : JSON.stringify(r), Date.now() - ts, 'ms'); }
  const inject = async () => { for (const f of ['p158', 'p159', 'p160', 'p161', 'p162', 'p164', 'p163']) await pg.evaluate(fs.readFileSync(path.join(TOOLS, f + '-steps.js'), 'utf8')).catch((e) => console.log('inject', f, e.message.slice(0, 120))); await pg.evaluate(PHYS, process.env.FX === '1'); };
  const go = async (hash) => { const { BASE } = require('/home/user/mikdash/tools/audit/lib/session.cjs'); const tg = Date.now(); await pg.goto('about:blank').catch(() => { /* */ }); await pg.goto(BASE + hash, { waitUntil: 'load', timeout: 120000 }); await pg.waitForFunction(() => window.__T && window.__T.booted && window.__T.game && window.__T.game.h109 && window.__T.game.h109.state().mission, null, { polling: 250, timeout: 90000 }).catch((e) => console.log('go', hash, e.message.slice(0, 80))); await wait(1500); await inject(); console.log('PAGE', hash, Date.now() - tg, 'ms'); };
  const QUICK = process.env.QUICK === '1';
  const DONE9 = new Set();
  for (const kk of list) { if (kk[0] === '#') { if (Date.now() - t0 > BUD) { console.log('TIME left at', kk); break; } await go(kk); continue; }
    if (kk[0] === '@') { // @merch = the merchant and his goods where they stand now; @cam:name:ex,ey,ez:tx,ty,tz = a still from any eye (y over the floor under the target when written +y)
      if (Date.now() - t0 > BUD) { console.log('TIME left at', kk); break; } const [cmd, nm, e, t, fv] = kk.slice(1).split(':'); const tg = Date.now();
      if (cmd === 'merch') { let d = null; for (let i = 0; i < 30; i++) { d = await pg.evaluate(() => { const N = globalThis.__N155; return N && N.merchDbg ? { d: N.merchDbg(), at: N.merchAt && N.merchAt() } : null; }).catch(() => null); if (d && d.d && d.d.g && d.d.g[1]) break; await wait(500); }
        const site = await pg.evaluate(() => __T.game.h109.site).catch(() => '?'); const r = await pg.evaluate(() => { const T = window.__T, THREE = T.game.h109.X.THREE, N = globalThis.__N155, at = N.merchAt(), g = N.merchDbg().g; const f = window.__F9 || globalThis.__OLAM.floor; const out = { at, g, men: N.merchDbg().m, cedar: [-6.4, -3.4, -0.4].map((dx) => [+(at[0] + dx).toFixed(1), +(+f(at[0] + dx, at[1])).toFixed(2)]), blocks: [2.2, 3.8].map((dx) => [+(at[0] + dx).toFixed(1), +(+f(at[0] + dx, at[1] - 0.5)).toFixed(2)]), man: +(+f(at[0], at[1] + 1.6)).toFixed(2) };
          const y = g ? g[2][1] : +f(at[0], at[1]); out.pics = []; for (const [dx, dy, dz] of [[-6, 8, 14], [12, 7, 9], [-2, 26, 20]]) { const C = new T.camera.constructor(48, 16 / 9, 0.2, 2500); C.position.set(at[0] + dx, y + dy, at[1] + dz); C.lookAt(at[0], y + 0.8, at[1]); C.updateMatrixWorld(); T.simulate(false); try { out.pics.push(window.__SNAP9(C, 0)); } catch (e) { out.pics.push('ERR ' + e.message); } T.simulate(true); } return out; }).catch((e2) => ({ err: e2.message.slice(0, 200) }));
        (r.pics || []).forEach((u, i) => save('merch-' + site + '-' + 'abc'[i], u)); delete r.pics; all.push({ k: 'merch-' + site, ...r }); fs.writeFileSync(path.join(OUT, 'phys.json'), JSON.stringify(all, null, 1)); console.log('MERCH', site, JSON.stringify(r).slice(0, 400), Date.now() - tg, 'ms'); }
      if (cmd === 'eval') { const code = fs.readFileSync('/tmp/TZ/9/eval-' + nm + '.js', 'utf8'); const r = await pg.evaluate((c) => { try { return (0, eval)(c); } catch (e) { return { err: e.message }; } }, code).catch((e2) => ({ err: e2.message.slice(0, 200) })); fs.writeFileSync(path.join(OUT, 'eval-' + nm + '.json'), JSON.stringify(r, null, 1)); console.log('EVAL', nm, JSON.stringify(r).slice(0, 700), Date.now() - tg, 'ms'); }   // (the code of /tmp/TZ/9/eval-<name>.js run in the page, its value saved as json)
      if (cmd === 'cam') { const E = e.split(',').map(Number), G = t.split(',').map(Number); save(nm, await pg.evaluate(([E, G, FV]) => { const T = window.__T, C = new T.camera.constructor(FV || 48, 16 / 9, 0.2, 2500); C.position.set(...E); C.lookAt(...G); C.updateMatrixWorld(); T.simulate(false); let u; try { u = window.__SNAP9(C, 0); } catch (er) { u = 'ERR ' + er.message; } T.simulate(true); return u; }, [E, G, +fv || 0]).catch((e2) => 'ERR ' + e2.message.slice(0, 90))); console.log('CAM', nm, Date.now() - tg, 'ms'); }
      continue; }
    const [k, cn] = kk.split(':'), c = cn ? +cn : CH0;
    if (DONE9.has(k)) { console.log('TWICE', k, 'skipped'); continue; } DONE9.add(k);   // (an item that stands twice in the list is taken once)
    if (process.env.SKIPDONE === '1') { let have = ''; try { for (const d of fs.readdirSync('/tmp/TZ/9')) { const f = '/tmp/TZ/9/' + d + '/' + k + '-0.jpg'; if (d !== path.basename(OUT) && fs.existsSync(f)) have = f; } } catch (e) { /* */ } if (have) { console.log('HAVE', k, have); continue; } }   // (agent 9: stations already photographed are skipped)
    if (Date.now() - t0 > BUD) { console.log('TIME left at', k); break; }
    const fn = fnOf(k), id = fn ? k + lv : k, tk = Date.now();
    const sk = await pg.evaluate(([id, MABQ]) => {
      for (const q of Object.keys(window)) if (/^__P\w*(N|S|SUB|D|M|O)$/.test(q)) { try { delete window[q]; } catch (e) { window[q] = undefined; } }
      const H = __T.game.h109; let r = 'open'; if (H.state().mission !== id) { if (/^(madaf|knafayim|chelki|mafteach|maftechot)/.test(id)) { try { H.M.st.shift = null; } catch (e) { /* */ } } r = 'skip ' + H._skipTo(id); }
      try { window.__F9clear && window.__F9clear(); } catch (e) { /* */ } window.__HOLDMAB = MABQ ? 1 : 0;
      globalThis.__H109_KEEP = null; try { __T.stages.keepOut && __T.stages.keepOut([]); __T.stages.crowd && __T.stages.crowd.setEnabled(true); } catch (e) { /* */ }
      return r + ' -> ' + H.state().mission + ' ' + H.phase();
    }, [id, process.env.MAB === '1']).catch((e) => 'ERR ' + e.message.slice(0, 200));
    let st = ''; const seen = []; let mab = process.env.MAB === '1' ? 0 : 2;
    for (let i = 0; i < 44; i++) {
      st = await pg.evaluate((id) => {
        const H = __T.game.h109;
        for (const c of document.querySelectorAll('.h157-card, .h158-card, .h160-card, .h163-card, .h164-card')) { const b = [...c.querySelectorAll('button')].find((x) => !x.disabled); if (b && b.offsetWidth) { b.click(); return 'card'; } }
        const s = H.state(); if (s.phase === 'film' && window.__HOLDMAB) return 'film'; if (s.phase === 'film') { const o = { bubbles: true, clientX: 5, clientY: 300, pointerId: 9, pointerType: 'mouse' }; document.body.dispatchEvent(new PointerEvent('pointerdown', o)); document.body.dispatchEvent(new PointerEvent('pointerup', o)); return 'film'; }
        if (s.mission && s.mission !== id && (s.phase === 'walk' || s.phase === 'act')) { const m = s.mission; H._skipTo(id); return 'back from ' + m; }   // (the end of the station before can throw us out: come back)
        if (s.phase === 'walk') { if (s.mission) H._tp(); return 'walk ' + s.mission; }
        if (s.phase === 'act') return s.act && s.act.landed ? 'landed' : 'act'; return s.phase;
      }, id).catch((e) => 'err ' + e.message.slice(0, 100));
      if (seen[seen.length - 1] !== st) seen.push(st);
      if (st === 'landed') break; if (st === 'film' && mab === 0) { mab = 1; await wait(+(process.env.MABW || 3500)); await pic(k + '-mabat'); await pg.evaluate(() => { window.__HOLDMAB = 0; }); } await wait(500);
    }
    await pg.evaluate(() => { for (const b of document.querySelectorAll('button, .x, [class*=close]')) { if (!b.offsetWidth || !/^[×✕xX]$/.test((b.textContent || '').trim())) continue; let p = b; for (let i = 0; i < 4 && p; i++) { if (/מקור/.test(p.textContent || '')) { b.click(); break; } p = p.parentElement; } } }).catch(() => { /* */ });
    console.log('ST', k, sk, '|', seen.join(' > '), '|', Date.now() - tk, 'ms');
    await wait(700); await pic(k + '-0'); const t1 = Date.now() - tk;
    const ph = await pg.evaluate((k) => { try { return window.__PHYS9(k); } catch (e) { return { k, err: e.message }; } }, k).catch((e) => ({ k, err: e.message.slice(0, 200) }));
    all.push(ph);
    fs.writeFileSync(path.join(OUT, 'phys.json'), JSON.stringify(all, null, 1));
    if (QUICK) { console.log('  quick | figs', (ph.figs || []).length, 'float', (ph.float || []).length, ph.err || '', '|', Date.now() - tk, 'ms'); continue; }
    const t2 = Date.now() - tk; let n = 0; const res = [];
    while (fn && n < c) { const r = await pg.evaluate((fn) => { const H = __T.game.h109, a = H.act && H.act(); if (!a) return 'noact ' + H.phase(); try { return window['__' + fn + 'STEP'](a, a.bot ? a.bot() : null); } catch (e) { return 'ERR ' + e.message; } }, fn).catch((e) => 'err ' + e.message.slice(0, 80)); res.push(r); n++; if (/^noact/.test(r)) break; await wait(550); } if (!fn) await wait(2200);
    const alive = await pg.evaluate(() => __T.game.h109.phase()).catch(() => '?'); if (alive !== 'act') res.push('phase ' + alive); else await pic(k + '-s' + c);
    if (process.env.ALT !== '0' && alive === 'act') { save(k + '-alt', await pg.evaluate(() => window.__ALT9(1.1, 15, 0.42)).catch((e) => 'ERR ' + e.message.slice(0, 90))); save(k + '-wide', await pg.evaluate(() => window.__ALT9(2.3, 34, 0.75)).catch((e) => 'ERR ' + e.message.slice(0, 90))); }
    console.log('  t', t1, t2);
    console.log('  steps', res.join(','), '| figs', (ph.figs || []).length, 'float', (ph.float || []).length, ph.err || '', '|', Date.now() - tk, 'ms');
    fs.writeFileSync(path.join(OUT, 'phys.json'), JSON.stringify(all, null, 1));
  }
  console.log('DONE', Date.now() - t0, 'ms');
};
