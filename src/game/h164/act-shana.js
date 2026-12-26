/* ── build 164 ── h164/act-shana.js — the year's five in the world (rules: m-shana.js; detail docs/brainstorm/shlav-b-gal-8/ 01+04+06,
 * build conditions 07 §10–14). Left thumb = where / which, right thumb = the deed. The material is the interface: no meters, no numbers.
 *  · ח שמחת בית השואבה: the ladder — LEFT and RIGHT thumbs in turn (press = a hand on the rung; both pressed = the jar steadies); the
 *    cup — HOLD right to tilt the jar, "הורידו" (left) to lift it; the worn garment — DRAG a strip off it (its length against the
 *    cup); TAP the wick to light. Then the torches (optional): a resting thumb is a hand under the torch; SWIPE UP from it to toss —
 *    the swipe's length is the height, a slant toward the other side sends it to the other hand; "עוד אבוקה" / "דיה" at the top.
 *  · ט הפרים: (B/C) tap a day on the strip = the flag; (C) tap two tablets; TAP the tablet where the hand starts, then CIRCLE the table
 *    with a finger — a token falls on each tablet passed; the lambs: RIGHT tap = one lamb on the glowing tablet, LEFT tap = on to the
 *    next. Day 8: tap = the fingers out, tap = the one bull.
 *  · י פסח שני: tap what the traveller carries (the lens); LEFT "לא היום" / RIGHT "היכנס"; (C) "לממונה" at the top. The two houses:
 *    tap a thing in the second house. The kat: RIGHT tap = the bazich passes.
 *  · יא הקופות: karoz — swipe from the city out along a road; shulchani — tap coins from the purse onto the pan (tap on the pan = back),
 *    "שקלו"; truma — drag each suspect thing to its place on the shelf; "אתרום?"; (C) tap as the shekel passes before you; tap a big
 *    kupa, HOLD right to scoop, tap rolled shekels to gather them, DRAG the mitpachat onto the big, "השאירו גלויה" for the third.
 *  · יב הקהל: drag a beam to the slot its notches fit; drag a group onto a passage (C: the upper lane = the first call, the lower = the
 *    second), "תקעו"; drag the scroll to the next one by his clothes, a second thumb under it; RIGHT tap = the next passage. */
import { hakhelMen, kupotMan, courtGates } from './yad164.js';   // ── bamai-3 ──
import * as K from '../olam/tnu-kupa.js';   // ── tzevet-10 ──
import { go } from '../olam/tnu-mesi.js';
import { feast, nation, bima } from '../olam/tnu-simcha.js';   // ── tzevet-10 ──
import * as THREE7 from 'three';
import { maalot } from '../olam/leviim/duchan.js';   // ── leviim ──
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { loadKli } from '../dmuyot/kelim.js';
import { table, tablet, beam, portal, shelf, trestle } from '../olam/tnu-pic.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-7, 10 ──
import { TMUNA, man } from '../dmuyot/tmuna.js';
import { NASHIM } from '../olam/tnu-pb.js';   // ── tzevet-5 ── (the women's court's floor)
import { makeShoeva, makeParim, makePesach2, makeKupot, makeHakhel, SH, MISHMAROT, SUSPECT, KP } from './m-shana.js';
import { parimTable, PARCAM } from './parim9.js';
import { stationAct as station0, S8, FL, kohenMesh, bigBtn, hitBtn, inRect, flame, clamp, feed164 } from './kit164.js';

/* the law's line, its font fitted to the banner (kit160's law draws 18px always, and a long mishna ran out past the banner's ends) */
let MC0 = null;
function lawFit(A, s) {
  const w = Math.min(A.W - 40, 560); let px = 18;
  try { MC0 = MC0 || document.createElement('canvas').getContext('2d'); for (; px > 10; px--) { MC0.font = A.font(px, 800); if (MC0.measureText(s).width <= w - 30) break; } } catch (e) { /* */ }
  A.rr(A.W / 2 - w / 2, 46, w, 40, 20, 'rgba(120,80,10,.85)', '#FFD24A', 3); A.text(s, A.W / 2, 66, { px, c: '#FFF6E0' });
}
/* and the camera follows the phase: act3d shoots spec.cam once, at the act's start (a phase's own angle — the loaves' waving east of
 * the altar, the road, the city — was never reached) */
const camKey = (c) => (c && c.eye && c.aim ? c.eye.join() + '|' + c.aim.join() : '');
/* pops of one moment in turn: two or three events of the same frame (the basket full · the road · the king) popped at the same spot
 * and their lines lay over each other, unreadable; a pop waits until the one at its spot has risen and faded */
function popQueue(A) {
  if (A.q8) return; A.q8 = [];
  const p0 = A.pop, busy = (x, y) => A.pops.some((q) => q.t < 0.9 && Math.abs(q.x - x) < 80 && Math.abs(q.y - y) < 40);
  A.pop = (x, y, s, c) => { if (busy(x, y) || A.q8.length) A.q8.push([x, y, s, c]); else p0(x, y, s, c); };
  A.q8tick = () => { while (A.q8.length && !busy(A.q8[0][0], A.q8[0][1])) p0(...A.q8.shift()); if (A.q8.length > 4) A.q8.splice(0, A.q8.length - 4); };
}
const stationAct = (spec) => {
  const L = spec.law, out = { ...spec };
  const fr0 = spec.frame; out.frame = (dt, A, D, S, X) => { popQueue(A); A.q8tick(); if (fr0) fr0(dt, A, D, S, X); };
  if (L) { out.law = null; out.draw = (A, D, S, X) => { lawFit(A, typeof L === 'function' ? L(D, S) : L); if (spec.draw) spec.draw(A, D, S, X); }; }
  if (typeof spec.cam === 'function') {
    out.frame0 = out.frame;
    out.cam = (A, D, S) => { const c = spec.cam(A, D, S); S.camK = camKey(c); return c; };
    out.frame = (dt, A, D, S, X) => {
      out.frame0(dt, A, D, S, X);
      let c = null; try { c = spec.cam(A, D, S); } catch (e) { /* */ }
      const k = camKey(c); if (k && S.camK != null && k !== S.camK) { S.camK = k; try { X.shot(c.eye, c.aim, 1.2); } catch (e) { /* */ } }
    };
  }
  return station0(out);
};

// (build 164, the probe: the book's eye for the bulls' table stood in the court's north wall (z 74 > 67.5): inside the Gazit, from the south)
const SV = S8.shoeva, PR = { ...S8.parim, cam: { eye: [-81, FL + 9, 53], aim: [-81, FL, 64] } }, P2 = S8.pesach2, KU = S8.kupot, HK = S8.hakhel;
const shot = (X, c) => { try { X.shot(c.eye, c.aim, 1.2); } catch (e) { /* */ } };
const sparks = (X, p, y, n = 24) => { try { X.sparks(p.x, y, p.z, n); } catch (e) { /* */ } };

/* ───────── ח שמחת בית השואבה ───────── */
const cupAt = (A) => ({ x: A.W / 2, y: 215 });   // (under the hint bar, the jar over it too)
/** ── tzevet-9 ── the line at the gate walks up */
const THIS7 = (S, D) => {
    if (!S.q7) return; const g = P2.gate, gate = D.phase === 'gate'; S.k.rotation.y = Math.atan2(4.6, -1);
    for (const q of S.q7) { const n = q.i - D.gi, k = q.root; if (n < 0 || !gate) { const u = go(k.r7 || (k.r7 = { root: k }), g.x - 6 - q.i, NASHIM, g.z - 9, Math.PI); k.visible = !(n < 0 && u); } else go(k.r7 || (k.r7 = { root: k }), g.x + 5.2 + n * 2.9, NASHIM, g.z + 1 - n * 1.7, Math.atan2(-3.2, 1 + n * 1.7)); }
};
const MACAM = { eye: [29.5, 12.6, 6.2], aim: [14.5, 12.6, -0.6] };   // ── leviim ── (the singers on the fifteen steps)
export const SHOEVA_ACT = stationAct({
  k: 'shoeva', walk: 'עזרת הנשים · מוצאי יום טוב',
  stand: { x: SV.menorah.x + 6, z: SV.menorah.z + 6 },
  model: (lv, n, X) => makeShoeva({ lv, n, day: feed164(X).day }),
  place: () => ({ x: SV.menorah.x, y: 30, z: SV.menorah.z }),
  /* ── tzevet-9 ── the young kohen climbs the menorah's own ladder (temple.js LAD7), and the camera climbs with him */
  cam: (A, D, S) => { if (!TNUOT || !S || !S.k) return SV.cam; const p = S.k.position; return D.phase === 'climb' ? (GOVA1 ? { eye: [p.x + 4.5, p.y + 5.2, p.z + 11.5], aim: [p.x - 0.6, p.y + 2.2, p.z] } : { eye: [p.x + 12.5, p.y + 6.5, p.z + 12], aim: [p.x - 1.5, p.y + 1.6, p.z] }) : D.phase === 'juggle' ? SV.cam : { eye: [p.x + 7, p.y + 6, p.z + 9], aim: [p.x - 3, p.y + 1.6, p.z - 1] }; },
  build(A, D, S) {
    S.f10 = feast(A); if (GOVA1 && TNUOT) S.ma9 = maalot(A);   // ── leviim ──
    S.k = kohenMesh(A, { id: TNUOT ? 'naar-kehuna' : undefined }); S.k.position.set(SV.menorah.x + 2, NASHIM, SV.menorah.z + 2);
    if (TNUOT) { S.k.userData.freeY = true; S.y7 = 0; S.at7 = (u) => { const y = NASHIM + 0.9 + u * 45; S.k.position.set(58 + 6.6 - Math.tan(0.12) * (y - 30) + 0.62, y, 26); S.k.rotation.y = -Math.PI / 2; }; S.at7(0); S.jar7 = new THREE7.Group(); A.G.add(S.jar7);
      loadKli('52-kad-shemen-v3').then((src) => { const o = src.clone(true); o.updateMatrixWorld(true); const b = new THREE7.Box3().setFromObject(o), s = 1.5 / Math.max(0.01, b.max.y - b.min.y); o.scale.setScalar(s); o.position.y = -b.max.y * s; S.jar7.add(o); }).catch(() => {}); }
  },
  claim(f, A, D, S) {
    if (D.phase === 'climb') { const h = f.x < A.W / 2 ? 'L' : 'R'; const r = D.step(h); A.snd(r === 'ok' ? 'pop' : r === 'spill' ? 'splash' : 'ui'); return 'grip' + h; }
    if (D.phase === 'pour') { if (hitBtn(f, S.lift)) { const r = D.lift(); A.snd(r === 'full' ? 'chime' : 'ui'); return null; } return f.x > A.W / 2 ? 'tilt' : null; }
    if (D.phase === 'wick') return f.x < A.W * 0.4 ? 'strip' : null;
    if (D.phase === 'light') { if (hitBtn(f, S.wick)) { D.light(); A.snd('fanfare'); } return null; }
    if (D.phase === 'juggle') {
      if (hitBtn(f, S.more)) { D.more(); A.snd('chime'); return null; }
      if (hitBtn(f, S.enough)) { D.enough(); return null; }
      if (D.floor && Math.hypot(f.x - A.W / 2, f.y - (A.H - 60)) < 70) { D.pickup(); A.snd('ui'); return null; }
      return f.x < A.W / 2 ? 'hL' : 'hR';
    }
    return null;
  },
  up(f, A, D) {
    if (f.role === 'strip') { const len = clamp((f.x - f.x0) / (A.W * 0.5), 0, 1.2); if (len > 0.05) { const r = D.tear(len); A.snd(r === 'ok' ? 'pop' : 'ui'); } }
    if (f.role === 'hL' || f.role === 'hR') {
      const up = f.y0 - f.y; if (up < 40) return;
      const hand = f.role === 'hL' ? 'L' : 'R', dx = f.x - f.x0, to = hand === 'L' ? (dx > 40 ? 'R' : 'L') : (dx < -40 ? 'L' : 'R');
      const r = D.toss(hand, up / (A.H * 0.6), to); if (r) A.snd(r === 'touch' ? 'thud' : 'pop');
    }
  },
  frame(dt, A, D, S) {
    if (S.f10) S.f10.frame(dt);
    if (S.at7) {
      const on = D.phase !== 'juggle', want = D.phase === 'climb' ? D.rung / D.rungs : 1, d = want - S.y7; S.y7 += Math.sign(d) * Math.min(Math.abs(d), dt * 0.09 * Math.max(1, Math.abs(d) * 9));
      if (on) { S.at7(S.y7); S.k.userData.dmutAct = Math.abs(d) > 0.002 ? 'climb' : 'idle'; } else { S.k.position.set(SV.menorah.x + 2, NASHIM, SV.menorah.z + 2); S.k.rotation.y = 0.8; }
      S.jar7.visible = D.phase === 'climb' || D.phase === 'pour'; const p = S.k.position; S.jar7.position.set(p.x + 0.35, p.y + 2.1, p.z + 1.05); S.jar7.rotation.x = D.phase === 'climb' ? 0.7 * Math.sin(D.sw) : 0;
      if (GOVA1) {   // ── bamai-2 ── (he went up with both arms hanging and the jar floated at his hip: it is on his left shoulder, the left hand on it, the right goes from rung to rung; at the top both hands tip it)
        const c = S.h9 || (S.h9 = { R: new THREE7.Vector3(), L: new THREE7.Vector3(), y: p.y + 2.9, k: 0 }); if (!S.k.userData.dmutReach) S.k.userData.dmutReach = () => (S.jar7.visible ? c : null); S.jar7.scale.setScalar(0.72);
        if (D.phase === 'climb') { const w = 0.16 * Math.sin(D.sw), ry = Math.ceil((p.y + 2.35) / 0.9) * 0.9; c.y += (ry - c.y) * Math.min(1, dt * 7); S.jar7.position.set(p.x + 0.12, p.y + 3.92, p.z + 0.62 + w); S.jar7.rotation.set(w * 1.6, 0, 0); c.R.set(p.x - 0.6, c.y, p.z - 0.3); c.L.set(p.x - 0.12, p.y + 3.42, p.z + 0.78 + w); }
        else { c.k += ((A.has('tilt') ? 1 : 0) - c.k) * Math.min(1, dt * 5); S.jar7.position.set(p.x - 0.78 - 0.1 * c.k, p.y + 3.2 + 0.1 * c.k, p.z); S.jar7.rotation.set(0, 0, 0.15 + 1.35 * c.k); S.jar7.updateMatrixWorld(); S.jar7.localToWorld(c.R.set(0, -0.5, -0.42)); S.jar7.localToWorld(c.L.set(0, -0.7, 0.42)); }
      }
    }
    if (D.phase === 'climb') D.time(dt, { hold: !!(A.has('gripL') && A.has('gripR')) });
    else if (D.phase === 'pour') { D.pour(!!A.has('tilt')); D.time(dt); }
    else if (D.phase === 'juggle') D.time(dt, { L: !!A.has('hL'), R: !!A.has('hR') });
  },
  on: {
    same(e, A) { A.pop(A.W / 2, 164, 'יד ורגל לסירוגין: עכשיו היד השנייה', '#FFE9C0'); },
    spill(e, A) { A.buzz(25); A.pop(A.W / 2, 164, 'הכד מתנדנד והשמן נשפך: שתי ידיים על השלב, וחכו', '#FFC0A0'); },
    rung(e, A) { A.buzz(8); },
    cupTop(e, A) { A.snd('chime'); A.pop(A.W / 2, 164, 'בראש המנורה: ספל של זהב'); },
    over(e, A) { A.buzz(20); A.pop(A.W / 2, 164, 'השמן גולש על הקנה: הרימו את הכד', '#FFC0A0'); },
    low(e, A) { A.pop(A.W / 2, 164, 'הזהב עוד נראה מעל השמן: עוד קצת', '#FFE9C0'); },
    garments(e, A) { A.pop(A.W / 2, 164, 'מבלאי מכנסי הכהנים: הפתילות שלך'); },
    short(e, A) { A.pop(A.W / 2, 164, 'הפתילה קצרה: אינה מגיעה לשמן', '#FFE9C0'); },
    long(e, A) { A.pop(A.W / 2, 164, 'הפתילה ארוכה: טובעת בשמן', '#FFE9C0'); },
    city(e, A, D, S, X) { A.buzz([30, 30, 60]); A.pop(A.W / 2, 164, 'אין חצר בירושלים שאינה מאירה'); sparks(X, SV.menorah, 34, 40); setTimeout(() => shot(X, SV.city), 900); },
    torches(e, A) { A.pop(A.W / 2, 194, 'רשות: שתי אבוקות. אגודל מתחת = יד מוכנה, החלקה למעלה = זריקה'); },
    toss(e, A) { A.buzz(6); },
    catch(e, A) { A.buzz(10); },
    drop(e, A) { A.snd('thud'); A.buzz(30); A.pop(A.W / 2, 164, 'האבוקה נפלה: הרימו אותה, וממשיכים', '#FFE9C0'); },
    touch(e, A) { A.buzz(30); A.pop(A.W / 2, 164, 'שתיים נגעו זו בזו: גבהים שונים', '#FFC0A0'); },
    pattern(e, A) { A.snd('starPop'); A.pop(A.W / 2, 164, `${['', '', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה'][e.n]} באוויר!`); },
    more(e, A) { A.pop(A.W / 2, 194, 'עוד אבוקה: התבנית משתנה'); },
    rsg8(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, 164, 'שמונה אבוקות, ואין נוגעות זו בזו: כרבן שמעון בן גמליאל'); sparks(X, SV.menorah, 30, 60); },
    levites(e, A, D, S, X) { A.pop(A.W / 2, 224, 'הלויים בכלי שיר על חמש עשרה המעלות'); sparks(X, SV.steps, NASHIM + 4, 24); if (S.ma9) { shot(X, MACAM); setTimeout(() => { if (D.phase === 'juggle') shot(X, SV.cam); }, 6500); } },
  },
  snapAt: ['cupTop', 'garments', 'lit'],
  hint(D) {
    return {
      climb: 'אגודל שמאל, אגודל ימין, לסירוגין. שניהם לחוצים = הכד נרגע',
      pour: 'החזיקו מימין: מטים את הכד. מלא עד השפה? "הורידו"',
      wick: 'גררו רצועה מן הבגד הבלוי ימינה: באורך שמגיע לשמן',
      light: 'הקישו על הפתילה: הדליקו',
      juggle: D.best >= D.torches && D.torches < D.cap ? 'יפה! "עוד אבוקה" — או "דיה"' : 'אגודל מונח = יד מוכנה. החליקו למעלה: ארוך = גבוה, לצד = ליד השנייה',
    }[D.phase] || '';
  },
  law: (D) => (D.phase === 'juggle' ? 'היה נוטל שמונה אבוקות של אור, ואין נוגעות זו בזו (סוכה נג, א)' : 'מבלאי מכנסי כהנים ומהמייניהן היו מפקיעין, ובהן היו מדליקין (סוכה ה, ג)'),
  draw(A, D, S) {
    if (!(S.at7 && D.phase === 'climb')) A.rr(0, 0, A.W, A.H, 0, 'rgba(6,8,22,.55)');
    if (S.at7 && D.phase === 'climb') {   // (he and his ladder are in the world; here only how far he is, and the oil that spills)
      const x = A.W - 40, y0 = 190, y1 = A.H - 190; A.rr(x - 6, y0, 12, y1 - y0, 6, 'rgba(255,240,200,.25)'); A.rr(x - 6, y1 - (y1 - y0) * S.y7, 12, (y1 - y0) * S.y7, 6, '#E9C46A'); A.disc(x, y0 - 14, 12, '#D9B24A', '#FFE27A', 2);
      if (Math.abs(D.sw) > SH.SLIP[D.lv] * 0.8) { const q = S.jar7.position, s = A.scr(q.x, q.y - 1, q.z); if (s) for (let i = 0; i < 3; i++) A.disc(s.x, s.y + 20 + ((A.t * 90 + i * 14) % 40), 3, '#E0C060'); }
      return;
    }
    if (D.phase === 'climb') {
      const x = A.W / 2, top = 170, bot = A.H - 40, n = D.rungs, step = (bot - top) / n;
      A.seg({ x: x - 50, y: top }, { x: x - 50, y: bot }, '#8A6A3A', 8); A.seg({ x: x + 50, y: top }, { x: x + 50, y: bot }, '#8A6A3A', 8);
      for (let i = 0; i <= n; i++) A.seg({ x: x - 50, y: bot - i * step }, { x: x + 50, y: bot - i * step }, i <= D.rung ? '#C9A060' : '#6A4A2A', 6);
      const y = bot - D.rung * step - 20; A.text('🧒', x, y, { px: 44 });
      const jx = x + 70 + 60 * Math.sin(D.sw), jy = y + 30 * Math.cos(D.sw) - 20; A.seg({ x: x + 40, y: y - 10 }, { x: jx, y: jy }, 'rgba(255,240,200,.6)', 2); A.text('🏺', jx, jy, { px: 34 });
      if (Math.abs(D.sw) > SH.SLIP[D.lv] * 0.8) for (let i = 0; i < 3; i++) A.disc(jx, jy + 20 + ((A.t * 90 + i * 14) % 40), 3, '#E0C060');
      flame(A, x, top - 30, 0.2); A.disc(x, top - 14, 18, '#D9B24A', '#FFE27A', 3);
      return;
    }
    const c = cupAt(A);
    if (D.phase !== 'juggle') A.rr(c.x - 70, c.y - 30, 140, 70, 30, '#D9B24A', '#FFE27A', 4);
    const lvl = D.phase === 'pour' ? D.cup : 1; if (D.phase !== 'juggle') A.rr(c.x - 62, c.y + 32 - 56 * clamp(lvl, 0, 1), 124, 56 * clamp(lvl, 0, 1), Math.min(20, 28 * clamp(lvl, 0, 1)), 'rgba(200,170,40,.9)');
    if (D.phase === 'pour') {
      if (A.has('tilt')) { A.text('🏺', c.x + 90, c.y - 60, { px: 50 }); A.seg({ x: c.x + 70, y: c.y - 46 }, { x: c.x + 20, y: c.y }, 'rgba(220,190,60,.9)', 5); } else A.text('🏺', c.x + 110, c.y - 40, { px: 50 });
      if (D.overs && D.cup >= 1) for (let i = 0; i < 4; i++) A.disc(c.x - 70 + i * 4, c.y + 40 + ((A.t * 60 + i * 12) % 60), 3, '#E0C060');
      S.lift = bigBtn(A, A.left().x, A.left().y, '🤚', 'הורידו', D.cup > 0.5);
      return;
    }
    if (D.phase === 'wick') {
      A.rr(30, A.H / 2 - 60, A.W * 0.3, 180, 14, '#E8E0D0', '#A09080', 3); for (let i = 0; i < 6; i++) A.seg({ x: 40, y: A.H / 2 - 40 + i * 28 }, { x: 30 + A.W * 0.3 - 10, y: A.H / 2 - 40 + i * 28 }, 'rgba(150,140,120,.6)', 2);
      A.text('בלאי מכנסי כהנים', 30 + A.W * 0.15, A.H / 2 + 136, { px: 14 });
      const f = A.has('strip'); if (f) { A.seg({ x: f.x0, y: f.y0 }, { x: Math.max(f.x0, f.x), y: f.y0 }, '#F4EEDD', 10); }
      A.seg({ x: c.x - 30, y: c.y - 30 }, { x: c.x - 30, y: c.y + 30 }, 'rgba(255,255,255,.15)', 1);
      return;
    }
    if ((D.lit && D.phase !== 'juggle') || D.phase === 'light') {
      A.seg({ x: c.x, y: c.y - 10 }, { x: c.x, y: c.y - 40 }, '#F4EEDD', 6);
      if (D.lit) flame(A, c.x, c.y - 40, 0.9); else S.wick = bigBtn(A, A.right().x, A.right().y, '🔥', 'הדליקו');
    }
    if (D.phase === 'juggle') {
      const hx = { L: A.W * 0.22, R: A.W * 0.78 }, hy = A.H - 120;
      for (const h of ['L', 'R']) { A.disc(hx[h], hy, 46, A.has('h' + h) ? 'rgba(255,220,150,.35)' : 'rgba(255,255,255,.08)', 'rgba(255,235,190,.6)', 2); for (let i = 0; i < D.hands[h]; i++) flame(A, hx[h] - 12 + i * 12, hy - 20, 0.4, { ph: i }); }
      for (const a of D.air) { const q = a.t / a.T, x = hx[a.from] + (hx[a.to] - hx[a.from]) * q, y = hy - 4 * q * (1 - q) * (50 + a.h * (hy - 200)); /* (the highest throw peaks under the hint bar) */ flame(A, x, y, 0.5, { ph: q * 9 }); A.seg({ x, y }, { x, y: y + 26 }, '#6A4A2A', 4); }
      for (let i = 0; i < D.floor; i++) { A.seg({ x: A.W / 2 - 40 + i * 30, y: A.H - 60 }, { x: A.W / 2 - 14 + i * 30, y: A.H - 50 }, '#6A4A2A', 5); flame(A, A.W / 2 - 40 + i * 30, A.H - 62, 0.15); }
      S.more = D.best >= D.torches && D.torches < D.cap && !D.floor ? bigBtn(A, A.W - 90, 200, '🔥', 'עוד אבוקה', true, 34) : null;
      S.enough = bigBtn(A, 90, 200, '🎶', 'דיה', false, 30);
    }
  },
});

/* ───────── ט הפרים ───────── */
// the round table seen at a slant: the 24 tablets on an ellipse under the hint bar (build 164, the probe: on a circle of H·0.36 round
// H/2+30 the top tablets lay under the law and the hint, and the days' flags on the ring)
const TB = (A) => { if (A.tab3) { const c = A.tab3.c(), t = A.tab3.at(0), r = A.tab3.at(6); return { cx: c.x, cy: c.y, rx: r.x - c.x, ry: c.y - t.y }; } const ry = (A.H - 210) / 2; return { cx: A.W / 2, cy: 190 + ry, rx: Math.min(A.W * 0.38, 340), ry }; };   // (the top row under the pops' line, y 164)
const tabAt = (A, i) => { if (A.tab3) return A.tab3.at(i); const T = TB(A), a = -Math.PI / 2 + (i * Math.PI * 2) / 24; return { x: T.cx + T.rx * Math.cos(a), y: T.cy + T.ry * Math.sin(a), a }; };
const sectorOf = (A, f) => { if (A.tab3) return A.tab3.sector(f); const T = TB(A); let a = Math.atan2((f.y - T.cy) / T.ry, (f.x - T.cx) / T.rx) + Math.PI / 2; if (a < 0) a += Math.PI * 2; return Math.round(a / (Math.PI * 2 / 24)) % 24; };
const TOK = { bull: '🐂', ram: '🐏', goat: '🐐', lamb: '🐑' };
const dayX = (A, d) => A.W / 2 + (d - 4) * Math.min(80, (A.W - 120) / 8);
export const PARIM_ACT = stationAct({
  k: 'parim', walk: 'לשכת הגזית · חול המועד',
  stand: { x: PR.x + 4, z: PR.z - 7 },   // (inside the Gazit: z + 5 stood in the court's north wall)
  model: (lv, n, X) => makeParim({ lv, n, day: feed164(X).day }),
  place: () => ({ x: PR.x, y: PR.y + 2, z: PR.z }),
  cam: () => (GOVA1 ? PARCAM(PR) : PR.cam),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(PR.x + (GOVA1 ? -1.5 : 7), FL, PR.z - (GOVA1 ? 4 : 2)); if (GOVA1) S.men9 = parimTable(A, S, PR); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); },
  claim(f, A, D, S) {
    if (D.phase === 'flag') { for (let d = D.day; d <= 7; d++) if (Math.hypot(f.x - dayX(A, d), f.y - TB(A).cy) < 32) { D.flag(d); A.snd('pop'); return null; } if (Math.hypot(f.x - dayX(A, 8), f.y - TB(A).cy) < 32) { D.flag(0); A.snd('pop'); } return null; }
    const tab = () => { for (let i = 0; i < 24; i++) { const p = tabAt(A, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 26) return i; } return -1; };
    if (D.phase === 'pair') { const i = tab(); if (i >= 0) { D.pick2(i); A.snd('pop'); } return null; }
    if (D.phase === 'start') { const i = tab(); if (i >= 0) { const r = D.begin(i); A.snd(r === 'ok' ? 'chime' : 'thud'); if (r === 'ok') return 'sow'; } return null; }
    if (D.phase === 'sow') return 'sow';
    if (D.phase === 'lambs') { if (f.x > A.W / 2) { const r = D.lamb(); A.snd(r === 'ok' ? 'pop' : 'ui'); } else { const r = D.next(); A.snd(r === 'crowd' ? 'thud' : 'ui'); } return null; }
    if (D.phase === 'pais') { D.finger(); A.snd('ui'); return null; }
    if (D.phase === 'one') { D.offer(); A.snd('chime'); return null; }
    return null;
  },
  move(f, A, D) { if (f.role === 'sow' && D.phase === 'sow' && sectorOf(A, f) === D.cur) { D.sow(); A.snd('pop'); A.buzz(8); } },
  on: {
    repel(e, A) { A.buzz(25); A.pop(A.W / 2, 164, 'הלוחית הזאת הקריבה פר אתמול: האסימון מחליק הלאה', '#FFC0A0'); },
    skip(e, A) { A.buzz(20); A.pop(A.W / 2, 164, 'חוזרין חלילה: מן הלוחית שאחרי הפר האחרון של אתמול', '#FFE9C0'); },
    lambsStart(e, A) { A.pop(A.W / 2, 164, 'הכבשים: לנותרות, שניים שניים לראשונות, ואחר כך אחד אחד'); },
    raise(e, A, D, S) { S.raise = { i: e.i, t: A.t }; A.buzz(25); A.pop(A.W / 2, 164, '✋ לוחית אחרונה מרימה יד: לא יישאר לה כבש', '#FFC0A0'); },
    crowd(e, A) { A.buzz(20); A.pop(A.W / 2, 164, 'הכבשים צפופים: לזו מגיעים שניים', '#FFE9C0'); },
    dayDone(e, A) { A.snd('fanfare'); },
    day(e, A) { A.pop(A.W / 2, 194, `היום ה${['', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'][e.d] || ''} של החג`); },
    myBull(e, A) { A.snd('starPop'); A.pop(A.W / 2, 224, 'פר הגיע אל המשמר שלך!'); },
    flagHit(e, A) { A.snd('fanfare'); A.pop(A.W / 2, 164, 'הדגל עמד ביום הנכון'); },
    flagMiss(e, A) { A.pop(A.W / 2, 164, e.d ? `הפר הגיע ביום ה${['', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'][e.d]}` : 'בחג הזה לא הגיע אליך פר', '#FFE9C0'); },
    grooves(e, A, D, S, X) { A.pop(A.W / 2, 194, 'הביטו בחריצים: לכולן שלושה, ולשתיים שניים'); sparks(X, PR, PR.y + 2, 30); },
    count(e, A) { A.pop(A.W / 2, 164, `הממונה מונה... ${MISHMAROT[e.i]}`); },
    oneBull(e, A) { A.pop(A.W / 2, 164, 'פר אחד, איל אחד, שבעה כבשים. העזרה שקטה'); },
  },
  snapAt: ['dayDone', 'flagged', 'pinned'],
  hint(D) {
    return {
      flag: 'נעצו את דגל המשמר שלכם: באיזה יום יגיע אליכם פר?',
      pair: 'ומי שתי המשמרות שיקבלו פר רק פעמיים? הקישו על שתי לוחיות',
      start: D.lv < 3 ? 'הקישו על הלוחית שאחרי הפר האחרון של אתמול' : 'זכרו מי הקריב אתמול, והקישו על הלוחית שאחריו',
      sow: 'סובבו את היד סביב השולחן: אסימון לכל לוחית',
      lambs: 'ימין: כבש על הלוחית המאירה · שמאל: הלאה',
      pais: 'בשמיני חזרו לפייס: הקישו, והוציאו אצבע',
      one: 'הקישו: הפר האחד',
    }[D.phase] || '';
  },
  law: (D) => (D.day === 8 ? 'בשמיני חזרו לפייס כברגלים (סוכה ה, ו)' : 'מי שהקריב פרים היום לא יקריב למחר, אלא חוזרין חלילה (סוכה נה, ב)'),
  draw(A, D, S) {
    const { cx, cy, ry } = TB(A), R = ry * 0.8;
    if (D.phase === 'pais' || D.phase === 'one') { A.rr(0, 0, A.W, A.H, 0, 'rgba(10,10,20,.35)'); for (let i = 0; i < 12; i++) A.text('☝', cx - 220 + i * 40, cy, { px: 26, c: D.chosen === ((i * 2) % 24) ? '#FFD24A' : '#FFF6E0' }); if (D.phase === 'one') A.text('🐂', cx, cy - 90, { px: 60 }); return; }
    if (A.tab3) {   // (the table, its tablets and its figures stand in the world itself: parim9.js)
      const f = A.has('sow'); if (f) A.disc(f.x, f.y, 22, null, 'rgba(255,226,140,.9)', 4);
      if (D.phase === 'flag') for (let d = D.day; d <= 8; d++) { A.disc(dayX(A, d), cy, 28, 'rgba(120,90,50,.95)', '#E9C46A', 3); A.text(d === 8 ? '—' : 'אבגדהוז'[d - 1], dayX(A, d), cy, { px: 20 }); }
      return;
    }
    const T7 = TNUOT ? TB(A) : null; if (T7) table(A, cx, cy, T7.rx + 42, ry + 30); else A.disc(cx, cy, R * 0.72, 'rgba(150,140,120,.85)', '#5A5040', 4);   // ── tzevet-7 ── (one round table that carries all the tablets)
    const y = D.plan ? D.yesterday() : [], show = D.lv < 3;
    for (let i = 0; i < 24; i++) {
      const p = tabAt(A, i), b = D.board ? D.board[i] : null;
      const glow = D.phase === 'lambs' && D.lambAt() === i, mine = i === D.mine, pin = D.pair.includes(i);
      if (T7) tablet(A, p.x, p.y, 46, 32, { glow, dark: show && y.includes(i) && D.phase === 'start', line: mine ? '#E0A020' : pin ? '#4A90E0' : 'rgba(90,76,50,.7)', lw: mine || pin ? 4 : 1.5 });
      else A.rr(p.x - 22, p.y - 16, 44, 32, 6, glow ? 'rgba(255,230,150,.95)' : show && y.includes(i) && D.phase === 'start' ? 'rgba(200,180,130,.95)' : 'rgba(215,208,190,.95)', mine ? '#FFD24A' : pin ? '#7AB8FF' : '#6A6050', mine || pin ? 4 : 2);
      for (let g = 0; g < D.grooves[i]; g++) A.seg({ x: p.x - 14 + g * 6, y: p.y + 6 }, { x: p.x - 14 + g * 6, y: p.y + 13 }, '#4A4030', 2);
      A.text(MISHMAROT[i], p.x, p.y - 5, { px: 9, c: '#3A3020', stroke: false });
      if (b) { const ks = [...Array(b.bull).fill('bull'), ...Array(b.ram).fill('ram'), ...Array(b.goat).fill('goat'), ...Array(b.lamb).fill('lamb')]; ks.forEach((k, j) => A.text(TOK[k], p.x + (cx - p.x) * 0.24 + j * 14 - (ks.length - 1) * 7, p.y + (cy - p.y) * 0.3, { px: k === 'bull' ? 22 : 16, stroke: false })); }
      if (S.raise && S.raise.i === i && A.t - S.raise.t < 2.4) { const w = 4 * Math.sin(A.t * 14); A.rr(p.x - 25 + w, p.y - 19, 50, 38, 8, null, 'rgba(255,200,120,' + (0.5 + 0.5 * Math.sin(A.t * 10)).toFixed(2) + ')', 3); A.text('✋', p.x + 18 + w, p.y - 20 - 6 * Math.sin(A.t * 10), { px: 22 }); }   // (rule 67 r1, Gemini: the tablet itself rocks and glows, inviting the lamb back)
    }
    if (D.mine != null) { const p = tabAt(A, D.mine); A.text('🚩', p.x + 20, p.y - 22, { px: 18 }); }
    if (D.phase === 'sow') { const left = D.plan.singles.slice(D.k); left.forEach((k, j) => A.text(TOK[k], cx - (left.length - 1) * 9 + j * 18, cy, { px: k === 'bull' ? 22 : 18, stroke: false })); const f = A.has('sow'); if (f) A.text('✋', f.x, f.y, { px: 30 }); }
    if (D.phase === 'lambs') for (let j = 0; j < D.pile; j++) A.text('🐑', cx - 60 + (j % 7) * 20, cy - 14 + Math.floor(j / 7) * 24, { px: 18, stroke: false });
    if (D.phase === 'flag') { for (let d = D.day; d <= 8; d++) { A.disc(dayX(A, d), cy, 28, 'rgba(120,90,50,.9)', '#E9C46A', 3); A.text(d === 8 ? '—' : 'אבגדהוז'[d - 1], dayX(A, d), cy, { px: 20 }); } }
  },
});

/* ───────── י פסח שני ───────── */
const THING = { dust: '📜', sprinkled: '💧', knot: '🪢', splint: '🦯', third: '💧', mikveh: '🌊' };
const LENS = { dust: 'חותם שומר הדרך במודיעים: עבר שם בזריחה של י"ד [מח]. האבק — רק מן הדרך', sprinkled: 'הוזה בשלישי ובשביעי', knot: 'על חגורתו: תווית החבורה ועליה שמו — אכל עמם את הפסח הראשון [מח]', splint: 'רגל חבושה: נאנס', third: 'הוזה רק בשלישי: עדיין טמא', mikveh: 'טבל לפני ימים אחדים' };
const SPOT = { tzli: '🍖', chametz: '🍞', matza: '🫓', hallel: '🎶', maror: '🥬', guests: '👥', lamp: '🪔' };
const spotAt = (A, i) => ({ x: A.W * 0.56 + (i % 4) * A.W * 0.1, y: A.H / 2 - 5 + Math.floor(i / 4) * 80 });
export const PESACH2_ACT = stationAct({
  k: 'pesach2', walk: 'שער עזרת הנשים · י"ד באייר',
  stand: { x: P2.gate.x + 5, z: P2.gate.z },
  model: (lv, n) => makePesach2({ lv, n }),
  place: () => ({ x: P2.gate.x, y: NASHIM + 2, z: P2.gate.z }),
  cam: () => P2.cam,
  build(A, D, S) {
    S.k = kohenMesh(A); S.k.position.set(P2.gate.x + 2, NASHIM, P2.gate.z + 2);
    // ── tzevet-9 ── the line of those who were far away, themselves: the first one before the kohen, the rest behind him; who was judged walks off, and the next comes up
    if (TNUOT) { const IDS = ['ole-regel', 'ole-regel-zaken', 'ole-regel-kehe']; S.q7 = (D.line || []).map((id, i) => { const k = kohenMesh(A, { robe: '#8A6A3A', id: IDS[i % 3] }); k.position.set(P2.gate.x + 6 + i * 3, NASHIM, P2.gate.z - 1 + i * 1.3); return { root: k, i }; }); }
  },
  claim(f, A, D, S) {
    if (D.phase === 'gate') {
      if (Math.hypot(f.x - A.W / 2 - 70, f.y - A.H / 2 - 34) < 50) { D.look(); A.snd('ui'); return null; }
      const v = hitBtn(f, S.in) ? 'in' : hitBtn(f, S.out) ? 'out' : hitBtn(f, S.ask) ? 'ask' : null;
      if (v) { const r = D.judge(v); A.snd(r === 'next' || r === 'done' ? 'chime' : 'thud'); }
      return null;
    }
    if (D.phase === 'houses') { D.spots.forEach((s, i) => { const p = spotAt(A, i); if (!s.found && Math.hypot(f.x - p.x, f.y - p.y) < 34) { const r = D.spot(s.id); A.snd(r === 'diff' ? 'starPop' : 'ui'); } }); return null; }
    if (D.phase === 'kat') { if (f.x > A.W / 2) { D.pass(); A.snd('pop'); } return null; }
    return null;
  },
  on: {
    thing(e, A) { A.pop(A.W / 2 + 90, A.H / 2 + 110, LENS[e.thing]); },
    cross(e, A) { A.buzz(25); A.pop(A.W / 2, 164, `הסיפור והחפץ: ${LENS[e.thing]}`, '#FFC0A0'); },
    machloket(e, A) { A.buzz(15); A.pop(A.W / 2, 164, 'רבי: עושה שני · רבי נתן: פטור. הממונה מכריע', '#FFE9C0'); },
    decided(e, A) { A.pop(A.W / 2, 164, 'הממונה: יעשה פסח שני (שתי הדעות בספר המקדש)'); },
    admit(e, A) { A.buzz(10); },
    back(e, A) { A.pop(A.W / 2, 164, 'לא היום'); },
    houses(e, A) { A.pop(A.W / 2, 164, 'מה בין ראשון לשני? מצאו בבית השני'); },
    both(e, A) { A.pop(A.W / 2, 164, 'זה וזה נאכלין צלי על מצה ומרורים', '#FFE9C0'); },
    notMishna(e, A) { A.pop(A.W / 2, 164, 'שונה למראה, אבל לא במשנה', '#FFE9C0'); },
    diff(e, A) { A.buzz(15); },
    kat(e, A, D, S, X) { A.pop(A.W / 2, 164, 'כת אחת, והעזרה כמעט ריקה'); shot(X, { eye: [P2.cam.eye[0] - 30, P2.cam.eye[1], P2.cam.eye[2]], aim: [P2.gate.x - 40, NASHIM + 2, 0] }); },
    farMan(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, 164, 'האיש מן הדרך הרחוקה, מאובק, עם הכבש שלו'); sparks(X, P2.gate, NASHIM + 2, 24); },
  },
  snapAt: ['houses', 'kat'],
  hint(D) {
    if (D.phase === 'gate') return `"${D.who().story}" — הקישו על מה שהוא נושא. ${D.lv === 3 ? 'ספק? "לממונה"' : ''}`;
    return { houses: 'בבית השני: מה שונה לפי המשנה?', kat: 'ימין: הבזיך עובר מיד ליד' }[D.phase] || '';
  },
  law: (D) => (D.phase === 'houses' ? 'הראשון אסור בבל יראה, והשני מצה וחמץ עמו בבית (פסחים ט, ג)' : 'שגג או נאנס ולא עשה את הראשון, יעשה את השני (פסחים ט, א)'),
  draw(A, D, S) {
    THIS7(S, D);
    if (D.phase === 'gate') {
      const t = D.who(), id = D.line[D.gi];
      A.rr(A.W / 2 - 200, 146, 400, 52, 20, 'rgba(250,240,220,.9)', '#8A6A3A', 2); A.text(t.story, A.W / 2, 172, { px: 18, c: '#3A2A10', stroke: false });
      if (!S.q7) A.text('🧔', A.W / 2 - 30, A.H / 2 + 44, { px: 80 }); if (!S.q7) if (t.thing === 'dust' || id === 'knot') A.disc(A.W / 2 - 30, A.H / 2 + 94, 40, 'rgba(180,150,100,.35)');
      A.disc(A.W / 2 + 70, A.H / 2 + 34, 40, D.looked.includes(id) ? 'rgba(255,240,200,.4)' : 'rgba(255,255,255,.15)', '#E9C46A', 2); A.text(THING[t.thing], A.W / 2 + 70, A.H / 2 + 34, { px: 36, stroke: false });
      if (!S.q7) A.text(`${D.line.length - D.gi - 1 > 0 ? '🧍'.repeat(D.line.length - D.gi - 1) : ''}`, A.W / 2 + 200, A.H / 2 + 74, { px: 26, stroke: false });
      S.out = bigBtn(A, A.left().x, A.left().y, '✋', 'לא היום'); S.in = bigBtn(A, A.right().x, A.right().y, '🐑', 'היכנס');
      S.ask = D.lv === 3 ? bigBtn(A, A.W / 2, A.H - 70, '⚖', 'לממונה', false, 32) : null;
      return;
    }
    if (D.phase === 'houses' && OR && TMUNA) {   // ── tzevet-10 ── (two rooms, their lamps, their tables; olam/tnu-kupa.js)
      const w = A.W * 0.42, y0 = A.H / 2 - 65, a = K.room(A, A.W * 0.05, y0, w, 248, { window: 1 }), b = K.room(A, A.W * 0.53, y0, w, 248, { window: 1, who: D.lv === 3 ? ['ole-regel', 'isha-ola-regel', 'ole-regel-zaken', 'yeled-kehe', 'olat-regel', 'ole-regel-kehe'] : null });
      A.text('ליל פסח ראשון', A.W * 0.05 + w / 2, y0 + 17, { px: 15 }); A.text('ליל פסח שני', A.W * 0.53 + w / 2, y0 + 17, { px: 15 });
      ['tzli', 'matza', 'maror'].forEach((k, i) => K.dish(A, k, a.x + a.w * (0.2 + 0.3 * i), a.y - 11, 15)); if (D.lv === 3) A.text('🪔', A.W * 0.1, y0 + 66, { px: 30, stroke: false }); A.text('🎶', A.W * 0.05 + w * 0.8, y0 + 62 + 4 * Math.sin(A.t * 2), { px: 26, stroke: false });
      D.spots.forEach((q, i) => { const p = spotAt(A, i); A.disc(p.x, p.y, 27, 'rgba(255,240,205,.3)', q.found ? '#FFD24A' : 'rgba(233,196,106,.7)', q.found ? 5 : 2); if (q.id === 'hallel') { A.text('🎶', p.x, p.y, { px: 26, stroke: false }); A.seg({ x: p.x - 17, y: p.y + 17 }, { x: p.x + 17, y: p.y - 17 }, '#C0392B', 5); } else if (q.id === 'guests') A.text(SPOT.guests, p.x, p.y, { px: 30, stroke: false }); else K.dish(A, q.id, p.x, p.y, 17); }); void b;
      return;
    }
    if (D.phase === 'houses') {
      const w = A.W * 0.42;
      A.rr(A.W * 0.05, A.H / 2 - 65, w, 248, 16, 'rgba(90,60,30,.8)', '#E9C46A', 3); A.text('ליל פסח ראשון', A.W * 0.05 + w / 2, A.H / 2 - 48, { px: 15 });
      A.rr(A.W * 0.53, A.H / 2 - 65, w, 248, 16, 'rgba(90,60,30,.8)', '#E9C46A', 3); A.text('ליל פסח שני', A.W * 0.53 + w / 2, A.H / 2 - 48, { px: 15 });
      ['tzli', 'matza', 'maror', 'hallel'].forEach((k, i) => A.text(SPOT[k], A.W * 0.08 + (i % 4) * A.W * 0.1, A.H / 2 - 5, { px: 30, stroke: false }));
      if (D.lv === 3) A.text('🕯', A.W * 0.1, A.H / 2 + 75, { px: 26, stroke: false });
      for (let i = 0; i < 4; i++) A.text('🧑', A.W * 0.08 + i * 40 + 6 * Math.sin(A.t * 2 + i), A.H / 2 + 140, { px: 24, stroke: false });
      D.spots.forEach((s, i) => { if (s.id === 'hallel') return; const p = spotAt(A, i); A.text(SPOT[s.id], p.x, p.y, { px: 30, stroke: false }); if (s.found) A.disc(p.x, p.y, 30, null, '#FFD24A', 4); });
      { const i = D.spots.findIndex((s) => s.id === 'hallel'), p = spotAt(A, i); A.text('🤫', p.x, p.y, { px: 28, stroke: false }); if (D.spots[i].found) A.disc(p.x, p.y, 30, null, '#FFD24A', 4); }
      for (let i = 0; i < (D.lv === 3 ? 6 : 4); i++) A.text('🧑', A.W * 0.56 + i * 36 + 6 * Math.sin(A.t * 1.7 + i * 2), A.H / 2 + 140, { px: 24, stroke: false });
      return;
    }
    if (D.phase === 'kat') { A.text('🧔🐑', A.W / 2 - 120, A.H / 2 + 30, { px: 48 }); for (let i = 0; i < 4; i++) A.text('🧑', A.W / 2 + i * 60, A.H / 2 + 40, { px: 34 }); A.disc(A.W / 2 + 60 * Math.min(3, D.passes), A.H / 2 - 20, 16, '#D9B24A', '#FFE27A', 3); }
  },
});

/* ───────── יא שלוש הקופות ───────── */
const bigAt = (A, b) => ({ x: A.W / 2 + (b - 1) * Math.min(220, A.W * 0.26), y: 230 });
const smallAt = (A, k) => ({ x: A.W / 2 + (k - 1) * Math.min(150, A.W * 0.18), y: A.H - 140 });
const SLOT = { floor: { x: 0.72, y: 0.78 }, niche: { x: 0.72, y: 0.43 }, peg: OR && TMUNA ? { x: 0.555, y: 0.35 } : { x: 0.9, y: 0.5 } };   // ── tzevet-10 ── (the peg hung before the pilgrims' faces: now on the bare wall)
const slotRect = (A, k) => ({ x: A.W * SLOT[k].x - 60, y: A.H * SLOT[k].y - 40, w: 120, h: 80 });
const itemAt = (A, i) => ({ x: A.W * 0.28 + (i % 2 ? 36 : -36), y: 170 + Math.floor(i / 2) * Math.min(70, (A.H - 230) / 3) });   // (two by two on the body: one above the other they lay on each other)
// ── tzevet-10 ── he stands on the chamber's floor, as tall as the men beside him, and each thing is where a man wears it
const GUF = (A) => ({ x: A.W * 0.28, y: A.H * 0.9, h: Math.max(270, A.H * 0.6) }), ON = { tefillin: [-0.05, -0.95], amulet: [0.05, -0.74], tunic: [-0.1, -0.56], hem: [0.1, -0.34], shoe: [-0.07, -0.05], sandal: [0.07, -0.05] };
const wornAt = (A, i, id) => { if (!(OR && TMUNA) || !ON[id]) return itemAt(A, i); const b = GUF(A); return { x: b.x + ON[id][0] * b.h, y: b.y + ON[id][1] * b.h }; };
const ITEM = { sandal: '🩴', shoe: '👞', tefillin: '📦', amulet: '🧿', hem: '🧥', tunic: '👕' };
const ROADV = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] };
const coinAt = (A, kind, i) => ({ x: 60 + (i % 6) * 34, y: A.H / 2 + (kind === 'dinar' ? -40 : 40) + Math.floor(i / 6) * 30 });
const panAt = (A) => ({ x: A.W * 0.62, y: A.H / 2 + 50 });   // (the beam and its pans under the hint bar)
const floor9 = (A, KU9) => { try { const y = A.ground(KU9.lishka.x + 2.4, KU9.lishka.z + 2.6); if (Number.isFinite(y)) return y; } catch (e) { /* */ } return NASHIM; };
export const KUPOT_ACT = stationAct({
  k: 'kupot', walk: 'לשכת התרומה',
  stand: { x: KU.lishka.x + 4, z: KU.lishka.z + 4 },
  model: (lv, n, X) => { const f = feed164(X); return makeKupot({ lv, n, mode: f.mode, perek: f.perek, open: f.open }); },
  place: (D) => (D.mode === 'shulchani' ? { x: KU.shulchani.x, y: NASHIM + 2, z: KU.shulchani.z } : { x: KU.lishka.x, y: NASHIM + 2, z: KU.lishka.z }),
  cam: () => KU.cam,
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(KU.lishka.x + 2, NASHIM, KU.lishka.z + 2); S.wait = 0; if (GOVA1 && D.mode !== 'shulchani') S.men9 = kupotMan(A, S, KU, S.y9 = floor9(A, KU)); },
  claim(f, A, D, S) {
    if (D.phase === 'karoz') return 'road';
    if (D.phase === 'table') {
      if (hitBtn(f, S.seal)) { const r = D.seal(); A.snd(r === 'tilt' ? 'thud' : 'chime'); return null; }
      const p = panAt(A); if (Math.hypot(f.x - p.x, f.y - p.y) < 90) { const k = f.y < p.y ? 'dinar' : 'maah'; if (D.take(k) != null) A.snd('ui'); return null; }
      if (f.x < A.W * 0.42) { const k = f.y < A.H / 2 ? 'dinar' : 'maah'; if (D.put(k) != null) A.snd('pop'); }
      return null;
    }
    if (D.phase === 'strip') { for (let i = 0; i < D.body.length; i++) { const p = wornAt(A, i, D.body[i]); if (Math.hypot(f.x - p.x, f.y - p.y) < 34) { f.data = { id: D.body[i] }; return 'item'; } } return null; }
    if (D.phase === 'ask') { if (hitBtn(f, S.ask)) { const r = D.ask(); A.snd(r === 'clash' ? 'thud' : 'ui'); } return null; }
    if (D.phase === 'rsg') { if (f.x > A.W / 2) { const r = D.push(); if (r) A.snd(r === 'pushed' ? 'starPop' : 'thud'); } return null; }
    if (D.phase === 'pick') { for (let b = 0; b < 3; b++) { const p = bigAt(A, b); if (Math.hypot(f.x - p.x, f.y - p.y) < 70) { const r = D.pick(b); A.snd(r === 'ok' ? 'pop' : 'ui'); return null; } } return null; }
    if (D.phase === 'fill') {
      if (D.floor) for (let i = 0; i < D.floor; i++) if (Math.hypot(f.x - (60 + i * 26), f.y - (A.H - 40)) < 24) { D.gather(); A.snd('ui'); return null; }
      if (hitBtn(f, S.leave)) { const r = D.leave(); if (r) A.snd(r === 'done' ? 'fanfare' : 'thud'); return null; }
      if (Math.hypot(f.x - 70, f.y - 150) < 50) return 'cloth';
      if (f.x > A.W / 2) return 'scoop';
    }
    return null;
  },
  up(f, A, D) {
    if (f.role === 'road') { const dx = f.x - f.x0, dy = f.y - f.y0; if (Math.hypot(dx, dy) < 50) return; const r = Object.keys(ROADV).find((k) => (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) === ROADV[k][0] && ROADV[k][1] === 0 : Math.sign(dy) === ROADV[k][1] && ROADV[k][0] === 0)); if (r) { const q = D.send(r); if (q) A.snd(q === 'already' ? 'ui' : 'pop'); } }
    if (f.role === 'item') { const slot = Object.keys(SLOT).find((k) => inRect(f, slotRect(A, k))); if (slot || Math.hypot(f.x - f.x0, f.y - f.y0) > 80) { const r = D.strip(f.data.id, slot || null); A.snd(r === 'ok' ? 'pop' : 'thud'); } }
    if (f.role === 'cloth' && D.src != null) { const p = bigAt(A, D.src); if (Math.hypot(f.x - p.x, f.y - p.y) < 90) { const r = D.cover(); if (r) A.snd(r === 'covered' || r === 'done' ? 'chime' : 'thud'); } }
  },
  frame(dt, A, D, S) {
    D.time(dt); if (S.men9) S.men9(dt, D);
    if (D.phase === 'fill' && A.has('scoop')) D.pour(dt * 0.45);
    if (D.phase === 'rsg' && !D.rsg) { S.wait += dt; if (S.wait > 1.2) { S.wait = 0; D.rsgThrow(); } }
  },
  on: {
    herald(e, A) { A.buzz(10); A.pop(A.W / 2, 164, 'משמיעין על השקלים ועל הכלאים'); },
    already(e, A) { A.pop(A.W / 2, 164, 'בדרך הזאת כבר יצא כרוז', '#FFE9C0'); },
    tilt(e, A) { A.buzz(25); A.pop(A.W / 2, 164, e.d > 0 ? 'הכף כבדה מדי' : 'הכף קלה מדי', '#FFC0A0'); },
    even(e, A) { A.snd('chime'); A.pop(A.W / 2, 164, 'הקורה שווה: מחצית השקל'); },
    stays(e, A) { A.pop(A.W / 2, 164, 'חלוק בלא שפה אינו חשוד: נשאר עליו', '#FFE9C0'); },
    bounce(e, A) { A.buzz(15); A.pop(A.W / 2, 164, 'לא זה מקומו', '#FFE9C0'); },
    enter(e, A) { A.pop(A.W / 2, 164, 'נכנס בלי פרגוד חפות, בלי מנעל, בלי סנדל, בלי תפילין ובלי קמיע'); },
    etrom(e, A) { A.pop(A.W / 2, 164, '"אתרום?"'); },
    trom(e, A) { A.buzz(15); A.snd('pop'); A.pop(A.W / 2, 194 + e.n * 24, '"תרום!"'); },
    clash(e, A) { A.pop(A.W / 2, 164, 'הם עוד עונים', '#FFE9C0'); },
    flies(e, A) { A.snd('ui'); },
    fell(e, A) { A.snd('thud'); A.pop(A.W / 2, 164, 'השקל צלצל על הרצפה: הוא זורק שוב', '#FFE9C0'); },
    pushed(e, A) { A.buzz([20, 20, 40]); A.pop(A.W / 2, 164, 'התורם מתכוון ודוחפו לקופה'); },
    covered(e, A) { A.buzz(15); A.pop(A.W / 2, 164, 'מטפחת עליה: ממנה כבר תרמו', '#FFE9C0'); },
    roll(e, A) { A.snd('crack'); A.pop(A.W / 2, 164, 'גדוש: שקלים מתגלגלים. אספו אותם', '#FFE9C0'); },
    rim(e, A) { A.pop(A.W / 2, 164, 'השפה עוד נראית: עוד מעט', '#FFE9C0'); },
    floor(e, A) { A.pop(A.W / 2, 164, 'קודם אספו את השקלים מן הרצפה', '#FFE9C0'); },
    noSpread(e, A) { A.pop(A.W / 2, 164, 'המטפחת אינה נפרשת... והשומרים שבחוץ שותקים', '#E0D4FF'); },
    silent(e, A) { A.pop(A.W / 2, 164, 'השומרים שבחוץ שותקים', '#E0D4FF'); },
    leaveIt(e, A) { A.pop(A.W / 2, 164, 'את האחרונה משאירים גלויה: ממנה מתחילים בפעם הבאה', '#FFE9C0'); },
    coverIt(e, A) { A.pop(A.W / 2, 164, 'ממנה כבר סיימת? מחפים אותה במטפחת', '#FFE9C0'); },
    lshem(e, A) { A.snd('chime'); A.pop(A.W / 2, 194, e.text); },
    helpers(e, A) { A.pop(A.W / 2, 224, 'אנשי הממונה ממלאים את ב ואת ג, כל אחת מגדולה אחרת'); },
    full3(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, 164, 'מן הקופות האלה נקנים התמידים של המשמרת שלך'); sparks(X, KU.lishka, NASHIM + 2, 30); },
  },
  snapAt: ['enter', 'pushed', 'mitpachat'],
  hint(D) {
    const k = ['א', 'ב', 'ג'][D.ki] || '';
    return {
      karoz: 'החליקו מן העיר החוצה, בכל דרך: כרוז יוצא',
      table: 'מטבעות מן הצרור אל הכף, עד שהקורה שווה. ואז "שקלו"',
      strip: 'גררו כל דבר חשוד אל מקומו על המדף',
      ask: 'שאלו "אתרום?" — וחכו לשלוש התשובות',
      rsg: 'השקל עף לפניכם: הקישו מימין כשהוא מול הקופה',
      pick: D.lv === 1 || D.perek === 0 ? `קופה ${k}: הקישו על הגדולה שממנה תורמים` : `קופה ${k}: זכרו את הלשכה כפי שעזבתם אותה`,
      fill: D.ki < 2 ? `ימין: גורפים לקופה ${k} עד שפתה. ואז המטפחת על הגדולה` : 'עד השפה. את הגדולה הזאת משאירים גלויה',
    }[D.phase] || '';
  },
  law: (D) => (D.mode === 'karoz' ? 'באחד באדר משמיעין על השקלים ועל הכלאים (שקלים א, א)' : D.mode === 'shulchani' ? 'בחמישה עשר בו שולחנות היו יושבין במדינה, בעשרים וחמישה ישבו במקדש (שקלים א, ג)' : D.phase === 'strip' ? 'אין התורם נכנס לא בפרגוד חפות ולא במנעל ולא בסנדל ולא בתפילין ולא בקמיע (שקלים ג, ב)' : 'השלישית אינו מחפה, כדי שתהיה ניכרת שבה סיים (רמב"ם שקלים ב, ה)'),
  draw(A, D, S) {
    if (OR && TMUNA && D.phase === 'karoz') { K.roads(A, D, ROADV); const f = A.has('road'); if (f) A.seg({ x: f.x0, y: f.y0 }, f, 'rgba(255,230,150,.8)', 4, [10, 8]); return; }   // ── tzevet-10 ──
    if (OR && TMUNA && D.phase === 'table') {   // ── tzevet-10 ── (the balance, its chains and the coins of silver)
      const p = panAt(A), q = K.balance(A, p, clamp((D.weight() - 12) / 12, -1, 1) * 0.35), g = A.g; K.weight(g, q.R.x, q.R.y + 38, 17);
      for (let i = 0; i < D.pan.dinar; i++) K.coin(g, q.L.x - 24 + i * 14, q.L.y + 46 - (i % 2) * 4, 11, i); for (let i = 0; i < D.pan.maah; i++) K.coin(g, q.L.x - 28 + (i % 8) * 8, q.L.y + 40 - Math.floor(i / 8) * 5, 5, i + 9); q.lips();
      A.rr(32, A.H / 2 - 66, 232, 178, 12, 'rgba(240,231,211,.96)', '#A89468', 2); A.rr(40, A.H / 2 - 58, 216, 162, 8, null, 'rgba(74,104,168,.7)', 2); for (let i = 0; i < D.purse.dinar; i++) { const c = coinAt(A, 'dinar', i); K.coin(g, c.x, c.y, 14, i); } for (let i = 0; i < D.purse.maah; i++) { const c = coinAt(A, 'maah', i); K.coin(g, c.x, c.y, 8, i + 5); }
      for (let i = D.ci + 1; i < D.customers; i++) A.text('🧑', A.W - 60 - (i - D.ci) * 44, 200, { px: 46 });
      S.seal = bigBtn(A, A.right().x, A.right().y, '⚖', 'שקלו'); return;
    }
    if (OR && TMUNA && (D.phase === 'strip' || D.phase === 'ask')) {   // ── tzevet-10 ── (the man himself, a niche, a peg and a mat)
      for (const k of Object.keys(SLOT)) { const r = slotRect(A, k); K.place(A, k, r); D.shelf.filter((id) => SUSPECT[id] === k).forEach((id, j) => K.thingOf(A, id, r.x + 28 + j * 42, r.y + r.h / 2 + (k === 'floor' ? 12 : k === 'peg' ? 18 : 10), 19)); }
      { const b = GUF(A), g = A.g; g.fillStyle = 'rgba(20,16,30,.34)'; g.beginPath(); g.ellipse(b.x + b.h * 0.12, b.y - 4, b.h * 0.26, b.h * 0.045, -0.12, 0, 7); g.fill(); man(A, 'kohen-shura', 'idle', b.x, b.y, b.h, { ph: 1 }); }
      D.body.forEach((id, i) => { const f = A.has('item'), p = f && f.data.id === id ? f : wornAt(A, i, id); A.disc(p.x, p.y, 30, 'rgba(255,244,216,.6)', '#E9C46A', 2.5); K.thingOf(A, id, p.x, p.y, 20); });
      if (D.phase === 'ask') { [[0.59, 0.7, 'kohen-shura'], [0.675, 0.72, 'naar-zakan-kehuna'], [0.76, 0.7, 'kohen-memune']].forEach(([x, y, id], i) => man(A, id, i < D.answers ? 'signal' : 'idle', A.W * x, A.H * y, A.H * 0.4, { ph: i * 1.7, yaw: -0.5 - i * 0.15 })); S.ask = bigBtn(A, A.right().x, A.right().y, '❓', 'אתרום?', !D.asked); }
      return;
    }
    if (OR && TMUNA) {   // ── tzevet-10 ── (the chamber: three great boxes, three small ones with their letters, the linen, the scoop)
      const bg = D.bigs(), g = A.g, b0 = bigAt(A, 0), b2 = bigAt(A, 2); shelf(A, Math.min(b0.x, b2.x) - 110, Math.max(b0.x, b2.x) + 110, b0.y + 68); for (let b = 0; b < 3; b++) { const p = bigAt(A, b); K.box(A, p.x, p.y, 150, 134, bg[b], { lit: D.src === b, cloth: D.covered[b] }); }
      for (let k = 0; k < 3; k++) { const p = smallAt(A, k); K.box(A, p.x, p.y, 96, 96, clamp(k < D.ki ? 1 : k === D.ki && D.phase === 'fill' ? D.lvl : 0, 0, 1), { lit: k === D.ki, letter: 'אבג'[k] }); }
      for (let i = 0; i < D.floor; i++) K.coin(g, 60 + i * 26, A.H - 40, 12, i);
      if (D.phase === 'rsg') { man(A, 'socher', 'signal', A.W * 0.08, 330, 190, { yaw: 0.9 }); if (D.rsg) { const q = D.rsg.t / KP.RSG_T; K.coin(g, A.W * 0.1 + q * A.W * 0.8, 180 + 120 * Math.sin(q * Math.PI), 13, Math.floor(A.t * 9)); } A.rr(A.W * 0.55, 170, A.W * 0.24, 200, 20, null, 'rgba(255,230,150,.35)', 2); }
      if (D.phase === 'fill') { if (D.ki < 2) { const f = A.has('cloth'); if (f) K.cloth(A, f.x, f.y, 150, 70); else K.folded(A, 70, 150); } S.leave = bigBtn(A, A.left().x, A.left().y, '👁', 'השאירו גלויה', D.ki === 2 && D.lvl >= KP.BRIM && !D.floor, 34); if (A.has('scoop') && D.src != null) K.scoop(A, bigAt(A, D.src), smallAt(A, D.ki), A.t); }
      return;
    }
    if (D.phase === 'karoz') {
      const c = { x: A.W / 2, y: A.H / 2 + 40 }; A.text('🏙', c.x, c.y, { px: 40 });
      for (const r of D.roads) { const v = ROADV[r], ry = v[1] < 0 ? c.y - 165 : A.H - 36 - c.y, e = { x: c.x + v[0] * A.W * 0.36, y: c.y + v[1] * ry }; A.seg(c, e, 'rgba(200,170,110,.8)', 10); A.text('🏘', e.x, e.y, { px: 28 }); if (D.sent.includes(r)) A.text('📯', c.x + v[0] * A.W * 0.24, c.y + v[1] * ry * 0.66, { px: 26 }); }
      const f = A.has('road'); if (f) A.seg({ x: f.x0, y: f.y0 }, f, 'rgba(255,230,150,.7)', 4);
      return;
    }
    if (D.phase === 'table') {
      const p = panAt(A), tilt = clamp((D.weight() - 12) / 12, -1, 1) * 0.35;
      A.seg({ x: p.x, y: p.y - 70 }, { x: p.x, y: p.y + 90 }, '#8A6A3A', 6);
      const l = { x: p.x - 110 * Math.cos(tilt), y: p.y - 70 - 110 * Math.sin(tilt) }, r = { x: p.x + 110 * Math.cos(tilt), y: p.y - 70 + 110 * Math.sin(tilt) };
      A.seg(l, r, '#C9A060', 6); A.disc(l.x, l.y + 40, 40, 'rgba(200,160,80,.6)', '#E9C46A', 2); A.disc(r.x, r.y + 40, 40, 'rgba(200,160,80,.6)', '#E9C46A', 2);
      A.disc(r.x, r.y + 34, 14, '#C9CED6', '#F4F6FA', 2);   // (the half-shekel's weight)
      for (let i = 0; i < D.pan.dinar; i++) A.disc(l.x - 20 + i * 14, l.y + 30, 10, '#E6ECF4', '#8A8A90', 1);
      for (let i = 0; i < D.pan.maah; i++) A.disc(l.x - 30 + (i % 8) * 8, l.y + 50 - Math.floor(i / 8) * 6, 4, '#D9A05B', '#7A4A18', 1);
      for (let i = 0; i < D.purse.dinar; i++) { const q = coinAt(A, 'dinar', i); A.disc(q.x, q.y, 13, '#E6ECF4', '#8A8A90', 2); }
      for (let i = 0; i < D.purse.maah; i++) { const q = coinAt(A, 'maah', i); A.disc(q.x, q.y, 7, '#D9A05B', '#7A4A18', 1); }
      for (let i = D.ci + 1; i < D.customers; i++) A.text('🧑', A.W - 60 - (i - D.ci) * 34, 170, { px: 28 });
      S.seal = bigBtn(A, A.right().x, A.right().y, '⚖', 'שקלו');
      return;
    }
    if (D.phase === 'strip' || D.phase === 'ask') {
      A.text('🧍', A.W * 0.28, A.H / 2 + 20, { px: 120, stroke: false });
      D.body.forEach((id, i) => { const f = A.has('item'), p = f && f.data.id === id ? f : itemAt(A, i); A.disc(p.x, p.y, 28, 'rgba(255,240,210,.25)', '#E9C46A', 2); A.text(ITEM[id], p.x, p.y, { px: 30, stroke: false }); });
      for (const k of Object.keys(SLOT)) { const r = slotRect(A, k); A.rr(r.x, r.y, r.w, r.h, 12, 'rgba(90,60,30,.7)', '#8A6A3A', 3); D.shelf.filter((id) => SUSPECT[id] === k).forEach((id, j) => A.text(ITEM[id], r.x + 22 + j * 30, r.y + r.h / 2, { px: 24, stroke: false })); }
      if (D.phase === 'ask') { for (let i = 0; i < 9; i++) A.text(i < D.answers * 3 ? '🗣' : '🧑', A.W * 0.55 + (i % 3) * 50, 160 + Math.floor(i / 3) * 50, { px: 30 }); S.ask = bigBtn(A, A.right().x, A.right().y, '❓', 'אתרום?', !D.asked); }
      return;
    }
    // the lishka: the three bigs (their fullness by the perek; a mitpachat on the covered), the three small א ב ג
    const bf = D.bigs();
    for (let b = 0; b < 3; b++) {
      const p = bigAt(A, b); A.rr(p.x - 70, p.y - 70, 140, 140, 18, 'rgba(110,80,40,.9)', D.src === b ? '#FFD24A' : '#5A3A1A', D.src === b ? 5 : 3);
      for (let i = 0; i < Math.round(bf[b] * 24); i++) A.disc(p.x - 54 + (i % 8) * 15, p.y + 54 - Math.floor(i / 8) * 14, 6, '#E6ECF4', '#8A8A90', 1);
      if (D.covered[b]) A.rr(p.x - 76, p.y - 76, 152, 70, 10, 'rgba(240,230,210,.95)', '#B0A080', 2);
    }
    for (let k = 0; k < 3; k++) {
      const p = smallAt(A, k), lv = k < D.ki ? 1 : k === D.ki && D.phase === 'fill' ? D.lvl : 0;
      A.rr(p.x - 44, p.y - 50, 88, 100, 12, 'rgba(110,80,40,.9)', k === D.ki ? '#FFD24A' : '#5A3A1A', 3);
      A.rr(p.x - 40, p.y + 46 - 92 * clamp(lv, 0, 1), 80, 92 * clamp(lv, 0, 1), Math.min(8, 46 * clamp(lv, 0, 1)), '#D8DEE6');
      A.text('אבג'[k], p.x, p.y + 66, { px: 20, c: '#FFE9A0' });
    }
    for (let i = 0; i < D.floor; i++) A.disc(60 + i * 26, A.H - 40, 9, '#E6ECF4', '#8A8A90', 2);
    if (D.phase === 'rsg') { if (D.rsg) { const q = D.rsg.t / KP.RSG_T; A.disc(A.W * 0.1 + q * A.W * 0.8, 180 + 120 * Math.sin(q * Math.PI), 11, '#F2D26A', '#8A6A10', 2); } A.text('🤌', A.W * 0.08, 200, { px: 34 }); A.rr(A.W * 0.55 + 0.0, 170, A.W * 0.24, 200, 20, null, 'rgba(255,230,150,.25)', 2); }
    if (D.phase === 'fill') {
      if (D.ki < 2) { const f = A.has('cloth'), q = f || { x: 70, y: 150 }; A.rr(q.x - 40, q.y - 24, 80, 48, 8, 'rgba(240,230,210,.95)', '#B0A080', 2); }
      S.leave = bigBtn(A, A.left().x, A.left().y, '👁', 'השאירו גלויה', D.ki === 2 && D.lvl >= KP.BRIM && !D.floor, 34);
      if (A.has('scoop') && D.src != null) { const a = bigAt(A, D.src), b = smallAt(A, D.ki); A.seg(a, b, 'rgba(230,236,244,.6)', 6, [6, 8]); }
    }
  },
});

/* ───────── יב הקהל ───────── */
const slotAt = (A, i, n) => ({ x: A.W / 2 + (i - (n - 1) / 2) * Math.min(130, (A.W - 120) / n), y: 190 });
const beamAt = (A, i, n) => ({ x: A.W / 2 + (i - (n - 1) / 2) * Math.min(130, (A.W - 120) / n), y: A.H - 120 });
const notch = (A, x, y, s, up, c) => { const w = 90; if (TNUOT) { beam(A, x, y, 104, 26, s, up, c.endsWith(',.5)')); return; }   // ── tzevet-7 ── (squared timber, its tenons and its mortises)
  A.rr(x - w / 2, y - 12, w, 24, 4, c, '#5A3A1A', 2); s.forEach((t, j) => { if (t) A.rr(x - w / 2 + 8 + j * (w - 16) / s.length, up ? y - 22 : y + 10, (w - 16) / s.length - 6, 12, 2, c, '#5A3A1A', 1); }); };
// (build 164, the probe: the court's map ran from 0.28·H, its north passage under the law and the hint bar; now from 0.5·H, and west of
// the 'תקעו' button)
const GATE = { chulda1: { x: 0.12, y: 0.8 }, chulda2: { x: 0.24, y: 0.86 }, kiponos: { x: 0.08, y: 0.5 } };
const PH7 = OR && typeof innerHeight === 'number' && innerHeight < 460;   // (a phone: the bars take the top)
const PASS = PH7 ? { S: { x: 0.46, y: 0.87 }, N: { x: 0.31, y: 0.62 }, E: { x: 0.74, y: 0.64 } } : OR ? { S: { x: 0.4, y: 0.87 }, N: { x: 0.31, y: 0.46 }, E: { x: 0.78, y: 0.64 } } : { S: { x: 0.46, y: 0.87 }, N: { x: 0.46, y: 0.5 }, E: { x: 0.7, y: 0.68 } };   // ── tzevet-10 ── (the gates stand round the platform, not on it)
/* where a passage and a waiting group stand on the glass: at the court's real gates, seen from above, when they are there */
const passAt = (A, S, p) => (S.pass9 ? (({ x, y }) => ({ x, y: Math.min(y, A.H - 44) }))(S.pass9(p)) : { x: A.W * PASS[p].x, y: A.H * PASS[p].y });
const WAIT9 = [{ x: 0.075, y: 0.62 }, { x: 0.93, y: 0.44 }, { x: 0.16, y: 0.9 }, { x: 0.8, y: 0.9 }];   // (the men and the children before the southern side, the women and the elders before the northern)
const groupAt = (A, S, D, g) => { const q = S.pass9 ? WAIT9[g] : GATE[D.groups[g].gate]; return { x: A.W * q.x + (!S.pass9 && g === 3 ? 50 : 0), y: A.H * q.y }; };
const WHO = { men: '👨', women: '👩', kids: '🧒', elders: '👴' };
const FIG = { chazan: { i: '🧑‍💼', c: 'rgba(120,120,140,.9)' }, rosh: { i: '🧓', c: 'rgba(60,60,120,.9)' }, segan: { i: '🧑', c: 'rgba(245,245,245,.95)' }, kg: { i: '🧑', c: 'rgba(30,60,160,.95)' }, king: { i: '🤴', c: 'rgba(130,20,40,.95)' } };
const figAt = (A, i) => ({ x: A.W / 2 + (i - 2) * Math.min(150, (A.W - 120) / 5), y: A.H / 2 + 20 });
export const HAKHEL_ACT = stationAct({
  k: 'hakhel', walk: 'עזרת הנשים · מוצאי שביעית',
  stand: { x: HK.bima.x + 8, z: HK.bima.z + 8 },
  model: (lv, n, X) => makeHakhel({ lv, n, hakhelYear: feed164(X).hakhelYear }),
  place: () => ({ x: HK.bima.x, y: NASHIM + 3, z: HK.bima.z }),
  cam: () => HK.cam,
  build(A, D, S) { S.n10 = nation(A); S.b10 = bima(A, HK.bima); S.k = kohenMesh(A); S.k.position.set(HK.bima.x + (S.b10 ? 5.4 : 3), NASHIM, HK.bima.z + (S.b10 ? 3.4 : 3)); if (S.b10) S.k.rotation.y = -1.9; if (GOVA1 && S.b10) { S.men9 = hakhelMen(A, S, D, HK.bima, NASHIM); if (OR && TMUNA) S.gates9 = courtGates(A, S, NASHIM); } },   // ── bodkim ── (gates in the court's own walls)
  frame(dt, A, D, S, X) { if (S.men9) S.men9(dt, D, X); if (S.gates9) S.gates9(dt, D, X); if (S.n10) S.n10.frame(dt, D); if (S.b10) S.b10.set(D.phase === 'bima' ? D.slots.filter((x) => x.beam != null).length / D.slots.length : 1); },
  claim(f, A, D, S) {
    if (D.phase === 'bima') { const n = D.beams.length; for (let i = 0; i < n; i++) { const p = beamAt(A, i, n); if (!D.beams[i].used && Math.abs(f.x - p.x) < 50 && Math.abs(f.y - p.y) < 30) { f.data = { i }; return 'beam'; } } return null; }
    if (D.phase === 'gather') {
      if (hitBtn(f, S.go)) { const r = D.go(); A.snd(r === 'flow' ? 'fanfare' : r === 'jam' ? 'thud' : 'ui'); return null; }
      for (let g = 0; g < D.groups.length; g++) { const p = groupAt(A, S, D, g); if (Math.hypot(f.x - p.x, f.y - p.y) < 40) { f.data = { g }; return 'group'; } }
      return null;
    }
    if (D.phase === 'handoff') { if (S.scroll && Math.hypot(f.x - S.scroll.x, f.y - S.scroll.y) < 50) return 'scroll'; return 'under'; }
    if (D.phase === 'read') { if (f.x > A.W / 2) { D.next(); A.snd('ui'); } return null; }
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'beam') { const n = D.slots.length; for (let s = 0; s < n; s++) { const p = slotAt(A, s, n); if (Math.abs(f.x - p.x) < 55 && Math.abs(f.y - p.y) < 40) { const r = D.fit(f.data.i, s); A.snd(r === 'fits' ? 'crack' : 'thud'); return; } } }
    if (f.role === 'group') { for (const p of Object.keys(PASS)) { const q = passAt(A, S, p); if (Math.hypot(f.x - q.x, f.y - q.y) < 60) { const r9 = D.route(f.data.g, p, D.waves > 1 && f.y > q.y ? 2 : 1); A.snd(r9 ? 'pop' : 'ui'); if (!r9) A.pop(A.W / 2, 194, 'השער הזה רחוק מהם. נסו שער אחר', '#FFE9C0'); return; } } }
    if (f.role === 'scroll') { for (let i = 0; i < 5; i++) { const p = S.fig9 ? S.fig9(i) : figAt(A, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 60) { const two = [...A.F.values()].some((g) => g.role === 'under'); const r = D.give(D.stand[i], two); A.snd(r === 'ok' ? 'chime' : 'ui'); return; } } }
  },
  on: {
    wobble(e, A) { A.buzz(20); A.pop(A.W / 2, 164, 'השגמים אינם מתאימים: הקורה מתנדנדת', '#FFE9C0'); },
    fits(e, A) { A.buzz(12); },
    trumpets(e, A) { A.snd('fanfare'); A.pop(A.W / 2, 164, 'הכהנים תוקעים בחצוצרות בכל ירושלים: הקהל את העם'); },
    jam(e, A) { A.buzz(30); A.pop(A.W / 2, 164, 'שתי קבוצות בשער אחד: עומדים צפופים. בחרו שוב', '#FFC0A0'); },
    flow(e, A, D, S, X) { A.pop(A.W / 2, 164, 'האנשים והנשים והטף נכנסים, בלי פקק'); sparks(X, HK.bima, NASHIM + 3, 30); },
    scroll(e, A) { A.pop(A.W / 2, 194, 'חזן הכנסת נוטל ספר תורה'); },
    twoHands(e, A) { A.buzz(15); A.pop(A.W / 2, 164, 'הספר שוקע: אגודל שני מתחתיו', '#FFE9C0'); },
    notYet(e, A) { A.pop(A.W / 2, 164, 'הוא משלב את ידיו: עוד לא תורו. הביטו בבגדים', '#FFE9C0'); },
    handed(e, A, D, S, X) { S.hush = (S.hush | 0) + 1; A.snd(['ui', 'pop', 'chime', 'bell'][Math.min(3, S.hush - 1)]); sparks(X, HK.bima, NASHIM + 3, 8 + 8 * S.hush); A.buzz(15);   // (rule 67 r1, Gemini: each hand-off, the crowd grows quieter and leans in)
      A.pop(A.W / 2, 194, { rosh: 'לראש הכנסת', segan: 'לסגן', kg: 'לכהן הגדול', king: 'למלך' }[e.who]); },
    stood(e, A) { A.snd('fanfare'); A.buzz([20, 40, 60]); A.pop(A.W / 2, 164, 'המלך אגריפס עמד וקיבל, וקרא עומד, ושיבחוהו חכמים'); },
    passage(e, A) { A.pop(A.W / 2, 194, e.text); },
    achinu(e, A) { A.buzz([30, 30, 60]); A.pop(A.W / 2, 224, 'זלגו עיניו דמעות. "אל תתירא, אחינו אתה!"'); },
    amen(e, A, D, S, X) { sparks(X, HK.bima, NASHIM + 4, 40); },
  },
  snapAt: ['trumpets', 'flow', 'stood'],
  hint(D) {
    return {
      bima: 'גררו כל קורה אל המקום שהשגמים שלה מתאימים לו',
      gather: D.waves > 1 ? 'כל קבוצה אל שער: למעלה = תקיעה ראשונה, למטה = שנייה. "תקעו"' : 'גררו כל קבוצה אל שער משלה. ואז "תקעו"',
      handoff: 'אגודל אחד מתחת לספר, והשני גורר אותו אל הבא — לפי הבגד',
      read: 'הקישו מימין: המלך קורא',
    }[D.phase] || '';
  },
  law: (D) => (D.phase === 'bima' || D.phase === 'gather' ? 'עושין לו בימה של עץ בעזרה (סוטה ז, ח); באמצע עזרת נשים (רמב"ם חגיגה ג, ד)' : 'והמלך עומד ומקבל, וקורא יושב. אגריפס המלך עמד (סוטה ז, ח)'),
  draw(A, D, S) {
    if (D.phase === 'bima') {
      const n = D.slots.length;
      if (OR) { const a = slotAt(A, 0, n), b = slotAt(A, n - 1, n); trestle(A, Math.min(a.x, b.x) - 70, Math.max(a.x, b.x) + 70, a.y + 14, 78); }   // ── tzevet-10 ──
      D.slots.forEach((s, i) => { const p = slotAt(A, i, n); notch(A, p.x, p.y, s.s, false, s.beam != null ? 'rgba(200,150,90,.95)' : 'rgba(90,60,30,.5)'); });
      const f = A.has('beam');
      D.beams.forEach((b, i) => { if (b.used) return; const p = f && f.data.i === i ? f : beamAt(A, i, n); notch(A, p.x, p.y, b.s, true, 'rgba(200,150,90,.95)'); });
      return;
    }
    if (OR && TMUNA && D.phase === 'gather') {   // ── tzevet-10 ── (three walls' gates open on the court; the groups stand outside in their own bodies)
      const PEOPLE = { men: ['ole-regel', 'ole-regel-kehe', 'ole-regel'], women: ['isha-ola-regel', 'olat-regel', 'naara-chag'], kids: ['yalda-a', 'yeled-kehe', 'yalda-b'], elders: ['ole-regel-zaken', 'ole-regel-zaken', 'ole-regel-kehe'] };
      for (const p of Object.keys(PASS)) { const g = passAt(A, S, p); if (!S.pass9) portal(A, g.x, g.y + 44, Math.min(140, A.H * (PH7 ? 0.25 : 0.3)), D.groups.some((q) => q.p === p)); if (D.waves > 1) for (const [k, y] of [['א', -20], ['ב', 22]]) A.text(k, g.x, g.y + y, { px: 18, c: '#FFE9A0' }); }
      const crowd = (g, x, y, k) => PEOPLE[g.id].forEach((id, j) => man(A, id, k ? 'walk' : 'idle', x + (j - 1) * 30, y + (j === 1 ? 6 : 0), g.id === 'kids' ? 64 : 88, { ph: j * 1.9 + g.id.length, yaw: k ? 0.9 : 0.3 * (j - 1) }));
      const f = A.has('group'); D.groups.forEach((g, i) => { if (f && f.data.g === i) return; const q = GATE[g.gate], o = S.pass9 ? groupAt(A, S, D, i) : { x: A.W * q.x + (i === 3 ? 90 : 0), y: A.H * q.y }; if (g.p) { const c9 = passAt(A, S, g.p), t = { x: c9.x, y: c9.y + (D.waves > 1 ? (g.w === 1 ? -20 : 20) : 0) }; A.seg(o, t, 'rgba(255,230,150,.7)', 4, [10, 8]); crowd(g, t.x - (S.pass9 ? 0 : 74), t.y + (S.pass9 ? 30 : 44), 0); } else { A.disc(o.x, o.y + 4, 46, 'rgba(255,240,205,.22)', '#E9C46A', 2); crowd(g, o.x, o.y + 36, 0); } });
      if (f) crowd(D.groups[f.data.g], f.x, f.y + 40, 1);
      S.go = bigBtn(A, A.right().x, A.right().y, '📯', 'תקעו', D.groups.every((g) => g.p)); return;
    }
    if (D.phase === 'gather') {
      A.rr(A.W * 0.5, A.H * 0.5, A.W * 0.22, A.H * 0.37, 16, 'rgba(200,180,140,.25)', '#E9C46A', 2);
      for (const p of Object.keys(PASS)) { const q = { x: A.W * PASS[p].x, y: A.H * PASS[p].y }; A.rr(q.x - 18, q.y - 40, 36, 80, 8, 'rgba(90,60,30,.85)', '#E9C46A', 2); if (D.waves > 1) A.seg({ x: q.x - 18, y: q.y }, { x: q.x + 18, y: q.y }, '#E9C46A', 1); }
      D.groups.forEach((g, i) => {
        const q = GATE[g.gate], p = { x: A.W * q.x + (i === 3 ? 50 : 0), y: A.H * q.y };
        A.text(WHO[g.id].repeat(3), p.x, p.y, { px: 22, stroke: false });
        if (g.p) { const t = { x: A.W * PASS[g.p].x, y: A.H * PASS[g.p].y + (D.waves > 1 ? (g.w === 1 ? -20 : 20) : 0) }; A.seg(p, t, 'rgba(255,230,150,.6)', 4); }
      });
      const f = A.has('group'); if (f) A.text(WHO[D.groups[f.data.g].id], f.x, f.y, { px: 30 });
      S.go = bigBtn(A, A.right().x, A.right().y, '📯', 'תקעו', D.groups.every((g) => g.p));
      return;
    }
    if (S.men9 && (D.phase === 'handoff' || D.phase === 'read')) { const hi = D.stand.indexOf(D.holder()), p = S.fig9(hi), f = A.has('scroll'); S.scroll = f || { x: p.x, y: p.y }; if (f) A.disc(f.x, f.y, 26, null, 'rgba(255,230,140,.8)', 3); return; }   // ── bamai-3 ──
    if (D.phase === 'handoff' || D.phase === 'read') {
      D.stand.forEach((who, i) => { const p = figAt(A, i), F = FIG[who]; if (TNUOT && TMUNA && man(A, { chazan: 'levi-shoer', rosh: 'ole-regel-zaken', segan: 'kohen-memune', kg: 'kohen-gadol-zahav', king: 'melech' }[who], D.holder() === who ? 'greet' : 'idle', p.x, p.y + 92, 168, { ph: i, yaw: 0.2 - i * 0.1 })) { if (who === 'king') A.text('👑', p.x, p.y - 82, { px: 34, stroke: false }); return; } A.rr(p.x - 34, p.y - 10, 68, 90, 18, F.c, who === 'kg' ? '#FFD24A' : '#3A2A10', who === 'kg' ? 4 : 2); A.text(F.i, p.x, p.y - 30, { px: 44, stroke: false }); if (who === 'king') A.text('👑', p.x, p.y - 66, { px: 24, stroke: false }); if (who === 'kg') { A.rr(p.x - 14, p.y + 10, 28, 28, 4, 'rgba(230,190,60,.95)'); A.rr(p.x - 20, p.y - 58, 40, 8, 4, '#FFD24A'); } if (who === 'segan') A.seg({ x: p.x - 30, y: p.y + 40 }, { x: p.x + 30, y: p.y + 40 }, 'rgba(200,60,60,.8)', 3); });
      const hi = D.stand.indexOf(D.holder()), hp = figAt(A, hi), f = A.has('scroll');
      S.scroll = f || { x: hp.x, y: hp.y + 30 };
      A.rr(S.scroll.x - 26, S.scroll.y - 14, 52, 28, 12, '#F4EEDD', '#8A6A3A', 3);
      if (D.phase === 'read') { const k = D.stand.indexOf('king'), p = figAt(A, k); A.text('📜', p.x, p.y - 100, { px: 30 }); for (let i = 0; i < 14; i++) A.text('🧑', 40 + i * (A.W - 80) / 13, A.H - 40, { px: 20 }); }
    }
  },
});
