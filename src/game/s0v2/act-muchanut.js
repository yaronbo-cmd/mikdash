/* ── s0v2 (23.12) ── s0v2/act-muchanut.js — "מוכנים לבנייה" (the brainstorm's readiness; docs/brainstorm/shlav-00-havana/11-sikum-he.md).
 * THE QUESTION: what does the first stretch of the south-west wall need, and can the cart carry it? At the corner the first course waits
 * as a row of ghost stones along the wall line. The child picks stones from the pile (long, short, a corner stone) into the cart's six
 * places and balances the load: the cart tilts live with the weight on each side. "יוצאים": a balanced cart goes, two men pull it along
 * the line and the stones are laid down beside their places, waiting for stage 1; a cart that tilts too far does not move ("העגלה נוטה:
 * אזנו את המטען") and fixing it costs nothing. A wrong count shows at the course: an empty place, or a stone left over.
 *  · levels: A four long stones; B two long, three short; C a corner stone, two long, two short.
 *  · the victory: the child's own figure picks up the last stone and cheers with יואב.
 * The place: BOOK.s00.points.sw (c2 the south-west corner, the course from it along the wall line). ── /s0v2 ── */
import { BOOK } from '../world/grid.js';
import { act3d } from '../h139/act3d.js';
import { makeCrew } from '../h146/slice2.js';
import { twin, seq, tick } from './kit.js';

const KIND = { long: { w: 3, len: 4, name: 'ארוכה' }, short: { w: 1, len: 2, name: 'קצרה' }, corner: { w: 2, len: 3, name: 'פינה' } };
const NEED = { 1: { long: 4 }, 2: { long: 2, short: 3 }, 3: { corner: 1, long: 2, short: 2 } };
const PILE = { long: 6, short: 6, corner: 2 };
const TIP = 1;   // |left − right| above this: the cart tilts and stays

export const MUCHANUT_ACT = {
  icon: '🛒', title: 'מוכנים לבנייה',
  walkLine: () => 'אל הפינה הדרומית־מערבית: מכינים את האבנים לנדבך הראשון',
  stand() { const P = BOOK.s00.points.sw; return { x: P.c2.x + 22, z: P.c2.z - 26, face: [P.c2.x, P.c2.z - 20] }; },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE, lv = Math.max(1, Math.min(3, m.lv | 0 || 1)), need = NEED[lv];
    let CW = null;
    const M = { events: [], pts: 0, max: 0, errs: 0, done: false };
    const S = { phase: 'open', t: 0, cells: [null, null, null, null, null, null], drag: null, tilt: 0, go: 0, flash: null, said: {}, win: 0, short: 0, extra: 0, tips: 0 };
    const P = BOOK.s00.points.sw;
    // the course: from the corner (c2) north along the wall line, its stones in order (a corner stone first at level C)
    const order = [...(need.corner ? ['corner'] : []), ...Array(need.long || 0).fill('long'), ...Array(need.short || 0).fill('short')];
    const slots = []; { let z = P.c2.z - 1; for (const k of order) { const L = KIND[k].len; slots.push({ k, x: P.c2.x + 1.4, z: z - L / 2, len: L }); z -= L + 0.2; } }
    const sideW = () => { let l = 0, r = 0; S.cells.forEach((k, i) => { if (!k) return; if (i % 2 === 0) l += KIND[k].w; else r += KIND[k].w; }); return [l, r]; };
    const counts = () => { const c = { long: 0, short: 0, corner: 0 }; for (const k of S.cells) if (k) c[k]++; return c; };
    const left = () => { const c = counts(); return { long: PILE.long - c.long, short: PILE.short - c.short, corner: PILE.corner - c.corner }; };
    // the canvas: the cart's bed from above (2 × 3) in the middle bottom, the pile on the right, the "go" button
    const bed = (A) => { const s = Math.min(70, A.H * 0.11), x0 = A.W / 2 - s - 6, y0 = A.H - 3 * s - 40; return { s, x0, y0 }; };
    const cellAt = (A, i) => { const B = bed(A); return { x: B.x0 + (i % 2) * (B.s + 12) + B.s / 2, y: B.y0 + Math.floor(i / 2) * B.s + B.s / 2 }; };
    const pileAt = (A, k) => { const R = A.right(), j = ['long', 'short', 'corner'].indexOf(k); return { x: R.x - 20, y: R.y - 170 + j * 78 }; };
    const goAt = (A) => { const B = bed(A); return { x: B.x0 - 90, y: B.y0 + 1.5 * B.s }; };
    let cart = null, stones3 = [];
    const def = {
      build(A) {
        const wood = A.mat('#8A6440', { flatShading: true }), stone = A.mat('#CFC3A6', { flatShading: true }), ghost = A.mat('#FFE27A', { transparent: true, opacity: 0.2, depthWrite: false, emissive: '#8A6A00', emissiveIntensity: 0.6 }); S.ghostM = ghost;
        for (const s of slots) { const y = A.ground(s.x, s.z); s.ghost = A.box(1.3, 1.1, s.len - 0.1, ghost, s.x, y + 0.55, s.z); s.ghost.castShadow = false; }
        // the cart: its bed on two wheels and a shaft, at the pile beside the course
        cart = new T.Group(); A.G.add(cart);
        S.c0 = { x: P.c2.x + 9, z: P.c2.z - 34 };
        S.body = new T.Group(); cart.add(S.body);
        A.box(3.2, 0.3, 5.2, wood, 0, 1.3, 0, S.body); for (const x of [-1.55, 1.55]) A.box(0.12, 0.6, 5.2, wood, x, 1.7, 0, S.body);
        for (const x of [-1.8, 1.8]) { const w = A.cyl(0.9, 0.25, A.mat('#5A4028', { flatShading: true }), cart, 12); w.rotation.z = Math.PI / 2; w.position.set(x, 0.9, 0); }
        A.box(0.2, 0.2, 4, wood, 0, 1.2, 4.4, cart);
        S.stone = stone;
        // the pile: a few of each kind on the ground
        const pile = { x: P.c2.x + 16, z: P.c2.z - 38 };
        let i = 0; for (const k of ['long', 'short', 'corner']) for (let n = 0; n < PILE[k]; n++, i++) { const L = KIND[k].len * 0.5; A.box(0.9, 0.7, L, stone, pile.x + (i % 4) * 1.3, A.ground(pile.x, pile.z) + 0.35 + Math.floor(i / 8) * 0.7, pile.z - Math.floor(i / 4 % 2) * 2.6 - (k === 'corner' ? 5 : 0)); }
        place(A);
        A.stand = MUCHANUT_ACT.stand();
      },
      cam(A) { return { eye: [P.c2.x + 26, A.ground(P.c2.x, P.c2.z) + 26, P.c2.z - 4], aim: [P.c2.x + 6, A.ground(P.c2.x, P.c2.z) + 1, P.c2.z - 24], t: 1.4 }; },
      ready(A) {
        S.phase = 'pack'; S.t = 0;
        A.hint = 'גררו אבנים מהערימה לעגלה, כמו בנדבך המסומן. העגלה צריכה להיות מאוזנת'; A.hintY = 22;
        say('start', 'הנדבך הראשון מחכה. איזה אבנים הוא צריך?', 3400);
        A.bot = { pile: (k) => pileAt(A, k), cell: (i) => cellAt(A, i), go: () => goAt(A), need, cells: () => S.cells.slice() };
      },
      claim(f, A) {
        if (S.phase !== 'pack') return null;
        if (A.dist(f, goAt(A)) <= 44) return 'go';
        for (const k of ['long', 'short', 'corner']) if (A.dist(f, pileAt(A, k)) <= 36 && left()[k] > 0) { S.drag = { k, x: f.x, y: f.y }; return 'stone'; }
        const B = bed(A); for (let i = 0; i < 6; i++) { const c = cellAt(A, i); if (Math.abs(f.x - c.x) <= B.s / 2 && Math.abs(f.y - c.y) <= B.s / 2 && S.cells[i]) return 'cell' + i; }
        return null;
      },
      move(f) { if (S.drag) { S.drag.x = f.x; S.drag.y = f.y; } },
      up(f, A) {
        if (f.role === 'go') { if (A.dist(f, { x: f.x0, y: f.y0 }) < 30) go(A); return; }
        if (f.role && f.role.startsWith('cell')) { const i = +f.role.slice(4); if (A.dist(f, { x: f.x0, y: f.y0 }) < 20) { S.cells[i] = null; A.snd('swoosh'); place(A); } return; }
        const d = S.drag; S.drag = null; if (!d) return;
        const B = bed(A); let best = -1, bd = 1e9;
        for (let i = 0; i < 6; i++) { if (S.cells[i]) continue; const c = cellAt(A, i), dd = Math.hypot(f.x - c.x, f.y - c.y); if (dd < bd) { bd = dd; best = i; } }
        if (best >= 0 && bd <= B.s * 1.1) { S.cells[best] = d.k; A.snd('stone'); A.buzz(16); place(A); }
      },
      frame(dt, A) {
        S.t += dt;
        if (!CW) { try { CW = makeCrew(A, X); crew(A); } catch (e) { CW = null; } }
        const [l, r] = sideW(), want = Math.max(-0.32, Math.min(0.32, (r - l) * 0.07)) * (S.phase === 'go' ? 0.3 : 1);
        S.tilt += (want - S.tilt) * Math.min(1, dt * 6); S.body.rotation.z = S.tilt;
        if (S.ghostM && S.phase === 'pack') S.ghostM.opacity = 0.16 + 0.12 * Math.sin(A.t * 4);
        if (S.nudge > 0) { S.nudge -= dt; S.body.rotation.z += Math.sin(S.nudge * 30) * 0.05; }
        if (S.phase === 'go') {
          S.go += dt / 4.5; const k = Math.min(1, S.go), sx = S.c0.x, sz = S.c0.z, ex = P.c2.x + 6, ez = slots[slots.length - 1].z - 2;
          cart.position.set(sx + (ex - sx) * k, A.ground(sx + (ex - sx) * k, sz + (ez - sz) * k), sz + (ez - sz) * k);
          if (CW) { crewPull(A); }
          if (k >= 1) unload(A);
        }
        if (S.phase === 'win') {
          S.win += dt;
          if (S.win > 4.4 && !M.done) { M.done = true; const r2 = result(); A.finish(r2, { q: r2.q, errs: M.errs }); }
        }
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        A.drain(M, () => ({ x: P.c2.x + 2, y: A.ground(P.c2.x, P.c2.z) + 3, z: P.c2.z - 6 }));
        if (CW) { try { tick(CW, dt); CW.frame(dt); } catch (e) { /* */ } }
      },
      draw(g, A) {
        if (S.phase !== 'pack' && S.phase !== 'go') { if (S.flash) A.text(S.flash.s, A.W / 2, A.H * 0.3, { px: 28, c: '#FFE27A' }); return; }
        const B = bed(A), [l, r] = sideW(), bad = Math.abs(l - r) > TIP;
        // the cart's bed from above, tilted like the cart
        g.save(); const cx = B.x0 + B.s + 6, cy = B.y0 + 1.5 * B.s; g.translate(cx, cy); g.rotate(-S.tilt * 0.6); g.translate(-cx, -cy);
        A.rr(B.x0 - 12, B.y0 - 12, 2 * B.s + 36, 3 * B.s + 24, 8, 'rgba(122,90,58,.92)', bad ? '#E0583A' : '#FFE9A0', 3);
        for (let i = 0; i < 6; i++) { const c = cellAt(A, i); A.rr(c.x - B.s / 2 + 3, c.y - B.s / 2 + 3, B.s - 6, B.s - 6, 6, 'rgba(60,40,20,.5)'); if (S.cells[i]) stoneIcon(A, S.cells[i], c.x, c.y, B.s * 0.8); }
        g.restore();
        A.text(`${l}`, B.x0 + B.s / 2, B.y0 - 24, { px: 16, c: bad ? '#FF9A80' : '#FFF6E0' }); A.text(`${r}`, B.x0 + 1.5 * B.s + 12, B.y0 - 24, { px: 16, c: bad ? '#FF9A80' : '#FFF6E0' });
        A.text(bad ? 'נוטה!' : 'מאוזנת', B.x0 + B.s + 6, B.y0 - 44, { px: 15, c: bad ? '#FF9A80' : '#B8F0A0' });
        // the pile
        const lf = left();
        for (const k of ['long', 'short', 'corner']) { const p = pileAt(A, k); A.disc(p.x, p.y, 34, 'rgba(30,20,10,.62)', '#FFE9A0', 2); stoneIcon(A, k, p.x, p.y, 48); A.text(`${KIND[k].name} · ${lf[k]}`, p.x - 70, p.y, { px: 13 }); A.text(`משקל ${KIND[k].w}`, p.x - 70, p.y + 16, { px: 11, c: '#E8DCC0' }); }
        if (S.drag) stoneIcon(A, S.drag.k, S.drag.x, S.drag.y, 56);
        // what the course needs (silhouettes; level C shows only the course in the world)
        if (lv < 3) { let x = A.W / 2 + order.length * 26; A.text('הנדבך צריך:', x + 60, 112, { px: 14 }); for (const k of order) { stoneIcon(A, k, x, 112, 40, true); x -= 52; } }
        const p = goAt(A); A.button(p.x, p.y, 38, '👍', { label: 'יוצאים', px: 28, fill: S.phase === 'pack' && S.cells.some(Boolean) ? 'rgba(80,140,60,.92)' : 'rgba(30,20,10,.45)' });
        if (!A.F.size && S.phase === 'pack' && !S.cells.some(Boolean) && S.t < 7) { const a = pileAt(A, order[0]), b = cellAt(A, 0), k = (A.t % 1.6) / 1.6; A.hand(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - 20); }
        if (S.flash) A.text(S.flash.s, A.W / 2, A.H * 0.3, { px: 28, c: '#FFE27A' });
      },
      at(A) { return { x: P.c2.x + 2, y: A.ground(P.c2.x, P.c2.z) + 3, z: P.c2.z - 6 }; },
      dispose() { try { CW && CW.dispose(); } catch (e) { /* */ } },
      dbg() { const [l, r] = sideW(); return { phase: S.phase, cells: S.cells.slice(), l, r, errs: M.errs, short: S.short, extra: S.extra, done: M.done }; },
    };
    function stoneIcon(A, k, x, y, s, ghost) {
      const w = k === 'long' ? s : k === 'short' ? s * 0.5 : s * 0.75, h = s * 0.42;
      A.rr(x - w / 2, y - h / 2, w, h, 3, ghost ? 'rgba(255,241,192,.35)' : '#CFC3A6', ghost ? '#FFF1C0' : '#6A5A40', 2);
      if (k === 'corner') { A.seg({ x: x - w / 2 + 4, y: y - h / 2 + 3 }, { x: x - w / 2 + 4, y: y + h / 2 - 3 }, ghost ? '#FFF1C0' : '#8A6A40', 3); }
    }
    function place(A) {   // the stones in the 3D cart, as in the bed
      for (const b of stones3) b.parent && b.parent.remove(b); stones3 = [];
      S.cells.forEach((k, i) => { if (!k) return; const b = A.box(1.3, 0.8, KIND[k].len * 0.55, S.stone, (i % 2 ? 0.75 : -0.75), 1.85, -1.7 + Math.floor(i / 2) * 1.7, S.body); stones3.push(b); });
      if (cart && S.phase !== 'go') cart.position.set(S.c0.x, A.ground(S.c0.x, S.c0.z), S.c0.z);
    }
    function go(A) {
      if (S.phase !== 'pack' || !S.cells.some(Boolean)) return;
      const [l, r] = sideW();
      if (Math.abs(l - r) > TIP) {   // it tilts and stays: free to fix
        S.nudge = 0.6; S.tips++; A.buzz(50); A.snd('crack');
        if (S.tips === 1) { M.errs++; M.events.push({ k: 'damage', level: 'light', why: 'העגלה נוטה' }); }
        S.said.tip = 0; say('tip', 'העגלה נוטה: אזנו את המטען', 2600);
        return;
      }
      const c = counts(); S.short = 0; S.extra = 0;
      for (const k of Object.keys(KIND)) { const n = need[k] | 0; if (c[k] < n) S.short += n - c[k]; else S.extra += c[k] - n; }
      if (S.short || S.extra) { M.errs++; M.events.push({ k: 'damage', level: 'light', why: S.short ? 'חסרה אבן בנדבך' : 'אבן מיותרת' }); }
      M.max += 40; M.pts += S.short || S.extra ? 20 : 40; M.events.push({ k: 'score', grade: S.short || S.extra ? 'ok' : 'gold' });
      S.phase = 'go'; S.go = 0; A.hint = ''; A.snd('rope');
      say('go', 'יוצאים! מושכים יחד', 2200);
      try { X.shot([P.c2.x + 22, A.ground(P.c2.x, P.c2.z) + 14, P.c2.z - 10], [P.c2.x + 4, A.ground(P.c2.x, P.c2.z) + 1, P.c2.z - 20], 2.0); } catch (e) { /* */ }
    }
    function unload(A) {
      S.phase = 'win'; S.win = 0;
      // the stones down beside their places; a wrong count shows at the course
      const have = counts(), used = { long: 0, short: 0, corner: 0 };
      for (const s of slots) {
        const y = A.ground(s.x, s.z);
        if (used[s.k] < have[s.k]) { used[s.k]++; A.box(1.2, 0.95, s.len - 0.3, S.stone, s.x + 2.2, y + 0.48, s.z); s.ghost.material = A.mat('#FFD24A', { transparent: true, opacity: 0.5, depthWrite: false }); }
        else s.ghost.material = A.mat('#E0583A', { transparent: true, opacity: 0.55, depthWrite: false });
      }
      let z = slots[slots.length - 1].z - 4; for (const k of Object.keys(KIND)) for (let n = used[k]; n < have[k]; n++) { A.box(1.2, 0.95, KIND[k].len - 0.3, A.mat('#C8A070', { flatShading: true }), P.c2.x + 4, A.ground(P.c2.x + 4, z) + 0.48, z); z -= KIND[k].len + 0.4; }
      for (const b of stones3) b.parent && b.parent.remove(b); stones3 = [];
      S.flash = { s: S.short ? 'חסרה אבן בנדבך' : S.extra ? 'אבן מיותרת: היא תחכה בצד' : 'הנדבך הראשון מוכן!', t: 2.4 };
      A.snd(S.short || S.extra ? 'stone' : 'fanfare');
      if (!S.short && !S.extra) { try { X.sparks(P.c2.x + 2, A.ground(P.c2.x, P.c2.z) + 3, P.c2.z - 6, 18); } catch (e) { /* */ } }
      if (CW) {
        const at = (x, zz) => ({ x, y: A.ground(x, zz), z: zz }), s0 = slots[0];
        CW.put('me', at(s0.x + 3.4, s0.z - 1), { x: s0.x, z: s0.z });
        seq(CW, 'me', [['pickup', 1.1], ['cheer', 2.2], ['idle', 9]]);
        CW.put('yoav', at(s0.x + 4.6, s0.z + 1.4), CW.men.me ? CW.men.me.root.position : s0);
        setTimeout(() => { try { CW.cheer(['yoav', 'p1', 'p2']); } catch (e) { /* */ } }, 1000);
        try { CW.men.p1 && CW.men.p1.play('idle'); CW.men.p2 && CW.men.p2.play('idle'); } catch (e) { /* */ }
      }
      say('end', S.short ? 'חסרה אבן. בפעם הבאה נספור יחד' : 'עכשיו אפשר לבנות!', 3000);
      try { const s0 = slots[0]; X.shot([s0.x + 14, A.ground(s0.x, s0.z) + 8, s0.z - 4], [s0.x + 2, A.ground(s0.x, s0.z) + 1.4, s0.z - 4], 1.4); } catch (e) { /* */ }
    }
    function result() {
      const stars = M.errs === 0 ? 3 : M.errs === 1 ? 2 : 1;
      return { stars, share: M.max ? M.pts / M.max : 1, pts: M.pts, max: M.max, dmg: { light: M.errs, medium: 0, severe: 0 }, perfect: stars === 3, q: S.short ? 'wrong' : S.extra || M.errs ? 'partial' : 'exact' };
    }
    const say = (k, s, ms) => { try { if (CW) { if (k && S.said[k]) return; S.said[k] = 1; CW.say(null, s, ms); } } catch (e) { /* */ } };
    function crew(A) {
      CW.man('yoav', 'banai-chason'); twin(CW); CW.man('p1', 'naar-avoda'); CW.man('p2', 'naar-zakan-avoda');
      const at = (x, z) => ({ x, y: A.ground(x, z), z }), c = S.c0;
      CW.put('yoav', at(c.x - 4, c.z + 2), c); CW.put('me', at(c.x + 3.5, c.z + 1.5), c);
      CW.put('p1', at(c.x - 1, c.z + 7.5), c); CW.put('p2', at(c.x + 1, c.z + 7.5), c);
      say('start', 'הנדבך הראשון מחכה. איזה אבנים הוא צריך?', 3400);
    }
    function crewPull(A) {
      const p = cart.position, dx = P.c2.x + 6 - S.c0.x, dz = slots[slots.length - 1].z - 2 - S.c0.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, at = (x, z) => ({ x, y: A.ground(x, z), z });
      cart.rotation.y = Math.atan2(ux, uz);
      for (const [k, s] of [['p1', -0.9], ['p2', 0.9]]) { const x = p.x + ux * 6.5 - uz * s, z = p.z + uz * 6.5 + ux * s; CW.put(k, at(x, z), { x: x + ux, z: z + uz }); CW.act(k, 'pull'); CW.rope(k, { x: p.x + ux * 4.4, y: p.y + 1.2, z: p.z + uz * 4.4 }, { x, y: A.ground(x, z) + 1.1, z }); }
      const mx = p.x - uz * 3, mz = p.z + ux * 3; CW.put('me', at(mx, mz), { x: mx + ux, z: mz + uz }); CW.act('me', 'push');
      CW.put('yoav', at(p.x + uz * 3, p.z - ux * 3), { x: p.x + uz * 3 + ux, z: p.z - ux * 3 + uz }); CW.act('yoav', 'walk');
    }
    return act3d(m, X, def);
  },
};
