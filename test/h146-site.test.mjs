// build 146 — the new stage 02's site (h146/site2.js, spec v5 §2, §3.4, §6): the whole stage played by the rules, 32 visits; the levels'
// floor and ceiling; the C places' gates; the events' rhythm.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH146, freshH146 } from '../src/game/h146/site2.js';

function playAll(stars = 3) {
  const M = createH146(freshH146()); M.st.intro = 1; let n = 0, ev = 0; const seen = [];
  for (let k = 0; k < 200 && !M.finished(); k++) {
    const m = M.mission() || M.open()[0]; assert.ok(m, 'stuck at ' + JSON.stringify(M.count()) + ' ' + JSON.stringify(M.st.lv));
    M.pick(m.id); const mm = M.mission(); seen.push(mm.id);
    if (mm.k === 'layla' || mm.k === 'memune') ev++; else n++;
    const out = mm.k === 'menof' ? { stones: [0, 1, 2].slice(0, mm.lv === 3 ? 2 : 3).map((i) => ({ i, dev: 0.5 + i, pts: 40 })) } : mm.k === 'zizim' ? { humps: [0, 1, 0, 0, 0, 0] } : {};
    M.done({ stars, out });
  }
  return { M, n, ev, seen };
}
test('the whole stage: 32 visits, the closing stone last; events come and are never two in a row', () => {
  const { M, n, ev, seen } = playAll();
  assert.ok(M.finished()); assert.equal(n, 32); assert.ok(ev >= 3, 'events ' + ev);
  for (let i = 1; i < seen.length; i++) assert.ok(!(/^(layla|memune)/.test(seen[i]) && /^(layla|memune)/.test(seen[i - 1])), seen.slice(i - 2, i + 1).join());
  assert.equal(seen.filter((s) => s.startsWith('menof3')).length, 3); assert.equal(seen.filter((s) => s.startsWith('zizim3')).length, 2); assert.equal(seen.filter((s) => s.startsWith('mashkof3')).length, 1);
  assert.equal(seen.filter((s) => s.startsWith('sgira')).length, 1); assert.ok(seen[seen.length - 1].startsWith('sgira') || seen[seen.length - 2].startsWith('sgira'));
});
test('levels: at least three regular visits at A; B at the latest after the 4th (the lintel the 3rd), even with one star', () => {
  const { M } = playAll(1);
  assert.deepEqual(M.st.lv, { menof: 2, zizim: 2, mashkof: 2 });
  const N = createH146(freshH146()); N.st.intro = 1;
  for (let i = 0; i < 2; i++) { const m = N.open().find((q) => q.k === 'menof'); N.pick(m.id); N.done({ stars: 3, out: { stones: [] } }); N.st.ev.due = null; N.st.cur = null; }
  assert.equal(N.st.lv.menof, 1);
});
test('the first crane is stretch 1; then every regular crane opens; the sparks gate only after the six', () => {
  const M = createH146(freshH146()); M.st.intro = 1;
  assert.deepEqual(M.open().map((m) => m.id), ['menof1@s1']);
  M.pick('menof1@s1'); M.done({ stars: 3, out: { stones: [{ dev: 1, pts: 40 }] } });
  const ids = M.open().map((m) => m.id); assert.ok(ids.includes('menof1@s2') && ids.includes('zizim1@s1') && ids.includes('mashkof1@g0') && !ids.includes('mashkof3@g2'));
});
test('work links set the stage up for their work', () => {
  for (const id of ['menof1', 'menof2', 'menof3', 'zizim1', 'zizim2', 'zizim3', 'mashkof1', 'mashkof2', 'mashkof3', 'sgira', 'geshem', 'memune']) {
    const M = createH146(freshH146()); const m = M.autoTo((q) => q.id === id); assert.ok(m, id); assert.equal(m.base, id === 'geshem' ? 'layla' : id);
  }
});
