/* ── m147 גל 1 ── games/mapa.js — "מפת העזרה" (spec §3.2: Seterra; a miss shows Worldle's arrow and distance). A plan of the mount
 * from above, in the world's own coordinates (x east, z south, amot; the address book docs/specs/sefer-ktovot-he.md), north up.
 * The verified question stands above the map in its approved wording; each of its answers is a place on the map. Tap the place.
 * Right = it lights gold. A miss = an arrow from the tapped place toward the right one, with the distance in amot; tap again.
 * First attempt only. After each question its explanation and source (and "המחשה" where the source does not fix the exact spot).
 *   run(root, { units: [task + Q], sfx, haptic, purseBar, title, sub }) → Promise<{ results } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, sleep } from '../../ulam/kit.js';
import { shell, proof, shuffle } from './common.js';
import { CONTENT } from '../content.js';

const SPOT = new Map((CONTENT.spots || []).map((s) => [s.id, s]));
const VIEWS = { mount: [-235, -195, 525, 525], azara: [-215, -105, 365, 210], heichal: [-182, -58, 116, 116], altar: [-72, -34, 76, 84] };
// review r2 (ChatGPT): the map says what it shows; on the mount view the two walls are named, so a gate of the mount (שערי חולדה,
// מדות א, ג) is never read as a gate of the azara
const SCOPE = { mount: 'הר הבית כולו', azara: 'העזרה', heichal: 'ההיכל', altar: 'המזבח והכבש' };
const WALLS = (vb) => { const f = vb[2] / 22; return `<g class="mm-walls"><text class="mm-wl" x="27" y="150" text-anchor="middle" font-size="${f}">חומת הר הבית</text><text class="mm-wl az" x="-100" y="${-87.5 - f * 0.4}" text-anchor="middle" font-size="${f * 0.85}">העזרה וחומתה</text></g>`; };
const cen = (s) => [s.r[0] + s.r[2] / 2, s.r[1] + s.r[3] / 2];
export const dist = (a, b) => { const [x0, z0] = cen(a), [x1, z1] = cen(b); return Math.round(Math.hypot(x1 - x0, z1 - z0)); };

/** the plan: the 500-amah mount, the chel, the women's court, the azara, the heichal, the altar and its ramp, the gates (§ address book) */
export function planSVG(o = {}) {
  const R = (x, z, w, h, f, s, extra = '') => `<rect x="${x}" y="${z}" width="${w}" height="${h}" fill="${f}" stroke="${s}" ${extra}/>`;
  return `<g class="mm-plan">
    ${R(-223, -183.5, 500, 500, '#E9DDBF', '#8A6A40', 'stroke-width="3"')}
    ${R(-197, -87.5, 358, 175, '#E2D2A8', '#B89A60', 'stroke-width="1" stroke-dasharray="4 3"')}
    ${R(6, -67.5, 135, 135, '#F2E6C8', '#8A6A40', 'stroke-width="2"')}
    ${R(-187, -67.5, 187, 135, '#F6EDD6', '#8A6A40', 'stroke-width="2.5"')}
    ${R(-22, -67.5, 11, 135, '#EFE2C2', 'none')}${R(-11, -67.5, 11, 135, '#F2E8CE', 'none')}
    ${R(-176, -35, 89, 70, '#D9C08A', '#6A4A20', 'stroke-width="2"')}${R(-87, -50, 11, 100, '#D2B67A', '#6A4A20', 'stroke-width="2"')}
    ${R(-136, -10, 40, 20, '#E8D29E', '#8A6A40', 'stroke-width=".6"')}${R(-157, -10, 20, 20, '#C8A860', '#8A6A40', 'stroke-width=".6"')}
    ${R(-54, -19.5, 32, 32, '#F4F1EA', '#6A5A40', 'stroke-width="1.5"')}${R(-50, -15.5, 24, 24, '#ECE6D8', '#9A8A70', 'stroke-width=".6"')}
    ${o.noRamp ? '' : R(-46, 12.5, 16, 32, '#ECE6D8', '#6A5A40', 'stroke-width="1" class="mm-ramp"')}
    <circle cx="-60" cy="19" r="3" fill="#B87333" stroke="#6A3A10"/>
    ${[[-160, -70.5], [-95, -70.5], [-38, -70.5], [-160, 70.5], [-118, 70.5], [-38, 70.5]].map(([x, z]) => R(x - 5, z - 2.5, 10, 5, '#8A6A40', 'none')).join('')}
    ${R(1, -6, 5, 12, '#C9A030', '#6A4A10', 'stroke-width=".8"')}
    ${R(136, -6, 8, 12, '#8A6A40', 'none')}
    ${R(17, -185.5, 20, 5, '#6A4A20', 'none')}${R(273, -10, 6, 20, '#6A4A20', 'none')}${R(-225, 55, 5, 20, '#6A4A20', 'none')}${R(-20, 314, 18, 5, '#6A4A20', 'none')}${R(40, 314, 18, 5, '#6A4A20', 'none')}
  </g>`;
}
/** the ramp is not drawn while the question asks where it is */
const asksRamp = (Q) => /הכבש/.test(Q.q);
/** a name above its place; under it when the top edge of the map would cut it */
const labY = (s, vb, fs) => (s.r[1] - fs * 1.2 < vb[1] ? s.r[1] + s.r[3] + fs * 0.95 : s.r[1] - fs * 0.3);
const compass = (vb) => { const s = vb[2] / 12, x = vb[0] + vb[2] - s * 1.4, y = vb[1] + s * 1.5; return `<g class="mm-compass" transform="translate(${x} ${y})"><circle r="${s * 0.9}" fill="#FFF9ECdd" stroke="#8A6A40" stroke-width="${s * 0.05}"/><path d="M0 ${-s * 0.75} L${s * 0.22} 0 L0 ${s * 0.15} L${-s * 0.22} 0 Z" fill="#C8321E"/><text y="${-s * 0.98}" text-anchor="middle" font-size="${s * 0.5}" class="mm-lab">צפון</text></g>`; };

export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const S = shell(root, { title: o.title || 'מפת העזרה', sub: o.sub || '', purseBar: o.purseBar, sfx, cls: 'mm' });
  const tasks = shuffle(o.units || []).slice(0, 10);
  const first = new Map();
  let ti = 0, busy = false;
  const prog = () => S.prog(tasks.map((t, i) => (first.has(t.q) ? (first.get(t.q) ? 'k' : 'p') : i === ti ? 'now' : '')));
  try { globalThis.__M147W_MAPA = { tasks, get ti() { return ti; } }; } catch (e) { /* robots */ }
  let resolve;
  const done = new Promise((r) => { resolve = r; });
  S.left.then(() => { S.destroy(); resolve(null); });

  function draw() {
    const t = tasks[ti], Q = t.Q, vb = VIEWS[t.view] || VIEWS.azara;
    const fs = vb[2] / 30;
    const anyIllus = t.opts.some((id) => (SPOT.get(id) || {}).illus);
    S.q(`${esc(Q.q)}<small>שאלה ${ti + 1} מתוך ${tasks.length} · המפה: ${SCOPE[t.view] || SCOPE.azara} · גע במקום הנכון${t.show ? '' : ' (צפון למעלה, מזרח מימין)'}${anyIllus ? ' · קו דק ומקוטע = מקום משוער (המחשה)' : ''}</small>`);
    S.msg('');
    const m = S.main; m.innerHTML = '';
    const w = el('div', 'mm-wrap');
    const ref = t.ref && SPOT.get(t.ref);
    const opts = t.opts.map((id, k) => ({ s: SPOT.get(id), k }));
    w.innerHTML = `<svg class="mm-svg" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet">
      <defs><marker id="mm-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#C8321E"/></marker></defs>
      ${planSVG({ noRamp: asksRamp(Q) })}
      ${ref ? `<rect class="mm-ref" x="${ref.r[0]}" y="${ref.r[1]}" width="${ref.r[2]}" height="${ref.r[3]}"/><text class="mm-lab" x="${cen(ref)[0]}" y="${ref.r[1] + ref.r[3] / 2}" text-anchor="middle" font-size="${fs}">${esc(ref.he)}</text>` : ''}
      ${opts.map(({ s, k }) => `<rect class="mm-r${s.illus ? ' illus' : ''}" data-k="${k}" x="${s.r[0]}" y="${s.r[1]}" width="${s.r[2]}" height="${s.r[3]}" rx="${Math.min(s.r[2], s.r[3]) * 0.12}"/>`).join('')}
      ${t.show ? opts.map(({ s }) => `<text class="mm-lab" data-y="${s.r[1]},${s.r[1] + s.r[3]}" x="${cen(s)[0]}" y="${labY(s, vb, fs)}" text-anchor="middle" font-size="${fs * 0.85}">${esc(s.he)}</text>`).join('') : ''}
      ${t.view === 'mount' ? WALLS(vb) : ''}
      ${compass(vb)}
      <g class="mm-fx"></g></svg>`;
    m.appendChild(w);
    const svg = w.querySelector('svg');
    // a small region still gets a 44-px target: grow its hit rect to 44 px on screen
    requestAnimationFrame(() => {
      // the map is fitted by its height on a phone: the true scale is the smaller of the two (testers, 28.12)
      const box = svg.getBoundingClientRect(), px = Math.min(box.width / vb[2], box.height / vb[3]) || 1;
      const grow = (r, min) => {
        const W = +r.getAttribute('width'), H = +r.getAttribute('height');
        if (W < min) { r.setAttribute('x', +r.getAttribute('x') - (min - W) / 2); r.setAttribute('width', min); }
        if (H < min) { r.setAttribute('y', +r.getAttribute('y') - (min - H) / 2); r.setAttribute('height', min); }
      };
      const fx = svg.querySelector('.mm-fx');
      for (const r of [...svg.querySelectorAll('.mm-r')]) {
        grow(r, 20 / px);
        const h = r.cloneNode(); h.setAttribute('class', 'mm-hit'); h.removeAttribute('data-k'); grow(h, 44 / px);
        h.addEventListener('click', () => pick(+r.dataset.k, r, svg)); fx.before(h);
      }
      // every name is at least 12 px high on the screen
      for (const e of svg.querySelectorAll('text')) if (!e.closest('.mm-compass') && +e.getAttribute('font-size') * px < 12) { e.setAttribute('font-size', 12 / px); e.style.strokeWidth = 3 / px; }
      for (const e of svg.querySelectorAll('text[data-y]')) { const [y0, y1] = e.dataset.y.split(',').map(Number); if (+e.getAttribute('y') > y0) e.setAttribute('y', y1 + 14 / px); }
    });
    for (const r of svg.querySelectorAll('.mm-r')) r.addEventListener('click', () => pick(+r.dataset.k, r, svg));
    prog();
  }
  async function pick(k, r, svg) {
    const t = tasks[ti], Q = t.Q;
    if (busy || r.classList.contains('no')) return;
    const ok = k === Q.ok;
    if (!first.has(t.q)) first.set(t.q, ok);
    if (ok) {
      busy = true;
      r.classList.add('ok'); S.burst(r, { n: 30 }); sfx('lock'); haptic(15);
      S.msg('');   // review r2: the red miss line never stays under a success
      const s = SPOT.get(t.opts[k]);
      const vw = VIEWS[t.view] || VIEWS.azara, bx = svg.getBoundingClientRect(), vf = Math.max(vw[2], (13 * 26) / (Math.min(bx.width / vw[2], bx.height / vw[3]) || 1));
      svg.querySelector('.mm-fx').innerHTML = `${asksRamp(Q) ? '<rect x="-46" y="12.5" width="16" height="32" fill="#ECE6D8" stroke="#6A5A40"/>' : ''}<text class="mm-lab" x="${cen(s)[0]}" y="${cen(s)[1]}" text-anchor="middle" dominant-baseline="middle" font-size="${vf / 26}">${esc(s.he)}</text>${s.illus ? `<text class="mm-ill" x="${cen(s)[0]}" y="${cen(s)[1] + vf / 22}" text-anchor="middle" dominant-baseline="middle" font-size="${vf / 34}">המחשה: המקור לא קובע את המקום המדויק</text>` : ''}`;
      prog();
      await sleep(500);
      await proof(S.scr, { head: first.get(t.q) ? 'נכון בניסיון ראשון' : 'נמצא', sfx, go: ti + 1 < tasks.length ? 'לשאלה הבאה' : 'סיום',
        rows: [{ ok: first.get(t.q), title: `${Q.q} ${Q.a[Q.ok]}`, text: Q.ex + (s.illus ? ' · המקור קובע את הצד, לא את הנקודה: המקום המדויק במפה הוא המחשה.' : ''), source: Q.source }] });
      busy = false;
      ti++;
      if (ti < tasks.length) return draw();
      S.destroy();
      return resolve({ results: tasks.map((x) => ({ id: x.q, ok: first.get(x.q) === true })) });
    }
    r.classList.add('no'); sfx('no'); haptic(40);
    const a = SPOT.get(t.opts[k]), b = SPOT.get(t.opts[Q.ok]);
    const [x0, z0] = cen(a), [x1, z1] = cen(b);
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, cut = Math.min(L * 0.25, 20);
    svg.querySelector('.mm-fx').innerHTML = `<path class="mm-arrow" d="M${x0 + (dx / L) * cut} ${z0 + (dz / L) * cut} L${x1 - (dx / L) * cut} ${z1 - (dz / L) * cut}"/>`;
    const dir = (Math.abs(dz) > Math.abs(dx) * 0.5 ? (dz < 0 ? 'צפונה' : 'דרומה') : '') + (Math.abs(dx) > Math.abs(dz) * 0.5 ? (Math.abs(dz) > Math.abs(dx) * 0.5 ? ' ו' : '') + (dx > 0 ? 'מזרחה' : 'מערבה') : '');
    // review r1: the distance is measured on the game's map (and says so when a spot is only an illustration)
    S.msg(`לא כאן. המקום הנכון ${dir}, בערך ${dist(a, b)} אמה מכאן במפת המשחק${a.illus || b.illus ? ' (מקום משוער)' : ''}. נסו שוב.`, 'no');
    prog();
  }
  if (!tasks.length) { S.destroy(); return Promise.resolve(null); }
  draw();
  return done;
}
