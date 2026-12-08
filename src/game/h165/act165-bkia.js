/* ── build 165 ── h165/act165-bkia.js — minigame א "מבקעים את הסלע" in the world (spec v7 §3; the rules: m165-bkia.js).
 * The rock at its station (BOOK.s01.site: n:quarry, sw:rock, e:rock, n:rock); the camera over the shoulder, 35°, the rock ~60 % of the
 * screen (h139's rockSpot and angle). THE MATERIAL IS THE INTERFACE: no meter, no number — the line, the wedges' heads that sink notch
 * by notch, the crack that widens between them, the rock's shade along a closed segment, the wood that darkens with water.
 *  · LEFT (0–288 dp, relative to the touch): the line. Drag sideways = farther from / nearer to the free face (the block's length: the
 *    live gold shadow of the block that will come out, and of the step that stays); drag up / down = its angle. Free until the first
 *    wedge. The gold ghost of the block the wall needs sits on the rock.
 *  · RIGHT (352–640 dp): the tray — a tap sets the next wedge on the line (level C: the iron or the wood tray). Then a wedge's head is an
 *    object: a tap anywhere on its 64 dp is a blow; its inner 20 dp is a clean blow (a spark, a sharp ring). Level B/C: the waterskin —
 *    drag it along the row (relative), let go = one dose over the wedge under it.
 *  · the bridge: when every segment closed, one glowing point; a blow there splits. The first split ever: the mason's mark, one of 12.
 *  · the block slides out onto the beams (the quarry: the haul starts from this picture). */
import { makeBk, BK } from './m165-bkia.js';
import { act3d, boulderGeo, DP } from '../h139/act3d.js';
import { rockSpot } from '../h139/act-bkia.js';
import { MARKS } from './site165.js';

const D2R = Math.PI / 180;
const ZONE = { L: 288, R: 352 };
export const BKIA165_ACT = {
  icon: '⛏', title: 'מבקעים את הסלע',
  walkLine: (m, X) => { const w = X.M && X.M.stationOf('bkia'); return w && w.station === 'n:quarry' ? 'אל המחצבה: חוצבים גוש לחומה' : 'אל הסלע: מבקעים אותו למפלס'; },
  stand(m, X) { const w = X.M.stationOf('bkia') || { station: 'sw:rock' }, R = rockSpot(w.station); const L = Math.hypot(R.x, R.z) || 1; const bx = -R.x / L, bz = -R.z / L; return { x: R.x + bx * 9, z: R.z + bz * 9, face: [R.x, R.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, F = null;
    const S = { ref: null, wood: 0, skin: null, splitT: -1, mark: false, idleT: 0, flash: [], firstHint: true };
    const cfg = X.M && X.M.cfgOf ? X.M.cfgOf('bkia', m.lv) : 0;
    const def = {
      build(A) {
        const R = rockSpot(A.station || 'sw:rock'), y0 = A.ground(R.x, R.z);
        A.rock = R; A.stand = { x: R.x, z: R.z };
        const stone = A.mat(A.region === 'n' ? '#BDB096' : '#C8B898', { flatShading: true });
        const rock = new A.T.Mesh(boulderGeo(A.T, R.r, (m.lv * 13 + R.x + cfg * 7) | 0, 0.62), stone); rock.position.set(R.x, y0 + R.r * 0.28, R.z); rock.castShadow = rock.receiveShadow = true; A.G.add(rock);
        A.rockMesh = rock; A.top = y0 + R.r * 0.28 + R.r * 0.62 * 0.9;
        A.block = A.box(R.r * 0.9, R.r * 0.42, R.r * 0.5, A.mat('#D9CBA8', { flatShading: true }), R.x, A.top - R.r * 0.2, R.z); A.block.visible = false;
      },
      cam(A) { const R = A.rock, L = Math.hypot(R.x, R.z) || 1, bx = -R.x / L, bz = -R.z / L, sx = -bz, sz = bx, y = A.top; return { eye: [R.x + bx * 15 + sx * 3, y + 10.5, R.z + bz * 15 + sz * 3], aim: [R.x - bx * 1.2, y - 1.2, R.z - bz * 1.2] }; },
      ready(A) {
        M = makeBk({ lv: A.lv, region: A.region === 's' ? 'sw' : A.region, cfg });
        A.model = M;
        // the line starts off the grain and off the needed length: finding them is the work
        M.draw(2.5, M.grain.a + (M.grain.a > 0 ? -22 : 22));
        frame(A);
        A.hint = 'שמאל: גררו את הקו. הצל הזהוב הוא הגוש שייצא. על העורק הבקיעה קלה';
        A.bot = { line: () => ({ x: 140, y: A.H - 120 }), tray: (k) => trayAt(A, k), head: (i) => headAt(i), skin: () => skinAt(), bridge: () => bridgeAt(), F: () => F };
      },
      claim(f, A) {
        if (!M) return null;
        if (S.mark) { const k = markHit(A, f); if (k >= 0) { f.data = { k }; return 'mark'; } return null; }
        if (M.split) return null;
        S.idleT = 0;
        if (M.bridge) { const b = bridgeAt(); if (A.dist(f, b) <= DP.target / 2) return 'strike'; }
        // a wedge's head (an object: anywhere on the screen)
        if (M.lineSet) for (let i = 0; i < M.placed; i++) { const h = headAt(i); if (A.dist(f, h) <= DP.target / 2) { f.data = { i, clean: A.dist(f, h) <= 10 }; return M.wedges[i].kind === 'iron' ? 'blow' : null; } }
        if (f.x <= ZONE.L) { if (M.placed) { A.hint = 'הקו ננעל עם הטריז הראשון'; return null; } S.ref = { p: M.p, a: M.ang }; return 'line'; }
        if (f.x >= ZONE.R) {
          for (const k of trays()) { const p = trayAt(A, k); if (A.dist(f, p) <= DP.target / 2 + 4) { f.data = { k }; return 'tray'; } }
          if (M.allPlaced() && M.wedges.some((w) => w.kind === 'wood')) { S.skin = S.skin || { u: 0.5 }; f.data = { u0: S.skin.u }; return 'skin'; }
        }
        return null;
      },
      move(f, A) {
        if (f.role === 'line') { const dx = f.x - f.x0, dy = f.y - f.y0; M.draw(Math.max(1.6, Math.min(3.6, S.ref.p + dx / F.unit)), Math.max(-35, Math.min(35, S.ref.a + dy * 0.22))); }
        else if (f.role === 'skin') { const len = F.half * 2; S.skin.u = Math.max(0, Math.min(1, f.data.u0 + (f.x - f.x0) * 1.4 / len)); }
      },
      up(f, A) {
        if (f.role === 'mark') { X.M.setMark(MARKS[f.data.k]); S.mark = false; A.snd('find'); A.hint = 'הסימן שלך נחקק בגוש. הוא ילווה כל אבן שתחצבו'; S.splitT = 0.01; return; }
        if (f.role === 'line') { const fc = M.forecast(); A.snd('tap'); A.buzz(8); A.hint = fc.on ? 'על העורק! עכשיו הטריזים (ימין)' : fc.cross ? 'הקו חוצה את העורק: יידרש טריז נוסף ושלב נוסף' : 'קרוב לעורק. אפשר לתקן, או להניח טריז'; return; }
        if (f.role === 'tray') { if (A.dist(f, { x: f.x0, y: f.y0 }) > 30) return; const w = M.place(f.data.k); if (!w) return; addWedge(A, w.i); A.snd('wedge'); A.buzz(10); if (w.crushed) A.hint = 'העץ נמעך בסלע הקשה: הוחלף בברזל'; else if (M.allPlaced()) A.hint = M.wedges.some((q) => q.kind === 'iron') ? 'הכו בטריזים בסבב: אף טריז לא יקדים שכן בשתי שנתות' : 'גררו את הנאד מעל השורה ועזבו מעל טריז'; return; }
        if (f.role === 'blow') {
          if (A.dist(f, { x: f.x0, y: f.y0 }) > 30) return;
          const r = M.hit(f.data.i, f.data.clean); if (!r) return;
          const h = headAt(f.data.i);
          A.snd(r.chip ? 'chip' : f.data.clean ? 'hammer' : 'chisel'); A.buzz(r.chip ? 30 : f.data.clean ? 16 : 10);
          if (f.data.clean) S.flash.push({ x: h.x, y: h.y, t: 0, c: '#FFE07A' });
          if (r.run) { A.pop(h.x, h.y - 50, 'הסדק רץ!'); A.snd('crack'); }
          sink(A, f.data.i); hintAfter(A);
          return;
        }
        if (f.role === 'skin') {
          const i = wedgeUnderSkin(); if (i < 0) return;
          const w = M.wedges[i]; if (!w || w.kind !== 'wood') return;
          M.water(i); const h = headAt(i); S.flash.push({ x: h.x, y: h.y, t: 0, c: '#9CD2FF' }); A.snd('splash'); A.buzz(8);
          sink(A, i); if (M.lv === 3 && M.dmg.medium) A.hint = 'מים לפני שהברזל בשנת 2: הסדק התפצל'; hintAfter(A);
          return;
        }
        if (f.role === 'strike') {
          const s = M.strike(); if (!s) return;
          A.snd(s.clean ? 'split' : 'crack'); A.buzz(40); try { X.shake(0.5, 0.6); X.dust(A.rock.x, A.top, A.rock.z, 26, 5); } catch (e) { /* */ }
          if (s.clean) { try { X.perfect('פיצול נקי!', { x: A.rock.x, y: A.top, z: A.rock.z }); } catch (e) { /* */ } }
          if (X.M && X.M.st && X.M.st.v7 && !X.M.st.v7.mark && A.station === 'n:quarry') { S.mark = true; A.hint = 'בחרו את סימן הסתת שלכם (פעם אחת)'; } else S.splitT = 0.01;
        }
      },
      frame(dt, A) {
        if (!M) return;
        frame(A);
        A.drain(M, () => A.at());
        S.idleT += dt; if (S.idleT > 6 && !M.split) { S.idleT = 0; S.firstHint = true; }
        for (let i = S.flash.length - 1; i >= 0; i--) { S.flash[i].t += dt; if (S.flash[i].t > 0.6) S.flash.splice(i, 1); }
        if (S.splitT > 0) {
          S.splitT += dt; const k = Math.min(1, S.splitT / 1.2);
          A.block.visible = true; const L = Math.hypot(A.rock.x, A.rock.z) || 1;
          A.block.position.set(A.rock.x - (A.rock.x / L) * k * 4, A.top - A.rock.r * 0.2 - k * 0.6, A.rock.z - (A.rock.z / L) * k * 4);
          A.block.scale.set(M.len === 3 ? 1.2 : 0.85, 1, 1);
          if (S.splitT > 2.2 && !A.finished) { const r = M.result(); A.finish(r, { stone: r.stone }); }
        }
      },
      draw(g, A) {
        if (!M || !F) return;
        const fc = M.forecast(), C = F.c, U = F.unit;
        // the rock's free face (its edge), the grain: a dark band ≥ 12 dp along its line
        const xAt = (p) => F.face + p * U;
        const lineXY = (p, ang, t) => { const a = ang * D2R; return { x: xAt(p) + Math.sin(a) * t * F.half, y: C.y + Math.cos(a) * t * F.half }; };
        A.seg({ x: F.face, y: C.y - F.half }, { x: F.face, y: C.y + F.half }, 'rgba(255,240,210,.55)', 3, [6, 6]);
        const g0 = lineXY(M.grain.p, M.grain.a, -1.15), g1 = lineXY(M.grain.p, M.grain.a, 1.15);
        A.seg(g0, g1, 'rgba(60,46,30,.55)', 14); A.seg(g0, g1, 'rgba(40,30,18,.8)', 3, [10, 5, 3, 5]);
        // the block the wall needs: a gold ghost (dashed) at its length
        const need = M.C.need; A.rr(F.face, C.y - F.half * 0.92, need * U, F.half * 1.84, 6, null, 'rgba(255,214,90,.55)', 2);
        // the live shadow: the block that will come out (gold) and the step that stays (grey)
        if (!M.split) {
          const p0 = lineXY(M.p, M.ang, -1), p1 = lineXY(M.p, M.ang, 1);
          g.save(); g.beginPath(); g.moveTo(F.face, p0.y); g.lineTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.lineTo(F.face, p1.y); g.closePath(); g.fillStyle = fc.len === need ? 'rgba(255,210,80,.28)' : 'rgba(255,230,160,.18)'; g.fill(); g.restore();
          A.seg(p0, p1, M.lineSet ? '#FFD24A' : fc.on ? '#FFE07A' : 'rgba(255,214,90,.85)', M.lineSet ? 5 : 4, M.lineSet ? null : [12, 7]);
        }
        // the crack's segments between wedges: width by stage, gold when closed, a jag when it broke aside
        if (M.lineSet) for (const s of M.segs) {
          const a = headAt(s.i, true), b = headAt(s.i + 1, true); if (s.st <= 0 && !s.broke) continue;
          const w = s.closed ? 6 : 1.5 + s.st * 1.3, e = s.st / s.need;
          const mid = { x: a.x + (b.x - a.x) * Math.min(1, e), y: a.y + (b.y - a.y) * Math.min(1, e) };
          A.seg(a, s.closed ? b : mid, s.closed ? '#3A2A14' : 'rgba(40,28,14,.9)', w);
          if (s.closed) A.seg(a, b, 'rgba(255,224,140,.55)', 2);
          if (s.broke) { const m2 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; A.seg(m2, { x: m2.x + 22, y: m2.y + 10 }, '#2A1A0A', 3); A.seg({ x: m2.x + 22, y: m2.y + 10 }, { x: m2.x + 30, y: m2.y + 26 }, '#2A1A0A', 2); }
        }
        // the wedges: heads that sink a notch at a time (4 notch marks on each head; a hard patch's texture; wood darkens with water)
        if (M.lineSet) for (let i = 0; i < M.placed; i++) drawWedge(A, i);
        // the bridge
        if (M.bridge && !M.split) { const b = bridgeAt(), k = 0.5 + 0.5 * Math.sin(A.t * 7); A.disc(b.x, b.y, 26 + 6 * k, 'rgba(255,150,40,.35)', `rgba(255,190,80,${0.7 + 0.3 * k})`, 4); A.disc(b.x, b.y, 9, '#FFE07A'); if (!A.has('strike')) A.hand(b.x + 26, b.y + 6); }
        for (const s of S.flash) { const k = s.t / 0.6; A.disc(s.x, s.y, 10 + 30 * k, null, s.c, 3 * (1 - k)); }
        // the right hand: the tray(s), the waterskin
        if (!M.split) {
          for (const k of trays()) { const p = trayAt(A, k), left = M.wedges.length ? M.wedges.length - M.placed : '·'; A.disc(p.x, p.y, 32, 'rgba(30,20,10,.55)', 'rgba(255,235,190,.85)', 3); wedgeIcon(A, p.x, p.y, k === 'wood' ? '#9A6A38' : '#8C8C8C'); void left; }
          if (M.allPlaced() && M.wedges.some((w) => w.kind === 'wood')) { const s = skinAt(); A.text('💧', s.x, s.y, { px: 34, stroke: false }); A.seg({ x: F.c.x - F.half, y: s.y + 28 }, { x: F.c.x + F.half, y: s.y + 28 }, 'rgba(160,210,255,.4)', 2, [4, 6]); }
        }
        // the first time, and after 6 s idle: the gold ring on what to do next
        if (S.firstHint && !M.split) { const tgt = !M.placed ? { x: 140, y: A.H - 120 } : !M.allPlaced() ? trayAt(A, trays()[0]) : M.bridge ? bridgeAt() : null; if (tgt) { A.disc(tgt.x, tgt.y, 34 + 4 * Math.sin(A.t * 6), null, '#FFD24A', 4); A.hand(tgt.x + 20, tgt.y); } }
        if (!M.placed && !M.split) { A.rr(16, A.H - 170, 256, 100, 18, 'rgba(30,20,10,.35)', 'rgba(255,235,190,.4)', 2); A.text('↔ אורך הגוש · ↕ זווית', 144, A.H - 120, { px: 15 }); }
        if (S.mark) drawMarks(A);
      },
      at(A) { const R = A.rock; return R ? { x: R.x, y: (A.top || 0) + 1, z: R.z } : null; },
      dbg() { return M ? { p: M.p, ang: M.ang, len: M.len, placed: M.placed, d: M.wedges.map((w) => w.d).join(''), segs: M.segs.map((s) => s.st).join(''), bridge: M.bridge, split: M.split, pts: M.pts, max: M.max, cfg } : { M: null }; },
    };
    function frame(A) {
      const R = A.rock, c = A.scr(R.x, A.top, R.z);
      const L = Math.hypot(R.x, R.z) || 1, sx = R.z / L, sz = -R.x / L;
      const e1 = A.scr(R.x + sx * R.r, A.top, R.z + sz * R.r), e2 = A.scr(R.x - sx * R.r, A.top, R.z - sz * R.r);
      const span = Math.max(120, Math.min(250, Math.abs(e1.x - e2.x) * 0.5));
      // the rock on the screen: 4 units wide from its free face (left); the line's half length
      F = { c, half: Math.max(48, Math.min(span * 0.45, A.H * 0.17)), unit: (span * 2) / 4.4, face: c.x - span };
    }
    const trays = () => (M.lv === 3 ? ['iron', 'wood'] : [M.lv === 2 ? 'wood' : 'iron']);
    const trayAt = (A, k) => ({ x: A.W - 70 - (k === 'wood' && M.lv === 3 ? 84 : 0), y: A.H - 70 });
    /** a wedge's head on the screen (on the locked line, evenly) */
    function headAt(i, foot = false) {
      const n = M.wedges.length || 1, t = n === 1 ? 0 : -0.8 + (1.6 * i) / (n - 1), a = M.ang * D2R;
      const x = F.face + M.p * F.unit + Math.sin(a) * t * F.half, y = F.c.y + Math.cos(a) * t * F.half;
      const w = M.wedges[i]; const sinkY = w ? w.d * 7 : 0;
      return foot ? { x, y } : { x, y: y - 22 + sinkY };
    }
    const skinAt = () => ({ x: F.c.x - F.half + (S.skin ? S.skin.u : 0.5) * F.half * 2, y: F.c.y - F.half - 40 });
    function wedgeUnderSkin() { const s = skinAt(); let best = -1, bd = 1e9; for (let i = 0; i < M.placed; i++) { const d = Math.abs(headAt(i).x - s.x); if (d < bd) { bd = d; best = i; } } return bd <= 60 ? best : -1; }
    const bridgeAt = () => { const a = M.ang * D2R; return { x: F.face + M.p * F.unit, y: F.c.y + Math.cos(a) * 0 }; };
    function drawWedge(A, i) {
      const w = M.wedges[i], h = headAt(i), foot = headAt(i, true);
      A.seg({ x: h.x + 10, y: h.y + 18 }, foot, 'rgba(30,20,10,.5)', 2, [3, 4]);
      if (w.hard) { A.disc(foot.x, foot.y, 16, 'rgba(70,70,80,.35)'); for (let k = 0; k < 4; k++) A.disc(foot.x - 8 + k * 5, foot.y - 4 + (k % 2) * 7, 2, 'rgba(30,30,40,.7)'); }
      const col = w.kind === 'wood' ? shade(w) : w.chipped ? '#7A4A3A' : '#8C8C8C';
      const g = A.g; g.save(); g.beginPath(); g.moveTo(h.x - 20, h.y - 20); g.lineTo(h.x + 20, h.y - 20); g.lineTo(h.x + 6, h.y + 20); g.lineTo(h.x - 6, h.y + 20); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = '#1E140A'; g.stroke();
      // 4 notches on the head's side: the ones driven are under the rock's line (hidden), the rest stand
      for (let k = 0; k < 4; k++) { const y = h.y - 14 + k * 9; if (k < 4 - w.d) { g.beginPath(); g.moveTo(h.x + 14 - k * 2, y); g.lineTo(h.x + 22, y); g.strokeStyle = '#F0E6D0'; g.lineWidth = 2; g.stroke(); } }
      g.restore();
      if (w.chipped) A.seg({ x: h.x - 16, y: h.y - 18 }, { x: h.x - 4, y: h.y - 30 }, '#E2584A', 3);
      A.disc(h.x, h.y, DP.target / 2, null, 'rgba(255,235,190,.18)', 1);
    }
    const shade = (w) => { const per = w.thirsty ? 6 : 3, k = Math.min(4, Math.floor(w.wet / per)); return ['#B88A50', '#9A6E3E', '#7E5630', '#5E3E22', '#3E2614'][k]; };
    function hintAfter(A) {
      if (M.bridge) { A.hint = 'כל הקטעים נסגרו: מכה אחת בגשר הזוהר'; return; }
      const bad = M.segs.find((s) => !s.closed && Math.abs(M.wedges[s.i].d - M.wedges[s.i + 1].d) >= 2 && !(M.lv === 3 && M.wedges[s.i].kind !== M.wedges[s.i + 1].kind));
      if (bad) A.hint = 'טריז מקדים את שכנו בשתי שנתות: הסדק פונה הצידה. הכו בשכן';
      else if (M.lv >= 2 && M.wedges.some((w) => w.kind === 'wood' && w.d < 3)) A.hint = M.C.slope ? 'המים זורמים אל הצד הנמוך: השקו מלמעלה ובמנות קטנות' : 'מנה אחת בכל פעם, לכל טריז בתורו';
    }
    function sink(A, i) { const w = A.wedges3 && A.wedges3[i]; if (w) w.position.y = w.userData.y0 - M.wedges[i].d * 0.25; }
    function addWedge(A, i) {
      const p = A.onPlane(headAt(i, true).x, headAt(i, true).y, { x: 0, y: A.top, z: 0 }) || { x: A.rock.x, y: A.top, z: A.rock.z };
      const mesh = new A.T.Mesh(new A.T.CylinderGeometry(0.32, 0.05, 1.3, 4), A.mat(M.wedges[i].kind === 'wood' ? '#9A6A38' : '#8A8A8A', { metalness: M.wedges[i].kind === 'wood' ? 0 : 0.3 }));
      mesh.position.set(p.x, p.y + 0.55, p.z); mesh.userData.y0 = p.y + 0.55; mesh.castShadow = true; A.G.add(mesh); (A.wedges3 = A.wedges3 || [])[i] = mesh;
      try { X.dust(p.x, p.y, p.z, 4, 1.2); } catch (e) { /* */ }
    }
    function wedgeIcon(A, x, y, c) { const g = A.g; g.save(); g.beginPath(); g.moveTo(x - 10, y - 20); g.lineTo(x + 10, y - 20); g.lineTo(x + 3, y + 20); g.lineTo(x - 3, y + 20); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 2; g.strokeStyle = '#2A1A08'; g.stroke(); g.restore(); }
    const markAt = (A, k) => ({ x: A.W / 2 - 165 + (k % 6) * 66, y: A.H / 2 - 36 + Math.floor(k / 6) * 72 });
    function markHit(A, f) { for (let k = 0; k < MARKS.length; k++) if (A.dist(f, markAt(A, k)) <= 32) return k; return -1; }
    function drawMarks(A) { A.rr(A.W / 2 - 210, A.H / 2 - 110, 420, 210, 20, 'rgba(25,16,6,.82)', '#FFD24A', 3); A.text('סימן הסתת שלכם', A.W / 2, A.H / 2 - 88, { px: 18 }); MARKS.forEach((mk, k) => { const p = markAt(A, k); A.disc(p.x, p.y, 28, 'rgba(200,184,152,.9)', '#3A2A14', 3); A.text(mk, p.x, p.y + 1, { px: 24, c: '#2A1A0A', stroke: false }); }); }
    return act3d(m, X, def);
  },
};
export { BK };
