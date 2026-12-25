/* ── build 138 ── h138/parochot3d.js — work 2 "להשתיק שתי פרוכות" in the world (spec shlav-15-he.md, עבודה 2; ירון 28.11 "כן, להמשיך
 * עכשיו": the gray prototype's section becomes the game's camera on the real place). From the Heichal's west end, 19.3 amot from the
 * outer and 35° over it, the whole amah traksin's length (z −10 … +10, BOOK.s15.parochet) spans the screen at the model's own scale
 * (25.6 dp an amah, so the section's ZX / XZ hold on the outer's top line). It is drawn as a CUT (an architect's section, illustration):
 * the two parochot stand cut at 8 and 12 amot over the floor so the inner shows over the outer — the outer's face toward us, the
 * inner's face over it, and beyond it the void (one flat black, never drawn: Wars 5.219).
 *   · each cloth is a real sheet, its section u(z) from the model (the outer bulges toward the Heichal, the inner toward the void), its
 *     folds shaded by the slope; the four colours (Yoma 72b: תכלת, ארגמן, תולעת שני, שש) in stripes (their order is illustration);
 *   · the fold is the cloth's end strip doubled back over its own face, its corner where the finger is; the hook (קרס) is a gold clasp
 *     on the cloth's own face where the full fold must be released ("פרופה": pinned back onto itself; the place is illustration);
 *   · in the narrow box's phase the box hangs from its rope over the amah's north end (BOOK.s15.teivahAmah).
 * The world's own parochot (world.js; the sanctuary's) are hidden while the act runs and come back at its end.
 * The flat canvas over it keeps the hands' rings, the palm, the light seams and the words — parochot-view.js with opt.three. */
import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ── (wider bands and soft folds: seventy even stripes read as a barcode)
import { BOOK } from '../world/grid.js';
import { hangingBox } from '../olam/tnu-teivah.js';
import * as P from './parochot-model.js';
import { SH15 } from './world.js';

const B = BOOK.s15, PO = B.parochet.outer, PI = B.parochet.inner, FL = PO.y0;
const YO = FL + 8, YI = FL + 12, AMP = 3, NZ = 160;
const COLS = ['#26346A', '#4E2752', '#74222A', '#A9A291'];
export const C3 = Object.freeze({ D: 19.3, TILT: 35, AIM: [PO.x, YO - 1, 0] });

function stripes(THREE) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const g = cv.getContext('2d');
  const n = Math.round(NZ / 3); for (let i = 0; i < n; i++) { g.fillStyle = COLS[i % 4]; g.fillRect(Math.floor(i * 512 / n), 0, Math.ceil(512 / n) + 1, 64); }
  let s = 5; for (let i = 0; i < 900; i++) { s = (s * 16807) % 2147483647; const x = s % 512; s = (s * 16807) % 2147483647; const y = s % 64; g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(x, y, 1, 3 + (i % 5)); }
  const t = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function parochot3D(X, lv) {
  const THREE = X.THREE, root = new THREE.Group(); root.name = 'h138-parochot3d'; X.props.root.add(root);
  const basic = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
  const gain = (m, k) => { m.color.multiplyScalar(k); return m; };   // (the frame's OutputPass tone-maps; the Heichal's eye adapts: measured, 28.11)
  // ── hide the world's own parochot while the act runs (and borrow the sanctuary's woven twill: the same cloth as the world's)
  const hidden = [];
  try { SH15.hideCloth = true; SH15.key = ''; X.scene.traverse((o) => { if (o.name === 'parochot' && o.visible) { o.visible = false; hidden.push(o); } }); } catch (e) { /* */ }
  let weave = null; try { const mp = hidden[0] && hidden[0].material && hidden[0].material.map; if (mp && mp.image) weave = mp; } catch (e) { weave = null; }
  const texOf = (h) => { if (!weave) return stripes(THREE); const t = weave.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; const w10 = OR ? 5 : 2; t.repeat.set((PO.z1 - PO.z0) / w10, h / w10); t.anisotropy = 8; t.needsUpdate = true; return t; };
  const texO = texOf(YO - FL), texI = texOf(YI - FL), tex = texO;
  const M = {
    cloth: gain(basic({ map: texO, vertexColors: true, side: THREE.DoubleSide }), weave ? 1.45 : 1.6),
    clothI: gain(basic({ map: texI, vertexColors: true, side: THREE.DoubleSide }), weave ? 1.45 : 1.6),
    back: gain(basic({ color: '#8A7658', side: THREE.DoubleSide }), 1.35),   // (the cloth's back, doubled over: the twill's dull side) ── tzevet-5: a line break (R16) ──
        cut: gain(basic({ color: '#2A1C10' }), 1),
    gold: gain(basic({ color: '#E8C04A' }), 1.3), wood: gain(basic({ map: null, color: '#6B4A2A' }), 1.6), rope: gain(basic({ color: '#B79A6A' }), 1.3),
  };
  // ── the two cloths: a sheet in the plane x = const (normal +x), z −10 … +10 along, from the floor to the cut
  function sheet(x0, y1, mat) {
    const g = new THREE.PlaneGeometry(PO.z1 - PO.z0, y1 - FL, NZ, 16); g.rotateY(Math.PI / 2); g.translate(x0, (FL + y1) / 2, (PO.z0 + PO.z1) / 2);
    const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; root.add(m); return { m, g, x0, y1 };
  }
  const outer = sheet(PO.x, YO, M.cloth), inner = sheet(PI.x, YI, M.clothI);
  // the cut's dark edge along each top (the section line)
  const hem = (s) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NZ + 1) * 3), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#1A1008', toneMapped: false, fog: false })); l.frustumCulled = false; root.add(l); return l; };
  const hemO = hem(outer), hemI = hem(inner);
  function shape(s, sgn, hemL, S, amp = AMP) {
    const pos = s.g.attributes.position, col = s.g.attributes.color, n = pos.count, hp = hemL.geometry.attributes.position;
    for (let i = 0; i < n; i++) {
      const z = pos.getZ(i), u = P.uAt(S, z), du = (P.uAt(S, z + 0.12) - P.uAt(S, z - 0.12)) / 0.24;
      pos.setX(i, s.x0 + sgn * u * amp);
      const sh = Math.max(-0.6, Math.min(0.5, -du * sgn * 1.4)), top = pos.getY(i) > s.y1 - 0.01 ? 0.45 : 1, k = (1 + sh) * top * (OR ? 1 + 0.17 * Math.sin(z * 2.3 + 1.7 * Math.sin(z * 0.61)) + 0.07 * Math.sin(z * 5.1 + pos.getY(i) * 0.12) : 1);   // (the cut's edge reads dark)
      col.setXYZ(i, k, k, k);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
    for (let i = 0; i <= NZ; i++) { const z = PO.z0 + (PO.z1 - PO.z0) * i / NZ; hp.setXYZ(i, s.x0 + sgn * P.uAt(S, z) * amp, s.y1 + 0.02, z); }
    hp.needsUpdate = true;
  }
  // ── the folds (the end strip doubled back over the face) and the clasps
  function flapMesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, M.back); m.frustumCulled = false; m.visible = false; root.add(m); return m; }
  const flap = { S: flapMesh(), N: flapMesh() };
  function clasp() { const gr = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 14), M.gold); r.rotation.y = Math.PI / 2; gr.add(r); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.08), M.gold); bar.position.y = -0.5; gr.add(bar); root.add(gr); return gr; }
  const hook = { S: clasp(), N: clasp() };
  // ── the narrow box over the amah's north end (its phase)
  const TA = B.teivahAmah, boxG = new THREE.Group(); root.add(boxG); boxG.visible = false;
  if (OR) hangingBox(THREE, boxG, TA.w, TA.h);
  else { const b = new THREE.Mesh(new THREE.BoxGeometry(TA.w, TA.h, TA.w), M.wood); b.position.y = TA.h / 2; boxG.add(b);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 40, 5), M.rope); rope.position.y = TA.h + 20; boxG.add(rope); }
  // ── the camera: fixed for the whole act
  const cam = X.camera, fov0 = cam.fov, T0 = C3.TILT * Math.PI / 180, A = C3.AIM;
  const eye = [A[0] + C3.D * Math.cos(T0), A[1] + C3.D * Math.sin(T0), A[2]];
  const hold = (on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(on, 'h138-parochot'); } catch (e) { /* */ } };
  hold(true); X.shot(eye, A, 0.01);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  // a dp point of the act's screen on the cloth plane x = xp
  function onPlane(SC, dp, xp) {
    try {
      const px = SC.toPx(dp.x, dp.y); ndc.set((px.x / innerWidth) * 2 - 1, -(px.y / innerHeight) * 2 + 1); cam.updateMatrixWorld(); ray.setFromCamera(ndc, cam);
      const o = ray.ray.origin, d = ray.ray.direction; if (Math.abs(d.x) < 1e-6) return null; const t = (xp - o.x) / d.x; hit.copy(o).addScaledVector(d, t); return [hit.x, hit.y, hit.z];
    } catch (e) { return null; }
  }
  const toDpOf = (SC, p) => { try { const q = X.scr(p[0], p[1], p[2]); return SC.toDp(q.x, q.y); } catch (e) { return null; } };
  return {
    /** the section's layout on this screen, from the camera: the rest points of the two edges, the tops, ZX / XZ along the outer's top */
    layout(SC) {
      cam.updateMatrixWorld();
      const a = toDpOf(SC, [PO.x, YO, 10]), b = toDpOf(SC, [PO.x, YO, -10]), ia = toDpOf(SC, [PI.x, YI, -9.7]);
      if (!a || !b || !ia) return null;
      const k = (b.x - a.x) / -20, ZX = (z) => a.x + (z - 10) * k, XZ = (x) => 10 + (x - a.x) / k;
      return { ZX, XZ, OUT_Y: (a.y + b.y) / 2, IN_Y: ia.y, REST: { S: { x: ZX(9.7), y: (a.y + b.y) / 2 + 54 }, N: { x: ZX(-9.7), y: ia.y } } };
    },
    frame(S, info) {
      if (!S) return;
      if (cam.fov !== fov0) { /* (the act keeps the game's lens) */ }
      shape(outer, 1, hemO, S); shape(inner, -1, hemI, S, 0.9);   // (the inner bulges toward the void only 0.9 × u: it never enters the black block behind it)
      const SC = info.SC;
      for (const e of ['S', 'N']) {
        const d = S.edges[e], s = e === 'S' ? outer : inner, sgn = 1, xf = s.x0 + 0.06,   // (both folds lie on the face toward the Heichal)
        zEnd = e === 'S' ? PO.z1 : PO.z0;
        const hp = onPlane(SC, info.HOOK[e], xf + sgn * 0.02);
        hook[e].visible = !!hp; if (hp) hook[e].position.set(hp[0], hp[1], hp[2]);
        { const on = S.readyOn && (S.phase === 'heichal' ? 'S' : 'N') === e; const sc = on ? 1.6 + 0.2 * Math.sin(performance.now() / 90) : 1; hook[e].scale.set(sc, sc, sc); }   // (ready: the open clasp grows and beats)
        const show = d.fold > 0.01 || d.hooked; flap[e].visible = show;
        if (show) {
          const gp = onPlane(SC, d.hooked ? info.HOOK[e] : info.grip(e), xf);
          if (gp) {
            const p = flap[e].geometry.attributes.position, top = Math.min(s.y1, gp[1] + 0.6), z = gp[2];
            p.setXYZ(0, xf, FL, zEnd); p.setXYZ(1, xf, s.y1, zEnd); p.setXYZ(2, xf, top, z); p.setXYZ(3, xf, FL, z); p.needsUpdate = true; flap[e].geometry.computeBoundingSphere();
          }
        }
      }
      const inBox = S.phase === 'teivah' || (S.moving && S.moving < 3);
      boxG.visible = !!inBox; if (inBox) { const y = S.moving ? YO + 0.4 + S.moving * 2.5 : YO + 0.4; boxG.position.set(TA.x, y, PO.z0 + 0.7); }
    },
    dispose() {
      try { X.props.root.remove(root); } catch (e) { /* */ }
      root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isLine && o.material) o.material.dispose(); });
      for (const m of Object.values(M)) m.dispose(); texO.dispose(); texI.dispose();
      for (const o of hidden) o.visible = true;
      try { SH15.hideCloth = false; SH15.key = ''; } catch (e) { /* */ }
      hold(false);
    },
  };
}
