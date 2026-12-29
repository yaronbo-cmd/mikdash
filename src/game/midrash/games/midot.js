/* ── m147 גל 2 ── games/midot.js — "בנה במידות" (spec §3.5, levels 1–3). Inspired by DragonBox Numbers, where numbers are creatures
 * ("nooms") that the child stacks and slices; we take only that idea (stack and split units), not its screens. Here they are blocks: a cube = 1, a rod = 10, a plate = 100 (of the question's own unit:
 * אמות, כבשים, פרים…). The child builds the quantity the question asks for, by stacking from the tray and cutting a block off with a
 * tap, then presses "בנו". No clock, nothing breaks.
 * A miss (§3.5 "טעות"): the ruler shows the required line next to the build, the difference and the direction ("חסרים 5 כבשים ↑");
 * the child fixes it and builds again. First attempt only (§3): the first "בנו" decides the item.
 * Only a verified midot question whose answer is ONE number plays here (src/game/midrash/num.js; the tool checks it).
 * Levels 1–2: stack from the tray (1 / 10 / 100). Level 3+: "פירוק והרכבה", the tray has no cubes (trayOf).
 *   run(root, { units: [question], lv, sfx, haptic, purseBar, title, sub }) → Promise<{ results } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, proof, shuffle } from './common.js';
import { playNumber, unitOf } from '../num.js';

export const target = (q) => playNumber(q);
/** the blocks of a number: hundreds, tens, ones (the tower always shows a number in its fewest blocks, like DragonBox's merge) */
export const blocksOf = (n) => ({ h: Math.floor(n / 100), t: Math.floor((n % 100) / 10), o: n % 10 });
/** the tray of a round: plates only when some answer of the round reaches 100 (the tray never hints at one question's size).
 *  Review round 1 (ChatGPT): level 3 and up is "פירוק והרכבה" — the tray has NO cubes: every unit comes from splitting a rod
 *  (and a plate) and taking the extra away, so the level truly differs from 1–2, where the child only stacks. */
export const trayOf = (qs, lv = 1) => {
  const big = qs.some((q) => target(q) >= 100);
  if (lv >= 3) return big ? [100, 10] : [10];
  return big ? [100, 10, 1] : [10, 1];
};
const amount = (n, u) => (n === 1 && ONE[u] ? ONE[u] : `${n} ${u}`);
/** the message of a miss: how many are missing or extra, and the arrow */
export function missText(built, need, unit) {
  const d = need - built;
  if (Math.abs(d) === 1 && ONE[unit]) return d > 0 ? `חסר: ${ONE[unit]} ↑` : `${ONE[unit]} יותר מדי ↓`;
  return d > 0 ? `חסרים ${d} ${unit} ↑` : `יש ${-d} ${unit} יותר מדי ↓`;
}

const ONE = { אמות: 'אמה אחת', טפחים: 'טפח אחד', אצבעות: 'אצבע אחת', מעלות: 'מעלה אחת', דלתות: 'דלת אחת', תאים: 'תא אחד', נרות: 'נר אחד', דדים: 'דד אחד', גביעים: 'גביע אחד', כלים: 'כלי אחד', כבשים: 'כבש אחד', טלאים: 'טלה אחד', פרים: 'פר אחד', לויים: 'לוי אחד', כהנים: 'כהן אחד', שנים: 'שנה אחת', ימים: 'יום אחד', פעמים: 'פעם אחת', תקיעות: 'תקיעה אחת', חלות: 'חלה אחת', משמרות: 'משמרת אחת', ממונים: 'ממונה אחד', מומים: 'מום אחד', סממנים: 'סממן אחד', כינורות: 'כינור אחד', צלצלים: 'צלצל אחד', מזמורים: 'מזמור אחד', לוגים: 'לוג אחד', סאים: 'סאה אחת', קבים: 'קב אחד', עשרונים: 'עשרון אחד', בגדים: 'בגד אחד', אבנים: 'אבן אחת', שמות: 'שם אחד', פעמונים: 'פעמון אחד', חוטים: 'חוט אחד', טורים: 'טור אחד', אותיות: 'אות אחת', חלונות: 'חלון אחד', מקומות: 'מקום אחד', סוגים: 'סוג אחד', סוכות: 'סוכה אחת', ברכות: 'ברכה אחת', בהמות: 'בהמה אחת', רגלים: 'רגל אחד', חטאות: 'חטאת אחת', עולות: 'עולה אחת', כיתות: 'כת אחת', הזאות: 'הזאה אחת', מתנות: 'מתנה אחת', נפות: 'נפה אחת', פרצות: 'פרצה אחת', יחידות: 'יחידה אחת', לוג: 'לוג אחד', קב: 'קב אחד', עשרון: 'עשרון אחד' };
/** what one block stands for, in right Hebrew ("טפח אחד", never "1 טפחים") */
export const oneOf = (u) => ONE[u] || 'אחד';

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const S = shell(root, { title: o.title || 'בנה במידות', sub: o.sub || '', purseBar: o.purseBar, sfx, cls: 'md' });
  const qs = shuffle((o.units || []).filter((q) => target(q) != null)).slice(0, 10);
  const lv = o.lv || 1, tray = trayOf(qs, lv);
  const first = new Map();
  let qi = 0, val = 0, tries = 0, busy = false;
  let B = { h: 0, t: 0, o: 0 };   // the blocks as built (review r1, Gemini: a tap on a rod splits it into 10 cubes, a plate into 10 rods, like DragonBox)
  const setVal = (v) => { val = v; B = blocksOf(v); };
  const prog = () => S.prog(qs.map((q, i) => (first.has(q.id) ? (first.get(q.id) ? 'k' : 'p') : i === qi ? 'now' : '')));
  try { globalThis.__M147W_MIDOT = { qs, target, get qi() { return qi; }, get val() { return val; }, set val(v) { setVal(v); redraw(); } }; } catch (e) { /* robots */ }

  let resolve;
  const done = new Promise((r) => { resolve = r; });
  S.left.then(() => { S.destroy(); resolve(null); });
  let $tower, $count, $ruler, $go;
  const unit = () => unitOf(qs[qi].q, qs[qi].a[qs[qi].ok]);

  function draw() {
    const q = qs[qi]; setVal(0); tries = 0;
    S.q(lv >= 3
      ? `${esc(q.q)}<small>פירוק והרכבה: במגש אין קוביות. בנו ממוטות${tray.includes(100) ? ' ולוחות' : ''}, נגיעה במוט מפרקת אותו ל-10 קוביות, ונגיעה בקובייה מורידה אותה · כל קובייה = ${esc(oneOf(unit()))}</small>`
      : `${esc(q.q)}<small>בנו את הכמות: נגיעה בבלוק במגש מוסיפה אותו, נגיעה בקובייה במגדל מורידה אותה · כל קובייה = ${esc(oneOf(unit()))} · נגיעה במוט מפרקת אותו ל-10 קוביות</small>`);
    S.msg('');
    const m = S.main; m.innerHTML = '';
    const wrap = el('div', 'md-wrap');
    const tr = el('div', 'md-tray');
    tr.appendChild(el('h5', '', 'המגש'));
    for (const v of tray) tr.appendChild(btn('md-add md-b' + v, `${blockSvg(v)}<b>+${v}</b>`, () => add(v), { sfx, id: `midot-add-${v}`, label: `הוסיפו ${v}` }));
    const stage = el('div', 'md-stage');
    $ruler = el('div', 'md-ruler');
    $tower = el('div', 'md-tower');
    stage.append($ruler, $tower);
    const side = el('div', 'md-side');
    $count = el('div', 'md-count');
    $go = btn('md-go', 'בנו', build, { sfx, id: 'midot-go' });
    side.append($count, $go, btn('md-clr', 'פירוק הכול', () => { if (!busy) { setVal(0); redraw(); } }, { sfx, id: 'midot-clear' }));
    wrap.append(tr, stage, side);
    m.appendChild(wrap);
    redraw(); prog();
  }
  function blockSvg(v) {
    if (v === 100) return '<i class="md-p"></i>';
    if (v === 10) return '<i class="md-r"></i>';
    return '<i class="md-c"></i>';
  }
  function add(v) { if (busy || val + v > 999) return; B[v === 100 ? 'h' : v === 10 ? 't' : 'o']++; val += v; haptic(6); redraw(true); }
  /** a tap on a block in the tower: a cube goes away; a rod splits into 10 cubes, a plate into 10 rods (nothing is lost by mistake) */
  let splitAt = 0;
  function cut(v) {
    if (busy) return;
    // Gemini r2: a quick second tap right after a split (a finger's double tap) must not also take a cube away
    if (v === 1 && Date.now() - splitAt < 350) return;
    if (v !== 1) splitAt = Date.now();
    if (v === 100 && B.h) { B.h--; B.t += 10; S.msg('הלוח התפרק ל-10 מוטות', 'info'); }
    else if (v === 10 && B.t) { B.t--; B.o += 10; S.msg('המוט התפרק ל-10 קוביות', 'info'); }
    else if (v === 1 && B.o) { B.o--; val--; }
    haptic(6); redraw();
  }
  function redraw(grew, need) {
    const b = B;
    $tower.innerHTML = '';
    const rows = [];
    for (let i = 0; i < b.h; i++) rows.push(100);
    for (let i = 0; i < b.t; i++) rows.push(10);
    const ones = b.o;
    // plates and rods side by side in rows of 5, cubes at the top: the tower reads bottom-up like a built wall
    const g = el('div', 'md-blocks' + (b.h + b.t + b.o <= 12 && !b.h && !b.t ? ' big' : ''));
    rows.forEach((v) => g.appendChild(btn('md-blk md-' + (v === 100 ? 'pl' : 'rd'), '', () => cut(v), { sfx, label: `פירוק ${v}` })));
    for (let i = 0; i < ones; i++) g.appendChild(btn('md-blk md-cb', '', () => cut(1), { sfx, label: 'הורדת קובייה' }));
    if (grew && g.lastChild) g.lastChild.classList.add('new');
    $tower.appendChild(g);
    $count.innerHTML = `<b>${val}</b><span>${esc(val === 1 ? oneOf(unit()).split(' ')[0] : unit())}</span>`;
    // the ruler: the build and (after a miss) the required line, on one scale
    $ruler.innerHTML = '';
    const top = Math.max(10, val, need || 0) * 1.15;
    const mk = (v, cls, lab) => { const t = el('div', 'md-mark ' + cls); t.style.bottom = `${(v / top) * 100}%`; t.innerHTML = `<span>${lab}</span>`; $ruler.appendChild(t); };
    const bar = el('div', 'md-bar'); bar.style.height = `${(val / top) * 100}%`; $ruler.appendChild(bar);
    if (need != null) mk(need, 'need', `נדרש ${need}`);
    mk(val, 'mine', `בנית ${val}`);
  }
  async function build() {
    if (busy) return;
    const q = qs[qi], need = target(q);
    busy = true; tries++;
    const ok = val === need;
    if (tries === 1) first.set(q.id, ok);
    if (ok) {
      $tower.classList.add('done'); S.burst($tower, { n: 30 }); sfx('lock'); haptic(20);
      $tower.parentNode.appendChild(el('div', 'md-stamp', `✓ ${amount(need, esc(unit()))}`));
      S.msg(`${amount(need, esc(unit()))}: נכון! <small>${esc(q.source || '')}</small>`, 'ok');
      prog();
      await sleep(1300);
      busy = false; qi++;
      if (qi < qs.length) return draw();
      return end();
    }
    redraw(false, need);
    $tower.classList.remove('no'); void $tower.offsetWidth; $tower.classList.add('no');
    sfx('no'); haptic(40);
    S.msg(`${missText(val, need, esc(unit()))} · הקו הירוק בסרגל הוא המידה הנדרשת. תקנו ובנו שוב.`, 'no');
    prog(); busy = false;
  }
  async function end() {
    const clean = qs.every((q) => first.get(q.id));
    if (clean) { S.msg('הכול נבנה בניסיון ראשון!', 'ok'); try { S.fx && S.fx.rays(true); } catch (e) { /* */ } sfx('perfect'); await sleep(900); try { S.fx && S.fx.rays(false); } catch (e) { /* */ } }
    const missed = qs.filter((q) => !first.get(q.id));
    if (missed.length) await proof(S.scr, { head: 'מה למדנו', sfx, rows: missed.map((q) => ({ ok: false, title: `${q.q} ← ${q.a[q.ok]}`, text: q.ex, source: q.source })) });
    S.destroy();
    resolve({ results: qs.map((q) => ({ id: q.id, ok: first.get(q.id) === true })) });
  }
  if (!qs.length) { S.destroy(); return Promise.resolve(null); }
  draw();
  return done;
}

export const MIDOT_CSS = `
/* בנה במידות */
.md-wrap{display:grid;grid-template-columns:150px 1fr 150px;gap:12px;height:100%}
.md-tray{display:flex;flex-direction:column;gap:8px;justify-content:center;background:#FFF9EC80;border-radius:16px;padding:6px 10px}
.md-tray h5,.md-side h5{margin:0;font-size:12px;color:#8A6A40;text-align:center}
.md-add{min-height:52px;border:0;border-radius:14px;font:inherit;font-weight:900;font-size:17px;color:#3A2304;background:linear-gradient(#FFFDF4,#F1E2BE);box-shadow:0 3px 0 #B89A60;display:flex;align-items:center;justify-content:center;gap:10px}
.md-add i{display:inline-block;background:linear-gradient(135deg,#F7D58A,#C8964A);box-shadow:inset 0 0 0 2px #8A5A20}
.md-add .md-c{width:16px;height:16px;border-radius:3px}.md-add .md-r{width:12px;height:36px;border-radius:3px}.md-add .md-p{width:34px;height:34px;border-radius:4px;background:linear-gradient(135deg,#F2C24A,#B07A20)}
.md-stage{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:14px;padding:6px 0 4px;background:linear-gradient(#FFF9EC00 60%,#E6D2AA);border-radius:16px;min-height:0}
.md-tower{flex:1;max-width:360px;height:100%;display:flex;align-items:flex-end;justify-content:center;border-bottom:6px solid #8A6A40;border-radius:0 0 6px 6px;transition:filter .3s}
.md-tower.no{animation:mg-shake .35s}.md-tower.done{filter:drop-shadow(0 0 10px #FFD45A)}
.md-blocks{display:flex;flex-wrap:wrap-reverse;align-content:flex-start;justify-content:center;gap:3px;max-height:100%;overflow:hidden;padding:2px}
.md-blk{border:0;padding:0;background:linear-gradient(135deg,#F7D58A,#C8964A);box-shadow:inset 0 0 0 2px #8A5A20}
.md-blk.md-cb{width:22px;height:22px;border-radius:4px}.md-blk.md-rd{width:22px;height:120px;border-radius:5px;background:repeating-linear-gradient(#F7D58A 0 10px,#C8964A 10px 12px)}
.md-blk.md-pl{width:64px;height:120px;border-radius:6px;background:repeating-linear-gradient(90deg,#F2C24A 0 10px,#B07A20 10px 12px)}
.md-blk.new{animation:mg-pop .25s}.md-blocks.big .md-cb{width:40px;height:40px;border-radius:6px}
.md-stamp{position:absolute;top:18%;left:50%;transform:translateX(-50%) rotate(-6deg);background:#2E8B57;color:#fff;font-size:24px;font-weight:900;border:4px solid #fff;border-radius:14px;padding:4px 18px;box-shadow:0 6px 18px #0004;animation:mb-stamp .35s cubic-bezier(.2,1.8,.4,1);white-space:nowrap}
.md-tower.done .md-blk{background:linear-gradient(135deg,#FFF1A8,#F2C230);box-shadow:inset 0 0 0 2px #C77A0A}
.md-ruler{position:relative;width:16px;height:100%;border-radius:8px;background:#FFF9EC;box-shadow:inset 0 0 0 2px #C9A86A}
.md-bar{position:absolute;bottom:0;left:0;right:0;border-radius:8px;background:linear-gradient(#F2C24A,#C8964A);transition:height .25s}
.md-mark{position:absolute;left:-6px;right:-6px;height:3px;background:#6A4420}
.md-mark span{position:absolute;inset-inline-end:24px;top:-10px;white-space:nowrap;font-size:12px;font-weight:900;background:#FFF9EC;border-radius:6px;padding:0 5px;color:#6A4420}
.md-mark.need{background:#2E8B57;height:4px}.md-mark.need span{color:#fff;background:#2E8B57;inset-inline-end:auto;inset-inline-start:24px}
.md-side{display:flex;flex-direction:column;gap:10px;justify-content:center;align-items:stretch}
.md-count{text-align:center;background:#FFF9EC;border-radius:16px;padding:8px;box-shadow:0 2px 0 #C9B48A}.md-count b{display:block;font-size:34px;font-weight:900;line-height:1}.md-count span{font-size:13px;font-weight:800;color:#6A4420}
.md-go{min-height:50px;border-radius:25px;border:0;font:inherit;font-weight:900;font-size:18px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
.md-clr{min-height:44px;border-radius:22px;border:0;font:inherit;font-weight:800;font-size:14px;color:#5A4430;background:#E9E2D2;box-shadow:0 2px 0 #A89A7C}
.mg-msg small{font-weight:700;opacity:.75;margin-inline-start:6px}
`;
