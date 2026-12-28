/* ── m147 גל 2 ── games/shearim.js — "השערים של זבחים" (spec §3.4). Review round 1 (ChatGPT): presented honestly as what it is, a
 * TRIPLES PUZZLE (the triple confirmation of Return of the Obra Dinn), not a Zoombinis sort by one shared rule: each card has its own
 * gates, and the screen says that the FIRST submission is the score (trying the 27 combinations afterwards only teaches, it never pays).
 * Each card (a verified miyun question: a korban, an animal, a rule case) stands before its gates (the question's own options, shuffled);
 * the child leads every card of the triple through one gate, then submits the triple. No gate ever says "right" on a single card:
 * three right decisions lock together with a sound (Obra Dinn locks fates in threes and never says which one is wrong). A triple that
 * is not all right: "לא כל השלוש נכונות" and nothing more; every choice stays and can be changed.
 * First attempt (§3): the FIRST submission of a triple decides its three items (not locked then = all three wrong for the score).
 * The book (§3.4 "ללמוד את הכלל לפני ההצבה"): a card's book opens its verified entry and source at any moment; a hint taken = that
 * item wrong for the score (§3), and the book says so before it opens.
 *   run(root, { units: [question], sfx, haptic, purseBar, title, sub }) → Promise<{ results } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, proof, shuffle } from './common.js';
import * as D from '../data.js';

/** a round: at most 9 cards in triples; a remainder of 1 borrows from the triple before it (… 3, 2, 2), so no card is ever alone */
export function triples(units, rnd = Math.random) {
  const qs = shuffle(units, rnd).slice(0, 9);
  const T = [];
  for (let i = 0; i < qs.length; i += 3) T.push(qs.slice(i, i + 3));
  if (T.length > 1 && T[T.length - 1].length === 1) { const last = T.pop(), prev = T.pop(); T.push(prev.slice(0, 2), [prev[2], ...last]); }
  return T;
}
/** the gates of a card: its options in a fresh order (the content stores the right one first) */
export const gatesOf = (q, rnd = Math.random) => shuffle(q.a.map((t, i) => ({ t, ok: i === q.ok })), rnd);
const TOKEN = { 4: '#C98A4A', 5: '#C8321E', 7: '#2E8B57', 11: '#2E6FD8' };

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const S = shell(root, { title: o.title || 'השערים', sub: o.sub || '', purseBar: o.purseBar, sfx, cls: 'mz' });
  const T = triples(o.units || []);
  const all = T.flat();
  const G = new Map(all.map((q) => [q.id, gatesOf(q)]));
  const first = new Map(), hint = new Set();
  let ti = 0, pick = new Map(), tries = 0, busy = false;
  const prog = () => S.prog(all.map((q) => (first.has(q.id) ? (first.get(q.id) ? 'k' : 'p') : (T[ti] || []).includes(q) ? 'now' : '')));
  try { globalThis.__M147W_SHEARIM = { triples: T, gates: G, get ti() { return ti; }, get pick() { return pick; } }; } catch (e) { /* robots */ }

  let resolve;
  const done = new Promise((r) => { resolve = r; });
  S.left.then(() => { S.destroy(); resolve(null); });

  function draw() {
    const qs = T[ti]; pick = new Map(); tries = 0;
    S.q(`חידת ${qs.length === 3 ? 'שלשות' : 'זוגות'}: הובילו כל אחד לשער שלו<small>${qs.length === 3 ? 'שלשה' : 'זוג'} ${ti + 1} מתוך ${T.length} · ${qs.length === 3 ? 'השלושה נבדקים' : 'השניים נבדקים'} יחד ושער לא אומר ״נכון״ לבד · ההגשה הראשונה קובעת את הניקוד, אחריה מתקנים כדי ללמוד ${o.noHints ? ' · במבחן אין ספר' : ' · 📖 = הספר'}</small>`);
    S.msg('');
    const m = S.main; m.innerHTML = '';
    const row = el('div', 'mz-row'); row.style.setProperty('--n', qs.length);
    for (const q of qs) row.appendChild(column(q));
    const bar = el('div', 'mz-bar');
    bar.appendChild(btn('mz-go off', qs.length === 3 ? 'הגישו את השלשה' : 'הגישו את הזוג', submit, { sfx, id: 'shearim-go' }));
    m.append(row, bar);
    prog();
  }
  function column(q) {
    const it = D.item(q.item) || {};
    const c = el('div', 'mz-col'); c.dataset.q = q.id;
    const card = el('div', 'mz-card');
    card.innerHTML = `<i class="mz-tok" style="--tc:${TOKEN[it.group] || '#8A6A40'}"></i><span>${esc(q.q)}</span>`;
    // review gal3 r3 (ChatGPT): a test with no hints (the Yom Kippur test) has no book at all
    if (!o.noHints) card.appendChild(btn('mz-book', '📖', () => book(q, card), { sfx, label: 'הספר', id: `shearim-book-${q.id}` }));
    const gs = el('div', 'mz-gates');
    G.get(q.id).forEach((g, k) => {
      const b = btn('mz-gate', `<span>${esc(g.t)}</span>`, () => choose(q, k, gs), { sfx, id: `shearim-${q.id}-${k}` });
      b.dataset.k = k;
      gs.appendChild(b);
    });
    c.append(card, gs);
    return c;
  }
  function choose(q, k, gs) {
    if (busy || first.get(q.id) === true && gs.classList.contains('lock')) return;
    if (gs.classList.contains('lock')) return;
    pick.set(q.id, k);
    if (tries) S.msg('');
    for (const b of gs.children) b.classList.toggle('in', +b.dataset.k === k);
    const go = S.main.querySelector('.mz-go');
    go.classList.toggle('off', pick.size < T[ti].length);
    haptic(8);
  }
  async function book(q, card) {
    if (o.noHints) return;   // the book is closed in a test with no hints, not only hidden
    const it = D.item(q.item) || {};
    if (!hint.has(q.id) && !first.has(q.id)) {
      const ok = await ask(`לפתוח את הספר על ״${esc(q.q)}״?<small>אפשר ללמוד ממנו בכל רגע. פריט שפתחו לו את הספר לא נספר בציון של הסיבוב, אבל הוא נכנס לחזרה ונלמד.</small>`);
      if (!ok) return;
      hint.add(q.id); card.classList.add('hinted');
    }
    const w = el('div', 'mg-proof');
    w.innerHTML = `<div class="mg-pcard mz-bk"><h3>📖 הספר</h3><p>${esc(it.he || '')}</p>${it.more ? `<p class="mz-more">${esc(it.more)}</p>` : ''}<small>${esc(it.source || q.source || '')}</small></div>`;
    w.querySelector('.mg-pcard').appendChild(btn('mg-pgo', 'חזרה לשערים', () => w.remove(), { sfx }));
    S.scr.appendChild(w);
  }
  function ask(html) {
    return new Promise((res) => {
      const w = el('div', 'mg-proof');
      w.innerHTML = `<div class="mg-pcard mz-ask"><h3>${html}</h3><div class="mz-two"></div></div>`;
      const two = w.querySelector('.mz-two');
      two.append(btn('mg-pgo', 'פתחו את הספר', () => { w.remove(); res(true); }, { sfx, id: 'shearim-book-yes' }), btn('mg-pgo mz-no', 'לא עכשיו', () => { w.remove(); res(false); }, { sfx }));
      S.scr.appendChild(w);
    });
  }
  async function submit() {
    const qs = T[ti];
    if (busy || pick.size < qs.length) { if (pick.size < qs.length) S.msg(`הובילו קודם ${qs.length === 3 ? 'את שלושתם' : 'את שניהם'} לשערים.`, 'info'); return; }
    busy = true; tries++;
    const okAll = qs.every((q) => G.get(q.id)[pick.get(q.id)].ok);
    if (tries === 1) for (const q of qs) first.set(q.id, okAll && !hint.has(q.id));
    const cols = [...S.main.querySelectorAll('.mz-col')];
    if (okAll) {
      for (const c of cols) { c.querySelector('.mz-gates').classList.add('lock'); c.classList.add('lock'); S.burst(c, { n: 22 }); }
      sfx('lock'); haptic(20);
      S.msg(qs.length === 3 ? 'השלשה ננעלה!' : 'הזוג ננעל!', 'ok');
      prog();
      await sleep(1100);
      busy = false; ti++;
      if (ti < T.length) return draw();
      return end();
    }
    for (const c of cols) { c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); }
    sfx('no'); haptic(40);
    S.msg(`לא כל ה${qs.length === 3 ? 'שלוש' : 'שתיים'} נכונות. לא נאמר איזו: הבחירות נשארות, אפשר לשנות ולהגיש שוב.${tries === 1 ? ' (הציון של השלשה כבר נקבע; עכשיו לומדים.)' : ''}`, 'no');
    prog(); busy = false;
  }
  async function end() {
    const clean = all.every((q) => first.get(q.id));
    if (clean) { S.msg('כל השערים בניסיון ראשון!', 'ok'); try { S.fx && S.fx.rays(true); } catch (e) { /* */ } sfx('perfect'); await sleep(900); try { S.fx && S.fx.rays(false); } catch (e) { /* */ } }
    const missed = all.filter((q) => !first.get(q.id));
    if (missed.length) await proof(S.scr, { head: 'מה למדנו', sfx, rows: missed.map((q) => ({ ok: false, title: `${q.q} ← ${q.a[q.ok]}`, text: q.ex, source: q.source })) });
    S.destroy();
    resolve({ results: all.map((q) => ({ id: q.id, ok: first.get(q.id) === true })) });
  }
  if (!all.length) { S.destroy(); return Promise.resolve(null); }
  draw();
  return done;
}

export const SHEARIM_CSS = `
/* השערים */
.mz-row{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:10px;height:calc(100% - 52px)}
.mz-col{display:flex;flex-direction:column;gap:6px;min-height:0;border-radius:16px;padding:6px;background:#FFF9EC80;transition:background .3s}
.mz-col.no{animation:mg-shake .35s}.mz-col.lock{background:#E6F6E2}
.mz-card{position:relative;display:flex;align-items:center;gap:8px;min-height:56px;flex:none;padding:6px 10px 6px 40px;border-radius:14px;background:linear-gradient(#FFF6DE,#EED9A6);box-shadow:0 3px 0 #B89A60;font-size:14px;font-weight:900;line-height:1.25}
.mz-card.hinted::after{content:'רמז';position:absolute;top:-8px;inset-inline-start:8px;background:#8A6A40;color:#fff;font-size:10px;border-radius:7px;padding:0 6px;line-height:15px}
.mz-tok{flex:none;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,var(--tc) 60%);box-shadow:0 2px 0 #0004;transition:transform .45s cubic-bezier(.3,1.5,.5,1)}
.mz-book{position:absolute;left:4px;top:50%;margin-top:-17px;width:34px;height:34px;border-radius:50%;border:0;background:#FFF9EC;box-shadow:0 2px 0 #B89A60;font-size:16px;padding:0}
.mz-gates{flex:1;display:flex;flex-direction:row;gap:5px;min-height:0;align-items:stretch}
.mz-gate{flex:1 1 0;min-width:0;min-height:60px;position:relative;border:0;border-radius:40px 40px 6px 6px;padding:14px 5px 6px;font:inherit;font-size:13px;font-weight:800;line-height:1.2;color:#3A2A18;background:linear-gradient(#EDE3CF,#D4C3A0);box-shadow:inset 0 0 0 3px #B39A6C,0 3px 0 #8A7448;display:flex;align-items:center;justify-content:center;text-align:center}
.mz-gate span{position:relative;z-index:1}
.mz-gate.in{background:linear-gradient(#FFE9A8,#F2C24A);box-shadow:inset 0 0 0 3px #C77A0A,0 3px 0 #8A5208;transform:translateY(-1px)}
.mz-gate.in::before{content:'';position:absolute;left:50%;top:3px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#7A4A06;box-shadow:0 0 0 3px #FFF6C8}
.mz-gates.lock .mz-gate:not(.in){opacity:.35}.mz-gates.lock .mz-gate.in{background:linear-gradient(#CFF2C8,#7ED08A);box-shadow:inset 0 0 0 3px #2E8B57}
.mz-bar{display:flex;justify-content:center;padding-top:6px}
.mz-go{min-height:44px;padding:0 30px;border-radius:22px;border:0;font:inherit;font-weight:900;font-size:16px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
.mz-go.off{background:#DCD2BE;color:#7A6E58;box-shadow:0 3px 0 #A89A7C}
.mz-bk p{margin:0 0 8px;font-size:15px;line-height:1.5;text-align:right}.mz-bk .mz-more{font-size:13px;color:#5A4430}.mz-bk small{display:block;color:#8A6A40;margin-bottom:8px}
.mz-ask h3{font-size:16px;line-height:1.4}.mz-ask h3 small{display:block;font-size:13px;font-weight:700;color:#5A4430;margin-top:4px}.mz-two{display:flex;gap:10px;justify-content:center}.mz-no{background:#E9E2D2!important;box-shadow:0 3px 0 #A89A7C!important}
`;
