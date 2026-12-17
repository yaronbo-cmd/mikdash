/* ── s173 (build 173) ── sod/index.js — "סוד גניזת הארון", the GREY PROTOTYPE of parts 1–3 (spec docs/specs/sod-haaron-he.md v1.3.1
 * §15.4 step 1): the wood chamber of the women's court, its floor of 2 × 2 slabs, the odd slab (BOOK.sod.slab), the stand by the door
 * (BOOK.sod.stand); to see (§6), to knock (§7), to bow (§8) and the first peak (the 13 lights, BOOK.sod.lights). Everything grey but
 * the player's own hero (the Meshy figure) and the gold. The Temple world is NOT built (a cheap phone gets its frame rate); the Mount,
 * the courts and the house stand as grey blocks for the peak's view.
 *
 * Links (§15.2): #sod=slab (a clean save: the chamber built, the child at its door) · #sod=bow (the slab known, the child by it) ·
 * &chozer (a later visit: bowed already, the 3-second version, no points) · &focus=0 (no focus while seeing: the spec's letter, see
 * the baton) · &debug (the see-rule's numbers on screen) · &bot=see|knock|bow|all (plays by itself: real in-game shots).
 * Touch (§4): left thumb = the joystick only; right thumb drag = the camera, a touch without a drag on a slab = a knock; the bow =
 * both thumbs in the two lower zones. pointercancel = a lift. Mouse/keys for a desk test: WASD walk, drag = camera, click = knock,
 * hold B = both thumbs.
 * The page touches nothing of the game but its own save key `mikdash.sod.v1` (the prototype gives no game points). ── /s173 ── */
import * as THREE from 'three';
import { SOD, FLOOR, CAL, TILE, tileOf, chamberTiles, seeOf, headingOf, knock, isKnown, canBow, createBow, lightTimes, bowDone, linkState, zoneOf } from './model.js';
import { createSound } from './sound.js';
import { BOOK } from '../world/grid.js';
import { WD, AX, pileSpot } from '../h130/wood3d.js';
import { HEICHAL, ULAM, KODESH, LEVEL } from '../../places.js';
import { PLAT } from '../../mount.js';
import { createDmut, GOVA, dmutOn } from '../dmuyot/index.js';
import { giborA } from '../dmuyot/gibor.js';
import { groundAt, pointAt, lightsOf, segOf } from './route.js';
import { createWay, KID_GATE } from './way.js';
import { start81 } from './ch81.js';
import { startAronPage } from './aron-page.js';
import { startNight } from './night.js';
import { owe, woodOf } from './bridge.js';
import { loadSod, storeSod, gameSaveRaw } from './save.js';

const SAVE_KEY = 'mikdash.sod.v1';
const D2R = Math.PI / 180;
export function sodWanted(hash = (typeof location !== 'undefined' ? location.hash : '')) { return /^#sod\b/.test(hash || ''); }
export function optsOf(hash = location.hash) {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, '').replace(/#/g, '&'));
  return { focus: q.get('focus') !== '0', debug: q.has('debug'), bot: q.get('bot') || null, pr: q.get('pr') ? +q.get('pr') : null, hint: q.has('hint') };
}
function hapticsOn() { try { const s = JSON.parse(localStorage.getItem('bh_settings') || '{}'); return s.haptics !== false; } catch (e) { return true; } }
// ── s173 integration ── one save (sod/save.js): only the real entry (#sod=play) writes it; a test link's save never touches it
let REAL = false;
function putSave(st) { if (REAL) storeSod(st); }

/* ───────── the grey world ───────── */
const GREY = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const M = { mount: GREY('#a29d93'), court: GREY('#b9b3a7'), wall: GREY('#c9c3b6'), wallDark: GREY('#aba597'), house: GREY('#d6d1c6'), soreg: GREY('#8f897d'),
  wood: GREY('#8a7b66'), woodEnd: GREY('#b8a688'), grout: new THREE.MeshBasicMaterial({ color: '#5c5448' }) };
function box(x0, y0, z0, x1, y1, z1, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m; }
function greyWorld(scene, colliders, withPlat = true) {
  const g = new THREE.Group(); g.name = 'sod:grey'; scene.add(g);
  if (withPlat) g.add(box(PLAT.X0, -2, PLAT.Z0, PLAT.X1, 0, PLAT.Z1, M.mount));   // (stage 2: way.js lays the platform with the passage's hole)
  // the women's court (floor 6) and its walls and chambers at their built tops (BOOK.s05.walls, gal.wallTops)
  const S5 = BOOK.s05, C5 = S5.court, tops = S5.gal.wallTops, P = S5.gal.passage;
  g.add(box(C5.x0, 0, C5.z0, C5.x1, C5.floor, C5.z1, M.court));
  S5.walls.forEach((r, i) => {
    const isPass = r[0] === P.x0 && r[1] === P.z0 && r[2] === P.x1 && r[3] === P.z1; if (isPass) return;   // (the east gate's passage: open)
    const top = tops[i] != null ? tops[i] : 40; if (top <= C5.floor + 0.5) return;
    const m = box(r[0], 0, r[1], r[2], top, r[3], i < 6 ? M.wall : M.wallDark); g.add(m); colliders.push({ r: [r[0], r[1], r[2], r[3]], top, mesh: m });
  });
  // the courts' outer wall (BOOK.s02.side, 6 thick) west of the women's court, the court of Israel and the priests' (floor 16)
  const SD = BOOK.s02.side, T = 3;
  g.add(box(SD.W.c + T, 0, SD.N.c + T, 6, LEVEL.azara, SD.S.c - T, M.court));
  for (const [x0, z0, x1, z1] of [[SD.W.c - T, SD.N.c - T, 0, SD.N.c + T], [SD.W.c - T, SD.S.c - T, 0, SD.S.c + T], [SD.W.c - T, SD.N.c - T, SD.W.c + T, SD.S.c + T]]) { g.add(box(x0, 0, z0, x1, 40, z1, M.wall)); colliders.push({ r: [x0, z0, x1, z1], top: 40 }); }
  // the house (places.js: the Ulam 100 wide, the Heichal and the Kodesh HaKodashim, their upper storeys), grey blocks
  g.add(box(ULAM.x0 - 4, LEVEL.heichal, -50, ULAM.x1 + 5, 122, 50, M.house));
  g.add(box(KODESH.x0 - 17, LEVEL.heichal, -35, HEICHAL.x1, 122, 35, M.house));
  // the soreg (BOOK.s03n.line: 10 handbreadths, open only at its east gap)
  const L3 = BOOK.s03n.line, GAP = BOOK.s03n.gap, H = 1.67, t = 0.3;
  g.add(box(L3.x0, 0, L3.z0 - t, L3.x1, H, L3.z0 + t, M.soreg), box(L3.x0, 0, L3.z1 - t, L3.x1, H, L3.z1 + t, M.soreg), box(L3.x0 - t, 0, L3.z0, L3.x0 + t, H, L3.z1, M.soreg));
  g.add(box(L3.x1 - t, 0, L3.z0, L3.x1 + t, H, GAP[0], M.soreg), box(L3.x1 - t, 0, GAP[1], L3.x1 + t, H, L3.z1, M.soreg));
  // (stage 2: the soreg stops the walk; its only way through is the east gap)
  for (const r of [[L3.x0, L3.z0 - t, L3.x1, L3.z0 + t], [L3.x0, L3.z1 - t, L3.x1, L3.z1 + t], [L3.x0 - t, L3.z0, L3.x0 + t, L3.z1], [L3.x1 - t, L3.z0, L3.x1 + t, GAP[0]], [L3.x1 - t, GAP[1], L3.x1 + t, L3.z1]]) colliders.push({ r, top: H, low: true });
  return g;
}

/** a log (the station's trestles and heaps: grey, as the prototype) */
function logMesh(len, r) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, len, 7).rotateZ(Math.PI / 2), M.wood); g.add(b);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(r, 7).rotateY(s * Math.PI / 2), M.woodEnd); e.position.x = (s * len) / 2 + s * 0.01; g.add(e); }
  return g;
}
/** the wood station's things in the room, as the game draws them (h130/wood3d.js: the two trestles across the act's view, the clean
 *  pile and the rejects' pile by pileSpot) — the prototype shows the FULL piles of a child who finished station 2's three levels
 *  (9 clean, 9 rejected logs: the worst case for the sightline; see the baton) */
function stationThings(scene, solids) {
  const W5 = BOOK.s05.wood, F = FLOOR, U = AX.U;
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(W5.trestles[0] + U[0] * WD.SPAN * s, F, W5.trestles[1] + U[1] * WD.SPAN * s); g.rotation.y = AX.yaw; scene.add(g);
    g.add(box(-0.08, WD.TH - 0.14, -WD.TW / 2, 0.08, WD.TH, WD.TW / 2, M.wood));
    for (const e of [-1, 1]) for (const k of [-1, 1]) { const l = box(-0.045, 0, -0.045, 0.045, WD.TH - 0.08, 0.045, M.wood); l.position.set(k * 0.18, (WD.TH - 0.1) / 2, e * (WD.TW / 2 - 0.12)); l.rotation.z = -k * 0.32; g.add(l); } }
  solids.push({ c: [W5.trestles[0], W5.trestles[1]], r: 1.6 });
  const pile = (side, logs) => { const r = Math.max(...logs.map((q) => q[1]));
    logs.forEach(([L, rr], n) => { const p = pileSpot(side, n, r), m = logMesh(L, rr); m.position.set(p.x, F + p.y, p.z); m.rotation.y = side === 'clean' ? Math.PI / 2 : p.yaw; scene.add(m);
      solids.push({ c: [p.x, p.z], r: side === 'clean' ? 0.8 : 1.2 }); if (side === 'out') { solids.push({ c: [p.x - L / 3, p.z], r: 0.7 }, { c: [p.x + L / 3, p.z], r: 0.7 }); } }); };
  pile('clean', [[4, 0.35], [4.2, 0.36], [4, 0.34], [4, 0.35], [3.9, 0.33], [3.8, 0.33], [6.2, 0.52], [5.8, 0.48], [6, 0.5]]);
  pile('out', [[4, 0.32], [3.8, 0.33], [4.1, 0.35], [4.2, 0.36], [4, 0.34], [4, 0.36], [6, 0.5], [6, 0.5], [6.1, 0.51]]);
}

/** the stand-in body when the page has no Meshy figures (a lab page): never seen in the game */
function plainFigure(h) {
  const g = new THREE.Group(), m = GREY('#d9b48a'), cl = GREY('#7f6a4c');
  const body = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.12, h * 0.16, h * 0.5, 7), cl); body.position.y = h * 0.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(h * 0.11, 8, 6), m); head.position.y = h * 0.86;
  g.add(body, head);
  return { root: g, update() {}, play() { return true; }, loaded: true, ready: Promise.resolve(true), setHeight() {}, get act() { return ''; }, state: () => ({}) };
}

/* ───────── the page ───────── */
export function startSod({ renderer = null, canvas = null, root = document.body, onExit = null, hash = location.hash } = {}) {
  const O = optsOf(hash), L0 = linkState(hash);
  // ── s173 integration ── #sod=play = the REAL entry (the world's door calls it): the player's own save, written on every change; the
  // other links keep their test saves (§15.2) and write nothing
  REAL = L0.mode === 'play';
  const st = REAL ? loadSod() : L0.st;
  const WOOD = woodOf(gameSaveRaw());
  // part 7 (§12): #sod=match = "היכן הארון?" of בית המדרש on its own (the game opens it from the midrash hub, #aron)
  if (L0.mode === 'match') {
    const back = () => { try { history.replaceState(null, '', location.pathname + location.search + '#sod=slab'); } catch (e) { /* */ } globalThis.__S173 = startSod({ renderer, canvas, root, onExit, hash: '#sod=slab' }); };
    const a = startAronPage({ root, canvas: canvas || (renderer && renderer.domElement), onBack: back }); globalThis.__S173 = a; return a;
  }
  // part 8 (§13): #sod=night1 … night3 = "המתליע בלילה" on its own (a test save: station 2 done at level ג; the levels before it done)
  { const nm = /^night([123])$/.exec(L0.mode || '');
    if (nm) {
      const lv = +nm[1], cvs = canvas || (renderer && renderer.domElement); if (cvs) cvs.style.visibility = 'hidden';
      const nst = { ...st, nightLevel: lv - 1, nightBest: [lv > 1 ? 40 : 0, lv > 2 ? 40 : 0, 0] };
      let pts = 0;
      const back = () => { if (cvs) cvs.style.visibility = ''; try { history.replaceState(null, '', location.pathname + location.search + '#sod=slab'); } catch (e) { /* */ } globalThis.__S173 = startSod({ renderer, canvas, root, onExit, hash: '#sod=slab' }); };
      const n = startNight({ root, lv, st: nst, save: () => {}, pay: (k) => { pts += k; }, onExit: back, bot: O.bot === 'night' ? 'solve' : O.bot === 'nightwrong' ? 'wrong' : null });
      globalThis.__S173 = { night: n, state: () => ({ mode: 'night', ...(globalThis.__NIGHT ? globalThis.__NIGHT.state() : {}), paid: pts }) };
      return globalThis.__S173;
    } }
  const STAGE2 = L0.mode !== 'nopass' && !/[#&]nopass\b/.test(hash);   // stage 2 (parts 4–6) on; &nopass = the stage-1 page as it was
  const run = { lastTap: null };
  if (!renderer) {
    canvas = canvas || Object.assign(document.createElement('canvas'), { id: 'sod-c' });
    if (!canvas.parentNode) root.appendChild(canvas);
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  }
  canvas = canvas || renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', display: 'block', touchAction: 'none' });
  let PR = O.pr || Math.min(globalThis.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = false; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const EXPO = 1.0; renderer.toneMappingExposure = EXPO;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bcd3e2');
  scene.fog = new THREE.Fog('#bcd3e2', 260, 1400);
  const hemi = new THREE.HemisphereLight('#eef4ff', '#7d7466', 0.95); scene.add(hemi);
  // a low morning sun from the south-east: the light comes in by the door; the chamber is open to the sky (Middot 2:5 "ולא היו מקורות")
  const sun = new THREE.DirectionalLight('#fff0d8', 1.4); sun.position.set(60, 70, 140); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.2, 3000);
  const colliders = [], solids = [];
  greyWorld(scene, colliders, !STAGE2);
  stationThings(scene, solids);

  /* the chamber's floor: the slabs (instanced), each a little off its place (an old floor). As the child's look nears the exact
   * angle (§6: "התפרים נראים מתיישרים בהדרגה") the offsets shrink to nothing and the seams close: the grout takes the stones' own
   * colour, one floor without lines — all but the odd slab's seams, 3 fingers off and dark (a frame under it: "התפר השבור הוא הרמז
   * העיקרי"); its face 6% brighter. ⚑ the closing seams are this build's reading of §6, flagged in the baton. */
  const TT = 0.05, GAP = 0.1, TS = TILE - GAP, JIT = 0.06;
  const tiles = chamberTiles(), N = tiles.length;
  const ch = SOD.chamber;
  const grout = new THREE.Mesh(new THREE.PlaneGeometry(ch.x1 - ch.x0, ch.z1 - ch.z0).rotateX(-Math.PI / 2), M.grout); grout.position.set((ch.x0 + ch.x1) / 2, FLOOR + TT * 0.4, (ch.z0 + ch.z1) / 2); scene.add(grout);
  const oddFrame = new THREE.Mesh(new THREE.PlaneGeometry(TS + 2 * GAP + 0.3, TS + 2 * GAP + 0.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2e2820' }));
  oddFrame.position.set(SOD.slab.x + SOD.slab.seamShift, FLOOR + TT * 0.6, SOD.slab.z + SOD.slab.seamShift); scene.add(oddFrame);
  const tileMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const tileGeo = new THREE.BoxGeometry(TS, TT, TS);
  const inst = new THREE.InstancedMesh(tileGeo, tileMat, N); inst.name = 'sod:floor'; scene.add(inst);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const jit = tiles.map((q) => ({ dx: (rnd() * 2 - 1) * JIT, dz: (rnd() * 2 - 1) * JIT, ry: (rnd() * 2 - 1) * 1.0 * D2R, b: 1 + (rnd() * 2 - 1) * 0.03 }));
  const base = new THREE.Color('#c4bcac'), tmpC = new THREE.Color(), mtx = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(1, 1, 1);
  const GROUT0 = new THREE.Color('#2e2820'), GROUT1 = new THREE.Color('#c4bcac').multiplyScalar(0.62);   // (the lit stone's tone on screen ≈ base × the light)
  const SH = SOD.slab.seamShift;
  function layFloor(a) {
    for (let k = 0; k < N; k++) {
      const q = tiles[k], J = jit[k], f = q.odd ? 0 : 1 - a;
      v3.set(q.x + (q.odd ? SH : J.dx * f), FLOOR + TT / 2 + (q.odd ? 0.004 : 0), q.z + (q.odd ? SH : J.dz * f));
      e3.set(0, q.odd ? 0 : J.ry * f, 0); q4.setFromEuler(e3); mtx.compose(v3, q4, s3); inst.setMatrixAt(k, mtx);
      tmpC.copy(base).multiplyScalar(q.odd ? 1 + SOD.slab.bright : J.b); inst.setColorAt(k, tmpC);
    }
    inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    M.grout.color.copy(GROUT0).lerp(GROUT1, 0.85 * a);
  }
  layFloor(0);
  // the women's court's floor outside the door (one plain stretch)
  // the odd slab's seams in pale gold (shown a second when it becomes known, §7)
  const seamG = new THREE.Group(); seamG.position.set(SOD.slab.x + SH, FLOOR + TT + 0.01, SOD.slab.z + SH); scene.add(seamG);
  const goldM = new THREE.MeshBasicMaterial({ color: '#f0c040', transparent: true, opacity: 0, depthWrite: false });
  for (const [w, d, x, z] of [[TS + 0.16, 0.08, 0, -TS / 2 - 0.04], [TS + 0.16, 0.08, 0, TS / 2 + 0.04], [0.08, TS, -TS / 2 - 0.04, 0], [0.08, TS, TS / 2 + 0.04, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), goldM); m.position.set(x, 0, z); seamG.add(m); }

  /* the light by the door, its dust (§6: the dust in the ray stops for a moment) */
  const D0 = ch.door[0], D1 = ch.door[1], DZ = ch.doorZ;
  const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, '#ffffffff'); r.addColorStop(0.55, '#ffffff66'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const shaftM = new THREE.MeshBasicMaterial({ color: '#fff0c8', map: softTex, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const shaft = new THREE.Group(); shaft.position.set((D0 + D1) / 2, FLOOR + 4.5, DZ - 6); shaft.rotation.x = 0.5; scene.add(shaft);
  for (const ry of [0, Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(D1 - D0, 11), shaftM); m.rotation.set(Math.PI / 2, ry, 0); m.rotation.order = 'YXZ'; shaft.add(m); }
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(D1 - D0 + 3, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff4d8', map: softTex, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  patch.position.set((D0 + D1) / 2, FLOOR + TT + 0.02, DZ - 5.5); scene.add(patch);
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const r = g.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, '#fff'); r.addColorStop(0.5, '#fff8e0aa'); r.addColorStop(1, '#fff8e000'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const ND = 160, dp = new Float32Array(ND * 3), dv = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) { dp[i * 3] = D0 + Math.random() * (D1 - D0); dp[i * 3 + 1] = FLOOR + 0.5 + Math.random() * 7; dp[i * 3 + 2] = DZ - 1 - Math.random() * 13; dv[i * 3] = (Math.random() - 0.5) * 0.15; dv[i * 3 + 1] = (Math.random() - 0.4) * 0.12; dv[i * 3 + 2] = (Math.random() - 0.5) * 0.15; }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3).setUsage(THREE.DynamicDrawUsage));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: '#fff6dc', size: 0.13, map: dotTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);
  /* the fine dust that rises from the odd slab's seams when it is knocked (§7), and from any slab the child knocks: one pool */
  const NS = 140, sp = new Float32Array(NS * 3), sv = new Float32Array(NS * 3), sl = new Float32Array(NS);
  for (let i = 0; i < NS; i++) sp[i * 3 + 1] = -999;
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3).setUsage(THREE.DynamicDrawUsage));
  const seamDust = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: '#efe6d2', size: 0.16, map: dotTex, transparent: true, opacity: 0.9, depthWrite: false })); seamDust.frustumCulled = false; scene.add(seamDust);
  let si = 0;
  function seamPuff(n) { for (let k = 0; k < n; k++) { const i = si++ % NS, side = k % 4, u = Math.random() - 0.5, half = TS / 2 + 0.05;
    const x = SOD.slab.x + SH + (side < 2 ? u * TS : (side === 2 ? -half : half)), z = SOD.slab.z + SH + (side < 2 ? (side === 0 ? -half : half) : u * TS);
    sp[i * 3] = x; sp[i * 3 + 1] = FLOOR + TT + 0.02; sp[i * 3 + 2] = z; sv[i * 3] = (Math.random() - 0.5) * 0.25; sv[i * 3 + 1] = 0.35 + Math.random() * 0.5; sv[i * 3 + 2] = (Math.random() - 0.5) * 0.25; sl[i] = 1.4 + Math.random() * 0.9; } }

  /* the 13 lights over the Mount (§3.2, §8): a symbolic vision, 30 amot over the court's floor; no names */
  const LY = LEVEL.azara + SOD.lightY;
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#fffbe8'); r.addColorStop(0.25, '#ffe08a'); r.addColorStop(0.6, '#f5b83a55'); r.addColorStop(1, '#f5b83a00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const SLAB3 = new THREE.Vector3(SOD.slab.x, FLOOR + TT, SOD.slab.z);
  const lights = SOD.lights.map((Lq) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false }));
    s.position.set(Lq.x, LY, Lq.z); s.scale.setScalar(22); scene.add(s);
    const lg = new THREE.BufferGeometry().setFromPoints([s.position.clone(), SLAB3.clone()]);
    const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: '#e8b030', transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false })); scene.add(line);
    return { s, line, t: -1 };
  });
  /* after the bow: the gold line from the slab to the door and out to sod:line0, gold dust floating east (§5: the west passage not
   * built yet — the next parts carry it on) */
  const route = [SLAB3.clone(), new THREE.Vector3(SOD.line[0].x, FLOOR + TT + 0.05, SOD.stand.z - 2.5), new THREE.Vector3(SOD.line[0].x, FLOOR + 0.05, SOD.line[0].z)];
  const routeLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(route), new THREE.LineBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  routeLine.geometry.setDrawRange(0, 0); scene.add(routeLine);
  const routeTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(route, false, 'catmullrom', 0.05), 80, 0.07, 5), new THREE.MeshBasicMaterial({ color: '#f0b82c', transparent: true, opacity: 0, depthWrite: false }));
  routeTube.geometry.setDrawRange(0, 0); scene.add(routeTube);
  const NG = 60, gp = new Float32Array(NG * 3), gl = new Float32Array(NG);
  for (let i = 0; i < NG; i++) gp[i * 3 + 1] = -999;
  const ggeo = new THREE.BufferGeometry(); ggeo.setAttribute('position', new THREE.BufferAttribute(gp, 3).setUsage(THREE.DynamicDrawUsage));
  const goldDust = new THREE.Points(ggeo, new THREE.PointsMaterial({ color: '#f2c040', size: 0.26, map: dotTex, transparent: true, opacity: 0.95, depthWrite: false })); goldDust.frustumCulled = false; scene.add(goldDust);
  let goldOn = false;

  /* the child: the player's own hero (dmuyot/gibor.js) */
  const useDmut = dmutOn();
  const hero = useDmut ? createDmut(giborA(), { height: GOVA.adam, sun: false, blob: true, scene }) : plainFigure(GOVA.adam * 0.72);
  if (!useDmut) scene.add(hero.root);
  hero.root.visible = true;
  const kid = { x: L0.kid.x, z: L0.kid.z, h: L0.kid.h, vx: 0, vz: 0, act: null };
  // ── s173 part 8 ── the candle by the door (§13): "המתליע בלילה" opens for one who finished station 2 at level ג (stage 5's save,
  // G.h130.done 'wood3'); lighting it (a tap) enters the night level — no waiting for night in the world. &candle shows it on a test link
  const NIGHT_OPEN = WOOD.lv3 || (st.nightLevel | 0) > 0 || /[#&]candle\b/.test(hash);
  let candleM = null;
  if (NIGHT_OPEN) {
    candleM = new THREE.Group(); const c0 = SOD.line[0];
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.55, 10), new THREE.MeshLambertMaterial({ color: '#efe6d2', emissive: '#4a3410', emissiveIntensity: 0.25 })); body.position.y = 0.275; candleM.add(body);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 12), GREY('#6e6556')); stand.position.y = 0.05; candleM.add(stand);
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 4), new THREE.MeshBasicMaterial({ color: '#222' })); wick.position.y = 0.59; candleM.add(wick);
    candleM.position.set(c0.x + 1.6, FLOOR, c0.z - 1.2); scene.add(candleM);
  }
  function candleHit(x, y) { if (!candleM) return false; const v = candleM.position.clone(); v.y += 0.4; v.project(camera); if (v.z > 1) return false; const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; return Math.hypot(sx - x, sy - y) < 56 && Math.hypot(kid.x - candleM.position.x, kid.z - candleM.position.z) < 9; }
  function enterNight() {
    paused = true; cancelAnimationFrame(raf); P.clear(); joyEl.style.display = 'none'; canvas.style.visibility = 'hidden'; ui.style.display = 'none';
    const lv = Math.min(3, (st.nightLevel | 0) + 1);
    startNight({ root, lv, st, snd, buzz, save: () => putSave(st), pay: (n) => { owe(st, n, 'night'); putSave(st); },
      onExit: () => { canvas.style.visibility = ''; ui.style.display = ''; paused = false; last = performance.now(); raf = requestAnimationFrame(frame); } });
  }
  const groundK = () => (kid.x > ch.x0 && kid.x < ch.x1 && kid.z > ch.z0 && kid.z < ch.z1 ? FLOOR + TT : STAGE2 ? groundAt(kid.x, kid.z) : FLOOR);
  kid.y = groundK();
  const kidY = () => kid.y;   // (smoothed each frame: the passage's steps)
  const heroAct = (a, opt) => { try { hero.play(a, opt || {}); } catch (e) { /* */ } kid.act = a; };

  /* the camera: behind the child, the right thumb's drag turns it (yaw) and lifts it (pitch); never through a wall */
  const cam = { h: L0.kid.h, ph: 0.36, R: 8.5, fov: 55, snap: null, seen: false, aTarget: 0, a: 0, lookY: 2.2, cine: null };
  const ray = new THREE.Ray(), b3 = new THREE.Box3(), hitP = new THREE.Vector3();
  const BOXES = [];
  const boxesFrom = () => { BOXES.length = 0; for (const c of colliders) if (!c.low) BOXES.push(new THREE.Box3(new THREE.Vector3(Math.min(c.r[0], c.r[2]), c.y0 != null ? c.y0 : 0, Math.min(c.r[1], c.r[3])), new THREE.Vector3(Math.max(c.r[0], c.r[2]), c.top, Math.max(c.r[1], c.r[3])))); };
  boxesFrom();
  function camFwd() { return { x: Math.sin(cam.h), z: -Math.cos(cam.h) }; }

  /* ───────── the screen (Hebrew, RTL) ───────── */
  const ui = document.createElement('div'); ui.id = 'sod-ui'; root.appendChild(ui);
  ui.innerHTML = `<style>
#sod-ui{position:fixed;inset:0;pointer-events:none;z-index:60;font-family:system-ui,"Segoe UI",Arial,sans-serif;direction:rtl;color:#fff;z-index:5;-webkit-user-select:none;user-select:none}
#sod-ui .s-x{position:absolute;top:10px;left:10px;width:44px;height:44px;border-radius:22px;border:0;background:#0006;color:#fff;font-size:22px;pointer-events:auto}
#sod-ui .s-tag{position:absolute;top:12px;right:12px;font-size:12px;background:#0005;padding:4px 9px;border-radius:10px}
#sod-ui .s-joy{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:55px;border:2px solid #fff6;background:#fff1;display:none}
#sod-ui .s-joy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:23px;background:#fff8}
#sod-ui .s-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff8d8ee,#ffd56a88 45%,#0000 80%);opacity:0;transition:opacity 1.1s;pointer-events:none}
#sod-ui .s-flash.on{opacity:1;transition:none}
#sod-ui .s-thumb{position:absolute;bottom:9%;width:74px;height:74px;margin-left:-37px;border-radius:50%;border:2px solid #ffe7a6;background:radial-gradient(circle,#ffe7a633,#ffe7a600 70%);opacity:0;transition:opacity .5s,background .2s;pointer-events:none}
#sod-ui .s-thumb.l{left:16%}#sod-ui .s-thumb.r{left:84%}#sod-ui .s-thumb.pulse{animation:sodPulse .2s ease-out}@keyframes sodPulse{0%{transform:scale(1)}50%{transform:scale(1.18)}100%{transform:scale(1)}}
#sod-ui .s-thumb.on{background:radial-gradient(circle,#ffe7a6aa,#ffe7a622 70%)}
#sod-ui .s-dim{position:absolute;inset:0;background:#0b0805;opacity:0;pointer-events:none}
#sod-ui .s-big{position:absolute;left:0;right:0;top:30%;text-align:center;font-size:clamp(30px,7vh,54px);font-weight:800;color:#ffe39a;text-shadow:0 3px 18px #000c;opacity:0;transition:opacity .5s}
#sod-ui .s-pts{position:absolute;left:0;right:0;top:calc(30% + 9vh);text-align:center;font-size:clamp(22px,5vh,36px);font-weight:800;color:#fff;text-shadow:0 2px 10px #000c;opacity:0;transition:opacity .5s}
#sod-ui .s-quote{position:absolute;left:8%;right:8%;bottom:9%;text-align:center;font-size:clamp(17px,4vh,26px);line-height:1.4;text-shadow:0 2px 10px #000;opacity:0;transition:opacity .8s}
#sod-ui .s-quote small{display:block;font-size:.65em;opacity:.8;margin-top:4px}
#sod-ui .s-card{position:absolute;inset:0;display:flex;opacity:1;transform:none;visibility:visible;align-items:center;justify-content:center;background:#0009;pointer-events:auto}
#sod-ui .s-card>div{max-width:min(620px,90vw);max-height:88vh;overflow:auto;background:#1d2a33f2;border-radius:16px;padding:16px 20px;font-size:15px;line-height:1.5;box-shadow:0 6px 30px #000a}
#sod-ui .s-card h2{margin:0 0 6px;font-size:20px;color:#ffe39a}
#sod-ui .s-card button{pointer-events:auto;margin:8px 0 0 8px;padding:10px 16px;border-radius:12px;border:0;background:#ffd76a;color:#2a1d00;font-weight:800;font-size:16px;min-height:48px}
#sod-ui .s-card button.s-s{background:#ffffff22;color:#fff;font-weight:600}
#sod-ui .s-card .s-sol{display:none;background:#0004;border-radius:10px;padding:8px 10px;margin-top:8px;font-size:14px}
#sod-ui .s-card .s-sol.on{display:block}
#sod-ui .s-dbg{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font:12px monospace;background:#0007;padding:3px 8px;border-radius:6px;direction:ltr}
#sod-ui .s-rot{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#123;font-size:22px;pointer-events:auto;text-align:center;padding:20px}
@media (orientation:portrait){#sod-ui .s-rot{display:flex}}
</style>
<div class="s-thumb l"></div><div class="s-thumb r"></div><div class="s-dim"></div><div class="s-flash"></div><div class="s-joy"><i></i></div>
<div class="s-big"></div><div class="s-pts"></div><div class="s-quote"></div>
<button class="s-x" aria-label="יציאה">✕</button><button class="s-x s-menu" aria-label="תפריט בדיקה" style="left:62px;font-size:18px">☰</button><div class="s-tag">אב-טיפוס אפור · סוד הארון · ${STAGE2 ? 'חלקים 1 עד 6' : 'חלקים 1 עד 3'}</div>
${O.debug ? '<div class="s-dbg"></div>' : ''}
<div class="s-rot">סובבו את הטלפון לרוחב</div>`;
  const $ = (s) => ui.querySelector(s);
  const joyEl = $('.s-joy'), joyKnob = $('.s-joy i'), flashEl = $('.s-flash'), dimEl = $('.s-dim'), bigEl = $('.s-big'), ptsEl = $('.s-pts'), quoteEl = $('.s-quote'), dbgEl = $('.s-dbg'), thumbL = $('.s-thumb.l'), thumbR = $('.s-thumb.r');
  const snd = createSound();
  const buzz = (p) => { if (!p || !hapticsOn()) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* */ } };
  function tryFull() { try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen && matchMedia('(pointer:coarse)').matches) d.requestFullscreen().then(() => { try { screen.orientation.lock('landscape'); } catch (e) { /* */ } }).catch(() => {}); } catch (e) { /* the artifact frame: not allowed */ } }
  $('.s-x').addEventListener('click', () => exit());
  $('.s-menu').addEventListener('click', (e) => { e.stopPropagation(); startCard(); });   // (the prototype's test menu: the start card with the jump buttons)

  /* the test card (only in the prototype: the game has no such card — the secret has no sign, no task, no counter, §5) */
  let card = null;
  function showCard(html, buttons) {
    if (card) card.remove();
    card = document.createElement('div'); card.className = 's-card'; card.innerHTML = `<div>${html}<div class="s-btns"></div></div>`; ui.appendChild(card);
    const B = card.querySelector('.s-btns');
    for (const [label, fn, cls] of buttons) { const b = document.createElement('button'); b.textContent = label; if (cls) b.className = 's-' + cls; b.addEventListener('click', (e) => { e.stopPropagation(); fn(b); }); B.appendChild(b); }
  }
  const hideCard = () => { if (card) { card.remove(); card = null; } };
  const SOL = 'לבודק בלבד: המרצפת המשונה נמצאת ברבע הצפוני מערבי של הלשכה, הרחוק מהדלת, ממש לפני ערמת הבולים הפסולים. עמדו ממש בפנים, ליד הדלת, וסובבו את המצלמה אל המקום ההוא: התפרים מתיישרים, והמצלמה ננעלת. הקישו עליה פעמיים (נגיעת אגודל ימין כשאתם עד 3 אמות ממנה). אחר כך עמדו עליה והחזיקו שני אגודלים בתחתית המסך, שמאל וימין, שנייה וחצי.';
  const SOL2 = 'אחרי ההשתחוויה: קו הזהב יוצא מהלשכה, דרך שער עזרת נשים, החוצה מזרחה, ומסביב לסורג מצפון. בשתי פינות הקו נשבר לרסיסים: עמדו בעיגול שהקו מוביל אליו וסובבו את המצלמה עד שהרסיסים מתחברים לקו אחד (בראשונה: הרצפה והחומה הצפונית; בשנייה: הרצפה, המעקה וקיר המעבר). אחרי הקפיצה השנייה יורדים במדרגות המעבר; בחושך, נגיעה בלפיד שעל הקיר. על הרחבה שליד השער: גוררים אגודל לאורך קשת השער מקצה לקצה. עולים חזרה, ואחרי השיא: פס הזמן מול השער. בקיץ 1981 נוגעים בפתח המואר.';
  function startCard() {
    showCard(`<h2>סוד הארון · אב-טיפוס אפור (${STAGE2 ? 'חלקים 1 עד 6' : 'חלקים 1 עד 3'})</h2>
<p>כרטיס בדיקה בלבד: במשחק אין סימן, אין משימה ואין מונה. בודקים כאן אם אפשר <b>לראות</b>, אם ההשתחוויה מרגישה טוב${STAGE2 ? ', אם קו הזהב מושך ללכת אחריו, ואם פרק קיץ 1981 מרגש' : ''}.</p>
<p>אגודל שמאל: הליכה. אגודל ימין: גרירה = מצלמה; נגיעה קצרה = פעולה (הקשה, לפיד, פתח).</p>
<div class="s-sol">${SOL}${STAGE2 ? '<br><br>' + SOL2 : ''}</div>`, [['התחלה', () => { hideCard(); snd.init(); tryFull(); if (afterStart) { const f = afterStart; afterStart = null; f(); } }], ['פתרון לבודק', (b) => { card.querySelector('.s-sol').classList.toggle('on'); }, 's'],
      ...(STAGE2 ? [['קפיצה: מהמרצפת', () => restart('#sod=slab'), 's'], ['קפיצה: קו הזהב', () => restart('#sod=line'), 's'], ['קפיצה: הקפיצה הראשונה', () => restart('#sod=jump1'), 's'], ['קפיצה: המעבר', () => restart('#sod=pass'), 's'], ['קפיצה: השער ופס הזמן', () => restart('#sod=zman'), 's'], ['קפיצה: קיץ 1981', () => restart('#sod=1981'), 's']] : []), ['בית המדרש: היכן הארון?', () => restart('#sod=match'), 's'], ['המתליע בלילה', () => restart('#sod=night1'), 's']]);
  }
  let afterStart = null;
  function endCard() {
    showCard(`<h2>סוף אב-הטיפוס: חלקים 1 עד 3</h2><p>מכאן ממשיך קו הזהב (חלק 4), בבנייה הבאה. השמירה של אב-הטיפוס: הקשות ${st.slabKnocks}, השתחווה ${st.bowed ? 'כן' : 'לא'}, נקודת הקו ${st.lineSeg}.</p>`,
      [['שוב מההתחלה', () => restart('#sod=slab')], ['ישר להשתחוויה', () => restart('#sod=bow'), 's'], ['ביקור חוזר (3 שניות)', () => restart('#sod=bow&chozer'), 's'], ['להמשיך להסתובב', () => hideCard(), 's']]);
  }
  if (!O.bot) startCard();

  /* ───────── touch (§4) ───────── */
  const P = new Map();   // pointerId → { id, x, y, x0, y0, t0, moved, role: 'joy' | 'cam' | 'bow' | 'none' }
  const keys = new Set();
  const bow = createBow();
  let mode = 'normal';   // 'normal' | 'bow' | 'cine' | 'arc' | 'zman' (stage 2: the arch drag, the timeline: the left thumb still walks)
  const WALK = new Set(['normal', 'arc', 'zman']);
  let paused = false, way = null, ch81 = null;
  const W = () => innerWidth, H = () => innerHeight;
  function onDown(e) {
    if (paused || e.target !== canvas) return;
    try { e.preventDefault(); canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    snd.init();
    const f = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: 0, role: 'none', mouse: e.pointerType === 'mouse' };
    if (way && WALK.has(mode) && way.down(f)) f.role = 'way';
    else if (WALK.has(mode)) f.role = f.mouse ? 'cam' : e.clientX < W() / 2 ? 'joy' : 'cam';
    P.set(e.pointerId, f);
    if (f.role === 'joy') { joyEl.style.display = 'block'; joyEl.style.left = f.x0 + 'px'; joyEl.style.top = f.y0 + 'px'; joyKnob.style.transform = ''; }
  }
  function onMove(e) {
    if (paused) return;
    const f = P.get(e.pointerId); if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    f.x = e.clientX; f.y = e.clientY; f.moved = Math.max(f.moved, Math.hypot(f.x - f.x0, f.y - f.y0));
    if (f.role === 'way') { way.move(f); return; }
    if (!WALK.has(mode) || bow.owns(f.id)) return;
    if (f.role === 'cam' && f.moved > CAL.slop) camDrag(dx, dy);
    if (f.role === 'joy') { const v = joyVec(f); joyKnob.style.transform = `translate(${v.x * 32}px,${v.y * 32}px)`; }
  }
  function onUp(e) {
    if (paused) return;
    const f = P.get(e.pointerId); if (!f) return; P.delete(e.pointerId);
    if (f.role === 'joy') joyEl.style.display = 'none';
    if (f.role === 'way') { way.up(f); return; }
    // a touch without a drag (≤ the slop, ≤ 250 ms) on the world = an action (a knock); a cancelled pointer is a lift and nothing else
    // (stage 2: a tap on the torch or on 1981's lit opening works on either half: they sit mid-screen; a knock stays the right thumb's)
    if (e.type === 'pointerup' && WALK.has(mode) && (f.role === 'cam' || f.role === 'joy') && f.moved <= CAL.slop && performance.now() - f.t0 <= CAL.tapMs && !f.bowed) { if (mode === 'normal' && candleHit(f.x, f.y)) { enterNight(); return; } if (way && way.tap(f.x, f.y)) return; if (mode === 'normal' && f.role === 'cam') tapAt(f.x, f.y); }
  }
  for (const t of ['pointerdown']) canvas.addEventListener(t, onDown);
  for (const t of ['pointermove']) addEventListener(t, onMove);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, onUp);
  const kd = (e) => { keys.add(e.key.toLowerCase()); snd.init(); }, ku = (e) => keys.delete(e.key.toLowerCase());
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  function joyVec(f) { const dx = f.x - f.x0, dy = f.y - f.y0, d = Math.hypot(dx, dy); if (d <= CAL.slop) return { x: 0, y: 0 }; const k = Math.min(1, (d - CAL.slop) / 48) / d; return { x: dx * k, y: dy * k }; }
  /** grab the world: a drag to the right turns the look left (the game's OrbitControls way); 0.3° a pixel for an exact aim */
  function camDrag(dx, dy) { if (cam.snap) return; cam.h -= dx * 0.0055; cam.ph = Math.max(0.06, Math.min(1.15, cam.ph + dy * 0.004)); }

  /* ───────── part 2: the knock ───────── */
  const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(FLOOR + TT)), hit = new THREE.Vector3();
  let glowT = 0, knockAnim = 0, glowPale = false;
  function tapAt(px, py) {
    ndc.set((px / W()) * 2 - 1, -(py / H()) * 2 + 1); raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectPlane(floorPlane, hit)) return;
    if (!(hit.x > ch.x0 && hit.x < ch.x1 && hit.z > ch.z0 && hit.z < ch.z1)) return;
    doKnock(tileOf(hit.x, hit.z));
  }
  function doKnock(tile) {
    const r = knock(st, kid, tile, performance.now(), run);
    if (r.ev === 'far' || r.ev === 'soon') return r;
    kid.h = headingOf(tile.x - kid.x, tile.z - kid.z); kid.vx = kid.vz = 0;
    heroAct('pickup', { speed: 1.9, restart: true, then: 'idle' }); knockAnim = 0.55;
    if (r.ev === 'plain') { snd.tak(); buzz(CAL.tick); }
    else { snd.deep(); buzz(CAL.click); seamPuff(r.known ? 26 : 34); if (r.known) { glowT = CAL.glowT; glowPale = false; goldM.color.set('#f0c040'); setTimeout(() => snd.glow(), 350); } else if (!isKnown(st)) { glowT = 0.45; glowPale = true; goldM.color.set('#fff3d6'); } putSave(st); }
    return r;
  }

  /* ───────── part 3: the bow, and the first peak ───────── */
  let cineT = 0, cine = null, peakRes = null, bowP = 0;
  const QUOTE = '"שכן מסורת בידם מאבותיהם ששם הארון נגנז"<small>משנה, שקלים ו, א</small>';
  function bowStep(t) {
    const touches = [...P.values()].filter((f) => !f.mouse).map((f) => ({ id: f.id, x: f.x, y: f.y }));
    if (keys.has('b')) touches.push({ id: 'kL', x: W() * 0.15, y: H() * 0.85 }, { id: 'kR', x: W() * 0.85, y: H() * 0.85 });
    if (botTouches) touches.push(...botTouches);
    const ev = bow.step(t, touches, W(), H(), mode === 'normal' && canBow(st, kid));
    if (ev === 'enter') {
      mode = 'bow'; kid.vx = kid.vz = 0; joyEl.style.display = 'none';
      for (const id of bow.ids) { const f = P.get(id); if (f) { f.role = 'bow'; f.bowed = true; } }
      kid.h = headingOf(SOD.slab.x - kid.x, SOD.slab.z - kid.z) || kid.h;
      heroAct('bow', { speed: bowClipSpeed(), restart: true, fade: 0.18 });
      for (const el of [thumbL, thumbR]) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }   // a soft 0.2 s beat joins the touch to the kneel
    } else if (ev === 'cancel') {
      mode = 'normal'; heroAct('idle', { fade: 0.4 }); bowP = 0;
    } else if (ev === 'done') {
      mode = 'cine'; peakRes = bowDone(st); if (peakRes.pts) owe(st, peakRes.pts, 'bow'); putSave(st); startPeak(peakRes.first ? 'first' : 'repeat');
    }
    if (bow.phase === 'hold' || bow.phase === 'locked') bowP = bow.p;
  }
  /** the prostration clip's speed: its body reaches the floor by the end of the 1.5 s hold */
  function bowClipSpeed() { try { const cl = hero.mixer && hero.clips.includes('Full_Prostration') ? hero.mixer._actions.find((a) => a.getClip().name === 'Full_Prostration') : null; const d = cl ? cl.getClip().duration : 2.2; return Math.max(0.6, Math.min(2.5, (d * 0.6) / CAL.bowT)); } catch (e) { return 1; } }

  const AERIAL = { eye: new THREE.Vector3(150, 430, 250), aim: new THREE.Vector3(-45, 20, 0) };
  function startPeak(kind) {
    const times = lightTimes(kind === 'repeat');
    const from = { eye: camera.position.clone(), aim: camLook.clone(), fov: camera.fov };
    cine = { kind, t: 0, times, from, lit: 0, rise: kind === 'repeat' ? 0.9 : 1.7, hold: kind === 'repeat' ? 0.4 : 1.0, done: false };
    cineT = 0;
  }
  const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
  function cineStep(dt) {
    const c = cine; c.t += dt;
    const lightStart = c.rise, lastLight = lightStart + c.times[c.times.length - 1];
    const backAt = c.kind === 'repeat' ? lastLight + 0.5 : lastLight + 6.6;
    // the camera rises over the Mount, then comes back to the chamber
    if (c.t < backAt) { const k = ease(c.t / c.rise); camera.position.lerpVectors(c.from.eye, AERIAL.eye, k); camLook.lerpVectors(c.from.aim, AERIAL.aim, k); camera.fov = c.from.fov + (40 - c.from.fov) * k; }
    else { const k = ease((c.t - backAt) / 1.6); const back = chamberView(); camera.position.lerpVectors(AERIAL.eye, back.eye, k); camLook.lerpVectors(AERIAL.aim, back.aim, k); camera.fov = 40 + (cam.fov - 40) * k; if (k >= 1 && !c.done) endPeak(); }
    camera.updateProjectionMatrix();
    // the lights, one by one, faster and faster; a rising note for each; from each a thin gold line to the slab
    while (c.lit < 13 && c.t >= lightStart + c.times[c.lit]) { const L = lights[c.lit]; L.t = 0; snd.note(c.lit); buzz(CAL.tick); c.lit++; }
    for (const L of lights) if (L.t >= 0) { L.t += dt; const k = Math.min(1, L.t / 0.25); L.s.material.opacity = k; L.s.scale.setScalar(22 + 34 * Math.max(0, 1 - L.t / 0.25)); L.line.material.opacity = 0.75 * k; }
    // the peak: the full-screen flash, the long buzz, 40 points, the title, then the one line (first time only)
    if (c.kind === 'first') {
      if (!c.flashed && c.t >= lastLight + 0.3) { c.flashed = 1; flashEl.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => flashEl.classList.remove('on'))); buzz(CAL.long); snd.peak(); bigEl.textContent = peakRes.title; ptsEl.textContent = '+' + peakRes.pts; bigEl.style.opacity = 1; ptsEl.style.opacity = 1; }
      if (!c.quoted && c.t >= lastLight + 2.9) { c.quoted = 1; bigEl.style.opacity = 0; ptsEl.style.opacity = 0; quoteEl.innerHTML = QUOTE; quoteEl.style.opacity = 1; }
      if (c.quoted && c.t >= backAt - 0.3) quoteEl.style.opacity = 0;
    }
  }
  function endPeak() {
    cine.done = true; mode = 'normal'; bow.reset(); bowP = 0; heroAct('idle', { fade: 0.6 });
    for (const L of lights) { L.fade = 1; }
    // the gold line to the door, and the dust east (§5)
    if (way) return;   // stage 2: the gold line itself carries on (way.js), no test card
    goldOn = true; routeGrow = 0;
    setTimeout(() => { if (!O.bot) endCard(); }, 4200);
  }
  let routeGrow = -1;
  function chamberView() { const f = camFwd(), tx = kid.x, tz = kid.z, ty = kidY() + cam.lookY; const R = cam.R * Math.cos(cam.ph); return { eye: new THREE.Vector3(tx - f.x * R, ty + cam.R * Math.sin(cam.ph), tz - f.z * R), aim: new THREE.Vector3(tx, ty, tz) }; }

  /* ───────── the robot hands (real in-game shots; &bot=see|knock|bow|all) ───────── */
  let botTouches = null; const BOT = { t: 0, step: 0, log: [] };
  function botStep(dt) {
    const kind = O.bot; BOT.t += dt;
    const go = (x, z, sp = 1) => { const dx = x - kid.x, dz = z - kid.z, d = Math.hypot(dx, dz); if (d < 0.25) return true; const v = Math.min(1, d / 1.5) * sp; botJoy = { fx: dx / d * v, fz: dz / d * v }; return false; };
    botJoy = null;
    if (kind === 'see' || kind === 'all') {
      if (BOT.step === 0) { if (BOT.t > 1.2 && go(SOD.stand.x + 0.4, SOD.stand.z + 0.6)) { BOT.step = 1; BOT.t = 0; } return; }
      if (BOT.step === 1) { // turn the camera toward the slab, as a finger would: a drag of a few px a frame until the rule snaps
        const s = see; if (!cam.seen) { camDrag(s.turn > 0 ? -3.2 : 3.2, s.inside ? (cam.ph < 0.55 ? 2 : 0) : 0); } else if (BOT.t > 2.6 || kind === 'see') { BOT.step = kind === 'see' ? 9 : 2; BOT.t = 0; } return; }
    }
    if (kind === 'knock' || (kind === 'all' && BOT.step >= 2)) {
      if (BOT.step < 2) BOT.step = 2;
      if (BOT.step === 2) { if (go(SOD.slab.x + 2.6, SOD.slab.z + 2.8)) { BOT.step = 3; BOT.t = 0; } return; }
      if (BOT.step === 3) { if (BOT.t > 0.6) { doKnock(tileOf(SOD.slab.x + 2, SOD.slab.z)); BOT.step = 4; BOT.t = 0; } return; }
      if (BOT.step === 4) { if (BOT.t > 1.0) { doKnock(tileOf(SOD.slab.x, SOD.slab.z)); BOT.step = 5; BOT.t = 0; } return; }
      if (BOT.step === 5) { if (BOT.t > 1.4) { doKnock(tileOf(SOD.slab.x, SOD.slab.z)); BOT.step = kind === 'knock' ? 9 : 6; BOT.t = 0; } return; }
    }
    if (kind === 'bow' || (kind === 'all' && BOT.step >= 6)) {
      if (BOT.step < 6) BOT.step = 6;
      if (BOT.step === 6) { if (BOT.t > 1.6 && go(SOD.slab.x + 0.6, SOD.slab.z + 1.2)) { BOT.step = 7; BOT.t = 0; } return; }
      if (BOT.step === 7) { if (BOT.t > 0.5) { botTouches = [{ id: 'bL', x: W() * 0.14, y: H() * 0.82 }, { id: 'bR', x: W() * 0.86, y: H() * 0.82 }]; BOT.step = 8; BOT.t = 0; } return; }
      if (BOT.step === 8) { if (mode === 'cine') botTouches = null; return; }
    }
  }
  let botJoy = null;
  /* stage 2's robot (&bot=way): follows the line as a child would, solves each jump by turning the camera, takes the torch, drags the
   * arch, climbs, waits the peak, turns the timeline to 1981 and walks in; then plays the 1981 chapter (&bot=81 starts there) */
  const B2 = { t: 0, phase: 'walk', t0: performance.now(), marks: {}, arcI: 0, c81: 0 };
  function mark(k) { if (!B2.marks[k]) { B2.marks[k] = +((performance.now() - B2.t0) / 1000).toFixed(1); BOT.log.push(k + '@' + B2.marks[k]); } }
  function botWay(dt) {
    B2.t += dt; botJoy = null; if (!way || BOT.log.includes('card')) return;
    const R = way.R, Wq = way.W, PS = BOOK.sod.pass;
    const go = (x, z, sp = 1) => { const dx = x - kid.x, dz = z - kid.z, d = Math.hypot(dx, dz); if (d < 0.3) return true; const v = Math.min(1, d / 1.2) * sp; botJoy = { fx: dx / d * v, fz: dz / d * v }; return false; };
    const turnCam = (h, ph) => { let d = h - cam.h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; camDrag(Math.max(-4, Math.min(4, -d / 0.0055)), Math.max(-3, Math.min(3, (ph - cam.ph) / 0.004))); };
    if (ch81) return bot81(dt);
    if (mode === 'cine') return;
    if (mode === 'zman' && B2.marks['81'] != null) return;   // (back from 1981: the robot only watches the end)
    if (mode === 'zman') { mark('zman'); if (way.W.station !== 1) { if (B2.t > 2.5) { way.setStation(1); B2.t = 0; } return; } if (B2.t > 2.0) { const d = way.door81Screen(); way.tap(d.x, d.y); } return; }
    if (mode === 'arc') { mark('arc'); const S = way.arcScreen(); if (!B2.drag) { B2.drag = { id: 'barc', x: S[0].x, y: S[0].y }; way.down(B2.drag); B2.arcI = 0; return; }
      B2.arcI = Math.min(64, B2.arcI + 1); B2.drag.x = S[B2.arcI].x; B2.drag.y = S[B2.arcI].y; way.move(B2.drag); if (B2.arcI >= 64) { way.up(B2.drag); B2.drag = null; } return; }
    if (mode !== 'normal') return;
    if (st.arcDone) { mark('climb'); go(PS.x1 + 3, PS.zc); return; }
    for (const n of [1, 2]) { const J = way.jumps[n]; if (st['jump' + n] || !J.grp.visible) continue; const sAt = n === 1 ? R.at[4] : R.at[7];
      if (Wq.s > sAt - 3 || Math.hypot(kid.x - J.stand.x, kid.z - J.stand.z) < 12) { mark('jump' + n + '-arrive'); if (go(J.stand.x, J.stand.z)) { turnCam(J.heading, 0.36); } return; } }
    if (Wq.s > R.at[8] - 1 && !Wq.torch) { mark('pass'); const T = way.PZ.torchAt; if (Math.hypot(kid.x - T.x, kid.z - T.z) > 2.5) { go(T.x + 0.5, T.z + 1.2); return; } way.takeTorch(); mark('torch'); return; }
    if (Wq.torch) { go(PS.x0 + 0.8, PS.zc, 0.6); return; }
    const tgt = pointAt(R, Math.min(Wq.lit - 0.5, Wq.s + 4)); go(tgt.x, tgt.z); turnCam(Math.atan2(tgt.x - kid.x, -(tgt.z - kid.z)), 0.36);
  }
  function bot81(dt) {
    const c = ch81, s8 = c.state(); B2.c81 += dt; if (!B2.marks['81']) mark('81');
    if (s8.mode === 'walk') {
      c.botWalk = 1; const k = c.kid, a = c.aim;
      // aim at the nearest discovery ahead (as a finger would), else straight ahead
      const D = [[5, 2, -2], [11, 2.5, 2], [17, 5, 0], [21.5, -0.25, 0], [38, 4.4, 0], [46, 5, 0], [57, 2.2, 0]].find((d, i) => d[0] > k.s - 1 && d[0] < k.s + 6 && !(i < 3 ? s8.found[i] : i === 3 ? s8.water : s8.found[i - 1]));
      if (D) { const yaw = -Math.atan2(D[2] - k.z, D[0] - k.s) * 0, want = Math.atan2(D[2] - k.z, D[0] - k.s) * 180 / Math.PI, pit = Math.atan2(D[1] - 1.35, Math.max(0.5, D[0] - k.s)) * 180 / Math.PI; a.yaw += (want - a.yaw) * Math.min(1, dt * 5); a.pitch += (pit - a.pitch) * Math.min(1, dt * 5); }
      if (k.s >= 54) { c.botWalk = 0; mark('wall'); c.knock(); }
    } else if (s8.mode === 'buckets') {
      c.botWalk = null; mark('buckets'); const ch = c.chain; if (!ch) { if (s8.obst) c.tapObst(); return; }
      c.botFill = ch.fill < 0.8 && !ch.waiting; if (ch.fill >= 0.78 && ch.hand.phase === 'open' && ch.telling <= 0) c.swipe(0.5);
      if (s8.obst) c.tapObst();
    } else c.botWalk = null;
  }

  /* ───────── the frame ───────── */
  const camLook = new THREE.Vector3();
  let see = seeOf(kid.x, kid.z, 0, -1), last = performance.now(), raf = 0, fpsN = 0, fpsT = 0, fps = 0, dustFreeze = 0, dustK = 1;
  /* the help dust of part 1 (§5: "אבק העזר", not a whisper, the gold seal stays): after 45 s in the chamber, within 20 amot of the
   * stand, not yet seen and the slab not known: a few gold motes rise over the stand's circle (as §9 does for the jumps) */
  const NH = 40, hp = new Float32Array(NH * 3), hl = new Float32Array(NH); for (let i = 0; i < NH; i++) hp[i * 3 + 1] = -999;
  const hgeo = new THREE.BufferGeometry(); hgeo.setAttribute('position', new THREE.BufferAttribute(hp, 3).setUsage(THREE.DynamicDrawUsage));
  const helpDust = new THREE.Points(hgeo, new THREE.PointsMaterial({ color: '#ffd76a', size: 0.26, map: dotTex, transparent: true, opacity: 0.9, depthWrite: false })); helpDust.frustumCulled = false; scene.add(helpDust);
  let helpT = 0;
  function helpStep(dt) {
    const near = Math.hypot(kid.x - SOD.stand.x, kid.z - SOD.stand.z) <= 20, done = cam.seen || isKnown(st) || st.bowed;
    if (done) helpT = 0; else if (near && mode === 'normal') helpT += dt;
    const on = !done && helpT >= (O.hint ? 2 : 45);
    for (let i = 0; i < NH; i++) {
      if (on && hl[i] <= 0 && Math.random() < dt * 4) { const a = Math.random() * Math.PI * 2, r = Math.random() * SOD.stand.r; hl[i] = 2 + Math.random(); hp[i * 3] = SOD.stand.x + Math.cos(a) * r; hp[i * 3 + 1] = FLOOR + 0.1; hp[i * 3 + 2] = SOD.stand.z + Math.sin(a) * r; }
      if (hl[i] > 0) { hl[i] -= dt; hp[i * 3 + 1] += 0.7 * dt; if (hl[i] <= 0) hp[i * 3 + 1] = -999; }
    }
    hgeo.attributes.position.needsUpdate = true;
  }
  {
    const v0 = chamberView(); camera.position.copy(v0.eye); camLook.copy(v0.aim);
  }

  /* ───────── stage 2: parts 4–6 (way.js in the Mount, ch81.js the 1981 chapter) ───────── */
  let popT = 0;
  const UI2 = {
    root: ui,
    big(title, pts) { if (title == null) { bigEl.style.opacity = 0; ptsEl.style.opacity = 0; return; } bigEl.textContent = title; ptsEl.textContent = pts ? '+' + pts : ''; bigEl.style.opacity = 1; ptsEl.style.opacity = pts ? 1 : 0; },
    quote(text) { if (text == null) { quoteEl.style.opacity = 0; return; } quoteEl.innerHTML = text; quoteEl.style.opacity = 1; },
    flash() { flashEl.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => flashEl.classList.remove('on'))); },
    pop(text) { ptsEl.textContent = text; ptsEl.style.opacity = 1; popT = 1.3; },
  };
  const MAKERS = ['banai-chason', 'naar-avoda', 'naar-zakan-avoda'];
  const makeWorker = useDmut ? (i) => { try { return createDmut(MAKERS[i % 3], { height: GOVA.adam, sun: false, blob: true }); } catch (e) { return null; } } : null;
  function enter81(link) {
    if (ch81) return;
    paused = true; cancelAnimationFrame(raf); for (const f of P.values()) if (f.role === 'joy') joyEl.style.display = 'none'; P.clear();
    UI2.quote(null); UI2.big(null); if (way) way.closeZman();
    ch81 = start81({ renderer, root: ui, st, snd, buzz, save: () => putSave(st), hero, O: { ...O, wallStart: link === 'wall' }, makeWorker,
      onDone: (r) => { ch81 = null; globalThis.__S81 = null; paused = false; last = performance.now(); raf = requestAnimationFrame(frame); way.today(() => finalCard(r)); } });
    globalThis.__S81 = ch81;
    if (O.bot === 'way' || O.bot === '81') { let lt = performance.now(); const tick = (n) => { if (!ch81) return; const d = Math.min(0.05, (n - lt) / 1000); lt = n; bot81(d); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  }
  /** the end (§11, §14): the collection card; "ביקרתי" is the player's own tick; 40 points once for the chapter (no fireworks) */
  function finalCard(r) {
    if (O.bot) { BOT.log.push('card'); }
    const first = !st.ch81Paid; if (first) { st.ch81Paid = true; owe(st, 40, 'ch81'); putSave(st); }
    showCard(`<h2>הולך בעקבות הפנס${first ? ' · +40' : ''}</h2>
<p style="margin:0 0 4px"><b>כרטיס לאוסף: הפתח במנהרות הכותל</b></p><p style="margin:0 0 6px;opacity:.85">אזור שער וורן · זיהוי משוער</p>
<p>כאן חיפשו. הארון לא נמצא. המסורת שבמשנה, מקום הגניזה, ודעות החכמים מחכים בבית המדרש.</p>
<label style="display:flex;gap:8px;align-items:center;font-size:16px;pointer-events:auto"><input type="checkbox" class="s-vis" ${st.visited ? 'checked' : ''} style="width:24px;height:24px"> ביקרתי</label>
<p style="font-size:13px;opacity:.7">(כרטיס בדיקה של אב-הטיפוס: במשחק הכרטיס נכנס לאוסף. ${r && r.skipped ? 'הפרק דולג.' : ''})</p>`,
      [['סגירה', () => hideCard()], ['שוב מההתחלה', () => restart('#sod=slab'), 's'], ['ישר לשער', () => restart('#sod=zman'), 's']]);
    const cb = card.querySelector('.s-vis'); cb.addEventListener('change', () => { st.visited = cb.checked; putSave(st); });
  }
  if (STAGE2) {
    way = createWay({ scene, camera, get camLook() { return camLook; }, kid, cam, st, snd, buzz, save: () => putSave(st), lights, hemi, sun, ui: UI2, colliders, W, H,
      getMode: () => mode, setMode: (m) => { mode = m; if (m !== 'normal') { kid.vx = kid.vz = 0; } }, heroAct, hero, O, camFwd, enter81: () => enter81() });
    { const PS = BOOK.sod.pass, top = PS.sill + PS.arch + 0.4; colliders.push({ r: [PS.x0, PS.wallN - 1, way.PZ.roofX, PS.wallS + 1], top: top + 0.6, y0: top - 0.01, camOnly: true }); }
    boxesFrom();
    linkStage2(L0.mode);
  }
  /** the stage-2 test links (§15.2 extended): line · jump1 · jump2 · pass · arc · zman · 1981 · buckets · wall */
  function linkStage2(m) {
    const R = way.R, know = () => { st.slabKnocks = CAL.knocksToKnow; st.bowed = true; if (st.lineSeg < 1) st.lineSeg = 1; };
    const putAt = (sAt, back = 0) => { const p = pointAt(R, sAt), q = pointAt(R, sAt + 1.5); kid.x = p.x; kid.z = p.z; kid.h = Math.atan2(q.x - p.x, -(q.z - p.z)); cam.h = kid.h; kid.y = groundK();
      way.W.s = way.W.lit = sAt; st.lineSeg = Math.max(st.lineSeg, segOf(R, sAt)); const nl = lightsOf(R, sAt); st.lineLights = nl; for (let k = 0; k < nl; k++) { lights[k].s.material.opacity = 0.95; lights[k].s.scale.setScalar(34); } };
    if (m === 'line') { know(); putAt(0.6); }
    else if (m === 'jump1') { know(); putAt(R.at[4] - 14); }
    else if (m === 'jump2') { know(); st.jump1 = true; putAt(R.at[7] - 16); }
    else if (m === 'pass') { know(); st.jump1 = st.jump2 = true; putAt(R.at[8] - 4); }
    else if (m === 'arc') { know(); st.jump1 = st.jump2 = true; putAt(R.at[9] - 1.6); way.takeTorch(); }
    else if (m === 'zman') { know(); st.jump1 = st.jump2 = true; st.arcDone = true; st.arcProgress = 1; st.wayPaid = true; putAt(R.at[9] - 1.6); way.W.lit = R.len; kid.x = KID_GATE.x; kid.z = KID_GATE.z; kid.h = cam.h = -Math.PI / 2; }
    else if (m === '1981' || m === 'buckets' || m === 'wall') { know(); st.jump1 = st.jump2 = true; st.arcDone = true; st.arcProgress = 1; st.wayPaid = true; putAt(R.at[9] - 1.6); way.W.lit = R.len;
      st.ch81 = m === 'buckets' ? 2 : m === 'wall' ? 3 : 0; if (m === 'wall') st.bucketLevel = 3; if (O.bot) setTimeout(() => enter81(m), 300); else afterStart = () => enter81(m); }
  }
  function frame(now) {
    if (paused) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    fpsN++; fpsT += dt; if (fpsT >= 1) { fps = fpsN / fpsT; fpsN = 0; fpsT = 0; }
    const t = now / 1000;
    if (O.bot === 'way' || O.bot === '81') botWay(dt); else if (O.bot) botStep(dt);
    if (paused) return;   // (the robot or a tap went into 1981 this frame)
    if (mode !== 'cine') bowStep(t);
    // walking (normal mode only): the left thumb's joystick, relative to the camera's look
    if (WALK.has(mode) && knockAnim <= 0) {
      let jx = 0, jy = 0;
      for (const f of P.values()) if (f.role === 'joy') { const v = joyVec(f); jx = v.x; jy = v.y; }
      if (keys.has('a')) jx -= 1; if (keys.has('d')) jx += 1; if (keys.has('w')) jy -= 1; if (keys.has('s')) jy += 1;
      const f = camFwd(), r = { x: -f.z, z: f.x };
      let mx = f.x * -jy + r.x * jx, mz = f.z * -jy + r.z * jx;
      if (botJoy) { mx = botJoy.fx; mz = botJoy.fz; }
      const m = Math.min(1, Math.hypot(mx, mz)), PSq = BOOK.sod.pass;
      // ⚑ review round 1 (both tools: the walk door → gate ≤ 90 s): on the open Mount after the bow the child runs 8.5 (was 7); the route itself stays BOOK's
      const onWay = way && st.bowed && !(kid.x > ch.x0 && kid.x < ch.x1 && kid.z > ch.z0 && kid.z < ch.z1) && !(kid.z > PSq.wallN && kid.z < PSq.wallS && kid.x <= PSq.x1), SPD = onWay ? 8.5 : 7;
      kid.vx = mx * SPD; kid.vz = mz * SPD;
      if (m > 0.05) kid.h = turnTo(kid.h, headingOf(mx, mz), dt * 9);
      move(dt);
    } else { kid.vx = kid.vz = 0; }
    if (knockAnim > 0) knockAnim -= dt;
    { const g = groundK(); kid.y += (g - kid.y) * Math.min(1, dt * 14); if (Math.abs(g - kid.y) > 3) kid.y = g; }
    hero.root.position.set(kid.x, kidY(), kid.z); hero.root.rotation.y = Math.PI - kid.h;
    if (hero.update) hero.update(dt);
    if (WALK.has(mode) && knockAnim <= 0) { const sp = Math.hypot(kid.vx, kid.vz); const want = sp > 5 ? 'run' : sp > 0.4 ? 'walk' : 'idle'; if (kid.act !== want && !(kid.act === 'pickup' && sp < 0.4)) heroAct(want, { speed: want === 'walk' ? Math.max(0.7, sp / 3.2) : 1 }); }

    // part 1: the see rule (§6) — the camera's look, the stand, the slab
    const f = camFwd();
    see = seeOf(kid.x, kid.z, f.x, f.z);
    if (mode === 'normal') {
      if (see.snap && !cam.seen && !cam.snap) cam.snap = { from: cam.h, to: cam.h + see.turn, t: 0 };
      if (cam.snap) { cam.snap.t += dt; const k = ease(cam.snap.t / CAL.snapT); cam.h = cam.snap.from + (cam.snap.to - cam.snap.from) * k; if (cam.snap.t >= CAL.snapT) { cam.snap = null; cam.seen = true; dustFreeze = 0.7; buzz(CAL.tick); BOT.log.push('seen'); } }
      if (cam.seen && (!see.inside || see.dev > 6)) cam.seen = false;
    }
    cam.a += ((mode === 'normal' ? see.a : 0) - cam.a) * Math.min(1, dt * 6);
    layFloor(cam.a);
    // stage 2 (way.js): the line, the jumps, the passage, the arch, the second peak, the timeline; it may hold the camera
    const co = way ? way.update(dt, now) : null;
    // the camera: behind the child; while seeing (and &focus≠0) the lens narrows a little and the look leans toward the slab
    if (co && co.hold) {
      if (co.ease) { camera.position.lerp(co.eye, Math.min(1, dt * co.ease)); camLook.lerp(co.aim, Math.min(1, dt * co.ease)); } else { camera.position.copy(co.eye); camLook.copy(co.aim); }
      camera.fov += (cam.fov * (1 - (co.zoom || 0)) - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix();
    } else if (mode !== 'cine') {
      const foc = O.focus ? cam.a : 0;
      const ty = kidY() + cam.lookY, Rk = cam.R;
      const want = new THREE.Vector3(kid.x - f.x * Rk * Math.cos(cam.ph), ty + Rk * Math.sin(cam.ph), kid.z - f.z * Rk * Math.cos(cam.ph));
      // never through a wall: pull in along the ray from the child's head
      const from = new THREE.Vector3(kid.x, ty, kid.z), dir = want.clone().sub(from), dl = dir.length(); dir.normalize(); ray.set(from, dir);
      let best = dl; for (const B of BOXES) { if (ray.intersectBox(B, hitP)) { const d = hitP.distanceTo(from); if (d < best) best = d; } }
      const eye = from.clone().addScaledVector(dir, Math.max(1.2, best - 0.35));
      if (mode === 'bow') eye.lerp(new THREE.Vector3(kid.x - f.x * 5.5, ty + 6.5, kid.z - f.z * 5.5), ease(bowP));
      if (co && co.blend) eye.lerp(co.eye, 0.6 * co.blend);
      camera.position.lerp(eye, Math.min(1, dt * 10));
      const aim = new THREE.Vector3(kid.x, ty, kid.z).lerp(new THREE.Vector3(SOD.slab.x, FLOOR, SOD.slab.z), 0.35 * foc);
      camLook.lerp(aim, Math.min(1, dt * 10));
      camera.fov += (cam.fov * (1 - 0.12 * foc) * (1 - (co && co.zoom || 0)) - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix();
    } else if (cine && !cine.done) cineStep(dt);
    camera.lookAt(camLook);

    // the bow: the world's sounds fade, the light dims (no loading ring)
    const dimK = mode === 'bow' ? ease(bowP) : 0;
    snd.level(1 - 0.75 * dimK); dimEl.style.opacity = (0.45 * dimK).toFixed(3); renderer.toneMappingExposure = EXPO * (1 - 0.25 * dimK);

    // the dust in the light: drifting; it stops for a moment when the seams align
    // warm/cold (inside the stand only, before the 15° window): the dust in the ray slows as the look nears the slab
    const warm = mode === 'normal' && see.inside && !cam.seen ? Math.max(0, Math.min(1, (35 - see.dev) / 20)) : 0;
    dustK += ((1 - 0.65 * warm) - dustK) * Math.min(1, dt * 3);
    const ddt = dt * dustK;
    helpStep(dt);
    // the two thumb marks (⚑ build 173 round 2): shown only by the known slab, no fill, no counter
    const showT = (mode === 'normal' && canBow(st, kid) && !st.bowed) || (mode === 'bow' && bowP < 0.25 && !st.bowed);
    thumbL.style.opacity = thumbR.style.opacity = showT ? (0.55 + 0.25 * Math.sin(now / 420)).toFixed(2) : '0';
    { let l = false, r2 = false; for (const fq of P.values()) { const z = zoneOf(fq.x, fq.y, W(), H()); if (z === 'L') l = true; if (z === 'R') r2 = true; } thumbL.classList.toggle('on', showT && l); thumbR.classList.toggle('on', showT && r2); }
    if (dustFreeze > 0) dustFreeze -= dt;
    else { for (let i = 0; i < ND; i++) { dp[i * 3] += dv[i * 3] * ddt; dp[i * 3 + 1] += dv[i * 3 + 1] * ddt; dp[i * 3 + 2] += dv[i * 3 + 2] * ddt;
      if (dp[i * 3 + 1] > FLOOR + 8 || dp[i * 3 + 1] < FLOOR + 0.3) dv[i * 3 + 1] *= -1; if (dp[i * 3] < D0 || dp[i * 3] > D1) dv[i * 3] *= -1; if (dp[i * 3 + 2] > DZ - 0.5 || dp[i * 3 + 2] < DZ - 14) dv[i * 3 + 2] *= -1; }
      dgeo.attributes.position.needsUpdate = true; }
    for (let i = 0; i < NS; i++) if (sl[i] > 0) { sl[i] -= dt; sp[i * 3] += sv[i * 3] * dt; sp[i * 3 + 1] += sv[i * 3 + 1] * dt; sp[i * 3 + 2] += sv[i * 3 + 2] * dt; sv[i * 3 + 1] *= 0.985; if (sl[i] <= 0) sp[i * 3 + 1] = -999; }
    sgeo.attributes.position.needsUpdate = true;
    // the seams' gold for a second when the slab becomes known
    if (glowT > 0) { glowT -= dt; if (glowPale) { goldM.opacity = 0.45 * Math.min(1, glowT * 5, (0.45 - glowT) * 12); seamG.scale.setScalar(1); } else { goldM.opacity = Math.min(1, glowT * 3, (CAL.glowT - glowT) * 8) * 0.9; const u = 1 - glowT / CAL.glowT; seamG.scale.setScalar(1 + 0.14 * Math.sin(Math.PI * Math.min(1, u * 2.5))); } } else { goldM.opacity = 0; seamG.scale.setScalar(1); }
    // after the peak: the lights fade back; the gold line grows to the door; gold dust floats east
    if (mode !== 'cine') for (const L of lights) if (L.fade) { L.s.material.opacity = Math.max(0, L.s.material.opacity - dt * 0.6); L.line.material.opacity = Math.max(0, L.line.material.opacity - dt * 0.5); }
    if (routeGrow >= 0) { routeGrow = Math.min(1, routeGrow + dt / 1.4); routeTube.geometry.setDrawRange(0, Math.floor(routeTube.geometry.index.count * routeGrow / 3) * 3); routeTube.material.opacity = 0.85; }
    if (goldOn) { for (let i = 0; i < NG; i++) { if (gl[i] <= 0 && Math.random() < dt * 3) { gl[i] = 3 + Math.random() * 2; gp[i * 3] = SOD.line[0].x + (Math.random() - 0.5); gp[i * 3 + 1] = FLOOR + 0.3 + Math.random() * 1.5; gp[i * 3 + 2] = SOD.line[0].z + (Math.random() - 0.5); }
      if (gl[i] > 0) { gl[i] -= dt; gp[i * 3] += 1.4 * dt; gp[i * 3 + 1] += Math.sin(now / 400 + i) * 0.2 * dt; gp[i * 3 + 2] += 0.9 * dt; if (gl[i] <= 0) gp[i * 3 + 1] = -999; } }
      ggeo.attributes.position.needsUpdate = true; }

    if (popT > 0) { popT -= dt; if (popT <= 0 && mode !== 'cine') ptsEl.style.opacity = 0; }
    if (dbgEl) dbgEl.textContent = `fps ${fps.toFixed(0)} · d ${see.d.toFixed(1)} · dev ${see.dev.toFixed(1)}° · a ${cam.a.toFixed(2)} · seen ${cam.seen ? 1 : 0} · knocks ${st.slabKnocks} · bow ${bow.phase} ${bowP.toFixed(2)} · ${mode}`;
    renderer.render(scene, camera);
  }
  function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * Math.min(1, k); }
  /** the child's walk: a circle of 0.6 amah against the walls (BOOK.s05.walls) and the station's things */
  function move(dt) {
    let nx = kid.x + kid.vx * dt, nz = kid.z + kid.vz * dt; const r = 0.6;
    for (const c of colliders) { if (c.camOnly) continue; const [x0, z0, x1, z1] = c.r, cx = Math.max(Math.min(x0, x1), Math.min(nx, Math.max(x0, x1))), cz = Math.max(Math.min(z0, z1), Math.min(nz, Math.max(z0, z1))), dx = nx - cx, dz = nz - cz, d = Math.hypot(dx, dz);
      if (d < r) { if (d < 1e-6) { nx = kid.x; nz = kid.z; } else { nx = cx + (dx / d) * r; nz = cz + (dz / d) * r; } } }
    for (const s of solids) { const dx = nx - s.c[0], dz = nz - s.c[1], d = Math.hypot(dx, dz); if (d < s.r + r && d > 1e-6) { nx = s.c[0] + (dx / d) * (s.r + r); nz = s.c[1] + (dz / d) * (s.r + r); } }
    if (STAGE2) { kid.x = Math.max(-342, Math.min(PLAT.X1 - 1, nx)); kid.z = Math.max(PLAT.Z0 + 1, Math.min(PLAT.Z1 - 1, nz)); }
    else { kid.x = Math.max(96, Math.min(140.4, nx)); kid.z = Math.max(ch.z0 + 0.7, Math.min(-6, nz)); }
  }

  const onResize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', onResize);
  function cleanup() {
    if (ch81) { try { ch81.stop(); } catch (e) { /* */ } ch81 = null; } paused = true;
    cancelAnimationFrame(raf); removeEventListener('resize', onResize); removeEventListener('keydown', kd); removeEventListener('keyup', ku);
    canvas.removeEventListener('pointerdown', onDown); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
    ui.remove();
  }
  function restart(h) { cleanup(); try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) { /* */ } api.inner = startSod({ renderer, canvas, root, onExit, hash: h }); globalThis.__S173 = api.inner; }
  function exit() { cleanup(); if (onExit) onExit(); else location.reload(); }
  raf = requestAnimationFrame(frame);
  const api = {
    get st() { return st; }, get kid() { return kid; }, get see() { return see; }, get cam() { return cam; }, get mode() { return mode; }, get bow() { return bow; }, get cine() { return cine; },
    get fps() { return fps; }, bot: BOT, hero, scene, camera, renderer, restart, exit, doKnock, tileOf,
    state: () => ({ mode, kid: { x: +kid.x.toFixed(2), z: +kid.z.toFixed(2) }, see: { d: +see.d.toFixed(2), dev: +see.dev.toFixed(2), a: +see.a.toFixed(2) }, seen: cam.seen, knocks: st.slabKnocks, bowed: st.bowed, lineSeg: st.lineSeg, bow: bow.phase, cine: cine ? { t: +cine.t.toFixed(2), lit: cine.lit, done: cine.done } : null, fps: +fps.toFixed(1), log: BOT.log.slice(), heroAct: hero.act, loaded: hero.loaded, y: +kid.y.toFixed(2), way: way ? way.state() : null, c81: ch81 ? ch81.state() : null }),
    get way() { return way; }, get ch81() { return ch81; }, enter81, camDrag, get P() { return P; }, enterNight, get candle() { return candleM; }, get real() { return REAL; },
  };
  globalThis.__S173 = api;
  return api;
}
