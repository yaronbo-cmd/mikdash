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
console.log(`${n - f}/${n} pass`); process.exit(f ? 1 : 0);
