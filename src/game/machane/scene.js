/* ── m149 ── machane/scene.js — the camp in the world (spec §2, §5, §9): the ten plots' earth pads on the ground the world reports, the
 * paths and the main street, the gate's sign, the unload bay, the rope and stakes round the locked part, the empty plots' signs, the model
 * table, the cart; and the blocks of a board drawn together (one InstancedMesh per material and shape), the items and decorations, the
 * green / red shadow, the scaffold, the rooms' gold halos, the arch's frame. Low-poly, the world's own light (light B). המחשה.
 *   const W = createCampWorld({ THREE, scene, ground, camp })   (camp = BOOK.camp)
 *   W.plotY(n) · W.local(n) → { x0, z0, y } · W.drawBoard(key, board, origin) · W.ghost(...) · W.update(dt) …
 * ──────────────────────────────────────────────────────────────────────────── */
import { kliMesh } from '../dmuyot/kelim.js'; import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { omed } from '../dmuyot/chamorim.js';   // ── bodkim ──
import { MATS, ITEMS, DECOS } from './model.js';
import { campItem } from '../olam/tnu-melacha.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ── (object 94)

export function createCampWorld(o) {
  const T = o.THREE, scene = o.scene, C = o.camp, ground = o.ground;
  const root = new T.Group(); root.name = 'machane149'; scene.add(root);
  const std = (c, x = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, flatShading: true, ...x });

  /* ── the materials' textures: a small canvas each, the block's edge drawn darker so the grid reads (Minecraft's look, our colours) ── */
  function tex(mat) {
    const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null; if (!cv) return null;
    cv.width = cv.height = 64; const g = cv.getContext('2d');
    const base = MATS[mat].color; g.fillStyle = base; g.fillRect(0, 0, 64, 64);
    let seed = mat.length * 977; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const dot = (a, n, s) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${a},${0.05 + r() * 0.12})`; const w = 1 + r() * s; g.fillRect(r() * 64, r() * 64, w, w); } };
    if (mat === 'gevil') { dot('40,32,24', 160, 6); dot('255,250,240', 60, 4); }
    else if (mat === 'gazit') { dot('120,110,90', 50, 2); g.strokeStyle = 'rgba(120,108,86,.25)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(4 + i * 7, 6); g.lineTo(2 + i * 7, 58); g.stroke(); } }
    else if (mat === 'etz') { for (let y = 0; y < 64; y += 2) { g.fillStyle = `rgba(60,34,14,${0.05 + r() * 0.12})`; g.fillRect(0, y, 64, 1); } g.fillStyle = 'rgba(50,28,10,.35)'; g.fillRect(0, 31, 64, 2); }
    else if (mat === 'sid') dot('200,195,180', 80, 3);
    else if (mat === 'nechoshet') { const gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, 'rgba(255,214,150,.45)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,40,10,.35)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); dot('90,40,10', 40, 2); }
    else dot('30,30,30', 180, 5);
    g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 61, 61);
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.strokeRect(4, 4, 56, 56);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const MAT3 = {};
  for (const m of Object.keys(MATS)) MAT3[m] = std('#ffffff', { map: tex(m), ...(m === 'nechoshet' ? { metalness: 0.55, roughness: 0.45 } : {}), ...(m === 'gazit' ? { roughness: 0.75 } : {}) });

  /* ── the shapes ── */
  const GEO = {
    full: new T.BoxGeometry(1, 1, 1),
    lo: new T.BoxGeometry(1, 0.5, 1).translate(0, -0.25, 0),
    hi: new T.BoxGeometry(1, 0.5, 1).translate(0, 0.25, 0),
    stair: (() => { const a = new T.BoxGeometry(1, 0.5, 1).translate(0, -0.25, 0), b = new T.BoxGeometry(1, 0.5, 0.5).translate(0, 0.25, 0.25); return merge([a, b]); })(),
    wedge: (() => { const s = new T.Shape(); s.moveTo(-0.42, -0.5); s.lineTo(0.42, -0.5); s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); s.lineTo(-0.42, -0.5); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })(),
  };
  function merge(list) {   // (a tiny merge for boxes: positions, normals, uvs, indices)
    const pos = [], nor = [], uv = [], idx = []; let off = 0;
    for (const g of list) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u.getX(i), u.getY(i)); } for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); off += p.count; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }

  /* ── the ground: each plot's pad at the ground under its centre (§2.2), a skirt down to the slope; the street draped on the ground ── */
  const G = (x, z) => { try { const y = ground(x, z); return Number.isFinite(y) ? y : 0; } catch (e) { return 0; } };
  const plotY = {};
  const dirt = std('#B89A70'), dirt2 = std('#A3855C'), path = std('#C9B48E'), ropeM = std('#C2A46A'), stakeM = std('#6B4A2A'), wood = std('#8A5E36'), wood2 = std('#A57444'), cloth = std('#EFE6D0');
  const hi = (x0, z0, x1, z1) => Math.max(G(x0, z0), G(x1, z0), G(x0, z1), G(x1, z1), G((x0 + x1) / 2, (z0 + z1) / 2));
  const lo = (x0, z0, x1, z1) => Math.min(G(x0, z0), G(x1, z0), G(x0, z1), G(x1, z1), G((x0 + x1) / 2, (z0 + z1) / 2));
  const box = (w, h, d, m, x, y, z, par = root) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; par.add(b); return b; };
  // The slope under כב־צ9 is strong (the world reports −43 … −18 inside the camp's box, a cliff at x −300): one levelled earth terrace
  // under the whole camp, at the highest ground in it (spec §5 "לבדיקת המקודד": a dirt platform under the plots, the addresses unmoved),
  // its sides down to the lowest ground — the plots, paths and street lie flat on it, the unload bay at its south edge.
  const TB = { x0: C.box.x0 - 1, x1: C.box.x1 + 1, z0: C.box.z0 - 1, z1: C.unload.z1 + 1 };
  let top = -1e9, bot = 1e9;
  for (let x = TB.x0; x <= TB.x1; x += 4) for (let z = TB.z0; z <= TB.z1; z += 4) { const y = G(x, z); if (y > top) top = y; if (y < bot) bot = y; }
  const campY = Math.ceil(top + 0.4);
  { const d = campY - bot + 4; box(TB.x1 - TB.x0, d, TB.z1 - TB.z0, dirt2, (TB.x0 + TB.x1) / 2, campY - 0.02 - d / 2, (TB.z0 + TB.z1) / 2);
    box(TB.x1 - TB.x0 - 0.2, 0.06, TB.z1 - TB.z0 - 0.2, path, (TB.x0 + TB.x1) / 2, campY - 0.01, (TB.z0 + TB.z1) / 2); }
  const inTerrace = (x, z) => x >= TB.x0 && x <= TB.x1 && z >= TB.z0 && z <= TB.z1;
  // plot 1's earth carries the amah grid (Minecraft's readable ground): its active square lighter, the locked part darker under the rope
  function plotTex(area) {
    const cv = document.createElement('canvas'), N = C.plot, px = 16; cv.width = cv.height = N * px; const g = cv.getContext('2d');
    g.fillStyle = '#8E7048'; g.fillRect(0, 0, N * px, N * px);
    const a = (N - area) / 2; g.fillStyle = '#B99766'; g.fillRect(a * px, a * px, area * px, area * px);
    let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '60,40,20' : '255,240,210'},${0.06 + r() * 0.08})`; g.fillRect(r() * N * px, r() * N * px, 2 + r() * 3, 2 + r() * 3); }
    g.strokeStyle = 'rgba(70,48,24,.35)'; g.lineWidth = 1;
    for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(i * px + 0.5, 0); g.lineTo(i * px + 0.5, N * px); g.stroke(); g.beginPath(); g.moveTo(0, i * px + 0.5); g.lineTo(N * px, i * px + 0.5); g.stroke(); }
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const pad1M = std('#ffffff', { map: plotTex(12) });
  for (const p of Object.values(C.plots)) {
    plotY[p.n] = campY;
    if (p.n === 1) { const m = new T.Mesh(new T.PlaneGeometry(C.plot, C.plot), pad1M); m.rotation.x = -Math.PI / 2; m.position.set(p.x, campY + 0.04, p.z); m.receiveShadow = true; root.add(m); }
    else box(C.plot, 0.1, C.plot, dirt2, p.x, campY + 0.03, p.z);
  }
  const streetY = (x, z) => (inTerrace(x, z) ? campY + 0.08 : G(x, z) + 0.1);
  const groundAll = (x, z) => (inTerrace(x, z) ? campY + 0.08 : G(x, z));

  /* ── signs, ropes and stakes ── */
  function signTex(lines, w = 256, h = 128, bg = '#6B4A2A', fg = '#FFF4DA') {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    lines.forEach((t, i) => { g.font = `${i ? 600 : 900} ${i ? 24 : 34}px Heebo, "Frank Ruhl Libre", sans-serif`; g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 40); });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function sign(lines, x, y, z, yaw, s = 1) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = yaw;
    box(0.25, 2.2 * s, 0.25, stakeM, 0, 1.1 * s, 0, g);
    // (two faces back to back, each readable from its own side — a double-sided plane shows the letters mirrored from behind)
    const mat = new T.MeshStandardMaterial({ map: signTex(lines), roughness: 0.9 });
    const board = new T.Mesh(new T.PlaneGeometry(2.6 * s, 1.3 * s), mat); board.position.set(0, 2.2 * s, 0.14); g.add(board);
    const back = new T.Mesh(new T.PlaneGeometry(2.6 * s, 1.3 * s), mat); back.position.set(0, 2.2 * s, -0.14); back.rotation.y = Math.PI; g.add(back);
    box(2.7 * s, 1.4 * s, 0.2, stakeM, 0, 2.2 * s, 0, g);
    root.add(g); return { g, board, set(l) { mat.map.dispose(); mat.map = signTex(l); mat.needsUpdate = true; } };
  }
  const gateY = streetY(C.gate.x, C.gate.z);
  {   // the gate: two posts and a lintel with the camp's name
    box(0.5, 5, 0.5, wood, C.gate.x - 3, gateY + 2.5, C.gate.z); box(0.5, 5, 0.5, wood, C.gate.x + 3, gateY + 2.5, C.gate.z);
    box(7, 0.5, 0.5, wood, C.gate.x, gateY + 5, C.gate.z);
    const gm = new T.MeshStandardMaterial({ map: signTex(['מחנה הבונים'], 512, 128), roughness: 0.9 });
    const b = new T.Mesh(new T.PlaneGeometry(5.6, 1.3), gm); b.position.set(C.gate.x, gateY + 5.9, C.gate.z + 0.3); root.add(b);
    const b2 = new T.Mesh(new T.PlaneGeometry(5.6, 1.3), gm); b2.position.set(C.gate.x, gateY + 5.9, C.gate.z - 0.3); b2.rotation.y = Math.PI; root.add(b2);
    box(5.8, 1.4, 0.4, stakeM, C.gate.x, gateY + 5.9, C.gate.z);
  }
  // the empty plots (2 … 10): a rope all round and a sign "מגרש פנוי לחבר מהצוות" — no figures, no buttons (§3.4, §11.2)
  function ropeRect(x0, z0, x1, z1, y, par) {
    const g = new T.Group(); (par || root).add(g);
    const post = (x, z) => box(0.18, 1.1, 0.18, stakeM, x, y + 0.55, z, g);
    const seg = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); const m = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, L, 5), ropeM); m.position.set((ax + bx) / 2, y + 0.85, (az + bz) / 2); m.rotation.z = Math.PI / 2; m.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(m); };
    const pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    for (let i = 0; i < 4; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % 4]; seg(ax, az, bx, bz); const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 4)); for (let k = 0; k < n; k++) post(ax + (bx - ax) * k / n, az + (bz - az) * k / n); }
    return g;
  }
  for (const p of Object.values(C.plots)) {
    if (p.n === 1) continue;
    ropeRect(p.x0 + 1, p.z0 + 1, p.x1 - 1, p.z1 - 1, plotY[p.n]);
    sign(['מגרש פנוי', 'לחבר מהצוות'], p.face > 0 ? p.x1 - 2 : p.x0 + 2, campY, p.z + 9, p.face > 0 ? Math.PI / 2 : -Math.PI / 2, 0.8);   // (inside the plot's rope, by the street, north of the stand)
  }
  // plot 1's own sign (the child's name) and its model table on the street (§3.3)
  const P1 = C.plots[1];
  const mySign = sign(['המגרש שלי', ''], P1.x1 - 0.6, campY, P1.z + 11, Math.PI / 2, 0.8);
  const table = new T.Group(); root.add(table);
  { const t = P1.table, y = streetY(t.x, t.z); table.position.set(t.x, y, t.z);
    box(2.9, 0.12, 2.9, wood2, 0, 1.05, 0, table); for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) box(0.14, 1.0, 0.14, wood, a, 0.5, b, table);
  }

  // the locked part of plot 1: rope and stakes round the active square (§2.2); redrawn when the tier grows
  let lockRope = null;
  function setArea(area) {
    if (lockRope) { root.remove(lockRope); lockRope = null; }
    if (pad1M.userData.area !== area) { pad1M.map.dispose(); pad1M.map = plotTex(area); pad1M.needsUpdate = true; pad1M.userData.area = area; }
    if (area >= C.plot) return;
    const a = (C.plot - area) / 2;
    lockRope = ropeRect(P1.x0 + a, P1.z0 + a, P1.x0 + a + area, P1.z0 + a + area, plotY[1]);
  }

  /* ── the blocks of a board: one InstancedMesh per (material, shape); rebuilt when the board's rev moves ── */
  const boards = new Map();   // key → { grp, meshes: Map, rev, items: Group }
  const dummy = new T.Object3D();
  // the finishes (🎨, build 149 review, Animal Crossing's customise): the same stone plain, dark, or warm — a tint, no new material
  const FIN = [new T.Color(1, 1, 1), new T.Color(0.62, 0.6, 0.58), new T.Color(1, 0.84, 0.62)];
  function drawBoard(key, B, org) {
    let D = boards.get(key);
    if (!D) { D = { grp: new T.Group(), meshes: new Map(), rev: -1, items: new T.Group() }; D.grp.add(D.items); root.add(D.grp); boards.set(key, D); }
    D.grp.position.set(org.x0, org.y, org.z0); D.grp.visible = true;
    if (D.rev === B.rev) return D;
    D.rev = B.rev;
    const want = new Map();
    for (const [k, c] of B.cells) {
      const [x, y, z] = k.split(',').map(Number);
      const parts = c.s === 'dbl' ? [['lo', c.m], ['hi', c.m2]] : [[c.s, c.m]];
      for (const [s, m] of parts) { const id = `${m}|${s}`; if (!want.has(id)) want.set(id, []); want.get(id).push([x, y, z, c.r | 0, c.f | 0]); }
    }
    for (const [id, M] of D.meshes) if (!want.has(id)) { M.count = 0; M.visible = false; }
    for (const [id, list] of want) {
      let M = D.meshes.get(id);
      if (!M || M.instanceMatrix.count < list.length) {
        if (M) { D.grp.remove(M); M.dispose(); }
        const [m, s] = id.split('|');
        M = new T.InstancedMesh(GEO[s] || GEO.full, MAT3[m], Math.max(64, Math.ceil(list.length * 1.5)));
        M.castShadow = true; M.receiveShadow = true; M.frustumCulled = false; D.grp.add(M); D.meshes.set(id, M);
        for (let i = 0; i < M.instanceMatrix.count; i++) M.setColorAt(i, FIN[0]);
      }
      M.visible = true; M.count = list.length;
      list.forEach(([x, y, z, r, f], i) => { dummy.position.set(x + 0.5, y + 0.5, z + 0.5); dummy.rotation.set(0, -r * Math.PI / 2, 0); dummy.updateMatrix(); M.setMatrixAt(i, dummy.matrix); M.setColorAt(i, FIN[f] || FIN[0]); });
      M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true;
    }
    // items and decorations: small low-poly models (few: rebuilt whole)
    while (D.items.children.length) { const c = D.items.children.pop(); c.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); }
    for (const [k, it] of B.items) { const [x, y, z] = k.split(',').map(Number); const g = itemModel(it.t); g.position.set(x + 0.5, y, z + 0.5); g.rotation.y = -(it.r | 0) * Math.PI / 2; D.items.add(g); }
    for (const [k, d] of B.decos) { const [x, y, z] = k.split(',').map(Number); const g = decoModel(d.t); g.position.set(x + 0.5, y, z + 0.5); g.rotation.y = -(d.r | 0) * Math.PI / 2; D.items.add(g); }
    return D;
  }
  function hideBoard(key) { const D = boards.get(key); if (D) D.grp.visible = false; }

  /* ── the items' and decorations' models (§3.2.1, §3.2.3) ── */
  const IM = { wood: std('#9A6A3E'), dark: std('#5E3E22'), stone: std('#E4DCC6'), rough: std('#9A8A74'), sid: std('#F6F3EA'), cu: std('#C8743A', { metalness: 0.5, roughness: 0.45 }), cloth: std('#D9C79E'), fire: std('#FFB347', { emissive: '#FF8A2A', emissiveIntensity: 1.2 }), water: std('#6FA3C8', { roughness: 0.2 }), clay: std('#B8643A'), green: std('#5E8A3A'), red: std('#B1263A'), blue: std('#2A4A9C') };
  const add = (g, geo, m, x, y, z, ry = 0) => { const n = new T.Mesh(geo, m); n.position.set(x, y, z); n.rotation.y = ry; n.castShadow = true; g.add(n); return n; };
  const Bx = (w, h, d) => new T.BoxGeometry(w, h, d), Cy = (r1, r2, h, s = 8) => new T.CylinderGeometry(r1, r2, h, s);
  function legs(g, w, d, h, m) { for (const [a, b] of [[-w / 2 + 0.06, -d / 2 + 0.06], [w / 2 - 0.06, -d / 2 + 0.06], [-w / 2 + 0.06, d / 2 - 0.06], [w / 2 - 0.06, d / 2 - 0.06]]) add(g, Bx(0.08, h, 0.08), m, a, h / 2, b); }
  function itemModel(t) {
    const g = new T.Group();
    if (OR && campItem(T, g, t, IM)) { g.userData.item = t; return g; }
    switch (t) {
      case 'situt': legs(g, 0.9, 0.9, 0.5, IM.rough); add(g, Bx(0.95, 0.18, 0.95), IM.stone, 0, 0.59, 0); add(g, Bx(0.35, 0.25, 0.3), IM.stone, 0.1, 0.8, 0); break;
      case 'nagar': legs(g, 0.95, 0.7, 0.55, IM.dark); add(g, Bx(1, 0.1, 0.75), IM.wood, 0, 0.6, 0); add(g, Bx(0.5, 0.06, 0.2), IM.dark, -0.1, 0.68, 0.1); break;
      case 'izmelim': add(g, Bx(0.8, 0.1, 0.1), IM.wood, 0, 0.9, -0.35); legs(g, 0.8, 0.1, 0.9, IM.dark); for (let i = 0; i < 4; i++) add(g, Bx(0.04, 0.35, 0.04), IM.cu, -0.27 + i * 0.18, 0.7, -0.3); break;
      case 'masor': add(g, Bx(0.8, 0.5, 0.06), IM.wood, 0, 0.45, 0); add(g, Bx(0.75, 0.12, 0.03), IM.cu, 0, 0.22, 0.02); add(g, Bx(0.08, 0.6, 0.08), IM.dark, -0.4, 0.3, 0); break;
      case 'argaz': add(g, Bx(0.8, 0.45, 0.6), IM.wood, 0, 0.23, 0); for (let i = 0; i < 3; i++) add(g, Bx(0.22, 0.18, 0.2), IM.rough, -0.22 + i * 0.22, 0.52, 0); break;
      case 'korot': for (let i = 0; i < 6; i++) add(g, Cy(0.09, 0.09, 0.95, 6), IM.wood, -0.25 + (i % 3) * 0.2 + (i > 2 ? 0.1 : 0), 0.1 + (i > 2 ? 0.17 : 0), 0).rotation.z = Math.PI / 2; break;
      case 'madaf': add(g, Bx(0.9, 1.4, 0.08), IM.dark, 0, 0.7, -0.4); for (let i = 0; i < 3; i++) add(g, Bx(0.9, 0.06, 0.35), IM.wood, 0, 0.3 + i * 0.45, -0.23); add(g, Bx(0.2, 0.2, 0.2), IM.clay, -0.2, 0.43, -0.23); break;
      case 'mizran': add(g, Bx(0.9, 0.18, 0.95), IM.cloth, 0, 0.09, 0); add(g, Bx(0.3, 0.1, 0.5), IM.sid, 0, 0.23, -0.3); break;
      case 'chavit': add(g, Cy(0.33, 0.3, 0.75, 10), IM.wood, 0, 0.38, 0); add(g, Cy(0.345, 0.345, 0.06, 10), IM.dark, 0, 0.6, 0); add(g, Cy(0.3, 0.3, 0.02, 10), IM.water, 0, 0.74, 0); break;
      case 'menora': add(g, Cy(0.12, 0.18, 0.5, 8), IM.rough, 0, 0.25, 0); add(g, Bx(0.3, 0.08, 0.18), IM.cu, 0, 0.54, 0); add(g, Bx(0.06, 0.12, 0.06), IM.fire, 0.12, 0.64, 0); break;
      case 'bor': add(g, Cy(0.48, 0.48, 0.3, 10), IM.rough, 0, 0.15, 0); add(g, Cy(0.36, 0.36, 0.02, 10), IM.water, 0, 0.29, 0); break;
      case 'tanur': add(g, Cy(0.38, 0.45, 0.8, 10), IM.clay, 0, 0.4, 0); add(g, Bx(0.22, 0.22, 0.1), IM.fire, 0, 0.25, 0.42); break;
      case 'dli': add(g, Cy(0.18, 0.14, 0.32, 8), IM.wood, 0, 0.16, 0); add(g, Bx(0.38, 0.03, 0.03), IM.dark, 0, 0.4, 0); break;
      case 'kad': add(g, Cy(0.12, 0.22, 0.3, 10), IM.sid, 0, 0.15, 0); add(g, Cy(0.22, 0.1, 0.3, 10), IM.sid, 0, 0.45, 0); add(g, Cy(0.07, 0.07, 0.12, 8), IM.sid, 0, 0.65, 0); break;
      case 'sak': add(g, Cy(0.22, 0.3, 0.55, 8), IM.cloth, 0, 0.28, 0); add(g, Cy(0.08, 0.2, 0.12, 8), IM.cloth, 0, 0.6, 0); break;
      case 'megila': add(g, Bx(0.08, 0.9, 0.08), IM.dark, 0, 0.45, 0); add(g, Bx(0.6, 0.06, 0.4), IM.wood, 0, 0.92, 0).rotation.x = -0.5; add(g, Cy(0.05, 0.05, 0.5, 8), IM.cloth, 0, 0.98, 0.05).rotation.z = Math.PI / 2; break;
      case 'safsal': legs(g, 0.95, 0.35, 0.4, IM.dark); add(g, Bx(1, 0.08, 0.4), IM.wood, 0, 0.44, 0); break;
      case 'kur': add(g, Cy(0.42, 0.48, 0.55, 10), IM.rough, 0, 0.28, 0); add(g, Cy(0.28, 0.28, 0.04, 10), IM.fire, 0, 0.56, 0); add(g, Cy(0.16, 0.12, 0.2, 8), IM.cu, 0.1, 0.66, 0); break;
      case 'sadan': add(g, Cy(0.18, 0.22, 0.45, 8), IM.dark, 0, 0.22, 0); add(g, Bx(0.6, 0.18, 0.25), IM.cu, 0.05, 0.54, 0); break;
      case 'mapuach': add(g, Bx(0.5, 0.25, 0.4), IM.clay, 0, 0.15, 0); add(g, Cy(0.03, 0.06, 0.4, 6), IM.dark, 0.35, 0.2, 0).rotation.z = Math.PI / 2; add(g, Bx(0.12, 0.08, 0.6), IM.wood, -0.25, 0.32, 0); break;
      default: add(g, Bx(0.6, 0.6, 0.6), IM.wood, 0, 0.3, 0);
    }
    g.userData.item = t; return g;
  }
  function decoModel(t) {
    const g = new T.Group();
    switch (t) {
      case 'agan': add(g, Cy(0.35, 0.28, 0.25, 10), IM.stone, 0, 0.13, 0); add(g, Cy(0.28, 0.28, 0.02, 10), IM.water, 0, 0.25, 0); break;
      case 'sal': add(g, Cy(0.28, 0.2, 0.3, 8), IM.wood, 0, 0.15, 0); add(g, Bx(0.04, 0.4, 0.04), IM.cu, 0.06, 0.38, 0); add(g, Bx(0.04, 0.35, 0.04), IM.dark, -0.06, 0.35, 0.05); break;
      case 'kirSid': add(g, Bx(1, 1, 1), IM.sid, 0, 0.5, 0); break;
      case 'safsalKatan': legs(g, 0.6, 0.3, 0.3, IM.dark); add(g, Bx(0.65, 0.06, 0.32), IM.wood, 0, 0.32, 0); break;
      case 'shatiach': add(g, Bx(0.95, 0.03, 0.95), IM.red, 0, 0.015, 0); add(g, Bx(0.7, 0.035, 0.7), IM.blue, 0, 0.02, 0); add(g, Bx(0.3, 0.04, 0.3), IM.cloth, 0, 0.025, 0); break;
      case 'lechem': add(g, Cy(0.35, 0.35, 0.04, 10), IM.wood, 0, 0.3, 0); legs(g, 0.5, 0.5, 0.28, IM.dark); add(g, new T.SphereGeometry(0.16, 8, 6), IM.clay, 0, 0.4, 0).scale.y = 0.6; break;
      case 'luach': add(g, Bx(0.08, 1.3, 0.08), IM.dark, -0.35, 0.65, 0); add(g, Bx(0.08, 1.3, 0.08), IM.dark, 0.35, 0.65, 0); add(g, Bx(0.6, 0.45, 0.05), std('#D8B86A'), 0, 1.0, 0); break;
      case 'menoratNechoshet': add(g, Cy(0.05, 0.12, 1.1, 8), IM.cu, 0, 0.55, 0); add(g, Cy(0.18, 0.08, 0.12, 8), IM.cu, 0, 1.15, 0); add(g, Bx(0.08, 0.14, 0.08), IM.fire, 0, 1.26, 0); break;
      case 'ets': add(g, Cy(0.22, 0.17, 0.32, 8), IM.clay, 0, 0.16, 0); add(g, Cy(0.04, 0.05, 0.6, 6), IM.dark, 0, 0.6, 0); add(g, new T.IcosahedronGeometry(0.42, 0), std('#6E8A4A'), 0, 1.05, 0); break;
      case 'perach': add(g, Cy(0.18, 0.14, 0.26, 8), IM.clay, 0, 0.13, 0); for (let i = 0; i < 5; i++) add(g, new T.IcosahedronGeometry(0.08, 0), [IM.red, std('#E8C23A'), IM.sid][i % 3], Math.cos(i * 1.26) * 0.12, 0.38, Math.sin(i * 1.26) * 0.12); add(g, new T.IcosahedronGeometry(0.16, 0), IM.green, 0, 0.3, 0); break;
      case 'degel': add(g, Cy(0.03, 0.03, 1.8, 6), IM.dark, 0, 0.9, 0); add(g, Bx(0.02, 0.4, 0.6), [IM.red, IM.blue][0], 0, 1.55, 0.3); break;
      case 'kad2': add(g, Cy(0.18, 0.3, 0.45, 10), IM.clay, 0, 0.23, 0); add(g, Cy(0.3, 0.14, 0.4, 10), IM.clay, 0, 0.65, 0); break;
      default: add(g, Bx(0.4, 0.4, 0.4), IM.cloth, 0, 0.2, 0);
    }
    g.userData.deco = t; return g;
  }

  /* ── the shadow of the next block (green / red, §3.1), a row's shadows, the long press ring is DOM ── */
  const ghostMat = { ok: new T.MeshBasicMaterial({ color: '#4CE06A', transparent: true, opacity: 0.42, depthWrite: false }), no: new T.MeshBasicMaterial({ color: '#F04A3A', transparent: true, opacity: 0.42, depthWrite: false }) };
  const edgeMat = { ok: new T.LineBasicMaterial({ color: '#C8FFD2' }), no: new T.LineBasicMaterial({ color: '#FFD0C8' }) };
  const ghosts = [];
  function ghostAt(i) {
    while (ghosts.length <= i) { const g = new T.Group(); const m = new T.Mesh(GEO.full, ghostMat.ok); const e = new T.LineSegments(new T.EdgesGeometry(GEO.full), edgeMat.ok); g.add(m, e); g.userData = { m, e, shape: 'full' }; g.renderOrder = 5; root.add(g); ghosts.push(g); }
    return ghosts[i];
  }
  /** list: [{ x, y, z, ok, shape, rot }] in world space (cell centres) */
  function showGhosts(list) {
    for (let i = 0; i < Math.max(list.length, ghosts.length); i++) {
      if (i >= list.length) { if (ghosts[i]) ghosts[i].visible = false; continue; }
      const L = list[i], g = ghostAt(i), s = L.shape === 'dbl' ? 'full' : L.shape || 'full';
      if (g.userData.shape !== s) { g.userData.m.geometry = GEO[s] || GEO.full; g.userData.e.geometry.dispose(); g.userData.e.geometry = new T.EdgesGeometry(GEO[s] || GEO.full); g.userData.shape = s; }
      g.userData.m.material = L.ok ? ghostMat.ok : ghostMat.no; g.userData.e.material = L.ok ? edgeMat.ok : edgeMat.no;
      g.position.set(L.x, L.y, L.z); g.rotation.set(0, -(L.rot | 0) * Math.PI / 2, 0); g.scale.setScalar(L.item ? 0.9 : 1.02); g.visible = true;
    }
  }

  /* ── the blueprint (📐, DQB2's plans on the floor, build 149 review): blue glass where a wall stone goes, a gold square where an item goes ── */
  const planMat = { wall: new T.MeshBasicMaterial({ color: '#5AB4FF', transparent: true, opacity: 0.28, depthWrite: false }), item: new T.MeshBasicMaterial({ color: '#FFD45A', transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }) };
  const planEdge = new T.LineBasicMaterial({ color: '#BFE4FF', transparent: true, opacity: 0.8 });
  const planGrp = new T.Group(); root.add(planGrp); const planPool = [];
  const planItemGeo = new T.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), planEdgeGeo = new T.EdgesGeometry(GEO.full);
  function showPlan(list) {
    while (planPool.length < list.length) { const g = new T.Group(); const m = new T.Mesh(GEO.full, planMat.wall), e = new T.LineSegments(planEdgeGeo, planEdge), q = new T.Mesh(planItemGeo, planMat.item); g.add(m, e, q); g.userData = { m, e, q }; g.renderOrder = 4; planGrp.add(g); planPool.push(g); }
    planPool.forEach((g, i) => {
      const L = list[i]; g.visible = !!L; if (!L) return;
      g.userData.m.visible = g.userData.e.visible = !L.item; g.userData.q.visible = !!L.item;
      g.position.set(L.x, L.y, L.z); g.userData.q.position.y = L.item ? -0.47 : 0; g.scale.setScalar(L.item ? 1 : 0.98);
    });
  }

  /* ── the scaffold under the kohen (§3.1, only in build mode, never saved) ── */
  const scaf = new T.Group(); scaf.visible = false; root.add(scaf);
  function setScaffold(on, x, y0, z, h) {
    scaf.visible = !!on && h > 0; if (!scaf.visible) return;
    if (scaf.userData.h !== h) {
      while (scaf.children.length) scaf.remove(scaf.children[0]);
      for (const [a, b] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) box(0.12, h, 0.12, wood, a, h / 2, b, scaf);
      box(1.5, 0.12, 1.5, wood2, 0, h - 0.06, 0, scaf);
      for (let k = 1; k < h; k++) { box(1.3, 0.06, 0.06, wood, 0, k, -0.6, scaf); box(1.3, 0.06, 0.06, wood, 0, k, 0.6, scaf); }
      scaf.userData.h = h;
    }
    scaf.position.set(x, y0, z);
  }

  /* ── the rooms' halos (gold on the floor) ── */
  const haloMat = new T.MeshBasicMaterial({ color: '#FFD45A', transparent: true, opacity: 0.35, depthWrite: false });
  const halos = new T.Group(); root.add(halos);
  function setHalos(list, org) {
    while (halos.children.length) { const c = halos.children.pop(); c.geometry.dispose(); }
    for (const R of list) for (const [x, z] of R.cells) { const m = new T.Mesh(new T.PlaneGeometry(0.96, 0.96), haloMat); m.rotation.x = -Math.PI / 2; m.position.set(org.x0 + x + 0.5, org.y + R.y + 0.03, org.z0 + z + 0.5); halos.add(m); }
  }

  /* ── the cart: comes down the road to the bay, unloads, drives away (§1.4, §10: no figure stands idle) ── */
  const cart = new T.Group(); cart.visible = false; root.add(cart);
  if (GOVA1) {   // ── bamai-2 ── (it was an ox of seven boxes: now the game's own cart and its two oxen; the crates ride in its bed)
    const c = kliMesh('75-agala-v4', { h: 3, yaw: -Math.PI / 2, pole: 0.27 }); cart.add(c); for (const s of [-1, 1]) { const o = omed('shor-masa', 3.33); o.position.set(s * 1.05, 0, -3.75); o.rotation.y = Math.PI + 0.03 * s; cart.add(o); }
    const crates = new T.Group(); crates.position.set(0, 1.25, 0.4); crates.scale.setScalar(0.8); cart.add(crates); cart.userData.crates = crates;
  } else
  { box(2.2, 0.25, 3.6, wood2, 0, 1.1, 0, cart); box(0.12, 0.6, 3.6, wood, -1.05, 1.5, 0, cart); box(0.12, 0.6, 3.6, wood, 1.05, 1.5, 0, cart); box(2.2, 0.6, 0.12, wood, 0, 1.5, -1.75, cart);
    for (const [a, b] of [[-1.2, -1.1], [1.2, -1.1], [-1.2, 1.1], [1.2, 1.1]]) { const w = new T.Mesh(Cy(0.6, 0.6, 0.15, 10), wood); w.rotation.z = Math.PI / 2; w.position.set(a, 0.6, b); cart.add(w); }
    box(0.1, 0.1, 2.2, wood, 0, 0.9, -2.8, cart);
    const ox = new T.Group(); ox.position.set(0, 0, -4.4); cart.add(ox); box(1.1, 1.0, 2.2, std('#8C6A4A'), 0, 1.4, 0, ox); box(0.7, 0.7, 0.8, std('#7A5A3C'), 0, 1.6, -1.4, ox); for (const [a, b] of [[-0.4, -0.8], [0.4, -0.8], [-0.4, 0.8], [0.4, 0.8]]) box(0.22, 0.9, 0.22, std('#6A4A30'), a, 0.45, b, ox); cart.userData.ox = ox;
    const crates = new T.Group(); crates.position.set(0, 1.45, 0); cart.add(crates); cart.userData.crates = crates; }
  const U = C.unload, R0 = { x: C.road.to.x, z: C.road.to.z };
  let cartAnim = null;
  /** play the cart's visit → Promise (resolves when it has unloaded; it then drives off by itself) */
  const loose = new T.Group(); root.add(loose);   // the crates set down in the bay, waiting for the child's touch (build 149 review)
  function cartVisit(mats) {
    const crates = cart.userData.crates; while (crates.children.length) crates.remove(crates.children[0]);
    while (loose.children.length) loose.remove(loose.children[0]);
    mats.slice(0, 6).forEach((m, i) => box(0.7, 0.55, 0.7, MAT3[m] || wood, -0.45 + (i % 2) * 0.9, 0.28, -1.1 + Math.floor(i / 2) * 1.0, crates));
    cart.visible = true;
    return new Promise((res) => { cartAnim = { t: 0, res, phase: 'in' }; });
  }
  function stepCart(dt) {
    if (!cartAnim) return;
    const A = cartAnim; A.t += dt;
    const path = (u) => { const x = R0.x + (U.x - R0.x) * u, z = R0.z + (U.z - R0.z) * u, g = G(x, z), k = Math.min(1, Math.max(0, (u - 0.55) / 0.4)); return { x, z, y: inTerrace(x, z) ? campY + 0.08 : Math.max(g, g + (campY - g) * k * k * (3 - 2 * k)) }; };
    if (A.phase === 'in') {
      const u = Math.min(1, A.t / 4.5), e = 1 - Math.pow(1 - u, 2), p = path(e);
      cart.position.set(p.x, p.y, p.z); cart.rotation.y = Math.atan2(-(U.x - R0.x), -(U.z - R0.z)) + Math.PI;
      if (u >= 1) { A.phase = 'unload'; A.t = 0; }
    } else if (A.phase === 'unload') {
      // the crates come down off the cart onto the bay's floor, one by one, a little bounce each
      const crates = cart.userData.crates;
      if (!A.from) {
        cart.updateMatrixWorld(true); A.from = []; A.to = [];
        const n = crates.children.length, y0 = streetY(U.x, U.z);
        crates.children.slice().forEach((c, i) => { const w = new T.Vector3(); c.getWorldPosition(w); A.from.push(w); A.to.push(new T.Vector3(U.x0 + 1 + (U.x1 - U.x0 - 2) * (n > 1 ? i / (n - 1) : 0.5), y0 + 0.36, U.z + 2.6)); loose.add(c); c.position.copy(w); });
      }
      const L = loose.children;
      L.forEach((c, i) => { const u = Math.min(1, Math.max(0, (A.t - i * 0.18) / 0.5)); c.position.lerpVectors(A.from[i], A.to[i], u); c.position.y += Math.sin(Math.PI * u) * 1.6; c.rotation.y = u * 0.6 * (i % 2 ? 1 : -1); });
      if (A.t > 0.5 + L.length * 0.18) { A.phase = 'wait'; A.t = 0; if (A.res) { A.res(A.to.map((v) => v.clone())); A.res = null; } }
    } else if (A.phase === 'wait') {
      // (the ox breathes; the cart waits for the crates to be opened)
    } else {
      const u = Math.min(1, A.t / 4), p = path(1 - u);
      cart.position.set(p.x, p.y, p.z); cart.rotation.y = Math.atan2(-(U.x - R0.x), -(U.z - R0.z));
      if (u >= 1) { cart.visible = false; cartAnim = null; }
    }
  }

  /* ── the arch's frame (§3.2.4): two pillars and the plane of slots, on plot 1's street side (only while the arch is open) ── */
  const arch = new T.Group(); arch.visible = false; root.add(arch);

  return {
    root, plotY: (n) => plotY[n], streetY, ground: groundAll, campY, MAT3, GEO, mySign, table, setArea, drawBoard, hideBoard, showGhosts, setScaffold, setHalos,
    cartVisit, arch, itemModel, decoModel, box, std, showPlan,
    update(dt) { stepCart(dt); },
    get cartBusy() { return !!cartAnim; },
    /** a crate opened: it jumps, spins and is gone */
    openCrate(i) { const c = loose.children[i]; if (!c || c.userData.open) return; c.userData.open = true; const t0 = performance.now(), y = c.position.y; const f = () => { const u = (performance.now() - t0) / 380; if (u >= 1) { c.visible = false; return; } c.position.y = y + Math.sin(u * Math.PI) * 0.9; c.scale.setScalar(1 + u * 0.6); c.rotation.y += 0.3; requestAnimationFrame(f); }; f(); },
    /** the cart drives off (all crates opened, or the child left) */
    cartGo() { for (const c of loose.children) c.visible = false; if (cartAnim && cartAnim.phase === 'wait') { cartAnim.phase = 'out'; cartAnim.t = 0; } },
  };
}
