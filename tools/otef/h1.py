# ה1 דרך העדר: דייקסטרה על (צומת, סבב, עייפות)
import heapq
# קשתות: (a,b,סוג) סוג: m=בוץ, s=שמש, c=צל, n=רגיל
E=[('S','A','n'),('S','B','c'),('A','C','m'),('A','D','s'),('B','D','c'),('B','E','m'),('C','G','n'),('D','F','s'),('E','F','c'),('F','G','s'),('D','G','m')]
TROUGH={'E'}       # שוקת בצומת: בהגעה העייפות יורדת ל־0
NOON={2,3,4}             # סבבי הצהריים
ADJ={}
for a,b,k in E: ADJ.setdefault(a,[]).append((b,k)); ADJ.setdefault(b,[]).append((a,k))
def move_fatigue(f,k,rnd):
    f+=10
    if k=='m': f+=20
    if rnd in NOON and k!='c': f+=15
    if k=='c': f=max(0,f-5)
    return f
def solve(limit):
    pq=[(0,'S',1,20)]; seen=set()
    while pq:
        n,v,r,f=heapq.heappop(pq)
        if v=='G': return n
        if (v,r,f) in seen: continue
        seen.add((v,r,f))
        for w,k in ADJ[v]:
            nf=move_fatigue(f,k,r)
            if w in TROUGH: nf=0
            if nf>=limit: continue
            heapq.heappush(pq,(n+1,w,r+1,nf))
        # המתנה במקום (סבב בלי תנועה): עייפות יורדת ב־5 בצל בלבד? כאן: המתנה מותרת, עייפות לא משתנה, נספרת כפעולה
        heapq.heappush(pq,(n+1,v,r+1,f)) if r<12 else None
    return None
print('min actions, never red (>=80):',solve(80))
print('min actions, never yellow (>=50):',solve(50))
