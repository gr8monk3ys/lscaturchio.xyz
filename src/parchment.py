# Parchment sheet, and Lorenzo's own photo cut from its background and toned like ink on that sheet.
import cv2,numpy as np
from PIL import Image
rng=np.random.default_rng(7);N=1200
def noise(sx,sy=None,n=N):   # tiling noise: blur in frequency space
    sy=sy or sx;f=np.fft.fft2(rng.standard_normal((n,n)));y=np.fft.fftfreq(n)[:,None];x=np.fft.fftfreq(n)[None]
    g=np.real(np.fft.ifft2(f*np.exp(-2*(np.pi**2)*((x*sx)**2+(y*sy)**2))));return (g-g.mean())/g.std()
big,mid,fine,gr=noise(150),noise(38),noise(6),noise(.7)
vein=np.exp(-(noise(46)/.055)**2)*np.clip(noise(120)+.3,0,1)
fib=noise(14,.8)*.5+noise(.8,14)*.5
spots=np.clip(noise(1.5)-3.1,0,1)
t=.5+.10*big+.075*mid+.03*fine+.03*gr+.03*fib+.10*vein+.35*spots
A,B,C=[np.array([int(h[i:i+2],16) for i in(0,2,4)],float) for h in('f3ead3','eaddbf','d6c294')]
t=np.clip(t,0,1)[...,None];rgb=np.where(t<.5,A+(B-A)*t*2,B+(C-B)*(t*2-1))
tex=rgb.clip(0,255).astype('uint8');Image.fromarray(tex).save('public/img/vellum.webp',quality=82,method=6)
D=[np.array(x,float) for x in((25,66,47),(17,51,36),(11,38,26))]
dk=np.where(t<.5,D[0]+(D[1]-D[0])*t*2,D[1]+(D[2]-D[1])*(t*2-1)).clip(0,255).astype('uint8');Image.fromarray(dk).save('public/img/vellum-dark.webp',quality=82,method=6)
print('mean',tex.reshape(-1,3).mean(0),'dark',np.percentile(tex.reshape(-1,3),1,axis=0))
P=np.array([(515,500),(488,515),(482,530),(488,546),(505,556),(520,561),(517,574),(524,598),(528,612),(522,628),(534,642),(540,668),(556,690),(547,703),(524,728),(502,746),(462,774),(420,798),(411,808),(411,860),(400,907),(386,953),(368,1007),(374,1047),(384,1083),(401,1100),(414,1147),(424,1193),(440,1212),(470,1210),(466,1244),(942,1244),(942,1133),(934,1067),(926,1000),(914,953),(911,903),(892,873),(886,840),(872,810),(856,783),(851,764),(820,750),(780,735),(740,722),(718,704),(697,683),(702,660),(698,645),(690,632),(694,615),(706,590),(712,572),(714,561),(736,549),(740,540),(726,520),(722,500),(722,478),(716,460),(700,440),(680,425),(655,412),(640,408),(600,406),(580,408),(545,420),(522,440),(514,470),(512,490)],np.int32)
Q=[(365,1040),(335,1005),(305,965),(285,900),(255,820),(215,780),(205,720),(225,660),(225,605),(185,568),(130,538),(105,480),(125,440),(165,425),(205,400),(203,330),(213,270),(238,180),(290,118),(360,88),(450,62),(530,62),(575,92),(650,62),(720,88),(800,138),(870,183),(925,250),(937,310),(930,395),(962,445),(980,480),(998,505),(985,552),(940,582),(908,595),(888,660),(864,760),(845,820),(866,870),(872,930),(855,990)]
Q=[(round(450+x/3.4),round(390+y/3.4)) for x,y in Q][::-1]
L0=[tuple(p) for p in P];i,j=L0.index((502,746)),L0.index((718,704));P=np.array(L0[i:j+1]+Q,np.int32)
im=cv2.imdecode(np.fromfile('/home/user/lscaturchio.xyz/public/images/portrait.webp','uint8'),1);h,w=im.shape[:2]
k=lambda n:np.ones((n,n),'uint8');poly=np.zeros((h,w),'uint8');cv2.fillPoly(poly,[P],1)
m=np.full((h,w),cv2.GC_BGD,'uint8');m[cv2.dilate(poly,k(5))==1]=cv2.GC_PR_BGD;m[poly==1]=cv2.GC_PR_FGD;m[cv2.erode(poly,k(9))==1]=cv2.GC_FGD
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype('uint8');a=cv2.morphologyEx(a,cv2.MORPH_OPEN,k(5));_,lb,st,_=cv2.connectedComponentsWithStats(a);a=(lb==1+np.argmax(st[1:,4])).astype('f4')
G=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);b=np.zeros((h,w),bool);b[996:1100,468:506]=True;gap=((G<60)&b).astype('uint8');gap=cv2.dilate(gap,k(3));a[gap==1]=0
x0,y0,x1,y1=340,380,970,1244;S=2
c=cv2.resize(im[y0:y1,x0:x1],None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4);al=cv2.resize(cv2.GaussianBlur(a,(0,0),1.6)[y0:y1,x0:x1],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);soft=cv2.resize(cv2.GaussianBlur(a,(0,0),2.6)[y0:y1,x0:x1],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);yy=np.clip((640-np.arange(al.shape[0]))/60,0,1)[:,None];al=np.clip((al-.35)/.5,0,1)*(1-yy)+np.clip((soft-.3)/.62,0,1)*yy
L=cv2.cvtColor(c,cv2.COLOR_BGR2LAB)[...,0];L=cv2.bilateralFilter(L,7,18,7).astype('f4')/255
v=L[al>.9];lo,hi=np.percentile(v,1.5),np.percentile(v,98);t=np.clip((L-lo)/(hi-lo),0,1)
t=t+.55*(t-cv2.GaussianBlur(t,(0,0),22))+.5*(t-cv2.GaussianBlur(t,(0,0),2.2));t=np.clip(t,0,1)**.86
g=rng.standard_normal(t.shape).astype('f4');g=cv2.GaussianBlur(g,(0,0),1.0);t=np.clip(t+g/g.std()*.03,0,1)
st=[(0,'14241a'),(.35,'4a5644'),(.7,'b3a888'),(1,'f0e6cd')];X=[s[0] for s in st];col=np.stack([np.interp(t,X,[int(s[1][i:i+2],16) for s in st]) for i in(0,2,4)],-1)
out=np.dstack([col,al*255]).clip(0,255).astype('uint8');Image.fromarray(out,'RGBA').save('public/img/lorenzo-ink.webp',quality=84,method=6);print(out.shape)
s=Image.fromarray(tex).copy();q=Image.fromarray(out,'RGBA').resize((840,1152));s.paste(q,(180,48),q);s.save('/tmp/p.png');s.crop((330,60,830,560)).resize((1000,1000)).save('/tmp/h.png')
