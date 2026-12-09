# בדיקה עצמאית לז3 (בלי קוד משותף עם z3.py): BFS על מצב (התקדמות בכל פרויקט, מים), כל חלוקה של עד 3 יחידות בכל צעד.
# סדר העדכון: מים של פרויקט בסוף הצעד שבו הושלם; מי המרזב בסוף צעד 3 אם הושלם עד אז וירד גשם.
import itertools
P=('bor','shoev','tzinor','marzev')
def allocs():
    for a in itertools.product(range(4),repeat=4):
        if sum(a)<=3: yield a
def step(state,alloc,t,cost,gain,rain):
    prog,water,used=state
    np=[]
    for i,p in enumerate(P):
        v=prog[i]+alloc[i]
        if v>cost[p]: return None
        np.append(v)
        if prog[i]<cost[p] and v==cost[p] and p!='marzev': water+=gain[p]
    if t==3 and np[3]==cost['marzev'] and rain: water+=gain['marzev']
    return (tuple(np),water,used+sum(alloc))
def best_from(states,t0,cost,gain,need,rain):
    cur=set(states)
    for t in range(t0,5):
        nxt=set()
        for s in cur:
            for a in allocs():
                n=step(s,a,t,cost,gain,rain)
                if n: nxt.add(n)
        cur=nxt
    ok=[s[2] for s in cur if s[1]>=need]
    return min(ok) if ok else None
C={'bor':4,'shoev':3,'tzinor':3,'marzev':2}; G={'bor':8,'shoev':6,'tzinor':10,'marzev':4}
def run(cost=C,need=24,well=10,rain=True): return best_from([((0,0,0,0),well,0)],1,cost,G,need,rain)
r=[run(),run(rain=False),run(cost={**C,'tzinor':2}),run(well=4)]
print('ייחוס, בלי גשם, חבר פתח צינור, באר חלשה:',r); assert r==[5,6,4,8]
# ענן בשמיים: הגשם מתגלה בתחילת צעד 2. לכל חלוקה אפשרית של צעד 1 (כולן): ההמשך המיטבי אם ירד ואם לא.
table={}
for a in allocs():
    s1r=step(((0,0,0,0),10,0),a,1,C,G,True); s1n=step(((0,0,0,0),10,0),a,1,C,G,False)
    if s1r is None: continue
    table[a]=(best_from([s1r],2,C,G,24,True),best_from([s1n],2,C,G,24,False))
best_rain=min(v[0] for v in table.values()); best_dry=min(v[1] for v in table.values())
robust=sorted(a for a,v in table.items() if v==(best_rain,best_dry))
print('ענן: מיטבי אם ירד =',best_rain,'| אם לא ירד =',best_dry,'| חלוקות צעד 1 שמשיגות את שניהם:',[dict(zip(P,a)) for a in robust])
print('ענן: מי שגמר מרזב בצעד 1:',sorted({v for a,v in table.items() if a[3]==2}))
assert (best_rain,best_dry)==(5,6)
assert all(a[3]==0 for a in robust), 'כל פתיחה מיטבית לשני המקרים דוחה את המרזב'
assert all(v[1]>=8 for a,v in table.items() if a[3]==2), 'מרזב בצעד 1 עולה לפחות 8 אם לא ירד גשם'
print('חסם בלי חיפוש: ייחוס צריך 14 כדים; צינור = 10 ב־3 יחידות; 4 הכדים הנותרים עולים לפחות 2 יחידות ⇒ לפחות 5')
print('OK check_z3')
