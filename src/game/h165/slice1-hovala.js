/* ── prusa1 (22.12) ── h165/slice1-hovala.js — THE HAULING INSIDE THE LIVING WORLD (ירון 22.12: "פתור את בעיית הבדידות… המשחקון
 * נפרד מהעולם"). The rules stay m165-hovala.js's; the act stays act165-hovala.js's. What changes is what the child sees:
 *  · the rope is a real rope in the world: from the post's top to the sledge's front, sagging when slack, straight when taut,
 *    trembling when it runs too fast (no rope drawn on the screen any more);
 *  · its wraps are rings of rope on the real post (0..3), the post the rope is on now;
 *  · the crew: יואב at the post, leaning back on the rope's end whenever it is wound (Rope_Pull_Lean_Back), two haulers walking
 *    beside the sledge, a roller-boy who carries the roller that came out behind and lays it again in front (the old way);
 *  · rollers (logs) under the sledge that turn with the way it went;
 *  · יואב's few words at the moments that matter (start, first wrap, too fast, the bed, parked).
 * ?slice1=0: build 165's act as it was. ── /prusa1 ── */
import * as THREE from 'three';
import { createDmut, GOVA, CREW_K, dmutOn } from '../dmuyot/index.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

export function makeSlice1Hv(A, X) {
  const G = A.G, H0 = GOVA.adam * CREW_K, S = { t: 0, crew: [], said: {}, last: { wraps: 0 }, rollers: [], rollS: 0 };
  // ── the rope: 28 short pieces (one instanced mesh), laid every frame along a sagging curve ──
  const N = 28, ropeM = new THREE.MeshStandardMaterial({ color: '#B08A58', roughness: 0.85 });
  const rg = new THREE.CylinderGeometry(0.11, 0.11, 1, 6, 1); rg.translate(0, 0.5, 0); rg.rotateX(Math.PI / 2);
  const rope = new THREE.InstancedMesh(rg, ropeM, N); rope.castShadow = true; rope.frustumCulled = false; G.add(rope);
  const _m = new THREE.Matrix4(), _o = new THREE.Object3D(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
  // ── the wraps: three rings of rope round the post ──
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.13, 6, 16), ropeM); r.rotation.x = Math.PI / 2; r.visible = false; r.castShadow = true; G.add(r); return r; });
  // ── rollers: three logs under the sledge ──
  const logM = new THREE.MeshStandardMaterial({ color: '#8A6236', roughness: 0.9 });
  for (let i = 0; i < 2; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.4, 10), logM); l.castShadow = true; G.add(l); S.rollers.push(l); }
  // ── the crew ──
  const man = (id, act) => { if (!dmutOn()) return null; const F = createDmut(id, { scene: G, height: H0, act, crew: true }); F.ready.then(() => F.play(act)).catch(() => {}); S.crew.push(F); return F; };
  const yoav = man('banai-chason', 'idle'), left = man('uman-bniya', 'walk'), right = man('naar-avoda', 'walk'), roll = null;   // (the roller-boy dropped: a log at his shoulder read as a floating beam)
  // ── his words: a DOM label over his head ──
  let el = null, until = 0;
  function say(key, text, ms = 2800) {
    if (key && S.said[key]) return; if (key) S.said[key] = 1;
    try {
      if (!el) { el = document.createElement('div'); el.style.cssText = 'position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);background:#FFF8E6;color:#3A2A14;font:700 17px/1.25 system-ui,sans-serif;direction:rtl;padding:6px 12px;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,.35);transition:opacity .3s;max-width:320px;text-align:center'; document.body.appendChild(el); }
      el.textContent = text;   // (ירון 22.12: no name, only the instruction) ── tzevet-5: a line break (R16) ──
        el.style.opacity = '1'; until = S.t + ms / 1000;
    } catch (e) { /* */ }
  }
  function sayFrame() {
    if (!el || !yoav) return; if (S.t > until) { el.style.opacity = '0'; return; }
    try { const v = new THREE.Vector3(); yoav.root.getWorldPosition(v); v.y += H0 + 0.9; v.project(X.camera); el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; } catch (e) { /* */ }
  }
  const gy = (x, z, y) => { if (!KELIM) return y; const g = A.ground(x, z); return Number.isFinite(g) ? g : y; };   // ── tzevet-1 ── (K1-17: all had the height of the road's middle; the hill leans across it: one man walked up to 5 amot in the air, the other up to 5 in the earth)
  const face = (F, x, z) => { F.root.rotation.y = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
  const playIf = (F, act) => { if (F && F.state && F.state().act !== act) try { F.play(act); } catch (e) { /* */ } else if (F && !F.state) try { if (F._act !== act) { F._act = act; F.play(act); } } catch (e) { /* */ } };

  say('start', 'אני על העמוד. אתה שולט בכריכות. כשהאבן רצה מהר, כורכים', 4200);

  /** every frame: M = the model, post = {x, y, z} (the rope's post top), sled = {x, y, z, h} (the sledge's place and heading) */
  function frame(dt, M, post, sled) {
    S.t += dt;
    const taut = M.wraps > 0 && M.v > 0.05, fast = M.overT > 0 || M.v > 1.3;
    // the rope: post top → sledge front; sag by slack
    const fx = Math.cos(sled.h), fz = Math.sin(sled.h);
    _a.set(post.x, post.y + 1.9, post.z); _b.set(sled.x - fx * 2.2, sled.y + 0.9, sled.z - fz * 2.2);
    const L = _a.distanceTo(_b), sag = taut ? 0.15 : Math.min(3.5, 0.6 + L * 0.06), j = fast ? Math.sin(S.t * 55) * 0.18 : 0;
    let px = _a.x, py = _a.y, pz = _a.z;
    for (let i = 1; i <= N; i++) {
      const u = i / N, x = _a.x + (_b.x - _a.x) * u, z = _a.z + (_b.z - _a.z) * u, y = _a.y + (_b.y - _a.y) * u - sag * 4 * u * (1 - u) + (i % 2 ? j : -j);
      _c.set(x, y, z); _o.position.set(px, py, pz); _o.scale.set(1, 1, Math.hypot(x - px, y - py, z - pz) + 0.02); _o.lookAt(_c); _o.updateMatrix(); rope.setMatrixAt(i - 1, _o.matrix);
      px = x; py = y; pz = z;
    }
    rope.instanceMatrix.needsUpdate = true;
    ropeM.color.set(fast ? '#E0A060' : taut ? '#C9A26A' : '#A88452');
    // the wraps on the post
    rings.forEach((r, i) => { r.visible = i < M.wraps; r.position.set(post.x, post.y + 0.7 + i * 0.32, post.z); });
    // rollers: one under the front, one under the back, one in the roller-boy's arms; they turn with the way gone
    S.rollS += Math.max(0, M.v) * dt;
    const sx = -fz, sz = fx;
    [-1.3, 1.3].forEach((k, i) => { const l = S.rollers[i]; l.position.set(sled.x + fx * k, sled.y + 0.28, sled.z + fz * k); l.rotation.set(0, -sled.h, Math.PI / 2); l.rotateY(S.rollS / 0.28); });
    // the crew
    if (yoav) { const yx = post.x - fx * 1.6 + sx * 1.2, yz = post.z - fz * 1.6 + sz * 1.2; yoav.root.position.set(yx, gy(yx, yz, post.y), yz); face(yoav, sled.x, sled.z); playIf(yoav, M.wraps > 0 ? 'pull' : 'idle'); }
    const walking = M.v > 0.05;
    if (left) { const lx = sled.x + sx * 3.6 + fx * 1.2, lz = sled.z + sz * 3.6 + fz * 1.2; left.root.position.set(lx, gy(lx, lz, sled.y), lz); left.root.rotation.y = Math.atan2(fx, fz); playIf(left, walking ? 'walk' : 'idle'); }
    if (right) { const rx = sled.x - sx * 3.6 - fx * 2.8, rz = sled.z - sz * 3.6 - fz * 2.8; right.root.position.set(rx, gy(rx, rz, sled.y), rz); right.root.rotation.y = Math.atan2(fx, fz); playIf(right, walking ? 'push' : 'idle'); }
    if (roll) {   // the roller-boy: behind the sledge, then trots round to lay it in front (a 6-second loop while it moves)
      const ph = walking ? (S.t % 6) / 6 : 0, k = ph < 0.5 ? -3.2 + ph * 2 * 7.4 : 4.2 - (ph - 0.5) * 2 * 7.4, side = ph < 0.5 ? 3.4 : 3.8;
      roll.root.position.set(sled.x + fx * k + sx * side, sled.y, sled.z + fz * k + sz * side); roll.root.rotation.y = Math.atan2(ph < 0.5 ? fx : -fx, ph < 0.5 ? fz : -fz);
      playIf(roll, walking ? 'carry' : 'idle');
      const l = S.rollers[2]; l.position.set(roll.root.position.x, sled.y + 1.6, roll.root.position.z); l.rotation.set(0, -sled.h + Math.PI / 2, Math.PI / 2);
    }
    for (const F of S.crew) try { F.update(dt); } catch (e) { /* */ }
    // his words
    if (M.wraps > 0 && !S.last.wraps) say('wrap', 'מרגיש? החבל נמתח והאבן מאטה');
    if (fast) say('fast', 'מהר מדי! עוד כריכה, מהר');
    if (M.s >= M.L() - 8) say('bed', 'מתחת למנוף. לאט, לאט… עכשיו');
    S.last.wraps = M.wraps;
    sayFrame();
  }
  function done(gold) { say('', gold ? 'חנייה רכה מתחת לוו! המנוף ירים אותה לחומה' : 'הגענו. בפעם הבאה ננסה רך יותר', 3200); for (const F of S.crew) try { F.play('cheer', { restart: true, once: true }); } catch (e) { /* */ } }
  function dispose() { try { el && el.remove(); } catch (e) { /* */ } }
  return { frame, done, dispose, say };
}
