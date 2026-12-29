// node shoot.cjs HASH OUTDIR 'name:px,py,pz:tx,ty,tz;...' [query]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [HASH, OUT, SPEC, Q = ''] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const body = fs.readFileSync('/home/user/mikdash/dist/play.html');
const srv = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); s.end(body); }).listen(0);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 720) } });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await pg.addInitScript(() => { window.__START_PAUSED = 1; try { localStorage.clear(); } catch (e) {} });
  await pg.goto(`http://localhost:${srv.address().port}/play.html${Q}${HASH}`);
  await pg.waitForFunction(() => window.__T && window.__T.booted, null, { timeout: 240000 });
  await pg.waitForTimeout(+(process.env.WAIT || 25000));
  if (process.env.PRE) { console.log('pre', await pg.evaluate(process.env.PRE)); await pg.waitForTimeout(+(process.env.WAIT2 || 6000)); }
  for (const s of SPEC.split(';').filter(Boolean)) {
    const [name, p, t] = s.split(':'); const P = p.split(',').map(Number), T = t.split(',').map(Number);
    await pg.evaluate(([P, T]) => { const X = window.__T; X.controls && (X.controls.enabled = true); X.camera.position.set(...P); if (X.controls) { X.controls.target.set(...T); X.controls.update(); } X.camera.lookAt(...T); window.__H151_HOLD = { p: P, t: T }; X.simulate && X.simulate(true); }, [P, T]);
    await pg.waitForTimeout(1500);
    await pg.evaluate(([P, T, F]) => { const X = window.__T, cam = X.camera; if (!cam.__o) cam.__o = cam.updateMatrixWorld.bind(cam);
      cam.updateMatrixWorld = (f) => { cam.position.set(...P); cam.up.set(0, 1, 0); cam.lookAt(...T); if (F) { cam.fov = F; cam.updateProjectionMatrix(); } cam.__o(f); }; X.render(); }, [P, T, +(process.env.FOV || 0)]);
    await pg.screenshot({ path: path.join(OUT, name + '.png') });
    console.log('shot', name);
  }
  if (process.env.POST) console.log('post', await pg.evaluate(process.env.POST));
  console.log('errs', errs.slice(0, 5).join(' | '));
  await b.close(); srv.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
