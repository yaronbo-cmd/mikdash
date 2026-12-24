/* ── bamai-2 (24.12.2026) ── olam/tnu-zug.js — TWO MEN AND A LOG: a log longer than a man is held by its two ends and laid down together
 * (the logs of the altar's pyres dropped into place by themselves while the men beside them stood). The child's drag is their walk.
 *   zug(A, [g1, g2], { len, home: {x, z, a, y}, top }) → { step(dt, want, end), land(mesh, a1), G }
 *     want: { src: the log to hold (a mesh lying along its own y), x, z, y, a } or null: they go back to the stack and wait
 *     land(mesh, a1): mesh already stands in its last place; it is taken there out of their hands
 *   a: the log's direction, 0 = along x, π/2 = along z */
export function zug(A, men, o) {
  const T = A.T, R0 = o.len / 2, H = o.home, G = new T.Group(); A.G.add(G); G.visible = false;
  const S = { x: H.x, z: H.z, y: H.y, a: H.a || 0, u: 0, src: null, m: null, land: null, off: 0, mv: [0, 0] }, V = men.map(() => [new T.Vector3(), new T.Vector3()]);
  const near = (e, k) => e * Math.min(1, k), turn = (e) => Math.atan2(Math.sin(e), Math.cos(e));
  men.forEach((g, i) => {
    const sd = i ? 1 : -1; g.userData.own7 = true;
    // (his two palms on the last hand's breadth of his end, one on each side)
    g.userData.dmutReach = () => { if (S.u < 0.05) return null; const ex = Math.cos(S.a) * sd, ez = -Math.sin(S.a) * sd, r = R0 - 0.12, [a, b] = V[i]; a.set(S.x + ex * r - ez * 0.2, S.y, S.z + ez * r + ex * 0.2); b.set(S.x + ex * r + ez * 0.2, S.y, S.z + ez * r - ex * 0.2); const f = g.rotation.y, rt = -Math.cos(f) * (a.x - b.x) + Math.sin(f) * (a.z - b.z) > 0; return { R: rt ? a : b, L: rt ? b : a }; };
  });
  const show = (src) => { if (S.src === src) return; if (S.m) G.remove(S.m); S.src = src; S.m = null; if (src) { S.m = src.clone(); S.m.visible = true; S.m.position.set(0, 0, 0); S.m.rotation.set(0, 0, Math.PI / 2); G.add(S.m); } };
  const api = {
    G,
    land(mesh, a1) {
      if (!G.visible) return; G.updateMatrixWorld(true); const q0 = new T.Quaternion(), p0 = new T.Vector3(); (S.m || G).getWorldPosition(p0); (S.m || G).getWorldQuaternion(q0);
      S.land = { m: mesh, t: 0, p0, q0, p1: mesh.position.clone(), q1: mesh.quaternion.clone(), a0: S.a, a1: a1 == null ? S.a : a1 }; mesh.position.copy(p0); mesh.quaternion.copy(q0); mesh.visible = true; G.visible = false; show(null);
    },
    step(dt, want, end) {
      let hold = false, tx = H.x, tz = H.z, ty = H.y, ta = H.a || 0;
      if (S.land) {
        const L = S.land; L.t += dt * 1.7; const e = Math.min(1, L.t), k = e * e * (3 - 2 * e); hold = true; L.m.position.lerpVectors(L.p0, L.p1, k); L.m.quaternion.slerpQuaternions(L.q0, L.q1, k);
        S.x = L.m.position.x; S.y = L.m.position.y; S.z = L.m.position.z; S.a = L.a0 + (L.a1 - L.a0) * k; if (L.t >= 1.25) { S.land = null; S.off = 0.35; }
      } else {
        if (want) { hold = true; tx = want.x; tz = want.z; ty = want.y; ta = want.a; if (!G.visible) { G.visible = true; S.y = H.y; } show(want.src); }
        else if (G.visible) { hold = true; const far = Math.hypot(S.x - H.x, S.z - H.z) > 0.4; ty = far ? o.top + 1.7 : H.y; if (!far && S.y < H.y + 0.1) { G.visible = false; show(null); } }
        S.off = Math.max(0, S.off - dt);
        if (!S.off) { const dx = tx - S.x, dz = tz - S.z, l = Math.hypot(dx, dz), v = Math.min(l, dt * 4.4); if (l > 1e-3) { S.x += dx / l * v; S.z += dz / l * v; } S.a += near(ta - S.a, dt * 3.2); S.y += near(ty - S.y, dt * 4); }
        G.position.set(S.x, S.y, S.z); G.rotation.y = S.a;
      }
      S.u += near((hold ? 1 : 0) - S.u, dt * 6);
      men.forEach((g, i) => {
        const sd = i ? 1 : -1, r = R0 + 0.62 + (o.wide || 0) * Math.abs(Math.sin(S.a)), wx = S.x + Math.cos(S.a) * sd * r, wz = S.z - Math.sin(S.a) * sd * r, dx = wx - g.position.x, dz = wz - g.position.z, l = Math.hypot(dx, dz), v = dt ? Math.min(l, dt * 5.5) : l;
        if (l > 1e-3) { g.position.x += dx / l * v; g.position.z += dz / l * v; } g.position.y = o.top;
        const mv = l > 0.06 && dt > 0; S.mv[i] = mv ? 0.25 : Math.max(0, S.mv[i] - dt); const to = hold || !mv ? Math.atan2(S.x - g.position.x, S.z - g.position.z) : Math.atan2(dx, dz);
        g.rotation.y += turn(to - g.rotation.y) * (dt ? Math.min(1, dt * 7) : 1); g.userData.dmutAct = end && !hold ? 'greet' : S.mv[i] > 0 ? null : 'idle';
      });
    },
  };
  api.step(0, null, false); return api;
}
