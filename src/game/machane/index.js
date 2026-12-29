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
import { giborA } from '../dmuyot/gibor.js';   // ── m168h ──

const CAMP = BOOK.camp, P1 = CAMP.plots[1];
const LS = (() => { try { return globalThis.localStorage || null; } catch (e) { return null; } })();
const SS = (() => { try { return globalThis.sessionStorage || null; } catch (e) { return null; } })();
const memStore = { m: {}, getItem(k) { return this.m[k] || null; }, setItem(k, v) { this.m[k] = v; } };

/** a small stone arch, for the buttons (a modern steel bridge stood there) */
const ARCH = '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px" aria-hidden="true"><path d="M2 22V12a10 10 0 0 1 20 0v10h-5V12a5 5 0 0 0-10 0v10z" fill="#D8C49A" stroke="#5A4526" stroke-width="1.5"/><path d="M12 2v5M4.5 5.5l4 3.5M19.500 5.500l-4 3.500M2 14h5M17 14h5" stroke="#5A4526" stroke-width="1.200"/></svg>';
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
    sel: { kind: 'block', mat: 'even', shape: 'full', rot: 0, t: null, f: 0 }, pick: false, plan: null, hl: null, joy: { x: 0, y: 0 }, keys: new Set(),
    saved: null, rooms: [], signs: [], ghost: null, rev: -1, prevRooms: new Set(), tutBlocks: 0,
  };
  if (S.kohen && Number.isFinite(S.kohen[0])) { [st.kohen.x, st.kohen.z, st.kohen.h, st.kohen.yaw] = S.kohen; st.kohen.h = 0; }

  /* ── the kohen: a second instance of the game's own figure (rigged glTF), only while in the camp ── */
  let K = null, kReady = false;
  function kohen() {
    if (K) return K;
    const keep = globalThis.__HERO35;
    K = createHero35({ id: giborA(), noScale: true, vary: false, THREE: T, scene: host.scene, S: { heroXYZ: (hp) => { hp.x = st.kohen.x; hp.y = st.kohen.y; hp.z = st.kohen.z; hp.yaw = st.kohen.yaw; hp.vis = st.on; } } });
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
  function walkable(x, z, h = st.kohen.h) {
    const B = CAMP.box, U = CAMP.unload;
    const inCamp = x > B.x0 + 0.4 && x < B.x1 - 0.4 && z > B.z0 + 0.4 && z < B.z1 + 0.6;
    const inBay = x > U.x0 && x < U.x1 && z > B.z1 - 1 && z < U.z1;
    if (!inCamp && !inBay) return false;
    for (const p of Object.values(CAMP.plots)) if (p.n !== 1 && x > p.x0 + 0.6 && x < p.x1 - 0.6 && z > p.z0 + 0.6 && z < p.z1 - 0.6) return false;
    if (inPlot(x, z)) { const bx = Math.floor(x - P1.x0), bz = Math.floor(z - P1.z0); if (plot.get(bx, h, bz) || plot.get(bx, h + 1, bz) || plot.items.has(`${bx},${h},${bz}`)) return false; }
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
    document.body.classList.add('mch-on'); try { host.renderer.domElement.classList.add('mch-keep'); } catch (e) { /* */ }
    buildRoot(); showStand();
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
    if (!st.on || st.leaving) return;
    if (TEST && TEST[1] === 'dagam') openModel();
    else if (TEST && TEST[1] === 'keshet') openArch();
    else if ((S.tut | 0) < 3) setMode('build');
    refreshHud();
  }
  async function exit() {
    if (!st.on || st.leaving) return;
    st.leaving = true;
    closeSheets(); if (st.crates) st.crates.finish();
    if (st.mode !== 'walk') setMode('walk');
    S.kohen = [st.kohen.x, st.kohen.z, 0, st.kohen.yaw]; persist();
    st.cam.over = true;
    const back = st.saved; await flyCam({ p: back.p.clone(), t: back.t.clone() }, 2200);
    st.on = false; st.leaving = false; st.cam.cur = null; st.cam.lastT = null;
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
    else if (st.mode === 'keshet') { const o = archOrg(); const w = (archB.w || 5) / 2, side = c.dist * 0.27; t = V(o.x0 + w + Math.sin(c.yaw) * side, o.y + 1.2, o.z0 + 0.5 - Math.cos(c.yaw) * side); }   /* (the arch stands in the free left half: the buttons lay on its right side) */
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
    if (plotRev !== plot.rev || modelRev !== model.rev) redraw();   /* (the table's stones too: they were counted and never drawn) */
    if (!st.on) return;
    tick++;
    if (K) { K.update(dt); }
    walk(dt);
    if (tick % 2 === 0) { placeLabels(); placeHand(); }
    if (st.hl && st.mode === 'dagam') { const blink = 0.75 + 0.25 * Math.sin(performance.now() / 160); for (const g of W.root.children) if (g.userData && g.userData.m && g.visible) g.userData.m.material.opacity = 0.35 + 0.35 * blink; }
    else if (st.mode === 'build' || st.mode === 'dagam' || st.mode === 'keshet') { if (!drag && !st.cam.fly) aimGhost(innerWidth * (st.mode === 'keshet' ? 0.27 : 0.5), innerHeight * (st.mode === 'build' ? 0.36 : 0.5), true); }   // (in build mode a little over his head: the ground in front of him, not under him)
  }
  function tryWorld() { const g = gameOf(); if (!g) return; try { world(); redraw(); } catch (e) { console.warn('[machane] world', e && e.message); } }
  let plotRev = -1, modelRev = -1;
  function redraw() {
    plotRev = plot.rev; modelRev = model.rev; const O = org();
    W.drawBoard('plot', plot, O);
    if (st.mode === 'dagam' || st.on) { const t = tableOrg(); const D = W.drawBoard('model', model, t); D.grp.scale.setScalar(t.s); }
    if (st.mode === 'keshet' || standing) W.drawBoard('arch', archB, archOrg()); else W.hideBoard('arch');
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
    else if (inPlot(nx, nz) && stepUp(nx, nz)) { k.x = nx; k.z = nz; }
    k.yaw = Math.atan2(mx, mz);
    if (!inPlot(k.x, k.z) && k.h) { k.h = 0; k.scaf = false; refreshHud(); }
    if (inPlot(k.x, k.z) && k.h > 0 && !k.scaf) { const bx = Math.floor(k.x - P1.x0), bz = Math.floor(k.z - P1.z0); if (!standOn(plot.get(bx, k.h - 1, bz))) { let y = k.h - 1; while (y > 0 && !standOn(plot.get(bx, y - 1, bz))) y--; k.h = y; } }   // (off a step: down to what is under him)
    k.y = groundY(k.x, k.z) + k.h;
    if (st.mode === 'build') W.setScaffold(k.h > 0 && k.scaf, k.x, groundY(k.x, k.z), k.z, k.h);
  }

  /* ── a step of one block (build 149 review, Minecraft's auto-jump): walking into a block whose top is free for 2, he stands on it ── */
  const standOn = (c) => !!c;
  function stepUp(x, z) {
    const k = st.kohen, bx = Math.floor(x - P1.x0), bz = Math.floor(z - P1.z0), c = plot.get(bx, k.h, bz);
    if (!c || plot.items.has(`${bx},${k.h},${bz}`) || k.h + 1 >= plot.h) return false;
    if (plot.get(bx, k.h + 1, bz) || plot.get(bx, k.h + 2, bz)) return false;
    k.h += 1; k.scaf = false; sfx('tap'); W.setScaffold(false); return true;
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
      if (y >= 0 && x >= 0 && z >= 0 && x < B.w && z < B.d && (B.cells.has(`${x},${y},${z}`) || B.items.has(`${x},${y},${z}`) || B.decos.has(`${x},${y},${z}`))) return { hit: [x, y, z], n, cell: [x + n[0], y + n[1], z + n[2]], t: tmin };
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
    let [x, y, z] = P.cell; const sel = st.sel, s = O.s || 1;
    // the halves by the finger (build 149 review): the low half on a top or on the ground, the high one under a ceiling; on a side, the
    // half the finger touches; a half on a half's free side fills its cell
    let shape = sel.shape;
    if (st.mode !== 'keshet' && sel.kind === 'block' && (shape === 'lo' || shape === 'hi')) {
      if (!P.hit || P.ground) shape = 'lo';
      else if (P.n[1] === 1) { const c = B.get(...P.hit); if (c && c.s === 'lo') { [x, y, z] = P.hit; shape = 'hi'; } else shape = 'lo'; }
      else if (P.n[1] === -1) { const c = B.get(...P.hit); if (c && c.s === 'hi') { [x, y, z] = P.hit; shape = 'lo'; } else shape = 'hi'; }
      else { const hy = R0.o[1] + R0.d[1] * (P.t || 0), fr = hy - Math.floor(hy); shape = fr >= 0.5 ? 'hi' : 'lo'; }
    }
    let ok, why;
    if (st.mode === 'keshet') { why = archWhy(x, y, z); ok = !why; }
    else if (sel.kind === 'item') { why = B.canItem(x, y, z, sel.t); ok = !why; }
    else if (sel.kind === 'deco') { why = B.canItem(x, y, z, null) || ((S.decoInv[sel.t] | 0) > 0 ? '' : 'mat'); ok = !why; }
    else { why = B.why(x, y, z, shape, sel.mat); ok = !why; }
    if (st.pick) { ok = !!P.hit; why = ok ? '' : 'pick'; }
    st.ghost = { x, y, z, ok, why, P, shape };
    if (st.pick && P.hit) { const [hx, hy, hz] = P.hit; W.showGhosts([{ x: O.x0 + (hx + 0.5) * s, y: O.y + (hy + 0.5) * s, z: O.z0 + (hz + 0.5) * s, ok: true, shape: 'full', rot: 0 }]); }
    else W.showGhosts([{ x: O.x0 + (x + 0.5) * s, y: O.y + (y + 0.5) * s, z: O.z0 + (z + 0.5) * s, ok, shape: st.mode === 'keshet' ? 'wedge' : sel.kind === 'block' ? shape : 'full', rot: sel.rot, item: sel.kind !== 'block' }]);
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
    if (st.hl && !(st.hl.keep > performance.now())) clearHl();
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: false, kind: 'tap', yaw: st.cam.yaw, pitch: st.cam.pitch };
    const building = st.mode === 'build' || st.mode === 'dagam' || st.mode === 'keshet';
    if (building) {
      const g = aimGhost(e.clientX, e.clientY);
      if (st.mode !== 'keshet' && S.row && st.sel.kind === 'block' && !st.pick && g && g.P) { drag.kind = 'row'; drag.start = g; drag.axis = null; }
      startHold(e.clientX, e.clientY);
    }
  }
  function onMove(e) {
    const p = ptrs.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
    if (pinch && ptrs.size >= 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); zoomTo(pinch.dist * pinch.d / Math.max(20, d), pinch); return; }
    if (!drag || drag.id !== e.pointerId) return;
    drag.x = e.clientX; drag.y = e.clientY;
    const mv = Math.hypot(drag.x - drag.x0, drag.y - drag.y0);
    if (mv > 10) { drag.moved = true; cancelHold(); }
    if (drag.kind === 'erase') { eraseAt(drag.x, drag.y); return; }
    if (drag.kind === 'removed') return;
    if (drag.kind === 'row') { if (drag.moved) rowPreview(); return; }
    if (drag.moved) { drag.kind = 'cam'; st.cam.yaw = drag.yaw + (drag.x - drag.x0) * 0.008; st.cam.pitch = Math.max(0.08, Math.min(1.35, drag.pitch + (drag.y - drag.y0) * 0.006)); if (st.mode !== 'walk') aimGhost(drag.x, drag.y); }
  }
  function onUp(e) {
    ptrs.delete(e.pointerId);
    if (pinch) { if (ptrs.size < 2) pinch = null; return; }
    if (!drag || drag.id !== e.pointerId) return;
    const D = drag; drag = null; cancelHold();
    if (D.kind === 'row' && D.moved) { commitRow(D); return; }
    if (D.kind === 'removed' || D.kind === 'erase') { if (D.erased > 1) { curBoard()[0].groupUndo(D.erased); refreshHud(); toast(`פורקו ${D.erased} · ↶ מחזיר הכול`, '🧹'); } return; }
    if (!D.moved) { hud.cost.style.display = 'none'; tap(D.x, D.y); }   // (review round 2: one rule at the release — not removed yet = it places; no gap at all)   // (review: a touch up to 0.5 s places; the removal comes at 0.55 s — no dead gap between them)
  }
  /** the system took the touch away (app switch, lost capture): clear it, never place and never remove (review round 3) */
  function onCancel(e) {
    ptrs.delete(e.pointerId);
    if (pinch && ptrs.size < 2) pinch = null;
    if (!drag || drag.id !== e.pointerId) return;
    const D = drag; drag = null; cancelHold(); hud.cost.style.display = 'none';
    if (D.kind === 'row') W.showGhosts([]);
    if ((D.kind === 'removed' || D.kind === 'erase') && D.erased > 1) { curBoard()[0].groupUndo(D.erased); refreshHud(); }
  }
  function startHold(x, y) {
    cancelHold(); const ring = hud.ring; const t0 = performance.now();
    holdT = setInterval(() => {
      const u = (performance.now() - t0 - 200) / 350; if (u < 0) return;
      ring.style.display = 'block'; ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.style.setProperty('--p', Math.min(100, u * 100).toFixed(0) + '%');
      if (u >= 1) {
        cancelHold(); const r = removeAt(x, y);
        // keep the finger down and drag: every block under it comes off too (the erase brush, build 149 review); an item is lifted to move
        if (drag && r && r.ok) { drag.kind = r.what === 'block' && st.mode !== 'keshet' ? 'erase' : 'removed'; drag.erased = 1; drag.lastHit = r.at; }
      }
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
  const PLACE_SFX = { even: 'thud', gevil: 'thud', gazit: 'chisel', etz: 'wood', sid: 'brush', nechoshet: 'bell' };
  function tap(x, y) {
    if (st.mode === 'walk') { tapWorld(x, y); return; }
    const g = aimGhost(x, y); if (!g) return;
    if (st.mode === 'keshet') { if (archB.get(g.x, g.y, 0)) { archExplain(g.x, g.y); return; } archPlace(g); return; }
    const [B] = curBoard();
    // the dropper (🎯, Minecraft's pick block): a touch on a block takes its material, shape, way and finish
    if (st.pick) {
      st.pick = false; const h = g.P && g.P.hit; const k = h && h.join(',');
      const c = h && B.get(...h), it = k && B.items.get(k), d = k && B.decos.get(k);
      if (c && c.s === 'dbl') { const R0 = boardRay(x, y, curBoard()[1]), hy = R0.o[1] + R0.d[1] * (g.P.t || 0), top = hy - Math.floor(hy) >= 0.5 && g.P.n[1] !== -1 || g.P.n[1] === 1; st.sel = { ...st.sel, kind: 'block', mat: top ? c.m2 : c.m, shape: top ? 'hi' : 'lo', rot: 0, f: c.f | 0 }; toast(`נבחר: ${M.MATS[st.sel.mat].he} · ${M.SHAPE_HE[st.sel.shape]}`, '🎯'); }
      else if (c) { st.sel = { ...st.sel, kind: 'block', mat: c.m, shape: c.s === 'wedge' ? 'full' : c.s, rot: c.r | 0, f: c.f | 0 }; toast(`נבחר: ${M.MATS[st.sel.mat].he} · ${M.SHAPE_HE[st.sel.shape]}`, '🎯'); }
      else if (it) { st.sel = { ...st.sel, kind: 'item', t: it.t, rot: it.r | 0 }; toast(`נבחר: ${M.ITEMS[it.t].he}`, '🎯'); }
      else if (d) { st.sel = { ...st.sel, kind: 'deco', t: d.t, rot: d.r | 0 }; toast(`נבחר: ${M.DECOS[d.t].he}`, '🎯'); }
      else toast('הטפטפת: נוגעים בבלוק קיים', '🎯');
      sfx('tap'); refreshHud(); return;
    }
    let r;
    if (st.sel.kind === 'item') { r = B.placeItem(g.x, g.y, g.z, st.sel.t, st.sel.rot); }
    else if (st.sel.kind === 'deco') r = B.placeDeco(g.x, g.y, g.z, st.sel.t, st.sel.rot);
    else r = B.place(g.x, g.y, g.z, g.shape || st.sel.shape, st.sel.rot, st.sel.mat, { f: st.sel.f | 0 });
    if (r.ok && st.lifted && st.sel.kind !== 'block') { B.groupMove(); st.lifted = false; }   // (a move is one step: ↶ puts it back)
    if (r.ok) {
      sfx(st.sel.kind === 'block' ? PLACE_SFX[st.sel.mat] || 'thud' : 'pop', { level: 1 }); buzz(10); dust(x, y);
      if (B === plot) { st.tutBlocks++; if ((S.tut | 0) < 3) { S.tut = (S.tut | 0) + 1; if (S.tut >= 3) { if (hud.hand) { hud.hand.remove(); hud.hand = null; } toast('לחיצה ארוכה על אבן מורידה אותה', '✋'); } } planTick([[g.x, g.y, g.z]]); persist(); }
      else saveModel();
      refreshHud();
    } else { sfx('m3bad'); toast(WHY[r.why] || 'אי אפשר כאן', r.why === 'mat' ? '🛒' : '⛔'); }
  }
  function removeAt(x, y) {
    const [B] = curBoard(); const P = st.mode === 'keshet' ? { hit: [0, 0, 0] } : pick(B, boardRay(x, y, curBoard()[1]));
    if (!P || !P.hit) return null;
    if (st.mode === 'keshet') { const g = aimGhost(x, y); if (!g || !archB.get(g.x, g.y, 0)) return null; const [i, j] = [g.x, g.y]; archB.remove(i, j, 0, { noUndo: true }); archOrder = archOrder.filter(([a, b]) => !(a === i && b === j)); clearArchColors(); redraw(); archLive(); return { ok: true, what: 'stone' }; }
    const r = B.remove(...P.hit);
    if (r.ok) {
      sfx('pop', { level: 1 }); buzz(14); if (B === plot) persist(); else saveModel();
      // an item or a decoration is LIFTED (build 149 review: move without paying again): it is in the hand, the next touch sets it down
      if (r.what === 'item' || r.what === 'deco') st.lifted = true;
      if (r.what === 'item') { st.sel = { ...st.sel, kind: 'item', t: r.t }; toast(`${M.ITEMS[r.t].he} ביד: נגיעה = מניחים במקום חדש`, '✋'); }
      else if (r.what === 'deco') { st.sel = { ...st.sel, kind: 'deco', t: r.t }; toast(`${M.DECOS[r.t].he} ביד: נגיעה = מניחים במקום חדש`, '✋'); }
      refreshHud();
    }
    return { ...r, at: P.hit.join(',') };
  }
  let eraseT = 0;
  function eraseAt(x, y) {
    const now = performance.now(); if (now - eraseT < 70) return; const [B, O] = curBoard(); const P = pick(B, boardRay(x, y, O));
    if (!P || !P.hit || !B.get(...P.hit)) return; const k = P.hit.join(','); if (k === drag.lastHit) return;
    eraseT = now; const r = B.remove(...P.hit);
    if (r.ok) { drag.erased++; drag.lastHit = k; sfx('xpTick', { n: Math.min(9, drag.erased) }); buzz(8); dust(x, y); if (B === plot) persist(); else saveModel(); refreshHud(); }
  }
  /* ── the row (§3.1): a drag from a surface; on a floor a row along x or z, on a wall's face a column; the count and price before the lift ── */
  function rowPreview() {
    const D = drag, g = D.start; if (!g) return;
    const [B, O] = curBoard(), s = O.s || 1;
    const p0 = V(O.x0 + (g.x + 0.5) * s, O.y + (g.y + 0.5) * s, O.z0 + (g.z + 0.5) * s), sc0 = p0.clone().project(viewCam);
    const axisV = (a) => { const q = V(p0.x + (a === 'x' ? s : 0), p0.y + (a === 'y' ? s : 0), p0.z + (a === 'z' ? s : 0)).project(viewCam); return [(q.x - sc0.x) * innerWidth / 2, -(q.y - sc0.y) * innerHeight / 2]; };
    const dd = [D.x - D.x0, D.y - D.y0];
    const along = (a) => { const v = axisV(a), L = Math.hypot(...v) || 1; const pr = (dd[0] * v[0] + dd[1] * v[1]) / L; return { sg: Math.sign(pr) || 1, n: 1 + Math.round(Math.abs(pr) / L), q: Math.abs(pr) / L }; };
    // on a floor: a rectangle along x and z; on a wall's face: along the face and up (build 149 review: rows grew into rectangles ≤ 12 × 12)
    const n = g.P.n || [0, 1, 0], vert = n[1] === 0;
    const A1 = vert ? (n[0] !== 0 ? 'z' : 'x') : 'x', A2 = vert ? 'y' : 'z';
    const a1 = along(A1), a2 = along(A2);
    // a thin drag stays a row: the side the finger hardly moved along is 1
    let n1 = a1.n, n2 = a2.n; if (a1.q < 0.6 || a1.q < a2.q * 0.45) n1 = 1; if (a2.q < 0.6 || a2.q < a1.q * 0.45) n2 = 1;
    const cells = B.rectCells(g.x, g.y, g.z, A1, a1.sg, n1, A2, a2.sg, n2, g.shape || st.sel.shape, st.sel.mat);
    D.cells = cells; D.shape = g.shape || st.sel.shape;
    W.showGhosts(cells.map((c) => ({ x: O.x0 + (c.x + 0.5) * s, y: O.y + (c.y + 0.5) * s, z: O.z0 + (c.z + 0.5) * s, ok: c.ok, shape: D.shape, rot: st.sel.rot })));
    if (s !== 1) for (const gg of W.root.children) if (gg.userData && gg.userData.m && gg.visible) gg.scale.setScalar(s * 1.02);
    const okN = cells.filter((c) => c.ok).length, cut = cells.filter((c) => c.why === 'mat').length, free = B.unlimited || M.MATS[st.sel.mat].free;
    const C = hud.cost; C.style.display = 'block'; C.style.left = D.x + 'px'; C.style.top = D.y + 'px';
    C.innerHTML = `${n1 > 1 && n2 > 1 ? `${n1}×${n2} · ` : ''}${okN} בלוקים · ${free ? 'חינם' : `${okN} ${M.MATS[st.sel.mat].he}`}${cut ? ` · <em>חסרים ${cut}</em>` : ''}`;
    // a drag to the screen's edge turns the camera slowly (§11.4)
    if (D.x < 40) st.cam.yaw -= 0.01; else if (D.x > innerWidth - 40) st.cam.yaw += 0.01;
  }
  function commitRow(D) {
    hud.cost.style.display = 'none';
    if (!D.cells) { tap(D.x, D.y); return; }
    const [B] = curBoard(); const ok = D.cells.filter((c) => c.ok); const n = B.placeRow(D.cells, D.shape || st.sel.shape, st.sel.rot, st.sel.mat, st.sel.f | 0);
    if (n) {
      // the notes climb with the stones (Minecraft's juice, build 149 review): one tick a stone, up the scale, then the thud
      for (let i = 0; i < Math.min(n, 9); i++) setTimeout(() => sfx('xpTick', { n: i + 1 }), i * 45);
      setTimeout(() => sfx(PLACE_SFX[st.sel.mat] || 'thud', { level: 1 }), Math.min(n, 9) * 45);
      buzz([10, 20, 10]); if (B === plot) { if ((S.tut | 0) < 3) S.tut = 3; if (hud.hand) { hud.hand.remove(); hud.hand = null; toast('לחיצה ארוכה על אבן מורידה אותה', '✋'); } planTick(ok.slice(0, n).map((c) => [c.x, c.y, c.z])); persist(); } else saveModel(); refreshHud();
    }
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
      if (((S.roomDeco[`${R.id}|${room.key}`] | 0) < (S.arrivals | 0))) toast(`הכהן עובד… יוצא: ${M.DECOS[R.deco].he}`, '🔨');
      try { K && K.play && K.play('Interact', { once: true }); } catch (e) { /* */ }
      sfx(R.id === 1 ? 'chisel' : R.id === 4 ? 'wood' : R.id === 8 ? 'hammer' : 'tool');
      // each station its own work (build 149 review): its chips fly while he works, and its sound again on the beat
      const FX = { 1: ['🪨', 'chisel'], 2: ['🔧', 'tool'], 3: ['💧', 'pour'], 4: ['🪵', 'wood'], 5: ['💤', 'leaf'], 6: ['🔥', 'tool'], 7: ['✍️', 'page'], 8: ['✨', 'hammer'] }[R.id] || ['✨', 'tool'];
      const wp = V(wx, groundY(wx, wz) + at[1] + 1.2, wz);
      for (let i = 1; i <= 5; i++) setTimeout(() => { if (!st.on) return; const q = wp.clone().project(viewCam); burst((q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight, FX[0], 3); if (i % 2) sfx(FX[1]); }, i * 500);
      setTimeout(() => {
        const rk = `${R.id}|${room.key}`, given = S.roomDeco[rk] | 0;   // (review round 2: each room its own decoration an arrival, not each recipe)
        if (given < (S.arrivals | 0) && decoTotal() < M.MAX_DECOS) { S.roomDeco[rk] = S.arrivals | 0; S.decoInv[R.deco] = (S.decoInv[R.deco] | 0) + 1; persist(); sfx('find', { level: 2 }); buzz([10, 30, 10]); toast(`${M.DECOS[R.deco].he}: קישוט חדש! (בתפריט הקישוטים)`, '🌿'); }
        else toast('הקישוט הבא יוצא אחרי שהעגלה תביא חומר חדש מהמקדש', '🛒');
        refreshHud();
      }, 3000);
    };
    if (near) st.kohen.walkTo = { x: near.x, z: near.z, then: go }; else go();
  }
  function burst(x, y, ch, n = 6) {
    if (!root) return;
    for (let i = 0; i < n; i++) { const d = el('div', 'm-burst', ch); d.style.left = x + 'px'; d.style.top = y + 'px'; const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 50; d.style.setProperty('--dx', (Math.cos(a) * r).toFixed(0) + 'px'); d.style.setProperty('--dy', (Math.sin(a) * r - 40).toFixed(0) + 'px'); root.appendChild(d); setTimeout(() => d.remove(), 800); }
  }
  const decoTotal = () => plot.decos.size + Object.values(S.decoInv).reduce((a, n) => a + (n | 0), 0);

  /* ── the rooms that appear (§3.2.3): the halo, the name, fireworks, the full-screen party; points once a recipe ── */
  async function checkNewRooms() {
    const now = new Set(st.rooms.filter((r) => r.recipe).map((r) => r.key + ':' + r.recipe));
    const fresh = st.rooms.filter((r) => r.recipe && !st.prevRooms.has(r.key + ':' + r.recipe));
    st.prevRooms = now;
    for (const r of fresh) {
      const R = M.RECIPES.find((x) => x.id === r.recipe);
      if (st.plan && st.plan.rid === R.id) { st.plan = null; W.showPlan([]); }
      if (!S.recipes.includes(R.id)) {
        S.recipes.push(R.id); const pts = M.GRADE_PTS[R.grade]; persist();
        try { BASE.addPoints(pts, 'machane:room'); } catch (e) { /* */ }
        sfx('fanfare', { level: 3 }); buzz([20, 40, 20, 40]);
        await party(root, { title: `${R.he}!`, sub: 'החדר מוכן. נגיעה בתחנה = הכהן עובד בה ומוציא קישוט', pts });
      } else { sfx('chime', { level: 2 }); toast(`עוד ${R.he}! (הנקודות ניתנו בחדר הראשון)`, '✨'); burstAtRoom(r, '✨'); }
    }
    // the room's level by its decorations (build 149 review, DQB2): ★★ with 2 inside, ★★★ with 4; +10 a new level, once a recipe
    for (const r of st.rooms) {
      if (!r.recipe || !S.recipes.includes(r.recipe)) continue;
      const lv = M.roomLevel(plot, r), had = Math.max(1, S.roomLv[r.recipe] | 0);
      if (lv > had) {
        S.roomLv[r.recipe] = lv; const pts = (lv - had) * M.ROOM_LV_PTS; persist();
        try { BASE.addPoints(pts, 'machane:roomlv'); } catch (e) { /* */ }
        const R = M.RECIPES.find((x) => x.id === r.recipe);
        sfx('levelUp', { level: lv }); buzz([15, 30, 15]); burstAtRoom(r, '⭐', 10);
        toast(`${R.he} ${'★'.repeat(lv)}: ${lv === 3 ? 'חדר של אומן!' : 'החדר עלה רמה!'} +${pts} נקודות`, '⭐');
      }
    }
  }
  function burstAtRoom(r, ch, n = 8) { const O = org(); const q = V(O.x0 + r.centre.x, O.y + r.y + 1.5, O.z0 + r.centre.z).project(viewCam); if (q.z < 1) burst((q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight, ch, n); }

  /* ───────── the cart (§1.4) ───────── */
  async function cartArrives(o = {}) {
    const mats = Object.entries(S.cart).filter(([, n]) => n > 0).map(([m]) => m);
    st.cam.fly = null;
    const bay = V(CAMP.unload.x, W.streetY(CAMP.unload.x, CAMP.unload.z), CAMP.unload.z);
    await flyCam({ t: bay.clone().add(V(0, 1, 0)), p: bay.clone().add(V(-4, 8, 13)) }, 1200);   // (from the road's side, south of the bay: the gate stands behind the crates, never in front)
    sfx('cart', { level: 2 });
    const hold = viewCam.position.clone(); st.cam.fly = { s: performance.now(), ms: 1e9, p0: hold, t0: bay.clone(), p1: hold.clone(), t1: bay.clone(), res: null };   // (the pose as rendered: the shared camera holds the follow camera's between frames)
    const spots = await W.cartVisit(mats);
    const got = M.unload(S); persist();   // (the stock is safe at once; opening the crates is the child's own moment)
    // the crates wait on the bay's floor: a touch on each opens it and its material flies to the bar (build 149 review: the child unloads)
    await new Promise((res) => {
      let left = got.length; const btns = [];
      const finish = () => { btns.forEach((b) => b.remove()); W.cartGo(); res(); };
      if (!left || !root) { finish(); return; }
      got.forEach(({ mat, n }, i) => {
        const q = (spots[i] || bay).clone().add(V(0, 0.9, 0)).project(viewCam);
        const b = btn('m-crate', `📦<small>+${n} ${M.MATS[mat].he}</small>`, `ארגז ${M.MATS[mat].he}`, () => {
          if (b.dataset.open) return; b.dataset.open = '1'; b.remove();
          W.openCrate(i); flyMat(mat); burst(parseFloat(b.style.left), parseFloat(b.style.top), '✨', 6); toast(`+${n} ${M.MATS[mat].he}`, '📦'); sfx('coinsIn', { level: 1 }); buzz([10, 20]);
          if (--left <= 0) setTimeout(finish, 650);
        });
        b.dataset.x = (q.x + 1) / 2 * innerWidth; b.dataset.y = Math.max(190, Math.min(innerHeight - 90, (1 - q.y) / 2 * innerHeight));
        root.appendChild(b); btns.push(b);
      });
      // the buttons never on top of each other: at least 84 px apart along the bay, centred where the crates are
      const sx = btns.map((b) => +b.dataset.x).sort((a, b) => a - b), mid = (sx[0] + sx[sx.length - 1]) / 2, span = Math.max(sx[sx.length - 1] - sx[0], 84 * (btns.length - 1));
      btns.slice().sort((a, b) => a.dataset.x - b.dataset.x).forEach((b, i) => { const x = btns.length > 1 ? mid - span / 2 + span * i / (btns.length - 1) : mid; b.style.left = Math.max(50, Math.min(innerWidth - 50, x)).toFixed(0) + 'px'; b.style.top = (+b.dataset.y).toFixed(0) + 'px'; });
      if (got.length > 1) toast('העגלה הגיעה! נגיעה בארגזים פותחת אותם', '📦');
      st.crates = { open: () => btns.slice().forEach((b, i) => setTimeout(() => b.click(), i * 120)), finish };
      if (o.auto) st.crates.open();
    });
    st.crates = null;
    if (st.leaving || !st.on) return;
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
  /** the first stones: he stands at the edge of his own square, so that the ground in front of him is ground he may build on */
  function firstStand() {
    if (plot.count() > 0) return;
    const x = P1.x0 + plot.lo() + plot.area + 1.5, z = P1.z0 + plot.lo() + plot.area / 2;
    if (walkable(x, z)) { st.kohen.x = x; st.kohen.z = z; st.kohen.h = 0; st.kohen.yaw = -Math.PI / 2; st.kohen.y = groundY(x, z); }
  }
  /** the teaching hand lies on a real free square of his plot, in the open part of the screen */
  const hv = new T.Vector3();
  function placeHand() {
    if (!hud.hand || st.cam.fly) return;
    const O = org(), a = plot.lo(), wx = innerWidth * 0.4, wy = innerHeight * 0.5; let best = null, bd = 1e9;
    for (let x = a; x < a + plot.area; x++) for (let z = a; z < a + plot.area; z++) {
      if (plot.why(x, 0, z, 'full', 'even')) continue;
      hv.set(O.x0 + x + 0.5, O.y, O.z0 + z + 0.5).project(viewCam); if (hv.z > 1) continue;
      const X = (hv.x + 1) / 2 * innerWidth, Y = (1 - hv.y) / 2 * innerHeight, d = Math.hypot(X - wx, Y - wy); if (d < bd) { bd = d; best = [X, Y]; }
    }
    if (best) { hud.hand.style.left = `${best[0].toFixed(0)}px`; hud.hand.style.top = `${best[1].toFixed(0)}px`; hud.hand.style.visibility = ''; }
  }
  function setMode(m) {
    if (m === st.mode) { refreshHud(); return; }
    const prev = st.mode; st.mode = m; closeSheets();
    if (st.hl) clearHl(); st.pick = false;
    if (prev === 'keshet') showStand();
    if (m === 'walk') { W.showGhosts([]); W.setScaffold(false); st.kohen.h = 0; st.kohen.scaf = false; st.kohen.y = groundY(st.kohen.x, st.kohen.z); st.cam.dist = 17; }
    if (m === 'build') { st.cam.dist = Math.max(14, Math.min(st.cam.dist, 20)); st.cam.over = false; if ((S.tut | 0) < 3 && !hud.hand) { firstStand(); hud.hand = el('div', 'm-hand', '👆'); hud.hand.style.visibility = 'hidden'; root.appendChild(hud.hand); toast('נגיעה = בלוק', '👆'); } }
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
    closeSheets();
    // a side panel (build 149 review): the model stays in view; each rule a row; a touch on a rule lights ITS stones on the model
    const sh = el('div', 'm-sheet m-side'); const head = el('h2', '', `🏛 ${esc(D.he)}<span class="m-sp"></span>`); head.appendChild(btn('', '✕', 'סגור', () => { sh.remove(); clearHl(); })); sh.appendChild(head);
    const body = el('div', 'm-body m-rulesb');
    const C = { green: '#3FAE4A', red: '#E03A2A', grey: '#9A9A9A' }, W2 = { green: 'תואם', red: 'סותר', grey: 'לא מוכרע במקור' }, EMPTY = !model.count();
    body.appendChild(el('div', 'm-starsb', `${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}`));
    const rows = [], prev = st.lastCheck && st.lastCheck.slot === modelSlot ? st.lastCheck.v : {};
    let fixed = 0;
    for (const x of r.rules) {
      const was = prev[x.id], nowFixed = was === 'red' && x.v === 'green'; if (nowFixed) fixed++;
      const row = el('button', 'm-rule m-' + x.v, `<i style="background:${EMPTY ? C.grey : C[x.v]}"></i><span><b>${EMPTY && x.v === 'red' ? 'עוד לא נבנה' : W2[x.v]}${nowFixed ? ' <u class="m-fixed">✓ תוקן!</u>' : ''}</b> · ${esc(x.he)}${x.hint && x.v !== 'green' ? `<em>${esc(x.hint)}</em>` : ''}${x.src ? `<small>${esc(x.src)}</small>` : ''}</span>`);
      row.addEventListener('pointerdown', (e) => e.stopPropagation());
      row.addEventListener('click', (e) => { e.stopPropagation(); rows.forEach((q) => q.classList.remove('m-sel')); row.classList.add('m-sel'); showHl(x); sfx('tap'); });
      // a red rule: straight back to the model with its stones still blinking (review round 2)
      if (x.v === 'red' && !EMPTY) { const back = btn('m-back', '✏ לתקן', 'חזרה לבנייה', () => { sh.remove(); showHl(x); st.hl.keep = performance.now() + 4000; }); row.appendChild(back); }
      body.appendChild(row); rows.push(row);
    }
    st.lastCheck = { slot: modelSlot, v: Object.fromEntries(r.rules.map((x) => [x.id, x.v])) };
    if (fixed) { sfx('chime', { level: 2 }); buzz([10, 20]); toast(fixed > 1 ? `תיקנת ${fixed} כללים!` : 'תיקנת כלל! אדום → ירוק', '✅'); }
    // ★★★: the model becomes a blueprint on the plot (Gemini, review round 2) — the success stands in the child's own yard
    if (r.stars === 3) body.appendChild(btn('y m-wide2', '📐 לבנות במגרש שלי', 'שרטוט הדגם במגרש', () => { sh.remove(); clearHl(); modelToPlot(); }));
    body.appendChild(el('small', '', 'נגיעה בכלל מאירה את האבנים שלו על הדגם. הכוכבים לפי הירוקים מתוך הירוקים והאדומים; האפורים לא נספרים.'));
    sh.appendChild(body); root.appendChild(sh);
    const firstRed = EMPTY ? -1 : r.rules.findIndex((x) => x.v === 'red');
    if (firstRed >= 0) { rows[firstRed].classList.add('m-sel'); showHl(r.rules[firstRed]); }
    const pts = M.payModel(S, id, r.stars);
    if (pts) { persist(); try { BASE.addPoints(pts, 'machane:dagam'); } catch (e) { /* */ } sfx('fanfare', { level: 2 }); await party(root, { title: `${'★'.repeat(r.stars)} ${D.he}`, sub: r.stars === 3 ? 'הדגם שלך תואם למקור בכל הכללים!' : 'הדגם שלך השתפר', pts, ms: 2000 }); }
    else if (r.stars === 3) { sfx('chime', { level: 2 }); }
  }
  /** the stones of one rule, lit on the model: red where it breaks, a soft green over the whole model where it holds */
  function showHl(rule) {
    const O = tableOrg(), s = O.s; let list;
    if (rule.v === 'red' && rule.bad.length) list = rule.bad.map(([x, y, z]) => ({ x: O.x0 + (x + 0.5) * s, y: O.y + (y + 0.5) * s, z: O.z0 + (z + 0.5) * s, ok: false, shape: 'full' }));
    else list = rule.v === 'green' ? [...model.cells.keys()].slice(0, 400).map((k) => { const [x, y, z] = k.split(',').map(Number); return { x: O.x0 + (x + 0.5) * s, y: O.y + (y + 0.5) * s, z: O.z0 + (z + 0.5) * s, ok: true, shape: 'full' }; }) : [];
    st.hl = { t: performance.now(), keep: 0 }; W.showGhosts(list);
    for (const g of W.root.children) if (g.userData && g.userData.m && g.visible) g.scale.setScalar(s * 1.05);
    if (rule.v !== 'green' && rule.hint) toast(rule.hint, rule.v === 'red' ? '🔴' : '⚪');
  }
  function clearHl() { st.hl = null; W.showGhosts([]); for (const g of W.root.children) if (g.userData && g.userData.m) g.userData.m.material.opacity = 0.42; }

  /* ── the arch (§3.2.4): two pillars gap 3…5 apart, 5…9 wedge stones, "בדוק עומס", the keystone last ── */
  /** the last locked arch stands by the gate (build 149 review: what the child built stays in the world) */
  let standing = false;
  function showStand() {
    const sd = S.keshet && S.keshet.stand;
    if (!sd || !W) { standing = false; if (W) { W.arch.visible = false; W.hideBoard('arch'); } return; }
    clearArchColors(); archGap = sd.gap; const fr = M.archFrame(archGap); archB.w = fr.w; archB.cells.clear(); archB.items.clear();
    for (const [i, j] of sd.stones) archB.cells.set(`${i},${j},0`, { s: 'wedge', r: 0, m: 'gazit' });
    archB.rev++; archOrder = sd.stones.slice(); st.archFr = fr; buildArchFrame(fr, true); standing = true; redraw();
    // each span carries its own thing (review round 3, Gemini): 3 amot a gate, 4 an aqueduct with running water, 5 a bridge
    const A = W.arch, top = Math.max(...sd.stones.map(([, j]) => j)) + 1;
    if (archGap === 4) { W.box(fr.w + 2, 0.25, 1, W.std('#D8CFB6'), fr.w / 2, top + 0.12, 0.5, A); W.box(fr.w + 2, 0.18, 0.6, W.std('#3FA7E0'), fr.w / 2, top + 0.33, 0.5, A); W.box(fr.w + 2, 0.45, 0.2, W.std('#D8CFB6'), fr.w / 2, top + 0.45, 0.1, A); W.box(fr.w + 2, 0.45, 0.2, W.std('#D8CFB6'), fr.w / 2, top + 0.45, 0.9, A); }
    else if (archGap === 5) { W.box(fr.w + 4, 0.3, 1.8, W.std('#B89A70'), fr.w / 2, top + 0.15, 0.5, A); for (let i = -1; i <= fr.w + 1; i += 2) for (const z of [-0.3, 1.3]) W.box(0.25, 0.7, 0.25, W.std('#8A6A48'), i, top + 0.65, z, A); }
    else { W.box(fr.w, 0.35, 1.1, W.std('#D8CFB6'), fr.w / 2, top + 0.17, 0.5, A); }
  }
  function openArch() {
    if (!M.keshetOpen(done()) && !S.test) { toast('אתגר הקשת נפתח אחרי שלב 12', '🔒'); return; }
    standing = false; archGap = 3; resetArch(); setMode('keshet');
  }
  let archPrev = null;   // the stones cleared by ↺, so ↶ אבן on an empty frame brings them all back (review round 3)
  function resetArch(keep) {
    if (keep && archOrder.length) archPrev = { gap: archGap, stones: archOrder.slice() }; else if (!keep) archPrev = null;
    const fr = M.archFrame(archGap); archB.w = fr.w; archB.cells.clear(); archB.items.clear(); archB.rev++; archOrder = [];
    st.archFr = fr; buildArchFrame(fr); redraw();
  }
  function buildArchFrame(fr, stand) {
    const A = W.arch; while (A.children.length) A.remove(A.children[0]);
    const O = archOrg(); A.position.set(O.x0, O.y, O.z0); A.visible = true;
    const pil = W.std('#D8CFB6'); W.box(1, 3, 1, pil, 0.5, -1.5 + 0.0, 0.5, A); W.box(1, 3, 1, pil, fr.w - 0.5, -1.5, 0.5, A);
    W.box(fr.w + 2, 0.3, 3, W.std('#B89A70'), fr.w / 2, -3.15, 0.5, A);
    if (stand) { archB.h = fr.rows; return; }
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
    // the keystone is the LAST stone (review round 3): once it is in, nothing more goes on; ↶ אבן takes it off to fix the others
    // (an even span has two key cells: one of them is the keystone, so the lock is when both are in, or one is in and the arch reaches)
    const kc = M.keyCells(fr), kin = kc.filter(([a, b]) => archOrder.some(([i, j]) => a === i && b === j)).length;
    if (kin && (kin >= kc.length || M.archCheck(fr, archOrder).reached)) return 'keyset';
    if (archB.count() >= 9) return 'full';
    return '';
  }
  function archPlace(g) {
    const why = archWhy(g.x, g.y, g.z);
    if (why) { toast(why === 'key' ? 'אבן הראשה היא האחרונה שמניחים' : why === 'keyset' ? 'אבן הראשה כבר בפנים, והיא האחרונה. ↶ אבן מוריד אותה כדי לתקן' : why === 'full' ? 'קשת היא 5 עד 9 אבנים' : 'כאן אי אפשר', '⛔'); sfx('m3bad'); return; }
    archB.cells.set(`${g.x},${g.y},0`, { s: 'wedge', r: 0, m: 'gazit' }); archB.rev++; archOrder.push([g.x, g.y]);
    sfx('thud', { level: 1 }); buzz(10); redraw(); clearArchColors();
    archLive(); refreshHud();
  }
  /** after every stone (build 149 review): the colours at once and the gold line of the load through the stones; the lock by itself */
  function archLive() {
    const fr = st.archFr; if (!fr || !archOrder.length) { clearArchColors(); return; }
    const stones = archOrder.slice(), r = M.archCheck(fr, stones);
    paintArch(r, stones);
    const keyLast = M.keyCells(fr).some(([i, j]) => i === stones[stones.length - 1][0] && j === stones[stones.length - 1][1]);
    if (r.locked && keyLast) archLock();
    else if (keyLast) { sfx('creak'); toast('אבן הראשה בפנים, אבל לא כל האבנים ירוקות. ↶ אבן מוריד אותה, תקנו ונסו שוב', '🟨'); }
    else if (r.reached) {
      sfx('xpTick', { n: Math.min(9, r.colors.filter((c) => c === 'green').length) });
      if (!st.archReached) { st.archReached = true; sfx('chime', { level: 1 }); toast(r.keyIn ? 'הקשת מגיעה מעמוד לעמוד! עכשיו כל האבנים ירוקות' : 'הקשת מגיעה מעמוד לעמוד! חסרה רק אבן הראשה', ARCH); }
    } else st.archReached = false;
  }
  function archExplain(i, j) {
    const fr = st.archFr, n = archOrder.findIndex(([a, b]) => a === i && b === j); if (n < 0) return;
    const r = M.archCheck(fr, archOrder), c = r.colors[n];
    toast(c === 'green' ? 'האבן הזאת נשענת טוב על שתי שכנותיה' : !r.reached ? 'הקשת עוד לא מגיעה מעמוד לעמוד: הוסיפו אבנים בין העמודים' : c === 'yellow' ? 'כמעט: קו העומס עובר בקצה האבן. נסו להזיז אותה' : 'קו העומס יוצא מהאבן: היא צריכה שתי שכנות משני צדדיה', c === 'green' ? '🟩' : c === 'yellow' ? '🟨' : '🟥');
  }
  let archCol = [];
  function clearArchColors() { for (const m of archCol) W.arch.remove(m); archCol = []; }
  function paintArch(r, stones) {
    clearArchColors();
    const C = { green: '#4CE06A', yellow: '#F5D02E', red: '#F04A3A' };
    stones.forEach(([i, j], n) => { if (!r.reached && !r.keyIn) return; const m = new T.Mesh(new T.BoxGeometry(1.06, 1.06, 1.06), new T.MeshBasicMaterial({ color: C[r.colors[n]], transparent: true, opacity: 0.45, depthWrite: false })); m.position.set(i + 0.5, j + 0.5, 0.5); W.arch.add(m); archCol.push(m); });
    // the line of the load: pillar → stones → pillar, gold where it holds
    if (r.chain && r.chain.length > 1) {
      const pts = r.chain.map(([i, j]) => V(i + 0.5, j + 0.5, -0.1));
      const line = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: r.reached ? '#FFD45A' : '#FFFFFF', transparent: true, opacity: 0.95, depthTest: false }));
      line.renderOrder = 9; W.arch.add(line); archCol.push(line);
    }
  }
  async function archCheckNow() {
    const fr = st.archFr, stones = archOrder.slice(), r = M.archCheck(fr, stones);
    if (!stones.length) { sfx('m3bad'); toast('עוד אין אבנים. נוגעים במשבצת שמעל אחד העמודים', '👆'); return; }
    paintArch(r, stones);
    const keyLast = stones.length && M.keyCells(fr).some(([i, j]) => i === stones[stones.length - 1][0] && j === stones[stones.length - 1][1]);
    if (r.locked && keyLast) await archLock();
    else if (!r.reached && !r.keyIn) { sfx('m3bad'); toast('הקשת עוד לא מגיעה מעמוד לעמוד. מוסיפים אבנים', '👆'); }
    else if (!r.keyIn) toast('עוד חסרה אבן הראשה, העליונה שבאמצע. היא האחרונה.', '🔑');
    else { sfx('creak'); toast('האבנים הצהובות והאדומות: נגיעה באבן מסבירה מה חסר', '🟨'); }
  }
  let locking = false;
  async function archLock() {
    if (locking) return; locking = true;
    try {
      sfx('joint', { level: 3 }); buzz([30, 30, 60]);
      // each span its own lock, 40 points once each (3, 4 and 5 amot); the locked arch stays standing by the camp's gate
      const gaps = S.keshet.gaps || (S.keshet.gaps = {});
      const pts = gaps[archGap] ? 0 : 40; gaps[archGap] = archOrder.length; S.keshet.paid = true; S.keshet.stand = { gap: archGap, stones: archOrder.slice() }; persist();
      if (pts) { try { BASE.addPoints(pts, 'machane:keshet'); } catch (e) { /* */ } }
      const n = Object.keys(gaps).length;
      await party(root, { title: 'הקשת ננעלה!', sub: `קשת של ${archGap} אמות מ־${archOrder.length} אבנים · ${({ 3: 'שער של אבן', 4: 'נושאת אמת מים', 5: 'נושאת גשר' })[archGap]} ליד שער המחנה${n < 3 ? ` · עוד ${3 - n} מרחקים לנסות` : ' · שלושת המרחקים!'}`, pts });
      refreshHud();
    } finally { locking = false; }
  }
  /* ───────── the screen layer ───────── */
  function buildRoot() {
    if (root) root.remove();
    root = el('div', 'mch'); root.dir = 'rtl'; document.body.appendChild(root);
    stageEl = el('div', 'm-stage'); root.appendChild(stageEl);
    stageEl.addEventListener('pointerdown', onDown); stageEl.addEventListener('pointermove', onMove);
    stageEl.addEventListener('pointerup', onUp); stageEl.addEventListener('pointercancel', onCancel);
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
    if ((M.keshetOpen(done()) || S.test === 'c') && m !== 'keshet') top.appendChild(btn('', `${ARCH} קשת`, 'אתגר הקשת', () => openArch()));
    if (m === 'build') top.appendChild(btn(st.plan ? 'm-on' : '', '📐', 'שרטוט חדר', () => togglePlan()));
    top.appendChild(btn('', '📷', 'צילום המחנה', () => photo()));
    top.appendChild(el('span', 'm-sp'));
    const T2 = M.TIERS[tier()];
    top.appendChild(el('span', 'm-pill', m === 'dagam' ? `🧱 דגם ${modelSlot + 1}/3 · חומר בלי הגבלה` : m === 'keshet' ? `${ARCH} קשת · ${archOrder.length} אבנים (5–9)` : `🏕 המגרש שלי · ${T2.area}×${T2.area} · גובה ${T2.h} · ${plot.count()}/${M.MAX_BLOCKS}`));
    // right: rotate, up / down, row, undo, redo — or the table's and the arch's own
    const R = hud.right; R.innerHTML = ''; R.classList.toggle('m-grid', building && m !== 'keshet');
    if (building && m !== 'keshet') {
      const r1 = el('div', 'm-row2');
      r1.appendChild(btn('', '↻<small>סיבוב</small>', 'סיבוב', () => { st.sel.rot = (st.sel.rot + 1) % 4; sfx('tap'); }));
      r1.appendChild(btn(st.pick ? 'm-on' : '', '🎯<small>טפטפת</small>', 'טפטפת: לבחור בלוק מהעולם', () => { st.pick = !st.pick; if (st.pick) toast('נוגעים בבלוק קיים כדי לבנות עוד כמוהו', '🎯'); sfx('tap'); refreshHud(); }));
      const FIN = ['רגיל', 'כהה', 'חם'];
      const fb = btn(st.sel.f ? 'm-on' : '', `🎨<small>${FIN[st.sel.f | 0]}</small>`, 'גימור', () => { st.sel.f = ((st.sel.f | 0) + 1) % 3; st.sel.kind = 'block'; toast(`גימור: ${FIN[st.sel.f]} (בלי חומר נוסף)`, '🎨'); sfx('brush'); refreshHud(); });
      r1.appendChild(fb);
      if (m === 'build') { r1.appendChild(btn('', '▲<small>פיגום</small>', 'עלייה על הפיגום', () => upDown(1))); r1.appendChild(btn('', '▼<small>ירידה</small>', 'ירידה', () => upDown(-1))); }
      R.appendChild(r1);
      const r2 = el('div', 'm-row2');
      r2.appendChild(btn(S.row ? 'm-on' : '', '⇶<small>שורה</small>', 'מצב שורה', () => { S.row = !S.row; persist(); sfx('tap'); refreshHud(); }));
      const [B] = curBoard();
      r2.appendChild(btn(B.undo.length ? '' : 'm-dim', '↶<small>בטל</small>', 'בטל', () => { if (B.doUndo()) { sfx('swoosh'); B === plot ? persist() : saveModel(); refreshHud(); } else if (B.undo.length) toast('אין מספיק חומר כדי לבטל את הפירוק', '🛒'); }));
      r2.appendChild(btn(B.redo.length ? '' : 'm-dim', '↷<small>חזור</small>', 'חזור', () => { if (B.doRedo()) { sfx('swoosh'); B === plot ? persist() : saveModel(); refreshHud(); } }));
      R.appendChild(r2);
      if (m === 'build') {
        const r3 = el('div', 'm-row2');
        r3.appendChild(btn(st.sel.kind === 'item' ? 'm-on' : '', '🪑<small>פריטים</small>', 'פריטים', () => { closeSheets(); itemsMenu(root, { inv: S.inv, sel: st.sel.t, onPick: (t) => { st.sel = { ...st.sel, kind: 'item', t }; refreshHud(); } }); }));
        const dk = btn(st.sel.kind === 'deco' ? 'm-on' : '', '🌿<small>קישוטים</small>', 'קישוטים', () => { closeSheets(); itemsMenu(root, { deco: true, decoInv: S.decoInv, shop: M.SHOP_DECOS, sel: st.sel.t, onPick: (t, have) => { if (have) { st.sel = { ...st.sel, kind: 'deco', t }; refreshHud(); } else buyDeco(t); } }); });
        const dn = Object.values(S.decoInv).reduce((a, n) => a + (n | 0), 0); if (dn) dk.appendChild(el('span', 'm-dot', String(dn)));
        r3.appendChild(dk); R.appendChild(r3);
      }
      if (m === 'dagam') {
        const r3 = el('div', 'm-row2');
        for (let i = 0; i < 3; i++) r3.appendChild(btn(modelSlot === i ? 'm-on' : '', String(i + 1), `דגם ${i + 1}`, () => { saveModel(); modelSlot = i; model.unpack(S.models[i] || null); refreshHud(); }));
        R.appendChild(r3);
        const r4 = el('div', 'm-row2');
        r4.appendChild(btn('', '🗑<small>מחיקה</small>', 'למחוק את הדגם', async () => { if (await ask(root, 'למחוק את הדגם?', 'כן, למחוק', 'לא')) { model.unpack(null); saveModel(); refreshHud(); } }));
        r4.appendChild(btn('y m-wide', '🏛 השווה למקור', 'אתגר הדגם', () => modelChallenge()));
        R.appendChild(r4);
      }
    }
    if (m === 'keshet') {
      const r1 = el('div', 'm-row2');
      for (const g of [3, 4, 5]) r1.appendChild(btn(archGap === g ? 'm-on' : '', `${g} אמות ${({ 3: '🚪', 4: '💧', 5: ARCH })[g]}${S.keshet.gaps && S.keshet.gaps[g] ? ' ✓' : ''}`, `מרחק ${g}`, () => { archGap = g; resetArch(); refreshHud(); }));
      R.appendChild(r1);
      const r2 = el('div', 'm-row2');
      r2.appendChild(btn(archOrder.length || (archPrev && archPrev.gap === archGap) ? '' : 'm-dim', '↶ אבן', 'להוריד את האבן האחרונה', () => { if (!archOrder.length && archPrev && archPrev.gap === archGap) { for (const [i, j] of archPrev.stones) { archB.cells.set(`${i},${j},0`, { s: 'wedge', r: 0, m: 'gazit' }); archOrder.push([i, j]); } archPrev = null; archB.rev++; redraw(); archLive(); sfx('page'); toast('הקשת חזרה', '↶'); refreshHud(); return; } const l = archOrder.pop(); if (!l) return; archB.remove(l[0], l[1], 0, { noUndo: true }); clearArchColors(); redraw(); archLive(); sfx('pop'); refreshHud(); }));
      r2.appendChild(btn(archOrder.length ? '' : 'm-dim', '↺ מההתחלה', 'מההתחלה', () => { if (!archOrder.length) return; const n = archOrder.length; resetArch(true); sfx('whoosh'); toast(`${n} האבנים ירדו · ↶ אבן מחזיר את כולן`, '↺'); refreshHud(); }));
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
    k.h = nh; k.scaf = nh > 0; k.y = groundY(k.x, k.z) + k.h; sfx('wood'); W.setScaffold(k.h > 0, k.x, groundY(k.x, k.z), k.z, k.h);
  }
  /* ── 📷 the camp's photo (build 149 review): the screen layer hides, the camera steps back, one frame is kept; a sheet to save it ── */
  async function photo() {
    if (!root || st.cam.fly || st.snapping) return;
    st.snapping = true; closeSheets(); W.showGhosts([]);
    const keep = { dist: st.cam.dist, pitch: st.cam.pitch };
    root.classList.add('m-snap'); st.cam.dist = Math.max(st.cam.dist, 22); st.cam.pitch = Math.max(st.cam.pitch, 0.6);
    await new Promise((r) => setTimeout(r, 750));
    let url = '';
    try { host.renderer.render(host.scene, viewCam); url = host.renderer.domElement.toDataURL('image/jpeg', 0.9); } catch (e) { /* a tainted or lost canvas: no photo */ }
    sfx('seal'); buzz(20);
    const fl = el('div', 'm-flash'); root.appendChild(fl); setTimeout(() => fl.remove(), 400);
    root.classList.remove('m-snap'); Object.assign(st.cam, keep); st.snapping = false;
    if (!url) { toast('הצילום לא הצליח', '📷'); return; }
    const sh = el('div', 'm-sheet m-photo'); const head = el('h2', '', `📷 המחנה שלי<span class="m-sp"></span>`);
    const a = el('a', 'b y', '💾 לשמור תמונה'); a.href = url; a.download = 'machane-habonim.jpg'; a.addEventListener('pointerdown', (e) => e.stopPropagation());
    head.appendChild(a); head.appendChild(btn('', '✕', 'סגור', () => sh.remove())); sh.appendChild(head);
    const im = el('img'); im.src = url; im.alt = 'המחנה שלי'; sh.appendChild(im); root.appendChild(sh);
  }

  /* ── 📐 the blueprint (DQB2's plans, build 149 review): a 5 × 5 room in blue glass near the kohen (walls 2 high, one door toward
   *    him), gold squares for the recipe's items; every stone set in it rings a rising note; it goes when the room stands ── */
  function togglePlan() {
    if (st.plan) { st.plan = null; W.showPlan([]); refreshHud(); return; }
    const open = M.recipesOpen(done()); const rid = open.find((id) => !S.recipes.includes(id)) || open[0]; const R = M.RECIPES.find((r) => r.id === rid);
    const k = st.kohen, kx = Math.floor(k.x - P1.x0), kz = Math.floor(k.z - P1.z0), lo = plot.lo(), hi = plot.lo() + plot.area - 5;
    const free = (x0, z0) => { for (let x = x0; x < x0 + 5; x++) for (let z = z0; z < z0 + 5; z++) for (let y = 0; y < 2; y++) { const key = `${x},${y},${z}`; if (plot.cells.has(key) || plot.items.has(key) || plot.decos.has(key)) return false; } return true; };
    let best = null;
    for (let x0 = lo; x0 <= hi; x0++) for (let z0 = lo; z0 <= hi; z0++) { if (!free(x0, z0)) continue; const d = Math.hypot(x0 + 2.5 - kx, z0 + 2.5 - kz); if (d >= 2.5 && (!best || d < best.d)) best = { x0, z0, d }; }
    if (!best) { toast('אין מקום פנוי של 5 על 5 במגרש', '📐'); return; }
    const { x0, z0 } = best;
    // the door: the middle of the side that faces the kohen
    const dx = kx - (x0 + 2), dz = kz - (z0 + 2); const door = Math.abs(dx) > Math.abs(dz) ? [dx > 0 ? x0 + 4 : x0, z0 + 2] : [x0 + 2, dz > 0 ? z0 + 4 : z0];
    const walls = [];
    for (let x = x0; x < x0 + 5; x++) for (let z = z0; z < z0 + 5; z++) { if (!(x === x0 || x === x0 + 4 || z === z0 || z === z0 + 4)) continue; if (x === door[0] && z === door[1]) continue; for (let y = 0; y < 2; y++) walls.push([x, y, z]); }
    const inner = []; for (let x = x0 + 1; x < x0 + 4; x++) for (let z = z0 + 1; z < z0 + 4; z++) inner.push([x, z]);
    inner.sort((a, b) => Math.hypot(b[0] - door[0], b[1] - door[1]) - Math.hypot(a[0] - door[0], a[1] - door[1]));   // (the items far from the door)
    st.plan = { rid, walls, items: R.items.map((t, i) => ({ t, at: inner[i] })) };
    planDraw(); sfx('page'); refreshHud();
    const cnt = {}; for (const t of R.items) cnt[t] = (cnt[t] | 0) + 1;
    toast(`שרטוט ${R.he}: הקירות הכחולים, ואז ${Object.entries(cnt).map(([t, n]) => `${n > 1 ? n + ' ' : ''}${M.ITEMS[t].he}`).join(', ')}`, '📐');
  }
  /** the model (★★★) as a blueprint on the plot, at full size, in front of the kohen; it may be cut by the plot's square */
  function modelToPlot() {
    const cells = [...model.cells.keys()].map((k) => k.split(',').map(Number)); if (!cells.length) return;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, , z] of cells) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const w = x1 - x0 + 1, d = z1 - z0 + 1, lo = plot.lo(), A = plot.area;
    if (w > A || d > A) { toast(`הדגם (${w}×${d}) גדול מהמגרש (${A}×${A}). המגרש יגדל עם השלבים`, '📐'); return; }
    const k = st.kohen, kx = Math.floor(k.x - P1.x0), kz = Math.floor(k.z - P1.z0);
    const ox = Math.max(lo, Math.min(lo + A - w, kx + 2)), oz = Math.max(lo, Math.min(lo + A - d, kz - Math.floor(d / 2)));
    const fit = cells.filter(([, y]) => y < plot.h), cut = cells.length - fit.length;
    st.plan = { rid: 0, walls: fit.map(([x, y, z]) => [x - x0 + ox, y, z - z0 + oz]), items: [], model: true, cut };
    if (st.mode !== 'build') setMode('build');
    // a model taller than the plot's height is said out loud, never shown as if it were whole (review round 3)
    planDraw(); sfx('page'); refreshHud(); toast(cut ? `הדגם על המגרש, בלי ${cut} האבנים העליונות: המגרש עדיין נמוך (${plot.h} שורות). הוא יגבה עם השלבים` : 'הדגם שלך על המגרש! בונים על השרטוט הכחול', '📐');
  }
  function planDraw() {
    if (!st.plan) { W.showPlan([]); return; }
    const O = org(), list = [];
    for (const [x, y, z] of st.plan.walls) if (!plot.get(x, y, z)) list.push({ x: O.x0 + x + 0.5, y: O.y + y + 0.5, z: O.z0 + z + 0.5 });
    for (const it of st.plan.items) { const [x, z] = it.at; if (!plot.items.has(`${x},0,${z}`)) list.push({ x: O.x0 + x + 0.5, y: O.y + 0.5, z: O.z0 + z + 0.5, item: true }); }
    W.showPlan(list);
  }
  function planTick(cells) {
    const P = st.plan; if (!P) return;
    const key = new Set(P.walls.map((c) => c.join(',')));
    if (!cells.some((c) => key.has(c.join(',')))) { planDraw(); return; }
    const n = P.walls.filter(([x, y, z]) => plot.get(x, y, z)).length;
    sfx('xpTick', { n: 1 + (n % 9) }); planDraw();
    if (n === P.walls.length && !P.wallsDone) {
      P.wallsDone = true;
      if (P.model) { st.plan = null; W.showPlan([]); sfx('fanfare', { level: 2 }); buzz([20, 40, 20]); party(root, { title: 'הדגם עומד במגרש!', sub: 'בנית אותו בגודל מלא', ms: 1800 }); refreshHud(); }
      else { sfx('chime', { level: 2 }); toast('הקירות עומדים! עכשיו הפריטים על הריבועים הזהובים (🪑)', '📐'); }
    }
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
        const lv = S.recipes.includes(R.id) ? M.roomLevel(plot, r) : 1;
        want.set('r' + r.key, { x: O.x0 + r.centre.x, y: O.y + r.y + 2.6, z: O.z0 + r.centre.z, html: `${esc(R.he)} ${'★'.repeat(lv)}${lv < 3 ? ` <small>${(() => { let n = 0; for (const [a, b] of r.cells) if (plot.decos.has(`${a},${r.y},${b}`)) n++; const need = lv === 1 ? 2 : 4; return '🟨'.repeat(Math.min(n, need)) + '⬜'.repeat(Math.max(0, need - n)); })()} = ★${lv + 1}</small>` : ''}`, cls: 'm-lbl m-gold' });
        const st0 = [...plot.items.entries()].find(([k, it]) => { const [x, y, z] = k.split(',').map(Number); return y === r.y && it.t === R.items[0] && r.cells.some(([a, b]) => a === x && b === z); });
        if (st0 && (S.roomDeco[`${R.id}|${r.key}`] | 0) < (S.arrivals | 0)) { const [x, y, z] = st0[0].split(',').map(Number); want.set('s' + r.key, { x: O.x0 + x + 0.5, y: O.y + y + 1.4, z: O.z0 + z + 0.5, html: '✨', cls: 'm-lbl m-spark' }); }
      }
      if (W && W.table) { const best = Math.max(0, ...Object.values(S.dagam).map((n) => n | 0)); const tp = W.table.position; want.set('dagam', { x: tp.x, y: tp.y + 2.4, z: tp.z, html: best ? `🏛 הדגם שלך ${'★'.repeat(best)}` : '🧱 שולחן הדגמים', cls: 'm-lbl' + (best === 3 ? ' m-gold' : '') }); }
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
    state: () => ({ k3: K && K.state ? K.state() : null, cartBusy: !!(W && W.cartBusy), camAt: camera.position.toArray().map(Math.round), viewAt: viewCam.position.toArray().map(Math.round), on: st.on, mode: st.mode, tier: tier(), open: isOpen(), inv: { ...S.inv }, cart: { ...S.cart }, blocks: plot.count(), items: plot.items.size, decos: plot.decos.size, rooms: st.rooms.map((r) => ({ recipe: r.recipe, n: r.cells.length, y: r.y })), signs: st.signs.map((s) => s.text), recipes: S.recipes.slice(), kohen: { ...st.kohen, walkTo: null }, cam: { dist: st.cam.dist, over: st.cam.over, fly: !!st.cam.fly }, tut: S.tut, arrivals: S.arrivals, keshet: { ...S.keshet, stones: archOrder.length }, sel: { ...st.sel }, pick: st.pick, plan: st.plan ? { rid: st.plan.rid, walls: st.plan.walls.length, done: !!st.plan.wallsDone } : null, hl: !!st.hl, crates: !!st.crates, roomLv: { ...S.roomLv }, dagam: { ...S.dagam }, models: S.models.map((m) => (m ? m.blocks.length : 0)) }),
    // robots: place / remove in board cells, pick a material / shape / item, check the arch / the model
    place: (x, y, z, shape = 'full', mat = 'even') => { const r = plot.place(x, y, z, shape, 0, mat); if (r.ok) persist(); return r; },
    item: (x, y, z, t) => { const r = plot.placeItem(x, y, z, t, 0); if (r.ok) persist(); return r; },
    remove: (x, y, z) => { const r = plot.remove(x, y, z); if (r.ok) persist(); return r; },
    select: (o) => { st.sel = { ...st.sel, ...o }; refreshHud(); },
    archPut: (i, j) => archPlace({ x: i, y: j, z: 0 }), archCheck: () => archCheckNow(),
    modelPut: (x, y, z) => { const r = model.place(x, y, z, 'full', 0, 'gazit'); saveModel(); return r; }, modelCheck: () => modelChallenge(),
    credit: (k, lv, stars) => { const c = M.creditStars(S, k, lv, stars); persist(); return c; },
    standNow: () => showStand(),   // test only: the standing arch, seen from the arch's own camera
    dbg: () => ({ row: S.row, drag: drag && { kind: drag.kind, moved: drag.moved, start: !!drag.start }, ptrs: ptrs.size, sel: st.sel, pick: st.pick }),
    cart: (o) => cartArrives({ auto: true, ...(o || {}) }), openCrates: () => st.crates && st.crates.open(), tap: (x, y) => tap(x, y), aim: (x, y) => { const g = aimGhost(x, y); return g && { x: g.x, y: g.y, z: g.z, ok: g.ok, why: g.why, hit: g.P && g.P.hit, ground: g.P && g.P.ground, out: g.P && g.P.out }; }, cam: (o) => Object.assign(st.cam, o || {}), board: () => plot, world: () => W, M, ground: (x, z) => host.ground(x, z),
  };
  try { globalThis.__MCH = api; } catch (e) { /* */ }
  return api;
}
