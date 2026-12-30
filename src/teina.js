/* ── teina (30.12.2026) ── the loading page: no bar. The House is built of points of light, from the ground up, as the game comes in; behind it Jerusalem goes from
 * night to sunrise (pictures of the game itself), the lights leave the windows of the city for the wall, and at the end they are the House. ירון 29.12: "במקום פס שיגדיר אחוזי העלאה אפשר לחשוב על משהו אחר?". ירון 30.12: "גם הרקע אפשר לשנות למשהו יותר מעניין ומושך העין". Pictures and points: tools/or-teina.py. Put into page.html by build.mjs, before the
 * game's script, so it runs while that one is still on its way. Old syntax on purpose. It draws in a worker, so it goes on while the page is busy building;
 * where there is no worker, in the page. ?teina=yashan = the bar of before.
 *   window.__TEINA(p) — main.js says how far the building is, 0 … 1 */
(function () {
  var box = document.getElementById('load'), cv = document.getElementById('lor'), LEN = +'__LEN__' || 0;
  if (!box || !cv || /[?&#]teina=yashan\b/.test(location.search + location.hash)) return;
  var still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* */ }
  function painter(raf) {
    var c = null, g = null, W = 1, H = 1, D = 1, n = 0, N = 0, X, Y, C, S, T0, F, P = 0, Q = 0, goal = 0, end = 0, last = 0, t0 = 0, still = false, stars = [], q = 11, halo = null, IM = [], got = 0;
    function rnd() { q = q * 16807 % 2147483647; return q / 2147483647; }
    function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
    function al(a) { g.globalAlpha = a > 1 ? 1 : a < 0 ? 0 : a; }
    var COL = ['#FFF3DC', '#FFC44D', '#FFE2B8', '#FFB45E'];
    function draw(t) {
      raf(draw); if (!g) return; if (t - last < 24) return; var dt = Math.min(0.1, (t - last) / 1000), i; last = t; t /= 1000; if (!t0) t0 = t;
      // (it never stands still: between one word of the page and the next it creeps on a little)
      if (goal >= 1) { end = end || t; P = Math.min(1, P + dt * Math.max(0.9, (1 - P) * 3)); } else { P += Math.max(0, goal - P) * Math.min(1, dt * 1.6); if (P < goal + 0.07 && P < 0.97) P += dt * 0.006; }
      Q += (P - Q) * Math.min(1, dt / 1.6);   // (the stone follows its lights)
      // the pictures are 1920x1200; a wide screen sees them whole across, a tall one comes near to the House
      var wide = W > H * 1.05, s = (wide ? Math.max(W / 1920, H / 1200) : Math.max(W / 640, H / 1200)) * (still ? 1 : 1 + 0.05 * P), ox, oy; if (wide) { ox = -(1920 * s - W) * 0.3; oy = -(1200 * s - H) * 0.55; } else { ox = W / 2 - 628 * s; oy = Math.min(0, H * 0.34 - 540 * s); }
      var day = sm(0.3, 1, P), dawn = sm(0.12, 0.6, P) * (1 - 0.5 * day), age = t - t0, m = Math.floor(P * n * 1.0001), G;
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#0B1330'; g.fillRect(0, 0, W, H); g.setTransform(s, 0, 0, s, ox, oy);
      if (IM[1]) { got = Math.min(1, got + dt * 1.5); al(got); g.drawImage(IM[1], 0, 0, 1920, 1200); } if (IM[0] && day > 0.004) { al(day); g.drawImage(IM[0], 0, 0, 1920, 1200); }
      g.globalCompositeOperation = 'lighter';
      // the first light over the houses, the stars that go out before it, the moon that sets in the west
      if (dawn > 0.01) { al(dawn); G = g.createLinearGradient(0, 60, 0, 720); G.addColorStop(0, 'rgba(90,60,120,0)'); G.addColorStop(0.32, 'rgba(180,84,104,.26)'); G.addColorStop(0.54, 'rgba(255,146,88,.44)'); G.addColorStop(0.7, 'rgba(255,140,84,.2)'); G.addColorStop(1, 'rgba(255,140,80,0)'); g.fillStyle = G; g.fillRect(-20, 60, 1960, 660); }
      var night = 1 - sm(0.1, 0.62, P); if (night > 0) { g.fillStyle = '#FFFFFF'; for (i = 0; i < stars.length; i++) { var r0 = stars[i], z0 = r0[4] * D / s; al(got * r0[2] * night * (0.7 + 0.3 * Math.sin(t * r0[3] + i))); g.fillRect(r0[0] * 1920, r0[1] * 405, z0, z0); }
        if (halo) { var my = 232 + 210 * P; al(night * 0.75 * got); g.drawImage(halo[1], 1010 - 130, my - 130, 260, 260); g.fillStyle = '#EEF2FF'; al(night * 0.95 * got); g.beginPath(); g.arc(1010, my, 13, 0, 7); g.fill(); }
        var f1 = (age - 1.2) % 7; if (!still && f1 > 0 && f1 < 0.8) { var j = Math.floor(age / 7) % 3, fx = [1240, 720, 1500][j] - f1 * 420, fy = [215, 190, 240][j] + f1 * 120; G = g.createLinearGradient(fx, fy, fx + 130, fy - 37); G.addColorStop(0, '#FFFFFF'); G.addColorStop(1, 'rgba(160,190,255,0)'); g.strokeStyle = G; g.lineWidth = 1.6 * D / s; al(night * Math.sin(f1 / 0.8 * 3.14)); g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 130, fy - 37); g.stroke(); } }
      // the lamps in the windows: one after another they are lit, and go out in the morning; the fire of the altar
      if (halo) { var lit = 1 - sm(0.55, 0.95, P); for (i = n; i < N; i++) { var l0 = Math.min(1, Math.max(0, age * 0.9 - S[i] * 2.6)) * lit; if (l0 <= 0) continue; l0 *= 0.8 + 0.2 * Math.sin(t * 5 + S[i] * 90); var hz = 9 + 9 * S[i]; al(l0 * 0.8); g.drawImage(halo[0], X[i] - hz, Y[i] - hz, hz * 2, hz * 2); al(l0); g.fillStyle = '#FFE0A0'; g.fillRect(X[i] - 1.1, Y[i] - 1.4, 2.2, 2.8); }
        al((1 - day) * (0.3 + 0.05 * Math.sin(t * 6.1) + 0.05 * Math.sin(t * 9.7)) * got); g.drawImage(halo[0], 685 - 330, 690 - 210, 660, 420); }
      // the House itself comes out of the lights, course after course, behind them
      if (IM[2]) { g.globalCompositeOperation = 'source-over'; var top = 300, fr = end ? 785 - (785 - 230) * Math.max(sm(0, 1, t - end), Q * Q) : 785 - (785 - 330) * Math.max(0, Q * 1.04 - 0.06), sol = 0.16 + 0.84 * sm(0.35, 1, P), h = 8; for (i = 0; i < 480; i += h) { var v = sm(fr - 20, fr + 90, top + i); if (v > 0.01) { al(v * sol); g.drawImage(IM[2], 0, i, 572, h, 340, top + i, 572, h); } } }
      // the lights: each leaves a window of the city and finds its place in the wall
      g.globalCompositeOperation = 'lighter'; var b = Math.max(1.1 * D / s, 1.7), sweep = end ? 785 - (t - end) * 620 : 1e4, fin = end ? 1 - sm(0.7, 1.5, t - end) : 1, stone = 1 - 0.8 * day;
      for (var cl = 0; cl < 3; cl++) { g.fillStyle = COL[cl]; for (i = 0; i < m; i++) { if (C[i] !== cl) continue; if (!T0[i]) T0[i] = t; var u = still ? 1 : Math.min(1, (t - T0[i]) / (end ? 0.6 : 1.7 + S[i])), x = X[i], y = Y[i], z = b, a = (0.42 + 0.4 * S[i]) * stone;
        if (u < 1) { var e = u * u * (3 - 2 * u), w = 1 - e, k = F[i], arc = Math.sin(e * 3.1416); x = X[k] * w + x * e + arc * (S[i] - 0.5) * 160; y = Y[k] * w + y * e - arc * (60 + 170 * S[i]); z = b * (1 + 0.9 * arc); a = Math.min(1, u * 6) * (0.75 + 0.25 * e); }
        else if (cl === 1) a *= 1.05 + 0.4 * Math.sin(t * 2.2 + S[i] * 60); else if ((i & 15) === 0) a *= 1.2 + 0.7 * Math.sin(t * 1.7 + S[i] * 50);
        if (u === 1) a *= cl === 1 ? 0.35 + 0.65 * fin : fin; var d = 1 - Math.abs(y - sweep) / 46; if (d > 0) { a += d; z *= 1 + 0.6 * d; }
        if (halo && (u < 1 || cl === 1 && (i & 1) || i % 7 === 0)) { al(a * (u < 1 ? 0.6 - 0.35 * day : 0.3 * (1 - 0.6 * day))); g.drawImage(halo[0], x - z * 4, y - z * 4, z * 8, z * 8); }
        al(a); g.fillRect(x - z / 2, y - z / 2, z, z); } }
      // a quiet place for the words
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; if (wide) { g.setTransform(W * 0.34, 0, 0, H * 0.62, W * 0.735, H * 0.5); G = g.createRadialGradient(0, 0, 0, 0, 0, 1); var am = 0.36 + 0.26 * day; G.addColorStop(0, 'rgba(26,20,46,' + am + ')'); G.addColorStop(0.55, 'rgba(26,20,46,' + am * 0.8 + ')'); G.addColorStop(1, 'rgba(26,20,46,0)'); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.setTransform(1, 0, 0, 1, 0, 0); } else { G = g.createLinearGradient(0, H * 0.5, 0, Math.min(H, 1200 * s + oy) - 2); G.addColorStop(0, 'rgba(11,19,48,0)'); G.addColorStop(0.5, 'rgba(11,19,48,' + (0.62 + 0.12 * day) + ')'); G.addColorStop(1, 'rgb(11,19,48)'); g.fillStyle = G; g.fillRect(0, H * 0.5, W, H); }
    }
    function pic(k, d) { try { var B = atob(d), u = new Uint8Array(B.length), i; for (i = 0; i < u.length; i++) u[i] = B.charCodeAt(i); createImageBitmap(new Blob([u], { type: 'image/webp' })).then(function (b) { IM[k] = b; }, function () { /* */ }); } catch (e) { if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { IM[k] = im; }; im.src = 'data:image/webp;base64,' + d; } } }
    function glow(a, b2, e) { var o = self.OffscreenCanvas ? new OffscreenCanvas(64, 64) : document.createElement('canvas'); o.width = o.height = 64; var h = o.getContext('2d'), r = h.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, a); r.addColorStop(0.3, b2); r.addColorStop(1, e); h.fillStyle = r; h.fillRect(0, 0, 64, 64); return o; }
    return function (m) {
      if (m.c) { c = m.c; g = c.getContext('2d', { alpha: false }) || c.getContext('2d'); }
      if (m.d) { var B = atob(m.d), v, i; N = B.length / 4; X = new Float32Array(N); Y = new Float32Array(N); C = new Uint8Array(N); S = new Float32Array(N); T0 = new Float64Array(N); F = new Uint16Array(N);
        for (i = 0; i < N; i++) { v = B.charCodeAt(i * 4) | B.charCodeAt(i * 4 + 1) << 8 | B.charCodeAt(i * 4 + 2) << 16; X[i] = v & 2047; Y[i] = v >>> 11 & 2047; C[i] = v >>> 22 & 3; S[i] = rnd(); if (C[i] < 3) n = i + 1; }
        for (i = 0; i < n; i++) F[i] = n + Math.floor(rnd() * (N - n));
        for (i = 0; i < 260; i++) stars.push([rnd(), Math.pow(rnd(), 1.2), 0.25 + 0.65 * rnd(), 0.6 + 2 * rnd(), rnd() < 0.1 ? 2 : 1.1]); still = !!m.still;
        try { halo = [glow('rgba(255,206,128,.8)', 'rgba(255,180,96,.24)', 'rgba(255,160,80,0)'), glow('rgba(200,215,255,.6)', 'rgba(150,175,240,.16)', 'rgba(130,160,230,0)')]; } catch (e) { halo = null; }
        for (i = 0; i < 3; i++) pic(i, m.i[i]); raf(draw); }
      if (m.w) { W = m.w; H = m.h; D = m.r; if (c) { c.width = W; c.height = H; } last = 0; }
      if (m.p != null && m.p > goal) goal = m.p;
    };
  }
  var DATA = '__OR__', PICS = ['__YOM__', '__LAYLA__', '__BAYIT__'], send = null, wait = [], wk = null, url = '';
  function say(m) { if (send) send(m); else wait.push(m); }
  function size() { var r = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(innerWidth * r)), h = Math.max(1, Math.round(innerHeight * r)); say({ w: w, h: h, r: r }); }
  function go(f, c, t) { if (send) return; send = f; var m = { c: c, d: DATA, i: PICS, still: still }; if (t) wk.postMessage(m, [c]); else f(m); DATA = ''; PICS = null; for (var i = 0; i < wait.length; i++) f(wait[i]); wait = []; }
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
  /* ── uvdot (30.12.2026) ── true facts, already while the game is on its way. ירון 30.12: "אני צריך מאות כאלה טקסטי מידע מאומתים שיהיה מעניין ולא יחזור על עצמו".
   * All of content/facts.json (tools/uvdot.py). What was shown is kept in this browser under one name for every build and link (SEEN, also read by the game's own
   * facts, src/game/facts.js): nothing comes twice until all of them were seen. */
  var FX = '__UVDOT__', SEEN = 'mikdash_uvdot';
  try { FX = JSON.parse(FX); } catch (e) { FX = []; }
  function fact() {
    var el = document.getElementById('load'), i, a, seen = [], has = {}, left = []; if (!el || !FX.length || /\bgone\b/.test(el.className)) return;
    try { seen = JSON.parse(localStorage.getItem(SEEN) || '[]'); if (!Array.isArray(seen)) seen = []; } catch (e) { seen = fact.mem || []; }
    for (i = 0; i < seen.length; i++) has[seen[i]] = 1;
    for (i = 0; i < FX.length; i++) if (!has[FX[i][0]]) left.push(FX[i]);
    if (!left.length) { seen = seen.slice(-60); has = {}; for (i = 0; i < seen.length; i++) has[seen[i]] = 1; for (i = 0; i < FX.length; i++) if (!has[FX[i][0]]) left.push(FX[i]); if (!left.length) left = FX; }   // (all were seen: over again, the last ones last)
    a = left[Math.floor(Math.random() * left.length)]; seen.push(a[0]); fact.mem = seen; try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) { /* storage */ }
    window.__UVDA = { id: a[0], he: a[1], ref: a[2] };
    var inn = el.querySelector('.inner'), b = inn.querySelector('.fx-boot'), first = !b; if (first) { b = document.createElement('div'); b.className = 'fx-boot'; inn.appendChild(b); }
    function put() { b.textContent = ''; [['b', 'פרט אמיתי · טיוטה'], ['span', a[1]], ['small', a[2]]].forEach(function (k) { var e = document.createElement(k[0]); e.textContent = k[1]; b.appendChild(e); }); b.style.opacity = 1; }
    if (first) put(); else { b.style.opacity = 0; setTimeout(put, 450); }
    setTimeout(fact, 5000 + 380 * a[1].split(' ').length);   // (time to read it, for a child)
  }
  fact();
  box.className += ' or'; var lt = document.getElementById('lt'); if (lt) lt.textContent = 'הבונים מתאספים…';
})();
