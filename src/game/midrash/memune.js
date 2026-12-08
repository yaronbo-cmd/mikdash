/* ── m147 גל 1 ── midrash/memune.js — the rank-up at the memune (spec §6; Pokémon Legends: Arceus: you report to a person, and only
 * then the rank rises, in a ceremony). The scene is לשכת הגזית (מידות ה, ד: there the Sanhedrin sat and judged the kehuna).
 *   1. the memune calls, the child reports (the mastery he sees)          2. the passage test where the rank has one (12, pass 10)
 *   3. pass → the ceremony: full screen, the badge, the title and its source, what it opens; BASE.grantItem('midrash-rank-N')
 *      fail → only the test waits for the next play-day ("הממונה ממתין לך מחר"); everything else goes on
 *   4. wave 1, rank 3 early (ranks.cond().prep): the test is given and recorded; the rank waits for the 12 groups (no ceremony yet)
 *   run(root, { m, n, sfx, haptic, purseBar, games: { shemot, mapa, seder }, grant(id), persist() }) → Promise<'up' | 'prep' | 'fail' | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import * as RK from './ranks.js';
import * as D from './data.js';
import { el, btn, esc, sleep, rankBadge, fxLayer } from '../ulam/kit.js';

const FIG = (robe = '#FFFDF4', belt = '#2F6FB5', s = 1) => `<svg width="${90 * s}" height="${170 * s}" viewBox="0 0 90 170" aria-hidden="true">
  <ellipse cx="45" cy="164" rx="30" ry="5" fill="#0003"/>
  <path d="M22 60 C22 50 68 50 68 60 L74 160 H16 Z" fill="${robe}" stroke="#CDBF9E" stroke-width="1.5"/>
  <path d="M20 96 H70" stroke="${belt}" stroke-width="6"/><path d="M40 96 l-4 26 M50 96 l4 26" stroke="${belt}" stroke-width="3"/>
  <path d="M22 62 L10 110 L18 112 L28 72 M68 62 L80 110 L72 112 L62 72" fill="${robe}" stroke="#CDBF9E" stroke-width="1.5"/>
  <circle cx="14" cy="112" r="5" fill="#E8B88A"/><circle cx="76" cy="112" r="5" fill="#E8B88A"/>
  <ellipse cx="45" cy="38" rx="13" ry="15" fill="#E8B88A"/><path d="M32 40 C33 56 57 56 58 40 C55 47 35 47 32 40Z" fill="#6A3E1E"/>
  <path d="M30 30 C30 12 60 12 60 30 C54 26 36 26 30 30Z" fill="#fff" stroke="#D9D0BC"/>
  <circle cx="40" cy="37" r="1.6" fill="#2A1A0A"/><circle cx="50" cy="37" r="1.6" fill="#2A1A0A"/></svg>`;
const HALL = `<svg class="mm-hall" viewBox="0 0 844 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="mhw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9DDBF"/><stop offset="1" stop-color="#C9B48A"/></linearGradient></defs>
  <rect width="844" height="300" fill="url(#mhw)"/>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 96 + 10}" y="20" width="80" height="150" fill="#F2E8CE" stroke="#B89A60"/>`).join('')}
  ${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${40 + i * 18} H844" stroke="#B89A6040"/>`).join('')}
  <path d="M60 300 C140 190 704 190 784 300" fill="#D8C49A" stroke="#8A6A40" stroke-width="3"/>
  <path d="M120 300 C190 215 654 215 724 300" fill="#E2D2A8" stroke="#8A6A40" stroke-width="2"/></svg>`;

export const MEMUNE_CSS = `
.mm-scene{position:absolute;inset:0;z-index:30;background:#24160A;display:flex;flex-direction:column;color:#2E2014;overflow:hidden}
.mm-hall{position:absolute;inset:0;width:100%;height:100%}
.mm-title{position:relative;z-index:2;text-align:center;font-weight:900;font-size:18px;color:#5A3E22;padding-top:8px}
.mm-stage{position:relative;z-index:2;flex:1;display:flex;align-items:flex-end;justify-content:center;gap:40px;padding-bottom:8px}
.mm-fig{display:flex;flex-direction:column;align-items:center;font-weight:900;font-size:12px;color:#5A3E22}
.mm-bub{position:relative;align-self:center;max-width:46%;background:#FFF9EC;border-radius:18px;padding:10px 14px;box-shadow:0 6px 18px #0004;font-size:15px;line-height:1.45;margin-bottom:60px}
.mm-bub b{display:block;font-size:16px}.mm-hearts{font-size:20px;letter-spacing:2px}.mm-bub p{margin:6px 0 0;font-size:13.5px}.mm-chips{margin-top:6px;font-size:13px;display:flex;flex-wrap:wrap;gap:4px;align-items:center}.mm-chip{font-style:normal;background:#5ABF6A30;border:1px solid #5ABF6A;border-radius:10px;padding:1px 8px;font-weight:800}
.mm-stamp{display:inline-block;margin:8px 0 2px;padding:4px 14px;border:3px solid #B5301F;color:#B5301F;border-radius:10px;font-weight:900;font-size:18px;transform:rotate(-6deg)}.mm-bub ul{margin:6px 0 0;padding:0 16px 0 0;font-size:13px}
.mm-acts{position:relative;z-index:2;display:flex;gap:10px;justify-content:center;padding:0 0 12px}
.mm-btn{min-height:52px;padding:0 24px;border-radius:26px;border:0;font:inherit;font-weight:900;font-size:16px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 4px 0 #8A5208}
.mm-btn.sec{background:#ffffffcc;box-shadow:0 3px 0 #8A6A40}
.mm-cer{position:absolute;inset:0;z-index:40;background:radial-gradient(ellipse at 50% 45%,#7A5420,#24160A);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FFF4D8;text-align:center;gap:6px}
.mm-cer .u-rank{animation:mm-grow 1s cubic-bezier(.3,1.6,.5,1)}@keyframes mm-grow{from{transform:scale(.2) rotate(-20deg);opacity:0}to{transform:none;opacity:1}}
.mm-cer>*:not(.u-fx){position:relative;z-index:60}
.mm-cer h2{margin:0;font-size:30px;font-weight:900;color:#FFE9A8;text-shadow:0 3px 10px #000}.mm-cer p{margin:0;font-size:14px;max-width:70%}.mm-cer small{opacity:.75;font-size:12px;max-width:70%}
`;

export async function run(root, o) {
  const { m, n } = o, R = RK.RANKS[n], sfx = o.sfx || (() => {});
  const scene = el('div', 'mm-scene');
  root.appendChild(scene);
  const say = (html, acts) => new Promise((res) => {
    scene.innerHTML = `${HALL}<div class="mm-title">לשכת הגזית</div><div class="mm-stage"><div class="mm-fig">${FIG('#FFFDF4', '#2F6FB5', 1.05)}<span>הממונה</span></div><div class="mm-bub">${html}</div><div class="mm-fig">${FIG('#F6F1E4', '#C8A050', 0.8)}<span>אתה</span></div></div><div class="mm-acts"></div>`;
    const A = scene.querySelector('.mm-acts');
    for (const [label, val, sec] of acts) A.appendChild(btn('mm-btn' + (sec ? ' sec' : ''), esc(label), () => res(val), { sfx, id: 'mm-' + val }));
  });
  const c = RK.cond(m, n);
  const call = RK.calling(m) || {};
  const prep = !!call.prep;
  /** the Yom Kippur hearts: one heart for each mistake the 90% allows, and one more (the last mistake ends it) */
  const hearts = (all, lost = 0) => { const k = all - RK.passOf(10, all) + 1; return `<span class="mm-hearts">${'❤️'.repeat(Math.max(0, k - lost))}${'🤍'.repeat(Math.min(k, lost))}</span>`; };
  const lv = n <= 3 ? 1 : n <= 5 ? 2 : n <= 8 ? 3 : 4;
  const done = R.test && m.tests && m.tests['rank' + n] && m.tests['rank' + n].passed != null;
  const chips = D.WAVE.filter((g) => D.isGood(m, g, lv)).map((g) => `<i class="mm-chip">${esc(D.GROUP_HE[g])}</i>`).join('');
  // round-1 review (Gemini): the report is short: one line of status, the groups as chips, one line of what comes next
  const head = prep ? 'כל הקבוצות הפתוחות ״בקיא״. אפשר כבר לעבור את המבחן.' : n === 2 ? 'שמעתי עליך. בוא, דווח לי.' : 'הגעת. דווח לי מה למדת.';
  const nextLine = prep
    ? `המבחן נרשם לך. את דרגת <b style="display:inline">${esc(R.he)}</b> תקבל כשכל 12 הקבוצות ייפתחו ותהיה בקיא בהן, בלי מבחן שני.`
    : R.test && !done ? (n === 10 ? `מבחן יום הכיפורים: ${RK.ykDraw().length} שאלות על עבודת היום, בלי רמזים. עוברים ב-90%: ${hearts(RK.ykDraw().length)}, ${RK.ykDraw().length - RK.passOf(10, RK.ykDraw().length) ? `מותרות ${RK.ykDraw().length - RK.passOf(10, RK.ykDraw().length)} טעויות` : 'ביום הכיפורים אין מקום לטעות: לב אחד בלבד'}.` : 'מבחן מעבר: 12 שאלות מכל הקבוצות, בלי רמזים. עוברים ב-10.') : '';
  const a = await say(`<b>${head}</b><div class="mm-chips">רמה ${lv} ״בקיא״: ${chips}</div>${nextLine ? `<p>${nextLine}</p>` : ''}`,
    [[R.test && !done ? 'אני מוכן למבחן' : 'קבל את הדרגה', 'go'], ['לא עכשיו', 'no', 1]]);
  if (a !== 'go') { scene.remove(); return null; }
  if (R.test && !done) {
    const draw = RK.testDraw(m, n);
    let right = 0, total = 0;
    // review gal3 r1 (Gemini, Zelda's hearts) + r2 (ChatGPT: "at once", not at the end of a part): the Yom Kippur test asks one
    // question at a time, the hearts left are in its header, and it ends the moment the last heart is gone
    // (השערים is played in triples that are submitted together, Obra Dinn: its cards go three at a time, never one alone)
    const ykSteps = () => {
      const out = [], sh = draw.filter((x) => x.game === 'shearim').map((x) => x.u);
      for (const x of draw) if (x.game !== 'shearim') out.push([x.game, [x.u]]);
      const sizes = []; for (let k = sh.length; k > 0;) { const t = k === 4 ? 2 : Math.min(3, k); sizes.push(t); k -= t; }
      let at = 0; const shSteps = sizes.map((t) => { const u = sh.slice(at, at + t); at += t; return ['shearim', u]; });
      // the triples go in the middle of the test, after the first names
      out.splice(Math.min(3, out.length), 0, ...shSteps);
      return out;
    };
    const steps = n === 10 ? ykSteps() : ['shemot', 'mapa', 'seder', 'midot'].map((g) => [g, draw.filter((x) => x.game === g).map((x) => x.u)]);
    for (const [game, units] of steps) {
      if (!units.length) continue;
      scene.innerHTML = '';
      const heartsNow = n === 10 ? ` · ${'❤️'.repeat(Math.max(0, draw.length - RK.passOf(10, draw.length) + 1 - (total - right)))}` : '';
      const out = await o.games[game](scene, { units, sfx, haptic: o.haptic, purseBar: o.purseBar, noHints: n === 10, title: n === 10 ? 'מבחן יום הכיפורים' : 'מבחן מעבר', sub: `${RK.RANKS[n].he} · ${D.GAME_HE[game]}${n === 10 ? ` · שאלה ${total + 1} מתוך ${draw.length}` : ''}${heartsNow}` });
      if (!out) { scene.remove(); return null; }
      right += out.results.filter((r) => r.ok).length; total += out.results.length;
      if (n === 10 && draw.length - RK.passOf(10, draw.length) - (total - right) < 0) {
        await say(`<b>${hearts(draw.length, total - right)}</b>נגמרו הלבבות.`, [['המשך', 'go']]);
        break;
      }
    }
    if (n === 10) total = draw.length;   // a test cut short counts what was not asked as not right
    // the test is 12 on paper; a game may count more cards (a chain): scale to 12 without rounding up. Rank 10 (Yom Kippur): 90% of what was asked
    const yk = n === 10, of12 = yk ? right : total ? Math.floor((right * 12) / total) : 0, of = yk ? total : 12, need = RK.passOf(n, total);
    const pass = RK.testDone(m, n, yk ? (right >= need ? RK.PASS : 0) : of12);
    o.persist();
    if (!pass) {
      sfx('no');
      await say(`<b>עוד לא. ${of12} מתוך ${of}.</b>צריך ${need}. כל התרגול והסיבובים ממשיכים כרגיל, והמבחן מחכה לך ביום המשחק הבא.`, [['חזרה לבית המדרש', 'back']]);
      scene.remove(); return 'fail';
    }
    if (prep) {
      sfx('perfect');
      await say(`<b>${of12} מתוך 12. עברת את המבחן!</b><div class="mm-stamp">המבחן נרשם</div><p>הדרגה <b style="display:inline">${esc(R.he)}</b> מחכה לך: היא ניתנת כשכל 12 הקבוצות ״בקיא״ מלא. עוד ${12 - D.WAVE.filter((g) => D.levelInfo(g, 1).open).length} קבוצות מגיעות בגלים הבאים.</p>`, [['חזרה לבית המדרש', 'back']]);
      scene.remove(); return 'prep';
    }
    await say(`<b>${of12} מתוך ${of}. עברת!</b>${n === 3 ? 'נמצאת כשר. לבש לבנים (מידות ה, ד: ״שנמצא כשר ותמים, לובש לבנים״).' : 'בוא לטקס.'}`, [['לטקס', 'go']]);
  }
  const up = RK.rise(m, n);
  if (!up) { scene.remove(); return null; }
  o.grant('midrash-rank-' + n);
  if (R.garb) o.grant(R.garb);
  o.persist();
  // the ceremony: full screen, like "מושלם"
  const cer = el('div', 'mm-cer');
  cer.innerHTML = `${rankBadge(Math.min(4, n - 1), 150, n >= 9 ? 1 : 0)}<h2>${esc(R.he)}</h2><p>דרגה ${n} · מקור התואר: ${esc(R.src)}</p><p>נפתח: ${esc(R.opens)}</p>${R.garb ? `<p>באוסף: אות ״${esc(RK.GARB_HE[R.garb] || '')}״</p>` : ''}<small>${esc(RK.NOTE)}</small>`;
  scene.appendChild(cer);
  let fx = null; try { fx = fxLayer(cer); fx.rays(true); } catch (e) { /* */ }
  sfx('perfect'); o.haptic && o.haptic(60);
  await sleep(400);
  try { const r = cer.getBoundingClientRect(); for (let i = 0; i < 3; i++) { fx.burst(r.width * (0.3 + 0.2 * i), r.height * 0.35, { n: 40, v: 8 }); await sleep(180); } } catch (e) { /* */ }
  await new Promise((res) => cer.appendChild(btn('mm-btn', 'חזרה לבית המדרש', res, { sfx, id: 'mm-done' })));
  try { fx && fx.destroy(); } catch (e) { /* */ }
  scene.remove();
  return 'up';
}
