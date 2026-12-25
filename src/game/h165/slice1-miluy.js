/* ── prusa1 (22.12) ── h165/slice1-miluy.js — FILLING THE VALLEY INSIDE THE LIVING WORLD. The rules stay m165-miluy.js's (the 44 × 20
 * cells); the act stays act165-miluy.js's. What the child sees now: not a board of coloured squares over the world, but the valley's own
 * fill as a cut-away slab against the wall, in the world: every clod a block of earth (loose light, packed dark, wet glossy, rubble grey),
 * growing layer by layer; the ox cart (Meshy 75 + 22) at the pour point, tipping as the rope is pulled; a man raking the top, a man
 * on the roller, יואב at the wall's foot; the oxen walking across the finished top at the end.
 * The slab's front face is laid so that the act's own screen mapping (P: the panel's rectangle) is the projection of its corners: every
 * touch, marker and line of build 165 lands on the clod it names. ?slice1=0: build 165's board. ── /prusa1 ── */
import { go } from '../olam/tnu-mesi.js';   // ── tzevet-8 ──
import * as THREE from 'three';
import { createDmut, GOVA, CREW_K, dmutOn } from '../dmuyot/index.js';
import { GOVA1, BEAST } from '../dmuyot/gova.js';   // ── middot ──
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';
const TNU = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();   // ── tnufa ──

export const SLAB = { s: 0.55, D: 5 };   // a clod's size in amot, the slab's depth

export function makeSlice1Ml(A, X, F, W, H, CELL) {
  const G = A.G, s = SLAB.s, D = SLAB.D, H0 = GOVA.adam * CREW_K, S = { t: 0, crew: [], said: {}, key: '', queue: [] };
  const c0 = { x: F.o.x + F.a.x * W * s / 2, z: F.o.z + F.a.z * W * s / 2 };
  const y0 = A.ground(F.o.x + F.a.x * 2, F.o.z + F.a.z * 2) - 0.3;   // the valley's floor: the slab's foot
  /** a world point of the slab: x along the section (cells), y up (cells), b out of the back (amot; D = the front face) */
  const P = (x, y, b = D) => ({ x: F.o.x + F.a.x * x * s + F.b.x * b, y: y0 + y * s, z: F.o.z + F.a.z * x * s + F.b.z * b });
  const COL = { [CELL.rock]: '#8C8478', [CELL.loose]: '#C9A068', [CELL.packed]: '#7A5A3A', [CELL.wet]: '#5A4636', [CELL.rubble]: '#A9A39A' };
  const geo = new THREE.BoxGeometry(s * 1.001, s * 1.001, D);   // (no seams: the fill reads as one mass, not as tiles)
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true });
  const cells = new THREE.InstancedMesh(geo, mat, W * H); cells.castShadow = cells.receiveShadow = true; cells.frustumCulled = false; G.add(cells);
  const _m = new THREE.Matrix4(), _c = new THREE.Color(), _q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(F.a.x, F.a.z) - Math.PI / 2);
  // the slab's two ends: the wall's face (left) and the Mount's rock (right), so the fill is held between them
  const endM = new THREE.MeshStandardMaterial({ color: '#CFC2A4', roughness: 0.9, flatShading: true }), rockM = new THREE.MeshStandardMaterial({ color: '#9A8A70', roughness: 0.95, flatShading: true });
  for (const [x, m] of [[-0.6, endM], [W + 0.6, rockM]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(1.2 * s * 2, (H + 2) * s, D + 0.6), m); const p = P(x, (H + 2) / 2, D / 2); e.position.set(p.x, p.y, p.z); e.quaternion.copy(_q); e.castShadow = e.receiveShadow = true; G.add(e); }
  function sync(M) {
    let k = '', n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) k += M.at(x, y) | 0;
    if (k === S.key) return; S.key = k;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = M.at(x, y); const p = P(x + 0.5, y + 0.5, D / 2);
      if (!v) { _m.makeScale(0, 0, 0); } else { _m.compose(new THREE.Vector3(p.x, p.y, p.z), _q, new THREE.Vector3(1, 1, 1)); _c.set(COL[v] || '#C9A068'); const j = v === CELL.rock ? 0 : ((x * 7 + y * 13) % 5) * 0.012; _c.offsetHSL(0, 0, j - 0.024); cells.setColorAt(n, _c); }
      cells.setMatrixAt(n, _m); n++;
    }
    cells.instanceMatrix.needsUpdate = true; if (cells.instanceColor) cells.instanceColor.needsUpdate = true;
  }
  // ── the cart and its oxen, the crew ──
  let cart = null, ox = null;
  if (kelimOn()) try { cart = kliMesh('75-agala-v4', { h: 2.4 }); G.add(cart); } catch (e) { /* */ }
  if (dmutOn()) try { ox = createDmut('shor-masa', { scene: G, height: GOVA1 ? BEAST['shor-masa'] : 2.6, act: 'idle' }); ox.ready.then(() => ox.play('idle')).catch(() => {}); S.crew.push(ox); } catch (e) { ox = null; }
  const man = (id, act) => { if (!dmutOn()) return null; const Fm = createDmut(id, { scene: G, height: H0, act, crew: true }); Fm.ready.then(() => Fm.play(act)).catch(() => {}); S.crew.push(Fm); return Fm; };
  const yoav = man('banai-chason', 'idle'), raker = man('uman-bniya', 'push'), roller = man('naar-avoda', 'push'), driver = man('uman-bniya', 'walk');
  const rollerLog = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.2, 12), new THREE.MeshStandardMaterial({ color: '#B0A488', roughness: 0.9 })); rollerLog.castShadow = true; G.add(rollerLog);
  const place = (Fm, p, look) => { if (!Fm) return; go(Fm, p.x, p.y, p.z, look ? Math.atan2(look.x - p.x, look.z - p.z) : Fm.root.rotation.y); };
  const playIf = (Fm, act) => { try { if (Fm && Fm.state().act !== act) Fm.play(act); } catch (e) { /* */ } };
  let el = null, until = 0;
  function say(key, text, ms = 2800) {
    if (key && S.said[key]) return; if (key) S.said[key] = 1;
    try {
      if (!el) { el = document.createElement('div'); el.style.cssText = 'position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);background:#FFF8E6;color:#3A2A14;font:700 17px/1.25 system-ui,sans-serif;direction:rtl;padding:6px 12px;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,.35);transition:opacity .3s;max-width:320px;text-align:center'; document.body.appendChild(el); }
      el.textContent = text;   // (ירון 22.12: no name, only the instruction)
      el.style.opacity = '1'; until = S.t + ms / 1000;
    } catch (e) { /* */ }
  }
  say('start', 'קודם קוראים לעגלה. אחר כך שופכים לאט, ומיישרים עד הקו', 4200);
  /** the act's panel rectangle = the projection of the slab's front face */
  function rect() {
    const a = A.scr(P(0, H)), b = A.scr(P(W, 0)); const w = b.x - a.x, h = b.y - a.y;
    return { ox: a.x, oy: a.y, w, h, cell: w / W };
  }
  function frame(dt, M, S165) {
    S.t += dt; sync(M);
    const top = (x) => (M.top ? M.top(Math.max(0, Math.min(W - 1, Math.round(x)))) + 1 : H / 2);
    // the cart: at its pour point, on the slab's top, tipping with the rope
    // ── tnufa ── (ירון 23.12: "עגלות נופלות מהשמיים בלי הגבלה… הילד עם הגלגל לא קשור") the wagons wait in a line on the quarry road past
    //  the Mount's rock end (as many as are left, up to 4 seen), each called one drives in along the fill's top (2 s), its driver walking
    //  before the oxen; the roller man waits at the layer's end with his roller until the layer is ready to roll
    if (TNU) {
      M.arriveOn = true;
      const left = Math.max(0, Math.min(4, M.wagonsLeft == null ? 0 : M.wagonsLeft));
      for (let k = 0; k < 4; k++) {
        let q = S.queue[k]; if (!q && kelimOn() && k < left) { try { q = S.queue[k] = kliMesh('75-agala-v4', { h: 2.4 }); G.add(q); } catch (e) { q = null; } }
        if (!q) continue; q.visible = k < left;
        const xq = W + 5 + k * 6, pq = P(xq, top(W - 1), D * 0.45); q.position.set(pq.x, pq.y, pq.z); q.rotation.set(0, Math.atan2(F.b.x, F.b.z), 0);
        // ── round 3 (Perplexity: "who brings the wagons? show the chain of people") a driver at each waiting wagon's head, ready
        S.qmen = S.qmen || []; let d = S.qmen[k]; if (d === undefined) d = S.qmen[k] = man(k % 2 ? 'naar-avoda' : 'uman-bniya', 'pull');
        if (d) { d.root.visible = k < left; const pd = P(xq - 3, top(W - 1), D * 0.45 - 2); place(d, { x: pd.x, y: pq.y, z: pd.z }, pq); }
      }
      // the loaders at the line's far end: two men filling the last wagon with earth and stone chips from the quarry's spoil
      if (!S.loaders) S.loaders = [man('uman-bniya', 'dig'), man('naar-avoda', 'dig')];
      S.loaders.forEach((L, i) => { if (!L) return; const xl = W + 5 + Math.max(0, left - 1) * 6 + 4, pl = P(xl, top(W - 1), D * 0.45 + (i ? 2.5 : -2.5)), pc = P(xl - 3, top(W - 1), D * 0.45); place(L, { x: pl.x, y: pc.y, z: pl.z }, pc); L.root.visible = left > 0; });
    }
    if (M.wagon) {
      const arr = TNU ? Math.max(0, M.wagon.arrive || 0) / 2 : 0;
      const x0 = M.wagon.x != null ? M.wagon.x : 20, x = x0 + arr * (W + 5 - x0), p = P(x + 0.5, top(Math.min(W - 1, x)), D * 0.45);
      if (cart) { cart.visible = true; cart.position.set(p.x, p.y, p.z); cart.rotation.set(0, Math.atan2(F.b.x, F.b.z), 0); cart.rotateX(-0.55 * (M.tiltT || 0)); }
      if (ox && !S165.oxen) { const ax = Math.min(W - 2, x + 6), q = P(ax + 0.5, top(ax), D * 0.45); place(ox, q, P(ax + 3, top(ax), D * 0.45)); ox.root.visible = true; }   // (yoked before the cart, on the fill's top)
      if (driver) { const q = P(x + 3.5, top(x + 3), D * 0.2); place(driver, { x: q.x, y: P(0, top(x + 3)).y, z: q.z }, p); playIf(driver, arr > 0 ? 'walk' : (M.tiltT || 0) > 0.05 || TNU ? 'pull' : 'idle'); }
    } else { if (cart) cart.visible = false; }
    // the raker on the top at the rake's column, the roller man pushing his roller along the layer
    const rx = S165.rake != null ? S165.rake : 20, rp = P(rx + 0.5, top(rx), D * 0.6);
    place(raker, rp, { x: rp.x + F.a.x, z: rp.z + F.a.z }); playIf(raker, 'push');
    const lx = S165.roll && S165.roll.x != null ? S165.roll.x : TNU ? W - 2 : (S.t * 2) % W, lp = P(lx + 0.5, top(lx), D * 0.3);
    rollerLog.position.set(lp.x, lp.y + 0.45, lp.z); rollerLog.rotation.set(0, Math.atan2(F.a.x, F.a.z), Math.PI / 2);
    const mp = P(lx - 1.2, top(lx - 1), D * 0.3); place(roller, { x: mp.x, y: P(0, top(lx - 1)).y, z: mp.z }, lp);
    // יואב at the wall's foot, on the fill's top beside the wall
    const yp = P(1.5, top(1), D * 0.75); place(yoav, yp, { x: yp.x + F.b.x * 5, z: yp.z + F.b.z * 5 });
    // the oxen's crossing at the end: the ox walks the finished top from the wall to the rock
    if (S165.oxen && ox) { const k = Math.min(1, S165.oxen.t / 3.6), x = k * (W - 1), q = P(x + 0.5, top(x), D * 0.5); place(ox, q, P(x + 2, top(x), D * 0.5)); playIf(ox, 'walk'); if (cart) cart.visible = false; }
    for (const Fm of S.crew) try { Fm.update(dt); } catch (e) { /* */ }
    if (el && yoav) { if (S.t > until) el.style.opacity = '0'; else try { const v = new THREE.Vector3(); yoav.root.getWorldPosition(v); v.y += H0 + 0.9; v.project(X.camera); el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; } catch (e) { /* */ } }
  }
  function event(k) {
    if (k === 'wagon') say('wagon', 'העגלה כאן. משוך את החבל למטה, והיא נוטה ושופכת');
    if (k === 'noWagon') say('nowagon', 'זהו, כל העגלות של השכבה הגיעו. עכשיו מיישרים ומהדקים', 3200);   // ── tnufa ──
    if (k === 'stain') say('stain', 'עפר רטוב נגע בחומה! ליד החומה שמים שברים קודם');
    if (k === 'layer') { say('', 'שכבה שלמה! הקו עולה', 2600); for (const Fm of S.crew) if (Fm !== ox) try { Fm.play('cheer', { restart: true, once: true }); } catch (e) { /* */ } }
    if (k === 'end') say('', 'השוורים עוברים. אם הדקנו טוב, שום דבר לא שוקע', 3400);
  }
  function dispose() { try { el && el.remove(); } catch (e) { /* */ } }
  return { frame, event, dispose, rect, P };
}
