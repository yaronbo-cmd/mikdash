/* ── build 162 ── h162/act-rc-regel.js — Rosh Chodesh's two and the regel's two in the world (rules: m-rc.js, m-regel.js).
 *  · ו המוסף הגדול: at the foot of the ramp. The bull's parts lie in the mishna's order; DRAG a kohen from the waiting crowd to a part:
 *    short of carriers it sinks and leans, right = it levels with a click, one too many steps back. C: tap the goat first. Then the
 *    trumpets (RIGHT held), and the LEFT taps are the row's step up the ramp.
 *  · ז המשואות: on the hilltop at night. Wrap the torch (drag cedar, reeds, flax, the rope); LEFT drags the gaze over the ridge line;
 *    tap where on the peak to stand; drag the pole up for a tall one; tap a middle hill to go through it; RIGHT waves (up and down,
 *    smooth = a long flame); "הדליקו". The next hill answers in the same motion — or nothing happens there.
 *  · ח תור הרגל: the family at the gate; drag each animal to the altar or the family's table (or leave it); the purse empties, the plates
 *    fill. C: tap an animal on the table to pay from the other purse. "שלחו". Then the kohen's act: the olah's throw, or both thumbs
 *    together under the father's hands: out, back, up, down. At the end both thumbs lift the table.
 *  · ט לוח הרגל: the days' stones in a strip; drag a tile; the stone under it answers (gold and rising / smooth and cool / a small
 *    laid table); let go to place. Tap a placed tile to take it back. */
import { makeMusafRC, makeMasuot, HILLS } from './m-rc.js';
import { makeRegel, makeRegLuach, BEAST, TILE } from './m-regel.js';
import { person, hands } from './voice162.js';
import { altarPanel, homePanel, homeTable, homeSeat, plate } from '../olam/tnu-panel.js'; import { OR } from '../olam/tnu-or.js'; import * as MSU from '../olam/tnu-masua.js';   // ── tzevet-10 ──
import { TNUOT as TN10 } from '../dmuyot/tnuot.js';
import { guide, lost, stationAct, S6, FL, kohenMesh, lambMesh, bigBtn, hitBtn, inRect, flame, purse, dirOf, clamp, bazich, hill as hill0 } from './kit162.js';
import { GOVA1 } from '../dmuyot/gova.js'; import { musafRcMen, RCCAM, regelMen, REGCAM } from './yad162.js';   // ── bamai-3 ──

const PR = S6.par, RG = S6.regel;

/* ───────── ו המוסף הגדול ───────── */
const partRects = (A, D) => { if (GOVA1) { const L = D.load(), n = L.parts.length, w = Math.min(96, (A.W - 80) / n - 8), x0 = A.W / 2 - (n * (w + 8)) / 2; return L.parts.map((p, i) => ({ x: x0 + i * (w + 8), y: 96, w, h: 56 })); } const L = D.load(), n = L.parts.length, w = Math.min(96, (A.W - 80) / n - 8), x0 = A.W / 2 - (n * (w + 8)) / 2; return L.parts.map((p, i) => ({ x: x0 + i * (w + 8), y: A.H / 2 - 40, w, h: 80 })); };
export const MUSAFRC_ACT = stationAct({
  k: 'musafrc', endMs: 4200, walk: 'למרגלות הכבש · המוסף הגדול',
  stand: { x: PR.foot.x + 3, z: PR.foot.z + 2 }, quiet: { x0: -50, x1: -26, z0: 10, z1: 50 },
  model: (lv, n) => makeMusafRC({ lv, n }),
  place: () => ({ x: PR.foot.x, y: FL + 2, z: PR.foot.z }),
  cam: () => (GOVA1 ? RCCAM : PR.cam),
  build(A, D, S) { S.bull = lambMesh(A, { kind: 'par' }); if (!GOVA1) S.bull.scale.set(1.8, 1.6, 1.6); S.bull.position.set(PR.foot.x - 3, FL, PR.foot.z); S.row = []; S.climb = 0; S.D9 = D; if (GOVA1) { S.men9 = musafRcMen(A, S); A.tekia9 = () => ({ on: !!A.has('horn'), soon: D.phase === 'horn' && !A.has('horn'), ready: D.phase === 'horn' }); } },
  claim(f, A, D, S) {
    if (D.phase === 'goat') { const B9 = S.beasts9 ? S.beasts9() : [], h9 = B9.filter((b) => Math.abs(f.x - b.x) < 0.8 * (b.y0 - b.y1) && f.y < b.y0 + 30 && f.y > b.y1 - 60).sort((a, b) => Math.abs(f.x - a.x) - Math.abs(f.x - b.x))[0]; if (B9.length && !h9) return null; const r = h9 ? D.first(h9.k) : f.x < A.W / 2 ? D.first('seir') : D.first('par'); A.snd(r === 'ok' ? 'starPop' : 'thud'); if (r === 'wait') A.pop(A.W / 2, A.H - 84, 'החטאת קודמת לעולה: השעיר קודם', '#FFC0A0'); return null; }
    if (D.phase === 'assign') {
      if (f.y > A.H - 150) return 'carrier';
      { const w9 = S.wait9 && S.wait9(); if (w9 && Math.abs(f.x - w9.x) < 90 && f.y < w9.y0 + 40 && f.y > w9.y1 - 40) return 'carrier'; }   // ── middot ── (he himself, where he stands)
      const R = partRects(A, D); for (let i = 0; i < R.length; i++) if (inRect(f, R[i]) && D.load().parts[i].got) { f.data = { from: i }; return 'back'; }
      return null;
    }
    if (D.phase === 'horn' && f.x > A.W / 2) return 'horn';
    if (D.phase === 'march' && f.x < A.W / 2) { D.step(A.t); A.snd('thud'); return null; }
    return null;
  },
  up(f, A, D, S) {
    if (f.role === 'carrier') { const R = partRects(A, D); for (let i = 0; i < R.length; i++) if (inRect(f, { x: R[i].x - 6, y: R[i].y - 30, w: R[i].w + 12, h: R[i].h + 60 })) { const r = D.assign(i); A.snd(r === 'extra' ? 'ui' : 'pop'); if (r !== 'extra') { S.arrive = S.arrive || {}; S.arrive[D.li + ':' + i] = { x: f.x, y: f.y, t: A.t }; } return; } }
    if (f.role === 'back' && f.y > A.H - 150) { D.unassign(f.data.from); A.snd('ui'); }
    if (f.role === 'horn') D.hornUp();
  },
  frame(dt, A, D, S, X) { S.drag9 = !!A.has('carrier'); if (S.men9) S.men9(dt, D, X); if (A.has('horn')) D.horn(dt); if (D.phase === 'march' || D.done) S.climb += (D.steps / 8 - S.climb) * Math.min(1, dt * 3); },
  on: {
    click(e, A) { A.snd('starPop'); A.buzz(15); },
    extra(e, A) { A.pop(A.W / 2, A.H - 84, 'כהן מיותר חוזר לשורה', '#FFE9C0'); },
    loadReady(e, A) { if (e.load === 'par') A.pop(A.W / 2, A.H - 84, 'הפר מוכן: עשרים וארבעה'); },
    row(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, `${e.n} כהנים בשורה למרגלות הכבש`); },
    trumpet(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, '"ובראשי חודשיכם ותקעתם בחצוצרות על עולותיכם"'); },
    shortHorn(e, A) { A.buzz(10); },
    sway(e, A) { A.buzz(20); },
    top(e, A, D, S, X) { try { if (GOVA1) X.shot([-27, FL + 15, 27], [-38, FL + 8.6, 6], 2.2); } catch (er) { /* */ } try { X.sparks(PR.top.x, S6.top + 1, PR.top.z, 30); } catch (er) { /* */ } },
  },
  snapAt: ['loadReady', 'row'],
  hint(D) { return { goat: 'מה קרב ראשון? הקישו עליו', assign: GOVA1 ? 'גררו כהן מן הממתינים אל חלק: עד שהוא מתיישר' : 'גררו כהן מן השורה שלמטה אל חלק: עד שהוא מתיישר', horn: 'ימין: החזיקו תקיעה אחת ארוכה', march: 'שמאל: הקישו את הצעדים בקצב אחד, עד ראש הכבש' }[D.phase] || ''; },
  draw(A, D, S) {
    if (D.phase === 'goat' && S.beasts9) { const B9 = S.beasts9(), G9 = B9[0], P9 = B9[1]; if (G9) A.text('שעיר לחטאת', G9.x, G9.y1 - 26, { px: 15 }); if (P9) A.text('הפר והאיל לעולה', P9.x, P9.y1 - 26, { px: 15 }); return; }   // ── middot ── (the beasts themselves, at life size)
    if (D.phase === 'goat') { A.text('🐐', A.W * 0.3, A.H / 2, { px: 70 }); A.text('🐂', A.W * 0.7, A.H / 2, { px: 70 }); A.text('שעיר לחטאת', A.W * 0.3, A.H / 2 + 60, { px: 15 }); A.text('הפר והאיל לעולה', A.W * 0.7, A.H / 2 + 60, { px: 15 }); return; }
    if (D.phase === 'assign') {
      const R = partRects(A, D), L = D.load();
      L.parts.forEach((p, i) => { const r = R[i], lean = D.lean(D.li, i), sink = -lean * 26; A.rr(r.x, r.y + sink, r.w, r.h, 12, p.got === p.want ? 'rgba(200,150,120,.95)' : 'rgba(150,100,80,.9)', p.got === p.want ? '#FFE27A' : 'rgba(255,240,200,.3)', 3); { const w9 = p.he.split(' '); if (w9.length > 1 && r.w < 80) { A.text(w9[0], r.x + r.w / 2, r.y + sink + 13, { px: 12 }); A.text(w9.slice(1).join(' '), r.x + r.w / 2, r.y + sink + 27, { px: 12 }); } else A.text(p.he, r.x + r.w / 2, r.y + sink + 20, { px: 12 }); }
        /* r1: the kohanim walk to the part and lay their hands on it (no symbols dragged onto parts) */
        if (S.men9) { for (let c = 0; c < p.got; c++) A.disc(r.x + r.w / 2 + (c - (p.got - 1) / 2) * 13, r.y + sink + r.h - 14, 4.5, '#FFF6DC'); return; }
        for (let c = 0; c < p.got; c++) { let px = r.x + 12 + (c % 3) * ((r.w - 24) / 2), py = r.y + sink + r.h + 34 + Math.floor(c / 3) * 10; const a = c === p.got - 1 && S.arrive && S.arrive[D.li + ':' + i]; if (a && A.t - a.t < 0.45) { const u = (A.t - a.t) / 0.45; px = a.x + (px - a.x) * u; py = a.y + (py - a.y) * u; } person(A, px, py, 0.55, { arms: { x: px, y: r.y + sink + r.h - 4 }, bob: a && A.t - a.t < 0.45, ph: c }); } });
      if (S.men9) {   // ── middot ── (no dolls: the waiting kohanim are the real ones; the next of them has a ring at his feet, and he is the one who goes with the finger, at his own size)
        const w = S.wait9(), f9 = A.has('carrier'), h9 = w ? Math.max(90, w.y0 - w.y1) : 150; if (f9) person(A, f9.x, f9.y + h9 * 0.45, h9 / 62, { arms: 'out', bob: true }); else if (w) { A.disc(w.x, w.y0, 20 + 3 * Math.sin(A.t * 4), 'rgba(255,214,90,.25)', '#FFD24A', 3); }
        return;
      }
      for (let c = 0; c < Math.min(D.pool, 36); c++) person(A, 40 + (c % 18) * ((A.W - 80) / 18), A.H - 84 + Math.floor(c / 18) * 28, 0.5, { ph: c });
      if (!S.men9) A.text(L.k === 'par' ? '🐂 הפר' : '🐏 האיל', A.W / 2, A.H / 2 - 80, { px: 20 });
      const f = A.has('carrier'); if (f) person(A, f.x, f.y + 20, 0.9, { arms: 'out', bob: true });
      return;
    }
    // the row on the ramp: 24 (or 35) in white, rising with the steps; heavy loads sway when the step is uneven
    const n = D.out().carriers, rx = A.W * 0.2, ry = A.H - 120, ex = A.W * 0.8, ey = 150;
    if (!S.men9) A.seg({ x: rx - 30, y: ry + 30 }, { x: ex + 30, y: ey - 10 }, 'rgba(200,190,170,.7)', 26);
    if (!S.men9) for (let i = 0; i < n; i++) { const u = clamp(S.climb * 0.5 + (i / n) * 0.5, 0, 1), sw = D.sway ? Math.sin(A.t * 8 + i) * Math.min(3, D.sway) * 2 : 0; person(A, rx + (ex - rx) * u + sw, ry + (ey - ry) * u, 0.5, { arms: 'up', ph: i }); }   /* (each carries his part up the ramp) */
    if (D.phase === 'horn') bigBtn(A, A.right().x, A.right().y, '🎺', 'החזיקו', true);
    if (D.phase === 'march') bigBtn(A, A.left().x, A.left().y, '👣', 'צעד', true);
    if (lost(A, D) && !A.F.size) { if (D.phase === 'march') A.hand(A.left().x + 6, A.left().y + 26 + 10 * Math.sin(A.t * 7)); if (D.phase === 'horn') guide(A, { x: A.right().x - 24, y: A.right().y + 44 }, { x: A.right().x, y: A.right().y + 14 }); }
  },
});

/* ───────── ז המשואות ───────── */
const WRAP = [['erez', '🪵', 'ארז'], ['kanim', '🌿', 'קנים ועצי שמן'], ['pishtan', '🧶', 'נעורת'], ['mshicha', '🪢', 'משיחה']];
const WRAP_AT = [2, 0, 3, 1];
const wrapRect = (A, i) => ({ x: A.W / 2 - 230 + WRAP_AT[i] * 120, y: A.H - 150, w: 100, h: 90 });
const SPOT_X = { west: 0.3, mid: 0.5, east: 0.7 };
export const MASUOT_ACT = stationAct({
  k: 'masuot', walk: 'הר המשחה · לילה',
  stand: { x: 40, z: 40 }, quiet: false,
  model: (lv, n) => makeMasuot({ lv, n }),
  place: () => ({ x: 0, y: 40, z: 0 }),
  cam: () => S6.map.cam,
  build(A, D, S) { S.gaze = 0; S.pole = 0; S.li9 = 0; },
  claim(f, A, D, S) {
    if (D.phase === 'wrap') { for (let i = 0; i < WRAP.length; i++) if (inRect(f, wrapRect(A, i))) { f.data = { w: WRAP[i][0] }; return 'wrap'; } return null; }
    if (D.phase !== 'peak') return null;
    if (hitBtn(f, S.lt)) { const r = D.light(); A.snd(r === 'answer' ? 'fanfare' : 'ui'); return null; }
    if (hitBtn(f, S.via)) { D.setVia(D.via ? null : 'גבעת ביניים'); A.snd('ui'); return null; }
    const top = A.H * 0.62;
    if (f.y > top - 40 && f.y < top + 40 && f.x > A.W * 0.2 && f.x < A.W * 0.8) { const s = f.x < A.W * 0.4 ? 'west' : f.x > A.W * 0.6 ? 'east' : 'mid'; D.setSpot(s); A.snd('pop'); return null; }
    if (f.x < A.W * 0.2) { f.data = { g0: S.gaze }; return 'gaze'; }
    if (Math.abs(f.x - A.W * SPOT_X[D.spot]) < 50 && f.y < top - 40) { f.data = { p0: S.pole }; return 'pole'; }
    if (f.x > A.W * 0.8) return 'wave';
    return null;
  },
  move(f, A, D, S) { if (f.role === 'gaze') S.gaze = clamp(f.data.g0 + (f.x - f.x0) / 200, -1, 1); if (f.role === 'pole') { S.pole = clamp(f.data.p0 + (f.y0 - f.y) / 120, 0, 1); D.setTall(S.pole > 0.7); } },
  up(f, A, D) { if (f.role === 'wrap') { const ok = f.y < A.H - 180 || f.y0 - f.y > 26; if (ok) { const r = D.wrap(f.data.w); A.snd(r === 'ok' ? 'pop' : 'thud'); } } },
  frame(dt, A, D, S) { if (S.li9 !== D.li) { S.li9 = D.li; S.pole = 0; S.quiet9 = 0; } const f = A.has('wave'); if (f && D.phase === 'peak') D.wave(clamp((f.y0 - f.y) / 140, -1, 1), dt); },
  on: {
    loose(e, A) { A.buzz(20); A.pop(A.W / 2, 164, 'הצרור מתפרק ביד: קודם הארז, אחר כך הקנים ועצי השמן, הנעורת, ובסוף המשיחה', '#FFC0A0'); },
    answer(e, A) { A.buzz([20, 40]); A.pop(A.W / 2, 164, `${HILLS[e.to]} עונה באותה תנועה`); },
    silence(e, A, D, S) { S.quiet9 = (S.quiet9 | 0) + 1; const L = D.link(); A.pop(A.W / 2, 164, !L ? '' : L.tall && !D.tall ? 'הערפל מסתיר את האש: הרימו את הלפיד גבוה מעליו' : L.spot && D.spot !== L.spot ? 'כתף ההר מסתירה: עברו לעמדה אחרת' : L.via && !D.via ? 'רכס באמצע מסתיר: העבירו דרך גבעת הביניים' : 'שקט שם. ההר הבא אינו רואה את האש', '#FFE9C0'); },
    small(e, A) { A.pop(A.W / 2, 164, 'הלהבה קצרה: הניפו עוד, לאט ורחב', '#FFE9C0'); },
    golah(e, A) { A.snd('fanfare'); A.pop(A.W / 2, 164, 'כל הגולה לפניו כמדורת האש'); },
  },
  snapAt: ['answer'],
  hint(D) { if (D.phase === 'wrap') return 'כרכו את הלפיד: גררו כל חומר אל הכלונס, בסדר'; const L = D.link(); return D.lv === 1 ? 'הלפיד בוער. ימין: מוליכים ומביאים, לאט ורחב. ואז: האות' : L && L.tall && !D.tall ? 'ערפל בעמק! גררו את הלפיד למעלה, מעל הערפל' : L && L.via && !D.via ? 'רכס מסתיר: הקישו על גבעת הביניים' : L && L.spot && D.spot !== L.spot ? 'כתף ההר מסתירה: הקישו על עמדה שרואים ממנה את ההר הבא' : 'ימין: הניפו לאט ורחב. ואז: האות'; },
  draw(A, D, S) {
    const N10 = TN10 && A.g; if (N10) MSU.sky(A.g, A.W, A.H, A.t); else A.rr(0, 0, A.W, A.H, 0, 'rgba(5,8,25,.72)');
    A.disc(A.W * 0.86, 70, 14, '#F6F2E6'); A.disc(A.W * 0.86 - 6, 66, 13, N10 ? '#0C1130' : 'rgba(5,8,25,1)');   // (the thin crescent, in the west at dusk)
    if (D.phase === 'wrap') { if (N10) { MSU.summit(A.g, A.W * 0.1, A.W * 0.9, A.H * 0.62, A.H, 0, 0); person(A, A.W / 2 - 250, A.H * 0.66, 1.9, { arms: { x: A.W / 2 - 200, y: A.H / 2 - 30 } }); person(A, A.W / 2 + 60, A.H * 0.67, 1.9, { arms: { x: A.W / 2 + 90, y: A.H / 2 - 40 }, ph: 3 }); MSU.pole(A.g, A.W / 2 - 230, A.H / 2 + 30, A.W / 2 + 230, A.H / 2 + 14, 20, ['erez', ...D.wraps]); } else { A.text('🪵', A.W / 2, A.H / 2 - 40, { px: 60 }); } if (!N10) A.text(D.wraps.map((w) => WRAP.find((q) => q[0] === w)[1]).join(' '), A.W / 2, A.H / 2 + 30, { px: 26 }); WRAP.forEach((w, i) => { const r = wrapRect(A, i), used = D.wraps.includes(w[0]); A.rr(r.x, r.y, r.w, r.h, 14, used ? 'rgba(60,60,60,.4)' : 'rgba(70,50,30,.9)', '#E9C46A', 2); A.text(w[1], r.x + r.w / 2, r.y + 34, { px: 30 }); A.text(w[2], r.x + r.w / 2, r.y + 72, { px: 12 }); }); const w9 = WRAP.findIndex((w) => !D.wraps.includes(w[0])); if (lost(A, D) && w9 >= 0) { const r9 = wrapRect(A, w9); guide(A, { x: r9.x + r9.w / 2, y: r9.y + 50 }, { x: A.W / 2, y: A.H / 2 + 20 }); } const f = A.has('wrap'); if (f) A.text(WRAP.find((q) => q[0] === f.data.w)[1], f.x, f.y, { px: 36 }); return; }
    const L = D.link(); if (!L) { /* (bodkim 18: an empty sky at the end: "till he sees the whole exile before him like a bonfire") */ S.end9 = S.end9 || A.t; const n9 = Math.min(170, (A.t - S.end9) * 130); for (let i = 0; i < n9; i++) { const h9 = Math.sin(i * 127.1 + 3.7) * 43758.5, k9 = Math.sin(i * 311.7 + 1.3) * 24634.6, u = h9 - Math.floor(h9), v = k9 - Math.floor(k9), y9 = A.H * (0.5 + 0.48 * v * v), q = 1.4 + 3.6 * v * v; A.disc(A.W * u, y9, q * 3.2, 'rgba(255,150,50,.2)'); A.disc(A.W * u, y9, q, i % 3 ? '#FFC060' : '#FFE2A0'); } return; }
    const top = A.H * 0.62, g = S.gaze * 120; const hill = N10 ? (_a, x, y, w, h, c, rim) => MSU.ridge(A.g, x, y, w * 0.62, h, c, rim, w < 200 ? y + h * 1.3 : A.H * 0.8, Math.round(w)) : hill0;
    // the far ridge line, the next peak, the fog / the shoulder / the middle hill (the material: what hides what)
    hill(A, A.W * 0.15 + g * 0.3, A.H * 0.36, A.W * 0.6, A.H * 0.2, 'rgba(28,36,64,.95)'); hill(A, A.W * 0.85 + g * 0.3, A.H * 0.38, A.W * 0.6, A.H * 0.18, 'rgba(28,36,64,.95)');
    const nx = A.W * 0.5 + g, ny = A.H * 0.26;
    hill(A, nx, ny, A.W * 0.42, A.H * 0.3, 'rgba(36,46,80,.98)', 'rgba(120,140,190,.5)');
    if (L.fog) for (let i = 0; i < 4; i++) A.rr(-40 + i * A.W / 3 + 20 * Math.sin(A.t * 0.4 + i), A.H * 0.4 + (i % 2) * 8, A.W / 2.4, 34, 17, 'rgba(210,218,235,.32)');
    if (L.spot) { const hx = L.spot === 'east' ? 0.28 : 0.72; hill(A, A.W * hx + g * 0.6, A.H * 0.3, A.W * 0.34, A.H * 0.34, 'rgba(14,18,36,.99)'); }   // (a shoulder of this hill hides one side)
    if (L.via) { hill(A, A.W * 0.5 + g * 0.6, A.H * 0.3, A.W * 0.5, A.H * 0.3, 'rgba(14,20,40,.99)'); S.via = { x: A.W * 0.22 + g * 0.6, y: A.H * 0.4, r: 36 }; hill(A, S.via.x, S.via.y - 26, 110, 52, D.via ? 'rgba(120,90,40,.95)' : 'rgba(40,52,86,.98)', '#E9C46A'); } else S.via = null;   // (a ridge between: a middle hill to go through)
    if (D.lit.includes(L.to)) { if (N10) MSU.blaze(A.g, nx, ny, 0.25, A.t + 3); else flame(A, nx, ny, 0.6); }
    D.lit.forEach((h, i) => A.disc(A.W * 0.08 + i * 16, 40, 5, '#FFB040'));
    A.text(HILLS[L.to], nx, ny + 34, { px: 14, c: 'rgba(255,240,210,.7)' });
    // this peak: three places to stand, and the pole
    if (N10) MSU.summit(A.g, A.W * 0.2, A.W * 0.8, top, A.H, D.flame, A.W * SPOT_X[D.spot]); else A.rr(A.W * 0.2, top - 10, A.W * 0.6, 50, 25, 'rgba(50,40,30,.95)');
    for (const s of ['west', 'mid', 'east']) if (N10) MSU.stand(A.g, A.W * SPOT_X[s], top, D.spot === s); else A.disc(A.W * SPOT_X[s], top, 14, D.spot === s ? '#E9C46A' : 'rgba(255,240,200,.25)');
    const px = A.W * SPOT_X[D.spot], ph = N10 ? 4 + 62 * S.pole : 60 + 120 * S.pole;
    if (N10) { const v = S.wv10 = (S.wv10 || 0) * 0.85 + 0.15 * (() => { const q = A.has('wave'); return q ? clamp(((q.x - q.x0) + (q.y0 - q.y) * 0.8) / 90, -1, 1) : 0; })(), hx = px + v * 62; person(A, px - 24, top + 6, 1.5, { arms: { x: px, y: top - 40 } }); MSU.pole(A.g, px, top, hx, top - ph - 60, 9, ['mshicha']); MSU.blaze(A.g, hx, top - ph - 62, 0.16 + 0.84 * D.flame, A.t, v); /* (it is kindled first and then waved: Rosh Hashana 2:4) */ } else {
    A.seg({ x: px, y: top }, { x: px, y: top - ph }, '#7A4A1A', 7);
    flame(A, px, top - ph, D.flame); }
    A.text(HILLS[L.from], px, top + 50, { px: 14 });
    S.lt = bigBtn(A, A.right().x - 110, A.right().y, '🔥', 'האות', D.flame >= 0.7);
    if ((lost(A, D) || S.quiet9) && !A.F.size) { const L9 = D.link(), h9 = S.quiet9 || D.lv < 2 || A.t - (A.lost0 || 0) > 7; if (h9 && L9.tall && !D.tall) guide(A, { x: A.W * SPOT_X[D.spot] + 10, y: A.H * 0.62 - 50 }, { x: A.W * SPOT_X[D.spot] + 10, y: A.H * 0.62 - 150 }); else if (h9 && L9.spot && D.spot !== L9.spot) guide(A, { x: A.W * SPOT_X[L9.spot], y: A.H * 0.62 + 60 }, { x: A.W * SPOT_X[L9.spot], y: A.H * 0.62 + 4 }); else if (h9 && L9.via && !D.via && S.via) guide(A, { x: S.via.x, y: S.via.y + 50 }, S.via); else if (D.flame >= 0.7 && S.lt) guide(A, { x: S.lt.x - 30, y: S.lt.y + 40 }, S.lt); else A.hand(A.W * 0.9, A.H * 0.6 + 60 * Math.sin(A.t * 2.4)); }
  },
});

/** the golden table with the twelve loaves, lifted before the pilgrims (Chagigah 26b); y = its feet */
function goldTable(g, cx, y, t) {
  const c = g.createLinearGradient(cx - 150, 0, cx + 150, 0); [[0, '#8A5A14'], [0.3, '#FFE79A'], [0.6, '#D7A53A'], [1, '#8A5A14']].forEach(([u, v]) => c.addColorStop(u, v)); g.save(); g.strokeStyle = '#5E3C0C'; g.lineWidth = 2;
  g.fillStyle = c; for (const x of [-132, -106, 94, 120]) { g.beginPath(); g.roundRect(cx + x, y - 78, 13, 78, 4); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(cx - 128, y - 34, 256, 9, 4); g.fill(); g.stroke();
  for (const s of [-66, 66]) for (let i = 0; i < 6; i++) { const yy = y - 92 - i * 15; g.fillStyle = i % 2 ? '#C98A48' : '#D69A56'; g.beginPath(); g.moveTo(cx + s - 52, yy - 20); g.lineTo(cx + s - 42, yy - 20); g.lineTo(cx + s - 40, yy - 11); g.lineTo(cx + s + 40, yy - 11); g.lineTo(cx + s + 42, yy - 20); g.lineTo(cx + s + 52, yy - 20); g.lineTo(cx + s + 50, yy); g.lineTo(cx + s - 50, yy); g.closePath(); g.fill(); g.strokeStyle = 'rgba(90,50,16,.7)'; g.stroke(); }
  g.strokeStyle = '#5E3C0C'; g.fillStyle = c; g.beginPath(); g.roundRect(cx - 142, y - 92, 284, 17, 5); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,244,190,.8)'; g.fillRect(cx - 136, y - 89, 272, 2.5);
  g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const u = (t * 0.35 + i / 8) % 1, x = cx - 105 + i * 30; g.strokeStyle = `rgba(255,255,255,${0.5 * Math.sin(Math.PI * u)})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 192 - 26 * u); g.quadraticCurveTo(x + 8 * Math.sin(t * 2 + i), y - 204 - 26 * u, x + 2, y - 214 - 26 * u); g.stroke(); } g.restore();
}
/* ───────── ח תור הרגל ───────── */
const PH9 = (A) => A.H < 480;   /* (bodkim 19: on a phone the two panels were ten pixels high) */
const ZONES = (A) => { if (PH9(A)) { const w = A.W * 0.24, h = 132; return { altar: { x: 24, y: 88, w, h }, table: { x: A.W - w - 24, y: 88, w, h } }; } const w = GOVA1 ? 0.24 : 0.3, h = A.H - (GOVA1 ? 350 : 290); return { altar: { x: 30, y: 120, w: A.W * w, h }, table: { x: A.W * (1 - w) - 30, y: 120, w: A.W * w, h } }; };   // (narrower: the living family stands between them)
const beastHome = (A, D, j) => ({ x: A.W / 2 - (D.fam().beasts.length - 1) * 46 + j * 92, y: A.H - (PH9(A) ? 50 : 110) });
const beastPos = (A, D, j) => { const F = D.fam(), n = F.beasts.length, w = D.put[j], t9 = (q) => (q === 'simcha' ? 'chagiga' : q); const Z = ZONES(A); const idx = D.put.slice(0, j).filter((q) => t9(q) === t9(w)).length;   /* (what is on the table shares one row: a chagigah and a simchah lay on each other) */
  if (OR && w === 'olah') return { x: Z.altar.x + Z.altar.w * 0.14 + (idx % 4) * Z.altar.w * 0.2, y: Z.altar.y + Z.altar.h * 0.9 - Math.floor(idx / 4) * 62 }; if (OR && (w === 'chagiga' || w === 'simcha')) return { x: Z.table.x + Z.table.w * 0.12 + (idx % 5) * Z.table.w * 0.19, y: Z.table.y + Z.table.h - 26 - Math.floor(idx / 5) * 50 }; if (w === 'olah') return { x: Z.altar.x + 50 + (idx % 3) * 70, y: Z.altar.y + 120 + Math.floor(idx / 3) * 60 }; if (w === 'chagiga' || w === 'simcha') return { x: Z.table.x + 50 + (idx % 3) * 70, y: Z.table.y + 150 + Math.floor(idx / 3) * 60 }; return { x: A.W / 2 - (n - 1) * (OR ? 46 : 34) + j * (OR ? 92 : 68), y: A.H - (PH9(A) ? 50 : 110) }; };
export const REGEL_ACT = stationAct({
  k: 'regel', walk: 'שער ניקנור · עולי הרגל',
  stand: { x: RG.gate.x - 3, z: RG.gate.z }, quiet: { x0: -12, x1: 8, z0: -10, z1: 10 },
  model: (lv, n) => makeRegel({ lv, n }),
  place: () => ({ x: RG.gate.x, y: FL + 2, z: RG.gate.z }),
  cam: () => (GOVA1 ? REGCAM(RG) : RG.cam),
  build(A, D, S) { S.fam = [0, 1, 2].map((i) => { const k = kohenMesh(A, { robe: ['#B07A4A', '#6A8A5A', '#8A6AA0'][i] }); k.position.set(RG.gate.x + 3 + i, FL, RG.gate.z + 2 - i); return k; }); if (GOVA1) S.men9 = regelMen(A, S, RG); },
  claim(f, A, D, S) {
    if (D.phase === 'choose') {
      if (hitBtn(f, S.send)) { const r = D.send(); A.snd(r === 'enter' ? 'starPop' : 'thud'); return null; }
      const F = D.fam(); let b9 = -1, d9 = 36; for (let j = 0; j < F.beasts.length; j++) { const p = beastPos(A, D, j), d = Math.hypot(f.x - p.x, f.y - p.y); if (d < d9) { d9 = d; b9 = j; } } if (b9 >= 0) { f.data = { j: b9, tap: true }; return 'beast'; }
      return null;
    }
    if (D.phase === 'kohen') { if (D.view().tables === 0) { D.act('zerika'); A.snd('starPop'); return null; } return A.has('tn') ? 'tn2' : 'tn'; }
    if (D.phase === 'lift') return A.has('lift') ? 'lift2' : 'lift';
    return null;
  },
  move(f) { if (f.role === 'beast' && Math.hypot(f.x - f.x0, f.y - f.y0) > 14) f.data.tap = false; },
  up(f, A, D) {
    if (f.role === 'beast') {
      const j = f.data.j, Z = ZONES(A);
      if (f.data.tap) { if (D.lv >= 3 && (D.put[j] === 'chagiga' || D.put[j] === 'simcha')) { D.payFrom(j, D.pay[j] === 'maaser' ? 'chulin' : 'maaser'); A.snd('ui'); } return; }
      const tables = D.put.filter((w) => w === 'chagiga').length;
      const where = inRect(f, Z.altar) ? 'olah' : inRect(f, Z.table) ? (tables && D.put[j] !== 'chagiga' ? 'simcha' : 'chagiga') : 'home';
      D.place(j, where); A.snd('pop');
    }
    if ((f.role === 'tn' || f.role === 'tn2') && D.phase === 'kohen') { const other = A.has(f.role === 'tn' ? 'tn2' : 'tn'); const d = dirOf(f); if (other && d) { const r = D.act(d); A.snd(r === 'ok' || r === 'next' || r === 'lift' ? 'pop' : 'ui'); } }
  },
  frame(dt, A, D, S) { if (S.men9) S.men9(dt, D); if (D.phase === 'lift') { const a = A.has('lift'), b = A.has('lift2'); if (a && b) D.lift(clamp(((a.y0 - a.y) + (b.y0 - b.y)) / 2 / 160, 0, 1)); } },
  on: {
    bounce(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 84, { purse: 'הצרור נקרע: אין די מעות', noOlah: 'עולת ראייה: לפחות בהמה אחת למזבח', noChagiga: 'חגיגה: לפחות בהמה אחת לשולחן', emptyPlate: 'סבתא עם צלחת ריקה: חסר בשר לשמחה', maaser: 'ראייה וחגיגה באות מן החולין, לא מן המעשר' }[e.why] || '', '#FFC0A0'); },
    brow(e, A) { A.pop(A.W / 2, A.H - 54, 'הממונה מרים גבה: הצרור עדיין תפוח', '#FFE9C0'); },
    enter(e, A) { A.pop(A.W / 2, A.H - 84, 'בעל הקרבן סומך את ידיו. עכשיו אתם'); },
    ownerLeans(e, A) { A.pop(A.W / 2, A.H - 84, 'הכהן אינו סומך: הבעלים סומכים', '#FFC0A0'); },
    wave(e, A) { if (!e.ok) A.buzz(15); },
    familyOut(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'המשפחה יוצאת עם הבשר לשמחה'); try { X.sparks(RG.gate.x, FL + 2, RG.gate.z, 16); } catch (er) { /* */ } },
    liftTable(e, A) { A.pop(A.W / 2, A.H - 84, 'שני האגודלים: הגביהו את השולחן לעולי הרגל'); },
    chibah(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, '"ראו חיבתכם לפני המקום": הלחם חם כביום שסודר'); },
  },
  snapAt: ['familyOut'],
  teach(A, D, S) {
    const c = { x: A.W / 2, y: A.H * 0.62 };
    if (D.phase === 'choose') {
      const Z = ZONES(A), mid = (z) => ({ x: z.x + z.w / 2, y: z.y + z.h * 0.6 }), v = D.view(), F = D.fam(), can = (w) => D.put.findIndex((q, i) => { if (q !== 'home') return false; D.put[i] = w; const u = D.view(); D.put[i] = 'home'; return u.chulin >= 0; });
      if (v.chulin < 0) { let j = -1; D.put.forEach((w, i) => { if (w !== 'home' && (j < 0 || F.beasts[i] === 'par')) j = i; }); if (j >= 0) return [beastPos(A, D, j), beastHome(A, D, j)]; }   /* (a torn purse: one goes back) */
      const cheap = (w) => { const k = D.put.findIndex((q, i) => q === 'home' && F.beasts[i] === 'keves'); return k >= 0 && can(w) >= 0 ? k : can(w); };
      if (!v.olot) { const j = cheap('olah'); if (j >= 0) return [beastPos(A, D, j), mid(Z.altar)]; }
      if (!v.tables || v.empty > 0) { const j = v.empty > 4 && can('chagiga') >= 0 ? can('chagiga') : cheap('chagiga'); if (j >= 0) return [beastPos(A, D, j), mid(Z.table)]; }
      if (!v.olot || !v.tables || v.empty > 0) { const j = D.put.findIndex((w) => w !== 'home'); return j >= 0 ? [beastPos(A, D, j), beastHome(A, D, j)] : null; }
      return S.send ? [{ x: S.send.x - 30, y: S.send.y + 50 }, { x: S.send.x, y: S.send.y }] : null;
    }
    if (D.phase === 'kohen') { if (!D.view().tables) return [{ x: c.x, y: c.y + 50 }, c]; return [[{ x: c.x + 60, y: c.y }, { x: c.x - 60, y: c.y }], [{ x: c.x - 60, y: c.y }, { x: c.x + 60, y: c.y }], [{ x: c.x, y: c.y + 60 }, { x: c.x, y: c.y - 40 }], [{ x: c.x, y: c.y - 40 }, { x: c.x, y: c.y + 60 }]][D.kohen.length] || null; }
    return D.phase === 'lift' ? [{ x: A.W * 0.3, y: A.H * 0.75 }, { x: A.W * 0.3, y: A.H * 0.4 }] : null;
  },
  hint(D) { if (D.phase === 'choose') return `גררו בהמות: 🔥 למזבח או 🍽 לשולחן המשפחה.${D.lv >= 3 ? ' הקשה על בהמה בשולחן: מאיזה צרור' : ''} ואז "שלחו"`; if (D.phase === 'kohen') return D.view().tables ? 'שני אגודלים יחד, תחת ידי האב: מוליך ⟵, מביא ⟶, מעלה ⇡, מוריד ⇣' : 'הקישו: הזריקה'; if (D.phase === 'lift') return 'שני האגודלים יחד, למעלה'; return ''; },
  draw(A, D, S) {
    if ((D.phase === 'lift' || D.done) && A.g) { const a = A.has('lift'), b = A.has('lift2'), u = D.done ? 1 : a && b ? clamp(((a.y0 - a.y) + (b.y0 - b.y)) / 2 / 160, 0, 1) : 0; goldTable(A.g, A.W / 2, A.H - 14 - 60 * u, A.t); return; }
    if (D.phase === 'lift' || D.done) { A.rr(A.W / 2 - 160, A.H / 2 - 40, 320, 90, 16, '#C9A23A', '#FFE27A', 4); for (let i = 0; i < 6; i++) A.disc(A.W / 2 - 120 + i * 48, A.H / 2 - 50 - 8 * Math.sin(A.t * 3 + i), 8, 'rgba(250,250,250,.5)'); return; }
    const F = D.fam(), v = D.view(), Z = ZONES(A);
    if (OR) { altarPanel(A, Z.altar); homePanel(A, Z.table, F.eaters > 4 ? 2 : 1); } else { A.rr(Z.altar.x, Z.altar.y, Z.altar.w, Z.altar.h, 20, 'rgba(120,60,30,.45)', '#FF9A40', 3); A.rr(Z.table.x, Z.table.y, Z.table.w, Z.table.h, 20, 'rgba(90,70,40,.45)', '#E9C46A', 3); }
    A.text(OR ? 'המזבח' : '🔥 המזבח', Z.altar.x + Z.altar.w / 2, Z.altar.y + 24, { px: 18 });
    A.text(OR ? 'השולחן בירושלים' : '🍽 השולחן בירושלים', Z.table.x + Z.table.w / 2, Z.table.y + 24, { px: 16 });
    /* r1: while an animal is held over a place, what it would do shows before "שלחו": the purse it would tear glows red, the plates it
       would leave empty glow softly (the same look the family will have) */
    const fb = A.has('beast'), held = fb && !fb.data.tap ? fb.data.j : null; let pv = null;
    if (held != null) { const w = inRect(fb, Z.altar) ? 'olah' : inRect(fb, Z.table) ? (D.put.some((q, j) => q === 'chagiga' && j !== held) && D.put[held] !== 'chagiga' ? 'simcha' : 'chagiga') : null; if (w) { const was = D.put[held]; D.put[held] = w; pv = D.view(); D.put[held] = was; } }
    const torn = pv && (pv.chulin < 0 || pv.maaser < 0), hungry = pv ? pv.plates : null;
    /* the family at its table: each eater holds a plate; an empty one is held out, a full one is hugged and the eater sways happily */
    if (OR) {   // ── tzevet-10 ── (heads the size of a bean stood on a brown sheet, each with a white disc: the family sits behind its table)
      const rows = F.eaters > 4 ? 2 : 1;
      for (let j = 0; j < rows; j++) {
        const L = []; for (let e = j * 4; e < Math.min(F.eaters, j * 4 + 4); e++) L.push(e);
        for (const e of L) { const q = homeSeat(Z.table, rows, e, F.eaters), old = e === F.eaters - 1, kid = e > 1 && !old, full = e < v.plates; person(A, q.x, q.y, q.h * (kid ? 0.84 : 1) / 62, { robe: ['#B07A4A', '#6A8A5A', '#8A6AA0', '#C08A50'][e % 4], hat: false, kid, age: old ? 'old' : null, bob: full, act: full && e % 2 ? 'cheer' : undefined, ph: e }); }
        homeTable(A, Z.table, rows, j, F.eaters);
        for (const e of L) { const q = homeSeat(Z.table, rows, e, F.eaters); if (hungry != null && e >= hungry) A.disc(q.plate.x, q.plate.y, q.h * 0.2, 'rgba(255,230,140,.35)'); plate(A, q.plate.x, q.plate.y, q.h * 0.13, e < v.plates, e); }
      }
    } else for (let e = 0; e < F.eaters; e++) {
      const x = Z.table.x + 30 + (e % 4) * ((Z.table.w - 60) / 3), y = Z.table.y + 50 + Math.floor(e / 4) * 56, full = e < v.plates, old = e === F.eaters - 1, kid = e > 1 && !old;
      const willEmpty = hungry != null && e >= hungry;
      const py = full ? y + 36 : y + 30;   /* (the plate in front of the chest; an empty one held up and out) */
      person(A, x, y + 42, kid ? 0.6 : 0.75, { robe: ['#B07A4A', '#6A8A5A', '#8A6AA0', '#C08A50'][e % 4], hat: false, age: old ? 'old' : null, arms: { x, y: py + 2 }, bob: full, ph: e });
      if (willEmpty) A.disc(x, py, 20, 'rgba(255,230,140,.3)');
      A.disc(x, py, 11, full ? '#C8904A' : 'rgba(250,250,250,.95)', '#8A6A3A', 2); if (full) A.disc(x - 2, py - 3, 5, '#8A4A2A');
    }
    const ux = PH9(A) ? (D.lv >= 3 ? 52 : 76) : D.lv >= 3 ? A.W / 2 - 46 : A.W / 2, uy = PH9(A) ? 296 : 230;
    if (torn) A.disc(ux, uy, 50, 'rgba(255,90,60,.25)');
    purse(A, ux, uy, v.chulin, F.purse, { icon: '👝' }); if (D.lv >= 3) purse(A, ux + 92, uy, v.maaser, F.maaser, { icon: '🟢', fill: '#2E6A3A' });
    A.text(F.he, A.W / 2, PH9(A) ? 98 : 150, { px: 16 });
    F.beasts.forEach((b, j) => { const p = beastPos(A, D, j); const f = A.has('beast'); const drag = f && f.data.j === j && !f.data.tap; const q = drag ? f : p; A.text(b === 'par' ? '🐂' : '🐑', q.x, q.y, { px: OR ? (b === 'par' ? 74 : 50) : b === 'par' ? 40 : 30 }); if (D.lv >= 3 && (D.put[j] === 'chagiga' || D.put[j] === 'simcha')) A.disc(q.x + 18, q.y + 16, 7, D.pay[j] === 'maaser' ? '#3AA05A' : '#8A5A24'); });
    if (D.phase === 'choose') S.send = bigBtn(A, A.right().x, A.right().y + (PH9(A) ? 12 : -20), '🚪', 'שלחו');
    if (D.phase === 'kohen' && v.tables && !S.men9) { const n = D.kohen.length; A.text('🤲', A.W / 2 + [0, -40, 0, 0, 0][n] , A.H / 2 - [0, 0, 0, 40, 0][n], { px: 60 }); A.text('✋✋', A.W / 2, A.H / 2 + 50, { px: 30 }); }
    if (D.phase === 'kohen' && !v.tables) bazich(A, A.W / 2, A.H / 2, 26, { blood: true });
  },
});

/* ───────── ט לוח הרגל של המשפחה ───────── */
const stone = (A, D, d) => { const n = D.days.length, w = Math.min(150, (A.W - 80) / n - 10); const x0 = A.W / 2 - (n * (w + 10)) / 2; return { x: x0 + (n - 1 - d) * (w + 10), y: PH9(A) ? 104 : A.H * 0.3, w, h: PH9(A) ? 160 : 180 }; };
const trayPos = (A, D, id) => { const i = D.tiles.findIndex((t) => t.id === id), n = D.tiles.length, st = PH9(A) ? Math.min(148, (A.W - 130) / Math.max(1, n - 1)) : 120; if (PH9(A)) return { x: A.W / 2 + ((n - 1) * st) / 2 - i * st, y: A.H - 46 };   /* (each tile keeps its place: they jumped after every move) */ return { x: A.W / 2 - (n - 1) * (PH9(A) ? 74 : 60) + i * (PH9(A) ? 148 : 120), y: A.H - (PH9(A) ? 46 : 90) }; };
/** the hand never leads into a mistake: a full plan is searched that keeps what is already placed; when there is none, a tile goes back */
function nextMove(D) {
  const key = D.tiles.map((t) => t.day).join(); if (D.nm9 && D.nm9.key === key) return D.nm9.m;
  const n = D.tiles.length, L = D.days.length, plan = (a0) => {
    const a = a0.slice(), free = []; for (let i = 0; i < n; i++) if (a[i] == null) free.push(i);
    const ok = () => { const c = D.days.map(() => false); a.forEach((d, i) => { for (let q = 0; q < TILE[D.tiles[i].k].len; q++) if (d + q < L) c[d + q] = true; }); return c.every(Boolean); };
    const rec = (j) => { if (j === free.length) return ok(); const i = free[j]; for (let d = 0; d < L; d++) { if (D.days[d] === 'shabbat' || a0.some((q, z) => q === d && TILE[D.tiles[z].k].order > TILE[D.tiles[i].k].order)) continue; a[i] = d; if (rec(j + 1)) return true; } a[i] = null; return false; };
    return rec(0) ? a : null;
  };
  const cur = D.tiles.map((t) => t.day), full = plan(cur); let m = null;
  if (full) { const f = D.tiles.filter((t) => t.day == null).sort((a, b) => TILE[a.k].order - TILE[b.k].order)[0]; if (f) m = { id: f.id, d: full[f.id] }; }
  else for (let i = 0; i < n && !m; i++) if (cur[i] != null) { const c = cur.slice(); c[i] = null; if (plan(c)) m = { id: i, back: true }; }
  D.nm9 = { key, m }; return m;
}
const DAY_HE = { yt: 'יום טוב', ch: 'חול המועד', shabbat: 'שבת' };
const TILE_IC = { reiyah: '🔥', chagiga: '🍖', simcha: '🍖', todah: '🍞', kinim: '🕊' };
export const REGLUACH_ACT = stationAct({
  k: 'regluach', walk: 'לוח הרגל של המשפחה',
  stand: { x: RG.table.x, z: RG.table.z }, quiet: false,
  model: (lv, n) => makeRegLuach({ lv, n }),
  place: () => ({ x: RG.table.x, y: FL + 2, z: RG.table.z }),
  cam: () => RG.cam,
  build() {},
  claim(f, A, D) {
    if (D.phase !== 'plan') return null;
    for (const t of D.tiles) { if (t.day == null) { const p = trayPos(A, D, t.id); if (Math.abs(f.x - p.x) < 55 && Math.abs(f.y - p.y) < 40) { f.data = { id: t.id }; return 'tile'; } } }
    for (let d = 0; d < D.days.length; d++) { const r = stone(A, D, d); if (inRect(f, r)) { const sl = D.slot(d); if (sl.length) { const t = sl[sl.length - 1]; D.drop(t.id, null); f.data = { id: t.id }; A.snd('ui'); return 'tile'; } } }
    return null;
  },
  up(f, A, D) { if (f.role !== 'tile') return; for (let d = 0; d < D.days.length; d++) if (inRect(f, stone(A, D, d))) { const r = D.drop(f.data.id, d); A.snd(r === 'ok' || r === 'done' ? 'pop' : r === 'hungry' ? 'ui' : 'thud'); if (r === 'shabbat') A.buzz(20); return; } },
  frame(dt, A, D, S) { const f = A.has('tile'); if (!f) return; for (let d = 0; d < D.days.length; d++) if (inRect(f, stone(A, D, d))) { const pv = D.preview(f.data.id, d); if (pv === 'open' && Math.floor(A.t * 4) % 4 === 0) A.buzz(3); if (pv === 'covered' && S.pv !== d) A.buzz([2, 40, 2]); S.pv = pv === 'covered' ? d : null; } },
  on: {
    slide(e, A) { A.pop(A.W / 2, A.H - 84, 'האבן חלקה וקרירה: לא בשבת. חוגג את כל הרגל', '#FFE9C0'); },
    order(e, A) { A.pop(A.W / 2, A.H - 84, 'באותו יום: חטאת, עולה, שלמים — מלמעלה למטה', '#FFC0A0'); },
    hungry(e, A) { A.pop(A.W / 2, A.H - 84, 'יש יום בלי בשר שמחה: הזיזו אריח', '#FFE9C0'); },
    feast(e, A) { A.snd('fanfare'); },
  },
  snapAt: ['set'],
  teach(A, D) {
    const m = nextMove(D); if (!m) return null; const mid = (d) => { const r = stone(A, D, d); return { x: r.x + r.w / 2, y: r.y + r.h * 0.45 }; }; return m.back ? [mid(D.tiles[m.id].day), trayPos(A, D, m.id)] : [trayPos(A, D, m.id), mid(m.d)];
  },
  hint(D) { return `גררו כל קרבן אל יום. בשר השלמים מספיק ליומיים${D.tiles.some((t) => t.k === 'todah') ? ', ושל תודה ליום אחד' : ''}${D.days.includes('shabbat') ? '. בשבת לא מקריבים' : ''}`; },
  draw(A, D) {
    const cov = D.covered(), f = A.has('tile');
    D.days.forEach((dk, d) => {
      const r = stone(A, D, d), over = f && inRect(f, r), pv = over ? D.preview(f.data.id, d) : null, sh = dk === 'shabbat';
      const lift = pv === 'open' ? 14 : pv === 'covered' ? -6 : 0;   /* r1: a free day rises warm and gold; a day that already has meat sinks, dim, its laid table big */
      if (pv === 'open') A.rr(r.x - 6, r.y - lift - 6, r.w + 12, r.h + 12, 20, 'rgba(255,214,90,.3)');
      A.rr(r.x, r.y - lift, r.w, r.h, 16, sh ? 'rgba(170,190,215,.95)' : pv === 'open' ? 'rgba(240,200,110,.98)' : pv === 'covered' ? 'rgba(120,100,82,.95)' : 'rgba(200,180,150,.92)', sh ? '#E6F0FF' : pv === 'covered' ? '#4A3A2A' : '#8A6A3A', pv === 'open' ? 6 : 3);
      A.text(DAY_HE[dk], r.x + r.w / 2, r.y - lift + 18, { px: 13 });
      if (cov[d]) A.text('🍽', r.x + r.w / 2, r.y - lift + r.h - (pv === 'covered' ? 46 : 22), { px: pv === 'covered' ? 46 : 22 });
      if (D.done) A.text('👨‍👩‍👧', r.x + r.w / 2, r.y - 26, { px: 20 });
      D.slot(d).forEach((t, k) => { A.rr(r.x + 8, r.y - lift + 34 + k * 40, r.w - 16, 34, 10, 'rgba(60,40,20,.92)', '#E9C46A', 2); A.text(`${TILE_IC[t.k]} ${TILE[t.k].he}`, r.x + r.w / 2, r.y - lift + 51 + k * 40, { px: 12 }); });
    });
    for (const t of D.tiles) if (t.day == null) { const drag = f && f.data.id === t.id; const p = drag ? f : trayPos(A, D, t.id); const len = TILE[t.k].len; A.rr(p.x - 50 - (len > 1 ? 20 : 0), p.y - 26, 100 + (len > 1 ? 40 : 0), 52, 12, 'rgba(60,40,20,.95)', '#E9C46A', 3); A.text(`${TILE_IC[t.k]} ${TILE[t.k].he}`, p.x, p.y, { px: 13 }); }
  },
});
export { BEAST };
