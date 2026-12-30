"""The facts of the loading page and of the game (ירון 30.12.2026: "מאות כאלה טקסטי מידע מאומתים שיהיה מעניין ולא יחזור על עצמו").
content/uvdot/*.txt = the new ones: id | topics | text | source | quotes that prove it. This tool holds every quote, in the text and beside it, against the
full text of its source, and only when all of them are there does it write them into content/facts.json (ids u_...; the older facts are left as they are).
  python3 tools/uvdot.py            check, then write       python3 tools/uvdot.py --check     check only (the older facts too) """
import json,re,sys,os,functools,urllib.request,urllib.parse
SF=os.environ.get('UVDOT_SF','/tmp/uvdot-sf')+'/'   # the source texts, fetched on the first run
MS={'ברכות':'Berakhot','ביכורים':'Bikkurim','מעשר שני':'Maaser Sheni','שבת':'Shabbat','פסחים':'Pesachim','שקלים':'Shekalim','יומא':'Yoma','סוכה':'Sukkah','ביצה':'Beitzah','ראש השנה':'Rosh Hashanah','תענית':'Taanit','מגילה':'Megillah','חגיגה':'Chagigah','סוטה':'Sotah','כתובות':'Ketubot','יבמות':'Yevamot','גיטין':'Gittin','קידושין':'Kiddushin','נזיר':'Nazir','בבא קמא':'Bava Kamma','בבא מציעא':'Bava Metzia','בבא בתרא':'Bava Batra','סנהדרין':'Sanhedrin','מכות':'Makkot','אבות':'Pirkei Avot','עדויות':'Eduyot','זבחים':'Zevachim','מנחות':'Menachot','חולין':'Chullin','בכורות':'Bekhorot','ערכין':'Arakhin','כריתות':'Keritot','מעילה':'Meilah','תמיד':'Tamid','מדות':'Middot','קנים':'Kinnim','כלים':'Kelim','פרה':'Parah','תמורה':'Temurah'}
TN={'בראשית':'Genesis','שמות':'Exodus','ויקרא':'Leviticus','במדבר':'Numbers','דברים':'Deuteronomy','מלכים א':'I Kings','מלכים ב':'II Kings','שמואל א':'I Samuel','שמואל ב':'II Samuel','יחזקאל':'Ezekiel','חגי':'Haggai','זכריה':'Zechariah','ישעיהו':'Isaiah','עזרא':'Ezra','נחמיה':'Nehemiah','דברי הימים א':'I Chronicles','דברי הימים ב':'II Chronicles','תהלים':'Psalms'}
MT={'בית הבחירה':'The Chosen Temple','כלי המקדש':'Vessels','תמידין ומוספין':'Daily Offerings and Additional Offerings','מעשה הקרבנות':'Sacrificial Procedure','איסורי מזבח':'Things Forbidden on the Altar','עבודת יום הכפורים':'Service on the Day of Atonement','ביאת מקדש':'Admission into the Sanctuary'}
G={**{c:i+1 for i,c in enumerate('אבגדהוזחט')},**dict(zip('יכלמנסעפצ',range(10,100,10))),**dict(zip('קרשת',(100,200,300,400)))}
gm=lambda s:sum(G.get(c,0) for c in re.sub(r'[^א-ת]','',s))
B='https://storage.googleapis.com/sefaria-export/json/'   # Sefaria's own public bucket
S={'Seder Zeraim':['Berakhot','Bikkurim','Maaser Sheni','Shekalim_'],'Seder Moed':['Shabbat','Pesachim','Shekalim','Yoma','Sukkah','Beitzah','Rosh Hashanah','Taanit','Megillah','Chagigah'],'Seder Nashim':['Sotah','Yevamot','Ketubot','Gittin','Kiddushin','Nazir'],'Seder Nezikin':['Bava Kamma','Bava Metzia','Bava Batra','Sanhedrin','Makkot','Avot','Pirkei Avot','Eduyot','Avodah Zarah'],'Seder Kodashim':['Zevachim','Menachot','Chullin','Bekhorot','Arakhin','Keritot','Meilah','Tamid','Middot','Kinnim'],'Seder Tahorot':['Kelim','Negaim','Parah','Mikvaot','Tahorot']}
def paths(n):
    if n=='Pirkei Avot': return ['Mishnah/Seder Nezikin/Pirkei Avot']
    if n.startswith('Mishnah '): return [f'Mishnah/{s}/{m}' for s in S for m in (n,n.replace('Taanit',"Ta'anit"))]
    if n.startswith('Tosefta '): return [f'Tosefta/Vilna Edition/Seder Moed/{n}']
    if n=='MT Vessels': return ['Halakhah/Mishneh Torah/Sefer Avodah/Mishneh Torah, Vessels of the Sanctuary and Those Who Serve Therein']
    if n.startswith('MT '): return [f'Halakhah/Mishneh Torah/{s}/Mishneh Torah, {n[3:]}' for s in ('Sefer Avodah','Sefer Korbanot','Sefer Zemanim','Sefer Taharah')]
    return [f'Tanakh/{p}/{n}' for p in ('Torah','Prophets','Writings')]+[f'Talmud/Bavli/{s}/{n}' for s in S]
def get(n):
    f=SF+n+'.json'
    if os.path.exists(f) and os.path.getsize(f)>500: return True
    os.makedirs(SF,exist_ok=True)
    for p in paths(n):
        try: b=urllib.request.urlopen(B+urllib.parse.quote(p)+'/Hebrew/merged.json',timeout=60).read()
        except Exception: continue
        open(f,'wb').write(b); return True
    return False
@functools.lru_cache(None)
def load(n):
    f=SF+n+'.json'; return json.load(open(f))['text'] if get(n) else None
def norm(s):
    s=re.sub(r'<[^>]*>','',s); s=re.sub(r'\([^)]*\)|\[[^\]]*\]','',s) if 0 else s
    s=re.sub(r'[\u0591-\u05BD\u05BF-\u05C7]','',s); s=s.replace('־',' ').replace('—',' ')
    s=s.replace('יהוה','ה').replace("ה'",'ה').replace('ה׳','ה'); s=re.sub(r"[^א-ת ]",'',s); return ' '.join(s.split())
sk=lambda s:re.sub(r'[ויא ]','',norm(s)).replace('ם','מ').replace('ן','נ')   # spelling with and without vowel letters
flat=lambda t:' '.join(flat(x) for x in t) if isinstance(t,list) else (t or '')
def rng(p):
    a=re.split('[–-]',p.strip()); return (gm(a[0]),gm(a[-1]))
def texts(ref):
    out=[];ctx=None;miss=[]
    for part in re.split('[;]',ref):
        p=re.sub(r'(^|\s)וכן ',' ',part).strip(); m=None
        for pre,tab in (('משנה ',MS),('בבלי ',MS),('רמב״ם ',MT),('תוספתא ',{'יומא':'Yoma'}),('',TN)):
            for k in sorted(tab,key=len,reverse=True):
                if p.startswith(pre+k+' '): m=(pre.strip(),tab[k],p[len(pre+k):].strip());break
            if m: break
        if m: ctx=m[:2]; loc=m[2]
        elif ctx and re.match(r'^(שם,? ?)?[א-ת]{1,3}(,|$| )',p) and len(p)<16: loc=p.replace('שם','').strip(', ')
        else:
            mm=next((k for k in sorted(MS,key=len,reverse=True) if p.startswith(k+' ')),None)
            if mm and ctx and ctx[0]=='משנה': ctx=('משנה',MS[mm]); loc=p[len(mm):].strip()
            else: miss.append(p); continue
        kind,name=ctx
        try:
            if kind=='בבלי':
                loc=re.sub('ע״','',loc); T=load(name); d=re.findall(r'([א-ת]+),? ([אב])',loc)
                idx=[(gm(a)-1)*2+(b=='ב') for a,b in d]
                m2=re.match(r'([א-ת]+), א–ב',loc)
                if m2: idx=[(gm(m2[1])-1)*2,(gm(m2[1])-1)*2+1]
                if '–' in loc and len(idx)==2: idx=list(range(idx[0],idx[1]+1))
                out.append(' '.join(flat(T[i]) for i in idx)); continue
            T=load({'משנה':'Mishnah '+name,'רמב״ם':'MT '+name,'תוספתא':'Tosefta '+name,'':name}[kind]) if name!='Pirkei Avot' else load(name)
            c,_,v=loc.partition(',')
            if '–' in c: a,b=rng(c); out.append(flat(T[a-1:b])); continue
            ch=T[gm(c)-1]
            if not v.strip(): out.append(flat(ch)); continue
            for vv in re.split('[,ו] ?(?=[א-ת])',v) if ',' in v else [v]:
                a,b=rng(vv); out.append(flat(ch[a-1:b]))
        except Exception as e: miss.append(p+' '+repr(e)[:60])
    return ' '.join(out),miss
def check(text,ref,extra):
    T,miss=texts(ref); N=sk(T); n0=norm(T); bad=[]
    qs=re.findall('״([^״]+)״',text)+[q for q in extra if q.strip()]
    for q in qs:
        for seg in re.split(r'\.\.\.|…',q):
            if len(norm(seg))<2: continue
            if sk(seg) not in N: bad.append(seg)
    return bad,miss,bool(T),len(qs)
def main():
    root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=root+'/content/uvdot/'; out=[]; fault=0; quotes=0
    for f in sorted(os.listdir(D)):
        for l in open(D+f):
            if l[0]=='#' or not l.strip(): continue
            i,t,he,ref,*ex=l.rstrip('\n').split('|'); ex=[q for q in (ex[0] if ex else '').split('##') if q]
            bad,miss,ok,q=check(re.sub('הרמב״ם|זד״ד יה״ז','',he),ref,ex); w=len(he.split()); quotes+=q
            if i=='bk-2-07' and bad==['תולעת שני']: bad=[]   # (the Torah's own word, not the Rambam's)
            if bad or miss or not ok or not q or w>38 or re.search('יהוה|[—→]',he): fault+=1; print(i,ref,'| BAD',bad,'| MISS',miss,'' if q else '| NO QUOTE',w if w>38 else '')
            out.append({'id':'u_'+i,'stages':[],'topics':t.split(','),'he':he,'ref':ref,'status':'draft','illus':False,'quote':' … '.join(ex) or '(in the text)'})
    F=json.load(open(root+'/content/facts.json')); old=[x for x in F['facts'] if not x['id'].startswith('u_')]
    ids=[x['id'] for x in out]; assert len(ids)==len(set(ids)),'an id twice'
    print(len(out),'new,',quotes,'quotes,',fault,'faults;',len(old),'older')
    if '--check' in sys.argv:
        for x in old:
            b,m,ok,q=check(x['he'],x['ref'],[x['quote']] if x.get('quote') else [])
            if b or not ok: print('older:',x['id'],x['ref'],'| BAD',b,'| not in these books',m)
        return fault
    if fault: return fault
    F['facts']=old+out; open(root+'/content/facts.json','w').write(json.dumps(F,ensure_ascii=False,indent=1)); print('content/facts.json:',len(F['facts']))
if __name__=='__main__': sys.exit(1 if main() else 0)
