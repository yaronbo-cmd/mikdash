# the loading page's House of light: 9,000 of the points of assets/or/bayit.bin (the game's own walls) that are seen from the front -> assets/or/teina.bin
# each point 4 bytes: x, y, z ten bits each over the box, two bits of class (0 stone in light, 1 gold, 2 stone in shade, 3 the lamp's fire within)
import numpy as np
R='/home/user/mikdash/assets/or/';b=np.fromfile(R+'bayit.bin',np.uint8);n=len(b)//10;rng=np.random.default_rng(37)
P=b[:n*6].view('<u2').reshape(-1,3)/65535*np.array([600.,200.,900.])+np.array([-310.,-60.,-490.]);q=b[n*6:].reshape(-1,4);N=q[:,:3].view(np.int8)/127;K=q[:,3]&3;E=q[:,3]>>2
m=(P[:,0]>-180)&(P[:,0]<-52)&(abs(P[:,2])<57)&(P[:,1]>15.5);P,N,K,E=P[m],N[m],K[m],E[m]
def seen(az,el,s=1.3):
    a,e=np.radians(az),np.radians(el);d=np.array([np.cos(e)*np.cos(a),np.sin(e),np.cos(e)*np.sin(a)]);r=np.cross([0,1,0],d);r/=np.linalg.norm(r);u=np.cross(d,r)
    i=np.floor(P@r/s).astype(int)+200;j=np.floor(P@u/s).astype(int)+200;Z=P@d;D=np.full((400,400),-1e9);np.maximum.at(D,(i,j),Z);D=np.max([np.roll(D,(a,c),(0,1)) for a in(-1,0,1) for c in(-1,0,1)],0)
    return (Z>D[i,j]-5)&((N@d>-.05)|(E>0))
v=seen(-20,9)&seen(-32,9);x,y,z=P.T
w=np.where(x>-82,1.,.42)*np.where(E>0,1.9,.8)*np.where(K==1,1.5,1);w[(y<23)&(x>-76)]*=2.2;w[y>104]*=1.5;w[~v]=0
i=rng.choice(len(P),9000,False,p=w/w.sum());P,N,K=P[i],N[i],K[i];L=N@np.array([.72,.42,-.55]);c=np.where(K==1,1,np.where(L>.3,0,2));
# the open doorway: an even warm light within (the few points of what is seen through it made no shape)
k=(abs(P[:,2])<10.5)&(P[:,1]<62)&(P[:,1]>22.5)&(P[:,0]<-79);P,c=P[~k],c[~k];m=9000-len(P);u=rng.random((m,2));P=np.r_[P,np.c_[np.full(m,-84.),22.5+39*u[:,0],-9.6+19.2*u[:,1]]];c=np.r_[c,np.full(m,3)]
i=np.argsort(P[:,1]+rng.normal(0,7,len(P)));P,c=P[i],c[i]   # (from the ground up: the order they come in)
lo=np.array([-180.,15.5,-57.]);sz=np.array([128.,101.5,114.]);t=np.round((P-lo)/sz*1023).clip(0,1023).astype(np.uint32)
(t[:,0]|t[:,1]<<10|t[:,2]<<20|c.astype(np.uint32)<<30).astype('<u4').tofile(R+'teina.bin');print(np.bincount(c),P.max(0))
