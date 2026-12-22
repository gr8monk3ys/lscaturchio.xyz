import * as C from './content.mjs';
const {esc,page}=C;
const css=`@font-face{font-family:Vollkorn;src:url(fonts/vollkorn-latin-wght-normal.woff2);font-weight:400 900}@font-face{font-family:Vollkorn;src:url(fonts/vollkorn-latin-wght-italic.woff2);font-weight:400 900;font-style:italic}
:root{--gold:#d5a03a;--gold-hi:#f3d687;--panel:#184e35;--panel-2:#0f3a27;--ink:#0d2b1d;--on:#f3f1df;--on-2:#c9dccb;--clay:#8e3b25;--body:Vollkorn,Georgia,serif}
body{background:var(--panel-2);color:var(--on);font:420 1.1875rem/1.55 var(--body)}
.au{position:relative;isolation:isolate;background:var(--gold)}.au>canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
header{display:flex;align-items:center;gap:1.8rem;padding:1.15rem clamp(1.25rem,3vw,2.75rem);background:var(--panel-2)}header .hand{font-size:1.5rem;color:var(--gold-hi);text-decoration:none;margin-right:auto;white-space:nowrap}header nav{display:flex;gap:1.7rem}header nav a{text-decoration:none;font-weight:500}header nav a:hover{text-decoration:underline;text-underline-offset:.3em}.menu{display:none}
.altar{padding:clamp(1rem,1.6vw,1.6rem);perspective:2200px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.45fr) minmax(0,1fr);gap:clamp(1rem,1.6vw,1.6rem);min-height:min(calc(100vh - 4.4rem),58rem)}
.wing{background:linear-gradient(170deg,#1d5a3e,var(--panel) 40%,#12402b);padding:clamp(1.4rem,2.1vw,2.2rem);display:flex;flex-direction:column;box-shadow:inset 0 0 0 1px rgba(8,28,18,.6),inset 0 3px 14px rgba(5,22,14,.55)}
.field{position:relative;display:grid;place-items:center;text-align:center;min-height:34rem}
h1{font-size:clamp(3.6rem,6.9vw,6.9rem);line-height:.98;color:var(--ink);text-shadow:0 1px 0 rgba(255,236,170,.75)}h1 span{display:block}
.st{font-size:clamp(1.25rem,1.62vw,1.7rem);line-height:1.44}.st a,.lk{color:var(--gold-hi);text-underline-offset:.22em;text-decoration-thickness:1.5px}
.low{margin-top:auto;padding-top:2rem}
.ask label{font-size:2rem;color:var(--gold-hi);display:block}.ask input{width:100%;border:0;border-bottom:2px solid var(--gold);background:rgba(6,28,18,.45);color:#fff;height:3.4rem;padding:0 .9rem;margin-top:.9rem;font-size:1.125rem;outline-offset:3px}.ask input::placeholder{color:var(--on-2);opacity:1}.ask button{margin-top:.8rem;border:0;background:var(--gold);color:var(--ink);font-weight:700;height:3rem;padding:0 1.6rem}.ask input:focus-visible,.ask button:focus-visible,a:focus-visible{outline:3px solid var(--gold-hi)}
.qs li{margin-top:.5rem}.qs a{color:var(--on-2);text-underline-offset:.25em}
.pred{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(1rem,1.6vw,1.6rem);padding:0 clamp(1rem,1.6vw,1.6rem) clamp(1rem,1.6vw,1.6rem)}
.pred article{background:linear-gradient(170deg,#1d5a3e,var(--panel) 40%,#12402b);box-shadow:inset 0 0 0 1px rgba(8,28,18,.6);display:flex;flex-direction:column}.pred img{width:100%;aspect-ratio:16/11;object-fit:cover;object-position:top}.pred .x{padding:1.4rem 1.4rem 1.6rem;display:flex;flex-direction:column;flex:1}.pred h3{font-size:1.95rem;line-height:1.08;color:var(--gold-hi)}.pred p{font-size:1.0625rem;line-height:1.5;margin-top:.8rem}.pred ul{font-size:1.4rem;line-height:1.2;margin-top:1rem}.pred li{margin-top:.35rem}.pred .lk{margin-top:auto;padding-top:1.1rem}
.lead{padding:clamp(4rem,7vw,6.5rem) clamp(1.25rem,5vw,5rem) clamp(2rem,3vw,3rem);max-width:86rem;margin:auto}h2{font-size:clamp(2.6rem,4.8vw,4.6rem);line-height:1.02;color:var(--gold-hi)}h2+p{font-size:1.4rem;line-height:1.48;margin-top:1rem;max-width:36em}
.saints{max-width:86rem;margin:auto;padding:0 clamp(1.25rem,5vw,5rem) clamp(4rem,7vw,6.5rem);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3.4rem clamp(1.5rem,3.4vw,3.4rem)}.saints a{text-decoration:none;display:block}.disc{position:relative;display:block;width:min(100%,17rem);aspect-ratio:1;border-radius:50%;overflow:hidden;background:var(--gold)}.disc canvas{width:100%;height:100%;display:block}.saints .hand{font-size:2rem;margin-top:1.2rem;color:var(--gold-hi)}.saints a:hover .hand{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em}.saints .d{margin-top:.5rem;line-height:1.48}.saints .m{color:var(--on-2);margin-top:.5rem;font-style:italic}
.band{padding:clamp(1rem,1.6vw,1.6rem)}.band>.in{background:linear-gradient(170deg,#1d5a3e,var(--panel) 40%,#12402b);display:grid;grid-template-columns:22rem minmax(0,1fr);gap:clamp(2rem,5vw,5rem);align-items:center;padding:clamp(1.6rem,4vw,4rem)}
.por{position:relative;aspect-ratio:1;border-radius:50%;overflow:hidden;background:var(--gold)}.por canvas,.por img{position:absolute;inset:0;width:100%;height:100%}.por img{object-fit:cover;object-position:50% 0;transform:translateY(7%)}
.fav{display:grid;grid-template-columns:1fr 1fr;gap:1.1rem 2rem;margin-top:1.8rem}.fav b{display:block;font-weight:420;font-style:italic;color:var(--on-2)}.fav span{font-size:1.7rem;color:var(--gold-hi)}
.go{max-width:86rem;margin:auto;padding:0 clamp(1.25rem,5vw,5rem) 6rem;display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(1.5rem,3.4vw,3.4rem)}.go li{border-top:3px solid var(--gold);padding-top:1.2rem}.go .hand{font-size:2.1rem;color:var(--gold-hi)}.go p+p{margin:.5rem 0 .7rem}
footer{padding:3.2rem clamp(1.25rem,5vw,5rem);background:#0a2a1c}footer .g{display:grid;grid-template-columns:2fr repeat(4,1fr);gap:2rem;max-width:76rem;margin:auto}footer .hand{font-size:2.1rem;color:var(--gold-hi)}footer li{margin-top:.35rem}footer a{text-decoration:none}footer a:hover{text-decoration:underline}
html:not(.still) .wing:first-child{transform-origin:0 50%;animation:open 1.7s .15s cubic-bezier(.3,0,.15,1) backwards}html:not(.still) .wing:last-child{transform-origin:100% 50%;animation:openr 1.7s .15s cubic-bezier(.3,0,.15,1) backwards}@keyframes open{from{transform:rotateY(92deg)}}@keyframes openr{from{transform:rotateY(-92deg)}}
@media(max-width:70rem){.altar{grid-template-columns:1fr 1fr;min-height:0}.field{grid-column:1/-1;grid-row:1}.pred{grid-template-columns:1fr 1fr}}
@media(max-width:46rem){header nav{display:none}.menu{display:block;border:2px solid var(--gold);background:none;height:2.75rem;padding:0 1rem;font-weight:600}.altar,.pred{grid-template-columns:minmax(0,1fr)}.field{min-height:27rem;grid-column:auto}.ask input{font-size:1rem}h1{font-size:3.7rem}.wing{animation:none!important}.saints{grid-template-columns:minmax(0,1fr)}.saints a{display:grid;grid-template-columns:6.2rem 1fr;gap:0 1.1rem}.disc{grid-row:1/span 3}.saints .hand{margin-top:0;font-size:1.85rem}.band>.in{grid-template-columns:minmax(0,1fr)}.por{max-width:17rem}.go{grid-template-columns:1fr}.fav{grid-template-columns:1fr}footer .g{grid-template-columns:1fr 1fr}footer .g>div:first-child{grid-column:1/-1}}`;
// Punched gold, drawn from its real parts: leaf squares, dots struck with round tools, and one moving light.
const js=`
const still=document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const GL=mk(4,4),gl=GL.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});
let P;if(gl){const s=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o};P=gl.createProgram();
gl.attachShader(P,s(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(P,s(gl.FRAGMENT_SHADER,\`precision highp float;varying vec2 u;uniform sampler2D H;uniform vec2 R;uniform vec3 L;uniform float D,S;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vec2(u.x,1.-u.y)*R,e=1./R;vec2 t=vec2(u.x,1.-u.y);
 float a=texture2D(H,t-vec2(e.x,0)).r,b=texture2D(H,t+vec2(e.x,0)).r,c=texture2D(H,t-vec2(0,e.y)).r,d=texture2D(H,t+vec2(0,e.y)).r;
 vec2 sq=q/(D*150.);vec2 id=floor(sq);vec2 fr=fract(sq);float edge=min(min(fr.x,1.-fr.x),min(fr.y,1.-fr.y));
 vec2 lean=(vec2(h(id),h(id+7.))-.5)*.05;vec2 w=vec2(n(q/(D*70.)),n(q/(D*70.)+40.))-.5;
 vec3 N=normalize(vec3((a-b)*3.3+lean.x+w.x*.13+(n(q/(D*2.2))-.5)*.05,(c-d)*3.3+lean.y+w.y*.13+(n(q/(D*2.2)+9.)-.5)*.05,1.));
 vec2 toL=(L.xy-q)/(D*S);vec3 l=normalize(vec3(toL,L.z)),v=vec3(0,0,1),hv=normalize(l+v);
 float nl=max(dot(N,l),0.),sp=pow(max(dot(N,hv),0.),26.),sh=pow(max(dot(N,hv),0.),190.);
 vec3 deep=vec3(.50,.29,.07),mid=vec3(.86,.62,.21),hi=vec3(1.,.90,.68);
 vec3 col=mix(deep,mid,smoothstep(.12,.86,nl));col=mix(col,hi,sp*.62)+vec3(1.,.93,.86)*sh*.28;
 float seam=smoothstep(.018,.0,edge)*.55;col=mix(col,col*vec3(.93,.80,.62),seam);
 float worn=smoothstep(.80,.93,n(q/(D*26.))*.62+n(q/(D*5.))*.38);col=mix(col,vec3(.60,.27,.15),worn*.55);
 gl_FragColor=vec4(col,1.);}\`));
gl.linkProgram(P);gl.useProgram(P);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)}
const U=n=>gl.getUniformLocation(P,n);
const stamp=(r,d)=>{const s=Math.ceil(r*d*2+4),c=mk(s,s),x=c.getContext('2d'),g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,r*d);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.62,'rgba(0,0,0,.72)');g.addColorStop(.8,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,s,s);return c};
function tool(w,h,d){const c=mk(w*d,h*d),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,c.width,c.height);const S={};const dot=(X,Y,r)=>{const k=r.toFixed(1),s=S[k]||(S[k]=stamp(r,d));x.drawImage(s,X*d-s.width/2,Y*d-s.height/2)};
 const ring=(cx,cy,R,r,step,ph=0)=>{const n=Math.round(2*Math.PI*R/step);for(let i=0;i<n;i++){const a=(i+ph)/n*2*Math.PI;dot(cx+Math.cos(a)*R,cy+Math.sin(a)*R,r)}};
 const line=(cx,cy,R)=>{for(const [o,k] of [[-1,'rgba(255,255,255,.5)'],[0,'rgba(0,0,0,.8)'],[1.3,'rgba(255,255,255,.4)']]){x.beginPath();x.strokeStyle=k;x.lineWidth=1.3*d;x.arc(cx*d,cy*d,(R+o)*d,0,7);x.stroke()}};
 const petals=(cx,cy,R,n,r)=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI,X=cx+Math.cos(a)*R,Y=cy+Math.sin(a)*R;for(let j=0;j<6;j++){const b=a+j/6*2*Math.PI;dot(X+Math.cos(b)*r*2.1,Y+Math.sin(b)*r*2.1,r)}dot(X,Y,r*1.1)}};
 return{c,dot,ring,line,petals,w,h,d}}
const rnd=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
function hero(T,c){const f=document.querySelector('.field').getBoundingClientRect(),b=c.getBoundingClientRect(),cx=f.left-b.left+f.width/2,cy=f.top-b.top+f.height/2,R=Math.min(f.width*.42,f.height*.40);
 const k=R/330;T.line(cx,cy,R);T.ring(cx,cy,R+9*k,2.6*k,8*k);T.petals(cx,cy,R+30*k,Math.round(44),3.1*k);T.ring(cx,cy,R+51*k,2.6*k,8*k);T.line(cx,cy,R+60*k);T.ring(cx,cy,R+70*k,5*k,15*k);
 const n=88;for(let i=0;i<n;i++){const a=i/n*2*Math.PI-Math.PI/2,E=window.MINS[i],l=(30+E*17)*k;for(let r=0;r<l;r+=8.5*k){const Q=R+92*k+r;T.dot(cx+Math.cos(a)*Q,cy+Math.sin(a)*Q,(3.1-1.5*r/l)*k)}T.dot(cx+Math.cos(a)*(R+92*k+l+6*k),cy+Math.sin(a)*(R+92*k+l+6*k),4.4*k)}
 for(let r=R+520*k;r<Math.max(T.w,T.h);r+=46)T.ring(cx,cy,r,1.7,13,(r%2))}
function halo(T,seed){const r=rnd(seed),cx=T.w/2,cy=T.h/2,M=T.w/2,k=M/136;let R=M-7*k;T.line(cx,cy,R);R-=8*k;while(R>14*k){const t=r();if(t<.3){T.ring(cx,cy,R,2.2*k,7*k);R-=8*k}else if(t<.55){const n=Math.max(6,Math.round(2*Math.PI*R/(23*k)));T.petals(cx,cy,R-6*k,n,2.7*k);R-=21*k}else if(t<.7){T.line(cx,cy,R);R-=7*k}else if(t<.88){const n=Math.max(8,Math.round(2*Math.PI*R/(15*k))),l=Math.min(R-12*k,(16+r()*30)*k);for(let i=0;i<n;i++)for(let q=0;q<l;q+=6.4*k){const a=i/n*2*Math.PI;T.dot(cx+Math.cos(a)*(R-q),cy+Math.sin(a)*(R-q),(2.4-q/l*1.1)*k)}R-=l+6*k}else{T.ring(cx,cy,R-4*k,4.6*k,13*k);R-=14*k}}T.dot(cx,cy,6*k)}
const A=[];
function lay(c){const w=c.clientWidth,h=c.clientHeight;if(!w)return;const dd=gl?Math.min(Math.min(devicePixelRatio||1,2)*1.25,Math.sqrt(9e6/(w*h)),2.2):Math.min(Math.sqrt(3.2e6/(w*h)),w<500?2:1.35);const T=tool(w,h,dd);const s=c.dataset.g;if(s==='hero')hero(T,c);else if(s==='band'){for(let y=10;y<h;y+=11){}for(let X=8;X<w;X+=11){T.dot(X,8,2.4);T.dot(X,h-8,2.4)}for(let Y=19;Y<h-12;Y+=11){T.dot(8,Y,2.4);T.dot(w-8,Y,2.4)}}else if(s==='top'){const cx=w/2,cy=h+30;for(let R=70;R<w*.6;R+=62){T.line(cx,cy,R);T.ring(cx,cy,R+10,2.5,8);T.petals(cx,cy,R+31,Math.round(R/4.2),2.8);T.ring(cx,cy,R+52,2.5,8)}}else halo(T,s);
 const o=A.find(q=>q.c===c)||(A.push({c}),A[A.length-1]);o.T=T;c.width=T.c.width;c.height=T.c.height;o.x=c.getContext('2d');paint(o)}
// No graphics card: the same light, worked out once on the processor.
const hs=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
const lat=(()=>{const a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=hs(i&255,i>>8);return a})();
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=lat[(i&255)|(j&255)<<8],b=lat[(i+1&255)|(j&255)<<8],c=lat[(i&255)|(j+1&255)<<8],d=lat[(i+1&255)|(j+1&255)<<8];return(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g};
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
function slow(o,X,Y,Z,S){const T=o.T,W=T.c.width,Hh=T.c.height,D=T.d,src=T.c.getContext('2d').getImageData(0,0,W,Hh).data,out=o.x.createImageData(W,Hh),O=out.data;
 for(let y=0;y<Hh;y++){const up=Math.max(0,y-1)*W,dn=Math.min(Hh-1,y+1)*W,r0=y*W,sy=y/(D*150),jy=Math.floor(sy),fy=sy-jy;for(let x=0;x<W;x++){const xl=x?x-1:0,xr=x<W-1?x+1:x;const gx=(src[(r0+xl)*4]-src[(r0+xr)*4])/255*3.3,gy=(src[(up+x)*4]-src[(dn+x)*4])/255*3.3;
  const sx=x/(D*150),jx=Math.floor(sx),fx=sx-jx,e=Math.min(fx,1-fx,fy,1-fy),q=(jx*13+jy*7)&255,k=(jy*31+jx*5)&255;
  let nx=gx+(lat[q]-.5)*.05+(ns(x/(D*70),y/(D*70))-.5)*.13+(ns(x/(D*2.2),y/(D*2.2))-.5)*.05,ny=gy+(lat[k+256]-.5)*.05+(ns(x/(D*70)+40,y/(D*70)+40)-.5)*.13+(ns(x/(D*2.2)+9,y/(D*2.2)+9)-.5)*.05;const m=1/Math.sqrt(nx*nx+ny*ny+1);
  let lx=(X-x)/(D*S),ly=(Y-y)/(D*S);const lm=1/Math.sqrt(lx*lx+ly*ly+Z*Z);lx*=lm;ly*=lm;const lz=Z*lm;const hm=1/Math.sqrt(lx*lx+ly*ly+(lz+1)*(lz+1));
  const nl=Math.max(0,(nx*lx+ny*ly+lz)*m),nh=Math.max(0,(nx*lx+ny*ly+lz+1)*m*hm),l=Math.log(nh+1e-9),sp=Math.exp(l*26),sh=Math.exp(l*190),t=ss(.12,.86,nl);
  let r=.50+.36*t,g=.29+.33*t,b=.07+.14*t;const u=sp*.62;r+=(1-r)*u+sh*.28;g+=(.90-g)*u+sh*.26;b+=(.68-b)*u+sh*.30;const sm=ss(.018,0,e)*.55;r*=1-.07*sm;g*=1-.2*sm;b*=1-.38*sm;
  const w=ss(.80,.93,ns(x/(D*26),y/(D*26))*.62+ns(x/(D*5),y/(D*5))*.38)*.55;r+=(.60-r)*w;g+=(.27-g)*w;b+=(.15-b)*w;const i=(r0+x)*4;O[i]=r*255;O[i+1]=g*255;O[i+2]=b*255;O[i+3]=255}}
 o.x.putImageData(out,0,0)}
let mx=null,my=null;
function paint(o){const T=o.T;if(!gl){if(o.up===T)return;o.up=T;const b=o.c.getBoundingClientRect(),g=o.c.dataset.g,big=g==='hero'||g==='top'||g==='band';if(big)slow(o,innerWidth*.36*T.d,innerHeight*.2*T.d,1.05,520);else slow(o,T.c.width*.3,T.c.height*.18,1.2,260);return}GL.width=T.c.width;GL.height=T.c.height;gl.viewport(0,0,GL.width,GL.height);if(!o.tex){o.tex=gl.createTexture()}gl.bindTexture(gl.TEXTURE_2D,o.tex);if(o.up!==T){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,T.c);for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);o.up=T}
 const b=o.c.getBoundingClientRect(),X=(mx??innerWidth*.36)-b.left,Y=(my??innerHeight*.2)-b.top;const near=o.c.dataset.g==='hero'||o.c.dataset.g==='top'||o.c.dataset.g==='band';
 gl.uniform2f(U('R'),GL.width,GL.height);gl.uniform1f(U('D'),T.d);gl.uniform1f(U('S'),near?520:260);gl.uniform3f(U('L'),X*T.d,Y*T.d,near?1.05:1.2);gl.drawArrays(gl.TRIANGLES,0,3);o.x.drawImage(GL,0,0)}
let q=0;const again=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;for(const o of A){const b=o.c.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight)paint(o)}})};
document.documentElement.dataset.gl=gl?'yes':'no';const all=()=>document.querySelectorAll('canvas[data-g]').forEach(lay);document.fonts.ready.then(all);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(all,200)});
if(!still){addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;again()},{passive:true})}addEventListener('scroll',again,{passive:true});
if(!still){const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/2600);if(mx===null||k<1){my=innerHeight*.2;mx=innerWidth*(-.25+.61*(1-Math.pow(1-k,3)));again()}if(k<1)requestAnimationFrame(s)})(t0)}`;
const mins=`window.MINS=${JSON.stringify(C.essays.map(e=>e.min))};`;
const head=`<header><a class="hand" href="gold.html">Lorenzo Scaturchio</a><nav aria-label="Main">${C.nav.map(n=>`<a href="#">${n}</a>`).join('')}</nav><button class="menu">Menu</button></header>`;
const footer=`<footer><div class="g"><div><p class="hand">Lorenzo Scaturchio</p><p>Los Angeles</p></div>${C.footer.map(([h,l])=>`<div><b>${h}</b><ul>${l.map(x=>`<li><a href="#">${x}</a></li>`).join('')}</ul></div>`).join('')}</div></footer>`;
const cv=g=>`<canvas data-g="${g}" aria-hidden="true"></canvas>`;
export const home=page({title:'Struck gold',css,js:mins+js,body:`${head}<main id="main"><div class="au">${cv('hero')}<div class="altar">
<div class="wing"><p class="st">${C.statement}</p><p class="st low">${C.vivance()}</p></div>
<div class="field"><h1 class="hand"><span>Hey, I’m</span> <span>Lorenzo</span> <span>Scaturchio</span></h1></div>
<div class="wing"><form class="ask" onsubmit="return false"><label class="hand" for="q">Ask the site anything</label><input id="q" placeholder="What have you changed your mind on?"><button>Ask</button></form><ul class="qs low">${C.asks.map(a=>`<li><a href="#">${a}</a></li>`).join('')}</ul></div></div>
<div class="pred">${C.projects.map(p=>`<article><img src="img/${p.slug}.webp" alt=""><div class="x"><h3 class="hand">${p.name}: ${p.thesis}</h3><p>${p.blurb}</p><ul class="hand">${p.notes.map(n=>`<li>${n}</li>`).join('')}</ul><a class="lk" href="#">Read the case study</a></div></article>`).join('')}</div></div>
<div class="lead"><h2 class="hand">Essays, technology first.</h2><p>Every essay gets its own disc of struck gold, and the pattern comes from its title. The big one at the top has a ray for each of the eighty-eight, as long as the essay takes to read.</p></div>
<div class="saints">${C.homeGroups.flatMap(g=>g.items.map(e=>`<a href="gold-essay.html"><span class="disc">${cv(e.slug)}</span><p class="hand">${esc(e.title)}</p><p class="d">${esc(e.description)}</p><p class="m">${esc(g.title)}, ${C.fmt(e.date)}</p></a>`)).join('')}</div>
<div class="au band">${cv('band')}<div class="in"><div class="por">${cv('lorenzo')}<img src="img/me.webp" alt="Lorenzo Scaturchio"></div><div><h2 class="hand">The rest of it.</h2><p>${C.about}</p><div class="fav">${C.favourites.map(([a,b])=>`<p><b>${a}</b><span class="hand">${b}</span></p>`).join('')}</div></div></div></div>
<div class="lead"><h2 class="hand">New here? Start with these.</h2></div><ul class="go">${C.start.map(([a,b,c])=>`<li><p class="hand">${a}</p><p>${b}</p><a class="lk" href="#">${c}</a></li>`).join('')}</ul></main>${footer}`});
const ecss=css+`.top{height:min(38vh,21rem)}.top .hh{display:none}.pg{background:#fbfcf7;color:var(--ink)}.art{max-width:39rem;margin:0 auto;padding:3.4rem 1.25rem 6rem}.art h1{font-size:clamp(3rem,6.4vw,5.8rem);color:var(--panel);text-shadow:none;margin:.5rem -4rem 0 0}.art .m{font-style:italic;color:#40594b}.dek{font-size:1.5rem;line-height:1.45;margin-top:1.3rem}.for{margin-top:1.8rem;padding:1.2rem 1.4rem;background:var(--panel);color:var(--on)}
.art h2{font-size:2.6rem;color:var(--panel);margin-top:3.4rem}.art section p{font-size:1.28rem;line-height:1.62;margin-top:1.15rem;max-width:none}.art section a{color:var(--panel);text-underline-offset:.2em}.sd{display:block;width:3.4rem;height:3.4rem;border-radius:50%;overflow:hidden;margin:3.4rem 0 -2.6rem}.sd canvas{width:100%;height:100%;display:block}
@media(min-width:64rem){section{position:relative}.sd{position:absolute;left:-5.4rem;top:-.2rem;margin:0}}@media(max-width:46rem){.art h1{font-size:3.1rem;margin-right:0}.top{height:11rem}}`;
export const essay=page({title:C.essay.title,css:ecss,js:mins+js,body:`${head}<div class="au top">${cv('top')}</div><main id="main" class="pg"><article class="art"><p class="m">${C.fmt(C.essay.date)}, ${C.essay.min} minutes</p><h1 class="hand">${C.essay.title}</h1><p class="dek">${esc(C.essay.description)}</p><p class="for">${C.assumed}</p>${C.sections.map(s=>`<section id="${s.id}"><span class="sd" aria-hidden="true">${cv(s.id)}</span><h2 class="hand">${s.h}</h2>${s.ps.join('')}</section>`).join('')}</article></main>${footer}`});
