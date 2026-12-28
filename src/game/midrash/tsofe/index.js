/* ── m147 גל 1 ── tsofe/index.js — the 3D viewer of the vessels (spec §4; requested by ירון). Copied from: model-viewer (turn 360°, zoom,
 * labelled hotspots, the camera flies to a hotspot), Sketchfab Annotations (a numbered tour, "הבא"), Assemble with Care (the parts
 * apart in the air, then drag each back; a part in its place clicks in; no penalty).
 *   modes: סיור (open from the start) · מבט מפורק והרכבה (open when level 1 of the vessel's group is "בקיא", §4 / §11)
 *   run(root, { vessel?, canExplode, canShitot, sfx, haptic }) → Promise<void> (on exit)
 *   wave 3: שיטות (from rank 9, §4): a vessel with two sourced shapes (vessels.js shitot) shows both, side by side in turn; we do not decide
 * Touch: drag = turn around it, two fingers / wheel = zoom, double tap = the first view.
 * ──────────────────────────────────────────────────────────────────────────── */
import * as THREE from 'three';
import { MATS } from './vessels.js';
import { vessels } from './vessels10.js';   // ── tzevet-10 ──
import * as D from '../data.js';
import { el, btn, esc, sleep, fxLayer } from '../../ulam/kit.js';

export const TSOFE_CSS = `
.mv-scr{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 30%,#FFF6DE,#D9C49A);color:#2E2014;direction:rtl;font-family:"Heebo",sans-serif;overflow:hidden;user-select:none}
.mv-top{display:flex;align-items:center;gap:8px;padding:6px 12px;background:linear-gradient(#5A3E22,#3E2A16);color:#FFF4D8;min-height:44px}
.mv-top h3{margin:0;font-size:17px;font-weight:900}
.mv-ves{display:flex;gap:4px;margin-inline-start:8px}.mv-vb{min-height:36px;padding:0 10px;border-radius:18px;border:0;background:#ffffff18;color:#FFF4D8;font-weight:800;font-size:13px}.mv-vb.on{background:#FFD45A;color:#3A2304}
.mv-modes{display:flex;gap:4px;margin-inline-start:auto}.mv-mb{min-height:36px;padding:0 12px;border-radius:18px;border:0;background:#ffffff18;color:#FFF4D8;font-weight:800;font-size:13px}.mv-mb.on{background:#2F6FB5}.mv-mb.lock{opacity:.5}
.mv-x{width:40px;height:40px;border-radius:50%;border:0;background:#ffffff22;color:#fff;font-size:18px}
.mv-stage{position:relative;flex:1;min-height:0;touch-action:none;overflow:hidden}
.mv-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.mv-dots{position:absolute;inset:0;pointer-events:none}
.mv-dot{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border:0;background:none;padding:0;pointer-events:auto}
.mv-ln{position:absolute;left:0;top:0;height:2px;margin-top:-1px;background:#3E2A16;transform-origin:0 50%;opacity:.7}.mv-ln::after{content:"";position:absolute;right:-3px;top:-2px;width:6px;height:6px;border-radius:50%;background:#C8321E;border:1px solid #fff}.nolines .mv-ln{display:none}
.mv-dot i{position:absolute;inset:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF3B0,#F2B620 60%,#A86A08);border:2px solid #fff;box-shadow:0 2px 6px #0006}
.mv-dot span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;color:#3A2304}
.mv-dot.seen i{background:radial-gradient(circle at 35% 30%,#D8FFD0,#5ABF6A 60%,#2A7A34)}.mv-dot.now i{outline:3px solid #2F6FB5}.mv-dot.far{opacity:.3}
.mv-lab{position:absolute;left:0;top:0;transform:translate(-50%,-140%);background:#FFF9ECee;border-radius:10px;padding:2px 8px;font-size:12px;font-weight:900;white-space:nowrap;pointer-events:none;box-shadow:0 2px 6px #0003}
.mv-card{position:absolute;top:8px;inset-inline-start:8px;width:min(40%,330px);max-height:calc(100% - 16px);overflow:auto;background:#FFF9EC;border-radius:16px;padding:10px 12px;box-shadow:0 6px 18px #0003;z-index:3;font-size:15px;line-height:1.45}
.mv-card h4{margin:0 0 4px;font-size:17px}.mv-card small{display:block;color:#7A5A30;font-size:13px;font-weight:700}.mv-note{font-size:13.5px;margin-top:5px;background:#E9F3FF;border-radius:8px;padding:4px 8px}.mv-ill{font-size:13px;margin-top:5px;color:#8A1E10;font-weight:800}.mv-card em{display:block;font-style:normal;font-size:13.5px;background:#F3E6C8;border-radius:8px;padding:4px 8px;margin-top:6px}
.mv-row{display:flex;gap:6px;margin-top:8px}.mv-go{flex:1;min-height:44px;border-radius:22px;border:0;font:inherit;font-weight:900;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
.mv-go.sec{background:#E9DDBF;box-shadow:0 3px 0 #B89A60}
.mv-shrow{display:flex;gap:6px;margin-top:8px}.mv-sh{flex:1;min-height:48px;border-radius:14px;border:2px solid #C9A86A;background:#FFF;font:inherit;font-size:14px;color:#3E2A16}.mv-sh.on{background:#2F6FB5;border-color:#2F6FB5;color:#fff}
.mv-diff{margin-top:3px;font-weight:900;color:#C25E00}.mv-shw{margin-top:8px;background:#F3E6C8;border-radius:10px;padding:6px 8px;font-size:14px}.mv-shw.find{background:#FFE6DA;border:2px dashed #C8501E}.mv-shw small{margin-top:3px}
.mv-hint{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:#2E2014cc;color:#FFF4D8;font-size:12.5px;font-weight:800;padding:4px 12px;border-radius:12px;pointer-events:none;white-space:nowrap}
`;

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const VESSELS = vessels();   // ── tzevet-10 ──
  const scr = el('div', 'mv-scr');
  scr.innerHTML = `<div class="mv-top"><h3>הצופה</h3><div class="mv-ves"></div><div class="mv-modes"></div></div><div class="mv-stage"><canvas class="mv-cv"></canvas><div class="mv-dots"></div><div class="mv-card" hidden></div><div class="mv-hint"></div></div>`;
  root.appendChild(scr);
  const $ = (s) => scr.querySelector(s);
  const stage = $('.mv-stage'), canvas = $('.mv-cv'), dotsL = $('.mv-dots'), card = $('.mv-card'), hint = $('.mv-hint');
  let fx = null; try { fx = fxLayer(stage); } catch (e) { /* */ }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 500);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a7350, 1.3));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.4); sun.position.set(4, 8, 5); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xbfd8ff, 0.9); rim.position.set(-5, 3, -6); scene.add(rim);
  const M = Object.fromEntries(Object.entries(MATS).map(([k, v]) => [k, new THREE.MeshStandardMaterial(v)]));
  let V = null, root3 = null, parts = [], mode = 'tour', cur = -1;
  const seen = new Set();
  const cam = { th: 0.8, ph: 0.45, dist: 10 }, want = { ...cam }, target = new THREE.Vector3(), tWant = new THREE.Vector3();
  let home = { ...cam };
  let W = 1, H = 1, shiftPx = 0;
  function applyShift() { if (Math.abs(shiftPx) < 0.5) camera.clearViewOffset(); else camera.setViewOffset(W, H, shiftPx, 0, W, H); camera.updateProjectionMatrix(); }
  const resize = () => { const r = stage.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); renderer.setSize(W, H, false); camera.aspect = W / H; applyShift(); };
  const ro = new ResizeObserver(resize); ro.observe(stage); resize();

  function load(v) {
    V = v; if (root3) scene.remove(root3);
    root3 = new THREE.Group(); scene.add(root3);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(v.fit * 1.1, 48), new THREE.MeshStandardMaterial({ color: 0xe6d6b4, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01; root3.add(floor);
    parts = v.parts.map((p, i) => { const obj = p.make(THREE, M); const g = new THREE.Group(); g.add(obj); root3.add(g); g.userData.k = i; return { p, g, obj, off: 0, offWant: 0, drag: null, placed: true, item: D.item(p.item) }; });
    sh = 0;
    home = { th: v.front ? 0.3 : 0.8, ph: v.front ? 0.2 : 0.42, dist: v.fit * 2.3 }; Object.assign(want, home); Object.assign(cam, home);
    tWant.set(...v.look); target.copy(tWant);
    cur = -1; seen.clear(); card.hidden = true;
    dotsL.innerHTML = '';
    parts.forEach((P, i) => { const b = btn('mv-dot', `<i></i><span>${i + 1}</span>`, () => { if (moved < 12) show(i); }, { sfx, id: 'dot' + i }); b.dataset.k = i; P.dot = b; const ln = el('i', 'mv-ln'); dotsL.appendChild(ln); P.ln = ln; dotsL.appendChild(b); const lab = el('div', 'mv-lab', esc(P.p.he)); lab.hidden = true; P.lab = lab; dotsL.appendChild(lab); });
    drawTop(); setMode('tour');
  }
  function drawTop() {
    const ves = $('.mv-ves'); ves.innerHTML = '';
    for (const v of VESSELS) ves.appendChild(btn('mv-vb' + (v === V ? ' on' : ''), esc(v.he), () => load(v), { sfx, id: 'v-' + v.id }));
    const md = $('.mv-modes'); md.innerHTML = '';
    md.appendChild(btn('mv-mb' + (mode === 'tour' ? ' on' : ''), 'סיור', () => setMode('tour'), { sfx, id: 'm-tour' }));
    md.appendChild(btn('mv-mb' + (mode === 'apart' ? ' on' : '') + (o.canExplode ? '' : ' lock'), (o.canExplode ? '' : '🔒 ') + 'מפורק והרכבה', () => { if (o.canExplode) setMode('apart'); else { hint.textContent = 'נפתח כשרמה 1 של ״המזבח והכלים״ בקיא'; sfx('no'); } }, { sfx, id: 'm-apart' }));
    // wave 3, spec §4/§11: "שיטות" (from rank 9) on a vessel that has two sourced shapes
    if (V.shitot) md.appendChild(btn('mv-mb' + (mode === 'shitot' ? ' on' : '') + (o.canShitot ? '' : ' lock'), (o.canShitot ? '' : '🔒 ') + 'שיטות', () => { if (o.canShitot) setMode('shitot'); else { hint.textContent = 'נפתח בדרגה 9, סגן הכהנים'; sfx('no'); } }, { sfx, id: 'm-shitot' }));
    md.appendChild(btn('mv-x', '✕', () => quit(), { sfx, label: 'יציאה' }));
  }
  /** wave 3: show shape k of the vessel's shitot (parts it replaces are rebuilt; a "fit" scales the whole vessel from a corner) */
  let sh = 0;
  // review gal3 r1 (Gemini; the Discovery Tour's highlight): when the opinion changes, the shape that was there stays a moment as an
  // orange ghost, so the eye sees what changed (the 4-amah strip, the shorter table, the arms), with a line that names it
  const ghost = (obj) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xff8a00, transparent: true, opacity: 0.38, depthWrite: false });
    obj.traverse((o) => { if (o.isMesh) o.material = mat; });
    return { obj, mat };
  };
  let ghosts = [], ghostT = 0;
  function shita(k) {
    const prev = sh; sh = k; const S = V.shitot[k];
    for (const G of ghosts) G.obj.parent && G.obj.parent.remove(G.obj);
    ghosts = []; clearTimeout(ghostT);
    for (const P of parts) {
      if (prev !== k && mode === 'shitot' && P.obj) { const G = ghost(P.obj); ghosts.push(G); P.obj = null; }
      else if (P.obj) P.g.remove(P.obj);
      const mk = (S.parts && S.parts[P.p.id]) || P.p.make, obj = mk(THREE, M);
      if (S.fit) { const w = new THREE.Group(); w.scale.set(...S.fit.s); w.position.set(...S.fit.t); w.add(obj); P.obj = w; P.at = P.p.at.map((x, i) => x * S.fit.s[i] + S.fit.t[i]); } else { P.obj = obj; P.at = null; }
      P.g.add(P.obj);
    }
    if (ghosts.length) ghostT = setTimeout(() => { for (const G of ghosts) { G.obj.parent && G.obj.parent.remove(G.obj); G.mat.dispose(); } ghosts = []; }, 2200);
    card.hidden = false;
    card.innerHTML = `<h4>שיטות: ${esc(V.he)}</h4><div class="mv-note">שתי צורות, ולכל אחת המקור שלה. לא מכריעים, מציגים.</div>`;
    const row = el('div', 'mv-shrow');
    V.shitot.forEach((x, i) => row.appendChild(btn('mv-sh' + (i === k ? ' on' : ''), `<b>${esc(x.he)}</b>`, () => { shita(i); sfx('ui'); }, { sfx, id: 'sh-' + x.id })));
    card.appendChild(row);
    card.insertAdjacentHTML('beforeend', `<div class="mv-shw${S.find ? ' find' : ''}"><b>${S.find ? 'ממצא' : 'שיטה'}: ${esc(S.he)}</b><div>${esc(S.who)}</div>${ghosts.length && S.diff ? `<div class="mv-diff">מה השתנה (בכתום: הצורה הקודמת): ${esc(S.diff)}</div>` : ''}<small>${esc(S.src)}</small></div>`);
    hint.textContent = S.find ? 'ממצא, לא צורה מחייבת · גרור לסיבוב' : 'גרור לסיבוב · גע בשיטה השנייה כדי להשוות';
  }
  function setMode(m) {
    if (mode === 'shitot' && m !== 'shitot' && sh) { mode = m; shita(0); }
    mode = m; card.hidden = true;
    if (m === 'shitot') { for (const P of parts) { P.offWant = 0; P.placed = true; P.lab.hidden = true; P.dot.hidden = true; } want.dist = home.dist; tWant.set(...V.look); drawTop(); shita(sh); return; }
    for (const P of parts) { const moves = P.p.ex.some((x) => x !== 0); P.offWant = m === 'apart' && moves ? 1 : 0; P.placed = m !== 'apart' || !moves; P.lab.hidden = m !== 'apart' || !moves; P.dot.hidden = m === 'apart'; }
    hint.textContent = m === 'tour' ? 'גע במספר כדי ללמוד את החלק · גרור לסיבוב, צבוט לזום' : 'גרור כל חלק בחזרה למקומו (חלק עם תווית). אין עונש.';
    // apart: the parts fly up and out, so the camera backs off and looks a little higher
    if (m === 'apart') { want.dist = home.dist * 1.6; tWant.set(V.look[0], V.look[1] + V.fit * 0.3, V.look[2]); }
    else { want.dist = home.dist; tWant.set(...V.look); }
    drawTop();
  }
  /** the tour card of part i; the camera turns to it */
  function show(i) {
    cur = i; seen.add(i);
    const P = parts[i], it = P.item;
    const a = P.p.at; want.th = Math.atan2(a[0], a[2]);
    if (V.front) want.th = Math.max(-0.55, Math.min(0.55, want.th));   // (a flat vessel, the menorah: seen from the front, never edge-on)
    want.ph = Math.max(0.12, Math.min(0.9, 0.3 + (a[1] - V.look[1]) / V.fit)); want.dist = home.dist * (V.fit < 5 ? 0.95 : 0.72);   // a small vessel stays whole beside the card
    /* the look goes to the part itself */
    tWant.set(...V.look).lerp(v3.set(...a), 0.45);
    card.hidden = false;
    card.innerHTML = `<h4>${i + 1}. ${esc(P.p.he)}</h4>${it ? `<div>${esc(it.he)}</div><small>${esc(it.source)}</small><em><u>מה המקור מוכיח:</u> ${esc(it.proves)}</em>` : ''}${P.p.note ? `<div class="mv-note">${esc(P.p.note)}</div>` : ''}${P.p.illus ? `<div class="mv-ill">המחשה: ${esc(typeof P.p.illus === 'string' ? P.p.illus : 'המקור לא קובע את צורת החלק, והמודל מראה צורה אפשרית')}</div>` : ''}`;
    const row = el('div', 'mv-row');
    row.appendChild(btn('mv-go', i + 1 < parts.length ? 'הבא ←' : 'מהתחלה', () => show((i + 1) % parts.length), { sfx, id: 'next' }));
    row.appendChild(btn('mv-go sec', 'סגור', () => { card.hidden = true; cur = -1; tWant.set(...V.look); want.dist = home.dist; }, { sfx }));
    card.appendChild(row);
    if (seen.size === parts.length && !P.allSeen) { P.allSeen = true; hint.textContent = 'ראית את כל החלקים!'; sfx('win3'); }
  }
  // the finger: drag = turn (or carry a part in assembly), two fingers = zoom, double tap = home
  const ptr = new Map(); let lastTap = 0, pinch0 = 0, dist0 = 0, moved = 0, carry = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (x, y) => { const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(parts.map((P) => P.g), true)[0]; if (!hit) return null; let o2 = hit.object; while (o2 && o2.userData.k == null) o2 = o2.parent; return o2 ? parts[o2.userData.k] : null; };
  stage.addEventListener('pointerdown', (e) => {
    if (card.contains(e.target)) return;
    /* the whole stage feels the fingers, the numbers too: a finger that came down on a number was lost and the pinch never began */
    if (e.target === canvas) canvas.setPointerCapture(e.pointerId);
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 1) moved = 0; else moved = 99;
    if (ptr.size === 1 && mode === 'apart') {
      // the label point of a part is its handle (a small part, the holes or the ash heap, is hard to hit); else the part under the finger
      const r = canvas.getBoundingClientRect(); let best = 44, P = null;
      for (const Q of parts) { if (Q.placed) continue; const q = screenOf(Q, Q.off), d = Math.hypot(q[0] - (e.clientX - r.left), q[1] - (e.clientY - r.top)); if (d < best) { best = d; P = Q; } }
      if (!P) P = pick(e.clientX, e.clientY);
      if (P && !P.placed) { carry = P; P.drag = P.off; }
    }
    if (ptr.size === 2) { carry = null; const [a, b] = [...ptr.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); dist0 = want.dist; }
  });
  stage.addEventListener('pointermove', (e) => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (carry) {
      // carry along the line from its place to its "apart" spot: the drag toward its home screen point brings it in
      const hs = screenOf(carry, 0), as = screenOf(carry, 1);
      const vx = hs[0] - as[0], vy = hs[1] - as[1], L2 = vx * vx + vy * vy || 1;
      carry.drag = Math.max(0, Math.min(1.2, carry.drag - (dx * vx + dy * vy) / L2));
      carry.off = carry.offWant = carry.drag;
      return;
    }
    if (ptr.size === 1) { want.th -= dx * 0.011; want.ph = Math.max(-0.05, Math.min(1.3, want.ph + dy * 0.008)); }
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const s = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0) want.dist = Math.max(V.fit * 0.35, Math.min(V.fit * 4, dist0 * pinch0 / s)); }
  });
  const up = (e) => {
    ptr.delete(e.pointerId); if (ptr.size < 2) pinch0 = 0;
    if (carry) {
      const P = carry; carry = null;
      if (P.off < 0.18) { P.off = P.offWant = 0; P.placed = true; P.lab.hidden = true; sfx('lock'); haptic(20); const s = screenOf(P, 0); try { fx.burst(s[0], s[1], { n: 22 }); } catch (er) { /* */ } if (parts.every((x) => x.placed)) done(); }
      else { P.offWant = 1; }
      return;
    }
    if (moved < 6 && !card.contains(e.target)) { const t = performance.now(); if (t - lastTap < 320) { Object.assign(want, home); tWant.set(...V.look); if (mode === 'apart') want.dist = home.dist * 1.6; } lastTap = t; }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', (e) => { e.preventDefault(); want.dist = Math.max(V.fit * 0.35, Math.min(V.fit * 4, want.dist * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });
  async function done() {
    hint.textContent = `${V.he} מורכב!`; sfx('perfect'); haptic(50);
    try { fx.rays(true); const r = stage.getBoundingClientRect(); fx.burst(r.width / 2, r.height / 2, { n: 50, v: 8 }); await sleep(1400); fx.rays(false); } catch (e) { /* */ }
  }
  const v3 = new THREE.Vector3();
  function partPos(P, off) { const a = P.at || P.p.at; return v3.set(a[0] + P.p.ex[0] * off, a[1] + P.p.ex[1] * off, a[2] + P.p.ex[2] * off); }
  function screenOf(P, off) { partPos(P, off).project(camera); return [(v3.x * 0.5 + 0.5) * W, (-v3.y * 0.5 + 0.5) * H]; }
  let raf = 0, t0 = performance.now(), alive = true;
  function frame() {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const t = performance.now(), dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    const k = 1 - Math.pow(0.0015, dt);
    cam.th += (want.th - cam.th) * k; cam.ph += (want.ph - cam.ph) * k; cam.dist += (want.dist - cam.dist) * k;
    target.lerp(tWant, k);
    /* the card lies on the right: the picture moves to the free side */
    const sw = card.hidden ? 0 : card.offsetWidth / 2; if (Math.abs(sw - shiftPx) > 0.4) { shiftPx += (sw - shiftPx) * k; applyShift(); }
    camera.position.set(target.x + Math.sin(cam.th) * Math.cos(cam.ph) * cam.dist, target.y + Math.sin(cam.ph) * cam.dist, target.z + Math.cos(cam.th) * Math.cos(cam.ph) * cam.dist);
    camera.lookAt(target);
    for (const P of parts) {
      if (P !== carry) P.off += (P.offWant - P.off) * k;
      P.g.position.set(P.p.ex[0] * P.off, P.p.ex[1] * P.off, P.p.ex[2] * P.off);
    }
    renderer.render(scene, camera);
    const dc = camera.position.distanceTo(target);
    for (const [i, P] of parts.entries()) {
      const p = partPos(P, P.off);
      const far = camera.position.distanceTo(p) > dc + V.fit * 0.12;
      p.project(camera);
      const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
      P.dot.classList.toggle('far', far); P.dot.classList.toggle('seen', seen.has(i)); P.dot.classList.toggle('now', i === cur);
      P._lx = x; P._ly = y;
    }
    /* the numbers stand apart, each with a thin line to its part (two sat on one spot, and the tap on 1 opened 5) */
    if (mode === 'tour') {
      const Q = parts.map((P) => ({ P, x: P._lx + (P._lx < W / 2 - shiftPx ? -14 : 14), y: P._ly }));
      for (let pass = 0; pass < 6; pass++) for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) {
        const a = Q[i], c = Q[j]; let dx = c.x - a.x, dy = c.y - a.y; const dd = Math.hypot(dx, dy); if (dd >= 46) continue;
        if (dd < 1) { dx = 0; dy = 1; } else { dx /= dd; dy /= dd; }
        const push = (46 - dd) / 2; a.x -= dx * push; a.y -= dy * push; c.x += dx * push; c.y += dy * push;
      }
      for (const q of Q) {
        q.x = Math.max(22, Math.min(W - 22, q.x)); q.y = Math.max(20, Math.min(H - 20, q.y));
        /* (eased, so the numbers do not jump while the vessel turns) */
        const P = q.P; P._dx = P._dx == null ? q.x : P._dx + (q.x - P._dx) * 0.35; P._dy = P._dy == null ? q.y : P._dy + (q.y - P._dy) * 0.35;
        P.dot.style.transform = `translate(${P._dx.toFixed(1)}px,${P._dy.toFixed(1)}px)`;
        const lx = P._lx - P._dx, ly = P._ly - P._dy, L = Math.hypot(lx, ly);
        P.ln.style.cssText = `width:${L.toFixed(1)}px;transform:translate(${P._dx.toFixed(1)}px,${P._dy.toFixed(1)}px) rotate(${Math.atan2(ly, lx).toFixed(3)}rad)`;
      }
    }
    dotsL.classList.toggle('nolines', mode !== 'tour');
    // review r1 (Gemini): the floating names never cover each other: from the top down, a label that hits one above it moves down
    const shown = parts.filter((P) => !P.lab.hidden).sort((a, b) => a._ly - b._ly), boxes = [];
    for (const P of shown) {
      const w = P._lw || (P._lw = P.lab.offsetWidth || 80), h = 24;
      let y = P._ly - 30;
      for (let t = 0; t < 6; t++) { const hit = boxes.find((b) => Math.abs(b.x - P._lx) < (b.w + w) / 2 + 4 && Math.abs(b.y - y) < h); if (!hit) break; y = hit.y + h; }
      boxes.push({ x: P._lx, y, w });
      P.lab.style.transform = `translate(${P._lx.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    }
  }
  let resolve;
  const out = new Promise((r) => { resolve = r; });
  function quit() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); try { fx && fx.destroy(); renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* */ } scr.remove(); resolve(); }
  try { globalThis.__M147W_TSOFE = { get parts() { return parts; }, show, setMode, load, shita, VESSELS, screenOf: (i, off) => screenOf(parts[i], off) }; } catch (e) { /* robots */ }
  load(VESSELS.find((v) => v.id === o.vessel) || VESSELS[0]);
  frame();
  return out;
}
