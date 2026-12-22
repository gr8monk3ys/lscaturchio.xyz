# Cuts Lorenzo's own site portrait out of its background and makes the tone map the one-line drawing reads.
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import numpy as np
im=Image.open('public/img/portrait.webp').convert('RGB')
P=[(515,500),(488,515),(482,530),(488,546),(505,556),(520,561),(517,574),(524,598),(528,612),(522,628),(534,642),(540,668),(556,690),(547,703),(524,728),(502,746),(462,774),(420,798),(411,808),(411,860),(400,907),(386,953),(368,1007),(374,1047),(384,1083),(401,1100),(414,1147),(424,1193),(440,1212),(470,1210),(466,1244),(942,1244),(942,1133),(934,1067),(926,1000),(914,953),(911,903),(892,873),(886,840),(872,810),(856,783),(851,764),(820,750),(780,735),(740,722),(718,704),(697,683),(702,660),(698,645),(690,632),(694,615),(706,590),(712,572),(714,561),(736,549),(740,540),(726,520),(722,500),(722,478),(716,460),(700,440),(680,425),(655,412),(640,408),(600,406),(580,408),(545,420),(522,440),(514,470),(512,490)]
S=3; m=Image.new('L',(im.width*S,im.height*S)); ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in P],fill=255)
m=m.resize(im.size,Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.3))
rgba=im.copy(); rgba.putalpha(m)
rgba.crop((390,368,830,808)).save('public/img/me.webp',quality=88)
box=(254,280,954,980)
g=ImageOps.grayscale(im).crop(box); mk=np.asarray(m.crop(box)).astype(float)/255
a=np.asarray(g).astype(float); v=np.sort(a[mk>.9]); eq=np.searchsorted(v,a)/len(v)          # equalised tone
lo,hi=v[int(len(v)*.01)],v[int(len(v)*.99)]; lin=np.clip((a-lo)/(hi-lo),0,1)
t=.5*eq+.5*lin
blur=lambda x,r:np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
t=np.clip(t+(t-blur(t,18))*.9,0,1)
dark=np.clip(.09+.91*(1-t)**.95,0,1)*mk
Image.fromarray((blur(dark,1.1)*255).astype('uint8')).resize((640,640),Image.LANCZOS).save('public/img/tone.png',optimize=True)
