/* ── prusa1 (22.12) ── h165/slice1-choma.js — THE GIANTS' WALL INSIDE THE LIVING WORLD. The rules stay m165-choma.js's; the act stays
 * act165-choma.js's. What the child sees now:
 *  · a real lifting tripod (Meshy 77) standing over the wall where the hook is, moving along it with the arm, and a real rope from its
 *    head to the stone (the rope drawn on the screen is gone);
 *  · the winch (Meshy 78) at the row's end with two men on its bars, turning while a stone hangs (Rope_Pull_Lean_Back);
 *  · יואב on the course's top, guiding the stone down, cheering a locked joint; two masons dressing the stones already laid, with
 *    hammers in their hands; a pile of rough blocks by the wall;
 *  · יואב's few words at the moments that matter. ?slice1=0: build 165's act as it was. ── /prusa1 ── */
import { go } from '../olam/tnu-mesi.js';   // ── tzevet-8 ──
import { gripTool } from '../dmuyot/yad.js';   // ── tzevet-7 ──
import { HERO_K } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { stepGeo } from '../olam/tnu-melacha.js';
import * as THREE from 'three';
import { CUT012 } from '../olam/tnu-cut012.js';   // ── bitul 0–2 ── ── /bitul ──
import { createDmut, GOVA, CREW_K, dmutOn } from '../dmuyot/index.js';
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

export function makeSlice1Ch(A, X) {
  const G = A.G, H0 = GOVA.adam * CREW_K, S = { t: 0, crew: [], said: {}, apex: new THREE.Vector3(), init: false };
  const ropeM = new THREE.MeshStandardMaterial({ color: '#B08A58', roughness: 0.85 });
  const rg = new THREE.CylinderGeometry(0.09, 0.09, 1, 6, 1); rg.translate(0, 0.5, 0); rg.rotateX(Math.PI / 2);
  const rope = new THREE.Mesh(rg, ropeM); rope.castShadow = true; rope.frustumCulled = false; rope.visible = false; G.add(rope);
  const winchRope = new THREE.Mesh(rg, ropeM); winchRope.castShadow = true; winchRope.frustumCulled = false; G.add(winchRope);
  let tripod = null, winch = null;
  if (kelimOn()) { try { winch = kliMesh('78-kanenet-v3', { h: 2.6 }); G.add(winch); } catch (e) { /* */ } }
  {   // the tripod: three poles astride the wall (Meshy 77 is a single mast: from the wall's front it read as a pole in the way)
    tripod = new THREE.Group(); const pm = new THREE.MeshStandardMaterial({ color: '#7A5A36', roughness: 0.9 });
    tripod.userData.legs = [0, 1, 2].map(() => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1, 8), pm); p.geometry.translate(0, 0.5, 0); p.geometry.rotateX(Math.PI / 2); p.castShadow = true; tripod.add(p); return p; });
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 10), pm); tripod.add(hd); tripod.userData.head = hd;
    G.add(tripod);
  }
  const man = (id, act, tool) => {
    if (!dmutOn()) return null; const F = createDmut(id, { scene: G, height: H0, act, crew: true });
    F.ready.then(() => { F.play(act); if (tool) try { gripTool(F, tool); } catch (e) { /* */ } }).catch(() => {});
    S.crew.push(F); return F;
  };
  const yoav = man('banai-chason', 'idle'), w1 = man('uman-bniya', 'pull'), w2 = man('naar-avoda', 'pull'), m1 = man('uman-bniya', 'hammer', '24-makevet-v4'), m2 = man('naar-avoda', 'hammer', '23-patish-v4');
  // the pile of rough blocks on the ground before the wall (decoration: the pile the child picks from is the tray below)
  const pile = new THREE.Group(); G.add(pile);
  const stM = new THREE.MeshStandardMaterial({ color: '#D9CBA8', roughness: 0.95, flatShading: true });
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(HERO_K < 1 ? stepGeo(THREE, 1.6, 1.3, 2.6 + (i % 3) * 0.9).rotateY(Math.PI / 2) : new THREE.BoxGeometry(2.6 + (i % 3) * 0.9, 1.3, 1.6), stM); b.position.set((i % 3) * 3.4, 0.65 + Math.floor(i / 3) * 1.3, (i % 2) * 0.3); b.rotation.y = (i * 0.37) % 0.3 - 0.15; b.castShadow = b.receiveShadow = true; pile.add(b); }
  let el = null, until = 0;
  function say(key, text, ms = 2800) {
    if (key && S.said[key]) return; if (key) S.said[key] = 1;
    try {
      if (!el) { el = document.createElement('div'); el.style.cssText = 'position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);background:#FFF8E6;color:#3A2A14;font:700 17px/1.25 system-ui,sans-serif;direction:rtl;padding:6px 12px;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,.35);transition:opacity .3s;max-width:320px;text-align:center'; document.body.appendChild(el); }
      el.textContent = text;   // (ירון 22.12: no name, only the instruction) ── tzevet-5: a line break (R16) ──
        el.style.opacity = '1'; until = S.t + ms / 1000;
    } catch (e) { /* */ }
  }
  const place = (F, x, y, z, fx, fz) => { if (!F) return; go(F, x, y, z, Math.atan2(fx - x, fz - z)); };
  const playIf = (F, act) => { try { if (F && F.state().act !== act) F.play(act); } catch (e) { /* */ } };
  say('start', 'אני למעלה ומכוון. בחר אבן, הורד לאט, ואז הדק אותה אליי', 4200);

  /** every frame. W = { F (the row's face: o, dir, n), unit, ground, top (the course's top y), hookU (the arm's place, units), rowStart,
   *  rowLen, hang (THREE mesh of the hanging stone, or null), done } */
  function frame(dt, W) {
    S.t += dt;
    const gy = (x, z) => { if (!KELIM) return W.ground; const y = A.ground(x, z); return Number.isFinite(y) ? y : W.ground; };   // ── tzevet-1 ── (K1-15: one height for the whole row hung the winch, its men and the pile 1.2 to 2 amot in the air)
    const F = W.F, U = W.unit, P = (u, out, y) => ({ x: F.o.x + F.dir.x * u * U + F.n.x * out, y, z: F.o.z + F.dir.z * u * U + F.n.z * out });
    // the tripod over the hook: its feet astride the wall, its head 10 over the course
    const hp = P(W.hookU, -U / 2, W.ground);
    S.apex.set(hp.x, W.top + 8.5, hp.z);
    { const feet = [P(W.hookU, 4.5, W.ground), P(W.hookU - 2.6, -U - 3.2, W.ground), P(W.hookU + 2.6, -U - 3.2, W.ground)];   // one before the wall, two behind
      tripod.userData.legs.forEach((leg, i) => { const f = feet[i], a = new THREE.Vector3(f.x, gy(f.x, f.z), f.z); leg.position.copy(a); leg.scale.set(1, 1, a.distanceTo(S.apex) + 0.4); leg.lookAt(S.apex); });
      tripod.userData.head.position.copy(S.apex); }
    if (W.hang && W.hang.visible) { rope.visible = true; const b = new THREE.Vector3(W.hang.position.x, W.hang.position.y + 0.6, W.hang.position.z); rope.position.copy(S.apex); rope.scale.set(1, 1, S.apex.distanceTo(b)); rope.lookAt(b); }
    else rope.visible = false;
    // the winch at the row's start, in front; its rope up to the tripod's head
    const wp = P(W.rowStart + W.rowLen + 2.4, 4.2, W.ground); if (winch) { winch.position.set(wp.x, gy(wp.x, wp.z), wp.z); winch.rotation.y = Math.atan2(F.n.x, F.n.z); }
    const wa = new THREE.Vector3(wp.x, gy(wp.x, wp.z) + 1.4, wp.z); winchRope.position.copy(wa); winchRope.scale.set(1, 1, wa.distanceTo(S.apex)); winchRope.lookAt(S.apex);
    const hanging = !!(W.hang && W.hang.visible);
    const a1 = P(W.rowStart + W.rowLen + 1.2, 6.2, W.ground), a2 = P(W.rowStart + W.rowLen + 3.6, 6.2, W.ground);
    place(w1, a1.x, gy(a1.x, a1.z), a1.z, wp.x, wp.z); place(w2, a2.x, gy(a2.x, a2.z), a2.z, wp.x, wp.z); if (HERO_K >= 1) { playIf(w1, hanging ? 'pull' : 'idle'); playIf(w2, hanging ? 'pull' : 'idle'); }
    else {   // ── bamai-2 ── (they ran on the spot two amot from the winch: now each stands at a bar's end, both hands on it, and it goes up and down with them)
      const c1 = P(W.rowStart + W.rowLen + 2.4 - 0.34, 5.25, W.ground), c2 = P(W.rowStart + W.rowLen + 2.4 + 0.34, 5.25, W.ground); S.wt = (S.wt || 0) + (hanging ? dt : 0);
      [[w1, c1, 0], [w2, c2, Math.PI]].forEach(([Fm, c, ph]) => { if (!Fm) return; place(Fm, c.x, gy(c.x, c.z), c.z, c.x - F.n.x, c.z - F.n.z); playIf(Fm, 'idle');
        if (!Fm.hold) return; const h = Fm.h9 || (Fm.h9 = { R: new THREE.Vector3(), L: new THREE.Vector3() }), y = gy(c.x, c.z) + 1.85 + 0.45 * Math.sin(S.wt * 2.6 + ph), q = 0.85; h.R.set(c.x - F.n.x * q + F.dir.x * 0.22, y, c.z - F.n.z * q + F.dir.z * 0.22); h.L.set(c.x - F.n.x * q - F.dir.x * 0.22, y, c.z - F.n.z * q - F.dir.z * 0.22);
        if (!h.fix) { h.fix = 1; const rx = F.n.z, rz = -F.n.x; if (rx * F.dir.x + rz * F.dir.z < 0) h.sw = 1; } if (h.sw) { const t = h.R.clone(); h.R.copy(h.L); h.L.copy(t); } if (!h.on) { h.on = 1; Fm.hold(() => h); } }); }
    // יואב on the course's top beside the hook (a unit and a half off, not under the stone); the masons on the laid stones' end
    const yu = Math.max(W.rowStart + 0.5, Math.min(W.rowStart + W.rowLen - 0.5, W.hookU + (W.hookU > W.rowStart + W.rowLen / 2 ? -2.2 : 2.2)));
    // ── bitul 0–2 ── (the physics eye 23.12: he stood on the course's top inside the gold volume where the stone lands) on the ground in
    //  front, two units off the hook, looking up at it; ?tnufa=0 = on the top as before ── /bitul ──
    const yp = CUT012 ? P(yu, 5.2, W.ground) : P(yu, -U / 2, W.top); place(yoav, yp.x, CUT012 ? gy(yp.x, yp.z) : W.top, yp.z, CUT012 ? hp.x : hp.x + F.n.x * 6, CUT012 ? hp.z : hp.z + F.n.z * 6);
    if (yoav && !S.cheerT) playIf(yoav, HERO_K < 1 && hanging && S.t % 7 < 2.6 ? 'signal' : 'idle');
    const m1p = P(W.rowStart + 1.5, 2.4, W.ground), m2p = P(W.rowStart + 3.5, 2.4, W.ground);   // (dressing the laid stones' face, from the ground before it)
    place(m1, m1p.x, gy(m1p.x, m1p.z), m1p.z, m1p.x - F.n.x, m1p.z - F.n.z); place(m2, m2p.x, gy(m2p.x, m2p.z), m2p.z, m2p.x - F.n.x, m2p.z - F.n.z);
    const pp = P(W.rowStart + W.rowLen + 3.0, 10, W.ground); pile.position.set(pp.x, gy(pp.x, pp.z), pp.z); pile.rotation.y = Math.atan2(F.dir.x, F.dir.z) + Math.PI / 2;
    if (S.cheerT) { S.cheerT -= dt; if (S.cheerT <= 0) S.cheerT = 0; }
    for (const Fm of S.crew) try { Fm.update(dt); } catch (e) { /* */ }
    if (el && yoav) { if (S.t > until) el.style.opacity = '0'; else try { const v = new THREE.Vector3(); yoav.root.getWorldPosition(v); v.y += H0 + 0.9; v.project(X.camera); el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; } catch (e) { /* */ } }
  }
  function event(k) {
    if (k === 'pick') say('pick', 'יפה. עכשיו למטה, לאט. אם היא מתנדנדת, הזז את הזרוע נגד התנופה');
    if (k === 'locked') { say('locked', 'ננעל! שמעת את הטריקה? זה התפר שלנו'); if (yoav) { try { yoav.play('cheer', { restart: true, once: true }); S.cheerT = 1.6; } catch (e) { /* */ } } }
    if (k === 'open') say('open', 'תפר מעל תפר. זה סדק. בפעם הבאה נשכב אבן על התפר');
    if (k === 'course') { say('', 'נדבך שלם! עוד אחד ונגיע לגובה', 3000); for (const Fm of S.crew) try { Fm.play('cheer', { restart: true, once: true }); } catch (e) { /* */ } S.cheerT = 1.8; }
    if (k === 'wall') { say('', 'החומה עומדת. האבן שלך בפנים, לתמיד', 3400); for (const Fm of S.crew) try { Fm.play('cheer', { restart: true, once: true }); } catch (e) { /* */ } S.cheerT = 1.8; }
  }
  function dispose() { try { el && el.remove(); } catch (e) { /* */ } }
  return { frame, event, dispose };
}
