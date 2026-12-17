// audit harness: one contact sheet per profile — every still of the row, labelled with its file name and step, ~1600 px wide.
// Drawn as an HTML grid in a plain page of the same browser (no WebGL), images inlined as data URLs.
const fs = require('fs'), path = require('path');

async function contactSheet(browser, stills, rowDir, out, title, cols = 3) {
  if (!stills.length) return null;
  const cells = stills.map((s) => {
    const f = path.join(rowDir, s.file); if (!fs.existsSync(f)) return '';
    const b64 = fs.readFileSync(f).toString('base64');
    return `<figure><img src="data:image/jpeg;base64,${b64}"><figcaption><b>${s.file.split('/').pop()}</b> · ${s.step}${s.hash ? ' · ' + s.hash : ''} · +${(s.tBootMs / 1000).toFixed(0)}s</figcaption></figure>`;
  }).join('');
  const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#222;color:#eee;font:13px system-ui;width:1600px}h1{font-size:16px;margin:8px 12px}
  .g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;padding:8px}figure{margin:0;background:#111}img{width:100%;display:block}figcaption{padding:3px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>
  <h1>${title.replace(/</g, '&lt;')}</h1><div class=g>${cells}</div>`;
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const pg = await ctx.newPage();
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.screenshot({ path: out, type: 'jpeg', quality: 78, fullPage: true });
  await ctx.close();
  return path.basename(out);
}

module.exports = { contactSheet };
