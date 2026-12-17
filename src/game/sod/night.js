/* ── s173 (build 173, part 8) ── sod/night.js — "המתליע בלילה" (spec v1.3.1 §13): a hidden level of stage-5 station 2, the wood
 * chamber at night. Entered by lighting the candle by the door (no waiting for night in the world). Grey prototype: the station's log
 * on its two trestles, the clean pile on the right, the rejects on the left, one candle.
 *   left thumb (left half): drag = roll the log · right thumb (right half): drag = the candle along the log (→←) and its tilt (↑↓),
 *   a short touch on the log = a knock (deep and still / hollow: the log trembles there, dust falls, the phone buzzes) ·
 *   either thumb on an end band (the gold bands) dragged right = clean, left = out — the station's decision (h130 wood.js).
 *   PC: the mouse the same (left half / right half); keys A D roll, arrows move and tilt the candle, space knocks under the candle.
 * Rules: night.model.js. The end of level 3 (§13): no axe, no sound; the child sets the tool down and raises the candle, the slanted
 * light falls on the floor and shows one broken seam; the line of Shekalim 6:2; the emblem "שומר הלשכה".
 *   startNight({ root, lv, st, save, pay, onExit, bot }) → api   (window.__NIGHT)
 * ──────────────────────────────────────────────────────────────────────────── */
import * as THREE from 'three';
import { NIGHT, NLOGS, nightWormy, lightOf, nightSeen, nightTap, nightDecide, nightRun, nightStars, nightEnd, carryEnd } from './night.model.js';
import { createSound } from './sound.js';

const D2R = Math.PI / 180;
const LINE = { l1: 'גלגלו את הבול והטו את הנר: יש נקבים? (המחשה)', l2: 'הלהבה זזה: כוונו תוך כדי גלגול (המחשה)', l3: 'הקישו והקשיבו: יש סימנים שהאור כמעט לא מראה (המחשה)',
  decide: 'קחו בקצה: ימינה נקי, שמאלה החוצה', worm: 'בבקיעה נמצאה תולעת', goodOut: 'בול נקי נזרק · חסר במלאי העצים', right: 'נכון', back: 'הבול חזר לחמורים' };
const SEAM = 'מעשה בכהן אחד שהיה מתעסק, וראה הרצפה שהיא משונה מחברותיה';
const CSS = `
.n173{position:fixed;inset:0;z-index:9500;direction:rtl;font-family:"Heebo",sans-serif;color:#FFF4D8;user-select:none;-webkit-user-select:none;touch-action:none}
.n173 canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.n173 .n-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:10px;padding:6px 12px 6px 60px;background:linear-gradient(#000a,#0000);pointer-events:none}
.n173 .n-top b{font-size:16px;font-weight:900}.n173 .n-dots{display:flex;gap:4px;margin-inline-start:8px}.n173 .n-dots i{width:11px;height:11px;border-radius:50%;background:#ffffff30}.n173 .n-dots i.k{background:#6FD07A}.n173 .n-dots i.p{background:#E0503A}.n173 .n-dots i.now{outline:2px solid #FFD45A}
.n173 .n-pts{margin-inline-start:auto;background:#FFD45A;color:#3A2304;border-radius:12px;padding:2px 10px;font-weight:900;font-size:13px}
.n173 .n-x{position:absolute;top:6px;left:8px;width:42px;height:42px;border-radius:50%;border:0;background:#ffffff26;color:#fff;font-size:18px;pointer-events:auto;z-index:3}
.n173 .n-line{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);max-width:80%;background:#0009;border-radius:12px;padding:5px 14px;font-size:14px;font-weight:800;text-align:center;pointer-events:none;transition:opacity .3s}
.n173 .n-word{position:absolute;top:22%;left:50%;transform:translate(-50%,0);font-size:28px;font-weight:900;text-shadow:0 2px 12px #000;pointer-events:none;opacity:0;transition:opacity .25s}
.n173 .n-pile{position:absolute;bottom:18%;font-size:13px;font-weight:900;padding:2px 10px;border-radius:10px;background:#0008;pointer-events:none}
.n173 .n-card{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#000b;z-index:5}
.n173 .n-cbox{max-width:78%;background:#1d160e;border:2px solid #8A6A40;border-radius:18px;padding:14px 20px;text-align:center;box-shadow:0 10px 30px #000}
.n173 .n-cbox h2{margin:0 0 6px;color:#FFD45A;font-size:21px}.n173 .n-cbox p{margin:0 0 8px;font-size:14.5px;line-height:1.45}.n173 .n-cbox .q{font-family:"Frank Ruhl Libre","David",serif;font-size:18px;color:#FFE7A6}
.n173 .n-cbox button{min-height:44px;margin:4px;padding:0 20px;border-radius:22px;border:0;font:inherit;font-weight:900;font-size:15px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208;cursor:pointer}
.n173 .n-cbox button.s{background:#ffffff22;color:#FFF4D8;box-shadow:none}
.n173 .n-stars{font-size:30px;letter-spacing:4px;color:#FFD45A}.n173 .n-stars i{font-style:normal;opacity:.25}
.n173 .n-wick{width:90px;height:150px;margin:6px auto 4px;position:relative;cursor:pointer;touch-action:manipulation}
.n173 .n-wick .cd{position:absolute;bottom:0;left:30px;width:30px;height:96px;border-radius:5px;background:linear-gradient(90deg,#d8cfbd,#f3ecde,#c9bea8)}
.n173 .n-wick .wk{position:absolute;bottom:96px;left:44px;width:2px;height:10px;background:#333}
.n173 .n-wick .fl{position:absolute;bottom:104px;left:33px;width:24px;height:40px;border-radius:50% 50% 45% 45%;background:radial-gradient(ellipse at 50% 70%,#fff8d0,#ffc040 45%,#ff7a1000 70%);opacity:0;transform:scale(.2);transform-origin:50% 100%;transition:all .6s}
.n173 .n-wick.lit .fl{opacity:1;transform:scale(1)}
.n173 .n-emb{width:88px;height:88px;margin:4px auto}
`;
/** the log's bark: a canvas of grain and small pits for the bump map — slanted light brings it up, flat light hides it */
function barkMaps() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 900; i++) { const y = Math.random() * 256, x = Math.random() * 512, w = 20 + Math.random() * 120; g.strokeStyle = `rgba(${Math.random() < 0.5 ? '40,40,40' : '200,200,200'},${0.15 + Math.random() * 0.25})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + (Math.random() - 0.5) * 6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function holeTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(6,3,1,1)'); r.addColorStop(0.4, 'rgba(20,12,4,.95)'); r.addColorStop(0.55, 'rgba(150,120,80,.45)'); r.addColorStop(0.8, 'rgba(140,110,70,.15)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
function flameTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 90, 2, 32, 80, 48); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(0.3, 'rgba(255,200,80,.9)'); r.addColorStop(0.7, 'rgba(255,120,20,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.beginPath(); g.ellipse(32, 80, 22, 46, 0, 0, Math.PI * 2); g.fill(); return new THREE.CanvasTexture(c);
}

export function startNight({ root = document.body, lv = 1, st = {}, save = () => {}, pay = () => {}, onExit = null, bot = null, snd = null, buzz = null } = {}) {
  if (!document.getElementById('n173-css')) { const s = document.createElement('style'); s.id = 'n173-css'; s.textContent = CSS; document.head.appendChild(s); }
  snd = snd || createSound();
  buzz = buzz || ((p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* */ } });
  const host = document.createElement('div'); host.className = 'n173'; root.appendChild(host);
  host.innerHTML = `<canvas></canvas><div class="n-top"><b>המתליע בלילה · רמה ${['', 'א', 'ב', 'ג'][lv]}</b><span class="n-dots"></span><span class="n-pts"></span></div>
    <div class="n-pile" style="right:5%">נקי</div><div class="n-pile" style="left:5%">החוצה</div><div class="n-word"></div><div class="n-line"></div>`;
  const q = (s) => host.querySelector(s), cv = q('canvas');
  const xb = document.createElement('button'); xb.className = 'n-x'; xb.textContent = '✕'; xb.setAttribute('aria-label', 'יציאה'); host.appendChild(xb);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#06080e'); scene.fog = new THREE.Fog('#06080e', 6, 16);
  const hemi = new THREE.HemisphereLight('#5a6a98', '#1a140c', 1.1); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#8aa0d0', 0.35); moon.position.set(4, 6, 5); scene.add(moon);   // (the door's moonlight: the room's shapes, never the holes)
  const camera = new THREE.PerspectiveCamera(46, 1, 0.05, 60);
  const LY = 0.95;   // the log's axis over the floor (on the trestles)
  // the room: the floor's slabs (one with a broken seam, in front of the trestles: §13's ending), the wall behind, the trestles, the piles
  const stoneM = new THREE.MeshStandardMaterial({ color: '#8f887b', roughness: 0.95, bumpMap: barkMaps(), bumpScale: 0.6 });
  const floorG = new THREE.Group(); scene.add(floorG);
  const ODD = { x: 0.5, z: 1.5 };
  for (let ix = -6; ix <= 6; ix++) for (let iz = -2; iz <= 4; iz++) {
    const odd = ix === ODD.x - 0.5 && iz === ODD.z - 0.5;
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.96), stoneM); t.position.set(ix + 0.5, -0.04 + (odd ? -0.012 : (Math.random() - 0.5) * 0.006), iz + 0.5); floorG.add(t);
  }
  const groutM = new THREE.MeshBasicMaterial({ color: '#000' });
  const crack = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.02, 0.05), groutM); crack.position.set(ODD.x, 0.001, ODD.z - 0.5); floorG.add(crack);
  const crack2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.5), groutM); crack2.position.set(ODD.x + 0.49, 0.001, ODD.z - 0.25); floorG.add(crack2);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.4), new THREE.MeshStandardMaterial({ color: '#7d766a', roughness: 1 })); wall.position.set(0, 3, -2.4); scene.add(wall);
  const woodM = new THREE.MeshStandardMaterial({ color: '#6e5a42', roughness: 0.9, flatShading: true });
  for (const x of [-1.2, 1.2]) for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), woodM); leg.position.set(x, 0.45, s * 0.22); leg.rotation.x = s * 0.35; scene.add(leg); const top = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.5), woodM); top.position.set(x, LY - 0.38, 0); scene.add(top); }
  const pileM = new THREE.MeshStandardMaterial({ color: '#5e4c38', roughness: 1, flatShading: true });
  for (const [px, n] of [[3.6, 5], [-3.6, 3]]) for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 3.2, 12), pileM); p.rotation.z = Math.PI / 2; p.rotation.y = Math.PI / 2; p.position.set(px + (i % 3 - 1) * 0.62, 0.3 + Math.floor(i / 3) * 0.52, -0.3); scene.add(p); }
  // the candle: a small candle and its flame; a spot (the cone, CONE° wide) aimed at the log's face; a little warm glow round it
  const candle = new THREE.Group(); scene.add(candle);
  const cBody = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.22, 10), new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.8, emissive: '#3a2a10', emissiveIntensity: 0.3 })); cBody.position.y = -0.11; candle.add(cBody);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); flame.scale.set(0.08, 0.16, 1); flame.position.y = 0.06; candle.add(flame);
  const spot = new THREE.SpotLight('#ffcf8a', 14, 5, (NIGHT.CONE / 2) * D2R, 0.35, 1.6); candle.add(spot); scene.add(spot.target);
  const glow = new THREE.PointLight('#ff9a40', 0.5, 1.6, 2); candle.add(glow);
  // the log on the trestles (its own group: roll on x)
  const barkT = barkMaps(); barkT.repeat.set(2, 1);
  const logM = new THREE.MeshStandardMaterial({ color: '#9a8064', roughness: 0.95, bumpMap: barkT, bumpScale: 3 });
  const endM = new THREE.MeshStandardMaterial({ color: '#b39a72', roughness: 0.9 });
  const bandM = new THREE.MeshStandardMaterial({ color: '#b08a3a', roughness: 0.6, emissive: '#3a2a08', emissiveIntensity: 0.45 });
  const hT = holeTex(), knotM = new THREE.MeshStandardMaterial({ color: '#2e2216', roughness: 1, transparent: true, opacity: 0.85 });
  const logG = new THREE.Group(); scene.add(logG); logG.position.set(0, LY, 0);
  let LOG = null, rot = 0, holes = [], off = 0;
  function buildLog(log) {
    for (const c of logG.children.slice()) { logG.remove(c); c.geometry && c.geometry.dispose(); }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(log.r, log.r, log.L, 32, 1, true), logM); body.rotation.z = Math.PI / 2; logG.add(body);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(log.r, 24), endM); e.position.x = (s * log.L) / 2; e.rotation.y = (s * Math.PI) / 2; logG.add(e);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(log.r * 1.015, log.r * 1.015, 0.08, 24, 1, true), bandM); b.rotation.z = Math.PI / 2; b.position.x = s * (log.L / 2 - NIGHT.BAND * 0.6); logG.add(b); }
    holes = log.holes.map((h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(h.faint ? 0.09 : 0.13, h.faint ? 0.09 : 0.13), new THREE.MeshBasicMaterial({ map: hT, transparent: true, opacity: 0, depthWrite: false }));
      const a = h.ang * D2R; m.position.set(h.s - log.L / 2, log.r * Math.sin(a) * 1.004, log.r * Math.cos(a) * 1.004); m.rotation.x = -a; logG.add(m); return { m, v: 0 }; });
    for (const k of log.knots) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), knotM); const a = k.ang * D2R; m.scale.set(1, 1.6, 1); m.position.set(k.s - log.L / 2, log.r * Math.sin(a) * 1.003, log.r * Math.cos(a) * 1.003); m.rotation.x = -a; logG.add(m); }
  }
  // the camera: before the trestles, a little above the log, the whole log and the two piles' edges in sight
  const CAM = { eye: new THREE.Vector3(0, 1.75, 3.9), at: new THREE.Vector3(0, 1.22, 0) };   // (the candle stays in the frame at its highest)
  const camNow = { eye: CAM.eye.clone(), at: CAM.at.clone() };
  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1.7 ? 56 : 48; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  // ── the run ──
  const R = nightRun(lv);
  let cur = -1, phase = 'light', aim = 2, tilt = 20, word = 0, hintT = 0, carry = null, trem = null, dust = [], tShake = 0, ending = null;
  const LOGSL = NLOGS[lv];
  const dotsEl = q('.n-dots'), ptsEl = q('.n-pts'), lineEl = q('.n-line'), wordEl = q('.n-word');
  const marks = LOGSL.map(() => '');
  const ui = () => { dotsEl.innerHTML = marks.map((m, i) => `<i class="${m}${i === cur && phase === 'play' ? ' now' : ''}"></i>`).join(''); ptsEl.textContent = `${R.pts}`; };
  const line = (t) => { lineEl.textContent = t || ''; lineEl.style.opacity = t ? 1 : 0; };
  const say = (t, col = '#FFF4D8') => { wordEl.textContent = t; wordEl.style.color = col; wordEl.style.opacity = 1; word = 1.4; };
  function nextLog() {
    cur++; if (cur >= LOGSL.length) return endLevel();
    LOG = LOGSL[cur]; rot = 0; off = -6; aim = LOG.L / 2; tilt = 20; buildLog(LOG); phase = 'in'; ui();
    line(cur === 0 ? LINE['l' + lv] : LINE.decide);
  }
  // ── the light page's start: light the candle by the door ──
  function card(html, btns) {
    const c = document.createElement('div'); c.className = 'n-card'; c.innerHTML = `<div class="n-cbox">${html}<div class="n-btns"></div></div>`;
    for (const [t, f, cls] of btns) { const b = document.createElement('button'); b.textContent = t; if (cls) b.className = cls; b.addEventListener('click', (e) => { e.stopPropagation(); c.remove(); f(); }); c.querySelector('.n-btns').appendChild(b); }
    host.appendChild(c); return c;
  }
  function lightCard() {
    const c = card(`<h2>המתליע בלילה</h2><p>לשכת העצים בלילה. ליד הדלת עומד נר.</p><div class="n-wick" role="button" aria-label="הדלקת הנר"><div class="cd"></div><div class="wk"></div><div class="fl"></div></div><p>געו בפתיל כדי להדליק</p>`, []);
    const w = c.querySelector('.n-wick');
    const go = () => { if (w.classList.contains('lit')) return; snd.init(); snd.light(); buzz(12); w.classList.add('lit'); setTimeout(() => { c.remove(); phase = 'play'; nextLog(); }, bot ? 50 : 900); };
    w.addEventListener('click', go);
    if (bot) setTimeout(go, 100);
  }
  lightCard();

  // ── the candle's place from (aim, tilt) in the log's frame; level 2's sway ──
  let tNow = 0;
  const Lnow = () => lightOf(aim, tilt, lv, tNow);
  function placeCandle(L) {
    const tr = L.tilt * D2R, x = L.s - LOG.L / 2 + off;
    candle.position.set(x, LY + NIGHT.CAND * Math.sin(tr), NIGHT.CAND * Math.cos(tr));
    spot.target.position.set(x, LY, LOG.r);
  }
  // ── touch ──
  const P = new Map(), ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const W = () => innerWidth, H = () => innerHeight;
  /** where on the log (s along it, amot) a screen point falls, or null */
  function logHit(x, y) {
    if (!LOG) return null; v2.set((x / W()) * 2 - 1, -(y / H()) * 2 + 1); ray.setFromCamera(v2, camera);
    const hit = ray.intersectObjects(logG.children, false)[0]; if (!hit) return null;
    return hit.point.x - off + LOG.L / 2;
  }
  const pxPerAmah = () => { const a = new THREE.Vector3(-1, LY, 0).project(camera), b = new THREE.Vector3(1, LY, 0).project(camera); return Math.abs(b.x - a.x) * W() / 4; };
  function down(e) {
    if (phase !== 'play') return; snd.init();
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    const s = logHit(e.clientX, e.clientY);
    const f = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: 0, s, role: null };
    if (s != null && (s < NIGHT.BAND || s > LOG.L - NIGHT.BAND)) { f.role = 'carry'; carry = { f, dx: 0 }; line(LINE.decide); }
    else f.role = e.clientX < W() / 2 ? 'roll' : 'light';
    P.set(e.pointerId, f);
  }
  function move(e) {
    const f = P.get(e.pointerId); if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; f.moved = Math.max(f.moved, Math.hypot(f.x - f.x0, f.y - f.y0));
    if (f.role === 'roll') rot += (dx - dy) * 0.9;
    else if (f.role === 'light') { aim = Math.max(0, Math.min(LOG.L, aim - dx / pxPerAmah())); tilt = Math.max(0, Math.min(85, tilt - dy * 0.35)); }
    else if (f.role === 'carry' && carry) carry.dx = -(f.x - f.x0) / pxPerAmah();   // (right on the screen = +x … the clean pile is on the screen's right: x > 0)
  }
  function up(e) {
    const f = P.get(e.pointerId); if (!f) return; P.delete(e.pointerId);
    if (f.role === 'carry' && carry) {
      const dxW = (f.x - f.x0) / pxPerAmah(); carry = null;
      const to = f.moved > 12 ? carryEnd(dxW) : null;
      if (to) decideNow(to); else { if (f.moved > 12) say(LINE.back); off = 0; }
      return;
    }
    if (f.role === 'light' && f.moved < 12 && performance.now() - f.t0 < 300 && f.s != null) knock(f.s);
  }
  cv.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const keys = new Set();
  const kd = (e) => { keys.add(e.key.toLowerCase()); if (e.key === ' ' && phase === 'play') { e.preventDefault(); knock(Lnow().s); } };
  const ku = (e) => keys.delete(e.key.toLowerCase());
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  xb.addEventListener('click', () => exit());

  // ── the knock: the station's tapAt (deep/hollow, the tremble), dust, the buzz ──
  function knock(s) {
    if (!LOG || phase !== 'play') return;
    const r = nightTap(LOG, s);
    if (r.sound === 'hollow') { snd.hollowLog(); buzz(r.tremble > 0.8 ? [18, 24, 18, 24, 18] : [14, 20, 14]); } else { snd.deepLog(); buzz(10); }
    trem = { s, k: r.tremble, t: 0 };
    if (r.dust) for (let i = 0; i < 14; i++) dust.push({ x: s - LOG.L / 2 + (Math.random() - 0.5) * 0.2, y: LY - LOG.r * 0.6, z: LOG.r * 0.8, vx: (Math.random() - 0.5) * 0.2, vy: -0.2 - Math.random() * 0.4, t: 0 });
    R.knocks = (R.knocks | 0) + 1;
  }
  // ── the decision ──
  function decideNow(to) {
    const r = nightDecide(R, LOG, to);
    marks[cur] = r.ok ? 'k' : 'p';
    if (r.ok) { snd.glow(); buzz(16); say(LINE.right, '#9BE89F'); }
    else { snd.miss(); buzz([40, 60, 40]); say(r.why === 'worm' ? LINE.worm : LINE.goodOut, '#FF9A80'); plusFloat('−' + NIGHT.LOSS); for (const h of holes) h.reveal = 1.6; }
    phase = 'out'; carry = { auto: to === 'clean' ? 1 : -1, t: 0, wait: r.ok ? 0 : 1.6 };
    ui();
  }
  function plusFloat(t) { const p = document.createElement('div'); p.className = 'n-word'; p.style.cssText = 'top:34%;color:#FF9A80;opacity:1;font-size:24px;transition:all 1.2s'; p.textContent = t; host.appendChild(p); requestAnimationFrame(() => { p.style.top = '26%'; p.style.opacity = 0; }); setTimeout(() => p.remove(), 1300); }

  // ── the end of a level; level 3's ending: the candle raised, the floor, the broken seam ──
  function endLevel() {
    phase = 'end'; line('');
    const e = nightEnd(st, R); save();
    if (e.pay) { try { pay(e.pay, 'sod:night' + lv); } catch (er) { /* */ } }
    if (lv === 3) { ending = { t: 0, e }; logG.visible = false; return; }
    resultCard(e);
  }
  function resultCard(e, extra = '') {
    const stars = nightStars(R);
    const html = `<h2>${lv === 3 ? 'שומר הלשכה' : 'סוף הרמה'}</h2>${extra}<div class="n-stars">${[1, 2, 3].map((k) => (k <= stars ? '★' : '<i>★</i>')).join('')}</div>
      <p>${R.wrong ? `טעויות בהכרעה: ${R.wrong}` : 'בלי טעות אחת'} · נקודות ברמה: ${R.pts}${e.pay ? ` · נוספו עכשיו: +${e.pay}` : ' · בלי תוספת (השיא שלך נשמר)'}</p>`;
    const btns = [];
    if (lv < 3) btns.push([`לרמה ${['', '', 'ב', 'ג'][lv + 1]}`, () => restart(lv + 1)]);
    btns.push(['שוב', () => restart(lv), lv < 3 ? 's' : null], ['חזרה', () => exit(), 's']);
    card(html, btns);
  }
  function restart(n) { cleanup(); api.inner = startNight({ root, lv: n, st, save, pay, onExit, bot, snd, buzz }); globalThis.__NIGHT = api.inner; }

  // ── the loop ──
  let raf = 0, last = performance.now(), alive = true;
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; tNow += dt;
    if (bot) botStep(dt);
    // keys (PC)
    if (phase === 'play') {
      if (keys.has('a')) rot -= 120 * dt; if (keys.has('d')) rot += 120 * dt;
      if (keys.has('arrowleft')) aim = Math.min(LOG.L, aim + 1.5 * dt); if (keys.has('arrowright')) aim = Math.max(0, aim - 1.5 * dt);
      if (keys.has('arrowup')) tilt = Math.min(85, tilt + 40 * dt); if (keys.has('arrowdown')) tilt = Math.max(0, tilt - 40 * dt);
    }
    // the log rolls in from behind, and out to its pile
    if (phase === 'in') { off += (0 - off) * Math.min(1, dt * 5); if (Math.abs(off) < 0.02) { off = 0; phase = 'play'; ui(); } }
    if (phase === 'out' && carry) { carry.t += dt; if (carry.t > carry.wait) { off += carry.auto * dt * 7; if (Math.abs(off) > 4.2) { carry = null; nextLog(); } } }
    if (phase === 'play' && carry && carry.f) off += (carry.dx * -1 - off) * Math.min(1, dt * 6);   // (heavy: it follows late)
    if (phase === 'play' && !carry && Math.abs(off) > 0.001) off += (0 - off) * Math.min(1, dt * 8);
    if (LOG) {
      logG.position.x = off; logG.rotation.x = -rot * D2R;
      // the tremble at a knock
      if (trem) { trem.t += dt; const k = trem.k * Math.exp(-trem.t * 6); logG.position.y = LY + Math.sin(trem.t * 70) * 0.012 * k; if (trem.t > 0.8) { trem = null; logG.position.y = LY; } }
      const L = Lnow(); placeCandle(L);
      const seen = phase === 'play' || phase === 'in' ? nightSeen(LOG, rot, L) : [];
      holes.forEach((h, k) => { const want = h.reveal > 0 ? 1 : seen.includes(k) ? 1 : 0; if (h.reveal > 0) h.reveal -= dt; h.v += (want - h.v) * Math.min(1, dt * 10); h.m.material.opacity = h.v; });
      R.seenNow = seen.length;
    }
    // the flame flickers
    { const fl = 1 + Math.sin(tNow * 13) * 0.05 + Math.sin(tNow * 7.3) * 0.04; spot.intensity = 14 * fl; glow.intensity = 0.5 * fl; flame.scale.set(0.08 * fl, 0.16 * (2 - fl), 1); }
    // dust
    for (const d of dust) { d.t += dt; d.vy -= dt * 0.6; d.x += d.vx * dt; d.y += d.vy * dt; }
    dust = dust.filter((d) => d.t < 1.2 && d.y > 0); drawDust();
    if (word > 0) { word -= dt; if (word <= 0) wordEl.style.opacity = 0; }
    // level 3's ending: the tool down, the candle raised high and slanted over the floor, the camera down to the broken seam
    if (ending) {
      const e = ending; e.t += dt; const k = Math.min(1, e.t / 3.2), sm = k * k * (3 - 2 * k);
      camNow.eye.lerpVectors(CAM.eye, new THREE.Vector3(1.6, 1.25, 2.9), sm); camNow.at.lerpVectors(CAM.at, new THREE.Vector3(ODD.x, 0, ODD.z - 0.3), sm);
      candle.position.set(-1.2 + 0.4 * sm, 0.9 + 0.5 * sm, 1.3 + 0.5 * sm); spot.target.position.set(ODD.x, 0, ODD.z - 0.4); spot.angle = (NIGHT.CONE / 2 + 10 * sm) * D2R;
      if (!e.h) { e.h = true; for (const pl of host.querySelectorAll('.n-pile')) pl.style.display = 'none'; line('מניחים את הכלי, ומרימים את הנר'); }
      if (e.t > 3.4 && !e.q) { e.q = true; line(`״${SEAM}״ (שקלים ו, ב)`); }
      if (e.t > 7.5 && !e.card) { e.card = true; resultCard(e.e, `<p class="q">״${SEAM}״</p><p>(משנה שקלים ו, ב)</p><p>קיבלתם את הסמל.</p><svg class="n-emb" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="40" fill="#2a1e10" stroke="#C9A040" stroke-width="4"/><rect x="30" y="38" width="28" height="30" rx="3" fill="#efe6d2"/><path d="M44 18 C38 28 40 34 44 36 C48 34 50 28 44 18Z" fill="#FFC040"/><rect x="22" y="70" width="44" height="5" rx="2" fill="#8a7158"/></svg>`); }
    } else { camNow.eye.copy(CAM.eye); camNow.at.copy(CAM.at); }
    camera.position.copy(camNow.eye); camera.lookAt(camNow.at);
    renderer.render(scene, camera);
  }
  // dust: a few points
  const dustGeo = new THREE.BufferGeometry(), dustPos = new Float32Array(3 * 60); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPts = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#d9c49a', size: 0.025, transparent: true, opacity: 0.9 })); scene.add(dustPts);
  function drawDust() { for (let i = 0; i < 60; i++) { const d = dust[i]; dustPos[i * 3] = d ? d.x + off : 0; dustPos[i * 3 + 1] = d ? d.y : -9; dustPos[i * 3 + 2] = d ? d.z : 0; } dustGeo.attributes.position.needsUpdate = true; }
  raf = requestAnimationFrame(frame);

  // ── the robot's hands (tools/s173/night.cjs): bot 'solve' sweeps light and roll until it sees, then decides right; 'wrong' errs once ──
  const BOT = { log: [], t: 0, plan: null };
  function botStep(dt) {
    if (phase !== 'play' || carry) return;
    const B = BOT; B.t += dt;
    if (!B.plan || B.plan.i !== cur) {
      const holesOf = LOG.holes; B.plan = { i: cur, k: 0, found: false, t0: B.t };
      if (holesOf.length) { const h = holesOf[0]; B.plan.rot = -h.ang; B.plan.s = h.s; B.plan.tilt = h.faint ? 68 : 60; }
      else { B.plan.rot = 0; B.plan.s = LOG.L / 2; B.plan.tilt = 60; }
    }
    const p = B.plan, el = B.t - p.t0;
    rot += (p.rot - rot) * Math.min(1, dt * 4); aim += (p.s - aim) * Math.min(1, dt * 4); tilt += (p.tilt - tilt) * Math.min(1, dt * 4);
    if (el > 0.9 && !p.knocked) { p.knocked = true; knock(p.s); }
    if (el > 1.6) { p.saw = R.seenNow; const wormy = nightWormy(LOG); let to = wormy ? 'out' : 'clean'; if (bot === 'wrong' && cur === 0) to = to === 'out' ? 'clean' : 'out'; B.log.push({ i: cur, seen: R.seenNow, to }); decideNow(to); }
  }
  function cleanup() {
    alive = false; cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku);
    try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* */ }
    host.remove();
  }
  function exit() { cleanup(); if (onExit) onExit(); }
  const api = {
    get R() { return R; }, get phase() { return phase; }, get cur() { return cur; }, bot: BOT, st, knock, decide: (to) => decideNow(to), exit,
    set: (o) => { if (o.rot != null) rot = o.rot; if (o.aim != null) aim = o.aim; if (o.tilt != null) tilt = o.tilt; },
    state: () => ({ lv, phase, cur, rot: +rot.toFixed(1), aim: +aim.toFixed(2), tilt: +tilt.toFixed(1), seen: R.seenNow | 0, pts: R.pts, wrong: R.wrong, done: R.done, ending: !!ending, nightBest: st.nightBest, nightDone: !!st.nightDone }),
  };
  globalThis.__NIGHT = api;
  return api;
}
