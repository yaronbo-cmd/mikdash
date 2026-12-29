/* ── m147 גל 1 ── games/seder.js — "סדר העבודה" (spec §3.3: Timeline, Asmodee). A chain across the screen; one card at a time from
 * the deck; tap the gap it belongs in. Right = it stays. Wrong = it goes back to the bottom of the deck and the right gap flashes.
 * First attempt only: a card is right only if its first placement was. Every chain comes from one verified item whose own sentence
 * states the order (tools/midrash-content.mjs checks it); a finished chain shows that sentence and its source.
 *   run(root, { units: [chain], only?: Set(card ids), sfx, haptic, purseBar, title, sub }) → Promise<{ results } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, proof, shuffle } from './common.js';
import * as D from '../data.js';

export const cardId = (ch, k) => `${ch.id}#${k}`;
/** where card k may go among the placed indices (sorted): the gap index g such that placed[g-1] < k < placed[g] */
export function rightGap(placed, k) { let g = 0; while (g < placed.length && placed[g] < k) g++; return g; }

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const S = shell(root, { title: o.title || 'סדר העבודה', sub: o.sub || '', purseBar: o.purseBar, sfx, cls: 'mq' });
  const chains = o.units || [];
  const first = new Map(), given = new Set();
  const allIds = chains.flatMap((ch) => ch.steps.map((_, k) => cardId(ch, k)));
  let ci = 0, placed = [], deck = [], busy = false;
  const prog = () => S.prog(allIds.map((id) => (first.has(id) ? (first.get(id) ? 'k' : 'p') : '')));
  try { globalThis.__M147W_SEDER = { chains, get ci() { return ci; }, get placed() { return placed; }, get deck() { return deck; }, rightGap }; } catch (e) { /* robots */ }

  let resolve;
  const done = new Promise((r) => { resolve = r; });
  S.left.then(() => { S.destroy(); resolve(null); });

  function start() {
    const ch = chains[ci];
    const n = ch.steps.length;
    // the anchor is given (Timeline starts with one card face up); review gal3 r1 (Gemini): a long chain (7+ steps) starts with
    // three anchors, one in each third, so a phone row never needs the whole chain built from one card
    const anchors = n >= 7 ? [0, 1, 2].map((t) => Math.floor((t * n) / 3) + ((Math.random() * Math.floor(n / 3)) | 0)) : [(Math.random() * n) | 0];
    placed = [...new Set(anchors)].sort((a, b) => a - b); placed0 = new Set(placed); lastNew = -1;
    for (const k of placed) { first.set(cardId(ch, k), true); given.add(cardId(ch, k)); }
    deck = shuffle([...Array(n).keys()].filter((k) => !placed0.has(k)));
    S.q(`${esc(ch.title)}<small>שרשרת ${ci + 1} מתוך ${chains.length} · נגעו ברווח שבו הקלף שלמטה נכנס</small>`);
    S.msg('');
    draw(); prog();
  }
  function draw(hot) {
    const ch = chains[ci];
    const m = S.main; m.innerHTML = '';
    const w = el('div', 'mq-wrap');
    // RTL: the chain reads right → left, "from" on the right
    // review r1: the direction is a labelled arrow from "from" (right) to "to" (left)
    w.appendChild(el('div', 'mq-ends', `<span>${esc(ch.from || '')}</span><i></i><span>${esc(ch.to || '')}</span>`));
    const row = el('div', 'mq-row' + (placed.length > 5 ? ' many' : ''));
    for (let g = 0; g <= placed.length; g++) {
      const gap = btn('mq-gap' + (hot === g ? ' hot' : ''), '+', () => put(g), { sfx, label: 'רווח ' + (g + 1) });
      gap.dataset.gap = g; row.appendChild(gap);
      if (g < placed.length) { const k = placed[g]; const c = el('div', 'mq-card' + (g === lastNew ? ' new' : '') + (placed0.has(k) ? ' anchor' : ''), esc(ch.steps[k])); c.dataset.k = k; row.appendChild(c); }
    }
    w.appendChild(row);
    const dk = el('div', 'mq-deck');
    if (deck.length) { dk.appendChild(el('div', 'mq-draw', esc(ch.steps[deck[0]]))); dk.appendChild(el('div', 'mq-left', `עוד ${deck.length - 1} בחפיסה`)); }
    w.appendChild(dk);
    m.appendChild(w);
  }
  let lastNew = -1, placed0 = new Set();
  async function put(g) {
    if (busy || !deck.length) return;
    const ch = chains[ci], k = deck[0], id = cardId(ch, k), want = rightGap(placed, k);
    if (g === want) {
      if (!first.has(id)) first.set(id, true);
      deck.shift(); placed.splice(g, 0, k); lastNew = g;
      sfx('lock'); haptic(15);
      draw(); prog();
      const c = S.main.querySelector(`.mq-card[data-k="${k}"]`); if (c) S.burst(c, { n: 16 });
      S.msg('');
      if (!deck.length) { busy = true; await sleep(500); return chainDone(); }
    } else {
      if (!first.has(id)) first.set(id, false);
      busy = true;
      sfx('no'); haptic(40);
      const d = S.main.querySelector('.mq-draw'); if (d) { d.classList.remove('no'); void d.offsetWidth; d.classList.add('no'); }
      S.msg('לא שם. הרווח הנכון מהבהב: שימו שם את אותו קלף.', 'no');
      prog();
      await sleep(350);
      // testers 28.12: the same card stays in the hand and its gap glows until it is placed (the hint used to outlive its card)
      draw(want); busy = false;
    }
  }
  async function chainDone() {
    const ch = chains[ci], it = D.item(ch.item);
    const clean = ch.steps.every((_, k) => first.get(cardId(ch, k)));
    if (clean) { try { S.fx && S.fx.rays(true); } catch (e) { /* */ } sfx('perfect'); }
    await proof(S.scr, { head: clean ? 'השרשרת שלמה, בלי טעות!' : 'השרשרת שלמה', sfx, go: ci + 1 < chains.length ? 'לשרשרת הבאה' : 'סיום',
      // review r1: not only the chain and the source: the sentence that sets the order and what the source proves
      rows: [{ ok: true, title: `${ch.title}: ${ch.steps.join(' ← ')}`, text: (clean ? '' : `התבלבלו כאן: ${ch.steps.filter((_, k) => !first.get(cardId(ch, k))).join(', ')} · `) + (it ? `${it.he}${it.proves ? ` · מה המקור מוכיח: ${it.proves}` : ''}` : ''), source: ch.source }] });
    try { S.fx && S.fx.rays(false); } catch (e) { /* */ }
    ci++; placed0 = new Set(); lastNew = -1; busy = false;
    if (ci < chains.length) return start();
    S.destroy();
    // the anchor of each chain was given, not decided: it is not scored
    const results = [];
    for (const c of chains) for (let k = 0; k < c.steps.length; k++) { const id = cardId(c, k); if (given.has(id)) continue; results.push({ id, ok: first.get(id) === true }); }
    resolve({ results });
  }
  if (!chains.length) { S.destroy(); return Promise.resolve(null); }
  start();
  return done;
}
