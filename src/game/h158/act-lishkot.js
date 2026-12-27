/* ── build 158 ── h158/act-lishkot.js — the three chambers of rank 2 (rules: m-lishkot.js), each a short visit with its own delivery.
 *  · לשכת העצים (at its door in the women's court's NE corner): the caravan's logs come one at a time to the bench; RIGHT holds = the
 *    lens (a worm hole shows), drags it to one of three ROWS of the store, or to the side ("פסול"). A row full of one kosher kind lights
 *    gold; a wormy log cuts its row with a visible crack until it is taken out. The gold rows go to station 7 tomorrow.
 *  · לשכת הטלאים: three lambs; RIGHT = the torch and the lens (the same detail on the lamb beside it), LEFT turns the lamb in front;
 *    "✓ תמים" / "✗ מום" under each. The whole ones go to the pen for tomorrow's station 9.
 *  · לשכת הכלים: STAGE 1 — the vessels come one by one; tap a stand (front row / back row) to set it where you choose. STAGE 2 — the
 *    memune asks a silhouette; tap the stand that holds it; a back stand behind a full front one is blocked: drag the front one away
 *    first. The vessels then wait at the stations. */
import { etzimMan } from './yad158.js';   // ── bamai-3 ──
import { GOVA1 } from '../dmuyot/gova.js'; import { kliMesh } from '../dmuyot/kelim.js';   // ── bamai-2 ──
import { makeEtzim, makeTlaim, makeKelim, LK, TMUM, VESSELS } from './m-lishkot.js';
import { WOODS } from '../h157/m-maaracha.js';
import { act3d } from '../h139/act3d.js';
import { S2, lambMesh, kohenMesh, visitOf, finishAct, quiet, lift, guide, logMesh, lens , pairLens } from './kit158.js';
import { TITLES } from './plan158.js';
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-8 ──
import { cradle, stand as stand8 } from '../olam/tnu-props.js';

const ET = S2.etzim, TA = S2.tlaim, KE = S2.kelim;
const floorOf = (o) => (o.floor != null ? o.floor : 16);

export const ETZIM_ACT = {
  icon: '🪓', title: TITLES.etzim,
  walkLine: () => `${TITLES.etzim} · שיירת העצים הגיעה`,
  stand() { return { x: ET.x + 4, z: ET.z + 6, face: [ET.x, ET.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1, FL = floorOf(ET);
    const D = makeEtzim({ lv, n: visitOf(X, 'etzim') });
    let ev = 0, meshes = {}, drag = null, held = null, lensOn = null, men9 = null, cracks = []; const crackAt = {};
    const rowXZ = (r, i) => ({ x: ET.x - 4 + i * 1.4, z: ET.z - 3 + r * 2.4 });
    const bench = { x: ET.x + 4, z: ET.z + 1 }, side = { x: ET.x + 5, z: ET.z - 4 };
    const def = {
      build(A) { A.hintY = 52;
        A.model = D;
        if (TNUOT) { for (let r = 0; r < LK.ROWS; r++) { const c = cradle(A.T, 4.6, 1.9); c.position.set(ET.x - 2.6, FL, ET.z - 3 + r * 2.4); A.G.add(c); } const c = cradle(A.T, 1.7, 2.1); c.position.set(side.x, FL, side.z); A.G.add(c); }   // ── tzevet-8 ── (the rows of the store are beds of beams the logs lie on: they were brown plates)
        else for (let r = 0; r < LK.ROWS; r++) A.box(4.4, 0.1, 1.8, A.mat('#5A4A3A', { transparent: true, opacity: 0.8 }), ET.x - 2.6, FL + 0.05, ET.z - 3 + r * 2.4);
        if (!TNUOT) A.box(2.4, 0.1, 2.4, A.mat('#7A3A2A', { transparent: true, opacity: 0.7 }), side.x, FL + 0.05, side.z);
        D.logs.forEach((q) => { const g = logMesh(A, q.w, 2, 1.2); g.visible = false; meshes[q.id] = g; });
        if (GOVA1) men9 = etzimMan(A, { D, FL, bench, meshes, held: () => held, drag: () => drag });   // ── bamai-3 ──
        if (TNUOT) for (const [x, z, y, a] of [...(GOVA1 ? [] : [[ET.x + 1, ET.z - 0.6, -Math.PI / 2, 'bent']]), [ET.x - 6.4, ET.z - 4.4, Math.PI / 2, 'pickup']]) { const k = kohenMesh(A); k.position.set(x, FL, z); k.rotation.y = y; k.userData.own7 = true; k.userData.dmutAct = a; A.G.add(k); }   // ── tzevet-8 ── (the kohanim who go over the wood for worms: Middot 2:5)
        A.stand = { x: ET.x, z: ET.z };
        show();
        quiet(true, { x0: ET.x - 20, x1: ET.x + 20, z0: ET.z - 20, z1: ET.z + 20 });
      },
      cam() { return ET.cam; },
      ready(A) { A.hint = 'החזיקו את העץ: רואים אם יש תולעת. עץ נקי לשורה, עץ עם תולעת לצד'; X.line(`זמן עצי הכהנים: ${D.family} (תענית ד, ה)`, 3000); },
      claim(f, A) { if (D.done) return null; const q = D.next(); const id = logAt(A, f.x, f.y); if (!id) return null; held = id; lensOn = { x: f.x, y: f.y }; drag = null; void q; return 'log'; },
      move(f, A) { if (f.role === 'log' && Math.hypot(f.x - f.x0, f.y - f.y0) > 18) { lensOn = null; drag = { x: f.x, y: f.y - lift(f.y) }; } },
      up(f, A) {
        if (f.role !== 'log') return; const id = held; held = null; lensOn = null; const at = drag; drag = null; if (!at) return;
        const p = A.onPlane(at.x, at.y, { x: 0, y: FL, z: 0 }); if (!p) return;
        const to = target(p); if (to === 'side') { D.toSide(id); A.snd('thud'); show(); return; }
        if (to == null) return; const r = to;
        const res = D.toRow(id, r); if (res === 'full') A.pop(f.x, f.y - 80, 'השורה מלאה', '#DDE6FF'); else { A.snd(res === 'crack' ? 'crack' : 'thud'); A.buzz(res === 'crack' ? 24 : 8); }
        show();
      },
      frame(dt, A) {
        if (men9) men9(dt);
        for (; ev < D.events.length; ev++) {
          const e = D.events[ev];
          if (e.k === 'crack') crackAt[e.r] = D.logs.filter((q) => q.at).length;
          if (e.k === 'crack') A.pop(A.W / 2, 220, e.why === 'worm' ? 'תולעת! השורה נחתכה — הוציאו אותו לצד' : 'זית וגפן לא למערכה — לצד', '#FFC0A0');
          if (e.k === 'gold') { const c = rowXZ(e.r, 1); try { X.sparks(c.x, FL + 1, c.z, 20); X.play('chime'); } catch (er) { /* */ } }
          if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, 'עצים למחר'), 900); }
        }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        for (let r = 0; r < LK.ROWS; r++) { const c = A.scr(ET.x - 2.6, FL + 0.2, ET.z - 3 + r * 2.4); A.text(D.gold.includes(r) ? '✦ שורה זהובה' : D.rowCracked(r) ? '⚡ חתוכה' : `שורה ${r + 1}`, c.x - 90, c.y, { px: 13, c: D.gold.includes(r) ? '#FFD24A' : D.rowCracked(r) ? '#FF8A6A' : '#FFF6E0' }); }
        // (rule 67 round 1, Gemini: the crack spreads a little with every other log handled while the wormy one is still in it —
        //  quiet urgency without a timer, as Bridge Constructor's spreading crack)
        for (let r = 0; r < LK.ROWS; r++) if (D.rowCracked(r)) { const n = D.logs.filter((q) => q.at).length - (crackAt[r] || 0), u = Math.min(1, 0.3 + 0.17 * n), ra = rowXZ(r, -0.5), rb = rowXZ(r, 2.5), a = A.scr(ra.x, FL + 0.9, ra.z), b = A.scr(rb.x, FL + 0.9, rb.z); let px = a.x, py = a.y; for (let i = 1; i <= 8; i++) { const t = (i / 8) * u, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t + (i % 2 ? -6 : 6); A.seg({ x: px, y: py }, { x, y }, '#FF6A3A', 3 + u * 2); px = x; py = y; } }
        const s = A.scr(side.x, FL + 0.2, side.z); A.text('לצד: תולעת', s.x, s.y - 34, { px: 13, c: '#FFC0A0' });
        if (lensOn && held) { const q = D.logs.find((x) => x.id === held); lens(A, lensOn.x, lensOn.y, q.w === 'zayit' ? '🫒' : q.w === 'gefen' ? '🍇' : '🪵', q.worm || !WOODS[q.w].kosher, q.worm ? 'חור של תולעת' : `${WOODS[q.w].name}: ${WOODS[q.w].look}`, true); }
        { const nx = D.next(); if (nx && !D.done && meshes[nx.id].visible) { const p = meshes[nx.id].position, a = A.scr(p.x, p.y, p.z), bad = nx.worm || !WOODS[nx.w].kosher; if (!held) A.disc(a.x, a.y, 34 + 3 * Math.sin(A.t * 4), null, '#FFD24A', 3); if (!D.logs.some((q) => q.at)) { let b = A.scr(ET.x - 2.6, FL + 0.4, ET.z - 0.6); if (bad) b = A.scr(side.x, FL + 0.4, side.z); guide(A, a, b); } } }   // (27.12: the log to take now is ringed, and the hand shows the first drag)
        if (drag && held) { const p = A.onPlane(drag.x, drag.y, { x: 0, y: FL, z: 0 }), to = p && target(p); if (to != null) { const w = to === 'side' ? side : rowXZ(to, Math.min(LK.ROWLEN - 1, D.rows[to].length)), b = A.scr(w.x, FL + 0.4, w.z); A.disc(b.x, b.y, 30, 'rgba(255,210,90,.3)', to === 'side' ? '#FFC0A0' : '#FFD24A', 3); } }
        if (drag && !men9) A.text('🪵', drag.x, drag.y, { px: 34, stroke: false });
        A.text(`${D.family} · נשארו ${D.logs.filter((q) => !q.at).length}`, A.W / 2, 106, { px: 15 });
      },
      at() { return { x: ET.x, y: FL + 2, z: ET.z }; },
      dbg() { return { gold: D.gold, cracks: D.cracks, left: D.logs.filter((q) => !q.at).length, pts: D.pts, done: D.done }; },
      dispose() { quiet(false); },
    };
    function show() {
      const nx = D.next();
      for (const q of D.logs) { const g = meshes[q.id]; if (q.at && q.at.startsWith('row')) { const r = +q.at.slice(3), i = D.rows[r].indexOf(q); const p = rowXZ(r, i); g.visible = true; g.position.set(p.x, FL + 0.3, p.z); g.rotation.set(0, Math.PI / 2, Math.PI / 2); } else if (q.at === 'side') { g.visible = true; g.position.set(side.x + (D.side.indexOf(q) % 3) * 0.3 - 0.3, FL + 0.3 + Math.floor(D.side.indexOf(q) / 3) * 0.3, side.z); } else if (q === nx) { g.visible = true; g.position.set(bench.x, FL + 0.9, bench.z); g.rotation.set(0, 0, Math.PI / 2); } else g.visible = false; }
      void cracks;
    }
    /* where a log let go here would go: a row (the nearest, with a wide margin), the side, or nowhere */
    function target(p) { if (Math.hypot(p.x - side.x, p.z - side.z) < 2.8) return 'side'; const u = (p.z - (ET.z - 3)) / 2.4; return p.x > ET.x + 1.6 || u < -1.6 || u > LK.ROWS + 0.4 ? null : Math.max(0, Math.min(LK.ROWS - 1, Math.round(u))); }
    function logAt(A, x, y) { let best = null, bd = 76; for (const q of D.logs) { if (q.at === 'side') continue; const g = meshes[q.id]; if (!g.visible) continue; const s = A.scr(g.position.x, g.position.y, g.position.z), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = q.id; } } return best; }
    const act = act3d(m, X, def);
    act.bot = () => ({ D });
    return act;
  },
};

const SPOTL = { ozen: [0.98, 1.6, 0.36], ein: [1.25, 1.42, 0.22], safa: [1.45, 1.22, 0], regel: [0.6, 0.12, 0.35] };
const ICON = { ozen: '👂', ein: '👁', safa: '👄', regel: '🦶' };
export const TLAIM_ACT = {
  icon: '🐏', title: TITLES.tlaim,
  walkLine: () => `${TITLES.tlaim} · הטלה של מחר: ארבעה ימים קודם שחיטה`,
  stand() { return { x: TA.x + 4, z: TA.z + 4, face: [TA.x, TA.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1, FL = floorOf(TA);
    const D = makeTlaim({ lv, n: visitOf(X, 'tlaim') });
    let ev = 0, lambs = [], cur = 0, tor = null, man9 = null;
    const def = {
      build(A) { A.hintY = 52; A.model = D; D.flock.forEach((q, i) => { const l = lambMesh(A, { old: true }); l.position.set(TA.x - 4 + i * 4, FL, TA.z); l.rotation.y = -Math.PI / 2; if (q.mum === 'ozen') l.userData.ears[0].scale.set(1, 1, 0.55); lambs.push(l); }); A.stand = { x: TA.x, z: TA.z };
        // ── bamai-2 ── (the torch searched the lamb by itself: a kohen kneels behind it, one hand on its back, the other on its neck; he goes from lamb to lamb)
        if (GOVA1) { const k = kohenMesh(A), H = { R: new A.T.Vector3(), L: new A.T.Vector3(), palm: true }; k.userData.own7 = true; k.userData.dmutAct = 'kneel'; k.position.set(TA.x - 4, FL, TA.z - 1.35); k.rotation.y = 0; man9 = k; k.userData.dmutReach = () => { const l = lambs[cur]; if (!l || Math.abs(k.position.x - l.position.x) > 0.3) return null; H.L.set(l.position.x + 0.5, FL + 1.6, TA.z - 0.1); H.R.set(l.position.x - 0.35, FL + 1.66, TA.z - 0.1); return H; }; } quiet(true, { x0: TA.x - 15, x1: TA.x + 15, z0: TA.z - 15, z1: TA.z + 15 }); },
      cam() { return TA.cam; },
      ready(A) { A.hint = lv >= 2 ? 'ימין: אבוקה ועדשה. שמאל: לסובב — יש מום שרואים רק מצד אחד. סמנו כל טלה' : 'ימין: אבוקה ועדשה, והשוו לטלה השכן. סמנו כל טלה: תמים או מום'; },
      claim(f, A) {
        if (D.done) return null;
        for (let i = 0; i < lambs.length; i++) { const b = btnXY(A, i); if (D.flock[i].marked) continue; if (Math.hypot(f.x - b.t.x, f.y - b.t.y) < 34) { mark(A, i, 'tamim'); return null; } if (Math.hypot(f.x - b.m.x, f.y - b.m.y) < 34) { mark(A, i, 'mum'); return null; } }
        if (f.x < A.W * 0.25) { f.data = { y0: lambs[cur].rotation.y }; return 'turn'; }
        const i = lambAt(A, f.x, f.y); if (i >= 0) cur = i; tor = { x: f.x, y: f.y }; return 'torch';
      },
      move(f, A) { if (f.role === 'turn') lambs[cur].rotation.y = f.data.y0 + (f.x - f.x0) / 70; if (f.role === 'torch') tor = { x: f.x, y: f.y }; },
      up(f) { if (f.role === 'torch') tor = null; },
      frame(dt, A) {
        if (man9 && lambs[cur]) { const dx = lambs[cur].position.x - man9.position.x, m = Math.abs(dx) > 0.08; man9.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 3); man9.rotation.y = m ? Math.sign(dx) * Math.PI / 2 : 0; man9.userData.dmutAct = m ? null : 'kneel'; }
        for (; ev < D.events.length; ev++) { const e = D.events[ev]; if (e.k === 'magnify') { A.snd('find'); A.buzz(12); } if (e.k === 'wrongMark') A.pop(A.W / 2, 220, e.mum ? 'הממונה: יש בו מום — ' + TMUM[e.mum] : 'בדקו שוב: אין בו מום', '#FFC0A0'); if (e.k === 'marked') { const l = lambs[e.i]; try { X.sparks(l.position.x, FL + 2, l.position.z, e.say === 'tamim' ? 14 : 4); } catch (er) { /* */ } } if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, 'טלה בדוק בדיר'), 900); } }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        for (let i = 0; i < lambs.length; i++) { const b = btnXY(A, i), q = D.flock[i]; if (q.marked) { A.text(q.marked === 'tamim' ? '✓ תמים — לדיר' : '✗ מום', b.t.x + 35, b.t.y, { px: 14, c: q.marked === 'tamim' ? '#CFF0C0' : '#FFC0A0' }); continue; } A.button(b.t.x, b.t.y, 26, '✓', { px: 18, line: i === cur ? '#FFD24A' : undefined }); A.button(b.m.x, b.m.y, 26, '✗', { px: 18 }); }
        if (tor) { A.disc(tor.x, tor.y, 40, 'rgba(255,220,150,.16)', 'rgba(255,233,160,.9)', 3); const s = spotAt(A, cur, tor); if (s) { const mum = D.lens(cur, s, sideOf(cur)); const nb = cur === 0 ? 1 : cur - 1; const m2 = D.lens(nb, s, sideOf(nb)); { const w = worldSpot(cur, s), fq = A.scr(w.x, w.y, w.z); pairLens(A, tor.x, tor.y, ICON[s], !!mum, mum ? TMUM[mum] : 'השוו: זה מול השכן', !!m2, fq); } } }
        A.text(`סומנו ${D.flock.filter((q) => q.marked).length} מתוך 3`, A.W / 2, 106, { px: 15 });
      },
      at() { return { x: TA.x, y: FL + 2, z: TA.z }; },
      dbg() { return { marks: D.flock.map((q) => q.marked || null), wrong: D.wrong, pts: D.pts, done: D.done }; },
      dispose() { quiet(false); },
    };
    function mark(A, i, say) { const r = D.mark(i, say); A.snd(r === 'right' ? 'chime' : 'ui'); }
    function btnXY(A, i) { const l = lambs[i], s = A.scr(l.position.x, FL - 0.3, l.position.z); const y = Math.min(A.H - 32, s.y + 30), x = Math.max(70, Math.min(A.W - 70, s.x)); return { t: { x: x - 32, y }, m: { x: x + 32, y } }; }   // (27.12: never below the edge)
    function lambAt(A, x, y) { let best = -1, bd = 90; lambs.forEach((l, i) => { const s = A.scr(l.position.x, FL + 1, l.position.z), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = i; } }); return best; }
    function worldSpot(i, s) { const l = lambs[i], [lx, ly, lz] = SPOTL[s], a = l.rotation.y; const c = Math.cos(a), si = Math.sin(a); return { x: l.position.x + lx * c + lz * si, y: FL + ly, z: l.position.z - lx * si + lz * c }; }
    function spotAt(A, i, p) { let best = null, bd = 40; for (const s of Object.keys(SPOTL)) { const w = worldSpot(i, s), q = A.scr(w.x, w.y, w.z), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = s; } } return best; }
    function sideOf(i) { const a = lambs[i].rotation.y + Math.PI / 2; return a > 0.6 ? 1 : a < -0.6 ? -1 : 0; }
    const act = act3d(m, X, def);
    act.bot = () => ({ D });
    return act;
  },
};

const KLI9 = { mizrak: ['42-mizrak-v3', { h: 0.75 }], machta: ['43-machta-v3', { h: 0.45 }], magrefa: ['55-magrefa-v3', { h: 1.5 }], kos: ['51-sefel-v3', { h: 0.7, metal: 1 }], kaf: ['46-kaf-v4', { h: 0.5 }], sakin: ['56-sakin-v3', { h: 0.9 }] };   // ── bamai-2 ──
export const KELIM_ACT = {
  icon: '🏺', title: TITLES.kelim,
  walkLine: () => `${TITLES.kelim} · "והוציאו משם תשעים ושלשה כלי כסף וכלי זהב"`,
  stand() { return { x: KE.x + 4, z: KE.z + 5, face: [KE.x, KE.z] }; },
  prepare() {},
  make(m, X) {
    let blockCue = null;
    const lv = m.lv | 0 || 1, FL = floorOf(KE);
    const D = makeKelim({ lv, n: visitOf(X, 'kelim') });
    let ev = 0, drag = null, held = null, man9 = null; const real9 = {};
    const slotXZ = (s) => ({ x: KE.x - (D.cols - 1) * 1.0 + (+s.slice(1)) * 2.0,   /* (round 2, Gemini: a fixed gap between stands) */ z: KE.z + (s[0] === 'f' ? 1.4 : -1.4) });
    const allSlots = () => { const o = []; for (let c = 0; c < D.cols; c++) o.push('f' + c, 'b' + c); return o; };
    const def = {
      build(A) { A.hintY = 52; A.model = D; for (const s of allSlots()) { const p = slotXZ(s); if (TNUOT) { const g = stand8(A.T, 2.02, 1.1, s[0] === 'f' ? 0.9 : 1.4); g.position.set(p.x, FL, p.z); A.G.add(g); continue; } A.box(1.3, s[0] === 'f' ? 0.9 : 1.4, 1.1, A.mat(s[0] === 'f' ? '#6B5A44' : '#54463A'), p.x, FL + (s[0] === 'f' ? 0.45 : 0.7), p.z); } A.stand = { x: KE.x, z: KE.z };
        // ── bamai-2 ── (the vessels were letters drawn over the stands: now they stand there themselves, and the kohen brings them one by one)
        if (GOVA1) { const k = kohenMesh(A), H = { R: new A.T.Vector3(), L: new A.T.Vector3() }; k.userData.own7 = true; k.userData.dmutAct = 'idle'; k.position.set(KE.x + D.cols * 1.0 + 0.9, FL, KE.z + 2.2); k.rotation.y = -Math.PI * 0.3; man9 = k; k.userData.dmutReach = () => { k.localToWorld(H.R.set(-0.3, 2.05, 0.85)); k.localToWorld(H.L.set(0.3, 2.05, 0.85)); return H; };
          D.list.forEach((q) => { try { const v = kliMesh(...KLI9[q.v]); v.visible = false; A.G.add(v); real9[q.id] = v; v.userData.kli.ready.then(() => { v.updateMatrixWorld(true); const z = new A.T.Box3().setFromObject(v).getSize(new A.T.Vector3()), w = Math.max(z.x, z.z); if (w > 1.2) v.scale.setScalar(1.2 / w); }).catch(() => {}); } catch (e) { /* */ } }); }
        quiet(true, { x0: KE.x - 15, x1: KE.x + 15, z0: KE.z - 12, z1: KE.z + 12 }); },
      cam() { const f = D.cols / 7, [x, y, z] = KE.cam.aim, e = KE.cam.eye; return { eye: [x + (e[0] - x) * f, y + (e[1] - y) * f, z + (e[2] - z) * f], aim: KE.cam.aim }; },
      ready(A) { A.hint = 'הקישו על מקום פנוי: הכלי יונח שם. כלי מקדימה חוסם את זה שמאחוריו'; },
      claim(f, A) {
        if (D.done) return null;
        const s = slotAt(A, f.x, f.y);
        if (D.phase === 'arrange') { if (!s) return null; const q = D.list.find((x) => !x.slot); if (q && D.free(s)) { D.place(q.id, s); A.snd('thud'); A.buzz(6); } return null; }
        if (!s) return null;
        if (D.slots[s] && D.blocked(s)) { A.pop(f.x, f.y - 70, 'חסום: הזיזו הצידה את הכלי שלפניו', '#DDE6FF'); blockCue = { s: 'f' + s.slice(1), t: A.t }; A.snd('ui'); A.buzz(12); return null; }   // (rule 67 round 1, both tools: the blocker pulses, an arrow shows it slides aside)
        if (D.slots[s]) { held = s; drag = { x: f.x, y: f.y - lift(f.y) }; return 'v'; }
        return null;
      },
      move(f) { if (f.role === 'v') drag = { x: f.x, y: f.y - lift(f.y) }; },
      up(f, A) {
        if (f.role !== 'v') return; const at = drag; drag = null; const s0 = held; held = null; if (!at) return;
        const moved = Math.hypot(f.x - f.x0, f.y - f.y0) > 30;
        if (!moved) { const r = D.take(s0); if (r === 'wrong') A.pop(f.x, f.y - 70, 'לא זה הכלי שהממונה ביקש', '#DDE6FF'); else if (r) { A.snd('chime'); A.buzz(10); } return; }
        const s = slotAt(A, at.x, at.y); if (s && D.free(s)) { D.place(D.slots[s0], s); A.snd('thud'); }
      },
      frame(dt, A) { for (; ev < D.events.length; ev++) { const e = D.events[ev]; if (e.k === 'fetchStart') { A.hint = 'הממונה מבקש כלי. הקישו עליו. אם כלי אחר חוסם אותו, גררו את החוסם הצידה'; A.snd('bell'); } if (e.k === 'fetched') { try { X.sparks(KE.x, FL + 2, KE.z, 10); } catch (er) { /* */ } } if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, 'הכלים בעמדות'), 900); } } A.drain(D, () => A.at()); },
      draw(g, A) {
        if (man9) {
          const nx = D.phase === 'arrange' ? D.list.find((x) => !x.slot) : null, at = new Map(); for (const s of allSlots()) if (D.slots[s]) at.set(D.slots[s], s);
          for (const q of D.list) { const v = real9[q.id]; if (!v) continue; const s = at.get(q.id); v.visible = !!s || q === nx; if (q === nx) { const w = man9.localToWorld(new A.T.Vector3(0, 1.95, 0.95)); v.position.copy(w); } else if (s) { const p = slotXZ(s); if (drag && held === s) { const w = A.onPlane(drag.x, drag.y, { x: 0, y: FL + 1.6, z: 0 }); if (w) v.position.set(w.x, FL + 1.6, w.z); } else v.position.set(p.x, FL + (s[0] === 'f' ? 0.93 : 1.43), p.z); } }
        }
        for (const s of allSlots()) { const id = D.slots[s]; const p = slotXZ(s), q = A.scr(p.x, FL + (s[0] === 'f' ? 1.2 : 1.7), p.z); if (id && real9[id]) { /* (the vessel itself) */ } else if (id) { const v = D.list.find((x) => x.id === id).v; A.text(VESSELS[v].icon, q.x, q.y - (TNUOT ? 14 : 0), { px: TNUOT ? 52 : 26, stroke: false, c: D.blocked(s) && D.phase === 'fetch' ? '#999' : '#FFF' }); } else if (D.phase === 'arrange') { const r = 11 + 2 * Math.sin(A.t * 4 + p.x); A.disc(q.x, q.y, r, 'rgba(255,210,90,.28)', '#FFD24A', 2); } else A.disc(q.x, q.y, 8, 'rgba(255,255,255,.15)'); }
        if (D.phase === 'arrange') { const q = D.list.find((x) => !x.slot); if (q) { const R = A.right(); if (!real9[q.id]) A.text(VESSELS[q.v].icon, R.x, R.y, { px: TNUOT ? 64 : 40, stroke: false }); if (man9) { const w = man9.localToWorld(new A.T.Vector3(0, 1.95, 0.95)), h = A.scr(w.x, w.y, w.z); A.text(VESSELS[q.v].name, h.x, h.y - 56, { px: 15, c: '#FFE9A0' }); if (!D.list.some((x) => x.slot)) { const p = slotXZ('b' + (D.cols - 3)); guide(A, h, A.scr(p.x, FL + 1.7, p.z)); } } else A.text(VESSELS[q.v].name, R.x, R.y + 36, { px: 14 }); } A.text(`סודרו ${D.list.filter((x) => x.slot).length} מתוך ${D.list.length}`, A.W / 2, 106, { px: 15 }); }
        if (D.phase === 'fetch' && !D.done) { const a = D.asks[D.ai]; A.rr(A.W / 2 - 150, 94, 300, 40, 18, 'rgba(30,20,10,.75)', '#FFD24A', 2); A.text(`הממונה: ${VESSELS[a].icon} ${VESSELS[a].name} · ${D.ai + 1} מתוך 3`, A.W / 2, 114, { px: 18, c: '#FFE9A0' }); }
        if (drag && held) { const id = D.slots[held]; if (id && !real9[id]) A.text(VESSELS[D.list.find((x) => x.id === id).v].icon, drag.x, drag.y, { px: 30, stroke: false }); }
        if (blockCue && A.t - blockCue.t < 1.6 && D.slots[blockCue.s]) { const p = slotXZ(blockCue.s), q = A.scr(p.x, FL + 1.2, p.z), k = 0.5 + 0.5 * Math.sin((A.t - blockCue.t) * 10); A.disc(q.x, q.y, 24 + 5 * k, 'rgba(255,210,90,.22)', '#FFD24A', 4); A.text('⬅ ➡', q.x, q.y - 46 - 4 * k, { px: 22, c: '#FFE9A0' }); A.text('גררו הצידה', q.x, q.y + 40, { px: 14, c: '#FFE9A0' }); }   /* (round 2, Gemini: shorter, the arrows over the vessel so they never cover its neighbour) */
        if (drag && held) for (const s of allSlots()) if (D.free(s)) { const p = slotXZ(s), q = A.scr(p.x, FL + 1.2, p.z); A.disc(q.x, q.y, 14, 'rgba(160,230,140,.25)', '#9FD08A', 2); }
      },
      at() { return { x: KE.x, y: FL + 2, z: KE.z }; },
      dbg() { return { phase: D.phase, placed: D.list.filter((x) => x.slot).length, ai: D.ai, pts: D.pts, done: D.done }; },
      dispose() { quiet(false); },
    };
    function slotAt(A, x, y) { let best = null, bd = 40; for (const s of allSlots()) { const p = slotXZ(s), q = A.scr(p.x, FL + (s[0] === 'f' ? 1.2 : 1.7), p.z), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = s; } } return best; }
    void kohenMesh;
    const act = act3d(m, X, def);
    act.bot = () => ({ D });
    return act;
  },
};
