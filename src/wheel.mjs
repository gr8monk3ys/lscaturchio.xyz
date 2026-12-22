import * as C from './content.mjs';
const {esc,page}=C;
const OPEN=['Where do I start with','Why write about','How do you build','What is wrong with','What hides inside','Who decides on','What changed in','What comes after','What do you love in','What did you learn from','Who pays for','What would fix'];
const SUBJ=['all of this','attention','automation','machines','retrieval','work','films','institutions','money','music','cities','repair','the self','books','politics','art'];
const tokens=`:root{--paper:#f5f7f4;--ink:#12241b;--ink-2:#47584f;--forest:#184e35;--forest-2:#0f3a27;--azur:#254a86;--gold:#e2a92f;--pale:#dbe9df;--rule:#c4d2c9;--body:'Alegreya Sans',system-ui,sans-serif}`;
const fonts=`@font-face{font-family:'Alegreya Sans';src:url(fonts/alegreya-sans-latin-400-normal.woff2);font-weight:400}@font-face{font-family:'Alegreya Sans';src:url(fonts/alegreya-sans-latin-400-italic.woff2);font-weight:400;font-style:italic}@font-face{font-family:'Alegreya Sans';src:url(fonts/alegreya-sans-latin-500-normal.woff2);font-weight:500}@font-face{font-family:'Alegreya Sans';src:url(fonts/alegreya-sans-latin-700-normal.woff2);font-weight:700}`;
const pt=(r,a)=>[(Math.cos(a)*r).toFixed(1),(Math.sin(a)*r).toFixed(1)];
function star(n,k,r){const p=[];for(let i=0;i<n;i++){p.push(`M${pt(r,i/n*2*Math.PI).join(' ')}L${pt(r,(i+k)/n*2*Math.PI).join(' ')}`)}return p.join('')}
function spokes(list,x,cls,size,fit){return list.map((t,i)=>`<g transform="rotate(${(i*360/list.length).toFixed(3)})" class="sp" data-i="${i}"><text x="${x}" y="-9" class="hand ${cls}"${fit&&t.length>17?` style="font-size:${(size*17.5/t.length).toFixed(1)}px"`:''}>${esc(t)}</text></g>`).join('')}
function dividers(n,r1,r2){let d='';for(let i=0;i<n;i++){const a=(i+.5)/n*2*Math.PI;d+=`M${pt(r1,a).join(' ')}L${pt(r2,a).join(' ')}`}return d}
function scale(){ // one tick per essay, newest at the thread, length = reading minutes
  const n=C.count;let s='';C.essays.forEach((e,i)=>{const a=(180+i*360/n)*Math.PI/180;const l=8+Math.min(e.min,20)*1.9;s+=`<path class="t-${e.theme}" d="M${pt(556,a).join(' ')}L${pt(556+l,a).join(' ')}"/>`});return s}
export function wheel({outer=OPEN,inner=SUBJ,scaleSvg=scale(),id='w',osize=27,isize=31}={}){return `
<svg class="wheel" viewBox="-600 -600 1200 1200" role="group" aria-label="Question wheel">
 <defs><filter id="lift" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#0c1f16" flood-opacity=".28"/></filter></defs>
 <g class="ring scale" data-ring="scale"><circle r="598" fill="var(--pale)"/><circle r="556" fill="none" stroke="var(--forest)" stroke-width="1.5"/>${scaleSvg}</g>
 <g class="ring outer" data-ring="outer" data-n="${outer.length}" tabindex="0" role="spinbutton" aria-label="Outer ring, the question" aria-valuemin="1" aria-valuemax="${outer.length}" aria-valuenow="1"><circle r="540" fill="var(--forest)" filter="url(#lift)"/><path d="${dividers(outer.length,304,540)}" stroke="#ffffff" stroke-opacity=".17" stroke-width="1.2"/><circle r="531" fill="none" stroke="#fff" stroke-opacity=".3"/>${spokes(outer,-516,'o',osize,!!inner)}</g>
 ${inner?`<g class="ring inner" data-ring="inner" data-n="${inner.length}" tabindex="0" role="spinbutton" aria-label="Inner ring, the subject" aria-valuemin="1" aria-valuemax="${inner.length}" aria-valuenow="1"><circle r="290" fill="var(--azur)" filter="url(#lift)"/><path d="${dividers(inner.length,104,290)}" stroke="#fff" stroke-opacity=".17" stroke-width="1.2"/><circle r="282" fill="none" stroke="#fff" stroke-opacity=".3"/>${spokes(inner,-268,'i',isize)}</g>`:''}
 <g class="hub"><circle r="100" fill="var(--gold)" filter="url(#lift)"/><path d="${star(16,7,88)}" stroke="var(--forest-2)" stroke-width="1" fill="none" opacity=".8"/><circle r="88" fill="none" stroke="var(--forest-2)" stroke-width="1.4"/><circle r="9" fill="var(--forest-2)"/></g>
</svg>`}
const css=`${fonts}${tokens}
body{background:var(--paper);color:var(--ink);font:400 1.1875rem/1.55 var(--body)}
header{position:relative;z-index:5;display:flex;align-items:center;gap:2.2rem;padding:1.5rem clamp(1.25rem,5vw,5rem);max-width:58rem}
header .hand{font-size:1.5rem;color:var(--forest);text-decoration:none;margin-right:auto;white-space:nowrap}header nav{display:flex;gap:1.4rem}header nav a{text-decoration:none;font-weight:500;font-size:1.0625rem}header nav a:hover{text-decoration:underline;text-underline-offset:.3em}
.menu{display:none}
.lay{display:grid;grid-template-columns:minmax(0,1fr) clamp(26rem,45vw,42rem);margin-top:-5.2rem;overflow-x:clip}
.col{padding:0 clamp(1.5rem,3.5vw,3.5rem) 0 clamp(1.25rem,5vw,5rem);min-width:0}
.disc{position:relative}.pin{position:sticky;top:0;height:100vh;min-height:40rem}
.pin .wheel{position:absolute;right:calc(-1*clamp(26rem,45vw,42rem));top:50%;width:calc(2*clamp(26rem,45vw,42rem));height:auto;max-width:none;transform:translateY(-50%);overflow:visible;touch-action:pan-y}
.thread{position:absolute;top:50%;left:-1.6rem;right:0;height:2px;background:var(--gold);box-shadow:0 1px 0 rgba(8,30,20,.45);transform:translateY(-1px);pointer-events:none}.thread::before{content:'';position:absolute;left:-7px;top:-6px;width:14px;height:14px;border-radius:50%;background:var(--gold);box-shadow:0 1px 3px rgba(8,30,20,.5)}
.ring{transform-box:view-box;transform-origin:0 0;transition:transform 1.1s cubic-bezier(.3,.05,.2,1);cursor:grab}.ring:focus{outline:none}.ring:focus-visible>circle:first-child{stroke:var(--gold);stroke-width:6}.hub{pointer-events:none}
.ring.drag{transition:none;cursor:grabbing}
text.hand{fill:#eaf3ec;font-size:27px;letter-spacing:-.4px}text.i{font-size:31px;fill:#e6edf9}.sp{opacity:.7;transition:opacity .5s}.sp.on{opacity:1}.sp.on text{fill:#fff}
.scale path{stroke:var(--forest);stroke-width:3.2}.scale .t-technology{stroke:var(--azur)}.scale .t-money{stroke:#b67f0e}
section{padding:7rem 0}.hero{min-height:min(100vh,58rem);padding:9.5rem 0 4rem;display:flex;flex-direction:column;justify-content:center}
h1{font-size:clamp(3rem,6.1vw,5.6rem);color:var(--forest)}h1 span{display:block}
.st{font-size:clamp(1.25rem,1.6vw,1.5rem);line-height:1.5;margin-top:1.6rem;max-width:33em}.st a,.lk{color:var(--forest);text-underline-offset:.22em;text-decoration-thickness:1.5px;font-weight:500}
.ask{margin-top:2.4rem;max-width:36rem}.ask label{display:block;font-weight:500;color:var(--ink-2);font-size:1.0625rem}
.ask .f{display:flex;margin-top:.5rem;border-bottom:2px solid var(--forest)}.ask input{flex:1;min-width:0;border:0;background:none;height:3.6rem;font-family:Hand;font-weight:700;font-size:1.7rem;letter-spacing:-.02em;color:var(--forest);outline:none}.ask .f:focus-within{outline:2px solid var(--azur);outline-offset:4px}
.ask button{border:0;background:var(--forest);color:#fff;font-weight:700;padding:0 1.6rem;height:2.9rem;align-self:center}.ask .turn{background:none;color:var(--forest);padding:0;height:2.75rem;font-weight:500;text-decoration:underline;text-underline-offset:.25em;margin-top:.4rem}
h2{font-size:clamp(2.3rem,3.9vw,3.6rem);color:var(--forest)}h2+p{font-size:1.3rem;line-height:1.5;margin-top:1.1rem;max-width:32em}
.pj{margin-top:4.5rem}.pj h3{font-size:2.15rem;color:var(--ink)}.pj img{margin-top:1.1rem;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;background:var(--pale)}
.pj .b{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:2rem;margin-top:1.2rem}.pj li{font-size:1.45rem;color:var(--forest);line-height:1.2;margin-bottom:.45rem}.pj .lk{display:inline-block;margin-top:.7rem}
.gr{margin-top:3rem}.gr h3{font-weight:700;font-size:1.0625rem;display:flex;align-items:center;gap:.7rem}.gr h3::before{content:'';width:1.9rem;height:.32rem;background:var(--c)}
.gr li{margin-top:1.4rem}.gr li a{text-decoration:none;display:block}.gr li .hand{font-size:1.85rem}.gr li a:hover .hand{color:var(--forest);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em}.gr time{color:var(--ink-2)}
.me{display:grid;grid-template-columns:14rem 1fr;gap:2.2rem;margin-top:2.2rem;align-items:start}.me img{width:14rem;height:14rem;border-radius:50%;object-fit:cover;background:var(--gold)}.fav{display:grid;gap:.8rem;margin-top:1.2rem}.fav b{display:block;font-weight:500;color:var(--ink-2)}.fav span{font-size:1.5rem;color:var(--forest)}
.go li{border-top:1.5px solid var(--forest);padding:1.2rem 0 1.4rem}.go{margin-top:2rem}.go .hand{font-size:1.9rem}
footer{background:var(--forest);color:#e4efe7;position:relative;z-index:3;padding:3.5rem clamp(1.25rem,5vw,5rem)}footer .g{display:grid;grid-template-columns:2fr repeat(4,1fr);gap:2rem;max-width:80rem}footer .hand{font-size:2.2rem}footer b{font-weight:700}footer li{margin-top:.45rem}footer a{text-decoration:none}footer a:hover{text-decoration:underline}
@media(max-width:60rem){.lay{display:block;margin-top:0}header nav{display:none}.menu{display:block;border:1.5px solid var(--forest);background:none;height:2.75rem;padding:0 1rem;font-weight:500;color:var(--forest)}
 .disc{height:25rem;overflow:hidden;margin-top:1.6rem}.pin{position:relative;height:25rem;min-height:0}.pin .wheel{width:50rem;right:-25rem}.thread{left:0}.thread::before{left:4px}
 .hero{min-height:0;padding:1.4rem 0 0;display:block}.col{padding:0 1.25rem}section{padding:4rem 0}h1{font-size:3.15rem}.col.top{order:-1}.pj .b{grid-template-columns:1fr;gap:1rem}.me{grid-template-columns:1fr}footer .g{grid-template-columns:1fr 1fr}footer .g>div:first-child{grid-column:1/-1}
 .ask input{font-size:1.4rem;letter-spacing:-.04em}.ask button{padding:0 1.1rem}}
`;
const themeColor={technology:'var(--azur)',money:'#b67f0e',philosophy:'var(--forest)'};
const footer=`<footer><div class="g"><div><p class="hand">Lorenzo Scaturchio</p><p>Los Angeles</p></div>${C.footer.map(([h,l])=>`<div><b>${h}</b><ul>${l.map(x=>`<li><a href="#">${x}</a></li>`).join('')}</ul></div>`).join('')}</div></footer>`;
const head=`<header><a class="hand" href="wheel.html">Lorenzo Scaturchio</a><nav aria-label="Main">${C.nav.map(n=>`<a href="#">${n}</a>`).join('')}</nav><button class="menu">Menu</button></header>`;
const sec=(id,o,s,inner,cls='')=>`<section id="${id}" class="${cls}" data-o="${OPEN.indexOf(o)}" data-s="${SUBJ.indexOf(s)}">${inner}</section>`;
const hero=sec('main','What hides inside','machines',`<h1 class="hand"><span>Hey, I’m</span> <span>Lorenzo Scaturchio</span></h1><p class="st">${C.statement}</p><p class="st">${C.vivance()}</p>
<form class="ask" onsubmit="return false"><label for="q">Turn the wheel to ask the site a question, or write your own</label><div class="f"><input id="q" value="What hides inside machines?"><button>Ask</button></div><button type="button" class="turn">Turn it for me</button></form>`,'hero');
const rest=[
 sec('work','How do you build','automation',`<h2 class="hand">Things I actually shipped.</h2><p>${C.madeIntro}</p>${C.projects.map(p=>`<article class="pj"><h3 class="hand">${p.name}: ${p.thesis}</h3><img src="img/${p.slug}.webp" alt="" loading="lazy"><div class="b"><div><p>${p.blurb}</p><a class="lk" href="#">Read the case study</a></div><ul class="hand">${p.notes.map(n=>`<li>${n}</li>`).join('')}</ul></div></article>`).join('')}`),
 sec('essays','Why write about','attention',`<h2 class="hand">Essays, technology first.</h2><p>${C.essaysIntro}</p>${C.homeGroups.map(g=>`<div class="gr" style="--c:${themeColor[g.slug]}"><h3>${esc(g.title)}, ${g.n} essays</h3><ul>${g.items.map(e=>`<li><a href="wheel-essay.html"><time>${C.fmt(e.date)}</time><p class="hand">${esc(e.title)}</p><p>${esc(e.description)}</p></a></li>`).join('')}</ul></div>`).join('')}<p style="margin-top:2.4rem"><a class="lk" href="#">Read everything</a></p>`),
 sec('me','What do you love in','films',`<h2 class="hand">The rest of it.</h2><p>${C.about}</p><div class="me"><img src="img/me.webp" alt="Lorenzo Scaturchio"><div class="fav">${C.favourites.map(([a,b])=>`<p><b>${a}</b><span class="hand">${b}</span></p>`).join('')}</div></div>`),
 sec('start','Where do I start with','all of this',`<h2 class="hand">New here? Start with these.</h2><ul class="go">${C.start.map(([a,b,c])=>`<li><p class="hand">${a}</p><p>${b}</p><a class="lk" href="#">${c}</a></li>`).join('')}</ul>`)
].join('');
const js=`
const W=document.querySelector('.wheel'),R={outer:W.querySelector('.outer'),inner:W.querySelector('.inner'),scale:W.querySelector('.scale')},A={outer:0,inner:0,scale:0},I={outer:0,inner:0},q=document.getElementById('q');
const near=(c,t)=>t+360*Math.round((c-t)/360);
const names=k=>[...R[k].querySelectorAll('.sp')];
function draw(k){R[k].style.transform='rotate('+A[k]+'deg)'}
function set(k,i,quiet){const el=R[k];if(!el)return;const n=+el.dataset.n;i=(i%n+n)%n;I[k]=i;A[k]=near(A[k],-i*360/n);draw(k);names(k).forEach((g,j)=>g.classList.toggle('on',j===i));el.setAttribute('aria-valuenow',i+1);el.setAttribute('aria-valuetext',names(k)[i].textContent);if(!quiet&&q){q.value=names('outer')[I.outer].textContent+' '+names('inner')[I.inner].textContent+'?'}}
for(const k of ['outer','inner']){const el=R[k];if(!el)continue;el.addEventListener('keydown',e=>{const d={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(d){e.preventDefault();set(k,I[k]+d)}});
 let s=null;const ang=e=>{const b=W.getBoundingClientRect();return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)*180/Math.PI};
 el.addEventListener('pointerdown',e=>{s={a:ang(e),b:A[k]};el.setPointerCapture(e.pointerId);el.classList.add('drag')});
 el.addEventListener('pointermove',e=>{if(s){A[k]=s.b+ang(e)-s.a;draw(k)}});
 const up=()=>{if(!s)return;s=null;el.classList.remove('drag');set(k,Math.round(-A[k]/(360/+el.dataset.n)))};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
const t=document.querySelector('.turn');if(t)t.onclick=()=>{set('outer',I.outer+1+Math.floor(Math.random()*10),1);set('inner',I.inner+1+Math.floor(Math.random()*14))};
const S=[...document.querySelectorAll('[data-o]')];let cur=null;
function sync(){const y=innerHeight*.5;let c=S[0];for(const s of S)if(s.getBoundingClientRect().top<y)c=s;if(c!==cur){cur=c;set('outer',+c.dataset.o,1);if(R.inner&&c.dataset.s)set('inner',+c.dataset.s,c!==S[0])}A.scale=-scrollY*.02;draw('scale')}
addEventListener('scroll',sync,{passive:true});sync();`;
export const home=page({title:'The question wheel',css,js,body:`${head}<div class="lay"><main class="col">${hero}<div class="ph" aria-hidden="true"></div>${rest}</main><aside class="disc"><div class="pin">${wheel()}<div class="thread"></div></div></aside></div>${footer}`});
// phone: the wheel sits right after the hero; a tiny script moves the one wheel there
export const homePhoneFix=`(function(){const m=matchMedia('(max-width:60rem)'),d=document.querySelector('.disc'),p=document.querySelector('.ph'),l=document.querySelector('.lay');function f(){m.matches?p.replaceWith(d):0}f()})();`;
// essay
const total=C.sections.reduce((a,s)=>a+s.words,0);
function minutes(){let s='';const n=C.essay.min*12;for(let i=0;i<n;i++){const a=(180+i*360/n)*Math.PI/180;const big=i%12===0;s+=`<path d="M${pt(556,a).join(' ')}L${pt(556+(big?30:13),a).join(' ')}"${big?'':' style="stroke-width:1.6"'}/>`}return s}
const ecss=css+`
.lay{grid-template-columns:minmax(0,1fr) clamp(20rem,31vw,29rem)}.pin .wheel{right:calc(-1*clamp(20rem,31vw,29rem));width:calc(2*clamp(20rem,31vw,29rem))}text.o{font-size:29px}
.art{max-width:37rem;margin:0 0 0 auto;padding:9rem 0 7rem}.art h1{font-size:clamp(2.8rem,5vw,4.6rem);margin-top:.8rem}.art .meta{color:var(--ink-2);font-weight:500}.dek{font-size:1.45rem;line-height:1.45;margin-top:1.3rem}.for{margin-top:2.4rem;padding:1.2rem 1.4rem;background:var(--pale)}
.art section{padding:3.2rem 0 0}.art h2{font-size:2.35rem}.art section p{font-size:1.3125rem;line-height:1.62;margin-top:1.15rem;max-width:none}.art section a{color:var(--forest);text-underline-offset:.2em}
@media(max-width:60rem){.art{padding:1.5rem 0 4rem}.disc{height:17rem}.pin{height:17rem}.art h1{font-size:2.9rem}.art section p{font-size:1.2rem}.pin .wheel{width:46rem;right:-23rem}}`;
export const essay=page({title:C.essay.title,css:ecss,js:js+homePhoneFix,body:`${head}<div class="lay"><main class="col" id="main"><article class="art"><p class="meta">${C.fmt(C.essay.date)}, ${C.essay.min} minutes</p><h1 class="hand">${C.essay.title}</h1><p class="dek">${esc(C.essay.description)}</p><div class="ph" aria-hidden="true"></div><p class="for">${C.assumed}</p>${C.sections.map((s,i)=>`<section id="${s.id}" data-o="${i}"><h2 class="hand">${s.h}</h2>${s.ps.join('')}</section>`).join('')}</article></main><aside class="disc"><div class="pin">${wheel({outer:C.sections.map(s=>s.h),inner:null,scaleSvg:minutes()})}<div class="thread"></div></div></aside></div>${footer}`});
export const homeFull=home.replace('</script></body>',homePhoneFix+'</script></body>');
