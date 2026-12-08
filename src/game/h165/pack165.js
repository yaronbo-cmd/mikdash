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
import { sync165 } from './world165.js';

export function makePack165(env = {}) {
  const P = makePack01(env);
  const sync0 = P.sync, rest0 = P.rest;
  P.key = 'h165';
  P.ACTS = { ...P.ACTS, bkia: BKIA165_ACT, hovala: HOVALA165_ACT, choma: CHOMA165_ACT, miluy: MILUY165_ACT };
  P.create = (save) => createSite165(save);
  P.sync = (M, S0, instant, X) => { sync0(M, S0, instant, X); try { sync165(X, M); } catch (e) { console.warn('[h165] world', e && e.message); } };
  P.rest = (X, M) => { rest0(X, M); try { sync165(X, M); } catch (e) { /* */ } };
  P.v7 = true;
  return P;
}
