"""Stage 02, minigame 3 (the lintel carries): the load model and its acceptance checks.
A rigid lintel on one-sided spring supports (two jambs, two or three timber props on wedges).
Units: amot along the lintel (0..14, centre 7), millimetres up, tons. Every number is a starting value for tuning (docs/specs/shlav-02-he.md, 3.3).
Run: python3 docs/specs/shlav-02-sim/mashkof_sim.py
"""
from collections import deque
def solve(supports, loads):
    """supports: list of (s, top_mm, k). loads: list of (s, w). returns (y, th, forces) ; u(s)=y+th*(s-7) is the underside height"""
    W=sum(w for _,w in loads); M=sum(w*(s-7) for s,w in loads)
    active=[True]*len(supports)
    for _ in range(50):
        a=b=c=r1=r2=0.0
        for (s,top,k),on in zip(supports,active):
            if not on: continue
            d=s-7; a+=k; b+=k*d; c+=k*d*d; r1+=k*top; r2+=k*top*d
        # sum k(top - y - th d) = W ; sum k d (top - y - th d) = M
        det=a*c-b*b
        if abs(det)<1e-12: return None
        A1=r1-W; A2=r2-M
        y=(A1*c-b*A2)/det; th=(a*A2-b*A1)/det
        F=[k*(top-y-th*(s-7)) for (s,top,k) in supports]
        new=[f>1e-9 for f in F]
        if new==active: break
        # change one support at a time (the most violated), to avoid cycling
        diff=[i for i,(a_,n_) in enumerate(zip(active,new)) if a_!=n_]
        i=max(diff,key=lambda i:abs(F[i])); active[i]=new[i]
    F=[max(0.0,f) if on else 0.0 for f,on in zip(F,active)]
    return y,th,F

def make(props, loads, g, k, kj=None, jl=0.0, jr=0.0, offs=None):
    """beam level at height g initially: prop tops = g + F0/k"""
    kj=kj or 10*k
    n=len(props); W=sum(w for _,w in loads); M=sum(w*(s-7) for s,w in loads)
    # initial forces for a level beam on props: least-norm for n=3 (equal springs levelled), exact for n=2
    d=[p-7 for p in props]; S2=sum(x*x for x in d)
    F0=[W/n + M*x/S2 for x in d]
    tops=[g+f/k+(offs[i] if offs else 0) for i,f in enumerate(F0)]
    return dict(props=props,tops=tops,k=k,kj=kj,loads=loads,jl=jl,jr=jr,W=W,F0=F0)
def state(m):
    sup=[(1,m['jl'],m['kj'])]+[(p,t,m['k']) for p,t in zip(m['props'],m['tops'])]+[(13,m['jr'],m['kj'])]
    y,th,F=solve(sup,m['loads'])
    return dict(y=y,th=th,jl=F[0],jr=F[-1],F=F[1:-1],tilt=th*12)

def explore(seats, k, d, gsteps, C, maxsteps=8, tiltmax=None, verbose=True):
    loads=[(7,6.0)]+[(s,2.0) for s in seats]
    base=make([4,7,10],loads,gsteps*d,k)
    def st(n):
        m=dict(base); m['tops']=[t-ni*d for t,ni in zip(base['tops'],n)]; return state(m)
    s0=st((0,0,0))
    def ok(s): return max(s['F'])<=C+1e-9 and (tiltmax is None or abs(s['tilt'])<=tiltmax)
    def done(s): return s['jl']+s['jr']>=0.999*10.0
    # BFS over single steps
    start=(0,0,0); seen={start:None}; q=deque([start]); goal=None; nsafe=0
    while q:
        n=q.popleft(); s=st(n)
        if done(s): goal=n; break
        for i in range(3):
            if n[i]>=maxsteps: continue
            if st(n)['F'][i]<=1e-9 and n[i]>0: continue  # already free
            m=tuple(n[j]+(1 if j==i else 0) for j in range(3))
            if m in seen: continue
            if ok(st(m)): seen[m]=(n,i); q.append(m)
    path=[]
    if goal:
        n=goal
        while seen[n]: n,i=seen[n]; path.append('WME'[i])
        path.reverse()
    # heuristics
    def run(policy):
        n=(0,0,0); seq=''
        for _ in range(40):
            s=st(n)
            if done(s): return 'OK '+seq
            alive=[i for i in range(3) if (s['F'][i]>1e-9 or n[i]==0) and n[i]<maxsteps]
            if not alive: return 'stuck '+seq
            i=policy(s,alive,n); n=tuple(n[j]+(1 if j==i else 0) for j in range(3)); seq+='WME'[i]
            if not ok(st(n)): return 'CRACK after '+seq+' F='+str([round(f,2) for f in st(n)['F']])
        return 'long '+seq
    res=dict(
      least=run(lambda s,a,n: min(a,key=lambda i:s['F'][i])),
      most=run(lambda s,a,n: max(a,key=lambda i:s['F'][i])),
      robin=run(lambda s,a,n: min(a,key=lambda i:(n[i],i))),
      west_first=run(lambda s,a,n: a[0]),
      east_first=run(lambda s,a,n: a[-1]),
      mid_first=run(lambda s,a,n: 1 if 1 in a else a[0]),
    )
    if verbose:
        print('seats',seats,'F0',[round(f,2) for f in s0['F']],'safe path',''.join(path) if goal else None,'| reachable safe states',len(seen))
        for kx,v in res.items(): print('   ',kx,':',v)
    return goal,res

if __name__=="__main__":
    K=0.7; D=5; G=3; W3=10.0; C3=0.58*W3; WARN3=0.54*W3
    print('level C: k',K,'step',D,'mm gap',G,'steps crack',C3,'warn',WARN3)
    for seats in ((3,7),(3,11),(7,11)):
        goal,res=explore(seats,K,D,G,C3,verbose=False)
        print(seats,'safe order exists:',bool(goal),'| heaviest-first:',res['most'][:2],'| lightest-first:',res['least'][:5],'| W-M-E:',res['robin'][:5],'| one end first:',res['west_first'][:5],res['east_first'][:5])
    # two props
    W2=6.0; C2=0.58*W2
    def two(seq, tall=0):
        m=make([4,10],[(7,W2)],G*D,K,offs=[0,tall]); out=[]
        for ch in seq:
            i='WE'.index(ch); m['tops'][i]-=D; s=state(m)
            out.append((ch,[round(f,2) for f in s['F']],round(s['jl']+s['jr'],2),round(s['tilt'],1),'CRACK' if max(s['F'])>C2 else ''))
        return out
    print('two props, alternate:'); [print('  ',r) for r in two('WEWEWEWE')]
    print('two props, west only:'); [print('  ',r) for r in two('WWWWW')]
    print('level B, east prop 10 mm tall, level first then alternate:'); [print('  ',r) for r in two('EEEWWEWEWE',tall=10)]

