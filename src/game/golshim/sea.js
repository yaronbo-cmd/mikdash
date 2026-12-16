/* ── g170 (build 170) ── golshim/sea.js — the water mesh (spec §10.2): ONE grid of 64 × 96 vertices that moves with the player,
 * 96 amot across (x) by 144 deep (z), a vertex every 1.5 amah; every vertex is the model's own height function seaH() (the same
 * numbers the raftlet surfs). Foam by vertex colour from height and slope; the gold strip drawn as bright foam exactly on the
 * face range the model enters. Low-poly flat shading, no reflections, no transparency, no shadows on the water; horizon fog.
 * `dz` = 1 makes it 64 × 144 if the steep face looks smeared (spec rule: ≥ 8 vertices along the steepest face). ── /g170 ── */
import * as THREE from 'three';
import { seaH, goldOf } from './model.js';
const waveLife = (w, t) => Math.min(1, Math.max(0, t - w.born)) * (w.dieAt != null ? Math.max(0, 1 - (t - w.dieAt)) : 1);

const DEEP = new THREE.Color('#174f73'), MID = new THREE.Color('#2a7aa3'), LIT = new THREE.Color('#57c0cf'), FOAM = new THREE.Color('#f7fdff'), GOLD = new THREE.Color('#ffb21a'), GOLD2 = new THREE.Color('#fff09a'), SAND = new THREE.Color('#d9c08b'), WALL = new THREE.Color('#0c3550'), EDGE = new THREE.Color('#d0601a');

export function createSea({ nx = 64, nz = 96, dx = 1.5, dz = 1.5, behind = 30 } = {}) {
  const N = nx * nz, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), glow = new Float32Array(N), idx = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aGlow', new THREE.BufferAttribute(glow, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(idx);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  // the gold strip and the crest's foam give their own light (the sun must not dim the strip into "sand")
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow;');
  };
  mat.customProgramCacheKey = () => 'golshim-sea';
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.name = 'golshim:sea';
  // the far sea: one flat plane under the grid's edges, to the fogged horizon
  const far = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: MID.clone().lerp(DEEP, 0.5) }));
  far.position.y = -0.12; far.name = 'golshim:farsea';
  const grp = new THREE.Group(); grp.add(far, mesh);
  const tmp = new THREE.Color();
  return {
    group: grp, mesh, nx, nz, dx, dz,
    /** redraw around (cx, cz): the grid snaps to its own step so the water does not swim under the eye */
    update(W, cx, cz, { hint = 0, flash = false, speed = 6 } = {}) {
      // speed addendum §A2: over 8 m/s the foam streaks stretch along the run (colour only)
      const str = 1 + Math.max(0, Math.min(1, (speed - 8) / 4)) * 1.6, kStr = Math.max(0, Math.min(1, (speed - 7) / 3));
      const x0 = Math.round((cx - ((nx - 1) * dx) / 2) / dx) * dx, z0 = Math.round((cz - behind) / dz) * dz;
      const gold = goldOf(W), shore = W.C.shoreZ, t = W.t;
      for (let j = 0; j < nz; j++) {
        const z = z0 + j * dz, rz = 3 * Math.sin(z * 0.045), sz = z * 0.3 / str + t * 0.4;   // per row: the speed streaks' z terms
        for (let i = 0; i < nx; i++) {
          const x = x0 + i * dx, k = (j * nx + i) * 3;
          const h = seaH(W, x, z, t);
          const hz = seaH(W, x, z + 0.75, t) - seaH(W, x, z - 0.75, t);   // d h along z over 1.5 amah
          pos[k] = x; pos[k + 1] = h; pos[k + 2] = z; let gl = 0;
          // colour: deep → lit by height; the front face darkens with its steepness (the "dark wall"), foam on the lip
          tmp.copy(MID).lerp(LIT, Math.min(1, Math.max(0, h / 4)));
          const steep = Math.max(0, -hz / 1.5);                // front face: h falls toward the shore
          if (steep > 0.25) tmp.lerp(WALL, Math.min(0.55, (steep - 0.25) * 0.9));
          // the crest's white lip: only on the crest itself (u from −2 to +1.5 amot), stronger on the steep wave
          for (const w of W.waves) { const u = z - w.zc; if (u > -2.2 && u < 1.6) { const f = Math.min(0.95, (1 - Math.abs(u + 0.3) / 2) * (w.A / 4) * waveLife(w, t)); if (f > 0) { tmp.lerp(FOAM, f); gl = Math.max(gl, 0.3 * f); } } }
          if (hz > 0.15) tmp.lerp(LIT, Math.min(0.3, hz * 0.4));
          // flow lines (rule 67 r1, Gemini): foam streaks on each wave's back, moving with it — speed and direction read at a glance
          for (const w of W.waves) { const u = z - w.zc; if (u < -1 && u > -2.2 * w.Lb && Math.sin(u * 0.9 / str + Math.sin(x * 0.11) * 2) > 0.93) tmp.lerp(FOAM, 0.4 * waveLife(w, t) * Math.min(1, w.A / 4)); }   // the back, toward the camera, lighter and greener
          // the gold strip (§10.1): bright foam on the very face range that can still be entered
          // (a shimmering strip of gold foam with white streaks across it — it must never read as sand)
          let inGold = false;
          for (const g of gold) if (z >= g.z0 && z <= g.z1) {
            inGold = true;
            const life = Math.min(1, g.w.A * 0.45), streak = Math.sin(x * 0.9 + t * 3) * Math.sin((z - g.w.zc) * 1.7) > 0.55;
            // brighter while it is under the raftlet (the moment to pull); the hint's second wave makes it blink
            const under = W.z >= g.z0 && W.z <= g.z1, near = under && Math.abs(x - W.x) < 9;
            const pulse = flash ? (Math.sin(t * 16) > 0 ? 1 : 0.45) : under ? 1 : 0.8 + 0.2 * Math.sin(t * 8);
            tmp.lerp(streak ? FOAM : hint >= 2 ? GOLD2 : GOLD, (hint >= 2 ? 0.95 : 0.85) * pulse * life); gl = Math.max(gl, (under ? (near ? 1.5 : 1.0) : hint >= 2 ? 0.75 : 0.45) * pulse * life); if (near) tmp.lerp(GOLD2, 0.35);
            if (z - g.z0 < 0.7 || g.z1 - z < 0.7) { tmp.lerp(EDGE, 0.85 * life); gl = Math.max(gl, 0.5 * life); } else if (z - g.z0 < 1.6 || g.z1 - z < 1.6) { tmp.lerp(FOAM, 0.85 * life); gl = Math.max(gl, (under ? 1.2 : 0.6) * life); }   // a deep-orange rim, then white (rule 67 speed r1: contrast)
          }
          if (kStr > 0 && !inGold && Math.sin(x * 0.9 + rz) > 0.86 && Math.sin(sz + x * 0.17) > 0.35) tmp.lerp(FOAM, 0.28 * kStr);
          // a little life in the flat sea (colour only: the height stays the model's)
          const ripple = 0.5 + 0.5 * Math.sin(x * 0.37 + z * 0.21 + t * 1.3) * Math.sin(z * 0.53 - t * 0.9);
          tmp.lerp(DEEP, 0.12 * ripple);
          if (z > shore - 25) tmp.lerp(SAND, Math.min(0.9, (z - (shore - 25)) / 30));
          col[k] = tmp.r; col[k + 1] = tmp.g; col[k + 2] = tmp.b; glow[k / 3] = gl;
        }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.attributes.aGlow.needsUpdate = true;
      far.position.x = cx; far.position.z = cz;
    },
  };
}
