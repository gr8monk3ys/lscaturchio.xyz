// The One line system: named values, type, and the parts every page shares.
import fs from 'node:fs';import vm from 'node:vm';import * as c from '../content.mjs';
const dir=new URL('.',import.meta.url).pathname,src=f=>fs.readFileSync(dir+f,'utf8');
const box={module:{exports:{}},Math};vm.runInNewContext(src('figures.js'),box);export const F=box.module.exports;
export const esc=c.esc;export const when=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});export const min=c.essays.map(e=>e.min);
const strip=s=>s.replace(/^\s*\/\/.*$/gm,'').replace(/\n\s+/g,'\n');
export const lib=strip(src('figures.js')).replace(/if\(typeof module.*\n?/,'')+strip(src('thread.js'));
// A small seal drawn at build time, for lists that hold too many to be on the thread.
export const mini=(t,s=44,w=.11)=>`<svg class="mini" width="${s}" height="${s}" viewBox="-1.25 -1.25 2.5 2.5" aria-hidden="true"><path d="${F.dOf(F.seal(t,{turn:.09,ring:.15,bar:.2}),2)}" stroke-width="${w}"/></svg>`;
export const at=(kind,cls='',more='')=>`<i class="at ${cls}" data-line="${esc(kind)}" ${more}></i>`;
// Letters stand outside the wheel so the seal never covers them.
export const wheel=(id,cls='')=>`<div class="wheel ${cls}" id="${id}" aria-hidden="true"><svg viewBox="-1.3 -1.3 2.6 2.6"><circle r="1.0" class="rim"/><circle r="${F.RV}" class="rim"/>${Object.entries(F.LET).map(([k,[x,y]])=>{const m=F.VOW.includes(k)?1.26:1.17;return`<text data-l="${k}" x="${(x*m).toFixed(3)}" y="${(y*m+.035).toFixed(3)}">${k}</text>`}).join('')}</svg></div>`;
export const css=`
@font-face{font-family:Ysa;src:url(fonts/ysabeau-latin-wght-normal.woff2);font-weight:1 1000;font-display:swap}
@font-face{font-family:Ysa;src:url(fonts/ysabeau-latin-wght-italic.woff2);font-weight:1 1000;font-style:italic;font-display:swap}
:root{--vh:100svh;--paper:#e8dbbc;--sheet:#f0e6cd;--ink:#1f1a10;--green:#184e35;
--bg:var(--paper);--fg:var(--ink);--line:var(--green);--soft:#4d432c;--hair:#6b572f55;
--t1:clamp(46px,6.4vw,104px);--t2:clamp(34px,3.7vw,58px);--t3:clamp(25px,2vw,31px);--body:clamp(18px,1.32vw,20px);--small:17px;--pad:clamp(20px,4.5vw,72px)}
.leaf{background:#c9b27a2e;border-block:1px solid #6b572f66;box-shadow:inset 0 4px 0 -3px #6b572f66,inset 0 -4px 0 -3px #6b572f66}
body{background:linear-gradient(90deg,#8a642a3d,#8a642a14 3%,#0000 9%,#0000 91%,#8a642a14 97%,#8a642a3d),linear-gradient(#8a642a38,#0000 180px),url(img/vellum.webp) 50% 0/1200px var(--paper);color:var(--fg);font:480 var(--body)/1.55 Ysa,Candara,sans-serif;position:relative;font-feature-settings:"onum"}
html{background:var(--paper)}
html.dark{color-scheme:dark;--paper:#113324;--sheet:#0c261b;--ink:#efe4c9;--green:#e6d8b4;--soft:#bfc7a8;--hair:#e6d8b43d}
html.dark h2,html.dark .t{color:#a9d3b4}html.dark body{background:linear-gradient(90deg,#04120c80,#04120c22 3%,#0000 9%,#0000 91%,#04120c22 97%,#04120c80),linear-gradient(#04120c70,#0000 180px),url(img/vellum-dark.webp) 50% 0/1200px var(--paper)}html.dark .leaf{background:#04120c4d;border-color:#e6d8b455;box-shadow:inset 0 4px 0 -3px #e6d8b455,inset 0 -4px 0 -3px #e6d8b455}
.thread{position:absolute;left:0;top:0;z-index:0;pointer-events:none;overflow:visible;max-width:none}
.thread path,.mini path,.spell path{fill:none;stroke:var(--line);stroke-linecap:round;stroke-linejoin:round}.thread .tie{opacity:.62}
h1,h2,h3,.hand{font-family:Hand,cursive;font-weight:700;letter-spacing:-.02em;line-height:1.06;text-wrap:balance}
h1{font-size:var(--t1)}h2{font-size:var(--t2);color:var(--green)}h3{font-size:var(--t3);line-height:1.12}
p{text-wrap:pretty}.soft{color:var(--soft)}.small{font-size:var(--small)}
a{text-decoration-thickness:1px;text-underline-offset:.22em;text-decoration-color:var(--line)}
a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{outline:2.5px solid var(--line);outline-offset:5px;border-radius:3px}
.top{display:flex;align-items:center;gap:30px;padding:22px var(--pad);min-height:88px}.top .me{font-size:29px;text-decoration:none;margin-right:auto;white-space:nowrap}
.top nav{display:flex;gap:26px}.top nav a{text-decoration:none;padding:9px 0;border-bottom:2px solid transparent}.top nav a:hover,.top nav a[aria-current]{border-color:var(--line)}
.top details{display:none}
.at{display:block;pointer-events:none}.at.pt{position:absolute;width:0;height:0}.mg{left:20px}.gz{left:calc(20px - var(--pad))}.gr0{right:calc(20px - var(--pad))}.ph1{display:none}.rg{right:-11px}.lg{left:-11px}.bt{bottom:0}html.nl .thread,html.nl .spell,html.nl .ring{visibility:hidden}
.wheel{position:relative}.wheel>svg{width:100%;height:auto;overflow:visible}.wheel .rim{fill:none;stroke:var(--hair);stroke-width:.006}.wheel text{font:700 .115px Hand;fill:var(--soft);text-anchor:middle;transition:fill .4s}.wheel text.lit{fill:var(--fg)}
.wheel .spell{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.wheel .spell path{stroke-width:.02}
.row{display:grid;grid-template-columns:var(--seal,72px) 1fr;gap:0 26px;align-items:start;text-decoration:none;color:inherit}.row .at,.row .mini{width:var(--seal,72px);height:var(--seal,72px)}.row h3{padding-top:.35em}.row p{color:var(--soft);margin-top:.3em;max-width:58ch}.row:hover h3{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.16em}
.foot{padding:120px var(--pad) 60px;display:grid;grid-template-columns:1.2fr repeat(4,1fr);gap:40px}.foot h3{margin-bottom:12px}.foot li a{display:inline-block;padding:5px 0;text-decoration:none}.foot li a:hover{text-decoration:underline}
.field{display:flex;align-items:center;gap:14px;border-bottom:2.5px solid var(--line);max-width:640px}.field input{flex:1;min-width:0;background:none;border:0;padding:14px 0;font:700 clamp(25px,2.2vw,34px)/1.2 Hand;color:var(--fg)}.field input::placeholder{color:var(--soft);opacity:1}.field input:focus{outline:0}.field:focus-within{box-shadow:0 4px 0 var(--line)}
.btn{background:var(--line);color:var(--bg);border:0;font:700 23px/1 Hand;padding:15px 22px 14px;border-radius:999px;text-decoration:none;display:inline-block}.btn:hover{background:var(--fg)}
@media(max-width:860px){.top{padding:14px var(--pad);min-height:68px}.top nav{display:none}.top details{display:block;position:relative}.top summary{list-style:none;font:700 23px/1 Hand;padding:12px 0;cursor:pointer}.top summary::-webkit-details-marker{display:none}.top details ul{position:absolute;right:0;top:46px;background:var(--bg);border:2px solid var(--line);padding:12px 22px;z-index:9;width:200px}.top details li a{display:block;padding:9px 0;text-decoration:none;font:700 25px/1.1 Hand}
.foot{grid-template-columns:1fr 1fr;padding-top:80px}.foot>:first-child{grid-column:1/-1}.row{--seal:58px;gap:0 18px}.ph1{display:block}.mg{left:9px}.gz{left:auto;right:-11px}.gr0{right:-11px}.jobs .gz{left:-11px;right:auto}}
`;
const url={Writing:'writing.html',Projects:'projects.html',Garden:'garden.html',About:'about.html',Experience:'experience.html',Ask:'ask.html'};
export const nav=Object.keys(url);
export const top=(cur='')=>{const l=nav.map(n=>`<a href="${url[n]}"${n===cur?' aria-current="page"':''}>${n}</a>`);return`<header class="top"><a class="hand me" href="index.html">Lorenzo Scaturchio</a><nav aria-label="Main">${l.join('')}</nav><details><summary>Menu</summary><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></details></header>`};
export const foot=(jump='')=>`<footer class="foot"><div>${at('seal:Lorenzo','',`style="width:110px;height:110px" ${jump}`)}<p class="soft small" style="margin-top:22px;max-width:24ch">The line stops here. It never left the page.</p></div>${c.footer.map(([h,l])=>`<div><h3>${h}</h3><ul>${l.map(x=>`<li><a href="#">${x}</a></li>`).join('')}</ul></div>`).join('')}</footer>`;
export const page=({title,tone='',css:x='',body,js='',data=''})=>c.page({title,css:(css+x).replace(/(?<!--vh:)100s?vh/g,'var(--vh)').replace(/([\d.]+)vh(?=[),;}])/g,(m,n)=>n==='100'?m:`calc(var(--vh)*${(n/100).toFixed(3)})`),cls:'" '+data+' data-x="',body:`${body}`,js:`{const q=new URLSearchParams(location.search),r=document.documentElement;if(q.has('vh'))r.style.setProperty('--vh',q.get('vh')+'px');if(q.has('dark'))r.classList.add('dark');if(q.has('nl'))r.classList.add('nl')}`+lib+js});
