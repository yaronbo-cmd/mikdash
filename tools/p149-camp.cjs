// p149-camp — build 149 "מחנה הבונים": the camp robot (through tools/probe138.cjs)
//   node tools/probe138.cjs dist/temple3d.html OUT '#stage=1#machane=c' tools/p149-camp.cjs
module.exports = async ({ pg, shot, log, wait, errs }) => {
  const S = () => pg.evaluate(() => (window.__MCH ? window.__MCH.state() : null));
  for (let i = 0; i < 120; i++) { const s = await S(); if (s && s.on && !s.cam.fly) break; await wait(1000); }
  await wait(1500);
  log('in', JSON.stringify(await S()).slice(0, 500));
  log(await shot('arrive'));
  // the real touch path: a tap in the middle of the screen = a block where the shadow is
  const b0 = (await S()).blocks; await pg.mouse.click(422, 140); await wait(400); log('tap placed', (await S()).blocks - b0);
  // a room: walls round 3×3 inside, one opening, recipe 1's items
  const r = await pg.evaluate(() => {
    const M = window.__MCH, B = M.board(), x0 = 19, z0 = 9, out = [];
    for (let x = x0; x <= x0 + 4; x++) for (let z = z0; z <= z0 + 4; z++) { if (!(x === x0 || x === x0 + 4 || z === z0 || z === z0 + 4)) continue; if (x === x0 + 2 && z === z0) continue; for (let y = 0; y < 2; y++) out.push(M.place(x, y, z, 'full', ['gazit', 'gevil', 'etz'][(x + z) % 3]).ok); }
    out.push(M.item(x0 + 1, 0, z0 + 1, 'situt').ok, M.item(x0 + 2, 0, z0 + 3, 'izmelim').ok);
    return { ok: out.filter(Boolean).length, n: out.length, st: M.state().signs };
  });
  log('walls', JSON.stringify(r));
  await wait(800); log(await shot('room-missing'));
  await pg.evaluate(() => { const M = window.__MCH; M.item(21, 0, 11, 'argaz'); M.setMode('build'); });
  await wait(2600); log('room', JSON.stringify((await S()).rooms), (await S()).recipes);
  log(await shot('room-party'));
  await wait(2500); log(await shot('build'));
  await pg.evaluate(() => window.__MCH.setMode('walk')); await wait(1200); log(await shot('walk'));
  await pg.evaluate(() => window.__MCH.openModel()); await wait(1800);
  await pg.evaluate(() => { const M = window.__MCH; for (let x = 4; x < 10; x++) for (let z = 4; z < 10; z++) M.modelPut(x, 0, z); for (let x = 4; x < 10; x++) for (let z = 4; z < 10; z++) if (x === 4 || x === 9 || z === 4 || z === 9) M.modelPut(x, 1, z); });
  await wait(800); log(await shot('dagam'));
  await pg.evaluate(() => window.__MCH.modelCheck()); await wait(1200); log(await shot('dagam-check')); log('dagam', JSON.stringify((await S()).dagam));
  await wait(2500);
  await pg.evaluate(() => { document.querySelectorAll('.mch .sheet').forEach((s) => s.remove()); window.__MCH.openArch(); }); await wait(1800);
  await pg.evaluate(() => { const M = window.__MCH; for (const [i, j] of [[0, 0], [1, 1], [3, 1], [4, 0]]) M.archPut(i, j); M.archPut(2, 2); });
  await wait(600); await pg.evaluate(() => window.__MCH.archCheck()); await wait(900); log(await shot('keshet')); log('keshet', JSON.stringify((await S()).keshet));
  await wait(2600);
  await pg.evaluate(() => window.__MCH.setMode('walk')); await wait(500);
  await pg.evaluate(() => window.__MCH.exit()); await wait(3500); log(await shot('back')); log('out', JSON.stringify(await S()).slice(0, 200));
};
