/* ── build 162 ── h162/m-chag.js — the festivals' four (wave 6 nusach 1 §י–יג + nusach 2 §יא, §יג + the small fixes; tools י 9.3/9.5,
 * יא 9.2/9.3, יב 9.4/9.5, יג 9.1/9.1). Pure, no randomness, no clock.
 * ── י פסח: שלוש כתות (Pesachim 5:5–10 ✓): "שורה שכולה כסף כסף ושורה שכולה זהב זהב, לא היו מעורבין; ולא היו לבזיכין שוליים, שמא
 *    יניחום ויקרש הדם... מקבל את המלא ומחזיר את הריקן; כהן הקרוב אצל המזבח זורקו זריקה אחת כנגד היסוד". The child is a kohen in the
 *    row. THE MISHNA'S RULE IS THE GAME'S RULE: take the full first, then give back the empty. A bazich has no base: it cannot be put
 *    down. NOT a fast tapping game: the kohen beside waits (no clock); in the beat, the HALLEL fills (more voices). Three kitot = three
 *    skills: one row, silver · two rows, silver in one hand and gold in the other, never mixed · the third (short): the child is the
 *    one nearest the altar [מח], one throw toward the yesod per bazich. C: the courtyard's gate between kitot, and the blasts.
 * ── יא העומר (Menachot 10:3–4 ✓; 6:7 ✓; 10:1): "בא השמש? הן!" — call and answer, three times each; the child calls, the crowd roars
 *    (a call over the crowd's answer = a clash, the crowd stumbles). After "קצור!" three swings of the sickle. B: roasting in a
 *    perforated tube (THE COLOUR IS THE INTERFACE: gold, not black) and grinding. C: the 13 SIEVES look different (each mesh finer, the
 *    flour from golden grains to grey to white powder falling slowly like smoke); three motions by what is SEEN — lumps = tap the rim,
 *    flour stuck at the edge = turn, flowing = shake; then the tenufah.
 * ── יב סוכות: שני הספלים (Sukkah 4:9 ✓): part 1, the golden flask from the Shiloach to the water gate (left walks, right balances; what
 *    spills is missing later), the blasts at the gate. Part 2, the heart: a thumb per vessel; wine is thick and leaves by the wide hole,
 *    water by the thin one ("כדי שיהו שניהם כלין בבת אחת"). THE CUPS ARE THE INTERFACE: the height in each cup, and each stream's
 *    thickness and pace. Too fast = the cup runs over. Goal: both streams END AT THE SAME MOMENT. "הגבה ידך": hands low = the crowd
 *    murmurs, etrogim rise; at C one flies (laughter — a humorous feedback, not a penalty). High hands = harder to aim (the pour lags).
 * ── יג חנוכה: הפך (Shabbat 21b ✓; I Maccabees 4 ✓; Middot 1:6 ✓; Menachot 28b ✓). ONE sequence: 1. the SEARCH (Hidden Folks) — the oil
 *    chamber overturned; lift jugs, check the seal with the lens; clues IN THE MATERIAL (untouched dust, whole wax), never a pixel hunt;
 *    one jug sealed by a kohen gadol. 2. THE MENORAH of seven iron spits, plated with wood (Menachot 28b; no daily upgrade): pour from the
 *    small jug into seven lamps and light. 3. THE ALTAR: carry the defiled altar stones to the NE chamber of the Beit Hamoked ("בה גנזו
 *    בני חשמונאי את אבני המזבח", Middot 1:6), then choose WHOLE stones by touch — a finger over the stone, a flaw felt as a buzz (like
 *    the knife's check); a flawed stone stays aside. One course a shift; the altar grows by shifts PLAYED in Chanukah, not by days. */
import { base, clamp } from '../h160/m-common.js';

/* ───────── י שלוש כתות ───────── */
export function katOf(lv, i) {
  if (i === 0) return { k: 'kat1', rows: 1, n: 5, colors: ['silver', 'silver', 'silver', 'silver', 'silver'] };
  if (i === 1) return { k: 'kat2', rows: 2, n: 6, colors: ['silver', 'gold', 'gold', 'silver', 'gold', 'silver'] };
  return { k: 'kat3', rows: 0, n: 4, colors: ['gold', 'silver', 'gold', 'silver'] };
}
export const KT = Object.freeze({ BEAT_LO: 0.5, BEAT_HI: 2.2, AIM: 0.22 });
export function makeKitot(o = {}) {
  const lv = o.lv | 0 || 1, nk = lv;
  const M = base(o, { phase: 'row', ki: 0, kat: katOf(lv, 0), bi: 0, full: null, empty: false, offered: true, errs: 0, mixes: 0, beats: [], voices: 1, misses: 0, gateShut: false });
  M.max = o.scoreless ? 0 : nk * 40 + (lv === 3 ? 40 : 0);
  M.color = () => M.kat.colors[M.bi];
  M.hallel = (t) => { M.beats.push(t); const n = M.beats.length; if (n >= 2) { const d = M.beats[n - 1] - M.beats[n - 2]; if (d >= KT.BEAT_LO && d <= KT.BEAT_HI) { M.voices = Math.min(12, M.voices + 1); M.emit({ k: 'voices', n: M.voices }); } } };
  /** take the full bazich offered from the right (the right thumb) — only with the right hand free */
  M.take = (t = 0) => {
    if (M.phase !== 'row' || !M.offered || M.full) return null;
    M.full = M.color(); M.offered = false; M.emit({ k: 'took', color: M.full }); M.hallel(t); return 'full';
  };
  /** give back the empty to the right (the left thumb): only AFTER taking the next full ("מקבל את המלא ומחזיר את הריקן") */
  M.giveBack = () => {
    if (M.phase !== 'row' || !M.empty) return null;
    if (M.offered && !M.full) { M.errs++; M.emit({ k: 'fullFirst' }); return 'fullFirst'; }   // (the kohen beside stands with a full one: first take it)
    M.empty = false; M.emit({ k: 'returned' }); return 'ok';
  };
  /** pass the full one on to the left, toward the altar (row: 'silver' | 'gold' at kat 2; nothing at kat 1) */
  M.pass = (row) => {
    if (M.phase !== 'row' || !M.full) return null;
    if (M.kat.rows === 2 && row !== M.full) { M.mixes++; M.emit({ k: 'mix', want: M.full }); return 'mix'; }   // (silver and gold are never mixed)
    M.emit({ k: 'passed', color: M.full }); M.full = null; M.empty = true; M.bi++;
    if (M.bi >= M.kat.n) { M.empty = false; return M.endKat(); }
    M.offered = true; return 'ok';
  };
  /** kat 3: the child is the nearest to the altar — one throw toward the yesod per bazich (aim −1..1, 0 = the yesod) */
  M.throwAt = (aim, t = 0) => {
    if (M.phase !== 'throw') return null;
    if (Math.abs(aim) > KT.AIM) { M.misses++; M.emit({ k: 'miss' }); return 'miss'; }   // (the kohen waits; throw again)
    M.emit({ k: 'zerika', n: M.bi + 1 }); M.hallel(t); M.bi++;
    if (M.bi >= M.kat.n) return M.endKat();
    return 'ok';
  };
  M.endKat = () => {
    const e = M.phase === 'throw' ? M.misses : M.errs + M.mixes;
    M.add(e === 0 ? 40 : e <= 1 ? 20 : 10, M.kat.k); M.emit({ k: 'katDone', ki: M.ki });
    M.ki++; if (M.ki >= nk) { M.emit({ k: 'hallelFull', voices: M.voices }); return M.finish(); }
    if (lv === 3) { M.phase = 'gate'; M.gateShut = false; M.emit({ k: 'gate' }); return 'gate'; }
    return M.startKat();
  };
  M.startKat = () => { M.kat = katOf(lv, M.ki); M.bi = 0; M.full = null; M.empty = false; M.offered = true; M.errs = 0; M.mixes = 0; M.misses = 0; M.phase = M.kat.rows ? 'row' : 'throw'; M.emit({ k: 'kat', ki: M.ki }); return 'kat'; };
  /** C: between kitot the child opens the gate (the first goes out, the next comes in), shuts it, and the three blasts */
  M.gate = () => { if (M.phase !== 'gate') return null; if (!M.gateShut) { M.gateShut = true; M.emit({ k: 'shut' }); return 'shut'; } M.add(M.ki === 1 ? 40 : 0, 'gate'); M.emit({ k: 'tekiot' }); return M.startKat(); };
  M.out = () => ({ voices: M.voices });
  return M;
}

/* ───────── יא העומר ───────── */
export const CALLS = Object.freeze(['בא השמש?', 'מגל זו?', 'קופה זו?', 'אקצור?']);
export const OM = Object.freeze({ ANSWER: 0.9, GOLD0: 0.55, GOLD1: 0.8, BURN: 1, ROAST: 0.12, GRIND: 3, SIEVES: 13 });
/** the state of sieve i (what is SEEN on it): lumps → tap the rim · stuck at the edge → turn · flowing → shake (fixed, by the mesh) */
export const sieveState = (i) => ['lumps', 'flow', 'edge', 'flow', 'lumps', 'edge', 'flow', 'edge', 'lumps', 'flow', 'edge', 'lumps', 'flow'][i % 13];
const MOTION = { lumps: 'tap', edge: 'turn', flow: 'shake' };
export function makeOmer(o = {}) {
  const lv = o.lv | 0 || 1;
  const M = base(o, { phase: 'call', call: 0, busy: 0, clashes: 0, swings: 0, color: 0, turning: false, roastTries: 0, grind: 0, sieve: 0, sieveErr: 0, wave: [], waveErr: 0 });
  M.max = o.scoreless ? 0 : 80 + (lv >= 2 ? 80 : 0) + (lv === 3 ? 80 : 0);
  M.callText = () => CALLS[Math.floor(M.call / 3)] || 'קצור!';
  M.time = (dt) => { if (M.busy > 0) M.busy = Math.max(0, M.busy - dt); if (M.phase === 'roast' && M.turning) { M.color = Math.min(1.2, M.color + OM.ROAST * dt * 3); if (M.color >= OM.BURN) { M.roastTries++; M.color = 0; M.turning = false; M.emit({ k: 'burnt' }); } } };
  /** the child's call: the crowd answers "הן!" (busy while it roars); a call over the answer = a clash */
  M.ask = () => {
    if (M.phase !== 'call') return null;
    if (M.busy > 0) { M.clashes++; M.emit({ k: 'clash' }); return 'clash'; }
    M.emit({ k: 'call', text: M.callText(), n: M.call }); M.call++; M.busy = OM.ANSWER; M.emit({ k: 'hen', n: M.call });
    if (M.call >= 12) { M.add(M.clashes === 0 ? 40 : M.clashes <= 2 ? 20 : 10, 'calls'); M.phase = 'reap'; M.emit({ k: 'ktzor' }); }
    return 'hen';
  };
  /** three swings of the sickle, three se'ahs into three baskets */
  M.reap = () => { if (M.phase !== 'reap') return null; M.swings++; M.emit({ k: 'swing', n: M.swings }); if (M.swings >= 3) { M.add(40, 'reap'); if (lv === 1) return M.finish(); M.phase = 'roast'; M.emit({ k: 'roastStart' }); } return 'ok'; };
  /** B: turn the perforated tube over the fire (hold) and take it off when the grains are gold */
  M.turn = (on) => { if (M.phase !== 'roast') return null; M.turning = !!on; return M.color; };
  M.off = () => {
    if (M.phase !== 'roast') return null;
    if (M.color < OM.GOLD0) { M.emit({ k: 'pale' }); return 'pale'; }   // (still pale: turn more, no penalty)
    M.add(M.roastTries === 0 && M.color <= OM.GOLD1 ? 40 : M.roastTries <= 1 ? 20 : 10, 'roast'); M.phase = 'grind'; M.turning = false; M.emit({ k: 'gold' }); return 'gold';
  };
  /** grind: a full turn of the millstone (radians accumulated) */
  M.mill = (dA) => { if (M.phase !== 'grind') return null; M.grind += Math.abs(dA) / (Math.PI * 2); if (M.grind >= OM.GRIND) { M.add(40, 'grind'); if (lv === 2) return M.finish(); M.phase = 'sieve'; M.emit({ k: 'sieves' }); } return M.grind; };
  M.state = () => sieveState(M.sieve);
  /** C: a motion on the current sieve: the right one lets the flour through to the next, finer one */
  M.sift = (motion) => {
    if (M.phase !== 'sieve') return null;
    if (motion !== MOTION[M.state()]) { M.sieveErr++; M.emit({ k: 'dust', want: MOTION[M.state()] }); return 'dust'; }
    M.sieve++; M.emit({ k: 'through', n: M.sieve, white: M.sieve / OM.SIEVES });
    if (M.sieve >= OM.SIEVES) { M.add(M.sieveErr === 0 ? 40 : M.sieveErr <= 2 ? 20 : 10, 'sieves'); M.phase = 'tnufa'; M.emit({ k: 'issaron' }); }
    return 'ok';
  };
  M.tnufa = (dir) => {
    if (M.phase !== 'tnufa') return null; const want = ['out', 'in', 'up', 'down'][M.wave.length];
    if (dir !== want) { M.waveErr++; return 'wrong'; }
    M.wave.push(dir); if (M.wave.length === 4) { M.add(M.waveErr === 0 ? 40 : 20, 'tnufa'); return M.finish(); } return 'ok';
  };
  M.out = () => ({ calls: M.call });
  return M;
}

/* ───────── יב שני הספלים ───────── */
export const SF = Object.freeze({ IN: 0.9, OUT_W: 0.18, OUT_V: 0.36, SPILL: 1.4, LOW: 0.45, MURMUR: 1.5, ETROG: 3.5, LAG: 0.35, SAME: 0.6, OK: 1.4 });
export function makeSefalim(o = {}) {
  const lv = o.lv | 0 || 1;
  const cups = [{ k: 'mayim', src: 1, lvl: 0, out: SF.OUT_W, end: null, over: 0, eff: 0 }];
  if (lv >= 2) cups.push({ k: 'yayin', src: 1, lvl: 0, out: SF.OUT_V, end: null, over: 0, eff: 0 });
  const M = base(o, { phase: 'walk', cups, walked: 0, spilled: 0, t: 0, hands: 1, low: 0, etrog: 0, murmur: false });
  M.max = o.scoreless ? 0 : 40 + 40 + (lv >= 2 ? 40 : 0);
  /** part 1: the left thumb walks (v 0..1), the right balances (tilt −1..1); a tilt spills water that is missing later (C) */
  M.walk = (v, tilt, dt) => {
    if (M.phase !== 'walk') return null;
    M.walked = clamp(M.walked + v * dt * 0.12, 0, 1);
    const sp = Math.max(0, Math.abs(tilt) - 0.3) * dt * 0.25; if (sp > 0) { M.spilled = clamp(M.spilled + sp, 0, 0.5); M.emit({ k: 'drip' }); }
    if (M.walked >= 1) { M.add(M.spilled < 0.05 ? 40 : M.spilled < 0.2 ? 20 : 10, 'walk'); if (lv === 3) M.cups[0].src = 1 - M.spilled; M.phase = 'pour'; M.emit({ k: 'gate' }); }
    return M.walked;
  };
  /** part 2: each frame the pour rate of each thumb (0..1) and the hands' height (0..1) */
  M.pour = (rates, h, dt) => {
    if (M.phase !== 'pour') return null;
    M.t += dt; M.hands = h;
    if (lv === 3) {
      if (h < SF.LOW) { M.low += dt; if (M.low > SF.MURMUR && !M.murmur) { M.murmur = true; M.emit({ k: 'murmur' }); } if (M.low > SF.ETROG) { M.etrog++; M.low = 0; M.murmur = false; M.feat = false; M.emit({ k: 'etrog' }); } } else { M.low = Math.max(0, M.low - dt); if (M.murmur && M.low < 0.5) { M.murmur = false; M.emit({ k: 'hush' }); } }
    } else if (h < SF.LOW) { M.low += dt; if (M.low > SF.MURMUR && !M.murmur) { M.murmur = true; M.emit({ k: 'murmur' }); } } else { M.low = 0; M.murmur = false; }
    const lag = lv === 3 && h >= SF.LOW ? SF.LAG : 0;
    M.cups.forEach((c, i) => {
      const want = clamp(rates[i] || 0, 0, 1); c.eff = lag ? c.eff + (want - c.eff) * Math.min(1, dt / lag) : want;
      const inflow = Math.min(c.src, c.eff * SF.IN * dt); c.src -= inflow; c.lvl += inflow;
      const outflow = Math.min(c.lvl, c.out * dt); c.lvl -= outflow;
      if (c.lvl > 1) { c.over++; c.lvl = 1; M.emit({ k: 'over', cup: c.k }); }
      if (c.end == null && c.src <= 1e-4 && c.lvl <= 1e-4) { c.end = M.t; M.emit({ k: 'empty', cup: c.k }); }
    });
    if (M.cups.every((c) => c.end != null)) {
      const over = M.cups.reduce((a, c) => a + c.over, 0); M.add(over === 0 ? 40 : over <= 1 ? 20 : 10, 'cups');
      if (M.cups.length > 1) { const d = Math.abs(M.cups[0].end - M.cups[1].end); M.add(d <= SF.SAME ? 40 : d <= SF.OK ? 20 : 10, 'together'); M.emit({ k: d <= SF.SAME ? 'together' : 'apart', d }); }
      M.emit({ k: 'shitin' }); return M.finish();
    }
    return 'ok';
  };
  M.out = () => ({ etrog: M.etrog });
  return M;
}

/* ───────── יג חנוכה: הפך ───────── */
/** the jugs of each level: dust (untouched/touched), wax (whole/broken), seal (kg = a kohen gadol's / other / none) — one is pure */
export function jugsOf(lv) {
  const J = (dust, wax, seal) => ({ dust, wax, seal });
  const pure = J('whole', 'whole', 'kg');
  if (lv === 1) return [J('touched', 'broken', 'none'), J('touched', 'broken', 'other'), pure, J('whole', 'broken', 'none'), J('touched', 'whole', 'other')];
  if (lv === 2) return [J('touched', 'broken', 'kg'), J('whole', 'broken', 'other'), J('touched', 'whole', 'other'), J('whole', 'whole', 'other'), pure, J('touched', 'broken', 'none'), J('whole', 'broken', 'kg'), J('touched', 'whole', 'none')];
  return [J('whole', 'whole', 'other'), J('touched', 'whole', 'kg'), J('whole', 'broken', 'kg'), J('touched', 'broken', 'other'), J('whole', 'whole', 'none'), J('touched', 'whole', 'other'), J('whole', 'broken', 'other'), pure, J('touched', 'broken', 'kg'), J('whole', 'whole', 'other'), J('touched', 'whole', 'none'), J('whole', 'broken', 'none')];
}
export function stonesOf(lv) {
  const carry = lv === 1 ? 2 : lv === 2 ? 3 : 4;
  const flaws = lv === 1 ? [0, 0, 1, 0, 0] : lv === 2 ? [0, 1, 0, 0, 1, 0, 0, 1, 0] : [0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0];
  const need = lv === 1 ? 4 : lv === 2 ? 6 : 8;
  return { carry, stones: flaws.map((f, i) => ({ i, flaw: f ? 0.3 + 0.4 * ((i * 7) % 5) / 5 : null, used: false })), need };
}
export function makePach(o = {}) {
  const lv = o.lv | 0 || 1, S = stonesOf(lv), again = !!o.again;
  const M = base(o, { phase: again ? 'menorah' : 'search', jugs: jugsOf(lv).map((j) => ({ ...j, up: false, lens: false })), wrongTakes: 0, lamps: Array(7).fill(0), lit: [], dry: 0, spill: 0, carry: S.carry, carried: 0, stones: S.stones, need: S.need, laid: 0, flawErr: 0, course: o.course | 0, again });
  M.max = o.scoreless ? 0 : (again ? 0 : 40) + 40 + 40;
  /** lift jug i: the wax shows (the dust is seen without lifting) */
  M.lift = (i) => { if (M.phase !== 'search') return null; const j = M.jugs[i]; if (!j) return null; j.up = true; M.emit({ k: 'wax', i, wax: j.wax }); return j.wax; };
  /** the lens on jug i's seal */
  M.lens = (i) => { if (M.phase !== 'search') return null; const j = M.jugs[i]; if (!j || !j.up) return null; j.lens = true; M.emit({ k: 'seal', i, seal: j.seal }); return j.seal; };
  /** take jug i as the pure one */
  M.take = (i) => {
    if (M.phase !== 'search') return null; const j = M.jugs[i]; if (!j) return null;
    if (!(j.dust === 'whole' && j.wax === 'whole' && j.seal === 'kg')) { M.wrongTakes++; M.emit({ k: 'tamei', i, why: j.seal !== 'kg' ? 'seal' : j.wax !== 'whole' ? 'wax' : 'dust' }); return 'tamei'; }
    M.add(M.wrongTakes === 0 ? 40 : M.wrongTakes <= 1 ? 20 : 10, 'pach'); M.emit({ k: 'found', i }); M.phase = 'menorah'; return 'found';
  };
  /** the menorah of seven iron spits: pour into lamp i (amount 0..1 a pour), then light it */
  M.fill = (i, a) => { if (M.phase !== 'menorah') return null; M.lamps[i] = M.lamps[i] + a; if (M.lamps[i] > 1.15) { M.spill++; M.lamps[i] = 1; M.emit({ k: 'spill', i }); } return M.lamps[i]; };
  M.light = (i) => {
    if (M.phase !== 'menorah' || M.lit.includes(i)) return null;
    if (M.lamps[i] < 0.6) { M.dry++; M.emit({ k: 'dry', i }); return 'dry'; }   // (a wick without oil chars: pour first)
    M.lit.push(i); M.emit({ k: 'flame', i, n: M.lit.length });
    if (M.lit.length === 7) { const e = M.dry + M.spill; M.add(e === 0 ? 40 : e <= 1 ? 20 : 10, 'menorah'); M.emit({ k: 'lightOut' }); M.phase = 'carry'; }
    return 'ok';
  };
  /** the altar: first the defiled stones to the chamber (Middot 1:6) */
  M.carryOne = () => { if (M.phase !== 'carry') return null; M.carried++; M.emit({ k: 'geniza', n: M.carried }); if (M.carried >= M.carry) { M.phase = 'stones'; M.emit({ k: 'choose' }); } return 'ok'; };
  /** a finger over stone i at x (0..1): a flaw under the finger = a buzz */
  M.feel = (i, x) => { const s = M.stones[i]; if (!s || M.phase !== 'stones') return null; const hit = s.flaw != null && Math.abs(x - s.flaw) < 0.08; if (hit) M.emit({ k: 'buzz', i }); return hit; };
  M.lay = (i) => {
    if (M.phase !== 'stones') return null; const s = M.stones[i]; if (!s || s.used) return null;
    if (s.flaw != null) { M.flawErr++; s.used = true; M.emit({ k: 'flawed', i }); return 'flawed'; }   // (it stays aside)
    s.used = true; M.laid++; M.emit({ k: 'laid', i, n: M.laid });
    if (M.laid >= M.need) { M.add(M.flawErr === 0 ? 40 : M.flawErr <= 1 ? 20 : 10, 'altar'); M.emit({ k: 'course', n: M.course + 1 }); return M.finish(); }
    return 'ok';
  };
  M.out = () => ({ course: M.course + 1 });
  return M;
}
