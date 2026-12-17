// build 171 — rule 69 finished-world robot (run 5). Boots dist/test.html#shift157 (a fresh save, stages 01–15 done by the page = the
// finished world) twice — with ?k69=0 (build 168) and without (the rule on) — ONE browser at a time, and reports for every registry
// row and every item the owner decided to KEEP whether it is in the scene and seen (deep: the object and every parent visible; meshes
// counted with their own flag). Read only: nothing clicked, nothing written to the save.
//   node tools/p171/k69-olam.cjs        → /home/user/scratch/k69/olam/olam-<k1|k0>.json and a table on stdout
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = '/home/user/scratch/k69/olam/'; fs.mkdirSync(OUT, { recursive: true });
// [label, kind ('row' = a registry id | 'keep' = the owner keeps it | 'gold' = a plan line), ref, matcher spec]
// matcher: { names: [exact names] } | { prefix: 'h134-shelf' } | { under: 'h131-site', color: 0x9a6e42 } (unnamed meshes by colour)
const ITEMS = [
  ['s13.crane', 'row', 's13.crane', { names: ['h136-crane'] }],
  ['s09.pile', 'row', 's09.pile', { names: ['h132-pile-sill', 'h132-pile-brace', 'h132-pile-belt', 'h132-pile-wedge'] }],
  ['s09.walls', 'row', 's09.walls', { names: ['h132-wall-N', 'h132-wall-S', 'h132-wall-E', 'h132-wall-W'] }],
  ['s09.keep.*', 'row', 's09.keep.form', { prefix: 'h132-keep' }],
  ['s10.keep.*', 'row', 's10.keep.malben', { prefix: 'h133-keep' }],
  ['s10.stock', 'row', 's10.stock', { names: ['h133-stock'] }],
  ['s10.crews', 'row', 's10.crews', { prefix: 'h133-scaff' }],
  ['s10.crews (fill heaps)', 'row', 's10.crews', { names: ['h133-mat'] }],
  ['s11.tzoref', 'row', 's11.tzoref', { names: ['h134-bench', 'h134-awning', 'h134-stand', 'h134-basin'] }],
  ['s11.tzoref (spare shelf)', 'row', 's11.tzoref', { prefix: 'h134-spare' }],
  ['s11.forms', 'row', 's11.forms', { names: ['h134-frame', 'h134-core', 'h134-basket', 'h134-salt-wait'] }],
  ['s12.rack', 'row', 's12.rack', { names: ['h135-rack', 'h135-rod'] }],
  ['s12.basket', 'row', 's12.basket', { names: ['h135-basket'] }],
  ['s14.yard (chips; bench/planks unnamed)', 'row', 's14.yard', { names: ['h137-chips'] }],
  ['s08.stakes (unnamed, 9a6e42 in h131-site)', 'row', 's08.stakes', { under: 'h131-site', color: 0x9a6e42 }],
  ['s08.pile', 'row', 's08.pile', { names: ['h131-pile'] }],
  ['s08.frame', 'row', 's08.frame', { names: ['h131-frame'] }],
  ['s00.stakes (h140 group, colours c8402e/7a5a3a)', 'row', 's00.stakes', { under: 'h140', color: 0xc8402e }],
  // ── b171 run 8 ── the leftovers' rows ── /b171 ──
  ['s05.ladders (h130-ladder)', 'row', 's05.ladders', { names: ['h130-ladder'] }],
  ['s05.crews (scaffolds h130-scaff)', 'row', 's05.crews', { names: ['h130-scaff'] }],
  ['s05.crews (piles h130-site-pile)', 'row', 's05.crews', { names: ['h130-site-pile'] }],
  ['s12.platform (h135-platform)', 'row', 's12.platform', { names: ['h135-platform'] }],
  ['s00.ghost (h140-ghost)', 'row', 's00.ghost', { names: ['h140-ghost'] }],
  ['s10.keep.nail (h133-keep-nail)', 'row', 's10.keep.nail', { names: ['h133-keep-nail'] }],
  ['KEEP stage 12 mukhni posts', 'keep', '', { names: ['h135-post', 'h135-brake-post'] }],
  ['MODEL stage 5 gallery of the finished House (temple.js nashim-gz, its ladders merged in)', 'keep', '', { names: ['nashim-gallery'] }],
  ['KEEP stage 0 preparations yard: board', 'keep', '', { names: ['h140-board'] }],
  ['KEEP stage 0 h140 group', 'keep', '', { names: ['h140'] }],
  ['KEEP stage 8 pit (Beit Kerem)', 'keep', '', { names: ['h131-pit'] }],
  ['KEEP stage 8 rejects heap', 'keep', '', { names: ['h131-rejects'] }],
  ['KEEP stage 11 rejected cups shelf', 'keep', '', { prefix: 'h134-shelf' }],
  ['KEEP champion seals', 'keep', '', { names: ['h133-champion', 'h134-seal-gold', 'h135-seal', 'h136-champion', 'h137-champion'] }],
  ['KEEP kiyor mukhni / wheel', 'keep', '', { re: 'mukhni|wheel' }],
  ['KEEP stage 1 world (my stone)', 'keep', '', { names: ['h165-world'] }],
  ['GOLD Nikanor blueprint (h144-nik)', 'gold', '', { names: ['h144-nik'] }],
];
async function run(k0) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); const errs = [];
  if (process.env.CLOCK) await pg.clock.install({ time: new Date(process.env.CLOCK) });
  pg.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  const T0 = Date.now(); const log = (...a) => console.log(`[${k0 ? 'k0' : 'k1'} ${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
  await pg.goto('file:///home/user/mikdash/dist/test.html' + (k0 ? '?k69=0' : '') + '#shift157');
  await pg.waitForFunction('window.__T && window.__T.booted', null, { timeout: 400000, polling: 1000 });
  log('booted'); await pg.waitForTimeout(+(process.env.SETTLE || 40000));
  const res = await pg.evaluate((ITEMS) => {
    const sc = __T.scene;
    const seen = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const all = []; sc.traverse((o) => all.push(o));
    const out = {};
    for (const [label, kind, ref, m] of ITEMS) {
      let hits = [];
      if (m.names) hits = all.filter((o) => m.names.includes(o.name));
      else if (m.prefix) hits = all.filter((o) => o.name && o.name.startsWith(m.prefix));
      else if (m.re) { const R = new RegExp(m.re); hits = all.filter((o) => o.name && R.test(o.name)); }
      else if (m.under) { const roots = all.filter((o) => o.name === m.under); for (const r of roots) r.traverse((q) => { if (q.isMesh && q.material && q.material.color && q.material.color.getHex() === m.color) hits.push(q); }); }
      let ms = 0, mv = 0; for (const o of hits) o.traverse((q) => { if (q.isMesh) { ms++; if (seen(q)) mv++; } });
      out[label] = { kind, ref, n: hits.length, seen: hits.filter(seen).length, meshes: ms, meshesSeen: mv, names: [...new Set(hits.map((o) => o.name || '(unnamed)'))].slice(0, 6) };
    }
    let g = null; try { g = __H151.G(); } catch (e) { /* */ }
    const st0 = g && g.h139 ? { keys: Object.keys(g.h139).slice(0, 20), s0ended: !!(g.h139.st && g.h139.st.s0 && g.h139.st.s0.ended) || !!(g.h139.s0 && g.h139.s0.ended) } : null;
    const h128 = g && g.h128 ? { done: g.h128.done, capDone: g.h128.cap && g.h128.cap.done } : null;
    const h144 = g && g.h144 ? { neila: !!g.h144.neila } : null;
    return { out, on: __K69.K69.on, run: __K69.K69.run, saveKeys: g ? Object.keys(g).filter((k) => /^h1\d\d/.test(k)) : null, st0, h128, h144 };
  }, ITEMS);
  res.errs = errs; fs.writeFileSync(OUT + `olam-${k0 ? 'k0' : 'k1'}.json`, JSON.stringify(res, null, 1));
  log('errors', errs.length, errs.slice(0, 3));
  await b.close(); return res;
}
(async () => {
  const which = process.env.ONLY;   // 'k0' | 'k1' | both
  const A = which === 'k1' ? JSON.parse(fs.readFileSync(OUT + 'olam-k0.json', 'utf8')) : await run(true);
  const B = which === 'k0' ? null : await run(false);
  const pad = (s, n) => String(s).padEnd(n);
  console.log('\n' + pad('item', 48) + pad('?k69=0 (168)', 26) + 'rule on (171)');
  for (const [label] of ITEMS) {
    const f = (r) => { if (!r) return '-'; const x = r.out[label]; return x.n ? `${x.seen}/${x.n} seen, ${x.meshesSeen}/${x.meshes} m` : 'absent'; };
    console.log(pad(label, 48) + pad(f(A), 26) + f(B));
  }
  console.log('\nstage0 save', JSON.stringify((B || A).st0), '\nh128', JSON.stringify((B || A).h128), 'h144', JSON.stringify((B || A).h144), '\nerrors k0', A.errs.length, 'k1', B ? B.errs.length : '-');
})();
