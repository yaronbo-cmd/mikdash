/* ── build 140 ── h140/act-kamut.js — document 3 "כתב הכמויות" in the world (spec v5 §3.3, §12.3; the rules: m-kamut.js).
 * At the wax tablets' table in the yard of the preparations (BOOK.s00 yard:wax). Everything the hands touch is a thing on the table, in
 * 3D: the tray of mixed tokens (left), the sorting rail across its mouth, the two wax tablets on their hinge (right) with a row a
 * section — the section's silhouette at its head (the template copied from the plan, lit while something is missing), the signs already
 * stamped, and the pits of the group in work —, the press's wooden plate over the pits, the measuring rod, the two frames (level B).
 *  · LEFT: a tap on a silhouette lays the rod on it (the row in work); the rail's detents (bottom-left: one a kind) set which kind passes;
 *    level B the frame (small / big) over the group; level C the chisel and the saw, dragged onto the priests' thousand.
 *  · RIGHT: a sweep from the tray (one stroke, 160 dp, or let go over the tablets) brings a group: each token flies to a pit — it settles
 *    with a tick, or jumps back to the tray; the press's handle (bottom-right, pull down 160 dp; let go before the bottom and it springs
 *    back); the seal (a tap): the ten marks become one sign. A tap on a settled token takes it out (before the press). A reddish mark is
 *    scraped by three strokes across it.
 *  · the camera fixed over the table (§12.3); the kohen out of the picture while he works (the table is his hands).
 *  · what is stamped stays in the world: the yard's heaps and rows of wagons (world0.js, from the save). */
import { slice1On } from '../h165/slice1-bkia.js';   // ── prusa0 ──
import { makeCrew } from '../h146/slice2.js';   // ── prusa0 ── stage 0 inside the living world: יואב and a crew beside the child (?slice1=0: as 140) ── /prusa0 ──
import { BOOK } from '../world/grid.js';
import { makeKamut, TOKENS, railOf, KAMUT } from './m-kamut.js';
import { act3d, DP } from '../h139/act3d.js';

const E0 = (id) => BOOK.s00.entries.find((e) => e.id === id);
const RAIL_NAME = { long: 'ארוכה', short: 'קצרה', corner: 'פינה', giant: 'ענק', cart: 'עגלה', garment: 'בגד', people: 'אנשים' };
const RAIL_ICON = { long: '▬', short: '▪', corner: '⌐', giant: '⬛', cart: '🛒', garment: '👘', people: '👥' };
const ROWZ = [-2.15, -0.75, 0.75, 2.15];
const PIT = (j) => ({ x: 2.05 + (j % 5) * 0.5, z: (j < 5 ? -0.24 : 0.24) });

export const KAMUT_ACT = {
  icon: '🧮', title: 'כתב הכמויות',
  walkLine: () => 'אל לוחות השעווה: מסדרים, דוחסים, מטביעים',
  stand() { const e = E0('yard:wax'); return { x: e.x, z: e.z + 5.5, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, C = null;
    const S = { press: 0, fly: [], meshes: new Map(), signs: [], lastSel: -2, sweep: null, scrape: null, bump: 0, sink: 0, rim: null, flash: null, tools: null, drag: null, squash: [] };
    /** (the rule-67 review of build 140, round 2) each kind lands its own way: a giant low and heavy with a thud and a puff, a long stone a
     *  knock, a small one a light tick, a cart rolls in, a craftsman a quick hop, a garment floats down without a sound of stone */
    const LAND = {
      giant: { arc: 0.35, spin: 1, snd: 'thud', buzz: 14, dust: 4, squash: 0.7 }, long: { arc: 0.7, spin: 3, snd: 'stone', buzz: 8, dust: 0, squash: 0.82 },
      short: { arc: 0.9, spin: 6, snd: 'tick', buzz: 4, dust: 0, squash: 0.9 }, corner: { arc: 0.8, spin: 5, snd: 'stone', buzz: 6, dust: 0, squash: 0.86 },
      cart: { arc: 0.3, spin: 0, snd: 'cart', buzz: 6, dust: 2, squash: 0.92 }, man: { arc: 1.1, spin: 2, snd: 'tap', buzz: 4, dust: 0, squash: 0.85 },
      priest: { arc: 1.1, spin: 2, snd: 'ting', buzz: 4, dust: 0, squash: 0.85 }, garment: { arc: 1.3, spin: 1.5, snd: 'swoosh', buzz: 0, dust: 0, squash: 1, sway: true },
    };
    const T = X.THREE;
    const W = (x, y, z) => ({ x: C.x + x, y: C.y + y, z: C.z + z });   // the table's frame (its top's centre)
    const geos = {};
    function tokenMesh(A, t) {
      const c = TOKENS[t] ? TOKENS[t].c : '#ccc', mat = A.mat(c, { flatShading: true }), G = new T.Group();
      const add = (geo, x = 0, y = 0, z = 0, mt = mat) => { const ms = new T.Mesh(geo, mt); ms.position.set(x, y, z); ms.castShadow = true; G.add(ms); return ms; };
      const g = (k, f) => geos[k] || (geos[k] = f());
      if (t === 'long') add(g('long', () => new T.BoxGeometry(0.42, 0.14, 0.16)), 0, 0.07);
      else if (t === 'short') add(g('short', () => new T.BoxGeometry(0.22, 0.14, 0.16)), 0, 0.07);
      else if (t === 'corner') { add(g('c1', () => new T.BoxGeometry(0.3, 0.14, 0.12)), 0, 0.07, -0.08); add(g('c2', () => new T.BoxGeometry(0.12, 0.14, 0.3)), -0.09, 0.07, 0.03); }
      else if (t === 'giant') add(g('giant', () => new T.BoxGeometry(0.44, 0.2, 0.3)), 0, 0.1);
      else if (t === 'cart') { add(g('cart', () => new T.BoxGeometry(0.32, 0.12, 0.2)), 0, 0.14); for (const s of [-1, 1]) { const w = add(g('wh', () => new T.CylinderGeometry(0.07, 0.07, 0.04, 8)), 0, 0.07, s * 0.12, A.mat('#3A2A1A')); w.rotation.x = Math.PI / 2; } }
      else if (t === 'garment') add(g('garm', () => new T.CylinderGeometry(0.1, 0.18, 0.1, 6)), 0, 0.05);
      else { add(g('body', () => new T.ConeGeometry(0.11, 0.24, 7)), 0, 0.12); add(g('head', () => new T.SphereGeometry(0.07, 8, 6)), 0, 0.29); if (t === 'priest') add(g('turb', () => new T.CylinderGeometry(0.075, 0.075, 0.05, 8)), 0, 0.36, 0, A.mat('#FFFFFF')); else add(g('tool', () => new T.BoxGeometry(0.04, 0.16, 0.04)), 0.11, 0.16, 0, A.mat('#6A6A6A')); }
      G.userData.t = t; return G;
    }
    // where a tray token lies (deterministic scatter in the trough)
    const trayAt = (i) => { const k = (i * 7919) % 97; return { x: -3.85 + ((k % 7) / 6) * 1.1 - 0.55 + 0.55, z: -2.4 + ((Math.floor(k / 7) % 14) / 13) * 4.8, y: 0.25 + (i % 3) * 0.06 }; };
    const def = {
      build(A) {
        A.dustScale = 0.3;   // (the table's close-up: small puffs)
        M = makeKamut({ lv: A.lv, region: A.region }); A.model = M;
        const e = E0('yard:wax'), g = A.ground(e.x, e.z); C = { x: e.x, y: g + 2.75, z: e.z }; A.stand = { x: e.x, z: e.z };
        const wood = A.mat('#8A6440', { flatShading: true }), wood2 = A.mat('#6E4E30', { flatShading: true }), wax = A.mat('#C9A24A', { roughness: 0.5 });
        // the table, the tray (left), the two tablets on their hinge (right)
        A.box(11, 0.3, 7, wood, C.x, C.y - 0.15, C.z);
        for (const [dx, dz] of [[-5, -3.1], [5, -3.1], [-5, 3.1], [5, 3.1]]) A.box(0.4, 2.6, 0.4, wood2, C.x + dx, C.y - 1.6, C.z + dz);
        A.box(1.9, 0.08, 5.8, wood2, C.x - 3.85, C.y + 0.04, C.z); for (const s of [-1, 1]) A.box(1.9, 0.35, 0.12, wood2, C.x - 3.85, C.y + 0.2, C.z + s * 2.9); A.box(0.12, 0.35, 5.8, wood2, C.x - 4.8, C.y + 0.2, C.z);
        for (const s of [-1, 1]) { A.box(7.6, 0.18, 2.75, wood, C.x + 1.15, C.y + 0.09, C.z + s * 1.45); A.box(7.2, 0.06, 2.4, wax, C.x + 1.15, C.y + 0.2, C.z + s * 1.45); }
        const hinge = A.cyl(0.06, 7.4, A.mat('#3A2A1A'), A.G, 8); hinge.rotation.z = Math.PI / 2; hinge.position.set(C.x + 1.15, C.y + 0.2, C.z);
        // the rail across the tray's mouth, its gate
        A.box(0.14, 0.12, 5.8, wood2, C.x - 2.85, C.y + 0.32, C.z);
        S.gate = A.box(0.3, 0.3, 0.9, A.mat('#B8834A', { flatShading: true }), C.x - 2.85, C.y + 0.4, C.z);
        // the rows: the silhouette's sunken outline at the head (lit while missing), the press plate, the rod
        S.sil = M.rows.map((r, i) => { const b = A.box(0.62, 0.03, 0.62, A.mat('#FFD24A', { emissive: '#7A5200', emissiveIntensity: 0.5, transparent: true, opacity: 0.65 }), C.x - 2.05, C.y + 0.24, C.z + ROWZ[i]); const tk = tokenMesh(A, r.type); tk.position.set(C.x - 2.05, C.y + 0.25, C.z + ROWZ[i]); tk.scale.setScalar(1.25); A.G.add(tk); return b; });
        for (let i = M.rows.length; i < 4; i++) A.box(6.6, 0.02, 0.9, A.mat('#B8913E'), C.x + 1.2, C.y + 0.235, C.z + ROWZ[i]);
        S.plate = A.box(2.7, 0.22, 1.05, A.mat('#7A5A3A', { flatShading: true }), 0, 0, 0); S.plate.visible = false;
        S.rod = A.box(0.08, 0.08, 1.0, A.mat('#C99A50'), 0, 0, 0); S.rod.visible = false;
        S.rimMesh = A.box(2.65, 0.05, 1.0, A.mat('#E0B860', { roughness: 0.4 }), 0, 0, 0); S.rimMesh.visible = false;
        S.red = A.box(2.6, 0.04, 0.95, A.mat('#C8402E', { transparent: true, opacity: 0.55 }), 0, 0, 0); S.red.visible = false;
        if (M.lv === 2) { S.frame = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.6, 0.2, 1.0)), new T.LineBasicMaterial({ color: '#FFF0C8' })); S.frame.visible = false; A.G.add(S.frame); }
        syncTray(A);
        X.kohen(false);
      },
      cam(A) { const asp = Math.max(1.3, (A.W || innerWidth) / (A.H || innerHeight)), k = Math.max(1, 2.1 / asp) * 1.0 ; return { eye: [C.x + 0.2, C.y + 13.5 * k, C.z + 8.2 * k], aim: [C.x + 0.2, C.y - 0.2, C.z - 0.8] }; },
      ready(A) { A.hint = M.lv === 3 ? 'אסימוני מאה. הניחו את המוט על צללית (הקישו עליה)' : 'הניחו את המוט על צללית (הקישו עליה): השורה שלה מחכה'; S.ready = true; A.bot = { sil: (i) => silScr(A, i), tray: () => trayScr(A), tablet: (i) => pitScr(A, i, 4), rail: (t) => railBtn(A, t), seal: () => sealBtn(A), handle: () => A.right(), frame: (f) => frameBtn(A, f), pit: (j) => pitScr(A, M.g ? M.g.row : 0, j), tool: (k) => toolBtn(A, k), splitAt: () => splitScr(A) }; },
      claim(f, A) {
        if (!M || M.done) return null;
        const Rc = A.right();
        // the right corner: the seal over the press's handle
        if (A.dist(f, sealBtn(A)) <= 36) return 'seal';
        if (Math.abs(f.x - Rc.x) <= 56 && f.y >= Rc.y - 160 && f.y <= Rc.y + 80) { S.p0 = M.g && !M.g.pressed ? S.press : 0; return 'press'; }   // (the rule-67 review of build 140: let go midway, the plate stays; the pull goes on from there)
        // the left corner: the rail's detents; the frames (B); the tools (C)
        for (const t of railOf(M.lv, M.region)) if (A.dist(f, railBtn(A, t)) <= 34) { f.data = { t }; return 'rail'; }
        if (M.lv === 2) for (const fr of ['small', 'big']) if (A.dist(f, frameBtn(A, fr)) <= 34) { f.data = { fr }; return 'frame'; }
        if (M.splitDue) for (const k of ['chisel', 'saw']) if (A.dist(f, toolBtn(A, k)) <= 36) { f.data = { k }; S.tools = { k, x: f.x, y: f.y }; return 'tool'; }
        // a silhouette: the rod on it
        for (let i = 0; i < M.rows.length; i++) if (A.dist(f, silScr(A, i)) <= 40) { f.data = { i }; return 'sil'; }
        // the mark: scraping strokes over the group
        if (M.g && M.g.mark && A.dist(f, pitScr(A, M.g.row, 4)) <= 120) { S.scrape = { x: f.x, dir: 0, run: 0 }; return 'scrape'; }
        // a settled token: out again (before the press)
        if (M.g && !M.g.pressed) for (let j = 0; j < M.g.pits.length; j++) if (A.dist(f, pitScr(A, M.g.row, j)) <= 24) { f.data = { id: M.g.pits[j].id }; return 'pit'; }
        // the sweep from the tray
        const tr = trayScr(A); if (f.x >= tr.x0 - 20 && f.x <= tr.x1 + 20 && f.y >= tr.y0 - 20 && f.y <= tr.y1 + 20) { S.sweep = { x0: f.x, y0: f.y }; return 'sweep'; }
        // a row on the tablets: the rod on it too
        for (let i = 0; i < M.rows.length; i++) if (A.dist(f, pitScr(A, i, 4)) <= 70) { f.data = { i }; return 'sil'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'press') { S.press = Math.max(0, Math.min(1, (S.p0 || 0) + (f.y - f.y0) / DP.slider)); if (S.press >= 1 && M.g && !M.g.pressed && M.g.pits.length >= KAMUT.group) { const e = M.press(1); onPress(A, e); } }
        if (f.role === 'scrape' && S.scrape) { const dx = f.x - S.scrape.x, d = Math.sign(dx); if (Math.abs(dx) > 8) { if (d !== S.scrape.dir && S.scrape.run >= 50) { const e = M.scrape(); A.snd('scrape'); A.buzz(12); S.scrape.run = 0; if (e && e.k === 'scraped') { A.hint = 'נגרד. מטביעים שוב, הפעם נכון'; S.sink = 0; } } else if (d === S.scrape.dir) S.scrape.run += Math.abs(dx); else S.scrape.run = Math.abs(dx); S.scrape.dir = d; S.scrape.x = f.x; } }
        if (f.role === 'tool' && S.tools) { S.tools.x = f.x; S.tools.y = f.y; }
      },
      up(f, A) {
        const tap = A.dist(f, { x: f.x0, y: f.y0 }) < 30;
        if (f.role === 'seal') { if (!tap) return; stamp(A); return; }
        if (f.role === 'press') { if (M.g && !M.g.pressed && S.press > 0.05 && S.press < 1 && M.g.pits.length >= KAMUT.group) { A.hint = 'המכבש נשאר באמצע. ממשיכים למשוך עד הסוף'; A.snd('stone'); } else S.press = 0; return; }
        if (f.role === 'rail') { M.setRail(f.data.t); A.snd('stone'); A.buzz(8); return; }
        if (f.role === 'frame') { M.setFrame(f.data.fr); A.snd('stone'); A.buzz(8); return; }
        if (f.role === 'sil') { if (!tap) return; const e = M.select(f.data.i); if (e && e.k === 'full') A.hint = 'הסעיף הזה מלא'; else if (e && e.k === 'busy') A.hint = 'קבוצה באמצע עבודה בשורה אחרת: גמרו אותה קודם'; else if (e) { A.snd('rope'); A.hint = M.splitDue ? 'גררו את המפסלת ואת המסור אל אלף הכהנים' : M.lv === 2 ? 'כוונו את מסילת המיון, גרפו מהערימה, ובחרו אמה (קטנה למה שנלקח, גדולה למה שמוחזר)' : 'כוונו את מסילת המיון (משמאל למטה) לסוג של השורה, וגרפו מהערימה אל הלוח'; } return; }
        if (f.role === 'pit') { if (!tap) return; const e = M.unsettle(f.data.id); if (e) { A.snd('swoosh'); A.hint = e.t === 'priest' ? 'כהן־אומן יצא מהשורה: הוא נספר בשורה משלו' : e.t === 'man' ? 'בעל מלאכה יצא משורת הכהנים' : 'האסימון חזר לערימה'; syncTray(A); } return; }
        if (f.role === 'scrape') { S.scrape = null; return; }
        if (f.role === 'tool') { const sp = splitScr(A); const k = f.data.k; S.tools = null; if (A.dist(f, sp) <= 80) { M.split(k); A.snd(k === 'saw' ? 'scrape' : 'wedge'); A.buzz(20); A.hint = (M.rows.find((r) => r.tools && r.tools.length === 1)) ? 'עוד כלי אחד' : ''; } return; }
        if (f.role === 'sweep') {
          const d = Math.hypot(f.x - S.sweep.x0, f.y - S.sweep.y0), tb = pitScr(A, 0, 4), overTab = f.x > trayScr(A).x1 + 30 || (tb && f.x > tb.x - 200);
          S.sweep = null;
          if (d < 40 && !overTab) return;
          if (!M.rowOf()) { A.hint = 'קודם מניחים את המוט על צללית'; return; }
          if (d < DP.slider && !overTab) { A.hint = 'גורפים בתנועה אחת עד הלוח'; return; }
          const e = M.sweep();
          if (e && e.k === 'empty') { A.hint = 'המסילה לא מעבירה כלום מהסוג הזה'; return; }
          if (e && e.k === 'groupFull') { A.hint = 'הקבוצה מלאה: מושכים את ידית המכבש (מימין)'; return; }
          if (e && e.k === 'sweep') flyGroup(A, e);
          return;
        }
      },
      frame(dt, A) {
        if (!M) return;
        // the flying tokens: tray → pit (settle with a tick) or back (jump)
        for (let i = S.fly.length - 1; i >= 0; i--) {
          const q = S.fly[i]; q.t += dt; const u = Math.max(0, Math.min(1, (q.t - q.d) / 0.42));
          if (u <= 0) continue;
          const a = q.a, b = q.jump && u > 0.6 ? q.a : q.b, uu = q.jump ? (u < 0.6 ? u / 0.6 : (u - 0.6) / 0.4) : u, from = q.jump && u > 0.6 ? q.b : a;
          const fk = LAND[q.kind] || LAND.long;
          q.m.position.set(from.x + (b.x - from.x) * uu, from.y + (b.y - from.y) * uu + Math.sin(uu * Math.PI) * (q.jump && u > 0.6 ? 1.2 : fk.arc), from.z + (b.z - from.z) * uu);
          q.m.rotation.y += dt * (q.jump ? 14 : fk.spin); if (fk.sway && !q.jump) q.m.rotation.z = Math.sin(uu * 9) * 0.35;
          if (u >= 1) { S.fly.splice(i, 1); if (q.jump) { A.G.remove(q.m); } else { q.m.rotation.y = 0; q.m.rotation.z = 0; const fk = LAND[q.kind] || LAND.long; A.snd(fk.snd); if (fk.buzz) A.buzz(fk.buzz); if (fk.dust) { try { X.sparks(q.m.position.x, q.m.position.y + 0.05, q.m.position.z, fk.dust); } catch (er) { /* */ } } if (!S.squash.includes(q.m)) { q.m.userData.sy = q.m.scale.y; S.squash.push(q.m); } q.m.scale.y = q.m.userData.sy * fk.squash; } if (!S.fly.length) { syncAll(A); if (M.g && M.g.pits.length >= KAMUT.group) A.hint = M.lv === 2 && !M.frame ? 'קבוצה מלאה. בחרו אמה, ומשכו את ידית המכבש (מימין) עד הסוף' : 'קבוצה מלאה! משכו את ידית המכבש (מימין) עד הסוף'; } }
        }
        for (let i = S.squash.length - 1; i >= 0; i--) { const m = S.squash[i]; const sy = m.userData.sy || 1; m.scale.y += (sy - m.scale.y) * Math.min(1, dt * 10); if (Math.abs(m.scale.y - sy) < 0.01 * sy) { m.scale.y = sy; S.squash.splice(i, 1); } }
        if (S.sink > 0 && S.sink < 1) S.sink = Math.min(1, S.sink + dt * 4);
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        A.drain(M, () => groupWorld(M.g ? M.g.row : Math.max(0, M.sel)));
        syncDyn(A);
        if (M.done && !A.finished && !S.fly.length) { const r = M.result(); A.finish(r, { q: r.q, errs: r.errs, heaps: M.heaps() }); }
      },
      draw(g, A) {
        if (!M) return;
        const Rc = A.right(), rails = railOf(M.lv, M.region);
        // the rail's detents (bottom-left)
        rails.forEach((t) => { const p = railBtn(A, t), on = M.rail === t; A.button(p.x, p.y, 30, RAIL_ICON[t], { fill: on ? 'rgba(200,150,40,.85)' : 'rgba(30,20,10,.6)', line: on ? '#FFF6C0' : 'rgba(255,235,190,.6)', label: RAIL_NAME[t], px: 22 }); });
        A.text('מסילת המיון', railBtn(A, rails[0]).x + (rails.length - 1) * 34, railBtn(A, rails[0]).y - 50, { px: 13 });
        if (M.lv === 2) for (const fr of ['small', 'big']) { const p = frameBtn(A, fr), on = M.frame === fr; A.button(p.x, p.y, 30, fr === 'small' ? '◻' : '⬜', { fill: on ? 'rgba(200,150,40,.85)' : 'rgba(30,20,10,.6)', label: fr === 'small' ? '⬅ אמה קטנה' : 'אמה גדולה ➡', px: fr === 'small' ? 20 : 28 }); }
        // the direction of each row (B): into the tablet = taken (small), out of it = returned (big)
        if (M.lv === 2) M.rows.forEach((r, i) => { const p = silScr(A, i); A.text(r.dir === 'in' ? '⬅ נלקח' : 'מוחזר ➡', p.x, p.y - 40, { px: 13, c: r.dir === 'in' ? '#BFE8FF' : '#FFD0A0' }); });
        // the press's handle and the seal (bottom-right)
        const can = M.g && M.g.pits.length >= KAMUT.group && !M.g.pressed;
        A.vslider(Rc.x, Rc.y - 112, M.g && !M.g.pressed ? S.press : 0, { icon: '⬇', label: 'מכבש', fill: can ? 'rgba(255,210,90,.55)' : undefined, knob: can ? '#FFD24A' : undefined });
        const sb = sealBtn(A), sOk = M.g && M.g.pressed && !M.g.mark;
        A.button(sb.x, sb.y, 32, '🔏', { fill: sOk ? 'rgba(200,150,40,.9)' : 'rgba(30,20,10,.45)', label: 'חותם', px: 26 });
        // the rows' counts: what is stamped of what is wanted (the child sees pits fill, the count is for the eye)
        M.rows.forEach((r, i) => { const p = pitScr(A, i, 9); const v = Math.min(r.filled, r.groups) * KAMUT.group * M.unit, of = r.groups * KAMUT.group * M.unit; A.text(`${v.toLocaleString('he-IL')} / ${of.toLocaleString('he-IL')}`, p.x + 46, p.y, { px: 13, align: 'left', c: r.filled >= r.groups ? '#9EF08A' : '#FFF6E0' }); });
        // the tools (C)
        if (M.splitDue) { for (const k of ['chisel', 'saw']) { const row = M.rows.find((r) => r.split === 0); if (row && row.tools && row.tools.includes(k)) continue; const p = S.tools && S.tools.k === k ? S.tools : toolBtn(A, k); A.button(p.x, p.y, 32, k === 'chisel' ? '🔨' : '🪚', { label: k === 'chisel' ? 'מפסלת' : 'מסור', px: 26 }); } const sp = splitScr(A); A.disc(sp.x, sp.y, 36 + 4 * Math.sin(A.t * 6), null, '#FFD24A', 3); }
        // the mark (B, C): its stroke count
        M.rows.forEach((r, i) => { if (r.filled >= r.groups && r.split !== 0) { const q = silScr(A, i); if (q) { A.rr(q.x - 34, q.y - 40, 68, 22, 11, 'rgba(40,90,30,.85)'); A.text('✓ הושלם', q.x, q.y - 29, { px: 13, c: '#D8FFC8', stroke: false }); } } });   // (round 2 of the review: a closed section reads at a glance)
        if (M.g && M.g.mark) { const p = pitScr(A, M.g.row, 4); A.text(M.g.mark === 'frame' ? 'אמה לא נכונה: גרדו (3 תנועות הלוך ושוב)' : 'ספירה כפולה: גרדו (3 תנועות הלוך ושוב)', p.x, p.y - 50, { px: 15, c: '#FFB0A0' }); A.text('↔'.repeat(Math.max(0, 3 - M.g.scrapes)), p.x, p.y + 44, { px: 22, c: '#FFB0A0' }); }
        // the sweep's trail, the hand
        const sw = A.has('sweep'); if (sw && S.sweep) A.seg({ x: S.sweep.x0, y: S.sweep.y0 }, sw, 'rgba(255,233,160,.8)', 6);
        if (S.ready && M.sel < 0 && !A.F.size) { const p = silScr(A, M.rows.findIndex((r) => r.filled < r.groups || r.split === 0)); if (p) A.hand(p.x, p.y); }
        else if (M.g && !M.g.pits.length && !S.fly.length && !A.F.size && M.loops < 2) { const tr = trayScr(A); A.hand((tr.x0 + tr.x1) / 2, (tr.y0 + tr.y1) / 2); }
        else if (can && !A.F.size && M.loops < 2) A.hand(Rc.x, Rc.y - 92);
        else if (sOk && !A.F.size && M.loops < 2) A.hand(sb.x, sb.y);
        if (S.flash) { const k = S.flash.t / S.flash.T; A.text(S.flash.s, A.W / 2, A.H * 0.36 - (1 - k) * 30, { px: S.flash.big ? 40 : 28, c: '#FFE27A' }); }
        
      },
      at() { return C ? groupWorld(M && M.g ? M.g.row : 0) : null; },
      dbg() { return M ? { sel: M.sel, rail: M.rail, frame: M.frame, pits: M.g ? M.g.pits.length : null, pressed: M.g ? M.g.pressed : null, mark: M.g ? M.g.mark : null, rows: M.rows.map((r) => `${r.type}:${r.filled}/${r.groups}`), loops: M.loops, pts: M.pts, max: M.max, done: M.done, fly: S.fly.length, splitDue: M.splitDue, q: M.quality() } : {}; },
    };
    // ── the places ──
    const groupWorld = (row) => W(3.05, 0.3, ROWZ[row] || 0);
    const pitWorld = (row, j) => { const p = PIT(j); return W(p.x, 0.24, (ROWZ[row] || 0) + p.z); };
    const silScr = (A, i) => (i >= 0 && i < M.rows.length ? A.scr(W(-2.05, 0.3, ROWZ[i])) : null);
    const pitScr = (A, row, j) => A.scr(pitWorld(row, j));
    const trayScr = (A) => { const a = A.scr(W(-4.8, 0.3, -2.8)), b = A.scr(W(-2.9, 0.3, 2.8)), c = A.scr(W(-4.8, 0.3, 2.8)), d = A.scr(W(-2.9, 0.3, -2.8)); return { x0: Math.min(a.x, c.x), x1: Math.max(b.x, d.x), y0: Math.min(a.y, d.y), y1: Math.max(b.y, c.y) }; };
    const splitScr = (A) => { const r = M.rows.findIndex((q) => q.split === 0); return A.scr(W(0.4, 0.3, ROWZ[Math.max(0, r)])); };
    const railBtn = (A, t) => { const L = A.left(), rs = railOf(M.lv, M.region), i = rs.indexOf(t); return { x: L.x - 70 + i * 68, y: L.y + 24 }; };
    const frameBtn = (A, f) => { const L = A.left(); return { x: L.x - 40 + (f === 'big' ? 80 : 0), y: L.y - 76 }; };
    const toolBtn = (A, k) => { const L = A.left(); return { x: L.x - 40 + (k === 'saw' ? 84 : 0), y: L.y - 150 }; };
    const sealBtn = (A) => { const R = A.right(); return { x: R.x - 100, y: R.y + 50 }; };   // (low, clear of the rows' counts)
    // ── the sweep's flight ──
    function flyGroup(A, e) {
      const base = M.g.pits.length - e.settled.length; let k = 0;
      const from = (i) => { const p = trayAt(i); return W(p.x, p.y, p.z); };
      e.settled.forEach((t, j) => { const m = S.meshes.get(t.id) || tokenMesh(A, t.t); if (!m.parent) A.G.add(m); S.meshes.set(t.id, m); S.fly.push({ m, a: { ...m.position }, b: pitWorld(M.g.row, base + j), t: 0, d: k++ * 0.06, jump: false, kind: t.t }); if (!m.position.x && !m.position.y) { const p = from(t.id); m.position.set(p.x, p.y, p.z); S.fly[S.fly.length - 1].a = p; } });
      e.jumped.forEach((t) => { const m = tokenMesh(A, t.t); A.G.add(m); const p = from(t.id); m.position.set(p.x, p.y, p.z); S.fly.push({ m, a: p, b: pitWorld(M.g.row, 4), t: 0, d: k++ * 0.06, jump: true }); });
      A.snd('swoosh'); A.buzz(10);
      if (e.jumped.length) A.hint = `${e.jumped.length === 1 ? 'אסימון אחד קפץ' : e.jumped.length + ' אסימונים קפצו'} החוצה: הוא לא מתאים לתבנית של הסעיף. כוונו את המסילה`;
      syncTray(A, e.settled.map((t) => t.id));
    }
    function onPress(A, e) {
      S.sink = 0.01; A.buzz(e && e.k === 'mark' ? [30, 40, 60] : [25, 20, 25]); A.snd(e && e.k === 'mark' ? 'crack' : 'tier');
      try { const p = groupWorld(M.g.row); X.sparks(p.x, p.y + 0.2, p.z, 10); } catch (er) { /* */ }
      A.hint = e && e.k === 'mark' ? (e.why === 'frame' ? 'נמדד באמה הלא נכונה: סימן אדמדם. גרדו אותו' : 'ספירה כפולה: אסימון של קבוצה אחרת נדחס. גרדו') : 'נדחס! הקישו על החותם';
    }
    function stamp(A) {
      const e = M.stamp(); if (!e) { if (M.g && !M.g.pressed) A.hint = M.g.pits.length < KAMUT.group ? 'הקבוצה עוד לא מלאה' : 'קודם דוחסים במכבש'; return; }
      const evs = M.events.slice(-6);
      const big = evs.find((q) => q.k === 'tenThousand') ? 'עשרת אלפים!' : evs.find((q) => q.k === 'thousand') ? (M.rows[e.row].type === 'man' ? `${(M.rows[e.row].filled).toLocaleString('he-IL')} אלפים` : 'אלף!') : evs.find((q) => q.k === 'hundred') ? 'מאה!' : 'עשר!';
      S.flash = { s: big, t: 1.2, T: 1.2, big: big !== 'עשר!' };
      A.snd(big === 'עשר!' ? 'stone' : 'fanfare'); A.buzz(big === 'עשר!' ? 18 : [30, 30, 50]);
      try { const p = groupWorld(e.row); X.sparks(p.x, p.y + 0.3, p.z, big === 'עשר!' ? 8 : 24); } catch (er) { /* */ }
      for (const id of [...S.meshes.keys()]) { const m = S.meshes.get(id); if (!M.g || !M.g.pits.some((t) => t.id === id)) { if (!M.tray.some((t) => t.id === id)) { A.G.remove(m); S.meshes.delete(id); } } }
      S.sink = 0; syncAll(A);
      const r = M.rows[e.row];
      A.hint = M.splitDue ? 'אלף כהנים. גררו את המפסלת ואת המסור אליהם: שתי קבוצות' : r.filled >= r.groups ? 'הסעיף שלם! הניחו את המוט על הצללית הבאה' : 'עוד קבוצה לסעיף הזה: גורפים, דוחסים, מטביעים';
    }
    // ── the tray's tokens and the stamped signs ──
    function syncTray(A, flying = []) {
      const want = new Set(M.tray.slice(0, 40).map((t) => t.id));
      for (const [id, m] of S.meshes) if (!want.has(id) && !flying.includes(id) && !(M.g && M.g.pits.some((t) => t.id === id))) { A.G.remove(m); S.meshes.delete(id); }
      M.tray.slice(0, 40).forEach((t) => { let m = S.meshes.get(t.id); if (!m) { m = tokenMesh(A, t.t); A.G.add(m); S.meshes.set(t.id, m); } if (flying.includes(t.id)) return; const p = trayAt(t.id); m.position.set(C.x + p.x, C.y + p.y, C.z + p.z); m.rotation.y = (t.id * 1.7) % 3; });
    }
    function syncAll(A) {
      syncTray(A);
      for (const s of S.signs) { A.G.remove(s); } S.signs = [];
      const signMat = A.mat('#8A6A24', { roughness: 0.6 }), gold = A.mat('#FFD24A', { emissive: '#7A5200', emissiveIntensity: 0.5 });
      M.rows.forEach((r, i) => {
        const n = Math.min(r.filled, r.groups), many = n > 6;
        for (let j = 0; j < n; j++) { const x = -1.35 + (many ? (j % 5) * 0.62 : j * 0.62), z = ROWZ[i] + (many ? (j < 5 ? -0.24 : 0.24) : 0); const d = A.cyl(many ? 0.22 : 0.26, 0.06, signMat, A.G, 10); d.position.set(C.x + x, C.y + 0.25, C.z + z); S.signs.push(d); }
        S.sil[i].material = r.filled >= r.groups && r.split !== 0 ? A.mat('#6A8A4A', { transparent: true, opacity: 0.8 }) : S.sil[i].material;
        if (r.split === 1) { for (const dz of [-0.2, 0.2]) { const d = A.box(0.9, 0.08, 0.3, gold, C.x + 0.4, C.y + 0.28, C.z + ROWZ[i] + dz); S.signs.push(d); } }
      });
      if (M.g) M.g.pits.forEach((t, j) => { const m = S.meshes.get(t.id); if (m) { const p = pitWorld(M.g.row, j); m.position.set(p.x, p.y, p.z); } });
    }
    function syncDyn(A) {
      const row = M.g ? M.g.row : M.sel;
      S.rod.visible = M.sel >= 0; if (M.sel >= 0) S.rod.position.set(C.x - 2.05, C.y + 0.42, C.z + ROWZ[M.sel]);
      S.gate.position.z = C.z - 2.2 + railOf(M.lv, M.region).indexOf(M.rail) * 1.4;
      const on = M.g && row >= 0, pw = on ? groupWorld(row) : null;
      S.plate.visible = !!on && (S.press > 0.01 || (M.g && M.g.pressed && !M.g.mark && S.sink < 1));
      if (on) { const k = M.g.pressed ? Math.max(0, 1 - S.sink) : S.press; S.plate.position.set(pw.x, pw.y + 0.25 + (1 - k) * 0.9 + 0.12, pw.z); }
      S.rimMesh.visible = !!(on && M.g.pressed && !M.g.mark); if (S.rimMesh.visible) S.rimMesh.position.set(pw.x, pw.y - 0.05, pw.z);
      S.red.visible = !!(on && M.g.mark); if (S.red.visible) { S.red.position.set(pw.x, pw.y + 0.02, pw.z); S.red.material.opacity = 0.25 + 0.4 * (1 - M.g.scrapes / KAMUT.scrape); }
      if (on && M.g.pressed) M.g.pits.forEach((t) => { const m = S.meshes.get(t.id); if (m) m.scale.y = Math.max(0.35, 1 - 0.65 * Math.min(1, S.sink || 1)); });
      if (S.frame) { S.frame.visible = !!(on && M.frame); if (S.frame.visible) { const s = M.frame === 'big' ? 1.12 : 1; S.frame.scale.set(s, 1, s); S.frame.position.set(pw.x, pw.y + 0.05, pw.z); } }
      // the passing kind glows in the tray
      for (const [id, m] of S.meshes) { const t = m.userData.t, pass = M.rail === t || (M.rail === 'people' && (t === 'man' || t === 'priest')); m.traverse((q) => { if (q.isMesh && q.material && q.material.emissive && !M.g?.pits.some((p) => p.id === id)) { q.material = A.mat(TOKENS[t] ? TOKENS[t].c : '#ccc', pass ? { flatShading: true, emissive: '#7A5A10', emissiveIntensity: 0.55 } : { flatShading: true }); } }); }
    }
    // ── prusa0 ── (ירון 22.12: stage 0 the same way as stages 1–2) the crew, wrapped around the act's own frame/dispose
    let CW = null;
    { const f0 = def.frame, d0 = def.dispose;
      def.frame = function (dt, A) { const r = f0 ? f0.call(this, dt, A) : undefined; try { if (!CW && slice1On() && M) { CW = makeCrew(A, X); crewMake(A); } if (CW) { crewFrame(dt, A); if (M && M.done && !CW.fin) { CW.fin = 1; CW.cheer(); CW.say('end', END, 3200); } CW.frame(dt); } } catch (e) { /* */ } return r; };
      def.dispose = function (...a) { try { CW && CW.dispose(); } catch (e) { /* */ } return d0 ? d0.apply(this, a) : undefined; }; }
    const g0 = (A, x, z) => ({ x, y: A.ground(x, z), z });
    const every = (k, act, secs) => { const F = CW.men[k]; if (!F) return; F.__t = (F.__t || 0) + 1 / 60; if (F.__t > secs) { F.__t = 0; try { F.play(act, { restart: true, once: true }); } catch (e) { /* */ } } };
    const END = 'כתב הכמויות מוכן. עכשיו יודעים כמה אבנים להביא מהמחצבה';
    function crewMake() { CW.man('yoav', 'banai-chason'); CW.man('h', 'naar-avoda');
      CW.say('start', 'סופרים כמה אבנים צריך. כל קבוצה של עשר נלחצת בשעווה', 4200); }
    function crewFrame(dt, A) {
      const g = C.y - 2.75;
      CW.put('yoav', { x: C.x - 5.6, y: g, z: C.z + 2.2 }, C); CW.put('h', g0(A, C.x + 6.5, C.z + 3.0), C);   // (beside the table's near corners: from the camera above, standing men read as men, not heads)
      every('h', 'pickup', 3.5);
    }
    // ── /prusa0 ──
    return act3d(m, X, def);
  },
};
