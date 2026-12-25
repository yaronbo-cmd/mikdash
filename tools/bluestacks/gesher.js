// Local server for playing the game inside BlueStacks (address in the emulator: 10.0.2.2:8168).
// Usage: node gesher.js <folder with mikdash.html> [port]. Listens on 127.0.0.1 only.
// Adds gesher-daf.js to every html page; the page's errors and load times go to gesher.log beside this file.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || '.'), PORT = +(process.argv[3] || 8168), LOG = path.join(__dirname, 'gesher.log');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg' };
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST' && u === '/log') {
    let b = ''; q.on('data', (c) => { b += c; if (b.length > 2e5) q.destroy(); });
    q.on('end', () => { fs.appendFile(LOG, b + '\n', () => {}); r.writeHead(204); r.end(); });
    return;
  }
  const own = u === '/gesher-daf.js';
  const f = own ? path.join(__dirname, 'gesher-daf.js') : path.join(ROOT, u === '/' ? 'm.html' : u.toLowerCase());
  if (!own && !f.startsWith(ROOT + path.sep)) { r.writeHead(403); r.end(); return; }
  fs.readFile(f, (e, d) => {
    if (e) { r.writeHead(404); r.end('404'); return; }
    const x = path.extname(f);
    if (x === '.html') d = Buffer.from(d.toString('utf8').replace(/<head[^>]*>|<meta charset[^>]*>/i, (m) => m + '<script src="/gesher-daf.js"></script>'));
    r.writeHead(200, { 'Content-Type': TYPES[x] || 'application/octet-stream', 'Cache-Control': x === '.html' || own ? 'no-store' : 'no-cache', 'Content-Length': d.length });
    r.end(d);
  });
}).listen(PORT, '127.0.0.1', () => console.log('gesher', ROOT, PORT));
