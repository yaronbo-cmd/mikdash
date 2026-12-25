/* ── prusa2 (22.12) ── h146/slice2.js — STAGE 2 INSIDE THE LIVING WORLD (ירון 22.12: "נעבור לשלב 2 באותו נוהל"; the brief:
 * docs/makel/prusa2-shlav2-he.md). The three acts of build 146 keep their rules and their touch; what is added is the people: יואב and
 * the crew working beside the child, a tool always in a hand, his few words at the moments that matter. One helper for the three acts:
 *   const C = makeCrew(A, X);  C.man(key, id, act, tool) · C.put(key, p, look) · C.act(key, act) · C.say(key, text) · C.frame(dt) · C.dispose()
 * ?slice1=0 (the same switch as stage 1): build 146 as it was. ── /prusa2 ── */
import { gripTool } from '../dmuyot/yad.js';   // ── tzevet-7 ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-8 ──
import * as THREE from 'three';
import { createDmut, GOVA, dmutOn } from '../dmuyot/index.js';
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';

const LOADED = new Set(['carry', 'pull', 'haul', 'push']);   // (he walks as he works)
export function makeCrew(A, X, o = {}) {
  const G = A.G, H0 = o.height || GOVA.adam, S = { t: 0, men: {}, said: {}, until: 0, el: null, cheerT: 0 };
  globalThis.__SLICE_INWORLD = (globalThis.__SLICE_INWORLD || 0) + 1;   // (no full-screen word: the crew cheers in the world)
  function toolIn(F, tool) {
    if (!tool || !kelimOn()) return;
    try { gripTool(F, tool, 0.62); } catch (e) { /* */ }   // ── tzevet-7 ──
  }
  const C = {
    man(key, id, act = 'idle', tool = null) {
      if (!dmutOn()) return null;
      const F = createDmut(id, { scene: G, height: H0, act, crew: true }); F.ready.then(() => { F.play(act); F.__tool = tool; F.__toolN = 3; }).catch(() => {});   // (the tool goes on after a few frames: the body is sized on its first update, and the hand's scale is read after that)
      S.men[key] = F; return F;
    },
    put(key, p, look) {
      const F = S.men[key]; if (!F || !p) return;
      // ── tzevet-8 ── (R39: a man whose place is more than an amah away WALKS there, he does not jump; on another level he is simply set)
      if (TNUOT) {
        const c = F.root.position, L = Math.hypot(p.x - c.x, p.z - c.z), W = F.__w;
        if (F.__set && (W || (L > 1 && L < 60)) && Math.abs(p.y - c.y) < 2.5) { F.__w = { x: p.x, y: p.y, z: p.z, look: look ? { x: look.x, z: look.z } : null, v: W ? W.v : Math.max(4.5, L / 2.5), act: W ? W.act : F.state().act }; return; }
        F.__set = true; F.__w = null;
      }
      F.root.position.set(p.x, p.y, p.z); if (look) F.root.rotation.y = Math.atan2(look.x - p.x, look.z - p.z); },
    act(key, act) { const F = S.men[key]; if (!F || S.cheerT > 0) return; if (F.__w) { F.__w.act = act; return; } try { if (F.state().act !== act) F.play(act); } catch (e) { /* */ } },
    /** his two hands on a thing: fn() → { R, L } in the world (null: free) */
    hold(key, fn) { const F = S.men[key]; if (F && F.hold) F.hold(fn); },   // ── bamai-8 ──
    cheer(keys) {
      // ── tzevet-8 ── (R38: joy runs from man to man, 0–0.9 s apart; one in two lifts his arms, the other looks up and nods, then all go on)
      if (TNUOT) { (keys || Object.keys(S.men)).forEach((k, i) => { const F = S.men[k]; if (F && !F.__w) F.__joy = { t: i === 0 ? 0.05 : ((i * 0.37) % 0.9) + 0.1, act: i % 2 ? 'signal' : 'cheer', back: F.state().act }; }); S.cheerT = 2.6; return; }
      for (const k of keys || Object.keys(S.men)) try { S.men[k].play('cheer', { restart: true, once: true }); } catch (e) { /* */ } S.cheerT = 1.8; },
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
      if (X.camera) for (const F of Object.values(S.men)) { const p = F.root.position, c = X.camera.position; F.root.visible = Math.hypot(p.x - c.x, p.y + 2 - c.y, p.z - c.z) > 2.6; }   // ── bodkim ── (the act's own man steps out of the lens)
      for (const F of Object.values(S.men)) try { F.update(dt); if (F.__tool && --F.__toolN <= 0) { toolIn(F, F.__tool); F.__tool = null; } } catch (e) { /* */ }
      if (TNUOT) for (const F of Object.values(S.men)) try {   // ── tzevet-8 ──
        const J = F.__joy, W = F.__w, p = F.root.position;
        if (J && (J.t -= dt) <= 0) { if (!J.on) { J.on = true; J.t = 1.7; F.play(J.act, { restart: true, once: true }); } else { F.__joy = null; if (J.back) F.play(J.back); } }
        if (!W) continue;
        const dx = W.x - p.x, dz = W.z - p.z, L = Math.hypot(dx, dz), a = LOADED.has(W.act) ? W.act : 'walk';
        if (L < 0.12) { p.set(W.x, W.y, W.z); if (W.look) F.root.rotation.y = Math.atan2(W.look.x - W.x, W.look.z - W.z); F.__w = null; F.play(W.act || 'idle'); continue; }
        const k = Math.min(1, W.v * dt / L); p.x += dx * k; p.z += dz * k; p.y += (W.y - p.y) * k; F.root.rotation.y = Math.atan2(dx, dz);
        if (F.state().act !== a) F.play(a);
      } catch (e) { /* */ }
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
