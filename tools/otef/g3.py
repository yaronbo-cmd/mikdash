# ג3 גשר האמה: מודל עומס פשוט ומוגדר; עלות מינימלית לכל תצורה
import itertools
PARTS={'S':(10,2),'A':(14,3),'K':(18,4)}   # (חוזק, עלות) אבן, אבן קשת, אבן ראשה
MAXC=3                                     # עד 3 נדבכים במקום אחד; החוזקים מתחברים
ONE=[1.0,0.8,0.6,0.45,0.6,0.8,1.0]
TWO=[0.4,0.3,0.2,0.3,0.4]
PIER_LEVELS=2; PIER_F=0.5                  # עמוד אמצעי: 4 קומות, בכל קומה כוח 0.5*Q
def min_slot(force,need_k):
    best=None
    for n in range(1,MAXC+1):
        for combo in itertools.combinations_with_replacement('SAK',n):
            if need_k and 'K' not in combo: continue
            if not need_k and 'K' in combo: continue   # אבן ראשה רק במרכז הקשת
            st=sum(PARTS[p][0] for p in combo); c=sum(PARTS[p][1] for p in combo)
            if st>=force and (best is None or c<best[0] or (c==best[0] and n<best[2])): best=(c,combo,n)
    return best
def design(Q):
    res={}
    tot=0;parts=0;ok=True;detail=[]
    for i,f in enumerate(ONE):
        b=min_slot(Q*f,i==3)
        if b is None: ok=False;break
        tot+=b[0];parts+=b[2];detail.append(b[1])
    res['one']=(tot,parts,detail) if ok else None
    tot=0;parts=0;detail=[]
    for arch in range(2):
        for i,f in enumerate(TWO):
            b=min_slot(Q*f,i==2); tot+=b[0];parts+=b[2];detail.append(b[1])
    pb=min_slot(Q*PIER_F,False)
    tot+=PIER_LEVELS*pb[0]; parts+=PIER_LEVELS*pb[2]
    res['two']=(tot,parts,detail,('pier level',pb[1]))
    return res
for Q in (20,40):
    r=design(Q); print('Q',Q); [print(' ',k,v) for k,v in r.items()]
