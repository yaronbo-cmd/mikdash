# The loading page's pictures and points (src/teina.js). In: two pictures of the game itself from one eye, sunrise, with the House and without it (tools/teina/im.jpg, bli.jpg;
# eye 300,96,30 looks at -80,60,-66, fov 35, 1920x1200). Out: assets/or/teina-yom.webp (Jerusalem at sunrise, no House), teina-layla.webp (the same at night),
# teina-bayit.webp (the House alone), teina.bin (its points, from the ground up: x 11 bits, y 11 bits, kind 2 bits; then the lamps of the city's windows, kind 3).
import numpy as np
from PIL import Image, ImageFilter
A=np.asarray(Image.open('tools/teina/im.jpg').convert('RGB')).astype(float)/255; B=np.asarray(Image.open('tools/teina/bli.jpg').convert('RGB')).astype(float)/255; H,W,_=B.shape; rng=np.random.default_rng(5)
blur=lambda a,r: np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
# the golden chamber that stayed when the House was taken away: covered with the city beside it
B=B.copy(); B0=B.copy(); B[540:712,562:680]=B0[540:712,700:818]; B[640:762,562:594]=B0[640:762,784:816]
# the House alone: where the two pictures differ, one whole shape
D=np.abs(A-B0).max(2); y,x=np.mgrid[:H,:W]; box=(x>352)&(x<900)&(y>300)&(y<775); m=((D>0.06)&box).astype(float)
P=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(13)); m=np.asarray(P)>127
for r in range(H):   # (inside its outline nothing is missing)
    k=np.flatnonzero(m[r]);
    if len(k)>60: m[r,k[0]:k[-1]+1]=True
gate=(x>583)&(x<782)&(y>708); same=(D<0.035)&(y>690); m&=~(gate|same&(y>735)); m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MedianFilter(7)))>127
al=blur(m.astype(float),1.0); C=np.dstack([A,al]); x0,x1,y0,y1=340,912,300,780
def grade(a,k=1.22,s=1.12): l=a.mean(2,keepdims=True); a=l+(a-l)*s; return np.clip((a-0.62)*k+0.55,0,1)
YOM=grade(B,1.22,1.0); YOM*=1-0.10*np.clip((y-700)/500,0,1)[...,None]; C[...,:3]=np.clip(grade(A,1.05,1.12)+1.1*(blur(A,1)-blur(A,26)),0,1)
# the sky: from the top down to the first thing that is not sky
L=blur(B,1.2).mean(2); g=np.abs(np.diff(L,axis=0,prepend=L[:1])); sky=np.zeros((H,W),bool)
for c in range(W): k=np.flatnonzero((g[330:,c]>0.022)); e=330+(k[0] if len(k) else 100); sky[:min(e,446),c]=True
sk=blur(sky.astype(float),1.6)[...,None]; t=(y/440.)[...,None].clip(0,1)
l=grade(B,1.35,1).mean(2,keepdims=True); hi=np.clip((l-blur(l[...,0],40)[...,None])*3,-0.2,1)
N=(l**1.5)*np.array([0.17,0.25,0.46])+np.array([0.010,0.018,0.045]); N*=0.72+0.5*(1-y/H)[...,None]
NS=np.array([0.012,0.026,0.085])*(1-t)+np.array([0.075,0.125,0.27])*t+hi*np.array([0.05,0.07,0.13])
N=N*(1-sk)+NS*sk; N+=np.array([0.05,0.085,0.19])*np.clip(1-np.abs(y-440)/np.where(y<440,40.,150.),0,1)[...,None]**1.6*(1-sk*0.0)*0.8   # (haze over the far houses)
# lamps: the dark little openings of the houses
E=blur(B,1.0).mean(2)-blur(B,7).mean(2); city=(y>455)&(y<625)&~sky; q=np.argwhere(city&(E<-0.10)); rng.shuffle(q); lamps=[]
for yy,xx in q:
    if m[yy,xx]: continue
    if all((yy-b)**2+(xx-a)**2>13**2 for a,b in lamps): lamps.append((xx,yy))
    if len(lamps)>=420: break
save=lambda a,n,q: Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save('assets/or/'+n,'WEBP',quality=q,method=6)
save(YOM,'teina-yom.webp',74); save(N,'teina-layla.webp',72); save(C[y0:y1,x0:x1],'teina-bayit.webp',84)
# the points: more where the House has edges and gold
G=blur(A,0.8); l=G.mean(2); ed=np.hypot(*np.gradient(l)); gold=(G[...,0]-G[...,2]>0.42)&m; w=(0.012+np.minimum(ed,0.12)+0.05*gold)*m; w=w.ravel()/w.sum(); i=rng.choice(H*W,8000,replace=False,p=w); py,px=i//W,i%W
kind=np.where(gold.ravel()[i],1,np.where(l.ravel()[i]<np.median(l[m])-0.1,2,0)); o=np.argsort(-(py+rng.normal(0,9,len(py)))); X=np.r_[px[o],[a for a,_ in lamps]]; Y=np.r_[py[o],[b for _,b in lamps]]; K=np.r_[kind[o],np.full(len(lamps),3)]
(X.astype('u4')|Y.astype('u4')<<11|K.astype('u4')<<22).astype('<u4').tofile('assets/or/teina.bin'); print(np.bincount(K),len(lamps))
if __import__('sys').argv[1:]: Image.fromarray(np.vstack([np.hstack([(np.clip(a,0,1)*255).astype('uint8') for a in p]) for p in ([YOM,N],[YOM*(1-al[...,None])+C[...,:3]*al[...,None],np.dstack([al]*3)])])).resize((1920,1200)).save('/tmp/w/prev.jpg')
