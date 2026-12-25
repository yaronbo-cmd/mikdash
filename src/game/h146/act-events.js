/* ── build 146 ── h146/act-events.js — the stage's short acts (spec v5 §3.4, §3.5):
 *  · "אבן הסגירה" (sgira): the last stone, in the middle of the west wall where no gate is: a level-C crane place with 1 cm a side; it
 *    counts only when BOTH joints close — one side is not enough, the stone is lifted and seated again. Then its inner boss comes off;
 *    the OUTER BOSS STAYS FOR EVER (as the south-east corner's stone of the Mount whose boss remains to this day: Ritmeyer; here an
 *    illustration). The pack's finale follows (the gold wave round the four sides, the full screen, the ring from high).
 *  · "הלילה שופט" (layla): rain in the night, in the morning out to work (Ta'anit 23a, verified: "והיו יורדין גשמים בלילה, למחר נשבה
 *    הרוח ונתפזרו העבים וזרחה החמה ויצאו העם למלאכתן"; the fix itself an illustration). A wet band in the child's least closed joint: he
 *    lifts that stone by the crane and seats it again, no mortar. All joints ≤ 1 cm: the wall dries even, the "dry" bonus.
 *  · "העולם מגיב" (memune): the building overseer comes with a straight-edge and a plumb and checks ONLY finished work; he lays the edge
 *    along three stones and it rocks on the highest hump; two gentle flat blows level it; he checks again and goes. No hump: he nods,
 *    the "straight" bonus.  A fix 20 (once); "dry" / "straight" 40. A re-seated stone does not score its placement again. */
import { act3d } from '../h139/act3d.js';
import { swapDmut } from '../dmuyot/index.js'; import { GOVA1 } from '../dmuyot/gova.js';
import { craneKit, menofCam } from './act-menof.js';
import { bossKit, bossSpots } from './act-zizim.js';
import { makeZizim } from './m-zizim.js';
import { MENOF } from './m-menof.js';
import { closingFrame, mainFrame, keyStones, TH } from './geom2.js';
import { setLive, sync as syncWorld } from './world2.js';
import { TITLES, placeName, GIANT } from './site2.js';
import { hebrew, drainDamage } from './kit2.js';

export const ENV = { setTime: null, rain: null, restoreTime: null };
const call = (k, ...a) => { try { if (ENV[k]) ENV[k](...a); } catch (e) { /* */ } };
const camOf = (F, along, y, back = 14, side = -6) => { const e = F.at(along + side, -back, y + 4), a = F.at(along, 0, y + 0.6); return { eye: [e.x, e.y, e.z], aim: [a.x, a.y, a.z] }; };

export const SGIRA_ACT = {
  icon: '👑', title: TITLES.sgira,
  walkLine: () => `${TITLES.sgira} · באמצע החומה המערבית`,
  stand() { const C = closingFrame(), p = C.at(0, -10); return { x: p.x, z: p.z, face: [C.c.x, C.c.z] }; },
  prepare() {},
  make(m, X) {
    const st = X.M.st, C = closingFrame(), S = { along: 0, y: C.y, L: C.gap - 0.06, h: C.h, D: TH };
    let K = null, Bk = null, Z = null, phase = 'crane', stonePts = 0, tries = 0, placed = null; const dref = { ev: 0 };
    const kit = (A) => {
      tries++; dref.ev = 0;
      K = craneKit(A, C, [{ ...S }], { lv: 3, from: 'over', gap: 1, gapAt: 0, T: [MENOF.T[2]], swing: [8, 5, 3, 1][Math.min(3, tries - 1)],   /* (each new try the crew holds the guide rope a little steadier: no endless loop) */
        cam: () => menofCam(C, S, 1, 22),
        onDone: () => {
          const rec = K.M.stones[0] || { dev: 9, pts: 10 }; const k0 = K; K = null; k0.dispose();
          if (rec.dev > 1 + 1e-9) {   // one joint only: up again (a side is not enough)
            A.hint = 'רק צד אחד נסגר: מרימים את האבן ומושיבים שוב'; A.snd('creak'); setTimeout(() => kit(A), 900); return;
          }
          stonePts = rec.pts | 0; try { X.hit(A.at(), stonePts >= 40 ? 'gold' : stonePts >= 20 ? 'good' : 'ok', { text: '', craft: 'בונים', lift: 1.2 }); } catch (e) { /* */ }
          placed = A.box(S.L, S.h, TH, A.mat('#EEE4CC', { flatShading: true })); const p = C.at(0, 0, C.y + S.h / 2); placed.position.set(p.x, p.y, p.z); placed.rotation.y = C.yaw;
          const ob = A.box(1.3, 0.9, 0.7, A.mat('#CBBE9F', { flatShading: true })), q = C.at(0, TH / 2 + 0.35, C.y + 1.6); ob.position.set(q.x, q.y, q.z); ob.rotation.y = C.yaw;   // (the outer boss: stays)
          A.hint = 'שני המישקים נסגרו! עכשיו הזיז הפנימי. החיצוני נשאר לתמיד'; A.snd('joint');
          setTimeout(() => bosses(A), 1100);
        } });
      K.crane.kohen(X);
    };
    const bosses = (A) => {
      phase = 'boss'; Z = makeZizim({ lv: Math.min(2, st.lv.zizim || 1), kind: 'closing' }); A.model = Z; A.ev = 0;
      const y = C.y + S.h / 2;
      Bk = bossKit(A, Z, [{ face: 'in', stone: 0, type: 'reg', p: C.at(0, -TH / 2, y), nrm: { x: -C.n.x, z: -C.n.z }, F: C, along: 0, L: S.L, y: C.y }], {
        onDone: () => { const zr = Z.result(), pts = stonePts + Z.pts, max = 80, bad = (zr.dmg.medium | 0) + (K0dmg.medium | 0);
          const share = pts / max, stars = share >= 0.8 && !bad ? 3 : share >= 0.5 ? 2 : 1;
          A.finish({ stars, share, pts, perfect: pts >= max && !bad && !zr.dmg.light, dmg: { medium: bad } }, {}); } });
      Bk.start();
    };
    const K0dmg = { medium: 0 };
    const def = {
      build(A) { hebrew(A); A.stand = C.at(0, -10); setLive({ place: 'sgira' }); kit(A); },
      cam() { return menofCam(C, S, 1, 22); },
      ready(A) { A.hint = 'האבן האחרונה: סנטימטר מכל צד. נכנסים בלי תנודה ויורדים ישר'; },
      claim(f) { if (K) return K.claim(f); if (Bk) { const r = Bk.claim(f); if (r && Bk.down) Bk.down(f); return r; } return null; },
      move(f) { if (K) K.move(f); else if (Bk) Bk.move(f); },
      up(f) { if (K) K.up(f); else if (Bk) Bk.up(f); },
      frame(dt, A) {
        if (K) { const k0 = K; k0.frame(dt); for (; dref.ev < k0.M.events.length; dref.ev++) { const e = k0.M.events[dref.ev]; if (e.k === 'damage') { K0dmg.medium++; A.damage(e.level, e.why, A.at()); } } return; }
        if (Bk) { Bk.frame(dt); A.drain(Z, () => A.at()); }
      },
      draw(g, A) { if (K) K.draw(); else if (Bk) Bk.draw(); A.text(`${TITLES.sgira}${tries > 1 ? ` · ניסיון ${tries}` : ''}`, A.W / 2, 150, { px: 14 }); },
      at() { return C.at(0, 0, C.y + 1.5); },
      dbg() { return { cur: Z ? Z.cur : -1, stage: Z ? Z.stage() : null, adv: Z ? Z.advice() : null, steep: Z ? Z.steep() : null, bdone: Z ? Z.B.filter((q) => q.done).length : 0, turning: 0, untie: Bk ? Bk.untie : 0, phase, tries, stonePts, crane: K ? { i: K.M.i, phase: K.M.phase, h: +K.M.h.toFixed(2), x: +K.M.x.toFixed(1) } : null }; },
      dispose() { setLive(null); },
    };
    return act3d(m, X, def);
  },
};

export const LAYLA_ACT = {
  icon: '🌧', title: TITLES.layla,
  walkLine: (m) => `${TITLES.layla} · ${placeName(m.place)}`,
  stand(m) { const F = mainFrame(m.place); if (!F) return null; const p = F.at(-10, -12); return { x: p.x, z: p.z, face: [F.c.x, F.c.z] }; },
  prepare() {},
  make(m, X) {
    const st = X.M.st, place = m.place, F = mainFrame(place), KS = keyStones(place);
    const due = st.ev.due || { i: KS.length - 1, dev: 2 }, i = Math.max(0, Math.min(KS.length - 1, due.i | 0)), S = KS[i];
    let K = null, phase = 'night', t = 0, rec = null, A0 = null; const dref = { ev: 0 };
    const find = { at: 0.7, k: 0, seen: 0, hit: false, done: null, glow: 0 };
    const joint = (A) => { const out = -((S.D || TH) / 2) - 0.05, a = A.scr(F.at(S.along - S.L / 2, out, S.y + 0.05)), b = A.scr(F.at(S.along + S.L / 2, out, S.y + 0.05)); return { a, b }; };
    const onJoint = (A, f) => { const { a, b } = joint(A), dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((f.x - a.x) * dx + (f.y - a.y) * dy) / L2)), px = a.x + dx * k, py = a.y + dy * k; return { k, d: Math.hypot(f.x - px, f.y - py) }; };
    const findMove = (A, f) => {
      if (phase !== 'find' || find.hit) return; const q = onJoint(A, f); if (q.d > 60) return;
      find.k = q.k; find.seen = Math.max(find.seen, q.k);
      if (Math.abs(q.k - find.at) < 0.08) { find.hit = true; find.glow = 1; A.snd('chime'); A.buzz(20); A.pop(A.W / 2, A.H * 0.42, 'כאן המישק פתוח!');
        try { const p = F.at(S.along - S.L / 2 + S.L * find.at, -1, S.y); X.sparks(p.x, p.y, p.z, 10); } catch (e) { /* */ } setTimeout(() => { if (find.done) find.done(); }, 900); }
    };
    const finish = (A, stars, fixed) => {
      const out = fixed ? { fix: { i, dev: rec.dev } } : {};
      A.finish({ stars, share: stars / 3, pts: 0, perfect: false, dmg: {} }, out);
    };
    const allDry = (devNew) => { for (const s of Object.keys(st.crane)) { const c = st.crane[s]; if (!c || !c.done || (st.ziz[s] && st.ziz[s].done)) continue; for (const [j, q] of (c.stones || []).entries()) { const d = s === place && j === i ? devNew : q.dev; if (d > 1 + 1e-9) return false; } } return true; };
    const def = {
      build(A) {
        hebrew(A); A.stand = F.at(-10, -12);
        try { const c = st.crane[place]; if (c && c.stones[i] && !due.dry) c.stones[i].wet = true; } catch (e) { /* */ }
        setLive({ place, n: KS.length, bosses: true });
      },
      cam() { return camOf(F, S.along, S.y, 18, -8); },
      ready(A) {
        (async () => {
          call('setTime', 'night'); call('rain', true); A.snd('splash'); A.say('בלילה יורד גשם על החומה…');
          await new Promise((r) => setTimeout(r, globalThis.__H146_FAST ? 300 : 3000));
          call('rain', false); call('setTime', 'dawn'); A.say('למחר נשבה הרוח, העננים מתפזרים והשמש זורחת, ויוצאים למלאכה (תענית כג, א)');
          await new Promise((r) => setTimeout(r, globalThis.__H146_FAST ? 300 : 2800));
          call('restoreTime'); A.say('');
          if (due.dry) { A.hint = 'כל המישקים סגורים: החומה מתייבשת אחידה'; try { X.bonus(40, 'h146-dry', 'יבש'); } catch (e) { /* */ } setTimeout(() => finish(A, 3, false), 1600); phase = 'dry'; return; }
          // rule-67 fix: first the child FINDS the open place — a finger along the wet bed joint; the widest spot lights gold, and only
          // then the stone rises a hand-breadth by itself and is seated again by a short level-A crane (no fetch from the heap)
          phase = 'find'; A.hint = 'העבירו אצבע לאורך המישק הרטוב: איפה הוא פתוח?'; find.at = due.dev && due.dev < 0 ? 0.28 : 0.72;
          await new Promise((r) => { find.done = r; });
          phase = 'crane'; A.hint = 'מרימים את האבן ומושיבים אותה מחדש, בלי טיט';
          setLive({ place, n: KS.length, bosses: true, lift: i });
          K = craneKit(A, F, [{ ...S }], { lv: 1, from: 'over', T: [MENOF.T[Math.min(2, i)]], swing: 8,
            cam: () => menofCam(F, S),
            onDone: () => {
              rec = K.M.stones[0] || { dev: 9 }; const k0 = K; K = null; k0.dispose(); setLive({ place, n: KS.length, bosses: true });
              try { const c = st.crane[place]; if (c && c.stones[i]) c.stones[i].wet = false; } catch (e) { /* */ }
              try { X.bonus(20, 'h146-fix', 'תיקון'); } catch (e) { /* */ }
              if (allDry(rec.dev)) { try { X.bonus(40, 'h146-dry', 'יבש'); } catch (e) { /* */ } A.hint = 'המישק נסגר, והחומה מתייבשת אחידה'; }
              else A.hint = 'המישק סגור יותר. הקיר מתייבש';
              setTimeout(() => finish(A, rec.dev <= 1 ? 3 : rec.dev <= 3 ? 2 : 1, true), 1200);
            } });
          K.crane.kohen(X);
        })();
      },
      claim(f, A) { if (phase === 'find') { findMove(A, f); return 'find'; } return K ? K.claim(f) : null; },
      move(f, A) { if (phase === 'find') return findMove(A, f); if (K) K.move(f); },
      up(f) { if (K) K.up(f); },
      frame(dt, A) { t += dt; A0 = A; find.glow = Math.max(0, find.glow - dt * 0.4); if (K) { const k0 = K; k0.frame(dt); drainDamage(A, k0.M, dref); } },
      draw(g, A) {
        if (K) K.draw();
        if (phase === 'find' || find.glow > 0) {   // the wet band along the bed joint, darker where it is open; the finger's trace; the gold spot
          const { a, b } = joint(A), P = (k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
          A.seg(a, b, 'rgba(40,60,90,.55)', 9);
          if (find.seen > 0) A.seg(a, P(find.seen), 'rgba(255,246,224,.35)', 5);
          const w = P(find.at); A.disc(w.x, w.y, 9, 'rgba(30,45,75,.6)');
          if (find.hit) A.disc(w.x, w.y, 16 + 10 * find.glow, null, 'rgba(255,210,74,' + Math.max(0.2, find.glow).toFixed(2) + ')', 4);
          else if (phase === 'find') { const h = P(0.5 + 0.45 * Math.sin(t * 1.6)); A.text('☝', h.x, h.y + 34, { px: 22, stroke: false }); }
        }
        A.text(`${TITLES.layla} · ${placeName(place)}`, A.W / 2, 150, { px: 14 });
      },
      at() { return F.at(S.along, 0, S.y + 1); },
      dbg(A) { const j = phase === 'find' && A ? joint(A) : null; return { phase, i, dev: due.dev, find: { at: find.at, hit: find.hit, a: j && j.a, b: j && j.b }, crane: K ? { phase: K.M.phase, h: +K.M.h.toFixed(2) } : null }; },
      dispose() { setLive(null); call('restoreTime'); call('rain', false); },
    };
    return act3d(m, X, def);
  },
};

/** the overseer's fix: a tiny model in m-zizim's shape (the boss kit drives it) — two gentle flat blows; a deep or steep one scratches */
function makeFix(face, stone) {
  const b = { i: 0, face, stone, type: 'hump', stages: ['f', 'f'], at: 0, half: 0, blows: 0, done: false, pts: 0, hump: 1 };
  const Z = { lv: 1, events: [], B: [b], cur: 0, ang: 30, done: false, turning: 0, pts: 0, dmg: { light: 0, medium: 0 },
    get boss() { return b.done ? null : b; } };
  const emit = (e) => { Z.events.push(e); return e; };
  Z.setAngle = (d) => (Z.ang = Math.max(15, Math.min(70, d)));
  Z.steep = () => Z.ang >= 45;
  Z.stage = () => (b.done ? null : 'f');
  Z.advice = () => ({ band: 'flat', depth: 'gentle' });
  Z.blow = (deep) => {
    if (b.done) return null; b.blows++;
    if (deep || Z.steep()) { Z.dmg.light++; emit({ k: 'damage', level: 'light', why: 'scratch', i: 0 }); emit({ k: 'blow', i: 0, deep, steep: Z.steep(), take: 0, stage: false, at: b.at, of: 2 }); return b; }
    b.at++; emit({ k: 'blow', i: 0, deep, steep: false, take: 2, stage: true, at: b.at, of: 2 });
    if (b.at >= 2) { b.done = true; b.hump = 0; emit({ k: 'boss', i: 0, pts: 0, hump: 0 }); Z.done = true; emit({ k: 'done' }); }
    return b;
  };
  Z.step = () => {};
  return Z;
}
export const MEMUNE_ACT = {
  icon: '📏', title: TITLES.memune,
  walkLine: (m) => `${TITLES.memune} · ${placeName(m.place)}`,
  stand(m) { const F = mainFrame(m.place); if (!F) return null; const p = F.at(0, -11); return { x: p.x, z: p.z, face: [F.c.x, F.c.z] }; },
  prepare() {},
  make(m, X) {
    const st = X.M.st, place = m.place, F = mainFrame(place), kind = GIANT.includes(place) ? 'giant' : 'stretch';
    const due = st.ev.due || { i: -1 }, straight = !(due.i >= 0 && due.h > 0);
    const spots = bossSpots(place, kind), sp = straight ? spots[0] : spots[due.i] || spots[0];
    const side = sp.face === 'in' ? -1 : 1, KS = keyStones(place), ks = KS[sp.stone] || KS[0];
    let man = null, edge = null, Bk = null, Z = null, phase = 'walk', t = 0, rock = 1, found = false, asked = false, foundT = 0;
    const def = {
      build(A) {
        hebrew(A); A.stand = F.at(0, side * 11);
        setLive({ place, n: KS.length, bosses: false });
        // the overseer (he works: he checks), the straight-edge along three stones, the plumb
        man = new A.T.Group(); A.G.add(man);
        A.box(1.1, 2.6, 0.8, A.mat('#5C4A7A'), 0, 1.3, 0, man); const hd = new A.T.Mesh(new A.T.SphereGeometry(0.42, 10, 8), A.mat('#C99A72')); hd.position.y = 3.0; man.add(hd);
        A.box(1.25, 0.35, 0.95, A.mat('#E8DCC0'), 0, 2.9 + 0.35, 0, man);   // (his head cloth)
        if (GOVA1) { const a0 = F.at(0, side * 4, 0), b0 = F.at(0, 0, 0); man.rotation.y = Math.atan2(b0.x - a0.x, b0.z - a0.z); swapDmut(man, 'memune', { height: 3.5, face: '+z', y: 0 }); }   // (the overseer himself, his face to the wall, instead of a block with a ball)
        // his light tower by the face (the scaffold is gone with the bosses): a deck at the hump's height on four posts
        const deckY = Math.max(0, sp.p.y - 2.6), tw = new A.T.Group(); A.G.add(tw); const tp = F.at(ks.along, side * 4.2, 0); tw.position.set(tp.x, 0, tp.z); tw.rotation.y = F.yaw;
        if (deckY > 0.5) { A.box(5, 0.3, 3, A.mat('#6E5233'), 0, deckY, 0, tw); for (const a of [-2.3, 2.3]) for (const b of [-1.3, 1.3]) A.box(0.3, deckY, 0.3, A.mat('#8B6A44'), a, deckY / 2, b, tw); }
        man.userData.y = deckY + 0.15;
        const p0 = F.at(sp.along - 14, side * 4, 0); man.position.set(p0.x, A.ground(p0.x, p0.z), p0.z);
        edge = new A.T.Group(); A.G.add(edge); A.box(13, 0.32, 0.18, A.mat('#9A7A4E'), 0, 0, 0, edge);
        const q = F.at(ks.along, side * (TH / 2 + 0.95), sp.p.y); edge.position.set(q.x, q.y, q.z); edge.rotation.y = Math.atan2(-F.u.z, F.u.x); edge.visible = false;
      },
      cam() { const e = F.at(ks.along - 9, side * 24, sp.p.y + 3.5), t = F.at(ks.along, side * 2, sp.p.y + 0.6); return { eye: [e.x, e.y, e.z], aim: [t.x, t.y, t.z] }; },
      ready(A) { A.hint = 'ממונה הבנייה בא עם סרגל ואנך: הוא בודק רק עבודה גמורה'; phase = 'walk'; },
      claim(f, A) {
        if (phase === 'check' && !straight && !found && t > 0.5) { const q = A.scr(sp.p); if (Math.hypot(f.x - q.x, f.y - q.y) < 80) { found = true; foundT = t; A.snd('chime'); A.buzz(16); A.pop(q.x, q.y - 40, 'מצאתי!'); } else A.snd('ui'); return 'look'; }
        if (Bk) { const r = Bk.claim(f); if (r && Bk.down) Bk.down(f); return r; } return null;
      },
      move(f) { if (Bk) Bk.move(f); },
      up(f) { if (Bk) Bk.up(f); },
      frame(dt, A) {
        t += dt;
        if (phase === 'walk') {
          const k = Math.min(1, t / (globalThis.__H146_FAST ? 0.4 : 2.4)), p = F.at(ks.along - 1.5, side * 4.2, 0); man.position.set(p.x, A.ground(p.x, p.z) + man.userData.y * k, p.z); man.rotation.y = Math.atan2(-F.n.x * side, -F.n.z * side); man.visible = k > 0.15;   // (he climbs his tower)
          if (k >= 1) { phase = 'check'; t = 0; edge.visible = true; A.snd('measure'); }
        }
        if (phase === 'check') {
          edge.rotation.z = straight ? 0 : Math.sin(t * 7) * 0.05 * rock;
          if (!straight && t > 1.0 && !found && !asked) { asked = true; A.hint = 'על מה הסרגל מתנדנד? הקישו שם'; }
          if (t > 1.6 && (straight || found || t > 7)) {   // (rule-67 fix: the child finds the hump first — a tap on the rocking point; 7 s and it goes on)
            if (straight) { phase = 'nod'; t = 0; A.hint = 'הממונה מהנהן: החומה ישרה'; try { X.bonus(40, 'h146-straight', 'ישר'); } catch (e) { /* */ } A.snd('chime'); }
            else { phase = 'fix'; Z = makeFix(sp.face, sp.stone); A.model = Z; A.ev = 0; Bk = bossKit(A, Z, [{ ...sp, type: 'hump' }], { noLoops: true, onDone: () => { phase = 'recheck'; t = 0; rock = 0; } }); Bk.start(); A.hint = 'הסרגל מתנדנד על גבנון: שתי מכות עדינות ושטוחות'; }
          }
        }
        if (phase === 'nod') { man.rotation.x = Math.sin(t * 6) * 0.12 * Math.max(0, 1 - t / 1.2); if (t > 1.6) { phase = 'end'; A.finish({ stars: 3, share: 1, pts: 0, perfect: false, dmg: {} }, {}); } }
        if (phase === 'fix' && Bk) { Bk.frame(dt); A.drain(Z, () => A.at()); edge.rotation.z = Math.sin(t * 7) * 0.05; }
        if (phase === 'recheck') { edge.rotation.z = 0; if (t > 1.2 && t - dt <= 1.2) { try { X.bonus(20, 'h146-fix', 'תיקון'); } catch (e) { /* */ } A.hint = 'הסרגל שוכב ישר. הממונה בודק שוב, ומהנהן'; A.snd('chime'); } man.rotation.x = Math.sin(t * 6) * 0.1; if (t > 2.4) { phase = 'end'; A.finish({ stars: Z && Z.dmg.light ? 2 : 3, share: 1, pts: 0, perfect: false, dmg: {} }, { fix: { i: due.i } }); } }
      },
      draw(g, A) {
        if (Bk && phase === 'fix') Bk.draw();
        if (phase === 'check' && !straight && t > 0.5) { const q = A.scr(sp.p), k = 0.5 + 0.5 * Math.sin(t * 7); if (q.on !== false) A.disc(q.x, q.y, found ? 26 : 14 + 8 * k, null, found ? '#FFD24A' : 'rgba(255,233,160,' + (0.35 + 0.5 * k).toFixed(2) + ')', found ? 5 : 3); }
        A.text(`${TITLES.memune} · ${placeName(place)}`, A.W / 2, 150, { px: 14 });
      },
      at() { return { x: sp.p.x, y: sp.p.y, z: sp.p.z }; },
      dbg(A) { return { hp: A && sp ? A.scr(sp.p) : null, found, cur: Z && !Z.done ? 0 : -1, stage: Z ? Z.stage() : null, adv: Z ? Z.advice() : null, steep: Z ? Z.steep() : null, bdone: Z && Z.done ? 1 : 0, turning: 0, untie: 0, phase, straight, i: due.i, fix: Z ? Z.B[0].at : null }; },
      dispose() { setLive(null); },
    };
    void syncWorld;
    return act3d(m, X, def);
  },
};
