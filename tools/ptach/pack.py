# The loading page's light pictures (src/teina.js), out of the renders of lights.py. python pack.py <prefix of the exr files> <assets/ptach>
# Each picture is one light alone (white light, so the page gives it its colour): c = (x/(1+x))^(1/2.2), alpha = what is not sky. klum.webp: depth, height of the House.
import sys,numpy as np,OpenEXR,cv2
from PIL import Image
P,O=sys.argv[1:3]
def rd(n):
    ch=OpenEXR.File(f'{P}_{n}.exr').channels();k=next((k for k in ch if k.endswith('RGBA')),None)
    if k: return ch[k].pixels.astype(np.float32)
    return np.dstack([next(ch[k].pixels for k in ch if k==c or k.endswith('.'+c)) for c in'RGBA']).astype(np.float32)
def sv(n,o,w,q,k=1.):
    a=rd(n);h=round(w*a.shape[0]/a.shape[1]);a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);x=np.maximum(a[...,:3],0)/np.maximum(a[...,3:],.02)*k;c=(x/(1+x))**(1/2.2);m=a[...,3]
    hole=(m<.02).astype('uint8')   # (under the sky: the colour beside it, so that no dark line comes at the edge)
    c8=(np.clip(c,0,1)*255).astype('uint8')
    if hole.mean()<.98: b=cv2.dilate(c8,np.ones((9,9),'uint8'));c8=np.where(hole[...,None]>0,b,c8)
    Image.fromarray(np.dstack([c8,(np.clip(m,0,1)*255).astype('uint8')])).save(f'{O}/{o}.webp','WEBP',quality=q,alpha_quality=60,method=6)
W=rd('fire').shape[1]
sv('fire0','esh0',W*2//3,70);sv('moon0','yareach0',W//2,60);sv('fire','esh',W,76);sv('sky','shamayim',W*2//3,72);sv('east','mizrach',W,76);sv('west','maarav',W*2//3,70);sv('moon','yareach',W*2//3,68);sv('lamps','nerot',W*2//3,70)
p,q=rd('pos'),rd('pos0');al0=q[...,3]>.5;D0=np.where(al0,np.clip(30/np.maximum(np.linalg.norm(q[...,:3]-3000-np.array([10,-64,62.]),axis=2),30),0,1),0);al=p[...,3]>.5;X=p[...,:3]-3000;eye=np.array([10,-64,62.]);d=np.linalg.norm(X-eye,axis=2);D=np.where(al,np.clip(30/np.maximum(d,30),0,1),0)
x,y,z=X[...,0],X[...,1],X[...,2];ho=al&(x<-60)&(x>-192)&(abs(y)<58)&(z>22.1)&(np.linalg.norm(X-(q[...,:3]-3000),axis=2)>.5);G=np.where(ho,np.clip((z-22)/104,.02,1),0)
# (its edge one step wider, so that the picture's soft edge goes with it)
G=np.where(G>0,G,cv2.dilate(G.astype(np.float32),np.ones((3,3),'uint8')));h,w=G.shape;D=cv2.morphologyEx(D.astype(np.float32),cv2.MORPH_CLOSE,np.ones((5,5),'uint8'));D=cv2.GaussianBlur(D,(0,0),2.5)
s=(w*2//3,round(h*2/3));K=np.dstack([cv2.resize(D,s,interpolation=cv2.INTER_AREA),cv2.resize(G,s,interpolation=cv2.INTER_NEAREST),cv2.resize(np.where(G>0,D0,D).astype(np.float32),s,interpolation=cv2.INTER_NEAREST)]);Image.fromarray((K*255).astype('uint8')).save(f'{O}/klum.webp','WEBP',lossless=True,method=6)
# the builders: points of the wall, from the ground up, more where it has edges
rng=np.random.default_rng(7);L=cv2.GaussianBlur(rd('sky')[...,:3].mean(2),(0,0),1.2);e=np.hypot(*np.gradient(L));w8=((G>0)*(.01+np.minimum(e,.08))).ravel();i=rng.choice(w8.size,2600,replace=False,p=w8/w8.sum());g=G.ravel()[i]+rng.normal(0,.012,2600);o=np.argsort(g);i=i[o]
(np.stack([(i%w)/w*65535,(i//w)/h*65535],1)).astype('<u2').tofile(f'{O}/bonim.bin')
import os;print({f:os.path.getsize(f'{O}/{f}') for f in os.listdir(O)},(w,h))
