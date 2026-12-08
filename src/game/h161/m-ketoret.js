/* ── build 161 ── h161/m-ketoret.js — stations 19 "צבירת הגחלים" and 20 "הקטרת הקטורת" (spec §3.19–3.20; wave 5 nusach 1 §ב–ג +
 * nusach 2 §7; tools 19: 9.2/9.3, 20: 9.5/9.5 — the peak). Pure.
 * ── 19: Tamid 6:2 ✓ ("מי שזכה במחתה צבר את הגחלים על גבי המזבח, ורדדן בשולי המחתה, והשתחוה ויצא"). THREE MOVES, no more: the POUR
 *    (the heap falls where the child puts it; what spilled at station 17 is missing here), the BREAK (a lump: a tap with the pan's rim →
 *    three small, a spark; C: two taps), the SPREAD (the rim pushes coal toward the stroke's way: a high cell gives to a low one). THE
 *    COLOUR IS THE INTERFACE: thick = dark, thin = flicker, even = one orange that BREATHES in one beat. B: the ZER (the gold rim round
 *    the top): a stroke that pushes off the edge leaves soot on it. C: the hot coals into the middle band, where the stream of 20 walks [מח].
 *    The child BOWS when he judges it even (both thumbs down): graded then. The bed is kept for station 20.
 * ── 20: Tamid 6:3 ✓ ("נתפזר ממנו לתוכו, נותנו לו בחפניו. ומלמדין אותו: הוי זהיר שמא תתחיל לפניך, שלא תכוה. התחיל מצבר ויוצא. לא היה
 *    המקטיר מקטיר עד שהממונה אומר לו הקטר... פרשו העם, והקטיר"). The priests withdraw (seen); "הקטר". B: from the spoon into the HANDS
 *    first — the thumbs' gap is the gap between the hands; a wide gap lets it through into the bazach, "נותנו לו בחפניו" (score less).
 *    THE POUR: RIGHT tilts (the stream's rate), LEFT draws the hands back from the far side to the body ("מצבר ויוצא"); starting near =
 *    the heat (the screen's rim reddens, he flinches). THE SMOKE IS THE MEASURE: a steady stream on an even bed = the threads join ONE
 *    straight column; a jumping stream = it splits. C: on a cold spot of the bed (from 19) no smoke rises. */
import { base, by, clamp } from './m-common.js';
export const KT = Object.freeze({ N: 6, LUMP: 3, EVEN_GOLD: 0.14, EVEN_OK: 0.28, HOT: 0.7, GAP: 0.35, NEAR: 0.55, JIT_GOLD: 0.07, JIT_OK: 0.15 });
const cells = (N) => Array.from({ length: N * N }, (_, i) => i);
/** the coals' amount: what came from station 17 (q 0..1), the lumps and the hot coals by level and visit */
export function makeTzvira(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, N = KT.N, q = o.q == null ? 1 : clamp(o.q, 0.6, 1);
  const total = (lv === 1 ? 0.55 : 1) * N * N * 0.6 * q;
  const M = base(o, { phase: 'pour', h: Array(N * N).fill(0), heat: Array(N * N).fill(0), lumps: [], zer: 0, strokes: 0, heap: null, N });
  M.max = o.scoreless ? 0 : 40 + (lv >= 2 ? 40 : 0) + (lv === 3 ? 40 : 0);
  /** the heap falls at cell (x, y) */
  M.pourAt = (x, y) => {
    if (M.phase !== 'pour') return null;
    x = clamp(x | 0, 0, N - 1); y = clamp(y | 0, 0, N - 1); M.heap = { x, y };
    for (const i of cells(N)) { const cx = i % N, cy = Math.floor(i / N), d = Math.hypot(cx - x, cy - y); const w = Math.max(0, 1.8 - d); M.h[i] = w; }
    const s = M.h.reduce((a, b) => a + b, 0); for (const i of cells(N)) { M.h[i] = (M.h[i] / s) * total; M.heat[i] = lv === 3 ? ((i * 5 + n) % 3 === 0 ? 1 : 0.35) : 1; }
    const L = lv === 1 ? 1 : 2 + (n % 2); for (let k = 0; k < L; k++) { const dx = [1, -1, 0, 1][k] | 0, dy = [0, 1, -1, 1][k] | 0; M.lumps.push({ x: clamp(x + dx, 0, N - 1), y: clamp(y + dy, 0, N - 1), hp: lv === 3 ? 2 : 1 }); }
    M.phase = 'spread'; M.emit({ k: 'heap', x, y });
    return 'ok';
  };
  M.lumpAt = (x, y) => M.lumps.findIndex((l) => l.hp > 0 && l.x === x && l.y === y);
  M.tapLump = (j) => { const l = M.lumps[j]; if (!l || l.hp <= 0) return null; l.hp--; M.emit({ k: l.hp ? 'crack' : 'break', x: l.x, y: l.y }); return l.hp ? 'crack' : 'break'; };
  /** a stroke of the pan's rim from cell (x, y) one step in (dx, dy): coal moves from high to low; off the top = the zer is touched */
  M.rake = (x, y, dx, dy) => {
    if (M.phase !== 'spread') return null;
    const a = y * N + x, tx = x + dx, ty = y + dy;
    if (M.lumpAt(x, y) >= 0) { M.emit({ k: 'bump', x, y }); return 'lump'; }
    if (tx < 0 || ty < 0 || tx >= N || ty >= N) { if (lv >= 2 && M.h[a] > 0.05) { M.zer++; M.emit({ k: 'zer', x, y }); } return 'edge'; }
    const b = ty * N + tx, d = (M.h[a] - M.h[b]) * 0.5; if (d <= 0.001) return 'flat';
    M.heat[b] = (M.heat[b] * M.h[b] + M.heat[a] * d) / (M.h[b] + d || 1); M.h[a] -= d; M.h[b] += d; M.strokes++;
    return 'moved';
  };
  M.mean = () => M.h.reduce((s, v) => s + v, 0) / (N * N);
  M.dev = () => { const m = M.mean() || 1; return Math.max(...M.h.map((v) => Math.abs(v - m))) / m; };
  /** the middle band (the two middle rows): where the stream of station 20 walks, far → near */
  M.band = () => [N / 2 - 1, N / 2].flatMap((y) => Array.from({ length: N }, (_, x) => y * N + x));
  /** the hot share in the middle band (C) */
  M.hotMid = () => { const b = M.band(); return b.reduce((s, i) => s + M.heat[i], 0) / b.length; };
  M.breath = () => clamp(1 - M.dev() / 0.6, 0, 1);   // (1 = the whole bed breathes in one beat)
  M.bow = () => {
    if (M.phase !== 'spread') return null;
    const lumps = M.lumps.filter((l) => l.hp > 0).length, d = M.dev() + lumps * 0.2;
    M.add(d <= KT.EVEN_GOLD ? 40 : d <= KT.EVEN_OK ? 20 : 10, 'even');
    if (lv >= 2) M.add(by(M.zer, 2), 'zer');
    if (lv === 3) { const h = M.hotMid(); M.add(h >= KT.HOT ? 40 : h >= 0.5 ? 20 : 10, 'hot'); }
    M.emit({ k: 'bow' }); return M.finish();
  };
  /** the bed for station 20: how even, and the heat along the line the stream walks (far → near, the middle row) */
  M.out = () => ({ bed: { dev: +M.dev().toFixed(3), line: Array.from({ length: N }, (_, x) => +((M.heat[(N / 2) * N + x] + M.heat[(N / 2 - 1) * N + x]) / 2).toFixed(2)) } });
  return M;
}
export function makeHaktara(o = {}) {
  const lv = o.lv | 0 || 1, bed = o.bed || { dev: 0.1, line: [1, 1, 1, 1, 1, 1] };
  const M = base(o, { phase: lv >= 2 ? 'spoon' : 'withdraw', inHands: lv >= 2 ? 0 : 1, spilt: 0, pos: 1, left: 1, rates: [], jit: 0, burns: 0, early: 0, threads: [], back: false, cold: 0, warm: 0, said: false });
  M.max = o.scoreless ? 0 : 80 + (lv >= 2 ? 40 : 0);
  /** B–C: the spoon over the hands; `gap` 0..1 between the thumbs, `tilt` 0..1 */
  M.spoon = (tilt, gap, dt) => {
    if (M.phase !== 'spoon') return null;
    const f = clamp(tilt, 0, 1) * dt * 0.9; if (f <= 0) return 'hold';
    const lost = gap > KT.GAP ? f * clamp((gap - KT.GAP) * 2, 0, 1) : 0;
    M.spilt += lost; M.inHands += f - lost;
    if (lost > 0.002 && !M.saidSpill) { M.saidSpill = true; M.emit({ k: 'scatter' }); }
    if (M.inHands + M.spilt >= 1) { M.inHands = 1; M.add(M.spilt < 0.03 ? 40 : M.spilt < 0.12 ? 20 : 10, 'hands'); M.phase = 'withdraw'; M.emit({ k: 'hands', spilt: M.spilt }); }
    return lost > 0 ? 'scatter' : 'in';
  };
  /** the priests withdraw; then the memune says "הקטר" — a pour before it is stopped (spec: "לא היה המקטיר מקטיר עד שהממונה אומר לו") */
  M.withdrawn = () => { if (M.phase !== 'withdraw') return null; M.phase = 'wait'; M.emit({ k: 'alone' }); return 'ok'; };
  M.haktar = () => { if (M.phase !== 'wait') return null; M.phase = 'pour'; M.said = true; M.emit({ k: 'haktar' }); return 'ok'; };
  /** the hands' place over the bed: 1 = the far side, 0 = at the body */
  M.setPos = (p) => { if (M.phase !== 'pour') return; p = clamp(p, 0, 1); if (p > M.pos + 0.04 && M.left < 1) { M.back = true; } M.pos = Math.min(M.pos, p); };
  /** the stream: `tilt` 0..1 this frame */
  M.pour = (tilt, dt) => {
    if (M.phase === 'wait' || M.phase === 'withdraw') { if (tilt > 0.2) { M.early++; M.emit({ k: 'notYet' }); } return 'wait'; }
    if (M.phase !== 'pour') return null;
    const r = clamp(tilt, 0, 1);
    if (r < 0.05) { return 'hold'; }
    if (M.left >= 0.999 && M.pos < KT.NEAR) { M.burns++; M.emit({ k: 'burn' }); M.pos = 1; return 'burn'; }   // (he began near himself: back to the far side)
    M.rates.push(r); if (M.rates.length > 1) M.jit += Math.abs(r - M.rates[M.rates.length - 2]);
    const use = r * dt * 0.28; M.left = Math.max(0, M.left - use);
    const cell = clamp(Math.round(M.pos * (bed.line.length - 1)), 0, bed.line.length - 1), hot = lv === 3 ? bed.line[cell] : 1;
    if (hot < 0.5) M.cold += use; else M.warm += use;
    M.threads.push({ p: M.pos, r, hot: hot >= 0.5 });
    if (M.left <= 0 || (M.pos <= 0.05 && M.left < 0.15)) return M.end();
    return hot >= 0.5 ? 'smoke' : 'cold';
  };
  M.jitter = () => (M.rates.length > 1 ? M.jit / (M.rates.length - 1) : 0);
  /** the column: steady stream + even bed (+ C hot) = straight */
  M.straight = () => { const j = M.jitter() + (bed.dev > 0.28 ? 0.05 : 0) + (M.back ? 0.04 : 0); return j; };
  M.end = () => {
    const s = M.straight(), coldShare = M.cold / Math.max(0.01, M.cold + M.warm);
    M.add(s <= KT.JIT_GOLD && coldShare < 0.2 ? 40 : s <= KT.JIT_OK && coldShare < 0.4 ? 20 : 10, 'column');
    M.add(by(M.burns + M.early, 1), 'order');
    M.column = s <= KT.JIT_GOLD && coldShare < 0.2; M.emit({ k: 'column', straight: M.column });
    return M.finish();
  };
  M.out = () => ({ column: !!M.column });
  return M;
}
