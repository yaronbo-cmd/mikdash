/* ── prusa2 (22.12) ── h146/slice2.js — STAGE 2 INSIDE THE LIVING WORLD (ירון 22.12: "נעבור לשלב 2 באותו נוהל"; the brief:
 * docs/makel/prusa2-shlav2-he.md). The three acts of build 146 keep their rules and their touch; what is added is the people: יואב and
 * the crew working beside the child, a tool always in a hand, his few words at the moments that matter. One helper for the three acts:
 *   const C = makeCrew(A, X);  C.man(key, id, act, tool) · C.put(key, p, look) · C.act(key, act) · C.say(key, text) · C.frame(dt) · C.dispose()
 * ?slice1=0 (the same switch as stage 1): build 146 as it was. ── /prusa2 ── */
import * as THREE from 'three';
import { createDmut, GOVA, dmutOn } from '../dmuyot/index.js';
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';

export function makeCrew(A, X, o = {}) {
  const G = A.G, H0 = o.height || GOVA.adam, S = { t: 0, men: {}, said: {}, until: 0, el: null, cheerT: 0 };
  globalThis.__SLICE_INWORLD = (globalThis.__SLICE_INWORLD || 0) + 1;   // (no full-screen word: the crew cheers in the world)
  function toolIn(F, tool) {
    if (!tool || !kelimOn()) return;
    try { const b = F.bone('handR'); if (!b) return; const k = kliMesh(tool, { h: 0.62 }), sc = new THREE.Vector3(); b.updateWorldMatrix(true, false); b.getWorldScale(sc); k.scale.setScalar(1 / Math.max(1e-3, sc.y)); k.rotation.set(Math.PI / 2, 0, 0); k.position.set(0, 0.08 / Math.max(1e-3, sc.y), 0); b.add(k); } catch (e) { /* */ }
  }
  const C = {
    man(key, id, act = 'idle', tool = null) {
      if (!dmutOn()) return null;
      const F = createDmut(id, { scene: G, height: H0, act, crew: true }); F.ready.then(() => { F.play(act); F.__tool = tool; F.__toolN = 3; }).catch(() => {});   // (the tool goes on after a few frames: the body is sized on its first update, and the hand's scale is read after that)
      S.men[key] = F; return F;
    },
    put(key, p, look) { const F = S.men[key]; if (!F || !p) return; F.root.position.set(p.x, p.y, p.z); if (look) F.root.rotation.y = Math.atan2(look.x - p.x, look.z - p.z); },
    act(key, act) { const F = S.men[key]; if (!F || S.cheerT > 0) return; try { if (F.state().act !== act) F.play(act); } catch (e) { /* */ } },
    cheer(keys) { for (const k of keys || Object.keys(S.men)) try { S.men[k].play('cheer', { restart: true, once: true }); } catch (e) { /* */ } S.cheerT = 1.8; },
    say(key, text, ms = 2800) {
      if (key && S.said[key]) return; if (key) S.said[key] = 1;
      try {
        if (!S.el) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);background:#FFF8E6;color:#3A2A14;font:700 17px/1.25 system-ui,sans-serif;direction:rtl;padding:6px 12px;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,.35);transition:opacity .3s;max-width:320px;text-align:center'; document.body.appendChild(d); S.el = d; }
        S.el.textContent = text;   // (ירון 22.12: no name, only the instruction) ── tzevet-5: a line break (R16) ──
        S.el.style.opacity = '1'; S.until = S.t + ms / 1000;
      } catch (e) { /* */ }
    },
    frame(dt) {
      S.t += dt; if (S.cheerT > 0) S.cheerT -= dt;
      for (const F of Object.values(S.men)) try { F.update(dt); if (F.__tool && --F.__toolN <= 0) { toolIn(F, F.__tool); F.__tool = null; } } catch (e) { /* */ }
      const Y = S.men.yoav; if (!S.el || !Y) return;
      if (S.t > S.until) { S.el.style.opacity = '0'; return; }
      try { const v = new THREE.Vector3(); Y.root.getWorldPosition(v); v.y += H0 + 0.9; v.project(X.camera); S.el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; S.el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; } catch (e) { /* */ }
    },
    dispose() { try { S.el && S.el.remove(); } catch (e) { /* */ } setTimeout(() => { globalThis.__SLICE_INWORLD = Math.max(0, (globalThis.__SLICE_INWORLD || 1) - 1); }, 4000); },
    /** a rope (a thin cylinder) between two world points, kept by key */
    rope(key, a, b) {
      let r = S['r' + key]; if (!r) { r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), new THREE.MeshStandardMaterial({ color: '#B99560', roughness: 1 })); G.add(r); S['r' + key] = r; }
      const d = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z), L = d.length(); r.scale.set(1, Math.max(0.01, L), 1);
      r.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    },
    men: S.men,
  };
  return C;
}
