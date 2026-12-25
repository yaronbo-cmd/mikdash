/* ── build 165 ── h165/act165-miluy.js — minigame ד "ממלאים את העמק" (spec v7 §6; the rules: m165-miluy.js).
 * A side section of the valley behind the wall: 44 × 20 cells = 528 × 240 dp, a top band of 72 dp (the wagons, the cloud), 48 below,
 * 56 each side (scaled with the screen). The wall on the left, the Mount's rock on the right. THE MATERIAL IS THE INTERFACE: clods that
 * heap at 45°, loose earth light, packed dark and heavy, wet glossy; rubble angular; water a stream of 12 dp with its direction; the
 * stretched line between two stakes; the wall's face darkening where earth touches it.
 *  · LEVEL A/B: tap a pour point (top band): the ox wagon comes (level B: the rubble or the earth wagon, chosen top-right). RIGHT drag
 *    DOWN tilts it, pulling the tipping rope (the tilt = the rate; it stays when the finger lifts; up stops). LEFT drag: the rake pulls the top clods along. The
 *    roller (right corner): drag it across; a pass over the whole width with the layer full closes the layer, the line rises.
 *  · LEVEL C: RIGHT drag digs (a round lens over the finger shows the cell), the clod flies to the berm flag that the LEFT hand sets; a
 *    tap on the berm packs it. The cloud: 8 s of rain, 3 s to settle, then every drop counted once (the pit, the wall's foot, puddles).
 *    Rain again after a fix, free; "סיימנו" ends with the last rain.
 *  · the oxen cross at the end: a soft pocket sinks under them. */
import { makeMl, W, H, CELL, ML } from './m165-miluy.js';
import { act3d } from '../h139/act3d.js';
import { sectionOf } from '../h139/act-miluy.js';
import { slice1On } from './slice1-bkia.js';   // ── prusa1 ──
import { makeSlice1Ml } from './slice1-miluy.js';   // ── prusa1 ── the fill as a slab in the world, the cart, the crew (?slice1=0: the board) ── /prusa1 ──

const ZONE = { L: 288, R: 352 };
const COLR = { [CELL.rock]: '#8C8478', [CELL.loose]: '#C9A068', [CELL.packed]: '#6E5032', [CELL.wet]: '#4E4034', [CELL.rubble]: '#A9A39A' };
export const MILUY165_ACT = {
  icon: '🐂', title: 'ממלאים את העמק',
  walkLine: () => 'אל העמק: ממלאים שכבה אחרי שכבה',
  stand(m, X) { const w = X.M.stationOf('miluy') || { region: 'sw' }, F = sectionOf(w.region); return { x: F.o.x + F.a.x * 10 + F.b.x * 16, z: F.o.z + F.a.z * 10 + F.b.z * 16, face: [F.o.x + F.a.x * 6, F.o.z + F.a.z * 6] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, F = null, SL = null;   // ── prusa1 ──
    const cfg = X.M && X.M.cfgOf ? X.M.cfgOf('miluy', m.lv) : 0;
    const S = { kind: 'earth', ref: null, rake: 20, roll: null, rollMode: false, dig: { x: 38, y: 12 }, oxen: null, ended: false, lens: null, idle: 0, staining: 0 };
    const def = {
      build(A) {
        F = sectionOf(A.region === 'n' ? 'sw' : A.region);
        M = makeMl({ lv: A.lv, region: A.region, cfg }); A.model = M;
        A.stand = { x: F.o.x + F.a.x * 10, z: F.o.z + F.a.z * 10 };
        if (A.lv === 3) { S.dig = { x: M.C.inlet - 1, y: M.top(M.C.inlet - 1) }; }
        if (slice1On()) try { SL = makeSlice1Ml(A, X, F, W, H, CELL); } catch (e) { SL = null; }   // ── prusa1 ──
      },
      dispose() { try { SL && SL.dispose(); } catch (e) { /* */ } },   // ── prusa1 ──
      cam(A) { if (SL) { const c = SL.P(W / 2, H * 0.55, 0); return { eye: [c.x + F.b.x * 34, c.y + 9, c.z + F.b.z * 34], aim: [c.x, c.y - 1, c.z] }; }   /* ── prusa1 ── */ const c = { x: F.o.x + F.a.x * 11, z: F.o.z + F.a.z * 11 }, y = A.ground(c.x, c.z); return { eye: [c.x + F.b.x * 40, y + 18, c.z + F.b.z * 40], aim: [c.x, y + 2, c.z] }; },
      ready(A) {
        A.hint = M.lv === 3 ? 'שמאל: הציבו את דגל הסוללה. ימין: חפרו תעלה מהנגר אל הבור. ואז הענן' : M.lv === 2 ? 'ליד החומה קודם שברים (רצועה של שני רגבים), ואז עפר. הקישו על נקודת שפיכה' : 'הקישו על נקודת שפיכה: עגלת השוורים באה. מלאו קודם את השקע';
        { const p = P(A); A.hintY = p.oy + p.h - 44 * p.sc; A.hintW = 440; }   // the hint over the bedrock, never over the line
        A.bot = { point: (i) => pointAt(A, i), kind: (k) => kindAt(A, k), roller: () => rollerBtn(A), cell: (x, y) => cellScr(A, x, y), cloud: () => cloudAt(A), done: () => doneAt(A), berm: () => bermScr(A), P: () => P(A), digAt: () => S.dig };
      },
      claim(f, A) {
        if (!M || S.oxen) return null; S.idle = 0;
        if (M.lv < 3) {
          for (let i = 0; i < 3; i++) if (A.dist(f, pointAt(A, i)) <= 32) { f.data = { i }; return 'point'; }
          if (M.lv === 2) for (const k of ['rubble', 'earth']) if (A.dist(f, kindAt(A, k)) <= 30) { f.data = { k }; return 'kind'; }
          if (A.dist(f, rollerBtn(A)) <= 34) return 'rollBtn';
          if (f.x >= ZONE.R) { if (S.rollMode) { S.roll = { a: colAt(A, f.x), b: colAt(A, f.x) }; return 'roll'; } if (M.wagon) { S.ref = { t: M.tiltT }; return 'tilt'; } return null; }
          if (f.x <= ZONE.L) { S.ref = { c: S.rake }; return 'rake'; }
          return null;
        }
        if (A.dist(f, cloudAt(A)) <= 34) return 'cloud';
        if (M.lastRain && A.dist(f, doneAt(A)) <= 34) return 'done';
        if (M.flag != null) { const b = bermScr(A); if (A.dist(f, b) <= 32) return 'berm'; }
        if (f.x <= ZONE.L) { S.ref = { x: M.flag != null ? M.flag : 30 }; return 'flag'; }
        if (f.x >= ZONE.R) { if (M.flag == null) { A.hint = 'קודם דגל הסוללה (שמאל): לשם יעופו הרגבים'; return null; } S.ref = { x: S.dig.x, y: S.dig.y }; return 'dig'; }
        return null;
      },
      move(f, A) {
        const c = P(A).cell;
        if (f.role === 'tilt') M.tilt(S.ref.t + (f.y - f.y0) / 120);   // down = pull the tipping rope (one direction game-wide, spec §12.2)
        else if (f.role === 'rake') { const to = Math.max(0, Math.min(W - 1, Math.round(S.ref.c + (f.x - f.x0) / c))); while (S.rake !== to) { const nx = S.rake + Math.sign(to - S.rake); M.drag(S.rake, nx); S.rake = nx; } }
        else if (f.role === 'roll') { const x = colAt(A, f.x); S.roll.a = Math.min(S.roll.a, x); S.roll.b = Math.max(S.roll.b, x); S.roll.x = x; }
        else if (f.role === 'flag') M.setFlag(S.ref.x + (f.x - f.x0) / c);
        else if (f.role === 'dig') {
          const x = Math.max(0, Math.min(W - 1, Math.round(S.ref.x + (f.x - f.x0) / c))), y = Math.max(3, Math.min(H - 1, Math.round(S.ref.y - (f.y - f.y0) / c)));
          if (x !== S.dig.x || y !== S.dig.y) { S.dig = { x, y }; if (M.dig(x, y)) { A.snd('chisel'); A.buzz(6); } }
        }
      },
      up(f, A) {
        if (f.role === 'point') { if (M.wagonsLeft <= 0 && !(M.wagon && M.wagon.load > 0)) { try { SL && SL.event('noWagon'); } catch (er) { /* */ } A.hint = 'העגלות של השכבה הזאת נגמרו. יישרו את מה שיש, וגלגלו'; } if (M.call(f.data.i, S.kind)) { try { SL && SL.event('wagon'); } catch (er) { /* */ } A.snd('rope'); A.hint = 'ימין: משכו למטה את חבל ההטיה, והעגלה נוטה ושופכת. למעלה עוצרים'; } return; }
        if (f.role === 'kind') { S.kind = f.data.k; A.snd('tap'); return; }
        if (f.role === 'rollBtn') { S.rollMode = !S.rollMode; A.hint = S.rollMode ? 'גררו את המכבש (ימין) לרוחב כל השכבה, במעבר אחד' : ''; return; }
        if (f.role === 'roll') { const r = M.roll(S.roll.a, S.roll.b); S.roll = null; if (r) { A.snd(r.bump ? 'thud' : 'good'); A.buzz(r.bump ? 30 : 12); A.hint = r.bump ? 'גבשושית: המכבש קפץ. מיישרים במגרפה' : r.closed ? 'השכבה הודקה והתכהתה. החוט עלה' : r.full ? 'השכבה עוד לא מלאה עד החוט' : 'מעבר חלקי: המכבש צריך לעבור את כל הרוחב'; if (r.closed) S.rollMode = false; } return; }
        if (f.role === 'cloud') { if (M.cloud()) { A.snd('splash'); A.hint = 'גשם: המים מחפשים את הדרך'; } return; }
        if (f.role === 'berm') { if (M.packBerm()) { A.snd('thud'); A.buzz(18); A.hint = 'הסוללה הודקה'; } return; }
        if (f.role === 'done') { finishVisit(A); }
      },
      frame(dt, A) {
        if (!M) return;
        S.idle += dt;
        M.step(dt);
        const out = A.drain(M, (e) => (e.x != null ? null : null));
        for (const e of out) {
          if (e.k === 'wallStain') { try { SL && SL.event('stain'); } catch (er) { /* */ } A.hint = 'עפר נגע בחומה: כתם רטוב, והחומה תרגיש לחץ. שברים קודם!'; A.snd('splash'); S.staining = 1; }
          if (e.k === 'layerDone') { try { SL && SL.event('layer'); } catch (er) { /* */ } A.pop(P(A).ox + P(A).w / 2, P(A).oy + 20, 'שכבה ' + (e.layer + 1)); }
          if (e.k === 'counted') { A.hint = e.stable ? 'העמק יציב! המים מצאו את הדרך אל הבור' : (e.foot > ML.rain.foot ? 'מים ברגל החומה. ' : '') + (e.puddles.length ? 'שלולית נשארה. ' : '') + (e.pit < ML.rain.pit ? 'מעט מדי מים בבור. ' : '') + 'תקנו והורידו גשם שוב, או סיימו'; A.snd(e.stable ? 'good' : 'crack'); if (e.stable) { try { X.perfect('העמק יציב!', A.at()); } catch (er) { /* */ } } }
          if (e.k === 'filled') finishVisit(A);
        }
        S.staining = Math.max(0, S.staining - dt);
        if (SL) try { SL.frame(dt, M, S); } catch (e) { /* */ }   // ── prusa1 ──
        if (S.oxen) { S.oxen.t += dt; if (S.oxen.t > 4.2 && !S.ended) { S.ended = true; const r = M.result(); const site = X.M, reg = A.region; const safe = site && site.safeOf ? site.safeOf(reg) : []; const press = []; for (let i = 0; i < Math.min(3, Math.ceil((M.touch || 0) / 2)); i++) press.push([2, 6, 10][i]); A.finish(r, { cols: r.stars > 0 ? safe : [], stable: !r.soft || M.stable, press }); } }
      },
      draw(g, A) {
        if (!M) return;
        const p = P(A), c = p.cell;
        if (!SL) A.rr(p.ox - 10, p.oy - 10, p.w + 20, p.h + 20, 12, 'rgba(24,18,12,.72)', 'rgba(255,235,190,.35)', 2);   // ── prusa1 ── (in the world: no panel, the slab is the world's)
        // the cells
        if (!SL) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const v = M.at(x, y); if (!v) continue; const q = cellScr(A, x, y);
          g.fillStyle = COLR[v]; if (v === CELL.rubble) { g.beginPath(); g.moveTo(q.x + 1, q.y + c * 0.3); g.lineTo(q.x + c * 0.6, q.y + 1); g.lineTo(q.x + c - 1, q.y + c * 0.5); g.lineTo(q.x + c * 0.5, q.y + c - 1); g.closePath(); g.fill(); }
          else { g.fillRect(q.x, q.y, c + 0.5, c + 0.5); if (v === CELL.wet) { g.fillStyle = 'rgba(200,220,255,.25)'; g.fillRect(q.x + 2, q.y + 2, c * 0.5, 2); } }
        }
        // the wall (left) with its stains, the Mount's rock (right)
        if (!SL) A.rr(p.ox - 22, p.oy - 4, 20, p.h + 4, 3, '#CFC2A4', '#3A2A14', 2);
        for (let y = 0; y < H; y++) if (M.at(0, y) === CELL.wet && M.lv === 2) { const q = cellScr(A, 0, y); A.rr(p.ox - 22, q.y, 20, c, 2, 'rgba(70,50,30,.8)'); A.disc(p.ox - 14, q.y + c / 2, 4, 'rgba(70,50,30,.9)'); }
        if (!SL) A.rr(p.ox + p.w + 2, p.oy - 4, 18, p.h + 4, 3, '#9A8A70', '#3A2A14', 2);
        // the stretched line between its stakes (A/B)
        if (M.lv < 3 && !M.done) { const y = p.oy + (H - M.line) * c; A.seg({ x: p.ox - 8, y }, { x: p.ox + p.w + 8, y }, '#FFD24A', 2, [10, 6]); A.rr(p.ox - 12, y - 14, 5, 22, 2, '#7A5A3A'); A.rr(p.ox + p.w + 8, y - 14, 5, 22, 2, '#7A5A3A'); }
        // the pour points and wagons (A/B)
        if (M.lv < 3) {
          for (let i = 0; i < 3; i++) { const q = pointAt(A, i), here = M.wagon && M.wagon.pt === i; A.disc(q.x, q.y, 24, here ? 'rgba(120,80,20,.85)' : 'rgba(30,20,10,.55)', here ? '#FFD24A' : 'rgba(255,235,190,.7)', 3); A.text(here ? (M.wagon.kind === 'rubble' ? '🪨' : '🐂') : '▼', q.x, q.y + 1, { px: here ? 20 : 16, stroke: false }); if (here) { const t = M.tiltT; A.seg({ x: q.x - 18, y: q.y + 30 }, { x: q.x - 18 + Math.cos(-t) * 36, y: q.y + 30 + Math.sin(-t) * 36 }, '#7A5530', 6); if (t > 0.05) for (let k = 0; k < 3; k++) A.disc(q.x - 4 + k * 4, q.y + 44 + ((A.t * 120 + k * 14) % 40), 4, M.wagon.kind === 'rubble' ? '#A9A39A' : '#C9A068'); } }
          if (M.lv === 2) for (const k of ['rubble', 'earth']) { const q = kindAt(A, k); A.button(q.x, q.y, 24, k === 'rubble' ? '🪨' : '🟫', { px: 18, line: S.kind === k ? '#FFD24A' : 'rgba(255,235,190,.6)', lw: S.kind === k ? 4 : 2 }); }
          const rb = rollerBtn(A); A.button(rb.x, rb.y, 30, '⚙', { px: 22, line: S.rollMode ? '#FFD24A' : 'rgba(255,235,190,.7)', lw: S.rollMode ? 4 : 2 });
          if (S.roll && S.roll.x != null) { const q = cellScr(A, S.roll.x, M.top(S.roll.x) + 1); A.disc(q.x + c / 2, q.y + c / 2, c * 0.9, '#B0A488', '#3A2A14', 2); A.seg(cellScr(A, S.roll.a, M.line + 1), cellScr(A, S.roll.b, M.line + 1), 'rgba(255,220,120,.5)', 4); }
          // the rake's head
          { const q = cellScr(A, S.rake, M.top(S.rake) + 1); A.text('⋔', q.x + c / 2, q.y, { px: 22 }); }
        }
        // level C: the pit, the inlet, the flag and berm, the lens, the drops, the cloud
        if (M.lv === 3) {
          const a = cellScr(A, M.C.pit - 1, M.pitY[1]), b = cellScr(A, M.C.pit + 1, M.pitY[0]); A.rr(a.x - 2, a.y - 2, b.x - a.x + c + 4, b.y - a.y + c + 4, 3, null, M.stable ? '#FFD24A' : 'rgba(255,255,255,.5)', 2);
          const inl = cellScr(A, M.C.inlet, H - 1); A.text('⇣', inl.x + c / 2, inl.y - 6, { px: 20, c: '#9CD2FF' });
          if (M.flag != null) { const q = cellScr(A, M.flag, M.top(M.flag) + 1); A.seg({ x: q.x + c / 2, y: q.y + c }, { x: q.x + c / 2, y: q.y - 26 }, '#3A2A14', 3); A.rr(q.x + c / 2, q.y - 26, 16, 10, 2, '#E2584A'); if (!M.bermPacked) A.disc(q.x + c / 2, q.y + c, 24 + 3 * Math.sin(A.t * 5), null, 'rgba(255,214,90,.6)', 2); }
          const d = cellScr(A, S.dig.x, S.dig.y); A.disc(d.x + c / 2, d.y + c / 2, c * 1.1, null, 'rgba(255,255,255,.85)', 2);
          if (A.has('dig')) { const f = A.has('dig'); A.disc(f.x, f.y - 72, 30, 'rgba(0,0,0,.25)', '#FFF', 2); A.text('⛏', f.x, f.y - 72, { px: 18, stroke: false }); }
          g.save(); g.fillStyle = '#5AA8F0'; for (const dr of M.drops) { const q = cellScr(A, dr.x, dr.y); g.fillRect(q.x + 1, q.y + 1, c - 2, c - 2); } g.restore();
          const cl = cloudAt(A); A.button(cl.x, cl.y, 30, M.rain && !M.rain.done ? '🌧' : '☁', { px: 24 });
          if (M.lastRain) { const dn = doneAt(A); A.button(dn.x, dn.y, 30, '✔', { px: 22, line: '#9EF08A' }); A.text('סיימנו', dn.x, dn.y + 42, { px: 13 }); for (const pu of M.lastRain.puddles) { const q = cellScr(A, pu.x, pu.y); A.disc(q.x, q.y, 18, null, '#E2584A', 3); } }
        }
        // the oxen's crossing
        if (S.oxen && !SL) { const k = Math.min(1, S.oxen.t / 3.6), x = Math.round(k * (W - 1)), q = cellScr(A, x, M.top(x) + 1), sink = M.oxen && M.oxen.sink.includes(x); A.text('🐂', q.x, q.y + (sink ? 8 : -6), { px: 30, stroke: false }); if (sink) A.disc(q.x, q.y + c, 14, 'rgba(60,40,20,.5)'); }
        if (S.idle > 6 && !S.oxen) { const t = M.lv === 3 ? (M.flag == null ? { x: 140, y: A.H / 2 } : cloudAt(A)) : !M.wagon ? pointAt(A, 0) : null; if (t) { A.disc(t.x, t.y, 30 + 4 * Math.sin(A.t * 6), null, '#FFD24A', 4); A.hand(t.x + 16, t.y + 8); } }
      },
      at(A) { return { x: F.o.x + F.a.x * 10, y: A.ground(F.o.x + F.a.x * 10, F.o.z + F.a.z * 10) + 3, z: F.o.z + F.a.z * 10 }; },
      dbg() { return M ? { lv: M.lv, layer: M.layer, line: M.line, done: M.done, pts: M.pts, max: M.max, rain: M.lastRain, flag: M.flag, cfg, wagon: M.wagon && M.wagon.load } : {}; },
    };
    function finishVisit(A) { if (S.oxen) return; try { SL && SL.event('end'); } catch (er) { /* */ } M.finish(); S.oxen = { t: 0 }; A.hint = M.oxen && M.oxen.sink.length ? 'השוורים חוצים... ושוקעים בכיס רך' : 'השוורים חוצים את המשטח'; A.snd('thud'); }
    /** the panel: 528 × 240 dp at (56, 72) on a 640 × 360 screen, scaled */
    function P(A) { if (SL) { const sc = Math.min(A.W / 640, A.H / 360), r = SL.rect(); return { sc, cell: r.cell, w: r.w, h: r.h, ox: r.ox, oy: r.oy }; }   /* ── prusa1 ── (the slab's front face, projected) */ const sc = Math.min(A.W / 640, A.H / 360), cell = 12 * sc, w = W * cell, h = H * cell; return { sc, cell, w, h, ox: (A.W - w) / 2, oy: Math.max(106 * sc, (A.H - h) / 2 + 40 * sc) }; }   /* a clod = 12 dp (spec), the panel under the HUD's two rows; the pour points sit in its sky */
    const cellScr = (A, x, y) => { const p = P(A); return { x: p.ox + x * p.cell, y: p.oy + (H - 1 - y) * p.cell }; };
    const colAt = (A, sx) => { const p = P(A); return Math.max(0, Math.min(W - 1, Math.floor((sx - p.ox) / p.cell))); };
    const pointAt = (A, i) => { const p = P(A); return { x: p.ox + (ML.pour[i] + 0.5) * p.cell, y: p.oy + 18 * p.sc }; };   /* inside the panel's sky, clear of the HUD's goal pill */
    const kindAt = (A, k) => ({ x: 28, y: A.H / 2 + (k === 'rubble' ? -10 : 54) });   /* the left edge, clear of the HUD's menu button */
    const rollerBtn = (A) => ({ x: A.W - 44, y: A.H - 44 });
    const cloudAt = (A) => { const p = P(A); return { x: p.ox + (M.C.inlet - 4) * p.cell, y: p.oy + 18 * p.sc }; };
    const doneAt = (A) => ({ x: A.W - 44, y: A.H - 50 });
    const bermScr = (A) => { const q = cellScr(A, M.flag, M.top(M.flag)); const c = P(A).cell; return { x: q.x + c / 2, y: q.y + c }; };
    void ZONE;
    return act3d(m, X, def);
  },
};
