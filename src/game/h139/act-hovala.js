/* ── build 139 ── h139/act-hovala.js — minigame 2 "מהמחצבה לאתר" in the world (spec v6 §3.2, §12.2; the rules: m-hovala.js).
 * A block from the quarry goes down the road on wooden rollers, held by a rope round a post (SnowRunner's winch and anchors). The road
 * is laid along the quarry road of BOOK.s01.site (road.main) from the act's station: A road:n (40 straight), B road:bend (100 with a
 * bend), C road:steep (120 steep, pairs of posts). The camera behind and to the side, 3/4, following; 40 amot ahead in sight.
 *  · RIGHT, the brake (a vertical slider): pull down from the touch, 0..160 dp = 0..100 %; the deceleration linear in it. Released, the
 *    rope runs free. Stopped (v < 0.1) and released: the rope LOCKS. The roller that came out behind returns to the right hand (an icon
 *    by the brake); while locked tap the marked place before the stone (72 dp): it goes in front. A broken roller: tap the reserve.
 *  · LEFT: A — before leaving drag the rope's end to the post (snap 48); B — tap the blinking next post (64 dp) while braking;
 *    C — tap each pair's mark, and the one horizontal BALANCE slider: the share of the load on the left rope (the target notch moves
 *    with the bend). The south: an ox cart crosses the road; stop and let it pass.
 *  · the stone that arrives lies in the region's heap (world3d.js); the road's rollers' furrow stays. */
import { BOOK } from '../world/grid.js';
import { makeHovala, HOV } from './m-hovala.js';
import { act3d, DP } from './act3d.js';

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
/** the road of one visit: from its station along the quarry road's direction, the level's bends, every amah a point */
export function roadOf(station, P) {
  const e = ST(station) || ST('road:n'), R = BOOK.s01.site.road;
  let main = R.main, i = -1;
  for (const L of [R.main, R.east, R.south]) { const j = L.findIndex(([x, z]) => Math.hypot(x - e.x, z - e.z) < 1); if (j >= 0 && j < L.length - 1) { main = L; i = j; break; } }
  if (i < 0) { main = R.main; i = 0; }
  const nx = main[i + 1][0] - e.x, nz = main[i + 1][1] - e.z; let h = Math.atan2(nz, nx);
  const pts = []; let x = e.x, z = e.z;
  for (let s = 0; s <= P.L + 12; s++) {
    pts.push({ s, x, z, h });
    let turn = 0; for (const [a, b, deg] of P.bends) if (s >= a && s < b) turn = (deg * Math.PI / 180) / (b - a);
    h -= turn;   // (a left bend turns the heading left: −, in a world whose z grows to the screen's bottom)
    x += Math.cos(h); z += Math.sin(h);
  }
  return pts;
}
const at = (road, s) => { const i = Math.max(0, Math.min(road.length - 2, Math.floor(s))), k = Math.max(0, Math.min(1, s - i)), a = road[i], b = road[i + 1]; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, h: a.h + (b.h - a.h) * k }; };
const STATION = { 1: 'road:n', 2: 'road:bend', 3: 'road:steep' };
const stationOf = (lv, region) => (region === 'e' ? 'road:e' : STATION[lv] || 'road:n');

export const HOVALA_ACT = {
  icon: '🪢', title: 'מהמחצבה לאתר',
  walkLine: () => 'אל הדרך: מורידים אבן מהמחצבה',
  stand(m, X) { const lv = (X.M.st.lv.hovala | 0) || m.lv || 1, w = X.M.stationOf('hovala'), e = ST(stationOf(lv, w && w.region)); return { x: e.x - 6, z: e.z - 4, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => {
    let M = null, road = null;
    const S = { brake: 0, bal: 0.5, rope: null, lockT: 0, cartX: 0, stopT: 0 };
    const yAt = (A, s) => { const p = at(road, s); return A.ground(p.x, p.z); };
    const def = {
      build(A) {
        const st = stationOf(A.lv, A.region);
        M = makeHovala({ lv: A.lv, region: A.region === 'e' ? 'e' : A.region === 's' ? 's' : 'sw', dest: A.region });
        A.model = M; road = roadOf(st, M.P); A.stand = { x: road[0].x, z: road[0].z };
        const T = A.T;
        // the road: a ribbon of packed earth, 5 amot wide, a hand's breadth over the ground
        const pos = [], idx = [];
        road.forEach((p, i) => { const sx = -Math.sin(p.h), sz = Math.cos(p.h); for (const k of [-2.6, 2.6]) { const x = p.x + sx * k, z = p.z + sz * k; pos.push(x, A.ground(x, z) + 0.12, z); } if (i) { const b = i * 2; idx.push(b - 2, b, b - 1, b - 1, b, b + 1); } });
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        const rd = new T.Mesh(geo, A.mat('#9C8460', { side: T.DoubleSide })); rd.receiveShadow = true; A.G.add(rd);
        // the posts (pairs at level C) and the end mark
        A.posts = [];
        for (const s of M.P.posts) for (const side of M.P.pairs ? [-1, 1] : [1]) {
          const p = at(road, s), sx = -Math.sin(p.h), sz = Math.cos(p.h), x = p.x + sx * 3.6 * side, z = p.z + sz * 3.6 * side;
          const post = A.cyl(0.32, 2.6, A.mat('#6B4A2A')); post.position.set(x, A.ground(x, z) + 1.3, z); A.posts.push({ s, side, mesh: post, x, z, y: A.ground(x, z) + 2.3 });
        }
        { const p = at(road, M.P.L), y = A.ground(p.x, p.z); const st2 = A.cyl(0.12, 4, A.mat('#7A5A3A')); st2.position.set(p.x - Math.sin(p.h) * 3.2, y + 2, p.z + Math.cos(p.h) * 3.2); A.box(1.4, 0.9, 0.05, A.mat('#C83A2A'), st2.position.x + 0.7, y + 3.4, st2.position.z); A.endMark = p; }
        // the stone on its rollers
        A.stone = new T.Group(); A.G.add(A.stone);
        A.box(2.4, 1.6, 3.4, A.mat('#D9CCB0', { flatShading: true }), 0, 1.15, 0, A.stone);
        A.rollers = [0, 1, 2, 3, 4, 5].map(() => { const r = A.cyl(0.3, 3.0, A.mat('#A07A4A'), A.G, 10); r.rotation.z = Math.PI / 2; r.visible = false; return r; });
        // the rope: a thin rod from the post to the stone (stretched each frame)
        A.ropes = [0, 1].map(() => { const r = A.cyl(0.06, 1, A.mat('#C9A86A'), A.G, 6); r.visible = false; return r; });
        // build 152 (rule-67 ג3): the rope as 10 links on a curve — slack it sags and sways, taut it is straight and thick (the old rods
        // stay, hidden: A.ropes)
        A.links = [0, 1].map(() => Array.from({ length: 10 }, () => { const r = A.cyl(0.07, 1, A.mat('#C9A86A'), A.G, 6); r.visible = false; return r; }));
        // build 152 (ו2): in the east the road runs along the Kidron's lip — a dark drop beside it, on the valley's side
        if (M.region === 'e') {
          const lip = [], dn = []; road.forEach((p) => { const sx = -Math.sin(p.h), sz = Math.cos(p.h), sg = sx >= 0 ? 1 : -1; for (const k of [3.0, 8.0]) { const x = p.x + sx * k * sg, z = p.z + sz * k * sg; lip.push(x, A.ground(p.x, p.z) + (k > 4 ? -6 : 0.1), z); } });
          road.forEach((p, i) => { if (i) { const b = i * 2; dn.push(b - 2, b, b - 1, b - 1, b, b + 1); } });
          const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(lip, 3)); g2.setIndex(dn); g2.computeVertexNormals();
          A.G.add(new T.Mesh(g2, A.mat('#4A3E30', { side: T.DoubleSide })));
        }
        // the south's cart (crosses at the road's 30th amah)
        if (M.region === 's') { A.cart = new T.Group(); A.G.add(A.cart); A.box(2.6, 1.2, 1.8, A.mat('#7A5530'), 0, 1.1, 0, A.cart); for (const w of [-1, 1]) { const wh = A.cyl(0.6, 0.25, A.mat('#4A3420'), A.cart, 12); wh.rotation.x = Math.PI / 2; wh.position.set(w * 0.9, 0.6, 1); const wh2 = A.cyl(0.6, 0.25, A.mat('#4A3420'), A.cart, 12); wh2.rotation.x = Math.PI / 2; wh2.position.set(w * 0.9, 0.6, -1); } }
        place(A);
      },
      cam(A) { return view(A); },
      ready(A) { A.bot = { rope: () => ropeEndScr(A), post: (k) => postMark(A, k), mark: () => markScr(A), right: () => A.right(), left: () => A.left() }; A.hint = M.P.pairs ? 'הקישו על סמן זוג העמודים: שני החבלים מתחברים' : 'גררו את קצה החבל (משמאל) אל העמוד'; },
      claim(f, A) {
        if (!M || M.done) return null;
        const Lc = A.left(), Rc = A.right();
        // the rope's end (A, B: before leaving) — an object: the left hand drags it
        if (M.phase === 'rope' && !M.P.pairs) { const r = ropeEndScr(A); if (A.dist(f, r) <= 44) { S.rope = { x: f.x, y: f.y }; return 'rope'; } }
        // the pair's mark (C): before leaving, and the next pair later
        if (M.P.pairs) { const k = M.phase === 'rope' ? 0 : M.post + 1; if (k < M.P.posts.length) { const q = postMark(A, k); if (A.dist(f, q) <= DP.target / 2 + 8) return 'pair'; } }
        // B: the blinking post
        if (M.lv === 2 && M.blinking()) { const q = postMark(A, M.post + 1); if (A.dist(f, q) <= DP.target / 2 + 8) return 'post'; }
        // the marked place for the returned roller (72 dp), the reserve
        if (M.pending()) { const q = markScr(A); if (A.dist(f, q) <= 36 + 6) return 'roller'; }
        if (M.broken && A.dist(f, { x: Rc.x - 92, y: Rc.y + 30 }) <= 36) return 'reserve';
        // C: the balance slider (left corner)
        if (M.P.pairs && M.phase === 'run' && f.x <= Lc.x + 110 && f.y >= Lc.y - 50) return 'bal';
        // the brake (right corner): anywhere in its column
        if (M.phase === 'run' && Math.abs(f.x - Rc.x) <= 56 && f.y >= Rc.y - 130) return 'brake';
        return null;
      },
      move(f, A) {
        if (f.role === 'rope') { S.rope.x = f.x; S.rope.y = f.y; }
        if (f.role === 'brake') S.brake = Math.max(0, Math.min(1, (f.y - f.y0) / DP.slider));
        if (f.role === 'bal') { const Lc = A.left(); S.bal = Math.max(0, Math.min(1, (f.x - (Lc.x - 80)) / DP.slider)); M.setBalance(S.bal); }
      },
      up(f, A) {
        if (f.role === 'rope') { const p = { x: f.x, y: f.y }, q = postMark(A, 0); S.rope = null; if (A.dist(p, q) <= DP.snap) { M.attach(); A.snd('rope'); A.buzz(12); A.hint = 'משכו את מחוון הבלימה (מימין) ושחררו לאט: האבן יורדת'; } return; }
        if (f.role === 'pair') { if (M.phase === 'rope') { M.attach(); A.snd('rope'); A.hint = 'מחוון האיזון (משמאל) על החריץ הזהוב, והבלם מימין'; } else { const e = M.movePost(); if (e) A.snd('rope'); } return; }
        if (f.role === 'post') { const e = M.movePost(); if (e) { A.snd('rope'); A.buzz(10); } return; }
        if (f.role === 'roller') { if (!M.locked) { A.hint = 'קודם עוצרים: עוזבים את הבלם כשהאבן עומדת, והחבל ננעל'; return; } const e = M.placeRoller(); if (e) { A.snd('wood'); A.buzz(10); A.hint = 'הגליל לפני האבן. נגיעה בבלם משחררת'; } return; }
        if (f.role === 'reserve') { const e = M.replace(); if (e) { A.snd('wood'); A.hint = 'גליל חדש מתחת לאבן. ממשיכים'; } return; }
        if (f.role === 'brake') { S.brake = 0; S.brakeHold = false; M.release(); }
      },
      frame(dt, A) {
        if (!M) return;
        if (A.has('brake') && !S.brakeHold && !(S.fall && !S.fall.east)) M.setBrake(Math.max(S.brake, 0.0001)); else if (M.brake > 0 && !A.has('brake')) M.release();   // build 152 round 3 (ChatGPT): after a slip the held brake is ignored until the finger lifts — a new touch, once the haul back is over
        const was = { locked: M.locked, back: M.back.length, post: M.post };
        M.step(dt);
        const out = A.drain(M, () => A.at());
        for (const e of out) {
          if (['unlock', 'thump', 'tear', 'slip', 'ropeEnd', 'out'].includes(e.k)) S.lockClean = false;
          if (e.k === 'lock') { S.lockClean = !M.pending() && !M.broken; A.snd('thud'); A.buzz(15); if (M.pending()) A.hint = 'החבל נעול. הקישו על המקום המסומן לפני האבן: הגליל עובר קדימה'; }
          if (e.k === 'out') A.hint = 'גליל יצא מאחור! עצרו, עזבו את הבלם, והניחו אותו לפני האבן';
          if (e.k === 'thump') { A.snd('thud'); A.hint = 'האבן נעצרה בחבטה על 3 גלילים: הגליל נשחק. הניחו את הגליל מלפנים'; }
          if (e.k === 'break') A.hint = 'הגליל נשבר. הקישו על ערימת הרזרבה';
          if (e.k === 'tear') A.hint = 'החבל נקרע: האבן גלשה עד העמוד הבא. בולמים מוקדם ובעדינות';
          if (e.k === 'slip' && e.why === 'drift') A.hint = 'האבן סטתה עד השפה וגלשה. בעיקול בולמים לפני שהיא סוטה';
          else if (e.k === 'slip') A.hint = e.why === 'cart' ? 'עגלה בצומת! עוצרים ונותנים לה לעבור' : 'מהר מדי: האבן גלשה מהדרך. ממשיכים מכאן, לאט';
          if (e.k === 'moving') A.hint = e.inMotion ? 'העוגן עובר בתנועה' : 'העוגן עובר';
          if (e.k === 'lost') A.hint = 'האבן נפלה לקדרון';
          if (e.k === 'fall') { S.brakeHold = A.has('brake'); S.fall = { t: 0, east: e.east, sign: S.sideSign || 1 }; A.snd(e.east ? 'hovBad' : 'scrape'); A.buzz(40); try { X.shake(0.3, 0.6); } catch (er) { /* */ } }
          if (e.k === 'drift') { A.hint = 'האבן סוטה אל השפה! בולמים עד הפס הירוק'; A.snd('scrape'); A.buzz(25); }
          if (e.k === 'saved') { const q = stoneScr(A); A.pop(q.x, q.y - 50, 'הצלתם את האבן!', '#9EF08A'); A.hint = 'האבן חזרה למרכז הדרך'; }
        }
        void was;
        // build 152 (ג3): a taut rope creaks — the louder the closer to tearing
        if (M.tension > 85 && !M.locked) { S.creakT = (S.creakT || 0) - dt; if (S.creakT <= 0) { S.creakT = 0.7; try { X.play('creak', { tension: Math.min(1, (M.tension - 60) / 50) }); } catch (er) { /* */ } } }
        // the stop by the mark, at the road's end
        if (M.canFinish() && (S.lockClean || M.s >= M.P.L + 7.9) && !M.pending() && !M.broken && !A.has('brake')) { S.stopT += dt; if (S.stopT > 0.6) { M.finish(); A.drain(M, () => A.at()); } } else S.stopT = 0;
        if ((M.done || M.lost) && !A.finished && !(S.fall && S.fall.east && S.fall.t < 2.0)) { const r = M.result(); if (M.phase === 'done' && !M.lost) A.snd('settle'); A.finish(r, { lost: !!M.lost, dest: A.region }); }
        if (S.fall) { S.fall.t += dt; if (S.fall.east && S.fall.t > 1.0 && !S.fall.dust) { S.fall.dust = true; try { X.dust(A.stone.position.x, A.stone.position.y, A.stone.position.z, 30, 6); } catch (er) { /* */ } } 
          // build 152 round 2 (ChatGPT): off the road (not east) the stone is HAULED back to the road's middle — scraping, the rope creaking, dust puffs
          if (S.fall && !S.fall.east && S.fall.t > 2.2) { if (!S.fall.haul) { S.fall.haul = true; S.fall.puff = 0; A.snd('scrape'); A.hint = 'גוררים את האבן בחזרה אל הדרך'; try { X.play('creak', { tension: 0.8 }); } catch (er) { /* */ } }
            S.fall.puff -= dt; if (S.fall.puff <= 0) { S.fall.puff = 0.4; try { X.dust(A.stone.position.x, A.stone.position.y, A.stone.position.z, 8, 2); } catch (er) { /* */ } } } }
        if (A.cart) { const c = M.cartIn(); const ph = (M.t % HOV.cart.every) / HOV.cart.cross; S.cartX = c ? -7 + 14 * ph : -9; }
        place(A);
        const v = view(A); try { X.track(v.eye, v.aim, 2.2); } catch (e) { /* */ }
      },
      draw(g, A) {
        if (!M) return;
        const Lc = A.left(), Rc = A.right();
        // the rope's end and the posts' marks
        if (M.phase === 'rope' && !M.P.pairs) { const r = S.rope || ropeEndScr(A), q = postMark(A, 0); A.seg(stoneScr(A), r, '#E8CF8A', 4); A.disc(q.x, q.y, DP.snap, 'rgba(255,214,90,.12)', 'rgba(255,214,90,.8)', 2); A.disc(r.x, r.y, 14, '#E8CF8A', '#5A3A10', 3); if (!S.rope) A.hand(r.x + 30, r.y); }
        if (M.P.pairs) { const k = M.phase === 'rope' ? 0 : M.post + 1; if (k < M.P.posts.length) { const q = postMark(A, k), near = M.phase === 'rope' || M.P.posts[k] - M.s <= HOV.blink; if (near) { A.disc(q.x, q.y, 30, 'rgba(255,214,90,.25)', '#FFD24A', 3 + 2 * Math.sin(A.t * 8)); A.text('⚓', q.x, q.y, { px: 22, stroke: false }); } } }
        if (M.lv === 2 && M.blinking()) { const q = postMark(A, M.post + 1); A.disc(q.x, q.y, 30, 'rgba(255,214,90,.25)', '#FFD24A', 3 + 2 * Math.sin(A.t * 10)); A.text('⚓', q.x, q.y, { px: 22, stroke: false }); }
        // the marked place for the roller
        if (M.pending()) { const q = markScr(A); A.disc(q.x, q.y, 36, M.locked ? 'rgba(255,214,90,.25)' : 'rgba(255,255,255,.08)', M.locked ? '#FFD24A' : 'rgba(255,255,255,.6)', 3); A.text('🪵', q.x, q.y, { px: 22, stroke: false }); if (M.locked) A.hand(q.x + 28, q.y); }
        // the right: the brake, the speed and the tension, the rollers in hand, the reserve
        A.vslider(Rc.x, Rc.y - 80, A.has('brake') ? S.brake : 0, { icon: M.locked ? '🔒' : '✋', label: 'בלם' });
        const sx = Rc.x - 70, sy = Rc.y - 90, H = 150, vmax = 2.6, yv = (v) => sy + H - (Math.min(vmax, v) / vmax) * H;
        A.rr(sx - 9, sy, 18, H, 6, 'rgba(30,20,10,.55)');
        for (const [a, b, c] of [[0, HOV.slow, 'rgba(200,200,200,.55)'], [HOV.slow, HOV.good, 'rgba(120,220,120,.8)'], [HOV.good, HOV.warn, 'rgba(255,190,60,.85)'], [HOV.warn, vmax, 'rgba(230,70,50,.85)']]) A.rr(sx - 7, yv(b), 14, yv(a) - yv(b), 3, c);
        A.seg({ x: sx - 14, y: yv(M.v) }, { x: sx + 14, y: yv(M.v) }, '#FFF', 4); A.text('מהירות', sx, sy + H + 14, { px: 12 });
        const tx = Rc.x - 112, tk = Math.min(1.3, M.tension / 100); A.rr(tx - 7, sy, 14, H, 6, 'rgba(30,20,10,.55)'); A.rr(tx - 5, sy + H - H * tk / 1.3, 10, H * tk / 1.3, 4, M.tension > 100 ? '#E2584A' : M.tension > 85 ? '#FFB040' : '#E8CF8A'); A.seg({ x: tx - 10, y: sy + H - H / 1.3 }, { x: tx + 10, y: sy + H - H / 1.3 }, '#E2584A', 2); A.text('מתח', tx, sy + H + 14, { px: 12 });
        if (M.pending()) A.button(Rc.x, sy - 30, 22, '🪵', { badge: M.pending(), px: 18 });
        if (M.broken) A.button(Rc.x - 92, Rc.y + 30, 32, '🪵', { label: 'רזרבה', badge: M.reserve, px: 20 });
        // the rollers' wear (under the stone)
        const hp = !M.P.rollers ? [] : M.rollers.map((r) => r.hp); if (hp.length) A.text(hp.map((h) => (h >= 3 ? '●' : h === 2 ? '◐' : '○')).join(' '), Rc.x - 90, sy - 30, { px: 16, c: '#F2E2B8' });
        // the left: the balance (C)
        if (M.P.pairs && M.phase === 'run') A.hslider(Lc.x - 80, Lc.y + 40, S.bal, { target: M.balTarget(), label: M.balOff > HOV.bal.warn ? 'האבן נוטה!' : 'איזון החבלים' });
        // build 152 (ג6): the drift — a red mark at the edge the stone is heading for
        // build 152 (Gemini): in the east the Kidron's side is always marked along the road ahead, before anything drifts
        if (M.region === 'e' && M.phase === 'run') for (const ds of [4, 10]) { const p = at(road, M.s + ds), sg = -Math.sin(p.h) >= 0 ? 1 : -1, x = p.x - Math.sin(p.h) * 3.1 * sg, z = p.z + Math.cos(p.h) * 3.1 * sg, q = A.scr(x, A.ground(x, z) + 0.2, z); A.text(ds === 4 ? 'שפת הקדרון' : '▼', q.x, q.y, { px: 13, c: '#FFC8B0' }); }
        if (M.side > 0.15) { const p = at(road, M.s + 5), sg = S.sideSign || 1, x = p.x - Math.sin(p.h) * 3.6 * sg, z = p.z + Math.cos(p.h) * 3.6 * sg, q = A.scr(x, A.ground(x, z) + 0.3, z), k = Math.min(1, M.side / HOV.drift.edge); A.disc(q.x, q.y, 16 + 10 * k, `rgba(230,70,50,${0.25 + 0.4 * k})`, '#FF5A4A', 3 + 2 * Math.sin(A.t * 12)); A.text(M.region === 'e' ? 'הקדרון!' : 'השפה!', q.x, q.y - 30, { px: 14, c: '#FFB0A0' }); }
        // the distance to the mark
        const left = Math.max(0, M.P.L - M.s); A.text(left > 0.5 ? `עוד ${left.toFixed(0)} אמות` : 'כאן עוצרים', A.W / 2, 150, { px: 15 });
      },
      at(A) { if (!road) return null; const p = at(road, M ? M.s : 0); return { x: p.x, y: A.ground(p.x, p.z) + 2.4, z: p.z }; },
      dbg() { return M ? { s: +M.s.toFixed(1), v: +M.v.toFixed(2), locked: M.locked, phase: M.phase, post: M.post, back: M.back.length, rollers: M.rollers.length, tension: Math.round(M.tension), pts: M.pts, max: M.max, done: M.done } : {}; },
    };
    function view(A) { const p = at(road, M ? M.s : 0), y = A.ground(p.x, p.z), fx = Math.cos(p.h), fz = Math.sin(p.h), sx = -fz, sz = fx; return { eye: [p.x - fx * 14 + sx * 13, y + 13, p.z - fz * 14 + sz * 13], aim: [p.x + fx * 12, y - 1, p.z + fz * 12] }; }
    function stoneScr(A) { const p = at(road, M.s); return A.scr(p.x, A.ground(p.x, p.z) + 1.4, p.z); }
    function ropeEndScr(A) { const p = at(road, M.s - 1.9); return A.scr(p.x, A.ground(p.x, p.z) + 1.2, p.z); }
    function postMark(A, k) { const P = A.posts.filter((q) => q.s === M.P.posts[k]); const x = P.reduce((a, q) => a + q.x, 0) / P.length, z = P.reduce((a, q) => a + q.z, 0) / P.length, y = P[0].y; return A.scr(x, y, z); }
    function markScr(A) { const p = at(road, M.markAhead() + 0.8); return A.scr(p.x, A.ground(p.x, p.z) + 0.4, p.z); }
    function place(A) {
      const p = at(road, M.s), y = A.ground(p.x, p.z), ahead = at(road, M.s + 1.5), yb = A.ground(ahead.x, ahead.z);
      // build 152 (ג6, ו2): the drift to the road's outer edge (or the Kidron's side in the east)
      if (M.side < 0.05) { const bd = M.bendAt(M.s); S.sideSign = bd ? Math.sign(bd) : (-Math.sin(p.h) >= 0 ? 1 : -1); }
      let off = M.side * (S.sideSign || 1), drop = 0; const nX = -Math.sin(p.h), nZ = Math.cos(p.h);
      // build 152 (ChatGPT): the slide off the edge is SEEN — over the lip and down (the east: down into the Kidron, gone); elsewhere it
      // lies off the road a moment and is hauled back on (the play goes on from there)
      if (S.fall) { const k = Math.min(1, S.fall.t / 1.4); off = S.fall.sign * (HOV.drift.edge + k * (S.fall.east ? 7 : 2.4)); drop = S.fall.east ? k * k * 14 : Math.sin(Math.min(1, k * 2) * Math.PI / 2) * 0.6; if (!S.fall.east && S.fall.t > 2.2) { const kb = Math.min(1, (S.fall.t - 2.2) / 1.8), back = 1 - kb * kb * (3 - 2 * kb); off *= back; drop *= back; if (kb >= 1) { S.fall = null; A.hint = 'האבן חזרה לדרך. נגיעה בבלם משחררת: לאט בעיקול'; } } }
      A.stone.visible = !(S.fall && S.fall.east && S.fall.t > 1.6);
      { const sx = p.x + nX * off, sz = p.z + nZ * off, yo = S.fall && S.fall.east ? y : Math.max(y, A.ground(sx, sz)); A.stone.position.set(sx, yo + 0.35 - drop, sz); }   // (off the road: on the ground that is there — the hill beside it rose over the road's level) ── tzevet-5: a line break (R16) ──
        A.stone.rotation.set(0, -p.h + Math.PI / 2, 0);
      A.stone.rotateX(-Math.atan2(yb - y, 1.5) * 0.8);
      if (M.balOff > HOV.bal.warn && M.P.pairs) A.stone.rotateZ(0.08 * Math.sin(M.t * 9));
      if (M.zone() === 'warn' || M.zone() === 'over') { A.stone.position.y += 0.09 * Math.abs(Math.sin(M.t * 22)); S.dustT = (S.dustT || 0) + 1 / 60; if (S.dustT > 0.35) { S.dustT = 0; try { X.dust(A.stone.position.x, y + 0.2, A.stone.position.z, 4, 1.4); } catch (e) { /* */ } } }   // (build 152, ג3: the stone bounces, dust)
      if (M.side > 0.3) A.stone.rotateZ(0.06 * Math.min(1, M.side / 2) * (S.sideSign || 1));
      // the rollers under the stone, and the ones out behind
      const n = M.rollers.length; A.rollers.forEach((r, i) => { r.visible = false; });
      for (let i = 0; i < n; i++) { const s = M.s - 1.5 + (3 / Math.max(1, 3)) * i, q = at(road, s); const r = A.rollers[i]; r.visible = true; r.position.set(q.x, A.ground(q.x, q.z) + 0.3, q.z); r.rotation.set(0, -q.h, Math.PI / 2); const h = M.rollers[i].hp; r.material = A.mat(h >= 3 ? '#A07A4A' : h === 2 ? '#8A5A3A' : '#B03A2A'); }
      for (let j = 0; j < M.back.length && n + j < A.rollers.length; j++) { const q = at(road, M.s - 3.2 - j * 0.8), r = A.rollers[n + j]; r.visible = true; r.position.set(q.x, A.ground(q.x, q.z) + 0.3, q.z); r.rotation.set(0, -q.h, Math.PI / 2); }
      // the ropes: post → stone
      const posts = M.ropeOn ? A.posts.filter((q) => q.s === M.P.posts[M.post]) : [];
      A.ropes.forEach((r) => { r.visible = false; });
      A.links.forEach((L, i) => {
        const P = posts[i]; if (!P) { L.forEach((r) => { r.visible = false; }); return; }
        const a = { x: P.x, y: P.y, z: P.z }, b = { x: A.stone.position.x, y: y + 1.4, z: A.stone.position.z };
        const share = M.P.pairs ? (i === 0 ? M.balance : 1 - M.balance) * 2 : 1, load = M.tension * share;   // (ג5: each rope its own weight)
        const slack = Math.max(0, 1 - load / 70), sag = slack * 1.3 + (M.locked ? 0.05 : 0), sway = slack * 0.25 * Math.sin(M.t * 5 + i);
        const col = load > 100 ? '#D04A30' : load > 85 ? '#E0A040' : M.P.pairs ? (i === 0 ? '#C9A86A' : '#A8C0D8') : '#C9A86A', th = 0.8 + Math.min(1.6, load / 70);
        const pt = (k) => ({ x: a.x + (b.x - a.x) * k + sway * Math.sin(Math.PI * k), y: a.y + (b.y - a.y) * k - sag * 4 * k * (1 - k), z: a.z + (b.z - a.z) * k });
        L.forEach((r, j) => { const q0 = pt(j / L.length), q1 = pt((j + 1) / L.length), Ls = Math.hypot(q1.x - q0.x, q1.y - q0.y, q1.z - q0.z) || 0.01; r.visible = true; r.position.set((q0.x + q1.x) / 2, (q0.y + q1.y) / 2, (q0.z + q1.z) / 2); r.scale.set(th, Ls, th); r.lookAt(q1.x, q1.y, q1.z); r.rotateX(Math.PI / 2); r.material = A.mat(col); });
      });
      if (false) A.ropes.forEach((r, i) => { const P = posts[i]; if (!P) { r.visible = false; return; } r.visible = true; const a = { x: P.x, y: P.y, z: P.z }, b = { x: p.x, y: y + 1.4, z: p.z }; const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1; r.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); r.scale.set(1 + Math.min(1.5, M.tension / 80), L, 1 + Math.min(1.5, M.tension / 80)); r.lookAt(b.x, b.y, b.z); r.rotateX(Math.PI / 2); r.material = A.mat(M.tension > 100 ? '#D04A30' : M.tension > 85 ? '#E0A040' : '#C9A86A'); });
      if (A.cart) { const q = at(road, HOV.cart.at), sx = -Math.sin(q.h), sz = Math.cos(q.h); const x = q.x + sx * S.cartX, z = q.z + sz * S.cartX; A.cart.position.set(x, A.ground(x, z), z); A.cart.rotation.y = -q.h; A.cart.visible = Math.abs(S.cartX) < 8.5; }
    }
    return act3d(m, X, def);
  },
};
