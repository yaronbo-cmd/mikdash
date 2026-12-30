/* ── teina (30.12.2026) ── the loading page: no bar. The House is built of points of light, from the ground up, as the game comes in; the sky goes from night to dawn with
 * it. ירון 29.12: "במקום פס שיגדיר אחוזי העלאה אפשר לחשוב על משהו אחר?". The walls are the game's own (tools/or-teina.py). Put into page.html by build.mjs, before the
 * game's script, so it runs while that one is still on its way. Old syntax on purpose. It draws in a worker, so it goes on while the page is busy building;
 * where there is no worker, in the page. ?teina=yashan = the bar of before.
 *   window.__TEINA(p) — main.js says how far the building is, 0 … 1 */
(function () {
  var box = document.getElementById('load'), cv = document.getElementById('lor'), LEN = +'__LEN__' || 0;
  if (!box || !cv || /[?&#]teina=yashan\b/.test(location.search + location.hash)) return;
  var still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* */ }
  function painter(raf) {
    var c = null, g = null, W = 1, H = 1, D = 1, n = 0, X, Y, Z, C, S, T0, P = 0, goal = 0, end = 0, last = 0, still = false, stars = [], q = 11, halo = null;
    function rnd() { q = q * 16807 % 2147483647; return q / 2147483647; }
    function mix(a, b, k) { return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')'; }
    var COL = ['#FFF3DC', '#FFC44D', '#A9B4D6', '#FFB45E'];
    function draw(t) {
      raf(draw); if (!g) return; if (t - last < 24) return; var dt = Math.min(0.1, (t - last) / 1000); last = t; t /= 1000;
      // (it never stands still: between one word of the page and the next it creeps on a little)
      if (goal >= 1) { end = end || t; P = Math.min(1, P + dt * Math.max(0.9, (1 - P) * 3)); } else { P += Math.max(0, goal - P) * Math.min(1, dt * 1.6); if (P < goal + 0.07 && P < 0.97) P += dt * 0.006; }
      var k = P * P * (3 - 2 * P), wide = W > H * 1.05, cx = wide ? W * 0.29 : W * 0.5, base = wide ? H * 0.86 : H * 0.5, sc = wide ? Math.min(H * 0.7 / 101, W * 0.44 / 138) : Math.min(W * 0.8 / 138, H * 0.4 / 101), i, G;
      G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, mix([7, 11, 30], [30, 52, 104], k)); G.addColorStop(0.55, mix([13, 20, 48], [74, 88, 134], k)); G.addColorStop(1, mix([22, 27, 56], [150, 104, 92], k)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = G; g.fillRect(0, 0, W, H);
      var R = Math.max(W * 0.5, H * 0.95); G = g.createRadialGradient(cx, base, 0, cx, base, R); G.addColorStop(0, 'rgba(255,190,110,' + (0.10 + 0.62 * k) + ')'); G.addColorStop(0.4, 'rgba(240,140,90,' + (0.03 + 0.27 * k) + ')'); G.addColorStop(1, 'rgba(240,140,90,0)'); g.fillStyle = G; g.fillRect(0, 0, W, H);
      g.fillStyle = '#FFFFFF'; for (i = 0; i < stars.length; i++) { var s = stars[i]; g.globalAlpha = s[2] * (1 - k) * (0.7 + 0.3 * Math.sin(t * s[3] + i)); g.fillRect(s[0] * W, s[1] * H, s[4] * D, s[4] * D); }
      var a = (-26 + (still ? 0 : 5 * Math.sin(t * 0.22))) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), el = 0.157, ce = Math.cos(el), se = Math.sin(el), m = Math.floor(P * n * 1.0001), b = Math.max(1.1, sc * 0.46), sweep = end ? (t - end) * 1.5 : -1;
      g.globalCompositeOperation = 'lighter';
      for (var cl = 0; cl < 4; cl++) { g.fillStyle = COL[cl]; for (i = 0; i < m; i++) { if (C[i] !== cl) continue; if (!T0[i]) T0[i] = t; var u = still ? 1 : Math.min(1, (t - T0[i]) / (end ? 0.45 : 1.5)), e = 1 - (1 - u) * (1 - u) * (1 - u), r = X[i] * -sa + Z[i] * ca, f = X[i] * ca + Z[i] * sa, x = cx - r * sc, y = base - (Y[i] * ce - f * se) * sc, z = b, al = 0.5 + 0.4 * S[i];
        if (u < 1) { var w = 1 - e, th = S[i] * 40 + e * 3.4; x = x + w * (Math.cos(th) * 46 + (S[i] - 0.5) * 90) * sc * 1.1; y = y + w * (H - y + 20 * D) * (0.55 + 0.6 * S[i]); z = b * (1 + 1.5 * w); al = 0.25 + 0.75 * e + (u > 0.85 ? (1 - u) * 2 : 0); }
        else if (cl === 1 || cl === 3) al *= 0.85 + 0.3 * Math.sin(t * 2.2 + S[i] * 60); else if ((i & 15) === 0) al *= 1.1 + 0.6 * Math.sin(t * 1.7 + S[i] * 50);
        if (sweep >= 0) { var d = 1 - Math.abs(Y[i] / 101 - sweep) * 5; if (d > 0) { al += d; z *= 1 + 0.7 * d; } }
        if (halo && (cl & 1 || i % 5 === 0)) { g.globalAlpha = Math.min(1, Math.max(0, al * (cl & 1 ? 0.5 : 0.3))); g.drawImage(halo, x - z * 4, y - z * 4, z * 8, z * 8); }
        g.globalAlpha = al > 1 ? 1 : al < 0 ? 0 : al; g.fillRect(x - z / 2, y - z / 2, z, z); } }
    }
    return function (m) {
      if (m.c) { c = m.c; g = c.getContext('2d', { alpha: false }) || c.getContext('2d'); }
      if (m.d) { var B = atob(m.d), v; n = B.length / 4; X = new Float32Array(n); Y = new Float32Array(n); Z = new Float32Array(n); C = new Uint8Array(n); S = new Float32Array(n); T0 = new Float64Array(n);
        for (var i = 0; i < n; i++) { v = (B.charCodeAt(i * 4) | B.charCodeAt(i * 4 + 1) << 8 | B.charCodeAt(i * 4 + 2) << 16 | B.charCodeAt(i * 4 + 3) << 24) >>> 0; X[i] = (v & 1023) / 1023 * 128 - 180 + 84; Y[i] = (v >>> 10 & 1023) / 1023 * 101.5; Z[i] = (v >>> 20 & 1023) / 1023 * 114 - 57; C[i] = v >>> 30; S[i] = rnd(); }
        for (i = 0; i < 90; i++) stars.push([rnd(), rnd() * 0.8, 0.25 + 0.6 * rnd(), 0.6 + 2 * rnd(), rnd() < 0.12 ? 2 : 1.1]); still = !!m.still;
        try { halo = self.OffscreenCanvas ? new OffscreenCanvas(32, 32) : document.createElement('canvas'); halo.width = halo.height = 32; var h = halo.getContext('2d'), r = h.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,214,140,.75)'); r.addColorStop(0.3, 'rgba(255,190,110,.24)'); r.addColorStop(1, 'rgba(255,170,90,0)'); h.fillStyle = r; h.fillRect(0, 0, 32, 32); } catch (e) { halo = null; }
        raf(draw); }
      if (m.w) { W = m.w; H = m.h; D = m.r; if (c) { c.width = W; c.height = H; } last = 0; }
      if (m.p != null && m.p > goal) goal = m.p;
    };
  }
  var DATA = '__OR__', send = null, wait = [], wk = null, url = '';
  function say(m) { if (send) send(m); else wait.push(m); }
  function size() { var r = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(innerWidth * r)), h = Math.max(1, Math.round(innerHeight * r)); say({ w: w, h: h, r: r }); }
  function go(f, c, t) { if (send) return; send = f; var m = { c: c, d: DATA, still: still }; if (t) wk.postMessage(m, [c]); else f(m); DATA = ''; for (var i = 0; i < wait.length; i++) f(wait[i]); wait = []; }
  function here() { if (!send) go(painter(function (f) { if (box.isConnected !== false) requestAnimationFrame(f); }), cv, false); }
  size(); addEventListener('resize', size);
  // (the worker first says that it is alive: a page that forbids it answers late or never, and a canvas once given cannot be had back)
  try {
    if (!cv.transferControlToOffscreen || !window.Worker) throw 0;
    url = URL.createObjectURL(new Blob(['var f=(' + painter + ')(function(k){self.requestAnimationFrame?requestAnimationFrame(k):setTimeout(function(){k(performance.now())},33)});onmessage=function(e){f(e.data)};postMessage(1)'], { type: 'text/javascript' }));
    wk = new Worker(url); wk.onerror = function () { here(); };
    wk.onmessage = function () { if (send) return; try { go(function (m) { wk.postMessage(m); }, cv.transferControlToOffscreen(), true); } catch (e) { here(); } };
    setTimeout(here, 1500);
  } catch (e) { here(); }
  // how much of the game has come: the length of its script, that grows here as it comes; the first half of the House is this, the second is the building itself
  var far = 0; function tell(p) { if (p > far) { far = p; say({ p: p }); } }
  var iv = setInterval(function () {
    var s = document.getElementById('app'), k, L = 0; if (s) for (k = s.firstChild; k; k = k.nextSibling) L += k.length || 0; if (LEN) tell(0.5 * Math.min(1, L / LEN));
    if (!document.getElementById('load')) { clearInterval(iv); removeEventListener('resize', size); if (wk) wk.terminate(); if (url) URL.revokeObjectURL(url); }
  }, 150);
  window.__TEINA = function (p) { tell(0.5 + 0.5 * p); };
  box.className += ' or'; var lt = document.getElementById('lt'); if (lt) lt.textContent = 'הבונים מתאספים…';
})();
