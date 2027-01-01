/* ── build 160 ── h160/act-cards4.js — the two cards of rank 4 in the world (rules and sources: m-cards4.js). The law big on top.
 *  · חטאת יחיד (the altar's sovev, BOOK.sB4.card4): C the animal at the gate — accept / return; the north; THE FOUR HORNS drawn round
 *    the altar seen from above: per horn DIP (tap the mizrak), STROKE (drag DOWN the horn's edge), WIPE (drag along the mizrak's rim);
 *    a wrong horn shakes. The rest: south / west yesod. The eating: in the court / at home.
 *  · יולדת (by Nikanor): the basket's contents → rich / poor (C: a mixed one → return); which first; the birds' blood below / above the
 *    red line; the mother goes home pure. */
import { PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { makeChatat, makeYoledet, CT } from './m-cards4.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-3 ──
import { chatatMan, hornCam, hornWay, yoledetMen, NIKCAM } from './yad160b.js';   // ── bamai-3 ──
import { MK } from '../world/mekomot.js';
import { stationAct, S4, FL, kohenMesh, lambMesh, guide, lost, panel, bigBtn, hitBtn } from './kit160.js';

const K4 = S4.card4;
const HORN_NAME = { se: 'דרומית מזרחית', ne: 'מזרחית צפונית', nw: 'צפונית מערבית', sw: 'מערבית דרומית' };
/** the altar from above: the four horns' screen points (north up, east right) */
function horns(A) { const PH = GOVA1 && A.H < 460, cx = PH ? A.W - 226 : GOVA1 ? A.W - 190 : A.W / 2, cy = PH ? 250 : GOVA1 ? A.H - 190 : A.H / 2 + 10, r = PH ? 64 : GOVA1 ? 78 : Math.min(150, A.H / 2 - 90); return { se: { x: cx + r, y: cy + r }, ne: { x: cx + r, y: cy - r }, nw: { x: cx - r, y: cy - r }, sw: { x: cx - r, y: cy + r }, cx, cy, r }; }
const MIZ = (A) => (A.H < 460 ? { x: A.W - 66, y: 236, r: 42 } : { x: A.W - 110, y: 150, r: 46 });

/* ───────── חטאת יחיד ───────── */
export const CHATAT_ACT = stationAct({
  k: 'chatat', walk: 'כרטיס חטאת · על הסובב, ארבע קרנות',
  stand: { x: K4.corners.se.x + 2, z: K4.corners.se.z + 3 }, quiet: { x0: -60, x1: -15, z0: -25, z1: 18 },
  law: 'ארבע מתנות על ארבע קרנות', lawFor: 5,
  model: (lv, n) => makeChatat({ lv, n }),
  place: () => ({ ...MK.sovev, y: K4.sovev }),
  cam: (A, D) => (D.phase === 'check' ? K4.cam.gate : GOVA1 && D.phase !== 'eat' ? hornCam(K4, (D.phase === 'horns' && D.horn()) || (D.phase === 'rest' ? 'sw' : 'se')) : K4.cam.sovev),
  build(A, D, S) { S.k = kohenMesh(A); S.k.position.set(K4.corners.se.x + (PB ? 0.3 : 1.5), K4.sovev, K4.corners.se.z + (PB ? 0.8 : 1.5)); S.a = lambMesh(A); S.a.position.set(K4.nikanor.x - 3, FL, 2); if (GOVA1) S.men9 = chatatMan(A, S, K4); },
  frame(dt, A, D, S, X) { if (S.men9) S.men9(dt, D); if (GOVA1 && D.phase === 'horns') { const h = D.horn(); if (S.h9 && h && S.h9 !== h) try { S.way9 = hornWay(A, X || A.X, K4, S.h9, h); } catch (e) { /* */ } S.h9 = h; }   /* (bodkim 14: the eye goes with him to the next horn, after the wipe) */ const w = S.way9; if (w && (w.t -= dt) <= 0) { S.way9 = null; try { (X || A.X).shot(w.eye, w.aim, 0.8); } catch (e) { /* */ } } },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase !== 'horns') return null;
    const m = MIZ(A); if (Math.hypot(f.x - m.x, f.y - m.y) < m.r + 14) { if (D.step === 'dip') { D.touch(null, 'dip'); A.snd('pop'); return null; } if (D.step === 'wipe') return 'wipe'; return null; }
    const H = horns(A); for (const h of CT.HORNS) if (Math.hypot(f.x - H[h].x, f.y - H[h].y) < 60) { f.data = { h }; return 'stroke'; }
    return null;
  },
  /** the wipe: any way along the rim counts, to and fro too */
  move(f, A, D) { if (f.role !== 'wipe') return; const q = f.data || (f.data = { x: f.x0, y: f.y0, len: 0 }); q.len += Math.hypot(f.x - q.x, f.y - q.y); q.x = f.x; q.y = f.y; if (q.len > 60 && D.step === 'wipe') { q.ok = true; D.touch(null, 'wipe'); A.snd('ui'); } },
  up(f, A, D) {
    if (f.role === 'stroke') { if (f.y - f.y0 < 30) { if (D.step !== 'stroke') return; A.pop(A.W / 2, 164, 'מחטא ויורד: גררו למטה לאורך הקרן'); return; } const r = D.touch(f.data.h, 'stroke'); if (r === 'wrong') { A.snd('thud'); A.buzz(40); A.pop(A.W / 2, 164, 'לא הקרן הזו: מתחילים בדרומית מזרחית ומקיפים', '#FFC0A0'); } if (r === 'wait') A.pop(A.W / 2, 164, 'קודם טבלו את האצבע במזרק'); }
    if (f.role === 'wipe' && !(f.data && f.data.ok) && D.step === 'wipe') A.pop(A.W / 2, 164, 'קנחו: גררו לאורך שפת המזרק');
  },
  on: {
    gift(e, A, D, S, X) { A.snd('chime'); A.buzz(15); const c = K4.corners[e.horn], dx = Math.sign(c.x + 38), dz = Math.sign(c.z + 3.5); try { X.sparks(c.x, K4.sovev + 2.5, c.z, 10); if (GOVA1) { S.gift9(e.horn); } else X.shot([c.x + dx * 12, K4.sovev + 9, c.z + dz * 12], [c.x, K4.sovev + 1, c.z], 0.9); } catch (er) { /* */ } },   // (the camera goes round the altar with the gifts)
    returned(e, A) { A.pop(A.W / 2, 164, 'זכר הוחזר. חטאת יחיד: נקבה'); }, wrongAnimal(e, A) { A.pop(A.W / 2, 164, 'זה זכר: חטאת יחיד היא נקבה', '#FFC0A0'); },
    goodOne(e, A) { A.pop(A.W / 2, 164, 'זו נקבה: היא כשרה', '#FFC0A0'); }, notNorth(e, A) { A.pop(A.W / 2, 164, 'שחיטתה בצפון', '#FFC0A0'); },
    notSouth(e, A) { A.pop(A.W / 2, 164, 'השיריים על יסוד דרומי', '#FFC0A0'); }, ate(e, A, D, S, X) { A.snd('fanfare'); },
    outside(e, A) { A.pop(A.W / 2, 164, 'נאכלת לפנים מן הקלעים, לזכרי כהונה', '#FFC0A0'); },
  },
  snapAt: ['wipe', 'rest'],
  hint(D) { if (D.phase === 'horns') { const w = { dip: 'טבלו (הקישו על המזרק)', stroke: 'מחטא ויורד: גררו למטה על הקרן', wipe: 'קנחו את האצבע בשפת המזרק' }[D.step]; return D.lv === 1 || (D.lv === 2 && !D.gifts.length) ? `קרן ${HORN_NAME[D.horn()]}: ${w}` : `הקרן הבאה: ${w}`; } return { check: 'מה הביאו? חטאת יחיד: נקבה', north: 'איפה שוחטים?', rest: 'השיריים: לאיזה יסוד?', eat: 'איפה נאכלת?' }[D.phase] || ''; },
  draw(A, D, S) {
    const L = A.left(), R = A.right(); S.bt = [];
    const two = (a, b) => { if ((D.n + ['check', 'north', 'rest', 'eat'].indexOf(D.phase)) % 2 === 0) [a, b] = [b, a];   /* (the right answer was always on the right) */ S.bt = [{ ...bigBtn(A, R.x, R.y, a[0], a[1]), go: a[2] }, { ...bigBtn(A, L.x, L.y, b[0], b[1]), go: b[2] }]; };
    if (D.phase === 'check') { panel(A, A.W / 2 - 150, 150, 300, 110, 'הובא'); A.text(D.animal.sex === 'male' ? '🐐 שעיר (זכר)' : D.animal.k === 'kisba' ? '🐑 כשבה (נקבה)' : '🐐 שעירה (נקבה)', A.W / 2, 210, { px: 22 }); two(['✔', 'מקבלים', () => D.check(true)], ['↩', 'מחזירים', () => D.check(false)]); }
    if (D.phase === 'north') two(['⬆', 'צפון', () => D.north('north')], ['⬇', 'דרום', () => D.north('south')]);
    if (D.phase === 'horns') {
      const H = horns(A); A.rr(H.cx - H.r, H.cy - H.r, 2 * H.r, 2 * H.r, 14, 'rgba(180,170,150,.5)', '#E9C46A', 3);
      A.text('צפון', H.cx, H.cy - H.r - 30, { px: 13 }); A.text('מזרח ⟶', A.H < 460 ? H.cx : H.cx + H.r + 40, H.cy, { px: 13 });
      for (const h of CT.HORNS) { const p = H[h], did = D.gifts.includes(h), cur = D.phase === 'horns' && D.horn() === h && D.step === 'stroke' && (D.lv === 1 || (D.lv === 2 && !D.gifts.length));   /* (rule 67 r1: A full guidance, B only the first horn, C none: the habit is the test) */ A.disc(p.x, p.y, 34, did ? 'rgba(160,20,30,.85)' : 'rgba(230,220,200,.9)', cur ? '#FFD24A' : '#8A6A3A', cur ? 5 : 3); if (D.lv === 1 || did) A.text(did ? '✓' : String(CT.HORNS.indexOf(h) + 1), p.x, p.y, { px: 16, c: did ? '#FFF' : '#3A2A10', stroke: false }); if (cur) A.seg({ x: p.x + 44, y: p.y - 30 }, { x: p.x + 44, y: p.y + 30 + 8 * Math.sin(A.t * 6) }, '#FFD24A', 4, [6, 6]); }
      const m = MIZ(A); A.disc(m.x, m.y, m.r, 'rgba(201,162,58,.9)', D.phase === 'horns' && D.step !== 'stroke' ? '#FFD24A' : '#8A6A3A', 4); A.disc(m.x, m.y, m.r - 12, '#7A1020'); A.text(D.step === 'wipe' ? 'קנחו ⟷' : 'מזרק', m.x, m.y + m.r + 16, { px: 13 });
      const f = A.has('stroke'); if (f) A.disc(f.x, f.y, 10, '#A01020');
      if (D.phase === 'horns' && D.gifts.length < 2 && D.lv < 3) { if (D.step === 'dip') { if (!A.F.size) A.hand(m.x, m.y + 8); } else if (D.step === 'stroke') { const p = H[D.horn()]; guide(A, { x: p.x, y: p.y - 24 }, { x: p.x, y: p.y + 34 }); } else guide(A, { x: m.x - 34, y: m.y }, { x: m.x + 34, y: m.y }); }
    }
    if (D.phase === 'rest') two(['⬇', 'יסוד דרומי', () => D.restAt('south')], ['⬅', 'יסוד מערבי', () => D.restAt('west')]);
    if (D.phase === 'eat') two(['🏛', 'בעזרה', () => D.eatAt('azara')], ['🏠', 'בבית', () => D.eatAt('home')]);
  },
});

/* ───────── יולדת ───────── */
const ITEM = { lamb: '🐑 כבש', tor: '🕊 תור', yona: '🐦 בן יונה' };
export const YOLEDET_ACT = stationAct({
  k: 'yoledet', walk: 'כרטיס יולדת · בשער ניקנור',
  stand: { x: K4.nikanor.x - 3, z: K4.nikanor.z + 4 }, quiet: { x0: -20, x1: 10, z0: -12, z1: 12 },
  law: 'עשירה: כבש ועוף · ענייה: שני עופות',
  model: (lv, n) => makeYoledet({ lv, n }),
  place: () => ({ x: K4.nikanor.x, y: FL + 2, z: K4.nikanor.z }),
  cam: () => (GOVA1 ? NIKCAM(K4) : K4.cam.gate),
  build(A, D, S) { S.m = kohenMesh(A, { robe: '#6A5A8A', id: 'olat-regel' }); S.m.position.set(K4.nikanor.x + 2, FL, K4.nikanor.z + 1.5); S.f = kohenMesh(A, { robe: '#6A5A8A', id: 'naara-chag' }); S.f.position.set(K4.nikanor.x + 3.4, FL, K4.nikanor.z + 2.7); if (GOVA1) S.men9 = yoledetMen(A, S, K4); },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); },
  claim(f, A, D, S) {
    for (const b of S.bt || []) if (hitBtn(f, b)) { b.go(); return null; }
    if (D.phase === 'blood') return 'blood';
    return null;
  },
  up(f, A, D) { if (f.role !== 'blood') return; const w = wall(A), h = 2 * (w.y + w.h - f.y) / w.h; if (f.y < w.y || f.y > w.y + w.h) return; const r = D.blood(h); A.snd(r === 'ok' ? 'chime' : 'thud'); if (r === 'wrong') { A.buzz(40); A.pop(A.W / 2, 164, D.birds.length ? 'העולה: מעל החוט' : 'החטאת: מתחת לחוט', '#FFC0A0'); } },
  on: { wrong(e, A) { A.pop(A.W / 2, 164, e.b === 'mixed' ? 'סל מעורב: מחזירים לבעלים' : 'הסתכלו שוב בסל', '#FFC0A0'); A.buzz(30); }, returned(e, A) { A.pop(A.W / 2, 164, 'הסל המעורב הוחזר'); }, order(e, A) { if (!e.ok) A.pop(A.W / 2, 164, 'החטאת קודמת', '#FFC0A0'); }, pure(e, A, D, S, X) { A.snd('fanfare'); try { X.sparks(K4.nikanor.x, FL + 3, K4.nikanor.z, 20); } catch (er) { /* */ } A.pop(A.W / 2, 164, 'האם חוזרת לביתה טהורה'); }, next(e, A) { A.snd('ui'); }, lamb(e, A) { A.pop(A.W / 2, 170, 'והכבש עולה לעולה'); } },
  hint(D) { return { id: D.lv === 3 ? 'מה בסל? עשירה, ענייה — או סל מעורב שמחזירים' : 'מה בסל? עשירה או ענייה', order: 'מה קודם?', blood: D.lv === 1 ? (D.birds.length ? 'דם העולה: גררו לקיר מעל החוט האדום' : 'דם החטאת: מתחת לחוט האדום') : (D.birds.length ? 'דם עולת העוף: איפה על הקיר?' : 'דם חטאת העוף: איפה על הקיר?'), home: 'הקישו: האם הולכת הביתה' }[D.phase] || ''; },
  draw(A, D, S) {
    const L = A.left(), R = A.right(); S.bt = [];
    const low = A.H < 460, by = low ? 128 : 150; if (D.done) return; panel(A, 30, by, 220, 40 + 28 * D.items().length, `סל ${Math.min(D.bi + 1, D.baskets.length)}/${D.baskets.length}`); D.items().forEach((it, i) => A.text(ITEM[it], 140, by + 42 + i * 28, { px: 18 }));
    if (D.phase === 'id') { S.bt = [{ ...bigBtn(A, R.x, R.y, '💰', 'עשירה'), go: () => D.say('rich') }, { ...bigBtn(A, L.x + (A.H < 460 ? 0 : 110), L.y, '🤲', 'ענייה'), go: () => D.say('poor') }]; if (D.lv === 3) S.bt.push({ ...bigBtn(A, A.W / 2, A.H - 80, '↩', 'מחזירים', true, 36), go: () => D.say('return') }); }
    if (D.phase === 'order') S.bt = [{ ...bigBtn(A, R.x, R.y, '☝', 'החטאת'), go: () => D.first('chatat') }, { ...bigBtn(A, L.x + (A.H < 460 ? 0 : 110), L.y, '🔥', 'העולה'), go: () => D.first('olah') }];
    if (D.phase === 'blood') { const w = wall(A); A.rr(w.x, w.y, w.w, w.h, 10, 'rgba(220,210,190,.9)', '#8A6A3A', 3); A.seg({ x: w.x, y: w.y + w.h / 2 }, { x: w.x + w.w, y: w.y + w.h / 2 }, '#D02020', 5); A.text('חוט הסיקרא', w.x + w.w + 50, w.y + w.h / 2, { px: 13 }); A.text(D.birds.length ? '🕊 עולת העוף' : '🕊 חטאת העוף', w.x + w.w + 70, w.y + 30, { px: 18 }); if (lost(A, D)) { A.text('⬆ למעלה: עולת העוף', w.x + w.w + 70, w.y + w.h / 2 - 34, { px: 12 }); A.text('⬇ למטה: חטאת העוף', w.x + w.w + 70, w.y + w.h / 2 + 34, { px: 12 }); const ty = D.birds.length ? w.y + w.h * 0.25 : w.y + w.h * 0.75; guide(A, { x: w.x - 80, y: w.y + w.h * 0.6 }, { x: w.x + w.w / 2, y: ty }); } }
    if (D.phase === 'home') S.bt = [{ ...bigBtn(A, R.x, R.y, '🏠', 'הביתה'), go: () => D.goHome() }];
  },
});
function wall(A) { return { x: A.W / 2 - 120, y: A.H < 460 ? 132 : 140, w: 240, h: Math.min(300, A.H < 460 ? A.H - 160 : A.H - 260) }; }
