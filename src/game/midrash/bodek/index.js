/* ── m147 ── bodek/index.js — "בודק המומים" (spec §3.6; copied from Papers, Please, with no money and no clock).
 * A round = 9 animals = 3 triples (Obra Dinn: a triple is checked as a whole and never says which one is wrong).
 * Per animal: inspect the parts (hotspots on the 3D animal → the loupe → a finding), then either
 *   "סמן סתירה": tap two things that contradict (a line of the note, a finding, a clause of the book) → the "פסול" stamp with that reason
 *   "כשר": enabled only when every check on the list is lit ("no contradiction I know of" is not kasher)
 * Then "הגש את השלשה". The first submission of each triple is its score (model.tripleResults).
 *   run(root, { level, seed, sfx, haptic }) → Promise<{ results, triples, cases }>
 * ──────────────────────────────────────────────────────────────────────────── */
import * as R from './rules.js';
import { createView } from './view3d.js';
import { loupeSvg } from './loupe.js';
import { el, btn, esc, sleep } from '../../ulam/kit.js';

/** the clauses that speak about each check (the book drawer lists them first after that check) */
const REL = { min: ['minim'], shalem: ['tamim', 'of'], zachar: ['olah', 'chatat', 'asham', 'shlamim'], gil: ['kevesh', 'egel', 'yom8', 'palgas'], ozen: ['ozen'], ayin: ['ayin'], chotem: ['chotem'], zanav: ['zanav', 'egelzanav'], regel: ['regel'], or: ['over'], keren: ['keren'] };
/** the book's chapters (a child reads a short chapter, not 19 rules in a row) */
const CHAPTERS = [['כללי', ['minim', 'tamim', 'of']], ['איזה קרבן ממה', ['olah', 'chatat', 'asham', 'shlamim']], ['שמות וגילים', ['kevesh', 'egel', 'yom8', 'palgas']], ['מומים בגוף', ['ozen', 'ayin', 'chotem', 'zanav', 'regel', 'over', 'egelzanav', 'keren']]];
const NOTE_HE = { korban: 'הקרבן', min: 'הבהמה', zachar: 'זכר או נקבה', gil: 'הגיל' };
const tokHe = (t, c) => {
  const [k, v] = [t.slice(0, 1), t.slice(2)];
  if (k === 'n') return 'בפתק: ' + noteLine(c, v);
  if (k === 'f') return 'בבדיקה: ' + (c.found[v] ? c.found[v].text : R.CHECK_HE[v]);
  return 'בספר: ' + R.CLAUSE[v].t;
};
function noteLine(c, f) {
  const n = c.note;
  if (f === 'korban') return n.korban;
  if (f === 'min') return n.min;
  if (f === 'zachar') return n.male ? 'זכר' : 'נקבה';
  if (f === 'gil') return n.age == null ? '' : R.ageHe(n.age);
  return '';
}

/** a pair of the note against the animal itself: the note is wrong, the animal is not unfit */
const noteOnly = (pair) => !!pair && pair.some((t) => t.startsWith('n:')) && pair.some((t) => t.startsWith('f:'));
/** the reason to tell: a real rule before a wrong note */
const mainPair = (P) => P.find((p) => !noteOnly(p)) || P[0];
export function run(root, o = {}) {
  const lv = o.level || 1, seed = o.seed || ((Date.now() / 1000) | 0);
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const cases = R.makeRound(lv, seed, 9);
  for (const c of cases) { c.found = {}; c.ageHe = R.ageHe(c.age); c.dec = null; c.checks = R.checksFor(lv, c.kind); }
  const triples = [0, 1, 2].map((t) => ({ ids: cases.slice(t * 3, t * 3 + 3).map((c) => c.id), firstOk: null, locked: false, tries: 0 }));
  let tri = 0, cur = 0, mark = null, view = null, done = null;
  try { globalThis.__M147_BODEK = { cases, triples, lv, R, get tri() { return tri; }, get cur() { return cur; } }; } catch (e) { /* robots only */ }
  const scr = el('div', 'mb-scr');
  root.appendChild(scr);
  scr.innerHTML = `
    <div class="mb-top"><div class="mb-title">בודק המומים <b>רמה ${lv}</b></div><div class="mb-tri"></div><div class="mb-purse"></div></div>
    <div class="mb-main">
      <section class="mb-stage"><div class="mb-animal"><div class="mb-loupe" hidden></div><div class="mb-far" hidden></div></div><div class="mb-tabs"></div><div class="mb-checks"></div></section>
      <section class="mb-book" hidden><h3>ספר הבדיקה <small>${R.BOOK.filter((q) => q.lv <= lv).length} סעיפים</small></h3><div class="mb-clauses"></div></section>
      <section class="mb-desk"><div class="mb-note"></div><h4>ממצאים</h4><div class="mb-found"></div><div class="mb-stamp"></div><div class="mb-acts"></div></section>
    </div>
    <div class="mb-msg" hidden></div>`;
  const $ = (s) => scr.querySelector(s);
  if (o.purseBar) try { o.purseBar($('.mb-purse')); } catch (e) { /* */ }
  const close = btn('mb-x', '✕', () => finish(true), { label: 'יציאה' }); $('.mb-top').appendChild(close);
  // the book is a drawer (the stage keeps the screen): a tab on the stage's edge opens it; mark mode opens it by itself
  const bookBtn = btn('mb-bookbtn', '<b>ספר הבדיקה</b><small>סעיפים ומקורות</small>', () => openBook(!bookOpen), { sfx });
  $('.mb-stage').appendChild(bookBtn);
  let bookOpen = false, lastCk = null;
  function openBook(on) {
    bookOpen = !!on; $('.mb-book').hidden = !bookOpen; bookBtn.classList.toggle('on', bookOpen);
    if (bookOpen) {
      // what speaks about the last check comes first, lit
      const rel = new Set(REL[lastCk] || []), L = $('.mb-book');
      let first = null;
      for (const e of L.querySelectorAll('.mb-cl')) { const on = rel.has(e.dataset.tok.slice(2)); e.classList.toggle('rel', on); if (on && !first) first = e; }
      L.scrollTop = first ? Math.max(0, first.offsetTop - 40) : 0;
    }
  }

  // the book (opened clauses only), tappable in mark mode; a long press / tap outside mark mode shows its source
  const book = R.BOOK.filter((c) => c.lv <= lv);
  const bookIds = new Set(book.map((q) => q.id));
  for (const [title, ids] of CHAPTERS) {
    const here = ids.filter((id) => bookIds.has(id));
    if (!here.length) continue;
    $('.mb-clauses').insertAdjacentHTML('beforeend', `<h4 class="mb-ch">${title}</h4>`);
    for (const id of here) {
    const cl = R.CLAUSE[id], i = book.indexOf(cl);
    const b = el('button', 'mb-cl' + (cl.lv === lv && lv > 1 ? ' new' : ''), `<span>${esc(cl.t)}</span><small>${esc(cl.source)}</small>`, { type: 'button', 'data-tok': 'b:' + cl.id, 'data-i': String(i) });
    b.addEventListener('click', () => tapTok('b:' + cl.id, b));
    $('.mb-clauses').appendChild(b);
    }
  }
  function c() { return cases[tri * 3 + cur]; }
  function drawTri() {
    $('.mb-tri').innerHTML = triples.map((t, i) => `<span class="mb-t ${t.locked ? 'lock' : i === tri ? 'now' : ''}">${[0, 1, 2].map((j) => { const x = cases[i * 3 + j]; return `<i class="${x.dec ? (x.dec.verdict === 'kasher' ? 'k' : 'p') : ''}"></i>`; }).join('')}</span>`).join('');
    $('.mb-tabs').innerHTML = '';
    [0, 1, 2].map((j) => {
      const x = cases[tri * 3 + j];
      const nDone = x.checks.filter((q) => x.found[q]).length;
      const b = btn('mb-tab' + (j === cur ? ' on' : '') + (x.dec ? ' dec' : ''), `בהמה ${tri * 3 + j + 1}${x.dec ? (x.dec.verdict === 'kasher' ? ' · כשר ✓' : noteOnly(x.dec.pair) ? ' · פתק שגוי' : ' · פסול ✗') : ` <small>${nDone}/${x.checks.length}</small>`}`, () => { cur = j; load(); }, { sfx });
      $('.mb-tabs').appendChild(b); return b;
    });
  }
  function load() {
    const x = c(); mark = null;
    if (view) view.dispose();
    view = createView($('.mb-animal'), { kind: x.kind, onSpot: (id) => inspect(id), onFar: (n) => { const F = $('.mb-far'); F.hidden = !n; F.textContent = `↻ סובב: עוד ${n} ${n === 1 ? 'נקודה' : 'נקודות'} בצד השני`; } });
    if (!x.seen) { x.seen = 1; view.walkIn(); sfx('ui'); }
    drawTri(); drawNote(); drawChecks(); drawFound(); drawActs(); drawStamp();
    $('.mb-loupe').hidden = true;
  }
  function drawNote() {
    const x = c(), n = x.note;
    const lines = ['korban', 'min', 'zachar', 'gil'].filter((f) => !(f === 'gil' && n.age == null) && !(f === 'zachar' && lv < 2 && !R.KIND[x.kind].bird ? false : false));
    $('.mb-note').innerHTML = `<div class="mb-paper"><b>פתק הבעלים</b>${lines.map((f) => `<button type="button" class="mb-nl" data-tok="n:${f}"><em>${NOTE_HE[f]}:</em> ${esc(noteLine(x, f))}</button>`).join('')}</div>`;
    $('.mb-note').querySelectorAll('.mb-nl').forEach((b) => b.addEventListener('click', () => tapTok(b.dataset.tok, b)));
  }
  function drawChecks() {
    const x = c();
    $('.mb-checks').innerHTML = `<span class="mb-cl-h">לבדוק:</span>` + x.checks.map((k, i) => `<button type="button" class="mb-ck ${x.found[k] ? 'on' : ''}" data-ck="${k}"><i>${x.found[k] ? '✓' : i + 1}</i>${esc(R.CHECK_HE[k])}</button>`).join('');
    $('.mb-checks').querySelectorAll('.mb-ck').forEach((b) => b.addEventListener('click', () => { view.focus(b.dataset.ck); inspect(b.dataset.ck); }));
    view.setSpots(x.checks.map((k, i) => ({ id: k, label: String(i + 1), done: !!x.found[k] })));
  }
  function drawFound() {
    const x = c();
    $('.mb-found').innerHTML = x.checks.filter((k) => x.found[k]).map((k) => `<button type="button" class="mb-f" data-tok="f:${k}">${esc(x.found[k].text)}</button>`).join('') || '<p class="mb-empty">גע בנקודות שעל הבהמה כדי לבדוק אותה</p>';
    $('.mb-found').querySelectorAll('.mb-f').forEach((b) => b.addEventListener('click', () => tapTok(b.dataset.tok, b)));
  }
  function inspect(k) {
    const x = c();
    if (mark) return;
    const f = R.finding(x, k);
    const first = !x.found[k];
    lastCk = k; if (bookOpen) openBook(false);
    x.found[k] = f;
    const L = $('.mb-loupe');
    L.innerHTML = `<div class="mb-lens">${loupeSvg(k, x, f.flaw)}</div><p>${esc(f.text)}</p>`;
    L.hidden = false; L.classList.remove('pop'); void L.offsetWidth; L.classList.add('pop');
    view.shift((L.offsetWidth + 6) / 2);
    const cl = btn('mb-lx', 'סגור', () => { L.hidden = true; view.shift(0); view.home(); }, { sfx }); L.appendChild(cl);
    if (first) { sfx('tick'); haptic(8); }
    if (x.dec && x.dec.verdict === 'kasher') { /* the checks only grow */ }
    drawChecks(); drawFound(); drawActs(); drawTri();
    if (first) { const D = $('.mb-desk'); D.scrollTop = D.scrollHeight; }
  }
  function drawActs() {
    const x = c(), all = x.checks.every((k) => x.found[k]);
    const A = $('.mb-acts'); A.innerHTML = '';
    A.appendChild(btn('mb-mark' + (mark ? ' on' : ''), mark ? 'ביטול סימון' : 'סמן סתירה', () => { mark = mark ? null : []; scr.classList.toggle('marking', !!mark); clearSel(); drawActs(); openBook(!!mark); msg(mark ? 'גע בשני דברים שסותרים זה את זה: שורה בפתק, ממצא, או סעיף בספר. זהירות: סימון שגוי מבטל את ״ניסיון ראשון״ של השלשה.' : '', 'top'); }, { sfx }));
    const k = btn('mb-kasher' + (all ? '' : ' off'), all ? 'חותמת כשר' : `כשר (עוד ${x.checks.filter((q) => !x.found[q]).length} בדיקות)`, () => {
      if (!all) { msg('קודם בודקים הכול: כשר רק אחרי שכל הבדיקות ברשימה נעשו'); sfx('no'); return; }
      x.dec = { verdict: 'kasher', checked: x.checks.slice() }; stamp(); }, { sfx });
    A.appendChild(k);
  }
  function clearSel() { scr.querySelectorAll('.sel').forEach((e) => e.classList.remove('sel')); }
  function tapTok(t, elx) {
    if (!mark) { if (t.startsWith('b:')) { const cl = R.CLAUSE[t.slice(2)]; msg(`${cl.t} (${cl.source})`); } return; }
    if (mark.includes(t)) { mark = mark.filter((z) => z !== t); elx.classList.remove('sel'); return; }
    mark.push(t); elx.classList.add('sel'); sfx('tick');
    if (mark.length === 2) {
      const x = c(), pair = mark.slice();
      mark = null; scr.classList.remove('marking');
      if (!R.contradictions(x, lv).some((p) => R.samePair(p, pair))) {
        // Papers, Please: "no discrepancy". Said at once, but the triple no longer counts as a first try (no free guessing)
        const T = triples[tri]; T.slip = true;
        sfx('no'); haptic(20);
        const hint = pair.find((q) => q.startsWith('f:'));
        msg(`אין סתירה: ״${tokHe(pair[0], x)}״ לא סותר את ״${tokHe(pair[1], x)}״.${hint ? ' חפש בספר סעיף שמדבר על ' + R.CHECK_HE[hint.slice(2)] + '.' : ''} (טעות סימון: השלשה כבר לא נחשבת בניסיון ראשון)`, 'bad');
        setTimeout(() => { clearSel(); drawActs(); openBook(false); }, 900);
        return;
      }
      x.dec = { verdict: 'pasul', pair }; openBook(false);
      setTimeout(() => { clearSel(); stamp(); }, 250);
    }
  }
  function stamp() {
    const x = c(); sfx('stamp'); haptic(30);
    scr.classList.remove('shake'); void scr.offsetWidth; scr.classList.add('shake');
    drawStamp(); drawTri(); drawActs(); msg('');
    // next undecided animal of the triple
    setTimeout(() => { const nx = [0, 1, 2].find((j) => !cases[tri * 3 + j].dec); if (nx != null && nx !== cur) { cur = nx; load(); } else drawSubmit(); }, 700);
  }
  function drawStamp() {
    const x = c(), S = $('.mb-stamp');
    if (!x.dec) { S.innerHTML = ''; drawSubmit(); return; }
    S.innerHTML = x.dec.verdict === 'kasher'
      ? `<div class="mb-st k">כשר</div><small>כל הבדיקות נעשו ונמצאו תקינות</small>`
      : `${noteOnly(x.dec.pair) ? '<div class="mb-st n">הפתק שגוי</div><small>חוזרים לבעלים לתקן את הפתק</small>' : '<div class="mb-st p">פסול</div>'}<small>${x.dec.pair.map((t) => esc(tokHe(t, x))).join('<br>מול ')}</small>`;
    drawSubmit();
    const D = $('.mb-desk'); requestAnimationFrame(() => { D.scrollTop = D.scrollHeight; });
  }
  function drawSubmit() {
    const all = [0, 1, 2].every((j) => cases[tri * 3 + j].dec) && triples[tri].last !== decKey();
    let b = scr.querySelector('.mb-submit');
    if (!all) { if (b) b.remove(); return; }
    if (!b) { b = btn('mb-submit', 'הגש את השלשה', submit, { sfx }); $('.mb-top').insertBefore(b, $('.mb-tri')); }
  }
  /** what the three decisions are now: after a mistake they stay, and the button comes back once one of them is changed */
  function decKey() { return JSON.stringify([0, 1, 2].map((j) => { const d = cases[tri * 3 + j].dec; return d && [d.verdict, d.pair]; })); }
  async function submit() {
    const T = triples[tri], three = [0, 1, 2].map((j) => cases[tri * 3 + j]);
    const ok = three.every((x) => R.judge(x, lv, x.dec));
    T.tries++;
    if (T.firstOk === null) T.firstOk = ok && !T.slip;
    scr.querySelector('.mb-submit')?.remove();
    if (ok) {
      T.locked = true; sfx('lock'); haptic(40);
      scr.classList.add('flash'); await sleep(700); scr.classList.remove('flash');
      await proof(three);
      if (tri < 2) { tri++; cur = 0; load(); msg(''); }
      else finish(false);
    } else {
      sfx('no'); haptic(20);
      msg(T.tries >= 2 ? 'עדיין לא. גע בבהמה ושנה את ההכרעה, או לגעת ב״הראה מה שגוי״ (השלשה כבר לא נספרת)' : 'לפחות הכרעה אחת שגויה. ההכרעות נשארו: גע בבהמה, ושנה רק את מה שצריך.', 'bad');
      if (T.tries >= 2 && !scr.querySelector('.mb-reveal')) scr.appendChild(btn('mb-reveal', 'הראה מה שגוי', () => reveal(), { sfx }));
      T.last = decKey(); load();
    }
  }
  const trapOf = (x) => { const f = Object.keys(x.flaws || {}).find((q) => R.FLAW[q] && R.FLAW[q].notMum); return f ? R.FLAW[f].clause : null; };
  /** the locked triple's proof: each animal, its verdict and the reason, with the source (spec: the child sees why) */
  function proof(three) {
    return new Promise((res) => {
      const rows = three.map((x, j) => {
        const P = R.contradictions(x, lv), full = { ...x, found: Object.fromEntries(x.checks.map((k) => [k, R.finding(x, k)])) };
        if (!P.length) return `<li class="k"><b>בהמה ${tri * 3 + j + 1}: כשרה</b><span>כל ${x.checks.length} הבדיקות תקינות${trapOf(x) ? '. שים לב: ' + esc(R.CLAUSE[trapOf(x)].t) + ' (' + esc(R.CLAUSE[trapOf(x)].source) + ')' : ''}</span></li>`;
        const M = mainPair(P), nt = noteOnly(M), cl = [...M].find((q) => q.startsWith('b:'));
        const why = M.filter((q) => !q.startsWith('b:')).map((q) => esc(tokHe(q, full))).join(' · ');
        return `<li class="${nt ? 'n' : 'p'}"><b>בהמה ${tri * 3 + j + 1}: ${nt ? 'הפתק שגוי' : 'פסולה'}</b><span><em>מה ראינו:</em> ${why}</span>${cl ? `<span><em>מה ההלכה:</em> ${esc(R.CLAUSE[cl.slice(2)].t)} (${esc(R.CLAUSE[cl.slice(2)].source)})</span>` : '<span><em>מה ההלכה:</em> הפתק והבהמה לא מתאימים: אי אפשר להקריב אותה בתור מה שכתוב</span>'}</li>`;
      });
      const box = el('div', 'mb-proof', `<div class="mb-pcard"><h3>השלשה ננעלה${triples[tri].firstOk ? ' בניסיון ראשון!' : ''}</h3><ul>${rows.join('')}</ul></div>`);
      box.querySelector('.mb-pcard').appendChild(btn('mb-pgo', tri < 2 ? 'לשלשה הבאה' : 'לסיכום', () => { box.remove(); res(); }, { sfx }));
      scr.appendChild(box);
    });
  }
  function reveal() {
    scr.querySelector('.mb-reveal')?.remove();
    const three = [0, 1, 2].map((j) => cases[tri * 3 + j]);
    const lines = three.map((x, j) => { const P = R.contradictions(x, lv), M = P.length ? mainPair(P) : null; return `בהמה ${tri * 3 + j + 1}: ${P.length ? (noteOnly(M) ? 'הפתק שגוי. ' : 'פסולה. ') + esc(tokHe(M[0], { ...x, found: Object.fromEntries(x.checks.map((k) => [k, R.finding(x, k)])) })) + ' מול ' + esc(tokHe(M[1], { ...x, found: Object.fromEntries(x.checks.map((k) => [k, R.finding(x, k)])) })) : 'כשרה: כל הבדיקות תקינות'}`; });
    msg(lines.join('<br>'), 'info', true);
  }
  function msg(t, kind = '', html = false) {
    const m = $('.mb-msg'); if (!t) { m.hidden = true; return; }
    m.hidden = false; m.className = 'mb-msg ' + kind; if (html) m.innerHTML = t; else m.textContent = t;
  }
  function finish(quit) {
    if (view) view.dispose();
    scr.remove();
    if (done) done(quit ? null : { triples, cases, level: lv, seed });
  }
  load();
  return new Promise((res) => { done = res; });
}
export const BODEK_CSS = `
.mb-scr{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#F6EBD3,#E6D2AA);color:#2E2014;font-family:"Heebo",sans-serif;direction:rtl;overflow:hidden}
.mb-top{display:flex;align-items:center;gap:12px;padding:6px 12px;background:linear-gradient(#5A3E22,#3E2A16);color:#FFF4D8;min-height:44px}
.mb-title{font-weight:900;font-size:17px}.mb-title b{font-weight:700;opacity:.8;margin-inline-start:6px}
.mb-tri{display:flex;gap:10px;margin-inline-start:auto}.mb-t{display:flex;gap:3px;padding:4px 6px;border-radius:10px;background:#00000030}.mb-t.now{background:#FFD45A40;outline:2px solid #FFD45A}.mb-t.lock{background:#5ABF6A60}
.mb-t i{width:10px;height:10px;border-radius:50%;background:#ffffff40}.mb-t i.k{background:#6FD07A}.mb-t i.p{background:#E0503A}
.mb-purse{min-width:120px}.mb-x{width:40px;height:40px;border-radius:50%;border:0;background:#ffffff22;color:#fff;font-size:18px}
.mb-main{position:relative;flex:1;display:grid;grid-template-columns:1fr 29%;gap:8px;padding:8px;min-height:0}
.mb-book{position:absolute;top:8px;bottom:8px;inset-inline-start:8px;width:min(44%,330px);z-index:4;animation:mb-slide .22s ease-out}.mb-book[hidden]{display:none}
.mb-book h3 small{font-weight:600;font-size:11px;color:#8A6A40;margin-inline-start:6px}
@keyframes mb-slide{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
.mb-bookbtn{position:absolute;top:8px;inset-inline-end:8px;z-index:3;min-height:44px;padding:4px 12px;border-radius:12px;border:0;background:#5A3E22;color:#FFF4D8;font:inherit;display:flex;flex-direction:column;align-items:center;line-height:1.1;box-shadow:0 3px 0 #2E1E0E}.mb-bookbtn b{font-size:13px}.mb-bookbtn small{font-size:10px;opacity:.8}.mb-bookbtn.on{background:#C8321E}
.mb-cl.rel{background:#FFE9A8;box-shadow:inset 4px 0 0 #E08A10;animation:mb-relf .9s ease-out 2}@keyframes mb-relf{30%{background:#FFD45A}}.mb-cl.new span::before{content:"חדש ";color:#C8321E;font-weight:900;font-size:11px}
.mb-far{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:#2E2014cc;color:#FFF4D8;font-size:12px;font-weight:800;padding:4px 12px;border-radius:12px;pointer-events:none;z-index:2;white-space:nowrap}.mb-far[hidden]{display:none}
.mb-ck i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#F2B620;color:#3A2304;font-size:11px;font-weight:900;margin-inline-end:5px}.mb-ck.on i{background:#5ABF6A;color:#fff}
.mb-tab small{font-weight:700;opacity:.75;font-size:11px}
.mb-proof{position:absolute;inset:0;z-index:8;background:#2E2014aa;display:flex;align-items:center;justify-content:center;animation:mb-pop .25s}
.mb-pcard{background:#FFF9EC;border-radius:18px;padding:12px 16px;max-width:82%;max-height:92%;overflow:auto;box-shadow:0 10px 30px #0008;text-align:center}
.mb-pcard h3{margin:0 0 6px;font-size:19px;font-weight:900;color:#2E8A3A}.mb-pcard ul{list-style:none;margin:0 0 8px;padding:0;text-align:right}
.mb-pcard li span{display:block}.mb-pcard li em{font-style:normal;font-weight:800;color:#6A4420}
.mb-pcard li{padding:6px 8px;border-radius:10px;margin-bottom:5px;font-size:14px;line-height:1.35}.mb-pcard li b{display:block;font-size:14px}.mb-pcard li.k{background:#E6F6E2}.mb-pcard li.p{background:#FCE6E0}
.mb-pgo{position:sticky;bottom:0;min-height:46px;padding:0 26px;border-radius:23px;border:0;font:inherit;font-weight:900;font-size:16px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
.mb-book,.mb-desk{background:#FFF9EC;border-radius:14px;box-shadow:0 2px 0 #C9B48A,0 6px 14px #0002;padding:8px;overflow:auto;min-height:0}
.mb-book h3,.mb-desk h4{margin:2px 4px 6px;font-size:15px;font-weight:900;color:#6A4420}
.mb-ch{margin:8px 4px 4px;font-size:12px;font-weight:900;color:#8A6A40;letter-spacing:.02em;border-bottom:1px solid #E7D5AE}
.mb-cl{display:block;width:100%;text-align:right;border:0;background:#F3E6C8;border-radius:10px;padding:7px 9px;margin:0 0 6px;font:inherit;font-size:14px;line-height:1.4;color:#2E2014;min-height:44px}
.mb-cl small{display:block;color:#8A6A40;font-size:11px;margin-top:2px}
.mb-stage{position:relative;display:flex;flex-direction:column;min-height:0}
.mb-animal{position:relative;flex:1;border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 30%,#FFF6DE,#D9C49A);box-shadow:inset 0 0 0 3px #C9B48A;touch-action:none}
.mb-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.mb-spots{position:absolute;inset:0;pointer-events:none}
.mb-spot{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border:0;background:none;pointer-events:auto;padding:0}
.mb-spot i{position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF3B0,#F2B620 60%,#A86A08);border:2px solid #fff;box-shadow:0 2px 6px #0006;animation:mb-pulse 1.6s ease-in-out infinite}
.mb-spot span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;color:#3A2304}
.mb-spot.done i{background:radial-gradient(circle at 35% 30%,#D8FFD0,#5ABF6A 60%,#2A7A34);animation:none}
.mb-spot.far{opacity:0;pointer-events:none}
@keyframes mb-pulse{50%{transform:scale(1.18)}}
.mb-tabs{display:flex;gap:6px;justify-content:center;padding:6px 0 2px}.mb-tab{min-height:40px;padding:0 12px;border-radius:18px;border:0;background:#E7D5AE;font:inherit;font-weight:800;font-size:13px}.mb-tab.on{background:#5A3E22;color:#FFF4D8}
.mb-checks{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;align-items:center;padding:4px 0}.mb-cl-h{font-weight:900;font-size:13px}
.mb-ck,.mb-tab{position:relative}.mb-ck::after,.mb-tab::after{content:"";position:absolute;inset:-3px -2px}
.mb-ck{border:0;border-radius:14px;background:#fff;padding:4px 10px;font:inherit;font-size:13px;font-weight:700;min-height:38px;box-shadow:0 1px 0 #C9B48A;display:inline-flex;align-items:center}.mb-ck.on{background:#CFEFC8;color:#1E5A26}
.mb-loupe{position:absolute;top:6px;bottom:6px;inset-inline-start:6px;width:min(44%,210px);background:#FFF9ECf2;border-radius:16px;box-shadow:0 8px 24px #0005;padding:6px;text-align:center;z-index:3;display:flex;flex-direction:column;align-items:center;gap:4px}
.mb-loupe[hidden]{display:none}
.mb-loupe.pop{animation:mb-pop .32s cubic-bezier(.3,1.6,.5,1)}.mb-lens{flex:1;min-height:0;max-width:100%;aspect-ratio:1;border-radius:50%;border:5px solid #8A6A40;overflow:hidden;box-shadow:inset 0 0 18px #0004}
.mb-loupe p{margin:0;font-weight:800;font-size:13px;line-height:1.3}.mb-lx{border:0;border-radius:12px;background:#E7D5AE;padding:6px 14px;font:inherit;font-weight:800;min-height:36px}
@keyframes mb-pop{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}
.mb-paper{background:linear-gradient(#FFFDF4,#F4EAD0);border:1px solid #D9C49A;border-radius:6px;padding:8px;box-shadow:2px 3px 0 #0001;transform:rotate(-1deg)}
.mb-paper b{display:block;font-size:14px;margin-bottom:4px;color:#6A4420}
.mb-nl{display:block;width:100%;text-align:right;border:0;background:none;font:inherit;font-size:14px;padding:6px 4px;border-bottom:1px dashed #D9C49A;min-height:40px}.mb-nl em{font-style:normal;color:#8A6A40;font-size:12px}
.mb-found{display:flex;flex-direction:column;gap:5px}.mb-f{border:0;border-radius:10px;background:#EEF4FF;text-align:right;padding:6px 8px;font:inherit;font-size:13px;font-weight:700;min-height:40px}
.mb-empty{font-size:12px;color:#8A6A40;margin:2px 4px}
.mb-desk{display:flex;flex-direction:column;padding-bottom:0}.mb-desk>*{flex:none}.mb-acts{position:sticky;bottom:0;z-index:2;display:flex;gap:6px;margin-top:auto;padding:6px 0 8px;background:#FFF9EC}.mb-acts .u-btn{flex:1;min-height:48px;border-radius:14px;font:inherit;font-weight:900;font-size:14px;border:0}
.mb-mark{background:linear-gradient(#F27A5A,#C8321E);color:#fff;box-shadow:0 3px 0 #7A1A0E}.mb-mark.on{background:#5A3E22}
.mb-kasher{background:linear-gradient(#7FD889,#2E8A3A);color:#fff;box-shadow:0 3px 0 #1A5A22}.mb-kasher.off{background:#C9C2B2;box-shadow:none;color:#5A5040;font-size:12px}
.marking .mb-nl,.marking .mb-f,.marking .mb-cl{outline:2px dashed #C8321E80;outline-offset:-2px}
.mb-nl.sel,.mb-f.sel,.mb-cl.sel{background:#FFD9CF!important;outline:3px solid #C8321E!important}
.mb-stamp{margin-top:8px;text-align:center}.mb-stamp small{display:block;font-size:12px;color:#5A4430;line-height:1.35}
.mb-st{display:inline-block;font-size:30px;font-weight:900;padding:2px 18px;border:5px solid;border-radius:10px;transform:rotate(-8deg);animation:mb-stamp .35s cubic-bezier(.2,1.8,.4,1)}
.mb-st.n{color:#1B5FA8;border-color:#1B5FA8;font-size:20px}.mb-pcard li.n{background:#E2EEFB}.mb-st.k{color:#2E8A3A;border-color:#2E8A3A}.mb-st.p{color:#C8321E;border-color:#C8321E}
@keyframes mb-stamp{0%{transform:rotate(-8deg) scale(2.4);opacity:0}100%{transform:rotate(-8deg) scale(1);opacity:1}}
.mb-scr.shake{animation:mb-shake .3s}@keyframes mb-shake{25%{transform:translate(4px,2px)}50%{transform:translate(-4px,-2px)}75%{transform:translate(2px,-1px)}}
.mb-submit{margin-inline-start:auto;min-height:40px;padding:0 22px;border-radius:22px;border:3px solid #FFF6DE;font:inherit;font-size:16px;font-weight:900;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208,0 0 0 0 #FFD45A;animation:mb-pop .3s,mb-glow 1.4s 0.3s ease-in-out infinite}
.mb-submit+.mb-tri{margin-inline-start:12px}
@keyframes mb-glow{50%{box-shadow:0 3px 0 #8A5208,0 0 0 8px #FFD45A55}}
.mb-reveal{position:absolute;bottom:104px;right:16px;z-index:5;min-height:44px;padding:0 20px;border-radius:22px;border:2px solid #8A6A40;font:inherit;font-weight:900;background:#fff;box-shadow:0 4px 12px #0005}
.mb-msg{position:absolute;top:52px;right:16px;max-width:44%;background:#2E2014e8;color:#FFF4D8;padding:8px 14px;border-radius:12px;font-size:14px;font-weight:700;z-index:6;text-align:center;line-height:1.4}
.mb-msg.top{top:52px;bottom:auto;left:31%;transform:none;max-width:28%;font-size:13px;background:#5A3E22f0}
.mb-msg.good{background:#2E8A3Ae8}.mb-msg.bad{background:#C8321Ee8}.mb-msg.info{background:#1B4E7Ae8;text-align:right}
.mb-scr.flash::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,#FFF6C8cc,#FFD45A00 70%);animation:mb-fl .9s forwards;pointer-events:none}@keyframes mb-fl{from{opacity:1}to{opacity:0}}
@media (max-height:420px){.mb-cl{font-size:13px;padding:5px 7px}.mb-top{min-height:38px;padding:3px 10px}.mb-nl{min-height:34px;padding:3px}.mb-f{min-height:34px}.mb-acts .u-btn{min-height:44px}}
`;
