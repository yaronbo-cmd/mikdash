/* ── b150 ── nihul150/index.js — build 150 = שלב ג, WAVE 1: the management layer of the hill without a server (docs/specs/
 * nihul-habniya-v2-he.md v8 + osef-he.md v5, approved by ירון 30.11.2026 23:21 UTC: "מאשר, מתחילים בלי שרת").
 *   mountNihul({ game })   (main.js) — waits for the base (build 141) and stage 01's director, then:
 *   · the FLAGS on the Mount (flags3d.js) and "למה זה תקוע?" → "רד לעבודה" (the region's own work first: h139 st.prefer)
 *   · the four materials in the base's top bar; the bill of quantities (table 7) in ☰; הצוות (club, weekly goal); דירוגים
 *   · the home's bottom-left: the weekly goal's strip, the Rosh Chodesh box, the half shekel in Adar; the hill's news (b141 log)
 *   Links: #stage=1#team150 · #rank150 · #kamut150 · #why150=sw:wall (a flag's panel) · #team150-demo (sample friends: "הדגמה")
 *   window.__N150 = { model, flags, screens }   (robots)
 * WAVE 2 (next): the shift crews (2–5 temporary workers paid from my dinars, seen working), the messenger and the three kinds of events.
 * WAVE 3: the orders scroll, suppliers and wax-sealed contracts, the shipments map and the supply clocks (from the first cedar station).
 * The shared hill, invites, transfers, the league's real table: only with a server, after ירון approves buying one (§14). */
import { createNihul } from './model.js';
import { createFlags } from './flags3d.js';
import { createScreens } from './screens.js';
import { hebrewDate } from '../../calendar.js';
import { isRestDay, dayKey } from '../hooks/loop.js';

const LINES = { quarried: (n) => `נבקעו ${n} אבנים במחצבה`, rocks: (n) => `נבקע סלע (${n})`, delivered: (n) => `${n} אבנים הגיעו מהמחצבה לחומה`, courses: (n) => `נבנו ${n} נדבכים בחומה`, fill: (n) => `המילוי עלה ${n} אמות`, stable: () => 'העמק הודק ונעשה יציב' };

export function mountNihul(o = {}) {
  const game = () => { try { return o.game ? o.game() : null; } catch (e) { return null; } };
  let up = false, tries = 0;
  const iv = setInterval(() => {
    const g = game(); tries++;
    if (tries > 2400) { clearInterval(iv); return; }
    const B = g && g.base141, D = g && g.h109;
    if (!B || !B.ui || !B.ui.ext || !D || !D.M || !D.M.st || !D.M.st.regions) return;
    clearInterval(iv); if (up) return; up = true;
    try { start(g); } catch (e) { console.warn('[n150] start', e); }
  }, 250);
}

/* ── nihul-olam ── (ירון 24.12.2026 05:06 UTC approved the Phase C card: 17 management screens → touch points inside the world: the site's
 *  flag (with the bill of quantities), the crews moved in the world, the messenger, one merchant deal, a live Jaffa port; tables stay menu
 *  screens like Brawl Stars, his rule of 30.11). ?nihulOlam=0 or #nihulOlam=0 = the old screens. ── /nihul-olam ── */
export const OLAM = (() => { try { return !/[?&#]nihulOlam=0\b/.test(location.search + location.hash); } catch (e) { return true; } })();

function start(g) {
  const B = g.base141, U = B.ui, D = () => g.h109;
  const site = () => { const d = D(); return d && d.M && d.M.st && d.M.st.regions ? d.M : null; };
  const rest = () => { try { return isRestDay(dayKey(Date.now())); } catch (e) { return false; } };   // (the same rest the base's purse keeps)
  const N = createNihul({ G: () => g.state, site, heb: hebrewDate, base: () => g.state && g.state.b141, rest });
  const phase = () => { try { const d = D(); return d && d.phase ? d.phase() : 'off'; } catch (e) { return 'off'; } };
  const busy = () => { try { const d = D(), X = d && d.X; if (!X || !X.acting || !X.acting()) return null; const m = X.mission, w = X.M && X.M.st.where; return m && w ? { k: m.k, region: w.region, station: w.station } : null; } catch (e) { return null; } };
  const persist = () => { try { g.save(); } catch (e) { /* */ } };
  const demo = () => typeof location !== 'undefined' && /#team150-demo\b|[?&]demo150\b/.test(location.hash + location.search);
  const name = () => { try { const n = g.state && g.state.name; return n ? String(n).trim().split(/\s+/)[0] : ''; } catch (e) { return ''; } };

  /** "רד לעבודה": the region's own work first (h139 st.prefer), then the director takes him there (the camera's flight, no loading) */
  function goFix(fix) {
    if (!fix || !fix.k) return;
    const M = site(); if (M && fix.prefer) M.st.prefer = { k: fix.k, r: fix.prefer };
    try { if (U.isHomeOpen()) U.closeHome(); } catch (e) { /* */ }
    setTimeout(() => { try { const d = D(); if (d && d.goKind) d.goKind(fix.k); } catch (e) { console.warn('[n150] goKind', e && e.message); } }, 240);
  }
  const F = createFlags({ X: () => { const d = D(); return d && d.X; }, phase, act: busy, flags: () => { const M = site(); return M ? N.flags(M, busy()) : []; }, go: (fix) => goFix(fix), hidden: () => U.isHomeOpen() || !!U.summaryOpen,
    sfx: (n, x) => U.ext.kit.snd(n, x), less: () => !!(g.state && g.state.b141 && g.state.b141.less),
    qty: OLAM ? (id) => { const M = site(); if (!M) return null; const r = N.kamut(M, busy()).find((q) => q.id === id); return r && r.open ? r : null; } : null });   // ── nihul-olam ── (ירון 24.12: the bill of quantities lives on the site's flag: built, missing, on the way) ── /nihul-olam ──
  const why = (id) => { try { if (U.isHomeOpen()) U.closeHome(); } catch (e) { /* */ } setTimeout(() => F.openWhy(id), 260); };
  const S = createScreens({ ext: U.ext, N, site, flagsOf: () => { const M = site(); return M ? N.flags(M, busy()) : []; }, goFix, why, name, demo, busy });
  U.ext.addScreen('team', 'הצוות', S.drawTeam);
  U.ext.addScreen('rank', 'דירוגים', S.drawRank);
  if (!OLAM || /#kamut150/.test((typeof location !== 'undefined' && location.hash) || '')) U.ext.addScreen('kamut', 'כתב הכמויות', S.drawKamut);   // ── nihul-olam ── (not in the menu: on the flag) ── /nihul-olam ──
  U.ext.addChip(() => S.chips());
  U.ext.explain = (kind, parent) => S.explainMats(kind, parent);
  U.ext.addHome(() => S.homeHtml());
  U.ext.homeAction('goal', () => S.homeAct('goal')); U.ext.homeAction('rc', () => S.homeAct('rc')); U.ext.homeAction('adar', () => S.homeAct('adar'));
  U.ext.teamDot = () => S.teamDot();
  F.start();

  // every second: what was built since the last look → the weekly goal, the contributions, and a line in the hill's news
  let last = '';
  setInterval(() => {
    try {
      const M = site(); if (!M) return;
      const out = N.observe(M);
      if (out.length) {
        const b = g.state && g.state.b141;
        if (b && Array.isArray(b.log)) for (const x of out) { const f = LINES[x.k]; if (f) b.log.unshift({ t: Date.now(), txt: f(x.n) }); }
        if (b && b.log && b.log.length > 80) b.log.length = 80;
        persist();
        try { U.barsUpdate(); } catch (e) { /* */ }
      }
      const key = JSON.stringify(N.week());
      if (key !== last) { last = key; try { if (U.isHomeOpen()) U.refreshHome(); } catch (e) { /* */ } }
    } catch (e) { console.warn('[n150] tick', e && e.message); }
  }, 1000);

  // test links: #team150 #rank150 #kamut150 #why150=<station> (need #stage=1 first, like the base's own)
  setTimeout(() => {
    const h = (typeof location !== 'undefined' && location.hash) || '';
    if (/#team150/.test(h)) U.screen('team');
    else if (/#rank150/.test(h)) U.screen('rank');
    else if (/#kamut150/.test(h)) U.screen('kamut');
    const w = /#why150=([a-z]+:[a-z]+)/.exec(h); if (w) F.openWhy(w[1]);
  }, 2200);
  try { globalThis.__N150 = { model: N, flags: F, screens: S, goFix }; } catch (e) { /* */ }
}
