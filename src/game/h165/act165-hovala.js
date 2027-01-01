/* ── build 165 ── h165/act165-hovala.js — minigame ב "מהמחצבה לאתר" in the world (spec v7 §4; the rules: m165-hovala.js).
 * The block on a sledge goes down the road on rollers, held by a rope round a post. The road is laid from the act's station along the
 * quarry road (h139's roadOf; BOOK.s01.site road:n / road:bend / road:steep / road:e), its sections of 10 amot shown as what they are:
 * smooth rock, packed earth, gravel, rock steps, the edge, and the heap's soft bed at the end. Sections already conquered are paved.
 * The camera behind and to the side, following.
 * THE MATERIAL IS THE INTERFACE: the rope (slack in a bow / taut / shaking with dust off the post / about to tear), the wraps on the
 * post (each a ring of 14 dp), the stone's jolts and dust, the road's own look. No speed meter.
 *  · "צאו!": the sledge leaves only on the child's tap.
 *  · RIGHT (352–640, relative): drag DOWN = another wrap (40 dp a wrap, spec v7 §4), UP = fewer; the wraps stay when the finger lifts. A tap on the
 *    post = the full stop. Level C: the same drag sideways sets the beam's notch (−1 / 0 / 1: the two ropes' balance).
 *  · LEFT (0–288, relative): level B steers (sideways), level C chooses at the fork (sideways: right = the long gentle way).
 *  · level B, a gold bay by each post: stop in it, then drag the rope's end (by the post) UP to move it to the next post. */
import { HERO_K } from '../dmuyot/gova.js';   // ── bamai ──
import { makeHv, HV, groundName } from './m165-hovala.js';
import { act3d, DP } from '../h139/act3d.js';
import { roadOf } from '../h139/act-hovala.js';
import { BOOK } from '../world/grid.js';
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';
import { slice1On } from './slice1-bkia.js';   // ── prusa1 ──
import { makeSlice1Hv } from './slice1-hovala.js';
import { propMesh } from '../olam/hamon-props.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)
const TNU1 = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();   // ── prusa1 ── the hauling in the living world: a real rope, the crew, יואב (?slice1=0: as 165) ── /prusa1 ──   // ── m168g ── the Meshy stone sledge (79) in place of the box

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
const ZONE = { L: 288, R: 352 };
const COL = { s: '#CFC8B8', p: '#9A7A52', g: '#A59C8E', t: '#7E766A', e: '#8A5A3A', b: '#D8C79A' };
const STATION = { 1: 'road:n', 2: 'road:bend', 3: 'road:steep' };
export const stationOfHv = (lv, region) => (region === 'e' ? 'road:e' : STATION[lv] || 'road:n');
const at = (road, s) => { const i = Math.max(0, Math.min(road.length - 2, Math.floor(s))), k = Math.max(0, Math.min(1, s - i)), a = road[i], b = road[i + 1]; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, h: a.h + (b.h - a.h) * k }; };

export const HOVALA165_ACT = {
  icon: '🪢', title: 'מהמחצבה לאתר',
  walkLine: () => 'אל הדרך: מורידים את הגוש שחצבתם',
  stand(m, X) { const lv = (X.M.st.lv.hovala | 0) || m.lv || 1, w = X.M.stationOf('hovala'), e = ST(stationOfHv(lv, w && w.region)) || ST('road:n'); return { x: e.x - 6, z: e.z - 4, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, road = null;
    const cfg = X.M && X.M.cfgOf ? X.M.cfgOf('hovala', m.lv) : 0;
    const S = { go: false, ref: null, tapT: 0, lastG: '', shake: 0, bayDrag: null, ended: false, pave: [] };
    let SL = null;   // ── prusa1 ──
    const def = {
      build(A) {
        M = makeHv({ lv: A.lv, region: A.region, cfg, noLose: TNU1 && slice1On() }); A.model = M;
        const station = A.station && /^road:/.test(A.station) ? A.station : stationOfHv(A.lv, A.region);
        A.roadId = station;
        // the bends (level B: the configuration's bend sections) as turns of the road's heading
        const bends = []; if (M.C.bend) for (const [i, sgn] of Object.entries(M.C.bend)) bends.push([+i * HV.sec, (+i + 1) * HV.sec, sgn * 22]);
        road = roadOf(station, { L: M.L() + 30, bends });
        const done = new Set(X.M && X.M.roadOf ? X.M.roadOf(station) : []);
        // the road's sections: plates of their ground (paved where conquered before), the bed at the end
        const R = M.road();
        let plate = (s0, s1, c, y = 0.06) => { const p0 = at(road, s0), p1 = at(road, s1), L = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1; const mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2; const b = A.box(5.5, 0.12, L, A.mat(c, { flatShading: true }), mx, A.ground(mx, mz) + y, mz); b.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z); return b; };
        // ── prusa1 ── (the plates were flat boxes, square tiles floating over a slope) the road's sections draped on the ground itself,
        //  one strip per section, a hand over the ground, its sides frayed into the hill; the paved colour the Mount's own limestone
        const COLW = { s: '#C9C0AC', p: '#9C8262', g: '#A69E90', t: '#8A8274', e: '#8C6A4C', b: '#CDBB92' };
        if (slice1On()) plate = (s0, s1, c, y = 0.08) => {
          const n = Math.max(2, Math.ceil((s1 - s0) / 1.2)), geo = new A.T.PlaneGeometry(1, 1, 4, n), P = geo.attributes.position;
          for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, v = P.getY(i) + 0.5, q = at(road, s0 - 0.4 + (s1 - s0 + 0.8) * v), nx = -Math.sin(q.h), nz = Math.cos(q.h), w = (u - 0.5) * (u === 0 || u === 1 ? 6.4 : 5.4); const x = q.x + nx * w, z = q.z + nz * w; P.setXYZ(i, x, A.ground(x, z) + y, z); }
          geo.computeVertexNormals();
          const hex = c === '#E2D6BC' ? '#CDBE9C' : (Object.entries(COL).find(([, h]) => h === c) ? COLW[Object.entries(COL).find(([, h]) => h === c)[0]] : c);
          const m = new A.T.Mesh(geo, A.mat(hex, { side: A.T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.receiveShadow = true; A.G.add(m);
          m.position.set(0, 0, 0); return m;
        };
        // ── /prusa1 ──
        A.plates = R.map((c, i) => plate(i * HV.sec, (i + 1) * HV.sec - 0.3, done.has(i) ? '#E2D6BC' : COL[c]));
        plate(M.L() - HV.bed, M.L(), COL.b, 0.1);
        // the posts (level B: 0, 40, 80) and the heap's bed
        A.posts = M.posts.map((s) => { const p = at(road, s), sx = -Math.sin(p.h), sz = Math.cos(p.h); const c = A.cyl(0.35, 2.4, A.mat('#6A4A2A'), A.G, 8); const o = KELIM ? 5.4 : 3.6; c.position.set(p.x + sx * o, A.ground(p.x + sx * (KELIM ? o : 0), p.z + sz * (KELIM ? o : 0)) + 1.2, p.z + sz * o); return c; });
        // the stone on its sledge
        const st = A.box(3.2, 1.6, 2.2, A.mat('#D9CBA8', { flatShading: true })); A.stoneMesh = st;
        A.sled = A.box(3.6, 0.3, 2.6, A.mat('#7A5A3A'));
        // ── m168g ── the Meshy sledge (79: runners on rollers, Rambam-era hauling) round the old box, which stays until it is parsed
        // and comes back with ?kelim=0. Its group sits where the box sat (0.3 over the ground), so the model is set 0.3 lower: its
        // deck top at the stone's bottom (0.45), its length turned onto the road (the model lies along its own x, the road runs along the box's z)
        if (kelimOn()) try {
          const box = A.sled, G = new A.T.Group(); A.G.add(G); G.add(box); box.position.set(0, 0, 0); A.sled = G;
          const k = kliMesh('79-mizchelet-avanim-v3', { w: 4.4, h: 0.85, d: 2.9, yaw: Math.PI / 2, onReady: () => { box.visible = false; } }); k.position.y = -0.3; G.add(k);
        } catch (e) { /* (the box) */ }
        // ── /m168g ──
        place(A);
        if (slice1On()) try { SL = makeSlice1Hv(A, X); } catch (e) { SL = null; }   // ── prusa1 ──
        // ── tnufa (23.12, round 3: "the end of the road must be the crane's foot, not a heap") the treadwheel crane stands at the bed's end,
        //  its rope down over the bed: the stone parks under the hook that will lift it ── ?tnufa=0: the bed alone
        if (slice1On() && TNU1) try { const e = at(road, M.L() + 14), C = propMesh('crane'); C.G.position.set(e.x, A.ground(e.x, e.z), e.z); C.G.rotation.y = Math.atan2(-Math.cos(e.h), -Math.sin(e.h)); A.G.add(C.G); A.craneW = C.wheel; } catch (e) { /* */ }
      },
      cam(A) { return view(A); },
      dispose() { try { SL && SL.dispose(); } catch (e) { /* */ } },   // ── prusa1 ──
      ready(A) {
        A.hint = 'האבן על המזחלת. הקישו "צאו!" והיא יוצאת לדרך';
        A.bot = { go: () => goAt(A), post: () => postAt(A), right: () => ({ x: 500, y: 200 }), left: () => ({ x: 140, y: 200 }) };
      },
      claim(f, A) {
        if (!M || M.done) return null;
        if (!S.go && !S.flown) { S.flown = true; const v = view(A); try { X.shot(v.eye, v.aim, 0.6); } catch (er) { /* */ } return null; }   // a tap skips the flight
        if (!S.go) { if (A.dist(f, goAt(A)) <= 48) return 'go'; return null; }
        if (f.x >= ZONE.R) {
          if (M.lv === 2 && M.inBay() && M.v <= 0.05 && A.dist(f, postAt(A)) <= 56) { S.bayDrag = { y0: f.y }; return 'ropeEnd'; }
          S.ref = { w: M.want, b: M.beam }; f.data = { t0: A.t }; return 'wraps';
        }
        if (f.x <= ZONE.L && M.lv >= 2) { f.data = { s0: M.steer }; return 'steer'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'wraps') {
          const dy = f.y - f.y0, dx = f.x - f.x0;
          const n = Math.max(0, Math.min(3, S.ref.w + Math.round(dy / 40)));
          if (n !== M.want) { M.ask(n); A.snd('rope'); A.buzz(8); }
          if (M.lv === 3) { const b = Math.max(-1, Math.min(1, S.ref.b + Math.round(dx / 60))); if (b !== M.beam) { M.beamTo(b); A.snd('tap'); A.buzz(6); } }
        } else if (f.role === 'steer') M.steerTo(Math.max(-1, Math.min(1, f.data.s0 + (f.x - f.x0) / 90)));
      },
      up(f, A) {
        if (f.role === 'go') { S.go = true; A.snd('rope'); A.buzz(15); A.hint = M.lv === 3 ? 'ימין: ↓ כריכה ↑ שחרור, ↔ מוט האיזון לפי הטיית הדרך' : M.lv === 2 ? 'ימין: כריכות. שמאל: היגוי. במפרץ הזהוב עוצרים ומעבירים את החבל' : 'ימין: גררו למטה לכריכה נוספת, למעלה לשחרור. קראו את הדרך'; return; }
        if (f.role === 'wraps') { const moved = Math.hypot(f.x - f.x0, f.y - f.y0); if (moved < 14 && A.t - f.data.t0 < 0.35) { M.stop(); A.snd('thud'); A.buzz(20); } return; }
        if (f.role === 'ropeEnd') { if (S.bayDrag && f.y - S.bayDrag.y0 >= 60 && M.moveRope()) { A.snd('rope'); A.buzz(12); A.hint = 'החבל עבר לעמוד הבא. משחררים וממשיכים'; } S.bayDrag = null; }
      },
      frame(dt, A) {
        if (M && HERO_K < 1 && !S.go && !S.flown) {   // ── bamai-3 ── (the stone first, with the road before it; then in to it. The old flight left the stone out of the picture for three seconds)
          const p = at(road, M.s), y = A.ground(p.x, p.z), fx = Math.cos(p.h), fz = Math.sin(p.h);
          if (!S.fly) { try { X.shot([p.x - fx * 25 - fz * 13, y + 15, p.z - fz * 25 + fx * 13], [p.x + fx * 13, y, p.z + fz * 13], 0.01); } catch (er) { /* */ } }
          S.fly = (S.fly || 0) + dt; if (S.fly > 1.7) { S.flown = true; const v = view(A); try { X.shot(v.eye, v.aim, 1.3); } catch (er) { /* */ } }
        }
        if (M && !S.go && !S.flown && HERO_K >= 1) {   // spec v7 §4: before the start, a 3-second flight along the road (any tap skips it)
          S.fly = (S.fly || 0) + dt; const k = Math.min(1, S.fly / 3), p = at(road, k * M.L()), y = A.ground(p.x, p.z), fx = Math.cos(p.h), fz = Math.sin(p.h);
          try { X.track([p.x - fx * 30 - fz * 18, y + 34, p.z - fz * 30 + fx * 18], [p.x + fx * 20, y, p.z + fz * 20], 3.2); } catch (er) { /* */ }
          if (k >= 1) { S.flown = true; const v = view(A); try { X.shot(v.eye, v.aim, 0.8); } catch (er) { /* */ } }
        }
        if (!M || !S.go) { place(A); slFrame(dt, A); return; }
        if (!M.done) M.step(dt);
        const out = A.drain(M, () => A.at());
        for (const e of out) {
          if (e.k === 'score' && e.why === 'flow') { paint(A, e.sec); const q = stoneScr(A); A.pop(q.x, q.y - 60, 'קטע בזרימה'); }
          if (e.k === 'score' && e.why === 'gear') { const q = stoneScr(A); A.pop(q.x, q.y - 80, 'הילוך בזמן!', '#FFE07A'); }
          if (e.k === 'score' && e.why === 'rescue') { const q = stoneScr(A); A.pop(q.x, q.y - 60, 'הצלתם את האבן!', '#9EF08A'); }
          if (e.k === 'score' && e.why === 'bay') { const q = postAt(A); A.pop(q.x, q.y - 60, 'במרכז המפרץ'); }
          if (e.k === 'edge') { A.hint = 'האבן נתפסה על שפת הקדרון! הפועלים גוררים אותה בחזרה. בפעם הבאה כורכים לפני הקצה'; A.snd('scrape'); try { X.shake && X.shake(0.25, 0.5); } catch (er) { /* */ } }
          if (e.k === 'back') { A.hint = 'האבן גלשה לצד הדרך: גוררים אותה בחזרה וממשיכים'; A.snd('scrape'); }
          if (e.k === 'fibre') { A.hint = 'עצירה מלאה במהירות: סיבי החבל נקרעים'; }
          if (e.k === 'damage' && e.why === 'ropeEnd') A.hint = 'סוף החבל! במפרץ הזהוב עוצרים ומעבירים אותו לעמוד הבא';
          if (e.k === 'damage' && e.why === 'jump') A.hint = 'במדרגות הסלע נכנסים לאט';
          if (e.k === 'damage' && e.why === 'turn') A.hint = 'האבן מסתובבת: מוט האיזון לפי הטיית הקטע';
          if (e.k === 'parked') { try { SL && SL.done(M.park === 'gold'); } catch (er) { /* */ } A.snd(M.park === 'gold' ? 'good' : 'thud'); if (M.park === 'gold') { try { X.perfect('חנייה רכה!', A.at()); } catch (er) { /* */ } } }
          if (e.k === 'perfectRun') { try { X.perfect('ירידה מושלמת!', A.at()); } catch (er) { /* */ } }
        }
        // the ground under the stone: its name once, when it changes (the road's own look says it first)
        const g = M.s >= M.L() - HV.bed ? 'b' : M.groundAt(M.s); if (g !== S.lastG) { S.lastG = g; if (g === 'b') A.hint = TNU1 ? 'רגל המנוף: המצע הרך בולם. נכנסים לאט מתחת לוו' : 'הערימה: המצע הרך בולם. נכנסים לאט'; }
        S.shake = M.v > HV.flow[1] ? Math.min(1, (M.v - HV.flow[1]) / 0.5) : 0;
        place(A); slFrame(dt, A);
        const v = view(A); try { X.track(v.eye, v.aim, 2.2); } catch (er) { /* */ }
        if (M.done && !S.ended) { S.ended = true; const r = M.result(); setTimeout(() => A.finish(r, { lost: r.lost, dest: A.region, scratches: r.scratches, conquered: r.conquered, road: A.roadId }), 600); }
      },
      draw(g, A) {
        if (!M) return;
        if (!S.go) { const p = goAt(A); A.button(p.x, p.y, 44, '', { fill: 'rgba(120,80,20,.85)', line: '#FFD24A', lw: 4 }); A.text('צאו!', p.x, p.y + 1, { px: 24 }); A.hand(p.x + 30, p.y + 10); }
        // the rope: from the post to the stone — slack (a bow), taut, shaking, about to tear
        const P = postAt(A), Q = stoneScr(A);
        const k = M.wraps, taut = M.wraps > 0 && M.v > 0.05, bow = taut ? 0 : 26;
        const j = S.shake ? Math.sin(A.t * 60) * 4 * S.shake : 0;
        if (!SL) { g.save(); g.beginPath(); g.moveTo(P.x, P.y); g.quadraticCurveTo((P.x + Q.x) / 2 + j, (P.y + Q.y) / 2 + bow + j, Q.x, Q.y);
        g.lineWidth = 8; g.strokeStyle = M.overT > 0 ? '#E8B070' : taut ? '#D8B878' : '#B89860'; g.lineCap = 'round'; g.stroke();
        g.lineWidth = 2; g.strokeStyle = 'rgba(60,40,10,.6)'; g.setLineDash([6, 6]); g.stroke(); g.restore(); }   // ── prusa1 ── (in the world the rope is the world's own: no rope on the screen) ──
        if (S.shake > 0.3) for (let i = 0; i < 4; i++) A.disc(P.x - 10 + i * 7, P.y + 18 + Math.sin(A.t * 20 + i) * 4, 3, 'rgba(210,190,150,.7)');
        // the post with its wraps (each a ring of 14 dp)
        A.rr(P.x - 16, P.y - 60, 32, 120, 8, '#6A4A2A', '#2A1A0A', 2);
        for (let i = 0; i < 3; i++) { const on = i < k, y = P.y + 30 - i * 22; A.rr(P.x - 22, y - 7, 44, 14, 7, on ? '#D8B878' : 'rgba(255,255,255,.08)', on ? '#4A3010' : 'rgba(255,235,190,.35)', 2); }
        if (M.want !== M.wraps) A.text(M.want > M.wraps ? '↓' : '↑', P.x + 40, P.y, { px: 22 });
        if (M.lock) A.text('✋', P.x, P.y - 78, { px: 24, stroke: false });
        // level B: the bay's rope end (gold) to drag up
        if (M.lv === 2 && M.inBay()) { A.disc(P.x, P.y - 96, 20 + 3 * Math.sin(A.t * 6), 'rgba(255,210,80,.35)', '#FFD24A', 3); A.text('⇣', P.x, P.y - 96, { px: 22 });   /* pull the rope's end DOWN onto the next post (one drag language: down = pull) */ if (M.v <= 0.05 && !A.has('ropeEnd')) A.hand(P.x + 24, P.y - 90); }
        // level C: the beam (3 detents) under the post
        if (M.lv === 3) { const bx = P.x, by = P.y + 84; A.rr(bx - 60, by - 6, 120, 12, 6, '#5A3A1A'); for (const d of [-1, 0, 1]) A.disc(bx + d * 48, by, 7, d === M.beam ? '#FFD24A' : 'rgba(255,235,190,.4)'); const t = M.tiltAt(M.s); A.text(t < 0 ? '⟋' : t > 0 ? '⟍' : '—', bx, by - 26, { px: 20 }); }
        // level B: the steering (left), level C: the fork's sign
        if (M.lv === 2) { const c = { x: 140, y: A.H - 90 }; A.rr(c.x - 90, c.y - 8, 180, 16, 8, 'rgba(30,20,10,.4)'); A.disc(c.x + M.steer * 80, c.y, 14, '#FFF0C8', '#3A2A10', 3); }
        if (M.lv === 3 && M.C.fork != null && M.forked == null && M.sec() >= M.C.fork - 3) { const c = { x: 140, y: A.H - 100 }; A.text('⤹ קצר ותלול', c.x - 60, c.y, { px: 15, c: M.steer <= 0.3 ? '#FFD24A' : '#FFF6E0' }); A.text('ארוך ומתון ⤸', c.x + 60, c.y, { px: 15, c: M.steer > 0.3 ? '#FFD24A' : '#FFF6E0' }); }
      },
      at(A) { const p = at(road, M ? M.s : 0); return { x: p.x, y: A.ground(p.x, p.z) + 2, z: p.z }; },
      dbg() { return M ? { s: +M.s.toFixed(1), v: +M.v.toFixed(2), wraps: M.wraps, want: M.want, sec: M.sec(), flowing: M.flowing, done: M.done, park: M.park, go: S.go, cfg } : {}; },
    };
    function place(A) {
      if (!road) return; const p = at(road, M ? M.s : 0), y = A.ground(p.x, p.z), side = M && M.lv === 2 ? M.y * 2.6 : 0, sx = -Math.sin(p.h), sz = Math.cos(p.h);
      const x = p.x + sx * side, z = p.z + sz * side, j = S.shake ? Math.sin(A.t * 40) * 0.08 * S.shake : 0;
      A.stoneMesh.position.set(x, y + 1.25 + j, z); A.sled.position.set(x, y + 0.3, z);
      const roll = M && M.lv === 3 && M.tiltAt(M.s) !== M.beam ? 0.12 * Math.min(1, M.turnT / 4) : 0;
      A.stoneMesh.rotation.set(roll, -p.h, 0); A.sled.rotation.set(0, -p.h, 0);
      if (KELIM) { const fx = Math.cos(p.h) * 2, fz = Math.sin(p.h) * 2, y1 = A.ground(x + fx, z + fz), y0 = A.ground(x - fx, z - fz), pit = Math.atan2(y1 - y0, 4), ym = Math.max(y, (y0 + y1) / 2); A.stoneMesh.position.y = ym + 1.25 + j; A.sled.position.y = ym + 0.3; for (const o of [A.stoneMesh, A.sled]) o.rotation.order = 'YXZ'; A.stoneMesh.rotation.set(roll, -p.h, pit); A.sled.rotation.set(0, -p.h, pit); }   // ── tzevet-1 ── (K1-89: the sledge stayed level like a tray: one end in the ground, the other in the air)
    }
    function slFrame(dt, A) {   // ── prusa1 ──
      if (!SL || !M || !road || !A.posts) return;
      const pc = A.posts[Math.min(A.posts.length - 1, M.post | 0)], p = at(road, M.s);
      SL.frame(dt, M, { x: pc.position.x, y: A.ground(pc.position.x, pc.position.z), z: pc.position.z }, { x: A.sled.position.x, y: A.ground(p.x, p.z), z: A.sled.position.z, h: p.h });
    }
    function paint(A, i) { const b = A.plates && A.plates[i]; if (b) { if (SL) { b.material = A.mat('#CDBE9C', { side: A.T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); const q = A.at(); try { X.dust(q.x, q.y - 1.5, q.z, 6, 2); } catch (e) { /* */ } return; } b.material = A.mat('#E2D6BC', { flatShading: true }); try { X.dust(b.position.x, b.position.y, b.position.z, 6, 2); } catch (e) { /* */ } } }
    function view(A) { const p = at(road, M ? M.s : 0), y = A.ground(p.x, p.z), fx = Math.cos(p.h), fz = Math.sin(p.h), sx = -fz, sz = fx; if (SL && HERO_K < 1) return { eye: [p.x - fx * 14 + sx * 10.5, y + 7.5, p.z - fz * 14 + sz * 10.5], aim: [p.x + fx * 4, y + 1.2, p.z + fz * 4] }; if (SL) return { eye: [p.x - fx * 20 + sx * 15, y + 12, p.z - fz * 20 + sz * 15], aim: [p.x + fx * 22, y - 2, p.z + fz * 22] };   /* ── prusa1 ── (wider: the post, the crew and the road ahead in one picture) */ return { eye: [p.x - fx * 14 + sx * 13, y + 13, p.z - fz * 14 + sz * 13], aim: [p.x + fx * 12, y - 1, p.z + fz * 12] }; }
    const goAt = (A) => ({ x: A.W / 2, y: A.H - 90 });
    const postAt = (A) => ({ x: A.W - 96, y: A.H - 140 });
    const stoneScr = (A) => { const q = A.at(); return A.scr(q.x, q.y, q.z); };
    void groundName; void DP;
    return act3d(m, X, def);
  },
};
