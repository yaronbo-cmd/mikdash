// ── u164 ── a dev page for the two "חיי המקדש" games: bundles SHEARIM / SHOMRIM.run on a full-screen root (?game=shearim&level=1,
// ?card=1 draws the hall card) into OUT, and returns the file:// url. Used by tools/p164-ulam-robot.cjs.
//   node tools/p164-ulam-dev.cjs [outDir]   (prints the page's path)
const path = require('path');
const fs = require('fs');
const esbuild = require('esbuild');

const ROOT = path.resolve(__dirname, '..');
function bundle(OUT = '/tmp/u164/dev') {
  fs.mkdirSync(OUT, { recursive: true });
  const entry = path.join(OUT, 'entry.js');
  fs.writeFileSync(entry, `import { SHEARIM } from ${JSON.stringify(path.join(ROOT, 'src/game/ulam/shearim/index.js'))};
import { SHOMRIM } from ${JSON.stringify(path.join(ROOT, 'src/game/ulam/shomrim/index.js'))};
const q = new URLSearchParams(location.search), MOD = { shearim: SHEARIM, shomrim: SHOMRIM }[q.get('game') || 'shearim'];
const level = +(q.get('level') || 1), root = document.getElementById('root'), log = [];
window.__sfx = log; window.__U164_SPEED = +(q.get('speed') || 1);
if (q.get('card')) { const el = document.getElementById('card'); el.style.display = 'block'; MOD.card({ el, w: 280, h: 170 }); }
else MOD.run({ root, level, runId: 'dev-' + Date.now(), sfx: (n) => log.push(n), haptic: () => {}, best: q.get('best') ? JSON.parse(q.get('best')) : null }).then((r) => {
  window.__result = r; window.__rootEmpty = root.childNodes.length === 0;
  const e = document.getElementById('res'); e.textContent = JSON.stringify(r); e.style.display = 'block';
});
`);
  fs.writeFileSync(path.join(OUT, 'dev.html'), `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>u164 dev</title><style>html,body{margin:0;height:100%;background:#111;overflow:hidden}#root{position:fixed;inset:0}
#res{display:none;position:fixed;left:8px;bottom:8px;right:8px;color:#fff;font:12px monospace;direction:ltr;background:#000a;padding:6px;z-index:9}
#card{display:none;position:relative;width:280px;height:170px;margin:20px;border-radius:18px;overflow:hidden}</style></head>
<body><div id="root"></div><div id="card"></div><div id="res"></div><script src="dev.js"></script></body></html>`);
  esbuild.buildSync({ entryPoints: [entry], bundle: true, format: 'iife', target: 'es2020', outfile: path.join(OUT, 'dev.js'), charset: 'utf8', logLevel: 'warning' });
  return path.join(OUT, 'dev.html');
}
module.exports = { bundle };
if (require.main === module) console.log(bundle(process.argv[2]));
