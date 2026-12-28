/* ── build 162 ── h162/act-shabbat.js — Shabbat's four in the world (rules: m-shabbat.js). The wave's act skeleton (kit162 → kit160)
 * with its own props, camera and two thumbs. Rule 67 of wave 4, kept: the material itself is the interface — no meters, no grids, no
 * timing bars, no arrows.
 *  · ד שש התקיעות: at the SW corner over the city. RIGHT thumb slides UP to build the blast, stays, comes down to end; the RING of
 *    sound rides over the roofs (thin → thick → round → closes). LEFT drags sideways to aim (fields / market / houses). C: the flags and
 *    the smoke lean with the wind before the blast. The teruah: nine short taps.
 *  · ב לחם הפנים: the table from above. LEFT pulls the old bread south, RIGHT pushes the new one in after it; a gap = gold showing.
 *    B: the tower leans with the two hands' difference and the reeds slide. C: grab a row wide (on the loaves), a bazich fine (on the cup).
 *  · ג מוסף שבת: two lanes, left and right of the screen; each lane's kohen lifts his vessel as his phrase closes, the side buzzes once:
 *    TAP that side. C: the four tiles of the day's order, then the two bazichin burn.
 *  · ה חלוקת הלחם: the gold table, the two groups north and south; take two loaves (tap the table), carry them (drag: fast or sharp =
 *    the top loaf slides; the other thumb on top steadies), let go in the hands of a group. Then the keys and the blessing. */
import { PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { makeTekiot, makePanim, makeMusafs, makeChaluka, AIMS, ORDER_DAY } from './m-shabbat.js';
import { phrase, chant, person, hands as reachOut } from './voice162.js';
import { guide, lost, stationAct, S6, FL, kohenMesh, bigBtn, hitBtn, inRect, loaf, bazich, clamp, feed162 } from './kit162.js';
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-9 ──
import { panim3, chaluka3 } from '../olam/tnu-lechem.js';   // ── tzevet-9 ──
import { GOVA1 } from '../dmuyot/gova.js'; import { musafsMen, MUSCAM } from './yad162.js';   // ── bamai-3 ──
import { nagan, ish } from '../olam/leviim/nagan.js';   // ── leviim ──
import { PEREK_NAME } from './cal162.js';

const TQ = S6.tekiot, PN = S6.panim, MS = S6.musafs, CHL = S6.chaluka, HF = S6.hfloor;

/* ───────── ד שש התקיעות ───────── */
const ZONE = { fields: { x: 0.18, y: 0.36, icon: '🌾', he: 'השדות' }, market: { x: 0.56, y: 0.6, icon: '🏪', he: 'השוק' }, houses: { x: 0.82, y: 0.6, icon: '🏠', he: 'הבתים' } };
// ── tzevet-9 ── the blower stands ON the corner's walk (the old point hung a little outside the wall, in the air), a silver trumpet at his mouth
const TK7 = { x: -291, y: 34, z: 398.4 };
/** how high above his feet this man's mouth is now (the head bone's foot is about 0.17 under the lips); null until his body has loaded */
export function mouthY(A, k) {
  const u = k.userData; if (!u.head7) k.traverse((o) => { if (!u.head7 && o.isBone && /Head$/.test(o.name)) u.head7 = o; }); if (!u.head7) return null;
  const y = u.head7.getWorldPosition(new A.T.Vector3()).y + 0.17 - k.position.y; return y > 1.5 && y < 3.4 ? y : null;
}
export function trumpet7(A, k) {
  const T = A.T, m = new T.MeshStandardMaterial({ color: '#DDE3EA', metalness: 0.85, roughness: 0.28, side: T.DoubleSide }), g = new T.Mesh(new T.LatheGeometry([[0.035, 0], [0.05, 0.02], [0.03, 0.06], [0.035, 1.2], [0.06, 1.5], [0.13, 1.68], [0.24, 1.8]].map((p) => new T.Vector2(...p)), 24), m);
  g.castShadow = true; A.G.add(g); const y = k.rotation.y, d = new T.Vector3(Math.sin(y) * 0.985, 0.17, Math.cos(y) * 0.985), o = new T.Vector3(k.position.x + Math.sin(y) * 0.42, k.position.y + 2.55, k.position.z + Math.cos(y) * 0.42);
  g.position.copy(o); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); k.userData.own7 = true; k.userData.dmutAct = null; const at = (s) => ({ x: o.x + d.x * s, y: o.y + d.y * s - 0.04, z: o.z + d.z * s }), H = { R: new T.Vector3().copy(at(0.3)), L: new T.Vector3().copy(at(0.75)) }; k.userData.dmutReach = () => { const y = mouthY(A, k); if (y != null) { const e = k.position.y + y - o.y; o.y += e; g.position.y += e; H.R.y += e; H.L.y += e; } return H; };
}
/** is the sound aimed away from the part of the city it is meant for */
const offT = (D) => { const t = D.target(); return t != null && Math.abs(D.aim - t) > 0.15; };
export const TEKIOT_ACT = stationAct({
  k: 'tekiot', walk: 'בית התקיעה · פינת הר הבית',
  stand: { x: TQ.x + 2, z: TQ.z - 2 }, quiet: false,
  model: (lv, n) => makeTekiot({ lv, n }),
  place: () => ({ x: TQ.x, y: TQ.y + 2, z: TQ.z }),
  cam: () => GOVA1 && TNUOT ? { eye: [TK7.x - 4.1, TK7.y + 3.3, TK7.z - 4.4], aim: [TK7.x - 0.9, TK7.y + 2.95, TK7.z + 0.4] } : TNUOT ? { eye: [TK7.x + 8.5, TK7.y + 6.6, TK7.z - 4], aim: [TK7.x + 8.5 - 95, TK7.y + 6.6 - 30, TK7.z - 4 + 72] } : TQ.cam,   // ── tzevet-9 ── (over his shoulder: nobody was seen blowing)
  build(A, D, S) { if (GOVA1 && TNUOT) { S.k = ish(A, 'kohen-shura', TK7.x, TK7.y, TK7.z, -0.95); S.q9 = nagan(S.k, 'chatzotzra', { seed: 4 }); S.ring = []; S.done = []; return; }   // ── leviim ──
    S.k = kohenMesh(A); S.k.position.set(TQ.x, TQ.y, TQ.z); S.k.rotation.y = TNUOT ? -0.95 : 0.8; if (TNUOT) { S.k.position.set(TK7.x, TK7.y, TK7.z); trumpet7(A, S.k); } S.ring = []; S.done = []; },
  claim(f, A, D, S) {
    const b = D.blast(); if (!b) return null;
    if (f.x < A.W * 0.45) { f.data = { a0: D.aim }; return 'aim'; }
    if (b.k === 'teruah') { D.tap(A.t); S.tap9 = A.t; A.snd('pop'); A.buzz(10); return null; }
    S.tOn = 0; return 'blow';
  },
  move(f, A, D) { if (f.role === 'aim') D.setAim(f.data.a0 + (f.x - f.x0) / (A.W * 0.35)); },
  frame(dt, A, D, S) { const f = A.has('blow'); if (S.q9) { const b = D.blast(), q = S.q9; q.short = !!b && b.k === 'teruah'; q.on = q.short ? A.t - (S.tap9 || -9) < 0.16 : !!f; q.soon = !!b && !q.on; q.ready = !!b; }   // ── leviim ──
    if (f) { const s = clamp((f.y0 - f.y) / 170, 0, 1); D.blow(s, dt); if (Math.floor(A.t * 6) % 2 && D.ring > 0) A.buzz(4); } S.w = (S.w || 0) + dt; },
  up(f, A, D) { if (f.role === 'blow') { const r = D.lift(); if (r === 'short') A.snd('thud'); } },
  on: {
    reach(e, A, D, S, X) { A.snd(e.cracked || e.torn ? 'crack' : 'fanfare'); S.done.push(e.to || 'all'); const z = ZONE[e.to]; A.pop(A.W / 2, A.H - 96, z ? ({ fields: 'העובדים בשדות פונים הביתה', market: 'התריסים בשוק נסגרים, חנות אחר חנות', houses: 'חלון אחרי חלון: נר דולק' })[e.to] : 'התקיעה עברה על פני כל העיר'); try { X.sparks(TQ.x, TQ.y + 3, TQ.z, 14); } catch (er) { /* */ } },
    short(e, A) { A.pop(A.W / 2, A.H - 96, 'הטבעת נשברה מעל הגגות: עוד נשיפה, ארוכה', '#FFC0A0'); },
    off(e, A) { A.pop(A.W / 2, A.H - 96, 'הקול הלך לצד אחר של העיר: כוונו שוב', '#FFC0A0'); },
    fish(e, A) { A.snd('chime'); A.pop(A.W / 2, A.H - 96, 'כדי לצלות דג קטן... ריח דג צלוי עולה מן הבתים'); },
    teruah(e, A) { A.snd(e.even ? 'starPop' : 'pop'); },
  },
  snapAt: ['reach'],
  hint(D) { const b = D.blast(); if (!b) return ''; if (b.k === 'teruah') return 'תרועה: תשע הקשות קצרות, בקצב אחד'; if (b.to && D.lv === 1 && !D.ring) return offT(D) ? `שמאל: גררו את העיגול אל ${ZONE[b.to].he}` : 'ימין: החליקו למעלה לאט, והחזיקו'; return `${b.to ? `כוונו בשמאל אל ${ZONE[b.to].he}. ` : ''}ימין: החליקו למעלה לאט, החזיקו, והורידו לסיום`; },
  draw(A, D, S) {
    const b = D.blast(); const hy = A.H * 0.36;
    if (D.wind) { for (let i = 0; i < 3; i++) { const x = A.W * (0.25 + i * 0.25); A.seg({ x, y: hy - 70 }, { x, y: hy - 30 }, '#5A3A1A', 3); A.rr(x + (D.wind > 0 ? 0 : -34), hy - 70, 34, 16, 3, i % 2 ? '#D02A2A' : '#3A7BD5'); A.disc(x + D.wind * 140, hy - 90 - i * 6, 8, 'rgba(200,200,200,.5)'); } }
    for (const [k, z] of Object.entries(ZONE)) { const lit = S.done.includes(k) || S.done.includes('all'), zy = A.H * z.y;
      /* (bodkim 17: the candles were dots in the sky and the shutter a bar over the trumpet: the city's own windows light up, all over the roofs; the stall is gone when it is shut) */
      if (!(lit && k === 'market')) { A.text(z.icon, A.W * z.x, zy, { px: 34 }); A.text(z.he, A.W * z.x, zy + 26, { px: 13 }); }
      if (lit && k === 'houses') { S.lit9 = S.lit9 || A.t; const n9 = Math.min(90, (A.t - S.lit9) * 40); for (let i = 0; i < n9; i++) { const u = (i * 0.7549 + 0.4) % 1, v = (i * 0.5698 + 0.13) % 1, x = A.W * (0.5 + 0.49 * u), y = A.H * (0.57 + 0.37 * v), q = 2.4 + 2.8 * v; A.disc(x, y, q * 4, 'rgba(255,190,80,.3)'); A.g.fillStyle = '#FFD978'; A.g.fillRect(x - q * 0.6, y - q, q * 1.2, q * 2); } }
      if (lit && k === 'fields') A.text('🚶🚶', A.W * z.x + 34, zy + 8, { px: 16 }); }
    // the ring of sound: from the horn (bottom right) toward where the left thumb aims; thin → thick → round
    const ax = A.W * (0.5 + 0.5 * (D.aim + D.wind) + 0.06 * Math.max(0, 1 - Math.abs(D.aim + D.wind) / 0.6)), r = D.ring, hx = A.W * (GOVA1 && TNUOT ? 0.55 : 0.72), hy2 = GOVA1 && TNUOT ? A.H * 0.31 : A.H - 120, ty = b && b.to ? A.H * ZONE[b.to].y + 6 : A.H * 0.6;
    if (b && b.k === 'long' && (A.has('blow') || r > 0)) { const x = hx + (ax - hx) * r, y = hy2 + (ty - hy2) * r, cracked = D.peakEarly > 0.55; A.disc(x, y, 18 + 60 * r, null, cracked ? 'rgba(255,200,160,.8)' : 'rgba(255,240,200,.9)', 2 + 10 * r * (cracked ? 0.5 : 1)); if (cracked) A.seg({ x: x - 20, y: y - 30 }, { x: x + 8, y: y + 10 }, 'rgba(255,190,150,.9)', 2); }
    if (b && lost(A, D)) { if (b.k === 'teruah') { if (!A.F.size) A.hand(A.W * 0.72, A.H - 60 + 10 * Math.sin(A.t * 9)); } else if (offT(D)) { const s = Math.sign(D.target() - D.aim); guide(A, { x: A.W * 0.25 - s * 60, y: A.H - 60 }, { x: A.W * 0.25 + s * 60, y: A.H - 60 }); } else guide(A, { x: A.W * 0.78, y: A.H - 40 }, { x: A.W * 0.78, y: A.H - 170 }); }
    if (!(GOVA1 && TNUOT)) A.text('📯', hx, hy2, { px: 40 });   /* (his own silver trumpet sounds) */
    A.disc(ax, ty, 24, null, 'rgba(255,230,140,.8)', 3);
    if (b && b.k === 'teruah') for (let i = 0; i < 9; i++) A.disc(A.W / 2 - 120 + i * 30, A.H - 60, 8, i < D.taps.length ? '#FFD24A' : 'rgba(255,240,200,.25)');
  },
});

/* ───────── ב לחם הפנים ───────── */
const tbl = (A) => { const w = Math.min(A.W - 160, 620), h = 150; return { x: A.W / 2 - w / 2, y: A.H / 2 - h / 2 + 10, w, h }; };
export const PANIM_ACT = stationAct({
  k: 'panim', walk: 'השולחן בהיכל · חילוף לחם הפנים',
  stand: { x: PN.north.x + 1.5, z: PN.north.z - 1 }, quiet: { x0: -130, x1: -85, z0: -12, z1: 12 }, fire: 0.05,
  model: (lv, n) => makePanim({ lv, n }),
  place: () => ({ x: PN.table.x, y: PN.table.y + 0.6, z: PN.table.z }),
  cam: () => (TNUOT ? PN.near : PN.cam),
  dispose(A, D, S) { if (S.p3) S.p3.dispose(); },
  build(A, D, S) { S.p0 = 0; S.q0 = 0; if (TNUOT) S.p3 = panim3(A, D, S, PN, HF, kohenMesh); },   // (the camera is over the table: the two kohanim are the child's two hands)
  claim(f, A, D, S) {
    const T = tbl(A), it = D.item();
    if (f.x < A.W / 2) { S.p0 = D.p; return 'pull'; }
    if (it && it.grip) { const onCup = f.y > T.y + T.h + 4, want = it.grip === 'fine'; D.setGrip(onCup ? 'fine' : 'wide'); if (onCup !== want) { A.buzz(25); A.pop(A.W / 2, A.H - 84, want ? 'עכשיו בזיך: נגיעה קטנה ומדויקת בכוס' : 'עכשיו סדר: אגודל שטוח על הלחמים', '#FFC0A0'); } }
    S.q0 = D.q; return 'push';
  },
  frame(dt, A, D, S) {
    if (S.p3) S.p3.frame(dt);
    const l = A.has('pull'), r = A.has('push'), span = A.W * 0.42, it = D.item(); if (!it) return;
    const fine = it.grip === 'fine';
    const p = l ? clamp(S.p0 + (l.x0 - l.x) / span * (fine ? 1.4 : 1), 0, 1) : D.p, q = r ? clamp(S.q0 + (r.x0 - r.x) / span * (fine ? 1.4 : 1), 0, 1) : D.q;
    if (l || r) D.move(p, q, dt);
  },
  on: {
    shine(e, A) { A.snd('ui'); A.buzz(6); },
    break(e, A) { A.snd('thud'); A.buzz(30); A.pop(A.W / 2, A.H - 84, 'טפח שלם של זהב חשוף: הלחם החליק מעט אחורה. סוגרים', '#FFC0A0'); },
    reeds(e, A) { A.snd('crack'); A.pop(A.W / 2, A.H - 84, 'המגדל נוטה, הקנים זזים: אותו קצב בשתי הידיים'); },
    swapped(e, A, D, S, X) { A.snd('starPop'); A.buzz([15, 20]); try { X.sparks(PN.table.x, PN.table.y + 0.5, PN.table.z, 14); } catch (er) { /* */ } if (e.steam) A.pop(A.W / 2, A.H - 84, 'הלחם הישן יוצא חם ומהביל, כביום שסודר'); },
    grip(e, A) { A.buzz(10); },
  },
  snapAt: ['swapped'],
  hint(D) { const it = D.item(); if (!it) return ''; return D.lv === 1 ? 'שמאל מושך את הישן דרומה, ימין דוחף את החדש אחריו: שלא ייראה זהב' : D.lv === 2 ? 'שתי הידיים באותו קצב: המגדל זקוף, הקנים במקומם' : it.grip === 'fine' ? 'בזיך: נגיעה קטנה ומדויקת (ימין על הכוס)' : 'סדר: אגודל שטוח על הלחמים, גרירה איטית'; },
  law: 'אלו מושכין ואלו מניחין, וטפחו של זה כנגד טפחו של זה (מנחות יא, ז)', lawFor: 8,
  draw(A, D, S) {
    const T = tbl(A), it = D.item(); if (!it) return;
    if (lost(A, D) && !A.F.size) { const u = Math.min(1, (A.t % 3) / 2), e9 = u * u * (3 - 2 * u); A.hand(A.W * 0.36 - 130 * e9, A.H - 60); A.hand(A.W * 0.9 - 130 * e9, A.H - 60); }   /* (bodkim 18: both thumbs go together) */
    if (S.p3) { const g3 = D.gap(); if (g3 > 0.02) { const q = A.scr(PN.table.x, HF + 1.55, PN.table.z + D.p * 1.04 - g3 * 0.52 - 0.5); A.disc(q.x, q.y, 26 + 90 * g3, `rgba(255,226,120,${0.18 + 0.12 * Math.sin(A.t * 10)})`); } if (D.lv === 3) { A.rr(A.W / 2 - 60, T.y + T.h + 12, 120, 54, 16, 'rgba(40,30,20,.6)', it.grip === 'fine' ? '#FFD24A' : 'rgba(255,240,200,.3)', 3); bazich(A, A.W / 2, T.y + T.h + 38, 16); } const l3 = A.has('pull'), r3 = A.has('push'); if (l3) A.disc(l3.x, l3.y, 22, 'rgba(255,230,140,.35)'); if (r3) A.disc(r3.x, r3.y, D.grip === 'fine' ? 12 : 30, 'rgba(255,230,140,.35)'); return; }   // ── tzevet-9 ──
    A.rr(T.x, T.y, T.w, T.h, 18, '#C9A23A', '#FFE27A', 4);
    const gap = D.gap(); if (gap > 0.005) A.rr(T.x + T.w * (1 - D.p), T.y + 10, T.w * gap, T.h - 20, 8, `rgba(255,236,140,${0.6 + 0.4 * Math.sin(A.t * 10)})`);
    const lean = D.lean || 0, oldX = T.x + T.w / 2 - D.p * T.w, newX = T.x + T.w / 2 + T.w - D.q * T.w;   // (the old leaves south as the new comes in: the gap is the gold between them)
    if (it.k === 'bazich') { bazich(A, oldX, T.y + T.h / 2, 22); bazich(A, newX, T.y + T.h / 2, 22); }
    else {
      const n = it.k === 'block' ? 1 : 6;
      for (let i = 0; i < n; i++) { const dy = (i - (n - 1) / 2) * 16, sx = lean * i * 6; loaf(A, oldX + sx, T.y + T.h / 2 + dy, T.w * 0.95, n === 1 ? 90 : 18, { steam: true, fill: '#C8904A' }); loaf(A, newX - sx, T.y + T.h / 2 + dy, T.w * 0.95, n === 1 ? 90 : 18); if (n > 1 && i < n - 1) { A.seg({ x: oldX - T.w * 0.4 + sx, y: T.y + T.h / 2 + dy + 8 }, { x: oldX + T.w * 0.4 + sx, y: T.y + T.h / 2 + dy + 8 }, '#7A5A2A', 2); A.seg({ x: newX - T.w * 0.4 - sx, y: T.y + T.h / 2 + dy + 8 }, { x: newX + T.w * 0.4 - sx, y: T.y + T.h / 2 + dy + 8 }, '#7A5A2A', 2); } }
    }
    A.text('⇠ דרום', T.x - 40, T.y + T.h / 2, { px: 14 }); A.text('צפון ⇢', T.x + T.w + 44, T.y + T.h / 2, { px: 14 });
    if (D.lv === 3) { A.rr(A.W / 2 - 60, T.y + T.h + 12, 120, 54, 16, 'rgba(40,30,20,.6)', it.grip === 'fine' ? '#FFD24A' : 'rgba(255,240,200,.3)', 3); bazich(A, A.W / 2, T.y + T.h + 38, 16); }
    const l = A.has('pull'), r = A.has('push'); if (l) A.disc(l.x, l.y, 22, 'rgba(255,230,140,.35)'); if (r) A.disc(r.x, r.y, D.grip === 'fine' ? 12 : 30, 'rgba(255,230,140,.35)');
  },
});

/* ───────── ג מוסף שבת והשיר ───────── */
export const MUSAFS_ACT = stationAct({
  k: 'musafs', walk: 'העזרה · מוסף שבת',
  stand: { x: MS.ne.x, z: MS.ne.z }, quiet: GOVA1 ? { x0: -64, x1: -26, z0: 8, z1: 52 } : { x0: -50, x1: -20, z0: -36, z1: 34 },
  model: (lv, n, X) => makeMusafs({ lv, n, perek: feed162(X).perek }),
  place: () => ({ x: MS.top.x, y: S6.top + 1, z: MS.top.z }),
  cam: () => (GOVA1 ? MUSCAM : MS.cam),
  build(A, D, S) { S.ka = kohenMesh(A); S.ka.position.set(MS.laneA.x, FL, MS.laneA.z); S.kb = kohenMesh(A); S.kb.position.set(MS.laneB.x, FL, MS.laneB.z); if (PB) S.kb.rotation.y = Math.PI; S.ph = -1; S.lv = [0, 0]; if (GOVA1) S.men9 = musafsMen(A, S); },
  claim(f, A, D, S) {
    if (D.phase === 'lanes') { const i = (f.x < A.W / 2) === !S.men9 ? 0 : 1; const r = D.tap(i); if (r === 'early') A.buzz(8); return null; }
    if (D.phase === 'order') { const T = tiles(A); for (let i = 0; i < T.length; i++) if (inRect(f, T[i].r) && !D.order.includes(T[i].k)) { const r = D.put(T[i].k); A.snd(r === 'ok' ? 'pop' : 'thud'); if (r === 'wrong') A.buzz(30); return null; } }
    if (D.phase === 'bazich' && hitBtn(f, S.bz)) { D.burn(); A.snd('chime'); }
    return null;
  },
  frame(dt, A, D, S, X) {
    if (S.men9) { S.men9(dt, D, X); globalThis.__FREE10 = { t: performance.now(), box: [-64, 8, -26, 52] }; }   // (the ramp's foot is the two carriers' alone)
    if (D.phase !== 'lanes') return;
    D.time(dt);
    const ph = Math.floor(D.t / 3.2); if (ph !== S.ph) { S.ph = ph; if (ph > 0) phrase(X, ph, D.voices); }   /* r1: the phrase closes with the song's own motif, not a chime */
    for (const i of [0, 1]) { const s = D.soon(i); if (s > 0.75 && S.lv[i] === 0 && !D.lanes[i].auto) { S.lv[i] = 1; A.buzz(i ? [6, 30, 6] : 12); } if (D.lanes[i].done) S.lv[i] = 2; }
    if (S.men9) return;
    if (PB) { if (S.kb) S.kb.position.z = MS.laneB.z - (MS.laneB.z - 12.6) * D.prog(1); if (S.ka) S.ka.position.z = MS.laneA.z + (-21 - MS.laneA.z) * D.prog(0); return; }   // ── tzevet-5 ── (to the altar's foot and up the ramp, not into the stone; feet() gives the height)
    if (S.kb) S.kb.position.z = MS.laneB.z - (MS.laneB.z - MS.top.z) * D.prog(1) * 0.6;
    if (S.ka) S.ka.position.z = MS.laneA.z + (MS.top.z - MS.laneA.z) * D.prog(0) * 0.6;
  },
  on: {
    peak(e, A) { A.snd('pop'); },
    voice(e, A, D, S, X) { chant(X, 4, D.voices); A.pop((e.i === 1) !== GOVA1 ? A.W * 0.75 : A.W * 0.25, 164, 'קול נוסף מצטרף למקהלה'); try { X.sparks(MS.duchan.x, FL + 3, MS.duchan.z, 10); } catch (er) { /* */ } },
    late(e, A) { A.pop((e.i === 1) !== GOVA1 ? A.W * 0.75 : A.W * 0.25, 164, 'השיר ממשיך', '#FFE9C0'); },
    early(e, A) { A.snd('ui'); A.pop((e.i === 1) !== GOVA1 ? A.W * 0.75 : A.W * 0.25, 164, 'עוד רגע: כשהכלי למעלה', '#FFE9C0'); },
    helper(e, A) { A.pop(A.W * (GOVA1 ? 0.25 : 0.75), 164, 'עוזר ההר מעלה את האברים'); },
    order(e, A) { A.snd('ui'); },
    bazichim(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'שני הבזיכים שהוצאתם מן השולחן: למערכה'); },
    smoke(e, A, D, S, X) { try { X.sparks(MS.top.x, S6.top + 1, MS.top.z, 20); } catch (er) { /* */ } },
  },
  snapAt: ['voice', 'tile'],
  hint(D) { return D.phase === 'lanes' ? (D.lv === 1 ? 'כשהכהן מרים את הכלי בסוף המשפט: הקישו בצד שלו' : 'שני נתיבים: מי מרים את הכלי? הקישו בצד שלו, על המשפט') : D.phase === 'order' ? 'סדר היום על הלוח: מה קודם למה?' : D.phase === 'bazich' ? 'הקטירו את שני הבזיכים' : ''; },
  draw(A, D, S, X) {
    const perek = PEREK_NAME[D.perek] || PEREK_NAME[0];
    A.rr(A.W / 2 - 130, A.H - 38, 260, 30, 15, 'rgba(60,40,90,.8)', '#C9B6FF', 2); A.text(`🎶 שירת הלויים: ${perek}`, A.W / 2, A.H - 23, { px: 14 });
    for (let v = 0; v < D.voices; v++) A.text('♪', A.W / 2 - (D.voices - 1) * 9 + v * 18, A.H - 52 + 4 * Math.sin(A.t * 5 + v), { px: 16, c: '#E0D4FF' });
    if (D.phase === 'lanes' && S.men9) { for (const i of [0, 1]) if (D.waiting(i)) { const x = i ? A.W * 0.2 : A.W * 0.8, r = 44 + 5 * Math.sin(A.t * 9); A.disc(x, A.H * 0.62, r, 'rgba(255,210,74,.18)', '#FFD24A', 5); if (lost(A, D)) guide(A, { x: x - 30, y: A.H * 0.62 + 44 }, { x, y: A.H * 0.62 }); } return; }   /* ── bamai-3 ── (the men themselves are the sign; a ring only where the thumb goes) */
    if (D.phase === 'lanes') for (const i of [0, 1]) {
      const L = D.lanes[i], x = i ? A.W * 0.75 : A.W * 0.25, y = A.H / 2 + 40, s = D.soon(i);
      A.rr(x - 120, y - 90, 240, 180, 22, 'rgba(25,18,40,.45)', D.waiting(i) ? '#FFD24A' : 'rgba(255,240,200,.25)', D.waiting(i) ? 5 : 2);
      const up = L.done ? 0 : clamp(1 - (L.at - D.t) / 4.8, 0, 1), vy = y + 36 - 92 * up;   /* r1: the lift begins half a phrase earlier, so the eye sees the peak coming without sound */
      person(A, x, y + 80, 1.7, { arms: { x, y: vy + 14 }, ph: i });
      if (L.k === 'dam') bazich(A, x, vy, 18, { blood: true }); else A.text('🦴', x, vy, { px: 26 + 10 * up });
      A.text(L.done ? '✓' : L.auto ? 'עוזר ההר' : '', x, y + 50, { px: L.done ? 28 : 14, c: '#CFF0C0' });
    }
    if (D.phase === 'order') for (const T of tiles(A)) { const k = D.order.indexOf(T.k); A.rr(T.r.x, T.r.y, T.r.w, T.r.h, 14, k >= 0 ? 'rgba(80,120,60,.9)' : 'rgba(60,40,20,.9)', '#E9C46A', 3); A.text(T.he, T.r.x + T.r.w / 2, T.r.y + T.r.h / 2, { px: 16 }); if (k >= 0) A.text(String(k + 1), T.r.x + 14, T.r.y + 14, { px: 14 }); }
    if (D.phase === 'bazich') { S.bz = bigBtn(A, A.right().x, A.right().y, '🔥', `בזיך ${D.burned + 1}`); bazich(A, A.W / 2 - 30, A.H / 2, 20, {}); bazich(A, A.W / 2 + 30, A.H / 2, 20, { empty: D.burned > 0 }); }
  },
});
const TILE_HE = { tamid: 'תמיד של שחר', musaf: 'המוסף', bazichin: 'הבזיכים', erev: 'תמיד של בין הערביים' };
const TILE_AT = { tamid: 2, musaf: 0, bazichin: 3, erev: 1 };   // (shuffled on the screen; the order is the child's)
function tiles(A) { const w = 170, h = 64, x0 = A.W / 2 - (w * 4 + 30) / 2; return ORDER_DAY.map((k) => ({ k, he: TILE_HE[k], r: { x: x0 + TILE_AT[k] * (w + 10), y: A.H / 2 + 60, w, h } })); }

/* ───────── ה חלוקת הלחם לפי הלוח ───────── */
/** the House's keys on their ring (the letter-picture was a dark smudge in a dark circle) */
function keysPic(g, x, y, a) {
  g.save(); g.translate(x - 16, y - 24); g.rotate(-0.75 + a); g.lineCap = 'round'; g.strokeStyle = '#F6D47A'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.moveTo(0, 11); g.lineTo(0, 54); g.moveTo(0, 52); g.lineTo(14, 52); g.moveTo(0, 39); g.lineTo(11, 39); g.stroke(); g.restore();   /* one large key reads at once */
}
const SIT = { regular: 'שבת רגילה: הנכנס נוטל שש והיוצא נוטל שש', regel: 'שבת של רגל: כל המשמרות שוות בלחם הפנים', gap: 'יום אחד מפסיק: זמנו קבוע — עשר, המתעכב — שתיים' };
const SIT_SHORT = { regular: 'שבת רגילה', regel: 'שבת בתוך הרגל', gap: 'יום טוב · יום אחד · שבת' };
const BELTS = ['#3A7BD5', '#D02A2A', '#2E8A4A', '#8A2A8A'];
const grpPos = (A, D, i) => { if (A.c7) return A.c7.pos(i); const g = D.groups[i], north = g.side === 'north', same = D.groups.filter((q) => q.side === g.side), j = same.indexOf(g), r = same.length > 1 ? 58 : 74; return { x: north ? A.W - 40 - r - 30 : 40 + r + 30, y: A.H / 2 + 30 + (j - (same.length - 1) / 2) * (2 * r + 16), r }; };   // (north = right, as at the table of the Panim; south = left)
export const CHALUKA_ACT = stationAct({
  k: 'chaluka', walk: 'שולחן הזהב באולם · חלוקת הלחם',
  stand: { x: CHL.table.x + 2, z: CHL.table.z }, quiet: { x0: -95, x1: -78, z0: -12, z1: 12 },
  model: (lv, n) => makeChaluka({ lv, n }),
  place: () => ({ x: CHL.table.x, y: HF + 1.5, z: CHL.table.z }),
  cam: () => (TNUOT ? CHL.near : CHL.cam),
  build(A, D, S) { S.pos = null; S.v = 0; S.dir = null; S.turn = 0; A.c7 = TNUOT ? chaluka3(A, D, S, CHL, HF, kohenMesh) : null; },   // (the two groups are drawn round the table: no figure in front of the camera)
  claim(f, A, D, S) {
    if (D.phase === 'keys') { if (hitBtn(f, S.key)) { D.keys(); A.snd('fanfare'); } return null; }
    const T = { x: A.W / 2 - 110, y: A.H / 2 - 20, w: 220, h: 110 }; if (A.c7) { const q = A.c7.table(); T.x = q.x - 90; T.y = q.y - 80; T.w = 180; T.h = 150; }
    if (S.pos && D.hand) { if (Math.hypot(f.x - S.pos.x, f.y - S.pos.y) < 70 || inRect(f, T)) { S.pos = { x: f.x, y: f.y }; S.last = { x: f.x, y: f.y, t: A.t }; return 'carry'; } return 'steady'; }
    if (inRect(f, T) && !D.hand) { const n = D.pick(); if (n) { A.snd('pop'); S.pos = { x: f.x, y: f.y }; S.last = { x: f.x, y: f.y, t: A.t }; S.dir = null; return 'carry'; } }
    return D.hand ? 'steady' : null;
  },
  move(f, A, D, S) {
    if (f.role !== 'carry') return;
    const dt = Math.max(1 / 120, A.t - S.last.t), dx = f.x - S.last.x, dy = f.y - S.last.y, d = Math.hypot(dx, dy);
    if (d > 3) { const dir = Math.atan2(dy, dx); if (S.dir != null) { let a = Math.abs(dir - S.dir); if (a > Math.PI) a = 2 * Math.PI - a; S.turn = Math.max(S.turn, clamp((a - 0.6) / 1.4, 0, 1)); } S.dir = dir; }
    S.v = d / dt / A.W; S.pos = { x: f.x, y: f.y }; S.last = { x: f.x, y: f.y, t: A.t };
  },
  frame(dt, A, D, S) { if (A.c7) A.c7.frame(dt); if (D.phase === 'carry' && D.hand && A.has('carry')) { const r = D.walk(S.v, S.turn, !!A.has('steady'), dt); if (r === 'slip') { S.pos = null; } S.turn = Math.max(0, S.turn - dt * 3); S.v *= 0.85; } },
  up(f, A, D, S) {
    if (f.role !== 'carry' || !D.hand) return;
    const near9 = D.groups.map((g, i) => { const p = grpPos(A, D, i); return { i, p, d: Math.min(Math.hypot(f.x - p.x, f.y - p.y), Math.hypot(f.x - p.x, f.y - p.y - 104)) }; }).sort((a, b) => a.d - b.d);   /* (bodkim 18: two groups stand on one side, and the first in the list took the bread meant for the other) */
    for (const { i, p } of near9.slice(0, 1)) { if (near9[0].d < p.r + 30) { const r = D.put(i); A.snd(r === 'ok' ? 'starPop' : 'ui'); if (r === 'noHands') { S.back = { x: f.x, y: f.y, t: A.t }; S.pos = A.c7 ? A.c7.table() : { x: A.W / 2, y: A.H / 2 - 44 }; } if (!D.hand) S.pos = null; else if (r === 'ok' && A.c7) { const q = A.c7.table(); S.pos = { x: q.x, y: q.y + 34 }; }   /* (the loaf left over waits at the table, in sight) */ return; } }
  },
  on: {
    slip(e, A) { A.snd('thud'); A.buzz(30); A.pop(A.W / 2, A.H - 84, 'החלה העליונה החליקה: לאט יותר, והאגודל השני מלמעלה', '#FFC0A0'); },
    noHands(e, A) { A.buzz(8); A.snd('ui'); },   /* r1: no words — the hands are down there, and the loaf clicks back to the table */
    keys(e, A) { A.snd('chime'); },
    blessing(e, A, D, S, X) { A.pop(A.W / 2, A.H - 84, '"מי ששיכן את שמו בבית הזה, הוא ישכין ביניכם אהבה ואחווה ושלום ורעות"'); try { X.sparks(CHL.table.x, HF + 2, CHL.table.z, 30); } catch (er) { /* */ } },
  },
  snapAt: ['given'],
  hint(D) { return D.phase === 'carry' ? (D.hand ? 'שאו לאט אל הידיים המושטות. האגודל השני מייצב מלמעלה' : 'קראו את הלוח, והקישו על השולחן: שתי חלות') : D.phase === 'keys' ? 'מסרו את המפתחות למשמר הנכנס' : ''; },
  draw(A, D, S) {
    { const s9 = D.lv === 1 ? SIT[D.sit] : `הלוח: ${SIT_SHORT[D.sit]}`; A.rr(A.W / 2 - 200, A.H - 42, 400, 34, 17, 'rgba(90,60,20,.9)', '#FFD24A', 3); A.text(s9, A.W / 2, A.H - 25, { px: 15 }); }   /* (bodkim 18: the board lay under the hint) */
    if (A.c7) {   // ── tzevet-9 ── (the table, the loaves and the people are the world's own: only the mishmar's colour and what is still owed)
      D.groups.forEach((g, i) => { const p = grpPos(A, D, i), full = g.got >= g.want; A.disc(p.x, p.y + 104, 15, BELTS[(g.side === 'north' ? 0 : 2) + (i % 2)], full ? '#9BE08A' : '#FFF3D0', 3); A.text(full ? '✓' : String(g.got), p.x, p.y + 104, { px: 15, stroke: false }); if (D.hand && !full) A.disc(p.x, p.y, p.r - 8 + 3 * Math.sin(A.t * 4 + i), 'rgba(255,240,190,.08)', 'rgba(255,220,120,.75)', 3); });
      if (D.phase === 'carry' && !D.hand && D.table) { const q = A.c7.table(); A.disc(q.x, q.y, 52 + 4 * Math.sin(A.t * 4), 'rgba(255,240,190,.06)', 'rgba(255,220,120,.8)', 3); }
      if (D.phase === 'keys') { S.key = bigBtn(A, A.right().x, A.right().y, '', 'למשמר הנכנס'); keysPic(A.g, A.right().x, A.right().y, 0.1 * Math.sin(A.t * 5)); if (!A.F.size) guide(A, { x: A.right().x - 30, y: A.right().y + 50 }, { x: A.right().x, y: A.right().y + 12 }); }
      if (lost(A, D) && D.phase === 'carry' && D.table) { const i9 = D.groups.findIndex((g) => g.got < g.want); if (i9 >= 0) guide(A, D.hand && S.pos ? S.pos : A.c7.table(), grpPos(A, D, i9)); }
      return;
    }
    A.rr(A.W / 2 - 110, A.H / 2 - 20, 220, 110, 18, '#C9A23A', '#FFE27A', 4);
    for (let i = 0; i < D.table; i++) loaf(A, A.W / 2 - 75 + (i % 4) * 50, A.H / 2 + 5 + Math.floor(i / 4) * 30, 42, 16, { steam: i < 2 });
    D.groups.forEach((g, i) => {
      const p = grpPos(A, D, i), full = g.got >= g.want, hands = full ? 0 : Math.min(6, g.want - g.got);
      A.disc(p.x, p.y, p.r, 'rgba(250,245,235,.15)', BELTS[(g.side === 'north' ? 0 : 2) + (i % 2)], 6);
      { /* r1: the group's people stand behind their place; those still owed bread hold their hands out over it, the served step back */
        const out = g.side === 'north' ? 1 : -1, n = Math.min(4, g.want), belt = BELTS[(g.side === 'north' ? 0 : 2) + (i % 2)];
        for (let h = 0; h < n; h++) { const px = p.x + out * (p.r + 16 + (h % 2) * 18), py = p.y - p.r * 0.5 + h * (p.r * 0.45) + 26; const want = h < hands; person(A, px + (want ? 0 : out * 10), py, 0.8, { belt, arms: want ? { x: px - out * 26, y: py - 26 } : 'down', bob: !want, ph: h }); if (want) reachOut(A, p.x + out * (p.r - 22), py - 26 - h * 2, 0.7, { from: { x: px - out * 6, y: py - 26 }, open: 0.6 + 0.4 * Math.sin(A.t * 3 + h) * 0.5 }); }
      }
      for (let j = 0; j < g.got; j++) loaf(A, p.x - 24 + (j % 3) * 24, p.y - 14 + Math.floor(j / 3) * 13, 22, 10);
    });
    if (D.hand && S.pos) { let P = S.pos; if (S.back && A.t - S.back.t < 0.32) { const u = (A.t - S.back.t) / 0.32, e = u * (2 - u); P = { x: S.back.x + (S.pos.x - S.back.x) * e, y: S.back.y + (S.pos.y - S.back.y) * e - 30 * Math.sin(u * Math.PI) }; }   /* r1: no hands there — the loaves glide back to the table's edge with a quiet click */
      const w = D.wob || 0, sl = Math.sin(A.t * 9) * w * 12; for (let j = 0; j < D.hand; j++) loaf(A, P.x + (j ? sl : 0), P.y - j * 14, 56, 20, { steam: true }); }
    if (D.phase === 'keys') S.key = bigBtn(A, A.right().x, A.right().y, '🗝', 'למשמר הנכנס');
  },
});
export { AIMS };
