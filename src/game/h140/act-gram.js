/* ── build 140 ── h140/act-gram.js — (placeholder while the build goes on: replaced in this build) */
import { BOOK } from '../world/grid.js';
const E0 = (id) => BOOK.s00.entries.find((e) => e.id === id);
export const GRAM_ACT = {
  icon: '📜', title: 'gram',
  walkLine: () => 'gram',
  stand(m, X) { const w = X.M.stationOf('gram') || { station: 'yard' }; const e = E0(w.station) || E0('yard'); return { x: e.x, z: e.z + 6, face: [e.x, e.z] }; },
  prepare() {},
  make: (m, X) => { setTimeout(() => X.end({ stars: 3, q: 1, pts: 0, out: { q: 'exact' } }), 500); return { close: true, begin() {}, update() {}, end() {}, down() {}, move() {}, up() {}, cancel() {}, wants: () => false, holds: () => false, at: () => null, dbg: () => ({}) }; },
};
