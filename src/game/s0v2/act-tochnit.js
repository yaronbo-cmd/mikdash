/* ── s0v2 (23.12) ── s0v2/act-tochnit.js — "תוכנית הבית" (the brainstorm's action 2; docs/brainstorm/shlav-00-havana/11-sikum-he.md).
 * THE QUESTION: what will we build on this Mount, and where? THE TOOL: the measuring rope (Ezekiel 40:3 "ופתיל פשתים בידו וקנה המדה";
 * Zechariah 2:5–6 "חבל מדה … למוד את ירושלם"). On a board at the site the Temple's drawing is waiting, part of it drawn already; the child
 * stretches the rope from peg to peg to finish it. Every true line spreads at once in GOLD over the Mount itself, round the old house
 * that stands in its middle. A wrong pair of pegs: the rope sags red, "החבל לא נסגר", and nothing is lost but a star.
 *  · levels: A the Mount's walls and the courts' outline (guides drawn); B the courts, Nikanor's gate between them, the Heichal (fainter
 *    guides, pegs that belong to nothing); C the same and the altar, no guides, a small picture in the corner to read from.
 *  · the ending: the child's own figure pulls the last rope and cheers; the camera rises over the whole gold plan; then down to the
 *    south-west corner, where real stakes go in and the masons hammer: here stage 1 begins.
 * Coordinates: kit.js PARTS (the world's own addresses). ── /s0v2 ── */
import { MATARA } from '../olam/matara.js';   // ── matara ──
import { BOOK } from '../world/grid.js';
import { act3d } from '../h139/act3d.js';
import { makeCrew } from '../h146/slice2.js';
import { groundLine } from '../h140/world0.js';
import { MOUNT, PARTS, PART_NAME, ASK, SW_CORNER, twin, seq, tick } from './kit.js';

const SNAP = 30;

export const TOCHNIT_ACT = {
  icon: '📐', title: 'תוכנית הבית',
  walkLine: () => 'אל לוח התוכנית: משלימים את שרטוט הבית בחבל המידה',
  stand() { const c = SW_CORNER; return { x: c.x + 34, z: c.z - 30, face: [-118, 0] }; },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE, lv = Math.max(1, Math.min(3, m.lv | 0 || 1));
    let CW = null;
    const M = { events: [], pts: 0, max: 0, errs: 0, done: false };
    const S = { phase: 'open', t: 0, drag: null, sag: null, flash: null, said: {}, win: 0, gold: [], wide: 0 };
    // the segments: what the level asks (split at every peg on them), and what is drawn already
    const asked = ASK[lv], segsOf = (k) => PARTS[k].map((s) => ({ a: { x: s[0], z: s[1] }, b: { x: s[2], z: s[3] }, g: k }));
    const pegs = [];
    const pegAt = (p) => { let q = pegs.find((o) => Math.abs(o.x - p.x) < 0.5 && Math.abs(o.z - p.z) < 0.5); if (!q) { q = { x: p.x, z: p.z, id: pegs.length }; pegs.push(q); } return q; };
    for (const k of asked) for (const s of segsOf(k)) { pegAt(s.a); pegAt(s.b); }
    const on = (p, s) => { const L = Math.hypot(s.b.x - s.a.x, s.b.z - s.a.z), t = ((p.x - s.a.x) * (s.b.x - s.a.x) + (p.z - s.a.z) * (s.b.z - s.a.z)) / (L * L), d = Math.abs((p.x - s.a.x) * (s.b.z - s.a.z) - (p.z - s.a.z) * (s.b.x - s.a.x)) / L; return t > 0.001 && t < 0.999 && d < 0.5 ? t : null; };
    const want = [];
    for (const k of asked) for (const s of segsOf(k)) {
      const cut = pegs.map((p) => ({ p, t: on(p, s) })).filter((o) => o.t != null).sort((u, v) => u.t - v.t);
      let a = pegAt(s.a); for (const c of cut) { want.push({ a, b: c.p, g: k, done: false }); a = c.p; } want.push({ a, b: pegAt(s.b), g: k, done: false });
    }
    if (lv >= 2) for (const d of [{ x: -120, z: 120 }, { x: 80, z: -150 }, { x: 200, z: 30 }]) pegAt(d);   // (pegs of nothing: read the drawing, not the pegs)
    const drawn = Object.keys(PARTS).filter((k) => !asked.includes(k)).flatMap(segsOf);
    const findWant = (p, q) => want.find((w) => !w.done && ((w.a === p && w.b === q) || (w.a === q && w.b === p)));
    // the board on the canvas (north up, east right)
    const board = (A) => { const hh = MATARA ? Math.min(A.H - 112, (A.W * 0.52) * 800 / 573) : Math.min(A.H * 0.8, (A.W * 0.52) * 800 / 573), ww = hh * 573 / 800, x0 = MATARA ? 150 : 28, y0 = MATARA ? 68 : (A.H - hh) / 2 + 10;   /* ── matara ── (under the top row, beside the score) */ return { x0, y0, ww, hh }; };
    const toScr = (A, p) => { const B = board(A), m = 0.07; return { x: B.x0 + B.ww * (m + (1 - 2 * m) * (p.x - MOUNT.x0) / (MOUNT.x1 - MOUNT.x0)), y: B.y0 + B.hh * (m + (1 - 2 * m) * (p.z - MOUNT.z0) / (MOUNT.z1 - MOUNT.z0)) }; };
    const pegNear = (A, f) => { let best = null, bd = SNAP; for (const p of pegs) { const q = toScr(A, p), d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; best = p; } } return best; };
    let D = null, mGold = null, mPale = null;
    const def = {
      build(A) {
        D = new T.Group(); D.name = 's0v2-plan'; A.G.add(D);
        mGold = new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, side: T.DoubleSide });   // (the plan drawn over the Mount: never under its rock)
        mPale = new T.MeshBasicMaterial({ color: '#FFF1C0', transparent: true, opacity: 0.5, depthWrite: false, depthTest: false, side: T.DoubleSide });
        for (const s of drawn) groundLine(X, D, mPale, s.a, s.b, 4, 0.5);   // (what is drawn already shows pale on the Mount too)
        // the board in the world, with the crew round it
        const st = TOCHNIT_ACT.stand(), y = A.ground(st.x, st.z), wood = A.mat('#7A5A3A', { flatShading: true });
        S.bd = new T.Group(); S.bd.position.set(st.x - 4, y, st.z); A.G.add(S.bd);
        A.box(4.6, 3.2, 0.2, A.mat('#E8DCC0'), 0, 3.2, 0, S.bd); for (const x of [-2, 2]) A.box(0.25, 4.6, 0.25, wood, x, 2.3, -0.2, S.bd);
        A.stand = st;
      },
      cam(A) { return wide(A); },
      ready(A) {
        S.phase = 'draw'; S.t = 0;
        A.hint = lv === 1 ? 'גררו את החבל מיתד ליתד לאורך הקווים המקווקווים' : lv === 2 ? 'השלימו את העזרות, שער ניקנור וההיכל' : 'בלי קווים מנחים: קראו את התמונה הקטנה';
        A.hintY = MATARA ? null : 22;
        say('start', 'זה הבית שנבנה. השלם את השרטוט, וכל קו יופיע על ההר', 3800);
        A.bot = { want: () => want.filter((w) => !w.done).map((w) => [toScr(A, w.a), toScr(A, w.b)]) };
      },
      claim(f, A) { if (S.phase !== 'draw') return null; const p = pegNear(A, f); if (!p) return null; S.drag = { p, x: f.x, y: f.y }; return 'rope'; },
      move(f, A) { if (S.drag) { S.drag.x = f.x; S.drag.y = f.y; } },
      up(f, A) {
        const d = S.drag; S.drag = null; if (!d || S.phase !== 'draw') return;
        const q = pegNear(A, f); if (!q || q === d.p) return;
        const w = findWant(d.p, q);
        M.max += 20;
        if (w) {
          w.done = true; M.pts += 20; M.events.push({ k: 'score', grade: 'good' });
          S.gold.push(groundLine(X, D, mGold, w.a, w.b, 7, 0.65)); A.snd('rope'); A.buzz(18);
          const part = want.filter((o) => o.g === w.g);
          if (part.every((o) => o.done)) { S.flash = { s: PART_NAME[w.g] + '!', t: 1.4 }; A.snd('swoosh'); }
          if (want.every((o) => o.done)) win(A);
        } else {
          M.errs++; M.events.push({ k: 'damage', level: 'light', why: 'החבל לא נסגר' });
          S.sag = { a: toScr(A, d.p), b: toScr(A, q), t: 1.2 }; A.buzz(40);
          S.said.wrong = 0; say('wrong', 'החבל לא נסגר. בדוק בשרטוט איפה הקו', 2600);
        }
      },
      frame(dt, A) {
        S.t += dt;
        if (!CW) { try { CW = makeCrew(A, X); crew(A); } catch (e) { CW = null; } }
        if (S.sag) { S.sag.t -= dt; if (S.sag.t <= 0) S.sag = null; }
        if (S.flash) { S.flash.t -= dt; if (S.flash.t <= 0) S.flash = null; }
        for (const g of S.gold) { g.material.opacity = 0.75 + 0.2 * Math.sin(A.t * 3); }
        if (S.phase === 'win') {
          S.win += dt;
          if (S.win > 2.2 && !S.wideDone) { S.wideDone = 1; try { X.shot([0, 820, 760], [-20, 0, 40], 2.2); } catch (e) { /* */ } say('gold', 'כל הבית על ההר. בבית הישן נוגעים רק כשהכול מוכן', 3400); }
          if (S.win > 5.6 && !S.swDone) { S.swDone = 1; stakesSW(A); const c = SW_CORNER; try { X.shot([c.x + 40, A.ground(c.x + 15, c.z) + 16, c.z - 30], [c.x + 15, A.ground(c.x + 15, c.z) + 1.5, c.z - 2], 2.0); } catch (e) { /* */ } say('sw', 'כאן, בפינה הדרומית־מערבית, מתחילים לבנות', 3200); }
          if (S.win > 9.6 && !M.done) { M.done = true; const r = result(); A.finish(r, { q: r.q, errs: M.errs, lines: ['c1-c2', 'c1-p1', 'c2-p4', 'p1-p2', 'p2-p3', 'p3-p4'] }); }
        }
        A.drain(M, () => { const w = want.filter((o) => o.done).pop() || want[0]; return { x: (w.a.x + w.b.x) / 2, y: A.ground((w.a.x + w.b.x) / 2, (w.a.z + w.b.z) / 2) + 4, z: (w.a.z + w.b.z) / 2 }; });
        if (CW) { try { tick(CW, dt); CW.frame(dt); } catch (e) { /* */ } }
      },
      draw(g, A) {
        if (S.phase === 'win') return;
        const B = board(A);
        A.rr(B.x0 - 10, B.y0 - 10, B.ww + 20, B.hh + 20, 10, 'rgba(232,220,192,.94)', '#7A5A3A', 4);
        A.text('צפון', B.x0 + B.ww / 2, B.y0 + 10, { px: 12, c: '#5A4028', stroke: false });
        const ln = (a, b, c, w, dash) => A.seg(toScr(A, a), toScr(A, b), c, w, dash);
        for (const s of drawn) ln(s.a, s.b, '#5A4028', 3);
        // the old house in the middle (it stands: drawn as a small block)
        const H = BOOK.s00.oldhouse, h0 = toScr(A, { x: H.x0, z: H.z0 }), h1 = toScr(A, { x: H.x1, z: H.z1 });
        A.rr(h0.x, h0.y, h1.x - h0.x, h1.y - h0.y, 2, 'rgba(120,100,80,.55)'); if (!MATARA) A.text('הבית הישן', (h0.x + h1.x) / 2, h1.y + 10, { px: 10, c: '#5A4028', stroke: false });
        for (const w of want) {
          if (w.done) ln(w.a, w.b, '#C89A1A', 5);
          else if (lv === 1) ln(w.a, w.b, 'rgba(90,64,40,.55)', 2, [7, 7]);
          else if (lv === 2) ln(w.a, w.b, 'rgba(90,64,40,.25)', 2, [4, 10]);
        }
        for (const p of pegs) { const q = toScr(A, p); A.disc(q.x, q.y, 7, '#7A2A1A', '#FFE9A0', 2); }
        if (S.drag) { const a = toScr(A, S.drag.p); A.seg(a, S.drag, '#B99560', 4); }
        if (S.sag) { const g2 = A.g, a = S.sag.a, b = S.sag.b; g2.save(); g2.beginPath(); g2.moveTo(a.x, a.y); g2.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 40, b.x, b.y); g2.lineWidth = 4; g2.strokeStyle = '#D0402A'; g2.stroke(); g2.restore(); }
        if (lv === 3) {   // the small picture to read from
          const k = 0.24, ox = B.x0 + B.ww + 24, oy = B.y0 + 6, P = (p) => ({ x: ox + (p.x - MOUNT.x0) / (MOUNT.x1 - MOUNT.x0) * B.ww * k, y: oy + (p.z - MOUNT.z0) / (MOUNT.z1 - MOUNT.z0) * B.hh * k });
          A.rr(ox - 6, oy - 6, B.ww * k + 12, B.hh * k + 12, 6, 'rgba(232,220,192,.9)', '#7A5A3A', 2);
          for (const s of Object.values(PARTS).flat()) A.seg(P({ x: s[0], z: s[1] }), P({ x: s[2], z: s[3] }), '#5A4028', 1.5);
        }
        const left = want.filter((w) => !w.done).length; A.text(`נשארו ${left} קווים`, B.x0 + B.ww / 2, B.y0 + B.hh + 26, { px: 16 });
        if (!A.F.size && S.t < 6 && lv === 1 && want[0] && !want[0].done) { const a = toScr(A, want[0].a), b = toScr(A, want[0].b), k = (A.t % 1.6) / 1.6; A.hand(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - 20); }
        if (S.flash) A.text(S.flash.s, A.W * 0.72, A.H * 0.3, { px: 30, c: '#FFE27A' });
      },
      at(A) { const st = TOCHNIT_ACT.stand(); return { x: st.x, y: A.ground(st.x, st.z) + 4, z: st.z }; },
      dispose() { try { CW && CW.dispose(); } catch (e) { /* */ } },
      dbg() { return { phase: S.phase, left: want.filter((w) => !w.done).length, n: want.length, errs: M.errs, pts: M.pts, done: M.done }; },
    };
    function wide(A) { return { eye: [-250, 820, 860], aim: [-260, 0, 40], t: 1.4 }; }   // (the Mount on the right of the screen, beside the board)
    function win(A) {
      S.phase = 'win'; S.win = 0; A.hint = '';
      A.snd('fanfare'); try { X.sparks(-118, A.ground(-118, 0) + 10, 0, 24); } catch (e) { /* */ }
      if (CW) { seq(CW, 'me', [['pull', 0.9], ['walk', 0.5], ['cheer', 2.0], ['idle', 9]]); try { CW.cheer(['yoav']); } catch (e) { /* */ } }
      const b = S.bd.position; try { X.shot([b.x + 4, b.y + 4.5, b.z + 12], [b.x + 1.2, b.y + 2.2, b.z + 3], 0.9); } catch (e) { /* */ }
    }
    function stakesSW(A) {
      const P = BOOK.s00.points.sw, wood = A.mat('#B08050', { flatShading: true });
      for (const id of ['c1', 'c2', 'p1', 'p4']) { const p = P[id]; A.box(0.4, 3.2, 0.4, wood, p.x, A.ground(p.x, p.z) + 1.6, p.z); }
      if (CW) {
        const at = (x, z) => ({ x, y: A.ground(x, z), z }), c = P.c2, d = P.p4;
        CW.put('m1', at(c.x + 1.4, c.z - 1.2), c); CW.put('m2', at(d.x - 1.4, d.z - 1.2), d);
        try { CW.men.m1 && CW.men.m1.play('hammer'); CW.men.m2 && CW.men.m2.play('hammer'); } catch (e) { /* */ }
        try { CW.rope('sw1', { x: c.x, y: A.ground(c.x, c.z) + 1, z: c.z }, { x: d.x, y: A.ground(d.x, d.z) + 1, z: d.z }); } catch (e) { /* */ }
      }
      A.snd('stone');
    }
    function result() {
      const share = M.max ? M.pts / M.max : 1, stars = M.errs === 0 ? 3 : M.errs === 1 ? 2 : 1;
      return { stars, share, pts: M.pts, max: M.max, dmg: { light: M.errs, medium: 0, severe: 0 }, perfect: stars === 3, q: M.errs === 0 ? 'exact' : M.errs <= 2 ? 'partial' : 'wrong' };
    }
    const say = (k, s, ms) => { try { if (CW) { if (k && S.said[k]) return; S.said[k] = 1; CW.say(null, s, ms); } } catch (e) { /* */ } };
    function crew(A) {
      const st = TOCHNIT_ACT.stand(), at = (x, z) => ({ x, y: A.ground(x, z), z }), b = S.bd.position;
      CW.man('yoav', 'banai-chason'); twin(CW);
      CW.man('m1', 'uman-bniya', 'idle', '23-patish-v4'); CW.man('m2', 'naar-zakan-avoda', 'idle', '23-patish-v4');
      CW.put('yoav', at(b.x + 2.6, b.z + 3.4), b); CW.put('me', at(b.x + 0.6, b.z + 3.8), b);
      const P = BOOK.s00.points.sw; CW.put('m1', at(P.c2.x + 5, P.c2.z - 6), P.c2); CW.put('m2', at(P.p4.x + 3, P.p4.z - 6), P.p4);
      void st; say('start', 'זה הבית שנבנה. השלם את השרטוט, וכל קו יופיע על ההר', 3800);
    }
    return act3d(m, X, def);
  },
};
