/* ── b150 ── nihul150/flags3d.js — build 150: the FLAGS on the hill (nihul v8 §3.2, §3.12–13), drawn in the one world.
 *  · A flag by every work site (BOOK.nihul.flags, rule 65): a tall pole, a cloth that waves, in its state's colour, the state's sign on it
 *    — פנוי (cream) · חסר חומר (orange) · צוות בעבודה (brown) · מוכן לידיים (green, the cloth flutters harder and the pole's ring glows)
 *    · שחקן עובד (blue). A done site: the completion SEAL in the flag's place (a gold medallion on a stone, it turns slowly). No red.
 *  · Over each flag near the camera, a small chip (DOM, a real button: the stick and the look never take it): the state's sign and the
 *    site's name. A touch → "למה זה תקוע?": its conditions ✓/✗, the one label of the region, and "רד לעבודה" — the work that frees it
 *    (or its own work when it is ready): two touches from the world to the minigame (§3.12).
 *  · While a minigame plays, the home is open or a film runs: no chips (§10 "בזמן משחקון ידיים כל הכפתורים נעלמים"); the active site's
 *    flag hides so the act's own things stand alone.
 *   const F = createFlags({ X: () => director.X, phase: () => 'walk'|…, flags: () => [...] (model.flags), go: (fix) => …, sfx, haptic, less }) */
import { STATES } from './model.js';
import { shownGround } from '../h139/act3d.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// ── round 1 of rule 67 (ChatGPT + Gemini): the button and the edge chip say the ACTION, not only the place ──
export const VERB = Object.freeze({ bkia: 'צא לבקוע אבן', hovala: 'צא להביא אבן', choma: 'צא לבנות נדבך', miluy: 'צא למלא את העמק' });
export const SHORT = Object.freeze({ bkia: 'בקע אבן', hovala: 'הבא אבן', choma: 'בנה נדבך', miluy: 'מלא' });
const POLE = 11, CW = 5.2, CH = 3.2, SEG = [10, 5];

/* (the later waves' cards wear these clothes too, and they may come up before any flag was opened: a card without them lay bare under the picture) */
export function n150css() { if (typeof document === 'undefined' || document.getElementById('n150-css')) return; const s = document.createElement('style'); s.id = 'n150-css'; s.textContent = CSS; document.head.appendChild(s); }
const CSS = `
.n150-chips{position:fixed;inset:0;pointer-events:none;z-index:40;direction:rtl;font-family:Heebo,system-ui,sans-serif}
.n150-chip{position:absolute;pointer-events:auto;transform:translate(-50%,-100%);display:flex;align-items:center;gap:5px;padding:3px 10px 3px 6px;border-radius:14px;
  border:2.5px solid #1B1340;box-shadow:0 3px 0 #1B1340;font:800 13px Heebo,system-ui;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;
  transition:transform .12s cubic-bezier(.3,1.6,.5,1),opacity .2s;min-height:30px}
.n150-chip:active{transform:translate(-50%,-100%) scale(.94)}
.n150-chip i{font-style:normal;font-size:16px;width:22px;height:22px;display:grid;place-items:center;border-radius:11px;background:rgba(255,255,255,.55)}
.n150-chip.ready{animation:n150bob 1.6s ease-in-out infinite}
.n150-chip.lead{font-size:15px;padding:5px 14px 5px 8px;z-index:2}.n150-chip.lead i{width:26px;height:26px;font-size:19px}
.n150-chip:not(.lead):not(.edge){font-size:12px}
@keyframes n150bob{50%{margin-top:-4px}}
.n150-chip small{font-weight:700;opacity:.8;font-size:11.5px}
.n150-chip .ar{font-size:12px;opacity:.85}.n150-chip.edge{transform:translateY(-50%) scale(.92)}.n150-chip.edge small{display:none}
.n150-q{display:flex;align-items:center;gap:8px;margin:6px 0 2px;font-size:14px}.n150-q .pb{flex:0 0 120px;height:10px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden}.n150-q .pb i{display:block;height:100%;background:#ffd23f}
.n150-why{position:fixed;inset:0;z-index:85;display:flex;align-items:center;justify-content:center;background:rgba(6,10,30,.45);direction:rtl;font-family:Heebo,system-ui,sans-serif;color:#fff}
.n150-why>div{width:min(430px,92vw);max-height:92vh;overflow:auto;border-radius:18px;border:3px solid #1B1340;background:linear-gradient(#3C69D0,#1E3F94);box-shadow:0 6px 0 #1B1340;padding:12px 14px 14px;animation:n150pop .25s cubic-bezier(.3,1.6,.5,1)}
@keyframes n150pop{from{transform:scale(.7);opacity:0}}
.n150-why h3{margin:0;font:900 20px Heebo,system-ui;text-shadow:0 2px 0 #1B1340;display:flex;align-items:center;gap:8px}
.n150-st{display:inline-flex;align-items:center;gap:4px;border-radius:10px;padding:1px 9px;font:800 13px Heebo,system-ui;border:2px solid #1B1340}
.n150-why ul{list-style:none;margin:10px 0;padding:0;display:flex;flex-direction:column;gap:6px}
.n150-why li{display:flex;align-items:center;gap:8px;background:rgba(6,12,36,.35);border-radius:12px;padding:6px 10px;font-weight:700;font-size:14.5px}
.n150-why li b{width:26px;height:26px;border-radius:13px;display:grid;place-items:center;flex:none;font-size:15px;border:2px solid #1B1340}
.n150-why li.ok b{background:#5BD66A;color:#08320E}.n150-why li.no b{background:#FFA23A;color:#3A1E00}.n150-why li.info b{background:#DCE6F7;color:#1B1340}
.n150-why li small{opacity:.85;font-weight:700;margin-inline-start:auto;font-size:12px}
.n150-why .lbl{font-weight:800;font-size:14px;opacity:.95;margin-top:4px}
.n150-why .row{display:flex;gap:10px;justify-content:center;margin-top:6px}
.n150-why button{font:900 17px Heebo,system-ui;border:3px solid #1B1340;border-radius:14px;box-shadow:0 4px 0 #1B1340;min-height:50px;padding:0 16px;cursor:pointer;color:#1B1340;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.n150-why button:active{transform:translateY(2px) scale(.94)}
.n150-why .y{background:linear-gradient(#FFE266,#FFB21C)}.n150-why .w{background:linear-gradient(#fff,#DCE6F7)}
.n150-why li.first{background:rgba(255,162,58,.28);border:2.5px solid #FFA23A;font-size:16px;flex-wrap:wrap}.n150-why li.first small{flex-basis:100%;margin:2px 34px 0 0;font-size:13px;opacity:1}
.n150-why .more{font-weight:700;font-size:12.5px;opacity:.8;text-align:center;margin:-4px 0 6px}
.n150-chip.edge .act{font-weight:900;background:rgba(255,255,255,.55);border-radius:8px;padding:0 6px}
.n150-dom{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:41;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;direction:rtl;font-family:Heebo,system-ui,sans-serif}
.n150-dom div{display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:16px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;font:900 17px Heebo,system-ui;white-space:nowrap;animation:n150dom 2.6s ease-out forwards}
.n150-dom div i{font-style:normal;font-size:20px}
@keyframes n150dom{0%{transform:scale(.4);opacity:0}12%{transform:scale(1.12);opacity:1}20%{transform:scale(1)}85%{opacity:1}100%{transform:translateY(-14px);opacity:0}}
@media (prefers-reduced-motion:reduce){.n150-chip.ready{animation:none}.n150-dom div{animation-duration:3.2s}}
`;

export function createFlags(o = {}) {
  const X = () => { try { return o.X ? o.X() : null; } catch (e) { return null; } };
  const snd = (n, x) => { try { o.sfx && o.sfx(n, x); } catch (e) { /* */ } };
  const less = () => { try { return !!(o.less && o.less()); } catch (e) { return false; } };
  let lead = null, G = null, built = null, layer = null, why = null, raf = 0, t = 0, list = [], lastKey = '', mats = null;
  const objs = new Map();   // id → { g, cloth, base, seal, ring, tex, state }

  const css = n150css;
  function M(T) {
    if (mats) return mats;
    const std = (c, x = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...x });
    mats = { pole: std('#6B4A2A'), cap: std('#D9B25A', { metalness: 0.4, roughness: 0.4 }), stone: std('#CFC3A6', { flatShading: true }), gold: std('#FFD24A', { metalness: 0.55, roughness: 0.35, emissive: '#7A5200', emissiveIntensity: 0.35 }),
      ring: new T.MeshBasicMaterial({ color: '#7DFF8A', transparent: true, opacity: 0.55, depthWrite: false }) };
    return mats;
  }
  /** the cloth's face: the state's colour, its sign big in the middle, a darker hem (a canvas, remade only when the state changes) */
  function face(T, st) {
    const S = STATES[st] || STATES.free, cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const g = cv.getContext('2d');
    g.fillStyle = S.c; g.fillRect(0, 0, 256, 160);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 140, 256, 20); g.fillRect(0, 0, 256, 8);
    g.font = '96px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = S.ink; g.fillText(S.ico, 128, 76);
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; return tx;
  }
  function build(X0) {
    const T = X0.THREE; G = new T.Group(); G.name = 'n150-flags';
    try { X0.props.root.add(G); } catch (e) { X0.scene.add(G); }
    built = X0;
  }
  function makeFlag(T, f) {
    const g = new T.Group(); g.name = 'n150-flag:' + f.id; const Mt = M(T);
    const y = (() => { try { return shownGround(built, f.x, f.z); } catch (e) { return 0; } })();
    g.position.set(f.x, y, f.z);
    const base = new T.Mesh(new T.CylinderGeometry(1.1, 1.4, 0.8, 8), Mt.stone); base.position.y = 0.4; base.castShadow = base.receiveShadow = true; g.add(base);
    const pole = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, POLE, 8), Mt.pole); pole.position.y = POLE / 2; pole.castShadow = true; g.add(pole);
    const cap = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), Mt.cap); cap.position.y = POLE + 0.2; g.add(cap);
    const geo = new T.PlaneGeometry(CW, CH, SEG[0], SEG[1]); geo.translate(CW / 2, 0, 0);
    const mat = new T.MeshStandardMaterial({ map: face(T, f.state), side: T.DoubleSide, roughness: 0.9 });
    const cloth = new T.Mesh(geo, mat); cloth.position.set(0.12, POLE - CH / 2 - 0.2, 0); cloth.castShadow = true; g.add(cloth);
    cloth.userData.x0 = Float32Array.from(geo.attributes.position.array);
    const ring = new T.Mesh(new T.RingGeometry(1.7, 2.3, 28), Mt.ring); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; ring.visible = false; g.add(ring);
    // the seal (a done site): a gold medallion on the stone, standing, turning slowly
    const seal = new T.Group(); seal.visible = false;
    const disc = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 0.35, 28), Mt.gold); disc.rotation.x = Math.PI / 2; disc.position.y = 2.6; seal.add(disc);
    const sv = document.createElement('canvas'); sv.width = sv.height = 128; const sg = sv.getContext('2d'); sg.fillStyle = '#FFD24A'; sg.fillRect(0, 0, 128, 128); sg.strokeStyle = '#8A5A00'; sg.lineWidth = 9; sg.beginPath(); sg.arc(64, 64, 52, 0, Math.PI * 2); sg.stroke(); sg.font = '900 80px system-ui'; sg.fillStyle = '#6A4400'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillText('✓', 64, 70);
    const fm = new T.MeshStandardMaterial({ map: new T.CanvasTexture(sv), metalness: 0.4, roughness: 0.4 });
    for (const s of [1, -1]) { const p = new T.Mesh(new T.CircleGeometry(1.45, 28), fm); p.position.set(0, 2.6, s * 0.19); if (s < 0) p.rotation.y = Math.PI; seal.add(p); }
    const st2 = new T.Mesh(new T.BoxGeometry(0.5, 1.6, 0.5), Mt.stone); st2.position.y = 1.2; seal.add(st2);
    g.add(seal);
    G.add(g);
    const O = { g, cloth, base, pole, cap, seal, ring, state: f.state, ph: (f.x * 0.13 + f.z * 0.07) % 6.28 };
    objs.set(f.id, O); setState(T, O, f.state);
    return O;
  }
  function setState(T, O, st) {
    O.state = st;
    const sealed = st === 'seal';
    O.seal.visible = sealed; O.cloth.visible = O.pole.visible = O.cap.visible = !sealed;
    if (!sealed) { const m = O.cloth.material; if (m.map) m.map.dispose(); m.map = face(T, st); m.emissive = new T.Color((STATES[st] || STATES.free).c); m.emissiveMap = m.map; m.emissiveIntensity = 0.45; m.needsUpdate = true; }   // (the state's colour reads from afar, in shade too)
    O.ring.visible = st === 'ready';
  }

  /** each frame (rAF): the cloth waves; ready flutters harder; the seal turns; the chips follow their flags */
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const X0 = X(); if (!X0 || !X0.THREE || !X0.camera) return;
    const dt = Math.min(0.05, (ts - (frame.t0 || ts)) / 1000); frame.t0 = ts; t += dt;
    if (!G || !G.parent || built !== X0) { if (G && G.parent) G.parent.remove(G); objs.clear(); build(X0); lastKey = ''; }
    // the flags' states: read every ~0.4 s
    frame.k = (frame.k || 0) - dt;
    if (frame.k <= 0) { frame.k = 0.4; refresh(X0); }
    const T = X0.THREE, ph = (() => { try { return o.phase ? o.phase() : 'walk'; } catch (e) { return 'walk'; } })();
    const act = (() => { try { return o.act ? o.act() : null; } catch (e) { return null; } })();
    for (const f of list) {
      const O = objs.get(f.id); if (!O) continue;
      O.g.visible = f.show && !(act && act.station === f.id && ph !== 'walk');
      if (!O.g.visible) continue;
      if (O.seal.visible) { O.seal.rotation.y += dt * 0.6; continue; }
      const a = O.cloth.geometry.attributes.position, x0 = O.cloth.userData.x0, amp = less() ? 0.12 : f.state === 'ready' ? 0.55 : 0.3, sp = f.state === 'ready' ? 5.5 : 3.2;
      for (let i = 0; i < a.count; i++) { const x = x0[i * 3]; a.array[i * 3 + 2] = Math.sin(t * sp + O.ph - x * 1.3) * amp * (x / CW); }
      a.needsUpdate = true;
      if (O.ring.visible) { const k = 0.35 + 0.25 * Math.sin(t * 4); O.ring.material.opacity = k; O.ring.scale.setScalar(1 + 0.08 * Math.sin(t * 4)); }
    }
    // ── round 1 (both tools' "one thing": the domino of the hill) ── back from a minigame, every site that my work woke (became ready or
    // was sealed) answers in turn: its flag jumps, and a line pops at the top — "✋ המילוי · דרום: אפשר לעבוד!". No camera cut, no card.
    if (ph !== 'walk') { if (!snap) snap = new Map(list.map((f) => [f.id, f.state])); domAt = 0; }
    else if (snap && !(o.hidden && o.hidden())) { if (!domAt) domAt = t + 0.7; else if (t >= domAt) { const sn = snap; snap = null; domAt = 0; domino(sn); } }
    for (const O of objs.values()) if (O.pop > 0) { O.pop = Math.max(0, O.pop - dt * 1.4); const k = 1 + 0.45 * Math.sin(O.pop * Math.PI * 3) * O.pop; O.g.scale.setScalar(k); if (!O.pop) O.g.scale.setScalar(1); }
    chips(X0, ph);
  }
  let snap = null, domAt = 0, dom = null; const told = new Map();
  function domino(sn) {
    const now = performance.now();   // (a site is told once: the same news within 8 s is not repeated)
    const woke = list.filter((f) => sn.has(f.id) && sn.get(f.id) !== f.state && (f.state === 'ready' || f.state === 'seal') && !(told.get(f.id + f.state) > now - 8000));
    for (const f of woke) told.set(f.id + f.state, now);
    // (round 2: never a long show — three lines at most; the rest of one kind fold into one line)
    if (woke.length > 3) { const rest = woke.splice(2); const sd = rest.filter((f) => f.state === 'seal').length; woke.push({ id: rest[0].id, state: sd ? 'seal' : 'ready', name: `ועוד ${rest.length} אתרים`, many: 1 }); }
    if (!woke.length) return;
    css(); if (!dom || !dom.parentNode) { dom = document.createElement('div'); dom.className = 'n150-dom'; document.body.appendChild(dom); }
    woke.forEach((f, i) => setTimeout(() => {
      const S = STATES[f.state] || STATES.free, O = f.many ? null : objs.get(f.id); if (O) O.pop = 1;
      const d = document.createElement('div'); d.style.background = S.c; d.style.color = S.ink;
      d.innerHTML = `<i>${S.ico}</i>${esc(f.name)}${f.many ? '' : `: ${f.state === 'seal' ? 'הושלם!' : 'אפשר לעבוד!'}`}`;
      dom.appendChild(d); setTimeout(() => d.remove(), 3300);
      snd(f.state === 'seal' ? 'seal' : 'starPop', { level: 2 });
    }, i * 650));
  }
  function refresh(X0) {
    try { list = o.flags ? o.flags() || [] : []; } catch (e) { list = []; }
    const T = X0.THREE;
    for (const f of list) { const O = objs.get(f.id) || makeFlag(T, f); if (O.state !== f.state) setState(T, O, f.state); }
    if (why && why._id) { const f = list.find((q) => q.id === why._id); if (f) fillWhy(f); }
  }
  /** the chips over the flags near the camera, on the screen (at most 6, nearest first; none while a minigame or the home is up) */
  const v = { x: 0, y: 0, z: 0 };
  function chips(X0, ph) {
    const on = ph === 'walk' && !(o.hidden && o.hidden());
    if (!layer) { css(); layer = document.createElement('div'); layer.className = 'n150-chips'; document.body.appendChild(layer); layer.addEventListener('click', (e) => { const c = e.target.closest('[data-f]'); if (!c) return; e.stopPropagation(); snd('tap', { level: 2 }); openWhy(c.dataset.f); }); }
    layer.style.display = on ? '' : 'none';
    if (!on) return;
    const cam = X0.camera, T = X0.THREE, P = frame.P || (frame.P = new T.Vector3()), cp = cam.position, W = innerWidth, H = innerHeight;
    const ov = (() => { try { return !!(X0.lookNow && X0.lookNow().ov); } catch (e) { return false; } })();   // (the zoomed-out view: the hill as a map)
    const far = ov ? 1400 : 170, edgeFar = 110;
    const vis = [];
    for (const f of list) {
      const O = objs.get(f.id); if (!O || !O.g.visible) continue;
      const top = O.seal.visible ? 4.6 : POLE - 0.4;   // (the cloth's top: under a close follow camera the pole's head is often above the frame)
      P.set(f.x, O.g.position.y + top, f.z); const d = P.distanceTo(cp); if (d > far) continue;
      P.project(cam);
      const inside = P.z < 1 && P.x >= -1.02 && P.x <= 1.02 && P.y >= -1.02 && P.y <= 1.4;
      // (round 1: on the frame only the flags that want him get a chip — ready, lacking, his own; the quiet ones only on the map)
      if (inside) { if (ov || f.state === 'ready' || f.state === 'lack' || f.state === 'me') vis.push({ f, d, sx: (P.x * 0.5 + 0.5) * W, sy: (-P.y * 0.5 + 0.5) * H, edge: 0 }); continue; }
      // (off the frame but near, and it wants him — ready or lacking: its chip waits at the frame's edge, pointing the way, so a lack is
      //  seen within 5 s (§3.12); the free and the sealed stay quiet)
      if (ov || d > edgeFar || !(f.state === 'ready' || f.state === 'lack')) continue;
      let x = P.x, y = P.y; if (P.z > 1) { x = -x; y = -Math.abs(y) - 1; }
      const k = Math.max(Math.abs(x) / 0.86, Math.abs(y) / 0.78, 1); x /= k; y /= k;
      vis.push({ f, d: d + 1000, sx: (x * 0.5 + 0.5) * W, sy: (-y * 0.5 + 0.5) * H, edge: P.x < 0 || (P.z > 1 && P.x > 0) ? -1 : 1 });
    }
    vis.sort((a, b) => a.d - b.d);
    // (round 1: ONE edge chip — the most important next site: a ready one before a lacking one, the nearer first)
    { let best = null; for (const q of vis) if (q.edge && (!best || (q.f.state === 'ready') > (best.f.state === 'ready'))) best = q; for (let i = vis.length - 1; i >= 0; i--) if (vis[i].edge && vis[i] !== best) vis.splice(i, 1); }
    { let on = 0; for (let i = 0; i < vis.length; i++) if (!vis[i].edge && ++on > (ov ? 10 : 3)) vis.splice(i--, 1); }
    // (round 2: one leads — the nearest ready one, else the nearest lacking one; it stands bigger, the others a step back)
    lead = ov ? null : (vis.find((q) => !q.edge && q.f.state === 'ready') || vis.find((q) => !q.edge && q.f.state === 'lack') || null);
    const key = vis.map((q) => q.f.id + q.f.state + q.edge + (q === lead ? 'L' : '')).join('|');
    if (key !== lastKey) {
      lastKey = key;
      layer.innerHTML = vis.map((q) => { const S = STATES[q.f.state] || STATES.free; const arrow = q.edge ? `<b class="ar">${q.edge < 0 ? '◀' : '▶'}</b>` : ''; return `<button class="n150-chip ${q.f.state}${q.edge ? ' edge' : ''}${q === lead ? ' lead' : ''}" data-f="${esc(q.f.id)}" style="background:${S.c};color:${S.ink}" aria-label="${esc(q.f.name)}: ${esc(S.n)}">${q.edge > 0 ? '' : arrow}<i>${S.ico}</i><span>${esc(q.f.name)}</span>${q.edge && q.f.fix && SHORT[q.f.fix.k] ? `<span class="act">${esc(SHORT[q.f.fix.k])}</span>` : `<small>· ${esc(S.n)}</small>`}${q.edge > 0 ? arrow : ''}</button>`; }).join('');
    }
    const els = layer.children;
    // (on the frame: over its flag; at the edge: hugging the side it points to, in the middle band — clear of the top bar, the stick and
    //  the bottom buttons; edge chips one under another)
    let eL = 0, eR = 0;
    for (let i = 0; i < vis.length && i < els.length; i++) {
      const q = vis[i], e = els[i];
      if (!q.edge) { e.style.left = `${Math.round(Math.max(90, Math.min(W - 90, q.sx)))}px`; e.style.right = ''; e.style.top = `${Math.round(Math.max(48, Math.min(H - 40, q.sy)))}px`; }
      else { const n = q.edge < 0 ? eL++ : eR++, lo = 104, hi = H - 180; let y = Math.round(Math.max(lo, Math.min(hi, q.sy)) + n * 40); if (y > hi) y = Math.max(lo, hi - n * 40); e.style.top = `${y}px`; if (q.edge < 0) { e.style.left = '8px'; e.style.right = ''; } else { e.style.right = '8px'; e.style.left = ''; } }
      e.style.opacity = q.edge ? 0.94 : ov || q === lead ? 1 : 0.78;
      // (an on-frame chip never sits on the edge chip's strip: it keeps clear of the sides by the edge chip's width)
      if (!q.edge && (eL || eR || vis.some((z) => z.edge))) { const x = parseFloat(e.style.left), m = 150; if (x < m) e.style.left = `${m}px`; if (x > W - m) e.style.left = `${W - m}px`; }
    }
  }
  /* ───────── "למה זה תקוע?" ───────── */
  function openWhy(id) {
    const f = list.find((q) => q.id === id); if (!f) return;
    closeWhy(true); css();
    why = document.createElement('div'); why.className = 'n150-why'; why._id = id; document.body.appendChild(why);
    why.addEventListener('click', (e) => {
      if (e.target === why) { closeWhy(); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; e.stopPropagation();
      snd('tap', { level: 2 });
      if (b.dataset.a === 'x') closeWhy();
      if (b.dataset.a === 'go') { const g = list.find((q) => q.id === why._id); closeWhy(true); if (g && g.fix) { try { o.go && o.go(g.fix, g); } catch (er) { console.warn('[n150] go', er && er.message); } } }
    });
    fillWhy(f);
    snd('swoosh', { level: 1 });
  }
  function fillWhy(f) {
    if (!why) return;
    const key = JSON.stringify([f.state, f.label, f.conds, f.fix, (() => { try { return o.qty ? o.qty(f.id) : null; } catch (e) { return null; } })()]); if (why._key === key) return; why._key = key;   // (re-drawn only when it changed: the pop plays once)
    const S = STATES[f.state] || STATES.free, q = f.state === 'seal' ? 'האתר הושלם' : f.stuck ? 'למה זה תקוע?' : f.state === 'ready' ? 'מוכן לעבודה' : 'מה קורה כאן?';
    const goTxt = f.fix ? (f.state === 'ready' ? `רד לעבודה: ${f.title}` : VERB[f.fix.k] || `רד לעבודה: ${f.fix.n}`) : '';
    // (round 1: the FIRST blocker of the chain stands out, with who frees it; the later ones wait — one problem at a time)
    const first = f.conds.find((c) => !c.ok && !c.info), more = f.conds.filter((c) => !c.ok && !c.info).length - 1;
    const rows = f.conds.filter((c) => c.ok || c.info || c === first);
    why.innerHTML = `<div><h3>${esc(f.name)} <span class="n150-st" style="background:${S.c};color:${S.ink}">${S.ico} ${esc(S.n)}</span></h3>
      <div class="lbl">${esc(q)}${f.label ? ` · ${esc(f.label)}` : ''}</div>
      ${(() => { let r = null; try { r = o.qty ? o.qty(f.id) : null; } catch (e) { /* */ } if (!r || !r.need) return ''; const pct = Math.round(Math.min(1, r.built / r.need) * 100); return `<div class="n150-q"><span class="pb"><i style="width:${pct}%"></i></span><span>נבנו ${r.built} מתוך ${r.need}${r.lack ? ` · חסרים ${r.lack}` : ''}${r.way ? ` · ${r.way} בדרך` : ''}</span></div>`; })()}
      <ul>${rows.map((c) => `<li class="${c.info ? 'info' : c.ok ? 'ok' : 'no first'}"><b>${c.info ? 'i' : c.ok ? '✓' : '✗'}</b><span>${esc(c.txt)}</span>${!c.ok && c.fixN ? `<small>מי משחרר? ${esc(c.fixN)}</small>` : ''}</li>`).join('')}</ul>${more > 0 ? `<div class="more">ואחרי זה עוד ${more === 1 ? 'דבר אחד' : more + ' דברים'}</div>` : ''}
      <div class="row">${goTxt ? `<button class="y" data-a="go">${esc(goTxt)}</button>` : ''}<button class="w" data-a="x">${goTxt ? 'לא עכשיו' : 'סגור'}</button></div></div>`;
  }
  function closeWhy(quick) { if (!why) return; const w = why; why = null; if (quick) { w.remove(); return; } w.style.transition = 'opacity .15s'; w.style.opacity = '0'; setTimeout(() => w.remove(), 160); }

  function start() { if (!raf) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (layer) layer.style.display = 'none'; }
  return { start, stop, openWhy, closeWhy, domino, get list() { return list; }, objs, get group() { return G; } };
}
