/* ── m168 (build 168) ── dmuyot/files.js — the 17 packed Meshy figures, inlined in the page (esbuild: .glb → data URL). Only main.js
 * imports this file: the game's modules (and the node tests, which cannot import a .glb) reach the figures through dmuyot/index.js,
 * which finds them here at run time (globalThis.__DMUT_FILES). Without this file the Meshy figures are off. ── /m168 ── */
import F01 from '../../../assets/dmuyot/01-naar-avoda.glb';
import F02 from '../../../assets/dmuyot/02-naara-avoda.glb';
import F03 from '../../../assets/dmuyot/03-naar-kehuna-v2.glb';
import F04 from '../../../assets/dmuyot/04-naara-chag.glb';
import F05 from '../../../assets/dmuyot/05-naar-zakan-avoda.glb';
import F06 from '../../../assets/dmuyot/06-naar-zakan-kehuna.glb';
import F07 from '../../../assets/dmuyot/07-kohen-gadol-zahav-v5.glb';   // ── m168d ── v5 (ירון's notes; the older file kept)
import F08 from '../../../assets/dmuyot/08-kohen-gadol-lavan-v4.glb';   // ── m168k ── v4 realistic-cute (ירון 16.12 05:44 "1-7 מאושר"; old file kept)
import F09 from '../../../assets/dmuyot/09-kohen-memune-v4.glb';   // ── m168d ── v4 (ירון's notes; the older file kept)
import F10 from '../../../assets/dmuyot/10-kohen-shura-v4.glb';   // ── m168k ──
import F11 from '../../../assets/dmuyot/11-levi-meshorer-v4.glb';   // ── m168d ── v4 (ירון's notes; the older file kept)
import F12 from '../../../assets/dmuyot/12-levi-shoer-v4.glb';   // ── m168d ── v4 (ירון's notes; the older file kept)
import F13 from '../../../assets/dmuyot/13-uman-bniya-v4.glb';   // ── m168d ── v4 (ירון's notes; the older file kept)
import F14 from '../../../assets/dmuyot/14-menahel-avoda-v4.glb';   // ── m168d ── v4 (ירון's notes; the older file kept)
import F15 from '../../../assets/dmuyot/15-socher-v4.glb';   // ── m168d ── v4 (ירון's notes; the older file kept)
import F16 from '../../../assets/dmuyot/16-ole-regel-v4.glb';   // ── m168k ──
import F17 from '../../../assets/dmuyot/17-olat-regel-v4.glb';   // ── m168k ──
// ── m168f ── five variety figures (14.12 evening, Meshy creation thread: realistic, head coverings, 12 clips each)
import F83 from '../../../assets/dmuyot/83-ole-regel-kehe-v1.glb';
import F84 from '../../../assets/dmuyot/84-ole-regel-zaken-v1.glb';
import F85 from '../../../assets/dmuyot/85-isha-ola-regel-v1.glb';
import F86 from '../../../assets/dmuyot/86-yeled-v1.glb';
import F87 from '../../../assets/dmuyot/87-banai-chason-v1.glb';
// ── m168h ── the heroes (ירון 15.12): a dark-skinned boy, two girls, and the hero at twenty in priestly garments, light and dark
import F88 from '../../../assets/dmuyot/88-yeled-kehe-v1.glb';
import F89 from '../../../assets/dmuyot/89-yalda-a-v1.glb';
import F90 from '../../../assets/dmuyot/90-yalda-b-v1.glb';
import F91 from '../../../assets/dmuyot/91-kohen-tzair-bahir-v1.glb';
import F101 from '../../../assets/dmuyot/101-levi-tzair-v1.glb';   // ── yaron 25.12.2026 ── the eight figures he approved (docs/brainstorm/tzevet/35)
import F102 from '../../../assets/dmuyot/102-kohen-zaken-v1.glb';
import F103 from '../../../assets/dmuyot/103-banai-zaken-v1.glb';
import F104 from '../../../assets/dmuyot/104-banai-tzair-v1.glb';
import F105 from '../../../assets/dmuyot/105-isha-tzeira-v1.glb';
import F106 from '../../../assets/dmuyot/106-isha-zkena-v1.glb';
import F107 from '../../../assets/dmuyot/107-melech-v1.glb';
import F108 from '../../../assets/dmuyot/108-yamai-v1.glb';
import F92 from '../../../assets/dmuyot/92-kohen-tzair-kehe-v1.glb';

// ── the vessels and animals (dmuyot/kelim.js) ──
import K0 from '../../../assets/kelim/67-menora-v3.glb';   // ── m168d ── v3 (30K faces at the source; rounded branches, hexagonal base — ירון's choice; old file kept)
import K1 from '../../../assets/kelim/68-shulchan-v3.glb';   // ── m168d ── v3 (legs, rings, the four posts; old 68-shulchan.glb kept)
import K2 from '../../../assets/kelim/69-mizbach-zahav-v3.glb';   // ── m168d ── v3 (horns, crown, rings; old file kept)
import K3 from '../../../assets/kelim/70-kiyor.glb';
import K3B from '../../../assets/kelim/70-kiyor-12.glb';   // ── maavar ── (the good laver, twelve spouts, for close pictures: tools/kiyor12.mjs)
import K29 from '../../../assets/kelim/29-kanenet-galgal.glb';   // ── kanenet ── (the wheel of the laver's mukhni, olam/kanenet.js)
import K3K from '../../../assets/kelim/70-kiyor-12k.glb';   // ── maavar ── (the same, light, bowl and spout apart: the game's laver, olam/kiyor12.js)
import K4 from '../../../assets/kelim/18-keves.glb';
import K5 from '../../../assets/kelim/19-par.glb';
import K6 from '../../../assets/kelim/21b-ben-yona.glb';
import K7 from '../../../assets/kelim/22-shor-masa.glb';
// ── m168j ── the realistic hand tools of the hero (hero-klei.js; ירון approved the images 15.12 21:59 UTC)
import T23 from '../../../assets/kelim/23-patish-v4.glb';
import T33 from '../../../assets/kelim/33-teriz-v4.glb';   // ── prusa1 ── (the iron wedge of the split)
import T24 from '../../../assets/kelim/24-makevet-v4.glb';
import T25 from '../../../assets/kelim/25-izmel-v4.glb';
import T26 from '../../../assets/kelim/26-makosh-v4.glb';
import T30 from '../../../assets/kelim/30-anach-v4.glb';
// ── m168k ── fig and pomegranate trees (BOOK.olam.peirot)
import O95 from '../../../assets/olam/k95-etz-teena.glb';
import O96 from '../../../assets/olam/k96-etz-rimon.glb';
// ── m168l ── Nicanor's ship and his door leaf (stage 06's sea: h128/sea3d.js)
import S93 from '../../../assets/kelim/93-oniyat-nikanor-v1.glb';
import S94 from '../../../assets/kelim/94-delet-nikanor-v1.glb';
import K80 from '../../../assets/kelim/80-lechem-hapanim-v1.glb';   // ── m168f ── the showbread loaf (Menachot 94b: an open box, four horns)

import A18 from '../../../assets/dmuyot/chayot/18-keves-v3.glb';   // ── m168d ── the animals with a rig and clips
import A109 from '../../../assets/dmuyot/chayot/109-keves-tzair-v1.glb';   // ── yaron 25.12 ── the approved yearling lamb
import A19 from '../../../assets/dmuyot/chayot/19-par-v4.glb';   // ── m168f ── v4: the heavy, muscular bull (ירון: v3 "נראה יותר כמו סוס"; 19-par-v3.glb kept)
import A97 from '../../../assets/dmuyot/chayot/97-chamor-v1.glb';   // ── bamai-30 ── (the donkey and the camel that walk)
import A98 from '../../../assets/dmuyot/chayot/98-gamal-v1.glb';
import A20 from '../../../assets/dmuyot/chayot/20-sair-v3.glb';
import A22 from '../../../assets/dmuyot/chayot/22-shor-masa-v3.glb';
import A21 from '../../../assets/dmuyot/chayot/21-tor-v3.glb';   // ── m168e ── the turtledove and the rock pigeon (a Smart Rig, no clips: tziporim.js moves them)
import A21b from '../../../assets/dmuyot/chayot/21b-ben-yona-v3.glb';
// ── m168g ── the world's props from the Meshy community (free, CC0; dmuyot/olam.js, places BOOK.olam)
import O110 from '../../../assets/olam/110-bayit-koma-v1.glb';
import O111 from '../../../assets/olam/111-bayit-chatzer-v1.glb';
import O112 from '../../../assets/olam/112-chanut-v1.glb';
import O113 from '../../../assets/olam/113-duchan-lechem-v1.glb';
import O114 from '../../../assets/olam/114-duchan-peirot-v1.glb';
import O115 from '../../../assets/olam/115-duchan-bad-v1.glb';
import O01 from '../../../assets/olam/k01-duchan-dagim.glb';
import O02 from '../../../assets/olam/k02-duchan-kadim.glb';
import O03 from '../../../assets/olam/k03-beit-melacha.glb';
import O04 from '../../../assets/olam/k04-agalat-shvarim-katzir.glb';
import O05 from '../../../assets/olam/k05-agalat-shvarim-etzim.glb';
import O06 from '../../../assets/olam/k06-kad-cheres-atik.glb';
import O07 from '../../../assets/olam/k07-klei-cheres.glb';
import O08 from '../../../assets/olam/k08-kad-mechuse.glb';
import O09 from '../../../assets/olam/k09-sal-netzarim.glb';
import O10 from '../../../assets/olam/k10-sal-gavoha.glb';
import O11 from '../../../assets/olam/k11-etz-zayit.glb';
import O12 from '../../../assets/olam/k12-chamor.glb';
import O14 from '../../../assets/olam/k14-chamor-masa.glb';
import O15 from '../../../assets/olam/k15-dekel-tamar.glb';
import O17 from '../../../assets/olam/k17-sakei-tvua.glb';
import O18 from '../../../assets/olam/k18-sak.glb';
// ── m168n ── the village, the well, the mills, the harnessed donkey, the tents (BOOK.olam.kfar)
import O13 from '../../../assets/olam/k13-chamor-ritma.glb';
import O19 from '../../../assets/olam/k19-beer-even.glb';
import O20 from '../../../assets/olam/k20-bayit-even.glb';
import O21 from '../../../assets/olam/k21-bayit-chatzer.glb';
import O37 from '../../../assets/olam/k37-rechayim-gdolot.glb';
import O38 from '../../../assets/olam/k38-rechayim-yad.glb';
import O39 from '../../../assets/olam/k39-ohel-pasim.glb';
import O41 from '../../../assets/olam/k41-ohel-shachor.glb';
// ── m168g ── the big Meshy tools in the game so far: the stone sledge (stage 1's hauling); the crane 74, tripod 77 and capstan 78 beside stage 2's crane; the rest are packed in assets/kelim, wired when their place is decided
import B74 from '../../../assets/kelim/74-manof-galgal-v4.glb';
// ── tzevet-9 ── (24.12) the vessels and hand tools we own (docs/brainstorm/tzevet/luach.md, lists b and c), packed small: 256² maps, 1–4K triangles
import V27 from '../../../assets/kelim/27-masor-v4.glb';
import V28 from '../../../assets/kelim/28-garzen-v4.glb';
import V29 from '../../../assets/kelim/29-kne-mida-v4.glb';
import V35 from '../../../assets/kelim/35-kad-mayim-v4.glb';
import V36 from '../../../assets/kelim/36-sulam-v4.glb';
import V37 from '../../../assets/kelim/37-alunka-v4.glb';
import V38 from '../../../assets/kelim/38-galgelet-v4.glb';
import V39 from '../../../assets/kelim/39-kaf-tayachim-v4.glb';
import V40 from '../../../assets/kelim/40-et-v4.glb';
import V41 from '../../../assets/kelim/41-megila-v4.glb';
import V42 from '../../../assets/kelim/42-mizrak-v3.glb';
import V43 from '../../../assets/kelim/43-machta-v3.glb';
import V44 from '../../../assets/kelim/44-mazleg-v4.glb';
import V45 from '../../../assets/kelim/45-mafteach-v3.glb';
import V46 from '../../../assets/kelim/46-kaf-v4.glb';
import V47 from '../../../assets/kelim/47-bazach-v3.glb';
import V48 from '../../../assets/kelim/48-teni-v3.glb';
import V49 from '../../../assets/kelim/49-kuz-v3.glb';
import V50 from '../../../assets/kelim/50-tzlochit-v3.glb';
import V51 from '../../../assets/kelim/51-sefel-v3.glb';
import V52 from '../../../assets/kelim/52-kad-shemen-v3.glb';
import V54 from '../../../assets/kelim/54-psachter-v3.glb';
import V55 from '../../../assets/kelim/55-magrefa-v3.glb';
import V56 from '../../../assets/kelim/56-sakin-v3.glb';
import V57 from '../../../assets/kelim/57-kalpi-v3.glb';
import V58 from '../../../assets/kelim/58-chatzotzra-v3.glb';
import V59 from '../../../assets/kelim/59-shofar-v4.glb';
import V64 from '../../../assets/kelim/64-avuka-v3.glb';
import V65 from '../../../assets/kelim/65-lulav-v3.glb';
import V71 from '../../../assets/kelim/71-shulchan-shayish-v3.glb';
import V76 from '../../../assets/kelim/76-shofar-nedava-v3.glb';
import V81 from '../../../assets/kelim/81-dfus-lechem-hapanim-v1.glb';
import V82 from '../../../assets/kelim/82-tanur-v1.glb';
import B75 from '../../../assets/kelim/75-agala-v4.glb';   // ── m168o ── (the carts)
import B77 from '../../../assets/kelim/77-chatzuvat-harama-v3.glb';
import B78 from '../../../assets/kelim/78-kanenet-v3.glb';
import B79 from '../../../assets/kelim/79-mizchelet-avanim-v3.glb';
globalThis.__DMUT_FILES = {
  keves: A109, 'keves-v3': A18, par: A19, sair: A20, 'shor-masa': A22, chamor: A97, gamal: A98, tor: A21, 'ben-yona': A21b,   // ── m168d ──
  'naar-avoda': F01,
  'naara-avoda': F02,
  'naar-kehuna': F03,
  'naara-chag': F04,
  'naar-zakan-avoda': F05,
  'naar-zakan-kehuna': F06,
  'kohen-gadol-zahav': F07,
  'kohen-gadol-lavan': F08,
  'kohen-memune': F09,
  'kohen-shura': F10,
  'levi-meshorer': F11,
  'levi-shoer': F12,
  'uman-bniya': F13,
  'menahel-avoda': F14,
  'socher': F15,
  'ole-regel': F16,
  'olat-regel': F17,
  'ole-regel-kehe': F83, 'ole-regel-zaken': F84, 'isha-ola-regel': F85, yeled: F86, 'banai-chason': F87,   // ── m168f ──
  'levi-tzair': F101, 'kohen-zaken': F102, 'banai-zaken': F103, 'banai-tzair': F104, 'isha-tzeira': F105, 'isha-zkena': F106, melech: F107, yamai: F108,   // ── yaron 25.12 ──
  'yeled-kehe': F88, 'yalda-a': F89, 'yalda-b': F90, 'kohen-tzair-bahir': F91, 'kohen-tzair-kehe': F92,   // ── m168h ──
};

globalThis.__KELIM_FILES = {
  '67-menora': K0,
  '68-shulchan': K1,
  '69-mizbach-zahav': K2,
  '70-kiyor': K3, '70-kiyor-12': K3B, '70-kiyor-12k': K3K, '29-kanenet-galgal': K29,
  '18-keves': K4,
  '19-par': K5,
  '21b-ben-yona': K6,
  '22-shor-masa': K7,
  '80-lechem-hapanim': K80,
  '93-oniyat-nikanor-v1': S93, '94-delet-nikanor-v1': S94,   // ── m168l ──
  'k95-etz-teena': O95, 'k96-etz-rimon': O96,   // ── m168k ──
  '23-patish-v4': T23, '24-makevet-v4': T24, '25-izmel-v4': T25, '26-makosh-v4': T26, '30-anach-v4': T30, '33-teriz-v4': T33,   // ── m168j ──
  '110-bayit-koma-v1': O110,
  '111-bayit-chatzer-v1': O111,
  '112-chanut-v1': O112,
  '113-duchan-lechem-v1': O113,
  '114-duchan-peirot-v1': O114,
  '115-duchan-bad-v1': O115,
  'k01-duchan-dagim': O01, 'k02-duchan-kadim': O02, 'k03-beit-melacha': O03, 'k04-agalat-shvarim-katzir': O04, 'k05-agalat-shvarim-etzim': O05, 'k06-kad-cheres-atik': O06, 'k07-klei-cheres': O07, 'k08-kad-mechuse': O08, 'k09-sal-netzarim': O09, 'k10-sal-gavoha': O10, 'k11-etz-zayit': O11, 'k12-chamor': O12, 'k14-chamor-masa': O14, 'k15-dekel-tamar': O15, 'k17-sakei-tvua': O17, 'k18-sak': O18,   // ── m168g ──
  'k13-chamor-ritma': O13, 'k19-beer-even': O19, 'k20-bayit-even': O20, 'k21-bayit-chatzer': O21, 'k37-rechayim-gdolot': O37, 'k38-rechayim-yad': O38, 'k39-ohel-pasim': O39, 'k41-ohel-shachor': O41,   // ── m168n ──
  '27-masor-v4': V27, '28-garzen-v4': V28, '29-kne-mida-v4': V29, '35-kad-mayim-v4': V35, '36-sulam-v4': V36, '37-alunka-v4': V37, '38-galgelet-v4': V38, '39-kaf-tayachim-v4': V39, '40-et-v4': V40, '41-megila-v4': V41, '42-mizrak-v3': V42, '43-machta-v3': V43, '44-mazleg-v4': V44, '45-mafteach-v3': V45, '46-kaf-v4': V46, '47-bazach-v3': V47, '48-teni-v3': V48, '49-kuz-v3': V49, '50-tzlochit-v3': V50, '51-sefel-v3': V51, '52-kad-shemen-v3': V52, '54-psachter-v3': V54, '55-magrefa-v3': V55, '56-sakin-v3': V56, '57-kalpi-v3': V57, '58-chatzotzra-v3': V58, '59-shofar-v4': V59, '64-avuka-v3': V64, '65-lulav-v3': V65, '71-shulchan-shayish-v3': V71, '76-shofar-nedava-v3': V76, '81-dfus-lechem-hapanim-v1': V81, '82-tanur-v1': V82,   // ── tzevet-9 ──
  '74-manof-galgal-v4': B74, '75-agala-v4': B75, '77-chatzuvat-harama-v3': B77, '78-kanenet-v3': B78, '79-mizchelet-avanim-v3': B79,   // ── m168g ── the big tools
};
// ── kelim29 (29.12.2026) ── the Levites' instruments we own (olam/leviim/kelei-shir.js draws them in place of the drawn ones; ?kelim29=0 = as before)
import V60 from '../../../assets/kelim/60-kinor-v3.glb';
import V61 from '../../../assets/kelim/61-nevel-v3.glb';
import V62 from '../../../assets/kelim/62-metziltayim-v3.glb';
import V63 from '../../../assets/kelim/63-chalil-v3.glb';
Object.assign(globalThis.__KELIM_FILES, { '60-kinor-v3': V60, '61-nevel-v3': V61, '62-metziltayim-v3': V62, '63-chalil-v3': V63 });
