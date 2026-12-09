# ד3 ציון הקברות: עדויות (אחת שגויה) + בדיקות; עץ החלטה מינימלי
import itertools, functools
# נקודות על רשת 3x3: מספר = 3*שורה+עמודה+1; שורה 0 = צפון, עמודה 0 = מערב
POS={p:((p-1)//3,(p-1)%3) for p in range(1,10)}
TRUE={3,4,8}
SIGNS={1:(1,0,0),2:(0,1,0),3:(1,1,0),4:(0,1,1),5:(0,0,1),6:(1,0,0),7:(0,0,0),8:(1,0,1),9:(0,1,0)}  # (אבן שקועה, עשב שונה, תלולית)
assert all((sum(SIGNS[p])>=2)==(p in TRUE) for p in SIGNS)
T=[
 ("בכל שורה יש קבר אחד בדיוק", lambda S: sorted(POS[p][0] for p in S)==[0,1,2]),
 ("אין קבר בעמודה המזרחית", lambda S: all(POS[p][1]!=2 for p in S)),       # שגויה (נקודה 3 במזרח)
 ("בעמודה האמצעית יש קבר אחד בדיוק", lambda S: sum(POS[p][1]==1 for p in S)==1),
]
subs=[frozenset(s) for s in itertools.combinations(range(1,10),3)]
truth=[ [t[1](S) for t in T] for S in subs]
print('testimonies true on TRUE set:',[t[1](TRUE) for t in T])
cands=[S for S,tv in zip(subs,truth) if sum(tv)==2]
print('candidates (exactly one testimony wrong):',len(cands))
@functools.lru_cache(None)
def depth(cs, checked):
    cs=list(cs)
    if len(cs)<=1: return 0
    best=99
    for p in range(1,10):
        if p in checked: continue
        a=frozenset(S for S in cs if p in S); b=frozenset(S for S in cs if p not in S)
        if not a or not b: continue
        d=1+max(depth(a,checked|{p}),depth(b,checked|{p}))
        best=min(best,d)
    return best
print('min worst-case checks to be sure:',depth(frozenset(cands),frozenset()))
print('without testimonies:',depth(frozenset(subs),frozenset()))
