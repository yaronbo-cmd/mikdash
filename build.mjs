import { build } from 'esbuild';
import fs from 'fs';
import zlib from 'zlib';
import { execFileSync } from 'child_process';

// ── m147 גל 1 ── בית המדרש (spec §10): unverified content in the active pool blocks the build; the tool regenerates content.js first
try { execFileSync(process.execPath, ['tools/midrash-content.mjs'], { stdio: 'inherit' }); }
catch (e) { console.error('✗ midrash content gate failed (tools/midrash-content.mjs): build blocked'); process.exit(1); }

/* The content files ship without the reviewers' fields: `note` (the content agents' notes for Yaron's review),
 * `do_not_show_he` (filming rules for the scenes' authors) and `views` (supporting sources, shown only for
 * avodah_gaps.json, whose views the game reads). The player never sees them; content/*.json keep them for the review. */
const STRIP = new Set(['note', 'do_not_show_he']);
const KEEP_VIEWS = new Set(['avodah_gaps.json']);
const contentStrip = {
  name: 'content-strip',
  setup(b) {
    b.onLoad({ filter: /[\\/]content[\\/][a-z_]+\.json$/, namespace: 'file' }, async (args) => {   // (flow8: files only — a stubbed optional part is not read)
      const base = args.path.split(/[\\/]/).pop();
      const facts = base === 'facts.json';   // (flow8: FACTS8B's checker fields never reach the player)
      const drop = (o) => (Array.isArray(o) ? o.map(drop) : o && typeof o === 'object'
        ? Object.fromEntries(Object.entries(o).filter(([k]) => !STRIP.has(k) && !(k === 'views' && !KEEP_VIEWS.has(base)) && !(facts && (k === 'quote' || k === 'quote_nikud'))).map(([k, v]) => [k, drop(v)]))
        : o);
      return { contents: JSON.stringify(drop(JSON.parse(await fs.promises.readFile(args.path, 'utf8')))), loader: 'json' };
    });
  },
};

// ── build6 ── (BUILD, wave 6) the Phase A parts main.js imports from other branches (MATCH3's boards, KINGS' courts, FUN's
// precision games). A branch built alone lacks their files: an absent part resolves to an empty module (logged), and the game
// falls back to its cards. On the merged tree the real modules are bundled; nothing is stubbed there.
const OPTIONAL_PART = /^\.\/(match3\/index|kings\/index|game\/minigames\/index)\.js$|^\.\.\/content\/facts\.json$|^\.\/(gazit|chevel|chafira|kela|migdal|daily)\/index\.js$/;   // ── u142 ── (+ the hall's games under src/game/ulam: an absent one is "בקרוב") ── /u142 ──   // ── u143 ── + kela, migdal, daily ── /u143 ──   // (flow8: FACTS8B's facts.json too)
const optionalParts = {
  name: 'optional-parts',
  setup(b) {
    b.onResolve({ filter: OPTIONAL_PART }, (args) => {
      if (fs.existsSync(`${args.resolveDir}/${args.path}`)) return null;
      console.log(`build: optional part absent, stubbed: ${args.path}`);
      return { path: args.path, namespace: 'optional-part' };
    });
    b.onLoad({ filter: /.*/, namespace: 'optional-part' }, (args) => (/\.json$/.test(args.path) ? { contents: '[]', loader: 'json' } : { contents: 'export {};', loader: 'js' }));
  },
};
// ── /build6 ──

// ── line132 ── (build 132) `LINE=new node build.mjs`: the lighter page for the new line — Phase B ("העבודה בבית", src/avodah)
// and its scenes (the tour, the Ark, Yom Kippur) left out of the built file: their two dynamic imports in src/main.js resolve to
// an empty module, and main.js (__LINE_NEW__) offers neither (no enterAvodah, no window.__openScenes, no #avodah / #shift /
// __FORCE_SHIFT). The source stays in the repo; the default build (no LINE) is byte for byte as before. ⚑ owner: not decided.
const LINE_NEW = process.env.LINE === 'new';
const lineStub = {
  name: 'line-new',
  setup(b) {
    b.onResolve({ filter: /^\.\/avodah\/(index|scenes\/index)\.js$/ }, (args) => (LINE_NEW && /[\\/]src$/.test(args.resolveDir) ? { path: args.path, namespace: 'line-new' } : null));
    b.onLoad({ filter: /.*/, namespace: 'line-new' }, () => ({ contents: 'export {};', loader: 'js' }));
  },
};
if (LINE_NEW) console.log('build: LINE=new — Phase B and its scenes left out (src/avodah stays in the repo)');
// ── /line132 ──

await build({
  entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020',
  outfile: 'dist/app.js', legalComments: 'none', logLevel: 'warning', charset: 'utf8', loader: { '.glb': 'dataurl', '.webp': 'dataurl', '.bin': 'binary' },   // ── fable32 (build 15) ── (the kohen's model inlined; a Pages folder will serve it as a file) ── /fable32 ──   // Hebrew stays readable (and ~⅓ smaller than \uXXXX escapes)
  plugins: [contentStrip, optionalParts, lineStub],   // ── build6 ── optionalParts   // ── line132 ── lineStub
  define: { __LINE_NEW__: LINE_NEW ? 'true' : 'false' },   // ── line132 ──
});
// ── manifest132 ── the web app manifest's head script (src/manifest-head.js: the icons inlined; added only on the page's own
// window over http(s)), in the play page's <head> — so in every page made from it (tools/mkout.cjs) ── /manifest132 ──
const manJs = (await build({
  entryPoints: ['src/manifest-head.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false,
  legalComments: 'none', logLevel: 'warning', charset: 'utf8', loader: { '.png': 'dataurl' },
})).outputFiles[0].text.trim().replace(/<\/script/gi, '<\\/script');
const MANIFEST_HEAD = '<script>' + manJs + '</script>';
const js = fs.readFileSync('dist/app.js', 'utf8').replace(/<\/script/gi, '<\\/script');
// ── h130 ── the film of Simchat Beit HaShoeva (v3, after stage 05's evening): copied beside the pages (the game plays it by relative URL);
// `FILM=1 node build.mjs` inlines it into the page as a data URI (window.__SBH_FILM) for a single-file page ── /h130 ──
const FILM_SRC = 'assets/film/sbh-film-v3-small.mp4';
let filmJs = '';
if (fs.existsSync(FILM_SRC)) {
  fs.copyFileSync(FILM_SRC, 'dist/sbh-film-v3-small.mp4');
  if (process.env.FILM === '1') filmJs = 'window.__SBH_FILM="data:video/mp4;base64,' + fs.readFileSync(FILM_SRC).toString('base64') + '";\n';
} else console.warn('build: the film is missing (' + FILM_SRC + '): stage 05 skips it');
const teina = fs.readFileSync('src/teina.js', 'utf8').replace('__LEN__', String((filmJs + js).length)).replace("'__UVDOT__'", () => JSON.stringify(JSON.stringify(JSON.parse(fs.readFileSync('content/facts.json', 'utf8')).facts.map((f) => [f.id, f.he, f.ref]))).replace(/<\/script/gi, '<\\/script'));
const PTACH = ['bonim fire0 moon0 map fire1 moon1 fire moon sky east', 'bonim fire moon map sky west la0 la1 la2 la3 win', 'bonim fire0 moon0 map fire moon sky east'].map((k, i) => `<script type="text/plain" id="pt${i}">` + k.split(' ').map((n) => fs.readFileSync(`assets/ptach/${i}/${n}.${n === 'bonim' ? 'bin' : 'webp'}`).toString('base64')).join(' ') + '</script>').join('\n');   // ── ptach ── (tools/ptach)
const html = fs.readFileSync('src/page.html', 'utf8').replace('/*__TEINA__*/', () => teina).replace('<!--__PTACH__-->', () => PTACH).replace('/*__APP__*/', () => filmJs + js);
fs.writeFileSync('dist/temple3d.html', html);
// ── play ── a page of its own for a phone (the owner, 6.10): the game alone, full screen from the home screen
fs.writeFileSync('dist/play.html', "<!doctype html><html lang='he' dir='rtl'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1,viewport-fit=cover'><meta name='mobile-web-app-capable' content='yes'><meta name='apple-mobile-web-app-capable' content='yes'><meta name='apple-mobile-web-app-status-bar-style' content='black-translucent'><meta name='apple-mobile-web-app-title' content='בית המקדש'><meta name='theme-color' content='#2A2016'>" + MANIFEST_HEAD + "<style>html,body{margin:0;height:100%;overflow:hidden;background:#2A2016}</style></head><body>" + html + '</body></html>');
fs.writeFileSync('dist/test.html', "<!doctype html><html lang='he'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1,viewport-fit=cover'></head><body>" + html + '</body></html>');
// ── ui ── (QA P2-9) the size in bytes as written (UTF-8), and gzipped (what a server or the store package sends);
// `html.length` counted UTF-16 characters, which undercounts every Hebrew letter by half
const bytes = Buffer.byteLength(html, 'utf8'), gz = zlib.gzipSync(html, { level: 9 }).length;
const mib = (n) => (n / 1048576).toFixed(2) + ' MiB';
console.log(`built dist/temple3d.html: ${bytes.toLocaleString('en-US')} bytes (${mib(bytes)}), gzip ${gz.toLocaleString('en-US')} bytes (${mib(gz)})`);
if (bytes > 5 * 1048576) console.warn('WARNING: over the 5 MiB budget (PROJECT.md §3)');
