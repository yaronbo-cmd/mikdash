/* ── m149 ── machane/index.js — "מחנה הבונים" (spec docs/specs/machane-habonim-he.md, approved by the three tools and by ירון
 * 3.12.2026 05:18 UTC: "מאשר, לבנות"). The camp at כב־צ9 (BOOK.camp), in the world itself: the flight over the Mount into it, the kohen
 * on the path by his plot, "לבנות", the blocks, rows, the scaffold, undo, the items and the rooms, the recipe book, the room that works,
 * the cart, the model table and its challenge, the arch, and the way back to the Temple (a button or a pinch out).
 *   mountMachane({ THREE, scene, camera, controls, renderer, ground, game, setCamHook, poke })   (main.js, after the game starts)
 * It touches the shared base ONLY through src/game/base141/api.js (spec §9): the records and the stages done, the summary event and
 * its row "+2 גזית למחנה", the points, the purse (the decorations' shelf), the home slot "המחנה שלי".
 * Friends (§3.4) are NOT built: there is no server (ירון 30.11: "מתחילים בלי שרת"); plots 2 … 10 stand empty with their sign.
 * Links (§10): #machane · #machane=a|b|c (a forced tier, a full test stock, not saved) · #machane=dagam · #machane=keshet.
 * window.__MCH = { enter, exit, state, … } for the robots.
 * ──────────────────────────────────────────────────────────────────────────── */
import * as M from './model.js';
import { createCampWorld } from './scene.js';
import { CSS, el, btn, stockBar, recipeBook, itemsMenu, party, ask, SHAPE_ICO, esc } from './hud.js';
import { BASE } from '../base141/api.js';
import { BOOK } from '../world/grid.js';
import { createHero35 } from '../../avodah/shift/hero35.js';

const CAMP = BOOK.camp, P1 = CAMP.plots[1];
const LS = (() => { try { return globalThis.localStorage || null; } catch (e) { return null; } })();
const SS = (() => { try { return globalThis.sessionStorage || null; } catch (e) { return null; } })();
const memStore = { m: {}, getItem(k) { return this.m[k] || null; }, setItem(k, v) { this.m[k] = v; } };

export function mountMachane(host) {
  const T = host.THREE, camera = host.camera, controls = host.controls;
  const gameOf = () => { try { return host.game ? host.game() : null; } catch (e) { return null; } };
  const sfx = (n, o) => { try { const g = gameOf(), s = g && g.sfx; if (s && (!s.has || s.has(n))) (s.play || s)(n, o); } catch (e) { /* sound is never load-bearing */ } };
  const buzz = (p) => { try { const g = gameOf(), st = g && g.settings ? g.settings() : null; if (st && st.haptics === false) return; if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* */ } };

  /* ── the save: the real one in the device; a forced test tier (#machane=a|b|c…) in the session only ── */
  const H0 = (typeof location !== 'undefined' && location.hash) || '';
  const TEST = /#machane=(a|b|c|dagam|keshet)\b/.exec(H0);
  const store = TEST ? (SS || memStore) : (LS || memStore);
  let S = M.load(store);
  if (TEST) {
    const tier = TEST[1] === 'b' ? 'b' : TEST[1] === 'a' || TEST[1] === 'dagam' ? 'a' : 'c';
    S = M.norm({ ...M.fresh(), ...(S.v ? S : {}), test: tier });
    if (!S.testInit) { for (const m of Object.keys(S.inv)) S.inv[m] = 99; S.testInit = true; S.backfilled = true; S.arrivals = 1; }
  }
  const persist = () => { S.plot = plot.pack(); M.save(store, S); flashSaved(); };

  /* ── progress from the base (§6: "שלב N" = its end screen was seen; the camp reads it, never computes it) ── */
  const done = () => {
    if (S.test) { const n = { a: [0, 1], b: [0, 1, 2, 3, 4, 6, 8], c: [0, 1, 2, 3, 4, 6, 8, 10, 12] }[S.test]; return new Set(n); }
    return new Set(BASE.stagesDone());
  };
  const isOpen = () => !!S.test || M.campOpen(BASE.records());
  const tier = () => (S.test ? S.test : M.tierOf(done()));

  /* ── the plot's board ── */
  const T0 = M.TIERS[tier()];
  const plot = M.createBoard({ w: CAMP.plot, d: CAMP.plot, h: T0.h, area: T0.area, inv: S.inv });
  plot.unpack(S.plot);
  plot.decoTake = (t) => { if ((S.decoInv[t] | 0) <= 0) return false; S.decoInv[t]--; return true; };
  plot.decoBack = (t) => { S.decoInv[t] = (S.decoInv[t] | 0) + 1; };
  const model = M.createBoard({ w: 20, d: 20, h: 12, unlimited: true });
  let modelSlot = 0; model.unpack(S.models[0] || null);
  const archB = M.createBoard({ w: 7, d: 1, h: 4, unlimited: true });
  let archGap = 3, archOrder = [];

  /* ── the world part (made once the world gives its ground) ── */
  let W = null;
  function world() {
    if (W) return W;
    W = createCampWorld({ THREE: T, scene: host.scene, ground: host.ground, camp: CAMP });
    W.setArea(plot.area);
    try { const g = gameOf(), n = g && g.state && typeof g.state.name === 'string' ? g.state.name.trim().split(/\s+/)[0] : ''; W.mySign.set(n ? ['המגרש של', n] : ['המגרש שלי', '']); } catch (e) { /* */ }
    return W;
  }
  const org = () => ({ x0: P1.x0, y: world().plotY(1), z0: P1.z0, s: 1 });
  const tableOrg = () => { const t = world().table.position, s = 0.13; return { x0: t.x - 10 * s, y: t.y + 1.11, z0: t.z - 10 * s, s }; };
  const archOrg = () => { const x = CAMP.gate.x - 16, z = CAMP.gate.z + 7; return { x0: x - 3.5, y: world().ground(x, z) + 3, z0: z, s: 1 }; };   // (the frame's slots start on the pillars' tops, 3 over the ground)

  /* ── the DOM layer ── */
  let root = null, stageEl = null, hud = {}, labels = new Map();
  function mountCss() { if (document.getElementById('mch-css')) return; const s = el('style'); s.id = 'mch-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ── the session in the camp ── */
  const st = {
    on: false, mode: 'walk',   // walk · build · dagam · keshet
    cam: { yaw: 0.6, pitch: 0.5, dist: 13, over: false, fly: null, t: new T.Vector3() },
    kohen: { x: P1.stand.x, z: P1.stand.z - 2, h: 0, yaw: Math.PI / 2, y: 0, walkTo: null, busy: 0 },
    sel: { kind: 'block', mat: 'even', shape: 'full', rot: 0, t: null }, joy: { x: 0, y: 0 }, keys: new Set(),
    saved: null, rooms: [], signs: [], ghost: null, rev: -1, prevRooms: new Set(), tutBlocks: 0,
  };
  if (S.kohen && Number.isFinite(S.kohen[0])) { [st.kohen.x, st.kohen.z, st.kohen.h, st.kohen.yaw] = S.kohen; st.kohen.h = 0; }

  /* ── the kohen: a second instance of the game's own figure (rigged glTF), only while in the camp ── */
  let K = null, kReady = false;
  function kohen() {
    if (K) return K;
    const keep = globalThis.__HERO35;
    K = createHero35({ THREE: T, scene: host.scene, S: { heroXYZ: (hp) => { hp.x = st.kohen.x; hp.y = st.kohen.y; hp.z = st.kohen.z; hp.yaw = st.kohen.yaw; hp.vis = st.on; } } });
    try { globalThis.__HERO35 = keep; } catch (e) { /* the world's own stays the one the base dresses */ }
    K.ready.then((ok) => {
      kReady = !!ok; if (!ok) return;
      try { const b = new T.Box3().setFromObject(K.root); const h = b.max.y - b.min.y; if (h > 0.5) K.root.children[0].scale.multiplyScalar(2.5 / h); } catch (e) { /* */ }
      try { BASE.dress(K); } catch (e) { /* */ }
    });
    return K;
  }

  /* ── where he may walk: the camp's paths, plot 1, the bay; never into a friend's roped plot or through a block ── */
  function inPlot(x, z, p = P1) { return x >= p.x0 && x < p.x1 && z >= p.z0 && z < p.z1; }
  function walkable(x, z) {
    const B = CAMP.box, U = CAMP.unload;
    const inCamp = x > B.x0 + 0.4 && x < B.x1 - 0.4 && z > B.z0 + 0.4 && z < B.z1 + 0.6;
    const inBay = x > U.x0 && x < U.x1 && z > B.z1 - 1 && z < U.z1;
    if (!inCamp && !inBay) return false;
    for (const p of Object.values(CAMP.plots)) if (p.n !== 1 && x > p.x0 + 0.6 && x < p.x1 - 0.6 && z > p.z0 + 0.6 && z < p.z1 - 0.6) return false;
    if (inPlot(x, z)) { const bx = Math.floor(x - P1.x0), bz = Math.floor(z - P1.z0), h = st.kohen.h; if (plot.get(bx, h, bz) || plot.get(bx, h + 1, bz) || plot.items.has(`${bx},${h},${bz}`)) return false; }
    return true;
  }
  const groundY = (x, z) => (inPlot(x, z) ? world().plotY(1) : world().streetY(x, z));

  /* ───────── entering and leaving ───────── */
  async function enter(o = {}) {
    if (st.on) return;
    if (!isOpen() && !o.force) { return; }
    mountCss(); world(); kohen();
    try { if (BASE.isHomeOpen()) BASE.closeHome(); } catch (e) { /* */ }
    st.on = true; S.seenOpen = true;
    st.saved = { p: camera.position.clone(), t: controls.target.clone(), near: camera.near, en: controls.enabled };
    controls.enabled = false; controls.autoRotate = false;
    camera.near = 0.3; camera.updateProjectionMatrix();
    document.body.classList.add('mch-on');
    buildRoot();
    // the tier may have grown since the last visit (§7: the rope falls, the new earth spreads in gold dust)
    const tr = tier(), TT = M.TIERS[tr];
    plot.h = TT.h; const grew = TT.area > plot.area; plot.area = TT.area; world().setArea(plot.area);
    // the stars earned before the camp existed (once), then the flight over the Mount
    if (!S.test) M.backfill(S, BASE.records());
    persist();
    st.kohen.y = groundY(st.kohen.x, st.kohen.z);
    if (!walkable(st.kohen.x, st.kohen.z)) { st.kohen.x = P1.stand.x; st.kohen.z = P1.stand.z - 2; st.kohen.h = 0; st.kohen.y = groundY(st.kohen.x, st.kohen.z); }
    st.cam.yaw = 0.45; st.cam.pitch = 0.5; st.cam.dist = 17; st.cam.over = false;   // (east of him and a little south: his plot, west of the street, in front)
    await flyCam(camPose(), 2600);
    if (!st.on) return;
    if (grew && S.tierSeen !== tr) { S.tierSeen = tr; persist(); sfx('fanfare', { level: 3 }); buzz([20, 40, 20]); await party(root, { title: 'המגרש גדל!', sub: `שטח בנייה ${TT.area}×${TT.area}, גובה ${TT.h}`, ms: 2200 }); }
    else S.tierSeen = tr;
    if (M.cartSize(S) > 0) await cartArrives();
    if (TEST && TEST[1] === 'dagam') openModel();
    else if (TEST && TEST[1] === 'keshet') openArch();
    else if ((S.tut | 0) < 3) setMode('build');
    refreshHud();
  }
  async function exit() {
    if (!st.on) return;
    closeSheets();
    if (st.mode !== 'walk') setMode('walk');
    S.kohen = [st.kohen.x, st.kohen.z, 0, st.kohen.yaw]; persist();
    st.cam.over = true;
    const back = st.saved; await flyCam({ p: back.p.clone(), t: back.t.clone() }, 2200);
    st.on = false; st.cam.cur = null; st.cam.lastT = null;
    controls.target.copy(back.t); camera.position.copy(back.p); controls.enabled = back.en !== false;
    camera.near = back.near; camera.updateProjectionMatrix();
    document.body.classList.remove('mch-on');
    if (root) { root.remove(); root = null; }
    labels.clear(); world().showGhosts([]); world().setScaffold(false);
    if (K && K.root) K.root.visible = false;
    try { BASE.dress(globalThis.__HERO35); } catch (e) { /* the world's kohen back in his look */ }
    try { host.poke && host.poke(); } catch (e) { /* */ }
  }

  /* ───────── the camera (written every frame after the world's own, main.js setCamHook) ───────── */
  const V = (x, y, z) => new T.Vector3(x, y, z);
  function camPose() {
    const c = st.cam;
    if (c.over) { const t = V(CAMP.centre.x, world().plotY(1), CAMP.centre.z + 10); return { t, p: t.clone().add(V(Math.cos(c.yaw) * 70, 120, Math.sin(c.yaw) * 70)) }; }
    let t;
    if (st.mode === 'dagam') { const o = tableOrg(); t = V(o.x0 + 10 * o.s, o.y + 0.4, o.z0 + 10 * o.s); }
    else if (st.mode === 'keshet') { const o = archOrg(); t = V(o.x0 + 3.5, o.y + 2, o.z0 + 0.5); }
    else t = V(st.kohen.x, st.kohen.y + 1.8, st.kohen.z);
    const d = c.dist, cp = Math.cos(c.pitch);
    return { t, p: t.clone().add(V(Math.cos(c.yaw) * cp * d, Math.sin(c.pitch) * d, Math.sin(c.yaw) * cp * d)) };
  }
  function flyCam(to, ms) {
    return new Promise((res) => { st.cam.fly = { s: performance.now(), ms, p0: (st.on && st.cam.cur ? st.cam.cur : camera.position).clone(), t0: (st.cam.lastT || controls.target).clone(), p1: to.p, t1: to.t, res }; });
  }
  const curT = new T.Vector3();
  // the camera as it is RENDERED: the game's follow camera (twin.js) writes the shared camera after the frame is drawn, so the rays and
  // the labels use this snapshot, taken right after the camp sets it (camHook runs just before the world's render)
  const viewCam = camera.clone();
  function snap() { viewCam.copy(camera); viewCam.updateMatrixWorld(true); }
  function camHook(dt) {
    if (!st.on) return;
    try { camHookIn(dt); } finally { snap(); }
  }
  function camHookIn(dt) {
    const F = st.cam.fly;
    if (F) {
      let u = Math.min(1, (performance.now() - F.s) / F.ms); const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const p1 = F.p1 || camPose().p, t1 = F.t1 || camPose().t;
      camera.position.lerpVectors(F.p0, p1, e); camera.position.y += Math.sin(Math.PI * e) * Math.min(260, F.p0.distanceTo(p1) * 0.22);
      curT.lerpVectors(F.t0, t1, e); camera.lookAt(curT); st.cam.lastT = curT.clone();
      st.cam.cur = camera.position.clone();
      if (u >= 1) { st.cam.fly = null; F.res && F.res(); }
      return;
    }
    const P = camPose(), k = Math.min(1, dt * 9);
    if (!st.cam.lastT) st.cam.lastT = P.t.clone();
    st.cam.lastT.lerp(P.t, k);
    // the camera never under the ground: lifted over it. Its own smoothed place is kept here — the world's clampCam (a floor of 7 over
    // the Mount's box) ran just before and must not drag it up: the camp lies ~33 amot under the platform's level
    const want = P.p.clone(), gy = world().ground(want.x, want.z) + 1.2; if (want.y < gy) want.y = gy;
    if (!st.cam.cur) st.cam.cur = camera.position.clone();
    st.cam.cur.lerp(want, k); camera.position.copy(st.cam.cur); camera.lookAt(st.cam.lastT);
    controls.target.copy(st.cam.lastT);
  }
  host.setCamHook && host.setCamHook(camHook);

  /* ───────── the frame: walking, labels, the shadow ───────── */
  let last = 0, tick = 0;
  function frame() {
    requestAnimationFrame(frame);
    const now = performance.now(), dt = Math.min(0.12, (now - (last || now)) / 1000); last = now;   // (a slow phone's frame still moves the cart and the kohen at their real pace)
    if (!W) { if (isOpen() || TEST) tryWorld(); return; }
    W.update(dt);
    if (plotRev !== plot.rev) redraw();
    if (!st.on) return;
    tick++;
    if (K) { K.update(dt); }
    walk(dt);
    if (tick % 2 === 0) placeLabels();
    if (st.mode === 'build' || st.mode === 'dagam' || st.mode === 'keshet') { if (!drag && !st.cam.fly) aimGhost(innerWidth / 2, innerHeight * (st.mode === 'build' ? 0.36 : 0.5), true); }   // (in build mode a little over his head: the ground in front of him, not under him)
  }
  function tryWorld() { const g = gameOf(); if (!g) return; try { world(); redraw(); } catch (e) { console.warn('[machane] world', e && e.message); } }
  let plotRev = -1;
  function redraw() {
    plotRev = plot.rev; const O = org();
    W.drawBoard('plot', plot, O);
    if (st.mode === 'dagam' || st.on) { const t = tableOrg(); const D = W.drawBoard('model', model, t); D.grp.scale.setScalar(t.s); }
    if (st.mode === 'keshet') W.drawBoard('arch', archB, archOrg()); else W.hideBoard('arch');
    const R = M.findRooms(plot, M.recipesOpen(done()));
    st.rooms = R.rooms; st.signs = R.signs;
    W.setHalos(R.rooms.filter((r) => r.recipe), O);
    if (st.on) checkNewRooms();
  }
  function walk(dt) {
    const k = st.kohen;
    if (k.busy > 0) { k.busy -= dt; return; }
    let jx = st.joy.x, jy = st.joy.y;
    if (st.keys.has('w') || st.keys.has('arrowup')) jy = -1; if (st.keys.has('s') || st.keys.has('arrowdown')) jy = 1;
    if (st.keys.has('a') || st.keys.has('arrowleft')) jx = -1; if (st.keys.has('d') || st.keys.has('arrowright')) jx = 1;
    if (k.walkTo && !jx && !jy) { const dx = k.walkTo.x - k.x, dz = k.walkTo.z - k.z, L = Math.hypot(dx, dz); if (L < 0.3) { const f = k.walkTo.then; k.walkTo = null; f && f(); return; } const v = Math.min(L, 4.5 * dt); k.x += dx / L * v; k.z += dz / L * v; k.yaw = Math.atan2(dx, dz); k.y = groundY(k.x, k.z) + k.h; return; }
    if (!jx && !jy) { k.y += (groundY(k.x, k.z) + k.h - k.y) * Math.min(1, dt * 10); return; }
    k.walkTo = null;
    if (st.mode === 'dagam' || st.mode === 'keshet') return;
    // the stick turns with the camera: up = away from the camera
    const fy = -Math.cos(st.cam.yaw), fz = -Math.sin(st.cam.yaw), rx = -fz, rz = fy;
    const mx = (fy * -jy + rx * -jx), mz = (fz * -jy + rz * -jx), L = Math.hypot(mx, mz) || 1, sp = 4.5 * Math.min(1, Math.hypot(jx, jy));
    const nx = k.x + mx / L * sp * dt, nz = k.z + mz / L * sp * dt;
    if (walkable(nx, nz)) { k.x = nx; k.z = nz; } else if (walkable(nx, k.z)) k.x = nx; else if (walkable(k.x, nz)) k.z = nz;
    k.yaw = Math.atan2(mx, mz);
    if (!inPlot(k.x, k.z) && k.h) { k.h = 0; refreshHud(); }
    k.y = groundY(k.x, k.z) + k.h;
    if (st.mode === 'build') W.setScaffold(k.h > 0, k.x, groundY(k.x, k.z), k.z, k.h);
  }

  /* ───────── the shadow under the finger or the screen's middle (§3.1) ───────── */
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function boardRay(sx, sy, O) {
    ndc.set((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, viewCam);
    const s = O.s || 1, o = ray.ray.origin, d = ray.ray.direction;
    return { o: [(o.x - O.x0) / s, (o.y - O.y) / s, (o.z - O.z0) / s], d: [d.x, d.y, d.z] };
  }
  /** a voxel walk (Amanatides–Woo) in the board → { hit: [x,y,z] | null (the ground), n: [nx,ny,nz], cell: the empty cell beside } */
  function pick(B, R) {
    const [ox, oy, oz] = R.o, [dx, dy, dz] = R.d;
    let tmin = 0; const tmax = 400;
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
    const tdx = Math.abs(1 / dx), tdy = Math.abs(1 / dy), tdz = Math.abs(1 / dz);
    let tx = dx ? ((sx > 0 ? x + 1 - ox : ox - x) * tdx) : Infinity, ty = dy ? ((sy > 0 ? y + 1 - oy : oy - y) * tdy) : Infinity, tz = dz ? ((sz > 0 ? z + 1 - oz : oz - z) * tdz) : Infinity;
    let n = [0, 0, 0];
    for (let i = 0; i < 600 && tmin < tmax; i++) {
      if (y < 0 && x >= 0 && z >= 0 && x < B.w && z < B.d) return { hit: null, n: [0, 1, 0], cell: [x, 0, z], ground: true };
      if (y >= 0 && x >= 0 && z >= 0 && x < B.w && z < B.d && (B.cells.has(`${x},${y},${z}`) || B.items.has(`${x},${y},${z}`) || B.decos.has(`${x},${y},${z}`))) return { hit: [x, y, z], n, cell: [x + n[0], y + n[1], z + n[2]] };
      if (tx < ty && tx < tz) { x += sx; tmin = tx; tx += tdx; n = [-sx, 0, 0]; }
      else if (ty < tz) { y += sy; tmin = ty; ty += tdy; n = [0, -sy, 0]; }
      else { z += sz; tmin = tz; tz += tdz; n = [0, 0, -sz]; }
    }
    // the ground plane outside the board (the ray reaches y 0 beyond its edge)
    if (dy < 0) { const t = -oy / dy, gx = Math.floor(ox + dx * t), gz = Math.floor(oz + dz * t); return { hit: null, n: [0, 1, 0], cell: [gx, 0, gz], ground: true, out: true }; }
    return null;
  }
  const curBoard = () => (st.mode === 'dagam' ? [model, tableOrg()] : st.mode === 'keshet' ? [archB, archOrg()] : [plot, org()]);
  function aimGhost(sx, sy, idle) {
    const [B, O] = curBoard(); const R0 = boardRay(sx, sy, O);
    let P = null;
    if (st.mode === 'keshet') {   // (the arch's slots stand in the air: the ray meets the frame's plane z 0.5)
      const t = (0.5 - R0.o[2]) / R0.d[2]; if (t > 0) { const x = Math.floor(R0.o[0] + R0.d[0] * t), y = Math.floor(R0.o[1] + R0.d[1] * t); P = { hit: archB.get(x, y, 0) ? [x, y, 0] : null, n: [0, 0, 0], cell: [x, y, 0] }; }
    } else P = pick(B, R0);
    if (!P) { W.showGhosts([]); st.ghost = null; return null; }
    const [x, y, z] = P.cell, sel = st.sel, s = O.s || 1;
    let ok, why;
    if (st.mode === 'keshet') { why = archWhy(x, y, z); ok = !why; }
    else if (sel.kind === 'item') { why = B.canItem(x, y, z, sel.t); ok = !why; }
    else if (sel.kind === 'deco') { why = B.canItem(x, y, z, null) || ((S.decoInv[sel.t] | 0) > 0 ? '' : 'mat'); ok = !why; }
    else { why = B.why(x, y, z, sel.shape, sel.mat); ok = !why; }
    st.ghost = { x, y, z, ok, why, P };
    W.showGhosts([{ x: O.x0 + (x + 0.5) * s, y: O.y + (y + 0.5) * s, z: O.z0 + (z + 0.5) * s, ok, shape: st.mode === 'keshet' ? 'wedge' : sel.kind === 'block' ? sel.shape : 'full', rot: sel.rot, item: sel.kind !== 'block' }]);
    const gs = W.root.children; void gs;
    if (s !== 1) for (const g of W.root.children) if (g.userData && g.userData.m && g.visible) g.scale.setScalar(s * 1.02);
    return st.ghost;
  }
  const WHY = { lock: 'נפתח אחרי שלב ' + (tier() === 'a' ? 4 : 10), high: 'גובה מקסימלי', occupied: 'תפוס', air: 'צריך להישען על הקרקע או על בלוק', mat: 'אין מספיק חומר: מכוכב חדש במקדש', full: 'המגרש מלא', floor: 'פריט עומד רק על רצפה', decos: 'הגעת ל־60 קישוטים' };

  /* ───────── the touch (§3.1: the left thumb walks, the right thumb acts) ───────── */
  let drag = null; const ptrs = new Map(); let pinch = null, holdT = null;
  function onDown(e) {
    if (!st.on || st.cam.fly) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { stageEl.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    if (ptrs.size === 2) { cancelHold(); drag = null; const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: st.cam.dist, over: st.cam.over }; W.showGhosts([]); return; }
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: false, kind: 'tap', yaw: st.cam.yaw, pitch: st.cam.pitch };
    const building = st.mode === 'build' || st.mode === 'dagam' || st.mode === 'keshet';
    if (building) {
      const g = aimGhost(e.clientX, e.clientY);
      if (st.mode !== 'keshet' && S.row && st.sel.kind === 'block' && g && g.P) { drag.kind = 'row'; drag.start = g; drag.axis = null; }
      else startHold(e.clientX, e.clientY);
    }
  }
  function onMove(e) {
    const p = ptrs.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
    if (pinch && ptrs.size >= 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); zoomTo(pinch.dist * pinch.d / Math.max(20, d), pinch); return; }
    if (!drag || drag.id !== e.pointerId) return;
    drag.x = e.clientX; drag.y = e.clientY;
    const mv = Math.hypot(drag.x - drag.x0, drag.y - drag.y0);
    if (mv > 10) { drag.moved = true; cancelHold(); }
    if (drag.kind === 'row') { rowPreview(); return; }
    if (drag.moved) { drag.kind = 'cam'; st.cam.yaw = drag.yaw + (drag.x - drag.x0) * 0.008; st.cam.pitch = Math.max(0.08, Math.min(1.35, drag.pitch + (drag.y - drag.y0) * 0.006)); if (st.mode !== 'walk') aimGhost(drag.x, drag.y); }
  }
  function onUp(e) {
    ptrs.delete(e.pointerId);
    if (pinch) { if (ptrs.size < 2) pinch = null; return; }
    if (!drag || drag.id !== e.pointerId) return;
    const D = drag; drag = null; cancelHold();
    if (D.kind === 'row') { commitRow(D); return; }
    if (D.kind === 'removed') return;
    if (!D.moved && performance.now() - D.t0 < 450) tap(D.x, D.y);
  }
  function startHold(x, y) {
    cancelHold(); const ring = hud.ring; const t0 = performance.now();
    holdT = setInterval(() => {
      const u = (performance.now() - t0 - 120) / 500; if (u < 0) return;
      ring.style.display = 'block'; ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.style.setProperty('--p', Math.min(100, u * 100).toFixed(0) + '%');
      if (u >= 1) { cancelHold(); if (drag) drag.kind = 'removed'; removeAt(x, y); }
    }, 30);
  }
  function cancelHold() { if (holdT) { clearInterval(holdT); holdT = null; } if (hud.ring) hud.ring.style.display = 'none'; }
  function zoomTo(d, pz) {
    const c = st.cam, max = st.mode === 'dagam' ? 6 : st.mode === 'keshet' ? 26 : 44, min = st.mode === 'dagam' ? 1.2 : 5;
    if (c.over) { if (d < pz.dist * 0.7) { c.over = false; c.dist = max * 0.8; refreshHud(); } else if (d > pz.dist * 1.6 && pz.over) { pinch = null; exit(); } return; }
    if (d > max * 1.25 && st.mode !== 'dagam' && st.mode !== 'keshet') { c.over = true; pz.dist = c.dist; pz.over = true; c.dist = max; refreshHud(); sfx('whoosh'); return; }
    c.dist = Math.max(min, Math.min(max, d));
  }
  function onWheel(e) { if (!st.on) return; e.preventDefault(); zoomTo(st.cam.dist * (e.deltaY > 0 ? 1.12 : 0.89), { dist: st.cam.dist, over: st.cam.over }); }

  /* ── a tap: place (build), or walk / interact (walk) ── */
  function tap(x, y) {
    if (st.mode === 'walk') { tapWorld(x, y); return; }
    const g = aimGhost(x, y); if (!g) return;
    if (st.mode === 'keshet') { archPlace(g); return; }
    const [B] = curBoard();
    let r;
    if (st.sel.kind === 'item') r = B.placeItem(g.x, g.y, g.z, st.sel.t, st.sel.rot);
    else if (st.sel.kind === 'deco') r = B.placeDeco(g.x, g.y, g.z, st.sel.t, st.sel.rot);
    else r = B.place(g.x, g.y, g.z, st.sel.shape, st.sel.rot, st.sel.mat);
    if (r.ok) {
      sfx(st.sel.kind === 'block' ? (st.sel.mat === 'etz' ? 'wood' : 'thud') : 'pop', { level: 1 }); buzz(10); dust(x, y);
      if (B === plot) { st.tutBlocks++; if ((S.tut | 0) < 3) { S.tut = (S.tut | 0) + 1; if (S.tut >= 3 && hud.hand) { hud.hand.remove(); hud.hand = null; } } persist(); }
      else saveModel();
      refreshHud();
    } else { sfx('m3bad'); toast(WHY[r.why] || 'אי אפשר כאן', r.why === 'mat' ? '🛒' : '⛔'); }
  }
  function removeAt(x, y) {
    const [B] = curBoard(); const P = st.mode === 'keshet' ? { hit: [0, 0, 0] } : pick(B, boardRay(x, y, curBoard()[1]));
    if (!P || !P.hit) return;
    if (st.mode === 'keshet') { const g = aimGhost(x, y); if (!g || !archB.get(g.x, g.y, 0)) return; const [i, j] = [g.x, g.y]; archB.remove(i, j, 0, { noUndo: true }); archOrder = archOrder.filter(([a, b]) => !(a === i && b === j)); redraw(); return; }
    const r = B.remove(...P.hit);
    if (r.ok) { sfx('pop', { level: 1 }); buzz(14); if (B === plot) persist(); else saveModel(); refreshHud(); }
  }
  /* ── the row (§3.1): a drag from a surface; on a floor a row along x or z, on a wall's face a column; the count and price before the lift ── */
  function rowPreview() {
    const D = drag, g = D.start; if (!g) return;
    const [B, O] = curBoard(), s = O.s || 1;
    const vert = g.P.n && g.P.n[1] === 0;   // a face of a wall → up
    let axis = 'y', sg = 1, n = 1;
    if (vert) { n = 1 + Math.max(0, Math.round((D.y0 - D.y) / 26)); }
    else {
      // the drag's direction on the screen → the world axis it is closest to
      const p0 = V(O.x0 + (g.x + 0.5) * s, O.y + g.y * s, O.z0 + (g.z + 0.5) * s), sc0 = p0.clone().project(viewCam);
      const ax = V(p0.x + 1, p0.y, p0.z).project(viewCam), az = V(p0.x, p0.y, p0.z + 1).project(viewCam);
      const vx = [(ax.x - sc0.x) * innerWidth / 2, -(ax.y - sc0.y) * innerHeight / 2], vz = [(az.x - sc0.x) * innerWidth / 2, -(az.y - sc0.y) * innerHeight / 2];
      const dd = [D.x - D.x0, D.y - D.y0];
      const px = (dd[0] * vx[0] + dd[1] * vx[1]) / (Math.hypot(...vx) || 1), pz = (dd[0] * vz[0] + dd[1] * vz[1]) / (Math.hypot(...vz) || 1);
      const lx = Math.hypot(...vx) || 1, lz = Math.hypot(...vz) || 1;
      if (Math.abs(px) / lx >= Math.abs(pz) / lz) { axis = 'x'; sg = Math.sign(px) || 1; n = 1 + Math.round(Math.abs(px) / lx); }
      else { axis = 'z'; sg = Math.sign(pz) || 1; n = 1 + Math.round(Math.abs(pz) / lz); }
    }
    n = Math.min(M.ROW_MAX, n);
    const cells = B.rowCells(g.x, g.y, g.z, axis, sg, n, st.sel.shape, st.sel.mat);
    D.cells = cells;
    W.showGhosts(cells.map((c) => ({ x: O.x0 + (c.x + 0.5) * s, y: O.y + (c.y + 0.5) * s, z: O.z0 + (c.z + 0.5) * s, ok: c.ok, shape: st.sel.shape, rot: st.sel.rot })));
    if (s !== 1) for (const gg of W.root.children) if (gg.userData && gg.userData.m && gg.visible) gg.scale.setScalar(s * 1.02);
    const okN = cells.filter((c) => c.ok).length, cut = cells.length - okN, free = B.unlimited || M.MATS[st.sel.mat].free;
    const C = hud.cost; C.style.display = 'block'; C.style.left = D.x + 'px'; C.style.top = D.y + 'px';
    C.innerHTML = `${okN} בלוקים · ${free ? 'חינם' : `${okN} ${M.MATS[st.sel.mat].he}`}${cut ? ` · <em>${cut} חסרים</em>` : ''}`;
    // a drag to the screen's edge turns the camera slowly (§11.4)
    if (D.x < 40) st.cam.yaw -= 0.01; else if (D.x > innerWidth - 40) st.cam.yaw += 0.01;
  }
  function commitRow(D) {
    hud.cost.style.display = 'none';
    if (!D.cells) { tap(D.x, D.y); return; }
    const [B] = curBoard(); const n = B.placeRow(D.cells, st.sel.shape, st.sel.rot, st.sel.mat);
    if (n) { sfx('grind', { level: 1 }); buzz([10, 20, 10]); if (B === plot) { if ((S.tut | 0) < 3) S.tut = 3; persist(); } else saveModel(); refreshHud(); }
    else { sfx('m3bad'); toast('אין כאן מקום לשורה', '⛔'); }
  }
  function dust(x, y) { const d = el('div', 'm-lbl m-spark', '✨'); d.style.left = x + 'px'; d.style.top = y + 'px'; root.appendChild(d); setTimeout(() => d.remove(), 450); }

  /* ── a tap while walking: the model table, a room's station, or walking to a spot on the ground ── */
  function tapWorld(x, y) {
    ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, viewCam);
    const hits = ray.intersectObjects([W.table, ...((W.root.children.find((c) => c.isGroup && c.children.some((n) => n.userData && n.userData.item)) || { children: [] }).children)], true);
    const tableHit = ray.intersectObject(W.table, true)[0];
    if (tableHit && tableHit.distance < 60) { openModel(); return; }
    // a room's main station (its first item): he walks to it and works 3 s (§3.2.3)
    const P = pick(plot, boardRay(x, y, org()));
    if (P && P.hit) {
      const it = plot.items.get(P.hit.join(','));
      const room = it && st.rooms.find((r) => r.recipe && r.cells.some(([a, b]) => a === P.hit[0] && b === P.hit[2]) && r.y === P.hit[1]);
      if (room && M.RECIPES.find((r) => r.id === room.recipe).items[0] === it.t) { workStation(room, P.hit); return; }
    }
    void hits;
    if (P && (P.ground || P.hit)) { const [cx, , cz] = P.cell; const wx = P1.x0 + cx + 0.5, wz = P1.z0 + cz + 0.5; if (walkable(wx, wz)) st.kohen.walkTo = { x: wx, z: wz }; }
  }
  function workStation(room, at) {
    const R = M.RECIPES.find((r) => r.id === room.recipe);
    const wx = P1.x0 + at[0] + 0.5, wz = P1.z0 + at[2] + 0.5;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ x: wx + a, z: wz + b })).find((p) => walkable(p.x, p.z));
    const go = () => {
      st.kohen.yaw = Math.atan2(wx - st.kohen.x, wz - st.kohen.z); st.kohen.busy = 3;
      try { K && K.play && K.play('Interact', { once: true }); } catch (e) { /* */ }
      sfx(R.id === 1 ? 'chisel' : R.id === 4 ? 'wood' : R.id === 8 ? 'hammer' : 'tool');
      setTimeout(() => {
        const given = S.roomDeco[R.id] | 0;
        if (given < (S.arrivals | 0) && decoTotal() < M.MAX_DECOS) { S.roomDeco[R.id] = S.arrivals | 0; S.decoInv[R.deco] = (S.decoInv[R.deco] | 0) + 1; persist(); sfx('find', { level: 2 }); buzz([10, 30, 10]); toast(`${M.DECOS[R.deco].he}: קישוט חדש! (בתפריט הקישוטים)`, '🌿'); }
        else toast('הקישוט הבא יוצא אחרי שהעגלה תביא חומר חדש מהמקדש', '🛒');
        refreshHud();
      }, 3000);
    };
    if (near) st.kohen.walkTo = { x: near.x, z: near.z, then: go }; else go();
  }
  const decoTotal = () => plot.decos.size + Object.values(S.decoInv).reduce((a, n) => a + (n | 0), 0);

  /* ── the rooms that appear (§3.2.3): the halo, the name, fireworks, the full-screen party; points once a recipe ── */
  async function checkNewRooms() {
    const now = new Set(st.rooms.filter((r) => r.recipe).map((r) => r.key + ':' + r.recipe));
    const fresh = st.rooms.filter((r) => r.recipe && !st.prevRooms.has(r.key + ':' + r.recipe));
    st.prevRooms = now;
    for (const r of fresh) {
      const R = M.RECIPES.find((x) => x.id === r.recipe);
      if (!S.recipes.includes(R.id)) {
        S.recipes.push(R.id); const pts = M.GRADE_PTS[R.grade]; persist();
        try { BASE.addPoints(pts, 'machane:room'); } catch (e) { /* */ }
        sfx('fanfare', { level: 3 }); buzz([20, 40, 20, 40]);
        await party(root, { title: `${R.he}!`, sub: 'החדר מוכן. נגיעה בתחנה = הכהן עובד בה ומוציא קישוט', pts });
      } else { sfx('chime', { level: 2 }); toast(`${R.he} עומד שוב`, '✨'); }
    }
  }

  /* ───────── the cart (§1.4) ───────── */
  async function cartArrives() {
    const mats = Object.entries(S.cart).filter(([, n]) => n > 0).map(([m]) => m);
    st.cam.fly = null;
    const bay = V(CAMP.unload.x, W.streetY(CAMP.unload.x, CAMP.unload.z), CAMP.unload.z);
    await flyCam({ t: bay.clone().add(V(0, 1, 0)), p: bay.clone().add(V(-14, 9, -12)) }, 1200);
    sfx('cart', { level: 2 });
    const hold = viewCam.position.clone(); st.cam.fly = { s: performance.now(), ms: 1e9, p0: hold, t0: bay.clone(), p1: hold.clone(), t1: bay.clone(), res: null };   // (the pose as rendered: the shared camera holds the follow camera's between frames)
    await W.cartVisit(mats);
    const got = M.unload(S); persist();
    for (const { mat, n } of got) { flyMat(mat); toast(`+${n} ${M.MATS[mat].he}`, '📦'); sfx('coinsIn', { level: 1 }); await new Promise((r) => setTimeout(r, 380)); }
    st.cam.fly = null;
    await flyCam(camPose(), 1300);
    refreshHud();
  }
  function flyMat(mat) {
    const s = hud.bar && hud.bar.slots[mat]; if (!s) return;
    const r = s.getBoundingClientRect(), f = el('div', 'm-fly'); f.style.background = M.MATS[mat].color; f.style.left = innerWidth / 2 + 'px'; f.style.top = innerHeight / 2 + 'px';
    root.appendChild(f); requestAnimationFrame(() => { f.style.transform = `translate(${r.left + r.width / 2 - innerWidth / 2}px,${r.top + 10 - innerHeight / 2}px) scale(.8)`; });
    setTimeout(() => { f.remove(); s.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 260 }); }, 720);
  }

  /* ───────── the modes ───────── */
  function setMode(m) {
    if (m === st.mode) { refreshHud(); return; }
    st.mode = m; closeSheets();
    if (m === 'walk') { W.showGhosts([]); W.setScaffold(false); st.kohen.h = 0; st.kohen.y = groundY(st.kohen.x, st.kohen.z); st.cam.dist = 17; W.hideBoard('arch'); }
    if (m === 'build') { st.cam.dist = Math.max(14, Math.min(st.cam.dist, 20)); st.cam.over = false; if ((S.tut | 0) < 3 && !hud.hand) { hud.hand = el('div', 'm-hand', '👆'); hud.hand.style.left = '50%'; hud.hand.style.top = '55%'; root.appendChild(hud.hand); toast('נגיעה = בלוק', '👆'); } }
    if (m === 'dagam') { st.cam.dist = 3.6; st.cam.pitch = 0.75; st.cam.over = false; }
    if (m === 'keshet') { st.cam.dist = 16; st.cam.pitch = 0.32; st.cam.over = false; st.cam.yaw = -Math.PI / 2; }
    if (m !== 'build' && hud.hand) { hud.hand.remove(); hud.hand = null; }
    plotRev = -1; refreshHud();
  }

  /* ── the model table (§3.3): a 20×20 board, height 12, no limit on material; 3 saved models; the challenge ── */
  function openModel() { modelSlot = modelSlot || 0; model.unpack(S.models[modelSlot] || null); setMode('dagam'); }
  function saveModel() { S.models[modelSlot] = model.pack(); persist(); }
  async function modelChallenge() {
    const ids = Object.keys(M.DAGAM).filter((id) => S.test || done().has(M.DAGAM[id].stage));
    if (!ids.length) { toast('אתגר הדגם נפתח אחרי שבונים מבנה במקדש', '🔒'); return; }
    const id = ids[0], D = M.DAGAM[id], r = M.checkModel(model, id);
    const sh = el('div', 'm-sheet'); const head = el('h2', '', `🏛 השווה למקור: ${esc(D.he)}<span class="m-sp"></span>`); head.appendChild(btn('', '✕', 'סגור', () => sh.remove())); sh.appendChild(head);
    const body = el('div', 'm-body'); body.style.display = 'block';
    const C = { green: '#3FAE4A', red: '#E03A2A', grey: '#9A9A9A' }, W2 = { green: 'תואם', red: 'סותר', grey: 'לא מוכרע במקור' };
    body.innerHTML = `<div class="rules">${r.rules.map((x) => `<span><i style="background:${C[x.v]}"></i><b>${W2[x.v]}</b> · ${esc(x.he)}${x.src ? ` <small>(${esc(x.src)})</small>` : ''}</span>`).join('')}</div>
      <div style="font:900 30px Heebo;color:#E9A92A;margin:8px 0">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</div><small>הכוכבים לפי הכללים הירוקים מתוך הירוקים והאדומים; האפורים לא נספרים. נשמרת התוצאה הטובה ביותר.</small>`;
    sh.appendChild(body); root.appendChild(sh);
    const pts = M.payModel(S, id, r.stars);
    if (pts) { persist(); try { BASE.addPoints(pts, 'machane:dagam'); } catch (e) { /* */ } sfx('fanfare', { level: 2 }); await party(root, { title: `${'★'.repeat(r.stars)} ${D.he}`, sub: 'הדגם שלך תואם למקור', pts, ms: 2000 }); }
  }

  /* ── the arch (§3.2.4): two pillars gap 3…5 apart, 5…9 wedge stones, "בדוק עומס", the keystone last ── */
  function openArch() {
    if (!M.keshetOpen(done()) && !S.test) { toast('אתגר הקשת נפתח אחרי שלב 12', '🔒'); return; }
    archGap = 3; resetArch(); setMode('keshet');
  }
  function resetArch() {
    const fr = M.archFrame(archGap); archB.w = fr.w; archB.cells.clear(); archB.items.clear(); archB.rev++; archOrder = [];
    st.archFr = fr; buildArchFrame(fr); redraw();
  }
  function buildArchFrame(fr) {
    const A = W.arch; while (A.children.length) A.remove(A.children[0]);
    const O = archOrg(); A.position.set(O.x0, O.y, O.z0); A.visible = true;
    const pil = W.std('#D8CFB6'); W.box(1, 3, 1, pil, 0.5, -1.5 + 0.0, 0.5, A); W.box(1, 3, 1, pil, fr.w - 0.5, -1.5, 0.5, A);
    W.box(fr.w + 2, 0.3, 3, W.std('#B89A70'), fr.w / 2, -3.15, 0.5, A);
    // the slots' light grid in the plane, the keystone's cell gold
    const gm = new T.LineBasicMaterial({ color: '#FFF4DA', transparent: true, opacity: 0.45 });
    for (let i = 0; i <= fr.w; i++) { const g = new T.BufferGeometry().setFromPoints([V(i, 0, 0.5), V(i, fr.rows, 0.5)]); A.add(new T.Line(g, gm)); }
    for (let j = 0; j <= fr.rows; j++) { const g = new T.BufferGeometry().setFromPoints([V(0, j, 0.5), V(fr.w, j, 0.5)]); A.add(new T.Line(g, gm)); }
    for (const [i, j] of M.keyCells(fr)) { const m = new T.Mesh(new T.PlaneGeometry(0.9, 0.9), new T.MeshBasicMaterial({ color: '#FFD45A', transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })); m.position.set(i + 0.5, j + 0.5, 0.5); A.add(m); }
    // the pillars hold the arch's frame 3 amot up: the board sits on them
    archB.h = fr.rows;
  }
  function archWhy(x, y, z) {
    const fr = st.archFr; if (!fr) return 'lock';
    if (z !== 0 || x < 0 || x >= fr.w || y < 0 || y >= fr.rows) return 'lock';
    if (archB.get(x, 0 + y, 0)) return 'occupied';
    const isKey = M.keyCells(fr).some(([i, j]) => i === x && j === y);
    if (isKey && archB.count() < 4) return 'key';
    if (archB.count() >= 9) return 'full';
    return '';
  }
  function archPlace(g) {
    const why = archWhy(g.x, g.y, g.z);
    if (why) { toast(why === 'key' ? 'אבן הראשה היא האחרונה שמניחים' : why === 'full' ? 'קשת היא 5 עד 9 אבנים' : 'כאן אי אפשר', '⛔'); sfx('m3bad'); return; }
    archB.cells.set(`${g.x},${g.y},0`, { s: 'wedge', r: 0, m: 'gazit' }); archB.rev++; archOrder.push([g.x, g.y]);
    sfx('thud', { level: 1 }); buzz(10); redraw(); clearArchColors();
  }
  let archCol = [];
  function clearArchColors() { for (const m of archCol) W.arch.remove(m); archCol = []; }
  async function archCheckNow() {
    const fr = st.archFr, stones = archOrder.slice(), r = M.archCheck(fr, stones);
    clearArchColors();
    const C = { green: '#4CE06A', yellow: '#F5D02E', red: '#F04A3A' };
    stones.forEach(([i, j], n) => { const m = new T.Mesh(new T.BoxGeometry(1.06, 1.06, 1.06), new T.MeshBasicMaterial({ color: C[r.colors[n]], transparent: true, opacity: 0.45, depthWrite: false })); m.position.set(i + 0.5, j + 0.5, 0.5); W.arch.add(m); archCol.push(m); });
    const keyLast = stones.length && M.keyCells(fr).some(([i, j]) => i === stones[stones.length - 1][0] && j === stones[stones.length - 1][1]);
    if (r.locked && keyLast) {
      sfx('joint', { level: 3 }); buzz([30, 30, 60]);
      const pts = S.keshet.paid ? 0 : 40; if (pts) { S.keshet.paid = true; persist(); try { BASE.addPoints(pts, 'machane:keshet'); } catch (e) { /* */ } }
      await party(root, { title: 'הקשת ננעלה!', sub: 'אבן הראשה במקומה, וכל האבנים נשענות', pts });
    } else if (!r.keyIn) toast('עוד חסרה אבן הראשה, העליונה שבאמצע. היא האחרונה.', '🔑');
    else { sfx('creak'); toast('האבנים הצהובות והאדומות: הוסיפו תמיכה', '🟨'); }
  }

  /* ───────── the screen layer ───────── */
  function buildRoot() {
    if (root) root.remove();
    root = el('div', 'mch'); root.dir = 'rtl'; document.body.appendChild(root);
    stageEl = el('div', 'm-stage'); root.appendChild(stageEl);
    stageEl.addEventListener('pointerdown', onDown); stageEl.addEventListener('pointermove', onMove);
    stageEl.addEventListener('pointerup', onUp); stageEl.addEventListener('pointercancel', onUp);
    stageEl.addEventListener('wheel', onWheel, { passive: false });
    hud = {};
    hud.ring = el('div', 'm-ring'); root.appendChild(hud.ring);
    hud.cost = el('div', 'm-cost'); root.appendChild(hud.cost);
    hud.saved = el('div', 'm-saved', '✔ נשמר'); root.appendChild(hud.saved);
    // the joystick (left thumb)
    const joy = el('div', 'm-joy', '<i></i>'); root.appendChild(joy); hud.joy = joy;
    let jid = null; const knob = joy.querySelector('i');
    const jset = (e) => { const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; } st.joy.x = Math.abs(dx) < 0.12 ? 0 : -dx; st.joy.y = Math.abs(dy) < 0.12 ? 0 : dy; knob.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; };
    joy.addEventListener('pointerdown', (e) => { e.stopPropagation(); jid = e.pointerId; try { joy.setPointerCapture(jid); } catch (er) { /* */ } jset(e); });
    joy.addEventListener('pointermove', (e) => { if (e.pointerId === jid) jset(e); });
    const jend = (e) => { if (e.pointerId !== jid) return; jid = null; st.joy.x = 0; st.joy.y = 0; knob.style.transform = ''; };
    joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
    hud.top = el('div', 'm-top'); root.appendChild(hud.top);
    hud.right = el('div', 'm-right'); root.appendChild(hud.right);
    hud.bar = stockBar(root, (m) => { st.sel = { ...st.sel, kind: 'block', mat: m }; sfx('tap'); refreshHud(); });
    hud.shapes = el('div', 'm-shapes'); root.appendChild(hud.shapes);
    refreshHud();
  }
  function closeSheets() { if (root) root.querySelectorAll('.m-sheet,.m-ask').forEach((s) => s.remove()); }
  function refreshHud() {
    if (!root) return;
    const m = st.mode, building = m === 'build' || m === 'dagam' || m === 'keshet';
    // top: back to the Temple, the mode's exit, the book, the arch, the table
    const top = hud.top; top.innerHTML = '';
    top.appendChild(btn('', '⛪ למקדש', 'חזרה למקדש', () => exit()));
    if (m === 'walk') top.appendChild(btn('g', '🔨 לבנות', 'מצב בנייה', () => setMode('build')));
    else top.appendChild(btn('y', '✔ סיום', 'סיום', () => { if (m === 'dagam') saveModel(); setMode('walk'); }));
    const openR = M.recipesOpen(done()), newR = openR.filter((id) => !S.seenRecipes.includes(id)).length;
    const bk = btn('', '📜', 'ספר המתכונים', () => { closeSheets(); recipeBook(root, { open: openR, paid: S.recipes, seen: S.seenRecipes }); S.seenRecipes = openR.slice(); persist(); refreshHud(); });
    if (newR) bk.appendChild(el('span', 'm-dot', String(newR))); top.appendChild(bk);
    if (m !== 'dagam') top.appendChild(btn('', '🧱 שולחן הדגמים', 'שולחן הדגמים', () => openModel()));
    if ((M.keshetOpen(done()) || S.test === 'c') && m !== 'keshet') top.appendChild(btn('', '🌉 קשת', 'אתגר הקשת', () => openArch()));
    top.appendChild(el('span', 'm-sp'));
    const T2 = M.TIERS[tier()];
    top.appendChild(el('span', 'm-pill', m === 'dagam' ? `🧱 דגם ${modelSlot + 1}/3 · חומר בלי הגבלה` : m === 'keshet' ? `🌉 קשת · ${archOrder.length} אבנים (5–9)` : `🏕 המגרש שלי · ${T2.area}×${T2.area} · גובה ${T2.h} · ${plot.count()}/${M.MAX_BLOCKS}`));
    // right: rotate, up / down, row, undo, redo — or the table's and the arch's own
    const R = hud.right; R.innerHTML = '';
    if (building && m !== 'keshet') {
      const r1 = el('div', 'm-row2');
      r1.appendChild(btn('', '↻', 'סיבוב', () => { st.sel.rot = (st.sel.rot + 1) % 4; sfx('tap'); }));
      if (m === 'build') { r1.appendChild(btn('', '▲', 'עלייה על הפיגום', () => upDown(1))); r1.appendChild(btn('', '▼', 'ירידה', () => upDown(-1))); }
      R.appendChild(r1);
      const r2 = el('div', 'm-row2');
      r2.appendChild(btn(S.row ? 'm-on' : '', '⇶ שורה', 'מצב שורה', () => { S.row = !S.row; persist(); sfx('tap'); refreshHud(); }));
      const [B] = curBoard();
      r2.appendChild(btn(B.undo.length ? '' : 'm-dim', '↶', 'בטל', () => { if (B.doUndo()) { sfx('swoosh'); B === plot ? persist() : saveModel(); refreshHud(); } else if (B.undo.length) toast('אין מספיק חומר כדי לבטל את הפירוק', '🛒'); }));
      r2.appendChild(btn(B.redo.length ? '' : 'm-dim', '↷', 'חזור', () => { if (B.doRedo()) { sfx('swoosh'); B === plot ? persist() : saveModel(); refreshHud(); } }));
      R.appendChild(r2);
      if (m === 'build') {
        const r3 = el('div', 'm-row2');
        r3.appendChild(btn(st.sel.kind === 'item' ? 'm-on' : '', '🪑 פריטים', 'פריטים', () => { closeSheets(); itemsMenu(root, { inv: S.inv, sel: st.sel.t, onPick: (t) => { st.sel = { ...st.sel, kind: 'item', t }; refreshHud(); } }); }));
        const dk = btn(st.sel.kind === 'deco' ? 'm-on' : '', '🌿', 'קישוטים', () => { closeSheets(); itemsMenu(root, { deco: true, decoInv: S.decoInv, shop: M.SHOP_DECOS, sel: st.sel.t, onPick: (t, have) => { if (have) { st.sel = { ...st.sel, kind: 'deco', t }; refreshHud(); } else buyDeco(t); } }); });
        const dn = Object.values(S.decoInv).reduce((a, n) => a + (n | 0), 0); if (dn) dk.appendChild(el('span', 'm-dot', String(dn)));
        r3.appendChild(dk); R.appendChild(r3);
      }
      if (m === 'dagam') {
        const r3 = el('div', 'm-row2');
        for (let i = 0; i < 3; i++) r3.appendChild(btn(modelSlot === i ? 'm-on' : '', String(i + 1), `דגם ${i + 1}`, () => { saveModel(); modelSlot = i; model.unpack(S.models[i] || null); refreshHud(); }));
        R.appendChild(r3);
        const r4 = el('div', 'm-row2');
        r4.appendChild(btn('', '🗑', 'למחוק את הדגם', async () => { if (await ask(root, 'למחוק את הדגם?', 'כן, למחוק', 'לא')) { model.unpack(null); saveModel(); refreshHud(); } }));
        r4.appendChild(btn('y', '🏛 השווה למקור', 'אתגר הדגם', () => modelChallenge()));
        R.appendChild(r4);
      }
    }
    if (m === 'keshet') {
      const r1 = el('div', 'm-row2');
      for (const g of [3, 4, 5]) r1.appendChild(btn(archGap === g ? 'm-on' : '', `${g} אמות`, `מרחק ${g}`, () => { archGap = g; resetArch(); refreshHud(); }));
      R.appendChild(r1);
      const r2 = el('div', 'm-row2');
      r2.appendChild(btn('', '↺ מההתחלה', 'מההתחלה', () => { resetArch(); refreshHud(); }));
      r2.appendChild(btn('y', '⚖ בדוק עומס', 'בדוק עומס', () => archCheckNow()));
      R.appendChild(r2);
    }
    // the stock bar and the shapes (build and model modes)
    const showBar = building && m !== 'keshet';
    hud.bar.el.style.display = showBar ? '' : 'none';
    hud.bar.update(m === 'dagam' ? Object.fromEntries(M.MAT_ORDER.map((k) => [k, 999])) : S.inv, st.sel.kind === 'block' ? st.sel.mat : null);
    if (m === 'dagam') for (const s of Object.values(hud.bar.slots)) s.querySelector('.n').textContent = '∞';
    const SH = hud.shapes; SH.innerHTML = ''; SH.style.display = showBar ? '' : 'none';
    for (const s of M.SHAPES) SH.appendChild(btn(st.sel.kind === 'block' && st.sel.shape === s ? 'm-on' : '', SHAPE_ICO[s], M.SHAPE_HE[s], () => { st.sel = { ...st.sel, kind: 'block', shape: s }; sfx('tap'); refreshHud(); }));
    hud.joy.style.display = m === 'dagam' || m === 'keshet' ? 'none' : '';
  }
  function upDown(d) {
    const k = st.kohen;
    if (!inPlot(k.x, k.z)) { toast('הפיגום עומד רק בתוך המגרש', '🪜'); return; }
    const nh = Math.max(0, Math.min(plot.h - 1, k.h + d));
    if (nh === k.h) { toast(d > 0 ? 'גובה מקסימלי' : 'כבר על הקרקע', d > 0 ? '⛔' : '🪜'); return; }
    const bx = Math.floor(k.x - P1.x0), bz = Math.floor(k.z - P1.z0);
    if (d > 0 && (plot.get(bx, nh + 1, bz) || plot.get(bx, nh, bz))) { toast('יש בלוק מעל הראש', '⛔'); return; }
    k.h = nh; k.y = groundY(k.x, k.z) + k.h; sfx('wood'); W.setScaffold(k.h > 0, k.x, groundY(k.x, k.z), k.z, k.h);
  }
  async function buyDeco(t) {
    const D = M.DECOS[t]; if (!D || !M.SHOP_DECOS.includes(t)) return;
    if (decoTotal() >= M.MAX_DECOS) { toast('הגעת ל־60 קישוטים', '⛔'); return; }
    const p = BASE.purse(); if ((p.dinars | 0) < D.price) { toast(`צריך ${D.price} דינר. דינרים באים מנקודות של עבודה במקדש`, '🪙'); return; }
    if (!(await ask(root, `לקנות ${D.he} ב־${D.price} דינר?`, 'לקנות', 'לא עכשיו'))) return;
    const r = BASE.spend(`machane:${t}:${Date.now()}`, D.price);
    if (r && r.ok) { S.decoInv[t] = (S.decoInv[t] | 0) + 1; persist(); sfx('dinar'); st.sel = { ...st.sel, kind: 'deco', t }; refreshHud(); toast(`${D.he} במלאי הקישוטים`, '🌿'); }
    else toast('הקנייה לא עברה', '⛔');
  }
  function toast(text, ico) {
    if (!root) return; root.querySelectorAll('.m-toast').forEach((t) => t.remove());
    const t = el('div', 'm-toast', `<span style="font-size:22px">${ico || 'ℹ'}</span><span>${esc(text)}</span>`); root.appendChild(t); setTimeout(() => t.remove(), 2400);
  }
  let savedT = 0; function flashSaved() { if (!hud.saved) return; hud.saved.style.opacity = '1'; clearTimeout(savedT); savedT = setTimeout(() => { if (hud.saved) hud.saved.style.opacity = '0'; }, 900); }
  /* ── the labels over the world: rooms' names, "חסר: …", "החדר לא סגור", the stations' spark, the plot's sign ── */
  function placeLabels() {
    if (!root) return;
    const want = new Map(), O = org();
    if (st.mode === 'walk' || st.mode === 'build') {
      for (const r of st.rooms) if (r.recipe) {
        const R = M.RECIPES.find((x) => x.id === r.recipe);
        want.set('r' + r.key, { x: O.x0 + r.centre.x, y: O.y + r.y + 2.6, z: O.z0 + r.centre.z, html: esc(R.he), cls: 'm-lbl m-gold' });
        const st0 = [...plot.items.entries()].find(([k, it]) => { const [x, y, z] = k.split(',').map(Number); return y === r.y && it.t === R.items[0] && r.cells.some(([a, b]) => a === x && b === z); });
        if (st0 && (S.roomDeco[R.id] | 0) < (S.arrivals | 0)) { const [x, y, z] = st0[0].split(',').map(Number); want.set('s' + r.key, { x: O.x0 + x + 0.5, y: O.y + y + 1.4, z: O.z0 + z + 0.5, html: '✨', cls: 'm-lbl m-spark' }); }
      }
      for (const s of st.signs) want.set('g' + s.text + s.at.x + s.at.z, { x: O.x0 + s.at.x, y: O.y + s.at.y + 2.4, z: O.z0 + s.at.z, html: (s.kind === 'miss' ? '🧩 ' : s.kind === 'open' ? '🚪 ' : '📏 ') + esc(s.text), cls: 'm-lbl' });
    }
    for (const [k, e] of labels) if (!want.has(k)) { e.remove(); labels.delete(k); }
    const v = new T.Vector3();
    for (const [k, w] of want) {
      let e = labels.get(k); if (!e) { e = el('div', w.cls, w.html); root.insertBefore(e, hud.top); labels.set(k, e); }
      v.set(w.x, w.y, w.z).project(viewCam);
      const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      e.style.display = on ? '' : 'none';
      if (on) { e.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(0) + 'px'; e.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(0) + 'px'; }
    }
  }

  /* ───────── the base: the stars → the cart, the summary's line, the home slot ───────── */
  let lastCredit = null;
  BASE.on('summary', (o) => {
    try {
      if (!o || !o.game || o.noWork) { lastCredit = null; return; }
      const c = M.creditStars(S, o.game, o.lv || 1, o.stars | 0, o.stage);
      lastCredit = c.n ? { o, ...c } : null;
      if (c.n) M.save(store, S);
    } catch (e) { lastCredit = null; }
  });
  BASE.summaryRows((o) => (lastCredit && lastCredit.o === o && isOpen() ? [{ label: `+${lastCredit.n} ${M.MATS[lastCredit.mat].he} למחנה`, value: '🛒', gold: true }] : []));
  let slotOn = false;
  const ICON = '<svg class="b41-ico" viewBox="0 0 48 48" width="40" height="40"><path d="M6 40h36" stroke="#5E3E22" stroke-width="4" stroke-linecap="round"/><rect x="9" y="26" width="10" height="10" fill="#9A8A74" stroke="#3A2814" stroke-width="2"/><rect x="19" y="26" width="10" height="10" fill="#E4DCC6" stroke="#3A2814" stroke-width="2"/><rect x="14" y="16" width="10" height="10" fill="#9A6A3E" stroke="#3A2814" stroke-width="2"/><path d="M31 36V18l6-6 6 6v18" fill="#F6F3EA" stroke="#3A2814" stroke-width="2"/></svg>';
  function slotCheck() {
    if (slotOn || !isOpen()) return;
    slotOn = true;
    BASE.homeSlot('camp', { label: 'המחנה שלי', icon: ICON, side: 'left', badge: () => (!S.seenOpen || M.cartSize(S) > 0 ? 1 : 0), onTap: () => { try { BASE.closeHome(); } catch (e) { /* */ } setTimeout(() => enter(), 120); } });
  }
  setInterval(() => { try { slotCheck(); if (W && !W.root.visible === isOpen()) W.root.visible = isOpen(); } catch (e) { /* */ } }, 1500);

  /* ── keys (a PC): WASD / arrows walk, Q / E turn the camera, Esc leaves ── */
  addEventListener('keydown', (e) => { if (!st.on) return; const k = e.key.toLowerCase(); if (k === 'escape') { if (st.mode !== 'walk') setMode('walk'); else exit(); return; } if (k === 'q') st.cam.yaw -= 0.12; if (k === 'e') st.cam.yaw += 0.12; if (k === 'r') st.sel.rot = (st.sel.rot + 1) % 4; st.keys.add(k); });
  addEventListener('keyup', (e) => st.keys.delete(e.key.toLowerCase()));

  /* ── the links (§10) ── */
  function hashGo() {
    if (!/#machane\b/.test((location && location.hash) || '')) return;
    let n = 0; const t = setInterval(() => {
      n++; const g = gameOf(), ld = document.getElementById('load');
      if ((g && !ld) || n > 120) { clearInterval(t); setTimeout(() => enter({ force: true }), 800); }
    }, 500);
  }
  hashGo();
  requestAnimationFrame(frame);

  const api = {
    enter: (o) => enter({ force: true, ...(o || {}) }), exit, setMode, openModel, openArch,
    state: () => ({ k3: K && K.state ? K.state() : null, cartBusy: !!(W && W.cartBusy), camAt: camera.position.toArray().map(Math.round), viewAt: viewCam.position.toArray().map(Math.round), on: st.on, mode: st.mode, tier: tier(), open: isOpen(), inv: { ...S.inv }, cart: { ...S.cart }, blocks: plot.count(), items: plot.items.size, decos: plot.decos.size, rooms: st.rooms.map((r) => ({ recipe: r.recipe, n: r.cells.length, y: r.y })), signs: st.signs.map((s) => s.text), recipes: S.recipes.slice(), kohen: { ...st.kohen, walkTo: null }, cam: { dist: st.cam.dist, over: st.cam.over, fly: !!st.cam.fly }, tut: S.tut, arrivals: S.arrivals, keshet: { ...S.keshet, stones: archOrder.length }, dagam: { ...S.dagam }, models: S.models.map((m) => (m ? m.blocks.length : 0)) }),
    // robots: place / remove in board cells, pick a material / shape / item, check the arch / the model
    place: (x, y, z, shape = 'full', mat = 'even') => { const r = plot.place(x, y, z, shape, 0, mat); if (r.ok) persist(); return r; },
    item: (x, y, z, t) => { const r = plot.placeItem(x, y, z, t, 0); if (r.ok) persist(); return r; },
    remove: (x, y, z) => { const r = plot.remove(x, y, z); if (r.ok) persist(); return r; },
    select: (o) => { st.sel = { ...st.sel, ...o }; refreshHud(); },
    archPut: (i, j) => archPlace({ x: i, y: j, z: 0 }), archCheck: () => archCheckNow(),
    modelPut: (x, y, z) => { const r = model.place(x, y, z, 'full', 0, 'gazit'); saveModel(); return r; }, modelCheck: () => modelChallenge(),
    credit: (k, lv, stars) => { const c = M.creditStars(S, k, lv, stars); persist(); return c; },
    cart: () => cartArrives(), tap: (x, y) => tap(x, y), aim: (x, y) => { const g = aimGhost(x, y); return g && { x: g.x, y: g.y, z: g.z, ok: g.ok, why: g.why, hit: g.P && g.P.hit, ground: g.P && g.P.ground, out: g.P && g.P.out }; }, cam: (o) => Object.assign(st.cam, o || {}), board: () => plot, world: () => W, M, ground: (x, z) => host.ground(x, z),
  };
  try { globalThis.__MCH = api; } catch (e) { /* */ }
  return api;
}
