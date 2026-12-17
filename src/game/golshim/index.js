/* ── g170 (build 170) ── golshim/index.js — "גולשי הארזים", the 60-second PROTOTYPE page (spec docs/specs/golshei-haarazim-he.md
 * v1.3.1 §12.1): a long and a steep wave in a loop, the raftlet of three cedar logs with the player's hero on it, three fishermen's
 * gates, one rock, the shore at Jaffa with its porters. Level 1's full control; input, camera, screens and sounds here; every rule
 * of the sea in model.js (pure, tested), the water mesh in sea.js.
 *
 * Links (spec §11): #golshim=proto · &hafuch (the left thumb's vertical axis reversed, prototype test 6) · &bulim=0…3 (fixed cargo,
 * test 7) · &fps (a frame-rate line) · &bot=normal|perfect|newbie|hold|idle (plays by itself: real in-game shots, the frame-rate
 * check) · &alt (the §6.2 alternative: 2 perfect + 1 excellent = 40, test 8) · &dahifa=0 (no face push: the spec's letter) ·
 * &pas=0 (no foam strip at the screen's edge).
 * The page touches nothing of the game but its own save key `mikdash.golshim.v1` (the prototype gives no game points; the levels
 * will, through base141/api.js). Rule 69: nothing stays in the world — the sheet is outside the Mount. ── /g170 ── */
import * as THREE from 'three';
import { createWorld, step, hudOf, summaryOf, seaH, slopeAlong, faceS, rad, deg, CAL, PROTO, GRADE_HE, GRADE_HE_F } from './model.js';
import { createSea } from './sea.js';
import { createSound } from './sound.js';
import { createSpeed } from './speed.js';
import { makeBot } from './bot.js';
import { createDmut, GOVA, dmutOn } from '../dmuyot/index.js';
import { giborA } from '../dmuyot/gibor.js';

const SAVE_KEY = 'mikdash.golshim.v1';
export function golshimWanted(hash = (typeof location !== 'undefined' ? location.hash : '')) { return /^#golshim\b/.test(hash || ''); }
export function optsOf(hash = location.hash) {
  const h = String(hash || '').replace(/^#/, '');
  const q = new URLSearchParams(h.replace(/#/g, '&'));
  const n = (k, d) => { const v = q.get(k); return v == null || v === '' ? d : +v; };
  return {
    mode: q.get('golshim') || 'proto', invertY: q.has('hafuch'), cargo: Math.max(0, Math.min(3, n('bulim', 0) | 0)), fps: q.has('fps'),
    bot: q.get('bot') || null, seed: n('seed', 1), alt: q.has('alt'), facePush: q.get('dahifa') === '0' ? 0 : null, strip: q.get('pas') !== '0',
    pr: q.get('pr') ? +q.get('pr') : null,
    // speed addendum: &mehirut=0 = the prototype as it was (old code kept); &tier=0..2 fixes the quality tier; &tnua=0 = reduced motion
    speed: q.get('mehirut') !== '0', tier: q.get('tier') != null ? Math.max(0, Math.min(2, n('tier', 0) | 0)) : null, reduce: q.get('tnua') === '0' ? true : null,
  };
}
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.v === 1) return s; } catch (e) { /* */ } return { v: 1, proto: { runs: [], best: 0 }, hintDone: false, thumbDir: null }; }
function putSave(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }
function hapticsOn() { try { const s = JSON.parse(localStorage.getItem('bh_settings') || '{}'); return s.haptics !== false; } catch (e) { return true; } }

/* ───────── the things on the water ───────── */
const CEDAR = new THREE.MeshLambertMaterial({ color: '#8a5a34', flatShading: true });
const CEDAR_END = new THREE.MeshLambertMaterial({ color: '#c99a62', flatShading: true });
const ROPE = new THREE.MeshLambertMaterial({ color: '#d9c99a', flatShading: true });
function log(len, r = 0.42) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, len, 7, 1, true).rotateX(Math.PI / 2), CEDAR);
  const e1 = new THREE.Mesh(new THREE.CircleGeometry(r, 7).rotateY(Math.PI), CEDAR_END); e1.position.z = -len / 2;
  const e2 = new THREE.Mesh(new THREE.CircleGeometry(r * 1.06, 7), CEDAR_END); e2.position.z = len / 2;
  g.add(body, e1, e2); return g;
}
function raftlet() {
  const g = new THREE.Group(); g.name = 'golshim:raftlet';
  for (const x of [-0.86, 0, 0.86]) { const l = log(7.2); l.position.set(x, 0, 0); g.add(l); }
  for (const z of [-2.4, 2.4]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.06, 4, 6).scale(13, 4.5, 1).rotateY(Math.PI / 2), ROPE); b.position.set(0, 0, z); b.rotation.y = Math.PI / 2; g.add(b); const bar = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 0.16), ROPE); bar.position.set(0, 0.42, z); g.add(bar); }
  const cargo = new THREE.Group(); cargo.name = 'cargo'; g.add(cargo);
  for (let i = 0; i < 3; i++) { const l = log(5.4, 0.34); l.position.set([-0.45, 0.45, 0][i], i < 2 ? 0.74 : 1.3, -1.6); l.visible = false; cargo.add(l); }
  return g;
}
function bigRaft() {
  const g = new THREE.Group(); g.name = 'golshim:bigraft';
  for (let i = 0; i < 9; i++) { const l = log(16, 0.5); l.position.set(-4 + i, 0, 0); g.add(l); }
  for (const z of [-5, 0, 5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 0.2), ROPE); b.position.set(0, 0.5, z); g.add(b); }
  for (let i = 0; i < 6; i++) { const l = log(12, 0.42); l.position.set(-2.5 + i, 0.85, -1); g.add(l); }   // the beams it brought
  return g;
}
const BUOY_RED = new THREE.MeshLambertMaterial({ color: '#c8452f', flatShading: true }), BUOY_W = new THREE.MeshLambertMaterial({ color: '#f2ead8', flatShading: true });
const GOLDF = new THREE.MeshLambertMaterial({ color: '#f1c64a', emissive: '#4a3505', flatShading: true });
function gate(w) {
  const g = new THREE.Group(); g.name = 'golshim:gate';
  for (const s of [-1, 1]) {
    const b = new THREE.Group();
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 1.6, 8), BUOY_RED); c.position.y = 0.5;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.6, 0.35, 8), BUOY_W); band.position.y = 0.75;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 4), BUOY_W); pole.position.y = 2.2;
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshLambertMaterial({ color: '#c8452f', side: THREE.DoubleSide })); flag.position.set(-s * 0.58, 3.0, 0);
    b.add(c, band, pole, flag); b.position.x = (s * w) / 2; g.add(b);
  }
  // the rope between the buoys, with floats: the middle third in gold (40), the outer thirds white (20)
  const rope = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), ROPE); rope.position.y = 0.18; g.add(rope);
  for (let i = 0; i < 9; i++) { const x = -w / 2 + (w * (i + 0.5)) / 9; const f = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 4), Math.abs(x) <= w / 6 ? GOLDF : BUOY_W); f.position.set(x, 0.2, 0); g.add(f); }
  return g;
}
function rockMesh(r) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0).scale(1, 0.55, 1.15), new THREE.MeshLambertMaterial({ color: '#6f6a62', flatShading: true }));
  m.name = 'golshim:rock'; return m;
}
function shoreAndJaffa(shoreZ) {
  const g = new THREE.Group(); g.name = 'golshim:shore';
  const sandGeo = new THREE.PlaneGeometry(700, 320, 20, 10).rotateX(-Math.PI / 2);
  const p = sandGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 160; p.setY(i, Math.max(-0.4, z * 0.05 - 0.4) + Math.sin(p.getX(i) * 0.05) * 0.3 * (z > 20 ? 1 : 0)); }
  sandGeo.computeVertexNormals();
  const sand = new THREE.Mesh(sandGeo, new THREE.MeshLambertMaterial({ color: '#ecd9a8', flatShading: true })); sand.position.z = shoreZ - 4; g.add(sand);
  // Jaffa on its hill (the background; one is never reached)
  const hill = new THREE.Mesh(new THREE.ConeGeometry(95, 34, 9, 2), new THREE.MeshLambertMaterial({ color: '#b9a172', flatShading: true })); hill.position.set(60, 4, shoreZ + 220); g.add(hill);
  const HOUSE = new THREE.MeshLambertMaterial({ color: '#e7dcc2', flatShading: true }), ROOF = new THREE.MeshLambertMaterial({ color: '#c9b593', flatShading: true });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996, rr = 10 + (i * 37 % 50);
    const x = 60 + Math.cos(a) * rr, z = shoreZ + 220 + Math.sin(a) * rr * 0.8, y = 4 + 34 * (1 - rr / 95) - 17;
    const w = 4 + (i % 3) * 2, hgt = 3 + (i % 4);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, w * 0.8), HOUSE); b.position.set(x, y + hgt / 2, z); g.add(b);
    const r = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.5, w * 0.8 + 0.4), ROOF); r.position.set(x, y + hgt + 0.25, z); g.add(r);
  }
  // a quay of stones where the porters work, and the beams they pulled up
  const quay = new THREE.Mesh(new THREE.BoxGeometry(40, 1.2, 6), new THREE.MeshLambertMaterial({ color: '#a89a80', flatShading: true })); quay.position.set(0, 0.4, shoreZ + 14); g.add(quay);
  for (let i = 0; i < 5; i++) { const l = log(10, 0.45); l.rotation.y = Math.PI / 2; l.position.set(-14 + i * 0.95, 1.3, shoreZ + 22 + (i % 2) * 0.9); g.add(l); }
  return g;
}
function skyDome() {
  const geo = new THREE.SphereGeometry(900, 18, 10), c = [], p = geo.attributes.position;
  const top = new THREE.Color('#5d9fd8'), hor = new THREE.Color('#dcebf2'), tmp = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 900; tmp.copy(hor).lerp(top, Math.max(0, Math.min(1, y * 1.6))); c.push(tmp.r, tmp.g, tmp.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.name = 'golshim:sky'; m.renderOrder = -1;
  return m;
}
/** a stand-in body when the page has no Meshy figures (a lab page): never seen in the game */
function plainFigure(h, color = '#d9b48a') {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color, flatShading: true }), cl = new THREE.MeshLambertMaterial({ color: '#7f6a4c', flatShading: true });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.12, h * 0.16, h * 0.5, 7), cl); body.position.y = h * 0.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(h * 0.11, 8, 6), m); head.position.y = h * 0.86;
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.1, h * 0.08, h * 0.3, 6), m); legs.position.y = h * 0.15;
  g.add(body, head, legs); return { root: g, update() {}, play() {}, loaded: true, bone: () => null, setHeight() {} };
}

/* ───────── the next round's one challenge ───────── */
const CH = [
  { id: 'enter', he: 'משכו למטה כשרצועת הזהב מתחת לרפסודה', lack: (W, S) => S.entries === 0, ok: (W, S) => S.entries > 0 },
  { id: 'p40', he: 'תפסו גל אחד במושלם', lack: (W, S) => S.best40 === 0, ok: (W, S) => S.best40 > 0 },
  { id: 'jump', he: 'קפצו מראש הגל: נגיעה בצד ימין כשאתם למעלה', lack: (W) => W.st.jumps === 0, ok: (W) => W.st.jumps > 0 },
  { id: 'land', he: 'נחיתה מושלמת: החרטום מקביל למים', lack: (W) => !W.st.landings.some((l) => l.high && l.res === 'perfect'), ok: (W) => W.st.landings.some((l) => l.high && l.res === 'perfect') },
  { id: 'gates', he: 'עברו את שלושת השערים באמצע, בין המצופים המוזהבים', lack: (W) => W.gates.filter((g) => g.base === 40).length < W.gates.length, ok: (W) => W.gates.every((g) => g.base === 40) },
  { id: 'steep', he: 'תפסו את הגל התלול במושלם', lack: (W) => !W.st.entries.some((e) => e.wave === 'talul' && e.pts === 40), ok: (W) => W.st.entries.some((e) => e.wave === 'talul' && e.pts === 40) },
  { id: 'x5', he: 'הגיעו ל-×5 בלי ליפול', lack: () => true, ok: (W) => W.mult >= 5 && W.st.falls === 0 },
];
function challengeOf(W, S) { return CH.find((c) => c.lack(W, S)) || CH[CH.length - 1]; }
function challengeMet(id, W, S) { const c = CH.find((x) => x.id === id); return !!(c && c.ok(W, S)); }

/* ───────── the page ───────── */
export function startGolshim({ renderer = null, canvas = null, root = document.body, onExit = null, hash = location.hash } = {}) {
  const O = optsOf(hash);
  if (O.facePush != null) CAL.facePush = O.facePush;
  const save = loadSave();
  if (!O.invertY && save.thumbDir === 'hafuch' && !O.bot) O.invertY = true;
  const ownRenderer = !renderer;
  if (!renderer) {
    canvas = canvas || Object.assign(document.createElement('canvas'), { id: 'golshim-c' });
    if (!canvas.parentNode) root.appendChild(canvas);
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  }
  canvas = canvas || renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', display: 'block', touchAction: 'none' });
  let PR = O.pr || Math.min(globalThis.devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = false; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#cfe2ec', 110, 420);
  scene.add(new THREE.HemisphereLight('#e4f1ff', '#8a7a5c', 0.62));
  // the sun behind the player's shoulder: the waves' backs (toward the camera) catch it, their faces toward the shore stay darker
  const sun = new THREE.DirectionalLight('#fff1d6', 2.2); sun.position.set(-50, 70, -90); scene.add(sun);
  const sky = skyDome(); scene.add(sky);
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.3, 1200);

  let W = null, bot = null;
  const sea = createSea(); scene.add(sea.group);
  const raft = raftlet(); scene.add(raft);
  const big = bigRaft(); big.position.set(0, 0, PROTO.raftZ - 9); scene.add(big);
  scene.add(shoreAndJaffa(PROTO.shoreZ));
  const gates = PROTO.gates.map((q) => { const m = gate(CAL.gateW); m.position.set(q.x, 0, q.z); scene.add(m); return m; });
  const rocks = PROTO.rocks.map((q) => { const m = rockMesh(q.r); m.position.set(q.x, 0.2, q.z); scene.add(m); return m; });

  /* the people: the hero on the raftlet; two sailors with poles on the big raft; four porters on the shore — every one working */
  const useDmut = dmutOn();
  const heroH = GOVA.adam;
  const hero = useDmut ? createDmut(giborA(), { height: heroH, sun: false, blob: false }) : plainFigure(heroH * 0.72);
  raft.add(hero.root); hero.root.position.set(0, 0.42, 0.4);
  const crew = [];
  const crewIds = ['banai-chason', 'ole-regel-kehe', 'banai-chason', 'ole-regel-zaken', 'ole-regel-kehe', 'banai-chason'];
  const mk = (i, act, parent, x, y, z, yaw) => {
    const F = useDmut ? createDmut(crewIds[i % crewIds.length], { height: GOVA.adam, act, sun: false }) : plainFigure(GOVA.adam, '#c49a6c');
    parent.add(F.root); F.root.position.set(x, y, z); F.root.rotation.y = yaw; crew.push({ F, act }); return F;
  };
  // the sailors stand at the big raft's bow (local z 7) and push off with long poles that reach down into the water ahead
  const sailors = [mk(0, 'push', big, -2.6, 1.3, 6.6, 0), mk(1, 'push', big, 2.6, 1.3, 6.6, 0)];
  const poles = [-2.6, 2.6].map((x) => { const d = new THREE.Vector3(0, -3.6, 4.6), L = d.length(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, L, 5), ROPE); p.rotation.x = Math.atan2(d.z, d.y); p.position.set(x * 0.92, 3.3 + d.y / 2, 7.4 + d.z / 2); big.add(p); return p; });
  const shoreG = new THREE.Group(); scene.add(shoreG);
  const porters = [-7, -2.5, 2.5, 7].map((x, i) => mk(i + 2, 'pull', shoreG, x, 0.9, PROTO.shoreZ + 12, Math.PI));
  const porterRope = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 14), ROPE); porterRope.position.set(0, 1.9, PROTO.shoreZ + 5); shoreG.add(porterRope);

  /* spray: one pool of points (the wake, the splashes) */
  const NP = 420, pp = new Float32Array(NP * 3), pv = new Float32Array(NP * 3), pl = new Float32Array(NP);
  const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3).setUsage(THREE.DynamicDrawUsage));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const r = g.createRadialGradient(16, 16, 2, 16, 16, 15); r.addColorStop(0, '#fff'); r.addColorStop(0.6, '#f4fbffdd'); r.addColorStop(1, '#f4fbff00'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); return t; })();
  const pts = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.34, sizeAttenuation: true, map: dot, alphaTest: 0.35 })); pts.frustumCulled = false; scene.add(pts);
  let pi = 0;
  const spray = (x, y, z, n, sp = 4, up = 5, sz = null) => { for (let k = 0; k < n; k++) { const i = pi++ % NP; pp[i * 3] = x + (Math.random() - 0.5) * 1.5; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z + (Math.random() - 0.5) * 1.5; pv[i * 3] = (Math.random() - 0.5) * sp; pv[i * 3 + 1] = up * (0.4 + Math.random()); pv[i * 3 + 2] = (Math.random() - 0.5) * sp; pl[i] = 0.6 + Math.random() * 0.6; } };
  for (let i = 0; i < NP; i++) pp[i * 3 + 1] = -999;

  /* ───────── the screen (Hebrew, RTL) ───────── */
  const ui = document.createElement('div'); ui.id = 'golshim-ui'; ui.dir = 'rtl';
  ui.innerHTML = `<style>
#golshim-ui{position:fixed;inset:0;z-index:50;font-family:Heebo,'Segoe UI',system-ui,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
#golshim-ui .sc{position:absolute;top:10px;right:16px;text-align:right;text-shadow:0 2px 6px #0008}
#golshim-ui .sc b{display:block;font-size:38px;font-weight:900;line-height:1}
#golshim-ui .sc i{font-style:normal;font-size:18px;font-weight:900;color:#3a2400;background:#ffd24a;border-radius:10px;padding:0 8px;display:inline-block;margin-top:3px;text-shadow:none}
#golshim-ui .pw{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:6px;direction:ltr}
#golshim-ui .pw span{width:26px;height:22px;clip-path:polygon(0 0,60% 0,100% 50%,60% 100%,0 100%,40% 50%);background:#ffffff40}
#golshim-ui .pw span.on{background:#ffd34a;box-shadow:0 0 10px #ffd34a}
#golshim-ui .pw.full span{background:#fff;animation:gsfull .25s infinite alternate}
@keyframes gsfull{to{background:#ffd34a}}
#golshim-ui .x{position:absolute;top:10px;left:12px;width:44px;height:44px;border-radius:22px;background:#0006;border:2px solid #fff8;color:#fff;font-size:22px;font-weight:900;pointer-events:auto}
#golshim-ui .cg{position:absolute;top:58px;left:14px;display:flex;gap:4px;direction:ltr}
#golshim-ui .cg em{width:22px;height:14px;border-radius:4px;background:#7a4a24;border:1px solid #d9b37a}
#golshim-ui .pop{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%) scale(.6);opacity:0;text-align:center;font-weight:900;text-shadow:0 3px 10px #000a;transition:transform .18s ease-out,opacity .18s;pointer-events:none;white-space:nowrap}
#golshim-ui .pop.on{transform:translate(-50%,-50%) scale(1);opacity:1}
#golshim-ui .pop .t{font-size:40px;-webkit-text-stroke:2.5px #3a2400;paint-order:stroke fill;text-shadow:0 0 3px #000,0 3px 10px #000c}
#golshim-ui .pop .p{-webkit-text-stroke:2.5px #3a2400;paint-order:stroke fill;font-weight:900}
#golshim-ui .pop .p{font-size:26px;color:#ffe08a}
#golshim-ui .pop.perfect .t{color:#ffd24a;font-size:52px;-webkit-text-stroke:2px #4a2c00}
#golshim-ui .pop.excellent .t{color:#c9f2ff}
#golshim-ui .pop.fall .t,#golshim-ui .pop.belly .t{color:#ffd0c0}
#golshim-ui .gr{display:flex;gap:8px;justify-content:center;margin-top:6px;font-size:16px}
#golshim-ui .gr span{padding:3px 9px;border-radius:10px;background:#0007;border:2px solid #fff5}
#golshim-ui .gr span.perfect{border-color:#ffd34a;color:#ffe08a}
#golshim-ui .gr span.excellent{border-color:#9be3ff}
#golshim-ui .gr span.fail{border-color:#ff9b8a;color:#ffc2b8}
#golshim-ui .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff6c8aa,#ffd34a44 40%,#0000 75%);opacity:0;transition:opacity .35s;pointer-events:none}
#golshim-ui .flash.on{opacity:1;transition:none}
#golshim-ui .strip{position:absolute;left:0;right:0;bottom:0;height:18vh;background:linear-gradient(to top,#fffffff0,#dff7ffb0 30%,#bff0ff40 65%,#0000);opacity:0;pointer-events:none}
#golshim-ui .thumb{position:absolute;left:18%;top:46%;width:64px;height:64px;border-radius:32px;background:#ffffff70;border:3px solid #fff;opacity:0;pointer-events:none}
#golshim-ui .thumb.on{animation:gsthumb .6s ease-in forwards}
@keyframes gsthumb{0%{opacity:.95;transform:translateY(0)}100%{opacity:0;transform:translateY(90px)}}
#golshim-ui .arrow{position:absolute;left:21%;top:50%;font-size:64px;font-weight:900;opacity:0;pointer-events:none;text-shadow:0 0 12px #fff}
#golshim-ui .arrow.on{animation:gsblink .35s infinite alternate}
@keyframes gsblink{from{opacity:.15}to{opacity:1}}
#golshim-ui .rh{position:absolute;right:0;top:0;bottom:0;width:50%;background:#ffe08a;opacity:0;pointer-events:none}
#golshim-ui .rh.on{animation:gsrh .7s ease-out}
@keyframes gsrh{0%{opacity:.35}100%{opacity:0}}
#golshim-ui .skip{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-size:16px;background:#0006;padding:6px 14px;border-radius:14px}
#golshim-ui .end{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:radial-gradient(circle,#123f58e6,#0b2a3cf5);pointer-events:auto;z-index:5}
#golshim-ui .end.on{display:flex}
#golshim-ui .card{background:linear-gradient(#fff8e6,#f0dfb8);color:#3b2a14;border-radius:22px;padding:16px 26px 18px;min-width:min(560px,86vw);box-shadow:0 10px 40px #0008;text-align:center}
#golshim-ui .card h2{margin:0 0 4px;font-size:30px;font-weight:900}
#golshim-ui .card .stars{font-size:38px;letter-spacing:6px;color:#d9a520}
#golshim-ui .card .stars s{color:#0002;text-decoration:none}
#golshim-ui .card .big{font-size:44px;font-weight:900;margin:2px 0}
#golshim-ui .card .rows{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 12px;font-size:15px}
#golshim-ui .card .rows div{background:#fff9;border-radius:10px;padding:6px 4px;font-weight:700}
#golshim-ui .card,#golshim-ui .card *{font-family:inherit}
#golshim-ui .card .rows b{display:block;font-size:22px}
#golshim-ui .card .imp{font-size:16px;font-weight:700;color:#2d6a2d;min-height:20px}
#golshim-ui .card button{font:inherit;border:0;border-radius:16px;padding:12px 30px;margin:4px;font-size:24px;font-weight:900;cursor:pointer;pointer-events:auto}
#golshim-ui .card .again{background:#2b8a3e;color:#fff;box-shadow:0 4px 0 #1b5e28;font-size:28px;padding:14px 44px}
#golshim-ui .card .back{background:#0001;color:#3b2a14;font-size:18px}
#golshim-ui .card .chal{font-size:17px;margin:0 0 8px;color:#5a3a10}#golshim-ui .card .chal b{color:#a3540c}
#golshim-ui .card .tstd{position:absolute;left:10px;bottom:8px;font-size:12px;color:#9a8a70;text-align:left}#golshim-ui .card .tstd summary{cursor:pointer;list-style:none}#golshim-ui .card{position:relative}#golshim-ui .card .tstd[open]{position:static;text-align:center}
#golshim-ui .card .tst{font-size:13px;color:#7a6a50;margin-top:4px}#golshim-ui .card .tst button{font-size:13px;padding:4px 10px;margin:2px;border-radius:10px;background:#0001;color:#3b2a14;font-weight:700}#golshim-ui .card .tst button.on{background:#2b8a3e;color:#fff}
#golshim-ui .card .fine{font-size:12px;color:#7a6a50;margin-top:6px}
@media (max-height:460px){#golshim-ui .card{padding:6px 18px 8px;max-height:98vh;overflow:auto}#golshim-ui .card .stars{display:none}#golshim-ui .card .chal{font-size:14px;margin:0 0 4px}#golshim-ui .card .imp{min-height:0;font-size:13px}#golshim-ui .card .fine{margin-top:2px}#golshim-ui .card h2{font-size:22px}#golshim-ui .card .stars{font-size:26px}#golshim-ui .card .big{font-size:32px}#golshim-ui .card .rows{margin:4px 0 6px;font-size:13px}#golshim-ui .card .rows b{font-size:18px}#golshim-ui .card .again{font-size:22px;padding:9px 36px}#golshim-ui .card .back{font-size:15px;padding:6px 18px}#golshim-ui .pop .t{font-size:32px}#golshim-ui .pop.perfect .t{font-size:40px}}
#golshim-ui .fps{position:absolute;left:8px;bottom:6px;font-size:13px;background:#0006;padding:2px 6px;border-radius:6px;direction:ltr}
#golshim-ui .rot{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#0b2a3c;font-size:26px;font-weight:800;text-align:center;padding:30px}
@media (orientation:portrait){#golshim-ui .rot{display:flex}}
</style>
<div class="strip"></div><div class="flash"></div><div class="rh"></div><div class="thumb"></div><div class="arrow">⬇</div>
<div class="sc"><b>0</b><i>×1</i></div>
<div class="pw"><span></span><span></span><span></span><span></span><span></span></div>
<div class="cg"></div>
<button class="x" aria-label="יציאה">✕</button>
<div class="pop"><div class="t"></div><div class="p"></div><div class="gr"></div></div>
<div class="skip">נגיעה = דילוג</div>
<div class="end"><div class="card"></div></div>
${O.fps ? '<div class="fps"></div>' : ''}
<div class="rot">סובבו את הטלפון לרוחב 🔄</div>`;
  root.appendChild(ui);
  const $ = (s) => ui.querySelector(s);
  const scB = $('.sc b'), scI = $('.sc i'), pw = $('.pw'), pwS = [...pw.children], pop = $('.pop'), popT = $('.pop .t'), popP = $('.pop .p'), popG = $('.pop .gr');
  const flash = $('.flash'), strip = $('.strip'), thumb = $('.thumb'), arrow = $('.arrow'), rh = $('.rh'), skipEl = $('.skip'), endEl = $('.end'), card = $('.card'), fpsEl = $('.fps'), cg = $('.cg');

  /* ───────── input: left half = movement, right half = action; the thumb's origin is where it touched ───────── */
  const touches = new Map(); let rDownQ = false, kb = { l: 0, r: 0, d: 0, u: 0, w: 0, s: 0 }, firstTouch = true, skipQ = false;
  const sound = createSound();
  /* the sense of speed (spec golshim-mehirut-yerivim-he.md part A): floats, the convoy, gulls, the far shore, wind lines */
  const convoyFig = (i, g) => {
    const F = useDmut ? createDmut(crewIds[(i + 1) % crewIds.length], { height: GOVA.adam, act: 'push', sun: false }) : plainFigure(GOVA.adam, '#c49a6c');
    g.add(F.root); F.root.position.set(i % 2 ? 2.6 : -2.6, 1.3, 6.6);
    const d = new THREE.Vector3(0, -3.6, 4.6), L = d.length(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, L, 5), ROPE);
    pole.rotation.x = Math.atan2(d.z, d.y); pole.position.set((i % 2 ? 2.6 : -2.6) * 0.92, 3.3 + d.y / 2, 7.4 + d.z / 2); g.add(pole);
    if (F.play) F.play('push'); return F;
  };
  const speedFx = O.speed ? createSpeed({ scene, ui, bigRaft, figure: convoyFig, sound, spray, shoreZ: PROTO.shoreZ, tier: O.tier, ...(O.reduce ? { reduce: true } : {}) }) : null;
  const onDown = (e) => {
    if (e.target && e.target.closest && e.target.closest('button,.end')) return;
    e.preventDefault();
    if (firstTouch) { firstTouch = false; sound.init(); tryFull(); }
    if (W && W.phase === 'open') { skipQ = true; return; }
    const side = e.clientX < innerWidth / 2 ? 'L' : 'R';
    touches.set(e.pointerId, { side, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY });
    if (side === 'R') rDownQ = true;
    try { ui.setPointerCapture(e.pointerId); } catch (er) { /* */ }
  };
  const onMove = (e) => { const t = touches.get(e.pointerId); if (t) { t.x = e.clientX; t.y = e.clientY; } };
  const onUp = (e) => { touches.delete(e.pointerId); };
  ui.addEventListener('pointerdown', onDown, { passive: false }); ui.addEventListener('pointermove', onMove); ui.addEventListener('pointerup', onUp); ui.addEventListener('pointercancel', onUp);
  const KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowDown: 'd', ArrowUp: 'u', KeyW: 'w', KeyS: 's' };
  const onKey = (e, v) => { if (KEYS[e.code]) { kb[KEYS[e.code]] = v; e.preventDefault(); } if (e.code === 'Space' && v) { rDownQ = true; if (W && W.phase === 'open') skipQ = true; sound.init(); e.preventDefault(); } };
  const kd = (e) => onKey(e, 1), ku = (e) => onKey(e, 0);
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  let kbR = 0;
  function readInput(dt) {
    if (bot) return bot(W);
    const inp = {};
    let L = null, R = null; for (const t of touches.values()) { if (t.side === 'L') L = t; else R = t; }
    if (L) inp.l = { dx: L.x - L.x0, dy: L.y - L.y0 };
    if (R) inp.r = { dx: R.x - R.x0, dy: R.y - R.y0 };
    if (kb.l || kb.r || kb.d || kb.u) inp.l = { dx: (kb.r - kb.l) * 60, dy: (kb.d - kb.u) * 40 };
    if (kb.w || kb.s) { kbR += (kb.s - kb.w) * 150 * dt; inp.r = { dx: 0, dy: kbR > 0 ? Math.max(kbR, 31) : Math.min(kbR, -31) }; } else kbR = 0;
    if (rDownQ) { inp.rDown = true; rDownQ = false; }
    if (skipQ) { inp.skip = true; skipQ = false; }
    return inp;
  }
  function tryFull() { try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen && matchMedia('(pointer:coarse)').matches) d.requestFullscreen().then(() => { try { screen.orientation.lock('landscape'); } catch (e) { /* */ } }).catch(() => {}); } catch (e) { /* the artifact frame: not allowed */ } }
  $('.x').addEventListener('click', () => exit());

  /* ───────── pops, haptics ───────── */
  let popUntil = 0;
  // one word, the points, and at most ONE tip on the weakest measure (rule 67 r1: three chips at every entry were too much)
  function showPop(text, pts, kind, tip) {
    popT.textContent = text; popP.textContent = pts ? `+${pts}` : '';
    popG.innerHTML = tip ? `<span>${tip}</span>` : '';
    pop.className = 'pop on ' + (kind || ''); popUntil = performance.now() + (tip ? 1500 : 900);
  }
  const buzz = (p) => { if (!p || !hapticsOn()) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* */ } };
  function doFlash() { flash.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('on'))); }

  /* ───────── a round ───────── */
  let hintShownFor = -1, endShown = false, runNo = 0, frames = [], endAt = 0, landX = 0;
  let speedRestart = true;
  function newRound() {
    W = createWorld({ cargo: O.cargo, invertY: O.invertY, alt: O.alt, hints: !save.hintDone || (save.noEntryRounds || 0) >= 2 });
    bot = O.bot ? makeBot(O.bot, O.seed + runNo) : null;
    runNo++; endShown = false; hintShownFor = -1; frames = []; endEl.classList.remove('on'); $('.x').style.display = '';
    for (let i = 0; i < 3; i++) raft.getObjectByName('cargo').children[i].visible = i < W.cargo;
    cg.innerHTML = '<em></em>'.repeat(W.cargo);
    skipEl.style.display = ''; pop.className = 'pop';
    for (const c of crew) c.F.play && c.F.play(c.act, { restart: true });
    camInit = true; speedRestart = true;
  }

  /* ───────── the camera: three quarters, 9 amot behind, 30° to the side, 5 above (spec §4); fully automatic ───────── */
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmpV = new THREE.Vector3(), tmpL = new THREE.Vector3();
  // ⚑ spec §4 starts at 9 behind / 5 above and says the distance is set by the prototype's shots; at 9 the hero was ~20 % of the
  // screen's height, the spec's rule is about a third: 7 behind, 4 above (&cam=9,5 restores the spec's start)
  const CAM = (() => { const m = /[?&#]cam=([0-9.]+),([0-9.]+)/.exec(hash || ''); return m ? { back: +m[1], up: +m[2] } : { back: 7, up: 4 }; })();
  let camInit = true, fov = 60, rideY = 0;
  function placeCamera(dt) {
    let want, look;
    if (W.phase === 'open') {
      // the opening: from the side and above, the big raft and the push
      // the opening: from ahead and to the side, the raftlet coming toward the eye, the big raft and its sailors behind it
      const k = Math.min(1, W.t / W.C.openT);
      want = tmpV.set(13 - 3 * k, 6.5, W.z + 15 - 3 * k); look = tmpL.set(-1, 1.6, PROTO.raftZ - 6 + 8 * k);
    } else {
      const side = rad(30), back = CAM.back, th = W.th * 0.6;
      want = tmpV.set(W.x - Math.sin(th - side) * back, 0, W.z - Math.cos(th - side) * back);
      rideY += ((W.air ? W.y : W.y) - rideY) * Math.min(1, dt * 4);
      want.y = Math.max(rideY + CAM.up, seaH(W, want.x, want.z) + 2.2);
      look = tmpL.set(W.x + Math.sin(W.th) * 6, rideY + 1.6, W.z + Math.cos(W.th) * 6);
      if (W.phase === 'end') { want.set(W.x - 10, rideY + 6, W.z - 10); look.set(W.x, 2, W.z + 8); }
    }
    if (camInit) { camPos.copy(want); camLook.copy(look); camInit = false; }
    const k = Math.min(1, dt * (W.phase === 'open' ? 2 : 5));
    camPos.lerp(want, k); camLook.lerp(look, Math.min(1, dt * 7));
    camera.position.copy(camPos); camera.lookAt(camLook);
    const vf = 60 + (speedFx && speedFx.reduce ? 0 : 8) * Math.max(0, Math.min(1, (W.vEff - 6) / 9));
    fov += (vf - fov) * Math.min(1, dt * 3); camera.fov = fov; camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
  }

  /* ───────── draw the world from the model ───────── */
  const eul = new THREE.Euler(0, 0, 0, 'YXZ'); let fallSink = 0, heroAct = '', surge = 0;
  function draw(dt) {
    const nx = hudOf(W).next;
    sea.update(W, W.x, W.z, { hint: W.hints && nx ? nx.hint : 0, flash: W.hints && nx && nx.hint === 1 && nx.open, speed: speedFx ? W.vEff : 6 });
    if (speedFx) { speedFx.update(W, dt, { restart: speedRestart }); speedRestart = false; }
    // the raftlet: on the water (pitch from the model, roll from the water across it), or in the air
    const falling = W.t < W.fallUntil;
    const hl = seaH(W, W.x - Math.cos(W.th) * 1.2, W.z + Math.sin(W.th) * 1.2), hr = seaH(W, W.x + Math.cos(W.th) * 1.2, W.z - Math.sin(W.th) * 1.2);
    const roll = Math.atan2(hl - hr, 2.4);
    fallSink += ((falling ? 1 : 0) - fallSink) * Math.min(1, dt * 6);
    // the catch's surge (rule 67 r2: a perfect one must be felt, not only read): the raftlet bounds up and its nose lifts, more for a perfect
    surge = Math.max(0, surge - dt * 2.2); const lift = Math.sin(Math.min(1, 1 - surge) * Math.PI) * surge * 0.9;
    raft.position.set(W.x, W.y + 0.05 - fallSink * 0.6 + lift, W.z);
    eul.set(-rad(W.pitch) - lift * 0.25, W.th, roll + (falling ? Math.sin(W.t * 9) * 0.3 * fallSink : 0)); raft.quaternion.setFromEuler(eul);
    // the hero: rides; in the fall he is in the water up to the chest, then climbs back
    hero.root.visible = true; hero.root.position.y = 0.42 - fallSink * 1.6;
    const want = W.phase === 'end' ? 'cheer' : falling ? 'idle' : 'idle';
    if (hero.play && want !== heroAct) { hero.play(want, { restart: true }); heroAct = want; }
    hero.update(dt);
    stance(dt);
    for (const c of crew) c.F.update && c.F.update(dt);
    // gates, rocks bob on the same water
    gates.forEach((m, i) => { const q = W.C.gates[i]; m.position.y = seaH(W, q.x, q.z); m.visible = Math.abs(q.z - W.z) < 400; });
    rocks.forEach((m, i) => { const q = W.C.rocks[i]; m.position.y = 0.15 + W.sea; });
    big.position.y = seaH(W, 0, PROTO.raftZ - 9) * 0.6;
    // the wake: a little foam off the logs' tails when moving on the water
    if (!W.air && !falling && W.phase === 'play' && Math.random() < 0.9) {
      // the wake grows with speed: 2 amot at the base speed, 9 at full power (speed addendum §A2)
      const wl = speedFx ? 2 + 7 * Math.max(0, Math.min(1, (W.vEff - 6) / 9)) : 0;
      for (let k = 0; k < (speedFx ? 3 : 1); k++) { const d = 3.6 + Math.random() * wl; spray(W.x - Math.sin(W.th) * d, W.y + 0.1, W.z - Math.cos(W.th) * d, speedFx ? 1 : 2, 1.2, 1.6); }
    }
    for (let i = 0; i < NP; i++) {
      if (pl[i] <= 0) continue; pl[i] -= dt;
      pv[i * 3 + 1] -= 14 * dt; pp[i * 3] += pv[i * 3] * dt; pp[i * 3 + 1] += pv[i * 3 + 1] * dt; pp[i * 3 + 2] += pv[i * 3 + 2] * dt;
      if (pl[i] <= 0) pp[i * 3 + 1] = -999;
    }
    pgeo.attributes.position.needsUpdate = true;
    // the foam strip at the screen's lower edge while the next wave comes from behind (spec §4/§10.2)
    const H = hudOf(W);
    let lead = H.next && H.next.lead > 0 ? H.next.lead : H.next && H.next.open ? 0 : 9;
    const near = W.phase === 'play' && !W.ride && H.next ? Math.max(0, 1 - lead / 3.2) : 0;
    strip.style.opacity = O.strip && near > 0 ? Math.min(1, 0.35 + 0.65 * near * (H.next.open ? 0.75 + 0.25 * Math.sin(W.t * 12) : 1)).toFixed(2) : '0';
    sound.rush(near);
  }
  // the hero's balance: arms out, knees softer, leaning with the turn (over the Idle clip, the bones only)
  const qA = new THREE.Quaternion(), ax = new THREE.Vector3();
  function stance() {
    if (!hero.bone) return;
    const aL = hero.bone('armL'), aR = hero.bone('armR'), sp = hero.bone('spine1');
    const lean = W.air ? 0.15 : Math.sin(W.t * 2.1) * 0.05 + (W.ride ? 0.12 : 0.04);
    if (aL) aL.quaternion.multiply(qA.setFromAxisAngle(ax.set(0, 0, 1), -0.95 - lean));
    if (aR) aR.quaternion.multiply(qA.setFromAxisAngle(ax.set(0, 0, 1), 0.95 + lean));
    if (sp) sp.quaternion.multiply(qA.setFromAxisAngle(ax.set(0, 0, 1), -(W.th - W.thT) * 0.8 + (W.air ? 0 : 0)));
  }

  /* ───────── the effects the model asked for ───────── */
  function doFx() {
    for (const e of W.fx) {
      if (speedFx) speedFx.onFx(e, W);
      if (e.sfx) sound.play(e.sfx);
      if (e.haptic) buzz(e.haptic);
      if (e.catch) { spray(W.x, W.y + 0.3, W.z, e.catch === 'perfect' ? 80 : 40, 7, 8); fov += e.catch === 'perfect' ? 11 : 4; surge = e.catch === 'perfect' ? 1 : 0.45; if (e.catch === 'perfect') { doFlash(); } }   // (the surge: a kick of the view, rule 67 r1)
      if (e.pop) {
        const text = e.pop === 'תפסת!' ? (e.grade === 'perfect' ? 'תפסת! מושלם!' : 'תפסת!') : e.pop === 'נחיתה' ? `נחיתה ${GRADE_HE_F[e.grade]}` : e.pop === 'שער' ? `שער ${GRADE_HE[e.grade]}` : e.pop;
        const tip = e.pop === 'הגל עבר' ? (W.fx.find((f) => f.tip != null) || {}).tip : e.pop === 'תפסת!' ? (W.fx.find((f) => f.catch) || {}).tip : null;
        showPop(text, e.pts, e.kind || e.grade, tip);
      }
      if (e.land) { const pf = e.land === 'perfect'; spray(W.x, W.y + 0.2, W.z, pf ? 110 : 35, pf ? 10 : 7, pf ? 9 : 5); if (pf && e.high) { doFlash(); fov += 8; surge = 0.8; } }   // rule 67 r3 (Gemini): a clean landing must feel clearly better than a plain one
      if (e.fall) spray(W.x, W.y + 0.4, W.z, 90, 9, 9);
      if (e.hint === 'jump') rh.classList.remove('on'), void rh.offsetWidth, rh.classList.add('on');
      if (e.end) endAt = performance.now() + 1500;
      if (e.power != null || e.kind === 'full') pwS.forEach((s, i) => s.classList.toggle('on', i < W.power));
      if (e.cargo != null) { cg.innerHTML = '<em></em>'.repeat(W.cargo); for (let i = 0; i < 3; i++) raft.getObjectByName('cargo').children[i].visible = i < W.cargo; }
    }
    W.fx.length = 0;
  }
  function hints() {
    const H = hudOf(W), n = H.next;
    if (!W.hints || !n || W.ride) { arrow.classList.remove('on'); return; }
    if (n.hint === 0 && n.open && n.s != null && n.s <= n.band[1] + 0.05 && hintShownFor !== W.wn) { hintShownFor = W.wn; thumb.classList.remove('on'); void thumb.offsetWidth; thumb.classList.add('on'); }
    arrow.classList.toggle('on', n.hint === 1 && n.open);
  }
  function hud() {
    scB.textContent = W.score.toLocaleString('he-IL'); scI.textContent = 'פי ' + W.mult;
    pw.classList.toggle('full', W.t < W.full.until);
    if (popUntil && performance.now() > popUntil) { pop.classList.remove('on'); popUntil = 0; }
    skipEl.style.display = W.phase === 'open' ? '' : 'none';
  }
  function endCard() {
    endShown = true;
    const S = summaryOf(W), runs = save.proto.runs;
    const med = frames.length ? frames.slice().sort((a, b) => a - b)[Math.floor(frames.length / 2)] : 0, fps = med ? Math.round(1 / med) : 0;
    const prevBest = save.proto.best || 0, first = runs.length ? runs[0].score : null;
    runs.push({ score: S.score, best40: S.best40, entries: S.entries, landings: S.landings, gates: S.gates, falls: S.falls, time: Math.round(S.time), fps, cargo: S.cargo, inv: O.invertY ? 1 : 0, bot: O.bot || null, at: Date.now() });
    if (runs.length > 40) runs.splice(1, runs.length - 40);   // the first try is kept (the improvement is measured from it)
    if (!O.bot) { save.proto.best = Math.max(prevBest, S.score); if (S.entries > 0) { save.hintDone = true; save.noEntryRounds = 0; } else save.noEntryRounds = (save.noEntryRounds || 0) + 1; }
    putSave(save);
    const isBest = S.score > prevBest && runs.length > 1;
    // one challenge for the next round, chosen by what this round lacked (rule 67 r1: both tools); a met challenge is cheered
    const ch = challengeOf(W, S), met = save.challenge && challengeMet(save.challenge, W, S);
    save.challenge = ch.id; putSave(save);
    const imp = first != null && runs.length > 1 ? (S.score > first ? `שיפור מהניסיון הראשון: +${(S.score - first).toLocaleString('he-IL')}` : '') : runs.length <= 1 ? 'זה הניסיון הראשון שלכם: בסיבוב הבא נראה כמה השתפרתם' : '';
    card.innerHTML = `<h2>${isBest ? 'שיא חדש! ' : ''}הגעת לחוף יפו!</h2>
<div class="stars">★<s>★★</s></div>
<div class="big">${S.score.toLocaleString('he-IL')}</div>
<div class="rows"><div><b>${S.entries}</b>גלים שתפסת</div><div><b>${S.best40}</b>כניסות מושלמות</div><div><b>${S.landings}</b>נחיתות</div><div><b>${S.gates}/${S.gatesAll}</b>שערים</div></div>
<div class="imp">${met ? 'האתגר הושלם! 🎉 ' : ''}${imp}</div>
<div class="chal">האתגר לסיבוב הבא: <b>${ch.he}</b></div>
<button class="again">עוד פעם 🌊</button><br><button class="back">חזרה</button>
<details class="tstd"><summary>בדיקות</summary><div class="tst"><button class="inv${O.invertY ? ' on' : ''}">אגודל שמאל הפוך</button> מטען: ${[0, 1, 2, 3].map((n) => `<button class="bul${O.cargo === n ? ' on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
<div class="fine">ניסיון ${runs.length} · שיא ${Math.max(prevBest, S.score).toLocaleString('he-IL')} · ${fps} תמונות לשנייה${O.invertY ? ' · אגודל הפוך' : ''}${S.cargo ? ` · ${S.cargo} בולים` : ''}</div></details>`;
    endEl.classList.add('on'); $('.x').style.display = 'none';
    if (isBest || S.best40 >= 2) { doFlash(); sound.play('best'); }
    card.querySelector('.again').addEventListener('click', () => { sound.init(); newRound(); });
    // prototype tests 6 and 7 on the phone (an artifact link cannot carry &hafuch / &bulim): the next round takes them
    card.querySelector('.inv').addEventListener('click', (e) => { O.invertY = !O.invertY; e.target.classList.toggle('on', O.invertY); save.thumbDir = O.invertY ? 'hafuch' : 'ragil'; putSave(save); });
    card.querySelectorAll('.bul').forEach((bt) => bt.addEventListener('click', () => { O.cargo = +bt.dataset.n; card.querySelectorAll('.bul').forEach((x) => x.classList.toggle('on', x === bt)); }));
    card.querySelector('.back').addEventListener('click', () => exit());
  }

  /* ───────── the loop: physics in steps of 1/60 s, one draw per frame; 30 fps on a cheap phone (spec §10.2) ───────── */
  let raf = 0, last = performance.now(), slow = 0, alive = true, fpsT = 0, fpsN = 0;
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const inp = readInput(dt);
    if (W.phase !== 'end' || !endShown) step(W, dt, inp);
    if (W.phase === 'end') {   // the raftlet runs up onto the sand; the porters cheer
      landX = Math.min(1, landX + dt);
      W.z = Math.min(W.C.shoreZ + 6, W.z + (1 - landX) * 8 * dt); W.y = Math.max(W.y, 0.3 * landX);
      for (const p of porters) if (p.play) p.play('cheer');
      if (!endShown && performance.now() > endAt) endCard();
    } else landX = 0;
    doFx(); hints(); hud();
    placeCamera(dt); draw(dt);
    renderer.render(scene, camera);
    if (W.phase === 'play') {
      frames.push(dt);
      // the frame-rate guard: under ~26 fps for two seconds → a lower pixel ratio (never under 0.7)
      slow = dt > 1 / 26 ? slow + dt : Math.max(0, slow - dt);
      if (slow > 2 && PR > 0.7 && !O.pr) { PR = Math.max(0.7, PR - 0.15); renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight, false); slow = 0; }
    }
    if (fpsEl) { fpsT += dt; fpsN++; if (fpsT > 0.5) { fpsEl.textContent = `${Math.round(fpsN / fpsT)} fps · pr ${PR.toFixed(2)} · v ${W.vEff.toFixed(1)}`; fpsT = 0; fpsN = 0; } }
  }
  const onResize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', onResize);
  function exit() {
    alive = false; cancelAnimationFrame(raf); sound.stop();
    removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', onResize);
    try { ui.remove(); } catch (e) { /* */ }
    if (onExit) onExit(); else { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* */ } location.reload(); }
  }
  newRound();
  raf = requestAnimationFrame(frame);
  const api = { get W() { return W; }, scene, camera, renderer, newRound, exit, opts: O, summary: () => summaryOf(W), frames: () => frames.slice(), hero, save: () => loadSave() };
  try { globalThis.__G170 = api; } catch (e) { /* */ }
  return api;
}
