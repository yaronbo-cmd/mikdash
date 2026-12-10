// מימוש ייחוס ב־JavaScript של PCG32 (XSH-RR 64/32) למזג האוויר של עוטף ירושלים (אפיון 7.5).
// קובץ בדיקה בלבד (כמו הפותרים); המודול של המשחק, src/otef/weather.js, ייכתב בגל הבנייה ויעבור את אותם וקטורים.
// הרצה: node tools/otef/pcg32.mjs   (משווה לווקטורים ש־pcg_vectors.py מדפיס)
const M = (1n << 64n) - 1n, MUL = 6364136223846793005n;
export function pcg32(initstate, initseq) {
  let state = 0n; const inc = ((BigInt(initseq) << 1n) | 1n) & M;
  const next = () => {
    const old = state; state = (old * MUL + inc) & M;
    const xs = Number((((old >> 18n) ^ old) >> 27n) & 0xFFFFFFFFn), rot = Number(old >> 59n);
    return ((xs >>> rot) | (xs << ((-rot) & 31))) >>> 0;
  };
  next(); state = (state + BigInt(initstate)) & M; next();
  return next;
}
export const weatherR = (W) => pcg32(W, 0x77656174)() % 10000;
const EXPECT = { 0: 3514, 1: 2067, 8208: 5558, 8209: 8761, 10000: 6161 };
if (pcg32(42, 54)() !== 0xa15c02b7) throw new Error('standard vector failed');
for (const [w, r] of Object.entries(EXPECT)) {
  const got = weatherR(Number(w));
  if (got !== r) throw new Error(`W=${w}: got ${got}, expected ${r}`);
}
console.log('OK pcg32.mjs: 5 וקטורים זהים לפייתון, ווקטור התקן עובר');
