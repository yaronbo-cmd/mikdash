/* ── build 163 ── h163/act-yachad.js — the five together minigames of wave 7 in the world (rules: m-yachad.js). Each is the wave-5
 * act skeleton (kit161 → kit160) with its own props, camera and thumbs. TWO ON ONE PHONE (cond. 2–3): the RIGHT half of the screen is
 * the station's owner, the LEFT half is the partner (the friend's thumb, or — solo — עוזר ההר's own hand with his fixed tempo). No kid
 * waits: the one who does not own the station is the second hand at its moment.
 *  · א מדף המסירה: prepare (pick the good logs / lay the parts in the bearers' order / fill to the rim), then hand it over: A on the
 *    shelf (the partner takes); B–C hand to hand — the meeting lane in the middle: your thumb holds the thing at a height, the
 *    partner's open hand comes to a height, hold them together a moment = caught. C is a chain (take from the one before, give on).
 *  · ה כנפי השער: two leaves, one each; thumb up = push; the leaves must move together (apart = the hinge creaks), no slam at the wall.
 *  · ד חדשים לקטורת בשניים: the circle; each holds half the clues on a corner card (seen while the corner is held); three fixed
 *    questions; cross out who already offered; the last one left wins the lot. C: one clue is about the machta — not the ketoret.
 *  · ח שבעת המפתחות: lift the slab with two thumbs, chain the rings in the day's order (Rambam Temidin 6:3–4), turn each ring to the
 *    symbol of YOUR shift; a ring the partner holds — ask him.
 *  · ט מסע המפתחות: catch the ring of keys from the outgoing head, hang your plaque, the blessing, hang the ring on the swaying hook. */
import { TMUNA, man, KOH } from '../dmuyot/tmuna.js';   // ── tzevet-9 ──
import { PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { gazitOpen } from '../h158/kit158.js';
import { makeMadaf, makeKnafayim, makeChelki, makeMafteach, makeMaftechot, SHELF, PART_NAME, MEET, SIGNS, TODAY_IC, ASK, RINGS, SYMS, ORDER2, symsOf, styleOf } from './m-yachad.js';
import { stationAct as act161, S5, S4, FL, kohenMesh, panel, bigBtn, hitBtn, circle } from '../h161/kit161.js';
import { BOOK } from '../world/grid.js';
import { GOVA1 } from '../dmuyot/gova.js'; import { GATECAM, gateMen } from '../h160/yad160.js';   // ── bamai-2 ──
import { CHELKICAM, CHILCAM, chilufaMen, TAVCAM, tavlaMan, MADCAM, madafMen } from './yad163.js';
import { tavla } from '../olam/tnu-tavla.js';
import { TITLES, ICONS } from './plan163.js';
import { SYMBOLS } from './bundle163.js';

export const S7 = BOOK.sB7;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const yOf = (X) => { try { return X.M.st.y || {}; } catch (e) { return {}; } };
const friendOn = (X) => yOf(X).way === 'friend';
/** the act skeleton with wave 7's titles and icons */
function stationAct(spec) { const a = act161(spec); a.icon = ICONS[spec.k]; a.title = TITLES[spec.k]; a.walkLine = () => spec.walk || TITLES[spec.k]; return a; }
/** who the partner is, in words */
const partnerName = (X) => (friendOn(X) ? (yOf(X).friend && yOf(X).friend.nick) || 'החבר' : 'עוזר ההר');

/* ───────── the meeting lane (shared by the shelf and the keys) ───────── */
const lane = (A) => ({ x: A.W / 2, top: 186, bot: A.H - 66 });   // (below the hint bar ~113 and the pops ~164)
const sOf = (A, y) => { const L = lane(A); return clamp((y - L.top) / (L.bot - L.top), 0, 1); };
const yAt = (A, s) => { const L = lane(A); return L.top + s * (L.bot - L.top); };
/** draw the lane: the partner's hand on the left of it, the child's thing on the right; a gold ring fills while they are together */
function drawLane(A, D, ic, who, over) {
  const L = lane(A), H = D.hand, mine = D.mine;
  A.seg({ x: L.x, y: L.top }, { x: L.x, y: L.bot }, 'rgba(255,210,90,.45)', 3, [8, 8]);
  A.text(who, L.x - 90, L.bot + 18, { px: 14, c: '#CFF0C0' }); A.text('אתם', L.x + 90, L.bot + 18, { px: 14, c: '#FFE9A0' });
  if (H) {
    const y = yAt(A, H.s), x = L.x - 40 - 120 * (1 - (H.out == null ? 1 : H.out));
    A.disc(x, y, 34, H.open ? 'rgba(160,230,140,.35)' : 'rgba(255,255,255,.08)', H.open ? '#9FD08A' : 'rgba(255,255,255,.3)', H.open ? 5 : 2);
    A.text(H.open ? '🤲' : '✋', x, y, { px: 34, stroke: false });
  }
  if (mine != null) {
    const y = yAt(A, mine), near = H && H.open && Math.abs(mine - H.s) <= MEET.R;
    A.disc(L.x + 40, y, 34, near ? 'rgba(255,230,140,.4)' : 'rgba(40,30,20,.5)', near ? '#FFD24A' : '#E9C46A', near ? 5 : 3);
    A.text(ic, L.x + 40, y, { px: 34, stroke: false });
    if (near && over > 0) { const g = A.g; g.save(); g.beginPath(); g.arc(L.x + 40, y, 42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(over / MEET.HOLD, 0, 1)); g.lineWidth = 6; g.strokeStyle = '#FFF6A0'; g.stroke(); g.restore(); }
  } else { const R = A.right(); A.text(ic, R.x, R.y - 40, { px: 38, stroke: false }); A.hand(R.x, R.y); }
}
/** the lane's fingers: the child's thumb on the right half; the friend's on the left half (friend mode only) */
function laneClaim(f, A, X) { if (f.x >= A.W / 2) return 'mine'; if (friendOn(X)) return 'friend'; return null; }
function laneFrame(A, D) {
  const m = A.has('mine'); D.hold(m ? sOf(A, m.y) : null);
  if (D.friend) { const p = A.has('friend'); D.friendHand(p ? sOf(A, p.y) : 0.5, !!p); }
}

/* ───────── א. מדף המסירה ───────── */
const LOG_IC = { good: '🪵', wet: '💧', worm: '🐛', gefen: '🍇' };
const LOG_WHY = { wet: 'עץ לח: לא למערכה', worm: 'עץ מתולע: פסול למזבח (מידות ב, ה)', gefen: 'עץ גפן: אין מביאים למערכה (תמיד ב, ג)' };
const KIND_IC = { etzim: '🪵', evarim: '🍖', mizrak: '🏺', machta: '🔥' };
const pileRect = (A, i) => { const w = Math.min(96, (A.W - 120) / 6), x0 = A.W / 2 - 3 * w; return { x: x0 + i * w + 4, y: A.H - 150, w: w - 8, h: 90 }; };
const partRect = (A, i, n) => { const w = Math.min(120, (A.W - 80) / n), x0 = A.W / 2 - (n * w) / 2; return { x: x0 + i * w + 4, y: A.H - 140, w: w - 8, h: 80 }; };
const inR = (f, r) => f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h;
/** the order the parts are shown in the tray (mixed, the same each visit n) */
const trayOf = (n) => { const p = ['dfanot', 'rosh', 'kravayim', 'yadayim', 'chaze', 'oketz']; const r = (n | 0) % 6; return p.slice(r).concat(p.slice(0, r)); };
const shelfKind = (X) => { try { const s = X.M.st.shift; return (s && s.shelf) || 'etzim'; } catch (e) { return 'etzim'; } };
export const MADAF_ACT = stationAct({
  k: 'madaf', walk: 'מדף המסירה · יד ליד',
  stand: { x: S7.madaf.etzim.x + 2, z: S7.madaf.etzim.z + 2 },
  quiet: { x0: -60, x1: -20, z0: -50, z1: 20 },
  model: (lv, n, X) => {
    const Y = yOf(X), kind = shelfKind(X);
    let given = null; const i = (Y.shelfIn || []).findIndex((b) => b.shelf === kind);
    if (i >= 0) { given = Y.shelfIn[i]; Y.shelfIn.splice(i, 1); }
    return makeMadaf({ lv, n, kind, friend: friendOn(X), style: Y.style, given });
  },
  place: (D) => { const p = S7.madaf[D.kind]; return { x: p.x, y: p.y + 1.5, z: p.z }; },
  cam: (A, D) => (GOVA1 ? MADCAM(S7.madaf[D.kind]) : S7.madaf[D.kind].cam),
  build(A, D, S) {
    const p = S7.madaf[D.kind];
    S.shelf = A.box(2.4, 0.12, 0.8, A.mat('#8A6A3A', { flatShading: true }), p.x, p.y + 1.1, p.z);
    for (const s of [-1, 1]) A.box(0.12, 1.1, 0.7, A.mat('#6B4A2E', { flatShading: true }), p.x + s * 1.1, p.y + 0.55, p.z);
    S.partner = kohenMesh(A); S.partner.position.set(p.x - 2.2, p.y, p.z + 0.6); S.partner.rotation.y = 1.3;
    S.me = kohenMesh(A); S.me.position.set(p.x + 2.2, p.y, p.z + 0.6); S.me.rotation.y = -1.3;
    S.on = []; if (GOVA1) S.men9 = madafMen(A, S, p, D.kind);
  },
  claim(f, A, D, S, X) {
    if (D.phase === 'prep') {
      if (D.prepKind === 'pick') { for (let i = 0; i < 6; i++) if (inR(f, pileRect(A, i))) { const L = D.pile[i]; if (L.on || L.aside) return null; const r = D.pick(i); A.snd(r === 'ok' ? 'pop' : 'thud'); if (r === 'bad') { A.buzz(30); S.back = { id: i, t: 0.9 }; A.pop(A.W / 2, 164, `${partnerName(X)}: "${LOG_WHY[L.q]}"`, '#FFC0A0'); } return null; } return null; }
      if (D.prepKind === 'order') { const tray = trayOf(D.n); for (let i = 0; i < 6; i++) if (inR(f, partRect(A, i, 6))) { const p = tray[i]; if (D.placed.includes(p)) return null; const r = D.place(p); A.snd(r === 'ok' ? 'pop' : 'thud'); if (r === 'wrong') { A.buzz(30); A.pop(A.W / 2, 164, 'לא זה: בסדר הנושאים (תמיד ד, ג)', '#FFC0A0'); } return null; } return null; }
      if (hitBtn(f, S.pour)) { D.fill(true); return 'pour'; }
      return null;
    }
    if (D.phase === 'hand0') return laneClaim(f, A, X);
    return null;
  },
  up(f, A, D) { if (f.role === 'pour') D.fill(false); },
  frame(dt, A, D, S) {
    if (S.back) { S.back.t -= dt; if (S.back.t <= 0) { D.back(S.back.id); A.snd('ui'); S.back = null; } }
    if (D.phase === 'hand0') laneFrame(A, D);
    if (D.hand) S.lastHand = D.hand.s; if (D.mine != null) S.lastMine = D.mine;
    D.time(dt);
    if (S.snap) { S.snap.t -= dt; if (S.snap.t <= 0) S.snap = null; }
    if (S.men9) S.men9(dt, D);
  },
  teach(A, D) {   /* (bodkim 21: which log? nobody showed) */
    if (D.phase !== 'prep') return null; let r = null;
    if (D.prepKind === 'pick') { const i = D.pile.findIndex((q) => q.q === 'good' && !q.on && !q.aside); if (i >= 0) r = pileRect(A, i); }
    else if (D.prepKind === 'order') { const i = trayOf(D.n).indexOf(D.parts[D.placed.length]); if (i >= 0) r = partRect(A, i, 6); }
    if (!r) return null; const x = r.x + r.w / 2; return [{ x, y: r.y + r.h + 6 }, { x, y: r.y + r.h / 2 + 10 }];
  },
  on: {
    ready(e, A, D, S, X) { A.snd('chime'); A.pop(A.W / 2, 164, D.lv === 1 ? `על ה${SHELF[D.kind].name.replace('מדף ', 'מדף ')}: ${partnerName(X)} בא לקחת` : `עכשיו יד ליד: הושיטו ל${partnerName(X)}`); },
    given(e, A, D) { A.snd('chime'); A.pop(A.W / 2, 164, `הגיע בצרור של ${(D.given.from || {}).nick || 'חבר'} ${(D.given.from || {}).sym || ''}: עכשיו אתם מוסרים הלאה`); },
    spill(e, A) { A.snd('thud'); A.buzz(40); A.pop(A.W / 2, 164, 'גלש! מלא עד השפה ולא מעבר', '#FFC0A0'); },
    taken(e, A, D, S, X) { A.snd('pop'); try { const p = S7.madaf[D.kind]; X.sparks(p.x, p.y + 1.3, p.z, 8); } catch (er) { /* */ } },
    catch(e, A, D, S, X) { S.snap = { t: 0.45, a: S.lastMine == null ? 0.5 : S.lastMine, b: S.lastHand == null ? 0.5 : S.lastHand }; A.snd('starPop'); A.buzz([15, 20]); try { const p = S7.madaf[D.kind]; X.sparks(p.x, p.y + 1.6, p.z, 14); } catch (er) { /* */ } A.pop(A.W / 2, 164, D.lv === 3 ? (e.side === 'take' ? 'קיבלתם מהקודם' : 'מסרתם לבא אחריכם') : 'יד ליד!'); },
    miss(e, A, D, S, X) { A.snd('ui'); A.pop(A.W / 2, 164, `ה${friendOn(X) ? 'יד' : 'עוזר'} חוזרת ומושטת שוב — היכן שהיא`, '#FFE0B0'); },
    handed(e, A, D, S, X) { A.snd('fanfare'); try { const p = S7.madaf[D.kind]; X.sparks(p.x, p.y + 1.8, p.z, 26); } catch (er) { /* */ } A.pop(A.W / 2, 164, `${SHELF[D.kind].give} עברו: ${SHELF[D.kind].from} → ${SHELF[D.kind].to}`); },
  },
  snapAt: ['ready', 'catch'],
  hint(D, S, A) {
    if (D.phase === 'prep') return D.prepKind === 'pick' ? 'בחרו 3 גזרים טובים למדף: יבשים, ישרים, בלי תולעת ובלי גפן' : D.prepKind === 'order' ? `הניחו בסדר הנושאים: הבא — ${PART_NAME[D.parts[D.placed.length]] && D.lv === 1 ? PART_NAME[D.parts[D.placed.length]] : '?'}` : `החזיקו ${D.kind === 'mizrak' ? '🏺' : '🔥'} עד השפה, ושחררו`;
    if (D.phase === 'shelf') return 'מניחים על המדף: השותף לוקח';
    if (D.phase === 'hand0') return D.mine == null ? 'גררו את האגודל בצד ימין אל גובה היד המושטת' : 'החזיקו מול היד הפתוחה רגע';
    return '';
  },
  draw(A, D, S) {
    const ic = KIND_IC[D.kind];
    if (D.phase === 'prep' && D.prepKind === 'pick') {
      for (let i = 0; i < 6; i++) { const r = pileRect(A, i), L = D.pile[i]; A.rr(r.x, r.y, r.w, r.h, 14, L.on ? 'rgba(255,210,90,.3)' : L.aside ? 'rgba(60,40,30,.4)' : 'rgba(40,28,16,.8)', L.on ? '#FFD24A' : '#C9A43A', 3); A.text('🪵', r.x + r.w / 2, r.y + 34, { px: 32, stroke: false }); if (L.q !== 'good' && (D.lv < 3 || L.on || L.aside)) A.text(LOG_IC[L.q], r.x + r.w - 16, r.y + 16, { px: D.lv === 1 ? 20 : 14, stroke: false }); if (L.q !== 'good' && D.lv === 3 && !L.on && !L.aside) A.seg({ x: r.x + 14, y: r.y + 60 }, { x: r.x + 26, y: r.y + 66 }, L.q === 'worm' ? '#4A3A1A' : L.q === 'wet' ? '#7AA0C8' : '#6A3A5A', 3); }
      const good = D.shelf.filter((i) => D.pile[i].q === 'good').length; if (!S.men9) A.text(`${SHELF[D.kind].name}: ${'🪵'.repeat(good)}${'◯'.repeat(Math.max(0, 3 - good))}`, A.W / 2, A.H - 172, { px: 18 });
    }
    if (D.phase === 'prep' && D.prepKind === 'order') {
      const tray = trayOf(D.n); for (let i = 0; i < 6; i++) { const r = partRect(A, i, 6), p = tray[i], used = D.placed.includes(p); A.rr(r.x, r.y, r.w, r.h, 14, used ? 'rgba(60,50,40,.35)' : 'rgba(240,232,212,.92)', '#C9A43A', 3); if (!used) A.text(PART_NAME[p], r.x + r.w / 2, r.y + r.h / 2, { px: 13, c: '#3A2A10', stroke: false }); }
      for (let i = 0; i < 6; i++) { const x = A.W / 2 - 150 + i * 60; A.disc(x, A.H - 190, 20, D.placed[i] ? 'rgba(255,210,90,.6)' : 'rgba(40,30,20,.5)', '#E9C46A', 2); A.text(D.placed[i] ? '🍖' : String(i + 1), x, A.H - 190, { px: 14 }); }
    }
    if (D.phase === 'prep' && D.prepKind === 'fill') {
      const x = A.W / 2, y = A.H / 2 + 40, w = 150, h = 140, lvl = clamp(D.level, 0, 1.15);
      A.rr(x - w / 2, y - h / 2, w, h, 26, 'rgba(30,20,12,.6)', '#E9C46A', 4);
      const fh = Math.min(h + 14, h * lvl); A.rr(x - w / 2 + 6, y + h / 2 - fh, w - 12, Math.max(0, fh - 6), 18, D.kind === 'mizrak' ? 'rgba(170,20,30,.85)' : 'rgba(255,110,30,.85)');
      A.seg({ x: x - w / 2 - 10, y: y - h / 2 }, { x: x + w / 2 + 10, y: y - h / 2 }, 'rgba(255,240,200,.7)', 2, [6, 6]);
      if (D.filling) A.seg({ x, y: y - h / 2 - 90 }, { x, y: y + h / 2 - fh }, D.kind === 'mizrak' ? 'rgba(170,20,30,.9)' : 'rgba(255,150,60,.9)', 6 * D.stream);
      S.pour = bigBtn(A, A.right().x, A.right().y, D.kind === 'mizrak' ? '🏺' : '🔥', D.filling ? 'משחררים…' : 'החזיקו', !D.filling);
    }
    if (D.phase === 'shelf' && !S.men9) { A.text(`${ic.repeat(Math.max(0, (D.prepKind === 'pick' ? 3 : D.prepKind === 'order' ? 2 : 1) - D.taken))}`, A.W / 2, A.H / 2, { px: 44, stroke: false }); }
    if (S.snap) { const u = 1 - S.snap.t / 0.45, L = lane(A), k = Math.min(1, u * 2.2); const x = L.x + 40 - 120 * k, y = yAt(A, S.snap.a + (S.snap.b - S.snap.a) * k); A.disc(L.x - 80, yAt(A, S.snap.b), 40 + 14 * u, 'rgba(160,230,140,.35)', '#9FD08A', 5); A.text('🤲', L.x - 80, yAt(A, S.snap.b), { px: 36, stroke: false }); A.text(ic, x, y, { px: 34 - 6 * k, stroke: false }); }
    if (D.phase === 'hand0') { drawLane(A, D, ic, D.friend ? 'החבר' : 'עוזר ההר', D.over); A.text(`${ic} ${D.j}/${D.meets}`, A.W / 2, A.H - 30, { px: 16, c: '#FFE9A0' }); if (D.lv === 3) A.text(D.chainSide() === 'take' ? '⟵ מקבלים מהקודם' : 'מוסרים לבא אחריכם ⟶', A.W / 2 + 150, A.H - 30, { px: 13, c: '#CFF0C0' }); }
  },
  dbg: (D) => ({ kind: D.kind, j: D.j, meets: D.meets, level: D.level }),
});

/* ───────── ה. כנפי השער, יחד ───────── */
const SR = S4.shaar;
export const KNAFAYIM_ACT = stationAct({
  k: 'knafayim', walk: 'השער הגדול · שתי הכנפיים יחד',
  stand: SR.stand, quiet: { x0: -120, x1: -80, z0: -20, z1: 20 }, fire: 0.15,
  model: (lv, n, X) => makeKnafayim({ lv, n, friend: friendOn(X), style: yOf(X).style }),
  place: () => ({ x: SR.gate.x, y: S4.hfloor + 4, z: 0 }),
  cam: () => (GOVA1 ? GATECAM(S4.hfloor).gate : SR.cam.gate),
  build(A, D, S) { if (GOVA1) S.men9 = gateMen(A, kohenMesh(A), S4.hfloor, { noBar: true }); },   // ── bamai-2 ── (two men, each on his leaf)
  claim(f, A, D, S, X) { if (D.phase !== 'gate') return null; f.data = { y0: f.y }; if (f.x >= A.W / 2) return 'pushR'; if (friendOn(X)) return 'pushL'; return null; },
  frame(dt, A, D, S) {
    if (S.men9) S.men9(dt, 'gate', [D.a[1], D.a[0]]);
    const push = (role, i) => { const f = A.has(role); if (f) D.push(i, clamp((f.data.y0 - f.y) / 140, 0, 1)); };
    push('pushR', 0); if (D.friend) push('pushL', 1);
    D.time(dt);
  },
  on: {
    creak(e, A) { A.snd('creak'); A.buzz(30); A.pop(A.W / 2, 164, 'הציר חורק: הכנפיים נפרדו — השוו קצב', '#FFC0A0'); },
    together(e, A) { A.snd('ui'); },
    rest(e, A, D, S, X) { A.pop(A.W / 2, 164, `${partnerName(X)} נח רגע — חכו לו`, '#CFF0C0'); },
    wall(e, A) { A.snd(e.slam ? 'thud' : 'pop'); if (e.slam) { A.buzz(60); A.pop(A.W / 2, 164, 'טריקה! לאט בסוף', '#FFC0A0'); } },
    voice(e, A, D, S, X) { A.snd(e.one ? 'fanfare' : 'chime'); try { X.sparks(SR.gate.x, S4.hfloor + 5, 0, 30); } catch (er) { /* */ } A.pop(A.W / 2, 164, e.one ? 'קול אחד! השער נפתח יחד' : 'השער פתוח'); },
  },
  hint(D) { return D.phase === 'gate' ? (D.friend ? 'כל אחד דוחף כנף: אגודל למעלה. יחד, באותו קצב' : 'דחפו את הכנף שלכם: אגודל למעלה — בקצב של עוזר ההר') : ''; },
  draw(A, D) {
    const cx = A.W / 2, cy = A.H / 2 + 70, L = Math.min(170, A.W / 5, A.H / 2 - 100);
    A.rr(cx - L - 30, cy - 14, 2 * L + 60, 28, 10, 'rgba(60,40,20,.6)', '#C9A43A', 2);
    const leaf = (i) => { const sgn = i === 0 ? 1 : -1, a = D.a[i] * Math.PI / 2, hx = cx + sgn * L, ex = hx - sgn * L * Math.cos(a), ey = cy - L * Math.sin(a); A.seg({ x: hx, y: cy }, { x: ex, y: ey }, D.slam[i] ? '#E07A5A' : '#E9C46A', 16); A.disc(hx, cy, 10, '#6B4A2E', '#FFD24A', 2); };
    leaf(0); leaf(1);
    if (D.apart) A.text('〰 חורק', cx, cy + 66, { px: 20, c: '#FFC0A0' });
    A.text('אתם', cx + L, cy + 40, { px: 14, c: '#FFE9A0' }); A.text(D.friend ? 'החבר' : 'עוזר ההר', cx - L, cy + 40, { px: 14, c: '#CFF0C0' });
    const R = A.has('pushR'); if (!R) { const r = A.right(); A.text('⬆', r.x, r.y - 50, { px: 30 }); A.hand(r.x, r.y); }
    if (D.friend && !A.has('pushL')) { const l = A.left(); A.text('⬆', l.x, l.y - 50, { px: 30 }); A.hand(l.x, l.y); }
  },
  dbg: (D) => ({ a: D.a.map((v) => Math.round(v * 100) / 100), creaks: D.creaks }),
});

/* ───────── ד. חדשים לקטורת, בשניים ───────── */
const GZ = S5.gazit;
function clueTxt(c) {
  if (c.t === 'sign') return `${SIGNS[c.v]} כבר הקטיר`;
  if (c.t === 'saw') return `מי שעבד היום ב${TODAY_IC[c.v]} — כבר הקטיר`;
  if (c.t === 'order') return `מקום ${c.v + 1} כבר הקטיר`;
  if (c.t === 'machta') return `מקום ${c.v + 1} החזיק היום מחתה`;
  return '';
}
const chPos = (A, D) => circle(A, D.N, A.W / 2, A.H / 2 + 62, Math.min(A.W / 2 - 230, 260), Math.max(70, Math.min(A.H / 2 - 130, 140)));
const cardR = (A, side) => ({ x: side ? A.W - 214 : 14, y: 150, w: 200, h: 46 });
const askBtns = (A) => ['saw', 'order', 'sign'].map((q, i) => ({ q, x: 64, y: A.H - 58 - i * 86, r: 26 }));
export const CHELKI_ACT = stationAct({
  k: 'chelki', walk: 'לשכת הגזית · חדשים לקטורת, בשניים', endMs: 2600,
  stand: GZ.stand, quiet: { x0: -95, x1: -65, z0: 55, z1: 85 },
  model: (lv, n, X) => makeChelki({ lv, n, friend: friendOn(X) }),
  place: () => ({ x: GZ.x, y: FL + 2, z: GZ.z }),
  cam: () => (GOVA1 ? CHELKICAM(GZ) : GZ.cam),
  dispose(A, D, S) { if (S.unroof) S.unroof(); },   // ── tzevet-5 ── (the chamber's roof back)
  build(A, D, S) { if (PB) S.unroof = gazitOpen(); S.ring = []; for (let i = 0; i < D.N; i++) { const a = (i / D.N) * Math.PI * 2, k = kohenMesh(A); k.position.set(GZ.x + Math.cos(a) * (GZ.r || 4), FL, GZ.z + Math.sin(a) * (GZ.r || 4)); k.rotation.y = -a - Math.PI / 2; S.ring.push(k); } },
  claim(f, A, D, S, X) {
    if (inR(f, cardR(A, 1))) return 'cardR';
    if (inR(f, cardR(A, 0))) return friendOn(X) ? 'cardL' : null;
    if (D.phase === 'lot') { if (hitBtn(f, S.lotB)) { D.lot(); } return null; }
    if (D.phase !== 'clues') return null;
    for (const b of askBtns(A)) if (hitBtn(f, b)) { const r = D.ask(b.q); A.snd(r === 'shrug' ? 'ui' : 'chime'); if (r === 'shrug') A.pop(A.W / 2, 164, `${partnerName(X)}: "על זה אין לי מה לומר"`, '#FFE0B0'); else A.pop(A.W / 2, 164, `${partnerName(X)}: "${clueTxt(r)}"`, '#CFF0C0'); return null; }
    const P = chPos(A, D); for (let i = 0; i < D.N; i++) if (Math.hypot(f.x - P[i].x, f.y - P[i].y) < 34) { const r = D.cross(i); if (r === 'ok') A.snd('pop'); if (r === 'wrong') { A.snd('thud'); A.buzz(40); A.pop(A.W / 2, 164, 'הוא חוזר למעגל: עוד לא הקטיר מעולם', '#FFC0A0'); } return null; }
    return null;
  },
  on: {
    one(e, A, D, S, X) { A.snd('chime'); try { X.sparks(GZ.x, FL + 2.5, GZ.z, 16); } catch (er) { /* */ } },
    won(e, A, D, S, X) { A.snd('fanfare'); A.buzz([20, 30]); A.pop(A.W / 2, 164, `נשאר אחד — מקום ${e.i + 1} חדש לקטורת!`); },
  },
  hint(D, S, A) { if (D.phase === 'lot') return 'נשאר אחד — הפייס יאשר אותו'; return D.friend ? 'כל אחד מחזיק 📜 שלו וקורא לשני · הקישו על מי שכבר הקטיר' : 'החזיקו 📜 · שאלו את העוזר · הקישו על מי שכבר הקטיר'; },
  draw(A, D, S, X) {
    const P = chPos(A, D);
    for (let i = 0; i < D.N; i++) { const k = D.K[i], q = P[i], out = D.crossed.includes(i); if (!out) man(A, KOH[i % 3], 'idle', q.x, q.y + 15, 86, { ph: i, yaw: 0.15 });   /* ── tzevet-9 ── */ A.disc(q.x, q.y, 30, out ? 'rgba(60,50,40,.35)' : 'rgba(250,245,235,.95)', '#C9A43A', out ? 2 : 4); if (!out) { A.text(SIGNS[k.sign], q.x - 10, q.y - 6, { px: 16, stroke: false }); A.text(TODAY_IC[k.today], q.x + 10, q.y + 8, { px: 16, stroke: false }); } A.text(String(i + 1), q.x, q.y + 42, { px: 13, c: out ? 'rgba(255,240,210,.4)' : '#FFF6E0' }); }
    const card = (side, list, held, who) => { const r = cardR(A, side); if (!held) { A.rr(r.x, r.y, r.w, r.h, 14, 'rgba(120,80,10,.85)', '#FFD24A', 3); A.text(`📜 ${who}: החזיקו לקרוא`, r.x + r.w / 2, r.y + r.h / 2, { px: 13 }); return; } const h = 34 + list.length * 26; A.rr(r.x, r.y, r.w, h, 14, 'rgba(240,232,212,.96)', '#FFD24A', 3); list.forEach((c, j) => A.text(clueTxt(c), r.x + r.w / 2, r.y + 22 + j * 26, { px: 13, c: '#3A2A10', stroke: false })); };
    card(1, [...D.mine, ...D.got], !!A.has('cardR'), 'הדף שלכם');
    if (D.friend) card(0, D.theirs, !!A.has('cardL'), 'הדף של החבר');
    if (D.phase === 'clues') for (const b of askBtns(A)) { A.button(b.x, b.y, b.r, ASK[b.q].ic, { label: ASK[b.q].name, px: 22 }); }
    if (D.phase === 'lot') S.lotB = bigBtn(A, A.right().x, A.right().y, TMUNA ? '☝' : '🎲', 'הפייס מאשר');
  },
  dbg: (D) => ({ a: D.a, crossed: D.crossed.length, N: D.N }),
});

/* ───────── ח. שבעת המפתחות ───────── */
const TV = S7.tavla;
const SAY9 = { dam: { '🥣': 'הדם התקבל בכלי הזה', '🏺': 'הדם התקבל בכלי הזה', '⚱': 'הדם התקבל בכלי הזה' }, five: null, ketoret: { '⬆': 'עשן הקטורת עלה ישר', '↗': 'עשן הקטורת נטה לצד', '〰': 'עשן הקטורת התפתל' }, two: { '🔥': 'הנר המערבי עוד דלק', '💨': 'הנר המערבי כבה' } };
const tell9 = (A, S, r, s) => { const w = r === 'five' ? (s === '0' ? 'כל חמש הנרות כבו' : s === '1' ? 'רק נר אחד עוד דלק' : `${s} נרות עוד דלקו`) : SAY9[r][s] || s; S.say9 = { s: `הבוקר ${w}  ${r === 'five' ? '' : s}`, t: A.t + 5.5 }; };
const band9 = (A, s) => { const y = A.H < 480 ? 104 : 150, w = Math.min(A.W - 200, 420); A.rr(A.W / 2 - w / 2, y - 17, w, 34, 14, 'rgba(24,16,8,.88)', '#FFD24A', 2); A.text(s, A.W / 2, y, { px: 17, c: '#FFF6E0', stroke: false }); };
const slotXY = (A, i, n) => ({ x: A.W / 2 + (i - (n - 1) / 2) * 104, y: A.H / 2 - 10 });
const trayXY = (A, i, n) => ({ x: A.W / 2 + (i - (n - 1) / 2) * 104, y: A.H - 80 });
const trayOrder = (rings, n) => { const r = rings.slice(); const k = (n | 0) % r.length; return r.slice(k).concat(r.slice(0, k)).reverse(); };
export const MAFTEACH_ACT = stationAct({
  k: 'mafteach', walk: 'בית המוקד · הטבלה והטבעת',
  stand: { x: TV.x + 2, z: TV.z + 2 }, quiet: { x0: -175, x1: -150, z0: -75, z1: -55 },
  model: (lv, n, X) => { const Y = yOf(X); return makeMafteach({ lv, n, friend: friendOn(X), syms: symsOf(Y.lastSyms || { mizrak: n + lv, five: 1 + ((n * 2 + lv * 2) % 5), column: (n + lv) % 3 > 0, west: (n + lv) % 2 === 1 }) }); },
  place: () => ({ x: TV.x, y: FL + 0.5, z: TV.z }),
  cam: (A) => { if (!GOVA1) return TV.cam; let g = FL; try { const q = A.ground(TV.x, TV.z); if (q > 0) g = q; } catch (e) { /* */ } return TAVCAM(TV, g); },
  build(A, D, S) { let g = FL; try { const q = A.ground(TV.x, TV.z); if (q > 0) g = q; } catch (e) { /* */ } S.gy = g; S.slab = A.box(1.2, 0.18, 1.2, A.mat('#E8E2D4', { flatShading: true }), TV.x, g + 0.09, TV.z); const r = A.cyl(0.18, 0.06, A.mat('#8A6A3A', { metalness: 0.4 }), S.slab); r.position.y = 0.12; if (GOVA1) { S.tv = tavla(A.T, A.mat('#F1ECE0', { roughness: 0.35 }), A.mat('#B8863C', { roughness: 0.35, metalness: 0.7 })); S.tv.g.position.set(TV.x, g + 0.04, TV.z); S.tv.g.rotation.y = Math.PI; S.tv.set(0); A.G.add(S.tv.g); S.slab.visible = false; S.men9 = tavlaMan(A, S, TV, g); } },
  claim(f, A, D, S, X) {
    if (D.phase === 'lift') { if (f.x >= A.W / 2) return 'hR'; return 'hL'; }
    if (D.phase === 'order') { const T = trayOrder(D.rings, D.n); for (let i = 0; i < T.length; i++) { const p = trayXY(A, i, T.length); if (!D.slots.includes(T[i]) && Math.hypot(f.x - p.x, f.y - p.y) < 44) { f.data = { r: T[i] }; return 'ring'; } } return null; }
    if (D.phase === 'turn') {
      if (hitBtn(f, S.openB)) { const r = D.tryOpen(); if (r === 'wrong') { A.snd('thud'); A.buzz(40); A.pop(A.W / 2, 164, 'טבעת שלא בסימן שלה חוזרת להתחלה', '#FFC0A0'); } return null; }
      for (let i = 0; i < D.rings.length; i++) { const r = D.slots[i], p = slotXY(A, i, D.rings.length);
        if (Math.hypot(f.x - p.x, f.y - (p.y + 80)) < 30) { if (!D.knows(r)) D.ask(r); A.snd('chime'); tell9(A, S, r, D.truth[r]); return null; }
        if (Math.hypot(f.x - p.x, f.y - p.y) < 44) { D.turnRing(r); A.snd('ui'); return null; } }
    }
    return null;
  },
  up(f, A, D) {
    if (f.role !== 'ring') return;
    for (let i = 0; i < D.rings.length; i++) { const p = slotXY(A, i, D.rings.length); if (Math.hypot(f.x - p.x, f.y - p.y) < 50) { const r = D.put(f.data.r, i); A.snd(r === 'ok' ? 'pop' : 'thud'); if (r === 'wrong') { A.buzz(30); A.pop(A.W / 2, 164, 'לא בסדר היום: מה קודם במקדש?', '#FFC0A0'); } return; } }
  },
  frame(dt, A, D, S) { if (D.phase === 'lift') D.holdLift(!!(A.has('hL') && A.has('hR')), dt); if (S.slab) S.slab.position.y = (S.gy || FL) + 0.09 + D.lift * 0.8; if (S.tv) S.tv.set(D.lift); if (S.men9) S.men9(dt, D); },
  teach(A, D) {
    const n = D.rings.length;
    if (D.phase === 'lift') { const l = { x: A.left().x, y: A.right().y + 16 }, r = { x: A.right().x, y: A.right().y + 16 }; return [l, l, r, r]; }
    if (D.phase === 'order') { const i = D.slots.indexOf(null), r = (D.alt ? D.rings.slice().sort((a, b) => ORDER2.indexOf(a) - ORDER2.indexOf(b)) : D.rings)[i]; return i < 0 ? null : [trayXY(A, trayOrder(D.rings, D.n).indexOf(r), n), slotXY(A, i, n)]; }
    if (D.phase === 'turn') { const i = D.slots.findIndex((r) => SYMS[r][D.sym[r]] !== D.truth[r]); if (i < 0) return null; const p = slotXY(A, i, n); return [{ x: p.x, y: p.y + 84 }, { x: p.x, y: p.y + 6 }]; }
    return null;
  },
  on: {
    sink(e, A) { A.snd('thud'); A.pop(A.W / 2, 164, 'הטבלה שוקעת: שני האגודלים יחד', '#FFE0B0'); },
    seat(e, A, D, S) { if (D.knows(e.r)) tell9(A, S, e.r, D.truth[e.r]); },   /* (bodkim 21: each ring tells, as it is seated, what happened: the child remembers it; the lock was a blind guess) */
    chain(e, A, D, S, X) { A.snd('chime'); try { X.sparks(TV.x, FL + 1, TV.z, 14); } catch (er) { /* */ } },
    turn(e, A, D, S) { A.snd('starPop'); if (D.alt) S.alt9 = A.t + 4; },
    open(e, A, D, S, X) { A.snd('fanfare'); A.buzz([20, 30, 40]); try { X.sparks(TV.x, FL + 1.5, TV.z, 34); } catch (er) { /* */ } A.pop(A.W / 2, 164, 'נפתח! שבעת המפתחות'); },
  },
  hint(D) { return { lift: 'החזיקו את שתי הידיות יחד: אגודל בכל צד', order: 'גררו את הטבעות לשלשלת בסדר העבודה של הבוקר', turn: 'מה קרה הבוקר? סובבו כל טבעת לסימן שלה. שכחתם? ❓' }[D.phase] || ''; },
  draw(A, D, S, X) {
    if (D.phase === 'lift') {
      const k = D.lift; if (!S.men9) { A.rr(A.W / 2 - 120, A.H / 2 - 40 - k * 60, 240, 80, 12, 'rgba(232,226,212,.95)', '#C9A43A', 3); A.disc(A.W / 2, A.H / 2 - k * 60, 16, null, '#8A6A3A', 5); }   // (the drawn slab only where nobody lifts the real one)
      for (const [x, role, who] of [[A.left().x, 'hL', friendOn(X) ? 'החבר' : 'יד שמאל'], [A.right().x, 'hR', 'יד ימין']]) { A.disc(x, A.right().y, 40, A.has(role) ? 'rgba(255,210,90,.45)' : 'rgba(40,30,20,.5)', '#E9C46A', 4); A.text('✊', x, A.right().y, { px: 28, stroke: false }); A.text(who, x, A.right().y - 56, { px: 13 }); }
      return;
    }
    const n = D.rings.length;
    for (let i = 0; i < n; i++) { const p = slotXY(A, i, n), r = D.slots[i]; A.disc(p.x, p.y, 40, r ? 'rgba(255,210,90,.3)' : 'rgba(40,30,20,.5)', '#E9C46A', 3); if (i < n - 1) A.seg({ x: p.x + 40, y: p.y }, { x: p.x + 64, y: p.y }, '#C9A43A', 5);
      if (r) { A.text(RINGS[r].ic, p.x, p.y - 18, { px: 20, stroke: false }); if (D.phase === 'turn') { const known = D.knows(r); A.text(SYMS[r][D.sym[r]], p.x, p.y + 12, { px: 22 }); A.button(p.x, p.y + 80, 24, '❓', { label: known ? 'מה קרה?' : 'שאלו את החבר', px: 18 }); } }
      else if (D.lv === 1) A.text(String(i + 1), p.x, p.y, { px: 18, c: 'rgba(255,240,200,.6)' }); }
    if (D.phase === 'order') { const T = trayOrder(D.rings, D.n), dr = A.has('ring'); T.forEach((r, i) => { if (D.slots.includes(r) || (dr && dr.data.r === r)) return; const p = trayXY(A, i, T.length); A.disc(p.x, p.y, 38, 'rgba(240,232,212,.92)', '#C9A43A', 3); A.text(RINGS[r].ic, p.x, p.y - 8, { px: 22, stroke: false }); A.text(RINGS[r].name, p.x, p.y + 50, { px: 11 }); }); if (dr) A.text(RINGS[dr.data.r].ic, dr.x, dr.y, { px: 34, stroke: false }); }
    if (S.say9 && A.t < S.say9.t) band9(A, S.say9.s); else if (S.alt9 && A.t < S.alt9) band9(A, 'כך הסדר של אבא שאול, וכך בסידור (יומא לג, א)');
    if (D.phase === 'turn') S.openB = bigBtn(A, A.right().x, A.right().y, '🔐', 'פתחו');
  },
  dbg: (D) => ({ lift: D.lift, slots: D.slots.slice(), truth: D.truth }),
});

/* ───────── ט. מסע המפתחות ───────── */
const CH = S7.chilufa;
const plaqueChoices = (Y) => { const mine = Y.sym || SYMBOLS[0]; const rest = SYMBOLS.filter((s) => s !== mine).slice(0, 3); return [mine, ...rest]; };
export const MAFTECHOT_ACT = stationAct({
  k: 'maftechot', walk: 'האולם · חילוף המשמרות',
  stand: { x: CH.in.x, z: CH.in.z }, quiet: { x0: -100, x1: -70, z0: -15, z1: 15 },
  model: (lv, n, X) => { const Y = yOf(X); const plates = (Y.keysIn && Y.keysIn.plates) || Y.plates || []; return makeMaftechot({ lv, n, friend: friendOn(X), style: Y.style, plates }); },
  place: () => ({ x: (CH.out.x + CH.in.x) / 2, y: FL + 2, z: 0 }),
  cam: () => (GOVA1 ? CHILCAM(CH) : CH.cam),
  build(A, D, S) { const gy = (x, z) => { try { const g = A.ground(x, z); return g > 0 ? g : FL; } catch (e) { return FL; } }; S.out = kohenMesh(A, { robe: '#6A5A8A', id: 'kohen-memune' });   /* (bodkim 21: a kohen, barefoot; he stood there in a coat and sandals) */ S.out.position.set(CH.out.x, gy(CH.out.x, CH.out.z), CH.out.z); S.out.rotation.y = Math.PI; S.in = kohenMesh(A); S.in.position.set(CH.in.x, gy(CH.in.x, CH.in.z), CH.in.z); if (GOVA1) S.men9 = chilufaMen(A, S, CH, gy); },
  claim(f, A, D, S, X) {
    if (D.phase === 'chain' && S.hook9) return 'mine';
    if (D.phase === 'catch' || D.phase === 'chain') return laneClaim(f, A, X);
    if (D.phase === 'plaque') { for (const b of S.pl || []) if (hitBtn(f, b)) { D.plaque(b.s); A.snd('pop'); return null; } return null; }
    if (D.phase === 'bless') { if (hitBtn(f, S.blessB)) { D.blessed(); A.snd('bell'); } return null; }
    return null;
  },
  teach(A, D, S) { return D.phase === 'chain' && S.hook9 ? [S.key9(), S.hook9()] : null; },
  frame(dt, A, D, S) {
    if (D.phase === 'chain' && S.hook9) {   /* (bodkim 21: the ring goes to the real hook: near it = in front of it) */
      const f = A.has('mine'), h = S.hook9(); S.drag9 = f ? f : null; D.hold(f && h ? clamp((D.hookAt == null ? 0.5 : D.hookAt) + Math.hypot(f.x - h.x, f.y - h.y) / 420, 0, 1) : null);
    } else if (D.phase === 'catch' || D.phase === 'chain') laneFrame(A, D);
    D.time(dt); if (S.men9) S.men9(dt, D); },
  on: {
    caught(e, A, D, S, X) { A.snd('starPop'); A.buzz([15, 20]); try { X.sparks(CH.in.x, FL + 2, CH.in.z, 18); } catch (er) { /* */ } A.pop(A.W / 2, 164, 'המפתחות בידיים שלכם'); },
    plaque(e, A, D, S) { S.pl9 = e.sym; A.pop(A.W / 2, 164, `תליתם את הלוחית ${e.sym} על הטבעת`); },
    bless(e, A, D, S, X) { A.snd('chime'); A.pop(A.W / 2, 164, '"מי ששיכן את שמו בבית הזה, הוא ישכין ביניכם אהבה…" (ברכות יב, א)'); },
    hung(e, A, D, S, X) { A.snd('fanfare'); try { X.sparks(CH.in.x, FL + 3, CH.in.z, 30); } catch (er) { /* */ } A.pop(A.W / 2, 164, 'השלשלת על הוו: מחר השער הגדול נפתח בהם'); },
    miss(e, A, D, S, X) { A.pop(A.W / 2, 164, 'היד חוזרת ומושטת שוב', '#FFE0B0'); },
  },
  hint(D) { return { catch: 'גררו את האגודל מול היד של ראש המשמרת היוצאת', plaque: 'בחרו לוחית ותלו על הטבעת', bless: 'ברכת המשמרת היוצאת לנכנסת', chain: 'גררו את המפתחות אל הוו והחזיקו רגע' }[D.phase] || ''; },
  draw(A, D, S, X) {
    const sh = D.shown(); A.text(`🗝 ${sh.list.join(' ')}${sh.more ? ' ועוד' : ''}`, A.W - 150, A.H - 30, { px: 16 });
    if (D.phase === 'catch') drawLane(A, D, '🫴', 'המשמרת היוצאת', D.over);
    if (D.phase === 'chain' && S.hook9) { const h = S.hook9(); if (h) A.disc(h.x, h.y, 34, null, '#FFD24A', 3 + Math.sin(A.t * 5)); }
    else if (D.phase === 'chain') { const L = lane(A), y = yAt(A, D.hookAt == null ? 0.5 : D.hookAt); A.seg({ x: L.x - 40, y: L.top - 30 }, { x: L.x - 40, y }, '#C9A43A', 4); A.text('🪝', L.x - 40, y, { px: 30, stroke: false }); const m = D.mine; if (m != null) A.text('🗝', L.x + 40, yAt(A, m), { px: 34, stroke: false }); else { const R = A.right(); A.text('🗝', R.x, R.y - 40, { px: 34, stroke: false }); A.hand(R.x, R.y); } }
    if (D.phase === 'plaque') { S.pl = plaqueChoices(yOf(X)).map((s, i) => ({ s, x: A.W / 2 + (i - 1.5) * 96, y: A.H / 2 + 40, r: 38 })); for (const b of S.pl) A.button(b.x, b.y, b.r, b.s, { px: 30 }); }
    if (D.phase === 'bless') S.blessB = bigBtn(A, A.right().x, A.right().y, '🙌', 'ברכו');
  },
  dbg: (D) => ({ plates: D.plates.length }),
});

export const ACTS7 = { madaf: MADAF_ACT, knafayim: KNAFAYIM_ACT, chelki: CHELKI_ACT, mafteach: MAFTEACH_ACT, maftechot: MAFTECHOT_ACT };
