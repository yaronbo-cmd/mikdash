/* ── build 158 ── h158/act-payis.js — station 2 "תרגיל הפיס" in the Gazit (rules: m-payis.js). In the world: the kohanim stand in a
 * circle on the Gazit's floor, each with his raised fingers (one, two, sometimes three) over his head; the memune in the middle with the
 * starter's turban in his hand (the starter bare-headed). Seen from above the north wall (the room's roof off, as stage 07's play view).
 *  · RIGHT: slide along the circle from the starter = the counting tool: each finger lights, a running number on his floor stone; a full
 *    lap turns the ring gold and cuts "סיבוב = N" in the floor's centre. Level C: a tap on the centre skips a whole lap.
 *  · A TAP ON A KOHEN = the prediction (no count before it). Then the count runs by itself, fast clicks, and stops on the true one:
 *    he steps forward and his gold sign lights (מחתה / סכין / מגרפה). Two lots (B, C): he steps OUT and the circle closes — seen —
 *    before the second prediction. */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { gluyRosh } from '../olam/tnu-levush.js';
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { makePayis } from './m-payis.js';
import { act3d } from '../h139/act3d.js';
import { S2, FL, kohenMesh, visitOf, midSave, midGet, finishAct, quiet, gazitOpen, torchMesh, onStand } from './kit158.js';
import { TITLES } from './plan158.js';

const P = S2.payis, SIGNS = ['🥄', '🔪', '🧹'];
export const PAYIS_ACT = {
  icon: '☝', title: TITLES.payis,
  walkLine: () => `${TITLES.payis} · אל לשכת הגזית: הכהנים עומדים במעגל`,
  stand() { return { x: P.x, z: P.z - 7, face: [P.x, P.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const D = makePayis({ lv, n: visitOf(X, 'payis') });
    { const d = midGet({ X }, 'payis'); if (d) D.restore(d); }
    const fing = []; let hb = -9, unroof = () => {}, ev = 0, men = [], memune = null, slide = null, count = null, lit = -1, stepOut = 0, outMan = null;
    const posOf = (i, N) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2, r = P.r * (N > 16 ? 1.25 : N > 8 ? 1.05 : 0.85); return { x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r }; };
    const def = {
      build(A) { A.hintY = 52;
        A.model = D;
        memune = kohenMesh(A, { robe: '#E9E2CF' }); memune.position.set(P.x, FL, P.z);
        // ── bamai-2 ── (every man puts his hand forward with his fingers, Yoma 2:1; the memune turns to the one he counts and points at him)
        if (GOVA1) { const H = { R: new A.T.Vector3(), L: null }, u = memune.userData; u.own7 = true; u.dmutAct = 'idle'; u.dmutReach = () => { const k = count ? men[count.i] : null; if (!k) return null; const d = Math.hypot(k.position.x - P.x, k.position.z - P.z) || 1; H.R.set(P.x + (k.position.x - P.x) / d * 1.25, FL + 2.75, P.z + (k.position.z - P.z) / d * 1.25); return H; }; }
        layout(A);
        A.stand = { x: P.x, z: P.z };
        quiet(true, { x0: -100, x1: -62, z0: 58, z1: 82 }); unroof = gazitOpen();
        // the room before dawn: four torches on its stones and the lamp over the memune (the circle must read on a phone)
        for (const [dx, dz] of [[-7, -6], [7, -6], [-7, 7], [7, 7]]) { const t = torchMesh(A, { i: 22, dist: 14 }); t.position.set(P.x + dx, FL, P.z + dz); onStand(A, t); }
        { const l = new A.T.PointLight('#FFD9A0', 45, 24, 1.6); l.position.set(P.x, FL + 9, P.z); A.G.add(l); }
      },
      cam() { return P.cam; },
      ready(A) { A.hint = lv >= 2 ? 'החליקו לאורך המעגל כדי לספור. כשאתם יודעים: נגעו בכהן שעליו הספירה תיפול' : 'ימין: החליקו לאורך המעגל מהכהן בלי המצנפת, וספרו אצבעות. אחר כך נגעו בכהן שעליו זה ייפול'; X.line(`הממונה: "${D.Know()}!"`, 2600); },
      claim(f, A) {
        if (D.done || D.phase !== 'look' || count) return null;
        if (lv >= 3 && D.lapSeen) { const c = A.scr(P.x, FL + 0.2, P.z); if (Math.hypot(f.x - c.x, f.y - c.y) < 60) { const r = D.skip(); if (r === 'over') A.pop(c.x, c.y - 40, 'עוד סיבוב שלם יעבור את המספר', '#DDE6FF'); else if (r) { A.snd('xpTick'); A.buzz(10); } return null; } }
        f.data = { i0: manAt(A, f.x, f.y) };
        return 'touch';
      },
      move(f, A) { if (f.role !== 'touch') return; if (Math.hypot(f.x - f.x0, f.y - f.y0) > 22) { f.slid = true; const j = slideCount(A, f); D.slide(j); slide = j; } },
      up(f, A) {
        if (f.role !== 'touch') return;
        if (!f.slid) { const i = manAt(A, f.x, f.y); if (i >= 0) { const r = D.predict(i); A.snd(r === 'right' ? 'chime' : 'ui'); count = { t: 0, k: 0, i: D.start, left: D.Know() - D.skips * D.lap(), stop: D.target(), sum: D.skips * D.lap() }; } }
      },
      frame(dt, A) {
        if (GOVA1 && memune) { const k = count ? men[count.i] : slide != null && men.length ? men[(D.start + Math.max(0, slide - 1)) % men.length] : men[D.start]; if (k) { let e = Math.atan2(k.position.x - P.x, k.position.z - P.z) - memune.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); memune.rotation.y += e * Math.min(1, dt * 7); } }
        // the count runs by itself: fast clicks, slowing near the end (Wheel of Fortune)
        if (count) {
          count.t += dt; const N = D.ring.length, last = D.lot >= 1, gap = count.left > 12 ? 0.06 : count.left > 4 ? 0.14 : last ? 0.46 : 0.28;   // (rule 67 round 1, Gemini: the second lot slower at its end, a heartbeat on each of the last fingers)
          while (count.t >= gap && count.left > 0) {
            count.t -= gap; const f = D.ring[count.i].f; count.sum += f; count.left -= f; lit = count.i; A.snd('xpTick'); A.buzz(last && count.left <= 4 ? 18 : 4); if (last && count.left <= 4) { A.snd('thud'); hb = A.t; }
            if (count.left > 0) count.i = (count.i + 1) % N;
          }
          if (count.left <= 0 && count.t > (last ? 0.9 : 0.5)) { count = null; D.counted_(); }
        }
        if (stepOut > 0 && outMan) { stepOut -= dt; const v = outMan.position.clone().sub(memune.position).setY(0).normalize(); outMan.position.addScaledVector(v, dt * 1.4); }
        for (; ev < D.events.length; ev++) {
          const e = D.events[ev];
          if (e.k === 'lap') { A.snd('chime'); try { X.sparks(P.x, FL + 0.4, P.z, 12); } catch (er) { /* */ } }
          if (e.k === 'predict') { A.pop(A.W / 2, 200, e.ok ? 'חוזה!' : 'נראה מה הספירה אומרת…', e.ok ? '#FFE9A0' : '#DDE6FF'); if (e.ok) { const p = men[e.i] && men[e.i].position; if (p) try { X.sparks(p.x, FL + 3, p.z, 16); } catch (er) { /* */ } } }
          if (e.k === 'chosen') {
            const man = men[e.i]; outMan = man; stepOut = 1.1; const sign = SIGNS[e.lot % 3];
            A.chosenSign = { i: e.i, sign, t: A.t };
            try { X.sparks(man.position.x, FL + 3.4, man.position.z, 22); X.play('pop'); } catch (er) { /* */ }
            if (D.phase === 'look' || e.lot + 1 < D.lots) { /* the circle closes after the beat */ }
          }
          if (e.k === 'closed') { setTimeout(() => { layout(A); A.hint = 'הכהן יצא והמעגל נסגר. ראו את המעגל החדש, ונחשו שוב'; X.line(`הממונה: "${D.Know()}!"`, 2600); midSave(A, 'payis', D.snapshot()); }, 1300); }
          if (e.k === 'change') A.pop(A.W / 2, 240, 'כהן אחד החליף את ידו', '#DDE6FF');
          if (e.k === 'double') { try { X.perfect('חוזה כפול!', A.at()); } catch (er) { /* */ } }
          if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, r.perfect ? 'חוזה!' : 'הפיס נפל'), 1400); }
        }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        if (A.t - hb < 0.3 && lit >= 0 && men[lit]) { const p = men[lit].position, q = A.scr(p.x, FL + 3, p.z), k = 1 - (A.t - hb) / 0.3; A.disc(q.x, q.y, 22 + 30 * (1 - k), null, `rgba(255,210,90,${k.toFixed(2)})`, 4); }
        const N = D.ring.length, live = slide != null ? slide : 0;
        if (D.Know() != null) A.text(`הממונה אמר: ${D.Know()}${D.lots > 1 ? ` · פיס ${D.lot + 1} מתוך ${D.lots}` : ''}`, A.W / 2, 106, { px: 17, c: '#FFE9A0' });
        // the fingers over each head, lit when counted; a running number on the floor stone
        let run = D.skips * D.lap();
        for (let j = 0; j < N; j++) {
          const i = (D.start + j) % N, man = men[i]; if (!man) continue;
          const h9 = GOVA1 ? 1.2 / Math.max(1, Math.hypot(P.x - man.position.x, P.z - man.position.z)) : 0, q = A.scr(man.position.x + (P.x - man.position.x) * h9, FL + (GOVA1 ? 2.85 : 3.6), man.position.z + (P.z - man.position.z) * h9), counted = !count && j < live; fing[i] = q;
          if (counted) run += D.ring[i].f;
          A.text('☝'.repeat(D.ring[i].f), q.x, q.y, { px: 18, stroke: true, c: counted || lit === i ? '#FFD24A' : '#FFFFFF' });
          if (counted) A.text(String(run), q.x + 22, q.y - 4, { px: 17, c: '#FFD24A' });   // (the number by the man's own fingers: on the floor it stood under his neighbour)
          if (j === 0) { const s = A.scr(man.position.x, FL + 0.1, man.position.z); A.text('בלי מצנפת', s.x, s.y + 32, { px: 12, c: '#DDE6FF' }); }
        }
        if (!count && D.phase === 'look' && N > 1 && live === 0) { const a = A.scr(men[D.start].position.x, FL + 1.2, men[D.start].position.z), n = men[(D.start + 1) % N], b = A.scr(n.position.x, FL + 1.2, n.position.z), g = A.g, w = Math.atan2(b.y - a.y, b.x - a.x), u = 0.45 + 0.12 * Math.sin(A.t * 5); g.save(); g.translate(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u); g.rotate(w); g.beginPath(); g.moveTo(20, 0); g.lineTo(-8, -14); g.lineTo(-2, 0); g.lineTo(-8, 14); g.closePath(); g.fillStyle = '#FFD24A'; g.strokeStyle = 'rgba(40,20,4,.8)'; g.lineWidth = 3; g.fill(); g.stroke(); g.restore(); }   // (which way they count)
        if (D.lapSeen) { const c = A.scr(P.x, FL + 0.1, P.z); A.disc(c.x, c.y + 40, 34, 'rgba(255,210,90,.22)', '#FFD24A', 3); A.text(`סיבוב = ${D.lapSum}`, c.x, c.y + 40, { px: 15, c: '#FFE9A0' }); if (lv >= 3) A.text(D.skips ? `דילגתם ${D.skips} סיבובים (${D.skips * D.lap()})` : 'נגיעה כאן = דילוג על סיבוב שלם', c.x, c.y + 86, { px: 12 }); }
        if (count) { A.text(String(count.sum), A.W / 2, A.H - 90, { px: 44, c: '#FFE9A0' }); }
        if (A.chosenSign && A.t - A.chosenSign.t < 3 && men[A.chosenSign.i]) { const p = men[A.chosenSign.i].position, q = A.scr(p.x, FL + 4.6, p.z); A.disc(q.x, q.y, 24, 'rgba(255,210,90,.5)', '#FFD24A', 3); A.text(A.chosenSign.sign, q.x, q.y + 1, { px: 24, stroke: false }); }
        if (!count && D.phase === 'look' && live === 0 && A.t < 7) { const s = men[D.start] && A.scr(men[D.start].position.x, FL + 1, men[D.start].position.z); if (s) A.hand(s.x, s.y); }
      },
      at() { return { x: P.x, y: FL + 3, z: P.z }; },
      dbg() { return { phase: D.phase, lot: D.lot, K: D.Know(), N: D.ring.length, target: D.target(), start: D.start, pts: D.pts, done: D.done, counting: !!count }; },
      dispose() { quiet(false); unroof(); },
    };
    function layout(A) {
      for (const k of men) { try { k.parent && k.parent.remove(k); } catch (e) { /* */ } }
      men = []; outMan = null;
      const N = D.ring.length;
      for (let i = 0; i < N; i++) { const p = posOf(i, N), k = kohenMesh(A, i === D.start ? { id: 'kohen-tzair-bahir' } : {}); k.position.set(p.x, FL, p.z); k.rotation.y = Math.atan2(P.x - p.x, P.z - p.z); k.scale.setScalar(TNUOT ? 1 : 0.85); men.push(k);
        if (GOVA1) { const R = new A.T.Vector3(), q = { R, L: null }; k.userData.own7 = true; k.userData.dmutAct = 'idle'; k.userData.dmutReach = () => { if (k === outMan && stepOut <= 0) return null; const d = Math.hypot(P.x - k.position.x, P.z - k.position.z) || 1, ux = (P.x - k.position.x) / d, uz = (P.z - k.position.z) / d; R.set(k.position.x + ux * 1.2 - uz * 0.3, FL + 2.45 + 0.04 * Math.sin(A.t * 1.3 + i * 1.7), k.position.z + uz * 1.2 + ux * 0.3); return q; }; } if (i === D.start) { const F = k.userData.dmutF; if (F) F.ready.then(() => gluyRosh(F)).catch(() => {});   // ── tzevet-10 ── (his turban is really off)
        const tur = k.children[3]; if (tur) tur.visible = false; } }
      slide = null; lit = -1;
    }
    function manAt(A, x, y) { let best = -1, bd = 60; men.forEach((k, i) => { const q = A.scr(k.position.x, FL + 1.6, k.position.z), d = Math.min(Math.hypot(q.x - x, q.y - y), fing[i] ? Math.hypot(fing[i].x - x, fing[i].y - y) : 999); if (d < bd) { bd = d; best = i; } }); return best; }
    /** how many kohanim the slide has passed from the starter, going round in the counting direction */
    function slideCount(A, f) {
      const c = A.scr(P.x, FL + 1.6, P.z), N = D.ring.length;
      const a0 = (() => { const s = men[D.start]; const q = A.scr(s.position.x, FL + 1.6, s.position.z); return Math.atan2(q.y - c.y, q.x - c.x); })();
      if (!f.data.acc) { f.data.acc = 0; f.data.last = Math.atan2(f.y0 - c.y, f.x0 - c.x); }
      const a = Math.atan2(f.y - c.y, f.x - c.x); let d = a - f.data.last; d = Math.atan2(Math.sin(d), Math.cos(d)); f.data.last = a; f.data.acc += d;
      // the counting direction on the screen: from the starter to the next one
      const s1 = men[(D.start + 1) % N], q1 = A.scr(s1.position.x, FL + 1.6, s1.position.z), dir = Math.sign(Math.atan2(Math.sin(Math.atan2(q1.y - c.y, q1.x - c.x) - a0), Math.cos(Math.atan2(q1.y - c.y, q1.x - c.x) - a0))) || 1;
      const startOff = Math.atan2(Math.sin(Math.atan2(f.y0 - c.y, f.x0 - c.x) - a0), Math.cos(Math.atan2(f.y0 - c.y, f.x0 - c.x) - a0)) * dir;
      if (f.data.acc * dir < -0.55 && !f.data.told) { f.data.told = 1; A.pop(A.W / 2, 200, 'סופרים לכיוון החץ', '#DDE6FF'); }
      const turns = (f.data.acc * dir + Math.max(0, startOff)) / (Math.PI * 2);
      return Math.max(0, Math.min(N, Math.round(turns * N + 0.5)));
    }
    const act = act3d(m, X, def);
    act.bot = () => ({ D, predictRight: () => { const i = D.target(); const r = D.predict(i); const A = act.probe(); count = { t: 0, k: 0, i: D.start, left: D.Know() - D.skips * D.lap(), stop: i, sum: D.skips * D.lap() }; void A; return r; } });
    return act;
  },
};
