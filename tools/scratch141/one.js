import { createStage } from '../../src/game/base141/look3d.js';
import * as C from '../../src/game/base141/catalog.js';
const [yaw, tool, f] = (location.hash.slice(1) || '0,tool-1-1,mofet').split(',');
const c = document.createElement('canvas'); c.style.cssText = 'width:500px;height:500px'; document.body.style.margin = 0; document.body.style.background = '#333'; document.body.appendChild(c);
const s = createStage(c, { drag: false, yaw: +yaw, dist: 8 });
s.ready.then(() => { s.set({ look: C.LOOKS[0], outfit: { body: 'base-tunic', head: 'base-band', apron: 'wear-1-1', feet: 'wear-1-4' }, tool, fin: { [tool]: f }, vars: {} }); setTimeout(() => (window.done = 1), 1500); });
s.ready.then(() => { const m = s.model; m.updateMatrixWorld(true); const o = {}; const THREEv = m.position.constructor; m.traverse((n) => { if (/^(head|chest|spine|hips|hand\.r|handslot\.r|foot\.l|upperarm\.l|hand\.l)$/.test(n.name)) { const v = new THREEv(); n.getWorldPosition(v); m.worldToLocal(v); const sc = new THREEv(); n.getWorldScale(sc); o[n.name] = [v.x, v.y, v.z, sc.x].map((q) => +q.toFixed(2)); } }); window.bones = o; });
