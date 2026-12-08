/* ── build 165 ── h165/pack165.js — the new stage 1 "אתר הר הבית" v7 (docs/specs/shlav-01-he.md v7) as a pack for the stage director.
 * It is build 139/152's pack (h139/pack.js makePack01: the opening over the blueprint, the rope and the first wedge, the regions' moments,
 * the pull-back views, h139's world), with v7's four acts, v7's site (site165.js: the configurations in turn, the level by 3 different
 * configurations, one record per stone) and v7's world layer (world165.js: the quarry's steps, the paved sections, the records in the
 * heaps). Its own save key (G.h165): the old stage's save (G.h139) is untouched, and ?h165=0 plays build 152's stage. */
import { makePack01 } from '../h139/pack.js';
import { createSite165 } from './site165.js';
import { BKIA165_ACT } from './act165-bkia.js';
import { HOVALA165_ACT } from './act165-hovala.js';
import { CHOMA165_ACT } from './act165-choma.js';
import { MILUY165_ACT } from './act165-miluy.js';
import { sync165, journal165 } from './world165.js';
import { BOOK } from '../world/grid.js';

export function makePack165(env = {}) {
  const P = makePack01(env);
  const sync0 = P.sync, rest0 = P.rest;
  P.key = 'h165';
  P.ACTS = { ...P.ACTS, bkia: BKIA165_ACT, hovala: HOVALA165_ACT, choma: CHOMA165_ACT, miluy: MILUY165_ACT };
  P.create = (save) => createSite165(save);
  P.sync = (M, S0, instant, X) => { sync0(M, S0, instant, X); try { sync165(X, M); } catch (e) { console.warn('[h165] world', e && e.message); } };
  P.rest = (X, M) => { rest0(X, M); try { sync165(X, M); } catch (e) { /* */ } };
  // "יומן הבנייה": a region done → first 4.5 s over it while its build replays in fast motion, then build 152's shots (the region opened)
  const pull0 = P.pullView; let Xl = null;
  P.pullView = (m, M) => {
    const v = pull0 ? pull0(m, M) : null;
    if (v && Array.isArray(v.shots)) { const r = M.st.last && M.st.last.region, R = r && BOOK.s01.site.regions[r];
      if (R && Xl) { try { if (journal165(Xl, r, 4)) v.shots = [[[R.x * 0.85, 150, R.z * 0.85 + 30], [R.x, -30, R.z], 4.5], ...v.shots]; } catch (e) { /* */ } } }
    return v;
  };
  const sync1 = P.sync; P.sync = (M, S0, instant, X) => { if (X) Xl = X; sync1(M, S0, instant, X); };
  try { window.__J165 = (r) => journal165(Xl, r, 4); } catch (e) { /* (the probes' hand) */ }
  P.v7 = true;
  return P;
}
