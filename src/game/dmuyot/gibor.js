/* ── m168h (build 168) ── dmuyot/gibor.js — WHO the player is (ירון 15.12 16:52–16:56, docs/specs/shlav-b-giborim-he.md):
 * the hero is the boy 86 ("yeled"); in the same style a dark-skinned boy (88) and two girls (89 light, 90 dark).
 * No child in priestly garments: in the service (Phase B) the hero is twenty, the same face grown up, in bigdei kehuna,
 * light (91) or dark (92) — chosen AUTOMATICALLY by the hero's skin, also for a girl (she enters the offering track as the
 * young kohen and is herself again when she leaves; nothing to re-choose).
 *   giborA() → the figure while building (stages, camp) · giborB() → the young kohen in the shift
 *   ?gibor=yeled|yeled-kehe|yalda-a|yalda-b (or the old 'naar-avoda') · localStorage 'mikdash.gibor' (the choice screen, later)
 * ── /m168h ── */
export const GIBORIM = Object.freeze({
  yeled: { he: 'הגיבור', kohen: 'kohen-tzair-bahir' },
  'yeled-kehe': { he: 'הגיבור, עור כהה', kohen: 'kohen-tzair-kehe' },
  'yalda-a': { he: 'הגיבורה', kohen: 'kohen-tzair-bahir', female: true },
  'yalda-b': { he: 'הגיבורה, עור כהה', kohen: 'kohen-tzair-kehe', female: true },
});
const DEF = 'yeled';

function wanted() {
  let v = null;
  try { v = new URLSearchParams(location.search).get('gibor') || new URLSearchParams((location.hash || '').replace(/^#/, '').replace(/#/g, '&')).get('gibor'); } catch (e) { /* */ }
  if (!v) { try { v = localStorage.getItem('mikdash.gibor'); } catch (e) { /* */ } }
  return v || DEF;
}

/** the figure id while building; an unknown value falls back to the hero; 'naar-avoda' = the old teen (kept behind the switch) */
export function giborA() { const v = wanted(); return GIBORIM[v] || v === 'naar-avoda' ? v : DEF; }

/** the young kohen of the service: by the hero's skin (the old teen keeps the old 'naar-kehuna') */
export function giborB() { const v = giborA(); return v === 'naar-avoda' ? 'naar-kehuna' : GIBORIM[v].kohen; }

export function setGibor(id) { if (!GIBORIM[id]) return false; try { localStorage.setItem('mikdash.gibor', id); } catch (e) { /* */ } return true; }
