/* ── build 139 ── h139/act-bkia.js — minigame 1 "מבקעים את הסלע + המצפן" in the world (spec v6 §3.1, §12.1; the rules: m-bkia.js).
 * The rock stands at its station (BOOK.s01.site: sw:rock, the quarry n:quarry, later e:rock / n:rock); the camera over the shoulder,
 * 35° over the rock, the rock about 60 % of the screen. The model's frame is the screen's: its middle is the rock's top as projected,
 * the grain a texture band across it, the compass's gold line through the middle.
 *  · LEFT, the compass ring (160 dp, bottom-left): turn it, the gold line turns on the rock; releasing LOCKS the angle (a click) and
 *    the crack's forecast shows at once; touch again to correct until the first tool is down. From level B, once the first tool is
 *    down, the left corner is the BELLOWS (a 2-D slider: the direction is the wind, the distance its strength).
 *  · RIGHT, the wedges (objects): drag one from the tray to the channel on the gold line (snap 48 dp) and tap it in (1 shallow, 2–3 in
 *    range, 4 a chip). Level A: the separation blow, a slider bottom-right — pull the hammer back, release to strike; the needed force a
 *    band on the slider (its centre 80 % less 5 points per wedge in range). Levels B, C: the fire spots (tap), the waterskin (drag, let
 *    go over the rock).
 *  · the split stays in the world (world3d.js: the rock down to its level, a cut floor with the break line, a block ready to drag). */
import { BOOK } from '../world/grid.js';
import { makeBkia, BKIA } from './m-bkia.js';
import { act3d, boulderGeo, DP } from './act3d.js';

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
const D2R = Math.PI / 180;
export function rockSpot(station) {
  const e = ST(station) || ST('sw:rock');
  if (station === 'n:quarry') return { x: e.x - 14, z: e.z + 22, r: 4.6 };   // (the quarry's face: a block cut out of the bedrock beside the yard)
  return { x: e.x, z: e.z, r: 5.6 };
}
export const BKIA_ACT = {
  icon: '⛏', title: 'מבקעים את הסלע',
  walkLine: (m, X) => { const w = X.M && X.M.stationOf('bkia'); return w && w.station === 'n:quarry' ? 'אל המחצבה: מבקעים גוש לחומה' : 'אל הסלע: מבקעים אותו למפלס'; },
  stand(m, X) { const w = X.M.stationOf('bkia') || { station: 'sw:rock' }, R = rockSpot(w.station); const L = Math.hypot(R.x, R.z) || 1; const bx = -R.x / L, bz = -R.z / L; return { x: R.x + bx * 9, z: R.z + bz * 9, face: [R.x, R.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, frame = null;
    const S = { almost: null, split: null, splitT: 0, wind: null, heatPts: [], tray: [], drag: null, ring: 0, blow: 0, water: null, crackA: 0 };
    const def = {
      build(A) {
        const R = rockSpot(A.station || 'sw:rock'), y0 = A.ground(R.x, R.z);
        A.rock = R; A.stand = { x: R.x, z: R.z };
        const stone = A.mat(A.region === 'n' ? '#B9AC93' : '#C8B898', { flatShading: true });
        const rock = new A.T.Mesh(boulderGeo(A.T, R.r, (m.lv * 13 + R.x) | 0, 0.62), stone); rock.position.set(R.x, y0 + R.r * 0.28, R.z); if (rock.geometry.userData.vcol) { rock.material = rock.material.clone(); rock.material.vertexColors = true; rock.material.flatShading = false; }   /* ── prusa1 ── */ rock.castShadow = rock.receiveShadow = true; A.G.add(rock);
        A.rockMesh = rock; A.top = y0 + R.r * 0.28 + R.r * 0.62 * 0.9;
        // the two halves (shown at the split), and the wedges' meshes (placed on the line)
        A.halves = [0, 1].map((i) => { const h = new A.T.Mesh(boulderGeo(A.T, R.r * 0.62, 7 + i * 5, 0.85), stone); h.visible = false; h.castShadow = true; A.G.add(h); return h; });
        A.wedges = [];
      },
      cam(A) { const R = A.rock, L = Math.hypot(R.x, R.z) || 1, bx = -R.x / L, bz = -R.z / L, sx = -bz, sz = bx, y = A.top; return { eye: [R.x + bx * 15 + sx * 3, y + 10.5, R.z + bz * 15 + sz * 3], aim: [R.x - bx * 1.2, y - 1.2, R.z - bz * 1.2] }; },
      ready(A) {
        const R = A.rock, c = A.scr(R.x, A.top, R.z);
        // the rock's half width on the screen, along the screen's x (the model's span: the frame's half length)
        const L = Math.hypot(R.x, R.z) || 1, sx = R.z / L, sz = -R.x / L;
        const e1 = A.scr(R.x + sx * R.r, A.top, R.z + sz * R.r), e2 = A.scr(R.x - sx * R.r, A.top, R.z - sz * R.r);
        const span = Math.max(80, Math.min(260, Math.abs(e1.x - e2.x) * 0.36));
        frame = { c, span };
        M = makeBkia({ lv: A.lv, region: A.region === 'n' ? 'n' : A.region, seed: ((X.M.st.plays[m.id] | 0) + 1) * 17 + A.lv, span, bridge: true });
        A.model = M; M.setAngle(M.grain + (M.grain > 0 ? -38 : 38));   // (the line starts well off the grain: finding it is the work)
        S.tray = Array.from({ length: M.nW }, (_, i) => i);
        A.bot = { bridge: () => (S.almost ? bridgeScr() : null), ring: () => A.left(), right: () => A.right(), slot: (i) => slotScr(i), tray: (i) => trayAt(A, i), fire: (i) => toScr(M.fires[i].u, M.grainV(M.fires[i].u)), weak: () => { const w = M.weakAt(); return w ? toScr(w.u, w.v) : null; }, c: () => frame.c };
        A.hint = 'סובבו את טבעת המצפן עד שהקו הזהוב יושב על העורק, ועזבו כדי לנעול';
      },
      claim(f, A) {
        if (!M || M.split) return null;
        // build 152 (ב3): the last point of resistance — anywhere near it, one blow
        if (M.almost) { if (S.almost && S.almost.t > 0.5 && A.dist(f, bridgeScr()) <= 48) return 'strike'; return null; }
        const Lc = A.left(), Rc = A.right();
        // the left corner: the ring (before the first tool), the bellows (B, C after the first tool)
        if (A.dist(f, Lc) <= 96) {
          if (!M.compassFinal) { S.ring = Math.atan2(f.y - Lc.y, f.x - Lc.x); return 'ring'; }
          if (M.lv >= 2 && M.weak && !M.water) { f.data = { x0: f.x, y0: f.y }; return 'bellows'; }
        }
        // the right corner: the blow slider (A) or the waterskin (B, C)
        if (Math.abs(f.x - Rc.x) <= 48 && f.y >= Rc.y - 110 && f.y <= Rc.y + 100) {
          if (M.blowable()) return 'blow';
          if (M.lv >= 2 && M.weak && !M.water) { S.drag = { kind: 'water', x: f.x, y: f.y }; return 'water'; }
        }
        // a placed wedge: tap it in
        for (const w of M.wedges) { const p = slotScr(w.slot); if (A.dist(f, p) <= DP.target / 2 + 6) { f.data = { slot: w.slot }; return 'tapWedge'; } }
        // a wedge in the tray
        for (let i = 0; i < S.tray.length; i++) { const p = trayAt(A, i); if (A.dist(f, p) <= DP.target / 2 + 4) { if (!M.locked) { A.hint = 'קודם נועלים את המצפן: עוזבים את הטבעת'; return null; } S.drag = { kind: 'wedge', i, x: f.x, y: f.y }; return 'wedge'; } }
        // a fire spot (B, C)
        if (M.lv >= 2 && !M.fire) for (const F of M.fires) { const p = toScr(F.u, M.grainV(F.u)); if (A.dist(f, p) <= DP.target / 2 + 4) { f.data = { i: F.i }; return 'fire'; } }
        return null;
      },
      move(f, A) {
        if (f.role === 'ring') { const Lc = A.left(), a = Math.atan2(f.y - Lc.y, f.x - Lc.x); let d = (a - S.ring) / D2R; if (d > 180) d -= 360; if (d < -180) d += 360; S.ring = a; M.turn(d); }
        else if (f.role === 'wedge' || f.role === 'water') { S.drag.x = f.x; S.drag.y = f.y; }
      },
      up(f, A) {
        if (f.role === 'strike') { const e = M.strike(); if (e) { A.snd('hammer'); A.buzz(35); try { X.shake(0.35, 0.45); } catch (er) { /* */ } } return; }
        if (f.role === 'ring') { const e = M.release(); A.snd('tap'); A.buzz(12); if (e) A.hint = e.grade === 'perfect' ? 'הקו על העורק. עכשיו הכלי הראשון' : e.grade === 'good' ? 'קרוב. אפשר לתקן, או להמשיך' : 'הקו רחוק מהעורק: הסדק יסטה. סובבו שוב'; if (M.lv >= 2 && e) A.hint += M.lv === 3 ? '. שני טריזים, ואז אש' : '. הקישו על נקודת מדורה'; else if (e) A.hint += '. גררו טריז אל הקו'; }
        else if (f.role === 'wedge') {
          const p = { x: f.x, y: f.y - DP.lift }; let best = -1, bd = DP.snap;
          M.slots().forEach((u, slot) => { if (M.wedges.some((w) => w.slot === slot)) return; const q = slotScr(slot), d = A.dist(p, q); if (d <= bd) { bd = d; best = slot; } });
          if (best >= 0 && M.place(best)) { S.tray.splice(S.drag.i, 1); A.snd('wedge'); addWedge(A, best); A.hint = M.wedges.length === 1 ? 'הקישו על הטריז: 2 או 3 הקשות הן בטווח, 4 שוברות שבב' : A.hint; }
          S.drag = null;
        } else if (f.role === 'tapWedge') {
          if (A.dist(f, { x: f.x0, y: f.y0 }) > 30) return;
          const e = M.tap(f.data.slot); if (!e) return;
          const w = A.wedges.find((x) => x.slot === f.data.slot); if (w) sinkWedge(A, w);
          A.snd(e.k === 'chip' ? 'chip' : 'chisel'); A.buzz(e.k === 'chip' ? 30 : 10);
          const p = slotScr(f.data.slot);
          if (e.k === 'tap') A.pop(p.x, p.y - 40, e.inRange ? `${Math.round(e.depth * 100)}% בטווח` : `${Math.round(e.depth * 100)}%`, e.inRange ? '#FFE07A' : '#FFFFFF');
          if (M.allPlaced() && M.wedges.every((w) => w.taps >= 2 || w.chipped)) A.hint = M.blowable() ? 'משכו את הפטיש אחורה במחוון, ועזבו בכוח שבפס' : M.lv === 3 ? 'הקישו על נקודת מדורה' : A.hint;
          try { const w3 = wedgeWorld(A, f.data.slot); X.sparks(w3.x, w3.y + 0.3, w3.z, 8); } catch (er) { /* */ }
        } else if (f.role === 'blow') {
          const k = Math.max(0, Math.min(1, (f.y - f.y0) / DP.slider)); S.blow = 0;
          const e = M.blow(k); if (!e) return;
          A.snd('thud'); A.buzz(25); try { X.shake(0.2, 0.4); } catch (er) { /* */ }
          if (e.k === 'weak') { A.hint = e.chip ? 'שלוש מכות חלשות: שבב. מכה חזקה יותר' : 'חלש מדי: הסדק לא נפתח. עוד פעם, חזק יותר'; const at = A.at(); X.dust(at.x, at.y, at.z, 6, 2); }
        } else if (f.role === 'fire') { const e = M.light(f.data.i); if (e) { A.snd('find'); addFire(A, f.data.i); A.hint = e.k === 'fire' ? 'החום מתפשט לאורך העורק…' : A.hint; } }
        else if (f.role === 'water') {
          const p = { x: f.x, y: f.y - DP.lift }, w = M.weakAt(), q = toScr(w.u, w.v); const d = A.dist(p, q);
          const onRock = A.dist(p, frame.c) <= frame.span * 1.6;
          S.drag = null; if (!onRock) return;
          M.pour(d); S.water = { x: p.x, y: p.y, t: 0 }; A.snd('splash'); const W = A.onPlane(p.x, p.y, { x: 0, y: A.top, z: 0 }); if (W) X.dust(W.x, W.y, W.z, 10, 3);
        }
      },
      frame(dt, A) {
        if (!M) return;
        frame.c = A.scr(A.rock.x, A.top, A.rock.z);   // (the camera may still settle: the frame's middle follows the rock)
        // the bellows: held, they blow; released, the weak point stops and stays
        const bf = A.has('bellows'); const wind = bf ? { x: Math.max(-160, Math.min(160, bf.x - bf.data.x0)), y: Math.max(-160, Math.min(160, bf.y - bf.data.y0)) } : null;
        S.wind = wind;
        const before = M.weak; M.step(dt, wind);
        if (!before && M.weak) { A.snd('crack'); A.hint = M.lv === 3 ? 'הנקודה החלשה על הקו שבין הטריזים. נפחו כדי להזיז אותה, ואז מים' : 'הנקודה החלשה! נפחו במפוח כדי להביא אותה אל הקו הזהוב, ואז שפכו מים'; }
        const bl = A.has('blow'); S.blow = bl ? Math.max(0, Math.min(1, (bl.y - bl.y0) / DP.slider)) : 0;
        const out = A.drain(M, () => A.at());
        for (const e of out) {
          if (e.k === 'split' && !S.split) { S.split = e.kind; S.splitT = 0; S.almost = null; splitNow(A, e.kind); }
          if (e.k === 'almost' && !S.almost) { S.almost = { t: 0, kind: e.kind, u: bridgeU() }; A.snd('crack'); A.buzz(20); try { X.shake(0.15, 0.6); } catch (er) { /* */ } A.hint = 'הסדק רץ ונעצר! נקודה אחת עוד מחזיקה את הסלע. הכו בה'; }
        }
        if (S.almost) S.almost.t += dt;
        if (S.split) { S.splitT += dt; animSplit(A, S.splitT); if (S.splitT > 1.6 && !A.finished) A.finish(M.result(), {}); }
        if (S.water) S.water.t += dt;
      },
      draw(g, A) {
        if (!M) return;
        const C = frame.c, span = frame.span, gd = M.grain * D2R;
        // the grain: a texture band (no marking colour) — darker veins along its curve
        g.save(); g.globalAlpha = 0.55;
        for (const off of [-5, 0, 5]) { g.beginPath(); for (let u = -span * 1.25; u <= span * 1.25; u += 8) { const p = toScr(u, M.grainV(u) + off); if (u === -span * 1.25) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); } g.strokeStyle = off ? 'rgba(80,66,46,.45)' : 'rgba(70,56,36,.7)'; g.lineWidth = off ? 1.5 : 2.5; g.setLineDash(off ? [6, 7] : [14, 5, 3, 5]); g.stroke(); }
        g.restore();
        // the compass's gold line (the forecast: a crack that will deviate leans off it)
        const a = M.ang * D2R, dx = Math.cos(a), dy = Math.sin(a), Lh = span * 1.45;
        if (!S.split || S.splitT < 0.5) {
          A.seg({ x: C.x - dx * Lh, y: C.y - dy * Lh }, { x: C.x + dx * Lh, y: C.y + dy * Lh }, M.locked ? '#FFD24A' : 'rgba(255,214,90,.75)', M.locked ? 5 : 3, M.locked ? null : [12, 8]);
          if (M.locked && !M.toolDown) { const f = M.forecast(); if (f.deviates) { const b = a + f.deviates * D2R * 0.5; A.seg(C, { x: C.x + Math.cos(b) * Lh, y: C.y + Math.sin(b) * Lh }, 'rgba(255,110,90,.7)', 2, [5, 6]); } }
        }
        // the wedges' channel slots on the line
        if (M.nW && M.locked && !S.split) M.slots().forEach((u, slot) => { if (M.wedges.some((w) => w.slot === slot)) return; const p = slotScr(slot); A.disc(p.x, p.y, 13, 'rgba(40,28,12,.45)', 'rgba(255,230,150,.9)', 2); });
        // build 152 (ב2): every blow leaves its mark on the rock — in range a gold hairline crack along the line, shallow a ring of dust, a
        // chip a red crack off to the side
        if (!S.split) for (const w of M.wedges) { if (!w.taps) continue; const p = slotScr(w.slot), ux = Math.cos(M.ang * D2R), uy = Math.sin(M.ang * D2R);
          if (w.chipped) { g.save(); g.beginPath(); g.moveTo(p.x, p.y); for (let i = 1; i <= 4; i++) g.lineTo(p.x - uy * i * 9 + (i % 2 ? ux * 5 : -ux * 5), p.y + ux * i * 9 + (i % 2 ? uy * 5 : -uy * 5)); g.strokeStyle = '#E2584A'; g.lineWidth = 3; g.stroke(); g.restore(); }
          else if (M.inRange(w)) { const L = 12 + w.depth * 36; A.seg({ x: p.x - ux * L, y: p.y - uy * L }, { x: p.x + ux * L, y: p.y + uy * L }, 'rgba(255,224,122,.95)', 2.5); }
          else { A.disc(p.x, p.y, 16 + w.depth * 10, null, 'rgba(230,220,200,.55)', 2); } }
        // the placed wedges' depth
        for (const w of M.wedges) { const p = slotScr(w.slot), k = Math.min(1.2, w.depth); A.rr(p.x + 22, p.y - 20, 8, 40, 3, 'rgba(30,20,10,.6)'); A.rr(p.x + 22, p.y + 20 - 40 * Math.min(1, k / 1.2), 8, 40 * Math.min(1, k / 1.2), 3, w.chipped ? '#E2584A' : M.inRange(w) ? '#FFD24A' : '#EEE'); }
        // fire spots, the heat, the weak point
        if (M.lv >= 2) {
          if (!M.fire) for (const F of M.fires) { const p = toScr(F.u, M.grainV(F.u)); A.disc(p.x, p.y, 26, 'rgba(90,40,10,.35)', 'rgba(255,170,80,.9)', 3); A.text('🔥', p.x, p.y + 1, { px: 22, stroke: false }); }
          else if (!M.fire.fork) {
            const F = M.fires[M.fire.i], k = Math.min(1, M.heatT / BKIA.heatSecs);
            g.save(); g.globalAlpha = 0.5; for (let u = -span; u <= span; u += 6) { if (Math.abs(u - F.u) > k * span * 1.4) continue; const p = toScr(u, M.grainV(u)); A.disc(p.x, p.y, 9 + 4 * Math.sin(A.t * 6 + u), 'rgba(255,120,40,.5)'); } g.restore();
            if (M.weak) { const w = M.weakAt(), p = toScr(w.u, w.v), on = M.weakOnLine(); A.disc(p.x, p.y, 12 + 3 * Math.sin(A.t * 9), 'rgba(40,20,10,.75)', on ? '#FFD24A' : '#FFB070', 3); }
          }
        }
        // the left corner: the ring, or the bellows
        const Lc = A.left();
        if (!M.compassFinal) {
          A.disc(Lc.x, Lc.y, 80, 'rgba(30,20,10,.45)', M.locked ? '#FFD24A' : 'rgba(255,235,190,.85)', 6);
          for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; A.seg({ x: Lc.x + Math.cos(t) * 68, y: Lc.y + Math.sin(t) * 68 }, { x: Lc.x + Math.cos(t) * 78, y: Lc.y + Math.sin(t) * 78 }, 'rgba(255,235,190,.7)', 2); }
          A.seg({ x: Lc.x - dx * 62, y: Lc.y - dy * 62 }, { x: Lc.x + dx * 62, y: Lc.y + dy * 62 }, '#FFD24A', 5);
          A.text(M.locked ? '🔒' : '🧭', Lc.x, Lc.y, { px: 24, stroke: false });
          if (!M.locked && !A.has('ring')) A.hand(Lc.x + 60, Lc.y - 60);
        } else if (M.lv >= 2 && M.weak && !M.water) {
          A.disc(Lc.x, Lc.y, 80, 'rgba(30,20,10,.45)', 'rgba(255,235,190,.85)', 3); A.text('🌬', Lc.x, Lc.y, { px: 26, stroke: false });
          const bf = A.has('bellows'); if (bf && S.wind) { A.seg({ x: bf.data.x0, y: bf.data.y0 }, { x: bf.data.x0 + S.wind.x, y: bf.data.y0 + S.wind.y }, 'rgba(200,230,255,.9)', 4); }
          A.text('מפוח', Lc.x, Lc.y + 96, { px: 13 });
        }
        // the right corner: the blow slider (A), the waterskin (B, C)
        const Rc = A.right();
        if (M.blowable()) { const B = M.band(); A.vslider(Rc.x, Rc.y - 80, S.blow, { band: B, icon: '🔨', label: 'מכת הפרדה' }); if (M.wedges.length === M.nW && M.wedges.every((w) => w.taps >= 2) && !A.has('blow')) A.hand(Rc.x - 40, Rc.y - 90); }
        else if (M.lv >= 2 && M.weak && !M.water && !(S.drag && S.drag.kind === 'water')) A.button(Rc.x, Rc.y - 10, 34, '💧', { label: 'נאד מים' });
        // the tray (right, beside its corner)
        S.tray.forEach((id, i) => { if (S.drag && S.drag.kind === 'wedge' && S.drag.i === i) return; const p = trayAt(A, i); wedgeIcon(A, p.x, p.y); });
        if (S.drag) { const p = { x: S.drag.x, y: S.drag.y - DP.lift }; A.disc(p.x, p.y + DP.lift * 0.75, 10, 'rgba(0,0,0,.25)'); if (S.drag.kind === 'wedge') wedgeIcon(A, p.x, p.y); else A.text('💧', p.x, p.y, { px: 34, stroke: false }); }
        if (S.water && S.water.t < 1) { g.save(); g.globalAlpha = 1 - S.water.t; A.disc(S.water.x, S.water.y, 20 + 60 * S.water.t, null, 'rgba(160,210,255,.9)', 4); g.restore(); }
        // build 152 (ב3): the crack ran from both ends and stopped short of one point; it glows — one blow there
        if (S.almost && !S.split) {
          const b = a + (S.almost.kind === 'deviated' ? (M.almost.deviation || 15) * D2R * 0.6 : 0), ux = Math.cos(b), uy = Math.sin(b), run = Math.min(1, S.almost.t / 0.5), Bu = S.almost.u, gap = 22;
          const pt = (u) => ({ x: C.x + ux * u, y: C.y + uy * u });
          g.save(); g.lineWidth = 4; g.strokeStyle = S.almost.kind === 'clean' ? '#FFE07A' : '#2A1A0A';
          for (const [u0, u1] of [[-Lh, Bu - gap], [Lh, Bu + gap]]) { if ((u1 - u0) * (u0 < 0 ? 1 : -1) <= 0) continue; const ue = u0 + (u1 - u0) * run; g.beginPath(); for (let i = 0; i <= 10; i++) { const u = u0 + (ue - u0) * (i / 10), j = S.almost.kind === 'clean' ? 0 : Math.sin(i * 2.3 + u0) * 5, q = pt(u); if (i) g.lineTo(q.x - uy * j, q.y + ux * j); else g.moveTo(q.x - uy * j, q.y + ux * j); } g.stroke(); }
          g.restore();
          if (run >= 1) { const q = bridgeScr(), k = 0.5 + 0.5 * Math.sin(A.t * 7); A.disc(q.x, q.y, 26 + 6 * k, 'rgba(255,150,40,.35)', `rgba(255,190,80,${0.7 + 0.3 * k})`, 4); A.disc(q.x, q.y, 9, '#FFE07A'); if (!A.has('strike')) A.hand(q.x + 26, q.y + 6); }
        }
        if (S.split && S.splitT < 1.4) { const kind = S.split; const b = a + (kind === 'deviated' ? (M.split.deviation || 15) * D2R * 0.6 : 0); g.save(); g.beginPath(); for (let i = -8; i <= 8; i++) { const t = i / 8, j = kind === 'clean' ? 0 : Math.sin(i * 2.3) * 6; const x = C.x + Math.cos(b) * Lh * t - Math.sin(b) * j, y = C.y + Math.sin(b) * Lh * t + Math.cos(b) * j; if (i === -8) g.moveTo(x, y); else g.lineTo(x, y); } g.strokeStyle = kind === 'clean' ? '#FFE07A' : '#2A1A0A'; g.lineWidth = 4; g.stroke(); g.restore(); }
      },
      at(A) { const R = A.rock; return R ? { x: R.x, y: (A.top || 0) + 1, z: R.z } : null; },
      dbg() { return M ? { ang: +M.ang.toFixed(1), grain: +M.grain.toFixed(1), locked: M.locked, final: M.compassFinal, wedges: M.wedges.map((w) => w.taps).join(','), weak: M.weak ? +M.weak.u.toFixed(1) : null, split: M.split && M.split.kind, S: S.split, sT: +S.splitT.toFixed(2), pts: M.pts, max: M.max } : { M: null }; },
    };
    const toScr = (u, v) => { const gd = M.grain * D2R, c = frame.c; return { x: c.x + u * Math.cos(gd) - v * Math.sin(gd), y: c.y + u * Math.sin(gd) + v * Math.cos(gd) }; };
    const slotScr = (slot) => { const u = M.slots()[slot], a = M.ang * D2R, c = frame.c; return { x: c.x + u * Math.cos(a), y: c.y + u * Math.sin(a) }; };
    /** build 152 (ב3): where the last point of resistance stands, along the line (dp from the middle): the place the crack reaches last —
     *  the farthest from the wedges (A), across from the weak point (B, C) */
    function bridgeU() {
      const Lm = frame.span * 0.95;
      if (M.weak) { const u = M.weak.u; return Math.max(-Lm, Math.min(Lm, (u >= 0 ? -1 : 1) * frame.span * 0.85)); }
      const us = M.wedges.map((w) => M.slots()[w.slot]).sort((x, y) => x - y); if (!us.length) return 0;
      const cand = [-Lm, Lm]; for (let i = 0; i + 1 < us.length; i++) cand.push((us[i] + us[i + 1]) / 2);
      let best = 0, bd = -1; for (const u of cand) { const d = Math.min(...us.map((x) => Math.abs(x - u))); if (d > bd + 1e-6) { bd = d; best = u; } } return best;
    }
    function bridgeScr() { const C = frame.c, a = M.ang * D2R + (S.almost && S.almost.kind === 'deviated' ? ((M.almost && M.almost.deviation) || 15) * D2R * 0.6 : 0), u = S.almost ? S.almost.u : 0; return { x: C.x + Math.cos(a) * u, y: C.y + Math.sin(a) * u }; }
    const trayAt = (A, i) => ({ x: A.W - 24 - 160 - 60 - i * 72, y: A.H - 52 });
    const wedgeWorld = (A, slot) => { const p = slotScr(slot); return A.onPlane(p.x, p.y, { x: 0, y: A.top, z: 0 }) || { x: A.rock.x, y: A.top, z: A.rock.z }; };
    function wedgeIcon(A, x, y) { const g = A.g; g.save(); g.beginPath(); g.moveTo(x - 10, y - 22); g.lineTo(x + 10, y - 22); g.lineTo(x + 3, y + 22); g.lineTo(x - 3, y + 22); g.closePath(); const gr = g.createLinearGradient(x - 10, 0, x + 10, 0); gr.addColorStop(0, '#6A4A22'); gr.addColorStop(0.5, '#C8A060'); gr.addColorStop(1, '#5A3A18'); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = '#2A1A08'; g.stroke(); g.restore(); A.disc(x, y, 30, null, 'rgba(255,235,190,.35)', 2); }
    function addWedge(A, slot) {
      const p = wedgeWorld(A, slot), mesh = new A.T.Mesh(new A.T.CylinderGeometry(0.32, 0.05, 1.3, 4), A.mat('#8A6A3A', { metalness: 0.2 }));
      mesh.position.set(p.x, p.y + 0.55, p.z); mesh.rotation.y = -M.ang * D2R; mesh.castShadow = true; A.G.add(mesh); A.wedges.push({ slot, mesh, y0: p.y + 0.55 });
      try { X.dust(p.x, p.y, p.z, 5, 1.5); } catch (e) { /* */ }
    }
    function sinkWedge(A, w) { const d = M.wedges.find((x) => x.slot === w.slot); w.mesh.position.y = w.y0 - Math.min(1.2, d.depth) * 0.8; if (d.chipped) w.mesh.material = A.mat('#6A3A2A'); }
    function addFire(A, i) {
      const F = M.fires[i], p = toScr(F.u, M.grainV(F.u)), W = A.onPlane(p.x, p.y, { x: 0, y: A.top, z: 0 }); if (!W) return;
      const fire = new A.T.Mesh(new A.T.ConeGeometry(0.7, 1.6, 6), A.mat('#FF8A2A', { emissive: '#FF5A10', emissiveIntensity: 1.2 })); fire.position.set(W.x, W.y + 0.8, W.z); A.G.add(fire); A.fire = fire;
    }
    function splitNow(A, kind) {
      const R = A.rock, C = frame.c, a = M.ang * D2R + (kind === 'deviated' ? (M.split.deviation || 15) * D2R * 0.6 : 0);
      const p1 = A.onPlane(C.x - Math.cos(a) * 80, C.y - Math.sin(a) * 80, { x: 0, y: A.top, z: 0 }), p2 = A.onPlane(C.x + Math.cos(a) * 80, C.y + Math.sin(a) * 80, { x: 0, y: A.top, z: 0 });
      let dx = 1, dz = 0; if (p1 && p2) { const L = Math.hypot(p2.x - p1.x, p2.z - p1.z) || 1; dx = (p2.x - p1.x) / L; dz = (p2.z - p1.z) / L; }
      A.splitDir = { dx, dz, nx: -dz, nz: dx };
      if (kind === 'crater') { const c = new A.T.Mesh(new A.T.CylinderGeometry(1.6, 1.0, 0.4, 10), A.mat('#4A3A2A')); c.position.set(R.x, A.top - 0.1, R.z); A.G.add(c); A.snd('crack'); return; }
      A.rockMesh.visible = false; for (const w of A.wedges) w.mesh.visible = false; if (A.fire) A.fire.visible = false;
      A.halves.forEach((h, i) => { h.visible = true; h.rotation.y = Math.atan2(-dz, dx); h.position.set(R.x, A.rockMesh.position.y, R.z); });
      A.snd(kind === 'clean' ? 'split' : 'crack'); X.dust(R.x, A.top, R.z, 26, 5); X.shake(0.3, 0.5);
      if (kind === 'clean') { try { X.perfect('פיצול נקי!', { x: R.x, y: A.top, z: R.z }); } catch (e) { /* */ } }
    }
    function animSplit(A, t) {
      if (!A.splitDir || S.split === 'crater') return; const k = Math.min(1, t / 0.8), e = k * k * (3 - 2 * k), R = A.rock, d = A.splitDir, gap = R.r * (0.32 + 0.16 * e);
      A.halves.forEach((h, i) => { const s = i ? 1 : -1; h.position.set(R.x + d.nx * gap * s, A.rockMesh.position.y - 0.4 * e, R.z + d.nz * gap * s); h.rotation.z = s * 0.25 * e * (S.split === 'clean' ? 1 : 1.8); });
    }
    return act3d(m, X, def);
  },
};
