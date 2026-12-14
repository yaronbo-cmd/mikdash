# Builds window.LIST in gallery.src.html from the m/*.js files present in the site folder.
import os,re,sys,json
site=sys.argv[1]
F=[('01','naar-avoda-v3','דמות השחקן','נער בבגדי עבודה'),('02','naara-avoda-v3','דמות השחקן','נערה בבגדי עבודה'),('03','naar-kehuna-v3','דמות השחקן','נער בבגדי כהונה'),('04','naara-chag-v3','דמות השחקן','נערה בבגדי חג'),
('05','naar-zakan-avoda-v3','פרצופים','נער עם זקן, עבודה'),('06','naar-zakan-kehuna-v3','פרצופים','נער עם זקן, כהונה'),
('07','kohen-gadol-zahav-v3','שאר הדמויות','כהן גדול, בגדי זהב'),('08','kohen-gadol-lavan-v3b','שאר הדמויות','כהן גדול, בגדי לבן'),('09','kohen-memune-v3','שאר הדמויות','הממונה'),('10','kohen-shura-v3','שאר הדמויות','כהן מן השורה'),('11','levi-meshorer-v3','שאר הדמויות','לוי משורר'),('12','levi-shoer-v3','שאר הדמויות','לוי שוער'),('13','uman-bniya-v3','שאר הדמויות','אומן בנייה'),('14','menahel-avoda-v3','שאר הדמויות','מנהל עבודה'),('15','socher-v3','שאר הדמויות','סוחר'),('16','ole-regel-v3','שאר הדמויות','עולה רגל'),('17','olat-regel-v3','שאר הדמויות','עולת רגל'),('83','ole-regel-kehe-v1','דמויות לגיוון','עולה רגל כהה עור'),('84','ole-regel-zaken-v1','דמויות לגיוון','עולה רגל זקן'),('85','isha-ola-regel-v1','דמויות לגיוון','אישה בכיסוי ראש'),('86','yeled-v1','דמויות לגיוון','ילד'),('87','banai-chason-v1','דמויות לגיוון','בנאי חסון')]
A='בעלי חיים';B='כלי בנייה';C='כלי שרת ביד';D='כלים גדולים ומתקנים'
P=[('18','keves',A,'כבש'),('19','par',A,'פר'),('20','sair',A,'שעיר'),('21','tor',A,'תור'),('21b','ben-yona',A,'בן יונה'),('22','shor-masa',A,'שור משא'),
('23','patish',B,'פטיש סתתים'),('24','makevet',B,'מקבת עץ'),('25','izmel',B,'אזמל'),('26','makosh',B,'מכוש'),('27','masor',B,'מסור'),('28','garzen',B,'גרזן'),('29','kne-mida',B,'קנה מידה'),('30','anach',B,'אנך'),('31','chevel-mida',B,'חבל מדידה'),('32','manof-yad',B,'מנוף יד'),('33','teriz',B,'טריז'),('34','sal',B,'סל'),('35','kad-mayim',B,'כד מים'),('36','sulam',B,'סולם'),('37','alunka',B,'אלונקת משא'),('38','galgelet',B,'גלגלת'),('39','kaf-tayachim',B,'כף טייחים'),('40','et',B,'עט'),('41','megila',B,'מגילה'),
('42','mizrak',C,'מזרק'),('43','machta',C,'מחתה'),('44','mazleg',C,'מזלג'),('45','mafteach',C,'מפתח'),('46','kaf',C,'כף'),('47','bazach',C,'בזך'),('48','teni',C,'טני'),('49','kuz',C,'כוז'),('50','tzlochit',C,'צלוחית'),('51','sefel',C,'ספל'),('52','kad-shemen',C,'כד שמן'),('53','melkachayim',C,'מלקחיים'),('54','pesachter',C,'פסכתר'),('55','magrefa',C,'מגרפה'),('56','sakin',C,'סכין'),('57','kalpi',C,'קלפי'),('58','chatzotzra',C,'חצוצרה'),('59','shofar',C,'שופר'),('60','kinor',C,'כינור'),('61','nevel',C,'נבל'),('62','metziltayim',C,'מצלתיים'),('63','chalil',C,'חליל'),('64','avuka',C,'אבוקה'),('65','lulav',C,'לולב'),('66','sal-bikurim',C,'סל ביכורים'),
('67','menora',D,'מנורה'),('68','shulchan',D,'שולחן לחם הפנים'),('69','mizbach-zahav',D,'מזבח הזהב'),('70','kiyor',D,'כיור'),('71','shulchan-shayish',D,'שולחן השיש'),('72','duchan',D,'דוכן הלויים'),('73','nol',D,'נול'),('74','manof-gadol',D,'מנוף גלגל גדול'),('75','agala',D,'עגלה עם יצולים ועול'),('76','shofar-nedava',D,'שופר נדבה'),('77','chatzuva',D,'חצובת הרמה'),('78','kanenet',D,'כננת'),('79','mizchelet',D,'מזחלת אבנים'),('80','lechem-hapanim',D,'חלת לחם הפנים'),('81','dfus-lechem',D,'דפוס לחם הפנים'),('82','tanur',D,'תנור המקדש')]
have=set(f[:-3] for f in os.listdir(site+'/m'))
L=[]
for n,k,g,he in F+P:
  key=n+'-'+k
  if key in have: L.append("{g:%s,n:%s,k:%s,he:%s}"%(json.dumps(g,ensure_ascii=False),json.dumps(n),json.dumps(key),json.dumps(he,ensure_ascii=False)))
src=open('gallery.src.html').read()
src=re.sub(r'window\.LIST=\[.*?\];','window.LIST=[\n'+',\n'.join(L)+'\n];',src,flags=re.S)
open('gallery.src.html','w').write(src)
print(len(L),'items; missing:',[n+'-'+k for n,k,g,he in F+P if n+'-'+k not in have])
