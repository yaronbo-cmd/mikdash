/* ── s173 (build 173) ── ulam/dli/index.js — "שרשרת הדליים" in the games hall (sod spec v1.3.1 §14.1, §14.2): the 1981 chapter's bucket
 * chain alone, the same three levels (5 dli: accuracy / 7: a streak / 9: a change of rhythm), opened when the 1981 chapter is done
 * (sod.ch81 = 4) and invisible before (§5: no sign of the secret). Rising a level: three runs in a row with three stars at the top open
 * level (the hall's rule in the spec's table). The hall settles points and crowns by the grade (the hall's rules); the chapter's own
 * per-level best (sod.bucketBest) is not touched here.
 * Contract: { id, title, kind, card(ctx), levels(ctx), run(opts) → { grade, score, done, quit } }; never throws.
 * ──────────────────────────────────────────────────────────────────────────── */
import * as THREE from 'three';
import { start81 } from '../../sod/ch81.js';
import { createSound } from '../../sod/sound.js';
import { BCAL } from '../../sod/buckets.js';
import { loadSod, storeSod } from '../../sod/save.js';
import { createDmut, GOVA, dmutOn } from '../../dmuyot/index.js';
import { giborA } from '../../dmuyot/gibor.js';
import * as B from '../base.js';

const N = [5, 7, 9];
const TITLE = ['דיוק', 'רצף', 'הסתגלות'];
/** the run's grade (the hall's four) from the level's sum: every dli "בקו" = perfect; ≥ 75% of the most = good; ≥ 50% = ok */
export function gradeOfSum(lv, sum) { const max = N[lv - 1] * BCAL.pts.full; return sum >= max ? 'perfect' : sum >= 0.75 * max ? 'good' : sum >= 0.5 * max ? 'ok' : 'fail'; }
/** the open level and the streak of three-star runs (kept in the secret's own save, sod.hall) */
export function hallOf(st) { const h = st.hall && typeof st.hall === 'object' ? st.hall : { open: 1, streak: 0 }; h.open = Math.max(1, Math.min(3, h.open | 0 || 1)); h.streak = h.streak | 0; st.hall = h; return h; }
export function afterRun(st, lv, grade) {
  const h = hallOf(st);
  if (lv !== h.open) return { rose: false, h };
  h.streak = grade === 'perfect' ? h.streak + 1 : 0;
  if (h.streak >= 3 && h.open < 3) { h.open++; h.streak = 0; return { rose: true, h }; }
  return { rose: false, h };
}
export const dliOpen = (st) => (st && (st.ch81 | 0)) >= 4;
const G = () => { try { return B.saveObj(); } catch (e) { return null; } };
function plain() { const g = new THREE.Group(); const m = new THREE.MeshLambertMaterial({ color: '#8a7a64' }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.6, 8), m); b.position.y = 0.8; g.add(b); return { root: g, update() {}, play() { return true }, loaded: true }; }

export const DLI = {
  id: 'dli', title: 'שרשרת הדליים', kind: 'levels',
  card(ctx = {}) {
    try {
      const cv = ctx.canvas || (ctx.el ? Object.assign(document.createElement('canvas'), { style: 'position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit' }) : null);
      if (!cv) return null; if (ctx.el) ctx.el.appendChild(cv);
      const r = cv.getBoundingClientRect(), w = ctx.w || r.width || 240, h = ctx.h || r.height || 150, dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a2620'); bg.addColorStop(1, '#0f0d0a'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = '#26323a'; g.fillRect(0, h * 0.72, w, h * 0.28);
      for (let i = 0; i < 4; i++) { const x = w * (0.2 + i * 0.2), y = h * 0.42; g.fillStyle = '#9aa0a6'; g.beginPath(); g.moveTo(x - 12, y - 14); g.lineTo(x + 12, y - 14); g.lineTo(x + 9, y + 14); g.lineTo(x - 9, y + 14); g.closePath(); g.fill(); g.strokeStyle = '#ddd'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 14, 12, Math.PI, 0); g.stroke(); g.fillStyle = '#7fb0d0'; g.fillRect(x - 10, y - 4, 20, 16); }
      g.strokeStyle = '#ffd76a'; g.setLineDash([6, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.08, h * 0.38); g.lineTo(w * 0.92, h * 0.38); g.stroke();
      return { destroy() { if (ctx.el && cv.parentNode === ctx.el) cv.remove(); } };
    } catch (e) { return null; }
  },
  levels() {
    let st = null; try { st = loadSod(G()); } catch (e) { /* */ }
    const h = st ? hallOf(st) : { open: 1, streak: 0 };
    return [1, 2, 3].map((id) => ({ id, short: `${N[id - 1]} דליים`, title: `${N[id - 1]} דליים: ${TITLE[id - 1]}`, goals: { ok: 'חצי מהדליים בקו', good: 'שלושה רבעים בקו', perfect: 'כל הדליים בקו' }, locked: id > h.open,
      note: id === h.open && id < 3 && h.streak ? `${h.streak} מתוך 3 ריצות מושלמות ברצף` : '' }));
  },
  async run(o = {}) {
    const lv = Math.max(1, Math.min(3, (o.level && typeof o.level === 'object' ? o.level.id : o.level) | 0 || 1));
    const base = { level: lv, runId: o.runId, state: null };
    let cleanup = () => {};
    try {
      if (!o.root) throw new Error('no root');
      const ui = document.createElement('div'); ui.id = 'sod-ui'; ui.style.cssText = 'position:absolute;inset:0'; o.root.appendChild(ui);
      const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none'; o.root.insertBefore(canvas, ui);
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5)); renderer.setSize(innerWidth, innerHeight, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
      const onR = () => renderer.setSize(innerWidth, innerHeight, false); addEventListener('resize', onR);
      const use = (() => { try { return dmutOn(); } catch (e) { return false; } })();
      const hero = use ? createDmut(giborA(), { height: GOVA.adam, sun: false, blob: true }) : plain();
      const MAK = ['banai-chason', 'naar-avoda', 'naar-zakan-avoda'];
      const makeWorker = use ? (i) => { try { return createDmut(MAK[i % 3], { height: GOVA.adam, sun: false, blob: true }); } catch (e) { return null; } } : null;
      const snd = createSound(); snd.init();
      const buzz = (p) => { try { o.haptic ? o.haptic(Array.isArray(p) ? p[0] : p) : navigator.vibrate && navigator.vibrate(p); } catch (e) { /* */ } };
      const st = { ch81: 4, disc: [], bucketBest: [0, 0, 0] };   // (the chapter's own save is never written from the hall)
      let ch = null, quit = null;
      const quitP = new Promise((r) => { quit = r; });
      const xb = document.createElement('button'); xb.textContent = '✕'; xb.setAttribute('aria-label', 'יציאה'); xb.style.cssText = 'position:absolute;top:8px;left:8px;z-index:20;width:44px;height:44px;border-radius:50%;border:0;background:#0007;color:#fff;font-size:18px'; xb.addEventListener('click', () => quit({ quit: true })); o.root.appendChild(xb);
      const doneP = new Promise((res) => { ch = start81({ renderer, root: ui, st, snd, buzz, save: () => {}, hero, O: { hall: lv, bot: o.bot }, makeWorker, onDone: res }); });
      globalThis.__DLI = { get ch() { return ch; } };
      cleanup = () => { removeEventListener('resize', onR); try { ch && ch.stop(); } catch (e) { /* */ } try { snd.pour(false); } catch (e) { /* */ } try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* */ } o.root.textContent = ''; };
      const r = await Promise.race([doneP, quitP]);
      if (r.quit) { cleanup(); return { ...base, grade: null, done: true, quit: true, score: 0 }; }
      cleanup();
      const grade = gradeOfSum(lv, r.sum);
      let rose = false;
      try { const g = G(), s = loadSod(g); rose = afterRun(s, lv, grade).rose; storeSod(s, g); } catch (e) { /* */ }
      return { ...base, grade, done: true, quit: false, score: r.sum, stats: { grades: r.grades, rose } };
    } catch (e) {
      try { cleanup(); } catch (er) { /* */ }
      return { ...base, grade: null, done: true, quit: true, score: 0, stats: { error: String((e && e.message) || e) } };
    }
  },
};
export default DLI;
