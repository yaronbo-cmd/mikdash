import { createStage } from '../../src/game/base141/look3d.js';
import * as C from '../../src/game/base141/catalog.js';
const set = location.hash.slice(1) || 'looks';
const items = set === 'looks' ? C.LOOKS.map((l) => ({ look: l, outfit: { body: 'base-tunic', head: 'base-band' }, tool: null, fin: {}, vars: {} }))
  : [['ragil'], ['mehudar'], ['mofet']].flatMap(([f], fi) => C.TOOLS.concat(C.TOOLS).slice(fi * 4, fi * 4 + 4).map((t, i) => ({ look: C.LOOKS[i * 2 + fi], outfit: { body: i === 2 ? 'excel-01' : 'base-tunic', head: ['base-band', 'wear-1-3', 'excel-02'][i % 3], apron: 'wear-1-1', feet: 'wear-1-4', hands: i === 1 ? 'wear-1-2' : null, arms: i === 0 ? 'wear-0-2' : null, back: 'wear-0-1', hip: 'wear-0-3', waist: i === 1 ? 'excel-03' : 'wear-0-4' }, tool: t.id, fin: { [t.id]: f }, vars: { 'base-band': 'v-band-tchelet' } })));
document.body.style.cssText = 'margin:0;display:grid;grid-template-columns:repeat(6,200px);background:#333';
let n = 0;
for (const it of items) { const c = document.createElement('canvas'); c.style.cssText = 'width:200px;height:260px'; document.body.appendChild(c); const s = createStage(c, { drag: false, yaw: set === 'looks' ? 0.3 : -0.7 }); s.ready.then(() => { s.set(it); if (++n === items.length) setTimeout(() => (window.done = 1), 1500); }); }
