/* ── build 145 ── h145/tablet3.js — the warning tablet's face (spec shlav-03 nusach 15 §3.2): the whole inscription cut in the stone, and
 * only the word the child painted red (§2 "רק החריצים של המילה שהילד צבע נעשים אדומים"). The text is the complete tablet's seven
 * lines (CIIP, Jerusalem no. 2; the letter-by-letter check against the photographs is the gate the spec keeps open, §3.2). Shared by
 * the world (h145/world3.js: the six pillars as built) and the act (h145/act-ot.js: the lines round the word being painted). */
export const INSCRIPTION = Object.freeze([
  'ΜΗΘΕΝΑ ΑΛΛΟΓΕΝΗ ΕΙΣΠΟ',
  'ΡΕΥΕΣΘΑΙ ΕΝΤΟΣ ΤΟΥ ΠΕ',
  'ΡΙ ΤΟ ΙΕΡΟΝ ΤΡΥΦΑΚΤΟΥ ΚΑΙ',
  'ΠΕΡΙΒΟΛΟΥ ΟΣ Δ ΑΝ ΛΗ',
  'ΦΘΗ ΕΑΥΤΩΙ ΑΙΤΙΟΣ ΕΣ',
  'ΤΑΙ ΔΙΑ ΤΟ ΕΞΑΚΟΛΟΥ',
  'ΘΕΙΝ ΘΑΝΑΤΟΝ',
]);
/** where a tablet's word stands in the text: its line and the word as cut there */
export function wordPlace(word) {
  for (let i = 0; i < INSCRIPTION.length; i++) { const L = INSCRIPTION[i], j = L.split(' ').indexOf(word); if (j >= 0) return { line: i, word }; }
  return { line: 3, word };
}
const STONE = '#E7DCC6', CUT = '#6E6250', CUT_HI = '#F6EEDD', RED = '#B8141A';
/** the tablet as it stands in the world: w × h canvas px; o: { word, red (painted), stains: [{ u, len, dry, gone }] } */
export function paintTablet(cv, o = {}) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = STONE; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(120,100,70,.07)'; for (let i = 0; i < 90; i++) g.fillRect((i * 97) % W, (i * 53) % H, 3, 2);
  g.strokeStyle = 'rgba(90,80,60,.5)'; g.lineWidth = Math.max(2, W * 0.006); g.strokeRect(W * 0.03, H * 0.04, W * 0.94, H * 0.92);
  const n = INSCRIPTION.length, lh = (H * 0.84) / n, px = Math.round(lh * 0.62), wp = o.word ? wordPlace(o.word) : null;
  g.font = `600 ${px}px "Times New Roman", Georgia, serif`; g.textBaseline = 'middle'; g.direction = 'ltr';
  for (let i = 0; i < n; i++) {
    const L = INSCRIPTION[i], y = H * 0.1 + lh * (i + 0.5), tw = g.measureText(L).width, x0 = W * 0.06, sx = Math.min(1, (W * 0.88) / tw);
    g.save(); g.translate(x0, y); g.scale(sx, 1);
    g.fillStyle = CUT_HI; g.fillText(L, 1.5, 1.5); g.fillStyle = CUT; g.fillText(L, 0, 0);
    if (wp && wp.line === i && o.red) {
      const words = L.split(' '), k = words.indexOf(wp.word), pre = words.slice(0, k).join(' ') + (k > 0 ? ' ' : ''), x = g.measureText(pre).width, ww = g.measureText(wp.word).width;
      g.fillStyle = RED; g.fillText(wp.word, x, 0);
      for (const s of o.stains || []) { if (s.gone && s.cleaned !== 'dry') continue; const sx2 = x + ww * (s.u || 0.5); g.fillStyle = s.gone ? 'rgba(255,250,235,.85)' : s.dry ? '#8E2A22' : '#C8181E'; g.fillRect(sx2 - 2, px * 0.4, 4, Math.max(4, (s.len || 0.3) * lh * 2)); }
    }
    g.restore();
  }
  return cv;
}
