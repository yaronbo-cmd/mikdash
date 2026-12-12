import fs from 'fs';
const S = JSON.parse(fs.readFileSync('/home/user/rev/items.json','utf8'));
const hs = [...new Set(S.flatMap(s=>s.rows.flatMap(r=>r.l.map(x=>x[1]))))];
process.chdir('/home/user/mikdash');
const ids = new Set();
for (const [p,n] of [['/home/user/mikdash/src/game/h140/plan0.js','PLAN0'],['/home/user/mikdash/src/game/h139/site.js','PLAN'],['/home/user/mikdash/src/game/h146/site2.js','PLAN'],['/home/user/mikdash/src/game/h145/pack.js','PLAN145'],['/home/user/mikdash/src/game/h145/plan3.js','PLAN3'],['/home/user/mikdash/src/game/h144/plan4.js','PLAN'],['/home/user/mikdash/src/game/h131/model.js','PLAN'],['/home/user/mikdash/src/game/h132/model.js','PLAN'],['/home/user/mikdash/src/game/h133/model.js','PLAN'],['/home/user/mikdash/src/game/h134/model.js','PLAN'],['/home/user/mikdash/src/game/h135/model.js','PLAN'],['/home/user/mikdash/src/game/h136/model.js','PLAN'],['/home/user/mikdash/src/game/h137/model.js','PLAN'],['/home/user/mikdash/src/game/h138/model.js','PLAN']]) { const m = await import(p); for (const x of m[n]) ids.add(x.id); }
const idx = fs.readFileSync('src/game/index.js','utf8');
const b164 = new RegExp('#b164=' + idx.match(/b164=(\([a-z0-9|]+\))/)[1] + '([123])$');
const b163 = /#b163=(madaf|knafayim|chelki|mafteach|maftechot)[123]$/;
const yom = new RegExp('#yom164=' + idx.match(/yom164=(\([a-z0-9|]+\))/)[1] + '$');
const ulam = /(?:^|#)(ulam|otzar|gazit|chevel|chafira|kela|migdal|daily|shir|regel|shayara|arba|maalot|sefer|shearim|shomrim)(\d*)$/;
const bad = [];
for (const h of hs) {
  const parts = h.split('#').filter(Boolean);
  const ok = parts.every(p => {
    const x = '#'+p;
    if (/^stage=(\d+)$/.test(p)) return +p.slice(6) <= 15;
    if (ids.has(p)) return !(ulam.test(x) && parts.length===1);
    if (/^work=\w+$/.test(p)) return ids.has(p.slice(5));
    if (/^only=(gallery|wood|light|eve|sea|capstan|wicket|steps|close|gazit|golah|vault|night)$/.test(p)) return true;
    if (b164.test(x) || b163.test(x) || yom.test(x)) return true;
    if (/^(shift16[34]|test164|chai164|team150|team150-demo|rank150|kamut150|why150=sw:wall|crews154|msg154|need154=gvul|w155-open|norest155|orders155|lib155|letter155|map155|store155|w156-open|yafo156|sea156|rope156|lime156|boq156|home|shop|osef|missions|profile|midrash|tik|tik2|tik3|tsofe|machane|machane=(a|b|c|dagam|keshet))$/.test(p)) return true;
    if (/^bodek[1-4]$/.test(p) || /^eifo-(look|move|frozen)$/.test(p) || /^(shemot|mapa|seder|shearim|midot)-\d+-\d$/.test(p)) return true;
    if (ulam.test(x)) return !ids.has(p);
    return false;
  });
  if (!ok) bad.push(h);
}
console.log('total', hs.length, 'bad', bad);
// hash collisions: plain ids that also match hall
console.log('hall/work clash:', [...ids].filter(i=>ulam.test('#'+i)));
