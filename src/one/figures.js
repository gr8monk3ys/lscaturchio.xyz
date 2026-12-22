// Every figure is one polyline: [[x,y],...] in a frame where the figure's radius is 1 and y points down.
// Plain script so the same code draws at build time and in the browser.
const TAU=Math.PI*2,CON='BCDFGHJKLMNPQRSTVWXZ',VOW='AEIOUY',RV=.46;
// The letter wheel: consonants on the rim, vowels on the inner ring. B and A sit at the top; both rings run clockwise.
const LET={};[...CON].forEach((c,i)=>{const a=i/20*TAU-TAU/4;LET[c]=[Math.cos(a),Math.sin(a)]});[...VOW].forEach((c,i)=>{const a=(i+.5)/6*TAU-TAU/4;LET[c]=[Math.cos(a)*RV,Math.sin(a)*RV]});
const letters=t=>{const s=[];for(const c of t.normalize('NFD').toUpperCase())if(LET[c]&&!s.includes(c))s.push(c);return s};
const circ=(cx,cy,r,a0=0,a1=TAU,n=0)=>{n||=Math.max(8,Math.ceil(Math.abs(a1-a0)*Math.max(r,.05)*60));const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
// A seal: a small ring on the first letter, a straight pull to each next letter, a round turn on it, a bar on the last. No letter twice.
function seal(t,{turn=.075,ring=.085,bar=.12}={}){const L=letters(t).map(c=>LET[c]);if(!L.length)return[[0,0]];if(L.length===1)return circ(...L[0],ring);
 const o=[],u=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/d,(b[1]-a[1])/d,d]};
 let d=u(L[0],L[1]),a=Math.atan2(d[1],d[0]);o.push(...circ(...L[0],ring,a,a+TAU));
 for(let i=1;i<L.length-1;i++){const p=u(L[i],L[i-1]),q=u(L[i],L[i+1]),r=Math.min(turn,p[2]*.35,q[2]*.35),A=[L[i][0]+p[0]*r,L[i][1]+p[1]*r],B=[L[i][0]+q[0]*r,L[i][1]+q[1]*r];for(let k=0;k<=7;k++){const s=k/7,m=1-s;o.push([m*m*A[0]+2*m*s*L[i][0]+s*s*B[0],m*m*A[1]+2*m*s*L[i][1]+s*s*B[1]])}}
 const e=L[L.length-1],p=u(L[L.length-2],e),n=[-p[1],p[0]];o.push(e,[e[0]+n[0]*bar,e[1]+n[1]*bar],[e[0]-n[0]*bar,e[1]-n[1]*bar]);return o}
// evenly spaced points along a polyline
function even(P,n){const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=s[s.length-1]||1,o=[];let j=0;for(let i=0;i<n;i++){const t=T*i/(n-1);while(j<P.length-2&&s[j+1]<t)j++;const k=(t-s[j])/((s[j+1]-s[j])||1);o.push([P[j][0]+(P[j+1][0]-P[j][0])*k,P[j][1]+(P[j+1][1]-P[j][1])*k])}return o}
const at=(P,cx,cy,r,ry=r)=>P.map(([x,y])=>[cx+x*r,cy+y*ry]);
const len=P=>{let s=0;for(let i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s};
const dOf=(P,k=1)=>{let s='M',l;for(const[x,y]of P){const q=x.toFixed(k)+' '+y.toFixed(k);if(q!==l)s+=(l?'L':'')+q;l=q}return s};
const smooth=(P,per=10,closed=false)=>{const o=[],n=P.length,g=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];for(let i=0;i<(closed?n:n-1);i++){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let k=0;k<per;k++){const t=k/per,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push(closed?o[0]:P[n-1]);return o};
// The seven-ring labyrinth of the Cretan coins, drawn as the path you walk: rings 3 2 1 4 7 6 5, then up to the centre.
function labyrinth(){const G=.118,r=k=>.985-(k-1)*G,order=[3,2,1,4,7,6,5],E=1.3*G,th=k=>Math.asin(Math.min(.95,E/r(k))),P=(R,a)=>[-Math.sin(a)*R,Math.cos(a)*R],o=[[-.36*G,1.5],[-.36*G,r(3)+.62*G]];let side=1;
 o.push([-.5*G,r(3)+.3*G],[-.85*G,r(3)+.06*G]);
 order.forEach((k,i)=>{const a0=side>0?th(k):TAU-th(k),a1=side>0?TAU-th(k):th(k);for(let j=0;j<=110;j++)o.push(P(r(k),a0+(a1-a0)*j/110));side=-side;
  if(i<6){const s=side,A=r(k),B=r(order[i+1]),n=26,big=Math.abs(A-B)>1.5*G;for(let q=1;q<n;q++){const t=q/n,R=(A+B)/2+Math.cos(t*Math.PI)*(A-B)/2,bul=big?Math.pow(Math.sin(t*Math.PI),.45)*1.02*G:Math.sin(t*Math.PI)*.5*G,lat=E-bul;o.push([-s*lat,Math.sqrt(Math.max(0,R*R-lat*lat))])}}});
 const R5=r(5);o.push([.8*G,R5-.06*G],[.45*G,R5-.35*G],[.36*G,R5-.75*G],[.36*G,r(7)-.55*G],[.2*G,r(7)-1.1*G]);o.push([.05*G,.62*G]);let q=even(o,1500);for(let k=0;k<18;k++)q=q.map((p,i)=>i&&i<q.length-1?[(q[i-1][0]+2*p[0]+q[i+1][0])/4,(q[i-1][1]+2*p[1]+q[i+1][1])/4]:p);return q}
// The eye: along the upper lid with one lash per project, back under, then the iris with one ray per essay, the pupil, and out.
function eye(mins,{open=1,lashes=22,w=1,h=.5,iris=.385,pupil=.125,x0=-1.6,x1=1.6,dx=0,dy=0,hot=-1}={}){const o=[],lid=s=>[-w+2*w*s,Math.pow(Math.sin(Math.PI*s),.86)],up=s=>{const[x,c]=lid(s);return[x,-c*h*1.04*open]},dn=s=>{const[x,c]=lid(s);return[x,c*h*.9*open]};
 o.push([x0,0],[-w,0]);const n=lashes;let last=0;for(let i=0;i<=n;i++){const e=(i+.5)/(n+0),s1=i<n?.06+.88*e:1;for(let k=1;k<=6;k++)o.push(up(last+(s1-last)*k/6));if(i<n){const[x,y]=up(s1),a=Math.atan2(y-.62,x*.9),L=(.10+.11*Math.sin(Math.PI*e)+(i%2?.035:0))*(.35+.65*open);o.push([x+Math.cos(a)*L,y+Math.sin(a)*L],[x,y])}last=s1}
 for(let i=60;i>=0;i--)o.push(dn(i/60));
 const clip=([x,y])=>{const s=Math.min(1,Math.max(0,(x+w)/(2*w))),c=Math.pow(Math.sin(Math.PI*s),.86);return[x,Math.max(-c*h*1.04*open,Math.min(c*h*.9*open,y))]},N=mins.length,mx=Math.max(...mins,1);
 for(let i=1;i<=12;i++){const s=i/12;o.push(clip([-w+(w-iris+dx)*s,dy*s]))}
 for(let i=0;i<N;i++){const a0=Math.PI+TAU*i/N,rin=i===hot?pupil:iris-(iris-pupil-.035)*(.25+.75*mins[i]/mx),da=TAU/N;for(let k=0;k<8;k++){const s=k/8,a=a0+da*s,R=i===hot?(k<4?iris-(iris-pupil)*Math.sin(Math.PI*s*2):iris+.09*Math.sin(Math.PI*(s*2-1))):iris-(iris-rin)*Math.pow(Math.sin(Math.PI*s),.6);o.push(clip([Math.cos(a)*R+dx,Math.sin(a)*R+dy]))}}
 o.push(clip([-iris+dx,dy]));for(let i=0;i<=60;i++){const a=Math.PI+TAU*i/60*1.5;o.push(clip([Math.cos(a)*pupil+dx*1.18,Math.sin(a)*pupil+dy*1.18]))}
 o.push(clip([iris+dx,dy]),[w,0],[x1,0]);return o}
// Rays round a ring, one per essay, for the dial on the writing page.
function dial(vals,{r=1,min=.05,max=.2}={}){const o=[],N=vals.length,mx=Math.max(...vals),lo=Math.min(...vals),d=TAU/N,w=Math.min(d,TAU/40),pt=(a,R)=>o.push([Math.cos(a)*R,Math.sin(a)*R]);for(let i=0;i<N;i++){const c=-TAU/4+d*i,L=min+(max-min)*(vals[i]-lo)/((mx-lo)||1),g=(d-w)/2,n=Math.ceil(g/.03);for(let k=0;k<n;k++)pt(c-d/2+g*k/n,r);for(let k=0;k<8;k++)pt(c-w/2+w*k/8,r-L*Math.pow(Math.sin(Math.PI*k/8),.55));for(let k=0;k<n;k++)pt(c+w/2+g*k/n,r)}o.push(o[0]);return o}
// The open hand, after the medieval memory hands that kept a lesson on every joint. Joints run tip, middle, base.
function hand(){const F=[[-.455,.0,-.69,-.62,.098],[-.20,-.13,-.315,-1.0,.108],[.075,-.17,.075,-1.15,.112],[.345,-.10,.45,-.99,.108]],c=[[-.30,1.8],[-.31,1.35],[-.335,1.12],[-.45,.86],[-.555,.56],[-.59,.26]],joints=[];
 for(const[bx,by,tx,ty,w]of F){const d=Math.hypot(tx-bx,ty-by),ux=(tx-bx)/d,uy=(ty-by)/d,nx=uy,ny=-ux,p=(s,k)=>[bx+ux*d*s+nx*w*k,by+uy*d*s+ny*w*k];
  c.push(p(.08,1.06),p(.35,.98),p(.62,.93),p(.84,.84),p(.955,.55),p(.995,0),p(.955,-.55),p(.84,-.84),p(.62,-.93),p(.35,-.98),p(.08,-1.06));joints.push([p(.84,0),p(.52,0),p(.18,0)])}
 c.push([.505,.12],[.55,.27],[.66,.25],[.80,.10],[.93,-.08],[1.05,-.22],[1.17,-.26],[1.235,-.16],[1.18,.02],[1.06,.22],[.95,.42],[.80,.66],[.60,.90],[.42,1.10],[.36,1.35],[.35,1.8]);joints.push([[1.1,-.11],[.92,.14],[.70,.42]]);
 return{outline:smooth(c,8),joints}}
if(typeof module!=='undefined')module.exports={TAU,LET,RV,CON,VOW,letters,circ,seal,even,at,len,dOf,smooth,labyrinth,eye,dial,hand};
