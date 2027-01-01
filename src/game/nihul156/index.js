/* ── b156 ── nihul156/index.js — build 156 = שלב ג, WAVE 4, the last wave without a server (nihul v8 §3.4–3.6, §3.8–3.11, §4, §6.2,
 * §13; docs/specs/nihul-gal-4-he.md).
 *   mountWave4({ game })   (main.js) — waits for wave 3 (155) and wave 2 (154), then adds, into wave 3's windows (window.__N156_EXT):
 *   · ⚓ THE JAFFA MOMENT: a raft on the road from Jaffa → a chip and a card: "inspect the market's beams" (a sheet game, only a gain).
 *   · 🔁 RECURRING CONTRACTS: a toggle on every cedar letter; the orders scroll lists them, with their state and a stop button.
 *   · ⚪ LIME and 🪢 ROPE: the store shows them; the library opens their local suppliers (no clock: after my next work); the kiln burns my
 *     surplus stone into lime; the rope-walk (a sheet game) twists rope by hand; their gate at their works (stage 6 rope, stage 10 lime).
 *   · 📯 THE SEA MESSENGER (the second): walks up from Jaffa with cedar events and the field decisions of the sea.
 *   · 📋 ADDITIONS TO THE BILL: a window with every material's bill (original · additions · has · lacks), the versions, and a proposal.
 *   Links: #stage=N#w156-open (tests: waves 3–4 open, lime and rope too) · #norest155 · #boq156 · #yafo156 · #sea156 · #rope156 · #lime156
 *   · #need156=<kind>:<mat>  window.__N156 = { W4, ... } */
import { createWave4, NEED_OF, needFor, TITLE_M, FORECAST_M, LOCAL, localOf, KILN_PER, KILN_MAX, ropeYield, yafoBonus, REASONS, ADD_MAX, MAT_N, MAT_ICO, OPEN_AT, LATER_STARS, outcome, ASHORE_WORKS } from './model.js';
import { JAFFA_F, offerOf } from '../nihul155/model.js';
import { createGang } from '../h109/kit.js';
import { isRestDay, dayKey } from '../hooks/loop.js';
import { n150css } from '../nihul150/flags3d.js';   // ── bodkim ──
import { BASE } from '../base141/api.js';
import { createYafo7, pin, ROPEWALK, KILN, YARDAT } from './yafo7.js';   // ── tzevet-11 ──
const OLAM = (() => { try { return !/[?&#](nihulOlam|tnuot)=0\b/.test(location.search + location.hash); } catch (e) { return true; } })();

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const hashHas = (re) => { try { return re.test(location.hash || ''); } catch (e) { return false; } };
const mmss = (ms) => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };

const CSS = `
.n156-chip{position:fixed;left:12px;bottom:252px;z-index:42;direction:rtl;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:16px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;background:linear-gradient(#CFE9FF,#6FB4F0);color:#06223F;font:800 13.5px Heebo,system-ui;cursor:pointer;max-width:min(380px,72vw);animation:n156bob 1.3s ease-in-out infinite}
.n156-chip.m{bottom:196px;background:linear-gradient(#F2E8FF,#B89AE8);color:#24104A;animation:none}
.n156-chip small{display:block;font-weight:700;font-size:11.5px;opacity:.85}.n156-chip i{font-style:normal;font-size:24px}
@keyframes n156bob{50%{transform:translateY(-4px)}}
body.h109-act .n156-chip,body.b41-open .n156-chip,body.n155-busy .n156-chip{display:none}
.n156-bub{position:fixed;left:14px;right:auto;bottom:150px}
.n156-tog{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.6);border:3px solid #1B1340;border-radius:14px;padding:8px 10px;box-shadow:0 3px 0 #1B1340;cursor:pointer;font:800 14px Heebo;color:#1B1340;width:100%;text-align:right}
.n156-tog .sw{flex:none;width:52px;height:30px;border-radius:15px;background:#B9A98A;border:3px solid #1B1340;position:relative;transition:background .15s}
.n156-tog .sw::after{content:'';position:absolute;top:2px;right:2px;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #1B1340;transition:right .15s cubic-bezier(.3,1.6,.5,1)}
.n156-tog.on .sw{background:#5BD66A}.n156-tog.on .sw::after{right:24px}
.n156-tog small{display:block;font-weight:700;font-size:11.5px;opacity:.8}
.n156-yafo{background:linear-gradient(#D8EEFF,#9CCBF0);border:3px solid #1B1340;border-radius:14px;padding:8px 10px;box-shadow:0 3px 0 #1B1340}
.n156-yafo b{font-size:15.5px}.n156-yafo small{display:block;font-weight:700;font-size:12px;opacity:.85}
.n156-miss{display:flex;gap:8px;justify-content:center;margin:2px 0 8px}.n156-miss span{display:flex;flex-direction:column;align-items:center;background:#FFE3D6;border:3px solid #B0200E;border-radius:14px;padding:6px 14px;box-shadow:0 3px 0 #1B1340;font:900 22px Heebo;color:#1B1340;min-width:78px}.n156-miss span b{font-size:30px;line-height:1;color:#B0200E}.n156-miss span small{font:800 12.5px Heebo}.n156-miss.ok span{background:#DDF3D2;border-color:#2A6A1A}.n156-miss.ok span b{font-size:18px;color:#2A6A1A}
.n156-det summary{cursor:pointer;list-style:none}.n156-det summary::after{content:' ▾'}.n156-oc{display:block;font:700 11.5px Heebo;opacity:.85;margin-top:2px}.n156-fast{display:inline-block;background:#1B1340;color:#FFE266;border-radius:8px;padding:1px 7px;font:900 11.5px Heebo}
.n156-tbl{width:100%;border-collapse:separate;border-spacing:0 4px;font:800 13px Heebo}
.n156-tbl th{font:800 11px Heebo;opacity:.75;text-align:center}.n156-tbl td{background:rgba(255,255,255,.6);padding:6px 4px;text-align:center;border-top:2px solid #1B1340;border-bottom:2px solid #1B1340}
.n156-tbl td:first-child{border-right:2px solid #1B1340;border-radius:0 10px 10px 0;text-align:right;padding-right:8px}.n156-tbl td:last-child{border-left:2px solid #1B1340;border-radius:10px 0 0 10px}
.n156-tbl td.lack{color:#B4400A}.n156-tbl td.ok{color:#2A7A2A}.n156-tbl tr.lk td{opacity:.45}
.n156-chips{display:flex;flex-wrap:wrap;gap:6px}.n156-chips button{font:800 13px Heebo;border:3px solid #1B1340;border-radius:12px;padding:6px 10px;background:#fff;box-shadow:0 3px 0 #1B1340;cursor:pointer;color:#1B1340;min-height:42px}
.n156-chips button.on{background:#FFE266}
.n156-step{display:flex;align-items:center;gap:10px;justify-content:center}.n156-step b{font:900 30px Heebo;min-width:40px;text-align:center}
.n156-step button{width:50px;height:50px;border-radius:14px;border:3px solid #1B1340;box-shadow:0 3px 0 #1B1340;background:#fff;font:900 24px Heebo;cursor:pointer}
.n156-ver{font:700 12px Heebo;opacity:.85;line-height:1.6}.n156-ver s{opacity:.6}
`;

export function mountWave4(o = {}) {
  const game = () => { try { return o.game ? o.game() : null; } catch (e) { return null; } };
  let up = false, tries = 0;
  const iv = setInterval(() => {
    const g = game(); tries++;
    if (tries > 2400) { clearInterval(iv); return; }
    if (!g || !g.base141 || !g.h109 || !globalThis.__N155 || !globalThis.__N154) return;
    clearInterval(iv); if (up) return; up = true;
    try { start(g); } catch (e) { console.warn('[n156] start', e); }
  }, 250);
}

function start(g) {
  const B = g.base141, U = B.ui, K = U.ext.kit, D = () => g.h109;
  const G = () => g.state;
  const persist = () => { try { g.save(); } catch (e) { /* */ } };
  const N155 = globalThis.__N155, N154 = globalThis.__N154, W3 = N155.W3, W2 = N154.W;
  const builtN = (n) => { try { const L = globalThis.__H151 && globalThis.__H151.stages(); const s = L && L.find((q) => q.n === n); return !!(s && s.state === 'built'); } catch (e) { return false; } };
  const demo = () => hashHas(/#w156-open\b/);
  const restAt = (t) => { if (hashHas(/#norest15[56]\b/)) return false; try { return isRestDay(dayKey(t)); } catch (e) { return false; } };
  const phase = () => { try { const d = D(); return d && d.phase ? d.phase() : 'off'; } catch (e) { return 'off'; } };
  const snd = (k, l = 1) => { try { K.snd(k, { level: l }); } catch (e) { /* */ } };
  const buzz = (ms) => { try { K.buzz && K.buzz(ms); } catch (e) { /* */ } };
  const toast = (t, c) => { try { N155.toast(t, c); } catch (e) { /* */ } };
  const bars = () => { try { U.barsUpdate(); } catch (e) { /* */ } };
  const redraw = () => { try { N155.draw(); } catch (e) { /* */ } };
  const keepStone = () => { try { return N155.keepStone(); } catch (e) { return 4; } };

  /** the need of a material until the end of the building (incl. additions) and what the hill has for it */
  function forecastM(mat) {
    let d = null; try { d = D(); } catch (e) { d = null; }
    const pk = d && d.pack && d.pack.key, L = (() => { try { return d && d.openList ? d.openList() : []; } catch (e) { return []; } })();
    return (FORECAST_M[mat] || []).map((F) => { const [key, k] = F.key.split(':'); const need = NEED_OF[mat][F.key];
      let left = F.works; if (builtN(F.stage)) left = 0;
      else if (pk === key) { const open = L.filter((q) => q.k === k && needFor(mat, key, q)); left = open.length ? Math.min(F.works, open.length) : 0; }
      return { n: TITLE_M[F.key], stage: F.stage, need, left }; });
  }
  function needOf(mat) {
    if (mat === 'erez') { const fc = (() => { try { return N155.forecast(); } catch (e) { return []; } })(), t = W3.status();
      return { base: fc.reduce((a, r) => a + r.left * r.need, 0), add: W4.addTotal('erez'), get need() { return this.base + this.add; }, has: t.free + t.held + t.way + (t.unload | 0) }; }
    if (mat === 'even') { let s = { free: 0, held: 0, way: 0, yard: 0 }; try { s = N154.stat(); } catch (e) { /* */ } const base = Math.max(0, keepStone() - W4.addTotal('even'));
      return { base, add: W4.addTotal('even'), get need() { return this.base + this.add; }, has: s.free + s.held + s.way }; }
    const fc = forecastM(mat), st = W4.status(mat);
    return { base: fc.reduce((a, r) => a + r.left * r.need, 0), add: W4.addTotal(mat), get need() { return this.base + this.add; }, has: st.free + st.held + st.way + st.yard };
  }
  const W4 = createWave4({ G, W3, n150: () => N154.n150(), restAt, built: (n) => (demo() ? n <= 9 : builtN(n)), need: (m) => { const x = needOf(m); return { need: x.need, has: x.has }; } });
  if (!document.getElementById('n156-css')) { const s = document.createElement('style'); s.id = 'n156-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ───────── wave 3's windows get wave 4's rows (window.__N156_EXT) ───────── */
  const TITLES = { boq: '📋 כתב הכמויות של החומרים', add: '＋ תוספת לכתב הכמויות', local: '✉ הזמנה מן העיר', kiln: '🔥 כבשן הסיד' };
  globalThis.__N156_EXT = {
    title: (k) => TITLES[k] || '',
    backTo: (k) => ({ boq: 'orders', add: 'boq', local: 'lib', kiln: 'store' }[k] || null),
    add: (mat) => W4.addTotal(mat),
    dot: (k) => (k === 'orders' ? 0 /* round 1: Jaffa is a bonus, never a red dot: the chip is enough */ : k === 'msg' ? (W4.current() ? 1 : 0) : 0),
    view(kind, arg, body) {
      if (kind === 'orders') return yafoCard() + body + recRows() + localRows() + `<div class="n155-row"><button class="n155-btn w" data-s="boq156">📋 כתב הכמויות של החומרים · גרסה ${W4.version()}</button></div>`;
      if (kind === 'letter') return body + recToggle(arg);
      if (kind === 'store') return body + storeRows();
      if (kind === 'msg') return seaRows() + body;
      if (kind === 'boq') return vBoq();
      if (kind === 'add') return vAdd(arg);
      if (kind === 'local') return vLocal(arg);
      return body;
    },
    sup(id) {
      const L = localOf(id); if (!L) return '';
      if (!W4.open()[L.mat]) return `<div class="n155-sup lk"><i>${L.ico}</i><span><b>${esc(L.n)}</b><small>🔒 נפתח ${L.mat === 'sid' ? 'בשלב 10 (המלבן והכבש)' : 'בשלב 6 (דלתות ניקנור מן הים)'}: אחרי שלב ${OPEN_AT[L.mat]}</small></span></div>`;
      const busy = W4.n.local.some((x) => x.id === id);
      return `<button class="n155-sup" data-s="local156" data-k="${id}"><i>${L.ico}</i><span><b>${esc(L.n)}</b><small>${L.k} ${MAT_N[L.mat]} · בלי שעון: אחרי העבודה הבאה · ${L.price} 🏺${busy ? ' · ⏳ הזמנה מחכה' : ''}</small></span></button>`;
    },
    mats() {
      return ['sid', 'chevel'].map((m) => { const t = W4.status(m); if (!t.open) return `<div class="lk">${MAT_ICO[m]} ${MAT_N[m]}<b>🔒</b><small>נפתח ${m === 'sid' ? 'בשלב 10' : 'בשלב 6'}</small></div>`;
        return `<div>${MAT_ICO[m]} ${MAT_N[m]}<b>${t.free}${t.held ? ` <small style="font-size:12px">🔒${t.held}</small>` : ''}</b><small>מתוך ${t.cap}${t.way ? ` · בדרך ${t.way}` : ''}${t.yard ? ` · בחצר ${t.yard}` : ''}</small></div>`; }).join('');
    },
    click(k, b) {
      if (k === 'boq156') { snd('swoosh'); N155.side('boq'); return true; }
      if (k === 'add156') { snd('swoosh'); addForm = { mat: b.dataset.k, n: 1, why: '' }; N155.side('add', b.dataset.k); return true; }
      if (k === 'addn') { addForm.n = Math.max(1, Math.min(4, addForm.n + (+b.dataset.k || 0))); snd('tap'); redraw(); return true; }
      if (k === 'addwhy') { addForm.why = b.dataset.k; snd('tap'); redraw(); return true; }
      if (k === 'addok') { const r = W4.propose('p' + Date.now().toString(36), addForm.mat, addForm.n, addForm.why); if (!r.ok) { snd('creak'); toast(r.why || 'לא אושר', '#FFA23A'); return true; }
        persist(); snd('coin', 2); buzz(30); toast(`📋 גרסה ${r.ver}: +${r.a.n} ${MAT_ICO[r.a.mat]} בכתב הכמויות`); N155.side('boq'); return true; }
      if (k === 'addoff') { const r = W4.withdraw(b.dataset.k); if (r.ok) { persist(); snd('tap'); toast(`📋 גרסה ${r.ver}: התוספת הוסרה`, '#FFE9B0'); redraw(); } return true; }
      if (k === 'rec156') { const [sid, oid] = String(b.dataset.k).split(':'); const on = !(W4.n.recArm[`${sid}:${oid}`] || W4.n.rec[`${sid}:${oid}`]); W4.arm(sid, oid, on); persist(); snd(on ? 'pop' : 'tap'); toast(on ? '🔁 חוזה חוזר: יחודש כשהרפסודה תגיע, אם עוד חסר' : '🔁 החוזה החוזר נעצר', '#FFE9B0'); redraw(); return true; }
      if (k === 'recoff') { const [sid, oid] = String(b.dataset.k).split(':'); W4.arm(sid, oid, false); persist(); snd('tap'); toast('🔁 החוזה החוזר נעצר. משלוח שכבר בדרך ממשיך', '#FFE9B0'); redraw(); return true; }
      if (k === 'local156') { snd('swoosh'); N155.side('local', b.dataset.k); return true; }
      if (k === 'yafo156') { N155.closeSide(); goYafo(b.dataset.k); return true; }
      if (k === 'rope156') { N155.closeSide(); goRope(null); return true; }
      if (k === 'burn156') { const n = +b.dataset.k || 0; const r = W4.burn('b' + Date.now().toString(36), n, keepStone()); if (!r.ok) { snd('creak'); toast(r.why || 'אי אפשר עכשיו', '#FFA23A'); return true; }
        persist(); snd('coin', 2); buzz(25); toast(`🔥 ${r.k} אבנים בכבשן: ${r.lime} ⚪ אחרי העבודה הבאה`); bars(); redraw(); return true; }
      if (k === 'quarry156') { N155.closeSide(); goQuarryKiln(null); return true; }
      if (k === 'sea156') { const E = W4.current(); N155.closeSide(); if (E) setTimeout(() => showCard(E), 300); return true; }
      return false;
    },
  };
  let addForm = { mat: 'erez', n: 1, why: '' };

  /* ───── the orders scroll's rows ───── */
  function yafoCard() {
    const L = W4.atJaffa(JAFFA_F); if (!L.length) return '';
    const sh = L[0], X = offerOf(sh.sid, sh.oid), lv = W4.n.yafoLv | 0;
    return `<div class="n156-yafo"><b>⚓ ${esc(X ? X.O.name : 'הרפסודה')} ביפו! הסבלים עולים לירושלים</b><small>בשוק של יפו יש עוד קורות. בדוק אותן: נגע בכל קורה מתולעת.<br>בלי טעות = ★★★ · טעות אחת = ★★ · יותר = ★<br>הבונוס: ★ כלום · ★★ +1 🌲 · ★★★ +${lv >= 1 ? 2 : 1} 🌲${lv >= 1 ? '' : ' (+2 מהרמה השנייה)'}<br>לא חובה: הרפסודה מגיעה בכל מקרה. עוד ${mmss(sh.left)}</small>
      <div class="n155-row" style="margin-top:6px"><button class="n155-btn" data-s="yafo156" data-k="${esc(sh.op)}">🔍 לבדוק את הקורות</button></div></div>`;
  }
  const WAIT = { covered: '✓ נח: יש מספיק ארז לכל הבנייה', fund: '⏸ מחכה לקופת הלשכה', full: '⏸ מחכה למקום פנוי למשלוח', rest: '⚓ שבת', other: '⏸ מחכה' };
  function recRows() {
    const R = Object.entries(W4.n.rec), A = Object.keys(W4.n.recArm).filter((k) => !W4.n.rec[k]);
    if (!R.length && !A.length) return '';
    return `<div class="n155-ship"><b>🔁 חוזים חוזרים</b>${R.map(([k, r]) => { const [sid, oid] = k.split(':'); const X = offerOf(sid, oid); const way = W3.n.ships.some((x) => !x.in && x.sid === sid && x.oid === oid);
      const P = W4.recNext(k); const nx = P ? (P.wait ? `הבא: ⏸ ${P.why}` : `הבא: ${P.n} 🌲 · ${P.price} 🏺 · ${P.min} דק׳${P.last ? ' · האחרון, מותאם למה שחסר' : ''}${way ? ' · כשהרפסודה הזאת תגיע' : ''}`) : '';
      return `<small>${X ? `${X.S.ico} ${esc(X.S.n)} · ${esc(X.O.name)}` : k}: ${way ? '⏳ בדרך' : WAIT[r.wait] || '…'} · חודש ${r.n} פעמים<br><b style="font-size:12.5px">${esc(nx)}</b> <button class="n155-btn w" style="min-height:30px;font-size:12px;padding:0 8px" data-s="recoff" data-k="${k}">לעצור</button></small>`; }).join('')}
      ${A.map((k) => { const [sid, oid] = k.split(':'); const X = offerOf(sid, oid); return `<small>${X ? esc(X.S.n) : k}: יתחיל בחוזה הבא שתחתום <button class="n155-btn w" style="min-height:30px;font-size:12px;padding:0 8px" data-s="recoff" data-k="${k}">לבטל</button></small>`; }).join('')}
      <small>חוזה חוזר אף פעם לא מזרז שעון. הוא נחתם מחדש רק כשהרפסודה הקודמת הגיעה, רק כשעוד חסר ארז, ורק כשיש בקופה. החידוש האחרון קטן יותר: בדיוק כמה שחסר, והמחיר בהתאם.</small></div>`;
  }
  function localRows() {
    const L = W4.n.local, k = W4.n.kiln; if (!L.length && !k) return '';
    return `<div class="n155-ship"><b>🏙 מן העיר, אחרי העבודה הבאה</b>${L.map((x) => `<small>${MAT_ICO[x.mat]} ${x.k} ${MAT_N[x.mat]} מ${esc(localOf(x.id).n)}</small>`).join('')}${k ? `<small>🔥 הכבשן: ${k.k * KILN_PER} ⚪</small>` : ''}</div>`;
  }
  function recToggle(arg) {
    const [sid, oid] = String(arg || '').split(':'); if (!offerOf(sid, oid)) return '';
    const on = !!(W4.n.recArm[`${sid}:${oid}`] || W4.n.rec[`${sid}:${oid}`]);
    return `<button class="n156-tog ${on ? 'on' : ''}" data-s="rec156" data-k="${sid}:${oid}"><span class="sw"></span><span>🔁 חוזה חוזר<small>כשהרפסודה מגיעה, נחתם חוזה חדש לבד: רק אם עוד חסר ארז בכתב הכמויות ויש בקופה. אפשר לעצור תמיד.</small></span></button>`;
  }
  function storeRows() {
    const op = W4.open(); let h = '';
    const sur = Math.max(0, (() => { try { return N154.stat().free; } catch (e) { return 0; } })() - keepStone());
    if (op.sid) { const k = W4.n.kiln;
      h += `<div class="n155-ship"><b>🔥 כבשן הסיד</b><small>אבן גיר שנשרפת הופכת לסיד: כל אבן עודפת = ${KILN_PER} סלי סיד, מוכנים אחרי העבודה הבאה (כל עבודה, גם חזרה או ביקור במחצבה). חינם.</small>
        ${k ? `<small>⏳ בוער: ${k.k} אבנים → ${k.k * KILN_PER} ⚪ אחרי העבודה הבאה</small>` : `<div class="n155-row" style="margin-top:6px"><button class="n155-btn ${sur ? '' : 'off'}" data-s="burn156" data-k="${Math.min(KILN_MAX, sur)}">🔥 לשרוף ${Math.min(KILN_MAX, sur) || 0} אבנים עודפות</button><button class="n155-btn w" data-s="quarry156">⛏ לחצוב אבן לכבשן · חינם</button></div>${sur ? '' : '<small>אין אבן עודפת עכשיו: אבן שתחצוב במחצבה תיכנס ישר לכבשן.</small>'}`}</div>`; }
    if (op.chevel) h += `<div class="n155-ship"><b>🪢 שזירת חבלים בידיים</b><small>משחקון אחד: ${ropeYield(1)}–${ropeYield(3)} חבלים לפי הכוכבים, חינם.</small><div class="n155-row" style="margin-top:6px"><button class="n155-btn" data-s="rope156">🪢 לשזור חבל</button></div></div>`;
    if (op.adds) h += `<div class="n155-row"><button class="n155-btn w" data-s="boq156">📋 כתב הכמויות של החומרים · גרסה ${W4.version()}</button></div>`;
    return h;
  }
  function seaRows() {
    const op = W4.open(), E = W4.current();
    const cur = E ? `<div class="n155-ship"><b>⚓ ${esc(E.from)} מחכה לך</b><small>${esc(E.t)}</small><div class="n155-row" style="margin-top:6px"><button class="n155-btn" data-s="sea156">לשמוע ›</button></div></div>` : '';
    return `${cur}<div class="n155-note">${op.sea ? '⚓ השליח השני, שליח הים, מגיע מיפו עם חדשות הארז: הזדמנויות, והחלטות שטח כשרפסודה בים.' : '⚓ השליח השני, שליח הים, מגיע אחרי שלב 4 כשמגילת ההזמנות פתוחה.'}</div>`;
  }

  /* ───── the bill of materials (§3.6) ───── */
  const MATS = ['even', 'erez', 'sid', 'chevel'];
  function vBoq() {
    const op = W4.open(), rows = MATS.map((m) => { const open = m === 'even' || m === 'erez' || op[m], x = open ? needOf(m) : null; const lack = x ? Math.max(0, x.need - x.has) : 0;
      return `<tr class="${open ? '' : 'lk'}"><td>${MAT_ICO[m]} ${MAT_N[m]}</td><td>${x ? x.base : '🔒'}</td><td>${x && x.add ? `+${x.add}` : '—'}</td><td>${x ? x.has : ''}</td><td class="${lack ? 'lack' : 'ok'}">${x ? (lack ? lack : '✓') : ''}</td><td>${open ? `<button class="n155-btn w" style="min-height:34px;font-size:12px;padding:0 8px" data-s="add156" data-k="${m}">＋</button>` : ''}</td></tr>`; }).join('');
    const H = W4.n.adds.slice().reverse();
    /* round 1 fix: what is MISSING comes first and big; the history is folded */
    const miss = MATS.filter((m) => m === 'even' || m === 'erez' || op[m]).map((m) => { const x = needOf(m); return { m, k: Math.max(0, x.need - x.has) }; }).filter((q) => q.k > 0);
    const top = miss.length ? `<div class="n156-miss">${miss.map((q) => `<span>${MAT_ICO[q.m]}<b>${q.k}</b><small>חסר ${MAT_N[q.m]}</small></span>`).join('')}</div>` : `<div class="n156-miss ok"><span>✓<b>הכול מכוסה</b><small>יש מספיק לכל הבנייה</small></span></div>`;
    return `${top}<div class="n155-note">הכמויות שקבעת בשלב 0 והעבודות שעוד לפניך. <b>המקורי נשמר לעולם</b>; תוספת נכנסת כגרסה חדשה. ＋ = להוסיף (עד ${ADD_MAX} לכל חומר).</div>
      <table class="n156-tbl"><tr><th></th><th>מקורי</th><th>תוספות</th><th>יש</th><th>חסר</th><th></th></tr>${rows}</table>
      <details class="n155-ship n156-det"><summary><b>📜 הגרסאות (${W4.version()})</b></summary><div class="n156-ver">גרסה 1: המקורית${H.map((a) => `<br>${a.on ? '' : '<s>'}+${a.n} ${MAT_ICO[a.mat]} ${esc((REASONS.find((r) => r.id === a.why) || {}).n || '')} · קולות ${a.votes}${a.on ? '' : '</s> (הוסרה)'}${a.on ? ` <button class="n155-btn w" style="min-height:28px;font-size:11.5px;padding:0 8px" data-s="addoff" data-k="${a.id}">להסיר</button>` : ''}`).join('')}<br><b>עכשיו: גרסה ${W4.version()}</b></div></details>
      `;
  }
  function vAdd(mat) {
    mat = MATS.includes(mat) ? mat : 'erez'; if (addForm.mat !== mat) addForm = { mat, n: 1, why: '' };
    const R = REASONS.filter((r) => r.mats.includes(mat)), left = ADD_MAX - W4.addTotal(mat);
    return `<div class="n155-ship"><b>${MAT_ICO[mat]} כמה ${MAT_N[mat]} להוסיף?</b><div class="n156-step"><button data-s="addn" data-k="-1">−</button><b>${addForm.n}</b><button data-s="addn" data-k="1">+</button></div><small style="text-align:center">אפשר להוסיף עוד ${left} ${MAT_N[mat]} (עד ${ADD_MAX} לכל חומר)</small></div>
      <div class="n155-ship"><b>למה?</b><div class="n156-chips">${R.map((r) => `<button class="${addForm.why === r.id ? 'on' : ''}" data-s="addwhy" data-k="${r.id}">${esc(r.n)}</button>`).join('')}</div></div>
      <div class="n155-row"><button class="n155-btn ${addForm.why && left >= addForm.n ? '' : 'off'}" data-s="addok">✓ לאשר תוספת (1/1)</button></div>
      <div class="n155-note">התוספת משנה את "צריך" בכתב הכמויות: החוזים החוזרים והסוחר יתחשבו בה.</div>`;
  }
  function vLocal(id) {
    const L = localOf(id); if (!L) return '';
    const fund = W3.status().fund, busy = W4.n.local.some((x) => x.id === id), rest = restAt(Date.now());
    const can = !busy && !rest && fund >= L.price;
    const why = rest ? 'שבת: לא חותמים היום' : busy ? 'כבר יש הזמנה שמחכה לעבודה הבאה' : fund < L.price ? `בקופת הלשכה ${fund} מעות, וההזמנה ${L.price}` : '';
    return `<div class="n155-terms"><span>${L.k} ${MAT_ICO[L.mat]}<small>${MAT_N[L.mat]}</small></span><span>⚒<small>אחרי העבודה הבאה</small></span><span>${L.price} 🏺<small>מקופת הלשכה</small></span></div>
      <div class="n155-letter">${L.letter(L).map((l) => `<div>${bold(l)}</div>`).join('')}<div class="src">נוסח משחקי · ${esc(L.src)}</div></div>
      <div class="n155-sealw">${can ? `<button class="n155-seal" data-seal156="${id}" style="--sc:${L.seal};--sc2:${L.seal}cc"><svg viewBox="0 0 126 126"><circle cx="63" cy="63" r="58"/></svg>חתום</button><div class="n155-note">לחץ והחזק על החותם</div>` : `<div class="n155-note" style="font-size:14px;text-align:center">${esc(why)}</div>`}</div>`;
  }
  /* the local letters' wax seal (a long press, as wave 3's) */
  let sealT = 0, sealB = null;
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('[data-seal156]'); if (!b) return;
    e.preventDefault(); sealB = b; b.classList.add('hold'); snd('tap'); buzz(8);
    clearTimeout(sealT); sealT = setTimeout(() => { const bb = sealB; sealB = null; if (!bb) return; const id = bb.dataset.seal156; const r = W4.order('o' + Date.now().toString(36), id);
      if (!r.ok) { bb.classList.remove('hold'); snd('creak'); toast(r.why || 'לא נחתם', '#FFA23A'); return; }
      persist(); bb.classList.remove('hold'); bb.classList.add('done'); bb.textContent = '✓'; snd('coin', 3); buzz(60);
      try { K.fireworks(bb, 24, ['#FFCF33', '#C8955A', '#fff']); } catch (e2) { /* */ }
      toast(`✍ נחתם! ${localOf(id).k} ${MAT_ICO[localOf(id).mat]} אחרי העבודה הבאה`); bars(); setTimeout(() => N155.side('orders'), 1200); }, 1100);
  }, true);
  const sealUp = () => { if (!sealB) return; sealB.classList.remove('hold'); sealB = null; clearTimeout(sealT); };
  document.addEventListener('pointerup', sealUp, true); document.addEventListener('pointercancel', sealUp, true);

  /* ───────── the sheet games: the Jaffa moment, the rope-walk; and the quarry for the kiln ───────── */
  const run = () => globalThis.__BH_PARTS && globalThis.__BH_PARTS.minigames && globalThis.__BH_PARTS.minigames.runMinigame;
  let playing = false, backTo = null;
  async function sheet(kind, lv, kicker) {
    const R = run(); if (!R) { toast('המשחקון ייפתח בעוד רגע', '#FFA23A'); return null; }
    for (let i = 0; i < 16 && (phase() !== 'walk' || document.body.classList.contains('n155-busy')); i++) await new Promise((r) => setTimeout(r, 400));
    if (phase() !== 'walk') { toast('נסה שוב בעוד רגע', '#FFE9B0'); return null; }
    playing = true; document.body.classList.add('n155-busy'); snd('swoosh', 2);
    let r = null; try { r = await R(kind, { root: document.body, level: lv | 0, seed: 1560 + Date.now() % 997, kicker, leave: true, onEvent: () => {} }); } catch (e) { r = null; }
    playing = false; document.body.classList.remove('n155-busy');
    if (!r || r.skipped) return null;
    const stars = r.stars || (r.quality >= 0.9 ? 3 : r.quality >= 0.7 ? 2 : 1);
    try { BASE.addPoints([0, 10, 20, 40][stars] || 10, kind + '156'); } catch (e) { /* */ }
    return { ...r, stars };
  }
  async function goYafo(shOp) {
    const L = W4.atJaffa(JAFFA_F); const sh = L.find((x) => x.op === shOp) || L[0]; if (!sh) { toast('הרפסודה כבר עלתה לירושלים', '#FFE9B0'); return; }
    const r = await sheet('yafo', W4.n.yafoLv, 'נמל יפו · בודקים את הקורות'); if (!r) return;
    const got = W4.yafoDone(sh.op, r.stars); persist(); bars(); buzz(40); snd('coin', 2);
    toast(got.bonus ? `⚓ בדיקה טובה! +${got.bonus} 🌲 עולות עם הרפסודה` : '⚓ נבדק. הרפסודה ממשיכה לירושלים', got.bonus ? null : '#FFE9B0');
  }
  async function goRope(k) {
    const r = await sheet('shzira', W4.n.ropeLv, 'שוזרים חבל משלושה גדילים'); if (!r) { backTo = null; return; }
    const got = W4.ropeDone(r.stars, 'rp156:' + Date.now().toString(36)); persist(); bars(); buzz(40); snd('coin', 2);
    toast(k ? `🪢 +${got.n + (got.y | 0)} חבלים במחסן. חוזרים לעבודה…` : `🪢 +${got.n + (got.y | 0)} חבלים ${got.y ? `(${got.y} בחצר)` : 'למחסן ההר'}`);
    if (k) setTimeout(() => { try { const d = D(); if (d && d.goKind) d.goKind(k); } catch (e) { /* */ } }, 2600);
  }
  let kilnNext = false, quarriedAt = 0;
  function goQuarryKiln(k) {
    kilnNext = true; backTo = k || null; quarriedAt = (W2.n.quarried | 0);
    setTimeout(() => { try { if (!globalThis.__H151.visit(1, ['bkia'])) { kilnNext = false; backTo = null; toast('המחצבה תיפתח בעוד רגע', '#FFA23A'); } } catch (e) { kilnNext = false; backTo = null; } }, 200);
  }
  let backSeen = 0, backTry = 0, backN = 0;
  function backSync() {
    if (!backTo || kilnNext) { backSeen = 0; backN = 0; return; }
    if (phase() !== 'walk' || U.isHomeOpen() || card || gateEl) return;
    try { const d = D(); if (!d || !d.pack || d.pack.key === 'h139' || !d.goKind) { backSeen = 0; return; }
      const t = performance.now(); if (!backSeen) { backSeen = t; return; }
      if (t - backSeen < 2500 || t - backTry < 6000) return;
      if (backN >= 4) { backTo = null; return; }
      backTry = t; backN++; d.goKind(backTo); } catch (e) { backTo = null; }
  }

  /* ───────── the lime/rope gate — chained before wave 3's cedar gate (which chains wave 2's stone gate) ───────── */
  const gate155 = globalThis.__N154_GATE;
  globalThis.__N154_GATE = (m, pk) => {
    try { const tk = /#need156=([a-z0-9]+):(sid|chevel)/.exec((typeof location !== 'undefined' && location.hash) || ''); const r = W4.gate(m, pk && pk.key, tk && m && m.k === tk[1] ? { mat: tk[2], n: 2 } : null); if (r) { if (r.ok) persist(); return r; } } catch (e) { /* */ }
    return gate155 ? gate155(m, pk) : null;
  };
  let gateEl = null, gateT = 0;
  function gateCard(d) {
    if (playing || gateEl || performance.now() - gateT < 4000) return; gateT = performance.now();
    const mat = d.mat, t = W4.status(mat); if (t.free + t.yard >= (d.need | 0)) return;
    const title = TITLE_M[d.key + ':' + d.k] || 'העבודה', L = localOf(mat), busy = W4.n.local.some((x) => x.mat === mat), fund = W3.status().fund;
    const sur = Math.max(0, (() => { try { return N154.stat().free; } catch (e) { return 0; } })() - keepStone());
    n150css(); gateEl = document.createElement('div'); gateEl.className = 'n150-why n156-gate';
    /* round 1 fix: the FASTEST way right now is first, gold and marked ⚡; the others are white */
    const ways = mat === 'chevel'
      ? `<button class="y" data-g="rope"><span class="n156-fast">⚡ הכי מהיר עכשיו</span><br>🪢 לשזור חבל בידיים · חינם<br><small style="font-size:12px">משחקון אחד: ${ropeYield(1)}–${ropeYield(3)} חבלים מיד, ואז ישר חזרה לעבודה הזאת</small></button>`
      : `<button class="y" data-g="quarry"><span class="n156-fast">⚡ הכי מהיר עכשיו</span><br>⛏ לחצוב אבן לכבשן · חינם<br><small style="font-size:12px">ביקור אחד במחצבה: כל אבן = ${KILN_PER} סלי סיד מיד, ואז חזרה לכאן</small></button>
         ${sur ? `<button class="w" data-g="burn">🔥 לשרוף ${Math.min(KILN_MAX, sur)} אבנים עודפות בכבשן · חינם<br><small style="font-size:12px">${Math.min(KILN_MAX, sur) * KILN_PER} סלי סיד, מגיע אחרי הפעולה הבאה שתשלים: גם ביקור במחצבה</small></button>` : ''}`;
    gateEl.innerHTML = `<div><h3>${MAT_ICO[mat]} חסר ${MAT_N[mat]} במחסן ההר</h3>
      <ul><li class="no first"><b>✗</b>${esc(title)} צריכה ${d.need} ${MAT_N[mat]} · במחסן: ${d.have}<small>${mat === 'sid' ? 'הסיד נשרף מאבן גיר בכבשן.' : 'החבלים נשזרים משלושה גדילים.'}</small></li>
      <li class="info"><b>📦</b>במחסן ${t.free} · בחצר ${t.yard} · בדרך ${t.way}<small>מחסן וחצר משמשים לעבודה מיד. ${t.way ? 'מה שבדרך מגיע אחרי הפעולה הבאה שתשלים: גם ביקור במחצבה.' : ''}</small></li></ul>
      <div class="lbl">איך משיגים ${MAT_N[mat]}:</div>
      <div class="row" style="flex-wrap:wrap">${ways}${busy ? '' : `<button class="w" data-g="order">📜 להזמין מ${esc(L.n)}<br><small style="font-size:12px">${L.k} ${MAT_N[mat]} · ${L.price} 🏺 (בקופה ${fund}) · מגיע אחרי הפעולה הבאה שתשלים</small></button>`}</div>
      <div class="more">אפשר גם לבחור עבודה אחרת בשלב: לא כל עבודה צריכה ${MAT_N[mat]}.</div><div class="row"><button class="w" data-g="x">סגור</button></div></div>`;
    document.body.appendChild(gateEl); snd('creak'); document.body.classList.add('n155-busy');
    gateEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-g]'); if (!b && e.target !== gateEl) return;
      const k = b ? b.dataset.g : 'x'; gateEl.remove(); gateEl = null; document.body.classList.remove('n155-busy');
      if (k === 'rope') { snd('tap'); setTimeout(() => goRope(d.k), 250); }
      else if (k === 'quarry') { snd('tap'); goQuarryKiln(d.k); }
      else if (k === 'burn') { const r = W4.burn('b' + Date.now().toString(36), KILN_MAX, keepStone()); if (r.ok) { persist(); snd('coin', 2); toast(`🔥 ${r.k} אבנים בכבשן: ${r.lime} ⚪ אחרי העבודה הבאה`); bars(); } else toast(r.why || 'אי אפשר', '#FFA23A'); }
      else if (k === 'order') { snd('tap'); setTimeout(() => N155.side('local', mat), 150); }
    });
  }
  g.on('h109gate', (d) => { try { if (d && (d.mat === 'sid' || d.mat === 'chevel')) gateCard(d); } catch (e) { console.warn('[n156] gate', e && e.message); } });
  g.on('h109act', () => { if (gateEl) { gateEl.remove(); gateEl = null; document.body.classList.remove('n155-busy'); } closeCard(); });

  /* the need BEFORE the block (walking toward a lime/rope work without enough) — and the Jaffa chip */
  const chip = document.createElement('div'); chip.className = 'n156-chip'; chip.style.display = 'none'; document.body.appendChild(chip);
  let chipAct = null;
  chip.addEventListener('click', () => { if (!chipAct) return; snd('tap'); chipAct(); });
  /* ── tzevet-11 ── (yafo7.js: the caravan on the road, the rope-walk and the kiln; the chip hangs over the place it speaks of) */
  let Y7 = null, chipAtP = null, road7 = null; const CV = document.createElement('div'); CV.className = 'n156-chip w7'; CV.style.display = 'none'; document.body.appendChild(CV);
  CV.addEventListener('click', () => { snd('tap'); N155.side(W3.open().scroll ? 'orders' : 'store'); });
  if (OLAM) { const st = document.createElement('style'); st.textContent = '.n156-chip.w7{bottom:auto;animation:none;white-space:nowrap;background:linear-gradient(#FFF6DC,#F2D79A);color:#2A1A08}.n156-chip.p7[data-edge="▶"]::after,.n156-chip.p7[data-edge="◀"]::before{content:attr(data-edge);font-size:18px}'; document.head.appendChild(st); }
  const sg7 = () => { try { return { har: 1, wall: 2, sorag: 3, gates: 4, nashim: 5, nikanor: 6, lishka: 7, yesod: 8 }[D().site] || (D().site ? 9 : 0); } catch (e) { return 0; } };
  (function loop7(prev) { requestAnimationFrame((now) => { try {
    if (OLAM) {
      const d = D(), Xg = d && d.X, walk = phase() === 'walk' && !U.isHomeOpen() && !U.summaryOpen, dt = Math.min(0.05, (now - prev) / 1000 || 0);
      if (Xg && Xg.scene && Xg.camera) {
        if (!Y7 || Y7.X !== Xg) { if (Y7) Y7.dispose(); Y7 = createYafo7({ X: Xg, floor: (x, z) => { try { const f = globalThis.__OLAM && globalThis.__OLAM.floor(x, z); if (Number.isFinite(f)) return f; } catch (e) { /* */ } return Xg.ground(x, z); } }); }
        if (!road7 || now - road7.at > 900) { let L = []; try { L = W3.open().erez ? W3.status().ships.filter((q) => q.left > 0) : []; } catch (e) { /* */ } if (/#yafo7\b/.test(location.hash)) L = [{ op: 'try', left: 150000 - (now % 140000), n: 6 }]; L.sort((a, b) => a.left - b.left); road7 = { at: now, sh: L[0] || null }; }
        const sg = sg7(), sh = sg >= 3 && road7.sh ? { ...road7.sh, left: road7.sh.left - (now - road7.at) } : null;
        Y7.caravan(sh, now); Y7.shops({ chevel: sg >= 6 && (W4.open().chevel || /#yafo7\b/.test(location.hash)), sid: sg >= 6 && (W4.open().sid || /#yafo7\b/.test(location.hash)) }, dt);
        const at = walk && !card && !gateEl && !playing ? Y7.where() : null; if (at) { CV.innerHTML = `<i>🌲</i><span>ארזים מיפו בדרך למחסן<small>${sh.n | 0} קורות · עוד ${mmss(sh.left)}</small></span>`; CV.style.display = ''; CV.classList.add('p7'); pin(CV, Xg.camera, at, 64); } else CV.style.display = 'none';
        if (chip.style.display !== 'none' && chipAtP) { chip.classList.add('p7'); chip.style.animation = 'none'; pin(chip, Xg.camera, [chipAtP[0], (Xg.ground(chipAtP[0], chipAtP[1]) || 0) + 7, chipAtP[1]], 128); }
      }
    }
  } catch (e) { if (!loop7.e) { loop7.e = 1; console.warn('[yafo7]', e && e.message); } } loop7(now); }); })(performance.now());
  // ── /tzevet-11 ──
  function chipSync() {
    chipAct = null;
    const show = phase() === 'walk' && !U.isHomeOpen() && !U.summaryOpen && !gateEl && !card && !playing;
    if (!show) { chip.style.display = 'none'; return; }
    const J = W4.atJaffa(JAFFA_F)[0];
    if (OLAM) { const m7 = sg7() || 1, mq = N155.merchAt ? N155.merchAt() : YARDAT; chipAtP = m7 >= 4 && m7 <= 8 ? YARDAT : mq; }   // ── tzevet-11 ── (the cedar yard; before it stands, the merchant's cedars)
    if (J) { chip.className = 'n156-chip'; chipAct = () => goYafo(J.op); chip.innerHTML = `<i>⚓</i><span>רפסודה ביפו! לבדוק את הקורות של השוק<small>בונוס: עד ${W4.n.yafoLv >= 1 ? 2 : 1} 🌲 · לא חובה · עוד ${mmss(J.left)}</small></span>`; chip.style.display = ''; return; }
    try {
      const d = D(), pk = d && d.pack && d.pack.key, st = d && d.state && d.state(), id = st && st.mission, L = d && d.openList ? d.openList() : [];
      const m = (id && L.find((q) => q.id === id)) || null;
      if (m) for (const mat of ['sid', 'chevel']) { const n = needFor(mat, pk, m); if (!n || !W4.open()[mat]) continue; const t = W4.status(mat); if (t.free + t.yard >= n) continue;   /* round 2: the yard counts for work */
        chip.className = 'n156-chip m'; const kk = m.k; if (OLAM) chipAtP = mat === 'chevel' ? ROPEWALK : KILN; chipAct = mat === 'chevel' ? () => goRope(kk) : () => goQuarryKiln(kk);
        chip.innerHTML = `<i>${MAT_ICO[mat]}</i><span>${esc(TITLE_M[pk + ':' + m.k] || 'העבודה הקרובה')} צריכה ${n} ${MAT_N[mat]} · במחסן ${t.free}${t.way ? ` · בדרך ${t.way}` : ''}<small>${mat === 'chevel' ? '🪢 נגע כדי לשזור חבל בידיים (חינם) ולחזור לכאן' : '⛏ נגע כדי לחצוב אבן לכבשן (חינם) ולחזור לכאן'}</small></span>`;
        chip.style.display = ''; return; }
    } catch (e) { /* */ }
    chip.style.display = 'none';
  }

  /* ───────── a finished work: lime/rope used, local orders and the kiln land, "later" answers, the bets; the quarry for the kiln ───────── */
  g.on('h109end', (d) => {
    try {
      const res = d || {};
      if (kilnNext && res.pack === 'h139') {   // (the quarry's stones went straight into the kiln: build 154 landed them first)
        kilnNext = false; const got = Math.max(0, (W2.n.quarried | 0) - quarriedAt), k = Math.min(KILN_MAX, Math.max(got, 0));
        if (k > 0 && W4.open().sid) { const s = N154.n150(); const r = s.store.reserve('kq156:' + Date.now(), 'even', Math.min(k, s.store.free('even'))); if (r.ok) { s.store.consume('kq156:' + Date.now(), 'even'); }
          const q = W4.land('kq156:' + Date.now(), 'sid', k * KILN_PER); W4.n.limeBurnt += k * KILN_PER; setTimeout(() => toast(`🔥 ${k} אבנים נשרפו בכבשן: +${q.n + (q.y | 0)} ⚪ סיד במחסן${backTo ? '. חוזרים לעבודה…' : ''}`), 3400); }
      }
      const r = W4.workEnd(res);
      const land = r.landed.filter((x) => x.from !== 'later' || x.n); if (land.length) setTimeout(() => toast(land.map((x) => `+${x.n + (x.y | 0)} ${MAT_ICO[x.mat]}`).join(' · ') + ' למחסן ההר'), 4800);
      if (r.ashore) setTimeout(() => toast(`🌊 ${r.ashore} קורה נפלטה לחוף יפו: תגיע בטוח ברפסודה הבאה, או בסבלים אחרי ${ASHORE_WORKS} עבודות`, '#FFE9B0'), 6000);
      persist(); bars();
    } catch (e) { console.warn('[n156] end', e && e.message); }
  });

  /* ───────── the sea messenger (the second) ───────── */
  let gang = null, gangX = null, man = null, card = null;
  function gangOf() { const d = D(), X = d && d.X; if (!X || !X.actors || !X.actors()) return null; if (gangX !== X) { try { if (gang) gang.clear(); } catch (e) { /* */ } gang = createGang(X); gangX = X; man = null; } return gang; }
  let lastT = performance.now();
  (function loop(t) { try { const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t; if (gang) gang.update(dt, null); } catch (e) { /* */ } requestAnimationFrame(loop); })(performance.now());
  function heroXZ() { try { const h = D().X.heroAt(); return h && Number.isFinite(h.x) ? h : null; } catch (e) { return null; } }
  function manIn() {
    const gg = gangOf(), h = heroXZ(); if (!gg || !h) return;
    if (man) { gg.remove(man); man = null; }
    const a = Math.atan2(h.z, h.x) - 0.9, fx = h.x + Math.cos(a) * 24, fz = h.z + Math.sin(a) * 24;
    man = gg.add(fx, fz, { variant: 'worker', role: 'walk', crew: 2, item: 'rope', col2: W4.n.looks.flag || '#2F5FA8' });
    if (man) gg.walkTo(man, h.x + Math.cos(a) * 3.2, h.z + Math.sin(a) * 3.2, 3.2).then(() => { if (man) { gg.face(man, h.x, h.z); gg.setRole(man, 'talk', { item: null }); } });
  }
  function manOut() { const gg = gangOf(); const m = man; man = null; if (!gg || !m) return; gg.setRole(m, 'walk'); const p = m.a; gg.walkTo(m, p.x + (p.x > 0 ? -1 : 1) * 24, p.z - 18, 3.4).then(() => gg.remove(m)); }
  const bub = document.createElement('div'); bub.className = 'n154-bub n156-bub'; bub.style.display = 'none'; document.body.appendChild(bub);
  bub.addEventListener('click', () => { const E = W4.current(); if (!E) { bub.style.display = 'none'; return; } snd('tap'); bub.style.display = 'none'; showCard(E); });
  const KIND_N = { opp: '', field: 'החלטת שטח', look: 'מראה' };
  const surplus = () => Math.max(0, (() => { try { return N154.stat().free; } catch (e) { return 0; } })() - keepStone());
  function showCard(E) {
    closeCard(); bub.style.display = 'none';
    card = document.createElement('div'); card.className = 'n154-msg';
    const sh = E.ev && E.ev.ship ? W3.status().ships.find((x) => x.op === E.ev.ship) : null;
    card.innerHTML = `<div><div class="hd">⚓ ${esc(E.from)} <b>${KIND_N[E.kind] || ''}</b></div><h3>${esc(E.t)}</h3>${sh ? `<div class="src">הרפסודה: עוד ${mmss(sh.left)} עד ההר</div>` : ''}<div class="src">${esc(E.src)}</div>
      <div class="row">${E.a.map((A, i) => { const why = W4.reqWhy(A, { surplus: surplus() }); const oc = outcome(A); return `<button data-i="${i}" ${why ? 'class="off" style="opacity:.5"' : ''}>${esc(A.n)}${oc ? `<br><small class="n156-oc">${esc(oc)}</small>` : ''}${why ? `<br><small style="font-size:11px">${esc(why)}</small>` : ''}</button>`; }).join('')}<button class="no" data-i="-1">לא עכשיו</button></div></div>`;
    document.body.appendChild(card);
    card.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      const i = +b.dataset.i;
      if (i < 0) { snd('tap'); closeCard(); bubSync(); return; }
      const r = W4.answer(i, { surplus: surplus() }); if (!r.ok) { snd('creak'); toast(r.why || 'אי אפשר עכשיו', '#FFA23A'); return; }
      closeCard(); manOut(); persist(); snd('coin', 2); bars();
      try { const q = r.got.find((x) => x.k === 'land'); if (q && N154.carryIn) N154.carryIn(q.n, q.mat === 'erez' ? 'log' : q.mat === 'even' ? 'stone' : q.mat === 'chevel' ? 'rope' : 'basket'); } catch (e2) { /* the store has it anyway */ }
      const L = r.got.filter((x) => x.k === 'land'), later = r.got.find((x) => x.k === 'later'), sp = r.got.find((x) => x.k === 'split'), dl = r.got.find((x) => x.k === 'delay'), bet = r.got.find((x) => x.k === 'bet'), look = r.got.find((x) => x.k === 'look');
      toast(L.length ? L.map((x) => `+${x.n + (x.y | 0)} ${MAT_ICO[x.mat]}`).join(' · ') + ' למחסן ההר' : sp ? `⚓ הרפסודה ממשיכה בזמן · ${sp.n} 🌲 רטובות מגיעות אחרי העבודה הבאה` : later ? `${later.n} ${MAT_ICO[later.mat]} אם העבודה הבאה תקבל ${'★'.repeat(LATER_STARS)} ומעלה` : dl ? `⚓ הרפסודה עוגנת: +${dl.min} דקות, הכול בטוח` : bet ? `🌊 ממשיכים! עבודה של ★★ ומעלה שומרת על כל הקורות` : look ? '✨ הדגל החדש יתנופף על הרפסודות' : '✓');
    });
  }
  function closeCard() { if (card) { card.remove(); card = null; } }
  function bubSync() {
    const E = W4.current(), show = !!E && !card && !gateEl && !playing && phase() === 'walk' && !U.isHomeOpen();
    if (!show) { bub.style.display = 'none'; return; }
    if (!man) manIn();
    bub.innerHTML = `<i>${E.kind === 'look' ? '🎨' : E.kind === 'field' ? '⚠️' : '⚓'}</i><span>${esc(E.from)}<small>${KIND_N[E.kind] ? KIND_N[E.kind] + ' · ' : ''}נגע לשמוע</small></span>`;
    bub.style.display = '';
  }
  function seaShip() { const s = W3.status().ships.find((x) => x.f < JAFFA_F && x.left > 0); return s ? s.op : null; }
  function tryMessenger(force) {
    if (card || gateEl || playing) return;
    if (phase() !== 'walk' || U.isHomeOpen() || U.summaryOpen) return;
    const w2busy = !!W2.current() || !!N154.bub();
    const E = force ? (W4.current() || (W4.n.works < 1 && (W4.n.works = 1), W4.n.lastWork = -1, W4.arrive('walk', { seaShip: seaShip() }))) : W4.arrive('walk', { w2busy, seaShip: seaShip() });
    if (!E) return; persist(); manIn(); snd('pop');
    setTimeout(() => { bubSync(); if (force && W4.current()) showCard(W4.current()); }, 2600);
  }

  /* ───────── the top bar: lime and rope ───────── */
  U.ext.addChip(() => { try { return ['sid', 'chevel'].map((m) => { if (!W4.open()[m]) return ''; const t = W4.status(m); return `<div class="b41-res n150-m" title="${MAT_N[m]} במחסן ההר ${t.free} מתוך ${t.cap}"><span class="e">${MAT_ICO[m]}</span><span>${t.free}${t.held ? `<small style="opacity:.8"> 🔒${t.held}</small>` : ''}${t.way ? `<small style="color:#FFE266"> ⏳+${t.way}</small>` : ''}</span></div>`; }).join(''); } catch (e) { return ''; } });

  /* ───────── the loop ───────── */
  let landedSeen = null, loopErr = 0;
  setInterval(() => {
    try {
      const o = W4.opening(); if (o.length) { persist(); bars(); for (const m of o) toast(`${MAT_ICO[m]} נפתח ה${MAT_N[m]}! ${m === 'sid' ? 'כבשני הסיד' : 'שוזרי החבלים'} שלחו את הראשונים`); }
      if (W4.drain()) { persist(); bars(); }
      const inNow = W3.n.ships.filter((x) => x.in).map((x) => x.op).join('|');
      if (landedSeen !== null && inNow !== landedSeen && W4.n.ashore > 0) { W4.onLanded(); persist(); bars(); }
      landedSeen = inNow;
      const rn = W4.recTick(); if (rn.length) { persist(); bars(); toast(`🔁 החוזה החוזר חודש: ${rn[0].n} 🌲 יוצאות לדרך`, '#FFE9B0'); }
      chipSync(); backSync();
      if (!card && !gateEl) { if (!W4.current()) tryMessenger(false); bubSync(); } else if (phase() !== 'walk') closeCard();
      if (!W4.current() && man) manOut();
    } catch (e) { if (!loopErr) { loopErr = 1; console.warn('[n156] loop', e && e.message); } }
  }, 1000);

  setTimeout(function links(n) {
    const h = (typeof location !== 'undefined' && location.hash) || '';
    if (/#(boq|yafo|rope|lime|sea)156/.test(h) && phase() !== 'walk' && (n | 0) < 80) { setTimeout(links, 500, (n | 0) + 1); return; }   // (the opening film closed the window again)
    if (/#boq156/.test(h)) N155.side('boq');
    if (/#yafo156/.test(h)) { if (W4.atJaffa(JAFFA_F).length) goYafo(null); else sheet('yafo', W4.n.yafoLv, 'נמל יפו · בודקים את הקורות'); }
    if (/#rope156/.test(h)) goRope(null);
    if (/#lime156/.test(h)) N155.side('store');
    if (/#sea156/.test(h)) tryMessenger(true);
  }, 3600);
  try { globalThis.__N156 = { W4, needOf, forecastM, goYafo, goRope, goQuarryKiln, gateCard, tryMessenger, showCard, chip: () => chip.style.display !== 'none', bub: () => bub.style.display !== 'none', kiln: () => kilnNext }; } catch (e) { /* */ }
}
