/* ── m168 (build 168) ── dmuyot/hero35-dmut.js — the shift's, the lobby's and the camp's kohen (avodah/shift/hero35.js) as a Meshy
 * figure, with the SAME api, so stations.js, lobby35.js and machane keep calling play('2H_Melee_Attack_Chop'), state().clip, handR()…
 * The old KayKit clip names are mapped to the Meshy acts (dmuyot/index.js ACTS); state().clip answers the name that was asked.
 * `?dmut=0` keeps the KayKit kohen. ── /m168 ── */
import { createDmut, GOVA } from './index.js';

/** KayKit clip → [Meshy act, speed factor] */
export const K2A = Object.freeze({
  Idle: ['idle', 1], Walking_A: ['walk', 1], Running_A: ['run', 1],
  '2H_Melee_Attack_Chop': ['hammer', 1], '1H_Melee_Attack_Chop': ['hammer', 1.2], Throw: ['hammer', 1.3],
  PickUp: ['pickup', 2.2], Interact: ['pickup', 2.6], Use_Item: ['pickup', 2.2],
  Cheer: ['cheer', 1.4], Spellcast_Raise: ['cheer', 1],
  Sit_Floor_Down: ['kneel', 1], Sit_Floor_Idle: ['kneel', 1], Sit_Floor_StandUp: ['idle', 1], Lie_Idle: ['bow', 1], Hit_A: ['idle', 1],
});

export function createHero35Dmut(o = {}) {
  const S = o.S || null, hp = { x: 0, y: 16, z: 0, yaw: 0, vis: true };
  const F = createDmut(o.id || 'naar-kehuna', { scene: o.scene, height: o.height || GOVA.adam, noScale: o.noScale, vary: o.vary });   // ── m168h ── noScale/vary for the player
  const st = { cur: '', acting: null, t: 0, n: 0, hidOld: false };
  F.follow(() => {
    try { if (S && S.heroXYZ) S.heroXYZ(hp); } catch (e) { /* */ }
    return { x: hp.x, y: hp.y, z: hp.z, yaw: hp.yaw || 0, vis: hp.vis !== false, act: st.acting ? st.acting.act : (st.cur && !/^(Idle|Walking_A|Running_A)$/.test(st.cur) ? K2A[st.cur] && K2A[st.cur][0] : null) };
  });
  function play(name, opt = {}) {
    const m = K2A[name] || ['idle', 1];
    if (st.cur === name && !opt.restart) return true;
    st.cur = name;
    const sp = (opt.speed || 1) * m[1];
    if (/^(Idle|Walking_A|Running_A)$/.test(name)) { st.acting = null; return F.play(m[0], { speed: sp }); }
    const once = opt.once != null ? opt.once : true;
    st.acting = once ? { name, act: m[0], until: st.t + 1.6 / sp } : null;
    return F.play(m[0], { speed: sp, once, restart: !!opt.restart });
  }
  function update(dt) {
    st.n++; st.t += dt;
    if (st.acting && st.t >= st.acting.until) { st.acting = null; st.cur = ''; }
    // (the box-figure under him: off while he stands)
    try { const m = S && S.hero && S.hero.mesh; if (m && m.visible && F.loaded) { m.visible = false; st.hidOld = true; } } catch (e) { /* */ }
    F.update(dt);
  }
  const KB = { 'handslot.r': 'handR', 'hand.r': 'handR', 'handslot.l': 'handL', 'hand.l': 'handL', head: 'head', spine: 'spine2', chest: 'spine2' };
  const api = {
    dmut: true, fig: F, ready: F.ready, root: F.root, update, play,
    stop: () => { st.cur = ''; st.acting = null; F.play('idle'); },
    bone: (n) => F.bone(KB[n] || n), at: (n) => F.at(KB[n] || n), handR: () => F.hand('R'), handL: () => F.hand('L'), head: () => F.head(),
    get loaded() { return F.loaded; }, get err() { return F.err; },
    state: () => ({ loaded: F.loaded, err: F.err, clip: st.cur || (F.act === 'walk' ? 'Walking_A' : F.act === 'run' ? 'Running_A' : 'Idle'), acting: st.acting ? st.acting.name : null, dmut: F.state() }),
    destroy() { F.destroy(); try { const m = S && S.hero && S.hero.mesh; if (m && st.hidOld) m.visible = !!hp.vis; } catch (e) { /* */ } },
  };
  try { globalThis.__HERO35 = api; } catch (e) { /* */ }
  return api;
}
