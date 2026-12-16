/* ── g170 (build 170) ── golshim/page.js — the prototype's OWN light page (dist/golshim.html, tools/g170/build-page.mjs): only the
 * sea and the four Meshy figures it shows (the four heroes, the builder, two pilgrims as sailors and porters), no Temple world —
 * for a cheap phone's frame-rate test and for the reviewers. The game's own link is /v/170/#golshim=proto (main.js). ── /g170 ── */
import Y86 from '../../../assets/dmuyot/86-yeled-v1.glb';
import Y88 from '../../../assets/dmuyot/88-yeled-kehe-v1.glb';
import Y89 from '../../../assets/dmuyot/89-yalda-a-v1.glb';
import Y90 from '../../../assets/dmuyot/90-yalda-b-v1.glb';
import F83 from '../../../assets/dmuyot/83-ole-regel-kehe-v1.glb';
import F84 from '../../../assets/dmuyot/84-ole-regel-zaken-v1.glb';
import F87 from '../../../assets/dmuyot/87-banai-chason-v1.glb';
import { startGolshim } from './index.js';
globalThis.__DMUT_FILES = { yeled: Y86, 'yeled-kehe': Y88, 'yalda-a': Y89, 'yalda-b': Y90, 'ole-regel-kehe': F83, 'ole-regel-zaken': F84, 'banai-chason': F87 };
if (!/^#golshim/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search + '#golshim=proto'); } catch (e) { /* */ } }
startGolshim({ hash: location.hash || '#golshim=proto', onExit: () => location.reload() });
