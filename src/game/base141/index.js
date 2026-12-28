/* ── b141 ── base141/index.js — build 141: the shared base without a server (ירון 30.11.2026 23:21 UTC: "מאשר, מתחילים בלי שרת").
 * The game (src/game/index.js) makes it once with its host functions; it attaches the one door for other games (api.js), puts the home
 * button on the world while he walks, opens the home on a returning game, and draws the summary the stage director asks for.
 *   const BASE = createBase141({ G, persist, score, sfx, haptic, director, rest, name, isNew, hero })
 *   BASE.summary(info) → Promise<'again'|'next'|'home'> · BASE.openHome() · BASE.tick() (every ~0.3 s from the game) · BASE.model · BASE.ui */
import { createBaseModel } from './model.js';
import { createUI } from './ui.js';
import { attachBase } from './api.js';
import { applyToHero, dressWorld, dressFig } from './look3d.js';
import * as C from './catalog.js';
import { NEED, ON_REGIONS } from '../h139/site.js';
import { BOOK } from '../world/grid.js';
import { hebrewDate } from '../../calendar.js';
// ── m149 ── the stages' ids in their order (state.js / stages.js): stage N = STAGE_IDS[N − 1] ── /m149 ──
const STAGE_IDS = ['har', 'wall', 'sorag', 'gates', 'nashim', 'nikanor', 'lishka', 'yesod', 'sovev', 'guf', 'karnot', 'kiyor', 'ulam', 'heichal', 'kodesh'];

// ── ichud ── (build 166: the one version — the home names the stage he is on, 0 to 15, then the shifts)
const STAGE_HE = ['אתר הר הבית', 'חומת העזרה', 'הסורג והחיל', 'שערי העזרה', 'עזרת הנשים', 'שער ניקנור', 'הלשכות', 'יסוד המזבח', 'הסובב', 'גוף המזבח', 'הקרנות', 'הכיור', 'האולם', 'ההיכל', 'קודש הקדשים'];
function stageNow(g, s0) {
  if (!s0.ended) return 'שלב 0 · התכנון';
  const i = STAGE_IDS.findIndex((id) => !(g.st && g.st[id] && g.st[id].done));
  return i < 0 ? 'הבית בנוי · משמרת במקדש' : `שלב ${i + 1} · ${STAGE_HE[i]}`;
}
// ── /ichud ──
export function createBase141(o = {}) {
  const G = () => (typeof o.G === 'function' ? o.G() : o.G);
  const persist = () => { try { o.persist && o.persist(); } catch (e) { /* */ } };
  const rest = () => { try { return !!(o.rest && o.rest()); } catch (e) { return false; } };
  const SC = o.score;
  const B = createBaseModel({ G, rest, score: () => (SC && SC.get ? SC.get().total : 0) });
  const dir = () => { try { return o.director ? o.director() : null; } catch (e) { return null; } };

  /** the progress the collection and the screens read: the levels of the eight minigames, stage 1's share, the open works */
  function progress() {
    const g = G() || {}, h = g.h139 || {}, s0 = h.s0 || {};
    const lv = {}, wins = {};
    for (const x of C.GAMES) { lv[x.k] = (x.st === 0 ? (s0.lv && s0.lv[x.k]) : (h.lv && h.lv[x.k])) || 1; wins[x.k] = x.st === 0 ? Math.min(3, ((s0.three && s0.three[x.k]) || [])[lv[x.k]] | 0) : (h.wins && h.wins[x.k]) | 0; }
    let have = 0, of = 0; const kamut = [];
    for (const r of ON_REGIONS) {
      const n = NEED[r], R = (h.regions && h.regions[r]) || { rock: 0, courses: 0, cols: [], stable: 0 };
      const cols = (R.cols || []).reduce((a, x) => a + (x | 0), 0), colsN = n.fillCols.reduce((a, x) => a + x, 0);
      have += Math.min(R.rock | 0, n.rock) + Math.min(R.courses | 0, n.courses) + cols + (R.stable ? 1 : 0); of += n.rock + n.courses + colsN + 1;
      const nm = (() => { try { return BOOK.s01.site.regions[r].name; } catch (e) { return r; } })();
      if (n.rock) kamut.push({ n: `${nm}: סלע לבקוע`, need: n.rock, have: Math.min(R.rock | 0, n.rock), k: 'bkia' });
      if (n.courses) kamut.push({ n: `${nm}: נדבכי חומה`, need: n.courses, have: Math.min(R.courses | 0, n.courses), k: 'choma' });
      if (colsN) kamut.push({ n: `${nm}: עמודות מילוי`, need: colsN, have: Math.min(cols, colsN), k: 'miluy' });
    }
    const D = dir(); let open = [];
    try { open = D && D.openList ? D.openList() : []; } catch (e) { open = []; }
    const done = new Set((h.done || []));
    const newGames = C.GAMES.filter((x) => open.some((q) => q.k === x.k) && !(B.b && B.b.rec[x.k])).length;
    return { lv, wins, s1: of ? have / of : 0, open, openK: [...new Set(open.map((q) => q.k))], kamut: h.s0 || h.regions ? kamut : [], newGames, done, s0done: !!s0.ended, stageName: stageNow(g, s0) };   // ── ichud ── (was stages 0–1 only)
  }
  const hebDate = () => { try { const d = hebrewDate(new Date()); return `${d.dayHe} ב${d.monthHe}`; } catch (e) { return ''; } };
  const roshChodesh = () => { try { const d = hebrewDate(new Date()); return d.day === 1 || d.day === 30; } catch (e) { return false; } };

  const H = {
    G, persist, rest, progress, hebDate, roshChodesh,
    sfx: (n, x) => { try { if (o.sfx && (!o.sfx.has || o.sfx.has(n))) (o.sfx.play || o.sfx)(n, x); } catch (e) { /* */ } },
    haptic: (p) => { try { o.haptic && o.haptic(p); } catch (e) { /* */ } },
    name: () => { const g = G(); return g && g.name ? String(g.name).trim().split(/\s+/)[0] : ''; },
    go: (k) => { const D = dir(); if (!D) return; if (k && D.goKind) D.goKind(k); else if (D.goTo) D.goTo(); },
    applyLook: (look) => { const h = o.hero ? o.hero() : globalThis.__HERO35; if (h) applyToHero(h, look); dressWorld(look); },
  };
  const U = createUI(H, B);

  // the one door for the other games (api.js)
  attachBase({
    addPoints: (n, why) => { const before = B.purse().dinars; const r = SC && SC.add ? SC.add(n, why || 'game') : { n: 0, total: 0 }; persist(); const d = B.purse().dinars - before; if (d) U.barsUpdate('d'); return { n: r.n, total: r.total, dinars: d }; },
    purseBar: (el, x) => U.purseBar(el, x),
    summary: (x) => U.summary(x),
    grantItem: (id, why) => { const ok = B.give(id, why || 'משחק'); if (ok) persist(); return ok; },
    openHome: () => U.openHome(), closeHome: () => U.closeHome(), isHomeOpen: () => U.isHomeOpen(), refreshHome: () => U.refreshHome(),
    // ── m149 ── (the camp: records, stages done, a spend, the purse, a second kohen dressed)
    records: () => { const r = (B.b && B.b.rec) || {}; return JSON.parse(JSON.stringify(r)); },
    stagesDone: () => {
      const g = G() || {}, out = [];
      if (g.h139 && g.h139.s0 && g.h139.s0.ended) out.push(0);
      STAGE_IDS.forEach((id, i) => { if (g.st && g.st[id] && g.st[id].done) out.push(i + 1); });
      return out;
    },
    spend: (op, n) => { const r = B.spend(op, n | 0, 'dinar'); if (r && r.ok && !r.again) { persist(); U.barsUpdate('d'); } return r; },
    purse: () => B.purse(),
    dressFig: (F) => { try { dressFig(F, B.lookNow()); } catch (e) { /* */ } },
    dress: (api) => { try { if (api) applyToHero(api, B.lookNow()); } catch (e) { /* */ } },
    // ── /m149 ──
  });

  let booted = false, heroDressed = null, t = 0;
  /** every ~0.3 s from the game: the home button while he walks; the home on a returning game; the world kohen in his look */
  function tick() {
    const D = dir(), ph = D && D.phase ? D.phase() : null, walk = ph === 'walk' && !U.summaryOpen;
    U.homeButton(walk && !U.isHomeOpen());
    if (!booted && walk) {
      booted = true;
      const g = G(), s0 = g && g.h139 && g.h139.s0;
      const only = typeof location !== 'undefined' && /#(seker|gram|kamut|ishur|bkia|hovala|choma|miluy)\d/.test(location.hash || '');
      if (!only && ((o.isNew && !o.isNew() && s0 && s0.intro) || /#(home|bayit)\b/.test((typeof location !== 'undefined' && location.hash) || ''))) setTimeout(() => { if (!U.homeSeen()) U.openHome(); }, 600);
    }
    const h = o.hero ? o.hero() : globalThis.__HERO35;
    if (h && h.loaded && heroDressed !== h) { heroDressed = h; try { applyToHero(h, B.lookNow()); } catch (e) { /* */ } }
    if (t % 7 === 0) { try { dressWorld(B.lookNow()); } catch (e) { console.warn('[b141] dress', e && e.message); } }   // ── tzevet-10 ──
    t++;
  }
  // test pages: #osef #profile #shop #summary open their screen straight away
  const hashOpen = () => {
    const m = typeof location !== 'undefined' && /#(osef|profile|shop|missions|summary141|menu141|home|bayit)\b/.exec(location.hash || ''); if (!m) return;
    if (m[1] === 'summary141') U.summary({ game: 'choma', id: 'choma2', title: 'חומת הענקים', stars: 3, pts: 1460, perfect: false, lv: 2, wins: 1, rows: [{ label: 'נדבכים שהונחו', value: '6' }] });
    else if (m[1] === 'home' || m[1] === 'bayit') U.openHome();   // (#stage=1#home: the home at once, not waiting for the walk — the live page reported it never opened)
    else U.screen(m[1].replace('141', ''));
  };
  setTimeout(hashOpen, 1500);
  setInterval(() => { try { tick(); } catch (e) { /* */ } }, 300);

  return {
    model: B, ui: U, tick, progress,
    summary: (info) => U.summary(info),
    redress: () => { const h = o.hero ? o.hero() : globalThis.__HERO35; if (h) applyToHero(h, B.lookNow()); return dressWorld(B.lookNow()); },   // ── tzevet-10 ──
    openHome: () => U.openHome(),
  };
}
