/* ── u143 ── migdal/index.js — "מגדל הנדבכים" in the hall's contract (spec gal-1 §7, gal-2 §3):
 *   MIGDAL = { id, title, kind:'levels', card(ctx), levels(ctx), run({ root, level, seed, sfx, haptic, runId, state }) }
 * level: 1…30 (the seed is the level's own, from levels.js; a seed passed in is not used). The game decides the grade only; it
 * never touches points, crowns or the save. run never throws; quit = no result; root is left empty when it resolves.
 * The "חדש" cards: what a level brings that this child has not seen (G.ulam.seen, read through levels(ctx) or ctx.seen /
 * ctx.ulam.seen) is shown once before the level; what was shown goes back in r.stats.seen (§5; the hall adds it). */
import { LEVELS, goalsOf, goalText, MODE_HE } from './levels.js';
import { makeGame } from './model.js';
import { playMigdal, artFor } from './view.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
const titleOf = (n) => `שלב ${n}`;
/** ── u143 review 2 ── the seen id of the support bar's legend (shown once ever, the first time a stone is dragged) */
export const SUPPORT_SEEN = 'migdal:support';
let lastSeen = [];   // (the hall's levels(ctx) call carries G.ulam.seen; run gets no ctx.ulam — kept from there)

export const CARDS = {
  race: { title: 'טיפוס לדגל', text: 'בנו מגדל עד קו הדגל. גררו את האצבע כדי להזיז את האבן, ו״הנח״ מפיל אותה. האבנים לא ננעלות: הן מחליקות ונופלות!' },
  // ── u143 review 1 (T6) ── turning comes on its own, at level 2 (level 1 is drag and "הנח" only)
  turn: { title: 'סיבוב', text: 'הקישו על המשטח, או על הכפתור ״סובב״, והאבן מסתובבת ברבע סיבוב. כך היא נכנסת בדיוק למקום.' },
  puzzle: { title: 'חידה', text: 'הניחו את כל האבנים, וכל המגדל נשאר מתחת לקו האור. מגדל שחוצה את הקו — נכשל. אבן שנופלת לוקחת לב. למושלם: בלי נפילה, ומתחת לקו הזהב.' },
  survival: { title: 'הישרדות', text: 'הניחו את כל האבנים. יש 3 לבבות, וכל אבן שנופלת מהמגדל לוקחת לב אחד.' },
  help: { title: 'חיזוק', text: 'הכפתור ״חיזוק״ מקבע את האבן האחרונה ואת האבנים שנוגעות בה: הן כבר לא ייפלו. בכל שלב יש מספר קבוע.' },
  slip: { title: 'אבן חלקה', text: 'אבן שיש מבריקה: היא מחליקה בקלות. רואים אותה מראש בתור — חפשו לה משטח ישר.' },
  heavy: { title: 'אבן כבדה', text: 'אבן בזלת כהה, כבדה פי 3. היא לוחצת חזק על מה שמתחתיה.' },
  big: { title: 'אבן גדולה', text: 'אבן גדולה פי 1.5 מהרגיל. רואים אותה מראש בתור.' },
  lock: { title: 'אבן נעולה', text: 'אבן עם שרשרת: אי אפשר לסובב אותה. מניחים אותה כמו שהיא.' },
  wind: { title: 'רוח', text: 'מעל הדגלונים הכחולים נושבת רוח שדוחפת את האבנים לצד אחד. בנו חזק בגובה!' },
};
/** the "חדש" cards of a level that this child has not seen (ids 'migdal:<feature>') */
export function cardsFor(L, seen = []) {
  const has = new Set(seen || []), out = [];
  const want = [L.mode, ...(L.noTurn ? [] : ['turn']), ...(L.help > 0 ? ['help'] : []), ...['slip', 'heavy', 'big', 'lock'].filter((k) => L.haz && L.haz[k]), ...(L.wind ? ['wind'] : [])];
  for (const k of want) if (!has.has('migdal:' + k)) out.push({ id: 'migdal:' + k, ...CARDS[k] });
  return out;
}

export const MIGDAL = {
  id: 'migdal', title: 'מגדל הנדבכים', kind: 'levels',
  /** the 30 levels. A level opens when the one before it has a result (ok or better). */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.migdal) || {};
    const seen = (ctx && (ctx.seen || (ctx.ulam && ctx.ulam.seen))) || null; if (Array.isArray(seen)) lastSeen = seen.slice();
    return LEVELS.map((L, i) => ({
      id: L.n, title: `${titleOf(L.n)} · ${MODE_HE[L.mode]}`, goals: goalsOf(L), mode: L.mode,
      locked: i > 0 && !GRADE_OK.has(best[i] ?? best[String(i)]),
    }));
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, sfx = () => {}, haptic = () => {}, runId = null, state = null } = ctx;
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state };
    const safe = (f) => (...a) => { try { f(...a); } catch (e) { /* a hook never breaks the game */ } };
    try {
      if (!root) return base;
      const n = Number(level && level.id != null ? level.id : level);
      const L = LEVELS[n - 1];
      if (!L) return base;
      const seen = ctx.seen || (ctx.ulam && ctx.ulam.seen) || lastSeen;
      const cards = cardsFor(L, seen);
      const legend = !(Array.isArray(seen) && seen.includes(SUPPORT_SEEN));   // ── u143 review 2 ── the support bar's legend, once ever
      const r = await playMigdal({ root, def: L, title: `${titleOf(n)} · ${MODE_HE[L.mode]}`, intro: goalText(L), cards, legend, sfx: safe(sfx), haptic: safe(haptic) });
      const g = r.game;
      for (const s of r.shown) if (!lastSeen.includes(s)) lastSeen.push(s);
      const stats = { ...g.stats(), seen: r.shown };
      if (r.outcome === 'quit') return { ...base, score: 0, stats };
      return { grade: g.grade(), done: true, quit: false, level, runId, score: g.score(), stats, state };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { error: String(e && e.message || e) } };
    }
  },
  /** for tests and tools: a fresh model of a level */
  _model: (level) => makeGame(LEVELS[level - 1]),
};
export default MIGDAL;

/* ── the hall card: the quarry at noon, the rock platform, a little tower, a stone dropping onto it and the gold flag above ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const W = w || el.clientWidth || 200, H = h || el.clientHeight || 140;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  const cs = Math.max(8, Math.floor(H / 11)), A = artFor(Math.round(cs * dpr));
  const pw = cs * 6, px = W / 2 - pw / 2, py = H - cs * 1.5;   // the platform's top left
  // the little tower, cell by cell: [column, row from the bottom, shape]
  const cells = [[0, 0, 'I'], [1, 0, 'I'], [2, 0, 'I'], [3, 0, 'I'], [4, 0, 'O'], [5, 0, 'O'], [4, 1, 'O'], [5, 1, 'O'],
    [0, 1, 'T'], [1, 1, 'T'], [2, 1, 'T'], [1, 2, 'T'], [3, 1, 'S'], [3, 2, 'S'], [2, 2, 'S'], [2, 3, 'S'],
    [4, 2, 'L'], [4, 3, 'L'], [4, 4, 'L'], [5, 2, 'L']];
  let raf = 0, alive = true;
  const t0 = performance.now();
  const cell = (c, r, key, dy = 0) => g.drawImage(A.stone(key), px + c * cs, py - (r + 1) * cs + dy, cs, cs);
  function frame() {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const t = (performance.now() - t0) % 3600;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#5D9AD6'); sky.addColorStop(0.7, '#CFE2F0'); sky.addColorStop(1, '#F3DFB6');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,250,220,0.85)'; g.beginPath(); g.arc(W * 0.84, H * 0.2, H * 0.08, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(W * 0.2, H * 0.16, W * 0.09, H * 0.05, 0, 0, Math.PI * 2); g.fill();
    // the quarry's steps on both sides
    for (const sd of [-1, 1]) { g.fillStyle = sd < 0 ? '#E8D2A4' : '#DCC291'; g.beginPath(); const x0 = sd < 0 ? 0 : W; g.moveTo(x0, H); let x = x0, y = H * 0.4; g.lineTo(x0, y); for (let k = 0; k < 4; k++) { x -= sd * W * 0.06; g.lineTo(x, y); y += H * 0.12; g.lineTo(x, y); } g.lineTo(x, H); g.fill(); }
    // the platform (a rock pillar)
    const rk = g.createLinearGradient(px, 0, px + pw, 0); rk.addColorStop(0, '#8A6A45'); rk.addColorStop(0.5, '#E2C28C'); rk.addColorStop(1, '#7A5A36');
    g.fillStyle = rk; g.beginPath(); g.moveTo(px, py); g.lineTo(px + pw, py); g.lineTo(px + pw * 1.15, H); g.lineTo(px - pw * 0.15, H); g.fill();
    g.fillStyle = '#FFF3D2'; g.fillRect(px, py, pw, 3);
    // the flag line
    const fy = py - cs * 6.4;
    g.setLineDash([6, 4]); g.strokeStyle = '#FFD24A'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, fy); g.lineTo(W, fy); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#6A4A20'; g.lineWidth = 2; g.beginPath(); g.moveTo(W - 22, fy); g.lineTo(W - 22, fy - 20); g.stroke();
    g.fillStyle = '#F2A81D'; g.beginPath(); g.moveTo(W - 22, fy - 20); g.lineTo(W - 44, fy - 15 + Math.sin(t / 150) * 2); g.lineTo(W - 22, fy - 10); g.fill();
    for (const [c, r, k] of cells) cell(c, r, k);
    // the stone on its way down (a gold outline), and the dust when it lands
    const q = Math.min(1, t / 1200), drop = (1 - q * q) * cs * 6;
    g.save(); g.shadowColor = 'rgba(255,210,90,0.9)'; g.shadowBlur = 10; for (const [c, r] of [[0, 3], [1, 3], [0, 4], [1, 4]]) cell(c, r, 'O', -drop); g.restore();
    if (t > 1200 && t < 1800) { const k2 = (t - 1200) / 600; g.fillStyle = `rgba(240,225,190,${0.85 * (1 - k2)})`; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(px + cs * (k * 0.4), py - cs * 3 + 2, cs * 0.2 * (1 + k2 * 2), 0, Math.PI * 2); g.fill(); } }
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
