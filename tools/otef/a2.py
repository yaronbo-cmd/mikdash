# א2 נהיגה: מדמה דטרמיניסטי של המשוואה שבנספח + נהג ייחוס. מוכיח: ★★★ בת־השגה בכל דרך ובכל וריאנט,
# ו"משחק ריק" (גז מלא, בלי בלם ובלי היגוי) אינו מקבל ★★★.
DT=0.05
def run(segs, rocks, driver, gear=1):
    # segs: [(length, slope, surface)]  rocks: [(pos, lanes)]  driver(state)->(gas,brake,lane)
    ag=1.0 if gear==1 else 1.6; vmaxg=1.5 if gear==1 else 3.0
    total=sum(s[0] for s in segs); x=0.0; v=0.0; lane=1; t=0.0
    jolts=[]; cool={}; hit=set(); prev={}
    def seg_at(x):
        a=0
        for L,sl,su in segs:
            if x<a+L: return sl,su
            a+=L
        return segs[-1][1],segs[-1][2]
    while x<total and t<3600:
        sl,su=seg_at(x)
        gas,brake,lane=driver(x,v,lane,segs,rocks)
        drag=0.8 if su=='mud' else 0.2
        vmax=1.0 if su=='mud' else vmaxg
        acc=ag*gas-3.0*brake-drag-2*sl
        nv=min(max(v+acc*DT,0.0),vmax)
        conds={1:(abs(acc)>2.5 and v>0), 2:(nv>2.0 and sl<-0.1), 4:(nv>0.8 and su=='mud')}
        for k,c in conds.items():
            if c and not prev.get(k,False) and t>=cool.get(k,-1): jolts.append((round(x,1),k)); cool[k]=t+1.0
            prev[k]=c
        nx=x+nv*DT
        for i,(p,lanes) in enumerate(rocks):
            if x<=p<nx and lane in lanes and i not in hit:
                hit.add(i)
                if nv>1.0: jolts.append((p,3))
        x,v=nx,nv; t+=DT
    return jolts,round(t,1)
def ref_driver(x,v,lane,segs,rocks):
    # יעד מהירות: 1.4; לפני בוץ ובתוכו 0.75; לפני אבן שחוסמת את כל הנתיבים 0.95; מחליף נתיב כשיש נתיב פנוי
    a=0; target=1.4; inmud=False
    for L,sl,su in segs:
        if su=='mud' and a-3<=x<a+L: target=0.75
        if su=='mud' and a<=x<a+L: inmud=True
        a+=L
    for p,lanes in rocks:
        if p-3<=x<=p:
            free=[l for l in (0,1,2) if l not in lanes]
            if free: lane=min(free,key=lambda l:abs(l-lane))
            else: target=min(target,0.95)
        elif p-8<=x<p-3:
            free=[l for l in (0,1,2) if l not in lanes]
            if free: lane=min(free,key=lambda l:abs(l-lane))
    sl=0
    a=0
    for L,s,su in segs:
        if a<=x<a+L: sl=s; drag=0.8 if su=='mud' else 0.2
        a+=L
    if v>target+0.02:
        return 0.0,(0.0 if inmud else min(0.6,(v-target)/DT/3.0)),lane
    need=(target-v)/DT+drag+2*sl
    return max(0.0,min(1.0,need)),0.0,lane
def empty_driver(x,v,lane,segs,rocks): return 1.0,0.0,1
ROUTES={
 'ייחוס: הקיצור':([(60,0.12,'dirt'),(50,-0.15,'dirt')],[(75,{1}),(90,{1}),(100,{1})]),
 'ייחוס: דרך העפר':([(60,0.03,'dirt'),(20,0.02,'mud'),(60,0.05,'dirt'),(20,0.0,'mud'),(60,0.04,'dirt')],[]),
 'וריאנט: זיגזג בירידה':([(50,0.18,'dirt'),(60,-0.18,'dirt')],[(60,{1}),(72,{0,1}),(85,{1,2}),(100,{1})]),
 'וריאנט: בוץ בתחתית הירידה':([(40,0.02,'dirt'),(50,-0.12,'dirt'),(25,0.0,'mud'),(30,0.05,'dirt'),(40,-0.10,'dirt'),(25,0.03,'mud'),(45,0.04,'dirt')],[]),
 'וריאנט: דרך טרשים':([(70,0.08,'dirt'),(80,-0.12,'dirt'),(60,0.0,'dirt')],[(30,{0,1,2}),(95,{0,1,2}),(130,{0,1,2}),(170,{0,1})]),
}
def signature(segs,rocks):
    ev=[]; a=0; prev=0
    for L,sl,su in segs:
        if su=='mud': ev.append((a,'Md' if prev<-0.05 else 'M'))
        a+=L; prev=sl
    lane=1
    for p,lanes in rocks:
        free=[l for l in (0,1,2) if l not in lanes]
        if not free: ev.append((p,'R'))
        elif lane in lanes: lane=min(free,key=lambda l:abs(l-lane)); ev.append((p,'L'))
    return ' '.join(k for _,k in sorted(ev))
SIG={}
for name,(segs,rocks) in ROUTES.items():
    j,t=run(segs,rocks,ref_driver)
    je,te=run(segs,rocks,empty_driver)
    je2,_=run(segs,rocks,empty_driver,gear=2)
    print(f'{name}: נהג ייחוס טלטלות={len(j)} {j} | משחק ריק הילוך 1 טלטלות={len(je)} | הילוך 2 טלטלות={len(je2)}')
    assert len(j)==0 and len(je)>=2 and len(je2)>=2          # ★★★ בת־השגה; משחק ריק לא מקבל ★★ (יותר מתזוזה אחת)
    SIG[name]=signature(segs,rocks)
# חתימת החלטה = רצף ההחלטות שהדרך כופה: L = החלפת נתיב לפני אבן · R = האטה מול אבן בכל הנתיבים · M = האטה לפני בוץ · Md = האטה כבר בירידה שלפני הבוץ
print(SIG)
assert len(set(SIG.values()))==5, 'כל דרך וכל וריאנט כופים רצף החלטות אחר'
print('OK a2')
