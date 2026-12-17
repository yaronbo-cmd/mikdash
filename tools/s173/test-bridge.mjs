/* ── s173 ── the secret ↔ the game: node tools/s173/test-bridge.mjs */
globalThis.localStorage = { m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = String(v); }, removeItem(k) { delete this.m[k]; } };
const { owe, itemsOf, syncSod, woodOf } = await import('../../src/game/sod/bridge.js');
const { loadSod, storeSod, SAVE_KEY } = await import('../../src/game/sod/save.js');
let n = 0, f = 0; const t = (name, c) => { n++; if (!c) { f++; console.log('FAIL', name); } };
const st = loadSod(); t('fresh', st.bowed === false && (st.owed | 0) === 0);
st.bowed = true; owe(st, 40, 'bow'); owe(st, 10, 'jump1'); storeSod(st);
t('local save written', JSON.parse(localStorage.getItem(SAVE_KEY)).sod.owed === 50);
const G = {}; let paid = 0; const got = [];
let r = syncSod(G, { addPoints: (k) => { paid += k; }, grant: (id) => { got.push(id); return true; } });
t('paid once into the purse', paid === 50 && r.paid === 50 && G.sod.owed === 0);
t('title handed in', got.includes('sod-title-yodea') && !got.includes('sod-title-kav'));
r = syncSod(G, { addPoints: (k) => { paid += k; }, grant: (id) => { got.push(id); return true; } });
t('nothing twice', paid === 50 && got.length === 1 && r.granted.length === 0);
// the newest of the two saves wins: the light page plays on, the game reads it
await new Promise((r) => setTimeout(r, 5));
const s2 = loadSod(); s2.arcDone = true; s2.wayPaid = true; owe(s2, 40, 'arc'); storeSod(s2);
r = syncSod(G, { addPoints: (k) => { paid += k; }, grant: (id) => { got.push(id); return true; } });
t('the page later than the game: read, paid, kav + gold seal', paid === 90 && got.includes('sod-title-kav') && got.includes('sod-seal-gold'));
const s3 = { arcDone: true, whispers: 1 }; t('a whisper: no gold seal', !itemsOf(s3).includes('sod-seal-gold'));
t('night done: emblem', itemsOf({ nightDone: true }).includes('sod-emblem-shomer'));
t('1981 done: panas + card', itemsOf({ ch81: 4 }).includes('sod-title-panas') && itemsOf({ ch81: 4 }).includes('sod-card-gate'));
t('wood state', woodOf({ h130: { done: ['wood1', 'wood2'] } }).built && !woodOf({ h130: { done: ['wood1'] } }).lv3 && woodOf({ h130: { done: ['wood3'] } }).lv3 && !woodOf(null).built);
// ── rule 67 stage 3 (ChatGPT): merge, never "newest wins"; payment once by id ──
const { mergeSod } = await import('../../src/game/sod/save.js');
{ // an OLD game tab (seq low, no night) writes after the secret page earned the night: nothing is lost
  localStorage.m = {};
  const page = loadSod(); page.nightDone = true; page.nightBest = [40, 40, 40]; owe(page, 40, 'night'); storeSod(page);
  const oldTab = { sod: { ...loadSod(), nightDone: false, nightBest: [0, 0, 0], ledger: {}, paid: [], seq: 0 } };
  const stale = oldTab.sod; stale.bucketBest = [55, 0, 0]; storeSod(stale, oldTab);
  const back = loadSod(oldTab);
  t('old tab after page: night kept', back.nightDone === true && back.nightBest[2] === 40);
  t('old tab after page: its own bucket kept', back.bucketBest[0] === 55);
  t('old tab after page: debt kept', back.owed === 40);
}
{ // a crash between the purse's write and the local copy: the game save has paid ids, the local copy doesn't → merge = paid
  localStorage.m = {};
  const s = loadSod(); owe(s, 30, 'disc0'); storeSod(s);
  const Gm = {}; let purse = 0;
  const realSet = localStorage.setItem; localStorage.setItem = () => { throw new Error('crash'); };   // the local write never happens
  syncSod(Gm, { addPoints: (k) => { purse += k; } });
  localStorage.setItem = realSet;
  t('crash: purse paid once', purse === 30 && Gm.sod.owed === 0);
  syncSod(Gm, { addPoints: (k) => { purse += k; } });
  t('crash: re-entry pays nothing', purse === 30);
}
{ // the purse call throws: the marks come back, the next entry pays
  localStorage.m = {};
  const s = loadSod(); owe(s, 20, 'jump1'); storeSod(s);
  const Gm = {}; let purse = 0;
  syncSod(Gm, { addPoints: () => { throw new Error('no purse'); } });
  t('purse failed: still owed', Gm.sod.owed === 20 && (Gm.sod.paid || []).length === 0);
  syncSod(Gm, { addPoints: (k) => { purse += k; } });
  t('purse failed: paid next time', purse === 20 && Gm.sod.owed === 0);
}
{ // merge rules
  const m = mergeSod({ seq: 5, bowed: true, ch81: 2, match: [true, false, false], granted: ['a'], hall: { open: 2, streak: 1 } },
    { seq: 3, bowed: false, ch81: 4, match: [false, false, true], granted: ['b'], hall: { open: 1, streak: 2 }, whispers: 1 });
  t('merge: flags OR, progress max, lists union', m.bowed && m.ch81 === 4 && m.match.join() === 'true,false,true' && m.granted.length === 2);
  t('merge: hall open max, streak by seq, whispers max', m.hall.open === 2 && m.hall.streak === 1 && m.whispers === 1);
  const up = loadSod({ sod: { bowed: true, owed: 70 } });
  t('an old save (plain owed) becomes one entry', up.owed === 70);
}
console.log(`${n - f}/${n} pass`); process.exit(f ? 1 : 0);
