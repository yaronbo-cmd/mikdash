# בדיקה עצמאית לב3: הרצת פתרון הייחוס שבנספח (פעולה אחת בכל מרווח) במדמה פשוט נפרד
SPRING=[6,2,8,0,6,4]
OPEN_BEFORE={3:['g5'],4:['g1'],5:['g2'],6:['g4']}
lv={'B1':5,'B2':5,'B3':5,'B4':5}; g={k:False for k in ('g1','g2','g3','g4','g5')}
for t in range(1,7):
    for x in OPEN_BEFORE.get(t,[]): g[x]=True
    s=SPRING[t-1]; flood=False
    if g['g1'] and g['g2']: a=s//2+s%2; b=s//2
    elif g['g1']: a,b=s,0
    elif g['g2']: a,b=0,s
    else: a=b=0
    if a>3 or b>3: flood=True
    lv['B1']+=min(a,3); lv['B2']+=min(b,3)
    for gate,src,dst in (('g3','B1','B3'),('g4','B2','B4'),('g5','B2','B3')):
        if g[gate]:
            m=min(3,lv[src]); lv[src]-=m; lv[dst]+=m
    for k in lv:
        if lv[k]>10: flood=True; lv[k]=10
    for k,n in (('B3',2),('B4',1),('B1',1)):
        assert lv[k]>=n,('thirst',t,k); lv[k]-=n
    print(t,[lv[k] for k in ('B1','B2','B3','B4')],'flood' if flood else '')
# אופטימליות (חיפוש נפרד, בלי קוד משותף עם b3.py): אין פתרון בפחות מ־4 החלפות. מעבר על כל הדרכים לפזר עד 3 החלפות על 6 המרווחים.
import itertools
def ok(plan):
    lv={'B1':5,'B2':5,'B3':5,'B4':5}; g={k:False for k in ('g1','g2','g3','g4','g5')}
    for t in range(1,7):
        for x in plan.get(t,[]): g[x]=not g[x]
        s=SPRING[t-1]
        if g['g1'] and g['g2']: a=s//2+s%2; b=s//2
        elif g['g1']: a,b=s,0
        elif g['g2']: a,b=0,s
        else: a=b=0
        if a>3 or b>3: return False
        lv['B1']+=a; lv['B2']+=b
        for gate,src,dst in (('g3','B1','B3'),('g4','B2','B4'),('g5','B2','B3')):
            if g[gate]:
                m=min(3,lv[src]); lv[src]-=m; lv[dst]+=m
        if any(v>10 for v in lv.values()): return False
        for k,n in (('B3',2),('B4',1),('B1',1)):
            if lv[k]<n: return False
            lv[k]-=n
    return True
moves=[(t,x) for t in range(1,7) for x in ('g1','g2','g3','g4','g5')]
for k in range(0,5):
    found=0
    for combo in itertools.combinations_with_replacement(moves,k):
        plan={}
        for t,x in combo: plan.setdefault(t,[]).append(x)
        if ok(plan): found+=1
    print('החלפות =',k,'→ פתרונות:',found)
