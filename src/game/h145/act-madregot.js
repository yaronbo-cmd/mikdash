/* ── madregot (1.1.2027) ── h145/act-madregot.js — THE TWELVE STEPS AS THEY WERE REALLY RAISED (ירון 31.12–1.1; the page of the steps, his notes on it):
 *   1 the measure: the A-shaped level with its weight gives the line of nothing; the cubit stick (Kelim 17:9) stands on it, and at three handbreadths a red line is drawn
 *     on the builders' post at each side (so on the corner walls of Meidum: Badawy, JEA 63); a cord from mark to mark: up to it the stone will reach (ירון 1.1: "מה הלאה?")
 *   2 the stones come from the store on an ox cart
 *   3 the crane is driven by the two sticks of an excavator, each way the same as there (ISO): LEFT — sides turn, away = reach out, toward = draw in;
 *     RIGHT — away = down, toward = up, left = the tongs close, right = they open. Pushed more = faster; let go = back to the middle, all stops.
 *   4 the first stone is raised by the walkers in the wheel: step with step, not faster; no brake: who stops walking without holding is carried backward
 *   5 softly down to its place: the men's hands bring the last hand's breadth; the tongs open only when the stone rests (its weight holds them shut)
 * What is written and what is ours: docs/makel/madregot-manof-he.md. No timer. Touch: two thumbs; mouse: one stick at a time; keys: WASD and the arrows. */
import * as THREE from 'three';
import { act3d } from '../h139/act3d.js';
import { makeCrew } from '../h146/slice2.js';
import { twin } from '../s0v2/kit.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { omed } from '../dmuyot/chamorim.js';
import { zmanHold } from '../olam/tnu-zman.js';
import { stepOf, W3, syncWorld3 } from './world3.js';
import { B3 } from './ring.js';
import { lowEye, floorAt, ringBand } from './cam.js';
import { stonesOf, SHLAV } from './madregot-on.js';
import * as K from './manof-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ez = (u) => u * u * (3 - 2 * u), sgn = Math.sign;
const DEAD = 0.12, FULL = 54, big = () => clamp(innerHeight / 430, 1, 1.5), CARRY = 7.4, SOFT = 0.75, HARD = 1.5;
const Sx = B3.steps, ZC = (Sx.z0 + Sx.z1) / 2;
/** the stick's push → the speed: gentle at first, full at the end */
const feel = (v) => (Math.abs(v) < DEAD ? 0 : sgn(v) * Math.pow((Math.abs(v) - DEAD) / (1 - DEAD), 1.5));
export const MADREGOT_ACT = {
  icon: '▤', title: ['המדרגות והמנוף', 'מודדים מדרגה', 'העגלה והצבת', 'הולכים בגלגל', 'מניחים במקום'][SHLAV], direct: !!SHLAV,   // (a part by itself opens at its place, without the walk)
  walkLine(m) { const k = ((m && m.pair) | 0) * 2 + 1; return `מדרגות ${k} ו־${k + 1} מתוך 12`; },
  stand() { return { x: Sx.x1 + 3.2, z: ZC + 5.5, face: [Sx.x1 - 2, ZC] }; },
  prepare() {},
  make: (m, X) => {
    const st = X.M.st, k0 = m.pair * 2 + 1, base = floorAt(X, Sx.x1 + 1, ZC), S = { step: '', t: 0, st: 0, sc: [], timers: [], i: 0, fov0: X.camera.fov, took: 0, v: { a: 0, r: 0, y: 0, o: 0 }, keys: {}, L: [0, 0], R: [0, 0], miss: 0, rnd: 0 };
    let A = null, G = null, C = null, Mn = null, mat = null;
    const later = (ms, fn) => { S.timers.push(setTimeout(() => { if (!A.finished) fn(); }, ms)); };
    const sfx = (n) => A.snd(n);
    /** the four places of this visit, the farther stone of a step first */
    const PL = [k0, k0 + 1].flatMap((k) => { const s = stepOf(k); return stonesOf(k).map(([z, L]) => ({ k, L, D: s.D, x: s.face - s.D / 2, y: base + s.top, z: ZC + z, face: s.face })); });
    const CX = Math.max(170.6, PL[0].x + 10.1), CART = { x: 172.6, z: -10.4 };
    function grade(sc, p) { S.sc.push(sc); A.buzz(sc === 40 ? [18, 35, 28] : 18); try { X.hit({ x: p.x, y: p.y, z: p.z }, sc === 40 ? 'gold' : 'good', { text: '', dust: 0.4 }); X.sparks(p.x, p.y, p.z, 8); } catch (e) { /* */ } }
    const cam = (e, a, f, t = 0.8) => { S.trk = null; X.camera.fov = f; X.camera.updateProjectionMatrix(); X.shot(e, a, t); };
    function go(k) { S.step = k; S.st = 0; S.busy = false; S.took = S.t; START[k](); }
    const next = (ms, k) => { S.busy = true; later(ms, () => go(k)); };

    /* ── 1 ── the measure, at the bed of the first step of the pair */
    let bed = PL[0], by = bed.y - 0.5; const EYE1 = [[bed.x + 4.7, by + 2.2, ZC + 0.1], [bed.x - 0.1, by + 0.9, ZC - 0.1], 42];
    const PX = () => bed.face + 0.26, PZ = (s) => ZC + s * 4.3, kOf = (q) => q.k - k0, mk = (s, h = 0.5) => V(PX() + 0.03, by + h, PZ(s) - s * 0.2);
    const START = {
      amah() {
        S.sd = S.sd || 1; if (S.sd > 0) for (const q of S.posts) if (q.userData.k === kOf(bed)) q.userData.sign(1, false); const z = PZ(S.sd); cam([PX() + 4.3, by + 1.35, z - S.sd * 0.7], [PX(), by + 0.8, z - S.sd * 0.25], 40); A.hint = S.sd > 0 ? 'מקל האמה עומד על קו האפס. גררו את הצבע האדום לסימן השלישי: חצי אמה' : 'עכשיו אותו גובה בצד השני';
        S.h = S.sd > 0 ? 0.12 : 0.88; S.pl.visible = S.gz.visible = false; S.am.visible = S.kv.visible = true;
      },
      /** the cord from mark to mark */
      hevel() {
        S.am.visible = S.kv.visible = false; cam([bed.x + 7.4, by + 2.9, ZC + 0.2], [bed.x, by + 0.85, ZC], 42); S.he = V(PX() + 0.3, by + 0.35, ZC + 2.4); A.hint = 'גררו את קצה החוט אל הסימן האדום שבצד השני';
      },
      peles() {
        S.am.visible = S.kv.visible = false; S.pl.visible = S.gz.visible = true; for (const q of S.posts) if (q.userData.k === kOf(bed)) q.userData.sign(0, false); S.tilt = ((m.pair + S.rnd) % 2 ? 1 : -1) * 0.17; S.sw = 0; S.swv = 0; S.bump = 1; S.hits = 0;
        cam([bed.x + 6.6, by + 2.5, ZC + 0.2], [bed.x, by + 1.0, ZC], 40); A.hint = 'הפלס עומד עקום. הקישו בצד הגבוה, עד שהמשקולת על הסימן האדום';
      },
      agala() { S.am.visible = S.kv.visible = false; hold2('me', null); hold2('uman', null); S.pl.visible = S.gz.visible = false; C.act('uman', 'idle'); A.hint = 'העגלה הביאה אבנים ממחסן האבנים'; toCart(); later(1700, () => go('tzvat')); },
      tzvat() { S.cur = S.st4[S.i]; S.tgt = PL[S.i]; Mn.open = 1; A.hint = S.i ? 'ימין קדימה: הצבת יורדת. ימין שמאלה: היא נסגרת' : 'מקל ימין קדימה: הצבת יורדת אל האבן'; },
      galgal() { S.w = 0; S.foot = 0; S.lastT = -9; S.good = 0; S.steps = 0; S.fast = 0; S.held = 0; S.y0 = S.p.y; S.stopT = 0; A.hint = 'צעד, צעד: ימין ושמאל לסירוגין, בקצב אחד'; },
      nosea() { S.cur = S.st4[S.i]; S.tgt = PL[S.i]; S.free = false; S.gold.visible = true; setGold(); A.hint = S.i === 0 ? 'מקל שמאל לשמאל: המנוף מסתובב אל המדרגות' : S.i === 1 ? 'מסובבים, מורידים לאט, ופותחים את הצבת' : ''; },
      /** (a part by itself: what comes after the child's own part is done by the friends, before his eyes) */
      otom() { S.tgt = PL[S.i]; S.v.a = S.v.r = S.v.y = 0; S.ot = [Mn.a, Mn.r, S.hy]; S.down = false; A.hint = 'החברים מניחים אותה במקום'; },
      shuv() { S.gold.visible = false; S.cl = [Mn.a, Mn.r, S.p.y, S.st4[S.i + 1]]; A.hint = ''; },
      sof() { S.gold.visible = false; const e = PL[2]; cam([Sx.x1 + 10, base + 7, ZC + 13], [e.x, base + 2, ZC], 40, 1.1); C.cheer(['me', 'uman']); A.hint = SHLAV === 1 ? 'המקום מדוד וישר. אפשר להביא אבנים' : m.pair === 5 ? 'שתים עשרה מדרגות, וכל אחת חצי אמה' : `${k0 + 1} מדרגות מתוך 12`; later(2300, () => { S.done = true; const n = S.sc.length || 1, q = S.sc.reduce((a, b) => a + b, 0); A.finish({ stars: 0, share: q / (n * 40), pts: q, perfect: false }); }); },
    };
    /** after the cord is tight: the place of the stone is seen under it */
    function tied() {
      S.tie = true; S.he.copy(mk(-1)); S.cord.gold(true); sfx('rope'); later(350, () => sfx('chime')); A.buzz([12, 25, 12]); grade(40, mk(0, 0.5)); A.hint = 'עד החוט תגיע האבן: חצי אמה בדיוק'; S.gold.visible = true; S.gold.position.set(bed.x, by + 0.25, ZC); S.gold.scale.set(bed.D, 0.5, 7.9); S.gold.material.color.set('#FFD36A');
      S.busy = true; later(2200, () => { S.gold.visible = false; S.tie = false; S.cord.gold(false); S.sd = 1; if (SHLAV === 1 && !S.rnd) { S.rnd = 1; bed = PL[2]; by = bed.y - 0.5; go('amah'); } else go(SHLAV === 1 ? 'sof' : 'agala'); });
    }
    const signs = (i) => { for (const q of S.posts) if (q.userData.k === kOf(bed)) q.userData.sign(i, true); };
    function setGold() { const q = S.tgt; S.gold.position.set(q.x, q.y - 0.25, q.z); S.gold.scale.set(q.D + 0.02, 0.52, q.L + 0.02); }
    const toCart = () => { const c = S.st4[S.i]; if (!c) return; const [a, r] = Mn.aim(c.g.position.x + 0.5, c.g.position.z + 0.35); Mn.a = a; Mn.r = r; S.p.set(...pt()); };
    /** the plumb point under the head: [x, y, z] at the hook's height */
    const pt = () => { const [x, z] = Mn.over(Mn.a, Mn.r); return [x, S.hy, z]; };
    const stoneYaw = () => -Math.PI / 2 + Mn.a * S.fy;
    const topOf = (c) => c.g.position.y + 0.25;

    /* ── the two sticks ── (the same places and the same ways as in an excavator) */
    const base2 = (s) => { const u = big(); return { x: s === 'L' ? 104 * u : A.W - 104 * u, y: A.H - 92 * u }; };
    const drives = () => (S.step === 'tzvat' || S.step === 'nosea') && !S.busy;
    function sticks() {
      const a = A.has('L'), b = A.has('R'), q = (f) => { const x = (f.x - f.x0) / (FULL * big()), y = (f.y - f.y0) / (FULL * big()), l = Math.max(1, Math.hypot(x, y)); return [x / l, y / l]; };
      const y = S.keys, kx = (l, r) => (y[r] ? 1 : 0) - (y[l] ? 1 : 0);
      S.L = a ? q(a) : [kx('KeyA', 'KeyD') * 0.75, kx('KeyW', 'KeyS') * 0.75]; S.R = b ? q(b) : [kx('ArrowLeft', 'ArrowRight') * 0.8, kx('ArrowUp', 'ArrowDown') * 0.75];
      if (Math.abs(S.R[0]) > Math.abs(S.R[1])) S.R = [S.R[0], 0]; else S.R = [0, S.R[1]];   // (one thing at a time with the right hand: the tongs, or the height)
      if (a || b || S.L[0] || S.L[1] || S.R[0] || S.R[1]) S.took = S.t;
    }
    const holding = () => S.cur && S.cur.on;
    function driveFrame(dt) {
      sticks(); const v = S.v, k = 1 - Math.exp(-dt * 5), c = S.cur, H = holding(), low = S.p.y - (H ? 0.5 : 0);
      const near = H && S.tgt && Math.hypot(S.p.x - S.tgt.x, S.p.z - S.tgt.z) < 1.5 && S.p.y < S.tgt.y + 1.3;
      const rest = S.down; let vy = feel(S.R[1]) * 2.6; if (vy < 0 && near) vy = Math.max(vy, m.pair && !SHLAV ? -1.9 : -1.4);   // (the first visit: a full push lands heavily, it does not bounce)
      v.a += ((rest ? 0 : -feel(S.L[0]) * 0.5 * (near ? 0.45 : 1)) - v.a) * k; v.r += ((rest ? 0 : -feel(S.L[1]) * 2.4 * (near ? 0.5 : 1)) - v.r) * k; v.y += (vy - v.y) * (1 - Math.exp(-dt * 8));
      Mn.a = clamp(Mn.a + v.a * dt, S.aMin, 0.45); Mn.r = clamp(Mn.r + v.r * dt, 8.6, 14.2);
      if (!H && S.R[0]) { const o = Mn.open; Mn.open = clamp(Mn.open + feel(S.R[0]) * 3.6 * dt, 0, 1); if (S.R[0] < 0 && Mn.open <= 0.02 && (o > 0.02 || S.down)) shut(); }
      else if (!H && S.step === 'tzvat' && Mn.open < 1) Mn.open = Math.min(1, Mn.open + dt * 1.5);   // (let go before they met: they fall open again)
      if (!H && S.step === 'tzvat' && c && S.hy < topOf(c) + 2.6) {   // (the man on the cart guides the tongs to the middle of the stone: ירון 1.1, the stone was hard to catch)
        const d = Math.hypot(S.p.x - c.g.position.x, S.p.z - c.g.position.z); if (d < 1.7 && !S.L[0] && !S.L[1]) { const e = 1 - Math.exp(-dt * 4), [a, q] = Mn.aim(c.g.position.x, c.g.position.z); Mn.a += (a - Mn.a) * e; Mn.r += (q - Mn.r) * e; } }
      if (H && S.R[0] > 0.4) { if (S.down) letGo(); else if (S.t - (S.sayT || -9) > 4) { S.sayT = S.t; A.pop(A.W / 2, A.H * 0.34, 'המשקל סוגר את הצבת'); sfx('soft'); } }
      // up and down: the wheel turns with the rope
      const fl = floorUnder(); let y = S.hy - vyDown(v.y, dt); if (y <= fl) { if (!S.down) touch(-vyNow(v.y), fl); y = fl; } else if (S.down && y > fl + 0.03) { S.down = false; if (H) S.free = false; }
      y = Math.min(y, base + 11); const dy = y - S.hy; S.hy = y; Mn.turn += dy / 0.7; S.walk = Math.abs(dy) > 0.004 ? sgn(dy) : 0; void low; void c;
    }
    const vyNow = (v) => v, vyDown = (v, dt) => v * dt * -1;
    /** what stops the hook here: the stone in the cart, the seat of the step, or whatever lies under the load */
    function floorUnder() {
      const c = S.cur, x = S.p.x, z = S.p.z; if (!holding()) return c && Math.hypot(x - c.g.position.x, z - c.g.position.z) < 1.3 ? topOf(c) : S.step === 'nosea' && S.tgt ? S.tgt.y : cartTop();
      const q = S.tgt, d = Math.max(Math.abs(x - q.x), Math.abs(z - q.z)); if (d < 0.9) return q.y;
      if (x < Sx.x1 + 1) { const u = clamp(Math.ceil((Sx.x1 + 0.3 - (x - 0.5)) / 0.5), 0, 12); return Math.max(q.y + 0.55, base + u * 0.5 + 0.5); }
      if (Math.hypot(x - S.cart.x, z - CART.z) < 4) return topOf0(c); return base + 0.55;
    }
    const cartTop = () => base + 2.05 + 0.5;
    function touch(v, fl) {
      S.down = true; v = Math.max(0, v); const p = V(S.p.x, fl, S.p.z);
      if (!holding()) { sfx('tap'); if (S.step === 'tzvat' && S.cur && Math.abs(fl - topOf(S.cur)) < 0.05) A.hint = 'עכשיו מקל ימין שמאלה: הצבת נסגרת'; return; }
      if (S.p.x > Sx.x1 + 3) { S.down = false; return; }   // (over the cart, or over the open floor: it only rests)
      const q = S.tgt, on = Math.max(Math.abs(S.p.x - q.x), Math.abs(S.p.z - q.z)) < 0.9; if (!on) { sfx('thud'); S.hy = fl + 0.12; S.down = false; S.v.y = 0; if (S.t - (S.sayT || -9) > 3) { S.sayT = S.t; A.hint = 'עוד לא מעל המקום הזהוב'; } return; }
      if (v > HARD) { S.miss++; S.hy = fl + 0.5; S.down = false; S.v.y = 0.4; sfx('thud'); A.buzz(60); try { X.dust(p.x, p.y - 0.4, p.z, 16, 4); X.shake(0.25, 0.3); } catch (e) { /* */ } A.hint = 'מהר מדי: האבן קפצה. דוחפים את המקל רק קצת'; return; }
      S.soft = v < SOFT && !S.miss ? 40 : 20; sfx(v < SOFT ? 'settle' : 'thud'); A.buzz(v < SOFT ? [10, 30, 22] : 40); try { X.dust(p.x + 0.3, p.y - 0.4, p.z, v < SOFT ? 5 : 12, 2); } catch (e) { /* */ }
      grade(S.soft, V(q.x + 0.4, q.y + 0.1, q.z)); if (S.soft === 40) A.pop(A.W / 2, A.H * 0.32, 'נחיתה רכה!', '#FFE27A'); S.v.y = 0; A.hint = 'האבן במקומה. מקל ימין ימינה: הצבת נפתחת';
    }
    function shut() {
      const c = S.cur; if (S.step !== 'tzvat' || !c) return; const d = Math.hypot(S.p.x - c.g.position.x, S.p.z - c.g.position.z);
      if (S.hy - topOf(c) > 0.5 || d > 1.3) { sfx('soft'); if (S.t - (S.sayC || -9) > 1.5) { S.sayC = S.t; A.hint = 'הצבת נסגרה באוויר. מקל ימין קדימה: מורידים אותה עד האבן'; } return; }
      S.hy = topOf(c);
      c.on = true; Mn.open = 0; const [a, r] = Mn.aim(c.g.position.x, c.g.position.z); S.snap = [Mn.a, Mn.r, a, r, 0]; sfx('joint'); grade(d < 0.5 ? 40 : 20, V(c.g.position.x, topOf(c), c.g.position.z)); S.down = false;
      if (S.i === 0 && SHLAV !== 2) next(700, 'galgal'); else { A.hint = 'מקל ימין אחורה: מרימים'; S.busy = true; later(450, () => { S.busy = false; S.step = 'nosea'; S.st = 0; S.gold.visible = true; setGold(); }); }
    }
    function letGo() { if (S.busy) return; S.busy = true; S.opening = true; sfx('joint'); }
    function laid() {
      const c = S.cur; c.on = false; c.laid = true; const q = S.tgt; c.g.position.set(q.x, q.y - 0.25, q.z); c.g.rotation.y = Math.PI / 2; S.opening = false; S.down = false; S.miss = 0;
      if (S.i % 2) { st.steps.n = Math.max(st.steps.n | 0, q.k); try { syncWorld3(X, st); for (const s of S.st4) if (s.laid) s.g.visible = false; } catch (e) { /* */ } try { X.save && X.save(); } catch (e) { /* */ } }
      if (S.i === 3) { S.busy = false; later(500, () => go('sof')); S.rise = 1; return; }
      S.busy = false; go('shuv');
    }
    /* ── 4 ── the walkers */
    function foot(side) {
      const now = S.t, d = now - S.lastT; S.took = now; if (S.w < -0.4) S.w *= 0.4;
      if (side === S.foot && S.steps) { sfx('soft'); A.hint = 'עכשיו הרגל השנייה'; return; }
      S.foot = side; S.lastT = now; S.steps++; sfx('tap');
      if (d < 0.2) { S.fast++; S.swayK = Math.min(1, (S.swayK || 0) + 0.35); A.hint = 'לאט: שני ההולכים צריכים לצעוד ביחד'; S.w += 0.05; } else { S.w = Math.min(1.5, S.w + 0.62); if (d < 1.1) S.good++; if (S.fast && d > 0.3) A.hint = 'יפה, ביחד'; }
      A.buzz(10);
    }
    function galgalFrame(dt) {
      const top = S.y0 + 4.6, hold = A.has('stop') || S.keys.Space; if (S.stopping) {
        if (hold) { S.held += dt; S.w *= Math.exp(-dt * 6); if (S.held > 0.7) { S.stopping = false; const sc = S.fast > 2 || S.slip ? 20 : 40; grade(sc, V(S.p.x, S.p.y + 1, S.p.z)); sfx('settle'); A.pop(A.W / 2, A.H * 0.3, sc === 40 ? 'עצרו ביחד!' : 'נעצר', '#FFE27A'); S.w = 0; next(900, SHLAV === 3 ? 'otom' : 'nosea'); } }
        else { S.stopT += dt; if (S.stopT > 1.6) { S.w -= 1.5 * dt; if (!S.slip && S.w < -0.3) { S.slip = 1; sfx('creak'); } A.hint = 'אין בלם! לוחצים ולא עוזבים'; } else S.w *= Math.exp(-dt * 2.5); }
        if (S.hy < S.y0 + 2) { S.stopping = false; S.held = 0; A.hint = 'האבן משכה אותם אחורה. שוב: צעד, צעד'; }
      } else if (!S.busy) { S.w -= (0.75 + (S.w < 0 ? 0.25 : 0)) * dt; S.w = Math.max(S.w, -1.1); if (S.w < -0.35 && S.t - (S.sayT || -9) > 3) { S.sayT = S.t; A.hint = 'אין בלם: כשלא צועדים, האבן מושכת את הגלגל אחורה'; sfx('creak'); } }
      let y = S.hy + S.w * dt; if (y <= S.y0) { y = S.y0; S.w = Math.max(0, S.w); } if (y >= top && !S.stopping && !S.busy) { S.stopping = true; S.stopT = 0; S.held = 0; A.hint = 'למעלה! לוחצים ומחזיקים: עוצרים ביחד'; sfx('chime'); } y = Math.min(y, top + 0.6);
      S.walk = Math.abs(y - S.hy) > 0.002 ? sgn(y - S.hy) : 0; Mn.turn += (y - S.hy) / 0.7; S.hy = y;
    }
    function otomFrame(dt) {
      const q = S.tgt, [a0, r0, y0] = S.ot, [a1, r1] = Mn.aim(q.x, q.z), hi = Math.max(base + CARRY, y0), t = S.st, u = clamp(t / 1.2, 0, 1), w = clamp((t - 0.7) / 2.6, 0, 1), d = clamp((t - 3.5) / 1.7, 0, 1); if (S.opening) { S.walk = 0; return; }
      Mn.a = a0 + (a1 - a0) * ez(w); Mn.r = r0 + (r1 - r0) * ez(w); const y = (y0 + (hi - y0) * ez(u)) + (q.y - hi) * ez(d), dy = y - S.hy; S.hy = y; Mn.turn += dy / 0.7; S.walk = Math.abs(dy) > 0.002 ? sgn(dy) : 0;
      if (d >= 1) { S.down = true; sfx('settle'); try { X.dust(q.x + 0.3, q.y - 0.4, q.z, 5, 2); } catch (e) { /* */ } letGo(); }
    }
    /** the empty hook goes back by itself; from the third stone on the friends have already hooked the next one */
    function shuvFrame(dt) {
      const n = S.i + 1, c = S.st4[n], auto = SHLAV ? SHLAV > 2 : n > 1; const u = clamp(S.st / 0.9, 0, 1), w = clamp((S.st - 0.6) / 2.4, 0, 1), [a0, r0, y0] = S.cl; const [a1, r1] = Mn.aim(c.g0.x + (auto ? 0 : 0.45), c.g0.z + (auto ? 0 : 0.3));
      const hi = Math.max(base + CARRY, y0 + 1.5); Mn.a = a0 + (a1 - a0) * ez(w); Mn.r = r0 + (r1 - r0) * ez(w); S.hy = y0 + (hi - y0) * ez(u); S.walk = u < 1 ? 1 : 0; Mn.turn += S.walk * dt * 1.4;
      if (S.st < 3.05) return; S.i = n; S.cur = c; S.tgt = PL[n];
      if (!auto) { go('tzvat'); return; } const d = S.st - 3.05, dn = clamp(d / 0.8, 0, 1), up = clamp((d - 1.0) / 1.1, 0, 1); S.hy = hi + (topOf0(c) - hi) * (ez(dn) - ez(up)); Mn.open = d < 0.85 ? 1 : 0; S.walk = up > 0 ? 1 : -1; Mn.turn -= dt * 2 * (d < 1 ? 1 : -1);
      if (d > 0.88 && !c.on) { c.on = true; sfx('joint'); } if (SHLAV === 3 && d > 0.98) { S.i = n; Mn.open = 0; S.p.y = S.hy = topOf0(c); go('galgal'); return; } S.i = n - 1; if (up >= 1) { S.i = n; go('nosea'); }
    }
    const topOf0 = (c) => c.g0.y + 0.25;

    const def = {
      build(a) {
        A = a; G = A.G; mat = K.stoneMat(); zmanHold('boker'); S.unlow = lowEye(X, ringBand); const sp = MADREGOT_ACT.stand(); A.stand = { x: sp.x, z: sp.z }; globalThis.__MDR = S;
        Mn = S.M = K.makeManof(G, CX, base, ZC); S.p = V(0, 0, 0); S.sv = [0, 0]; S.hy = base + CARRY;
        // the cart, its oxen toward the steps, and four stones on it: they are cut for their places
        const cg = S.cartG = new THREE.Group(); cg.position.set(CART.x, base, CART.z); cg.rotation.y = -Math.PI / 2; G.add(cg); cg.add(kliMesh('75-agala-v4', { h: 3, yaw: Math.PI / 2, pole: 0.27 })); S.ox = [-1, 1].map((s) => { const o = omed('shor-masa', 3.33); o.position.set(s * 1.05, 0, 3.75); cg.add(o); return o; });
        S.cart = { x: CART.x + 1.75 }; S.st4 = PL.map((q, i) => { const g = K.stone(mat, q.L, Math.min(0.98, q.D)); g.position.set(S.cart.x + (i % 2 ? 0.1 : -0.1), base + 2.05 + 0.25 + (i < 2 ? 0.52 : 0), CART.z + (i % 2 ? 0.56 : -0.56)); G.add(g); return { g, g0: g.position.clone(), L: q.L }; });
        S.aMin = Mn.aim(S.cart.x + 2.4, CART.z)[0]; const aC = Mn.aim(S.cart.x, CART.z)[0]; S.fy = (-Math.PI / 2) / aC;
        S.gold = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#FFD36A', transparent: true, opacity: 0.4, depthWrite: false })); S.gold.visible = false; G.add(S.gold);
        S.edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#FFE9A0' })); S.gold.add(S.edge);
        // the measure's things
        S.am = K.amah(); S.am.rotation.y = Math.PI / 2; S.am.visible = false; G.add(S.am);
        S.kv = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.34), new THREE.MeshBasicMaterial({ color: '#C4281E' })); S.kv.visible = false; G.add(S.kv);
        S.posts = [0, 1].flatMap((k) => [1, -1].map((s) => { const g = K.amud(), q = PL[k * 2]; g.position.set(q.face + 0.14, q.y - 0.5, PZ(s)); g.userData.k = k; g.userData.s = s; if (SHLAV > 1 || k || (m.pair && SHLAV !== 1)) { const on = SHLAV !== 1; g.userData.sign(0, true); g.userData.sign(1, on); } G.add(g); return g; }));
        S.cord = K.hut(G); S.cord.hide();
        S.pl = K.peles(); S.pl.scale.setScalar(0.95); S.pl.position.set(bed.x + 0.2, by, ZC); S.pl.rotation.y = Math.PI / 2; S.pl.visible = false; G.add(S.pl);
        S.gz = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.8), mat); S.gz.castShadow = true; S.gz.visible = false; G.add(S.gz);
        C = makeCrew(A, X); twin(C); C.man('uman', 'uman-bniya', 'idle'); for (const [k, id] of [['h1', 'banai-chason'], ['h2', 'uman-bniya'], ['h3', 'banai-chason']]) C.man(k, id, 'climb');
        S.onK = (e) => { const d = e.type === 'keydown'; if (!/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Space)$/.test(e.code)) return; e.preventDefault(); e.stopPropagation(); if (d && !S.keys[e.code] && S.step === 'galgal' && !S.stopping && !S.busy) { if (/Left|KeyA/.test(e.code)) foot(1); if (/Right|KeyD/.test(e.code)) foot(2); } S.keys[e.code] = d; }; addEventListener('keydown', S.onK, true); addEventListener('keyup', S.onK, true);
        S.i = 0; toCart(); S.p.set(...pt());
      },
      cam() { X.camera.fov = EYE1[2]; X.camera.updateProjectionMatrix(); return { eye: EYE1[0], aim: EYE1[1] }; },
      ready() { if (SHLAV > 1) { S.jump(['tzvat', 'galgal', 'nosea'][SHLAV - 2], 0); return; } go(m.pair && m.pair % 2 === 0 ? 'amah' : 'peles'); },   // (the first visit has all; then the level, or the marks, by turns)
      at: () => ({ x: PL[0].x, y: PL[0].y, z: ZC }),
      claim(f) {
        S.took = S.t; if (S.busy || f.y < 52) return null; const k = S.step;
        if (k === 'amah') { f.data = S.h; return 'hut'; }
        if (k === 'hevel') { const q = A.scr(S.he.x, S.he.y, S.he.z); if (Math.hypot(f.x - q.x, f.y - q.y) > 110) return null; f.data = [S.he.y, S.he.z]; return 'kat'; }
        if (k === 'peles') { hit(f); return 'tap'; }
        if (k === 'galgal') { if (S.stopping) return 'stop'; foot(f.x < A.W / 2 ? 1 : 2); return 'tap'; }
        if (drives()) { const s = f.x < A.W / 2 ? 'L' : 'R'; if (A.has(s)) return null; const b = base2(s); if (Math.hypot(f.x - b.x, f.y - b.y) > 150 * big()) return null; return s; }
        return null;
      },
      move(f) {
        if (f.role === 'kat' && S.step === 'hevel' && !S.busy) { const a = A.scr(PX(), by + 0.5, PZ(1)), b = A.scr(PX(), by + 0.5, PZ(-1)), c = A.scr(PX(), by + 1.5, ZC), d = A.scr(PX(), by + 0.5, ZC), w = (b.x - a.x) / 8.6; S.he.z = clamp(f.data[1] - (f.x - f.x0) / w, PZ(-1) - 0.1, ZC + 3); S.he.y = clamp(f.data[0] + (f.y0 - f.y) / Math.max(20, d.y - c.y), by + 0.05, by + 1.4); if (S.he.distanceTo(mk(-1)) < 0.5) tied(); return; }
        if (f.role === 'hut' && S.step === 'amah' && !S.busy) { const a = A.scr(PX(), by, PZ(S.sd)), b = A.scr(PX(), by + 1, PZ(S.sd)); S.h = clamp(f.data + (f.y0 - f.y) / Math.max(30, a.y - b.y), 0.05, 0.98); const n = Math.round(S.h * 6); if (n !== S.tick) { S.tick = n; sfx('tap'); A.buzz(6); } } },
      up(f) {
        if (f.role === 'kat') { if (S.busy || S.step !== 'hevel') return; A.hint = 'החוט עוד רפוי. מביאים אותו עד הסימן האדום'; sfx('soft'); return; }
        if (f.role !== 'hut' || S.step !== 'amah' || S.busy) return; const d = Math.abs(S.h - 0.5);
        if (d < 0.09) { S.h = 0.5; sfx('chisel'); for (const q of S.posts) if (q.userData.k === kOf(bed) && q.userData.s === S.sd) q.userData.sign(1, true); S.kv.visible = false; grade(d < 0.035 ? 40 : 20, mk(S.sd)); A.hint = 'שלושה טפחים: סימן אדום בגובה המדרגה'; const more = S.sd > 0; S.busy = true; later(1100, () => { S.sd = -1; go(more ? 'amah' : 'hevel'); }); } else { sfx('soft'); A.hint = S.h < 0.5 ? 'נמוך מדי: סופרים שלושה טפחים' : 'גבוה מדי: סופרים שלושה טפחים'; }
      },
      frame(dt) {
        S.t += dt; S.st += dt; const k = S.step; if (A.F.size) S.took = S.t;
        if (k === 'tzvat' || k === 'nosea') { if (drives()) driveFrame(dt); else S.walk = 0; } else if (k === 'galgal') galgalFrame(dt); else if (k === 'shuv') shuvFrame(dt); else if (k === 'otom') otomFrame(dt);
        if (S.rise) { S.hy = Math.min(base + CARRY + 1, S.hy + dt * 2); }
        if (S.opening) { Mn.open = Math.min(1, Mn.open + dt * 2.6); if (Mn.open >= 1) laid(); }
        if (S.snap) { const q = S.snap; q[4] = Math.min(1, q[4] + dt * 3); Mn.a = q[0] + (q[2] - q[0]) * ez(q[4]); Mn.r = q[1] + (q[3] - q[1]) * ez(q[4]); if (q[4] >= 1) S.snap = null; }
        // the load hangs: it lags behind the head and swings a little; near its place the men's hands bring it in
        const [hx, , hz] = pt(), ds = Math.min(dt, 0.05); const q = S.tgt, H = holding();
        if (!H || S.snap) { S.p.x = hx; S.p.z = hz; S.sv = [0, 0]; } else {
          const n = q && (k === 'nosea' || k === 'otom') ? Math.hypot(S.p.x - q.x, S.p.z - q.z) : 9, hands = n < 1.7 && S.hy < q.y + 2.6 && !(k === 'nosea' && (S.L[0] || S.L[1]) && n > 0.9); S.hands = hands;
          if (hands) { const e = 1 - Math.exp(-dt * 3.2), [a, r] = Mn.aim(q.x, q.z); if (!S.down) { Mn.a += (a - Mn.a) * e; Mn.r += (r - Mn.r) * e; } S.p.x += (hx - S.p.x) * e * 1.5; S.p.z += (hz - S.p.z) * e * 1.5; S.sv = [0, 0]; if (S.down) { S.p.x += (q.x - S.p.x) * e * 2; S.p.z += (q.z - S.p.z) * e * 2; } }
          else for (let i = 0; i < 2; i++) { const h = ds / 2; S.sv[0] += ((hx - S.p.x) * 9 - S.sv[0] * 2.6) * h; S.sv[1] += ((hz - S.p.z) * 9 - S.sv[1] * 2.6) * h; S.p.x += S.sv[0] * h; S.p.z += S.sv[1] * h; }
          if (S.swayK > 0) { S.swayK = Math.max(0, S.swayK - dt * 0.5); S.p.z += Math.sin(S.t * 5) * S.swayK * 0.35; }
        }
        S.p.y = S.hy; const yaw = stoneYaw(); S.p.yaw = Mn.a * (S.fy - 1); Mn.pose(S.p); if (H) { const g = S.cur.g; g.position.set(S.p.x, S.p.y - 0.25, S.p.z); g.rotation.y = yaw; }
        if (S.gold.visible && q) { const d = Math.max(Math.abs(S.p.x - q.x), Math.abs(S.p.z - q.z)), ok = H && d < 0.9; if (k !== 'hevel') S.gold.material.color.set(ok ? '#7CFF8A' : '#FFD36A'); S.gold.material.opacity = S.down ? 0 : 0.3 + 0.15 * Math.sin(S.t * 4); S.edge.visible = !S.down; if (ok !== S.okk) { S.okk = ok; if (ok) { sfx('chime'); A.buzz([12, 25, 12]); if (S.step === 'nosea') A.hint = 'ירוק: בדיוק מעל המקום. ימין קדימה, לאט'; } } }
        if (k === 'amah') { const z = PZ(S.sd); S.am.position.set(PX() + 0.04, by, z - S.sd * 0.16); S.kv.position.set(PX() + 0.01, by + S.h, z + S.sd * 0.08); }
        cordFrame();
        if (k === 'peles' || S.pl.visible) pelesFrame(dt);
        men(dt); camera(); C.frame(dt);
      },
      draw(g) {
        const k = S.step; if (!k || k === 'sof' || k === 'agala' || k === 'shuv' || k === 'otom') return;
        // the four stones of the visit: which are laid
        if (k !== 'amah' && k !== 'peles' && k !== 'hevel') for (let i = 0; i < 4; i++) { const x = A.W / 2 + 51 - i * 34, y = A.H - 18, on = i < S.i || (i === S.i && S.st4[i].laid); g.save(); g.lineWidth = 2.5; g.strokeStyle = i <= S.i ? '#FFF6E0' : 'rgba(255,246,224,.45)'; g.fillStyle = on ? '#FFD36A' : 'rgba(30,20,10,.45)'; g.fillRect(x - 13, y - 7, 26, 14); g.strokeRect(x - 13, y - 7, 26, 14); g.restore(); }
        const idle = S.t - S.took > 1.3; if (k === 'galgal') { walkUi(g); return; }
        if (k === 'amah') { if (idle && !S.busy) { const z = PZ(S.sd) + S.sd * 0.1, a = A.scr(PX(), by + S.h, z), b = A.scr(PX(), by + 0.5, z); way(g, a, b); } return; }
        if (k === 'hevel') { if (!S.busy) { const a = A.scr(S.he.x, S.he.y, S.he.z), q = mk(-1), b = A.scr(q.x, q.y, q.z); A.disc(b.x, b.y, 15 + 4 * Math.sin(S.t * 5), 'rgba(255,211,106,.35)', '#FFD36A', 3); A.disc(a.x, a.y, 15, 'rgba(255,246,224,.5)', '#FFF6E0', 3); if (idle) way(g, a, b); } return; }
        if (k === 'peles') { if (idle && !S.busy) { const q = A.scr(...hiAt()); A.hand(q.x, q.y); } return; }
        if (k === 'tzvat' && !S.busy && S.cur) catchUi(g);
        if (S.busy && !S.opening) return; const w = S.want = want(); stickUi(g, 'L', S.L, w && w.L); stickUi(g, 'R', S.R, w && w.R);
      },
      dbg: () => ({ step: S.step, i: S.i, busy: !!S.busy, t: +S.t.toFixed(1), sc: S.sc.slice(), done: !!S.done, want: drives() ? want() : null, stop: !!S.stopping, down: !!S.down, miss: S.miss, h: S.h, p: S.p ? [S.p.x, S.p.y, S.p.z].map((v) => +v.toFixed(2)) : null, hint: A && A.hint, q: S.step === 'peles' && !S.busy ? A.scr(...hiAt()) : S.step === 'amah' ? [A.scr(PX(), by + S.h, PZ(S.sd)), A.scr(PX(), by + 0.5, PZ(S.sd))] : S.step === 'hevel' ? [A.scr(S.he.x, S.he.y, S.he.z), A.scr(mk(-1).x, by + 0.5, mk(-1).z)] : null }),
      dispose() { for (const t of S.timers) clearTimeout(t); removeEventListener('keydown', S.onK, true); removeEventListener('keyup', S.onK, true); try { C && C.dispose(); } catch (e) { /* */ } try { S.unlow && S.unlow(); } catch (e) { /* */ } zmanHold(null); X.camera.fov = S.fov0; X.camera.updateProjectionMatrix(); },
    };
    function cordFrame() {
      const k = S.step; for (const q of S.posts) q.visible = SHLAV !== 1 || q.userData.k === S.rnd; if (k === 'hevel' && S.he) { const a = mk(1), l = S.tie ? 0 : clamp(S.he.distanceTo(mk(-1)) / 8, 0, 1); S.cord.set(a, S.tie ? mk(-1) : S.he, Math.min(0.42, 0.06 + l * 0.5) * (S.tie ? 0 : 1)); return; }
      if ((k === 'nosea' || k === 'otom') && S.tgt) { const q = S.tgt, x = q.face + 0.29; S.cord.set(V(x, q.y, PZ(1) - 0.2), V(x, q.y, PZ(-1) + 0.2), 0); return; } S.cord.hide();
    }
    /* ── the level ── */
    const hiAt = () => { const s = -sgn(S.tilt || 1) * -1; return [bed.x + 0.3, by + 0.3, ZC - s * 1.05]; };
    function hit(f) {
      if (S.swg > 0) return; const q = A.scr(...hiAt()), lo = A.scr(bed.x + 0.3, by + 0.3, 2 * ZC - hiAt()[2]); if (A.dist(f, q) > A.dist(f, lo)) { sfx('soft'); A.hint = 'זה הצד הנמוך. מקישים בצד הגבוה'; return; }
      S.swg = 1; S.swh = false;
    }
    function pelesFrame(dt) {
      if (S.swg > 0) { S.swg = Math.max(0, S.swg - dt / 0.4); if (!S.swh && S.swg < 0.55) { S.swh = true; S.hits++; S.bump = Math.max(0, S.bump - 0.25); sfx('chisel'); A.buzz(22); const h = hiAt(); try { X.dust(h[0], h[1], h[2], 6, 2); X.sparks(h[0], h[1], h[2], 4); } catch (e) { /* */ } } }
      const s = sgn(S.tilt || 1), t = s * 0.17 * S.bump, v = (t - S.tilt0 || 0); S.tilt0 = t; S.cu = S.cu == null ? t : S.cu + (t - S.cu) * (1 - Math.exp(-dt * 12)); S.swv += (-S.sw * 40 - S.swv * 3.2 - v * 40) * dt; S.sw = clamp(S.sw + S.swv * dt, -0.3, 0.3); const ok = S.bump <= 0.01;
      S.pl.userData.set(S.cu, S.sw, ok); const zz = hiAt()[2]; S.gz.position.set(bed.x + 0.1, by - 0.2 + Math.abs(S.cu) * 1.05, zz); S.gz.visible = S.pl.visible && S.bump > 0.01; S.pl.position.y = by + Math.abs(Math.sin(S.cu)) * 1.05;
      if (ok && !S.busy && Math.abs(S.cu) < 0.01) { sfx('chime'); grade(40, V(bed.x + 0.3, by + 0.9, ZC)); signs(0); A.hint = 'המשקולת על הסימן: זה קו האפס'; next(1300, SHLAV === 1 || !m.pair ? 'amah' : 'agala'); }
    }
    /* ── who stands where ── */
    function men() {
      const k = S.step, put = (n, x, y, z, lx, lz) => C.put(n, { x, y, z }, { x: lx, z: lz }), wheel = [['h1', -0.95 - 0.32], ['h2', 0.75 - 0.32]];
      for (const [n, x] of wheel) { const F = C.men[n]; if (!F) continue; const p = Mn.at(x - 0.3, 1.82, -1.75); F.root.position.copy(p); F.root.rotation.y = Mn.P.rotation.y; F.__set = true; if (F.act !== 'climb') C.act(n, 'climb'); try { if (S.walk || S.w > 0.1) { if (F.mixer) F.mixer.timeScale = S.walk < 0 ? -1 : k === 'galgal' ? 0.5 + Math.abs(S.w) : 1; } else if (F.mixer) F.mixer.timeScale = 0; } catch (e) { /* */ } }
      { const F = C.men.h3; if (F) { put('h3', S.cartG.position.x - 4.2, base, CART.z - 2.4, S.cartG.position.x + 2, CART.z); C.act('h3', 'idle'); } }
      if (k === 'amah') {
        const s = S.sd, z = PZ(s), x = PX() + 0.75; put('uman', x, base + ground(x), z + s * 0.95, PX(), z - s * 0.1); put('me', x, base + ground(x), z - s * 1.15, PX(), z - s * 0.2);
        hold2('uman', () => ({ R: V(PX() + 0.12, by + 0.94, z - s * 0.1), axis: UPV })); hold2('me', S.busy ? null : () => ({ R: V(PX() + 0.1, by + S.h, z - s * 0.02) })); return;
      }
      if (k === 'hevel') {
        const x = PX() + 0.95, a = mk(1); put('uman', x, base + ground(x), PZ(1) - 0.9, PX(), PZ(1)); put('me', x, base + ground(x), Math.min(S.he.z + 0.9, ZC + 3), S.he.x - 0.2, S.he.z - 0.4); hold2('uman', () => ({ R: V(a.x + 0.05, a.y, a.z) })); hold2('me', () => ({ R: S.he })); return;
      }
      if (k === 'peles' || k === 'agala') { const h = hiAt(), sd = sgn(h[2] - ZC); put('uman', bed.face + 0.8, base + ground(bed.face + 0.8), h[2] + sd * 0.75, h[0], h[2]); put('me', bed.face + 1.0, base + ground(bed.face + 1), ZC - sd * 1.75, bed.x, ZC); hold2('uman', null); hold2('me', null); if (k === 'peles') { C.act('uman', S.swg > 0 ? 'hammer' : 'idle'); C.act('me', 'idle'); } return; }
      // at the crane: the child stands where he sees the load and gives the word; the master waits at the stone's place, and his hands receive it
      const q = S.tgt || PL[0], e = sgn(q.z - ZC) || 1, gx = q.x + q.D / 2 + 1.0, gy = base + ground(gx), H = holding();
const zn = q.z - (S.cur ? S.cur.L : q.L) / 2; void e;   // (both stand at the stone's far end: between it and the eye there is nobody)
      put('uman', gx, gy, zn + 0.5, q.x, zn + 0.6); if (S.hands && H && (k === 'nosea' || k === 'otom')) { const f = S.p.x + S.cur.g.userData.d, y = S.p.y - 0.12, zz = S.p.z - S.cur.L / 2 + 0.55; hold2('uman', () => ({ R: V(f, y, zz - 0.3), L: V(f, y, zz + 0.3), palm: true })); } else hold2('uman', null);
      put('me', gx + 0.35, base + ground(gx + 0.35), zn - 0.9, S.p.x, S.p.z); hold2('me', null); C.act('me', k === 'galgal' || (k === 'nosea' && !S.hands) ? 'signal' : 'idle'); C.act('uman', 'idle');
    }
    const UPV = { x: 0, y: 1, z: 0 }, ground = (x) => { const n = st.steps.n | 0; let y = 0; for (let k = 1; k <= Math.max(n, 0); k++) { const s = stepOf(k); if (x <= s.face && x >= s.face - 1) y = Math.max(y, s.top); } return y; };
    const hold2 = (k, fn) => { if ((S['h_' + k] || null) === null && !fn) return; S['h_' + k] = fn; C.hold(k, fn); };
    /* ── the eye ── the driver's seat: it turns with the machine, so that every push goes the way it is seen */
    function camera() {
      let k = S.step; let e, a, f = 42, r = 5;
      if (k === 'otom') k = 'nosea'; if (k === 'galgal') { e = Mn.at(-13.5, 5.2, 6.5); a = Mn.at(0, 5.2, 1.2); f = 52; }
      else if (k === 'tzvat' || k === 'nosea' || k === 'shuv' || k === 'agala') {
        const q = S.tgt, nr = k === 'nosea' && q ? clamp(1 - (Math.hypot(S.p.x - q.x, S.p.z - q.z) - 1) / 4, 0, 1) : 0; S.nr = (S.nr || 0) + (nr - (S.nr || 0)) * 0.05; const n = S.nr, gy = k === 'nosea' && n > 0.02 ? q.y : base + 2.6, ly = Math.min(S.p.y, gy + 5.5);
        e = Mn.at(6 - n * 0.2, gy + 6 - n * 1.2, 2.8 + n * 1.2); a = Mn.at(0, (gy + ly) / 2 - n * 0.2, Mn.r - 0.2); f = 44 - n * 4;
        if (k === 'nosea') { const u = 1 - n; e.y += (Math.max(gy + 6, S.hy + 1.6) - e.y) * u; a.y += (S.hy - 0.9 - a.y) * u; }   // (while it is carried the eye goes with the stone)
      } else return;
      if (S.trk !== k) { S.trk = k; } if (Math.abs(X.camera.fov - f) > 0.05) { X.camera.fov += (f - X.camera.fov) * 0.08; X.camera.updateProjectionMatrix(); } X.track([e.x, e.y, e.z], [a.x, a.y, a.z], r, 0.9);
    }
    /* ── what the hands must do now (the guide, and the robot) ── L, R: [x, y] of the stick, −1…1 */
    function want() {
      const c = S.cur, q = S.tgt; if (!c) return null; if (S.step === 'tzvat') {
        const [a, r] = Mn.aim(c.g.position.x, c.g.position.z), da = a - Mn.a, dr = r - Mn.r; if (Math.hypot(S.p.x - c.g.position.x, S.p.z - c.g.position.z) > 1.2) { if (S.hy < topOf(c) + 0.3) return { L: [0, 0], R: [0, 0.6] }; return { L: [clamp(-da * 7, -0.8, 0.8) || 0, clamp(-dr * 1.4, -0.8, 0.8)], R: [0, 0] }; }
        if (S.hy > topOf(c) + 0.06) return { L: [0, 0], R: [0, -0.7] }; return { L: [0, 0], R: [-1, 0] };
      }
      if (S.step !== 'nosea') return null; if (S.down && S.soft) return { L: [0, 0], R: [1, 0] }; const [a, r] = Mn.aim(q.x, q.z), da = a - Mn.a, dr = r - Mn.r, far = Math.abs(da) > 0.06 || Math.abs(dr) > 0.4;
      if (S.p.x > 169 && S.hy < topOf0(c) + 1) return { L: [0, 0], R: [0, 0.8] };   // (first out of the cart)
      if (far && S.hy < Math.min(q.y + 2.2, base + 9.5) && Math.abs(da) > 0.09) return { L: [0, 0], R: [0, 0.8] }; if (far) return { L: [Math.abs(da) > 0.03 ? clamp(-da * 5, -1, 1) : 0, Math.abs(dr) > 0.2 ? clamp(-dr * 1.2, -0.9, 0.9) : 0], R: [0, 0] };
      return { L: [0, 0], R: [0, S.hy > q.y + 1.4 ? -0.75 : -0.4] };
    }
    function stickUi(g, s, v, w) {
      const b0 = base2(s), u0 = big(), b = { x: 0, y: 0 }, L = s === 'L'; g.save(); g.translate(b0.x, b0.y); g.scale(u0, u0); const kx = b.x + v[0] * 40, ky = b.y + v[1] * 40, gold = '#FFD36A', dim = 'rgba(255,246,224,.9)';
      A.disc(b.x, b.y, 60, 'rgba(30,20,10,.5)', 'rgba(255,235,190,.75)', 2.5); const T4 = L ? ['רחוק', 'קרוב', 'סיבוב', 'סיבוב'] : ['להוריד', 'להרים', 'לסגור', 'לפתוח'];
      const on = (i) => (w ? [w && w[1] < -0.05, w && w[1] > 0.05, w && w[0] < -0.05, w && w[0] > 0.05][i] : false);
      A.text(T4[0], b.x, b.y - 74, { px: 14, c: on(0) ? gold : dim }); A.text(T4[1], b.x, b.y + 74, { px: 14, c: on(1) ? gold : dim }); A.text(T4[2], b.x - 82, b.y, { px: 14, c: on(2) ? gold : dim }); A.text(T4[3], b.x + 82, b.y, { px: 14, c: on(3) ? gold : dim });
      for (const [i, dx, dy] of [[0, 0, -1], [1, 0, 1], [2, -1, 0], [3, 1, 0]]) { const o = on(i), p = o ? 4 * Math.abs(Math.sin(S.t * 5)) : 0, x = b.x + dx * (47 + p), y = b.y + dy * (47 + p); g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.fillStyle = o ? gold : 'rgba(255,246,224,.55)'; g.beginPath(); const r = o ? 10 : 6; g.moveTo(r, 0); g.lineTo(-r * 0.7, -r); g.lineTo(-r * 0.7, r); g.closePath(); g.fill(); g.restore(); }
      A.seg({ x: b.x, y: b.y }, { x: kx, y: ky }, '#5A4630', 12); A.disc(kx, ky, 25, '#C08A4C', '#FFF0C8', 3); A.disc(kx - 6, ky - 7, 7, 'rgba(255,255,255,.35)');
      if (w && (w[0] || w[1]) && S.t - S.took > 1.6) { const u = ez(Math.min(1, ((S.t % 1.5) / 1.5) * 1.3)), l = Math.hypot(w[0], w[1]) || 1; A.text('👆', b.x + (w[0] / l) * 40 * u, b.y + (w[1] / l) * 40 * u + 22, { px: 34, stroke: false }); }
      g.restore();
    }
    /** where to catch: a ring on the middle of the stone, and the plumb line of the tongs down to it */
    function catchUi(g) {
      const c = S.cur, o = c.g.position, t = A.scr(o.x, topOf(c), o.z), h = A.scr(S.p.x, S.hy + 0.1, S.p.z), f = A.scr(S.p.x, topOf(c), S.p.z), ok = Math.hypot(S.p.x - o.x, S.p.z - o.z) < 1.3, col = ok ? '#7CFF8A' : '#FFD36A', r = 17 + 3 * Math.sin(S.t * 5);
      if (S.hy > topOf(c) + 0.25) A.seg(h, f, ok ? 'rgba(124,255,138,.8)' : 'rgba(255,211,106,.8)', 3, [7, 7]); g.save(); g.lineWidth = 4; g.strokeStyle = col; g.beginPath(); g.ellipse(t.x, t.y, r * 1.3, r * 0.75, 0, 0, 7); g.stroke(); g.restore(); if (S.down) A.text('לסגור!', t.x, t.y - 46, { px: 20, c: '#7CFF8A' });
    }
    function walkUi(g) {
      if (S.busy) return; const y = A.H - 84; if (S.stopping) { const x = A.W / 2; A.disc(x, y, 52, 'rgba(30,20,10,.6)', '#FFD36A', 4); g.save(); g.lineWidth = 8; g.strokeStyle = '#7CFF8A'; g.beginPath(); g.arc(x, y, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(S.held / 0.7, 0, 1)); g.stroke(); g.restore(); A.text('עצור', x, y, { px: 22 }); return; }
      const nx = S.foot === 1 ? 2 : 1, d = S.t - S.lastT, ready = clamp(d / 0.45, 0, 1); for (const i of [1, 2]) { const x = i === 1 ? 104 : A.W - 104, on = i === nx; A.disc(x, y, on ? 46 + 6 * ready : 42, on ? `rgba(255,211,106,${0.25 + 0.5 * ready})` : 'rgba(30,20,10,.5)', on ? '#FFF6E0' : 'rgba(255,235,190,.5)', 3); sole(g, x, y, i === 1 ? -1 : 1, on ? '#FFF6E0' : 'rgba(255,246,224,.5)'); if (on && S.t - S.took > 1.4) A.hand(x, y); }
    }
    function sole(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, 1); g.fillStyle = c; g.beginPath(); g.ellipse(0, -9, 10, 14, 0.12, 0, 7); g.fill(); g.beginPath(); g.ellipse(-1, 15, 7.5, 9, 0, 0, 7); g.fill(); g.restore(); }
    function way(g, a, b) { const u = ez(Math.min(1, ((S.t % 1.6) / 1.6) * 1.25)); A.seg(a, b, 'rgba(255,226,122,.75)', 5, [10, 9]); A.text('👆', a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + 20, { px: 34, stroke: false }); }
    /** (the robots: straight to a moment of the work) */
    S.jump = (k, i = 0) => { for (let j = 0; j < i; j++) { const q = PL[j], g = S.st4[j].g; g.position.set(q.x, q.y - 0.25, q.z); g.rotation.y = Math.PI / 2; S.st4[j].laid = true; } S.i = i; S.am.visible = S.kv.visible = S.pl.visible = S.gz.visible = false; S.cur = S.st4[i]; S.tgt = PL[i]; toCart(); S.hy = base + CARRY; if (k !== 'tzvat') { S.cur.on = true; Mn.open = 0; const [a, r] = Mn.aim(S.cur.g.position.x, S.cur.g.position.z); Mn.a = a; Mn.r = r; S.hy = k === 'galgal' ? topOf(S.cur) : base + CARRY; S.p.set(...pt()); } go(k); };
    return act3d(m, X, def);
  },
};
