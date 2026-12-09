# ג1 החוליות: מינימום הקשות. כל חיבור בלתי תלוי (סיבוב חוליה מסובב את כל הבאות אחריה, ולכן משנה רק את הזווית היחסית שלה).
# לכל חיבור: BFS על מעגל של 24 מצבים (15°). משווה לנוסחה שבנספח.
from collections import deque
def rel(a): return [a[0]]+[a[i]-a[i-1] for i in range(1,len(a))]
def bfs(d,oneway):
    d%=24; seen={0:0}; q=deque([0])
    while q:
        s=q.popleft()
        if s==d: return seen[s]
        for m in ((1,) if oneway else (1,-1)):
            n=(s+m)%24
            if n not in seen: seen[n]=seen[s]+1; q.append(n)
def solve(name,start,goal,oneway=()):
    rs,rg=rel(start),rel(goal)
    delta=[(g-s)//15 for s,g in zip(rs,rg)]
    per=[bfs(d,i in oneway) for i,d in enumerate(delta)]
    formula=sum((d%24) if i in oneway else min(d%24,24-d%24) for i,d in enumerate(delta))
    assert sum(per)==formula
    leaks0=sum(1 for d in delta if d%24)
    sig=tuple(0 if d%24==0 else (1 if d%24<=12 else -1) for d in delta)   # חתימת החלטה: כיוון הסיבוב בכל חיבור
    print(f'{name}: δ={delta} מינימום={sum(per)} | ★★ ≤ {sum(per)+3} | משחק ריק: {leaks0} נזילות (נכשל) | חתימה={sig}')
    assert leaks0>0
    return sum(per),sig
REF_S=[0,30,30,-15,45,60,60,0,-30,15]; REF_G=[0,15,15,15,30,30,45,45,30,30]
m0,s0=solve('ייחוס (שרשרת 10)',REF_S,REF_G); assert m0==17
m1,s1=solve('שרשרת ארוכה (14)',[0,45,15,15,-30,60,90,45,45,0,-15,30,75,60],[0,15,15,30,30,45,45,45,60,60,45,45,30,30]); assert m1==30
m2,s2=solve('יעד בצורת ח',[0,0,15,-15,30,0,45,90,60,120],[0,90,90,90,0,0,0,-90,-90,-90]); assert m2==38
assert len({s0,s1,s2})==3, 'חתימת כל וריאנט שונה'
print('OK g1')
