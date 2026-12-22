// One line per page. Elements marked data-line are the figures and turning points it passes, in page order.
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.documentElement,still=R.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');svg.classList.add('thread');document.body.prepend(svg);
const F={pt:()=>[[0,0]],seal:t=>seal(t),lab:()=>labyrinth(),raw:null};window.ONE={F,still,$,$$,svg};
let segs=[],Y=[],total=0,intro=0,t0=0,introLen=0,drawn=-1;
const box=e=>{const b=e.getBoundingClientRect(),s=scrollY;return{x:b.left+b.width/2,y:b.top+s+b.height/2,w:b.width,h:b.height,l:b.left,t:b.top+s,r:b.right,b:b.bottom+s}};
const bez=(a,b)=>{const dy=b[1]-a[1],dx=b[0]-a[0],d=Math.hypot(dx,dy),k=Math.min(d*.5,Math.max(40,Math.abs(dy)*.55)),s=dy<-20?-1:1,n=Math.max(6,Math.ceil(d/14)),o=[];for(let i=1;i<n;i++){const t=i/n,m=1-t;o.push([m*m*m*a[0]+3*m*m*t*a[0]+3*m*t*t*b[0]+t*t*t*b[0],m*m*m*a[1]+3*m*m*t*(a[1]+k*s)+3*m*t*t*(b[1]-k*s)+t*t*t*b[1]])}return o};
function figure(e){const[k,...a]=e.dataset.line.split(':'),b=box(e),r=Math.min(b.w,b.h)/2*(+e.dataset.r||1);if(e.shape)return e.shape(b);const f=F[k];return at(f(a.join(':'),e),b.x,b.y,r||1)}
function build(){segs=[];svg.replaceChildren();const H=document.body.scrollHeight;svg.setAttribute('width',innerWidth);svg.style.width='100%';svg.setAttribute('height',H);svg.style.height=H+'px';
 const G=(P,w,c,e)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',dOf(P));p.style.strokeWidth=w;if(c)p.setAttribute('class',c);svg.append(p);const L=len(P);segs.push({p,P,L,from:total,e});total+=L};total=0;let prev=null,heroEnd=0;const W=innerWidth<720?.85:1;
 for(const e of $$('[data-line]')){if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;const P=figure(e);if(prev&&!('jump' in e.dataset)){const c=[prev,...bez(prev,P[0]),P[0]];G(c,1.1*W,'tie')}
  if(P.length>1)G(P,(+e.dataset.w||2.4)*W,e.dataset.c||'',e);prev=P[P.length-1];if('hero' in e.dataset)heroEnd=total}
 introLen=heroEnd;Y=[];let y=-1e9;for(const s of segs){let l=s.from,q=s.P[0];for(const p of s.P){l+=Math.hypot(p[0]-q[0],p[1]-q[1]);q=p;if(p[1]>y){y=p[1];Y.push([y,l])}}
  // A figure entered from below (the hand, from the wrist) draws when its upper third is in view, not its foot.
  if(s.e&&s.P.length>1){const v=s.P.map(p=>p[1]),t=Math.min(...v),m=t+(Math.max(...v)-t)*.35;if(s.P[0][1]>m){while(Y.length&&Y[Y.length-1][0]>=m)Y.pop();Y.push([m,s.from+s.L]);y=m}}}
 drawn=-1;frame(performance.now())}
const reach=()=>{const y=scrollY+innerHeight*.72;if(scrollY+innerHeight>=document.body.scrollHeight-4)return total;let a=0,b=Y.length-1;while(a<b){const m=(a+b+1)>>1;Y[m][0]<=y?a=m:b=m-1}return Y.length?Y[a][1]:0};
function show(l){for(const s of segs){const v=Math.max(0,Math.min(s.L,l-s.from));if(v===s.v)continue;s.v=v;if(v>=s.L){s.p.style.strokeDasharray='none';s.p.style.visibility=''}else if(v<=0)s.p.style.visibility='hidden';else{s.p.style.visibility='';s.p.style.strokeDasharray=v+' '+(s.L+20)}if(s.e)s.e.classList.toggle('on',v>=s.L*.98)}}
let cur=0,run=false,D=+(document.body.dataset.intro||2600);
function frame(t){if(still||window.ONE.all){show(1e9);return}t0||=t;const k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,hero=introLen*e,to=k<1?hero:Math.max(introLen,reach());cur=k<1?hero:cur+(to-cur)*.08;if(Math.abs(to-cur)<1)cur=to;show(cur);if(k<1||cur!==to){run=true;requestAnimationFrame(frame)}else run=false}
const kick=()=>{if(!run&&!still){run=true;requestAnimationFrame(frame)}};addEventListener('scroll',kick,{passive:true});
let bw=0,bh=0,tm;const re=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(innerWidth!==bw||document.body.scrollHeight!==bh){bw=innerWidth;bh=document.body.scrollHeight;build()}},60)};
addEventListener('resize',re);new ResizeObserver(re).observe(document.body);document.fonts.ready.then(()=>{build();bw=innerWidth;bh=document.body.scrollHeight});ONE.build=build;
ONE.seg=e=>segs.find(s=>s.e===e);
// A live figure: its points can be redrawn without touching the rest of the line.
ONE.live=(e,P)=>{const s=ONE.seg(e);if(s){s.p.setAttribute('d',dOf(P));s.p.style.strokeDasharray='none'}};
// Seals that re-form: one path whose points travel from one word to the next.
ONE.speller=(e,t)=>{const N=900,p=document.createElementNS(NS,'svg');p.setAttribute('viewBox','-1.3 -1.3 2.6 2.6');p.setAttribute('aria-hidden','true');p.classList.add('spell');p.innerHTML='<mask id="gap" maskUnits="userSpaceOnUse" x="-1.3" y="-1.3" width="2.6" height="2.6"><path d="M-1.3-1.3h2.6v2.6h-2.6z" style="fill:#fff;stroke:none"/>'+[...VOW].map(v=>'<circle r=".078" cx="'+LET[v][0]*1.26+'" cy="'+LET[v][1]*1.26+'"/>').join('')+'</mask><g mask="url(#gap)"></g>';const q=document.createElementNS(NS,'path');p.lastChild.append(q);e.append(p);let A=even(seal(t),N),B=A,s=1,word=t,id=0;const put=P=>q.setAttribute('d',dOf(P,4));put(A);const C=()=>{const S=performance.now(),from=A.map(z=>z);cancelAnimationFrame(id);const go=n=>{const k=Math.min(1,(n-S)/900);A=B.map((b,i)=>{const d=i/N*.45,u=Math.min(1,Math.max(0,(k*1.45-d))),m=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;return[from[i][0]+(b[0]-from[i][0])*m,from[i][1]+(b[1]-from[i][1])*m]});put(A);if(k<1)id=requestAnimationFrame(go);else put(seal(word))};id=requestAnimationFrame(go)};
 return w=>{if(w===word)return;word=w;B=even(seal(w),N);for(const l of e.querySelectorAll('[data-l]'))l.classList.toggle('lit',letters(w).includes(l.dataset.l));if(still){A=B;put(seal(w))}else C()}};
})();
