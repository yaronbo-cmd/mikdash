/* ── build 144 ── h144/act-neila.js — the ending "הגיע זמן הנעילה" (spec nusach 7 §3.5; Middot 1:9): evening; the child does every step
 * himself: lifts the slab by its ring (RIGHT drags up, it is heavy and rises slowly), takes the keys (a touch), then the six gates one
 * after the other — one push for each leaf (the pushes he tuned himself: a well tuned gate shuts quietly, another with a creak; no
 * penalty), THAT gate's key in and up (the clicks), the beam slides in, the key out (the pins drop). Then the keys back on the chain,
 * the slab down. The first real locking: till now the gates stood open. */
import { act4, gateInAct, gateCam, standAt, onLeaf, near, S, FLOOR, frameOf, mats } from './act4.js';
import { ORDER, GATE } from './plan4.js';
import { W4, hideGate, slabAside } from './world4.js';
import { tavla } from '../olam/tnu-tavla.js';   // ── tzevet-10 ──
import { TNUOT } from '../dmuyot/tnuot.js';
import { mag } from './m-swing.js';
import { HERO_K } from '../dmuyot/gova.js';   // ── bamai ──

const STEPS = ['leafA', 'leafB', 'keyUp', 'boltIn', 'keyOut'];
const LBL = { ring: 'מגביהים את הטבלה בטבעת', take: 'נוטלים את המפתחות', leafA: 'דוחפים את הכנף המערבית', leafB: 'דוחפים את המזרחית', keyUp: 'המפתח למעלה, ומחליקים אל הנגר', boltIn: 'הנגר מחליק פנימה', keyOut: 'המפתח החוצה', back: 'המפתחות לשלשלת', down: 'הטבלה למקומה' };
const RIGHTS = { ring: 1, leafA: 1, leafB: 1, boltIn: 1, down: 1 };
export const NEILA_ACT = {
  icon: '🗝', title: 'הגיע זמן הנעילה',
  walkLine: () => 'הגיע זמן הנעילה: אל הטבלה של בית המוקד',
  stand() { return standAt('moked', 8, 2); },
  prepare() {},
  make: (m, X) => {
    const seq = ['ring', 'take', ...ORDER.flatMap((g) => STEPS.map((s) => g + ':' + s)), 'back', 'down'];
    let quietNow = true, ringWant = 0;
    let i = 0, pts = 0, max = 0, gk = null, Q = null, slabY = 0, ringK = 0, A0 = null;
    const st = X.M.st;
    const cur = () => seq[i] || null;
    const kind = () => { const c = cur(); return c && c.includes(':') ? c.split(':')[1] : c; };
    function goGate(A, g) {
      if (Q) { for (const L of Q.leaves) A.G.remove(L.g); hideGate(gk, false); }
      gk = g; Q = gateInAct(A, g, { ghost: false });
      for (const L of Q.leaves) { L.setTheta(1.45); if (L.house) L.house.visible = true; if (L.loop) L.loop.visible = true; for (const r of L.pegs) for (const p of r) p.visible = true; if (L.wicket) L.wicket.visible = g === 'moked'; }
      const F = frameOf(g); Q.beam = A.box(13, 0.55, 0.55, mats(A.T).cedarD, F.c - 12.8, FLOOR + 0.3, F.zb + F.k * 0.3);
      const c = gateCam(g, { d: 24, up: 9, ty: FLOOR + 6 }); X.shot(c.eye, c.aim, 0.7);   // (round 1: the gates follow one another quickly)
    }
    let gy0 = FLOOR;
    /** the slab seen from the court's side of it, from above (the wall of the chel side is behind the camera otherwise) */
    const slabCam = () => (TNUOT ? { eye: HERO_K < 1 ? [W4.slab[0] - 0.6, gy0 + 4.4, W4.slab[1] + 6.6] : [W4.slab[0] + 3.4, gy0 + 4.3, W4.slab[1] + 2.4], aim: HERO_K < 1 ? [W4.slab[0] + 0.5, gy0 + 1.2, W4.slab[1]] : [W4.slab[0], gy0 + 0.35, W4.slab[1]] } : { eye: [W4.slab[0] + 7, gy0 + 8, W4.slab[1] + 5], aim: [W4.slab[0], gy0, W4.slab[1]] });
    const def = {
      kohen: HERO_K < 1,   // ── bamai-2 ── (he is seen: his hands do the work)
      build(A) {
        A0 = A;
        try { const E = X.pack && X.pack.time; if (E && E.setTime) E.setTime('dusk'); } catch (e) { /* */ }
        const Ms = mats(A.T); let gy = FLOOR; try { gy = X.ground(W4.slab[0], W4.slab[1]); } catch (e) { /* */ } gy0 = gy;
        A.slab = A.box(2.4, 0.3, 2.4, Ms.marble, W4.slab[0], gy + 0.15, W4.slab[1]); slabY = gy + 0.15;
        A.keys = A.box(0.6, 1.0, 0.15, Ms.cedarL, W4.slab[0], gy + 0.6, W4.slab[1]);
        if (TNUOT) { const V = A.V10 = tavla(A.T, Ms.marble, Ms.bronze); V.g.position.set(W4.slab[0], gy, W4.slab[1]); V.set(0); A.G.add(V.g); A.slab.visible = false; A.keys.position.y = -500; slabAside(true); }
        A.stand = { x: W4.slab[0], z: W4.slab[1] + 6 };
        // ── bamai-2 ── (the slab rose, the leaves shut and the beam slid with nobody near: he lifts it by its ring, pushes each leaf with
        // his palms and slides the beam)
        if (HERO_K < 1 && X.hands) {
          const feet = { x: 0, z: 0, yaw: 0 }, q = { R: { x: 0, y: 0, z: 0 }, L: { x: 0, y: 0, z: 0 }, axis: { x: 0, y: 1, z: 0 }, feet }, v = new A.T.Vector3(); let at7 = null;
          const put = (x, z, tx, tz) => { feet.x = x; feet.z = z; feet.yaw = Math.atan2(tx - x, tz - z); if (at7 !== (Q ? gk : 'slab')) { at7 = Q ? gk : 'slab'; try { X.stages.hero.place({ x, z, face: [tx, tz] }); } catch (e) { /* */ } } };
          X.hands(() => {
            const k = kind(); if (!k) return null;
            if (!cur().includes(':')) {
              if (!A.V10) return null; const r = A.V10.ring; r.updateWorldMatrix(true, false); v.set(0, 0, 0).applyMatrix4(r.matrixWorld);
              put(W4.slab[0] + 1.25, W4.slab[1] - 0.55, W4.slab[0], W4.slab[1]); q.axis.x = 0; q.axis.y = 0; q.axis.z = 1; q.R.x = q.L.x = v.x; q.R.y = q.L.y = v.y + 0.05; q.R.z = v.z + 0.14; q.L.z = v.z - 0.14; return q;
            }
            if (!Q || gk !== cur().split(':')[0]) return null; const F = frameOf(gk);
            if (k === 'leafA' || k === 'leafB') {
              const L = Q.leaves[k === 'leafA' ? 0 : 1], a = onLeaf(A.T, L, 3.9, 2.7, 0.25 * F.k), b = onLeaf(A.T, L, 3.1, 2.7, 0.25 * F.k), c = onLeaf(A.T, L, 3.6, 2.7, 1.3 * F.k), n0 = (a.x - b.x) * -(c.z - a.z) + (a.z - b.z) * (c.x - a.x) > 0;
              const R = n0 ? a : b, W = n0 ? b : a; q.axis.x = q.axis.z = 0; q.axis.y = 1; Object.assign(q.R, R); Object.assign(q.L, W); put(c.x, c.z, (a.x + b.x) / 2, (a.z + b.z) / 2); return q;
            }
            const b = Q.beam.position, x = Math.min(b.x + 5, F.c - 1.2), z = F.zb + F.k * 1.3; q.axis.x = 1; q.axis.y = q.axis.z = 0; q.R.x = x - 0.45 * F.k; q.L.x = x + 0.45 * F.k; q.R.y = q.L.y = Math.max(FLOOR + 2.2, b.y + 0.2); q.R.z = q.L.z = F.zb + F.k * 0.3; put(x, z, x, F.zb); return k === 'boltIn' || k === 'keyOut' ? q : null;
          });
        }
        max = 40 * 6 + 40;
      },
      dispose() { slabAside(false); },
      cam() { return slabCam(); },
      ready(A) { A.bot = { step: () => btn(A) }; A.hint = LBL.ring; },
      claim(f, A) { if (A.finished || !cur()) return null; return near(f, btn(A), 60) ? (kind() === 'ring' ? 'ring' : 'step') : null; },
      move(f, A) {
        // (round 2: the key and the bolt in one motion. Past half the key's lift the key finishes by itself, and the same thumb glides on to the beam)
        if (f.role === 'step' && kind() === 'keyUp' && f.y0 - f.y > 28) { step(A); f.role = 'glide'; return; }
        if (f.role === 'glide' && kind() === 'boltIn' && near(f, btn(A), 70)) { step(A); f.role = 'done'; return; }
        if (f.role === 'ring') { const want = Math.min(1, (f.y0 - f.y) / 160); ringWant = Math.max(ringWant, want); ringK = Math.max(ringK, ringK + (want - ringK) * 0.18); } },   // (the slab is heavy: it follows the thumb late)
      up(f, A) {
        if (f.role === 'glide' || f.role === 'done') return;
        if (f.role === 'ring') { if (ringWant < 0.98) { ringWant = 0; return; } ringWant = 0; }
        step(A);
      },
      frame(dt, A) {
        if (kind() === 'ring' && ringWant > ringK) ringK += (ringWant - ringK) * Math.min(1, dt * 3);
        if (A.slab) A.slab.position.y = slabY + (kind() === 'ring' ? ringK * 0.8 : i > 0 && i < seq.length - 1 ? 0.8 : 0);
        if (A.V10) { const w = kind() === 'ring' ? ringK : i > 0 && i < seq.length - 1 ? 1 : 0; A.lid10 = (A.lid10 || 0) + (w - (A.lid10 || 0)) * Math.min(1, dt * 6); A.V10.keys.userData.taken = !A.keys.visible; A.V10.set(A.lid10); }
        if (Q) {
          const c = cur() || '', s = c.split(':')[1], n = c.startsWith(gk + ':') ? STEPS.indexOf(s) : (ORDER.indexOf(gk) < ORDER.indexOf((c.split(':')[0]) || '') || !c.includes(':') ? 5 : 0);
          Q.leaves.forEach((L, j) => { const shut = n > j; const tgt = shut ? 0 : 1.45; L.th0 = (L.th0 == null ? 1.45 : L.th0) + (tgt - (L.th0 == null ? 1.45 : L.th0)) * Math.min(1, dt * (quietNow ? 4.5 : 1.4)); L.setTheta(L.th0); });
          const F = frameOf(gk); if (n >= 4) Q.beam.position.set(F.c, FLOOR + 3, F.zb);
        }
        A.hint = cur() ? LBL[kind()] : '';
      },
      draw(g, A) { if (!cur()) return; const p = btn(A), k = kind(); A.disc(p.x, p.y, 26 + 3 * Math.sin(A.t * 5), null, '#FFD24A', 3); A.hand(p.x, p.y); A.text(k === 'ring' ? '⬆' : RIGHTS[k] ? '✋' : '🔑', p.x, p.y - 40, { px: 20, stroke: false }); if (k === 'ring' && A.has('ring')) A.seg(p, A.has('ring'), 'rgba(255,235,190,.6)', 4); },
      at() { return Q ? { x: frameOf(gk).c, y: FLOOR + 6, z: frameOf(gk).f } : { x: W4.slab[0], y: FLOOR + 2, z: W4.slab[1] }; },
      dbg() { return { step: cur(), i, n: seq.length, pts }; },
    };
    /** THE PART THE HAND TOUCHES (spec §0): the slab's ring, the keys, each leaf's edge, the pin house (the key), the beam, the chain */
    function btn(A) {
      const k = kind();
      if (k === 'ring' || k === 'down') return S(A, A.slab.position);
      if (k === 'take' || k === 'back') { const q = S(A, A.slab.position); return { x: q.x, y: q.y - 60 }; }
      if (!Q) return S(A, A.slab.position);
      if (k === 'leafA' || k === 'leafB') return S(A, onLeaf(A.T, Q.leaves[k === 'leafA' ? 0 : 1], 4.6, 6, 0));
      if (k === 'boltIn') return S(A, Q.beam.position);
      const L = Q.leaves[0]; if (L.house) { const v = new A.T.Vector3(); L.house.getWorldPosition(v); return S(A, v); }
      return S(A, onLeaf(A.T, L, 3.5, 3, 0));
    }
    function step(A) {
      const c = cur(); if (!c) return; const k = kind();
      if (c.includes(':')) {
        const g = c.split(':')[0];
        if (g !== gk) goGate(A, g);
        if (k === 'leafA' || k === 'leafB') {
          const hang = (st.gates[g].hang || [])[k === 'leafA' ? 0 : 1] || { L: [0, 0] }, quiet = mag(hang.L || [0, 0]) < 2;
          A.snd(quiet ? 'settle' : 'grind'); quietNow = quiet; if (quiet) { try { X.hit(A.at(), 'gold', { text: '' }); } catch (e) { /* */ } } else { try { X.shake(0.08, 0.2); } catch (e) { /* */ } } if (k === 'leafB') { const q2 = mag(((st.gates[g].hang || [])[0] || { L: [0, 0] }).L || [0, 0]) < 2; const n = quiet && q2 ? 40 : 20; pts += n; try { X.hit(A.at(), n >= 40 ? 'gold' : 'good', { text: '' }); } catch (e) { /* */ } }
        } else if (k === 'keyUp') { for (let j = 0; j < 3; j++) setTimeout(() => A.snd('tap'), 150 * j); }
        else if (k === 'boltIn') A.snd('wood');
        else if (k === 'keyOut') { A.snd('thud'); A.say(`${GATE[g].name} נעול`, 1400); try { def.tnuLit && def.tnuLit(g); } catch (e) { /* */ } if (g === ORDER[ORDER.length - 1]) { const c2 = slabCam(); X.shot(c2.eye, c2.aim, 1.2); } }
      } else if (k === 'take') { A.keys.visible = false; A.snd('rope'); if (Q === null) goGate(A, ORDER[0]); }
      else if (k === 'back') { A.snd('rope'); A.keys.visible = true; }
      else if (k === 'down') { A.snd('stone'); pts += 40; }
      i++; ringK = 0;
      if (i >= seq.length) {
        try { const E = X.pack && X.pack.time; if (E && E.setTime) E.setTime('night'); } catch (e) { /* */ }
        A.say('ששת השערים נעולים. פתח ניקנור עוד מחכה לדלתותיו', 3600); A.snd('tier'); A.buzz(60);
        try { const p = A.slab.position; X.sparks(p.x, p.y + 1, p.z, 24); X.hit({ x: p.x, y: p.y, z: p.z }, 'gold', { text: 'נעול' }); } catch (e) { /* */ }
        const share = max ? pts / max : 1;
        A.finish({ stars: 3, share, pts, perfect: share >= 0.999, dmg: { light: 0, medium: 0, severe: 0 } }, {});
      }
    }
    void A0;
    def.tnuEvening = ORDER;   // ── tnufa: a torch pair at each gate, lit as the child locks it (tnufa4.gateTorches) ──
    return act4(m, X, def);
  },
};
