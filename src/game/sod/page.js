/* ── s173 (build 173) ── sod/page.js — the prototype's OWN light page (dist/sod.html, tools/s173/build-page.mjs): the grey chamber and
 * the player's own hero (the four heroes' Meshy files, dmuyot/gibor.js), no Temple world — for a child's phone and for the reviewers.
 * The game's own link is /v/173/#sod=slab (main.js). ── /s173 ── */
import Y86 from '../../../assets/dmuyot/86-yeled-v1.glb';
import Y88 from '../../../assets/dmuyot/88-yeled-kehe-v1.glb';
import Y89 from '../../../assets/dmuyot/89-yalda-a-v1.glb';
import Y90 from '../../../assets/dmuyot/90-yalda-b-v1.glb';
import W87 from '../../../assets/dmuyot/87-banai-chason-v1.glb';
import W01 from '../../../assets/dmuyot/01-naar-avoda.glb';
import W05 from '../../../assets/dmuyot/05-naar-zakan-avoda.glb';
import { startSod } from './index.js';
globalThis.__DMUT_FILES = { yeled: Y86, 'yeled-kehe': Y88, 'yalda-a': Y89, 'yalda-b': Y90,
  // stage 2: the 1981 bucket chain's workers (stand-ins: generic work figures, ⚑ 80s work clothes need ירון's OK)
  'banai-chason': W87, 'naar-avoda': W01, 'naar-zakan-avoda': W05 };
if (!/^#sod/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search + '#sod=slab'); } catch (e) { /* */ } }
startSod({ hash: location.hash || '#sod=slab', onExit: () => location.reload() });
