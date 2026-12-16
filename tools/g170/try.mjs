import { playRound } from './robot.mjs';
for (const kind of ['perfect','normal','newbie','hold','idle']) for (const seed of [1,2,3]) {
  const { sum, W } = playRound({ kind, seed });
  console.log(kind, seed, JSON.stringify(sum), W.st.entries.map(e=>e.wave[0]+e.pts+':'+e.gs.map(g=>g[0]).join('')).join(' '), 'land', W.st.landings.map(l=>(l.high?'H':'h')+l.res+l.dev).join(' '));
}
