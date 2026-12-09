# ב1 קריאת שטח: מפה, מפולות, פותר (דייקסטרה על הקשות + אימות סדר חפירה בלי מפולת)
import heapq
MAP=[
"RRRRRRRR",
"RWddgRRR",
"RRdgdddR",
"RdddRgdR",
"RdgggddR",
"RdRRdRdR",
"RddgdRgR",
"RRdRddgR",
"RdddRgdR",
"RRRRRRCR",
]
H=len(MAP);Wd=len(MAP[0])
COST={'d':1,'g':2}
def find(ch): return next((r,c) for r in range(H) for c in range(Wd) if MAP[r][c]==ch)
S=find('W');T=find('C')
def dijkstra():
    dist={S:0};prev={};pq=[(0,S)]
    while pq:
        d,(r,c)=heapq.heappop(pq)
        if (r,c)==T: break
        if d>dist[(r,c)]: continue
        for dr,dc in ((1,0),(0,1),(0,-1)):   # מים: למטה או לצד, לא למעלה
            nr,nc=r+dr,c+dc
            if not(0<=nr<H and 0<=nc<Wd): continue
            ch=MAP[nr][nc]
            if ch=='R': continue
            w=COST.get(ch,0)
            if d+w<dist.get((nr,nc),1e9): dist[(nr,nc)]=d+w; prev[(nr,nc)]=(r,c); heapq.heappush(pq,(d+w,(nr,nc)))
    path=[T]
    while path[-1]!=S: path.append(prev[path[-1]])
    return dist[T],path[::-1]
def simulate(order):
    g=[list(r) for r in MAP]; taps=0; coll=0
    for (r,c) in order:
        ch=g[r][c]
        if ch in 'dg': taps+=COST[ch]; g[r][c]='.'
        # מפולת: עפר בלי תמיכה מתחת ובלי שני שכנים בצדדים נופל עד שנתמך
        changed=True
        while changed:
            changed=False
            for rr in range(H-2,-1,-1):
                for cc in range(Wd):
                    if g[rr][cc]!='d': continue
                    below=g[rr+1][cc]
                    L=g[rr][cc-1] if cc>0 else 'R'; Rr=g[rr][cc+1] if cc<Wd-1 else 'R'
                    if below=='.' and L in '.WC' and Rr in '.WC':
                        g[rr][cc]='.'; g[rr+1][cc]='d'; coll+=1; changed=True
    return taps,coll,g
opt,path=dijkstra()
cells=[p for p in path if MAP[p[0]][p[1]] in 'dg']
taps,coll,g=simulate(cells)
print('optimum taps',opt,'cells',len(cells),'path',path)
print('dig in path order -> taps',taps,'collapses',coll)
for row in g: print(''.join(row))
