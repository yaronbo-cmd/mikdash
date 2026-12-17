/* ── s173 (build 173, part 7) ── midrash/games/aron.js — "היכן הארון?" in בית המדרש (docs/specs/sod-haaron-he.md v1.3.1 §12, §14).
 * Opens when part 3 of the secret is solved (sod.bowed), with no tie to the western passage. A matching board: three traditions of the
 * Gemara (Yoma 53b–54a), three source cards; the child drags each tradition onto the source it leans on (a tap on a tradition and a tap
 * on a source does the same, for one thumb). Right = an animation, the card joins its source, and the next model opens on the shelf;
 * wrong = the card goes back, no penalty, no "who is right": the three are of equal weight and the board never says otherwise.
 * The shelf: the four hidden things (Yoma 52b; Horayot 12a), opened in the baraita's fixed order by the NUMBER of matches (never by which
 * tradition): the manna jar at the 1st, the anointing oil at the 2nd, Aaron's staff at the 3rd and the Philistines' chest right after it.
 * Each can be turned and zoomed. Label "בית ראשון · תצוגה לימודית · נגנזו עם הארון בימי יאשיהו". The models are GREY placeholders: a
 * paid model needs ירון's approved spec first (the Meshy rule), flagged on the shelf.
 * Points (§14.3): 20 for each match, once: the flag st.match[i] is lit with the payment (o.pay); a replay pays nothing.
 *   run(root, { st, save, pay, sfx, haptic, purseBar, proto }) → Promise<{ matched, newly }>   (resolves when the child leaves)
 * sfx names: tick · ok · no · open · all.   Texts checked on the Hebrew of Yoma (Sefaria export, 17.12.2026).
 * ──────────────────────────────────────────────────────────────────────────── */
import * as THREE from 'three';
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, shuffle } from './common.js';

/** the three pairs (spec §12, checked on the text of Yoma 53b–54a) */
export const TRAD = [
  { id: 0, he: 'ארון גלה לבבל', who: 'רבי אליעזר (יומא נג, ב)', src: 'ויביאהו בבלה עם כלי חמדת', ref: 'דברי הימים ב לו, י' },
  { id: 1, he: 'ארון במקומו נגנז', who: 'רבי יהודה בן לקיש (יומא נג, ב)', src: 'ויראו ראשי הבדים... ויהיו שם עד היום הזה', ref: 'מלכים א ח, ח' },
  { id: 2, he: 'ארון בלשכת דיר העצים היה גנוז', who: 'וחכמים אומרים (ברייתא, יומא נד, א)', src: 'מעשה בכהן אחד שהיה מתעסק, וראה הרצפה שהיא משונה מחברותיה', ref: 'משנה שקלים ו, ב, שהגמרא מביאה כסיוע' },
];
/** the four hidden things, in the baraita's order (Yoma 52b) */
export const GNUZIM = [
  { id: 'mann', short: 'צנצנת המן', he: 'צנצנת המן', ref: 'שמות טז, לג: "קח צנצנת אחת ותן שמה מלא העמר מן"', at: 1 },
  { id: 'shemen', short: 'שמן המשחה', he: 'צלוחית שמן המשחה', ref: 'שמות ל, לא: "שמן משחת קדש יהיה זה לי לדרתיכם"', at: 2 },
  { id: 'makel', short: 'מקל אהרן', he: 'מקלו של אהרן, שקדיה ופרחיה', ref: 'במדבר יז, כג: "ויצא פרח ויצץ ציץ ויגמל שקדים"', at: 3 },
  { id: 'argaz', short: 'ארגז פלשתים', he: 'הארגז ששיגרו פלשתים', ref: 'שמואל א ו, ח: "וכלי הזהב... תשימו בארגז מצדו"', at: 3 },
];
export const SHELF_LABEL = 'בית ראשון · תצוגה לימודית · נגנזו עם הארון בימי יאשיהו';
export const RAMBAM_NOTE = 'הרמב"ם (בית הבחירה ד, א) מונה שלושה שנגנזו עם הארון: מטה אהרן, הצנצנת ושמן המשחה. הארגז ששיגרו פלשתים נוסף בברייתא שבגמרא (יומא נב, ב).';
/** study items (the proof card when the board is full): every line is a source, none decides */
export const STUDY = [
  { title: 'שלוש מסורות', text: 'הגמרא מביאה שלוש מסורות. המשחק מציג אותן בלי להכריע ביניהן.', source: 'יומא נג, ב עד נד, א' },
  { title: 'גם רבי שמעון בן יוחאי: לבבל', text: 'רבי שמעון בן יוחאי אומר: ארון גלה לבבל, ולומד זאת מפסוק אחר: "לא יותר דבר אמר ה\'" — אלו עשרת הדברות שבו.', source: 'יומא נג, ב; ישעיהו לט, ו' },
  { title: 'רמב"ם: המקום שהכין שלמה', text: 'שלמה המלך ידע שהבית עתיד להיחרב, ובנה מקום לגנוז בו את הארון, במטמוניות עמוקות ועקלקלות. יאשיהו המלך ציווה לגנוז אותו שם.', source: 'רמב"ם, בית הבחירה ד, א' },
  { title: 'שני כהנים והקרדום', text: 'תנא דבי רבי ישמעאל: שני כהנים בעלי מומין היו מתליעין בעצים, ונשמטה קרדומו של אחד מהם ונפלה שם.', source: 'יומא נד, א' },
  { title: 'ההשתחוויה הארבע עשרה', text: 'של בית רבן גמליאל ושל בית רבי חנניה סגן הכהנים היו משתחווים ארבע עשרה, כנגד דיר העצים: מסורת בידם מאבותיהם.', source: 'משנה שקלים ו, א' },
  { title: 'המשנה בשקלים', text: 'שכן מסורת בידם מאבותיהם, ששם הארון נגנז. ובמשנה שאחריה: מעשה בכהן שראה רצפה משונה מחברותיה.', source: 'משנה שקלים ו, א–ב' },
];
/** the shelf opens by the number of matches, never by which tradition: n matches → how many models are open */
export const openCount = (n) => GNUZIM.filter((g) => g.at <= n).length;
/** a match: right when the source card belongs to the same tradition. Points once per tradition (the flag) */
export function tryMatch(st, ti, si) {
  const right = ti === si;
  if (!right) return { right, pts: 0, first: false };
  st.match = st.match || [false, false, false];
  const first = !st.match[ti]; st.match[ti] = true;
  return { right, pts: first ? 20 : 0, first };
}
export const matchedN = (st) => (st.match || []).filter(Boolean).length;

/* ───────── the grey models (low poly; spec §15.3: a paid model needs an approved spec first) ───────── */
const GREY = () => new THREE.MeshStandardMaterial({ color: '#b9b3a7', roughness: 0.75, metalness: 0.05, flatShading: true });
const lathe = (pts, seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export function makeModel(id) {
  const g = new THREE.Group(), m = GREY();
  if (id === 'mann') {   // a jar with a lid: a plain round jar (no source for its shape: illustration)
    g.add(new THREE.Mesh(lathe([[0, 0], [0.22, 0], [0.3, 0.08], [0.34, 0.3], [0.3, 0.52], [0.2, 0.62], [0.19, 0.7], [0.23, 0.72], [0, 0.72]]), m));
    const lid = new THREE.Mesh(lathe([[0, 0], [0.24, 0], [0.22, 0.05], [0.08, 0.09], [0.06, 0.14], [0, 0.15]], 14), m); lid.position.y = 0.72; g.add(lid);
  } else if (id === 'shemen') {   // a flask (צלוחית): a round body and a long narrow neck
    g.add(new THREE.Mesh(lathe([[0, 0], [0.14, 0], [0.26, 0.1], [0.28, 0.24], [0.2, 0.38], [0.07, 0.46], [0.06, 0.74], [0.09, 0.78], [0, 0.78]]), m));
  } else if (id === 'makel') {   // the staff that blossomed: buds, flowers and almonds (Numbers 17:23)
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.25, 8), m); st.position.y = 0.62; st.rotation.z = 0.04; g.add(st);
    const almond = new THREE.SphereGeometry(0.05, 8, 6), petal = new THREE.SphereGeometry(0.035, 6, 4), bud = new THREE.SphereGeometry(0.03, 6, 4);
    for (let i = 0; i < 9; i++) {
      const y = 0.55 + i * 0.075, a = i * 2.4, r = 0.06, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (i % 3 === 0) { const o = new THREE.Mesh(almond, m); o.scale.set(0.8, 1.5, 0.8); o.position.set(x, y, z); g.add(o); }
      else if (i % 3 === 1) { for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(petal, m); const b = (k / 5) * Math.PI * 2; p.scale.set(1.3, 0.5, 1); p.position.set(x + Math.cos(b) * 0.04, y, z + Math.sin(b) * 0.04); g.add(p); } }
      else { const o = new THREE.Mesh(bud, m); o.position.set(x, y, z); g.add(o); }
    }
  } else if (id === 'argaz') {   // a chest with a lid and two handles (1 Samuel 6:8: the gold things were put in it)
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 0.44), m); b.position.y = 0.18; g.add(b);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 0.48), m); lid.position.y = 0.395; g.add(lid);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), m); h.position.set(s * 0.36, 0.22, 0); h.rotation.y = Math.PI / 2; g.add(h); }
  }
  g.userData.id = id;
  return g;
}

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const st = o.st || { match: [false, false, false] };
  st.match = st.match || [false, false, false];
  const save = o.save || (() => {}), pay = o.pay || (() => {});
  const S = shell(root, { title: 'היכן הארון?', sub: 'יומא נג, ב עד נד, א', purseBar: o.purseBar, sfx: (n) => sfx(n === 'ui' ? 'tick' : n), cls: 'ar' });
  S.q('שלוש מסורות בגמרא על מקום הארון. גררו כל מסורת אל הפסוק או המשנה שהיא נשענת עליהם.<small>אין כאן שאלה מי צודק: הגמרא מביאה שלוש מסורות, והמשחק מציג אותן בלי להכריע.</small>');
  S.main.innerHTML = `<div class="ar-wrap"><div class="ar-col ar-trads"><h5>המסורת</h5></div><div class="ar-col ar-srcs"><h5>המקור</h5></div>
    <div class="ar-shelf"><canvas class="ar-cv"></canvas><div class="ar-slots"></div><div class="ar-lab">${esc(SHELF_LABEL)}</div><div class="ar-note">דגמים אפורים זמניים · נגיעה בדגם: לסובב ולהגדיל</div></div></div>`;
  const $ = (s) => S.main.querySelector(s);
  const HINT = 'גררו מסורת אל מקור, או געו במסורת ואז במקור';
  const tradsEl = $('.ar-trads'), srcsEl = $('.ar-srcs'), cv = $('.ar-cv'), slotsEl = $('.ar-slots');
  let newly = 0, sel = null, busy = false, done = false;

  // the cards: traditions in a shuffled order, sources in another (never side by side with their pair)
  const tOrder = shuffle([0, 1, 2]); let sOrder = shuffle([0, 1, 2]);
  for (let k = 0; k < 9 && sOrder.some((s, i) => s === tOrder[i]); k++) sOrder = shuffle([0, 1, 2]);
  const tCard = {}, sCard = {};
  for (const i of tOrder) {
    const T = TRAD[i], c = el('div', 'ar-t', `<b>${esc(T.he)}</b><small>${esc(T.who)}</small>`, { 'data-t': i, role: 'button', tabindex: 0 });
    tCard[i] = c; tradsEl.appendChild(c);
  }
  for (const i of sOrder) {
    const T = TRAD[i], c = el('div', 'ar-s', `<span>״${esc(T.src)}״</span><small>${esc(T.ref)}</small><div class="ar-join"></div>`, { 'data-s': i, role: 'button', tabindex: 0 });
    sCard[i] = c; srcsEl.appendChild(c);
  }
  const joinShow = (i) => { const s = sCard[i]; s.classList.add('ok'); s.querySelector('.ar-join').innerHTML = `<b>${esc(TRAD[i].he)}</b><small>${esc(TRAD[i].who)}</small>`; tCard[i].classList.add('gone'); };
  for (let i = 0; i < 3; i++) if (st.match[i]) joinShow(i);
  S.msg(HINT, 'info');

  /* ───── the shelf: one small 3D scene, four slots; a closed slot is a dark shadow of its model ───── */
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#fff6e6', '#6a5a44', 1.5));
  const key = new THREE.DirectionalLight('#fff0d8', 1.8); key.position.set(1.5, 3, 3); scene.add(key);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50); camera.position.set(0, 0.95, 3.7); camera.lookAt(0, 0.28, 0);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 0.7), new THREE.MeshStandardMaterial({ color: '#8a7b66', roughness: 0.9, flatShading: true })); plank.position.y = -0.04; scene.add(plank);
  const shadowM = new THREE.MeshBasicMaterial({ color: '#3a2f22', transparent: true, opacity: 0.35 });
  const SX = [1.08, 0.36, -0.36, -1.08];   // (right to left: the baraita's first on the reader's right)
  const slots = GNUZIM.map((G, k) => {
    const real = makeModel(G.id), ghost = makeModel(G.id);
    ghost.traverse((m) => { if (m.isMesh) m.material = shadowM; });
    const fit = G.id === 'makel' ? 0.66 : G.id === 'argaz' ? 0.85 : 0.95;
    for (const x of [real, ghost]) { x.position.set(SX[k], 0, 0); x.scale.setScalar(fit); scene.add(x); }
    const glow = new THREE.PointLight('#ffd45a', 0, 2.2); glow.position.set(SX[k], 0.6, 0.6); scene.add(glow);
    return { G, real, ghost, glow, open: false, t: 0, fit };
  });
  const labs = GNUZIM.map((G, k) => { const b = el('button', 'ar-slot', '', { type: 'button', 'data-k': k }); b.addEventListener('click', () => { const s = slots[k]; if (s.open) { sfx('tick'); viewer(k); } }); slotsEl.appendChild(b); return b; });
  function setSlots(anim) {
    const n = openCount(matchedN(st));
    slots.forEach((s, k) => {
      const want = k < n;
      if (want && !s.open) { s.open = true; s.t = anim ? 0 : 1; if (anim) { setTimeout(() => sfx('open'), 0); } }
      s.real.visible = s.open; s.ghost.visible = !s.open;
      labs[k].innerHTML = s.open ? `<b>${esc(s.G.short)}</b>` : `<b>?</b><small>התאמה ${s.G.at}</small>`;
      labs[k].classList.toggle('on', s.open);
    });
  }
  setSlots(false);
  const view = $('.ar-shelf');
  const resize = () => { const r = cv.getBoundingClientRect(); renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false); camera.aspect = Math.max(1, r.width) / Math.max(1, r.height); camera.fov = camera.aspect < 1.25 ? 40 : 32; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(view); resize();
  let alive = true, raf = 0, last = performance.now();
  const frame = (now) => {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const s of slots) {
      if (s.open && s.t < 1) { s.t = Math.min(1, s.t + dt / 1.1); const e = 1 - Math.pow(1 - s.t, 3); s.real.scale.setScalar(s.fit * (0.2 + 0.8 * e)); s.real.position.y = 0.5 * (1 - e); s.glow.intensity = 3 * Math.sin(Math.PI * s.t); }
      if (s.open) s.real.rotation.y += dt * 0.5;
    }
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  /* ───── the viewer: one model, drag to turn, pinch or wheel to zoom ───── */
  function viewer(k) {
    const G = GNUZIM[k];
    const w = el('div', 'ar-view');
    w.innerHTML = `<div class="ar-vcard"><canvas class="ar-vcv"></canvas><div class="ar-vtx"><h3>${esc(G.he)}</h3><p>${esc(G.ref)}</p><p class="ar-vlab">${esc(SHELF_LABEL)}</p><p class="ar-vnote">${esc(RAMBAM_NOTE)}</p><p class="ar-vgrey">דגם אפור זמני: דגם אמיתי רק אחרי מפרט מאושר.</p><small>גרירה: לסובב · צביטה או גלגלת: להגדיל</small></div></div>`;
    S.scr.appendChild(w);
    const vc = w.querySelector('.ar-vcv');
    const r2 = new THREE.WebGLRenderer({ canvas: vc, antialias: true, alpha: true }); r2.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1)); r2.outputColorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#fff6e6', '#6a5a44', 1.5)); const kl = new THREE.DirectionalLight('#fff0d8', 2); kl.position.set(2, 3, 3); sc.add(kl);
    const md = makeModel(G.id), pivot = new THREE.Group(); sc.add(pivot); pivot.add(md);
    const bb = new THREE.Box3().setFromObject(md), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()); md.position.sub(c);
    const cam = new THREE.PerspectiveCamera(32, 1, 0.05, 50), base = Math.max(sz.x, sz.y, sz.z) * 2.3;
    let yaw = 0.5, pitch = 0.25, zoom = 1, on = true, rq = 0;
    const fit2 = () => { const r = vc.getBoundingClientRect(); r2.setSize(Math.max(1, r.width), Math.max(1, r.height), false); cam.aspect = Math.max(1, r.width) / Math.max(1, r.height); cam.updateProjectionMatrix(); };
    fit2();
    const draw = () => { if (!on) return; rq = requestAnimationFrame(draw); pivot.rotation.set(pitch, yaw, 0); cam.position.set(0, 0, base / zoom); cam.lookAt(0, 0, 0); r2.render(sc, cam); };
    draw();
    const pts = new Map(); let pinch0 = 0, z0 = 1;
    vc.addEventListener('pointerdown', (e) => { vc.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); z0 = zoom; } });
    vc.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return;
      if (pts.size === 1) { yaw += (e.clientX - p.x) * 0.012; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - p.y) * 0.008)); }
      p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; zoom = Math.max(0.6, Math.min(2.4, z0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch0)); }
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; };
    vc.addEventListener('pointerup', up); vc.addEventListener('pointercancel', up);
    vc.addEventListener('wheel', (e) => { e.preventDefault(); zoom = Math.max(0.6, Math.min(2.4, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); }, { passive: false });
    const close = () => { on = false; cancelAnimationFrame(rq); try { r2.dispose(); r2.forceContextLoss(); } catch (er) { /* */ } w.remove(); };
    w.querySelector('.ar-vcard').appendChild(btn('mg-x ar-vx', '✕', close, { label: 'סגירה', sfx: () => sfx('tick') }));
    w.addEventListener('click', (e) => { if (e.target === w) close(); });
    viewerApi = { close, get zoom() { return zoom; }, get yaw() { return yaw; } };
  }
  let viewerApi = null;

  /* ───── the drag (and the tap-tap way) ───── */
  let drag = null;
  const srcAt = (x, y) => { const e = document.elementFromPoint(x, y); const s = e && e.closest && e.closest('.ar-s'); return s && !s.classList.contains('ok') ? +s.dataset.s : null; };
  const hot = (i) => { for (const k in sCard) sCard[k].classList.toggle('hot', +k === i); };
  function select(i) { sel = i; for (const k in tCard) tCard[k].classList.toggle('sel', +k === i); if (i != null) S.msg('עכשיו גררו, או געו במקור שמתאים לה', 'info'); }
  tradsEl.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.ar-t'); if (!c || busy || c.classList.contains('gone')) return;
    e.preventDefault();
    const i = +c.dataset.t, r = c.getBoundingClientRect();
    drag = { i, c, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, ghost: null, moved: false };
    try { c.setPointerCapture(e.pointerId); } catch (er) { /* */ }
  });
  addEventListener('pointermove', onMv); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  function onMv(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 10) return;
    if (!drag.moved) {
      drag.moved = true; select(drag.i);
      const g = drag.c.cloneNode(true); g.classList.add('ar-ghost'); g.classList.remove('sel'); const r = drag.c.getBoundingClientRect(); g.style.width = r.width + 'px'; S.scr.appendChild(g); drag.ghost = g; drag.c.classList.add('lift');
    }
    const sr = S.scr.getBoundingClientRect();
    drag.ghost.style.left = (e.clientX - drag.dx - sr.left) + 'px'; drag.ghost.style.top = (e.clientY - drag.dy - sr.top) + 'px';
    hot(srcAt(e.clientX, e.clientY));
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; hot(null);
    if (!d.moved) { select(sel === d.i ? null : d.i); if (sel == null) S.msg(HINT, 'info'); sfx('tick'); return; }
    const s = srcAt(e.clientX, e.clientY);
    if (s == null) { back(d); select(null); S.msg(HINT, 'info'); return; }
    attempt(d.i, s, d);
  }
  srcsEl.addEventListener('click', (e) => { const c = e.target.closest('.ar-s'); if (!c || c.classList.contains('ok') || busy || sel == null) return; attempt(sel, +c.dataset.s, null); });
  function back(d) { if (d && d.ghost) { const r = d.c.getBoundingClientRect(), sr = S.scr.getBoundingClientRect(); d.ghost.style.transition = 'left .25s, top .25s'; d.ghost.style.left = (r.left - sr.left) + 'px'; d.ghost.style.top = (r.top - sr.top) + 'px'; setTimeout(() => { d.ghost.remove(); d.c.classList.remove('lift'); }, 260); } }

  async function attempt(ti, si, d) {
    if (busy) return;
    const r = tryMatch(st, ti, si);
    if (!r.right) {
      back(d); select(null);
      tCard[ti].classList.remove('no'); void tCard[ti].offsetWidth; tCard[ti].classList.add('no'); sCard[si].classList.remove('no'); void sCard[si].offsetWidth; sCard[si].classList.add('no');
      sfx('no'); haptic(30);
      S.msg('המקור הזה שייך למסורת אחרת. נסו מקור אחר, בלי עונש.', 'info');
      return;
    }
    busy = true;
    if (d && d.ghost) { const tr = sCard[si].getBoundingClientRect(), sr = S.scr.getBoundingClientRect(); d.ghost.style.transition = 'left .3s, top .3s, transform .3s, opacity .3s'; d.ghost.style.left = (tr.left - sr.left) + 'px'; d.ghost.style.top = (tr.top - sr.top) + 'px'; d.ghost.style.transform = 'scale(.9)'; setTimeout(() => { d.ghost.style.opacity = '0'; }, 280); setTimeout(() => d.ghost.remove(), 600); }
    select(null);
    await sleep(300);
    joinShow(si); sfx('ok'); haptic([20, 40, 30]);
    S.burst(sCard[si], { n: 30 });
    if (r.first) { newly++; save(); try { pay(r.pts, 'sod:match'); } catch (er) { /* */ } plus(sCard[si], r.pts); }
    const n = matchedN(st);
    S.msg(`נכון: ${esc(TRAD[si].who)}: "${esc(TRAD[si].he)}", ונשען על ${esc(TRAD[si].ref)}.`, 'ok');
    await sleep(500);
    setSlots(true);
    if (n === 3) {
      await sleep(1200);   // the chest opens right after the staff (§12: "מיד אחריה")
      done = true; sfx('all');
      S.msg('שלוש המסורות במקומן, וארבעת הגנוזים על המדף. הגמרא לא מכריעה, וגם המשחק לא.', 'ok');
      showStudy();
    }
    busy = false;
  }
  function plus(target, n) {
    if (!n) return;
    const p = el('div', 'ar-plus', `+${n}`), r = target.getBoundingClientRect(), sr = S.scr.getBoundingClientRect();
    p.style.left = (r.left - sr.left + r.width / 2) + 'px'; p.style.top = (r.top - sr.top) + 'px'; S.scr.appendChild(p); setTimeout(() => p.remove(), 1300);
  }
  function showStudy() {
    if (S.main.querySelector('.ar-study')) return;
    const b = btn('ar-study', 'פריטי לימוד', () => {
      const w = el('div', 'mg-proof');
      w.innerHTML = `<div class="mg-pcard"><h3>היכן הארון? פריטי לימוד</h3><ul>${STUDY.map((r) => `<li class="k"><b>${esc(r.title)}</b><span>${esc(r.text)}</span><small>${esc(r.source)}</small></li>`).join('')}</ul></div>`;
      w.querySelector('.mg-pcard').appendChild(btn('mg-pgo', 'סגירה', () => w.remove(), { sfx: () => sfx('tick') }));
      S.scr.appendChild(w);
    }, { sfx: () => sfx('tick'), id: 'ar-study' });
    tradsEl.appendChild(b);
  }
  if (matchedN(st) === 3) { done = true; showStudy(); S.msg('כל שלוש המסורות כבר במקומן. אפשר לעיין בדגמים ובפריטי הלימוד.', 'info'); }

  // the robot's hands (tools/s173): match(i) = drag-free tap-tap of tradition i onto source j
  const api = { st, get newly() { return newly; }, get done() { return done; }, get view() { return viewerApi; }, openViewer: (k) => viewer(k), select, attempt: (t, s) => attempt(t, s, null), slots: () => slots.map((s) => s.open), cards: { tCard, sCard } };
  globalThis.__ARON = api;
  return S.left.then(() => {
    alive = false; cancelAnimationFrame(raf); ro.disconnect();
    removeEventListener('pointermove', onMv); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
    try { viewerApi && viewerApi.close(); } catch (er) { /* */ }
    try { renderer.dispose(); renderer.forceContextLoss(); } catch (er) { /* */ }
    S.destroy();
    return { matched: matchedN(st), newly };
  });
}

export const ARON_CSS = `
.mg-scr.ar .mg-q{font-size:15px;padding:5px 12px;margin-top:6px}.mg-scr.ar .mg-q small{font-size:11.5px}.mg-scr.ar .mg-main{padding:4px 0}.mg-scr.ar .mg-msg{margin-bottom:5px;padding:4px 12px;font-size:13px}
.ar-wrap{position:absolute;inset:0;display:grid;grid-template-columns:30% 33% 1fr;gap:10px;padding:6px 12px 8px}
.ar-col{display:flex;flex-direction:column;gap:6px;justify-content:center;min-height:0}
.ar-col h5{margin:0;font-size:12px;color:#8A6A40;text-align:center}
.ar-t,.ar-s{position:relative;border-radius:14px;padding:8px 12px;line-height:1.25;text-align:center;touch-action:none;cursor:grab}
.ar-t{min-height:52px;background:linear-gradient(#FFF6DE,#EED9A6);box-shadow:0 3px 0 #B89A60,0 5px 10px #0002;display:flex;flex-direction:column;justify-content:center}
.ar-t b{font-size:15.5px;font-weight:900}.ar-t small,.ar-s small{display:block;font-size:11.5px;color:#7A5A30;font-weight:700}
.ar-t.sel{outline:4px solid #E08A10;background:#FFE9A8;transform:translateY(-2px) scale(1.03)}
.ar-t.lift{opacity:.35}.ar-t.gone{visibility:hidden}
.ar-s{min-height:54px;background:linear-gradient(#FFFDF4,#F1E2BE);box-shadow:0 3px 0 #B89A60,0 5px 10px #0002;font-size:14px;font-weight:800;font-family:"Frank Ruhl Libre","David",serif;display:flex;flex-direction:column;justify-content:center;cursor:pointer}
.ar-s>span{display:block}.ar-s.hot{outline:4px dashed #E08A10;background:#FFF0C4}
.ar-s .ar-join{display:none}
.ar-s.ok{background:linear-gradient(#FFF3C4,#F2D27A);box-shadow:0 3px 0 #A8650A,0 0 0 3px #FFD45A;animation:mg-pop .35s;cursor:default}
.ar-s.ok{min-height:0;padding:4px 10px}.ar-s.ok>span{font-size:11.5px;line-height:1.2}.ar-s.ok>small{font-size:10.5px}.ar-s.ok .ar-join{display:block;margin-top:3px;padding-top:3px;border-top:1px dashed #A8650A;font-family:"Heebo",sans-serif}.ar-s.ok .ar-join b{font-size:12.5px;font-weight:900}.ar-s.ok .ar-join small{display:inline;margin-inline-start:6px}
.ar-t.no,.ar-s.no{animation:mg-shake .35s}
.ar-ghost{position:absolute;z-index:30;pointer-events:none;transform:scale(1.05) rotate(-2deg);box-shadow:0 10px 24px #0005;opacity:.95}
.ar-shelf{position:relative;display:flex;flex-direction:column;min-height:0;border-radius:16px;background:radial-gradient(ellipse at 50% 30%,#4A3826,#2A1E12);box-shadow:inset 0 0 0 2px #8A6A40;padding:4px 6px}
.ar-cv{flex:1;min-height:0;width:100%;display:block}
.ar-slots{position:absolute;left:10%;right:10%;top:4px;bottom:44px;display:grid;grid-template-columns:repeat(4,1fr)}
.ar-slot{border:0;background:none;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 0 2px;color:#FFF4D8;font:inherit;cursor:pointer}
.ar-slot b{font-size:10.5px;font-weight:900;line-height:1.15;text-align:center;direction:rtl;background:#0006;border-radius:6px;padding:1px 4px}.ar-slot small{font-size:9.5px;opacity:.8;direction:rtl}
.ar-slot.on b{background:#FFD45A;color:#3A2304}
.ar-lab{color:#FFE7A6;font-size:11.5px;font-weight:900;text-align:center}.ar-note{color:#E9D8B4;font-size:10px;text-align:center;opacity:.75}
.ar-plus{position:absolute;z-index:40;transform:translate(-50%,0);font-weight:900;font-size:26px;color:#FFD45A;text-shadow:0 2px 0 #8A5208,0 0 10px #0008;pointer-events:none;animation:ar-up 1.3s ease-out forwards}
@keyframes ar-up{from{opacity:0;transform:translate(-50%,10px) scale(.7)}20%{opacity:1;transform:translate(-50%,0) scale(1.15)}to{opacity:0;transform:translate(-50%,-50px) scale(1)}}
.ar-study{min-height:42px;border-radius:21px;border:0;font:inherit;font-weight:900;font-size:14.5px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
.ar-view{position:absolute;inset:0;z-index:20;background:#1E140Ccc;display:flex;align-items:center;justify-content:center;animation:mg-pop .2s}
.ar-vcard{position:relative;display:flex;gap:12px;width:88%;height:84%;background:radial-gradient(ellipse at 30% 40%,#4A3826,#22180E);border-radius:18px;padding:10px;box-shadow:0 10px 30px #0008}
.ar-vcv{flex:1.2;min-width:0;height:100%;touch-action:none;cursor:grab}
.ar-vtx{flex:1;color:#FFF4D8;overflow:auto;padding:24px 4px 4px}.ar-vtx h3{margin:0 0 6px;font-size:20px;color:#FFD45A}.ar-vtx p{margin:0 0 8px;font-size:13.5px;line-height:1.45}
.ar-vlab{color:#FFE7A6;font-weight:900}.ar-vnote{opacity:.85;font-size:12.5px!important}.ar-vgrey{opacity:.6;font-size:11.5px!important}.ar-vtx small{opacity:.6}
.ar-vx{position:absolute;top:8px;left:8px}
`;
