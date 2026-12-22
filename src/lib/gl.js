// One full-screen triangle, drawn only while it can be seen. No WebGL, or ?still: the rendered picture underneath stays.
const STILL=document.documentElement.classList.contains('still'),CALM=STILL||matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(cv,frag,{tex=[],frame,scale=1,alpha=false}){
  const gl=STILL?null:cv.getContext('webgl2',{alpha,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
  if(!gl){if(!document.documentElement.classList.contains('dom'))document.documentElement.classList.remove('gl');return null}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  let P;try{P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,frag));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P))}catch(e){console.error(e);document.documentElement.classList.remove('gl');return null}
  gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const U={},T={},an=gl.getExtension('EXT_texture_filter_anisotropic');
  const set=(k,v)=>{const l=U[k]??=gl.getUniformLocation(P,k);if(l===null)return;if(v&&v.i!==undefined){gl.uniform1i(l,v.i);return}Array.isArray(v)?v.length>4?gl.uniform1fv(l,v):gl['uniform'+v.length+'f'](l,...v):gl.uniform1f(l,v)};
  const put=(k,src,u)=>{const t=T[k]??=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.uniform1i(U[k]??=gl.getUniformLocation(P,k),u)};
  tex.forEach(([k,s],i)=>put(k,s,i));
  let q=scale,seen=false,slow=0,last=0,t0=0,raf=0;
  const size=()=>{const d=Math.min(devicePixelRatio||1,1.75)*q,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);set('uR',[w,h]);return d};
  const draw=t=>{raf=0;t0||=t;const dt=t-last;last=t;if(dt<120){slow=slow*.92+dt*.08;if(slow>26&&q>.45){q*=.82;slow=16}}   // a slow machine gets a smaller picture, not a slower one
    const d=size(),u=frame((t-t0)/1000,d,cv.clientWidth,cv.clientHeight);for(const k in u)set(k,u[k]);gl.drawArrays(gl.TRIANGLES,0,3);if(seen&&!CALM)raf=requestAnimationFrame(draw)};
  const kick=()=>{if(!raf&&seen&&!document.hidden){last=performance.now();raf=requestAnimationFrame(draw)}};
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;kick()}).observe(cv);document.addEventListener('visibilitychange',kick);if(CALM)addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
  return{kick,put}
}
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k;
const ptr={x:0,y:0,tx:0,ty:0,px:0,py:0};addEventListener('pointermove',e=>{ptr.tx=e.clientX/innerWidth*2-1;ptr.ty=1-e.clientY/innerHeight*2;ptr.px=e.clientX;ptr.py=e.clientY},{passive:true});
