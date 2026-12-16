/* ── g170 (build 170, speed addendum) ── golshim/speed.js — the sense of speed (spec docs/specs/golshim-mehirut-yerivim-he.md, part A,
 * approved by ירון 16.12.2026 10:47 UTC "רק מהירות בינתיים").
 * Three depth layers on an open sea:
 *   near (fastest):  floating cedar logs tied in a rope line on both sides of the raftlet's lane, one every 8 amot (the road's dashed line)
 *   middle:          the convoy of big cedar rafts (II Chron 2:15 "ונביאם לך רפסודות על ים יפו") with sailors poling, slower than the raftlet;
 *                    gulls flying alongside at 9 m/s (faster than them = you pass them; slower = they pass you)
 *   far (slowest):   fishing boats at anchor and Jaffa's rocks near the shore, outside the course
 * plus: the raftlet's round shadow on the water in a jump, a foam ring on landing, thin wind lines at the screen's edges over 10 m/s,
 * a thin gold halo at full power (15). No blur, no camera shake, no drops on the lens. The centre and the gold strip are never covered.
 * Three automatic quality tiers (§A3): down after 2 s under 27 fps, back up after 10 s steady; never touches physics, score or the floats' places.
 * Nothing here changes the model: it only reads W. */
import * as THREE from 'three';
import { seaH, mps } from './model.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const L = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const M = { cedar: L('#8a5a34'), end: L('#c99a62'), rope: L('#6e5c3e'), gull: L('#f4f1ea'), wingTip: L('#5b6168'), hull: L('#6f4a2c'), sail: L('#efe4c8'), rock: L('#4e4a44'), foam: L('#f4fbff') };

export function reducedMotion() {
  try { if (JSON.parse(localStorage.getItem('bh_settings') || '{}').reduceMotion === true) return true; } catch (e) { /* */ }
  try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}

/**
 * createSpeed({ scene, ui, bigRaft, figure, sound, spray, shoreZ, reduce, tier })
 *  bigRaft(): the same cedar raft as the start (index.js); figure(i): a working sailor with a pole ('push');
 *  returns { update(W, dt, o), onFx(e, W), tier, dispose }
 */
/* one mesh per material for a static group (the convoy raft: 18 meshes → 3 draw calls) */
function mergeByMaterial(src) {
  src.updateMatrixWorld(true);
  const by = new Map();
  src.traverse((o) => { if (!o.isMesh) return; const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); });
  const out = new THREE.Group(); out.name = src.name;
  for (const [m, list] of by) out.add(new THREE.Mesh(mergeGeometries(list), m));
  return out;
}
const DBG = () => String(globalThis.__SPDBG || '');
export function createSpeed({ scene, ui, bigRaft, figure, sound, spray, shoreZ, reduce = reducedMotion(), tier: tier0 = null }) {
  const root = new THREE.Group(); root.name = 'golshim:speed'; scene.add(root);
  let tier = tier0 == null ? 0 : tier0, slowT = 0, goodT = 0;
  const fixedTier = tier0 != null;

  /* ── near: floats (instanced: one draw for the logs, one for the rope between them) ── */
  const NF = 40, GAP = 8, SIDE = 12;
  const logGeo = new THREE.CylinderGeometry(0.34, 0.34, 2.4, 7); logGeo.rotateX(Math.PI / 2);
  const ropeGeo = new THREE.BoxGeometry(0.07, 0.07, 1); ropeGeo.translate(0, 0, 0.5);
  const floats = new THREE.InstancedMesh(logGeo, M.cedar, NF), ropes = new THREE.InstancedMesh(ropeGeo, M.rope, NF);
  floats.frustumCulled = ropes.frustumCulled = false; root.add(floats, ropes);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  let laneX = 0, kick = 0;
  const FX = new Float32Array(32), FY = new Float32Array(32), FZ = new Float32Array(32);

  /* ── middle: the convoy (4 slots) ── */
  const VR = mps(2);   // the convoy's rafts sail at 2 m/s
  const convoy = [];
  for (let i = 0; i < 4; i++) {
    const g = mergeByMaterial(bigRaft()); g.scale.setScalar(0.75); root.add(g);
    const F = DBG().includes('nofig') ? null : figure(i, g);
    convoy.push({ g, F, z: 0, x: 0, side: i % 2 ? 1 : -1, rel: 1, cheerT: 0, live: false });
  }
  function placeConvoy(c, z) { c.z = z; c.x = laneX + c.side * (22 + Math.random() * 5); c.live = true; c.rel = 1; }

  /* gulls (5): a body and two flapping wings, no bones */
  const VG = mps(9);
  const gulls = [];
  const wingGeo = (sx) => { const a = new THREE.BoxGeometry(1.3, 0.05, 0.42); a.translate(sx * 0.65, 0, 0); const b = new THREE.BoxGeometry(0.4, 0.06, 0.36); b.translate(sx * 1.45, 0, 0); return mergeGeometries([a.toNonIndexed(), b.toNonIndexed()]); };
  const WG = { l: wingGeo(-1), r: wingGeo(1) }, bodyGeo = new THREE.BoxGeometry(0.3, 0.26, 0.9);
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(bodyGeo, M.gull));
    const wing = (sx) => { const w = new THREE.Mesh(sx < 0 ? WG.l : WG.r, M.gull); g.add(w); return w; };
    const wl = wing(-1), wr = wing(1);
    root.add(g);
    gulls.push({ g, wl, wr, i, x: 0, y: 7, z: 0, ph: Math.random() * 6, rel: 1, set: false, out: false });
  }
  function placeGull(gl, z) { gl.z = z; gl.x = laneX + (Math.random() < 0.5 ? -1 : 1) * (gl.i < 2 ? 6 + Math.random() * 4 : 20 + Math.random() * 8);   // rule 67 r1 (ChatGPT): two near, the rest at the edges
  gl.y = 6 + Math.random() * 3; gl.set = true; gl.rel = 1; }

  /* ── far: fishing boats at anchor and Jaffa's rocks (outside the course) ── */
  // static: merged into one mesh per material (4 draw calls in all)
  const far = new THREE.Group(); root.add(far);
  const parts = { hull: [], sail: [], rock: [], foam: [] };
  const put = (k, geo, x, y, z, rx = 0, ry = 0, rz = 0, sy = 1) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, sy, 1)); const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); parts[k].push(g); };
  for (const [bx, bz, yaw] of [[-52, -130, 0.4], [61, -95, -0.3], [-74, -60, 1.2], [48, -185, 2.2], [83, -150, 0.9], [-66, -215, -0.6]]) {
    const z = shoreZ + bz, c = Math.cos(yaw), sn = Math.sin(yaw);
    put('hull', new THREE.BoxGeometry(2.2, 1, 7), bx, 0.3, z, 0, yaw);
    put('hull', new THREE.CylinderGeometry(0.08, 0.08, 6, 5), bx, 3.5, z, 0, yaw);
    put('sail', new THREE.BoxGeometry(0.06, 3.4, 2.8), bx + sn * 0.4, 4, z + c * 0.4, 0, yaw);
  }
  for (const [x, z, r] of [[-40, -240, 3.5], [44, -200, 4.2], [-48, -120, 2.6], [37, -90, 3.1], [56, -60, 4.6], [-58, -45, 3.8], [-36, -300, 2.4], [50, -330, 3]]) {
    put('rock', new THREE.DodecahedronGeometry(r, 0), x, r * 0.3, shoreZ + z, (x * 7) % 3, (z * 3) % 3, 0, 0.7);
    put('foam', new THREE.TorusGeometry(r * 1.05, 0.35, 4, 12), x, 0.2, shoreZ + z, Math.PI / 2);
  }
  for (const k of Object.keys(parts)) far.add(new THREE.Mesh(mergeGeometries(parts[k]), M[k]));

  /* ── the jump's shadow and the landing ring ── */
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.3, 20), new THREE.MeshBasicMaterial({ color: '#06202c', transparent: true, opacity: 0.35, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.visible = false; root.add(shadow);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.2, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; root.add(ring); let ringT = 9;

  /* ── screen: wind lines at the edges (never the centre), the full-power halo ── */
  const css = document.createElement('style');
  css.textContent = `#golshim-ui .wind{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s}
#golshim-ui .wind i{position:absolute;height:2px;width:22vw;border-radius:2px;background:linear-gradient(90deg,#fff0,#ffffffe0,#fff0);box-shadow:0 1px 2px #00334455;animation:g170w .55s linear infinite}
#golshim-ui .wind i.l{left:-6vw;animation-name:g170wl}#golshim-ui .wind i.r{right:-6vw;animation-name:g170wr}
@keyframes g170wl{from{transform:translateX(14vw)}to{transform:translateX(-10vw)}}@keyframes g170wr{from{transform:translateX(-14vw)}to{transform:translateX(10vw)}}
#golshim-ui .halo{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;box-shadow:inset 0 0 38px 10px #ffcf4acc}`;
  ui.appendChild(css);
  const wind = document.createElement('div'); wind.className = 'wind';
  for (let i = 0; i < 8; i++) { const l = document.createElement('i'); const left = i % 2 === 0; l.className = left ? 'l' : 'r'; l.style.top = `${34 + (i >> 1) * 15 + (left ? 0 : 7)}%`; l.style.animationDelay = `${(i * 0.13) % 0.55}s`; wind.appendChild(l); }
  const halo = document.createElement('div'); halo.className = 'halo';
  ui.insertBefore(halo, ui.firstChild.nextSibling); ui.insertBefore(wind, ui.firstChild.nextSibling);

  let started = false, lastCatchT = -99;
  function start(W) {
    laneX = W.x;
    convoy.forEach((c, i) => placeConvoy(c, W.z + 40 + i * 70));
    gulls.forEach((g, i) => placeGull(g, W.z - 10 + i * 14));
    started = true;
  }

  function update(W, dt, o = {}) {
    if (!started || o.restart) start(W);
    // quality tiers (§A3)
    if (!fixedTier && W.phase === 'play') {
      if (dt > 1 / 27) { slowT += dt; goodT = 0; } else { goodT += dt; slowT = Math.max(0, slowT - dt * 0.5); }
      if (slowT > 2 && tier < 2) { tier++; slowT = 0; goodT = 0; }
      else if (goodT > 10 && tier > 0) { tier--; goodT = 0; }
    }
    const v = W.vEff, t = W.t;
    laneX += (W.x - laneX) * Math.min(1, dt * 0.5);
    kick = Math.max(0, kick - dt * 2);

    // near: the floats — on the water, in a grid fixed in the world (they stay; the raftlet passes them)
    const nPer = tier >= 2 ? 12 : 20, back = tier >= 2 ? 16 : 40;
    const base = Math.floor((W.z - back) / GAP) * GAP;
    let n = 0;
    for (const side of [-1, 1]) {
      // one height per float; the rope to the next float reuses the next one's (nPer + 1 heights per side)
      for (let i = 0; i <= nPer; i++) { const z = base + i * GAP - kick * 5, x = laneX + side * SIDE + Math.sin(z * 0.07) * 0.6; FX[i] = x; FZ[i] = z; FY[i] = seaH(W, x, z) + 0.12; }
      for (let i = 0; i < nPer; i++) {
        const x = FX[i], y = FY[i], z = FZ[i];
        e3.set(Math.sin(t * 1.7 + z) * 0.08, Math.sin(z * 0.07) * 0.08, Math.sin(t * 1.3 + z * 0.5) * 0.12); q.setFromEuler(e3);
        mtx.compose(p.set(x, y, z), q, s.set(1, 1, 1)); floats.setMatrixAt(n, mtx);
        const dx = FX[i + 1] - x, dy = FY[i + 1] - y, len = Math.hypot(dx, dy, GAP);
        e3.set(-Math.atan2(dy, Math.hypot(dx, GAP)), Math.atan2(dx, GAP), 0); q.setFromEuler(e3);
        mtx.compose(p.set(x, y + 0.05, z), q, s.set(1, 1, len)); ropes.setMatrixAt(n, mtx);
        n++;
      }
    }
    if (DBG().includes('nofl')) n = 0;
    floats.count = n; ropes.count = 0;   // rule 67 r1 (Gemini): no rope line — it crossed the view to the wave; the floats alone are the dashed line floats.instanceMatrix.needsUpdate = ropes.instanceMatrix.needsUpdate = true;

    // middle: the convoy, slower than the raftlet once it rides; passing one is felt (spray at its side, a whoosh, a wave)
    const nConv = DBG().includes('noconv') ? 0 : tier >= 2 ? 2 : 4;
    convoy.forEach((c, i) => {
      if (W.phase === 'end') { c.g.visible = false; return; }
      if (W.phase === 'play') c.z += VR * dt;
      // an extra raft leaves (lower tier) only when it is behind and out of sight; it comes back far ahead in the haze
      if (c.z < W.z - 45) { c.out = i >= nConv; placeConvoy(c, W.z + 150 + Math.random() * 60); }
      if (c.out == null) c.out = i >= nConv;
      c.g.visible = !c.out; if (c.out) return;
      if (c.z > W.C.shoreZ - 60) { c.g.visible = false; return; }   // none into the harbour mouth
      // the convoy keeps its distance: a raft never comes within 21 amot (outside the float line) of the raftlet's side (it would hide the gold strip)
      { const dx = c.x - W.x, need = 21; if (Math.abs(dx) < need && Math.abs(c.z - W.z) < 40) c.x += Math.sign(dx || c.side) * Math.min(need - Math.abs(dx), mps(3) * dt * 2); }
      c.g.position.set(c.x, seaH(W, c.x, c.z) * 0.6 + 0.1, c.z);
      c.g.rotation.z = Math.sin(t * 0.9 + i) * 0.03;
      const rel = c.z - W.z;
      if (c.rel > 0 && rel <= 0 && Math.abs(c.x - W.x) < 30 && W.phase === 'play') {
        sound.play('whoosh');
        if (!reduce) spray(c.x - Math.sign(c.x - W.x) * 4.5, 0.6, W.z, 26, 5, 5);
        if (t - lastCatchT < 6) { c.cheerT = 1.6; if (c.F && c.F.play) c.F.play('cheer', { restart: true }); }
      }
      c.rel = rel;
      if (c.cheerT > 0) { c.cheerT -= dt; if (c.cheerT <= 0 && c.F && c.F.play) c.F.play('push', { restart: true }); }
      // LOD (§A3 budget): the skinned sailor is drawn and animated only near the raftlet; far rafts sail in the haze without him
      const nearF = Math.abs(rel) < 50;
      if (c.F) { c.F.root.visible = nearF; if (nearF && c.F.update) c.F.update(dt); }
    });

    // gulls: alongside at 9 m/s; they drop behind when the raftlet is faster
    const gOn = tier === 0 && W.phase !== 'end' && !DBG().includes('nogull');
    gulls.forEach((gl, i) => {
      if (W.phase === 'end') { gl.g.visible = false; return; }
      gl.z += VG * dt;
      const rel = gl.z - W.z;
      // a gull is taken away (lower tier) or brought back only where it would be placed anew, out of sight: no popping (ChatGPT r1)
      if (rel < -55 || rel > 95) { gl.out = !gOn; if (rel < -55) placeGull(gl, W.z + 60 + Math.random() * 30); else placeGull(gl, W.z - 25 - Math.random() * 10); }
      gl.g.visible = !gl.out; if (gl.out) return;
      if (gl.rel > 0 && rel <= 0 && Math.random() < 0.5 && W.phase === 'play') sound.play('gull');
      gl.rel = gl.z - W.z;
      gl.ph += dt * 7;
      const f = Math.sin(gl.ph) * 0.55;
      gl.wl.rotation.z = f; gl.wr.rotation.z = -f;
      gl.g.position.set(gl.x + Math.sin(t * 0.6 + i) * 1.2, seaH(W, gl.x, gl.z) * 0.3 + gl.y + Math.sin(gl.ph * 0.25) * 0.4, gl.z);
    });

    // far: always (static); hidden far behind
    far.visible = W.z > W.C.shoreZ - 420 && !DBG().includes('nofar');

    // the jump's shadow: grows smaller and paler with height
    if (W.air) {
      const h0 = seaH(W, W.x, W.z), hh = Math.max(0, W.y - h0);
      shadow.visible = true; shadow.position.set(W.x, h0 + 0.06, W.z);
      shadow.scale.setScalar(Math.max(0.45, 1 - hh * 0.06)); shadow.material.opacity = Math.max(0.1, 0.4 - hh * 0.025);
    } else shadow.visible = false;
    ringT += dt;
    if (ringT < 0.6) { const k = ringT / 0.6; ring.scale.setScalar(1 + k * 2.2); ring.material.opacity = 0.75 * (1 - k); ring.position.y = seaH(W, ring.position.x, ring.position.z) + 0.08; } else ring.material.opacity = 0;

    // screen: wind lines over 10 m/s, the halo at full power (15); never both with a third effect; reduced motion: none
    const kw = reduce || W.phase !== 'play' ? 0 : Math.max(0, Math.min(1, (v - 10) / 2));
    if (DBG().includes('nowind')) wind.style.display = 'none';
    const wo = tier >= 1 ? 0 : 0.85 * kw;
    wind.style.opacity = wo.toFixed(2); wind.style.display = wo > 0.02 ? '' : 'none';   // no running CSS animation while unseen
    halo.style.opacity = !reduce && W.phase === 'play' && v >= 14.5 ? '1' : '0';
    sound.wind(W.phase === 'play' ? Math.max(0, Math.min(1, (v - 7) / 8)) + kick * 0.5 : 0);
  }

  function onFx(e, W) {
    if (e.catch) { kick = 1; lastCatchT = W.t; }
    if (e.land) { ringT = 0; ring.position.set(W.x, 0, W.z); }
  }

  return { update, onFx, get tier() { return tier; }, get reduce() { return reduce; }, root, dispose() { scene.remove(root); wind.remove(); halo.remove(); css.remove(); } };
}
