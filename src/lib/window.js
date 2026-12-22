// Three abbey lancets of 28 + 32 + 28 panes: one pane per essay, its strapwork drawn from the essay's slug.
// World units are metres on the wall; PX is texture pixels per metre.
export const WIN=[{x:-2.75,r:7},{x:0,r:8},{x:2.75,r:7}],SILL=1.15,CELL=.5,COLS=4,TX=[-4,4],TY=[1,5.3];
export function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
// pane n (0 = newest) -> window, column, row. Newest sit at eye level in the middle window and run outwards.
export function slots(){const a=[];WIN.forEach((w,k)=>{for(let r=0;r<w.r;r++)for(let c=0;c<COLS;c++){const x=w.x+(c-1.5)*CELL,y=SILL+(r+.5)*CELL;a.push({k,c,r,x,y,d:Math.hypot(x*.9,y-2.6)})}});return a.sort((p,q)=>p.d-q.d)}
const TINT={technology:[[120,190,148],[236,250,241]],money:[[214,200,128],[252,249,229]],philosophy:[[142,192,206],[236,248,251]],power:[[158,186,104],[245,250,230]],place:[[84,168,148],[226,246,239]],other:[[176,206,190],[243,249,245]]};
const rgb=(c,k=1)=>`rgb(${c.map(v=>Math.min(255,v*k)|0)})`;
export function drawWindows(ctx,essays,PX){
  const W=(TX[1]-TX[0])*PX,H=(TY[1]-TY[0])*PX,sx=x=>(x-TX[0])*PX,sy=y=>(TY[1]-y)*PX;
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  WIN.forEach(w=>{ctx.save();ctx.beginPath();const r=PX,cx=sx(w.x),top=sy(SILL+w.r*CELL);ctx.moveTo(cx-r,sy(SILL));ctx.lineTo(cx-r,top+r);ctx.arc(cx,top+r,r,Math.PI,0);ctx.lineTo(cx+r,sy(SILL));ctx.closePath();ctx.clip();
    slots().forEach((s,n)=>{if(WIN[s.k]!==w)return;const e=essays[n];if(e)pane(ctx,sx(s.x),sy(s.y),CELL*PX/2,e)});
    ctx.restore();ctx.lineWidth=PX*.05;ctx.strokeStyle='#000';ctx.beginPath();ctx.moveTo(cx-r,sy(SILL));ctx.lineTo(cx-r,top+r);ctx.arc(cx,top+r,r,Math.PI,0);ctx.lineTo(cx+r,sy(SILL));ctx.closePath();ctx.stroke()});
}
export function pane(ctx,x,y,h,e){const r=hash(e.slug),[bg,band]=TINT[e.theme]||TINT.other,L=h*.075,w=h*.2;
  ctx.save();ctx.beginPath();ctx.rect(x-h,y-h,2*h,2*h);ctx.clip();ctx.translate(x,y);
  ctx.fillStyle=rgb(bg,.62+r()*.2);ctx.fillRect(-h,-h,2*h,2*h);
  // four-fold: every stroke is an arc or a line in one quarter, mirrored into the other three
  const A=[[0,0,.42],[0,0,.7],[1,1,.55],[1,1,.8],[1,1,1],[1,0,.5],[0,1,.5],[1,0,.72],[0,1,.72]],n=2+(r()*2|0),used=new Set();
  const strokes=[];if(r()<.28)strokes.push('x');while(strokes.length<n+(strokes.length?1:0)&&used.size<A.length){const i=r()*A.length|0;if(used.has(i))continue;used.add(i);strokes.push(A[i])}
  for(const s of strokes){const k=.9+r()*.25;for(const[c,lw]of[['#000',w+2*L],[rgb(band,k),w]]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();
    if(s==='x'){ctx.moveTo(-h,-h);ctx.lineTo(h,h);ctx.moveTo(h,-h);ctx.lineTo(-h,h)}
    else for(const mx of[-1,1])for(const my of[-1,1]){if(!s[0]&&mx>0||!s[1]&&my>0)continue;ctx.moveTo(mx*s[0]*h+s[2]*h,my*s[1]*h);ctx.arc(mx*s[0]*h,my*s[1]*h,s[2]*h,0,7)}
    ctx.stroke()}}
  ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,h*.2,0,7);ctx.fill();ctx.fillStyle=rgb(band,1.05);ctx.beginPath();ctx.arc(0,0,h*.13,0,7);ctx.fill();
  ctx.strokeStyle='#000';ctx.lineWidth=L*2.2;ctx.strokeRect(-h,-h,2*h,2*h);ctx.restore()}
