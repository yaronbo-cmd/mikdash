// audit harness: one contact sheet per profile — every still of the row, labelled with its file name and step, ~1600 px wide.
// Drawn as an HTML grid in a plain page of the same browser (no WebGL), images inlined as data URLs.
// v2: more than PER_SHEET stills → split into sheet-<prof>-1.jpg, -2.jpg …; burst strips (burst-<kind>-<prof>.jpg).
const fs = require('fs'), path = require('path');
const PER_SHEET = 24;

async function render(browser, html, out) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  try {
    const pg = await ctx.newPage();
    await pg.setContent(html, { waitUntil: 'load' });
    await pg.screenshot({ path: out, type: 'jpeg', quality: 78, fullPage: true });
  } finally { await ctx.close(); }
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const css = (cols) => `body{margin:0;background:#222;color:#eee;font:13px system-ui;width:1600px}h1{font-size:16px;margin:8px 12px}
  .g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;padding:8px}figure{margin:0;background:#111}img{width:100%;display:block}figcaption{padding:3px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;
const cell = (rowDir, s, cap) => {
  const f = path.join(rowDir, s.file); if (!fs.existsSync(f)) return '';
  const b64 = fs.readFileSync(f).toString('base64');
  return `<figure><img src="data:image/jpeg;base64,${b64}"><figcaption>${cap}</figcaption></figure>`;
};

// returns the sheet file name, or (v2, more than PER_SHEET stills) the list of the parts' file names
async function contactSheet(browser, stills, rowDir, out, title, cols = 3) {
  if (!stills.length) return null;
  const base = out.replace(/\.jpg$/, '');
  const old = new RegExp('^' + path.basename(base).replace(/[^a-zA-Z0-9]/g, '\\$&') + '(-\\d+)?\\.jpg$');
  for (const f of fs.readdirSync(path.dirname(out))) if (old.test(f)) fs.unlinkSync(path.join(path.dirname(out), f));   // (the row's earlier sheet / parts)
  const parts = []; for (let i = 0; i < stills.length; i += PER_SHEET) parts.push(stills.slice(i, i + PER_SHEET));
  const names = [];
  for (const [k, part] of parts.entries()) {
    const file = parts.length > 1 ? `${base}-${k + 1}.jpg` : out;
    const cells = part.map((s) => cell(rowDir, s, `<b>${s.file.split('/').pop()}</b> · ${s.step}${s.hash ? ' · ' + s.hash : ''} · +${((s.tBootMs || 0) / 1000).toFixed(0)}s${s.tGame != null && s.step === 'burst' ? ' · game ' + s.tGame + ' ms' : ''}`)).join('');
    const html = `<!doctype html><meta charset=utf-8><style>${css(cols)}</style><h1>${esc(title)}${parts.length > 1 ? ` · sheet ${k + 1}/${parts.length}` : ''}</h1><div class=g>${cells}</div>`;
    await render(browser, html, file);
    names.push(path.basename(file));
  }
  return names.length === 1 ? names[0] : names;
}

// a burst as one strip: the frames in order, 4 to a row, each with its game time since the burst's first frame and its wall time
async function burstStrip(browser, frames, rowDir, out, title) {
  if (!frames.length) return null;
  const t0 = frames[0].tGame || 0, w0 = frames[0].tBootMs || 0;
  const cells = frames.map((s, i) => cell(rowDir, s, `<b>${i + 1}</b> · game +${s.gameSinceEventMs != null ? s.gameSinceEventMs : (s.tGame || 0) - t0} ms after the event · wall +${(((s.tBootMs || 0) - w0) / 1000).toFixed(1)} s · ${esc(s.file.split('/').pop())}`)).join('');
  const html = `<!doctype html><meta charset=utf-8><style>${css(4)}</style><h1>${esc(title)}</h1><div class=g>${cells}</div>`;
  await render(browser, html, out);
  return path.basename(out);
}

module.exports = { contactSheet, burstStrip, PER_SHEET };
