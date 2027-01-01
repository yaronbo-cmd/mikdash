/* ── build 138 ── h138/teivah3d.js — work 1 "האומן בתיבה" in the world (spec shlav-15-he.md, עבודה 1; ירון 28.11 "כן, להמשיך עכשיו": the
 * gray prototype's flat screen becomes the game's own camera). The camera is the craftsman's eye inside the box, 0.8 amah from the
 * gold (BOOK.s15.teivah.cam: fov 40, so the 0.35-amah opening fills 60% of the height and the wall's amah is K = 617 dp, exactly the
 * model's scale). What he sees, at the station's real place on the wall (BOOK.s15.walls + the level's lul + BOOK.s15.teivah.y):
 *   · the box's front board from inside, its square opening with a real depth of frame, the slot under it;
 *   · through the opening only the gold: a plain sheet over the whole wall and, at the station, the work patch whose reflections are
 *     broken while any lip stands and join into one quiet sheet when all is flat (a lip itself is NEVER drawn: the model's rule);
 *     creases (dark crescents) and scratches (dull patches) stay on it;
 *   · the rope's twist turns the box (the opening wanders over the wall); at the corner (level 3) the west wall's gold comes in from
 *     the right, and past 20° of turn the opening faces the room: one flat black (the room is never drawn: Wars 5.219);
 *   · between stations the box is lowered / raised along the wall (the gold slides through the opening) instead of a fade.
 * The flat canvas over it keeps only the hands' controls (handle, pole, shutter tab, rope) — teivah-view.js with opt.three.
 * Materials are unlit (MeshBasic, toneMapped false): the box is dark and closed, the light is painted in, as on the prototype. */
import { BOOK } from '../world/grid.js';
import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ── (object 105)
import { boxLamp, boxWood } from '../olam/tnu-teivah.js';
import * as T from './teivah-model.js';

const B = BOOK.s15, TV = T.TV, DEG = Math.PI / 180;
const LUL = { north: B.aliyah.lul[1], west: B.aliyah.lul[2], south: B.aliyah.lul[3] };
const PANEL = 0.9, TEX = 512;

function woodTex(THREE) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5A3F24'); gr.addColorStop(1, '#22160B'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 2, 256); }
  let s = 11; for (let i = 0; i < 260; i++) { s = (s * 16807) % 2147483647; const x = s % 256; s = (s * 16807) % 2147483647; const y = s % 256; g.fillStyle = `rgba(${i % 2 ? '255,220,170' : '0,0,0'},.05)`; g.fillRect(x, y, 1 + (i % 3), 14 + (i % 17)); }
  const t = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function bands(k) { const out = []; for (let i = 0; i < 9; i++) { const pieces = []; for (let j = 0; j < 4; j++) pieces.push(((i * 7 + j * 13 + k * 5) % 11 - 5) / 5); out.push({ y: -0.24 + i * 0.06, w: 0.012 + ((i * 3) % 4) * 0.004, pieces }); } return out; }

export function teivah3D(X, lv) {
  const THREE = X.THREE, root = new THREE.Group(); root.name = 'h138-teivah3d'; X.props.root.add(root);
  const basic = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
  const wood = OR ? boxWood(THREE) : woodTex(THREE);
  const M = {
    board: basic({ map: wood, side: THREE.DoubleSide }), frame: basic({ color: '#2A1A0C' }), slot: basic({ color: '#0E0804' }),
    black: basic({ color: '#000000', side: THREE.DoubleSide }), sheet: basic({ color: '#B98A2C', side: THREE.DoubleSide }),
    side: basic({ color: '#8C6620', side: THREE.DoubleSide }), tip: basic({ color: '#D9C09A' }), rod: basic({ color: '#4A3420', transparent: true, opacity: 0.55 }), shut: basic({ color: '#5B3F22', side: THREE.DoubleSide }),
  };
  // (the frame's OutputPass tone-maps everything and the Heichal's eye adapts — exposure 0.76: the painted colours get a gain to read as
  // on the prototype; measured in the game, 28.11)
  const gain = (m, k) => { m.color.multiplyScalar(k); return m; };
  gain(M.board, 1.8); gain(M.frame, 1.5); gain(M.slot, 1); gain(M.sheet, 1.2); gain(M.side, 1.2); gain(M.tip, 1.35); gain(M.rod, 1.6); gain(M.shut, 1.6);
  // ── the wall's frame at a station: wall x (right as he faces it), y up, d out into the room
  const P = T.LEVELS[lv] || T.LEVELS[1], W = B.walls[P.wall], n3 = [W.normal[0], 0, W.normal[1]], r3 = [W.normal[1], 0, -W.normal[0]];
  const ys = B.teivah.y[lv] || B.teivah.y[1], N = P.stations.length;
  function base(k) {
    const st = P.stations[k], L = LUL[P.wall];
    let a = W.axis === 'x' ? L.x : L.z; const rA = W.axis === 'x' ? r3[0] : r3[2];
    if (st.corner) { const end = rA > 0 ? W.a1 : W.a0; a = end - rA * TV.REACH; } else a += rA * (k - (N - 1) / 2) * 0.9;
    return W.axis === 'x' ? [a, ys[k], W.face] : [W.face, ys[k], a];
  }
  const at = (o, x, y, d = 0) => [o[0] + r3[0] * x + n3[0] * d, o[1] + y, o[2] + r3[2] * x + n3[2] * d];
  const V = (p) => new THREE.Vector3(p[0], p[1], p[2]);
  // the plain gold over the whole wall (a little behind the work patch)
  { const len = W.a1 - W.a0, m = new THREE.Mesh(new THREE.PlaneGeometry(len, 40), M.sheet); const c = W.axis === 'x' ? [(W.a0 + W.a1) / 2, 42, W.face] : [W.face, 42, (W.a0 + W.a1) / 2]; m.position.set(c[0] + n3[0] * 0.0008, c[1], c[2] + n3[2] * 0.0008); m.lookAt(c[0] + n3[0], c[1], c[2] + n3[2]); root.add(m); }
  // the work patch: a canvas of gold with its reflections and marks
  const cv = document.createElement('canvas'); cv.width = TEX; cv.height = TEX; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const patchMat = gain(basic({ map: tex }), 1.2), patch = new THREE.Mesh(new THREE.PlaneGeometry(PANEL, PANEL), patchMat); root.add(patch);
  const corner = new THREE.Mesh(new THREE.PlaneGeometry(0.5, PANEL), M.side); corner.visible = false; root.add(corner);
  // the box, from inside (its own frame: +Z toward the wall)
  const box = new THREE.Group(); root.add(box);
  // (the board is drawn nearer the eye than the wall — at 0.55 of the 0.78 — and scaled with it, the same angle: a twisted box never
  // pushes its edge behind the gold)
  const front = new THREE.Group(); front.scale.setScalar(0.55 / 0.78); box.add(front);
  const OP = TV.PATCH / 2, BZ = TV.DIST - 0.02;
  const plank = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.board); m.position.set(x, y, BZ); front.add(m); };
  plank(1.1 - OP, 1.6, -(OP + 1.1) / 2, -0.1); plank(1.1 - OP, 1.6, (OP + 1.1) / 2, -0.1);   // (wide: the board fills the eye at any twist)
  plank(OP * 2, 0.7 - OP, 0, (OP + 0.7) / 2); plank(OP * 2, 0.9 - OP, 0, -(OP + 0.9) / 2);
  const edge = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), M.frame); m.position.set(x, y, BZ + 0.025); front.add(m); };
  edge(OP * 2 + 0.03, 0.015, 0, OP + 0.0075); edge(OP * 2 + 0.03, 0.015, 0, -OP - 0.0075); edge(0.015, OP * 2, -OP - 0.0075, 0); edge(0.015, OP * 2, OP + 0.0075, 0);
  { const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.01), M.slot); s.position.set(0, -OP - 0.07, BZ - 0.006); front.add(s); }
  const ner = OR ? boxLamp(THREE, front, [-OP - 0.17, -OP + 0.07, BZ - 0.03]) : null;
  if (OR) for (const [w, h, x, y, c] of [[OP * 2, 0.045, 0, OP + 0.0225, '#6E4A28'], [OP * 2, 0.045, 0, -OP - 0.0225, '#C08A4E'], [0.045, OP * 2 + 0.09, -OP - 0.0225, 0, '#B07C42'], [0.045, OP * 2 + 0.09, OP + 0.0225, 0, '#7E5630']]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), basic({ map: wood, color: c })); m.material.color.multiplyScalar(2.1); m.position.set(x, y, BZ - 0.008); front.add(m); }   // (the opening's frame of thick timber)
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), M.black); back.position.set(0, 0, 6); box.add(back);   // the room: one flat black
  const shut = new THREE.Mesh(new THREE.PlaneGeometry(1, OP * 2), M.shut); shut.position.set(0, 0, BZ + 0.052); shut.visible = false; front.add(shut);
  const tipM = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.023, 0.02), M.tip); root.add(tipM);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 1, 6), M.rod); root.add(rod);
  // ── the camera
  const cam = X.camera, fov0 = cam.fov, far0 = cam.far;   // (the game's near plane is 4 and OrbitControls keeps 35 amot: the shared hold closeCam lets both go, and inside the box the near plane is 0.05)
  const hold = (on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(on, 'h138-teivah'); } catch (e) { /* */ } };
  hold(true); const near1 = cam.near; try { globalThis.__H138_EYE = true; } catch (e) { /* */ }   // (sanctuary.js keeps the camera out of the Holy of Holies otherwise)
  const C = { k: -1, moveT: 0, br: -1, sheen: -1, marks: '', B: bands(0) };
  function paint(S, br, sheen) {
    const w2t = (x, y) => [(x / PANEL + 0.5) * TEX, (0.5 - y / PANEL) * TEX], px = TEX / PANEL;
    const gr = g.createLinearGradient(0, 0, TEX, TEX); gr.addColorStop(0, '#B8892A'); gr.addColorStop(0.5, '#E2B54A'); gr.addColorStop(1, '#A87A22'); g.fillStyle = gr; g.fillRect(0, 0, TEX, TEX);
    for (const b of C.B) for (let j = 0; j < 4; j++) {
      const off = b.pieces[j] * 0.03 * br, x0 = -0.3 + j * 0.15, x1 = x0 + 0.15, a = w2t(x0, b.y + off + x0 * 0.4), c = w2t(x1, b.y + off + x1 * 0.4);
      g.strokeStyle = `rgba(255,244,200,${0.18 + 0.12 * (1 - br) + sheen * 0.3})`; g.lineWidth = b.w * px; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke();
    }
    if (sheen > 0) { g.fillStyle = `rgba(255,240,190,${0.25 * Math.sin(Math.PI * Math.min(1, sheen))})`; g.fillRect(0, 0, TEX, TEX); }
    // level 1: the raised line itself, a lit ridge with its shadow, as high as it still stands (from level 2 it is only felt)
    if (S.lv === 1 && S.st) for (const l of S.st.lips) {
      if (l.fixed) continue; const h = Math.max(...l.s.map((q) => q.h)), w = (0.006 + 0.02 * h) * px;
      for (const [o, c, k] of [[0.55, `rgba(70,38,4,${0.25 + 0.5 * h})`, 1.1], [-0.3, `rgba(255,250,220,${0.35 + 0.6 * h})`, 0.7], [0, `rgba(214,160,52,${0.5 + 0.4 * h})`, 0.6]]) {
        g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); l.s.forEach((q, i) => { const p = w2t(q.x, q.y); if (i) g.lineTo(p[0], p[1] + o * w); else g.moveTo(p[0], p[1] + o * w); }); g.stroke();
      }
      g.lineCap = 'butt';
    }
    for (const c of S.creases) if (c.k === S.k) { const p = w2t(c.x, c.y); g.strokeStyle = 'rgba(70,40,5,.85)'; g.lineWidth = 0.005 * px; g.beginPath(); g.arc(p[0], p[1], 0.015 * px, 0.3, 2.6); g.stroke(); }
    for (const c of S.scratches) if (c.k === S.k) { const p = w2t(c.x, c.y); g.fillStyle = 'rgba(120,100,70,.5)'; g.beginPath(); g.ellipse(p[0], p[1], 0.023 * px, 0.01 * px, -0.4, 0, 7); g.fill(); }
    for (const [key, n] of Object.entries(S.rub)) if (n >= TV.RUB) { const [cx, cy] = key.split(',').map(Number); const p = w2t(cx * TV.CELL, cy * TV.CELL); g.fillStyle = 'rgba(150,130,90,.22)'; g.beginPath(); g.arc(p[0], p[1], 0.02 * px, 0, 7); g.fill(); }
    tex.needsUpdate = true;
  }
  function place(k) {
    const o = base(k), c = at(o, 0, 0, 0.0015); patch.position.set(c[0], c[1], c[2]); patch.lookAt(c[0] + n3[0], c[1], c[2] + n3[2]);
    if (P.stations[k].corner) {   // the west wall's gold from the corner (wall x = REACH) out into the room
      const q = at(o, TV.REACH - 0.0015, 0, 0.25); corner.position.set(q[0], q[1], q[2]); corner.lookAt(q[0] - r3[0], q[1], q[2] - r3[2]);
    }
    C.B = bands(k);
  }
  function eyeOf(S, k) {
    const o = base(k), eye = at(o, 0, 0, TV.DIST), yaw = (S.theta + S.turn) * DEG;
    const f = [-n3[0] * Math.cos(yaw) + r3[0] * Math.sin(yaw), 0, -n3[2] * Math.cos(yaw) + r3[2] * Math.sin(yaw)];
    return { eye, aim: [eye[0] + f[0] * TV.DIST, eye[1], eye[2] + f[2] * TV.DIST], f };
  }
  // ── the box rides the camera AS IT IS DRAWN (the game moves the camera after the acts' update, and eases it between stations): the
  // scene's onBeforeRender, chained, sets the box and the tool's rod from the render's own camera
  const scene = X.scene, prevBR = scene.onBeforeRender;
  const up = new THREE.Vector3(0, 1, 0), from = new THREE.Vector3(), dir = new THREE.Vector3();
  function ride(renderer, sc, camera) {
    try {
      if (camera && camera.isPerspectiveCamera) {
        camera.getWorldPosition(box.position); camera.getWorldDirection(dir); dir.y = 0; if (dir.lengthSq() > 1e-8) { dir.normalize(); box.lookAt(box.position.x + dir.x, box.position.y, box.position.z + dir.z); }
        box.updateMatrixWorld(true);
        if (rod.visible) { const tp = tipM.position; from.set((C.tipX || 0) * 0.4, -OP - 0.06, BZ - 0.01); front.updateMatrixWorld(true); front.localToWorld(from); const len = Math.max(0.01, from.distanceTo(tp)); rod.position.copy(from).add(tp).multiplyScalar(0.5); rod.scale.set(1, len, 1); rod.quaternion.setFromUnitVectors(up, dir.copy(tp).sub(from).normalize()); rod.updateMatrixWorld(true); }
      }
    } catch (e) { /* */ }
    if (typeof prevBR === 'function') prevBR.call(sc, renderer, sc, camera);
  }
  scene.onBeforeRender = ride;
  const pv = new THREE.Vector3();
  return {
    /** the opening as it is on the screen now (px): its centre and px per amah on the wall */
    lay(S) {
      cam.updateMatrixWorld(); const o = base(S.k), vc = T.viewC(S), px = (x, y) => { const p = at(o, vc.x + x, y, 0); pv.set(p[0], p[1], p[2]).project(cam); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
      const a = px(0, 0), b = px(0.1, 0); return { x: a[0], y: a[1], k: Math.hypot(b[0] - a[0], b[1] - a[1]) * 10 };
    },
    frame(S, info = {}) {
      if (!S || !S.st) return;
      const br = info.br != null ? info.br : 1, sheen = info.sheen || 0, dt = info.dt || 1 / 60;
      if (cam.fov !== B.teivah.cam.fov || cam.near !== 0.05) { cam.fov = B.teivah.cam.fov; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix(); }
      if (S.k !== C.k) { const first = C.k < 0; C.from = C.last || null; C.k = S.k; place(S.k); const E = eyeOf(S, S.k); X.shot(E.eye, E.aim, first ? 0.01 : 1.8); C.moveT = first ? 0.05 : 1.85; }
      const key = S.creases.length + ':' + S.scratches.length + ':' + Object.values(S.rub).filter((n) => n >= TV.RUB).length + (S.lv === 1 ? ':' + S.k + ':' + S.st.lips.map((l) => Math.max(...l.s.map((q) => q.h)).toFixed(2)).join() : '');
      if (Math.abs(br - C.br) > 0.02 || Math.abs(sheen - C.sheen) > 0.04 || key !== C.marks) { C.br = br; C.sheen = sheen; C.marks = key; paint(S, br, sheen); }
      const E = eyeOf(S, S.k);
      if (C.moveT > 0) C.moveT -= dt; else X.track(E.eye, E.aim, 14, 0.2);
      // the box rides with the camera (its opening always before the eye, level: the rope hangs it upright)
      const faces = T.facesRoom(S) && S.shutter < 0.5;
      patch.visible = !faces; corner.visible = !faces && !!S.st.corner;
      shut.visible = lv === 3 && S.shutter > 0.02; if (shut.visible) { const w = OP * 2 * S.shutter; shut.scale.x = w; shut.position.x = -OP + w / 2; }
      const vc = T.viewC(S), o = base(S.k), show = !T.blind(S) && C.moveT <= 0;
      tipM.visible = rod.visible = show;
      if (show) {
        const tp = V(at(o, vc.x + S.tip.x, vc.y + S.tip.y, 0.012)); tipM.position.copy(tp); tipM.lookAt(tp.x + n3[0], tp.y, tp.z + n3[2]);
        C.tipX = S.tip.x;
      }
    },
    get moving() { return C.moveT > 0; },
    dispose() {
      try { if (scene.onBeforeRender === ride) scene.onBeforeRender = prevBR || function () {}; } catch (e) { /* */ }
      try { X.props.root.remove(root); } catch (e) { /* */ }
      try { X.shot([-120, 34, 8], [-138.5, 30, 0], 0.01); } catch (e) { /* (out of the box: the Heichal's west end, as the parochot's look) */ }
      root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      for (const m of Object.values(M)) m.dispose(); patchMat.dispose(); tex.dispose(); wood.dispose();
      try { cam.near = near1; cam.fov = fov0; cam.far = far0; hold(false); cam.updateProjectionMatrix(); globalThis.__H138_EYE = false; } catch (e) { /* */ }
    },
  };
}
