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
    # the heaviest-first rule with every tie-break ("when two carry the same, either one"): none may crack or shout
    def ties(seats):
        loads=[(7,6.0)]+[(s,2.0) for s in seats]; base=make([4,7,10],loads,G*D,K); res=[]
        def st(n):
            m=dict(base); m['tops']=[t-ni*D for t,ni in zip(base['tops'],n)]; return state(m)
        def go(n,seq,mx):
            s=st(n); mx=max(mx,max(s['F']))
            if s['jl']+s['jr']>=0.999*W3 or len(seq)>30: res.append((seq,mx)); return
            alive=[i for i in range(3) if s['F'][i]>1e-9 or n[i]==0]
            top=max(s['F'][i] for i in alive)
            for i in alive:
                if s['F'][i]>=top-0.02:
                    m=list(n); m[i]+=1; go(tuple(m),seq+'WME'[i],mx)
        go((0,0,0),'',0.0); return res
    for seats in ((3,7),(3,11),(7,11)):
        r=ties(seats); peak=max(x[1] for x in r)
        print(seats,'heaviest-first, all tie-breaks:',len(r),'routes, steps',min(len(x[0]) for x in r),'to',max(len(x[0]) for x in r),'| peak prop load',round(peak,2),'| below warn:',peak<WARN3)
    # two props (levels A and B). Thresholds for the two-prop gates: shout above 57%, crack above 63% of the 6 t lintel.
    # The loads that can occur are 3.0 (normal), 3.11 and 3.34 (one end has landed, normal), 3.67 (a two-step lead with one end down), 4.0 (three steps on one side).
    W2=6.0; C2=0.63*W2; WARN2=0.57*W2; MARK=10.0  # MARK: plumb stays on the mark up to a tilt of one step (10 mm over the 12 amot between the jambs)
    def two(seq, tall=0):
        """W / E: one step on the west / east wedge pair. J: the stuck west pair jumps two steps (level B)."""
        m=make([4,10],[(7,W2)],G*D,K,offs=[0,tall]); out=[]
        for ch in seq:
            if ch=='J': m['tops'][0]-=2*D
            else: m['tops']['WE'.index(ch)]-=D
            s=state(m); f=max(s['F']); landed=s['jl']>1e-9 or s['jr']>1e-9; off=abs(s['tilt'])>MARK+1e-6
            note='CRACK' if f>C2 else ('chip (an end landed with the plumb off) + shout' if landed and off else ('plumb off' if off else ''))
            out.append((ch,[round(x,2) for x in s['F']],'jambs',round(s['jl'],2),round(s['jr'],2),'tilt mm',round(s['tilt'],1),note))
        return out
    print('two props: crack above',round(C2,2),'shout above',round(WARN2,2))
    print('level A, alternate (40 points):'); [print('  ',r) for r in two('WEWEWEWE')]
    print('level A, west only (cracks on the third step):'); [print('  ',r) for r in two('WWW')]
    print('level A, two steps ahead when the end lands (chip):'); [print('  ',r) for r in two('WWEW')]
    print('level B (east prop 10 mm tall, west pair stuck). Route 1: level, lead by one, free, alternate (40 points):'); [print('  ',r) for r in two('EEEJEWEWE',tall=10)]
    print('level B. Route 2: level, lead by one, free, east twice, west twice (40 points):'); [print('  ',r) for r in two('EEEJEEWWE',tall=10)]
    print('level B. Route 3: level and free at once (plumb off once, 20 points):'); [print('  ',r) for r in two('EEJEEWEWE',tall=10)]
    print('level B. Route 4: free the stuck pair before lowering the tall prop (chip, 10 points):'); [print('  ',r) for r in two('JEEEEWEWE',tall=10)]
    print('level B. Route 5: never free the stuck pair (cracks):'); [print('  ',r) for r in two('EEEEE',tall=10)]
