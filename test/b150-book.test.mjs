// build 150 — rule 65: the management layer's flags are in the address book, beside their stations, off the roads and the walls
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOK } from '../src/game/world/grid.js';

const dseg = (p, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], L = vx * vx + vz * vz; let t = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vz); };
test('every flag: an entry of BOOK.nihul, 6–12 amot from its station, 6+ from the roads, 8+ from the wall lines, inside the Mount', () => {
  const S = BOOK.s01.site, B = BOOK.s01.bounds, roads = Object.values(S.road);
  const walls = [[[-300, 250], [-300, 400]], [[-120, 398], [120, 398]], [[273, -60], [273, 160]]];
  assert.ok(BOOK.nihul.flags.length >= 14);
  for (const f of BOOK.nihul.flags) {
    const st = S.entries.find((e) => e.id === f.station); assert.ok(st, f.station);
    const d = Math.hypot(f.x - st.x, f.z - st.z); assert.ok(d >= 6 && d <= 12, f.id + ' ' + d);
    const p = [f.x, f.z];
    const dr = Math.min(...roads.flatMap((r) => r.slice(1).map((b, i) => dseg(p, r[i], b)))); assert.ok(dr >= 5.9, f.id + ' road ' + dr);
    const dw = Math.min(...walls.map(([a, b]) => dseg(p, a, b))); assert.ok(dw >= 7.9, f.id + ' wall ' + dw);
    assert.ok(f.x >= B.x0 && f.x <= B.x1 && f.z >= B.z0 && f.z <= B.z1, f.id + ' outside');
    assert.ok(BOOK.nihul.entries.some((e) => e.id === f.id));
  }
  for (const id of ['stock:main', 'unload']) assert.ok(BOOK.nihul.entries.some((e) => e.id === id), id);
});
