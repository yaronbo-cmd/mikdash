/* ── build 159 ── h159/m-lishkot3.js — the three chambers of rank 3 (layer 2; spec §6.1; wave 3 brainstorm 01 §ט + round 2 §6–7 +
 * round 3 §1; tools 9.0–9.3). Pure. One loop each (PlateUp!): a REQUEST → work in the hands → a DELIVERY that changes the next shift.
 * ── לשכת החותמות, "הכלי הוא הממשק" (Happy Glass + Papers, Please; Shekalim 5:3–4 [ב]: four seals עגל / זכר / גדי / חוטא; "אם
 *    מותירות — מותירות להקדש, ואם חסרות — היה יוחנן משלם מביתו"; the measures by Rambam Maaseh haKorbanot 2:4 [ב]: a bull 3 esronim,
 *    6 log oil, 6 log wine; a ram 2, 4, 4; a sheep 1, 3, 3; "חוטא" = the metzora's three animals = three sheep portions). On the seal
 *    three light silhouettes of the measuring vessels at the right height fall on the real vessels as light lines; fill each to its line
 *    by tilting. No arithmetic. "חוטא" only at level C (three rows). EVENING, THE CONTROL TABLE: the seals given vs the coins in the box;
 *    join each seal to its coin; the one left without a pair is the anomaly: a surplus coin → the hekdesh box; a seal with no coin →
 *    Yochanan's purse to the box. DELIVERY: the next card starts with the nesachim in place (link.nesachim).
 * ── המלביש (Unpacking + dress-up; Yoma 23b / Rambam Klei haMikdash 8:4 [ב] the garments by measure, "לפי מדתו"; the order Lev 16:4 /
 *    Rambam 10:1 [ב] michnasayim first; Sukkah 5:3 [ב] "מבלאי מכנסי כהנים ומהמייניהן מהן היו מפקיעין") a kohen comes in a torn
 *    garment; pick the SIZE for each (ketonet by height, avnet by girth: too big drags, too small does not reach) and dress IN ORDER:
 *    michnasayim, ketonet, avnet, migba'at. The worn one goes to the wick basket. DELIVERY: the kohen back at his station (link.begged).
 * ── בית אבטינס (Potion Craft + Cooking Mama; Kritot 6b [ב] "הדק היטב, היטב הדק, מפני שהקול יפה לבשמים") one grind of ~25 s; three
 *    materials behave differently under the pestle (an illustration): RESIN sticks to the sides (scrape: drag), BARK breaks to shards
 *    (pound: tap), CRYSTALS run to the rim (gather: circle). The memune's call is call-and-answer: answering in his beat = a DOUBLE pound.
 *    No penalty for not answering. The grind shows and sounds: coarse and creaking → a quiet powder rising as a small cloud. DELIVERY:
 *    the powder fills the chamber's stock jar, seen growing visit by visit (for station 20, rank 5). */
const grade = (k) => (k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok');
function base(o, extra) {
  const M = { lv: o.lv | 0 || 1, n: o.n | 0, events: [], pts: 0, done: false, ...extra };
  M.emit = (e) => { M.events.push(e); return e; };
  M.add = (k, why) => { if (o.scoreless) return; M.pts += k; M.emit({ k: 'score', grade: grade(k), n: k, why }); };
  M.result = () => { const share = M.max ? M.pts / M.max : 1; return { stars: share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { q: share, ...(M.out ? M.out() : {}) } }; };
  return M;
}

/* ───────── לשכת החותמות ───────── */
export const SEALS = Object.freeze({
  egel: { name: 'עגל', of: 'בקר', solet: 3, shemen: 6, yayin: 6, rows: 1 },
  zachar: { name: 'זכר', of: 'איל', solet: 2, shemen: 4, yayin: 4, rows: 1 },
  gdi: { name: 'גדי', of: 'צאן', solet: 1, shemen: 3, yayin: 3, rows: 1 },
  chote: { name: 'חוטא', of: 'מצורע', solet: 1, shemen: 3, yayin: 3, rows: 3 },
});
export const CH = Object.freeze({ GOLD: 0.12, GOOD: 0.35, OVER: 0.6, RATE: 2.4, VESSELS: ['solet', 'shemen', 'yayin'] });
/** the visit's seals and the evening's anomaly ('surplus' coin or 'short' = a seal with no coin) */
export function sealsFor(lv, n) {
  const P = [['zachar', 'gdi'], ['egel', 'gdi', 'zachar'], ['gdi', 'egel', 'chote']];
  const s = P[lv - 1].map((_, i, a) => a[(i + n) % a.length]);
  return { seals: s, odd: n % 2 ? 'short' : 'surplus' };
}
export function makeChotamot(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, S = sealsFor(lv, n);
  const portions = [];
  S.seals.forEach((s, si) => { for (let r = 0; r < SEALS[s].rows; r++) portions.push({ si, seal: s, r, fill: { solet: 0, shemen: 0, yayin: 0 }, graded: {} }); });
  const M = base(o, { phase: 'pour', seals: S.seals, odd: S.odd, portions, pi: 0, spills: 0, links: {}, oddDone: false });
  M.max = o.scoreless ? 0 : 40 * (portions.length + 1);
  M.portion = () => M.portions[M.pi] || null;
  M.target = (v) => { const p = M.portion(); return p ? SEALS[p.seal][v] : 0; };
  /** tilt the vessel v (a 0..1) for dt seconds: amount flows in units of its measure (esronim / log) */
  M.pour = (v, a, dt) => {
    const p = M.portion(); if (M.phase !== 'pour' || !p || p.graded[v]) return null;
    p.fill[v] += Math.max(0, a) * CH.RATE * dt * (v === 'solet' ? 0.5 : 1);
    if (p.fill[v] > M.target(v) + CH.OVER && !p.spilt) { p.spilt = true; M.spills++; M.emit({ k: 'spill', v }); }
    return p.fill[v];
  };
  /** the hand lifts: grade the vessel against its light line */
  M.stop = (v) => {
    const p = M.portion(); if (M.phase !== 'pour' || !p || p.graded[v] || p.fill[v] <= 0) return null;
    if (p.fill[v] < M.target(v) * (1 - CH.GOLD)) return 'more';   // (27.12, the testers: a measure half empty was locked and given; one adds until the line)
    const d = Math.abs(p.fill[v] - M.target(v)) / Math.max(1, M.target(v));
    p.graded[v] = d <= CH.GOLD ? 40 : d <= CH.GOOD ? 20 : 10; M.emit({ k: 'line', v, d, g: p.graded[v] });
    if (CH.VESSELS.every((x) => p.graded[x])) {
      M.add(Math.min(...CH.VESSELS.map((x) => p.graded[x])), 'portion'); M.emit({ k: 'portion', i: M.pi, seal: p.seal });
      M.pi++;
      if (M.pi >= M.portions.length) { M.phase = 'table'; M.emit({ k: 'evening' }); }
    }
    return p.graded[v];
  };
  /** the control table: coins = the seals' worth + the odd one */
  M.table = () => {
    const seals = M.seals.map((s, i) => ({ id: 's' + i, seal: s }));
    const coins = M.seals.map((s, i) => ({ id: 'c' + i, seal: s }));
    if (M.odd === 'surplus') coins.push({ id: 'cx', seal: null }); else coins.pop();
    return { seals, coins };
  };
  M.link = (sid, cid) => {
    if (M.phase !== 'table') return null;
    const T = M.table(), s = T.seals.find((x) => x.id === sid), c = T.coins.find((x) => x.id === cid);
    if (!s || !c || M.links[sid] || Object.values(M.links).includes(cid)) return null;
    if (c.seal !== s.seal) { M.tableSlip = true; M.emit({ k: 'notPair', sid, cid }); return 'wrong'; }
    M.links[sid] = cid; M.emit({ k: 'pair', sid, cid }); return 'ok';
  };
  /** the leftover: 'hekdesh' (a coin too many) or 'yochanan' (his purse pays the missing coin) */
  M.settle = (to) => {
    if (M.phase !== 'table') return null;
    const T = M.table(), pairs = Object.keys(M.links).length, need = Math.min(T.seals.length, T.coins.length);
    if (pairs < need) { M.emit({ k: 'notYet' }); return 'notYet'; }
    const right = (M.odd === 'surplus') === (to === 'hekdesh');
    if (!right) { M.tableSlip = true; M.emit({ k: 'wrongSettle', to }); return 'wrong'; }
    M.oddDone = true; M.add(M.tableSlip ? 20 : 40, 'table'); M.emit({ k: 'settled', to });
    M.phase = 'done'; M.done = true; M.emit({ k: 'done' }); return 'done';
  };
  M.out = () => ({ nesachim: M.seals.slice() });
  return M;
}

/* ───────── המלביש ───────── */
export const GARB = Object.freeze(['michnasayim', 'ketonet', 'avnet', 'migbaat']);
export const GARB_NAME = Object.freeze({ michnasayim: 'מכנסיים', ketonet: 'כתונת', avnet: 'אבנט', migbaat: 'מגבעת' });
export const SIZES = Object.freeze(['S', 'M', 'L']);
/** the kohanim who come in: height h and girth g, 0..2 (S M L); which garment is torn */
export function kohanimFor(lv, n) {
  const count = lv, out = [];
  for (let i = 0; i < count; i++) out.push({ id: 'k' + i, h: (n + i * 2) % 3, g: (n * 2 + i + (lv === 3 ? 1 : 0)) % 3, torn: GARB[(n + i) % 4] });
  return out;
}
/** the size a garment needs: ketonet and michnasayim by height, avnet by girth, migba'at one size */
export const needOf = (k, item) => (item === 'avnet' ? k.g : item === 'migbaat' ? 1 : k.h);
export function makeMalbish(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const M = base(o, { phase: 'dress', kohanim: kohanimFor(lv, n).map((k) => ({ ...k, on: [], slips: 0, worn: false })), ki: 0 });
  M.max = o.scoreless ? 0 : 40 * (M.kohanim.length + 1);
  M.cur = () => M.kohanim[M.ki] || null;
  /** dress the current kohen in item at size s (0..2) */
  M.dress = (item, s) => {
    const k = M.cur(); if (M.phase !== 'dress' || !k) return null;
    const want = GARB[k.on.length];
    if (item !== want) { k.slips++; M.emit({ k: 'order', item, want }); return 'order'; }
    const need = needOf(k, item);
    if (s !== need) { k.slips++; M.emit({ k: s > need ? 'tooBig' : 'tooSmall', item, s, need }); return s > need ? 'big' : 'small'; }
    k.on.push(item); M.emit({ k: 'on', item, s });
    if (k.on.length === 4) {
      M.add(k.slips === 0 ? 40 : k.slips === 1 ? 20 : 10, 'dressed'); M.emit({ k: 'ready', id: k.id });
      M.ki++; if (M.ki >= M.kohanim.length) { M.phase = 'wicks'; M.emit({ k: 'wicks' }); }
    }
    return 'ok';
  };
  /** the worn garment of kohen i to the wick basket ('wicks') — not to the bin */
  M.worn = (i, to) => {
    if (M.phase !== 'wicks') return null;
    const k = M.kohanim[i]; if (!k || k.worn) return null;
    if (to !== 'wicks') { M.wickSlip = true; M.emit({ k: 'notThis', to }); return 'wrong'; }
    k.worn = true; M.emit({ k: 'wick', i });
    if (M.kohanim.every((x) => x.worn)) { M.add(M.wickSlip ? 20 : 40, 'wicks'); M.phase = 'done'; M.done = true; M.emit({ k: 'done' }); }
    return 'ok';
  };
  M.out = () => ({ begged: M.kohanim.length });
  return M;
}

/* ───────── בית אבטינס ───────── */
export const SAM = Object.freeze({ resin: { name: 'שרף', move: 'scrape' }, bark: { name: 'קליפה', move: 'pound' }, crystal: { name: 'גביש', move: 'circle' } });
export const AV = Object.freeze({ T: 25, SEG: { 1: 6.2, 2: 4.2, 3: 3.1 }, STROKES: 5 });
/** which material is on top in the mortar along the grind (fixed by level and visit) */
export function grindFor(lv, n) {
  const pool = lv === 1 ? ['bark', 'resin'] : ['resin', 'bark', 'crystal'];
  const seg = AV.SEG[lv] || 4.2, count = Math.ceil(AV.T / seg), seq = [];
  for (let i = 0; i < count; i++) seq.push(pool[(i * (lv === 3 ? 2 : 1) + n) % pool.length]);
  return { seg, seq, pool };
}
/** (27.12, the four testers: the grinding ended by the clock, also with no hand on it) NO CLOCK: each material comes to the top for a turn,
 * and the turn passes only when its own strokes were made. The end = all of it is fine. */
export function makeAvtinas(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, G = grindFor(lv, n), zero = () => Object.fromEntries(G.pool.map((m) => [m, 0]));
  const turns = Object.fromEntries(G.pool.map((m) => [m, G.seq.filter((x) => x === m).length]));
  const M = base(o, { phase: 'grind', t: 0, seq: G.seq, pool: G.pool, fine: zero(), slips: zero(), ti: 0, work: 0, echoes: 0, calls: 0, lastCall: -9, answered: true });
  M.max = o.scoreless ? 0 : 40 * G.pool.length;
  M.top = () => M.seq[Math.min(M.seq.length - 1, M.ti)];
  /** the call is for pounding only (one word at a time) */
  const call = () => { if (SAM[M.top()].move !== 'pound') { M.answered = true; return; } M.lastCall = M.t; M.calls++; M.answered = false; M.emit({ k: 'call', t: M.t }); };
  M.tick = (dt) => { if (M.phase !== 'grind') return null; if (!M.t) call(); M.t += dt; return M.top(); };
  /** how much of the whole work is done, 0..1 */
  M.share = () => (M.done ? 1 : (M.ti + Math.min(1, M.work)) / M.seq.length);
  /** a stroke of the pestle: move = scrape | pound | circle, w = how much (1 per stroke) */
  M.stroke = (move, w = 1) => {
    if (M.phase !== 'grind') return null;
    const m = M.top(), right = SAM[m].move === move;
    let k = right ? w : 0;
    if (move === 'pound' && right && !M.answered) { M.answered = true; M.lastCall = M.t; M.echoes++; k *= 2; M.emit({ k: 'echo' }); }
    if (!right) { M.slips[m]++; M.emit({ k: 'slide', m, move }); return M.fine[m]; }
    const was = Math.min(1, M.work); M.work += k / AV.STROKES; M.fine[m] = Math.min(1, M.fine[m] + (Math.min(1, M.work) - was) / turns[m]);
    if (M.work >= 0.999) { M.work = 0; M.ti++; if (M.ti >= M.seq.length) return finish(); M.emit({ k: 'turn', m: M.top() }); call(); }
    return M.fine[m];
  };
  function finish() {
    M.phase = 'done'; M.done = true;
    for (const m of M.pool) { const e = M.slips[m]; M.fine[m] = 1; M.add(e <= 2 ? 40 : e <= 5 ? 20 : 10, m); }
    M.emit({ k: 'powder', amount: M.amount() }); M.emit({ k: 'done' }); return 'done';
  }
  M.amount = () => +(M.pool.reduce((s, m) => s + Math.min(1, M.fine[m]), 0) / M.pool.length).toFixed(2);
  M.out = () => ({ ketoret: M.amount() });
  return M;
}
