# ז1 צרכים מתנגשים: חצר 6x5, 5 משפחות, ספירת כל הפתרונות
import itertools
W,H=6,5
WELL=(0,0); GATE=(5,4)
STAIRS={(5,0),(5,1),(5,2),(4,2)}
SHADE={(2,0),(3,0),(4,0),(2,1),(3,1)}
BLOCKED={WELL,GATE,(3,2)}
FAM={ # שם: (רוחב, גובה)
 'F1':(2,2),'F2':(2,1),'F3':(3,2),'F4':(2,2),'F5':(2,2)}
def cheb(a,b): return max(abs(a[0]-b[0]),abs(a[1]-b[1]))
def need(f,cells):
    if f=='F1': return any(cheb(c,WELL)<=2 for c in cells) and all(cheb(c,WELL)<=2 for c in cells)  # כל המחצלת עד 2 משבצות מהבאר
    if f=='F2': return not (cells & STAIRS)
    if f=='F3': return not (cells & STAIRS)
    if f=='F4': return len(cells & SHADE)>=2
    if f=='F5': return all(cheb(c,GATE)>=2 for c in cells)
def rects(w,h):
    out=[]
    for (ww,hh) in {(w,h),(h,w)}:
        for x in range(W-ww+1):
            for y in range(H-hh+1):
                cs=frozenset((x+i,y+j) for i in range(ww) for j in range(hh))
                if not cs & BLOCKED: out.append(cs)
    return out
def adj(A,B): return any(abs(a[0]-b[0])+abs(a[1]-b[1])==1 for a in A for b in B)
WISH=[('F2','F1'),('F5','F2')]   # משאלות רשות: הזקן ליד הנכדה (משפחה 1); משפחה 5 (קרובי הזקן) לידו
opts={f:[r for r in rects(*FAM[f]) if need(f,r)] for f in FAM}
names=list(FAM)
sols=0; wish_sols=0; example=None; wexample=None
def rec(i,used,asg):
    global sols,wish_sols,example,wexample
    if i==len(names):
        sols+=1
        if example is None: example=dict(asg)
        if all(adj(asg[a],asg[b]) for a,b in WISH):
            wish_sols+=1
            if wexample is None: wexample=dict(asg)
        return
    f=names[i]
    for r in opts[f]:
        if r & used: continue
        asg[f]=r; rec(i+1,used|r,asg); del asg[f]
rec(0,frozenset(),{})
print('placements per family',{f:len(o) for f,o in opts.items()})
print('solutions needs',sols,'with all wishes',wish_sols)
def show(a):
    g=[['.']*W for _ in range(H)]
    for c in STAIRS: g[c[1]][c[0]]='^'
    g[WELL[1]][WELL[0]]='W'; g[GATE[1]][GATE[0]]='G' if g[GATE[1]][GATE[0]]=='.' else g[GATE[1]][GATE[0]]
    for f,cs in a.items():
        for c in cs: g[c[1]][c[0]]=f[1]
    print('\n'.join(' '.join(r) for r in g))
show(wexample); print(); show(example)
