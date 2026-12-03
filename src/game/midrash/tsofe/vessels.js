/* ── m147 גל 1 ── tsofe/vessels.js — the five vessels of wave 1 for the 3D viewer (spec §4): low-poly, built from primitives on the
 * world's Three.js, in amot (1 unit = 1 amah; the menorah in tefachim/6). Every part a child can tap names ONE verified item of
 * group 2 (content.js): its name, its two lines and its source come from that item, so nothing here says more than the item.
 * Where the source does not fix a shape (the branches' line, the kiyor's stand, the mochani) the part says "צורה: המחשה".
 *   VESSELS: [{ id, he, fit, parts: [{ id, he, item, at: [x,y,z], ex: [dx,dy,dz], illus?, make(T, mat) → Object3D }] }]
 * ──────────────────────────────────────────────────────────────────────────── */
const box = (T, m, w, h, d, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); return o; };
const cyl = (T, m, r0, r1, h, x = 0, y = 0, z = 0, seg = 16) => { const o = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y + h / 2, z); return o; };
const grp = (T, ...kids) => { const g = new T.Group(); for (const k of kids) g.add(k); return g; };

export const MATS = {
  stone: { color: 0xf1ede4, roughness: 0.9 }, stone2: { color: 0xe2dbcc, roughness: 0.95 }, red: { color: 0xb5301f, roughness: 0.7 },
  ash: { color: 0x8a847a, roughness: 1 }, fire: { color: 0xffa020, emissive: 0xff7a10, emissiveIntensity: 0.8 },
  gold: { color: 0xf2c230, metalness: 0.45, roughness: 0.35, emissive: 0x3a2800, emissiveIntensity: 0.35 }, bronze: { color: 0xb87333, metalness: 0.7, roughness: 0.4 },
  wood: { color: 0x8a5a30, roughness: 0.8 }, water: { color: 0x7fc8ff, transparent: true, opacity: 0.75, roughness: 0.1 },
};

// מזבח העולה (משנה מדות ג, א): 32 × 32; יסוד אמה ונכנס אמה; עלה 5 ונכנס אמה (הסובב); עלה 3 ונכנס אמה (הקרנות); אמה לקרנות; אמה להילוך
// הכהנים; 24 × 24 מקום המערכה. היסוד לאורך הצפון והמערב, ובדרום ובמזרח אמה אחת (kl-4-05). הכבש בדרום, 32 על 16 (kl-3-03).
const ALTAR = {
  id: 'altar', he: 'מזבח העולה', fit: 30, look: [0, 4, 0],
  parts: [
    { id: 'yesod', he: 'היסוד', item: 'kl-4-05', at: [-15.5, 1, -15.5], ex: [-6, -1, -6], make: (T, M) => grp(T, box(T, M.stone2, 32, 1, 1, 0, 0, -15.5), box(T, M.stone2, 1, 1, 31, -15.5, 0, 0.5), box(T, M.stone2, 1, 1, 1, 15.5, 0, -14.5), box(T, M.stone2, 1, 1, 1, -14.5, 0, 15.5)) },
    { id: 'guf', he: 'גוף המזבח וחוט הסיקרא', item: 'kl-1-07', at: [0, 3.5, 15.1], ex: [0, 0, 0], make: (T, M) => grp(T, box(T, M.stone, 30, 5, 30, 0, 1, 0), box(T, M.red, 30.05, 0.25, 30.05, 0, 3.4, 0)) },
    { id: 'sovev', he: 'הסובב', item: 'kl-2-04', at: [12, 6.3, 14.3], ex: [16, 2, 10], make: (T, M) => box(T, M.stone2, 30, 0.12, 30, 0, 6, 0) },
    // review r2: one short name on the floating label; the card says what the top holds (two rings of one amah, then the fire)
    { id: 'elyon', he: 'ראש המזבח', item: 'kl-2-04', note: 'במדות ג, א: אמה אחת סביב היא מקום הקרנות, ועוד אמה פנימה היא מקום הילוך הכהנים; באמצע, 24 על 24, מקום המערכה.', at: [-12, 9.2, 12.5], ex: [-18, 6, 8], make: (T, M) => grp(T, box(T, M.stone, 28, 3, 28, 0, 6, 0), box(T, M.stone2, 26.02, 0.04, 26.02, 0, 9, 0), box(T, M.stone, 24.04, 0.06, 24.04, 0, 9, 0)) },
    { id: 'keranot', he: 'ארבע הקרנות', item: 'kl-1-08', at: [13.5, 10.2, 13.5], ex: [16, 11, -14], make: (T, M) => grp(T, ...[[-13.5, -13.5], [13.5, -13.5], [-13.5, 13.5], [13.5, 13.5]].map(([x, z]) => box(T, M.stone, 1, 1, 1, x, 9, z))) },
    { id: 'maaracha', he: 'שלוש המערכות', item: 'kl-2-05', at: [-6, 9.6, -6], ex: [0, 16, -18], make: (T, M) => grp(T, box(T, M.ash, 24, 0.1, 24, 0, 9, 0), box(T, M.wood, 5, 0.6, 5, -6, 9.1, -6), cyl(T, M.fire, 0, 1.3, 1.8, -6, 9.7, -6, 7), box(T, M.wood, 2.4, 0.4, 2.4, 6, 9.1, -6), cyl(T, M.fire, 0, 0.8, 1.1, 6, 9.5, -6, 7), box(T, M.wood, 1.6, 0.3, 1.6, 6, 9.1, 6), cyl(T, M.fire, 0, 0.5, 0.8, 6, 9.4, 6, 7)) },
    { id: 'tapuach', he: 'התפוח', item: 'kl-2-06', at: [0, 10.6, 0], ex: [-16, 18, -12], make: (T, M) => { const o = new T.Mesh(new T.SphereGeometry(2.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.ash); o.position.set(0, 9.1, 0); o.scale.y = 0.6; return o; } },
    { id: 'kevesh', he: 'הכבש', item: 'kl-2-02', at: [0, 4.5, 30], ex: [0, 0, 12], make: (T, M) => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(32, 0); s.lineTo(0, 9); s.lineTo(0, 0); const g = new T.ExtrudeGeometry(s, { depth: 16, bevelEnabled: false }); const o = new T.Mesh(g, M.stone2); o.rotation.y = -Math.PI / 2; o.position.set(8, 0, 15); return o; } },
    { id: 'nekavim', he: 'שני הנקבים', item: 'kl-2-09', at: [-15.2, 1.6, 14.6], ex: [-10, 0, 12], make: (T, M) => grp(T, cyl(T, M.red, 0.35, 0.35, 0.2, -14.8, 1.05, 14.2, 10), cyl(T, M.red, 0.35, 0.35, 0.2, -14.2, 1.05, 14.8, 10)) },
  ],
  // wave 3, rank 9: the altar of the first house and of the second (kl-3-12, Middot 3:1, as רבי יוסי): the exiles added 4 amot on the
  // south and on the west, "כמין גמא" — so the first altar is the same corner in the north-east, 28 on 28 (the model is scaled from it)
  shitot: [
    { id: 'b2', he: 'בית שני: 32 על 32', who: 'בני הגולה הוסיפו 4 אמות מדרום וממערב, ״כמין גמא״ (לדעת רבי יוסי)', src: 'משנה מדות ג, א (נוסח הדפוס המקובל: ״מן הדרום ... מן המערב״)', item: 'kl-3-12', diff: 'רצועה של 4 אמות בדרום ובמערב' },
    { id: 'b1', he: 'בית ראשון: 28 על 28', who: 'לדעת רבי יוסי, לפני התוספת של בני הגולה', src: 'משנה מדות ג, א', item: 'kl-3-12', diff: 'בלי 4 האמות שבדרום ובמערב', fit: { s: [28 / 32, 1, 28 / 32], t: [2, 0, -2] } },
  ],
};
// המנורה: גובה 18 טפחים (kl-3-05) = 3 אמות; כאן יחידה = טפח / 6 → 18 טפחים = 3. שבעה נרות (kl-1-05), גביעים כפתורים ופרחים (kl-3-06),
// הנר האמצעי פונה לקודש הקודשים (kl-4-09), ולפניה אבן ובה שלוש מעלות (kl-2-08). צורת הקנים: המחשה (ישרים באלכסון, כמו בעולם).
const MEN = (() => {
  const H = 3, arms = [0.42, 0.78, 1.14];
  return {
    id: 'menorah', he: 'המנורה', fit: 4.2, front: 1, look: [0, 1.7, 0],
    parts: [
      { id: 'kane', he: 'הקנה האמצעי', item: 'kl-3-05', at: [0, 1.2, 0.07], ex: [0, 0, 0], make: (T, M) => grp(T, cyl(T, M.gold, 0.06, 0.06, H - 0.1, 0, 0.35, 0), cyl(T, M.gold, 0.28, 0.36, 0.2, 0, 0.15, 0), box(T, M.gold, 0.8, 0.08, 0.5, 0, 0.08, 0)) },
      { id: 'kanim', he: 'ששת הקנים', item: 'kl-1-05', illus: 'קנים ישרים באלכסון, כמו בציור שמיוחס לרמב״ם בכתב ידו. יש שיטות שהקנים מעוגלים; המקור כאן קובע רק שיש שישה קנים ושבעה נרות.', at: [0.78, 2.3, 0.07], ex: [0, 0, 1.2], make: (T, M) => grp(T, ...arms.flatMap((w, i) => [1, -1].map((s) => { const y0 = 1.25 + i * 0.25, top = H; const L = Math.hypot(w, top - y0); const o = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, L, 8), M.gold); o.position.set((s * w) / 2, (y0 + top) / 2, 0); o.rotation.z = -s * Math.atan2(w, top - y0); return o; }))) },
      { id: 'nerot', he: 'שבעת הנרות', item: 'kl-1-05', at: [-1.14, 3.12, 0], ex: [0, 0.8, 0], make: (T, M) => grp(T, ...[-1.14, -0.78, -0.42, 0, 0.42, 0.78, 1.14].flatMap((x) => [cyl(T, M.gold, 0.09, 0.05, 0.08, x, H, 0, 10), cyl(T, M.fire, 0, 0.04, 0.12, x, H + 0.08, 0, 6)])) },
      { id: 'maaravi', he: 'הנר המערבי', item: 'kl-4-09', at: [0, 3.3, 0], ex: [0, 1.4, 0], make: (T, M) => cyl(T, M.fire, 0, 0.06, 0.2, 0, H + 0.1, 0, 6) },
      { id: 'gviim', he: 'גביעים, כפתורים ופרחים', item: 'kl-3-06', at: [0.1, 0.8, 0.12], ex: [0, 0, -1.2], make: (T, M) => grp(T, ...[0.6, 0.85, 1.25, 1.5, 1.75, 2.2].flatMap((y, i) => [i % 2 ? new T.Mesh(new T.SphereGeometry(0.1, 10, 8), M.gold) : new T.Mesh(new T.ConeGeometry(0.11, 0.16, 10), M.gold)].map((o) => { o.position.set(0, y, 0); if (!(i % 2)) o.rotation.x = Math.PI; return o; }))) },
      { id: 'even', he: 'האבן ושלוש המעלות', item: 'kl-2-08', at: [0, 0.35, 0.9], ex: [0, 0, 1.6], make: (T, M) => grp(T, box(T, M.stone, 0.9, 0.12, 0.3, 0, 0, 0.95), box(T, M.stone, 0.9, 0.24, 0.3, 0, 0, 0.75), box(T, M.stone, 0.9, 0.36, 0.3, 0, 0, 0.55)) },
    ],
    // wave 3, rank 9 (spec §4: "קני המנורה: אלכסון ישר … או מעוגלים"). The straight line is Rashi's words (checked on the text,
    // Sefaria export, 3.12.2026); the round arms are a FIND only (the relief on the Arch of Titus) — shown as a find, never as the
    // binding shape, and the base of that relief is never shown (house rule in content/vessels.json)
    shitot: [
      { id: 'rashi', he: 'קנים ישרים באלכסון', who: 'רש״י: ״לכאן ולכאן באלכסון, נמשכים ועולין עד כנגד גבהה של מנורה שהוא קנה האמצעי״', src: 'רש״י שמות כה, לב', diff: 'צורת הקנים: קווים ישרים' },
      { id: 'titus', he: 'קנים מעוגלים', who: 'ממצא: התבליט בקשת טיטוס ברומא. ממצא בלבד, לא צורה מחייבת', src: 'ממצא ארכיאולוגי (לא מקור הלכתי)', find: 1, diff: 'צורת הקנים: חצאי עיגול', parts: {
        kanim: (T, M) => grp(T, ...arms.map((w) => { const o = new T.Mesh(new T.TorusGeometry(w, 0.045, 8, 28, Math.PI), M.gold); o.rotation.z = Math.PI; o.position.set(0, H, 0); return o; })) } },
    ],
  };
})();
// הכיור: בן קטין עשה לו 12 דדים (kl-3-04) ו״מוכני״ כדי שהמים לא ייפסלו בלינה (kl-4-07); בו מקדשים ידיים ורגליים (kl-1-04). הצורה: המחשה.
const KIYOR = {
  id: 'kiyor', he: 'הכיור', fit: 4.5, look: [0, 1.3, 0],
  parts: [
    { id: 'agan', he: 'הכיור', item: 'kl-1-04', illus: 'המקור קובע מה עושים בכיור, לא את צורתו ואת גודלו. הצורה במודל אפשרית בלבד.', at: [0.9, 1.9, 0.9], ex: [0, 1.4, 0], make: (T, M) => grp(T, cyl(T, M.bronze, 1.2, 0.8, 0.7, 0, 1.4, 0, 24), cyl(T, M.water, 1.12, 1.12, 0.05, 0, 2.02, 0, 24)) },
    { id: 'dadim', he: 'שנים עשר הדדים', item: 'kl-3-04', at: [1.05, 1.55, 0], ex: [0, 0.6, 0], make: (T, M) => grp(T, ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const o = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.35, 8), M.bronze); o.rotation.z = Math.PI / 2; o.rotation.y = -a; o.position.set(Math.cos(a) * 1.05, 1.6, Math.sin(a) * 1.05); return o; })) },
    { id: 'basis', he: 'הבסיס', item: 'kl-2-03', illus: 1, at: [0, 0.8, 0.45], ex: [0, 0, 0], make: (T, M) => grp(T, cyl(T, M.bronze, 0.4, 0.6, 1.4, 0, 0, 0, 16)) },
    { id: 'mochani', he: 'המוכני', item: 'kl-4-07', illus: 1, at: [1.3, 0.35, 0], ex: [0, -0.2, 1.8], make: (T, M) => grp(T, new T.Mesh(new T.TorusGeometry(0.5, 0.08, 8, 20), M.wood), box(T, M.wood, 1.6, 0.1, 0.1, 0, 0.0, 0)).translateX(1.4).translateY(0.5) },
  ],
};
// מזבח הקטורת: אמה על אמה, וגובהו שתי אמות (kl-3-07, שמות ל, ב); בקודש, בין המנורה לשולחן (kl-2-01). review r1 (ChatGPT): הקרנות
// הן חלק מהגדרת המזבח באותו פסוק (״ממנו קרנתיו״, שמות ל, ב) ולכן הן במודל, כחלק עם הערה שמצטטת את הפסוק. צורת הקרן: המחשה.
const ZAHAV = {
  id: 'zahav', he: 'מזבח הקטורת', fit: 3.4, look: [0, 1, 0],
  parts: [
    { id: 'guf', he: 'מזבח הקטורת', item: 'kl-3-07', at: [0.5, 1.4, 0.5], ex: [0, 0, 0], make: (T, M) => grp(T, box(T, M.gold, 1, 1.86, 1, 0, 0, 0), box(T, M.gold, 1.08, 0.08, 1.08, 0, 1.78, 0)) },
    { id: 'keranot', he: 'ארבע הקרנות', item: 'kl-3-07', note: 'באותו פסוק: ״ממנו קרנתיו״ (שמות ל, ב). לכל פינה קרן.', illus: 'המקור קובע שיש קרנות, לא את צורתן המדויקת.', at: [0.45, 2.05, 0.45], ex: [0, 0.7, 0], make: (T, M) => grp(T, ...[[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].map(([x, z]) => box(T, M.gold, 0.14, 0.14, 0.14, x, 1.86, z))) },
    { id: 'makom', he: 'מקומו בקודש', item: 'kl-2-01', at: [0, 2.05, 0], ex: [0, 1.2, 0], make: (T, M) => cyl(T, M.fire, 0, 0.08, 0.2, 0, 1.94, 0, 6) },
  ],
};
// השולחן: 12 על 6 טפחים לפי פסק הרמב״ם (kl-4-06; לדעת רבי יהודה 10 על 5); בצפון הקודש (kl-2-01). כאן יחידה = טפח / 6.
const TABLE = {
  id: 'table', he: 'השולחן', fit: 3.6, look: [0, 0.7, 0],
  parts: [
    { id: 'tavla', he: 'השולחן', item: 'kl-4-06', at: [1, 1.05, 0.5], ex: [0, 0.8, 0], make: (T, M) => box(T, M.gold, 2, 0.1, 1, 0, 0.9, 0) },
    { id: 'raglaim', he: 'מקומו בצפון', item: 'kl-2-01', illus: 1, at: [0.9, 0.5, 0.45], ex: [0, 0, 0], make: (T, M) => grp(T, ...[[-0.9, -0.42], [0.9, -0.42], [-0.9, 0.42], [0.9, 0.42]].map(([x, z]) => box(T, M.gold, 0.1, 0.9, 0.1, x, 0, z))) },
  ],
  // wave 3, rank 9 (spec §4 "מחלוקות"): two shapes, each with its source; we show, we do not decide (kl-4-06)
  shitot: [
    { id: 'rm', he: '12 על 6 טפחים', who: 'רבי מאיר, וכך פסק הרמב״ם', src: 'משנה מנחות יא, ה; רמב״ם בית הבחירה ג, יב', item: 'kl-4-06', diff: 'ארוך ורחב יותר: 12 על 6' },
    { id: 'ry', he: '10 על 5 טפחים', who: 'רבי יהודה', src: 'משנה מנחות יא, ה', item: 'kl-4-06', diff: 'קצר וצר יותר: 10 על 5', parts: {
      tavla: (T, M) => box(T, M.gold, 10 / 6, 0.1, 5 / 6, 0, 0.9, 0),
      raglaim: (T, M) => grp(T, ...[[-0.75, -0.34], [0.75, -0.34], [-0.75, 0.34], [0.75, 0.34]].map(([x, z]) => box(T, M.gold, 0.1, 0.9, 0.1, x, 0, z))) } },
  ],
};
export const VESSELS = [ALTAR, MEN, KIYOR, ZAHAV, TABLE];
