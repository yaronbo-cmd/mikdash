# מבחן החילוץ של ו3 מצב ב (v3_rescue_test): סימולציה על רשת הניווט של שלב הייחוס, שלושה בוטים.
# מיקום = ('m', s) על המסלול הראשי X→P1→P2→שער (s מ־0 עד 46) או ('d', u) בסמטה ללא מוצא (u מ־0 עד 8, מ־P1 מערבה).
DT=0.05; MAIN=46.0; P1=16.0; DEAD=8.0
VP=4.0; VG=3.0          # שחקן עד 4 אמות בשנייה, הקבוצה עד 3
def dist(a,b):
    if a[0]==b[0]: return abs(a[1]-b[1])
    m,d=(a,b) if a[0]=='m' else (b,a)
    return abs(m[1]-P1)+d[1]
def step_toward(pos,target,amount):
    # הזזת pos לאורך המסלול הקצר אל target
    while amount>1e-9 and dist(pos,target)>1e-9:
        if pos[0]==target[0]:
            mv=min(amount,abs(target[1]-pos[1])); pos=(pos[0],pos[1]+(mv if target[1]>pos[1] else -mv)); amount-=mv
        elif pos[0]=='d':
            mv=min(amount,pos[1]); pos=('d',pos[1]-mv); amount-=mv
            if pos[1]<=1e-9: pos=('m',P1)
        else:
            mv=min(amount,abs(P1-pos[1])); pos=('m',pos[1]+(mv if P1>pos[1] else -mv)); amount-=mv
            if abs(pos[1]-P1)<=1e-9: pos=('d',0.0)
    return pos
def sim(bot,maxt=600):
    player=('m',3.0); group=('m',0.0); walked=0.0; t=0.0; stuck=False; log=[]
    GATE=('m',MAIN)
    while t<maxt:
        if dist(group,GATE)<=3.0: return round(walked,1),round(t,1),log
        target,speed,call=bot(player,group,stuck,t)
        new=step_toward(player,target,speed*DT); walked+=dist(player,new); player=new
        d=dist(player,group)
        if d>10.0:
            if not stuck: log.append(('הקבוצה נעצרה',round(t,1),round(walked,1)))
            stuck=True
        if stuck and call and d<=10.0: stuck=False; log.append(('קרא להם',round(t,1)))
        if not stuck and d>3.0: group=step_toward(group,player,min(VG*DT,d-3.0))
        t+=DT
    return None,round(t,1),log
GATE=('m',MAIN)
def bot_pace(p,g,stuck,t): return GATE,VG,False                    # הולך בקצב הקבוצה, בדרך הקצרה
_state={'phase':0}
def bot_deadend(p,g,stuck,t):                                       # נכנס קודם לסמטה עד D וחוזר
    if _state['phase']==0:
        if dist(p,('d',DEAD))<1e-6: _state['phase']=1
        return ('d',DEAD),VG,False
    return GATE,VG,False
_s3={'phase':0}
def bot_run(p,g,stuck,t):                                           # רץ לבד במהירות מלאה, בלי לחכות
    if _s3['phase']==0:
        if dist(p,GATE)<1e-6: _s3['phase']=1
        return GATE,VP,False
    if _s3['phase']==1:                                             # הגיע לשער לבד: הרמה לא הסתיימה; חוזר עד 10 אמות וקורא
        if dist(p,g)<=9.0: _s3['phase']=2; return p,0.0,True
        return g,VP,False
    if stuck: return g,VP,True
    return GATE,VG,False
for name,b in (('בוט 1: בקצב הקבוצה, דרך קצרה',bot_pace),('בוט 2: סמטה ללא מוצא ואז לשער',bot_deadend),('בוט 3: רץ לבד לשער',bot_run)):
    w,t,log=sim(b); print(name,'→ הליכת השחקן',w,'אמה | ★★★ (≤ 55):',w is not None and w<=55,'|',log)
