/* ── u142 ── ulam/bniya.js — the building's report for the hall's crowns (spec §2.2 "הבנייה"): which building stages are finished and
 * how many of each stage's work minigames are done, read from the save as the building keeps it. Pure (reads G, never writes).
 *   bniyaReport(G) → [{ id, n, done, finished }]   (n = the stage's minigames; 0 for the older stages without a minigame plan)
 * Where the save keeps them: a stage finished = G.st[id].done; stage 0 "התכנון" (no G.st) = G.h139.s0.ended; a minigame done = its id
 * in any director's `done` list (G.h109.done, G.h139.done …; the ids are unique over all plans); stage 0's documents by their sheets
 * (G.h139.s0.sheets `${doc}:${region}:${lv}`). */
import { STAGES } from '../content.js';
import { PLAN0 } from '../h140/plan0.js';
import { PLAN as PLAN01 } from '../h139/site.js';
import { PLAN as PLAN08 } from '../h131/model.js';
import { PLAN as PLAN09 } from '../h132/model.js';
import { PLAN as PLAN10 } from '../h133/model.js';
import { PLAN as PLAN11 } from '../h134/model.js';
import { PLAN as PLAN12 } from '../h135/model.js';
import { PLAN as PLAN13 } from '../h136/model.js';
import { PLAN as PLAN14 } from '../h137/model.js';
import { PLAN as PLAN15 } from '../h138/model.js';

const PLANS = { s00: PLAN0, har: PLAN01, yesod: PLAN08, sovev: PLAN09, guf: PLAN10, karnot: PLAN11, kiyor: PLAN12, ulam: PLAN13, heichal: PLAN14, kodesh: PLAN15 };
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

export function bniyaReport(G) {
  if (!isObj(G)) return [];
  const done = new Set();
  for (const k of Object.keys(G)) { const o = G[k]; if (/^h\d+$/.test(k) && isObj(o) && Array.isArray(o.done)) for (const id of o.done) done.add(String(id)); }
  const s0 = isObj(G.h139) && isObj(G.h139.s0) ? G.h139.s0 : null;
  if (s0 && isObj(s0.sheets)) for (const key of Object.keys(s0.sheets)) { const [doc, , lv] = key.split(':'); if (doc && lv) done.add(doc + lv); }
  const st = isObj(G.st) ? G.st : {};
  const out = [{ id: 's00', n: PLAN0.length, done: PLAN0.filter((m) => done.has(m.id)).length, finished: !!(s0 && s0.ended) }];
  for (const s of STAGES) {
    const plan = PLANS[s.id] || [];
    out.push({ id: s.id, n: plan.length, done: plan.filter((m) => done.has(m.id)).length, finished: !!(isObj(st[s.id]) && st[s.id].done) });
  }
  return out;
}
