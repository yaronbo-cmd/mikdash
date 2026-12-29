# maavar-shava (29.12.2026): the finished House as points of light, for olam/maavar-shava.js -> assets/or/bayit.bin. In: every triangle of the stages (x,y,z floats) and its colour,
# written out of the running game (#b164=kiyor1) to /tmp/w/__TT.bin and __CC.bin. Nothing is drawn by hand: these are the walls of the game, so the front is as it stands.
import numpy as np, sys
rng=np.random.default_rng(42360)
T=np.fromfile('/tmp/w/__TT.bin',np.float32).reshape(-1,3,3).astype(np.float64);C=np.fromfile('/tmp/w/__CC.bin',np.float32).reshape(-1,3)
n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(n,axis=1)/2;ok=A>1e-5;T,C,n,A=T[ok],C[ok],n[ok],A[ok];n/=(2*A)[:,None]
def dens(c):
    x,y,z=c[:,0],c[:,1],c[:,2];d=np.full(len(c),.07)
    az=(x>-200)&(x<14)&(abs(z)<75)&(y>5);d[az]=.34
    na=(x>=12)&(x<150)&(abs(z)<75)&(y>4);d[na]=.16
    h=(x>-178)&(x<-62)&(abs(z)<53)&(y>21);d[h]=.8
    f=(x>-101)&(x<-62)&(abs(z)<56)&(y>21);d[f]=1.9
    alt=(x>-62)&(x<-12)&(abs(z)<40)&(y>16.2);d[alt]=1.3
    nk=(x>-2)&(x<26)&(abs(z)<18)&(y>6);d[nk]=.9
    d[(y<-1)]=.05
    return d
cl=np.zeros(len(T),np.uint8);r,g,b=C.T
gold=(r-b>.45)&(g>.25);wood=(r-b>.12)&~gold;dark=(r+g+b<.35)
cl[wood]=2;cl[gold]=1;cl[dark]=3
c=T.mean(1);W=A*dens(c)
small=A<.02;W[small&gold]*=.5
def samp(k):
    i=rng.choice(len(T),k,p=W/W.sum());u,v=rng.random((2,k));s=u+v>1;u[s]=1-u[s];v[s]=1-v[s]
    P=T[i,0]+(T[i,1]-T[i,0])*u[:,None]+(T[i,2]-T[i,0])*v[:,None];return P,n[i],cl[i]
# feature edges
q=np.round(T.reshape(-1,3)*50).astype(np.int64);_,inv=np.unique(q,axis=0,return_inverse=True);F=inv.reshape(-1,3)
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);fi=np.tile(np.arange(len(F)),3);pp=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])
E.sort(1);key=E[:,0]*(E.max()+1)+E[:,1];o=np.argsort(key,kind='stable');key,fi,pp=key[o],fi[o],pp[o]
u,st,ct=np.unique(key,return_index=True,return_counts=True)
f0=fi[st];f1=fi[np.minimum(st+1,len(fi)-1)];feat=(ct==1)|((ct>=2)&((n[f0]*n[f1]).sum(1)<.86));L=np.linalg.norm(pp[st][:,1]-pp[st][:,0],axis=1)
feat&=L>.25;eP=pp[st][feat];eN=n[f0][feat]+n[f1][feat]*(ct[feat]>1)[:,None];eN/=np.linalg.norm(eN,axis=1)[:,None]+1e-9;eC=cl[f0][feat];eL=L[feat]
eW=eL*np.sqrt(dens(eP.mean(1)))*1.0
def esamp(k):
    i=rng.choice(len(eP),k,p=eW/eW.sum());t=rng.random(k)[:,None];return eP[i,0]*(1-t)+eP[i,1]*t,eN[i],eC[i]
# visibility: dense splats into depth maps
D,_,_=samp(1); 
aw=A.copy();
def dense(k):
    i=rng.choice(len(T),k,p=aw/aw.sum());u,v=rng.random((2,k));s=u+v>1;u[s]=1-u[s];v[s]=1-v[s];return T[i,0]+(T[i,1]-T[i,0])*u[:,None]+(T[i,2]-T[i,0])*v[:,None]
core=(c[:,0]>-205)&(c[:,0]<150)&(abs(c[:,2])<90);aw=np.where(core,aw,aw*.25);DS=np.concatenate([dense(3_000_000) for _ in range(3)])
def vis(P):
    v=np.zeros(len(P),bool);dirs=[(0,89)]+[(a,32) for a in range(0,360,45)]+[(a,9) for a in range(-60,61,30)]
    for a,e in dirs:
        a,e=np.radians(a),np.radians(e);d=np.array([np.cos(e)*np.cos(a),np.sin(e),np.cos(e)*np.sin(a)]);r=np.cross([0,1,0] if e<1.5 else [1,0,0],d);r/=np.linalg.norm(r);u=np.cross(d,r);s=.8
        def pr(Q):return np.floor((Q@r)/s).astype(int)+800,np.floor((Q@u)/s).astype(int)+800,Q@d
        i,j,z=pr(DS);m=np.full(1600*1600,-1e9);k=(i.clip(0,1599)*1600+j.clip(0,1599));np.maximum.at(m,k,z);i,j,z=pr(P);v|=z>m[i.clip(0,1599)*1600+j.clip(0,1599)]-1.6
    return v
NT=int(sys.argv[1]) if len(sys.argv)>1 else 200000
a=samp(int(NT*1.5));b=esamp(int(NT*1.1));va,vb=vis(a[0]),vis(b[0]);print('vis',va.mean(),vb.mean())
na=int(NT*.6);a=[x[va][:na] for x in a];b=[x[vb][:NT-na] for x in b];ed=np.r_[np.zeros(len(a[0])),np.ones(len(b[0]))].astype(np.uint8)
P=np.r_[a[0],b[0]];N=np.r_[a[1],b[1]];K=np.r_[a[2],b[2]];o=rng.permutation(len(P));P,N,K,ed=P[o],N[o],K[o],ed[o];print(len(P),P.min(0),P.max(0),np.bincount(K))
np.savez('temple.npz',P=P,N=N,K=K,E=ed)
# out: the 42,360 are of the House itself, then all the rest
Hs=(P[:,0]>-178)&(P[:,0]<-58)&(abs(P[:,2])<56)&(P[:,1]>21);hi=np.flatnonzero(Hs);M=42360;first=hi[:M];rest=np.setdiff1d(np.arange(len(P)),first);rng.shuffle(rest);o=np.r_[first,rest];print('house',len(hi))
P,N,K,ed=P[o],N[o],K[o],ed[o];lo=np.array([-310.,-60.,-490.]);sz=np.array([600.,200.,900.])
pos=np.round((P-lo)/sz*65535).clip(0,65535).astype('<u2');b=np.c_[np.round(N*127).clip(-127,127).astype(np.int8).view(np.uint8),(K|(ed<<2)).astype(np.uint8)]
import os;os.makedirs('/home/user/mikdash/assets/or',exist_ok=True)
open('/home/user/mikdash/assets/or/bayit.bin','wb').write(pos.tobytes()+b.tobytes());print('bytes',len(P)*10)
