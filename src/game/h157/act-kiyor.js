/* ── build 157 ── h157/act-kiyor.js — station 4 "קידוש ידיים ורגליים" in the world (rules: m-kiyor.js; detail round 2 §ג).
 * Zevachim 19b / Tamid 1:4: "מניח ידו הימנית על גבי רגלו הימנית, וידו השמאלית על גבי רגלו השמאלית, ומקדש".
 *  · WHAT IS SEEN: the kiyor the child built in stage 12 (first use: the gold flash "הכיור שבנית"), lit by the torch on its stand; the
 *    camera fixed, a little high so the thumbs never hide the feet. Two hands (drawn 72 dp above each thumb) and the two feet's gold rings.
 *  · BOTH THUMBS: each thumb drags its hand onto its foot (left = left); within 48 dp it LOCKS (click + short buzz) and stays locked.
 *    Both locked and both thumbs down → the kohen bends by himself, the water runs 1.2 s; lifting a thumb mid-wash = a splash (light).
 *  · LEVEL B: first the mukhni (Yoma 37a: the wheel that raises the kiyor from the well): the right thumb turns the wheel, each 45° a
 *    tick; too fast = the water sloshes over (light damage); the left thumb holds the brake, or it sinks back slowly.
 *  · LEVEL C: first the spigot: the water's level is read on the kiyor itself (the 12 spigots round it), the child taps the highest one
 *    under the water (a full stream); a lower one runs strong but the next kohen will lack (20); a dry one gives nothing. */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai ──
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { makeKiyor, KIY, SPIGOTS } from './m-kiyor.js';
import { act3d, DP } from '../h139/act3d.js';
import { SB, FL, kohenMesh, torchMesh, onStand, flick, visitN, midSave, midGet, finishAct, lift, sideOf, quiet } from './kit157.js';
import { TITLES } from './plan157.js';

export const KIYOR_ACT = {
  icon: '💧', title: TITLES.kiyor,
  walkLine: () => `${TITLES.kiyor} · לכו אל הכיור`,
  stand() { const s = SB.kiyor.stand; return { x: s.x, z: s.z, face: [SB.kiyor.x, SB.kiyor.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const K = makeKiyor({ lv, n: visitN(X, m) });
    { const d = midGet({ X }, 'kiyor'); if (d) K.restore(d); }
    let kohen = null, torch = null, stream = null, bowl = null, ev = 0, wheelA = 0, crankF = null, tickN = 0, washT = 0, readyT = 0, GY = FL;   // (GY: the step he stands on, 1.5 over the court: the rings and his hands were at the court's floor, in the empty air before the steps)
    const hand = { L: null, R: null };
    const feet = (A) => { const s = SB.kiyor.stand; const y = GY + 0.2; const w7 = GOVA1 ? 0.5 : 1.0, l = A.scr(s.x - 0.2, y, s.z - w7), r = A.scr(s.x - 0.2, y, s.z + w7); return l.x < r.x ? { L: l, R: r } : { L: r, R: l }; };
    const def = {
      build(A) { A.hintY = 52;
        A.model = K;
        const s = SB.kiyor.stand;
        if (GOVA1) try { const g = A.ground(s.x, s.z); if (Number.isFinite(g) && Math.abs(g - FL) < 4) GY = g; } catch (e) { /* */ }
        kohen = kohenMesh(A); kohen.position.set(s.x, GY, s.z); kohen.rotation.y = Math.atan2(SB.kiyor.x - s.x, SB.kiyor.z - s.z);
        torch = torchMesh(A, { i: 14, dist: 12 }); torch.position.set(s.x + 1, FL, s.z - (GOVA1 ? 4.5 : 3.5)); onStand(A, torch);
        { const t2 = torchMesh(A, { i: 26, dist: 16 }); t2.position.set(SB.kiyor.x + (GOVA1 ? 5.5 : 3.5), FL + 2.5, SB.kiyor.z + (GOVA1 ? 3.2 : 4)); onStand(A, t2, 2.5); A.t2 = t2; }   // (the kiyor's own torch on its stand: the bronze must be seen at night)
        stream = new A.T.Mesh(new A.T.CylinderGeometry(0.12, 0.18, 3, 8), new A.T.MeshStandardMaterial({ color: '#9CD2F0', transparent: true, opacity: 0, emissive: '#2A5A7A', emissiveIntensity: 0.6 }));
        stream.position.set(GOVA1 ? s.x - 0.42 : SB.kiyor.x + 2.2, GY + 2, SB.kiyor.z); A.G.add(stream);
        // ── bamai-2 ── ("he lays his right hand on his right foot and his left on his left, and washes": his palms are on his feet, and the
        // water falls on them; he stood with hanging arms and the stream fell on empty stones)
        if (GOVA1) { const q = { R: { x: 0, y: 0, z: 0 }, L: { x: 0, y: 0, z: 0 }, axis: { x: 0, y: 0, z: 1 }, palm: true }; kohen.userData.dmutReach = () => { if (K.bend < 0.2) return null; const y = GY + 0.42; q.R.x = q.L.x = s.x - 0.4; q.R.y = q.L.y = y; q.R.z = s.z - 0.24; q.L.z = s.z + 0.24; return q; }; }
        bowl = A.cyl(2.2, 0.6, A.mat('#B8873A', { metalness: 0.6, roughness: 0.4 })); bowl.position.set(SB.kiyor.x, FL + (lv === 2 ? -3 : 3.2), SB.kiyor.z); bowl.visible = lv === 2;
        A.stand = { x: s.x, z: s.z };
        quiet(true, { x0: -80, x1: -40, z0: 0, z1: 40 }, 0.6);
        // "בנית את זה": the first use of the kiyor he built
        try { const st = X.M.st; if (!st.firstUse.kiyor) { st.firstUse.kiyor = 1; setTimeout(() => { try { X.perfect('הכיור שבנית', { x: SB.kiyor.x, y: FL + 4, z: SB.kiyor.z }); } catch (e) { /* */ } }, 1200); } } catch (e) { /* */ }
      },
      cam() { const s = SB.kiyor.stand; return GOVA1 && lv === 1 ? { eye: [s.x + 4.3, GY + 3.9, s.z - 3.9], aim: [s.x - 0.5, GY + 1.35, s.z + 0.1] } : { eye: SB.kiyor.cam.eye, aim: SB.kiyor.cam.aim }; },   // (the windlass's posts stood between the eye and him)
      ready(A) {
        A.hint = K.phase === 'lift' ? 'ימין: מסובבים את גלגל המוכני, לאט. שמאל: מחזיקים את הבלם' : K.phase === 'spigot' ? 'הסתכלו על גובה המים בכיור, והקישו על הדד הגבוה ביותר שמתחת למים' : 'שני האגודלים: כל יד אל הרגל שלה. כשהן ננעלות, מחזיקים';
        try { X.polarUp(true); } catch (e) { /* */ }
      },
      claim(f, A) {
        if (K.done) return null;
        if (K.phase === 'lift') { if (f.x > A.W / 2) { crankF = f; f.data = { a: Math.atan2(f.y - wheelC(A).y, f.x - wheelC(A).x) }; return 'crank'; } K.hold(true); return 'brake'; }
        if (K.phase === 'spigot') { const i = spigotAt(f, A); if (i >= 0) { const r = K.chooseSpigot(i); A.snd(r === 'dry' ? 'ui' : 'splash'); if (r === 'dry') A.pop(f.x, f.y - 30, 'הדד יבש: המים נמוכים ממנו', '#DDE6FF'); } return null; }
        const F0 = feet(A), r0 = sideOf(A, f, (F0.L.x + F0.R.x) / 2, 'handL', 'handR'); if (!r0) return null;
        const side = r0.slice(-1);
        hand[side] = { x: f.x, y: f.y - lift(f.y) };
        K.thumb(side, true); f.role = 'hand' + side; reach(f, A);
        return 'hand' + side;
      },
      move(f, A) {
        if (f.role === 'crank') { const c = wheelC(A), a = Math.atan2(f.y - c.y, f.x - c.x); let da = a - f.data.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; f.data.a = a; f.data.da = (f.data.da || 0) + da; return; }
        if (f.role === 'handL' || f.role === 'handR') {
          const side = f.role.slice(-1), H = K.hands[side];
          if (H.locked) return;
          hand[side] = { x: f.x, y: f.y - lift(f.y) }; reach(f, A);
        }
      },
      up(f, A) {
        if (f.role === 'brake') K.hold(false);
        if (f.role === 'crank') crankF = null;
        if (f.role === 'handL' || f.role === 'handR') {
          const side = f.role.slice(-1), H = K.hands[side];
          if (!H.locked) { reach(f, A); if (!K.hands[side].locked) { hand[side] = null; A.pop(f.x, f.y - 90, 'היד לא על הרגל: עוד פעם', '#DDE6FF'); } }
          K.thumb(side, false);
        }
      },
      frame(dt, A) {
        if (crankF && crankF.data) { K.crank(crankF.data.da || 0, dt); wheelA += crankF.data.da || 0; crankF.data.da = 0; } else K.crank(0, dt);
        K.step(dt);
        if (bowl) { bowl.visible = K.lv === 2; bowl.position.y = FL - 3 + 6.2 * K.h; }
        const washing = K.phase === 'wash';
        if (washing) { washT -= dt; if (washT <= 0) { washT = 0.18; const need = K.stream === 'strong' ? KIY.WASH : KIY.WASH_WEAK; try { X.play('xpTick', { n: 1 + Math.min(7, Math.floor(8 * K.wash / need)) }); } catch (er) { /* */ } } }
        if (readyT > 0) readyT -= dt;
        stream.material.opacity = washing ? 0.75 : 0;
        kohen.rotation.x = 0; if (TNUOT) { kohen.userData.own7 = !A.joy7; if (!A.joy7) kohen.userData.dmutAct = K.bend > 0.2 ? 'bent' : null; } else { kohen.children[0].rotation.x = -0.5 * K.bend; kohen.position.y = FL - 0.3 * K.bend; }
        flick(torch, A.t); if (A.t2) flick(A.t2, A.t + 0.7);
        for (; ev < K.events.length; ev++) {
          const e = K.events[ev];
          if (e.k === 'tick') { A.snd('mukhni'); A.buzz(6); try { X.play('xpTick', { n: (tickN++ % 8) + 1 }); } catch (er) { /* */ } }   // rule 67 r1 (Gemini: Cooking Mama / Overcooked): each tick a step up the ladder
          if (e.k === 'spill') { A.snd('splash'); try { X.dust(SB.kiyor.x, FL + 1, SB.kiyor.z, 10, 2); } catch (er) { /* */ } }
          if (e.k === 'up') { A.hint = 'הכיור למעלה. עכשיו כל יד אל הרגל שלה'; A.snd('chime'); midSave(A, 'kiyor', K.snapshot()); }
          if (e.k === 'spigot') { A.hint = e.r === 'full' ? 'זרם מלא, והמים נשארים לבאים אחריכם. עכשיו הידיים' : 'זרם חזק, אבל הבא אחריכם יחסר. עכשיו הידיים'; midSave(A, 'kiyor', K.snapshot()); }
          if (e.k === 'lock') { A.pop(feet(A)[e.side].x, feet(A)[e.side].y - 30, 'ננעל ✓', '#FFE9A0'); try { X.play('xpTick', { n: (K.hands.L.locked && K.hands.R.locked) ? 5 : 2 }); } catch (er) { /* */ } }
          if (e.k === 'bend') { A.hint = 'שתי הידיים במקום. מחזיקים… הכהן מתכופף'; readyT = 0.9; try { X.play('chime'); } catch (er) { /* */ } A.buzz(10); }   // rule 67 r1 (ChatGPT): a clear moment of 'ready' before the bend
          if (e.k === 'wash') { A.snd('splash'); A.hint = 'המים זורמים. לא להרים אגודל'; }
          if (e.k === 'splash') A.pop(A.W / 2, A.H / 2, 'התיז! מחזירים את היד ורוחצים שוב', '#DDE6FF');
          if (e.k === 'washed' && e.gold) { try { X.sparks(SB.kiyor.stand.x, FL + 1, SB.kiyor.stand.z, 16); } catch (er) { /* */ } }
          if (e.k === 'done') { const r = K.result(); finishAct(A, r, r.out, 'ידיים ורגליים קדושות'); }
        }
        A.drain(K, () => A.at());
      },
      draw(g, A) {
        const F = feet(A);
        if (K.phase === 'hands' || K.phase === 'bend' || K.phase === 'wash' || K.phase === 'rewash') {
          for (const s of ['L', 'R']) {
            const locked = K.hands[s].locked;
            if (readyT > 0 && locked) A.disc(F[s].x, F[s].y, KIY.LOCK * (1.2 + 0.5 * (0.9 - readyT)), 'rgba(255,210,90,0)', `rgba(255,220,120,${(readyT / 0.9).toFixed(2)})`, 4);
            A.disc(F[s].x, F[s].y, Math.min(KIY.LOCK, Math.max(26, 0.48 * Math.hypot(F.L.x - F.R.x, F.L.y - F.R.y))), locked ? 'rgba(255,210,90,.35)' : s === 'L' ? 'rgba(120,200,255,.16)' : 'rgba(255,233,160,.16)', locked ? '#FFD24A' : s === 'L' ? '#8FD0FF' : '#FFE9A0', 4);
            A.text(s === 'L' ? 'רגל שמאל' : 'רגל ימין', F[s].x + (s === 'L' ? -76 : 76), F[s].y + 6, { px: 13 });
            const h = hand[s]; if (h) A.text(s === 'L' ? '🤚' : '✋', h.x, h.y, { px: 40, stroke: false });
            else if (!locked) { const c = s === 'L' ? A.left() : A.right(); A.text(s === 'L' ? '🤚' : '✋', c.x, c.y, { px: 40, stroke: false }); A.hand(c.x, c.y); }
          }
          if (K.phase === 'wash') { const need = K.stream === 'strong' ? KIY.WASH : KIY.WASH_WEAK; A.rr(A.W / 2 - 80, 180, 160 * Math.min(1, K.wash / need), 8, 4, '#9CD2F0'); }
        }
        if (K.phase === 'lift') {
          const c = wheelC(A); A.disc(c.x, c.y, 56, 'rgba(30,20,10,.55)', '#C9A86A', 6);
          for (let i = 0; i < 8; i++) { const a = wheelA + i * Math.PI / 4; A.seg({ x: c.x, y: c.y }, { x: c.x + Math.cos(a) * 56, y: c.y + Math.sin(a) * 56 }, '#C9A86A', 4); }
          A.text('גלגל המוכני ↻', c.x, c.y + 78, { px: 13 });
          const L = A.left(); A.button(L.x, L.y, 40, '✋', { label: 'בלם', fill: A.has('brake') ? 'rgba(192,138,26,.8)' : undefined });
          if (K.slosh > 0.5) A.text('המים מתנדנדים… לאט!', A.W / 2, 190, { px: 16, c: '#FFD0A0' });
        }
        if (K.phase === 'spigot') drawSpigots(A);
      },
      at() { return { x: SB.kiyor.x, y: FL + 3, z: SB.kiyor.z }; },
      dispose() { quiet(false); },
      dbg() { return { phase: K.phase, h: +K.h.toFixed(2), locked: [K.hands.L.locked, K.hands.R.locked], pts: K.pts, done: K.done, water: K.water, best: K.bestSpigot() }; },
    };
    /** the hand, or the finger itself, on the foot: both count (a child puts his finger on the foot he sees) */
    function reach(f, A) {
      const side = f.role.slice(-1); if (K.hands[side].locked) return;
      const ft = feet(A)[side], d = Math.min(Math.hypot(f.x - ft.x, f.y - lift(f.y) - ft.y), Math.hypot(f.x - ft.x, f.y - ft.y));
      if (d <= KIY.LOCK) { K.place(side, d); hand[side] = { x: ft.x, y: ft.y }; A.snd('tap'); A.buzz(12); }
    }
    const wheelC = (A) => ({ x: A.W - 130, y: A.H - 150 });
    // the kiyor's 12 spigots round its rim, drawn as the kiyor seen from the side (its own water inside it: no floating gauge)
    function spigotXY(A, i) { const cx = A.W * 0.5, top = 200, h = A.H - 330; const side = i % 2 ? 1 : -1; return { x: cx + side * 70, y: top + (1 - SPIGOTS[i]) * h }; }
    function spigotAt(f, A) { for (let i = 0; i < SPIGOTS.length; i++) { const p = spigotXY(A, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 30) return i; } return -1; }
    function drawSpigots(A) {
      const cx = A.W * 0.5, top = 200, h = A.H - 330;
      A.rr(cx - 60, top - 10, 120, h + 20, 18, 'rgba(184,135,58,.85)', '#FFE9A0', 3);
      const wy = top + (1 - K.water) * h; A.rr(cx - 54, wy, 108, top + h - wy + 6, 10, 'rgba(110,170,220,.75)');
      for (let i = 0; i < SPIGOTS.length; i++) { const p = spigotXY(A, i); A.disc(p.x, p.y, 14, '#8A5A1A', '#FFE9A0', 2); A.text('◉', p.x, p.y, { px: 12, stroke: false, c: '#FFE9A0' }); }
    }
    const act = act3d(m, X, def);
    act.bot = () => ({ K, feet: () => null });
    return act;
  },
};
void DP;
