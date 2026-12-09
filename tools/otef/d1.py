# ד1 הריצוף: מינימום פעולות. לכל מקטע ולכל מספר k של אבנים גדולות: חיפוש ריצוף מלא (DFS) שבודק אם k גדולות נכנסות;
# ואז חלוקת המלאי המוגבל בין המקטעים (מעבר על כל החלוקות).
import itertools
from functools import lru_cache
def max_big(W,L,bw,bl):
    # המספר המרבי של אבנים bw×bl (רוחב×אורך, בלי סיבוב) שנכנסות ברשת W×L בלי חפיפה: DFS מלא
    best=0
    cells=[(r,c) for c in range(L) for r in range(W)]
    def dfs(i,occ,n):
        nonlocal best
        best=max(best,n)
        for j in range(i,len(cells)):
            r,c=cells[j]
            if r+bw<=W and c+bl<=L:
                blk={(r+a,c+b) for a in range(bw) for b in range(bl)}
                if not blk&occ: dfs(j+1,occ|blk,n+1)
    dfs(0,frozenset(),0); return best
def solve(name,segs,stock,W=2):
    # segs: [(אורך, שטח)]; stock: {'h22','h11','beam','f12','f11'}
    mud=[L for L,t in segs if t=='mud']; wadi=[L for L,t in segs if t=='wadi']; house=[L for L,t in segs if t=='houses']; rock=[L for L,t in segs if t=='rock']
    best=None
    capm=[max_big(W,L,2,2) for L in mud]; caph=[max_big(W,L,1,2) for L in house]
    for km in itertools.product(*[range(c+1) for c in capm]):
        if sum(km)>stock['h22']: continue
        small_m=sum(W*L for L in mud)-4*sum(km)
        if small_m>stock['h11']: continue
        for kh in itertools.product(*[range(c+1) for c in caph]):
            if sum(kh)>stock['f12']: continue
            small_h=sum(W*L for L in house)-2*sum(kh)
            if small_h>stock['f11']: continue
            beams=sum(wadi)*(1 if W==2 else None)
            if beams>stock['beam']: continue
            n=sum(km)+small_m+sum(kh)+small_h+beams+len(rock)
            if best is None or n<best[0]: best=(n,km,kh)
    print(f'{name}: מינימום פעולות = {best[0]} (2×2 לפי מקטע בוץ {best[1]}, 1×2 לפי מקטע בתים {best[2]}) | משחק ריק: 10 החלקות (נכשל)')
    return best[0],(best[1],best[2])
REF=[(4,'mud'),(3,'wadi'),(5,'houses'),(2,'rock'),(4,'mud'),(3,'houses')]
R=[solve('ייחוס',REF,{'h22':2,'h11':10,'beam':5,'f12':3,'f11':16})]
R.append(solve('מלאי קצר של 2×2 (אחת)',REF,{'h22':1,'h11':12,'beam':5,'f12':3,'f11':16}))
R.append(solve('ואדי כפול (5 קורות בדיוק)',[(4,'mud'),(3,'wadi'),(4,'houses'),(2,'wadi'),(2,'rock'),(3,'mud')],{'h22':2,'h11':8,'beam':5,'f12':3,'f11':8}))
R.append(solve('בוץ ארוך (2×2: שלוש, נכנסות שתיים+אחת)',[(5,'mud'),(3,'wadi'),(4,'houses'),(3,'mud'),(2,'rock')],{'h22':3,'h11':6,'beam':3,'f12':2,'f11':6}))
assert [r[0] for r in R]==[27,30,19,17]          # ★★★ = המינימום בכל וריאנט
assert len({r[1] for r in R})==4, 'חתימת כל וריאנט (כמה גדולות בכל מקטע) שונה'
print('OK d1')
