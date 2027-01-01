// Runs first in every page served by gesher.js: errors, WebGL details and load ticks, on screen (until loaded) and in gesher.log.
(() => {
  const T0 = Date.now(), L = [], d = document.createElement('pre');
  d.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:2147483647;font:13px monospace;color:#fff;background:#000c;max-width:95vw;max-height:70vh;overflow:hidden;white-space:pre-wrap;direction:ltr;text-align:left;pointer-events:none;margin:0;padding:6px';
  const add = (s) => {
    s = ((Date.now() - T0) / 1000).toFixed(1) + ' ' + String(s).slice(0, 400);
    L.push(s); if (L.length > 14) L.splice(3, 1);
    d.textContent = L.join('\n');
    try { fetch('/log', { method: 'POST', body: location.hash + ' ' + s }).catch(() => {}); } catch (e) { /* offline */ }
  };
  document.documentElement.appendChild(d);
  add(navigator.userAgent);
  add('cores ' + navigator.hardwareConcurrency + ' mem ' + navigator.deviceMemory + ' dpr ' + devicePixelRatio + ' ' + innerWidth + 'x' + innerHeight);
  try {
    const g = document.createElement('canvas').getContext('webgl2'), x = g && g.getExtension('WEBGL_debug_renderer_info');
    add('webgl2 ' + (g ? g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) + ' tex ' + g.getParameter(g.MAX_TEXTURE_SIZE) + ' vtex ' + g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS) : 'NONE'));
  } catch (e) { add('gl ' + e); }
  addEventListener('error', (e) => add('ERR ' + (e.message || (e.target && e.target.src)) + ' ' + ((e.error && e.error.stack) || '').slice(0, 300)), true);
  addEventListener('unhandledrejection', (e) => add('REJ ' + ((e.reason && e.reason.stack) || e.reason)));
  for (const k of ['error', 'warn']) { const o = console[k]; console[k] = (...a) => { add(k + ' ' + a.map(String).join(' ')); o.apply(console, a); }; }
  let n = 0, fr = 0; const raf = () => { fr++; requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  setInterval(() => {
    n++; const up = !document.getElementById('load');
    if (n % 5 === 0) { add('t' + n + ' frames ' + fr + (up ? ' loaded' : ' loading') + ' heap ' + ((performance.memory && performance.memory.usedJSHeapSize) / 1e6 | 0)); fr = 0; }
    if (up && n > 30) d.style.display = 'none';
  }, 1000);
})();
