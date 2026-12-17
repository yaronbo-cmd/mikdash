/* ── s173 (build 173) ── the prototype's own light page: dist/sod.html (one file, assets inlined). `node tools/s173/build-page.mjs` */
import { build } from 'esbuild';
import fs from 'fs';
await build({ entryPoints: ['src/game/sod/page.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: 'dist/sod.js', legalComments: 'none', logLevel: 'warning', charset: 'utf8', loader: { '.glb': 'dataurl' } });
const js = fs.readFileSync('dist/sod.js', 'utf8').replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#1d2a33"><title>סוד הארון — אב-טיפוס אפור</title><meta name="claude:search" content="אב-טיפוס אפור בתלת-ממד: לשכת דיר העצים בעזרת הנשים, מרצפת אחת משונה מחברותיה. רואים אותה מנקודה אחת ליד הדלת, מקישים עליה פעמיים, ומשתחווים בשני אגודלים: 13 אורות נדלקים מעל הר הבית. משחק טלפון לרוחב."><style>html,body{margin:0;height:100%;background:#1d2a33;overflow:hidden;overscroll-behavior:none}</style></head><body><script>${js}</script></body></html>`;
fs.writeFileSync('dist/sod.html', html);
console.log('built dist/sod.html', (Buffer.byteLength(html) / 1048576).toFixed(2), 'MiB');
