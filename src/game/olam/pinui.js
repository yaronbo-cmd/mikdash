// ── maavar (28.12.2026) ── olam/pinui.js — a film ends, and what it sent to the graphics card is given back
/** what the film alone brought to the graphics card: its own shapes, materials and pictures (a figure's are shared with the whole game, and stay) */
export function free(G) {
  const seen = new Set(), drop = (x) => { if (x && x.dispose && !seen.has(x)) { seen.add(x); x.dispose(); } };
  G.traverse((o) => { if (o.isSkinnedMesh) { if (o.skeleton) drop(o.skeleton); return; } if (!(o.isMesh || o.isPoints || o.isLine) || o.userData.shared) return; let p = o; while (p && p !== G) { if (p.userData.shared) return; p = p.parent; } drop(o.geometry); if (o.isInstancedMesh) drop(o); for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m) { for (const k of ['map', 'alphaMap', 'normalMap']) if (m[k] && !m[k].userData.shared) drop(m[k]); drop(m); } });
}
