/* ── tzevet-5 (24.12.2026) ── olam/tnu-beit.js — batch 3: the finished House is whole and answers the child
 * (docs/brainstorm/tzevet/05-reshima-meuchedet.md R25, R26, R59, R60; 07-chafatzim-shlav-b.md 8.0). ?beit=0 = as before.
 *  - temple.js sends the service's own things (both pyres, the ash heap, the rings, the Ulam's tables, the House's crown) to sub-sets of
 *    the last stage, so the building stages that draw the altar and the Ulam themselves no longer hide them;
 *  - house(X, k) steps them aside while the child makes the same thing himself, and moves the real vessels as he works. */
import { TNUOT } from '../dmuyot/tnuot.js';
export const BEIT = (() => { try { return !/[?&#]beit=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
/** what is hidden while the child plays station k, because he makes it there */
const ASIDE = { maaracha: ['maaracha'], haalaa: ['maaracha'], tapuach: ['maaracha', 'tapuach'], maaracha2: ['maaracha2'], deshen: ['maaracha', 'tapuach'], machta: ['maaracha2'] };
const off = { act: new Set(), pyre: false };
function sets(X) { for (const n of ['maaracha', 'maaracha2', 'tapuach']) try { X.stages.subSet('kodesh:' + n, !(off.act.has(n) || (n === 'maaracha' && off.pyre))); } catch (e) { /* */ } }
/** the child's own pyre stands (world157): the model's steps aside until the shift ends */
export function ownPyre(X, on) { if (!BEIT || off.pyre === !!on) return; off.pyre = !!on; sets(X); }
const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
// (the stations count 0 = the easternmost lamp, 1 = the western one beside it; the House the other way round: O7-W31)
const lamps = (H, f) => { const v = [0, 1, 2, 3, 4, 5, 6].map(f); H.setLamps([v[1], v[0], v[2], v[3], v[4], v[5], v[6]]); };
/** station → what its model's state does to the real vessel, every frame */
const VES = {
  shaar: (D, H) => H.setDoors(mean(D.leaves.map((l) => l.a))),
  knafayim: (D, H) => H.setDoors(D.a[1], D.a[0]),   /* (his own leaf is the south one, on his right; both opened by the partner's push alone) */
  nerot: (D, H) => lamps(H, (i) => { if (TNUOT && !D.done) return 0; const L = D.lamps[i], act = D.phase === 'late' ? D.late.includes(i) : i >= 2; return L.oilDone || (L.lit && (D.phase === 'plan' || !act)) ? 1 : 0; }),
  pach: (D, H) => { if (D.phase === 'search') H.setLamps(0); else lamps(H, (i) => (D.lit.includes(i) ? 1 : 0)); },
  menorah: (D, H) => lamps(H, (i) => (D.lamps[i].lit ? 1 : 0)),
  tzvira: (D, H) => H.setGoldAltar({ coals: D.phase === 'pour' ? 0 : 1, smoke: 0 }),
  haktara: (D, H) => H.setGoldAltar({ coals: 1, smoke: D.done ? 1 : D.phase === 'pour' ? Math.max(0, 1 - D.left) : 0 }),
  panim: (D, H) => { const it = D.item && D.item(); H.setBezichin(!(it && it.k === 'bazich' && D.p > 0.15 && D.q < 0.85)); },
};
/** one station's hands on the House: begin / frame(D) / end */
export function house(X, k) {
  if (!BEIT) return null;
  const H = X.stages && X.stages.sanctuary, W = X.stages && X.stages.water, f = VES[k]; let wash = false, sleep = null;
  const ladders = (on) => { if (k !== 'shoeva') return; try { const g = (X.scene || X.props.root.parent).getObjectByName('h130-ladders'); if (g) { if (on) sleep = g.visible; g.visible = on || !!sleep; g.userData.held = on; } } catch (e) { /* */ } };
  return {
    begin() { (ASIDE[k] || []).forEach((n) => off.act.add(n)); sets(X); ladders(true); },
    frame(D) {
      if (!D) return;
      if (f && H) try { f(D, H); } catch (e) { /* */ }
      if (k === 'kiyor' && W && W.kiyor) { const on = D.phase === 'wash'; if (on !== wash) { wash = on; try { W.kiyor({ spigots: on ? 2 : 0, flow: 1, ms: 300 }); } catch (e) { /* */ } } }
    },
    end() { (ASIDE[k] || []).forEach((n) => off.act.delete(n)); sets(X); ladders(false); if (wash) try { W.kiyor({ spigots: 0, ms: 300 }); } catch (e) { /* */ } if (k === 'haktara' && H) setTimeout(() => { try { H.setGoldAltar({ smoke: 0.35 }); } catch (e) { /* */ } }, 20000); },
  };
}
/** inside the House's walls (the Ulam and west of it): no stake with a red cloth there */
export const inHouse = (x, z) => BEIT && x < -76 && x > -176 && Math.abs(z) < 50;
