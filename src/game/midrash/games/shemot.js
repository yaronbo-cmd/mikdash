/* ── m147 גל 1 ── games/shemot.js — "שמות" (spec §3.1, levels 1–2: Quizlet Match). Boards of up to 5 pairs: a question card and its
 * answer card. Tap one, then its partner: right = both vanish in a spark; wrong = both shake and go back. No clock.
 * First attempt only (§3): a card's first pairing decides its item; a wrong pair marks both items it touched.
 * A clean board = a gold flash. At the end, "מה למדנו": every item missed, with its explanation and source.
 *   run(root, { units: [question], sfx, haptic, purseBar, title, sub }) → Promise<{ results } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, proof, shuffle } from './common.js';

export function boards(units, rnd = Math.random) {
  const qs = shuffle(units, rnd).slice(0, 10);
  const n = qs.length <= 5 ? 1 : 2, per = Math.ceil(qs.length / n);
  return Array.from({ length: n }, (_, k) => qs.slice(k * per, (k + 1) * per));
}
export const answerOf = (q) => q.a[q.ok];

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const S = shell(root, { title: o.title || 'שמות', sub: o.sub || '', purseBar: o.purseBar, sfx });
  const B = boards(o.units || []);
  const all = B.flat();
  const first = new Map();            // q.id → true/false (the first decision on it)
  let bi = 0, sel = null, left = 0;
  const prog = () => S.prog(all.map((q) => (first.has(q.id) ? (first.get(q.id) ? 'k' : 'p') : (B[bi] || []).includes(q) ? 'now' : '')));
  try { globalThis.__M147W_SHEMOT = { boards: B, answerOf, get bi() { return bi; } }; } catch (e) { /* robots */ }

  let resolve;
  const done = new Promise((r) => { resolve = r; });
  S.left.then(() => { S.destroy(); resolve(null); });

  function draw() {
    const qs = B[bi]; left = qs.length; sel = null;
    S.q(`חברו כל שאלה לתשובה שלה<small>לוח ${bi + 1} מתוך ${B.length} · נגיעה בשאלה ואז בתשובה (או להפך)</small>`);
    S.msg('');
    const m = S.main; m.innerHTML = '';
    const board = el('div', 'ms-board');
    const cq = el('div', 'ms-col'), ca = el('div', 'ms-col');
    for (const q of qs) cq.appendChild(card(q, 'q', q.q));
    for (const q of shuffle(qs)) ca.appendChild(card(q, 'a', answerOf(q)));
    board.append(cq, ca); m.appendChild(board);
    prog();
  }
  function card(q, side, text) {
    const b = btn('ms-c ' + side, esc(text), () => tap(b), { sfx });
    b.dataset.q = q.id; b.dataset.side = side; b.dataset.text = text; b._q = q;
    return b;
  }
  function tap(b) {
    if (b.classList.contains('gone') || b.classList.contains('ok')) return;
    if (!sel) { sel = b; b.classList.add('sel'); return; }
    if (sel === b) { b.classList.remove('sel'); sel = null; return; }
    if (sel.dataset.side === b.dataset.side) { sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
    const qc = sel.dataset.side === 'q' ? sel : b, ac = qc === sel ? b : sel;
    sel.classList.remove('sel'); sel = null;
    const right = ac.dataset.text === answerOf(qc._q);
    if (right) {
      if (!first.has(qc._q.id)) first.set(qc._q.id, true);
      // an answer card that belongs to another question with the same text: that question is now answered by this card too
      for (const x of [qc, ac]) { x.classList.add('ok'); S.burst(x, { n: 18 }); }
      sfx('lock'); haptic(15);
      setTimeout(() => { qc.classList.add('gone'); ac.classList.add('gone'); }, 360);
      left--;
      prog();
      if (left === 0) setTimeout(next, 600);
    } else {
      for (const id of [qc._q.id, ac._q.id]) if (!first.has(id)) first.set(id, false);
      for (const x of [qc, ac]) { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); }
      sfx('no'); haptic(40);
      S.msg('לא זוג. נסו שוב: הכרטיסים נשארים במקומם.', 'no');
      prog();
    }
  }
  async function next() {
    const clean = B[bi].every((q) => first.get(q.id));
    if (clean) { S.msg('לוח נקי!', 'ok'); try { S.fx && S.fx.rays(true); } catch (e) { /* */ } sfx('perfect'); await sleep(900); try { S.fx && S.fx.rays(false); } catch (e) { /* */ } }
    bi++;
    if (bi < B.length) return draw();
    const missed = all.filter((q) => !first.get(q.id));
    if (missed.length) await proof(S.scr, { head: 'מה למדנו', sfx, rows: missed.map((q) => ({ ok: false, title: `${q.q} ← ${answerOf(q)}`, text: q.ex, source: q.source })) });
    S.destroy();
    resolve({ results: all.map((q) => ({ id: q.id, ok: first.get(q.id) === true })) });
  }
  if (!all.length) { S.destroy(); return Promise.resolve(null); }
  draw();
  return done;
}
