/* ── m147 גל 1 ── games/shemot.js — "שמות" (spec §3.1, levels 1–2: Quizlet Match). Boards of up to 5 pairs: a question card and its
 * answer card. Tap one, then its partner: right = both vanish in a spark; wrong = both shake and go back. No clock.
 * First attempt only (§3): a card's first pairing decides its item; a wrong pair marks both items it touched.
 * Boards of fewer than 5 pairs get decoy answers (wrong options of the same verified questions) up to 5 answer cards.
 * A clean board = a gold flash. At the end, "מה למדנו": every item missed, with its explanation and source.
 *   run(root, { units: [question], sfx, haptic, purseBar, title, sub }) → Promise<{ results } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, proof, shuffle } from './common.js';
import { CONTENT } from '../content.js';

export const answerOf = (q) => q.a[q.ok];
/** boards of at most 5 pairs; two questions with the same answer never share a board (every pair is the only match, review r1) */
export function boards(units, rnd = Math.random) {
  const qs = shuffle(units, rnd).slice(0, 10);
  const n = qs.length <= 5 ? 1 : 2, per = Math.ceil(qs.length / n);
  const B = Array.from({ length: n }, () => []);
  for (const q of qs) {
    const k = B.findIndex((b) => b.length < per && !b.some((x) => answerOf(x) === answerOf(q)));
    (k >= 0 ? B[k] : B.reduce((a, b) => (a.length <= b.length ? a : b))).push(q);
  }
  return B.filter((b) => b.length);
}
/** review r1 (a board of 3–4 pairs was too easy): the answer column is filled up to 5 cards with "decoy" answers, taken from the
 *  wrong options of the board's own verified questions, never equal to any right answer on the board */
export function decoys(qs, rnd = Math.random, level = qs) {
  // never a right answer of the level, and never a text the hand-audited veto list (content/midrash/decoys.json) bars next to a
  // question on this board (a decoy that could be read as right for another question, review r2)
  const right = new Set(level.map(answerOf));
  const veto = new Set(qs.flatMap((q) => (CONTENT.veto || {})[q.id] || []));
  const pool = [...new Set(qs.flatMap((q) => q.a.filter((_, i) => i !== q.ok)))].filter((t) => !right.has(t) && !veto.has(t));
  return shuffle(pool, rnd).slice(0, Math.max(0, 5 - qs.length));
}

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const S = shell(root, { title: o.title || 'שמות', sub: o.sub || '', purseBar: o.purseBar, sfx, cls: 'ms' });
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
    const m = S.main; m.innerHTML = '';
    S.msg('');
    const board = el('div', 'ms-board');
    const cq = el('div', 'ms-col'), ca = el('div', 'ms-col');
    for (const q of qs) cq.appendChild(card(q, 'q', q.q));
    const D = decoys(qs, Math.random, all);
    for (const x of shuffle([...qs.map((q) => ({ q, t: answerOf(q) })), ...D.map((t) => ({ q: null, t }))])) ca.appendChild(card(x.q, 'a', x.t));
    if (qs.length + D.length > 4) ca.classList.add('two');   // 5 answers: two short columns, every card stays ≥ 44 px tall
    if (D.length) S.q(`חברו כל שאלה לתשובה שלה<small>לוח ${bi + 1} מתוך ${B.length} · ${D.length === 1 ? 'תשובה אחת' : D.length + ' תשובות'} בלי זוג: היזהרו!</small>`);
    board.append(cq, ca); m.appendChild(board);
    prog();
  }
  function card(q, side, text) {
    const b = btn('ms-c ' + side, esc(text), () => tap(b), { sfx });
    b.dataset.q = q ? q.id : ''; b.dataset.side = side; b.dataset.text = text; b._q = q; if (!q) b.dataset.decoy = '1';
    return b;
  }
  function tap(b) {
    if (b.classList.contains('gone') || b.classList.contains('ok')) return;
    S.msg('');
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
      if (!first.has(qc._q.id)) first.set(qc._q.id, false);   // only the question the child tried (testers, 28.12)
      for (const x of [qc, ac]) { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); }
      sfx('no'); haptic(40);
      S.msg('לא זוג. נסו שוב: הכרטיסים נשארים במקומם.', 'no');
      prog();
    }
  }
  async function next() {
    // the decoys left on the board fold away with a tag (Gemini r2: the child sees why two cards stayed)
    const left = [...S.main.querySelectorAll('.ms-c[data-decoy="1"]')];
    if (left.length) { for (const d of left) d.classList.add('decoy'); await sleep(900); }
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
