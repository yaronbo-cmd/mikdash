/* ── u153 ── arba/view.js — the screen of "ארבע בנדבך" (spec gal-4 §2.1, §2.2, §2.4–2.7, §10.1.2–3). Landscape phone.
 * One canvas over the root: the board (92% of the height, centred; a column ≥ 44 CSS px: 49 px at 640×360), on the left the
 * builder (a kohen who sets stones, "thinking" while he searches) and the target meter with the soft line "היעד שלך: N מהלכים ·
 * מושלם" (never a countdown, never red); on the right the DOM buttons: pause, "רמז" (3 a game; marks the column only) and
 * "שליפה" in a PopOut game. Every touch target ≥ 44 × 44 CSS px.
 *   playArba({ root, S, mode, title, sfx, haptic, seen, fact, puzzles }) → Promise<{ outcome, grade, stats, shown }>
 *     mode 'match'  : a campaign match (S a match station: one game, or a boss = best of three);
 *     mode 'puzzle' : a campaign puzzle (S a puzzle station);
 *     mode 'free'   : the free puzzles screen (all 30; a record a puzzle; nothing is paid);
 *     mode 'duel'   : two on one phone (best of three, regular or PopOut; nothing is paid).
 * Touch: a press anywhere over a column (its whole height) shows a ghost stone over it; dragging moves the ghost; release drops.
 * PopOut: a long press (0.35 s) on your own bottom stone pops it (the stones you can pop shimmer), or "שליפה" and then the stone.
 * The builder's search runs in slices of ~5,000 nodes a frame (engine.startSearch), and he "thinks" at least half a second.
 * No Math.random here (dust and shimmer use a fixed hash). root.__arba is the robot's hook (state, play, pop, hint, press). */
import * as RL from './rules.js';
import { Pos, builderSearch, startSearch, puzzleCorrect, puzzleCorrectMoves, puzzleReply, SLICE, MAX_PLY_POP } from './engine.js';
import { drawStone, drawWall, drawSocket, drawBack, drawBuilder, drawMeter, rrect, hash, FONT, SERIF, GOLD, FACTS } from './art.js';
import { targetOf, gradeMatch, gradeBoss, gradePuzzle, bossOver, featuresOf, titleOf } from './levels.js';
import { PUZZLES, puzzleLine } from './puzzles.js';
import { fxLayer } from '../kit.js';

const now = () => (globalThis.performance ? performance.now() : Date.now());
const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
export const LONG_MS = 350, THINK_MS = 500, BTN = 56, TAG_MS = 1700;
const ME = 0, HIM = 1;
/** a score "a : b" kept left-to-right inside Hebrew text (canvas and DOM) */
const LTR = (x) => `\u2066${x}\u2069`;
export const CARDS = {
  help: { name: 'עזרה בתחנות הראשונות', line: 'העמודות שאפשר להניח בהן מוארות. כשהבנאי עומד להשלים ארבע, העמודה שלו מהבהבת בכתום: "הבנאי מאיים כאן". חסמו אותו!' },
  puzzle: { name: 'חידה', line: 'בכל תחנה זוגית יש חידה. טעות לא עולה כלום: רואים למה זה לא עובד, והחידה מתחילה מחדש.' },
  boss: { name: 'בוס: הטוב משלושה', line: 'בסוף כל קטע מחכה בנאי חזק. משחקים עד שני ניצחונות, ומתחלפים במי שמתחיל.' },
  second: { name: 'עכשיו גם הבנאי פותח', line: 'מכאן מתחלפים: בחלק מהתחנות הבנאי מניח את האבן הראשונה.' },
  pop: { name: 'שליפה', line: 'בתורכם: או מניחים אבן, או שולפים אבן שלכם מהשורה התחתונה (לחיצה ארוכה עליה, או "שליפה"). העמודה יורדת. אם אחרי השליפה יש ארבע לשניכם, מי ששלף מנצח.' },
  corner: { name: 'אבן ראש פינה', line: '״אבן מאסו הבונים היתה לראש פינה״ (תהלים קיח, כב). האבן הסגולה נספרת גם לכם וגם לבנאי, בכל ארבע.' },
  rock: { name: 'סלע', line: 'בחלק מהחידות יש סלע. הוא לא של אף אחד, ואבנים נערמות עליו.' },
};

const CSS = `
.ar-wrap{position:absolute;inset:0;overflow:hidden;background:#3A2A1C;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT};-webkit-tap-highlight-color:transparent}
.ar-cv{position:absolute;left:0;top:0;display:block}
.ar-b{position:absolute;min-width:${BTN}px;min-height:${BTN}px;border:0;border-radius:18px;cursor:pointer;z-index:3;padding:0 6px;touch-action:manipulation;
 font:900 16px/1.05 ${FONT};display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.ar-b:active{transform:scale(.92)}
.ar-b small{font-size:12px;font-weight:800;opacity:.85}
.ar-pause{background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.4);color:#3A2304;border-radius:50%}
.ar-hint{background:linear-gradient(#FFF3A0,#FFD43A 45%,#F2A81D);color:#3A2200;box-shadow:0 4px 0 #A8640A,inset 0 2px 0 rgba(255,255,255,.7)}
.ar-pop{background:linear-gradient(#E6FCFF,#6FD7F2 55%,#1B6E9C);color:#06324E;box-shadow:0 4px 0 #0E4A6E,inset 0 2px 0 rgba(255,255,255,.7)}
.ar-pop.on{animation:ar-pulse .5s ease-in-out infinite alternate}
.ar-b.off{filter:grayscale(.85) brightness(.85);opacity:.6}
@keyframes ar-pulse{to{box-shadow:0 4px 0 #0E4A6E,0 0 24px 8px rgba(140,230,255,.9)}}
.ar-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(20,12,4,.55);z-index:5}
.ar-ov.on{display:flex}
.ar-card{min-width:260px;max-width:min(460px,88vw);max-height:94%;overflow:auto;padding:12px 20px 14px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF8E6,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 0 0 6px rgba(255,255,255,.35),0 14px 40px rgba(0,0,0,.5);animation:ar-in .28s cubic-bezier(.3,1.5,.5,1)}
@keyframes ar-in{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}
.ar-card h2{margin:0 0 2px;font:900 23px/1.2 ${SERIF}}
.ar-card p{margin:0 0 6px;font:600 15px/1.45 ${FONT};color:#6A4818}
.ar-card .ar-fact{font-size:14px;color:#5A3A12;background:rgba(255,255,255,.5);border-radius:12px;padding:6px 10px;margin:6px 0}
.ar-card .ar-fact i{display:block;font-size:12px;color:#8A6A3A;font-style:normal;margin-top:2px}
.ar-card .ar-new{display:inline-block;margin-bottom:4px;padding:2px 12px;border-radius:999px;background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;font:900 13px/1.5 ${FONT};box-shadow:0 2px 0 #A8640A}
.ar-card canvas{display:block;margin:2px auto 4px}
.ar-btn{display:block;width:100%;min-height:50px;margin-top:9px;border:0;border-radius:16px;cursor:pointer;font:900 19px ${FONT};touch-action:manipulation;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.ar-btn:active{transform:scale(.95)}
.ar-btn.go{background:linear-gradient(#FFF3A0,#FFD43A 45%,#F2A81D);color:#3A2200;box-shadow:0 4px 0 #A8640A,inset 0 2px 0 rgba(255,255,255,.7)}
.ar-btn.big{min-height:64px;font-size:26px}
.ar-btn.mid{background:linear-gradient(#9AD7FF,#3D8AD6 55%,#1F5DA6);color:#fff;box-shadow:0 4px 0 #123A6A;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.ar-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
.ar-row{display:flex;gap:10px}.ar-row .ar-btn{flex:1}
.ar-card.wide{max-width:min(620px,96vw);width:min(620px,96vw);padding:8px 12px 10px}
.ar-grid{display:grid;grid-template-columns:repeat(10,minmax(44px,1fr));gap:6px;margin:6px 0}
.ar-grid button{min-height:50px;padding:0;border:0;border-radius:14px;cursor:pointer;font:900 17px/1.1 ${FONT};background:linear-gradient(#FFFDF6,#E9DCC0);color:#4A2A08;box-shadow:0 3px 0 #9C8462;touch-action:manipulation}
.ar-grid button small{display:block;font-size:11px;color:#C98A12;letter-spacing:1px}
.ar-u-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}
@media (max-height:400px){.ar-card{padding:8px 16px 10px}.ar-card h2{font-size:20px}.ar-card p{font-size:14px}.ar-btn{min-height:46px;margin-top:7px;font-size:17px}.ar-btn.big{min-height:56px;font-size:23px}}
@media (prefers-reduced-motion:reduce){.ar-card{animation:none}.ar-pop.on{animation:none}}
`;
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/** the board's geometry for a screen of Wd × Hd CSS px (§2.2): cell ≥ 44 when the height allows it */
export function geometry(Wd, Hd) {
  const side = Math.max(118, Wd * 0.17);
  const cell = Math.floor(Math.min((Hd * 0.92) / 6.7, (Wd - 2 * side) / 7));
  const top = Math.round(cell * 0.7), bw = cell * 7, bh = top + cell * 6;
  const bx = Math.round((Wd - bw) / 2), by = Math.round((Hd - bh) / 2);
  return { cell, top, bw, bh, bx, by, left: bx, right: Wd - bx - bw };
}

export function playArba({ root, S = null, mode = 'match', title = '', sfx = () => {}, haptic = () => {}, seen = [], fact = 0, puzzles = {} }) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div'); wrap.className = 'ar-wrap'; wrap.setAttribute('role', 'application');
    wrap.setAttribute('aria-label', 'ארבע בנדבך: הקישו על עמודה כדי להניח אבן');
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'ar-cv'; wrap.appendChild(cv);
    const mkBtn = (cls, html, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ar-b ' + cls; b.innerHTML = html; b.setAttribute('aria-label', label); wrap.appendChild(b); return b; };
    const pauseBtn = mkBtn('ar-pause', '❚❚', 'השהיה');
    const hintBtn = mkBtn('ar-hint', 'רמז<small>3</small>', 'רמז');
    const popBtn = mkBtn('ar-pop', 'שליפה<small>אבן שלך</small>', 'שליפה');
    const ov = document.createElement('div'); ov.className = 'ar-ov'; wrap.appendChild(ov);
    root.appendChild(wrap);
    const g = cv.getContext('2d');
    let fx = null;
    try { fx = fxLayer(wrap); const c = wrap.querySelector('canvas.u-fx'); if (c) c.classList.add('ar-u-fx'); } catch (e) { fx = null; }

    // ── the run's state
    const shown = [], stats = { tries: 0, hints: 0, games: [], moves: 0, target: 0, puzzles: { ...puzzles } };
    let Wd = 0, Hd = 0, dpr = 1, G = null, alive = true, raf = 0, paused = false;
    let phase = 'cards', card = null;   // card: { kind, buttons:{ key: fn } } — the open card, for the robot
    let b = RL.emptyBoard(), turn = ME, pop = false, plies = 0, myMoves = [0, 0], fp = ME;
    let startTag = null;   // ── u153 r1 ── { text, sub, col, t0 }: who opens this game
    let anim = null, dust = [], banner = null, winGlow = null, loseGlow = null, shake = null, hintMark = null, popArmed = false;
    let drag = null, ghost = -1, waitHuman = null, think = null, hintsLeft = 3, hintUsed = 0;
    let game = null;   // the current game: { kind:'match'|'puzzle'|'duel', starter, target, grade, pref, ... }
    let series = [];   // boss / duel games: [{ won, lost, moves, target, hint }]
    let puzzle = null, pLeft = 0, triesP = 1, gid = 0;   // gid: the current game's token (a restart leaves the old loop behind)
    const human = (p) => (game && game.kind === 'duel') || p === ME;

    function layout() {
      const r = root.getBoundingClientRect();
      Wd = Math.max(320, r.width || innerWidth); Hd = Math.max(200, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
      G = geometry(Wd, Hd);
      const rx = G.bx + G.bw + Math.max(10, (G.right - BTN) / 2), bwid = Math.max(BTN, Math.min(96, G.right - 20));
      pauseBtn.style.cssText = `right:10px;top:8px;width:${BTN}px;height:${BTN}px`;
      hintBtn.style.cssText = `left:${Math.round(Math.min(rx, Wd - bwid - 8))}px;top:${Math.round(Hd * 0.36)}px;width:${bwid}px;height:${BTN + 8}px`;
      popBtn.style.cssText = `left:${Math.round(Math.min(rx, Wd - bwid - 8))}px;top:${Math.round(Hd * 0.36 + BTN + 22)}px;width:${bwid}px;height:${BTN + 8}px`;
      syncButtons();
    }
    function syncButtons() {
      const showHint = game && game.kind !== 'duel';
      hintBtn.style.display = showHint ? '' : 'none';
      hintBtn.innerHTML = `רמז ${hintsLeft}<small>עד ★</small>`;   // with a hint the win is one star: said on the button
      hintBtn.classList.toggle('off', !hintsLeft || phase !== 'human');
      popBtn.style.display = pop ? '' : 'none';
      popBtn.classList.toggle('on', popArmed);
      popBtn.classList.toggle('off', phase !== 'human' || !RL.popCols(b, turn).length);
    }
    const colAt = (x) => { if (!G) return -1; const c = Math.floor((x - G.bx) / G.cell); return c >= 0 && c < 7 ? c : -1; };
    const cellXY = (r, c) => ({ x: G.bx + c * G.cell, y: G.by + G.top + r * G.cell });

    /* ───────── the cards (DOM) ───────── */
    function openCard(kind, html, buttons, cls = '') {
      card = { kind, buttons };
      ov.innerHTML = `<div class="ar-card ${cls}">${html}</div>`; ov.classList.add('on');
      for (const btn of ov.querySelectorAll('[data-a]')) btn.addEventListener('click', () => { const f = buttons[btn.getAttribute('data-a')]; if (f) { sfx('ui'); f(); } });
      syncButtons();
    }
    function closeCard() { ov.classList.remove('on'); ov.innerHTML = ''; card = null; }
    function press(a) { if (card && card.buttons[a]) { const f = card.buttons[a]; sfx('ui'); f(); return true; } return false; }
    function showNew(list, done) {
      if (!list.length) { done(); return; }
      const k = list[0], C = CARDS[k]; shown.push('arba:' + k); phase = 'cards';
      openCard('new', `<span class="ar-new">חדש!</span><canvas width="${Math.round(150 * dpr)}" height="${Math.round(56 * dpr)}" style="width:150px;height:56px"></canvas><h2>${esc(C.name)}</h2><p>${esc(C.line)}</p><button type="button" class="ar-btn go" data-a="ok">הבנתי!</button>`,
        { ok: () => { closeCard(); showNew(list.slice(1), done); } });
      const c2 = ov.querySelector('canvas'); if (c2) { const q = c2.getContext('2d'); q.scale(dpr, dpr); const st = k === 'corner' ? [0, 3, 1] : k === 'rock' ? [2, 0, 1] : k === 'pop' ? [0, 1, 0] : [0, 1, 0, 1]; st.forEach((v, i) => drawStone(q, 75 - (st.length * 46) / 2 + i * 46 + 2, 6, 42, 42, v, { shimmer: k === 'pop' && i === 0 ? 0.5 : null })); }
      sfx('card');
    }

    /* ───────── starting a game ───────── */
    function startMatchGame() {
      const k = series.length;
      const starter = !S.boss ? S.first : (k % 2 === 0 ? S.first : (S.first === 'child' ? 'builder' : 'child'));
      game = { kind: 'match', starter, target: targetOf(S, starter), grade: S.grade, pref: S.pref, help: S.n <= 10 };
      pop = !!S.pop; resetBoard(RL.emptyBoard(), starter === 'child' ? ME : HIM);
      fp = turn;
      // ── u153 r1 ── (Gemini) when the builder opens, a clear tag "הבנאי מתחיל" before his first stone; in a boss series, when the
      // sides switch back to the child, "הפתיחה שלך"
      if (starter === 'builder') { startTag = { text: 'הבנאי מתחיל', sub: 'הוא מניח את האבן הראשונה', col: '#FFD9A0', t0: now() }; sfx('card'); }
      else if (S.boss && k > 0) startTag = { text: 'הפתיחה שלך', sub: 'את האבן הראשונה מניחים אתם', col: '#BFEFFF', t0: now() };
      else startTag = null;
      loop(++gid);
    }
    function startDuelGame() {
      const k = series.length, starter = k % 2 === 0 ? ME : HIM;
      game = { kind: 'duel', starter: starter === ME ? 'child' : 'builder', target: 0, help: false };
      resetBoard(RL.emptyBoard(), starter); fp = turn;
      loop(++gid);
    }
    function startPuzzle(p) {
      puzzle = p; pLeft = p.depth;
      game = { kind: 'puzzle', starter: 'child', target: 0, help: false };
      pop = !!p.pop; resetBoard(RL.boardFrom(p.board), ME); fp = ME;
      hintMark = null;
      loop(++gid);
    }
    function resetBoard(board, side) {
      b = board; turn = side; plies = 0; myMoves = [0, 0]; anim = null; winGlow = null; loseGlow = null; hintMark = null; popArmed = false; ghost = -1; drag = null;
      if (game.kind !== 'puzzle') { hintsLeft = 3; hintUsed = 0; }
      syncButtons();
    }

    /* ───────── the turn loop ───────── */
    async function loop(my) {
      const stale = () => !alive || my !== gid;
      while (!stale()) {
        if (paused || (phase === 'cards' && card)) { await wait(80); continue; }
        if (game.kind === 'puzzle') return puzzleTurn(my);
        const legal = RL.legalMoves(b, turn, pop);
        if (!legal.length || (pop && plies >= MAX_PLY_POP)) return endGame(null);
        let m;
        if (human(turn)) { phase = 'human'; syncButtons(); m = await new Promise((res) => { waitHuman = res; }); waitHuman = null; if (stale() || m == null) return; }
        else {
          if (plies === 0 && startTag && game.kind === 'match') { await wait(REDUCED ? 500 : TAG_MS - 300); if (stale()) return; }   // the tag first, then his stone
          m = await builderTurn(my);
        }
        if (stale() || m == null || m < 0) return;
        const res = await doMove(m, turn);
        if (stale()) return;
        if (res.winner != null) return endGame(res.winner, res);
        turn = 1 - turn; syncButtons();
      }
    }
    /** the builder's turn: the search in slices of ~5,000 nodes a frame, at least THINK_MS of "thinking" */
    function builderTurn(my) {
      phase = 'builder'; syncButtons();
      return new Promise((res) => {
        const P = Pos.from(b, HIM, pop, { ply: plies });
        const Sx = builderSearch(P, game.grade, game.pref, { fp });
        const t0 = now();
        think = { t0 };
        const tick = () => {
          if (!alive || my !== gid) { think = null; res(null); return; }
          if (paused) { setTimeout(tick, 60); return; }
          const done = Sx.step(SLICE);
          if (done && now() - t0 >= (REDUCED ? 150 : THINK_MS)) { think = null; res(Sx.result.move); return; }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }
    /** play move m (int) for side p, with its animation → rules.play's result */
    async function doMove(m, p) {
      const mv = RL.intMove(m);
      if (!RL.isLegal(b, mv, p, pop)) return { winner: null };
      phase = 'anim'; hintMark = null; popArmed = false; syncButtons();
      const before = b, my = gid, gone = () => !alive || my !== gid;
      const res = RL.play(b, mv, p);
      if (mv.t === 'd') {
        const dist = G.top + res.r * G.cell + G.cell * 0.3, a = 5200 * (G.cell / 50);
        const fall = REDUCED ? 30 : Math.max(120, 1000 * Math.sqrt((2 * dist) / a));
        anim = { kind: 'drop', c: mv.c, r: res.r, p, t0: now(), fall, dur: fall + (REDUCED ? 0 : 170) };
        b = res.b;
        await wait(fall);
        if (gone()) return res;
        sfx('thud', { mass: 0.45 }); haptic(12); makeDust(mv.c, res.r);
        await wait(anim ? anim.dur - fall : 0);
        if (gone()) return res;
      } else {
        anim = { kind: 'pop', c: mv.c, p, col: before.map((row) => row[mv.c]), t0: now(), dur: REDUCED ? 40 : 420 };
        sfx('whoosh'); haptic(16);
        await wait(anim.dur);
        if (gone()) return res;
        b = res.b; makeDust(mv.c, 5);
        sfx('thud', { mass: 0.6 });
      }
      anim = null; plies++;
      if (p === ME || (game.kind === 'duel')) myMoves[p]++;
      return res;
    }
    function makeDust(c, r) {
      const { x, y } = cellXY(r, c), n = REDUCED ? 4 : 12;
      for (let k = 0; k < n; k++) { const a = Math.PI + (k / (n - 1)) * Math.PI, v = 0.6 + hash(plies * 31 + k, 5) * 1.6; dust.push({ x: x + G.cell / 2, y: y + G.cell - 4, vx: Math.cos(a) * v * 1.6, vy: Math.sin(a) * v, t0: now(), life: 500 + 300 * hash(k, plies), s: 3 + 4 * hash(k + 9, plies) }); }
    }

    /* ───────── input ───────── */
    function humanTurnOpen() { return phase === 'human' && !paused && !card && waitHuman; }
    function humanMove(m) {
      if (!humanTurnOpen()) return false;
      const mv = RL.intMove(m);
      if (!RL.isLegal(b, mv, turn, pop)) { sfx('no'); haptic(6); return false; }
      const f = waitHuman; waitHuman = null; f(m); return true;
    }
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function popTarget(p) {   // the pointer is on your own bottom stone that you can pop → its column
      if (!pop || !G) return -1;
      const c = colAt(p.x), y0 = G.by + G.top + 5 * G.cell;
      return c >= 0 && p.y >= y0 - 4 && p.y <= y0 + G.cell + 8 && RL.canPop(b, c, turn) ? c : -1;
    }
    function onDown(e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (!humanTurnOpen()) return;
      const p = pt(e), c = colAt(p.x);
      if (c < 0) return;
      e.preventDefault();
      drag = { id: e.pointerId, c, x0: p.x, y0: p.y, popC: popTarget(p), still: true, done: false, timer: 0 };
      ghost = c;
      if (drag.popC >= 0) { const d = drag; d.timer = setTimeout(() => { if (drag === d && d.still && !d.done) { d.done = true; ghost = -1; drag = null; humanMove(7 + d.popC); } }, LONG_MS); }
      try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
    }
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const p = pt(e), c = colAt(p.x);
      if (Math.hypot(p.x - drag.x0, p.y - drag.y0) > 12) drag.still = false;
      if (c >= 0) { drag.c = c; ghost = c; }
      e.preventDefault();
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null; ghost = -1; clearTimeout(d.timer);
      if (d.done) return;
      const p = pt(e), c0 = colAt(p.x), c = c0 >= 0 ? c0 : d.c;
      if (popArmed) {   // "שליפה", then your stone; a touch elsewhere only cancels
        if (RL.canPop(b, c, turn)) { humanMove(7 + c); return; }
        popArmed = false; syncButtons(); sfx('no'); return;
      }
      if (b[0][c] >= 0) { sfx('no'); haptic(6); return; }   // a full column does not answer
      humanMove(c);
    }
    function onCancel(e) { if (drag && e.pointerId === drag.id) { clearTimeout(drag.timer); drag = null; ghost = -1; } }
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onCancel);
    popBtn.addEventListener('click', () => { if (phase !== 'human' || !RL.popCols(b, turn).length) { sfx('no'); return; } popArmed = !popArmed; sfx('ui'); syncButtons(); });
    hintBtn.addEventListener('click', () => { giveHint(); });
    function onKey(e) {
      if (!humanTurnOpen()) return;
      const k = e.key;
      if (k >= '1' && k <= '7') { const c = Number(k) - 1; humanMove(popArmed && RL.canPop(b, c, turn) ? 7 + c : c); e.preventDefault(); }
    }
    addEventListener('keydown', onKey);

    /* ───────── the hint (§2.7): it marks only the column ───────── */
    let hinting = false;
    function giveHint() {
      if (phase !== 'human' || !hintsLeft || !game || game.kind === 'duel' || hinting || hintMark) { sfx('no'); return; }
      const mark = (m) => {
        hinting = false;
        if (m < 0 || phase !== 'human') { sfx('no'); return; }
        hintsLeft--; hintUsed++; stats.hints++;
        hintMark = { m, t0: now() };
        sfx('chime'); haptic(8); syncButtons();
      };
      if (game.kind === 'puzzle') { const P = Pos.from(b, ME, pop); const ms = puzzleCorrectMoves(P, puzzle.kind === 'block' ? 'block' : 'win', pLeft); mark(ms.length ? ms[0] : -1); return; }
      // a match: the depth-8 search with the full evaluation, in slices like the builder's (the same cap)
      hinting = true;
      const P = Pos.from(b, turn, pop, { ply: plies }), Sx = startSearch(P, { depth: 8, full: true, fp }), my = gid;
      const tick = () => { if (!alive || my !== gid) { hinting = false; return; } if (Sx.step(SLICE)) mark(Sx.result.move); else requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }

    /* ───────── the puzzles (§2.5, §10.1.5) ───────── */
    async function puzzleTurn(my) {
      const kind = puzzle.kind === 'block' ? 'block' : 'win';
      const stale = () => !alive || my !== gid;
      while (!stale()) {
        phase = 'human'; syncButtons();
        const m = await new Promise((res) => { waitHuman = res; });
        waitHuman = null;
        if (stale() || m == null) return;
        const P = Pos.from(b, ME, pop);
        const right = puzzleCorrect(P, m, kind, pLeft);
        const res = await doMove(m, ME);
        if (stale()) return;
        if (right) {
          if (res.winner === ME || (kind === 'block' && pLeft === 1)) return puzzleSolved(res);
          pLeft--;
          phase = 'builder'; think = { t0: now() }; syncButtons();
          await wait(REDUCED ? 150 : THINK_MS + 150);
          think = null;
          if (stale()) return;
          const Q = Pos.from(b, HIM, pop);
          const r = puzzleReply(Q, kind, pLeft);
          if (r < 0) return puzzleSolved(res);
          const res2 = await doMove(r, HIM);
          if (stale()) return;
          if (res2.winner === ME) return puzzleSolved(res2);
          continue;
        }
        // a wrong move: the builder answers with his best, you see why, and the puzzle starts over (§2.5)
        phase = 'builder'; think = { t0: now() }; syncButtons();
        await wait(REDUCED ? 150 : THINK_MS);
        think = null;
        if (stale()) return;
        const Q = Pos.from(b, HIM, pop);
        const win = Q.dropWin();
        let r = win;
        if (r < 0) { const Sx = builderSearch(Q, 8, RL.ORDER, { fp: ME }); Sx.step(Infinity); r = Sx.result.move; }
        let res2 = { winner: null };
        if (r >= 0 && res.winner == null) res2 = await doMove(r, HIM);
        if (res2.winner === HIM) { loseGlow = { cells: res2.cells, t0: now() }; sfx('fail'); haptic(40); showBanner('הבנאי השלים נדבך', '#FFD9B0'); }
        else { sfx('no'); showBanner(kind === 'block' ? 'הבנאי עדיין מאיים' : 'לא תספיק', '#FFE7A0'); }
        await wait(REDUCED ? 1600 : 3200);   // long enough to see the builder's answer
        if (stale()) return;
        triesP++; stats.tries++;
        showBanner('נסו שוב', '#FFFFFF');
        resetBoard(RL.boardFrom(puzzle.board), ME); pLeft = puzzle.depth;
      }
    }
    function puzzleSolved(res) {
      phase = 'over'; syncButtons();
      if (res && res.winner === ME) { winGlow = { cells: res.cells, line: RL.fourLine(b, ME), t0: now() }; shake = { t0: now(), a: 5 }; }
      const grade = gradePuzzle({ solved: true, tries: triesP, hint: hintUsed });
      sfx(grade === 'perfect' ? 'perfect' : 'fanfare'); haptic(50);
      if (mode === 'free') {
        const old = stats.puzzles[puzzle.n]; const rank = { ok: 1, good: 2, perfect: 3 };
        if (!old || rank[grade] > rank[old]) stats.puzzles[puzzle.n] = grade;
        setTimeout(() => { if (!alive) return; celebrate(grade); openCard('solved', `<h2>${grade === 'perfect' ? 'מושלם!' : grade === 'good' ? 'טוב!' : 'פתרת!'}</h2><p>חידה ${puzzle.n}</p><button type="button" class="ar-btn go" data-a="back">לחידות</button>`, { back: () => { closeCard(); freeGrid(); } }); }, REDUCED ? 200 : 1100);
        return;
      }
      setTimeout(() => { if (!alive) return; celebrate(grade); finishCard(grade, { kind: 'puzzle' }); }, REDUCED ? 200 : 1100);
    }

    /* ───────── the end of a game ───────── */
    function endGame(winner, res) {
      phase = 'over'; syncButtons();
      const moves = myMoves[ME];
      if (winner != null) {
        const cells = res ? res.cells : RL.fourCells(b, winner), line = RL.fourLine(b, winner);
        if (human(winner)) { winGlow = { cells, line, t0: now() }; shake = { t0: now(), a: 6 }; sfx('m3win'); haptic(40); }
        else { loseGlow = { cells, t0: now() }; sfx('fail'); haptic(40); }
      } else { sfx('no'); showBanner('תיקו: החומה מלאה', '#FFFFFF'); }
      if (game.kind === 'duel') return duelEnd(winner);
      const rec = { won: winner === ME, lost: winner === HIM, moves, target: game.target, hint: hintUsed, starter: game.starter };
      stats.games.push(rec);
      if (S.boss) {
        series.push(rec);
        const w = series.filter((x) => x.won).length, l = series.filter((x) => x.lost).length;
        setTimeout(() => {
          if (!alive) return;
          if (!bossOver(series)) {
            openCard('between', `<h2>${rec.won ? 'ניצחת במשחק!' : rec.lost ? 'הבנאי ניצח במשחק' : 'תיקו'}</h2><p>הסדרה: <bdi dir="ltr">${w} : ${l}</bdi></p><p>במשחק הבא ${(series.length % 2 === 1) === (S.first === 'child') ? 'הבנאי מתחיל' : 'אתם מתחילים'}.</p><button type="button" class="ar-btn go" data-a="next">למשחק הבא</button>`,
              { next: () => { closeCard(); startMatchGame(); } });
            return;
          }
          const grade = gradeBoss(series);
          if (grade === 'fail') return loseCard(`הסדרה: ${LTR(`${w} : ${l}`)}`);
          celebrate(grade); finishCard(grade, { kind: 'boss', w, l });
        }, REDUCED ? 300 : 1500);
        return;
      }
      setTimeout(() => {
        if (!alive) return;
        const grade = gradeMatch({ won: winner === ME, moves, target: game.target, hint: hintUsed });
        if (grade === 'fail') return loseCard(winner == null ? 'תיקו: החומה מלאה' : 'הבנאי השלים נדבך');
        celebrate(grade); finishCard(grade, { kind: 'match', moves });
      }, REDUCED ? 300 : 1500);
    }
    function loseCard(line) {
      openCard('lose', `<h2>${esc(line)}</h2><p>אפשר לנסות שוב, בחינם.</p><button type="button" class="ar-btn go big" data-a="again">עוד פעם</button><button type="button" class="ar-btn out" data-a="out">יציאה</button>`, {
        again: () => { closeCard(); stats.tries++; series = []; startMatchGame(); },
        out: () => finish('fail', 'fail'),
      });
    }
    function celebrate(grade) {
      if (grade !== 'perfect' || !fx) return;
      try { fx.rays(true); for (let k = 0; k < (REDUCED ? 2 : 6); k++) setTimeout(() => { if (alive && fx) fx.burst(Wd * (0.15 + 0.14 * k), Hd * (0.25 + 0.2 * hash(k, 3)), { n: 34 }); }, k * 160); setTimeout(() => { if (fx) fx.rays(false); }, 2600); } catch (e) { /* the celebration never breaks the game */ }
      showBanner('מושלם!', GOLD, 46);
    }
    /** why a star is missing after a hint */
    const hintNote = (g0) => (!hintUsed ? '' : ` · השתמשתם ברמז, ולכן כוכב אחד${g0 === 'perfect' ? '. בלי רמז זה מושלם!' : g0 === 'good' ? '. בלי רמז זה טוב!' : ''}`);
    function finishCard(grade, info) {
      const head = { perfect: 'מושלם!', good: 'טוב!', ok: 'ניצחת!' }[grade] || '';
      let sub = '';
      if (info.kind === 'match') sub = `ניצחתם ב־${info.moves} מהלכים · היעד: ${game.target}${hintNote(gradeMatch({ won: true, moves: info.moves, target: game.target }))}`;
      else if (info.kind === 'boss') sub = `ניצחתם בסדרה ${LTR(`${info.w} : ${info.l}`)}`;
      else sub = `${triesP > 1 ? `פתרתם בניסיון ה־${triesP}` : 'פתרתם בניסיון הראשון'}${hintNote(gradePuzzle({ solved: true, tries: triesP }))}`;
      const F = FACTS[((fact % FACTS.length) + FACTS.length) % FACTS.length];
      stats.fact = F.id;
      openCard('win', `<h2>${head}</h2><p>${esc(sub)}</p><div class="ar-fact">${esc(F.he)}<i>${esc(F.ref)}</i></div><button type="button" class="ar-btn go" data-a="go">המשך</button>`, { go: () => finish('win', grade) });
    }

    /* ───────── two on one phone (§2.6): best of three, regular or PopOut; nothing is paid ───────── */
    const duelScore = [0, 0];
    function duelStart() {
      phase = 'cards';
      openCard('duel', `<h2>שניים על טלפון אחד</h2><p>הטוב משלושה. שחקן 1 באבנים הלבנות, שחקן 2 בזהובות.</p><div class="ar-row"><button type="button" class="ar-btn go" data-a="reg">רגיל</button><button type="button" class="ar-btn mid" data-a="pop">שליפה</button></div><button type="button" class="ar-btn out" data-a="out">יציאה</button>`,
        { reg: () => { closeCard(); pop = false; series = []; duelScore[0] = duelScore[1] = 0; startDuelGame(); }, pop: () => { closeCard(); pop = true; series = []; duelScore[0] = duelScore[1] = 0; startDuelGame(); }, out: () => finish('quit', null) });
    }
    function duelEnd(winner) {
      if (winner != null) duelScore[winner]++;
      series.push({ won: winner === ME, lost: winner === HIM });
      stats.duel = { last: { score: duelScore.slice(), pop } };
      setTimeout(() => {
        if (!alive) return;
        if (!bossOver(series)) { openCard('between', `<h2>${winner == null ? 'תיקו' : `שחקן ${winner + 1} השלים נדבך!`}</h2><p><bdi dir="ltr">${duelScore[0]} : ${duelScore[1]}</bdi></p><button type="button" class="ar-btn go" data-a="next">למשחק הבא</button>`, { next: () => { closeCard(); startDuelGame(); } }); return; }
        const w = duelScore[0] > duelScore[1] ? 'שחקן 1 ניצח!' : duelScore[1] > duelScore[0] ? 'שחקן 2 ניצח!' : 'תיקו!';
        showBanner(w, GOLD, 40);
        openCard('duelEnd', `<h2>${w}</h2><p><bdi dir="ltr">${duelScore[0]} : ${duelScore[1]}</bdi></p><button type="button" class="ar-btn go big" data-a="again">עוד דו־קרב</button><button type="button" class="ar-btn out" data-a="out">יציאה</button>`, { again: () => { closeCard(); duelStart(); }, out: () => finish('quit', null) });
      }, REDUCED ? 300 : 1400);
    }

    /* ───────── the free puzzles screen (after station 60) ───────── */
    function freeGrid() {
      phase = 'cards'; game = null; pop = false; b = RL.emptyBoard(); winGlow = loseGlow = null; syncButtons();
      const star = (gr) => ({ ok: '★', good: '★★', perfect: '★★★' }[gr] || '');
      openCard('free', `<h2>חידות חופשיות</h2><p>כל 30 החידות. בחרו אחת.</p><div class="ar-grid">${PUZZLES.map((p, i) => `<button type="button" data-a="p${p.n}" aria-label="חידה ${i + 1}">${i + 1}<small>${star(stats.puzzles[p.n]) || '&nbsp;'}</small></button>`).join('')}</div><button type="button" class="ar-btn out" data-a="out">יציאה</button>`,
        Object.fromEntries([...PUZZLES.map((p) => [`p${p.n}`, () => { closeCard(); triesP = 1; hintsLeft = 3; hintUsed = 0; startPuzzle(p); }]), ['out', () => finish('quit', null)]]), 'wide');
    }

    /* ───────── pause ───────── */
    pauseBtn.addEventListener('click', () => {
      if (paused || phase === 'cards' || card || !alive) return;
      paused = true; sfx('pause');
      const prev = card; void prev;
      ov.innerHTML = `<div class="ar-card"><h2>הפסקה</h2><p>${esc(title)}</p><button type="button" class="ar-btn go" data-a="go">המשך</button>${mode === 'free' || mode === 'duel' ? '' : '<button type="button" class="ar-btn mid" data-a="restart">התחל מחדש</button>'}<button type="button" class="ar-btn out" data-a="quit">יציאה</button></div>`;
      ov.classList.add('on');
      card = { kind: 'pause', buttons: {
        go: () => { paused = false; closeCard(); },
        restart: () => { paused = false; closeCard(); restart(); },
        quit: () => { paused = false; finish('quit', null); },
      } };
      for (const btn of ov.querySelectorAll('[data-a]')) btn.addEventListener('click', () => { const f = card && card.buttons[btn.getAttribute('data-a')]; if (f) { sfx('ui'); f(); } });
    });
    function restart() {
      gid++;
      if (waitHuman) { const f = waitHuman; waitHuman = null; f(null); }
      series = []; stats.tries++; think = null; anim = null;
      setTimeout(() => { if (!alive) return; if (mode === 'puzzle') { triesP++; startPuzzle(puzzle); } else startMatchGame(); }, 30);
    }

    function finish(outcome, grade) {
      if (!alive) return;
      alive = false; cancelAnimationFrame(raf);
      if (waitHuman) { const f = waitHuman; waitHuman = null; f(null); }
      removeEventListener('resize', onResize); removeEventListener('keydown', onKey);
      try { if (fx) fx.destroy(); } catch (e) { /* */ }
      try { root.removeChild(wrap); } catch (e) { /* gone */ }
      if (root.__arba) delete root.__arba;
      stats.moves = myMoves[ME]; stats.target = game ? game.target : 0;
      resolve({ outcome, grade, stats, shown });
    }
    const onResize = () => { if (alive) layout(); };
    addEventListener('resize', onResize);
    function showBanner(text, col = GOLD, size = 30) { banner = { text, col, size, t0: now() }; }
    function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

    /* ───────── drawing ───────── */
    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = now();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBack(g, Wd, Hd, t);
      let sx = 0, sy = 0;
      if (shake && !REDUCED) { const k = (t - shake.t0) / 320; if (k < 1) { sx = Math.sin(t / 22) * shake.a * (1 - k); sy = Math.cos(t / 27) * shake.a * 0.5 * (1 - k); } else shake = null; }
      g.save(); g.translate(sx, sy);
      drawBoard(t);
      g.restore();
      drawLeft(t);
      drawStartTag(t);
      drawBanner(t);
    }
    /** ── u153 r1 ── the "who opens" tag: a big pill over the board for TAG_MS (it grows in, holds, fades) */
    function drawStartTag(t) {
      if (!startTag || !G) return;
      const k = (t - startTag.t0) / (REDUCED ? 900 : TAG_MS);
      if (k >= 1 || plies > 1) { startTag = null; return; }
      const a = k < 0.12 ? k / 0.12 : k > 0.8 ? (1 - k) / 0.2 : 1, sc = REDUCED ? 1 : 0.85 + 0.15 * ease(k * 6);
      const cx = G.bx + G.bw / 2, cy = G.by + G.bh * 0.42;
      g.save(); g.globalAlpha = Math.max(0, a); g.translate(cx, cy); g.scale(sc, sc);
      g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const fs = Math.max(22, Math.round(G.cell * 0.56)), fs2 = Math.max(13, Math.round(G.cell * 0.3));
      g.font = `900 ${fs}px ${SERIF}`; const w1 = g.measureText(startTag.text).width; g.font = `700 ${fs2}px ${FONT}`; const w2 = g.measureText(startTag.sub).width;
      const w = Math.min(G.bw - 8, Math.max(w1, w2) + 44), h = fs + fs2 + 26;
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18;
      const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, 'rgba(70,44,20,.96)'); gr.addColorStop(1, 'rgba(36,22,10,.96)');
      g.fillStyle = gr; rrect(g, -w / 2, -h / 2, w, h, h / 2.4); g.fill(); g.shadowBlur = 0;
      g.strokeStyle = startTag.col; g.lineWidth = 3; rrect(g, -w / 2, -h / 2, w, h, h / 2.4); g.stroke();
      g.font = `900 ${fs}px ${SERIF}`; g.fillStyle = startTag.col; g.fillText(startTag.text, 0, -fs2 / 2 - 2);
      g.font = `700 ${fs2}px ${FONT}`; g.fillStyle = 'rgba(255,241,208,.9)'; g.fillText(startTag.sub, 0, fs / 2 + 4);
      g.restore();
    }
    function drawBoard(t) {
      const { bx, by, bw, bh, cell, top } = G;
      drawWall(g, bx, by, bw, bh, cell, top);
      const helpOn = game && game.help && phase === 'human' && turn === ME;
      const threatsNow = helpOn ? RL.threatCols(b, HIM) : [];
      // the auto help (stations 1–10, §2.7): the legal columns lit; the builder's immediate threat flashes orange
      if (helpOn) for (let c = 0; c < 7; c++) if (b[0][c] < 0) { g.fillStyle = 'rgba(255,240,200,.08)'; rrect(g, bx + c * cell + 2, by + top, cell - 4, cell * 6, 8); g.fill(); }
      for (const c of threatsNow) {
        const a = 0.25 + 0.2 * Math.sin(t / 140);
        g.fillStyle = `rgba(255,140,30,${a})`; rrect(g, bx + c * cell + 2, by + top, cell - 4, cell * 6, 8); g.fill();
        g.strokeStyle = 'rgba(255,160,40,.95)'; g.lineWidth = 3; rrect(g, bx + c * cell + 2, by + top, cell - 4, cell * 6, 8); g.stroke();
      }
      // sockets and stones
      const shimmerOn = pop && phase === 'human' && human(turn);
      for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
        const { x, y } = cellXY(r, c);
        drawSocket(g, x, y, cell);
        if (anim && anim.c === c) continue;
        const v = b[r][c];
        if (v < 0) continue;
        const inW = winGlow && winGlow.cells.some(([wr, wc]) => wr === r && wc === c);
        const inL = loseGlow && loseGlow.cells.some(([wr, wc]) => wr === r && wc === c);
        const sh = shimmerOn && r === 5 && v === turn && RL.canPop(b, c, turn) ? (t / 1100 + c * 0.13) : null;
        drawStone(g, x + 4, y + 4, cell - 8, cell - 8, v, { glow: inW && (REDUCED || Math.sin(t / 160) > -0.3), shimmer: sh });
        if (inL) { g.strokeStyle = 'rgba(255,200,140,.85)'; g.lineWidth = 3; rrect(g, x + 2, y + 2, cell - 4, cell - 4, cell * 0.16); g.stroke(); }
      }
      // ── u153 r1 ── under each stone you may pop, a small breathing cyan chevron: "it comes out downwards"
      if (shimmerOn && !anim) {
        const yb = by + bh + 2, room = Math.min(14, Math.max(6, Hd - yb - 2));
        for (let c = 0; c < 7; c++) {
          if (!RL.canPop(b, c, turn)) continue;
          const a = 0.75 + 0.25 * Math.sin(t / 180 + c * 0.6), cx = bx + c * cell + cell / 2, hw = Math.min(10, cell * 0.2);
          g.save(); g.strokeStyle = `rgba(140,232,255,${a})`; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(110,225,255,.9)'; g.shadowBlur = 8;
          g.beginPath(); g.moveTo(cx - hw, yb + 1); g.lineTo(cx, yb + room * 0.8); g.lineTo(cx + hw, yb + 1); g.stroke(); g.restore();
        }
      }
      // the animated column
      if (anim) {
        const k = t - anim.t0;
        for (let r = 0; r < 6; r++) {
          const { x, y } = cellXY(r, anim.c);
          if (anim.kind === 'drop') {
            const v = b[r][anim.c];
            if (r === anim.r) {
              let yy;
              if (k < anim.fall) { const q = k / anim.fall; yy = by + (top - cell) * 0.5 + (y - by - (top - cell) * 0.5) * q * q; }
              else { const q = (k - anim.fall) / Math.max(1, anim.dur - anim.fall); yy = y - Math.sin(Math.min(1, q) * Math.PI) * cell * 0.12; }
              drawStone(g, x + 4, yy + 4, cell - 8, cell - 8, anim.p);
            } else if (v >= 0) drawStone(g, x + 4, y + 4, cell - 8, cell - 8, v);
          } else {   // a pop: the bottom stone slides out and fades, the rest fall one row
            const q = ease(k / anim.dur), v = anim.col[r];
            if (v < 0) continue;
            if (r === 5) drawStone(g, x + 4, y + 4 + q * cell * 0.7, cell - 8, cell - 8, v, { alpha: 1 - q });
            else drawStone(g, x + 4, y + 4 + q * cell, cell - 8, cell - 8, v);
          }
        }
      }
      // the gold line of a whole course
      if (winGlow && winGlow.line) {
        const [a, z] = winGlow.line, q = REDUCED ? 1 : ease((t - winGlow.t0) / 500);
        const A = cellXY(a[0], a[1]), Z = cellXY(z[0], z[1]);
        const ax = A.x + cell / 2, ay = A.y + cell / 2, zx = Z.x + cell / 2, zy = Z.y + cell / 2;
        g.save(); g.strokeStyle = 'rgba(255,214,90,.95)'; g.lineWidth = Math.max(4, cell * 0.12); g.lineCap = 'round'; g.shadowColor = 'rgba(255,230,140,.9)'; g.shadowBlur = 12;
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + (zx - ax) * q, ay + (zy - ay) * q); g.stroke(); g.restore();
      }
      // the ghost stone while dragging, the hint's mark, the threat label
      if (ghost >= 0 && phase === 'human') {
        const x = bx + ghost * cell;
        const pv = popArmed ? null : turn;
        if (pv != null) drawStone(g, x + 6, by + 2, cell - 12, top - 4, pv, { alpha: 0.6 });
        g.fillStyle = 'rgba(255,255,255,.10)'; rrect(g, x + 2, by + top, cell - 4, cell * 6, 8); g.fill();
      }
      if (hintMark) {
        const m = hintMark.m, c = m % 7, x = bx + c * cell, a = 0.55 + 0.35 * Math.sin((t - hintMark.t0) / 150);
        g.save(); g.strokeStyle = `rgba(255,220,80,${a})`; g.lineWidth = 4; rrect(g, x + 2, by + top, cell - 4, cell * 6, 8); g.stroke();
        g.fillStyle = `rgba(255,220,80,${a})`; g.beginPath(); g.moveTo(x + cell / 2 - cell * 0.2, by + top * 0.2); g.lineTo(x + cell / 2 + cell * 0.2, by + top * 0.2); g.lineTo(x + cell / 2, by + top * 0.9); g.closePath(); g.fill(); g.restore();
      }
      if (threatsNow.length) {
        const c = threatsNow[0], x = bx + c * cell + cell / 2;
        g.save(); g.font = `800 ${Math.max(11, Math.round(cell * 0.26))}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const txt = 'הבנאי מאיים כאן', w = g.measureText(txt).width + 12, xx = Math.min(Math.max(x, bx + w / 2), bx + bw - w / 2);
        g.fillStyle = 'rgba(255,140,30,.95)'; rrect(g, xx - w / 2, by + 2, w, top - 6, 8); g.fill();
        g.fillStyle = '#2A1400'; g.fillText(txt, xx, by + top / 2); g.restore();
      }
      // dust
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i], k = (t - d.t0) / d.life;
        if (k >= 1) { dust.splice(i, 1); continue; }
        g.fillStyle = `rgba(226,206,160,${0.7 * (1 - k)})`; g.beginPath(); g.arc(d.x + d.vx * k * 40, d.y + d.vy * k * 26, d.s * (1 + k), 0, Math.PI * 2); g.fill();
      }
    }
    function linesOf(words, maxW) {
      const out = []; let line = '';
      for (const w of words) { const t2 = line ? line + ' ' + w : w; if (g.measureText(t2).width > maxW && line) { out.push(line); line = w; } else line = t2; }
      if (line) out.push(line);
      return out;
    }
    /** ── u153 r1 ── balanced lines: the same number of lines as the greedy wrap, but as even as possible (no lone last word) */
    function wrapText(txt, x, y, maxW, lh) {
      const words = String(txt).split(' ');
      let lines = linesOf(words, maxW);
      if (lines.length > 1) {
        let lo = maxW * 0.4, hi = maxW;
        for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (linesOf(words, mid).length <= lines.length) hi = mid; else lo = mid; }
        lines = linesOf(words, hi);
      }
      let yy = y;
      for (const l of lines) { g.fillText(l, x, yy); yy += lh; }
      return yy;
    }
    function drawLeft(t) {
      const L = G.left, cx = L / 2;
      g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'top';
      const s = Math.min(1.1, Math.max(0.62, L / 150)), bh = 100 * s;
      if (!game || game.kind !== 'duel') drawBuilder(g, cx + 6 * s, Hd - bh * 0.75 - 6, s, t, { think: !!think, cheer: !!loseGlow });
      let y = 10;
      g.fillStyle = '#FFF1D0'; g.font = `900 ${Math.round(14 * Math.min(1.15, s + 0.2))}px ${SERIF}`;
      const head = game && game.kind === 'duel' ? 'שניים על טלפון אחד' : mode === 'free' ? 'חידות חופשיות' : S ? `תחנה ${S.n}` : '';
      y = wrapText(head, cx, y, L - 14, 18);
      g.font = `700 13px ${FONT}`;
      if (game && game.kind === 'match') {
        // the target, softly (§10.1.2): never a countdown, never red
        g.fillStyle = 'rgba(255,241,208,.85)';
        y = wrapText(`היעד שלך: ${game.target} מהלכים · מושלם`, cx, y + 4, L - 14, 16);
        drawMeter(g, 12, y + 12, L - 24, 10, myMoves[ME], game.target);
        g.fillStyle = 'rgba(255,241,208,.8)'; g.fillText(`מהלכים: ${myMoves[ME]}`, cx, y + 28);
        y += 48;
        if (S.boss) { g.fillStyle = GOLD; g.font = `900 16px ${FONT}`; g.fillText(`הסדרה ${LTR(`${series.filter((x) => x.won).length} : ${series.filter((x) => x.lost).length}`)}`, cx, y); y += 22; g.font = `700 13px ${FONT}`; }
        g.fillStyle = 'rgba(255,241,208,.75)'; g.fillText(game.starter === 'child' ? 'הפתיחה שלך' : 'הבנאי פותח', cx, y); y += 18;
      } else if (game && game.kind === 'puzzle') {
        g.fillStyle = '#FFF1D0';
        y = wrapText(puzzleLine(puzzle), cx, y + 4, L - 16, 17);
        g.fillStyle = 'rgba(255,241,208,.75)'; g.fillText(`מהלכים שנותרו: ${pLeft}`, cx, y + 4); y += 22;
        if (triesP > 1) { g.fillText(`ניסיון ${triesP}`, cx, y); y += 18; }
      } else if (game && game.kind === 'duel') {
        g.fillStyle = GOLD; g.font = `900 18px ${FONT}`; g.fillText(LTR(`${duelScore[0]} : ${duelScore[1]}`), cx, y + 6); y += 32;
        g.font = `800 14px ${FONT}`;
        for (const p of [0, 1]) {
          drawStone(g, L - 38, y, 24, 24, p);
          g.fillStyle = turn === p && phase === 'human' ? GOLD : 'rgba(255,241,208,.7)'; g.textAlign = 'right'; g.fillText(`שחקן ${p + 1}${turn === p && phase === 'human' ? ' · תורך' : ''}`, L - 46, y + 5); g.textAlign = 'center';
          y += 32;
        }
      }
      if (game && game.kind !== 'duel' && phase === 'human') { g.fillStyle = '#BFEFFF'; g.font = `800 13px ${FONT}`; g.fillText(popArmed ? 'עכשיו: אבן שלך למטה' : 'התור שלך', cx, y + 2); }
      if (think) { g.fillStyle = 'rgba(255,241,208,.85)'; g.font = `700 13px ${FONT}`; g.fillText('הבנאי חושב…', cx, y + 2); }
      g.restore();
    }
    function drawBanner(t) {
      if (!banner) return;
      const k = (t - banner.t0) / 1500;
      if (k >= 1) { banner = null; return; }
      const a = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1, sc = 0.8 + 0.2 * ease(k * 4);
      g.save(); g.globalAlpha = Math.max(0, a); g.translate(Wd / 2, Hd * 0.18); g.scale(sc, sc);
      g.font = `900 ${banner.size}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
      g.lineWidth = 6; g.strokeStyle = 'rgba(40,20,4,.85)'; g.strokeText(banner.text, 0, 0); g.fillStyle = banner.col; g.fillText(banner.text, 0, 0);
      g.restore();
    }

    /* ───────── the robot's hook ───────── */
    root.__arba = {
      get state() {
        return {
          mode, n: S ? S.n : null, phase, paused, card: card ? card.kind : null, cardButtons: card ? Object.keys(card.buttons) : [],
          board: RL.boardStr(b), turn, pop, popArmed, plies, moves: myMoves[ME], target: game ? game.target : 0, starter: game ? game.starter : null,
          hints: hintsLeft, hintMark: hintMark ? hintMark.m : null, series: series.map((x) => (x.won ? 'w' : x.lost ? 'l' : 'd')), tries: stats.tries,
          puzzleLeft: game && game.kind === 'puzzle' ? pLeft : null, legal: game ? RL.legalMoves(b, turn, pop).map(RL.moveInt) : [],
          threats: RL.threatCols(b, HIM), over: phase === 'over',
        };
      },
      /** drop in column c as the human whose turn it is → true when taken */
      play: (c) => humanMove(c),
      /** pop your own bottom stone in column c */
      pop: (c) => humanMove(7 + c),
      hint: () => { giveHint(); return hintMark ? hintMark.m : null; },   // (a match's hint arrives a few frames later: read state.hintMark)
      /** press a button on the open card ('ok', 'next', 'again', 'out', 'go', 'reg', 'pop', 'p12', …) */
      press: (a) => press(a),
      pause: () => pauseBtn.click(),
      layout: () => ({ Wd, Hd, ...G, cols: Array.from({ length: 7 }, (_, c) => ({ x: G.bx + c * G.cell, w: G.cell, y: G.by, h: G.bh })), pause: pauseBtn.getBoundingClientRect(), hint: hintBtn.getBoundingClientRect(), popBtn: popBtn.getBoundingClientRect() }),
    };

    layout();
    raf = requestAnimationFrame(frame);
    if (mode === 'duel') { duelStart(); return; }
    if (mode === 'free') { freeGrid(); return; }
    const list = featuresOf(S).filter((k) => !seen.includes('arba:' + k));
    const go = () => { phase = 'ready'; sfx('start'); if (mode === 'puzzle') startPuzzle(S.puzzle); else startMatchGame(); };
    showNew(list, go);
    void titleOf;
  });
}
