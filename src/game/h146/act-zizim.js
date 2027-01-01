/* ── build 146 ── h146/act-zizim.js — minigame 2 "מסירים את זיזי ההרמה" in the world (spec v5 §3.2; the rules: m-zizim.js), and the boss
 * kit the other acts dress their bosses with (the lintel's course stone, the closing stone's inner boss).
 *  · WHAT IS SEEN: the stretch the child laid; on every key stone its bosses — a rough lump proud of the face, the crane's rope loop still on
 *    it (the visit opens as the loops are untied: so it is clear WHAT comes off — not the margin, not the raised panel). The camera before
 *    the current boss, the court's face from the bottom up; after its three the camera goes round with him to the back (2 s), the Mount
 *    behind, from the top down. A high boss stands far out and throws a long shadow, a low one barely (read it before the first blow).
 *  · LEFT: drag up / down = the chisel's angle, 15° … 70° over 160 dp; the fan is drawn AT the chisel (its two bands: flat, steep); at level
 *    A the band the stage wants is lit, from B only the angle. The tool changes by itself (pointed when steep, flat when flat).
 *  · RIGHT: a tap = a gentle blow; hold 0.35 s and let go = a deep one (the hammer rises while held; hold as long as you like).
 *  · each blow: chips fly, fresh pale stone shows where the boss was cut (PowerWash), the boss shrinks a stage; flat at the face: the gold
 *    line of the blueprint lights along the stone. */
import { slice1On } from '../h165/slice1-bkia.js';   // ── prusa2 ──
import { makeCrew } from './slice2.js';   // ── prusa2 ── יואב and a mason at the bosses (?slice1=0: as 146) ── /prusa2 ──
import { makeZizim, bossesOf } from './m-zizim.js';
import { act3d, DP } from '../h139/act3d.js';
import { craneKit, menofCam } from './act-menof.js';
import { mainFrame, keyStones, cornerFrame, TH } from './geom2.js';
import { setLive, wave } from './world2.js';
import { TITLES, placeName, GIANT, CORNERS } from './site2.js';
import { hebrew, drainDamage } from './kit2.js';

const DEPTH = { high: 1.0, reg: 0.62, low: 0.34, hump: 0.18 };
/** the bosses' places on a stretch's key stones, a giant stretch's or a corner's: [{ p, nrm, face, stone, type, along, F }] */
export function bossSpots(place, kind) {
  const B = bossesOf(kind);
  if (kind === 'corner') {
    const F = cornerFrame(place), K = keyStones(place);
    return B.map(([face, stone, type]) => { const k = K[stone], y = k.y + k.h / 2;
      if (face === 'A') return { face, stone, type, p: F.at(0.6, TH / 2, y), nrm: { x: -1, z: 0 } };
      return { face, stone, type, p: F.at(-TH / 2, -0.6, y), nrm: { x: 0, z: -F.sgn } }; });
  }
  const F = mainFrame(place), K = keyStones(place);
  return B.map(([face, stone, type]) => { const k = K[stone], side = face === 'in' ? -1 : 1;
    return { face, stone, type, p: F.at(k.along, side * TH / 2, k.y + k.h / 2), nrm: { x: F.n.x * side, z: F.n.z * side }, F, along: k.along, L: k.L, y: k.y }; });
}
/** the bosses' camera: before the face, past the scaffold (its poles 4.4 out), a little to the side and over, the boss a little low */
export function bossCam(s) { const side = { x: -s.nrm.z, z: s.nrm.x }; return { eye: [s.p.x + s.nrm.x * 15 + side.x * 4, s.p.y + 3.2, s.p.z + s.nrm.z * 15 + side.z * 4], aim: [s.p.x, s.p.y + 0.9, s.p.z] }; }
/** the boss kit: model Z (m-zizim), spots (bossSpots or the caller's own). o: { onBoss(i, b), onDone(), cam(i) → { eye, aim }, kohen } */
export function bossKit(A, Z, spots, o = {}) {
  const X = A.X, T = A.T, before = new Set(A.G.children);
  const K = { Z, held: null, angY: 0, ang0: Z.ang, ev: 0, done: false, flash: 0, chips: [], meshes: [], loops: [], untie: o.noLoops ? 0 : 0.9, camAt: -1 };
  const weath = new T.Color('#A99A7A'), fresh = new T.Color('#F6EEDA');
  const loopM = A.mat('#C9A86A'), iron = A.mat('#5A5048', { metalness: 0.35 }), wood = A.mat('#8B6A44');
  spots.forEach((s, i) => {
    const d = DEPTH[s.type] || 0.6, g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(1.35, 0.95, 1), new T.MeshStandardMaterial({ color: weath.clone(), roughness: 0.95, flatShading: true }));
    m.castShadow = m.receiveShadow = true; g.add(m); g.position.set(s.p.x, s.p.y, s.p.z); g.rotation.y = Math.atan2(s.nrm.x, s.nrm.z); A.G.add(g);
    m.scale.z = d; m.position.z = d / 2;
    const loop = new T.Mesh(new T.TorusGeometry(0.62, 0.07, 6, 14), loopM); loop.position.z = d * 0.55; g.add(loop); K.loops.push(loop); loop.visible = !o.noLoops;
    K.meshes.push({ g, m, d, s });
  });
  // the chisel (pointed / flat) and the hammer, at the current boss
  const tool = new T.Group(); A.G.add(tool);
  const chisel = new T.Mesh(new T.CylinderGeometry(0.06, 0.09, 1.3, 6), iron); chisel.rotation.x = Math.PI / 2; chisel.position.z = 0.65; tool.add(chisel);
  const tip = new T.Mesh(new T.ConeGeometry(0.09, 0.22, 6), iron); tip.rotation.x = -Math.PI / 2; tip.position.z = -0.1; tool.add(tip);
  const ham = new T.Group(); tool.add(ham); const hh = new T.Mesh(new T.BoxGeometry(0.34, 0.34, 0.6), iron); hh.position.set(0, 0, 1.55); ham.add(hh);
  const hs = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.2, 5), wood); hs.position.set(0, -0.6, 1.55); ham.add(hs);
  K.tool = tool;
  function placeTool() {
    const b = Z.boss; if (!b) { tool.visible = false; return; }
    const q = K.meshes[b.i], left = 1 - (b.at + b.half / 2) / b.stages.length, d = q.d * Math.max(0.06, left);
    tool.visible = true; tool.position.copy(q.g.position); tool.rotation.copy(q.g.rotation);
    tool.translateZ(d + 0.02); tool.rotateX(-(90 - Z.ang) * Math.PI / 180 * 0.8);
    tip.scale.set(Z.steep() ? 1 : 2.4, 1, Z.steep() ? 1 : 0.4);
    const k = K.held ? Math.min(1, (A.t - K.held) / 0.35) : 0; ham.rotation.x = -k * 1.1 + (K.hitT > 0 ? K.hitT * 2.2 : 0);
  }
  function redraw(i) {
    const q = K.meshes[i], b = Z.B[i]; if (!q) return;
    const left = b.done ? 0 : 1 - (b.at + b.half / 2) / b.stages.length, d = q.d * Math.max(0.04, left);
    q.m.scale.z = d; q.m.position.z = d / 2; q.m.visible = !b.done || (b.hump > 0);
    if (b.done) { const h = b.hump > 0 ? 0.08 * b.hump : 0; q.m.scale.set(0.9, 0.8, Math.max(0.02, h)); q.m.position.z = h / 2; }
    q.m.material.color.lerpColors(weath, fresh, Math.min(1, 1 - left + (b.done ? 1 : 0)));
    // rule-67 fix: the FINE stage shows on the stone itself, before the blow — the boss narrows to a neck, its edges pale, and a thin
    // scribed gold line (round 2: a target line, not a crack — Hardspace: Shipbreaker's cut line) rings its foot: what is left now wants a gentle flat blow
    const fine = !b.done && b.stages[b.at] === 'f';
    if (fine) { q.m.scale.x = 0.72; q.m.scale.y = 0.66; q.m.material.color.lerp(new T.Color('#FFF6E0'), 0.35); } else if (!b.done) { q.m.scale.x = q.m.scale.y = 1; }
    if (!q.neck) { q.neck = new T.Mesh(new T.TorusGeometry(0.5, 0.025, 4, 18), new T.MeshBasicMaterial({ color: '#F2D27A' })); q.neck.scale.set(1.25, 0.95, 1); q.neck.position.z = 0.02; q.g.add(q.neck); }
    q.neck.visible = fine && Z.lv >= 2;
  }
  K.cam = (i) => {
    if (o.cam) return o.cam(i);
    return spots[i] ? bossCam(spots[i]) : null;
  };
  function look(i, secs) { const c = K.cam(i); if (!c) return; K.camAt = i; try { X.shot(c.eye, c.aim, secs); } catch (e) { /* */ } if (o.kohen) o.kohen(i); }
  K.claim = (f) => { if (K.done || K.untie > 0 || Z.turning > 0) return null; return f.x < A.W * 0.5 ? 'ang' : 'hit'; };
  K.move = (f) => { if (f.role === 'ang') Z.setAngle(K.ang0 + ((f.y0 - f.y) / DP.slider) * 55); };
  K.down = (f) => { if (f.role === 'ang') K.ang0 = Z.ang; if (f.role === 'hit') K.held = A.t; };
  K.up = (f) => {
    if (f.role === 'ang') { K.ang0 = Z.ang; return; }
    if (f.role !== 'hit') return;
    const deep = K.held != null && A.t - K.held >= 0.35 - 1e-6; K.held = null;
    if (!Z.boss) return;
    Z.blow(deep); K.hitT = 0.18;
  };
  K.frame = (dt) => {
    if (K.done) return;
    if (K.untie > 0) { K.untie -= dt; if (K.untie <= 0) { for (const l of K.loops) l.visible = false; A.snd('rope'); } }
    Z.step(dt); K.hitT = Math.max(0, (K.hitT || 0) - dt); K.flash = Math.max(0, K.flash - dt);
    for (; K.ev < Z.events.length; K.ev++) {
      const e = Z.events[K.ev], q = K.meshes[e.i];
      if (e.k === 'blow' && q) {
        const p = q.g.position, n = spots[e.i].nrm;
        // rule-67 fix: coarse, mid and fine feel different — big chips and a jolt, small chips, then a fine powder with no sparks
        const was = (Z.B[e.i].stages[Math.max(0, e.at - (e.stage ? 1 : 0))] || 'f'), big = was === 'c', fine = was === 'f';
        A.snd(fine ? 'chisel' : e.deep ? 'hammer' : 'chisel'); A.buzz(big ? (e.deep ? 30 : 14) : fine ? 6 : e.deep ? 18 : 10);
        try { if (!fine) X.sparks(p.x + n.x * 0.6, p.y, p.z + n.z * 0.6, big ? (e.deep ? 16 : 8) : e.deep ? 8 : 4); } catch (er) { /* */ }
        try { X.dust(p.x + n.x * 0.6, p.y - 0.2, p.z + n.z * 0.6, big ? 14 : fine ? 4 : 7, big ? 3 : fine ? 1 : 2); if (big && e.deep) X.shake(0.06, 0.12); } catch (er) { /* */ }
        if (e.stage) A.pop(A.W / 2, A.H * 0.42, e.at >= e.of ? '' : '·'.repeat(e.at));
        redraw(e.i);
      }
      if (e.k === 'boss' && q) {
        redraw(e.i); const s = spots[e.i];
        if (s.F && s.L) wave(X, s.F, s.along, s.y + 0.15, s.L + 0.6);
        A.snd(e.pts >= 40 ? 'chime' : 'ui');
        if (o.onBoss) o.onBoss(e.i, Z.B[e.i]);
        if (!Z.done && Z.B[Z.cur] && Z.B[Z.cur].face === Z.B[e.i].face) setTimeout(() => look(Z.cur, 0.7), 350);
      }
      if (e.k === 'turn') { A.hint = 'עוברים אל גב החומה'; look(Z.cur, 1.9); setTimeout(() => { if (A.hint === 'עוברים אל גב החומה') A.hint = ''; }, 2100); }
      if (e.k === 'done') { K.done = true; tool.visible = false; if (o.onDone) setTimeout(() => o.onDone(), 500); }
    }
    placeTool();
  };
  K.draw = () => {
    const b = Z.boss; if (!b || K.untie > 0) return;
    // the fan at the chisel (in the world's screen point)
    const s = spots[b.i], c = A.scr(s.p.x + s.nrm.x * 1.2, s.p.y, s.p.z + s.nrm.z * 1.2), R = 74, a0 = Math.PI * 1.02;
    const toA = (deg) => a0 - ((deg - 15) / 55) * (Math.PI * 0.5);
    const g = A.g, adv = Z.advice();
    const band = (lo, hi, col) => { g.beginPath(); g.moveTo(c.x, c.y); g.arc(c.x, c.y, R, toA(hi), toA(lo)); g.closePath(); g.fillStyle = col; g.fill(); };
    band(15, 45, adv && A.lv === 1 && adv.band === 'flat' ? 'rgba(255,210,90,.55)' : 'rgba(255,246,224,.16)');
    band(45, 70, adv && A.lv === 1 && adv.band === 'steep' ? 'rgba(255,210,90,.55)' : 'rgba(255,246,224,.22)');
    const na = toA(Z.ang); A.seg(c, { x: c.x + Math.cos(na) * (R + 10), y: c.y + Math.sin(na) * (R + 10) }, '#FFF0C8', 4);
    A.text(Z.steep() ? 'תלול' : 'שטוח', c.x - R - 18, c.y - 26, { px: 14 });
    if (A.lv === 1 && adv) A.text(adv.depth === 'deep' ? 'מכה עמוקה' : 'מכה עדינה', c.x - R - 18, c.y - 6, { px: 12, c: '#FFE9A0' });
    // left: the angle's track; right: the hammer (a ring fills while held: deep when full)
    const L = A.left(), Rt = A.right();
    A.rr(L.x - 20, L.y - 90, 40, 180, 14, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.5)', 2);
    const ky = L.y + 80 - ((Z.ang - 15) / 55) * 160; A.disc(L.x, ky, 18, '#FFF0C8', 'rgba(60,40,10,.8)', 3); A.text(`${Math.round(Z.ang)}°`, L.x, ky + 1, { px: 12, stroke: false, c: '#5A3A10' });
    A.text('זווית האזמל', L.x, L.y + 108, { px: 13 });
    const k = K.held != null ? Math.min(1, (A.t - K.held) / 0.35) : 0;
    A.button(Rt.x, Rt.y, 46, '🔨', { fill: k >= 1 ? 'rgba(170,110,20,.8)' : 'rgba(30,20,10,.6)' });
    if (k > 0) { A.g.beginPath(); A.g.arc(Rt.x, Rt.y, 54, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); A.g.lineWidth = 6; A.g.strokeStyle = '#FFD24A'; A.g.stroke(); }
    A.text(k >= 1 ? 'עמוקה: שחררו' : 'הקשה עדינה · החזקה עמוקה', Rt.x, Rt.y + 66, { px: 12 });
    // the bosses' row (done ones in their grade's colour)
    const n = Z.B.length; Z.B.forEach((q, i) => A.disc(A.W / 2 + (i - (n - 1) / 2) * 26, 174, 9, q.done ? (q.pts >= 40 ? '#FFD24A' : q.pts >= 20 ? '#E8E0C8' : '#B89A7A') : i === Z.cur ? 'rgba(255,240,200,.5)' : 'rgba(30,20,10,.5)', 'rgba(255,235,190,.7)', 2));
  };
  K.start = () => { look(0, 1.0); };
  K.dispose = () => { for (const c of [...A.G.children]) if (!before.has(c)) A.G.remove(c); };
  return K;
}

export const ZIZIM_ACT = {
  icon: '⚒', title: TITLES.zizim,
  walkLine: (m) => `${TITLES.zizim} · ${placeName(m.place)}`,
  stand(m) { const corner = CORNERS.includes(m.place), F = corner ? cornerFrame(m.place) : mainFrame(m.place); if (!F) return null; const p = corner ? F.at(8, -8) : F.at(0, -9); return { x: p.x, z: p.z, face: [F.c.x, F.c.z] }; },
  prepare() {},
  make(m, X) {
    const place = m.place, lv = m.lv | 0 || 1, corner = CORNERS.includes(place), kind = corner ? 'corner' : GIANT.includes(place) ? 'giant' : 'stretch';
    const st = X.M.st;
    let Z = null, B = null, C = null, phase = corner ? 'crane' : 'bosses', W = null, wev = 0;   // (W: the crew, prusa2)
    const dref = { ev: 0 };
    const kohenAt = (i) => { const s = B && bossSpots(place, kind)[i]; if (!s) return; try { const low = s.stone === 0; X.kohen(low); if (low) X.hero.setPos(s.p.x + s.nrm.x * 2.2, s.p.z + s.nrm.z * 2.2, Math.atan2(-s.nrm.x, -s.nrm.z)); } catch (e) { /* */ } };
    const startBosses = (A) => {
      Z = makeZizim({ lv, kind }); A.model = Z; A.ev = 0; phase = 'bosses';
      B = bossKit(A, Z, bossSpots(place, kind), { kohen: slice1On() ? null : kohenAt,   /* (prusa2: the mason on the scaffold does it) */
        onBoss: () => { const n = Z.B.filter((q) => q.done).length; A.hint = n === Z.B.length ? '' : Z.B[Z.cur] && Z.B[Z.cur].type === 'high' ? 'זיז גבוה: הרבה לחצוב' : Z.B[Z.cur] && Z.B[Z.cur].type === 'low' ? 'זיז נמוך: מעט לחצוב' : ''; },
        onDone: () => { const r = Z.result(); A.finish(r, { humps: r.humps, cornerStones: C ? C.M.stones : [] }); } });
      B.start();
      // ── prusa2 ── the crew at the bosses: a mason with the chisel at a high boss (on a plank), the child's kohen at a low one; יואב beside
      if (slice1On()) try {
        W = makeCrew(A, X); W.man('yoav', 'banai-chason'); W.man('mason', 'uman-bniya', 'idle', '23-patish-v4'); W.man('m2', 'naar-avoda', 'hammer', '24-makevet-v4');
        W.plank = new A.T.Mesh(new A.T.BoxGeometry(3.2, 0.25, 1.4), A.mat('#8B6A44')); A.G.add(W.plank);
        W.say('start', 'הזיזים עזרו להרים את האבן. עכשיו מסתתים אותם: קודם מכות חזקות, בסוף עדינות', 4200);
      } catch (e) { console.warn('prusa2 zizim crew', e); W = null; }
      // ── /prusa2 ──
      A.hint = lv === 1 ? 'שמאל: זווית האזמל. ימין: הקשה עדינה, או החזקה למכה עמוקה' : lv === 2 ? 'השלב הדק קפדני: רק מכה עדינה ושטוחה' : 'מהקצה פנימה: ליד הפינה רק מכות עדינות';
    };
    const def = {
      build(A) {
        hebrew(A);
        const F = corner ? cornerFrame(place) : mainFrame(place); A.stand = F.at(0, -9);
        if (corner) {
          setLive({ place, n: 0 });
          const KS = keyStones(place), clv = Math.min(2, st.lv.menof || 1);
          C = craneKit(A, F, KS.map((k) => ({ ...k })), { lv: clv, from: 'over',
            cam: (i) => menofCam(F, KS[i], -1),
            onDone: () => { C.dispose(); setLive({ place, n: 2 }); setTimeout(() => startBosses(A), 600); } });
          C.crane.kohen(X);
        } else setLive({ place, n: keyStones(place).length, bosses: false });
      },
      cam() { const F = corner ? cornerFrame(place) : mainFrame(place), s = keyStones(place)[0]; if (corner) return menofCam(F, s, -1); const q = bossSpots(place, kind)[0]; return bossCam(q); },
      ready(A) { if (corner) A.hint = 'קודם שתי אבני הפינה: מורידים אותן בעגורן'; else startBosses(A); },
      claim(f, A) { const K = phase === 'crane' ? C : B; if (!K) return null; const r = K.claim(f); if (r && K.down) K.down(f, A); return r; },
      move(f) { const K = phase === 'crane' ? C : B; if (K) K.move(f); },
      up(f) { const K = phase === 'crane' ? C : B; if (K) K.up(f); },
      frame(dt, A) {
        if (phase === 'crane' && C) { C.frame(dt); drainDamage(A, C.M, dref); return; }
        if (B) { B.frame(dt); A.drain(Z, () => A.at()); if (W) try { crewFrame(dt, A); } catch (e) { globalThis.__W2E = String(e && e.stack); } }
      },
      draw(g, A) { if (phase === 'crane' && C) C.draw(); else if (B) B.draw(); A.text(`${TITLES.zizim} · ${placeName(place)}`, A.W / 2, 150, { px: 14 }); },
      at() { const s = Z && Z.boss ? bossSpots(place, kind)[Z.cur] : bossSpots(place, kind)[0]; return s ? { x: s.p.x, y: s.p.y, z: s.p.z } : null; },
      dbg() { return { phase, cur: Z ? Z.cur : -1, stage: Z ? Z.stage() : null, adv: Z ? Z.advice() : null, steep: Z ? Z.steep() : null, bdone: Z ? Z.B.filter((q) => q.done).length : 0, ang: Z ? Z.ang : 0, pts: Z ? Z.pts : 0, turning: Z ? Z.turning : 0, untie: B ? B.untie : 0, crane: C && !C.done ? { i: C.M.i, phase: C.M.phase, h: +C.M.h.toFixed(2) } : null }; },
      dispose() { setLive(null); try { W && W.dispose(); } catch (e) { /* */ } },
    };
    // ── prusa2 ── where the crew stands at the current boss, and what each blow does to them
    function crewFrame(dt, A) {
      const sp = bossSpots(place, kind), i = Z.boss ? Z.cur : Math.max(0, Z.cur - 1), s = sp[Math.min(i, sp.length - 1)]; if (!s) return W.frame(dt);
      const n = s.nrm, side = { x: -n.z, z: n.x };   /* (the camera's side, so יואב stands in its view) */
      const gy = (x, z) => A.ground(x, z), at = (k, o, dy) => { const x = s.p.x + n.x * o + side.x * k, z = s.p.z + n.z * o + side.z * k; return { x, y: dy == null ? gy(x, z) : dy, z }; };
      const deck = s.p.y - 1.45, up = true, dk = deck;   // (A.ground at the wall's face hits the wall itself: the scaffold's deck is taken from the boss)
      W.put('mason', at(-1.15, 0.75, dk), at(-0.1, 0, s.p.y));   // (beside the boss, not in front of it: the boss and the chisel stay in view)
      W.plank.visible = up; W.plank.scale.set(3.2, 1, 1); { const c = at(-0.3, 1.3, deck - 0.13); W.plank.position.set(c.x, c.y, c.z); } W.plank.rotation.y = Math.atan2(n.x, n.z);
      W.put('yoav', at(2.5, 1.5, dk), at(0, 0.8, s.p.y));
      W.put('m2', at(-4.6, 1.0, dk), at(-4.6, 0, s.p.y));
      for (; wev < Z.events.length; wev++) {
        const e = Z.events[wev];
        if (e.k === 'blow') try { W.men.mason.play('hammer', { restart: true, once: true }); } catch (er) { /* */ }
        if (e.k === 'blow' && Z.boss && Z.B[Z.cur].stages[Z.B[Z.cur].at] === 'f') W.say('fine', 'עכשיו נשאר מעט. מכה עדינה ושטוחה, אחרת נשבר', 3200);
        if (e.k === 'boss') { const nd = Z.B.filter((q) => q.done).length; W.cheer(['yoav']); W.say(nd >= Z.B.length ? 'all' : nd === 1 ? 'one' : '', nd >= Z.B.length ? 'כל הזיזים ירדו. הקיר חלק, כאילו נולד ככה' : nd === 1 ? 'זיז אחד ירד. רואה איך הקיר נהיה חלק?' : 'עוד אחד ירד', 2600); }
        if (e.k === 'turn') W.say('turn', 'עוברים לצד השני של החומה. גם שם יש זיזים', 2600);
      }
      W.frame(dt);
    }
    // ── /prusa2 ──
    return act3d(m, X, def);
  },
};
