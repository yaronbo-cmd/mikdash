const count = require('./count.cjs');
module.exports = async (o) => {
  const { pg, log, wait } = o;
  await count(o);
  await pg.evaluate(() => { try { window.__T.game && 0; } catch (e) {} });
  await wait(3000);
  const u = pg.url().replace(/#.*$/, ''); log('reload to', u);
  await pg.goto(u + '#x'); await pg.reload();
  await pg.waitForFunction(() => window.__T && window.__T.booted && window.__T.game, null, { polling: 250, timeout: 200000 });
  await count(o);
};
