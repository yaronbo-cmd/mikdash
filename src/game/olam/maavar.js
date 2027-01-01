/* ── maavar (28.12.2026) ── olam/maavar.js — A SHORT FILM BETWEEN TWO STAGES (ירון 27.12: "כמה סרטונים כאלה במהלך המשחק… שלא יכביד"; 28.12: "כן
 * תתחיל"). The runner for all of them: drawn live by the game's own engine, once, in the place of the stage's old opening; "דלג" at any moment.
 *   maavar({ name, len, time, score (its own music: (sfx) → { end() }), room, field, lines: [[from, to, html]], cuts: [s…], build(E) → { tick(t, dt, eye, aim) → fov, dispose() } }) → Promise
 * E = { G (all that the film adds; taken out and freed at the end), scene, camera, sun, hemi, sunAt(elevation°, azimuth°, target, half) }.
 * At the end the camera, the lens, the sun, the hour and everything hidden are as they were, and what the film sent to the graphics card is freed.
 * window.__MAAVAR = { st, finish } while one runs. main.js calls __SERET.pre(dt) right before every picture. */
import * as THREE from 'three';
import { setRoom } from './knisa-room.js';
import { music } from './knisa.js';
import { free } from './pinui.js';

const QS = (() => { try { return location.search + location.hash; } catch (e) { return ''; } })();
export const MAAVAR = !/[?&#]maavar=0\b/.test(QS);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

const CSS = `body.maavar-on>*:not(#c):not(.maavar){visibility:hidden!important}
.maavar{position:fixed;inset:0;z-index:90;touch-action:none;direction:rtl;font-family:Heebo,system-ui,sans-serif;color:#FFF6E2;user-select:none;-webkit-user-select:none}
.maavar .mv-b{position:absolute;inset:0;background:#0A0D18;pointer-events:none}
.maavar .mv-w{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#FFF6DC,#FFD992 70%,#F3B25E);opacity:0;pointer-events:none}
.maavar .mv-t{position:absolute;left:14%;right:14%;top:max(12px,env(safe-area-inset-top));text-align:center;font-size:clamp(17px,5.2vh,28px);font-weight:700;line-height:1.35;text-shadow:0 0 2px #1a1208,0 1px 3px #000,0 0 6px rgba(20,12,4,.9),0 0 16px rgba(20,12,4,.8);opacity:0;pointer-events:none}
.maavar .mv-t small{display:block;font-size:.74em;font-weight:600}
.maavar .mv-s{position:absolute;top:max(10px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));min-width:72px;height:48px;border-radius:24px;border:1px solid rgba(255,236,190,.55);background:rgba(20,18,30,.35);color:#FFF6E2;font:600 17px Heebo,system-ui,sans-serif}`;

export function maavar(F) {
  const R = globalThis.__T, D = globalThis.__OR; if (!MAAVAR || !R || !D || globalThis.__SERET) return Promise.resolve(false);
  const { scene, camera, renderer } = R, { sun, hemi } = D;
  return new Promise((res) => {
    if (!document.getElementById('maavar-css')) { const c = document.createElement('style'); c.id = 'maavar-css'; c.textContent = CSS; document.head.appendChild(c); }
    const el = document.createElement('div'); el.className = 'maavar'; el.innerHTML = '<div class="mv-b"></div><div class="mv-w"></div><div class="mv-t"></div><button class="mv-s" type="button">דלג</button>'; document.body.appendChild(el); document.body.classList.add('maavar-on');
    const $ = (q) => el.querySelector(q), black = $('.mv-b'), white = $('.mv-w'), txt = $('.mv-t'), sc = sun.shadow.camera;
    const keep = { time: D.getTime(), fov: camera.fov, near: camera.near, p: camera.position.clone(), q: camera.quaternion.clone(), sp: sun.position.clone(), tp: sun.target.position.clone(), c: [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far], b: sun.shadow.bias, nb: sun.shadow.normalBias };
    let hour = F.time || 'dawn'; const hid = [], G = new THREE.Group(); G.name = 'maavar-' + F.name; scene.add(G);
    const dir = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), st = { t: 0, out: 0, said: null, name: F.name }, field = (r) => { try { const L = R.life; (typeof L === 'function' ? L() : L).clearField(r); } catch (e) { /* */ } };
    let film = null;
    const E = { G, scene, camera, sun, hemi, hide(o) { if (o && o.visible) { o.visible = false; hid.push(o); } }, hour(k) { if (k === hour) return; hour = k; D.setTime(k); if (film && film.light) film.light(); }, shade() { renderer.shadowMap.needsUpdate = true; },
      sunAt(el, az, at, half) { const e = el * Math.PI / 180, a = az * Math.PI / 180; dir.set(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)); sun.target.position.copy(at); sun.target.updateMatrixWorld(); sun.position.copy(at).addScaledVector(dir, 900); sun.updateMatrixWorld(); sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 200; sc.far = 1400; sc.updateProjectionMatrix(); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.12; renderer.shadowMap.needsUpdate = true; return dir; } };
    let over = false, M = null;
    const restore = () => {
      globalThis.__SERET = globalThis.__MAAVAR = null; if (M) M.end(); try { film && film.dispose && film.dispose(); } catch (e) { console.warn('[maavar]', e); }
      for (const o of hid) o.visible = true; field(null); setRoom(null); scene.remove(G); free(G); [sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = keep.c; sc.updateProjectionMatrix(); sun.shadow.bias = keep.b; sun.shadow.normalBias = keep.nb; sun.target.position.copy(keep.tp); sun.target.updateMatrixWorld();
      D.setTime(keep.time); sun.position.copy(keep.sp); sun.updateMatrixWorld(); camera.fov = keep.fov; camera.near = keep.near; camera.position.copy(keep.p); camera.quaternion.copy(keep.q); camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true; document.body.classList.remove('maavar-on');
    };
    const finish = () => { if (over) return; over = true; st.out = 0.001; };
    $('.mv-s').addEventListener('click', finish);
    try { D.setTime(hour); if (F.field) field(F.field); if (F.room) setRoom(F.room); film = F.build(E); M = E.M = F.score ? F.score(F.sfx) : music(F.sfx); } catch (e) { console.warn('[maavar]', e); restore(); el.remove(); res(false); return; }
    globalThis.__MAAVAR = { st, finish, len: F.len };
    globalThis.__SERET = { pre(dt0) {
      const dt = clamp(dt0 || 0, 0, 0.12), t = st.t += dt; if (st.out) st.out += dt; if (t > F.len - 0.6) finish();
      if (D.getTime() !== hour) { keep.time = D.getTime(); D.setTime(hour); if (film.light) film.light(); }   // (the game's clock moved its hand meanwhile: the film keeps its own hour, and gives the new one back)
      if (F.level) M.set(st.out ? 0.05 : F.level(t)); const fov = film.tick(t, dt, eye, aim); camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(aim); if (Math.abs(camera.fov - fov) > 0.01 || camera.near !== 0.6) { camera.fov = fov; camera.near = 0.6; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); if (R.sky) R.sky.dome.position.copy(eye);
      let op = 0; for (const [a, b, h] of F.lines) if (t > a && t < b) { if (st.said !== h) { st.said = h; txt.innerHTML = h; } op = ss(a, a + 0.5, t) * ss(b, b - 0.4, t); } txt.style.opacity = op.toFixed(3);
      white.style.opacity = Math.max(st.out ? ss(0, 0.5, st.out) : 0, ...(F.cuts || []).map((c) => ss(0.3, 0, Math.abs(t - c)) * 0.9)).toFixed(3); black.style.opacity = ss(0.7, 0, t).toFixed(3);   // (out through light, never through dark)
      if (st.out > 0.6) { restore(); el.style.pointerEvents = 'none'; txt.style.opacity = 0; res(true); black.style.opacity = 0; white.style.transition = 'opacity .7s'; setTimeout(() => { white.style.opacity = 0; $('.mv-s').style.display = 'none'; setTimeout(() => el.remove(), 800); }, 200); }
    } };
  });
}
