// every driver module in this folder (other than this one), asked in file-name order: the first whose match(row, section) is
// true plays the row. A driver: module.exports = { name, match(row, section), play(ctx), isStage?(row) } — see ../README.md.
const fs = require('fs'), path = require('path');
const list = fs.readdirSync(__dirname).filter((f) => /\.cjs$/.test(f) && f !== 'index.cjs').sort().map((f) => {
  const d = require(path.join(__dirname, f)); if (!d.name) d.name = f.replace(/\.cjs$/, ''); return d;
});
module.exports = {
  list,
  find(row, section) { for (const d of list) { try { if (d.match(row, section)) return d; } catch (e) { /* a broken match is no match */ } } return null; },
};
