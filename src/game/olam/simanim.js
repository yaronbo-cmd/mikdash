/* ── tzevet-4 ── olam/simanim.js — our own small signs instead of foreign emoji (R18, R44: a church, a shrine gate, a nine branched
   lamp, a tower crane, a supermarket trolley, a yellow hard hat…). One colour font of our drawings (tools/simanim) joins the page's own
   letter families for those characters only, so every screen, button and drawn board changes at once and no text is touched.
   ?simanim=0 = the emoji as before. */
import { WOFF2, RANGE } from './simanim-font.js';
const off = () => { try { return /[?&#]simanim=0\b/.test(location.search + location.hash); } catch (e) { return false; } };
export const SIMANIM = !off();
/* the altar and a grave marked with lime have no emoji of their own */
export const KEVER = SIMANIM ? '\uE0A2' : '⚱';
export const ALTAR = SIMANIM ? '\uE0A1' : '⛩';
if (SIMANIM && typeof document !== 'undefined') {
  try {
    const st = document.createElement('style');
    st.textContent = ['Heebo', 'Frank Ruhl Libre'].map((f) => `@font-face{font-family:"${f}";font-weight:100 900;src:url(data:font/woff2;base64,${WOFF2}) format("woff2");unicode-range:${RANGE}}`).join('');
    document.head.appendChild(st);
    // a drawn board does not wait for a font: ask for it now
    for (const f of ['Heebo', 'Frank Ruhl Libre']) for (const w of [400, 700]) document.fonts.load(`${w} 20px "${f}"`, '\u26E9').catch(() => {});
  } catch (e) { /* no fonts here: the emoji stay */ }
}
