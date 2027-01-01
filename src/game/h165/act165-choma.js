/* ── build 165 ── h165/act165-choma.js — minigame ג "חומת הענקים" in the world (spec v7 §5; the rules: m165-choma.js).
 * The wall's row at its station (h139's facesOf: sw / s / e, level B the corner sw:corner); the camera in front, 15°, the whole row in
 * sight. THE MATERIAL IS THE INTERFACE: the giant stone swinging on the crane's rope, the course below with its joints (dark seams), the
 * missing stones in transparent gold, a tied joint locking with a thud and a gold ring, an open one shivering with a hair crack through
 * two courses, the pressure points bulging and leaking dust (level C).
 *  · the pile (top): tap a stone, the crane's hook takes it. Longs are few: what to keep for the next course is the decision.
 *  · LEFT (0–288, relative): the crane's arm along the wall; a counter-move calms the swing. Level B: the arrow (64 dp) turns the face.
 *  · RIGHT (352–640, relative): drag DOWN lowers the stone. It lands when its middle is within 48 dp of a place and its sideways speed is
 *    under half a unit a second (else it rises again, free; the third time = a scratch). Landing while it still swings = "הנחה בתנופה".
 *    THE TIGHTENING, in the same move: the same finger goes on SIDEWAYS without lifting, and the stone locks to its neighbour (a jagged
 *    stone wants the slide twice its length). A tap on the last stone takes it back, free. The caravan's wagon: a stone more (no 40).
 *  · after the course with "my stone": the chisel round it (one drag around) — the Herodian margin. Level B's last: the lead. */
import { HERO_K } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { makeCh, CH } from './m165-choma.js';
import { act3d, DP } from '../h139/act3d.js';
import { facesOf, UNIT, COURSE_H } from '../h139/act-choma.js';
import { BOOK } from '../world/grid.js';
import { slice1On } from './slice1-bkia.js';   // ── prusa1 ──
import { makeSlice1Ch } from './slice1-choma.js';   // ── prusa1 ── the wall in the living world: a real tripod and rope, the winch's men, יואב (?slice1=0: as 165) ── /prusa1 ──

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
const ZONE = { L: 288, R: 352 };
const CUTN = HERO_K < 1 ? 20 : 30;   // (bamai-2: a short row is seen from nearer, its men are people and not specks)
export const CHOMA165_ACT = {
  icon: '🧱', title: 'חומת הענקים',
  walkLine: () => 'אל החומה: מניחים נדבך של אבני ענק',
  stand(m, X) { const w = X.M.stationOf('choma') || { station: 'sw:wall' }, e = ST(w.station) || ST('sw:wall'); const dx = e.x < -250 ? 10 : e.x > 250 ? -10 : 0, dz = Math.abs(e.x) > 250 ? 0 : -10; return { x: e.x + dx, z: e.z + dz, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, FC = null, foot = 0, base = 0;
    const cfg = X.M && X.M.cfgOf ? X.M.cfgOf('choma', m.lv) : 0;
    const S = { hook: null, arm: 2, th: 0, w: 0, h: 2.2, h0: 2.2, landed: null, fails: 0, ref: null, meshes: {}, cracks: [], rings: [], caravan: false, sign: null, lead: null, ended: false, armV: 0, lastArm: 2, idle: 0 };
    let SL = null;   // ── prusa1 ──
    const def = {
      build(A) {
        const region = A.region === 'n' ? 'sw' : A.region;
        const mine = X.M && X.M.mineFor ? X.M.mineFor(region) : null;
        const press = X.M && X.M.pressFor ? X.M.pressFor(region) : [];
        M = makeCh({ lv: A.lv, region, cfg, mine, extraPress: press }); A.model = M;
        FC = facesOf(A.lv, region, A.lv === 2 ? 8 : M.C.len);
        const R = X.M.st.regions[region]; base = A.lv === 2 ? 0 : (R ? R.courses | 0 : 0);
        const f = FC.A, L0 = (A.lv === 2 ? 8 : M.C.len) * UNIT, mid = { x: f.o.x + f.dir.x * L0 / 2, z: f.o.z + f.dir.z * L0 / 2 };
        foot = A.ground(mid.x, mid.z); A.stand = mid;
        for (const k of Object.keys(FC)) { const F = FC[k], cx = F.o.x + F.dir.x * L0 / 2, cz = F.o.z + F.dir.z * L0 / 2; if (A.lv === 2 || base === 0) A.box(Math.abs(F.dir.x) * L0 + Math.abs(F.dir.z) * UNIT + 0.01, 0.6, Math.abs(F.dir.z) * L0 + Math.abs(F.dir.x) * UNIT + 0.01, A.mat('#8C7E66'), cx - F.n.x * UNIT / 2, foot + 0.3, cz - F.n.z * UNIT / 2); }
        A.hang = A.box(1, COURSE_H - 0.12, UNIT * 0.98, A.mat('#E2D6BA', { flatShading: true })); A.hang.visible = false;
        S.arm = (A.lv === 2 ? 4 : M.C.len / 2);
        if (slice1On()) try { SL = makeSlice1Ch(A, X); } catch (e) { SL = null; }   // ── prusa1 ──
      },
      cam(A) { return camOf(A); },
      dispose() { try { SL && SL.dispose(); } catch (e) { /* */ } },   // ── prusa1 ──
      ready(A) {
        A.hint = 'הקישו על אבן בערימה. הארוכות מעטות: מה לשמור לנדבך הבא?';
        A.hintY = A.H - 122; A.hintW = 440;   // the hint between the wall and the pile: over the wall it hid the hanging stone
        A.bot = { pile: (i) => pileAt(A, i), place: (u) => unitScr(A, M.row, M.k, u, 1), arm: () => ({ x: 140, y: 200 }), drop: () => ({ x: 500, y: 200 }), last: () => lastScr(A), turn: () => turnAt(A), caravan: () => caravanAt(A), mine: () => mineScr(A), S: () => S };
      },
      claim(f, A) {
        if (!M) return null; S.idle = 0;
        if (S.lead) { if (f.x >= ZONE.R) { S.lead.ref = S.lead.k; return 'lead'; } return null; }
        // the signature is an invitation, not a gate (rule 67, Gemini): near "my stone" a drag signs; play goes on meanwhile. Once the
        // wall is done, any other tap ends the visit unsigned (the stone stays in the wall, without its frame)
        if (S.sign && !S.sign.done) { const c = mineScr(A); if (c && !S.hook && A.dist(f, c) <= (M.done ? 120 : 70)) { S.sign.path = [{ x: f.x, y: f.y }]; return 'sign'; } if (M.done) { S.sign.done = true; S.sign.skipped = true; maybeEnd(A); return null; } }
        if (M.done) return null;
        if (S.caravan) { for (const [len, p] of [[3, caravanAt(A, -1)], [2, caravanAt(A, 1)]]) if (A.dist(f, p) <= 34) { f.data = { len }; return 'ask'; } S.caravan = false; return null; }
        if (A.dist(f, caravanAt(A)) <= 34) return 'caravan';
        if (M.lv === 2 && A.dist(f, turnAt(A)) <= 34) return 'turn';
        // the last stone: tap = back to the pile
        const last = lastScr(A); if (last && !S.hook && A.dist(f, last) <= 40) return 'undo';
        // the pile
        if (!S.hook) { for (let i = 0; i < M.pile.length; i++) if (A.dist(f, pileAt(A, i)) <= 30) { f.data = { id: M.pile[i].id }; return 'pick'; } }
        if (f.x <= ZONE.L && S.hook) { S.ref = { arm: S.arm }; return 'arm'; }
        if (f.x >= ZONE.R && S.hook) { S.ref = { h: S.h, x: f.x }; f.data = { slid: false }; return 'drop'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'arm') { const U = unitPx(A); S.arm = Math.max(0, Math.min(rowLen(), S.ref.arm + (f.x - f.x0) / U)); }
        else if (f.role === 'drop') {
          if (!S.landed) { S.h = Math.max(0, S.ref.h - (f.y - f.y0) / 40); if (S.h <= 0.001) land(A, f); }
          else if (!f.data.slid) { const jag = S.hook && S.hook.q === 'jag', d = Math.abs(f.x - S.landed.x0); if (jag && d >= 24 && !f.data.grind) { f.data.grind = true; A.snd('scrape'); A.buzz(10); A.hint = 'אבן משוננת: היא נגררת על השכנה. המשיכו להחליק'; try { const q = A.at(); X.dust(q.x, q.y, q.z, 5, 1.5); } catch (er) { /* */ } } if (d >= (jag ? 48 : 24)) { f.data.slid = true; tighten(A, Math.sign(f.x - S.landed.x0)); } }   // a jagged stone needs the slide twice as long (spec v7 §5; rule 67, ChatGPT)
        } else if (f.role === 'sign') { S.sign.path.push({ x: f.x, y: f.y }); }
        else if (f.role === 'lead') { S.lead.k = Math.max(0, Math.min(1.2, S.lead.ref + (f.y - f.y0) / 150)); }
      },
      up(f, A) {
        if (f.role === 'pick') { try { SL && SL.event('pick'); } catch (er) { /* */ } S.hook = M.pile.find((t) => t.id === f.data.id); S.h = S.h0; S.th = 0.35; S.w = 0; A.snd('rope'); A.hint = 'שמאל: הזרוע. ימין: למטה להורדה, ובלי להרים הצידה להידוק'; return; }
        if (f.role === 'drop' && S.landed && !f.data.slid) { A.hint = 'האבן נחתה. גררו הצידה (ימין) כדי להדק אותה אל שכנתה'; return; }
        if (f.role === 'undo') { if (M.undo()) { A.snd('tap'); A.hint = 'האבן חזרה לערימה'; } return; }
        if (f.role === 'caravan') { S.caravan = true; return; }
        if (f.role === 'ask') { M.ask(f.data.len); S.caravan = false; A.snd('rope'); A.hint = 'אבן מהשיירה: הנדבך הזה בלי ה-40'; return; }
        if (f.role === 'turn') { M.turn(); A.snd('tap'); const c = camOf(A); try { X.shot(c.eye, c.aim, 0.4); } catch (e) { /* */ } return; }
        if (f.role === 'sign') { const c = mineScr(A); if (c && S.sign.path.length > 8) { const a0 = Math.atan2(S.sign.path[0].y - c.y, S.sign.path[0].x - c.x); let turn = 0, a = a0; for (const p of S.sign.path) { const b = Math.atan2(p.y - c.y, p.x - c.x); let d = b - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn += d; a = b; } if (Math.abs(turn) > Math.PI * 1.5) { M.sign(); S.sign.done = true; A.snd('chisel'); try { const q = mineWorld(A); X.sparks(q.x, q.y, q.z, 18); X.dust(q.x, q.y, q.z, 10, 2); } catch (e) { /* */ } A.hint = 'המסגרת ההרודיאנית נחקקה סביב האבן שלכם'; maybeEnd(A); return; } } A.hint = 'העבירו את האזמל מסביב לאבן, סיבוב אחד'; return; }
        if (f.role === 'lead') { const ok = M.lead(S.lead.k); A.snd(ok ? 'good' : 'splash'); if (ok) { try { X.hit(A.at(), 'gold', { text: 'עופרת', lift: 1.2 }); } catch (e) { /* */ } } S.lead = null; maybeEnd(A); }
      },
      frame(dt, A) {
        if (!M) return;
        S.idle += dt;
        // the crane: the arm's acceleration swings the hanging stone (a damped pendulum, slower for a long one)
        const armV = (S.arm - S.lastArm) / Math.max(dt, 1e-3); const acc = (armV - S.armV) / Math.max(dt, 1e-3); S.armV = armV; S.lastArm = S.arm;
        if (S.hook && !S.landed) { const L = S.hook.len === 3 ? 2.2 : S.hook.len === 1 ? 1.2 : 1.6, g = 9.8 / UNIT; S.w += (-(g / L) * Math.sin(S.th) - 0.35 * S.w - Math.max(-6, Math.min(6, acc)) / L * 0.15) * dt; S.th += S.w * dt; }
        const out = A.drain(M, (e) => (e.at != null ? unitWorld(A, M.row, M.k, e.at, 1) : null));
        for (const e of out) {
          if (e.k === 'locked') { try { SL && SL.event('locked'); } catch (er) { /* */ } const p = unitScr(A, M.row, M.k, e.at, 0.5); S.rings.push({ ...p, t: 0 }); A.pop(p.x, p.y - 30, 'ננעל!', '#FFE07A'); A.snd('thud'); A.buzz(18); try { const q = unitWorld(A, M.row, M.k, e.at, 0.5); X.dust(q.x, q.y, q.z, 8, 2); } catch (er) { /* */ } }
          if (e.k === 'open') { try { SL && SL.event('open'); } catch (er) { /* */ } S.cracks.push({ row: M.row, k: M.k, at: e.at, t: 0 }); A.snd('crack'); A.buzz(8); A.hint = 'תפר פתוח מעל תפר: סדק שיער ואבק. שלושה כאלה זה מעל זה, והנדבך גולש'; }
          if (e.k === 'calm') { A.snd('thud'); A.buzz(25); A.hint = 'הקושרת נכנסה: הבליטה נרגעה, האבק נפסק'; }
          if (e.k === 'goldWave') { try { X.perfect('נדבך שלם!', A.at()); } catch (er) { /* */ } }
          if (e.k === 'courseDone') { try { SL && SL.event('course'); } catch (er) { /* */ } S.cracks.forEach((c) => (c.old = true)); const c = camOf(A); try { X.shot(c.eye, c.aim, 0.8); } catch (er) { /* */ } if (!S.sign && M.mine && M.wall.some((cc) => cc.stones.some((t) => t.mine))) { S.sign = { done: false, path: [] }; A.hint = 'האבן שלכם בחומה! העבירו אזמל מסביב לה (אפשר גם אחר כך)'; } }
          if (e.k === 'wallDone') { try { SL && SL.event('wall'); } catch (er) { /* */ } if (S.sign && !S.sign.done) A.hint = 'החומה עומדת! העבירו אזמל סביב האבן שלכם, או הקישו בכל מקום לסיום'; if (M.lv === 2) { S.lead = { k: 0, ref: 0 }; A.hint = 'גימור: יוצקים עופרת לחריץ ההדק. ימין: משכו למטה, ועוצרים כשהיא מבריקה'; } maybeEnd(A); }
        }
        for (const r of S.rings) r.t += dt; S.rings = S.rings.filter((r) => r.t < 0.8);
        syncMeshes(A);
        if (SL) try { const row = M.cur(), F = FC[row.face] || FC.A; SL.frame(dt, { F, unit: UNIT, ground: foot, top: foot + 0.6 + (base + M.k) * COURSE_H, hookU: S.hook ? hangX() : S.arm, rowStart: rowStart(), rowLen: rowLen() - rowStart(), hang: S.hook ? A.hang : null, done: M.done }); } catch (e) { /* */ }   // ── prusa1 ──
      },
      draw(g, A) {
        if (!M) return;
        // the course below: its joints (dark seams); the missing stones of this course in transparent gold
        for (let r = 0; r < M.rows.length; r++) {
          const row = M.rows[r], below = M.below(row.face);
          for (const p of below) { const a = unitScr(A, r, M.k, p, 0), b = unitScr(A, r, M.k, p, -0.9); A.seg(a, b, 'rgba(25,16,8,.85)', 6); }
          for (const [a0, b0] of M.gaps(r)) quad(A, r, M.k, a0, b0, 'rgba(255,214,90,.16)', 'rgba(255,214,90,.55)');
        }
        // the laid stones' seams and the hair cracks of open joints (through two courses)
        for (const c of S.cracks) { const a = unitScr(A, c.row, c.k, c.at, 1), b = unitScr(A, c.row, c.k, c.at, -1); const j = c.old ? 0 : Math.sin(A.t * 50) * 2; A.seg({ x: a.x + j, y: a.y }, { x: b.x - j, y: b.y }, 'rgba(30,18,8,.9)', 2, [3, 2]); }
        for (const r of S.rings) A.disc(r.x, r.y, 14 + 30 * r.t, null, '#FFD24A', 4 * (1 - r.t));
        // level C: the pressure points (a bulge leaking dust) on the course's base
        for (const u of M.press) { const covered = !!M.covered[u], p = unitScr(A, 0, M.k, u + 0.5, 0.15); if (covered) { A.disc(p.x, p.y, 8, 'rgba(200,190,160,.6)'); continue; } const k = 0.5 + 0.5 * Math.sin(A.t * 5 + u); A.disc(p.x, p.y, 14 + 5 * k, 'rgba(120,80,50,.55)', '#E8A070', 3); for (let i = 0; i < 3; i++) A.disc(p.x - 6 + i * 6, p.y + 12 + ((A.t * 30 + i * 9) % 18), 2.5, 'rgba(220,200,160,.8)'); }
        // the hanging stone (on the crane's rope) and its landing shadow
        if (S.hook) {
          const x = hangX(), y = S.landed ? 0 : S.h, top = unitScr(A, M.row, M.k, S.arm, 4.2), c = unitScr(A, M.row, M.k, x, y + 0.5);
          if (!SL) A.seg(top, c, '#C9A86A', 3);   // ── prusa1 ── (in the world: the tripod's own rope)
          const s0 = x - S.hook.len / 2;
          if (!S.landed) { const ok = M.lockAt(S.hook.len, s0, -1) != null; quad(A, M.row, M.k, Math.round(s0), Math.round(s0) + S.hook.len, null, ok ? 'rgba(255,255,255,.55)' : 'rgba(230,90,70,.55)', true); }
          quadH(A, M.row, M.k, s0, s0 + S.hook.len, y, S.hook);
        }
        // the pile (top strip): every stone by its length; "my stone" marked; the caravan's wagon; level B the arrow
        M.pile.forEach((t, i) => { const p = pileAt(A, i), w = t.len * 18; A.rr(p.x - w / 2, p.y - 14, w, 28, 5, t.q === 'jag' ? '#BFAE8A' : '#E2D6BA', t.mine ? '#FFD24A' : '#3A2A14', t.mine ? 4 : 2); if (t.mine) A.text(t.mark || (X.M.st.v7 && X.M.st.v7.mark) || '★', p.x, p.y + 1, { px: 15, c: '#3A2A14', stroke: false }); });
        { const p = caravanAt(A); A.button(p.x, p.y, 28, '🛒', { px: 22 }); if (S.caravan) { A.button(caravanAt(A, -1).x, caravanAt(A, -1).y, 28, '▭▭▭', { px: 12 }); A.button(caravanAt(A, 1).x, caravanAt(A, 1).y, 28, '▭▭', { px: 12 }); } }
        if (M.lv === 2) { const p = turnAt(A); A.button(p.x, p.y, 32, '↻', { px: 28 }); }
        // level C: while a tie stone hangs, a small top view shows its tail going 3 units back into the fill (rule 67, ChatGPT)
        if (M.lv === 3 && S.hook && S.hook.len === 1) { const x0 = 18, y0 = 168, u = 14; A.rr(x0 - 6, y0 - 22, 132, 112, 10, 'rgba(24,18,12,.72)', 'rgba(255,235,190,.35)', 2); A.text('מלמעלה', x0 + 60, y0 - 10, { px: 12, stroke: false });
          A.rr(x0, y0 + 2, 120, u * 4, 3, '#7A5A3A'); A.rr(x0, y0 + u * 4 + 2, 120, 12, 2, '#D9CBA8'); A.rr(x0 + 52, y0 + 2 + u, u, u * 3 + 12, 2, '#EADFC4', '#FFD24A', 2); A.text('מילוי', x0 + 22, y0 + 18, { px: 12, stroke: false }); A.text('קושרת', x0 + 60, y0 + u * 4 + 26, { px: 12, c: '#FFE07A', stroke: false }); }
        // the signature: the chisel's path round "my stone"
        if (S.sign && !S.sign.done) { const c = mineScr(A); if (c) { A.disc(c.x, c.y, 50 + 4 * Math.sin(A.t * 5), null, '#FFD24A', 3); if (S.sign.path.length > 1) for (let i = 1; i < S.sign.path.length; i++) A.seg(S.sign.path[i - 1], S.sign.path[i], 'rgba(255,240,200,.9)', 3); A.text('🔨', c.x + 60, c.y - 40, { px: 24, stroke: false }); } }
        // the lead: a wide slot, its level is the gauge (stop at the silver shine)
        if (S.lead) { const x = A.W - 120, y = A.H / 2 - 70, h = 140; A.rr(x - 24, y, 48, h, 8, 'rgba(30,20,10,.7)', '#CFC8B8', 3); const k = Math.min(1.2, S.lead.k), fill = Math.min(1, k) * h; A.rr(x - 20, y + h - fill, 40, fill, 6, k >= 0.9 && k <= 1 ? '#E8EEF4' : '#9AA4AE'); if (k > 1) A.text('💧', x, y - 16, { px: 18, stroke: false }); A.seg({ x: x - 26, y: y + h * 0.1 }, { x: x + 26, y: y + h * 0.1 }, 'rgba(255,255,255,.35)', 1); }
        if (S.idle > 6 && !S.hook && !M.done && M.pile.length) { const p = pileAt(A, 0); A.disc(p.x, p.y, 30 + 4 * Math.sin(A.t * 6), null, '#FFD24A', 4); A.hand(p.x + 16, p.y + 10); }
      },
      at(A) { return unitWorld(A, M ? M.row : 0, M ? M.k : 0, rowStart() + rowLen() / 2, 1.2); },
      dbg() { return M ? { k: M.k, row: M.row, pile: M.pile.map((t) => t.len).join(''), placed: M.placed.map((r) => r.map((t) => t.s + ':' + t.len).join(',')).join('|'), pts: M.pts, max: M.max, done: M.done, hook: S.hook && S.hook.id, h: +S.h.toFixed(2), arm: +S.arm.toFixed(2), landed: !!S.landed, cfg } : {}; },
    };
    const rowStart = () => (M ? M.cur().start : 0), rowLen = () => (M ? M.cur().start + M.cur().len : 12);
    const hangX = () => (S.landed ? S.landed.x : S.arm + Math.sin(S.th) * (S.hook && S.hook.len === 3 ? 2.2 : 1.6));
    /** a point of a row's face: unit u along it, course k (this visit's), y in courses over its base (1 = the course's top) */
    function unitWorld(A, r, k, u, y) { const row = M.rows[r] || M.rows[0], F = FC[row.face] || FC.A; return { x: F.o.x + F.dir.x * u * UNIT + F.n.x * 0.2, y: foot + 0.6 + (base + k + y) * COURSE_H, z: F.o.z + F.dir.z * u * UNIT + F.n.z * 0.2 }; }
    const unitScr = (A, r, k, u, y) => { const q = unitWorld(A, r, k, u, y); return A.scr(q.x, q.y, q.z); };
    const unitPx = (A) => { const a = unitScr(A, M.row, M.k, 0, 0.5), b = unitScr(A, M.row, M.k, 1, 0.5); return Math.max(14, Math.min(40, Math.hypot(b.x - a.x, b.y - a.y))); };
    function quad(A, r, k, a, b, fill, line, dash) { const P = [unitScr(A, r, k, a, 0), unitScr(A, r, k, b, 0), unitScr(A, r, k, b, 1), unitScr(A, r, k, a, 1)]; const g = A.g; g.save(); g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = 2; g.strokeStyle = line; if (dash) g.setLineDash([6, 5]); g.stroke(); } g.restore(); }
    function quadH(A, r, k, a, b, y, t) { const P = [unitScr(A, r, k, a, y), unitScr(A, r, k, b, y), unitScr(A, r, k, b, y + 1), unitScr(A, r, k, a, y + 1)]; const g = A.g; g.save(); g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); g.fillStyle = t.q === 'jag' ? '#CDBB94' : '#E6DABE'; g.fill(); g.lineWidth = t.mine ? 4 : 2; g.strokeStyle = t.mine ? '#FFD24A' : '#3A2A14'; g.stroke(); g.restore(); }
    function land(A, f) {
      const x = hangX(), s0 = x - S.hook.len / 2, near = Math.round(s0), side = Math.abs(S.w * Math.cos(S.th) * 1.6);
      const dpx = Math.abs(s0 - near) * unitPx(A), ok = dpx <= DP.snap && side < 0.5 && M.lockAt(S.hook.len, near, -1) != null;
      if (!ok) { S.fails++; S.h = 1.2; S.ref.h = 1.2; f.y0 = f.y; A.snd('rope'); A.hint = side >= 0.5 ? 'האבן מתנדנדת מהר מדי: הרגיעו בזרוע' : 'האבן לא מעל מקום פנוי'; if (S.fails % 3 === 0) { M.scratch(); A.hint = 'שלוש נחיתות שעלו חזרה: שריטה באבן'; } return; }
      S.landed = { x: near + S.hook.len / 2, s: near, swing: side > 0.12, x0: f.x };
      A.snd('thud'); A.buzz(12); try { const q = unitWorld(A, M.row, M.k, near + S.hook.len / 2, 0); X.dust(q.x, q.y, q.z, 6, 2); } catch (e) { /* */ }
    }
    function tighten(A, dir) {
      const t = S.hook, out = M.place(t.id, S.landed.s, dir, { swing: S.landed.swing });
      if (!out.ok) { A.hint = 'אין לאן להדק: הרימו ונסו מקום אחר'; S.landed = null; S.h = 1.2; return; }
      if (S.landed.swing) { const p = unitScr(A, M.row, M.k, out.s + t.len / 2, 1.2); A.pop(p.x, p.y - 20, 'הנחה בתנופה'); }
      if (t.q === 'jag') A.hint = 'האבן המשוננת ננעלה, אחרי החלקה כפולה';
      if (M.lv === 3 && t.len === 1) { const p = unitScr(A, M.row, M.k, out.s + 0.5, 1.4); A.pop(p.x, p.y - 24, 'הזנב נכנס 3 אמות לתוך המילוי'); }
      S.hook = null; S.landed = null; S.fails = 0; S.th = 0; S.w = 0;
    }
    function syncMeshes(A) {
      const seen = new Set();
      (M.wall || []).forEach((c, k) => c.stones.forEach((t) => mesh(A, t, k, seen)));
      if (!M.done) M.placed.forEach((row) => row.forEach((t) => mesh(A, t, M.k, seen)));
      for (const id of Object.keys(S.meshes)) if (!seen.has(id)) { S.meshes[id].parent && S.meshes[id].parent.remove(S.meshes[id]); delete S.meshes[id]; }
      if (S.hook) { const x = hangX(), q = unitWorld(A, M.row, M.k, x, (S.landed ? 0 : S.h) + 0.5), row = M.cur(), F = FC[row.face]; A.hang.visible = true; A.hang.scale.set(S.hook.len * UNIT * 0.98, 1, 1); A.hang.position.set(q.x - F.n.x * UNIT / 2, q.y, q.z - F.n.z * UNIT / 2); A.hang.rotation.y = Math.atan2(-F.dir.z, F.dir.x); A.hang.rotation.z = S.landed ? 0 : S.th * 0.25; } else A.hang.visible = false;
    }
    function mesh(A, t, k, seen) {
      const key = t.id + '@' + k; seen.add(key); if (S.meshes[key]) return;
      const row = M.rows[t.row] && k === M.k ? M.rows[t.row] : M.rows[t.row] || M.rows[0], F = FC[row.face] || FC.A;
      const deep = t.len === 1 && M.lv === 3 ? 3 : 1;
      const b = A.box(t.len * UNIT * 0.98, COURSE_H - 0.08, UNIT * deep * 0.98, A.mat(t.mine ? '#EADFC4' : t.q === 'jag' ? '#CDBB94' : '#DDD0B2', { flatShading: true }));
      const c = unitWorld(A, t.row, k, t.s + t.len / 2, 0.5); b.position.set(c.x - F.n.x * UNIT * deep / 2, c.y, c.z - F.n.z * UNIT * deep / 2); b.rotation.y = Math.atan2(-F.dir.z, F.dir.x); S.meshes[key] = b;
    }
    function lastScr(A) { const t = M.last; if (!t || M.done) return null; return unitScr(A, t.row, M.k, t.s + t.len / 2, 0.5); }
    function mineScr(A) { const q = mineWorld(A); return q ? A.scr(q.x, q.y, q.z) : null; }
    function mineWorld(A) { for (let k = 0; k < M.wall.length; k++) { const t = M.wall[k].stones.find((s) => s.mine); if (t) return unitWorld(A, t.row, k, t.s + t.len / 2, 0.5); } return null; }
    const pileAt = (A, i) => { const n = Math.min(9, M ? M.pile.length : 9); return { x: A.W / 2 - ((n - 1) * 60) / 2 + (i % 9) * 60, y: A.H - 30 - Math.floor(i / 9) * 38 }; };
    const caravanAt = (A, d = 0) => ({ x: A.W - 40 + (d ? -70 + d * 34 : 0), y: A.H - 100 - (d ? 64 : 0) });
    const turnAt = (A) => ({ x: 40, y: A.H - 100 });
    function maybeEnd(A) {
      if (S.ended || !M.done || S.lead || (S.sign && !S.sign.done)) return;
      S.ended = true; const r = M.result();
      A.finish(r, { courses: r.courses, mine: M.mine ? M.mine.id : null, signed: M.signed });
    }
    function camOf(A) {
      const row = M ? M.cur() : { face: 'A', start: 0, len: 12 }, F = FC[row.face] || FC.A, len = row.len, u = row.start + len / 2;
      const mid = { x: F.o.x + F.dir.x * u * UNIT, z: F.o.z + F.dir.z * u * UNIT };
      const y = foot + 0.6 + (base + (M ? M.k : 0) + 1) * COURSE_H, Lw = (len + 2) * UNIT, aspect = Math.max(1.2, (A.W || innerWidth) / (A.H || innerHeight)), fov = (X.camera.fov || 32) * Math.PI / 180;
      const D = Math.max(CUTN, (Lw / 2) / (Math.tan(fov / 2) * aspect) * 0.95), el = 15 * Math.PI / 180;
      return { eye: [mid.x + F.n.x * D * Math.cos(el), y + D * Math.sin(el), mid.z + F.n.z * D * Math.cos(el)], aim: [mid.x, y - 0.6, mid.z] };
    }
    void CH;
    return act3d(m, X, def);
  },
};
