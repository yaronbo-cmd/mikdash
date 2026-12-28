/* ── build 160 ── h160/kit160.js — what wave 4's acts share, on top of wave 2's kit (h158/kit158.js, unchanged): the book's new
 * places (BOOK.sB4), and ONE act skeleton for the twelve new kinds (each act file gives only its own parts: the world props, the
 * camera, the two thumbs, the drawing; the skeleton does the model's mid-save, the events' sounds and words, the hint per phase, the
 * finish). No randomness. */
import { BOOK } from '../world/grid.js';
import { act3d } from '../h139/act3d.js';
import { guide, lost } from '../h157/kit157.js';
export { SB, FL, TOP, kohenMesh, lambMesh, midSave, midGet, finishAct, LIFT, lift, visitOf, wrapMesh, dragIcon, ring, onY, near2, quiet, guide, lost } from '../h158/kit158.js';
export { either } from '../h159/kit159.js';
import { midGet, midSave, finishAct, visitOf, quiet } from '../h158/kit158.js';
import { TITLES, ICONS } from './plan160.js';
export const S4 = BOOK.sB4;
export const S3 = BOOK.sB3;
export const S2 = BOOK.sB2;
/** a panel on the screen (a tray, a scale, a card of the rule book): rounded, warm */
export function panel(A, x, y, w, h, title, o = {}) {
  A.rr(x, y, w, h, 16, o.fill || 'rgba(28,20,40,.82)', o.line || '#E9C46A', 3);
  if (title) A.text(title, x + w / 2, y + 16, { px: o.px || 15, c: o.c || '#FFE9A0' });
}
export const inRect = (f, r) => f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h;
/** the law of the card, big on its top (spec §4.1) */
export function law(A, s) { const w = Math.min(A.W - 40, 560); A.rr(A.W / 2 - w / 2, 46, w, 40, 20, 'rgba(120,80,10,.85)', '#FFD24A', 3); A.text(s, A.W / 2, 66, { px: 18, c: '#FFF6E0' }); }
/** a big round button, pulsing when it is the next thing to touch */
export function bigBtn(A, x, y, icon, label, live = true, r = 44) { A.button(x, y, r + (live ? 4 * Math.sin(A.t * 6) : 0), icon, { label, line: live ? '#FFD24A' : 'rgba(255,235,190,.5)', px: 30 }); return { x, y, r }; }
export const hitBtn = (f, b) => b && Math.hypot(f.x - b.x, f.y - b.y) < b.r + 10;

/** the act skeleton. spec: { k, model(lv, n, X), place(D) → {x, y, z}, quiet rect, build(A, D, S, X), cam(A, D, S), claim(f, A, D, S),
 *  move, up, frame(dt, A, D, S, X), draw(A, D, S), hint(D, S) → text, on: { [eventKind](e, A, D, S, X) }, word, snapAt: [events] } */
export function stationAct(spec) {
  return {
    icon: ICONS[spec.k], title: TITLES[spec.k],
    walkLine: () => spec.walk || TITLES[spec.k],
    stand() { const p = spec.stand || { x: 0, z: 0 }; return { x: p.x, z: p.z, face: p.face || [p.x, p.z - 1] }; },
    prepare() {},
    make(m, X) {
      const lv = m.lv | 0 || 1, n = visitOf(X, spec.k);
      const D = spec.model(lv, n, X), S = { lv, n, drag: null, last: null };
      { const d = midGet({ X }, spec.k); if (d && D.restore) try { D.restore(d); } catch (e) { /* */ } }
      let ev = 0, ended = false;
      const hint = (A) => { A.hint = D.done ? '' : (spec.hint && spec.hint(D, S, A)) || ''; };
      const def = {
        build(A) { A.model = D; A.hintY = spec.hintY || (spec.law ? 90 : 52); A.stand = spec.stand; if (spec.quiet !== false) quiet(true, spec.quiet || null, spec.fire == null ? 0.3 : spec.fire); else try { document.body.classList.add('phb-act'); } catch (e) { /* */ } try { spec.build && spec.build(A, D, S, X); } catch (e) { console.error('[h160] build', spec.k, e && e.message); } },
        cam(A) { return spec.cam ? spec.cam(A, D, S) : null; },
        ready(A) { hint(A); spec.ready && spec.ready(A, D, S, X); },
        claim(f, A) { if (D.done) return null; const r = spec.claim ? spec.claim(f, A, D, S, X) : null; hint(A); return r; },
        move(f, A) { if (spec.move) spec.move(f, A, D, S, X); },
        up(f, A) { if (spec.up) spec.up(f, A, D, S, X); hint(A); },
        frame(dt, A) {
          if (spec.frame) spec.frame(dt, A, D, S, X);
          for (; ev < D.events.length; ev++) {
            const e = D.events[ev], h = spec.on && spec.on[e.k];
            if (h) { try { h(e, A, D, S, X); } catch (er) { console.error('[h160] on', spec.k, e.k, er && er.message); } }
            if ((spec.snapAt || []).includes(e.k) && D.snapshot) midSave(A, spec.k, D.snapshot());
            if (e.k === 'done' && !ended) { ended = true; const r = D.result(); const ms = typeof spec.endMs === 'function' ? spec.endMs(D, S) : spec.endMs || 1800; setTimeout(() => finishAct(A, r, r.out, spec.word || 'מושלם!'), ms); }
          }
          hint(A);   // (27.12: every frame, so that the line never names a thing that has just changed)
          A.drain(D, () => A.at());
        },
        draw(g, A) { const on9 = spec.law && !(spec.lawFor && A.t > spec.lawFor); if (spec.lawFor && !spec.hintY) A.hintY = on9 ? 90 : 52;   /* (bodkim 14: a law that was read goes, the bar comes back) */ if (on9) law(A, typeof spec.law === 'function' ? spec.law(D, S) : spec.law); if (spec.draw) spec.draw(A, D, S, X); if (spec.teach) { if (S.ph9 !== D.phase) { S.ph9 = D.phase; S.at9p = A.t; S.try9 = false; } if (A.F.size) S.try9 = true; const l9 = lost(A, D); if ((l9 || (!S.try9 && A.t - S.at9p > 2)) && !D.done && !A.F.size) { const q = spec.teach(A, D, S); if (q) { guide(A, q[0], q[1]); if (q[2]) guide(A, q[2], q[3]); } } } },   /* (bodkim 19: teach → [from, to], the hand that shows the next move) */
        at() { return spec.place ? spec.place(D, S) : null; },
        dbg() { return { phase: D.phase, pts: D.pts, max: D.max, done: D.done, ...(spec.dbg ? spec.dbg(D, S) : {}) }; },
        dispose(A) { quiet(false); if (spec.dispose) try { spec.dispose(A, D, S, X); } catch (e) { /* */ } },
      };
      const act = act3d(m, X, def);
      act.bot = () => ({ D });
      return act;
    },
  };
}
