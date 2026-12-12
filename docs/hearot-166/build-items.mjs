import fs from 'fs';
import { S } from './items.mjs';
const pb = JSON.parse(fs.readFileSync('pb.json','utf8'));
const WT = {157:'שלב ב, דרגה 1: המשמרת הראשונה',158:'שלב ב, דרגה 2: מיומן',159:'שלב ב, דרגה 3: ותיק',160:'שלב ב, דרגה 4: מומחה (ההיכל)',161:'שלב ב, דרגה 5: מצטיין המשמרת',162:'שלב ב: לוח השנה (שבת, ראש חודש, רגלים, חנוכה)',164:'שלב ב: שאר השנה'};
const head = [{n:'המשמרת המלאה, מתחילתה', l:[['שחק','#shift164']]},{n:'מצב בדיקה: כל התחנות בכל הרמות', l:[['פתח','#test164']]}];
for (const w of ['157','158','159','160','161','162','164']) {
  const rows = pb.filter(r=>r[0]===w).map(([_,k,n])=>({n, l:[1,2,3].map(i=>['רמה '+i,'#b164='+k+i])}));
  if (w==='157') rows.unshift(...head);
  if (w==='164') rows.push({n:'הסיום: "המקדש שלך חי"', l:[['שחק','#chai164']]});
  S.push({id:'b'+w, title:WT[w], sub:'', rows});
}
S.push({id:'b163', title:'שלב ב: ביחד (בלי שרת)', sub:'', rows:[{n:'המשמרת עם חבר', l:[['שחק','#shift163']]},
 ...[['madaf','מדף המסירה'],['knafayim','כנפי השער, יחד'],['chelki','חדשים לקטורת, בשניים'],['mafteach','שבעת המפתחות'],['maftechot','מסע המפתחות']].map(([k,n])=>({n,l:[1,2,3].map(i=>['רמה '+i,'#b163='+k+i])}))]});
const days=[['chol','יום חול'],['erev','ערב שבת'],['shabbat','שבת'],['rc','ראש חודש'],['erevpesach','ערב פסח'],['omer','העומר'],['cholpesach','חול המועד פסח'],['shavuot','שבועות'],['bikurim','ביכורים'],['rh','ראש השנה'],['taanit','תענית'],['yk','יום הכיפורים'],['sukkot','סוכות'],['hoshana','הושענא רבה'],['shmini','שמיני עצרת'],['chanukah','חנוכה'],['pesachsheni','פסח שני'],['karoz','הכרוז'],['shulchani','השולחנים'],['truma','תרומת הלשכה'],['hakhel','הקהל']];
S.push({id:'yom', title:'שלב ב: משמרת ביום מסוים', sub:'המשמרת כולה, ביום שנבחר', rows: days.map(([k,n])=>({n, l:[['שחק','#shift164#yom164='+k]]}))});
const hall=[['ulam','אולם המשחקים (הכניסה)'],['otzar','לוח האוצר'],['gazit','נדבכי גזית'],['chevel','חבל המידה'],['chafira','החפירה'],['kela','קלע המחצבה'],['migdal','מגדל הנדבכים'],['daily','אתגר היום'],['shir','שיר הלויים'],['regel','עולה הרגל'],['shayara','שיירת הגמלים'],['arba','ארבע בנדבך'],['maalot','מרוץ המעלות'],['sefer','ספר המקדש'],['shearim','שערי הר הבית (חיי המקדש)'],['shomrim','השומרים (חיי המקדש)']];
S.push({id:'ulam', title:'אולם המשחקים', sub:'', rows: hall.map(([k,n])=>({n, l:[['שחק','#stage=1#'+k]]}))});
const GH={shemot:'שמות',mapa:'מפת העזרה',seder:'סדר העבודה',shearim:'השערים',midot:'בנה במידות'};
const GR={"1":"מקומות ומידות המקדש","2":"המזבח והכלים","3":"בגדי כהונה","4":"בעלי החיים ומומיהם","5":"סוגי הקרבנות","6":"עבודת הקרבן: מהשחיטה עד ההקטרה","7":"איזהו מקומן","8":"מנחות ולחם הפנים","9":"התמיד וסדר היום","10":"הקטורת","11":"מועדים, מוספים ויום הכיפורים","12":"הכהונה, המשמרות והממונים"};
const GG={1:'shemot mapa shearim',2:'shemot shearim midot',3:'shemot shearim midot',4:'shemot shearim midot',5:'shemot shearim',6:'shemot seder shearim',7:'shearim',8:'shemot shearim',9:'shemot shearim midot',10:'shemot mapa shearim',11:'shemot midot',12:'shemot shearim midot'};
S.push({id:'midrash', title:'בית המדרש', sub:'', rows:[{n:'בית המדרש (הכניסה)', l:[['פתח','#stage=1#midrash']]},
 ...Object.keys(GR).map(g=>({n:'קבוצה '+g+': '+GR[g], l:GG[g].split(' ').map(k=>[GH[k],'#'+k+'-'+g+'-1'])})),
 {n:'בודק המומים', l:[1,2,3,4].map(i=>['רמה '+i,'#bodek'+i])},
 {n:'התיקים', l:[['תיק קרבן','#tik'],['מקום ועבודה','#tik2'],['עבודת המקדש','#tik3']]},
 {n:'הצופה', l:[['פתח','#tsofe']]}, {n:'איפה אני', l:[['מסתכל','#eifo-look'],['זז','#eifo-move'],['קפוא','#eifo-frozen']]} ]});
S.push({id:'machane', title:'מחנה הבונים', sub:'החצר האישית', rows:[{n:'המחנה שלי', l:[['פתח','#stage=1#machane']]},
 {n:'בדרגות בדיקה', l:[['א','#machane=a'],['ב','#machane=b'],['ג','#machane=c'],['דגם','#machane=dagam'],['קשת','#machane=keshet']]}]});
S.push({id:'base', title:'הבסיס: תפריט, שוק ואוסף', sub:'', rows:[{n:'מסך הבית', l:[['פתח','#stage=1#home']]},{n:'השוק', l:[['פתח','#stage=1#shop']]},{n:'האוסף', l:[['פתח','#stage=1#osef']]},{n:'המשימות', l:[['פתח','#stage=1#missions']]},{n:'הפרופיל', l:[['פתח','#stage=1#profile']]}]});
for (const s of S) for (const r of s.rows) r.id = s.id+':'+r.l[0][1].replace(/[^a-zA-Z0-9=:-]/g,'');
fs.writeFileSync('items.json', JSON.stringify(S));
console.log(S.length, S.reduce((a,s)=>a+s.rows.length,0), S.reduce((a,s)=>a+s.rows.reduce((b,r)=>b+r.l.length,0),0));
