/* tools/simanim/draw.mjs — the game's own small signs, drawn by us, that take the place of foreign emoji
   (a church, a shrine gate, a nine branched lamp, a tower crane…). Writes svg/emoji_u<code>.svg.
   build: node draw.mjs && bash build.sh  → src/game/olam/simanim-font.js */
import fs from 'fs';
const K = '#4A2E12', G = '#F2BE3C', G2 = '#C98A10', S = '#F1E3C4', S2 = '#D2BC90', W = '#A8703A', W2 = '#7A4C22', B = '#C9803C', L = '#FFF8E8';
const p = (d, f) => `<path d="${d}" fill="${f}"/>`, l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`, c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const e = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const box = (x, y, w, h, f) => r(x - 3, y - 3, w + 6, h + 6, K) + r(x, y, w, h, f);
const flame = (x, y, h) => p(`M${x} ${y - h}C${x + h * .55} ${y - h * .4} ${x + h * .45} ${y} ${x} ${y}C${x - h * .45} ${y} ${x - h * .55} ${y - h * .4} ${x} ${y - h}Z`, '#FF9A1F') + p(`M${x} ${y - h * .55}C${x + h * .25} ${y - h * .25} ${x + h * .2} ${y - 1} ${x} ${y - 1}C${x - h * .2} ${y - 1} ${x - h * .25} ${y - h * .25} ${x} ${y - h * .55}Z`, '#FFE58A');
const spokes = (x, y, R, n, col, w) => Array.from({ length: n }, (_, i) => { const a = i * Math.PI / n + .2; return l(`M${x - Math.cos(a) * R} ${y - Math.sin(a) * R}L${x + Math.cos(a) * R} ${y + Math.sin(a) * R}`, col, w); }).join('');
const wheel = (x, y, R) => c(x, y, R + 3, K) + c(x, y, R, W) + c(x, y, R - R * .22, '#F3E2BC') + spokes(x, y, R * .8, 3, W2, R * .16) + c(x, y, R * .24, W2);
/* the House: a tall white front with a flat roof, a gold crown and the great door */
const house = r(5, 87, 90, 8, K) + box(12, 26, 76, 60, L) + r(12, 26, 76, 5, G) + p('M10 23L14 13L18 23L24 13L28 23L34 13L38 23L44 13L48 23L54 13L58 23L64 13L68 23L74 13L78 23L84 13L90 23Z', G2)
  + r(21, 38, 6, 48, S2) + r(33, 38, 5, 48, S2) + r(62, 38, 5, 48, S2) + r(73, 38, 6, 48, S2) + p('M42 86V44H58V86Z', K) + r(44, 46, 12, 40, G) + r(49.3, 46, 1.6, 40, G2) + r(18, 80, 64, 3, S2) + r(15, 83, 70, 3, S2);
/* a gate of the court: two posts, a lintel, two gold leaves */
const gate = r(8, 14, 84, 80, K) + r(11, 17, 78, 74, S) + r(11, 17, 78, 14, S2) + r(27, 36, 46, 55, K) + r(30, 39, 19, 52, G) + r(51, 39, 19, 52, G) + r(33, 43, 13, 18, G2) + r(54, 43, 13, 18, G2) + r(33, 66, 13, 20, G2) + r(54, 66, 13, 20, G2) + r(11, 50, 16, 2.5, S2) + r(73, 50, 16, 2.5, S2) + r(11, 70, 16, 2.5, S2) + r(73, 70, 16, 2.5, S2);
/* seven branches, round ones, seven lamps */
const X7 = [11, 24, 37, 50, 63, 76, 89];
const menorah = l('M11 28A39 39 0 0 0 89 28', K, 11) + l('M24 28A26 26 0 0 0 76 28', K, 11) + l('M37 28A13 13 0 0 0 63 28', K, 11) + l('M50 28V82', K, 12)
  + p('M26 94L34 80H66L74 94Z', K) + l('M11 28A39 39 0 0 0 89 28', G, 6) + l('M24 28A26 26 0 0 0 76 28', G, 6) + l('M37 28A13 13 0 0 0 63 28', G, 6) + l('M50 28V82', G, 7) + p('M31 91L37 83H63L69 91Z', G)
  + X7.map((x) => r(x - 5, 23, 10, 5, G2) + flame(x, 22, 16)).join('');
/* the fire pan: a bronze pan with coals on a long handle */
const pan = l('M56 62L93 84', K, 13) + l('M56 62L93 84', B, 7) + p('M5 42H67V60Q67 74 54 74H18Q5 74 5 60Z', K) + p('M9 47H63V60Q63 70 53 70H19Q9 70 9 60Z', B) + [[16, 41], [28, 38], [41, 38], [54, 41], [35, 44]].map(([x, y]) => c(x, y, 8, '#3A2420') + c(x, y - 1, 5, '#F0522A')).join('') + l('M30 24C24 18 36 14 30 5', '#B9B2A6', 4.5) + l('M45 26C40 20 50 16 45 9', '#B9B2A6', 4.5);
/* the capstan: a drum with bars for the hands, a rope round it */
const capstan = r(14, 86, 72, 8, K) + p('M34 36H66L72 86H28Z', K) + p('M38 40H62L68 83H32Z', W) + [52, 60, 68].map((y) => l(`M35 ${y}H65`, '#E9CF96', 6)).join('') + l('M64 68L96 76', '#E9CF96', 6) + l('M5 24L95 30', K, 13) + l('M5 24L95 30', W, 7) + l('M22 38L78 14', K, 13) + l('M22 38L78 14', B, 7) + c(50, 27, 11, K) + c(50, 27, 7, W2);
/* the wooden wheel with its rope (the laver's wheel) */
const mukhni = wheel(46, 44, 36) + l('M85 44V94', K, 8) + l('M85 44V94', '#E9CF96', 4) + r(77, 80, 16, 15, K) + r(80, 83, 10, 9, B);
/* the crane of the site: a leaning mast, a tread wheel, a stone on the rope */
const crane = r(4, 90, 92, 6, K) + l('M22 90L70 10', K, 12) + l('M22 90L70 10', W, 7) + l('M48 90L68 12', K, 9) + l('M48 90L68 12', B, 5) + wheel(29, 66, 19) + l('M71 12V56', K, 4) + l('M70 11L34 52', K, 4) + r(56, 55, 32, 22, K) + r(59, 58, 26, 16, S) + r(62, 61, 20, 10, '#FFF5DC');
/* the ox cart's body: planks, two solid wheels, a shaft, a stone on it */
const cart = l('M70 56L97 46', K, 9) + l('M70 56L97 46', B, 5) + r(22, 24, 44, 28, K) + r(25, 27, 38, 23, S) + r(29, 31, 30, 15, '#FFF5DC') + r(6, 48, 74, 17, K) + r(9, 51, 68, 11, W) + r(31, 51, 2, 11, W2) + r(54, 51, 2, 11, W2) + wheel(25, 74, 16) + wheel(63, 74, 16);
/* a workman of the site: headcloth with a band, a beard, a plain tunic */
const man = p('M8 97C8 74 26 66 50 66S92 74 92 97Z', K) + p('M13 95C14 78 30 71 50 71S86 78 87 95Z', '#D9B98A') + p('M44 70H56L52 95H48Z', '#B08A58') + p('M22 40C20 12 80 12 78 40L82 66H68V40H32V66H18Z', K) + p('M26 40C25 17 75 17 74 40L77 62H71V38H29V62H23Z', '#F3E9D2') + e(50, 44, 20, 22, '#C98E5E') + p('M30 46C30 70 40 78 50 78S70 70 70 46C66 58 60 56 50 56S34 58 30 46Z', '#4A2E1C') + r(27, 28, 46, 6, '#2F6FA8') + c(42, 42, 3, K) + c(58, 42, 3, K);
/* a leather purse and silver half shekels */
const purse = p('M34 26H66L62 38C84 48 90 70 82 84Q78 92 66 92H34Q22 92 18 84C10 70 16 48 38 38Z', K) + p('M39 30H61L57 40C78 50 84 70 77 81Q74 87 66 87H34Q26 87 23 81C16 70 22 50 43 40Z', B) + l('M36 40H64', '#F3E2BC', 5) + c(76, 80, 14, K) + c(76, 80, 11, '#DDE3EA') + e(76, 82, 5, 5.5, '#98A2AE') + p('M72 77L73 72L76 75L79 72L80 77Z', '#98A2AE');
/* our ashlar: one big drafted stone on two others */
const ashlar = r(4, 14, 92, 74, K) + r(8, 18, 84, 32, S) + r(14, 23, 72, 22, '#FFF5DC') + r(8, 54, 40, 30, S2) + r(13, 59, 30, 20, S) + r(52, 54, 40, 30, S) + r(57, 59, 30, 20, '#FFF5DC');
/* the measuring reed with its six marks; the wooden square */
const reed = l('M12 90L88 12', K, 15) + l('M12 90L88 12', '#D8C26A', 9) + [0, 1, 2, 3, 4, 5].map((i) => { const x = 20 + i * 12, y = 82 - i * 12.4; return l(`M${x - 4} ${y - 4}L${x + 4} ${y + 4}`, '#7A6420', 3.5); }).join('');
const square = p('M10 6H28V72H94V92H10Z', K) + p('M14 10H24V76H90V88H14Z', W) + l('M22 30L68 80', K, 8) + l('M22 30L68 80', B, 4);
/* the linen tunic of the priests with its sash */
const tunic = p('M34 8H66L96 34L84 50L74 42L80 95H20L26 42L16 50L4 34Z', K) + p('M37 12H63L90 34L83 43L69 33L75 91H25L31 33L17 43L10 34Z', L) + p('M42 12H58L50 24Z', K) + r(30, 50, 40, 9, '#B8322E') + r(30, 53, 40, 2.6, '#2F6FA8') + r(44, 59, 6, 26, '#B8322E') + r(52, 59, 5, 20, '#2F6FA8') + l('M36 66V88M64 66V88', '#D9CDB4', 2.5);
/* a silver trumpet: one long straight pipe; the ram's horn */
const trumpet = l('M8 84L68 34', K, 13) + p('M60 30L96 4L98 46L72 46Z', K) + l('M8 84L68 34', '#DDE3EA', 7) + p('M65 32L91 13L93 41L74 41Z', '#DDE3EA') + p('M86 17L91 13L93 41L87 41Z', '#98A2AE') + l('M34 55L41 63', '#98A2AE', 4);
const shofar = l('M10 78C40 86 66 76 76 44', K, 17) + p('M62 48L70 14Q88 2 96 20L90 52Z', K) + l('M10 78C40 86 66 76 76 44', '#B98A4E', 10) + p('M68 46L75 18Q86 9 91 21L86 48Z', '#D9B07A') + e(83, 17, 7, 4, K) + l('M30 78L33 85M46 74L50 81M60 65L66 70', '#7A5424', 3.5);
/* a spout of the laver: bronze wall, a short pipe, a drop */
const dad = p('M4 10H52V74H4Z', K) + r(8, 14, 40, 56, B) + r(8, 14, 40, 9, G) + p('M46 34H84Q90 34 90 42V56H74V50H46Z', K) + p('M46 38H82Q86 38 86 43V53H78V46H46Z', G) + p('M82 62C92 76 92 92 82 92S72 76 82 62Z', '#3C87D0');
const torch = p('M42 48H58L54 97H46Z', K) + p('M46 52H54L51 94H49Z', W) + r(34, 42, 32, 10, K) + r(37, 45, 26, 5, B) + flame(50, 42, 38);
const socket = r(6, 62, 88, 30, K) + r(10, 66, 80, 22, S) + e(50, 66, 24, 9, K) + e(50, 66, 19, 6, G2) + r(40, 8, 20, 56, K) + r(44, 12, 12, 50, W) + r(40, 40, 20, 8, G);
const wicket = r(10, 4, 80, 92, K) + r(14, 8, 72, 88, W) + [30, 48, 66].map((x) => r(x, 8, 2.5, 88, W2)).join('') + p('M36 94V44H66V94Z', K) + p('M40 94V48H62V94Z', B) + c(57, 72, 3.5, G) + r(14, 20, 72, 6, G) + r(14, 34, 72, 5, G);
/* a small coin with a pomegranate */
const coin = c(50, 50, 46, K) + c(50, 50, 41, G) + c(50, 50, 34, G2) + c(50, 50, 31, '#FFD564') + c(50, 57, 18, '#B5651D') + p('M38 43L40 27L47 34L50 24L53 34L60 27L62 43Z', '#B5651D') + e(43, 52, 4, 6, '#FFE9A6');
/* the altar: three steps up, four horns, its fire, the ramp */
const altar = p('M2 92L34 46V92Z', K) + p('M10 89L34 55V89Z', S2) + box(34, 74, 60, 17, S) + box(38, 56, 52, 17, L) + box(43, 42, 42, 13, L) + r(40, 32, 9, 11, K) + r(79, 32, 9, 11, K) + r(42, 34, 5, 9, L) + r(81, 34, 5, 9, L) + r(38, 62, 52, 3, '#C2362E') + flame(64, 40, 34);
/* a grave marked with lime (Shekalim 1:1): a low whitened heap */
const kever = p('M3 86C6 66 18 62 24 50C34 34 62 32 74 48C82 58 95 66 97 86Z', K) + p('M8 82C12 68 22 66 28 54C38 40 60 38 70 51C78 62 90 68 92 82Z', '#F4F2EA') + l('M28 56C34 64 42 64 48 56M50 54C58 62 66 60 70 52M16 72C24 80 34 80 40 70M42 70C52 80 62 78 66 68M68 68C74 76 82 76 86 72', '#BDB8A8', 3.5);
const SIGNS = { '⛩': gate, '⛪': house, '🏛': house, '🕎': menorah, '⚱': pan, '☸': mukhni, '⚙': capstan, '🏗': crane, '🛒': cart, '👷': man, '💰': purse, '🧱': ashlar, '📏': reed, '📐': square, '👘': tunic, '🎺': trumpet, '📯': shofar, '🚰': dad, '🔦': torch, '🪛': socket, '🔩': wicket, '🪙': coin, '\uE0A1': altar, '\uE0A2': kever };
fs.rmSync('svg', { recursive: true, force: true }); fs.mkdirSync('svg');
for (const [ch, b] of Object.entries(SIGNS)) fs.writeFileSync(`svg/emoji_u${ch.codePointAt(0).toString(16)}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${b}</svg>`);
fs.writeFileSync('range.txt', Object.keys(SIGNS).map((c) => 'U+' + c.codePointAt(0).toString(16).toUpperCase()).join(','));
fs.writeFileSync('/tmp/signs.html', '<body style="background:#6b8a5a;margin:8px">' + Object.values(SIGNS).map((b) => `<svg width=150 height=150 viewBox="0 0 100 100" style="margin:8px">${b}</svg>`).join(''));
