/* ── g170 (build 170) ── the prototype's own light page: dist/golshim.html (one file, assets inlined). `node tools/g170/build-page.mjs` */
import { build } from 'esbuild';
import fs from 'fs';
await build({ entryPoints: ['src/game/golshim/page.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: 'dist/golshim.js', legalComments: 'none', logLevel: 'warning', charset: 'utf8', loader: { '.glb': 'dataurl' } });
const js = fs.readFileSync('dist/golshim.js', 'utf8').replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#0b2a3c"><title>גולשי הארזים — אב-טיפוס</title><meta name="claude:search" content="אב-טיפוס של משחק גלישה בתלת-ממד: ילד עומד על רפסודונת של שלושה בולי ארז מול חוף יפו, נכנס לגלים, קופץ ונוחת, ועובר בין שערי דייגים עד החוף. משחק טלפון לרוחב בשני אגודלים, בסגנון Tiny Wings ו-Wave Race."><style>html,body{margin:0;height:100%;background:#0b2a3c;overflow:hidden;overscroll-behavior:none}</style></head><body><script>${js}</script></body></html>`;
fs.writeFileSync('dist/golshim.html', html);
console.log('built dist/golshim.html', (Buffer.byteLength(html) / 1048576).toFixed(2), 'MiB');
