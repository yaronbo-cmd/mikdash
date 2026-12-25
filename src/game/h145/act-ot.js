/* ── build 145 ── h145/act-ot.js — "האות האדומה" (spec shlav-03 nusach 15 §3.2), the six inscription pillars:
 *  · FIRST THEY BUILD (about 17 s): the pillar block (LEFT slides it along the line until its edge meets the sill's shadow line, 20 dp;
 *    RIGHT pushes it into its seat: stone on stone), the tablet (LEFT raises or lowers it until its edge is at the niche's, 20 dp; RIGHT
 *    pushes it in like a drawer — pushed crooked it sticks half way: RIGHT pulls it out; held by force it goes in and breaks a corner,
 *    light damage that stays), the capital (LEFT over the pillar, 20 dp; RIGHT lowers it: the tablet is locked), two pins (RIGHT, two taps).
 *  · THEN THEY PAINT, the tablet standing: the rules are m-ot.js; the hands are the second prototype's with the switches settled
 *    (ירון 22:32 UTC "תמשיך בבנייה": the spec's own choices) — brush of 12, the stream closed by a second tap (a control only), the dip a
 *    tap on the bowl, the Α with the straight bar (the CIIP gate stays open for the shapes). A clean letter fills the brush (the kohen's
 *    bowl); a tap during the fill waits as a swelling drop. Level A wide groove; B narrow; C (the entrance pair) two rows at 0.85, no glide.
 *  · THE WORD DONE: its Hebrew rises over it; the whole word shines; the tablet is saved with every stain the child left (st.ot[id]).
 *  · THE BORDER WORKS (a fixed part, not an event): a foreigner comes from outside, stops at the pillar (north, south) or on the opening's
 *    line (the entrance pair), reads, and goes back. Five seconds.
 *  · THE NIGHT (§3.4) at a finished tablet: the rain spreads a dry stain into a longer streak — the rubbing stone, three rubs (a fix, 20);
 *    nothing to fix → "יבש" (40). */
import { paintBowl, seaSponge, rubStone, reedBrush } from '../olam/tnu-melacha.js';   // ── tzevet-10 ──
import { OR } from '../olam/tnu-or.js';
import { swapDmut, GOVA } from '../dmuyot/index.js';   // ── m168d ──
import { act3d } from '../h139/act3d.js';
import { makeWord, along, BRUSH } from './m-ot.js';
import { TABLETS, tabletAt, B3 } from './ring.js';
import { hide3, rebuild3, mats3 } from './world3.js';
import { lowEye, floorAt, ringBand } from './cam.js';
import { TNAMES } from './plan3.js';

const DP_W = 1 / 600;   // amot per word dp on the stone (a word of six letters ≈ an amah)
const TOL = 20;         // dp: the building's tolerance (§3.2 1–3)

/** where a tablet's pillar stands (its group's real end; the entrance pair at fixed anchors), with a fallback to the drawing */
function placeOf(id, st) {
  const at = tabletAt(id, st); if (at) return at;
  const T = TABLETS[id], c = B3.tablets[id];
  return { c: c.slice(), dir: [1, 0], face: T.face.slice(), len: 11 / 6 };
}

export const OT_ACT = {
  icon: '🖌', title: 'האות האדומה',
  walkLine(m) { if (!m) return ''; if (m.kind === 'ev') return 'הלילה: גשם על עמוד הכתובת'; return TNAMES[m.place] || 'עמוד הכתובת'; },
  stand(m, X) {
    if (!m) return null;
    const st = X && X.M ? X.M.st : null, P = placeOf(m.place, st || { gv: {} }), f = P.face;
    return { x: P.c[0] + f[0] * 3.2 + P.dir[0] * 1.2, z: P.c[1] + f[1] * 3.2 + P.dir[1] * 1.2, face: P.c };
  },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE, M = X.M, st = M.st, id = m.place, TB = TABLETS[id], lv = TB.lv;
    const P = placeOf(id, st), d = P.dir, f = P.face, R = [f[1], -f[0]], len = P.len || 11 / 6;
    const y0 = floorAt(X, P.c[0], P.c[1]);
    const S = { step: 'intro', t: 0, dmg: 0, log: [], fov0: X.camera.fov, W: null, cap: BRUSH, brush: { x: 0, y: 0, n: BRUSH, tool: 'brush' },
      stream: { on: false, held: false, t: 0, armT: null }, focus: 0, glideTo: null, glideBusy: false, refill: 0, queued: 0, bowlAnim: 0, kohen: 0,
      run: 0, msg: '', tr: 0, timers: [], build: null, fig: null, storm: 0 };
    let A0 = null, cv = null, tex = null, plane = null;
    const later = (ms, fn) => { const t = setTimeout(() => { if (!A0.finished) fn(); }, ms); S.timers.push(t); return t; };
    const sfx = (n, o) => { try { X.play(n, o); } catch (e) { /* */ } };
    function lens(fv) { X.camera.fov = fv; X.camera.updateProjectionMatrix(); }
    /** a world point by the pillar's own axes: a along the line, o out (toward the face), h up from the floor */
    const W3P = (a, o, h) => [P.c[0] + d[0] * a + f[0] * o, y0 + h, P.c[1] + d[1] * a + f[1] * o];
    const scr = (p) => A0.scr(p[0], p[1], p[2]);
    /** screen dp per amah at a point, along a world direction */
    const dpPer = (p, dir) => { const a = scr(p), b = scr([p[0] + dir[0] * 0.5, p[1] + dir[1] * 0.5, p[2] + dir[2] * 0.5]); return Math.hypot(b.x - a.x, b.y - a.y) * 2; };

    /* ═════════ the pieces ═════════ */
    const MT = {};
    function mats() {
      const W = mats3(X); Object.assign(MT, W);
      MT.ghost = new T.MeshBasicMaterial({ color: '#2A1E10', transparent: true, opacity: 0.55, depthWrite: false });
      MT.pin = A0.mat('#5A3A1E'); MT.robe = A0.mat('#3F6E8A'); MT.skin = A0.mat('#C89B74'); MT.kohen = A0.mat('#F4F1E8');
    }
    const add = (o) => { A0.G.add(o); return o; };
    const rotAlong = Math.atan2(-d[1], d[0]), rotFace = Math.atan2(f[0], f[1]);
    function pieces() {
      const B = {};
      // the seat: a dark bed on the sill's line, its far edge the shadow line the block's edge must meet
      B.seat = add(new T.Mesh(new T.BoxGeometry(len, 0.04, 1.02), MT.ghost)); B.seat.position.set(...W3P(0, 0, 0.02)); B.seat.rotation.y = rotAlong;
      B.shadow = add(new T.Mesh(new T.BoxGeometry(0.03, 0.05, 1.3), MT.ghost)); B.shadow.rotation.y = rotAlong;
      // the block (its niche on the face side, drawn as a dark recess)
      B.block = add(new T.Group()); B.block.rotation.y = rotAlong;
      const b = new T.Mesh(new T.BoxGeometry(len - 0.02, 1.75, 1), MT.stone); b.position.y = 0.875; b.castShadow = true; b.receiveShadow = true; B.block.add(b);
      B.niche = add(new T.Mesh(new T.PlaneGeometry(len * 0.86, 1.1), MT.ghost)); B.niche.rotation.y = rotFace; B.niche.visible = false;
      // the capital
      B.cap = add(new T.Mesh(new T.BoxGeometry(len + 0.12, 0.25, 1.15), MT.stone)); B.cap.rotation.y = rotAlong; B.cap.castShadow = true; B.cap.visible = false;
      // two pins, one each side, where the lattice is tied to the pillar
      B.pins = [-1, 1].map((s) => { const p = add(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.3, 6), MT.pin)); p.position.set(...W3P(s * (len / 2 + 0.06), 0, 1.3)); p.visible = false; return p; });
      return B;
    }
    /** the act's tablet: the child's word as a canvas (the world's pillar later shows the whole inscription with it) */
    function setWord() {
      S.W = makeWord(TB.word, { lv, broken: false });
      S.scale = lv >= 3 ? 0.85 : 1;
      const pad = 40, Wd = S.W.W + pad * 2, Hd = S.W.H + pad * 2 + 40;
      cv = document.createElement('canvas'); cv.width = Math.round(Wd * 2); cv.height = Math.round(Hd * 2);
      tex = new T.CanvasTexture(cv); tex.anisotropy = 8;
      const wA = Wd * DP_W * S.scale, hA = Hd * DP_W * S.scale;
      plane = add(new T.Mesh(new T.PlaneGeometry(wA, hA), new T.MeshBasicMaterial({ map: tex }))); plane.rotation.y = rotFace;
      S.geo = { pad, Wd, Hd, wA, hA };
      S.stats = { t0: A0.t, drops: 0, dips: 0, refills: 0, closes: 0, streams: 0, letters: [] };
      paint();
    }
    /** the tablet's out-offset and height offset while it is built (0, 0 = in its niche) */
    function placeTablet(o, dh) { plane.position.set(...W3P(0, 0.505 + o, 1.0 + dh)); }
    function wordToWorld(x, y) {
      const G = S.geo, u = (x + G.pad) / G.Wd - 0.5, v = 0.5 - (y + G.pad + 40) / G.Hd, c = W3P(0, 0.512, 1.0);
      return [c[0] + R[0] * u * G.wA, c[1] + v * G.hA, c[2] + R[1] * u * G.wA];
    }
    const toScr = (x, y) => scr(wordToWorld(x, y));
    function fromScr(sx, sy) {   // the affine inverse of the projection near the focus
      const o = toScr(0, 0), a = toScr(100, 0), b = toScr(0, 100);
      const ax = (a.x - o.x) / 100, ay = (a.y - o.y) / 100, bx = (b.x - o.x) / 100, by = (b.y - o.y) / 100, det = ax * by - bx * ay || 1;
      const dx = sx - o.x, dy = sy - o.y; return { x: (dx * by - dy * bx) / det, y: (ax * dy - ay * dx) / det };
    }
    /** the camera square to the tablet; the focus letter in the middle (level C: the whole word, right of the shelf) */
    function shotFor(i, dur) {
      const W = S.W; let cx, cy;
      if (lv >= 3) { cx = W.W / 2; cy = W.H / 2; } else { const L = W.letters[i]; cx = L.x0 + L.w / 2; cy = 60 - 0.1 * A0.H; }   // (the letter a little under the middle: the hint holds the top)
      const p = wordToWorld(cx, cy), fov = 15; lens(fov);
      const tn = 2 * Math.tan((fov / 2) * Math.PI / 180);
      if (lv >= 3) {
        const k = Math.min(1, (A0.H - 150) / (W.H + 30), (A0.W - 320) / (W.W + 30)), D = (A0.H * DP_W * S.scale) / (tn * k);
        const pxA = A0.H / (tn * D), ox = ((300 + A0.W) / 2 - A0.W / 2) / pxA, oy = ((140 + A0.H) / 2 - A0.H / 2) / pxA;
        const c = [p[0] - R[0] * ox, p[1] + oy, p[2] - R[1] * ox];
        X.shot([c[0] + f[0] * D, c[1], c[2] + f[1] * D], c, dur);
      } else {
        const D = (A0.H * DP_W * S.scale) / tn;
        X.shot([p[0] + f[0] * D, p[1], p[2] + f[1] * D], p, dur);
      }
      S.focus = i;
    }
    function shotWhole(dur = 0.8) { const W = S.W, p = wordToWorld(W.W / 2, W.H / 2), D = Math.max(S.geo.wA * 1.25 * (A0.H / A0.W), S.geo.hA * 1.3) / (2 * Math.tan(20 * Math.PI / 180)); lens(40); X.shot([p[0] + f[0] * D, p[1], p[2] + f[1] * D], p, dur); }
    /** the oblique building view: outside, a little to the side, the pillar's height in the middle */
    function buildShot(dur = 0.9, h = 1.0, far = 4.2) { lens(40); far *= 1.5; const e = W3P(-far * 0.45, far, h + 2.2), a = W3P(0, 0.2, h); X.shot(e, a, dur); }

    /* ═════════ the tablet's face ═════════ */
    function paint() {
      const W = S.W, g = cv.getContext('2d'), G = S.geo, k = 2;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.fillStyle = '#E7DCC6'; g.fillRect(0, 0, G.Wd, G.Hd);
      g.fillStyle = 'rgba(120,100,70,.08)'; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % G.Wd, (i * 53) % G.Hd, 3, 2);
      if (S.chip) { g.fillStyle = '#B8AA90'; g.beginPath(); g.moveTo(G.Wd, G.Hd); g.lineTo(G.Wd - 46, G.Hd); g.lineTo(G.Wd, G.Hd - 34); g.fill(); }
      g.translate(G.pad, G.pad + 40);
      const gw = W.grooveW;
      for (const L of W.letters) for (const s of L.segs) {
        const pts = s.pts; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineWidth = gw; g.strokeStyle = '#8C7D64'; g.stroke();
        g.lineWidth = gw * 0.45; g.strokeStyle = '#5E5240'; g.stroke();
        for (let c = 0; c < s.n; c++) if (s.wet[c]) {
          const a = along(pts, c / s.n), b = along(pts, (c + 1) / s.n); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = gw * 0.9; g.strokeStyle = '#C0161C'; g.stroke();
        }
      }
      for (const L of W.letters) {
        for (const [node, n] of Object.entries(L.pools)) { if (!n) continue; const q = L.G.nodes[node] || L.G.nodes[(node.split(':')[1] && (L.segs.find((s) => s.id === node.split(':')[1]) || {}).a) || 't']; if (!q) continue; g.beginPath(); g.arc(L.x0 + q[0], L.y0 + q[1], 4 + n * 2.5, 0, Math.PI * 2); g.fillStyle = '#A80F14'; g.fill(); }
        // ── bodkim ── (what is still missing in a letter he began blinks, when no paint runs)
        if (!L.done && !L.flowing && S.step === 'paint' && L.segs.some((s) => s.wet.some((w) => w))) for (const s of L.segs) for (let c = 0; c < s.n; c++) if (!s.wet[c]) { const a = along(s.pts, c / s.n), b = along(s.pts, (c + 1) / s.n); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = gw * 0.9; g.strokeStyle = `rgba(255,214,90,${0.45 + 0.4 * Math.sin(S.t * 5)})`; g.stroke(); }
        if (L.done && L.score < 40) { const a = Math.max(0, 1 - (S.t - (L.shineT || 0)) / 1.2); if (a > 0) { g.fillStyle = `rgba(255,220,120,${0.35 * a})`; g.fillRect(L.x0 - 6, L.y0 - 6, L.w + 12, 132); } }
        if (L.done && L.score === 40) { const a = Math.max(0, 1 - (S.t - (L.shineT || 0)) / 1.2); g.fillStyle = `rgba(255,220,120,${0.12 + 0.3 * a})`; g.fillRect(L.x0 - 6, L.y0 - 6, L.w + 12, 132); }
      }
      if (S.done) { const a = 0.25 + 0.2 * Math.sin(S.t * 4); g.fillStyle = `rgba(255,200,90,${a})`; g.fillRect(-10, -10, W.W + 20, W.H + 20); }
      for (const dd of W.drips) {
        if (dd.gone && (dd.cleaned === 'into' || dd.cleaned === 'fresh')) continue;
        g.fillStyle = dd.gone ? 'rgba(255,250,235,.85)' : dd.dry ? '#8E2A22' : '#D0181E';
        g.fillRect(dd.x - 3, dd.y0, 6, Math.max(2, dd.y - dd.y0));
        if (!dd.gone && !dd.dry) { g.fillStyle = `rgba(255,255,255,${0.5 - 0.12 * dd.fresh})`; g.fillRect(dd.x - 1, dd.y0, 1.5, Math.max(2, dd.y - dd.y0)); }
      }
      for (const b of W.beads) if (b.n > 0) { g.beginPath(); g.arc(b.x, b.y, 3 + Math.min(4, b.n), 0, Math.PI * 2); g.fillStyle = '#D0181E'; g.fill(); }
      tex.needsUpdate = true;
    }

    /* ═════════ 1. the building (§3.2 1–4) ═════════ */
    function buildRun() {
      const B = S.build = pieces();
      setWord(); plane.visible = false;
      // the block comes out of line by up to 0.3 amot, a hand out of its seat
      S.blk = { a: (Math.random() < 0.5 ? -1 : 1) * (0.38 + Math.random() * 0.17), aT: 0, o: 1.3, oT: 1.3 }; S.blk.aT = S.blk.a;
      blkPose();
      B.shadow.position.set(...W3P(-len / 2, 0, 0.03));
      buildShot(1.0, 0.9, 5.0);
      S.step = 'blk'; A0.hint = 'שמאל: מיישרים את העמוד לקו הצל של האדן · ימין: דוחפים למושב';
    }
    function blkPose() { const b = S.blk; S.build.block.position.set(...W3P(b.a, b.o, 0)); }
    /** the dp gap between the block's edge and the shadow line, as the eye sees it */
    function blkGap() { const p0 = W3P(-len / 2, 0, 0.05), p1 = W3P(-len / 2 + S.blk.a, 0, 0.05), a = scr(p0), b = scr(p1); return Math.hypot(b.x - a.x, b.y - a.y); }
    function blkPush() {
      if (blkGap() > TOL) { sfx('thud'); A0.buzz(30); A0.hint = 'העמוד לא מול קו הצל: מיישרים בשמאל, ודוחפים שוב'; S.log.push('blk-miss'); return; }
      S.blk.aT = 0; S.blk.oT = 0; S.step = 'blkIn'; sfx('settle');
      later(650, () => { sfx('thud'); try { X.dust(...W3P(0, 0.6, 0.1), 10, 3); } catch (e) { /* */ } S.build.seat.visible = false; S.build.shadow.visible = false; tabStart(); });
    }
    function tabStart() {
      const B = S.build; B.niche.position.set(...W3P(0, 0.504, 1.0)); B.niche.visible = true; plane.visible = true;
      S.tab = { dh: (Math.random() < 0.5 ? -1 : 1) * (0.16 + Math.random() * 0.08), o: 0.7, oT: 0.7, stuck: false };
      placeTablet(S.tab.o, S.tab.dh);
      buildShot(0.8, 1.0, 3.6);
      S.step = 'tab'; A0.hint = 'שמאל: מעלים ומורידים את הלוח עד שפת המגרעת · ימין: דוחפים פנימה, כמו מגירה';
    }
    function tabGap() { const a = scr(W3P(0, 0.505, 1.0 + S.tab.dh)), b = scr(W3P(0, 0.505, 1.0)); return Math.abs(b.y - a.y); }
    function tabPush(force) {
      const t = S.tab;
      if (t.stuck) {
        if (force) { t.stuck = false; t.oT = 0; t.dh = 0; S.chip = true; paint(); S.dmg += 1; A0.damage('light', 'chip', { x: plane.position.x, y: plane.position.y, z: plane.position.z }); S.log.push('tab-forced'); later(500, capStart); return; }
        t.stuck = false; t.oT = 0.7; sfx('swoosh'); A0.hint = 'משכנו אותו החוצה. מיישרים ודוחפים שוב'; return;
      }
      if (tabGap() > TOL) { t.stuck = true; t.oT = 0.3; sfx('creak'); A0.buzz(40); A0.hint = 'הלוח עקום ונתקע באמצע. ימין: מושכים החוצה (החזקה בכוח תשבור פינה)'; S.log.push('tab-stuck'); return; }
      t.oT = 0; t.dh = 0; sfx('swoosh'); S.step = 'tabIn'; later(600, () => { sfx('settle'); capStart(); });
    }
    function capStart() {
      const B = S.build; B.niche.visible = false; B.cap.visible = true;
      S.capS = { a: (Math.random() < 0.5 ? -1 : 1) * (0.34 + Math.random() * 0.16), h: 2.6, hT: 2.6 }; capPose();
      buildShot(0.8, 1.6, 4.4);
      S.step = 'cap'; A0.hint = 'שמאל: מיישרים את הכותרת מעל העמוד · ימין: מורידים';
    }
    function capPose() { S.build.cap.position.set(...W3P(S.capS.a, 0, S.capS.h)); }
    function capGap() { const a = scr(W3P(S.capS.a, 0, 1.75)), b = scr(W3P(0, 0, 1.75)); return Math.hypot(b.x - a.x, b.y - a.y); }
    function capLower() {
      if (capGap() > TOL) { sfx('thud'); A0.buzz(30); A0.hint = 'הכותרת לא מעל העמוד: מיישרים ומורידים שוב'; S.log.push('cap-miss'); return; }
      S.capS.a = 0; S.capS.hT = 1.875; S.step = 'capIn'; sfx('settle');
      later(600, () => { sfx('thud'); try { X.sparks(...W3P(0, 0.6, 1.9), 12); } catch (e) { /* */ } S.pinsN = 0; S.step = 'pins'; buildShot(0.6, 1.3, 4.4); A0.hint = 'ימין: קושרים את הסורג אל העמוד, פין לכל צד'; });
    }
    function pinTap() {
      const p = S.build.pins[S.pinsN]; if (!p) return; p.visible = true; S.pinsN++; sfx('tap'); A0.buzz(15);
      if (S.pinsN >= 2) { S.step = 'pinsDone'; M.put('ot', id, { built: 1 }); later(500, paintStart); }
    }

    /* ═════════ 2. the painting ═════════ */
    function paintStart() {
      S.step = 'paint'; S.brush.n = S.cap; S.stream.on = false;
      shotFor(0, 0.9);
      const L0 = S.W.letters[0]; later(950, () => { const p = toScr(L0.x0 + L0.w / 2, -24); S.brush.x = Math.max(A0.W * 0.35, Math.min(A0.W * 0.75, p.x)); S.brush.y = Math.max(120, p.y); });
      S.brush.x = A0.W * 0.5; S.brush.y = A0.H * 0.35;
      A0.hint = lv >= 3 ? 'שתי שורות: מלמעלה למטה · ימין: טיפה (החזקה: זרם, נגיעה נוספת סוגרת)' : lv === 2 ? 'חריץ צר: פותחים בזרם וגומרים בנגיעות · שמאל מוליך את המכחול' : 'שמאל מוליך את המכחול · ימין: טיפה; החזקה פותחת זרם, נגיעה נוספת סוגרת';
    }
    function giveDrop() {
      const b = S.brush;
      if (S.refill > 0) { S.queued += 1; return; }
      if (b.n <= 0) { sfx('soft'); S.stream.on = false; return; }
      b.n -= 1; S.stats.drops += 1; S.W.act();
      const p = fromScr(b.x, b.y + 10); S.W.drop(p.x, p.y); sfx('drip');
      if (b.n <= 0) S.stream.on = false;
    }
    function dip() { if (S.brush.n >= S.cap || S.bowlAnim > 0) return; S.stats.dips += 1; S.bowlAnim = 0.5; sfx('pour'); later(250, () => { S.brush.n = S.cap; }); }
    function refillClean() { if (S.brush.n >= S.cap) return; S.refill = 0.4; S.kohen = 0.9; S.stats.refills += 1; sfx('pour'); }
    function letterEvents() {
      const evs = S.W.events.splice(0); let doneAny = null;
      for (const e of evs) {
        if (e.k === 'done') {
          const L = S.W.letters[e.L]; S.stats.letters.push({ ch: L.ch, score: e.score }); doneAny = L; L.shineT = S.t;
          const p = toScr(L.x0 + L.w / 2, -10);
          if (e.score === 40) { S.run += 1; sfx('chime', { n: Math.min(8, S.run) }); refillClean(); } else { S.run = 0; sfx('good'); }
          A0.pop(p.x, p.y, `+${e.score}`, e.score === 40 ? '#FFE27A' : '#FFF');
          try { X.hit(wordToWorld(L.x0 + L.w / 2, 0), e.score === 40 ? 'gold' : e.score >= 20 ? 'good' : 'ok', { text: '' }); } catch (er) { /* */ }
          if (lv >= 3 && L.row === 0 && S.W.letters.filter((q) => q.row === 0).every((q) => q.done)) { S.rowShine = S.t; A0.hint = 'השורה העליונה גמורה. עכשיו השורה שמתחתיה'; }
        }
        if (e.k === 'drip') sfx('splash');
      }
      if (doneAny && lv < 3 && !S.stream.on && !S.stream.held) { const nx = S.W.letters.findIndex((L) => !L.done); if (nx >= 0 && nx !== S.focus) S.glideTo = nx; }
      if (S.W.allDone() && !S.done && !S.W.packets.length && !S.W.beads.length) wordDone();
    }
    function wordDone() {
      S.done = true; S.stream.on = false; S.step = 'word';
      const pts = S.stats.letters.reduce((n, l) => n + l.score, 0), full = S.W.letters.length * 40;
      S.pts = pts; S.share = full ? pts / full : 1;
      const W = S.W, stains = W.drips.filter((q) => !(q.gone && (q.cleaned === 'into' || q.cleaned === 'fresh'))).map((q) => ({ u: +(q.x / W.W).toFixed(3), len: +((q.y - q.y0) / Math.max(1, W.H)).toFixed(3), dry: !!q.dry, gone: !!q.gone, cleaned: q.cleaned || null }));
      M.put('ot', id, { built: 1, clean: S.share >= 1 ? 1 : 0, stains, scores: S.stats.letters.map((l) => l.score), chip: S.chip ? 1 : 0 });
      sfx('perfect'); shotWhole(0.9); S.tr = S.t;
      A0.hint = '';
      later(2600, nakhriRun);
    }

    /* ═════════ 3. the border works: the foreigner (5 s) ═════════ */
    function figure(mat) {
      const g = new T.Group(); const body = new T.Object3D(); body.position.y = 0.85; g.add(body);   // ── m168o ── (old cylinder body deleted: only the pivots the act moves; the Meshy person below)
      const head = new T.Object3D(); head.position.y = 1.95; g.add(head); g.userData.head = head; g.userData.body = body; add(g); swapDmut(g, FIG_IDS[(FN++) % FIG_IDS.length], { height: GOVA.adam, y: 0 }); return g;   // ── m168d ── a Meshy person
    }
    function nakhriRun() {
      plane.position.set(...W3P(0, 0.505, 1.0));
      const g = figure(MT.robe);
      let to;
      if (TB.entrance) { const gz = Math.sign(P.c[1]) * 2.2; to = [B3.line.x1 + 0.4, gz]; }
      else to = [P.c[0] + f[0] * 1.4, P.c[1] + f[1] * 1.4];
      const from = [to[0] + f[0] * 9 + d[0] * 2, to[1] + f[1] * 9 + d[1] * 2];
      g.position.set(from[0], floorAt(X, from[0], from[1]), from[1]);
      S.fig = { g, from, to, t: 0, phase: 'in' };
      lens(40); const e = [P.c[0] + f[0] * 7 - d[0] * 6, y0 + 3.2, P.c[1] + f[1] * 7 - d[1] * 6]; X.shot(e, [(P.c[0] + to[0]) / 2, y0 + 1.2, (P.c[1] + to[1]) / 2], 1.0);
      A0.hint = TB.entrance ? 'נכרי מגיע אל הפתח, נעצר על קו הגבול, מביט בלוח, וחוזר על עקביו' : 'נכרי מגיע מבחוץ, נעצר מול העמוד, קורא, וחוזר';
      later(5200, () => end());
    }

    /* ═════════ the night (§3.4) ═════════ */
    function evRun() {
      const o = st.ot[id] || {};
      if (!o.built) { end({ noStars: true }); return; }
      setWord(); S.build = null; plane.position.set(...W3P(0, 0.505, 1.0));
      // the act's pillar (the world's is hidden while the rain is on it)
      const blk = add(new T.Mesh(new T.BoxGeometry(len - 0.02, 1.75, 1), MT.stone)); blk.position.set(...W3P(0, 0, 0.875)); blk.rotation.y = rotAlong;
      const cap = add(new T.Mesh(new T.BoxGeometry(len + 0.12, 0.25, 1.15), MT.stone)); cap.position.set(...W3P(0, 0, 1.875)); cap.rotation.y = rotAlong;
      // the word as he left it: every letter red, his stains where they were
      for (const L of S.W.letters) { for (const s of L.segs) s.wet.fill(1); L.done = true; }
      S.W.drips.length = 0;
      for (const s of o.stains || []) S.W.drips.push({ x: s.u * S.W.W, y0: 100, y: 100 + s.len * S.W.H, dry: s.dry, gone: s.gone, cleaned: s.cleaned, live: false, fresh: 9 });
      S.done = true; paint(); S.done = false;
      S.storm = 1; sfx('creak'); shotWhole(1.0);
      const dry = S.W.drips.find((q) => q.dry && !q.gone);
      if (!dry) { A0.hint = 'גשם על הלוח. אותיות שמולאו כראוי רק מבריקות'; later(4200, () => { S.storm = 0; try { X.bonus(40, 'h145-dry', 'יבש'); } catch (e) { /* */ } end({ noStars: true }); }); return; }
      // the rain spreads the dry stain into a longer streak; the rubbing stone, three rubs
      S.smear = { d: dry, grow: 0 }; S.step = 'smear';
      later(1600, () => { S.step = 'rub'; S.rubs = 0; S.brush.tool = 'stone'; A0.hint = 'הגשם מרח את הכתם היבש. ימין: משפשפים שלוש פעמים באבן'; });
    }
    function rubTap() {
      S.rubs += 1; sfx('grind'); try { X.dust(...wordToWorld(S.smear.d.x, S.smear.d.y0), 6, 2); } catch (e) { /* */ }
      if (S.rubs >= 3) {
        S.smear.d.gone = true; S.smear.d.cleaned = 'dry'; S.step = 'rubbed'; paint();
        const o = st.ot[id]; const W = S.W; o.stains = W.drips.map((q) => ({ u: +(q.x / W.W).toFixed(3), len: +((q.y - q.y0) / Math.max(1, W.H)).toFixed(3), dry: !!q.dry, gone: !!q.gone, cleaned: q.cleaned || null }));
        try { X.bonus(20, 'h145-fix', 'תיקון'); } catch (e) { /* */ }
        S.storm = 0; A0.hint = 'נשאר כתם בהיר על האבן'; later(1500, () => end({ noStars: true }));
      }
    }

    /* ═════════ the end ═════════ */
    function end(o = {}) {
      if (S.ended) return; S.ended = true;
      hide3('t:' + id, false); try { rebuild3(X, st, 't:' + id); } catch (e) { /* */ }
      const share = S.share == null ? 1 : S.share;
      const stars = o.noStars ? 0 : share >= 0.8 && S.dmg < 2 ? 3 : share >= 0.5 ? 2 : 1;
      A0.finish({ stars, share, pts: S.pts | 0, perfect: !o.noStars && share >= 1 && !S.dmg && stars >= 3 });
    }

    /* ═════════ the hands ═════════ */
    const BTN = () => ({ r: { x: A0.W - 92, y: A0.H - 92, r: 46 } });
    const onBtn = (q, b) => Math.hypot(q.x - b.x, q.y - b.y) < b.r + 10;
    const toolsAt = () => { const y = A0.H - 54; return { bowl: { x: 70, y, r: 38 }, sponge: { x: 160, y, r: 32 }, stone: { x: 236, y, r: 30 } }; };
    const def = {
      build(A) { A0 = A; S.unlow = lowEye(X, ringBand); mats(); hide3('t:' + id, true); const sp = OT_ACT.stand(m, X); A.stand = { x: sp.x, z: sp.z }; },
      cam() { const sp = OT_ACT.stand(m, X); return { eye: [sp.x + f[0] * 6, y0 + 5, sp.z + f[1] * 6], aim: [P.c[0], y0 + 1, P.c[1]] }; },
      ready() { if (m.kind === 'ev') return evRun(); buildRun(); },
      claim(q, A) {
        const B = BTN(), onR = onBtn(q, B.r) || q.x >= A.W / 2;
        switch (S.step) {
          case 'blk': if (q.x < A.W / 2 && !onBtn(q, B.r)) { q.data = { a0: S.blk.aT }; return 'blk'; } blkPush(); return 'btn';
          case 'tab': if (q.x < A.W / 2 && !onBtn(q, B.r) && !S.tab.stuck) { q.data = { h0: S.tab.dh }; return 'tab'; } if (onR) { q.data = { t0: A.t }; return 'tabPush'; } return null;
          case 'cap': if (q.x < A.W / 2 && !onBtn(q, B.r)) { q.data = { a0: S.capS.a }; return 'cap'; } capLower(); return 'btn';
          case 'pins': if (onR) { pinTap(); return 'btn'; } return null;
          case 'word': return 'tap';
          case 'rub': if (onR) { rubTap(); return 'btn'; } return null;
          case 'paint': break;
          default: return null;
        }
        // the painting
        const TL = toolsAt();
        for (const [k, t] of Object.entries(TL)) if (Math.hypot(q.x - t.x, q.y - t.y) < t.r + 8) {
          if (k === 'bowl') { S.brush.tool = 'brush'; dip(); return 'tool'; }
          S.brush.tool = S.brush.tool === k ? 'brush' : k; sfx('tool'); return 'tool';
        }
        if (q.x < A.W / 2) { q.data = { bx: S.brush.x, by: S.brush.y }; return 'lead'; }
        const b = S.brush;
        if (b.tool === 'sponge') { const p = fromScr(b.x, b.y); const r = S.W.sponge(p.x, p.y); S.W.act(); sfx(r ? 'splash' : 'soft'); return 'tool'; }
        if (b.tool === 'stone') { const p = fromScr(b.x, b.y); if (S.W.rub(p.x, p.y)) { S.dmg += 0; } S.W.act(); sfx('grind'); return 'tool'; }
        if (S.stream.on) { S.stream.on = false; S.stats.closes += 1; sfx('tap'); return 'close'; }   // (a control only: no drop; §3.2 "פקודה אחת לנגיעה")
        giveDrop(); S.stream.armT = A.t; S.stream.held = true; S.stream.t = 0;
        return 'brush';
      },
      move(q, A) {
        if (q.role === 'lead') { const b = S.brush; b.x = Math.max(16, Math.min(A.W - 16, q.data.bx + (q.x - q.x0))); b.y = Math.max(100, Math.min(A.H - 110, q.data.by + (q.y - q.y0))); }
        if (q.role === 'blk') { const k = dpPer(W3P(0, 0, 0.1), [d[0], 0, d[1]]) || 100, sR = Math.sign(scr(W3P(1, 0, 0.1)).x - scr(W3P(0, 0, 0.1)).x) || 1; S.blk.aT = Math.max(-0.6, Math.min(0.6, q.data.a0 + ((q.x - q.x0) / 2.5 / k) * sR)); }
        if (q.role === 'tab') { const k = dpPer(W3P(0, 0.6, 1.0), [0, 1, 0]) || 100; S.tab.dh = Math.max(-0.35, Math.min(0.35, q.data.h0 - (q.y - q.y0) / 2.5 / k)); placeTablet(S.tab.o, S.tab.dh); }
        if (q.role === 'cap') { const k = dpPer(W3P(0, 0, 1.9), [d[0], 0, d[1]]) || 100, sR = Math.sign(scr(W3P(1, 0, 1.9)).x - scr(W3P(0, 0, 1.9)).x) || 1; S.capS.a = Math.max(-0.6, Math.min(0.6, q.data.a0 + ((q.x - q.x0) / 2.5 / k) * sR)); capPose(); }
      },
      up(q, A) {
        if (q.role === 'brush') S.stream.held = false;
        if (q.role === 'tabPush') tabPush(A.t - q.data.t0 > 0.8 && S.tab.stuck);
      },
      frame(dt, A) {
        S.t += dt;
        if (S.blk && S.build) { const k = 1 - Math.exp(-dt / (S.step === 'blkIn' ? 0.12 : 0.15)); S.blk.a += (S.blk.aT - S.blk.a) * k; S.blk.o += (S.blk.oT - S.blk.o) * k; blkPose(); }
        if (S.tab && plane && (S.step === 'tab' || S.step === 'tabIn' || S.step === 'cap')) { S.tab.o += (S.tab.oT - S.tab.o) * (1 - Math.exp(-dt / 0.12)); placeTablet(S.tab.o, S.tab.dh); }
        if (S.capS && S.build) { S.capS.h += (S.capS.hT - S.capS.h) * (1 - Math.exp(-dt / 0.12)); capPose(); }
        if (S.smear && S.step === 'smear') { S.smear.grow = Math.min(1, S.smear.grow + dt / 1.4); S.smear.d.y = S.smear.d.y0 + Math.max(S.smear.d.y - S.smear.d.y0, 40 + 60 * S.smear.grow); paint(); }
        if (S.fig) {
          const F = S.fig; F.t += dt; const g = F.g;
          if (F.phase === 'in') { const u = Math.min(1, F.t / 1.8); g.position.x = F.from[0] + (F.to[0] - F.from[0]) * u; g.position.z = F.from[1] + (F.to[1] - F.from[1]) * u; g.position.y = floorAt(X, g.position.x, g.position.z) + Math.abs(Math.sin(F.t * 9)) * 0.05; if (u >= 1) { F.phase = 'read'; F.t = 0; } }
          else if (F.phase === 'read') { g.userData.head.position.x = Math.sin(F.t * 2) * 0.05; if (F.t > 1.6) { F.phase = 'out'; F.t = 0; } }
          else { const u = Math.min(1, F.t / 1.8); g.position.x = F.to[0] + (F.from[0] - F.to[0]) * u; g.position.z = F.to[1] + (F.from[1] - F.to[1]) * u; if (u >= 1) g.visible = false; }
        }
        if (S.step !== 'paint' || !S.W) { if (S.W && (S.done || S.step === 'word')) paint(); return; }
        const sm = S.stream;
        if (sm.held && !sm.on && sm.armT != null && A.t - sm.armT >= 0.4 && S.brush.tool === 'brush') { sm.on = true; sm.t = 2 / 3 - 0.4; S.stats.streams += 1; }
        if (sm.on) { sm.t += dt; if (sm.t >= 2 / 3) { sm.t -= 2 / 3; giveDrop(); } }
        if (S.refill > 0) { S.refill -= dt; S.brush.n = Math.min(S.cap, S.brush.n + Math.ceil(S.cap * dt / 0.4)); if (S.refill <= 0) { S.refill = 0; S.brush.n = S.cap; while (S.queued > 0) { S.queued--; giveDrop(); } } }
        if (S.bowlAnim > 0) S.bowlAnim -= dt;
        if (S.kohen > 0) S.kohen -= dt;
        S.W.step(dt); letterEvents(); paint();
        // the glide: a finished letter, or the brush at the screen's edge (48 dp); never while the right hand touches or a stream runs
        if (lv < 3 && !sm.held && !sm.on && !S.glideBusy) {
          let to = null;
          if (S.glideTo != null) { to = S.glideTo; S.glideTo = null; }
          else if (S.brush.x > A.W - 48 - 16 && S.focus < S.W.letters.length - 1) to = S.focus + 1;
          else if (S.brush.x < 48 + 16 && S.focus > 0) to = S.focus - 1;
          if (to != null) { S.glideBusy = true; shotFor(to, 0.6); if (S.brush.x < 80) S.brush.x = 120; if (S.brush.x > A.W - 80) S.brush.x = A.W - 120; later(650, () => { S.glideBusy = false; }); }
        }
      },
      draw(g, A) {
        if (S.storm > 0) { A.rr(0, 0, A.W, A.H, 0, `rgba(10,14,30,${0.36 * S.storm})`); g.save(); g.strokeStyle = 'rgba(200,215,240,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = ((i * 97 + S.t * 420) % (A.W + 80)) - 40, y = ((i * 53 + S.t * 900) % (A.H + 60)) - 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 22); g.stroke(); } g.restore(); }
        const B = BTN();
        if (S.step === 'blk') { A.button(B.r.x, B.r.y, B.r.r, '▶', { label: 'דוחפים' }); guide(A, scr(W3P(-len / 2, 0, 0.05)), scr(W3P(-len / 2 + S.blk.a, 0, 0.05)), blkGap()); return; }
        if (S.step === 'tab') { A.button(B.r.x, B.r.y, B.r.r, S.tab.stuck ? '↩' : '▶', { label: S.tab.stuck ? 'מושכים' : 'דוחפים' }); if (!S.tab.stuck) guide(A, scr(W3P(0, 0.505, 1.0)), scr(W3P(0, 0.505, 1.0 + S.tab.dh)), tabGap()); return; }
        if (S.step === 'cap') { A.button(B.r.x, B.r.y, B.r.r, '⬇', { label: 'מורידים' }); guide(A, scr(W3P(0, 0, 1.75)), scr(W3P(S.capS.a, 0, 1.75)), capGap()); return; }
        if (S.step === 'pins') { A.button(B.r.x, B.r.y, B.r.r, '📍', { label: `פין ${S.pinsN + 1}/2` }); return; }
        if (S.step === 'rub') { A.button(B.r.x, B.r.y, B.r.r, '▒', { label: `שפשוף ${S.rubs}/3` }); return; }
        if (S.step === 'word' && S.tr) { const a = Math.min(1, (S.t - S.tr) / 0.5), w = Math.min(A.W - 30, 520); g.save(); g.globalAlpha = a; A.rr(A.W / 2 - w / 2, A.H * 0.14, w, 54, 14, 'rgba(25,16,6,.8)'); A.text(`"${TB.he}"`, A.W / 2, A.H * 0.14 + 27, { px: 26 }); g.restore(); }
        if (S.step !== 'paint') return;
        if (S.rowShine && S.t - S.rowShine < 1.2) A.text('✦ חצי הדרך ✦', A.W / 2, 118, { px: 18 });
        // the shelf: the bowl, the sponge, the rubbing stone
        const TL = toolsAt(); A.rr(10, A.H - 100, 280, 92, 16, 'rgba(60,44,26,.55)');
        if (OR) { paintBowl(A.g, TL.bowl.x, TL.bowl.y, TL.bowl.r); seaSponge(A.g, TL.sponge.x, TL.sponge.y, TL.sponge.r, S.brush.tool === 'sponge'); rubStone(A.g, TL.stone.x, TL.stone.y, 56, S.brush.tool === 'stone'); }   // ── tzevet-10 ──
        else {
        A.disc(TL.bowl.x, TL.bowl.y, TL.bowl.r, '#6B4A2E', '#2A1A0E', 3); A.disc(TL.bowl.x, TL.bowl.y - 4, TL.bowl.r - 9, '#B5121A');
        A.disc(TL.sponge.x, TL.sponge.y, TL.sponge.r, S.brush.tool === 'sponge' ? '#F3E29A' : '#D9C67A', '#5A4A1A', S.brush.tool === 'sponge' ? 5 : 2);
        A.rr(TL.stone.x - 26, TL.stone.y - 18, 52, 36, 8, S.brush.tool === 'stone' ? '#E8E2D4' : '#BDB6A6', '#4A443A', S.brush.tool === 'stone' ? 5 : 2);
        }
        // the brush at its place; its tip pales with three drops left; a waiting drop swells during the fill
        const b = S.brush; let bx = b.x, by = b.y;
        if (S.bowlAnim > 0) { const k = Math.sin((1 - S.bowlAnim / 0.5) * Math.PI); bx += (TL.bowl.x - bx) * k; by += (TL.bowl.y - by) * k; }
        if (b.tool === 'brush') {
          if (OR) reedBrush(A.g, bx, by, b.n > 3 ? 1 : b.n > 0 ? 0.2 : 0); else {
          A.seg({ x: bx + 6, y: by - 70 }, { x: bx, y: by - 14 }, '#7A5230', 7); A.seg({ x: bx, y: by - 16 }, { x: bx, y: by - 2 }, '#3A2A1A', 9);
          const red = b.n > 3 ? '#C0161C' : b.n > 0 ? '#D9888A' : '#CFC4B0'; A.disc(bx, by, 6 + Math.min(4, b.n / 3), red, '#4A1010', 1.5);
          }
          if (S.queued > 0 || (S.stream.on && S.stream.t > 0.3)) A.disc(bx, by + 8, 3 + Math.min(3, S.queued + 1), '#D0181E');
          if (S.kohen > 0) { const k = Math.sin(Math.min(1, S.kohen / 0.9) * Math.PI); A.disc(bx + 34, by - 18 + (1 - k) * 30, 16, '#6B4A2E', '#2A1A0E', 2); A.seg({ x: bx + 50, y: by - 10 + (1 - k) * 30 }, { x: bx + 86, y: by + 40 }, '#F4F1E8', 10); }
        } else if (OR && b.tool === 'sponge') seaSponge(A.g, bx, by, 18, false); else if (OR) rubStone(A.g, bx, by, 38, false);
        else if (b.tool === 'sponge') A.disc(bx, by, 16, '#F3E29A', '#5A4A1A', 2);
        else A.rr(bx - 16, by - 11, 32, 22, 6, '#E8E2D4', '#4A443A', 2);
        if (S.stream.on) A.text('זרם · נגיעה סוגרת', A.W - 110, A.H - 40, { px: 14 });
      },
      at() { return { x: P.c[0], y: y0 + 2.2, z: P.c[1] }; },
      dispose() {
        try { lens(S.fov0); } catch (e) { /* */ } try { if (S.unlow) S.unlow(); } catch (e) { /* */ }
        for (const t of S.timers) clearTimeout(t);
        hide3('t:' + id, false); try { rebuild3(X, st, 't:' + id); } catch (e) { /* */ }
      },
      dbg: () => ({ step: S.step, focus: S.focus, brush: { ...S.brush }, stream: S.stream.on, done: !!S.done, dmg: S.dmg, pts: S.pts, letters: S.W ? S.W.letters.map((L) => `${L.ch}${L.done ? L.score : '·' + L.missing}`).join(' ') : '', gap: S.step === 'blk' ? +blkGap().toFixed(1) : S.step === 'tab' ? +tabGap().toFixed(1) : S.step === 'cap' ? +capGap().toFixed(1) : null, log: S.log.slice(-6) }),
    };
    /** the build's aid: a line from where the edge is to where it should be, green inside the tolerance */
    function guide(A, want, now, gap) { const ok = gap <= TOL; A.seg({ x: want.x, y: want.y - 26 }, { x: want.x, y: want.y + 26 }, ok ? '#7CFF8A' : '#FFE27A', 3); if (!ok) A.seg({ x: now.x, y: now.y - 18 }, { x: now.x, y: now.y + 18 }, 'rgba(255,255,255,.7)', 2); }
    const act = act3d(m, X, def);
    act.probe145 = () => ({ S, toScr, fromScr, giveDrop, blkPush, tabPush, capLower, pinTap, rubTap, blkGap, tabGap, capGap, end, wordToWorld });
    return act;
  },
};
const FIG_IDS = ['ole-regel', 'naar-zakan-avoda', 'olat-regel', 'uman-bniya'];   // ── m168d ──
let FN = 0;
