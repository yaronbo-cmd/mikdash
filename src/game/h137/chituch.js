/* ── the House cut open while he walks in its wall (25.12): the finished walls and roofs stood between the eye and the boy, so the
 *   opening showed a bare wall with a hand drawn over it. For as long as the act lasts, whatever of the House stands higher than
 *   `h` is not drawn; the rest of the world keeps its own materials.   #chituch=0 → as before ── */
const OFF = /[?&#]chituch=0/.test(String((globalThis.location || {}).href || ''));
const HOUSE = (n) => (/^stage-/.test(n) && !/^stage-(har|wall|gates|lishka|fx)/.test(n)) || n === 'h136-site' || n === 'h137-site';

export function openHouse(X, own = []) {
  const R = globalThis.__T && globalThis.__T.renderer, T = X.THREE;
  if (OFF || !R) return { at() {}, renew() {}, end() {} };
  const plane = new T.Plane(new T.Vector3(0, -1, 0), 1e6), copies = new Map(), changed = new Map(), was = R.localClippingEnabled;
  R.localClippingEnabled = true;
  const cut = (m) => {
    if (!m || m.clippingPlanes) return m;
    let c = copies.get(m);
    if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.clippingPlanes = [plane]; copies.set(m, c); }
    return c;
  };
  const visit = (o) => {
    if (own.includes(o)) return;
    if (o.isMesh && !changed.has(o) && !o.isSkinnedMesh) { changed.set(o, o.material); o.material = Array.isArray(o.material) ? o.material.map(cut) : cut(o.material); }
    for (const c of o.children) visit(c);
  };
  const find = (o, d) => { for (const c of o.children) { if (own.includes(c)) continue; if (HOUSE(c.name || '')) visit(c); else if (d) find(c, d - 1); } };
  const renew = () => { try { find(X.scene, 2); } catch (e) { /* */ } };
  renew();
  return {
    at(h) { plane.constant = h; },
    renew,
    end() {
      for (const [o, m] of changed) o.material = m;
      for (const c of copies.values()) c.dispose();
      changed.clear(); copies.clear(); R.localClippingEnabled = was;
    },
  };
}
