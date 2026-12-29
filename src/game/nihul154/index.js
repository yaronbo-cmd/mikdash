/* ── b154 ── nihul154/index.js — build 154 = שלב ג, WAVE 2 (nihul v8 §3.7, §3.10, §13; docs/specs/nihul-gal-2-he.md), without a server.
 *   mountWave2({ game })   (main.js) — waits for the base (141) and ANY stage's director (the wave lives in every stage from 3 on), then:
 *   · "צוותי משמרת" — a screen of the base's (and a button on the home): the two tasks, 2–5 workers, the price in dinars, one big button.
 *     While a shift is on, its workers are seen at work in the world (the quarry: picks on the beat; the road: stones carried), and a pill
 *     says what they do and that they go home when my next work ends (no clock). Their stones land in the hill's store then.
 *   · the MESSENGER: after a finished work, when I walk (never inside a minigame), a messenger walks up to my kohen and a card offers two
 *     real answers + "לא עכשיו". A missed opportunity goes on its way after two more works, no fine.
 *   · the hill's store (build 150's, by op id) shows its stones in the base's top bar (build 150's chip) and in the crews screen.
 *   Links: #stage=N#crews154 (the screen) · #msg154 (a messenger now, tests) · window.__N154 = { W, ui }
 * Not here (wave 3): the orders scroll, suppliers, wax-sealed contracts, the shipments map and the supply clocks. */
import { FOREMAN } from '../world/ktovot.js';   // ── tzevet-5 ──
import { createWave2, TASKS, WORKER_DINARS, SHIFT_MIN, SHIFT_MAX, quarryYield, NEED, STORE_CAP, LATER_STARS } from './model.js';
import { n150css } from '../nihul150/flags3d.js';   // ── bodkim ──
import { createNihul } from '../nihul150/model.js';
import { createGang, createBeat } from '../h109/kit.js';
import { isRestDay, dayKey } from '../hooks/loop.js';
import { BASE } from '../base141/api.js';
import { BOOK } from '../world/grid.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const flagAt = (id) => { const f = (BOOK.nihul && BOOK.nihul.flags || []).find((q) => q.station === id); return f ? [f.x, f.z] : null; };
// ── nihul-olam ── (ירון 24.12.2026 approved: the crews screen leaves the menu; the crews' foreman stands in the world by the quarry,
//  a tap on him opens the same choice on a card over the world, and the workers WALK from his place to their work). #nihulOlam=0 = old.
const OLAM = (() => { try { return !/[?&#]nihulOlam=0\b/.test(location.search + location.hash); } catch (e) { return true; } })();
const KIND_N = { opp: '', field: 'החלטת שטח', look: 'מראה' };

const CSS = `
.n154-pill{position:fixed;left:12px;bottom:84px;z-index:42;direction:rtl;font-family:Heebo,system-ui,sans-serif;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:16px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;background:linear-gradient(#C99B5E,#8E6436);color:#fff;font:800 13.5px Heebo,system-ui;cursor:pointer;max-width:min(360px,70vw)}
.n154-pill i{font-style:normal;font-size:22px;animation:n154hit .55s ease-in-out infinite}.n154-pill small{display:block;font-weight:700;font-size:11.5px;opacity:.92}
@keyframes n154hit{50%{transform:rotate(-18deg) translateY(-2px)}}
body.h109-act .n154-pill{display:none}
.n154-msg{position:fixed;inset:0;z-index:86;display:flex;align-items:flex-end;justify-content:center;padding-bottom:18px;direction:rtl;font-family:Heebo,system-ui,sans-serif;color:#fff;pointer-events:none}
.n154-msg>div{pointer-events:auto;width:min(560px,94vw);border-radius:18px;border:3px solid #1B1340;background:linear-gradient(#F3E3B8,#D9BE82);color:#2A1A06;box-shadow:0 6px 0 #1B1340;padding:10px 14px 12px;animation:n154up .35s cubic-bezier(.3,1.5,.5,1)}
@keyframes n154up{from{transform:translateY(120%)}}
.n154-msg .hd{display:flex;align-items:center;gap:8px;font:900 13px Heebo,system-ui;opacity:.85}.n154-msg .hd b{background:#1B1340;color:#FFE266;border-radius:8px;padding:0 8px;font-size:12px}
.n154-msg h3{margin:4px 0 2px;font:900 19px Heebo,system-ui}
.n154-msg .src{font:700 11.5px Heebo,system-ui;opacity:.7;margin-bottom:8px}
.n154-msg .row{display:flex;gap:8px;flex-wrap:wrap}
.n154-msg button{flex:1 1 180px;font:900 15.5px Heebo,system-ui;border:3px solid #1B1340;border-radius:14px;box-shadow:0 4px 0 #1B1340;min-height:52px;padding:4px 12px;cursor:pointer;color:#1B1340;background:linear-gradient(#FFE266,#FFB21C);transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.n154-msg button:active{transform:translateY(2px) scale(.95)}
.n154-msg button.no{flex:0 0 auto;background:linear-gradient(#fff,#E6DCC6);font-size:13.5px;min-height:40px;align-self:center}
.n154-got{position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:87;pointer-events:none;font:900 clamp(18px,3.4vw,30px) Heebo,system-ui;color:#FFE266;text-shadow:0 3px 0 #1B1340,0 0 18px rgba(0,0,0,.4);direction:rtl;animation:n154got 1.9s ease-out forwards;white-space:nowrap}
@keyframes n154got{0%{transform:translate(-50%,30px) scale(.5);opacity:0}15%{transform:translate(-50%,0) scale(1.15);opacity:1}25%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-40px);opacity:0}}
.n154-tk{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0}
.n154-tk button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:right;padding:10px 12px!important;min-height:86px;border-radius:16px!important}
.n154-tk button b{font-size:16px}.n154-tk button small{font-size:12.5px;font-weight:700;opacity:.92}
.n154-tk button.on{background:linear-gradient(#FFE266,#FFB21C)!important;color:var(--ink)}
.n154-tk button.off{opacity:.5}
.n154-sz{display:flex;gap:8px;justify-content:center;margin:6px 0 10px}
.n154-sz button{width:58px;height:58px;border-radius:14px!important;font:900 22px Heebo,system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.n154-sz button small{font-size:10.5px;font-weight:800}.n154-sz button.on{background:linear-gradient(#FFE266,#FFB21C)!important;color:var(--ink)}
.n154-men{display:flex;justify-content:center;gap:2px;font-size:28px;min-height:36px}
.n154-go{display:flex;justify-content:center}.n154-go .b41-btn{min-width:240px;min-height:56px;font-size:18px}
.n154-now{background:linear-gradient(#C99B5E,#8E6436);border:3px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);padding:10px 14px;margin-bottom:10px;font-weight:800}
.n154-now b{font-size:18px;display:block}
.n154-st{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.n154-st>div{background:rgba(6,12,36,.45);border:2.5px solid var(--ink);border-radius:14px;padding:4px 10px;font-weight:800;font-size:13px}
.n154-need{position:fixed;left:12px;bottom:140px;z-index:42;direction:rtl;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:16px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;background:linear-gradient(#FFE9B0,#F2C25A);color:#2A1A06;font:800 13.5px Heebo,system-ui;cursor:pointer;max-width:min(380px,72vw)}
.n154-need small{display:block;font-weight:700;font-size:11.5px;opacity:.85}.n154-need i{font-style:normal;font-size:22px}
body.h109-act .n154-need,body.h109-act .n154-bub{display:none}
.n154-bub{position:fixed;right:14px;bottom:150px;z-index:43;direction:rtl;display:flex;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:22px 22px 6px 22px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;background:#FFF8E6;color:#1B1340;font:900 15px Heebo,system-ui;cursor:pointer;animation:n154bob 1.1s ease-in-out infinite;max-width:min(320px,60vw)}
.n154-bub i{font-style:normal;font-size:26px}.n154-bub small{display:block;font-weight:700;font-size:11.5px;opacity:.75}
@keyframes n154bob{50%{transform:translateY(-5px)}}
.n154-chain{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;font:800 13px Heebo,system-ui;margin:4px 0 8px}.n154-chain span{background:rgba(6,12,36,.45);border:2px solid var(--ink);border-radius:10px;padding:2px 8px}.n154-chain span.on{background:#FFB21C;color:var(--ink)}
.n154-after{text-align:center;font:900 15px Heebo,system-ui;margin:2px 0 8px}
.mini9 span{display:none!important}.mini9.mini9{animation:none;padding:5px 8px;gap:3px}
.n154-boss{right:auto;bottom:auto;transform:translate(-50%,-100%);border-radius:22px 22px 22px 6px}
.n154-bc{position:fixed;inset:0;z-index:86;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px;direction:rtl;font-family:Heebo,system-ui,sans-serif;color:#fff;background:rgba(6,10,30,.25)}
.n154-bc>div{width:min(640px,96vw);max-height:78vh;overflow:auto;border-radius:18px;border:3px solid #1B1340;background:linear-gradient(#2B3FA8,#1B2670);box-shadow:0 6px 0 #1B1340;padding:8px 12px 12px;animation:n154up .35s cubic-bezier(.3,1.5,.5,1)}
.n154-bc .hd{display:flex;align-items:center;gap:8px;font:900 15px Heebo,system-ui}.n154-bc .hd b{background:#FFE266;color:#1B1340;border-radius:8px;padding:1px 10px}.n154-bc .hd span{opacity:.8;font-size:12.5px;flex:1}
.n154-bc .x{position:relative;top:auto;left:auto;border:0;background:#fff;color:#1B1340;border-radius:10px;font:900 16px Heebo;width:34px;height:34px;cursor:pointer}
body.h109-act .n154-boss,body.h109-act .n154-bc{display:none}
.n154-hist{font-weight:700;font-size:12.5px;opacity:.9;line-height:1.7;margin-top:8px}
`;

export function mountWave2(o = {}) {
  const game = () => { try { return o.game ? o.game() : null; } catch (e) { return null; } };
  let up = false, tries = 0;
  const iv = setInterval(() => {
    const g = game(); tries++;
    if (tries > 2400) { clearInterval(iv); return; }
    const B = g && g.base141, D = g && g.h109;
    if (!B || !B.ui || !B.ui.ext || !D || !D.X || !g.state) return;
    clearInterval(iv); if (up) return; up = true;
    try { start(g); } catch (e) { console.warn('[n154] start', e); }
  }, 250);
}

function start(g) {
  const B = g.base141, U = B.ui, K = U.ext.kit, D = () => g.h109;
  const G = () => g.state;
  const rest = () => { try { return isRestDay(dayKey(Date.now())); } catch (e) { return false; } };
  const persist = () => { try { g.save(); } catch (e) { /* */ } };
  const N150 = (globalThis.__N150 && globalThis.__N150.model) || createNihul({ G, site: () => null, rest, base: () => G() && G().b141 });
  const builtN = (n) => { try { const L = globalThis.__H151 && globalThis.__H151.stages(); const s = L && L.find((q) => q.n === n); return !!(s && s.state === 'built'); } catch (e) { return false; } };
  const demo = () => typeof location !== 'undefined' && /#w154-open\b/.test(location.hash);   // (tests: open the wave without playing stages 1–2)
  const W = createWave2({ G, n150: () => (globalThis.__N150 && globalThis.__N150.model) || N150, rest, built: (n) => demo() ? n <= 4 : builtN(n),
    purse: { spend: (op, k) => { try { return B.model.spend(op, k); } catch (e) { return { ok: false }; } } },
    yard: () => { const s = G() && G().h139; return s ? s.blocks | 0 : 0; }, takeYard: (k) => { const s = G() && G().h139; if (s) s.blocks = Math.max(0, (s.blocks | 0) - k); } });
  if (!document.getElementById('n154-css')) { const s = document.createElement('style'); s.id = 'n154-css'; s.textContent = CSS; document.head.appendChild(s); }
  const stones = () => { try { return ((globalThis.__N150 && globalThis.__N150.model) || N150).store.free('even'); } catch (e) { return 0; } };
  const stat = () => { try { return W.status(); } catch (e) { return { free: stones(), held: 0, way: 0, cap: STORE_CAP, room: 0 }; } };
  const phase = () => { try { const d = D(); return d && d.phase ? d.phase() : 'off'; } catch (e) { return 'off'; } };

  /* ───────── the crew in the world (seen at work while the shift is on: never standing) ───────── */
  let gang = null, gangX = null, men = [], beat = null, msgMan = null;
  let walkIn = false, boss = null;   // ── nihul-olam ──
  const campAt = () => {   // the foreman's fixed place: by the quarry in stage 1, beside the stage's first fixed crew later (BOOK.hamon.sN), 7 amot toward the court
    try { const H9 = D(), SG = { wall: '2', sorag: '3', gates: '4', nashim: '5', nikanor: '6', lishka: '7', yesod: '8' }[H9 && H9.site]; if (!/[?&#]olam=old\b/.test(location.search + location.hash)) { const q = FOREMAN[SG || (H9 && H9.site === 'har' ? 1 : 0)]; if (q) return [q[0], q[1]]; }   // ── tzevet-5 ── (tested places)
      const L = SG && BOOK.hamon && BOOK.hamon['s' + SG];
      if (L && L[0]) { const [x, z] = L[0], d = Math.hypot(x, z) || 1; return [x - (x / d) * 7, z - (z / d) * 7]; } } catch (e) { /* */ }
    const q = flagAt('n:quarry') || [59, -430]; return [q[0] - 26, q[1] + 34]; };
  function gangOf() {
    const d = D(), X = d && d.X; if (!X || !X.actors || !X.actors()) return null;
    if (gangX !== X) { try { if (gang) gang.clear(); } catch (e) { /* */ } gang = createGang(X); gangX = X; beat = createBeat(X); men = []; msgMan = null; boss = null; }
    return gang;
  }
  function crewSync() {
    const sh = W.n.shift, gg = gangOf(); if (!gg) return;
    const want = sh ? sh.size : 0;
    if (men.length === want && (!sh || men.task === sh.task)) return;
    for (const w of men) gg.remove(w); men = []; men.task = sh ? sh.task : null;
    if (!sh) return;
    const at = flagAt('n:quarry') || [59, -430], rd = flagAt('road:n') || [-117, -293];
    if (OLAM && walkIn) { walkIn = false; const cp = campAt();   // ── nihul-olam ── (from the foreman's place, on foot, to the work)
      for (let i = 0; i < want; i++) {
        const sx = cp[0] + (i - want / 2) * 1.6, sz = cp[1] + 2;
        if (sh.task === 'chatziva') { const a = (i / want) * Math.PI * 1.2 - 0.6, x = at[0] + Math.cos(a) * 7, z = at[1] + 10 + Math.sin(a) * 5, role = i % 2 ? 'hammer' : 'pick';
          const w = gg.add(sx, sz, { role: 'walk', crew: 2, col2: W.n.looks.sash }); if (!w) continue; men.push(w);
          gg.walkTo(w, x, z, 2.8 + i * 0.15).then(() => { if (men.includes(w)) { gg.setRole(w, role, { fx: at[0], fz: at[1] + 4, off: i * 0.11 }); gg.face(w, at[0], at[1] + 4); } }); }
        else { men.push(gg.add(sx, sz, { role: 'carry', from: [at[0] - 20 + i * 2, at[1] + 30], to: [rd[0] + i * 2, rd[1]], item: 'stone', crew: 2, col2: W.n.looks.sash })); }
      }
      men.task = sh.task; return;
    }   // ── /nihul-olam ──
    for (let i = 0; i < want; i++) {
      if (sh.task === 'chatziva') { const a = (i / want) * Math.PI * 1.2 - 0.6, x = at[0] + Math.cos(a) * 7, z = at[1] + 10 + Math.sin(a) * 5; men.push(gg.add(x, z, { role: i % 2 ? 'hammer' : 'pick', fx: at[0], fz: at[1] + 4, crew: 2, off: i * 0.11, col2: W.n.looks.sash })); }
      else { const t = i / Math.max(1, want - 1); men.push(gg.add(rd[0] + 18 * t, rd[1] - 14 * t, { role: 'carry', from: [at[0] - 20 + i * 2, at[1] + 30], to: [rd[0] + i * 2, rd[1]], item: 'stone', crew: 2, col2: W.n.looks.sash })); }
    }
    men.task = sh.task;
  }
  let lastT = performance.now();
  (function loop(t) { try { const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t; if (gang && beat) { beat.step(dt); gang.update(dt, beat); } } catch (e) { /* */ } requestAnimationFrame(loop); })(performance.now());

  /* ───────── the pill: what the crew does now ───────── */
  const pill = document.createElement('div'); pill.className = 'n154-pill'; pill.style.display = 'none'; document.body.appendChild(pill);
  pill.addEventListener('click', () => { K.snd('tap', { level: 1 }); if (OLAM) openBoss(); else U.screen('crews'); });   // ── nihul-olam ──
  function pillSync() {
    const sh = W.n.shift, home = U.isHomeOpen();
    if (!sh || home) { pill.style.display = 'none'; return; }
    const T = TASKS[sh.task];
    pill.innerHTML = `<i>${sh.task === 'chatziva' ? '⛏' : '🪨'}</i><span>${W.n.looks.sign || ''} ${sh.size} פועלים ${esc(T.verb)}<small>עד שתסיים את העבודה הבאה שלך · ${sh.units} אבנים למחסן</small></span>`;
    pill.style.display = '';
  }

  /* ───────── the crews screen (§3.7) ───────── */
  const pick = { task: 'chatziva', size: 3 };
  function drawCrews(s, body, map) {
    const op = W.open(), sh = W.n.shift, p = (() => { try { return B.model.purse(); } catch (e) { return { dinars: 0 }; } })();
    if (!op.crews) {
      body.innerHTML = `<div class="b41-note" style="padding:14px;font-size:15px">👷 צוותי המשמרת נפתחים <b>אחרי שלב 2, חומת העזרה</b>. עד אז בונים בידיים, וכל אבן שבוקעים היא שלכם.</div>`;
      return;
    }
    const t0 = stat();
    const st = `<div class="n154-st"><div>🪨 במחסן ההר: <b>${t0.free}</b> מתוך ${t0.cap}</div>${t0.held ? `<div>🔒 שמורות לעבודה: <b>${t0.held}</b></div>` : ''}${t0.way ? `<div>⏳ בדרך: <b>${t0.way}</b></div>` : ''}${t0.yard ? `<div>🏞 בחצר המחצבה: <b>${t0.yard}</b></div>` : ''}${t0.room < 1 ? `<div style="color:#FFE266">המחסן מלא: אפשר לבנות, ומה שייחצב עכשיו יחכה בחצר</div>` : ''}<div>🪙 בכיס: <b>${p.dinars}</b></div><div>🤝 עזרה שנתת: <b>${W.n.help}</b> דינרים</div></div>`;
    if (sh) {
      const T = TASKS[sh.task];
      body.innerHTML = st + `<div class="n154-now"><b>👷 ${W.n.looks.sign || ''} ${sh.size} פועלים ${esc(T.verb)}</b>הם עובדים לצידך עד שתסיים את העבודה הבאה שלך, ואז ${sh.units} אבנים נכנסות למחסן והם הולכים הביתה. אין שעון: המשמרת מחכה לך.</div>
        <div class="n154-go"><button class="b41-btn y" data-a="work">לעבודה! ›</button></div>${hist()}`;
      map.work = () => { try { U.closeHome(); } catch (e) { /* */ } setTimeout(() => { try { D().goTo(); } catch (e) { /* */ } }, 250); };
      return;
    }
    const cost = W.shiftCost(pick.size), can = W.canTask(pick.task), rich = p.dinars >= cost;
    const yardN = W.yard();
    const units = pick.task === 'hovala' ? Math.min(pick.size, yardN) : pick.size, brings = Math.min(units, t0.room), lost = units - brings;
    const chain = `<div class="n154-chain"><span class="${pick.task === 'chatziva' ? 'on' : ''}">⛏ חציבה</span>›<span class="${pick.task === 'hovala' ? 'on' : ''}">🏞 חצר המחצבה (${yardN})</span>›<span class="on">🛷 הובלה</span>›<span class="on">🏛 מחסן ההר</span></div>`;
    const after = `<div class="n154-after">יש לך ${t0.free} 🪨 · המשמרת תוסיף ${brings} · אחריה יהיו ${t0.free + t0.way + brings}${lost > 0 ? ` <small style="color:#FFA23A">(המחסן מתמלא: ${lost} יחכו בחצר המחצבה, לא הולכים לאיבוד)</small>` : ''}</div>${lost > 0 && t0.room >= SHIFT_MIN && pick.task === 'chatziva' ? `<div class="n154-go" style="margin-bottom:6px"><button class="b41-btn w" data-a="size" data-k="${t0.room}">👷 יש מקום ל־${t0.room}: צוות של ${t0.room} · ${W.shiftCost(t0.room)} 🪙</button></div>` : ''}${t0.half ? `<div class="n154-after" style="color:#FFE266">☀ המשמרת הראשונה היום בחצי מחיר</div>` : ''}`;
    body.innerHTML = st + `<div class="b41-note" style="padding:8px 12px">משמרת = פועלים זמניים שעובדים לצידך <b>עבודה אחת</b>. הם <b>חוצבים ומובילים</b>, אף פעם לא מניחים אבן ולא בונים במקומך. משלמים פעם אחת מהדינרים שלך, וזה נרשם כ<b>עזרה</b>.</div>
      ${plan()}${chain}<div class="n154-tk">${Object.entries(TASKS).map(([k, T]) => { const c = W.canTask(k); return `<button class="b41-btn${pick.task === k ? ' on' : ''}${c.ok ? '' : ' off'}" data-a="task" data-k="${k}"><b>${k === 'chatziva' ? '⛏' : '🪨'} ${esc(T.n)}</b><small>${esc(c.ok ? T.why : c.why)}</small></button>`; }).join('')}</div>
      <div class="n154-sz">${[2, 3, 4, 5].map((n) => `<button class="b41-btn${pick.size === n ? ' on' : ''}" data-a="size" data-k="${n}">${n}<small>${W.shiftCost(n)} 🪙</small></button>`).join('')}</div>
      <div class="n154-men">${'👷'.repeat(pick.size)}</div>${can.ok ? after : ''}
      <div class="n154-go"><button class="b41-btn ${can.ok && !rest() ? 'y' : 'w'}" data-a="${!rich && can.ok && !rest() ? 'earn' : 'fund'}">${rest() ? 'שבת: ההר שובת' : !can.ok ? esc(can.why) : rich ? `ממן משמרת · ${cost} 🪙` : `חסרים ${cost - p.dinars} דינרים · לעבודה שמביאה נקודות ›`}</button></div>
      <div class="b41-note" style="margin-top:8px;font-size:12.5px">אין לכם דינרים? בונים הכול בידיים: כל עבודה מביאה נקודות, וכל 1,000 נקודות הן דינר.</div>${hist()}`;
    map.task = (k) => { pick.task = k; K.snd('tap', { level: 1 }); drawCrews(s, body, map); };
    map.size = (k) => { pick.size = Math.max(SHIFT_MIN, Math.min(SHIFT_MAX, +k || 3)); K.snd('tap', { level: 1 }); drawCrews(s, body, map); };
    map.earn = () => { try { U.closeHome(); } catch (e) { /* */ } setTimeout(() => { try { D().goTo(); } catch (e) { /* */ } }, 300); };
    map.fund = () => {
      const r = W.fund('f' + Date.now().toString(36), pick.size, pick.task);
      if (!r.ok) { K.snd('creak', { level: 1 }); toast(r.why || 'לא אפשרי עכשיו', '#FFA23A'); return; }
      persist(); K.snd('coin', { level: 2 }); try { K.buzz && K.buzz(30); } catch (e) { /* */ }
      try { U.barsUpdate(); } catch (e) { /* */ }
      walkIn = OLAM; crewSync(); pillSync(); toast(`👷 ${r.shift.size} פועלים יצאו ל${TASKS[r.shift.task].n}`);
      drawCrews(s, body, map);
    };
  }
  /** the works ahead in this stage and their stone (ChatGPT round 1: "תכנון קדימה") */
  function plan() {
    try {
      const d = D(); if (!d || !d.openList || !d.pack) return '';
      const pk = d.pack.key, L = d.openList().slice(0, 4); if (!L.length) return '';
      const tk = /#need154=([a-z]+)/.exec((typeof location !== 'undefined' && location.hash) || '');
      const t = stat(); let left = t.free + t.way, any = false;
      const rows = L.map((q) => { const n = NEED[pk + ':' + q.k] || (tk && tk[1] === q.k ? 1 : 0); if (n) any = true; const ok = !n || left >= n; if (n && ok) left -= n; return `<span style="opacity:${ok ? 1 : .65}">${esc(TITLE[pk + ':' + q.k] || NAMES[q.k] || 'עבודה')} ${n ? `🪨${n}${ok ? ' ✓' : ' ✗'}` : '· בלי אבן'}</span>`; });
      if (!any) return '';
      const short = rows.some((x) => x.includes('✗'));
      return `<div class="n154-st" style="flex-direction:column"><div><b>📋 העבודות הקרובות בשלב:</b> ${rows.join(' · ')}<br><small>${short ? '⛏ כדאי לחצוב או לממן משמרת לפני שמגיעים אליהן' : '✓ יש מספיק אבן לכל העבודות הקרובות (כולל מה שבדרך)'}</small></div></div>`;
    } catch (e) { return ''; }
  }
  const NAMES = { maalot: 'המעלות', ot: 'האות', steps: 'המעלות', gazit: 'הגזית', vault: 'הקשתות' };
  const hist = () => (W.n.hist.length ? `<div class="n154-hist">${W.n.hist.slice(0, 5).map((h) => '· ' + esc(h.txt)).join('<br>')}</div>` : '');
  if (!OLAM || /#crews154/.test((typeof location !== 'undefined' && location.hash) || '')) U.ext.addScreen('crews', 'צוותי משמרת', drawCrews);   // ── nihul-olam ── (not in the menu: the foreman)
  if (!OLAM) BASE.homeSlot('crews154', { label: 'צוותי עבודה',   /* ── ichud ── (was 'צוותים', too close to 'הצוות') */  icon: '<span style="font-size:30px;line-height:1">👷</span>', side: 'right', badge: () => (W.n.shift ? 1 : 0), onTap: () => U.screen('crews') });

  /* ── nihul-olam ── the crews' foreman in the world: he stands at his fixed place by the quarry pointing at the work (never idle); a chip over
   *  his head says what he offers; a tap opens the crews' choice on a card over the world (drawCrews itself, no second copy of the rules) ── */
  const bossChip = document.createElement('button'); bossChip.className = 'n154-bub n154-boss'; bossChip.style.display = 'none'; document.body.appendChild(bossChip);
  bossChip.addEventListener('click', (e) => { e.stopPropagation(); K.snd('tap', { level: 1 }); openBoss(); });
  let bossCard = null;
  function openBoss() {
    closeBoss(); bossCard = document.createElement('div'); bossCard.className = 'n154-bc';
    bossCard.innerHTML = `<div><div class="hd"><b>👷 רב הפועלים</b><span>${(() => { try { return D().site === 'har' || !D().site ? 'ליד המחצבה' : 'ליד הצוותים של השלב'; } catch (e) { return ''; } })()}</span><button class="x" data-a="x">✕</button></div><div class="bd"></div></div>`;
    document.body.appendChild(bossCard);
    const body = bossCard.querySelector('.bd'), map = {};
    const draw = () => { try { drawCrews(null, body, map); } catch (e) { console.warn('[n154] boss', e && e.message); } };
    bossCard.addEventListener('click', (e) => {
      if (e.target === bossCard) { closeBoss(); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; e.stopPropagation();
      if (b.dataset.a === 'x') { closeBoss(); return; }
      const f = map[b.dataset.a]; if (typeof f === 'function') { f(b.dataset.k); if (b.dataset.a === 'earn') closeBoss(); else if (b.dataset.a === 'work' || b.dataset.a === 'fund' && W.n.shift) setTimeout(closeBoss, 900); }
    });
    draw();
  }
  function closeBoss() { if (bossCard) { bossCard.remove(); bossCard = null; } }
  function bossSync() {
    if (!OLAM) return;
    const gg = gangOf(), d = D(), X = d && d.X, op = W.open();
    const want = !!(gg && op.crews && phase() === 'walk' && !U.isHomeOpen());
    if (!want) { bossChip.style.display = 'none'; return; }
    const cp = campAt();
    if (boss && boss.at !== cp.join()) { gg.remove(boss); boss = null; }
    if (!boss) { boss = gg.add(cp[0], cp[1], { role: 'point', fx: cp[0] * 1.2, fz: cp[1] * 1.2, crew: 3 }); if (boss) boss.at = cp.join(); }
    try {
      const cam = X.camera, T = X.THREE, P = bossSync.P || (bossSync.P = new T.Vector3()), y = boss && boss.a ? (boss.a.y || 0) : 0;
      P.set(cp[0], y + 4.2, cp[1]); const far = P.distanceTo(cam.position) > 160; P.project(cam);
      if (far) { bossChip.style.display = 'none'; return; }
      // (off the frame but near: the chip waits at the frame's edge with an arrow, like the sites' flags, so he is found)
      let x = P.x, yy = P.y, edge = 0; if (P.z > 1) { x = -x; yy = -Math.abs(yy) - 1; }
      if (P.z > 1 || Math.abs(x) > 0.9 || yy < -0.85 || yy > 0.9) { const k = Math.max(Math.abs(x) / 0.84, Math.abs(yy) / 0.74, 1); x /= k; yy /= k; edge = x < 0 ? -1 : 1; }
      bossChip.style.left = ((x * 0.5 + 0.5) * innerWidth) + 'px'; bossChip.style.top = ((-yy * 0.5 + 0.5) * innerHeight) + 'px';
      { const ph = OLAM && innerHeight < 460, mini = ph && edge !== 0; bossChip.classList.toggle('mini9', mini); if (mini) { bossChip.style.left = (edge < 0 ? 138 : innerWidth - 138) + 'px'; bossChip.style.top = '136px'; } else if (ph) bossChip.style.top = Math.max(152, Math.min(innerHeight - 70, (-yy * 0.5 + 0.5) * innerHeight)) + 'px'; }   // ── bodkim ── (a phone: the chips lay on the bars and on the instruction; off the frame only the icon waits at the edge)
      bossChip.dataset.edge = edge;
      const sh = W.n.shift;
      bossChip.innerHTML = `${bossChip.dataset.edge === '-1' ? '<b>◀</b>' : ''}<i>👷</i><span>רב הפועלים<small>${sh ? `${sh.size} פועלים ${esc(TASKS[sh.task].verb)}` : 'צריך ידיים? שלח צוות'}</small></span>${bossChip.dataset.edge === '1' ? '<b>▶</b>' : ''}`;
      bossChip.style.display = '';
    } catch (e) { bossChip.style.display = 'none'; }
  }
  (function bossLoop() { try { bossSync(); } catch (e) { /* */ } requestAnimationFrame(bossLoop); })();
  if (OLAM && /#crews154\b/.test((typeof location !== 'undefined' && location.hash) || '')) setTimeout(openBoss, 2400);
  // ── /nihul-olam ──

  /* ───────── the messenger (§3.10) ───────── */
  let card = null;
  function toast(txt, col) { const d = document.createElement('div'); d.className = 'n154-got'; if (col) d.style.color = col; d.textContent = txt; document.body.appendChild(d); setTimeout(() => d.remove(), 2000); }
  function heroXZ() { try { const h = D().X.heroAt(); return h && Number.isFinite(h.x) ? h : null; } catch (e) { return null; } }
  function messengerIn() {
    const gg = gangOf(), h = heroXZ(); if (!gg || !h) return;
    if (msgMan) { gg.remove(msgMan); msgMan = null; }
    const a = Math.atan2(h.z, h.x) + 0.6, fx = h.x + Math.cos(a) * 22, fz = h.z + Math.sin(a) * 22;
    msgMan = gg.add(fx, fz, { variant: 'pilgrim', role: 'walk', crew: 1 });
    if (msgMan) gg.walkTo(msgMan, h.x + Math.cos(a) * 3, h.z + Math.sin(a) * 3, 3.2).then(() => { if (msgMan) { gg.face(msgMan, h.x, h.z); gg.setRole(msgMan, 'talk'); } });
  }
  function messengerOut() {
    const gg = gangOf(); const m = msgMan; msgMan = null; if (!gg || !m) return;
    gg.setRole(m, 'walk'); const p = m.a; gg.walkTo(m, p.x + (p.x > 0 ? 1 : -1) * 24, p.z + 18, 3.4).then(() => gg.remove(m));
  }
  /** what he offered comes on foot: his friends carry the stones to the child's feet, lay them down and go */
  function stonesIn(n, item = 'stone') {
    const gg = gangOf(), h = heroXZ(); if (!gg || !h || !(n > 0)) return;
    let a = Math.atan2(h.z, h.x) + 0.6; try { const c = D().X.camera.position; a = Math.atan2(h.z - c.z, h.x - c.x) + 0.75; } catch (e) { /* */ }   // (from ahead of the child, inside the picture)
    for (let i = 0; i < Math.min(3, n); i++) {
      const sx = h.x + Math.cos(a) * (15 + i * 2.6), sz = h.z + Math.sin(a) * (15 + i * 2.6), w = gg.add(sx, sz, { variant: 'pilgrim', role: 'walk', item, crew: 1 }); if (!w) continue;
      const lx = h.x + Math.cos(a) * (3.4 + i * 1.8), lz = h.z + Math.sin(a) * (3.4 + i * 1.8), AC = D().X.actors();
      gg.walkTo(w, lx, lz, 2.4).then(() => setTimeout(() => { try {
        K.snd('stone', { level: 1 }); AC.setItem(w.a, null);
        const lay = AC.prop(item, lx - Math.cos(a) * 1.4, (w.a.y || 0) + (item === 'stone' ? 0.3 : 0.1), lz - Math.sin(a) * 1.4, a); setTimeout(() => { try { AC.unprop(lay); } catch (e) { /* */ } }, 9000);   // (it lies before the child for a while, then the store has it)
        setTimeout(() => { try { gg.walkTo(w, sx, sz, 2.8).then(() => gg.remove(w)); } catch (e) { /* */ } }, 900);
      } catch (e) { /* */ } }, 700));
    }
  }
  function showCard(E) {
    closeCard(); try { bub.style.display = 'none'; need.style.display = 'none'; } catch (e) { /* */ }
    card = document.createElement('div'); card.className = 'n154-msg';
    card.innerHTML = `<div><div class="hd">📜 ${esc(E.from)} <b>${KIND_N[E.kind] || ''}</b></div><h3>${esc(E.t)}</h3><div class="src">${esc(E.src)}</div>
      <div class="row">${E.a.map((A, i) => `<button data-i="${i}">${esc(A.n)}</button>`).join('')}<button class="no" data-i="-1">לא עכשיו</button></div></div>`;
    document.body.appendChild(card);
    card.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      const i = +b.dataset.i;
      if (i < 0) { K.snd('tap', { level: 1 }); closeCard(); bubSync(); return; }   // (not now: he waits beside the road with his bubble until two more works pass)
      const r = W.answer(i); closeCard(); messengerOut(); persist();
      if (!r.ok) return;
      K.snd('coin', { level: 2 });
      const now = r.got.filter((x) => x.k === 'store').reduce((a, x) => a + x.n, 0), later = r.got.filter((x) => x.k === 'later').reduce((a, x) => a + x.n, 0), look = r.got.find((x) => x.k === 'look');
      stonesIn(now);
      const yy = r.got.reduce((a, x) => a + (x.y | 0), 0);
      toast(now || yy ? `+${now} 🪨 למחסן ההר${yy ? ` · ${yy} בחצר` : ''}` : later ? `${later} 🪨 אם העבודה הבאה תקבל ${'★'.repeat(LATER_STARS)} ומעלה` : look ? (look.kind === 'sash' ? '✨ פועלי ההר יחגרו את החגורה במשמרת הבאה' : `✨ ${look.v} הסימן של צוות ההר`) : '✓');
      try { U.barsUpdate(); } catch (e) { /* */ }
    });
  }
  function closeCard() { if (card) { card.remove(); card = null; } }
  /* rule-67 round 1 (Gemini + ChatGPT): the messenger never throws a card at me. He walks up and waits with a speech bubble; the card
   * opens only when I tap him. Look events too: a bubble I may ignore (he goes after two works, no fine). */
  const bub = document.createElement('div'); bub.className = 'n154-bub'; bub.style.display = 'none'; document.body.appendChild(bub);
  bub.addEventListener('click', () => { const E = W.current(); if (!E) { bub.style.display = 'none'; return; } K.snd('tap', { level: 1 }); bub.style.display = 'none'; showCard(E); });
  function bubSync() {
    const E = W.current(), show = !!E && !card && !gateEl && phase() === 'walk' && !U.isHomeOpen();
    if (!show) { bub.style.display = 'none'; return; }
    if (!msgMan) messengerIn();
    bub.innerHTML = `<i>${E.kind === 'look' ? '🎨' : E.kind === 'field' ? '⚠️' : '📜'}</i><span>${esc(E.from)}<small>${KIND_N[E.kind] ? KIND_N[E.kind] + ' · ' : ''}נגע לשמוע</small></span>`;
    bub.style.display = '';
  }
  function tryMessenger(force) {
    if (card || gateEl) return;
    if (phase() !== 'walk' || U.isHomeOpen() || U.summaryOpen) return;
    const E = force ? (W.current() || W.arrive('walk')) : W.arrive('walk'); if (!E) return;
    persist(); messengerIn(); K.snd('pop', { level: 1 });
    setTimeout(() => { bubSync(); if (force && W.current()) showCard(W.current()); }, 2600);   // (force: the tests' straight card)
  }

  /* ───────── the stone need, BEFORE the block (rule-67 round 1): walking toward a stone work whose stones are not there → a hint ───────── */
  const need = document.createElement('div'); need.className = 'n154-need'; need.style.display = 'none'; document.body.appendChild(need);
  let needK = null;
  need.addEventListener('click', () => { if (!needK) return; K.snd('tap', { level: 1 }); goQuarry(needK); });
  function needNow() {
    try {
      const d = D(); if (!d || !W.open().crews || phase() !== 'walk' || U.isHomeOpen()) return null;
      const pk = d.pack && d.pack.key; if (!pk) return null;
      const st = d.state && d.state(); const id = st && st.mission; const L = d.openList ? d.openList() : [];
      const m = (id && L.find((q) => q.id === id)) || null; if (!m) return null;
      const tk = /#need154=([a-z]+)/.exec((typeof location !== 'undefined' && location.hash) || '');   // (tests: that kind takes 1 stone)
      const n = NEED[pk + ':' + m.k] || (tk && tk[1] === m.k ? 1 : 0); if (!n) return null;
      const t = stat(); return t.free >= n ? null : { k: m.k, pack: pk, need: n, have: t.free, way: t.way };
    } catch (e) { return null; }
  }
  function needSync() {
    const q = needNow(); needK = q ? q.k : null;
    if (!q || card || gateEl) { need.style.display = 'none'; return; }
    need.innerHTML = `<i>🪨</i><span>${esc(TITLE[q.pack + ':' + q.k] || 'העבודה הקרובה')} צריכה ${q.need} · במחסן ${q.have}${q.way ? ` · בדרך ${q.way}` : ''}<small>⛏ נגע כדי לחצוב בידיים (חינם) ולחזור לכאן</small></span>`;
    need.style.display = '';
  }
  /* the quarry by hand, and BACK TO THE SAME WORK (Gemini): remember the work's kind, and after the visit go straight to it */
  let backTo = null;
  function goQuarry(k) {
    backTo = k || null;
    setTimeout(() => { try { if (!globalThis.__H151.visit(1, ['bkia'])) { backTo = null; toast('המחצבה תיפתח בעוד רגע', '#FFA23A'); } } catch (e2) { backTo = null; console.warn('[n154] quarry', e2 && e2.message); } }, 200);
  }
  let backSeen = 0, backTry = 0, backN = 0;
  function backSync() {   // (robust: wait until the stage's director has settled after the visit, then ask; retry a few times, never forever)
    if (!backTo) { backSeen = 0; backN = 0; return; }
    if (phase() !== 'walk' || U.isHomeOpen() || card || gateEl) return;
    try {
      const d = D(); if (!d || !d.pack || d.pack.key === 'h139' || !d.goKind) { backSeen = 0; return; }
      const t = performance.now(); if (!backSeen) { backSeen = t; return; }
      if (t - backSeen < 2500 || t - backTry < 6000) return;
      if (backN >= 4) { backTo = null; return; }
      backTry = t; backN++; d.goKind(backTo);
    } catch (e) { backTo = null; }
  }

  /* ───────── the stone gate (§3.3–3.5): a stone work whose stone is not in the store → why, and the two ways to get it ───────── */
  globalThis.__N154_GATE = (m, pk) => { try { const tk = /#need154=([a-z]+)/.exec((typeof location !== 'undefined' && location.hash) || ''); const r = W.gate(m, pk && pk.key, tk && m && m.k === tk[1] ? 1 : 0);   /* (#need154=<kind>: tests only, that kind takes 1 stone) */ if (r && r.ok) persist(); return r; } catch (e) { return null; } };
  const TITLE = { 'h145:maalot': 'המעלות', 'h145:ot': 'האות האדומה', 'h128:steps': 'חמש עשרה המעלות', 'h129:gazit': 'לשכת הגזית', 'h129:vault': 'הקשתות' };
  let gateEl = null, gateT = 0;
  function gateCard(d) {
    if (gateEl || performance.now() - gateT < 4000) return; gateT = performance.now();
    if (stones() >= (d.need | 0)) return;   // (the stone came meanwhile)
    closeCard();
    const sh = W.n.shift, later = W.n.later.reduce((a, x) => a + x.n, 0), p = (() => { try { return B.model.purse(); } catch (e) { return { dinars: 0 }; } })();
    const way = (sh ? (TASKS[sh.task].mat === 'even' ? sh.units : 0) : 0) + later;
    n150css(); gateEl = document.createElement('div'); gateEl.className = 'n150-why';
    gateEl.innerHTML = `<div><h3>🪨 חסרה אבן במחסן ההר</h3>
      <ul><li class="no first"><b>✗</b>${esc(TITLE[d.pack + ':' + d.k] || 'העבודה')} צריכה ${d.need} ${d.need > 1 ? 'אבנים' : 'אבן'} · במחסן: ${d.have}<small>כל אבן שמונחת כאן נחצבה ונישאה. משהו צריך להביא אותה.</small></li>
      ${way ? `<li class="info"><b>⏳</b>בדרך: ${way} אבנים <small>מגיעות כשתסיים את העבודה הבאה</small></li>` : ''}</ul>
      <div class="lbl">איך מביאים אבן:</div>
      <div class="row" style="flex-wrap:wrap"><button class="y" data-g="q">⛏ לחצוב בידיים · חינם<br><small style="font-size:12px">משחקון אחד במחצבה: ${quarryYield(0)}–${quarryYield(3)} אבנים, ואז ישר חזרה לעבודה הזאת</small></button>
      ${W.open().crews && !sh ? `<button class="w" data-g="c">👷 לממן משמרת<br><small style="font-size:12px">${p.dinars >= W.shiftCost(2) ? `יש לך ${p.dinars} 🪙` : `צריך לפחות ${W.shiftCost(2)} 🪙`}</small></button>` : ''}</div>
      <div class="more">אפשר גם לבחור עבודה אחרת בשלב: היא לא צריכה אבן.</div><div class="row"><button class="w" data-g="x">סגור</button></div></div>`;
    document.body.appendChild(gateEl); K.snd('creak', { level: 1 });
    gateEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-g]'); if (!b && e.target !== gateEl) return;
      const k = b ? b.dataset.g : 'x'; gateEl.remove(); gateEl = null;
      if (k === 'q') { K.snd('tap', { level: 1 }); goQuarry(d.k); }
      else if (k === 'c') { K.snd('tap', { level: 1 }); try { B.openHome && B.openHome(); } catch (e2) { /* */ } setTimeout(() => U.screen('crews'), 300); }
    });
  }
  g.on('h109act', () => { if (gateEl) { gateEl.remove(); gateEl = null; } closeCard(); try { const d = D(); if (backTo && d && d.pack && d.pack.key !== 'h139') backTo = null; } catch (e) { /* */ } });
  g.on('h109gate', (d) => { try { if (d && d.mat && d.mat !== 'even') return; /* ── b155 ── (cedar: build 155's own card) ── /b155 ── */ gateCard(d || {}); } catch (e) { console.warn('[n154] gate', e && e.message); } });
  U.ext.addChip(() => { try { if (!W.open().crews) return ''; const t = stat(); return `<div class="b41-res n150-m" title="במחסן ההר ${t.free} מתוך ${t.cap} · שמורות לעבודה ${t.held} · בדרך ${t.way}"><span class="e">🪨</span><span>${t.free}${t.held ? `<small style="opacity:.8"> 🔒${t.held}</small>` : ''}${t.way ? `<small style="color:#FFE266"> ⏳+${t.way}</small>` : ''}</span></div>`; } catch (e) { return ''; } });

  /* ───────── a finished work: the shift ends, "later" lands, a messenger may come ───────── */
  g.on('h109end', (d) => {
    try {
      const r = W.workEnd(d || {});
      if (r.landed.length) {   // (one message, each source named: "+4 מהמחצבה ביד · +3 מהמשמרת (הפועלים הלכו הביתה)" — Gemini round 2)
        const FROM = { quarry: 'מהמחצבה ביד', shift: 'מהמשמרת', later: 'מהשליח' };
        const n = r.landed.reduce((a, x) => a + x.n, 0), full = r.landed.some((x) => x.full), low = r.landed.some((x) => x.low);
        const y = r.landed.reduce((a, x) => a + (x.y | 0), 0);
        const parts = r.landed.map((x) => `+${x.n + (x.y | 0)} ${FROM[x.from] || ''}${x.from === 'shift' ? ' (הפועלים הלכו הביתה)' : ''}${x.low ? ' (פחות מ־★★)' : ''}`).join(' · ');
        setTimeout(() => toast(`🪨 ${parts}${y ? ` · ${n} במחסן, ${y} מחכות בחצר` : ''}`, null), 3800);
      }
      if (r.gone) closeCard();
      persist(); crewSync(); pillSync();
    } catch (e) { console.warn('[n154] end', e && e.message); }
  });
  setInterval(() => { try { if (W.opening()) persist(); crewSync(); pillSync(); needSync(); backSync(); if (!card && !gateEl) { if (!W.current()) tryMessenger(false); bubSync(); } else if (phase() !== 'walk') closeCard(); if (!W.current() && msgMan) messengerOut(); } catch (e) { /* */ } }, 1500);

  setTimeout(function links(n) {
    const h = (typeof location !== 'undefined' && location.hash) || '';
    if (/#msg154/.test(h) && phase() !== 'walk' && (n | 0) < 80) { setTimeout(links, 500, (n | 0) + 1); return; }
    if (!OLAM && /#crews154/.test(h)) U.screen('crews');
    if (/#msg154/.test(h)) { W.n.works = Math.max(1, W.n.works); W.n.lastWork = -1; tryMessenger(true); }
  }, 2600);
  try { globalThis.__N154 = { W, crewSync, openBoss: OLAM ? openBoss : null, /* ── nihul-olam ── */ tryMessenger, showCard, carryIn: stonesIn, /* ── b155 ── (wave 3 reads them) ── /b155 ── */ stones, stat, needNow, bub: () => bub.style.display !== 'none', backTo: () => backTo, n150: () => (globalThis.__N150 && globalThis.__N150.model) || N150 }; } catch (e) { /* */ }
}
