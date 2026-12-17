/* ── s173b (build 173, stage 2: part 6) ── sod/ch81.js — "קיץ 1981 · שחזור משחקי" (spec sod-haaron §11, §3.4, §4 "מצב 1981",
 * "מצב דליים", "מצב הקשבה"): its own small scene (sheet sod81: one axis s = amot in from the opening, the corridor 4 wide and 5 high,
 * illustration only). The child walks after a lantern that keeps 4 amot ahead with a long shadow on the wall (no figure, no face, no
 * voice); the left thumb walks and turns, the right thumb's drag aims the beam (25° wide; it stays where it was left), a right tap
 * is the action. Six discoveries (the beam's middle on a target for 0.4 s within 6 amot; 10 points each, once), the water's surface
 * opens the bucket chain (buckets.js: 3 levels, 5/7/9), then the mud, the arch, the vault and the end wall; a knock; "עצור לרגע.
 * הקשב." — one quiet second starts the three echo layers (game sound design), silence, one drop; the lantern is raised: an ordinary
 * wall. "המקום שומר על סודו." Then the fade, and index.js shows today's sealed gate. ── /s173b ── */
import { owe } from './bridge.js';
import * as THREE from 'three';
import { createChain, BCAL, GRADE_NAME } from './buckets.js';
import { CAL } from './model.js';

const K = { len: 57, w: 4, h: 5, pool: [20, 32], lanternAhead: 4, lanternWait: 4, lanternStop: 54, knockS: 54, beamDeg: 25, yawMax: 60, pitchMax: 40,
  speed: 3.4, mud: 0.6, discR: 1, discT: 0.4, discNear: 6, quiet: 1, layer: 1.3, silence: 1.5, flashAfter: 20 };
export const DISC = [
  { s: 5, y: 2, z: -2, name: 'סימני חציבה' }, { s: 11, y: 2.5, z: 2, name: 'מים על האבן' }, { s: 17, y: 5, z: 0, name: 'קשת עתיקה' },
  { s: 38, y: 4.4, z: 0, name: 'קשת השער' }, { s: 46, y: 5, z: 0, name: 'הקמרון' }, { s: 57, y: 2.2, z: 0, name: 'קיר הקצה', near: 51 },
];
const WATER = { s: 21.5, y: -0.25, z: 0 };
const GREY = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
function box(x0, y0, z0, x1, y1, z1, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m; }
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

export function start81({ renderer, root, st, snd, buzz, save, hero, O = {}, makeWorker = null, onDone }) {
  const canvas = renderer.domElement, W = () => innerWidth, H = () => innerHeight;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050403'); scene.fog = new THREE.Fog('#050403', 6, 30);
  const hemi = new THREE.HemisphereLight('#7a7f88', '#1a140e', 0.09); scene.add(hemi);
  const camera = new THREE.PerspectiveCamera(62, W() / H(), 0.1, 200);
  const M = { rock: GREY('#7d7569'), rock2: GREY('#6c645a'), floor: GREY('#6f685e'), mud: GREY('#4b3b2b'), ashlar: GREY('#8d8678'), lantern: GREY('#3d3a36') };
  // the corridor (sheet sod81), the pool, the mud, the arch, the vault, the end wall
  scene.add(box(-2, -0.5, -K.w / 2, K.pool[0], 0, K.w / 2, M.floor));
  const mudFloor = box(K.pool[0], -0.8, -K.w / 2, K.len, -0.3, K.w / 2, M.mud); scene.add(mudFloor);
  const poolBed = box(K.pool[0], -1.6, -K.w / 2, K.pool[1], -1.4, K.w / 2, M.rock2); scene.add(poolBed);
  for (const z of [-K.w / 2 - 0.5, K.w / 2 + 0.5]) scene.add(box(-2, -1.6, z - 0.5, K.len + 1, K.h, z + 0.5, M.rock));
  scene.add(box(-2, K.h, -K.w / 2 - 1, 42, K.h + 0.8, K.w / 2 + 1, M.rock2), box(50, K.h, -K.w / 2 - 1, K.len + 1, K.h + 0.8, K.w / 2 + 1, M.rock2));
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(K.w / 2, K.w / 2, 8, 14, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ color: '#8a8275', side: THREE.BackSide, flatShading: true }));
  vault.rotation.z = Math.PI / 2; vault.rotation.y = Math.PI / 2; vault.rotation.order = 'YZX'; vault.position.set(46, K.h - 0.1, 0); scene.add(vault);
  const endWall = box(K.len, -1, -K.w / 2, K.len + 0.8, K.h, K.w / 2, M.ashlar); scene.add(endWall);
  for (let k = 1; k < 5; k++) { const ln = box(K.len - 0.01, k * 1.0 - 0.02, -K.w / 2, K.len, k * 1.0 + 0.02, K.w / 2, GREY('#6f6a60')); scene.add(ln); }
  const rib = (s, mat, r = K.w / 2, thick = 0.35) => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(r, thick / 2, 6, 16, Math.PI), mat); t.rotation.y = Math.PI / 2; t.position.set(s, K.h - r + 0.05, 0); g.add(t);
    for (const z of [-r, r]) g.add(box(s - 0.2, -0.5, z - 0.2, s + 0.2, K.h - r + 0.05, z + 0.2, mat)); return g; };
  scene.add(rib(17, GREY('#8b8378'), K.w / 2 - 0.05, 0.28), rib(38, GREY('#9a9283'), K.w / 2 - 0.1, 0.5));
  // discovery 1: chisel marks on the left wall; 2: wet stone with drops on the right; (3: the old arch above, the rib at 17)
  const marks = new THREE.Group(); for (let i = 0; i < 9; i++) { const m = box(-0.05, -0.04, -0.4, 0.05, 0.04, 0.4, GREY('#4e4840')); m.rotation.x = 0.6 + (i % 2) * 0.15; m.position.set(4.2 + i * 0.2, 1.6 + (i % 3) * 0.3, -K.w / 2 + 0.03); marks.add(m); } scene.add(marks);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshPhongMaterial({ color: '#5a6066', shininess: 90, specular: '#cfd7de' })); wet.rotation.y = Math.PI; wet.position.set(11, 2.4, K.w / 2 - 0.02); scene.add(wet);
  // the water (the pool, 20 … 32), its level drops after each level
  const waterM = new THREE.MeshPhongMaterial({ color: '#26323a', shininess: 120, specular: '#9fb3c2', transparent: true, opacity: 0.92 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(K.pool[1] - K.pool[0] + 0.5, K.w).rotateX(-Math.PI / 2), waterM); water.position.set((K.pool[0] + K.pool[1]) / 2, WATER.y, 0); scene.add(water);
  const sparkle = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#cfe6ff', transparent: true, opacity: 0, depthWrite: false })); sparkle.scale.setScalar(0.5); sparkle.position.set(20.8, WATER.y + 0.05, 0.4); scene.add(sparkle);

  // the child (the player's own hero, moved here for the chapter) and his beam
  const prevParent = hero.root.parent; scene.add(hero.root);
  const kid = { s: 0.8, z: 0, h: 0, y: 0, moving: 0 };   // h: radians from +s (left turn positive toward −z)
  const aim = { yaw: 0, pitch: -6 };
  const spot = new THREE.SpotLight('#fff0cf', 40, 20, (K.beamDeg / 2) * Math.PI / 180, 0.45, 1.6); scene.add(spot, spot.target);
  const coneM = new THREE.MeshBasicMaterial({ color: '#fff3d8', transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(Math.tan((K.beamDeg / 2) * Math.PI / 180) * 9, 9, 18, 1, true).translate(0, -4.5, 0).rotateX(-Math.PI / 2), coneM); scene.add(cone);
  // the lantern ahead and its long shadow on the wall (no figure)
  const lantern = new THREE.Group(); lantern.add(box(-0.12, 0, -0.12, 0.12, 0.3, 0.12, M.lantern));
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd68a' })); glass.position.y = 0.15; lantern.add(glass);
  const lLight = new THREE.PointLight('#ffbf6a', 2.4, 10, 1.4); lLight.position.y = 0.2; lantern.add(lLight); scene.add(lantern);
  const shTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 160; const g = c.getContext('2d'); g.filter = 'blur(6px)'; g.fillStyle = '#000'; g.beginPath(); g.ellipse(32, 26, 11, 14, 0, 0, 7); g.fill(); g.fillRect(18, 38, 28, 80); g.fillRect(20, 112, 10, 44); g.fillRect(34, 112, 10, 44); return new THREE.CanvasTexture(c); })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.8), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.6, depthWrite: false })); shadow.position.set(0, 1.9, -K.w / 2 + 0.03); scene.add(shadow);
  let lanS = K.lanternWait;
  // dust in the beam (thickens toward the end wall); drops for discovery 2
  const ND = 160, dp = new Float32Array(ND * 3), dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3).setUsage(THREE.DynamicDrawUsage));
  const dustM = new THREE.PointsMaterial({ color: '#d9cdb5', size: 0.05, transparent: true, opacity: 0.35, depthWrite: false }); const dust = new THREE.Points(dgeo, dustM); dust.frustumCulled = false; scene.add(dust);
  for (let i = 0; i < ND; i++) dp.set([Math.random() * K.len, Math.random() * K.h, (Math.random() - 0.5) * K.w], i * 3);
  const drops = []; const dropM = new THREE.MeshBasicMaterial({ color: '#cfe3f0' });
  // the chain's workers (generic figures, always working, gone with the section's end) and the buckets
  const workers = [], bucketsG = new THREE.Group(); scene.add(bucketsG);
  const bucketGeo = new THREE.CylinderGeometry(0.22, 0.17, 0.36, 10), bucketM = GREY('#8c8f92');
  const mkBucket = () => { const b = new THREE.Mesh(bucketGeo, bucketM); const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 4, 10, Math.PI), bucketM); h.position.y = 0.18; b.add(h); return b; };
  const WK = [{ s: 17.7, z: -1.15 }, { s: 15.3, z: 0.95 }, { s: 12.9, z: -1.05 }];

  /* ── the screen ── */
  const ui = document.createElement('div'); ui.className = 's-81'; root.appendChild(ui);
  ui.innerHTML = `<style>
#sod-ui .s-81{position:absolute;inset:0;pointer-events:none}
#sod-ui .s-81 .t{position:absolute;left:0;right:0;top:34%;text-align:center;font-size:clamp(24px,6vh,44px);font-weight:800;color:#f3dfb4;text-shadow:0 3px 16px #000;opacity:0;transition:opacity 1s}
#sod-ui .s-81 .say{position:absolute;left:8%;right:8%;top:40%;text-align:center;font-size:clamp(20px,5vh,32px);font-weight:700;text-shadow:0 2px 12px #000;opacity:0;transition:opacity .6s}
#sod-ui .s-81 .say.blink{animation:s81b 1s}@keyframes s81b{0%,100%{opacity:1}50%{opacity:.25}}
#sod-ui .s-81 .fade{position:absolute;inset:0;background:#000;opacity:1;transition:opacity 1.5s}
#sod-ui .s-81 .tint{position:absolute;inset:0;background:#6b4a1a;mix-blend-mode:soft-light;opacity:.5}
#sod-ui .s-81 .pop{position:absolute;left:0;right:0;top:22%;text-align:center;font-size:clamp(18px,4.5vh,28px);font-weight:800;color:#ffe39a;text-shadow:0 2px 10px #000;opacity:0;transition:opacity .4s}
#sod-ui .s-81 .bk{position:absolute;right:9%;bottom:4%;width:130px;height:150px;display:none}
#sod-ui .s-81 .bk.on{display:block}
#sod-ui .s-81 .hand{position:absolute;left:9%;bottom:30%;width:120px;height:90px;display:none;transition:transform .12s}
#sod-ui .s-81 .hand.on{display:block}
#sod-ui .s-81 .streak{position:absolute;right:calc(9% + 65px);bottom:calc(4% + 156px);transform:translateX(50%);font-weight:800;text-shadow:0 1px 6px #000;opacity:.9}
#sod-ui .s-81 .obst{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:56px;border:3px dashed #ffe7a6;display:none;pointer-events:none}
#sod-ui .s-81 .obst.on{display:block}
#sod-ui .s-81 .skip{position:absolute;top:10px;left:64px;padding:10px 16px;border-radius:22px;border:0;background:#0007;color:#fff;font-size:15px;pointer-events:auto;display:none;min-height:44px}
#sod-ui .s-81 .perfect{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:clamp(40px,11vh,80px);font-weight:900;color:#ffe39a;text-shadow:0 4px 24px #000;background:radial-gradient(circle,#ffd76a66,#0000 70%);opacity:0;transition:opacity .5s}
</style>
<div class="tint"></div><div class="t">קיץ 1981 · שחזור משחקי</div><div class="say"></div><div class="pop"></div>
<svg class="bk" viewBox="0 0 130 150"><defs><clipPath id="s81c"><path d="M18 30 L112 30 L100 142 L30 142 Z"/></clipPath></defs>
<g clip-path="url(#s81c)"><rect x="0" y="0" width="130" height="150" fill="#2b2b2b88"/><path class="w" fill="#7fb0d0" d=""/></g>
<path d="M18 30 L112 30 L100 142 L30 142 Z" fill="none" stroke="#e8e8e8" stroke-width="4"/><path d="M14 30 Q65 -6 116 30" fill="none" stroke="#e8e8e8" stroke-width="3"/>
<line class="ln" x1="20" x2="110" stroke="#ffd76a" stroke-width="3" stroke-dasharray="7 5"/></svg>
<svg class="hand" viewBox="0 0 120 90"><g class="hg"><rect x="0" y="38" width="62" height="16" rx="8" fill="#c99a72"/><g class="palm"><circle cx="74" cy="46" r="17" fill="#d8a97f"/>
<g class="fing"><rect x="84" y="26" width="8" height="22" rx="4" fill="#d8a97f"/><rect x="92" y="32" width="8" height="20" rx="4" fill="#d8a97f"/><rect x="88" y="52" width="8" height="18" rx="4" fill="#d8a97f"/></g></g>
<circle class="ring" cx="74" cy="46" r="27" fill="none" stroke="#ffe7a6" stroke-width="4" opacity="0"/></g></svg>
<div class="streak"></div><div class="obst"></div><button class="skip">דלג</button><div class="perfect">מושלם</div><div class="fade"></div>`;
  const $ = (s) => ui.querySelector(s);
  const tEl = $('.t'), sayEl = $('.say'), popEl = $('.pop'), fadeEl = $('.fade'), bkEl = $('.bk'), wPath = $('.bk .w'), lnEl = $('.bk .ln'), handEl = $('.hand'), handG = $('.hand .hg'), ringEl = $('.hand .ring'), fingEl = $('.hand .fing'), streakEl = $('.streak'), obstEl = $('.obst'), skipEl = $('.skip'), perfEl = $('.perfect');
  const LINE_Y = 142 - 112 * BCAL.line; lnEl.setAttribute('y1', LINE_Y); lnEl.setAttribute('y2', LINE_Y);
  let popT = 0; function pop(txt) { popEl.textContent = txt; popEl.style.opacity = 1; popT = 1.4; }
  function say(txt) { if (txt) { sayEl.textContent = txt; sayEl.style.opacity = 1; } else sayEl.style.opacity = 0; }

  /* ── state ── */
  // ── s173c ── O.hall = 1…3: the chain alone, in the games hall (§14.1: the same three levels; the hall settles the points): no save
  // writes, no walk, the level's end returns { hall, sum, perfect, grades }
  const HALL = O.hall | 0;
  const repeat = (st.ch81 || 0) >= 4 || !!HALL;
  let mode = 'walk';   // 'walk' | 'buckets' | 'listen' | 'end'
  let section = HALL ? 2 : st.ch81 >= 3 && !repeat ? 3 : st.ch81 === 2 && !repeat ? 2 : 1;
  if (!repeat && (st.ch81 || 0) < 1) { st.ch81 = 1; save(); }
  const discT = new Array(6).fill(0); let waterFound = false, waterT = 0;
  let chain = null, obst = null, swipeF = null, rip = 0, bucketsDone = section >= 3, levelNow = HALL || Math.min(3, (st.bucketLevel || 0) + 1), carried = [];
  const listen = { quietT: 0, seqT: -1, touchT: 0, flashed: false, raised: 0, done: false, grace: 0 };
  if (section === 2) { kid.s = 19.4; waterFound = true; }
  if (section === 3) { kid.s = O.wallStart ? 50 : 33; }
  lanS = section === 3 ? Math.min(K.lanternStop, kid.s + K.lanternAhead) : section === 2 ? 19.6 : K.lanternWait;
  function setWater(level) { const y = WATER.y - 0.32 * level; water.position.y = y; }
  setWater(HALL ? HALL - 1 : section >= 3 ? 3 : (st.bucketLevel || 0));
  if (HALL) tEl.textContent = `שרשרת הדליים · מפלס ${HALL}`;
  if (section >= 3) { water.visible = false; poolBed.visible = false; }
  if (repeat && !HALL) skipEl.style.display = 'block';
  skipEl.addEventListener('click', (e) => { e.stopPropagation(); finish(true); });

  /* ── touch (§4 "מצב 1981", "מצב דליים", "מצב הקשבה") ── */
  const P = new Map(); const keys = new Set(); let joy = null;
  function down(e) {
    if (e.target !== canvas) return; try { e.preventDefault(); canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    snd.init();
    const f = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: 0, hist: [[performance.now(), e.clientX]], mouse: e.pointerType === 'mouse' };
    if (mode === 'end') return;
    if (mode === 'listen') { P.set(f.id, f); return; }
    if (mode === 'buckets') {
      if (obst && obst.on && Math.hypot(f.x - obst.sx, f.y - obst.sy) <= 60) { f.role = 'obst'; hitObst(); }
      else f.role = f.x > W() / 2 ? 'fill' : 'swipe';
      P.set(f.id, f); return;
    }
    f.role = !f.mouse && f.x < W() / 2 ? 'joy' : 'beam'; P.set(f.id, f);
  }
  function move(e) {
    const f = P.get(e.pointerId); if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; f.moved = Math.max(f.moved, Math.hypot(f.x - f.x0, f.y - f.y0));
    const now = performance.now(); f.hist.push([now, f.x]); while (f.hist.length > 2 && now - f.hist[0][0] > 60) f.hist.shift();
    if (f.role === 'beam' && f.moved > CAL.slop) { aim.yaw = Math.max(-K.yawMax, Math.min(K.yawMax, aim.yaw - dx * 0.22)); aim.pitch = Math.max(-K.pitchMax, Math.min(K.pitchMax, aim.pitch - dy * 0.22)); }
    if (f.role === 'swipe' && chain && !f.used) {
      const v = (f.x - f.hist[0][1]) / Math.max(1, now - f.hist[0][0]); rip = Math.max(rip, Math.abs(v));
      if (f.x - f.x0 <= -BCAL.swipe && Math.abs(f.y - f.y0) < Math.abs(f.x - f.x0)) { f.used = true; doSwipe(f.x - f.x0, Math.abs(v)); }
    }
  }
  function up(e) {
    const f = P.get(e.pointerId); if (!f) return; P.delete(e.pointerId);
    if (e.type === 'pointerup' && f.role === 'beam' && f.moved <= CAL.slop && performance.now() - f.t0 <= CAL.tapMs) action(f.x, f.y);
  }
  canvas.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const kd = (e) => keys.add(e.key.toLowerCase()), ku = (e) => keys.delete(e.key.toLowerCase()); addEventListener('keydown', kd); addEventListener('keyup', ku);
  function joyVec() { for (const f of P.values()) if (f.role === 'joy') { const dx = f.x - f.x0, dy = f.y - f.y0, d = Math.hypot(dx, dy); if (d <= CAL.slop) return { x: 0, y: 0 }; const k = Math.min(1, (d - CAL.slop) / 48) / d; return { x: dx * k, y: dy * k }; } return { x: 0, y: 0 }; }

  /* ── the action: the knock on the end wall ── */
  function action() { if (mode === 'walk' && section === 3 && kid.s >= K.knockS) knockWall(); }
  function knockWall() { snd.thud(); buzz(CAL.click); hero.play && hero.play('pickup', { speed: 1.8, restart: true, then: 'idle' }); mode = 'listen'; listen.quietT = 0; listen.seqT = -1; listen.grace = 0.4; setTimeout(() => say('עצור לרגע. הקשב.'), 500); }

  /* ── the buckets (§11 "קטע 2") ── */
  function startBuckets(level) {
    mode = 'buckets'; section = 2; if (!repeat && (st.ch81 || 0) < 2) { st.ch81 = 2; save(); }
    levelNow = level; chain = createChain(level); obst = null; bkEl.classList.add('on'); handEl.classList.add('on'); setWater(level - 1);
    if (!workers.length) WK.forEach((p, i) => { const w = makeWorker ? makeWorker(i) : null; const g = w ? w.root : box(-0.25, 0, -0.2, 0.25, 2.4, 0.2, GREY('#77706a')); scene.add(g); g.position.set(p.s, 0, p.z); g.rotation.y = i === 0 ? -Math.PI / 2 + 0.6 : -Math.PI / 2; workers.push({ g, w }); });
    pop(level === 1 ? 'דיוק' : level === 2 ? 'רצף' : 'הסתגלות');
  }
  function doSwipe(dx, v) {
    if (!chain || chain.done) return;
    const r = chain.swipe(dx, v);
    for (const e of chain.events) onChainEv(e);
    if (r === 'notready') pop('עוד מעט מים');
    if (r === 'late') pop('היד חזרה: הדלי מחכה');
  }
  function onChainEv(e) {
    if (e.ev === 'taken') {
      const name = GRADE_NAME[e.grade] || ''; pop(`${name} +${e.grade}`); buzz(e.grade === 40 ? CAL.click : CAL.tick); snd.splash && e.how === 'early' && snd.splash();
      if (e.slosh) snd.splash(); else snd.tak();
      const b = mkBucket(); b.position.set(kid.s - 0.6, 1.0, 0.3); bucketsG.add(b); carried.push({ b, t: 0 });
      if (workers[0] && workers[0].w) workers[0].w.play('pickup', { speed: 2, restart: true, then: 'idle' });
    }
    if (e.ev === 'spill') { snd.splash(); }
    if (e.ev === 'slosh') { rip = 3; }
    if (e.ev === 'tell') { workers[0] && (workers[0].tell = 0.6); }
    if (e.ev === 'levelDone') levelDone(e);
  }
  function levelDone(e) {
    const L = levelNow - 1, best = st.bucketBest[L] || 0, add = Math.max(0, e.sum - best);
    if (!repeat) { st.bucketBest[L] = Math.max(best, e.sum); owe(st, add, 'buckets' + levelNow); save(); }
    if (e.perfect) { perfEl.style.opacity = 1; buzz(CAL.long); snd.peak(); setTimeout(() => (perfEl.style.opacity = 0), 1600); }
    if (HALL) { pop(`מפלס ${levelNow}: ${e.sum}`); chain.done = true; setTimeout(() => { snd.pour(false); stop(); onDone && onDone({ hall: true, sum: e.sum, perfect: e.perfect, grades: e.grades }); }, e.perfect ? 1900 : 1300); return; }
    pop(`מפלס ${levelNow}: ${e.sum}${add && !repeat ? ` (+${add})` : ''}`);
    // the water goes down; a thing that blocks shows on the dry floor, front right (3 taps clear it)
    setTimeout(() => { setWater(levelNow); const kinds = ['סחף', 'אבן', 'ערימת בוץ']; const m = levelNow === 2 ? box(-0.45, 0, -0.35, 0.45, 0.5, 0.35, GREY('#8a8174')) : new THREE.Mesh(new THREE.SphereGeometry(0.45, 7, 5).scale(1.3, 0.55, 1), GREY(levelNow === 1 ? '#6d5f4e' : '#4c3b2a'));
      m.position.set(kid.s + 0.9, -0.05, 1.05); scene.add(m); obst = { m, taps: 0, on: true, sx: 0, sy: 0, kind: kinds[levelNow - 1] }; obstEl.classList.add('on'); }, 900);
  }
  function hitObst() {
    if (!obst || !obst.on) return; obst.taps++; buzz(CAL.tick); snd.tak(); obst.m.scale.multiplyScalar(0.72);
    if (obst.taps >= 3) { obst.on = false; obstEl.classList.remove('on'); scene.remove(obst.m);
      if (!repeat) { st.bucketLevel = Math.max(st.bucketLevel || 0, levelNow); save(); }
      if (levelNow < 3) startBuckets(levelNow + 1); else endBuckets(); }
  }
  function endBuckets() {
    chain = null; bkEl.classList.remove('on'); handEl.classList.remove('on'); streakEl.textContent = '';
    for (const w of workers) scene.remove(w.g); workers.length = 0; for (const c of carried) bucketsG.remove(c.b); carried = [];
    water.visible = false; poolBed.visible = false; bucketsDone = true; section = 3; mode = 'walk'; if (!repeat && (st.ch81 || 0) < 3) { st.ch81 = 3; save(); }
  }

  /* ── the camera, the beam ── */
  const camLook = new THREE.Vector3(); let camPos = null;
  const fwd = () => new THREE.Vector3(Math.cos(kid.h), 0, Math.sin(kid.h));
  function beamDir() { const yaw = kid.h + aim.yaw * Math.PI / 180, p = aim.pitch * Math.PI / 180; return new THREE.Vector3(Math.cos(yaw) * Math.cos(p), Math.sin(p), Math.sin(yaw) * Math.cos(p)); }
  function groundY(s) { return s < K.pool[0] - 0.3 ? 0 : bucketsDone ? -0.3 : 0; }

  /* ── the end: the listening, the narrator, the fade ── */
  function listenStep(dt) {
    // ⚑ review round 1 (Gemini): 0.4 s after the knock a thumb still on the glass does not count
    if (listen.grace > 0) { listen.grace -= dt; P.clear(); }
    const touching = P.size > 0;
    listen.touchT += dt;
    if (!listen.flashed && listen.touchT >= K.flashAfter && listen.seqT < 0) { listen.flashed = true; sayEl.classList.remove('blink'); void sayEl.offsetWidth; sayEl.classList.add('blink'); }
    if (listen.seqT >= 0) {
      if (touching && listen.seqT < 3 * K.layer + K.silence) { listen.seqT = -1; listen.quietT = 0; snd.hush(); return; }
      const t0 = listen.seqT; listen.seqT += dt; const t1 = listen.seqT;
      const at = (t) => t0 < t && t1 >= t;
      if (at(0.001)) { snd.echo(0); ripple(0); } if (at(K.layer)) { snd.echo(1); ripple(1); } if (at(2 * K.layer)) { snd.echo(2); ripple(2); }
      if (at(3 * K.layer + K.silence)) { snd.drop(0.22); }
      if (t1 > 3 * K.layer + K.silence + 0.4) { listen.raised = Math.min(1, listen.raised + dt / 1.2); aim.pitch = -6 + 30 * ease(listen.raised); aim.yaw = 0; say(null); }
      if (at(3 * K.layer + K.silence + 2.2)) say('המקום שומר על סודו.');
      if (at(3 * K.layer + K.silence + 5.4)) { say(null); }
      if (at(3 * K.layer + K.silence + 5.8)) finish(false);
      return;
    }
    if (touching) { listen.quietT = 0; return; }
    listen.quietT += dt; if (listen.quietT >= K.quiet) { listen.seqT = 0; }
  }
  /** a soft sound ring on the screen for each echo layer (⚑ review round 1, Gemini: the child sees the quiet working; no counter) */
  function ripple(k) { const r = document.createElement('div'); r.style.cssText = `position:absolute;left:50%;top:48%;width:40px;height:40px;margin:-20px;border-radius:50%;border:2px solid #f3dfb4;opacity:${0.55 - k * 0.12};transition:transform 1.3s ease-out,opacity 1.3s ease-out;pointer-events:none`; ui.appendChild(r); requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transform = `scale(${9 + k * 3})`; r.style.opacity = 0; })); setTimeout(() => r.remove(), 1400); }
  let finished = false;
  function finish(skipped) {
    if (finished) return; finished = true; mode = 'end'; fadeEl.style.opacity = 1;
    const first = !st.ch81Paid && !repeat;
    if (!repeat) { st.ch81 = 4; save(); }
    setTimeout(() => { stop(); onDone && onDone({ first, skipped }); }, 1600);
  }

  /* ── the frame ── */
  let raf = 0, last = performance.now(), stepT = 0, tTitle = 0;
  setTimeout(() => { fadeEl.style.opacity = 0; tEl.style.opacity = 1; }, 60); setTimeout(() => (tEl.style.opacity = 0), 2600);
  if (section === 2) setTimeout(() => startBuckets(levelNow), 600);
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; tTitle += dt;
    if (popT > 0) { popT -= dt; if (popT <= 0) popEl.style.opacity = 0; }
    // walking (mode walk): the left thumb walks and turns; the mud is slow; near the end wall the step slows a little more
    if (mode === 'walk') {
      const v = joyVec(); let fwdIn = -v.y, turn = v.x;
      if (keys.has('w')) fwdIn += 1; if (keys.has('s')) fwdIn -= 1; if (keys.has('a')) turn -= 1; if (keys.has('d')) turn += 1;
      if (api.botWalk != null) { fwdIn = api.botWalk; turn = 0; kid.h += (0 - kid.h) * Math.min(1, dt * 4); }
      kid.h += turn * dt * 1.8; kid.h = Math.max(-1.3, Math.min(1.3, kid.h));
      const mud = kid.s >= K.pool[0] ? K.mud : 1, near = kid.s > 50 ? 1 - 0.45 * ease((kid.s - 50) / 6) : 1;
      const sp = Math.max(-0.5, Math.min(1, fwdIn)) * K.speed * mud * near;
      const f = fwd(); kid.s += f.x * sp * dt; kid.z += f.z * sp * dt;
      const maxS = bucketsDone ? K.len - 0.9 : K.pool[0] - 0.4;
      kid.s = Math.max(0.3, Math.min(maxS, kid.s)); kid.z = Math.max(-K.w / 2 + 0.55, Math.min(K.w / 2 - 0.55, kid.z));
      kid.moving = Math.abs(sp) > 0.2 ? 1 : 0;
      if (kid.moving) { stepT += dt; if (stepT > (mud < 1 ? 0.62 : 0.45)) { stepT = 0; snd.step(mud < 1); if (mud < 1) buzz(CAL.tick); } }
      const want = kid.moving ? 'walk' : 'idle'; if (hero.act !== want && api.act !== want) { try { hero.play(want, { speed: mud < 1 ? 0.6 : 1 }); } catch (e) { /* */ } api.act = want; }
      if (!waterFound && kid.s >= K.pool[0] - 2.2) sparkle.material.opacity = 0.4 + 0.3 * Math.sin(now / 180); else sparkle.material.opacity = 0;
    }
    kid.y += (groundY(kid.s) - kid.y) * Math.min(1, dt * 8);
    hero.root.position.set(kid.s, kid.y, kid.z); hero.root.rotation.y = -kid.h + Math.PI / 2;
    if (hero.update) hero.update(dt);
    // the lantern keeps 4 ahead (waits at 4 first; stops at the water until the chain is done, then at 54)
    const cap = bucketsDone ? K.lanternStop : K.pool[0] - 0.6;
    lanS += (Math.min(cap, Math.max(K.lanternWait, kid.s + K.lanternAhead)) - lanS) * Math.min(1, dt * 1.6);
    const bob = Math.sin(now / 420) * 0.05; lantern.position.set(lanS, 1.55 + bob, -0.7); shadow.position.set(lanS + 1.1, 1.95 + bob, -K.w / 2 + 0.03); shadow.scale.x = 1 + 0.08 * Math.sin(now / 700);
    // the beam
    const hand = new THREE.Vector3(kid.s, kid.y + 1.35, kid.z).add(fwd().multiplyScalar(0.3)), bd = beamDir();
    spot.position.copy(hand); spot.target.position.copy(hand.clone().add(bd)); spot.target.updateMatrixWorld();
    const dim = section === 3 && kid.s > 50 ? 1 - 0.25 * ease((kid.s - 50) / 6) : 1; spot.intensity = 40 * dim;
    cone.position.copy(hand); cone.lookAt(hand.clone().add(bd)); coneM.opacity = 0.045 + (section === 3 ? 0.05 * ease((kid.s - 48) / 8) : 0);
    dustM.opacity = 0.3 + (section === 3 ? 0.4 * ease((kid.s - 46) / 10) : 0);
    // the discoveries: the beam's middle on a target for 0.4 s, within 6 amot
    if (mode === 'walk') {
      DISC.forEach((D, i) => { if (st.disc[i] && !repeat) return; const c = new THREE.Vector3(D.s, D.y, D.z);
        const near = Math.hypot(kid.s - D.s, kid.z - D.z) <= K.discNear || (D.near && kid.s >= D.near);
        const v = c.clone().sub(hand), t = v.dot(bd), dist = t > 0 ? v.clone().sub(bd.clone().multiplyScalar(t)).length() : 99;
        if (near && dist <= K.discR && (i < 3 || bucketsDone) && tTitle > 2.8) { discT[i] += dt; if (discT[i] >= K.discT && !api.found[i]) found(i); } else discT[i] = 0; });
      if (!waterFound) { const c = new THREE.Vector3(WATER.s, water.position.y, WATER.z), v = c.clone().sub(hand), t = v.dot(bd), dist = t > 0 ? v.clone().sub(bd.clone().multiplyScalar(t)).length() : 99;
        if (kid.s >= K.pool[0] - 3 && dist <= 1.2) { waterT += dt; if (waterT >= K.discT) { waterFound = true; snd.glow(); buzz(CAL.click); setTimeout(() => startBuckets(levelNow), 700); } } else waterT = 0; }
    }
    // the chain
    if (mode === 'buckets' && chain) {
      let filling = false; for (const f of P.values()) if (f.role === 'fill') filling = true;
      if (api.botFill != null) filling = api.botFill;
      const ev = chain.step(dt, filling); for (const e of ev) onChainEv(e);
      snd.pour(filling && !chain.waiting && !chain.done); snd.pourLevel(chain.fill);
      const fy = 142 - 112 * chain.fill; rip = Math.max(0, rip - dt * 2.5); const A = Math.min(9, 1.5 + rip * 4), ph = now / 90;
      let d = `M0 ${fy}`; for (let x = 0; x <= 130; x += 10) d += ` L${x} ${fy + Math.sin(x / 14 + ph) * A * (filling ? 1 : 0.5)}`; d += ' L130 150 L0 150 Z'; wPath.setAttribute('d', d);
      wPath.setAttribute('fill', chain.spilled ? '#9cc7e2' : '#7fb0d0');
      const hp = chain.hand.phase, ht = chain.hand.t, tell = chain.telling > 0;
      const tx = hp === 'ext' ? -60 + 60 * ease(ht / (BCAL.ext * chain.hand.k)) : hp === 'open' ? 0 : -60 * ease(ht / (BCAL.ret * chain.hand.k));
      handG.setAttribute('transform', `translate(${tx},${tell ? 14 : 0})`); ringEl.setAttribute('opacity', hp === 'open' && !tell ? 0.9 : 0); fingEl.setAttribute('opacity', hp === 'open' ? 1 : 0.35);
      streakEl.textContent = chain.streak >= 2 ? `רצף ${chain.streak}` : '';
      workers.forEach((w, i) => { const tl = w.tell || 0; if (tl > 0) w.tell -= dt; w.g.position.y = tl > 0 ? -0.08 : 0; w.g.position.x = WK[i].s + (tl > 0 ? 0.12 * (1 - tl / 0.6) : 0); if (w.w && w.w.update) w.w.update(dt); });
    }
    if (obst && obst.on) { const v = obst.m.position.clone().project(camera); obst.sx = (v.x + 1) / 2 * W(); obst.sy = (1 - v.y) / 2 * H(); obstEl.style.left = obst.sx + 'px'; obstEl.style.top = obst.sy + 'px'; }
    // the buckets travel back along the chain
    for (const c of carried) { c.t += dt; const k = Math.min(1, c.t / 1.6); const i = Math.min(2, Math.floor(k * 3)), u = k * 3 - i; const A = i === 0 ? { s: kid.s - 0.6, z: 0.3 } : WK[i - 1], B = WK[i];
      c.b.position.set(A.s + (B.s - A.s) * u, 1.0 + 0.2 * Math.sin(u * Math.PI), A.z + (B.z - A.z) * u); if (k >= 1) c.b.visible = false; }
    // the drops of discovery 2 (and a few always)
    if (Math.random() < dt * (api.found[1] ? 3 : 0.4)) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 4), dropM); m.position.set(11 + (Math.random() - 0.5), 3.2, K.w / 2 - 0.12); scene.add(m); drops.push({ m, v: 0 }); }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.v += 9.8 * dt; d.m.position.y -= d.v * dt; if (d.m.position.y < 0) { scene.remove(d.m); drops.splice(i, 1); } }
    // dust drifts; near discovery 1 it stirs when found
    for (let i = 0; i < ND; i++) { dp[i * 3] += Math.sin(now / 900 + i) * 0.04 * dt; dp[i * 3 + 1] += Math.cos(now / 1100 + i * 1.7) * 0.03 * dt; }
    dgeo.attributes.position.needsUpdate = true;
    if (mode === 'listen') listenStep(dt);
    // the camera: stable behind the child (follows the walk; no free camera); in the chain a fixed side look over the water
    let eye, look;
    if (mode === 'buckets') { eye = new THREE.Vector3(kid.s + 2.4, 2.7, 1.0); look = new THREE.Vector3(kid.s - 2.6, 1.0, -0.5); }   // (from over the water, down the chain: the child in front, no worker between)
    else { const f = fwd(); eye = new THREE.Vector3(kid.s, kid.y + 2.5, kid.z).addScaledVector(f, -3.8); eye.z = Math.max(-1.6, Math.min(1.6, eye.z)); look = new THREE.Vector3(kid.s, kid.y + 1.3, kid.z).addScaledVector(f, 4); }
    if (!camPos) { camPos = eye.clone(); camLook.copy(look); }
    camPos.lerp(eye, Math.min(1, dt * 5)); camLook.lerp(look, Math.min(1, dt * 5)); camera.position.copy(camPos); camera.lookAt(camLook);
    renderer.render(scene, camera);
  }
  function found(i) {
    api.found[i] = true; buzz(CAL.click); snd.glow();
    if (!st.disc[i] && !repeat) { st.disc[i] = true; owe(st, 10, 'disc' + i); save(); pop(`${DISC[i].name} +10`); } else pop(DISC[i].name);
    if (i === 0) for (let k = 0; k < ND; k += 4) dp.set([5 + (Math.random() - 0.5) * 1.5, 1.5 + Math.random() * 1.2, -K.w / 2 + 0.2 + Math.random() * 0.6], k * 3);
    if (i === 2) { waterM.shininess = 200; waterM.specular.set('#ffffff'); }
  }
  const onResize = () => { camera.aspect = W() / H(); camera.updateProjectionMatrix(); }; addEventListener('resize', onResize);
  function stop() {
    cancelAnimationFrame(raf); snd.pour(false);
    canvas.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', onResize);
    if (prevParent) prevParent.add(hero.root); ui.remove();
  }
  raf = requestAnimationFrame(frame);
  const api = {
    found: [false, false, false, false, false, false], botWalk: null, botFill: null, act: null,
    get kid() { return kid; }, get aim() { return aim; }, get mode() { return mode; }, get chain() { return chain; }, get obst() { return obst; }, get listen() { return listen; }, scene, camera,
    swipe: (v = 0.6) => doSwipe(-60, v), tapObst: () => hitObst(), knock: () => knockWall(), finish, startBuckets,
    state: () => ({ mode, section, s: +kid.s.toFixed(1), disc: st.disc.slice(), found: api.found.slice(), water: waterFound, level: levelNow, fill: chain ? +chain.fill.toFixed(2) : null, hand: chain ? chain.hand.phase : null, grades: chain ? chain.grades.slice() : null, obst: !!(obst && obst.on), bucketLevel: st.bucketLevel, best: st.bucketBest.slice(), listen: { seq: +listen.seqT.toFixed(1), quiet: +listen.quietT.toFixed(1) }, ch81: st.ch81 }),
    stop,
  };
  return api;
}
