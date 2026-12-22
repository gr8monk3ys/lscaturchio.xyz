#version 300 es
precision highp float;
// Offline only: models one emblem per project and writes how dark the line should be at each point.
uniform vec2 uR;uniform int uI;out vec4 o;
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hill(vec2 p){return .16*sin(p.x*2.6+.6)+.12*sin(p.x*4.3+p.y*2.1)+.08*sin(p.y*5.+1.);}
float mp(vec3 p){
  if(uI==0){ // a cocoon hung from a twig
    p.y+=.12;vec3 q=p;q.xy*=rt(.10);float r=length(q*vec3(1.55,.82,1.55))-.82;float w=.018*sin(q.y*26.+5.*sin(atan(q.x,q.z)*2.+q.y*3.));r=(r-w)*.6;
    vec3 t=p-vec3(0,1.12,0);t.xy*=rt(-.22);float tw=length(t.yz+.02*sin(t.x*7.))-.065-.02*t.x;tw=max(tw,abs(t.x)-1.45);
    float s=max(length(p.xz-vec2(-.03,0))-.022,abs(p.y-1.0)-.16);return min(min(r,tw*.8),s);}
  if(uI==1){ // a picture with someone looking at it
    vec3 q=p-vec3(0,.28,-.5);float f=max(box(q,vec3(1.12,.86,.12),.03),-box(q-vec3(0,0,.16),vec3(.90,.64,.20),.0));
    vec3 h=q-vec3(0,-.02,-.02);float pic=box(h,vec3(.92,.66,.02),.0);pic-=.02*smoothstep(0.,.05,hill(h.xy*1.2)-h.y-.1);
    float sun=length(h-vec3(.38,.26,.02))-.15;
    vec3 m=p-vec3(-.34,-.62,.75);float hd=length((m-vec3(0,.34,0))*vec3(1.1,.92,1.))-.235;float nk=max(length(m.xz)-.09,abs(m.y-.05)-.16);float sh=length((m-vec3(0,-.62,0))*vec3(.78,.74,1.3))-.5;
    return min(min(min(f,pic),sun),min(hd,min(nk,sh)*.75));}
  if(uI==2){ // a gate standing open
    float g=1e3;for(int i=0;i<4;i++){float f=float(i);vec3 q=p-vec3(0,-.95,.55-f*.62);float w=.62+.0*f;float in_=q.y>1.05?length(q.xy-vec2(0,1.05))-w:abs(q.x)-w;float ou=q.y>1.05?length(q.xy-vec2(0,1.05))-w-.24:abs(q.x)-w-.24;g=min(g,max(max(ou,-in_),max(abs(q.z)-.13,-q.y)));}
    return min(g,p.y+.95);}
  // four blocks, stacked
  vec3 q=p-vec3(0,-.30,0);q.xz*=rt(.62);float s=.50;
  float b=box(q-vec3(-s,-.2,-s),vec3(s),.03);b=min(b,box(q-vec3(s,-.2,-s),vec3(s),.03));b=min(b,box(q-vec3(-s,-.2,s),vec3(s),.03));b=min(b,box(q-vec3(-s,.8,-s),vec3(s),.03));
  return min(b,p.y+1.0);}
void main(){vec2 u=(gl_FragCoord.xy-.5*uR)/uR.y*2.;vec3 ro=uI==3?vec3(0,1.75,4.7):uI==2?vec3(.35,.05,4.2):vec3(0,.12,4.4),ta=vec3(0,uI==2?.0:0.,0),f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
  vec3 rd=normalize(f*3.1+(u.x*r+u.y*up)*1.12);float t=0.;bool hit=false;for(int i=0;i<160;i++){float d=mp(ro+rd*t);if(d<.0008){hit=true;break;}t+=d*.85;if(t>12.)break;}
  float v=0.;
  if(hit){vec3 p=ro+rd*t;vec2 e=vec2(.002,0);vec3 n=normalize(vec3(mp(p+e.xyy)-mp(p-e.xyy),mp(p+e.yxy)-mp(p-e.yxy),mp(p+e.yyx)-mp(p-e.yyx)));
    vec3 l=normalize(vec3(-.65,.8,.7));float sh=1.,s=.03;for(int i=0;i<50;i++){float d=mp(p+l*s);sh=min(sh,9.*d/s);s+=clamp(d,.02,.2);if(sh<.01||s>4.)break;}sh=clamp(sh,0.,1.);
    float ao=0.;for(int i=1;i<6;i++){float d=float(i)*.07;ao+=(d-mp(p+n*d))/d;}ao=clamp(1.-ao*.22,0.,1.);
    float li=max(dot(n,l),0.)*sh*.95+.16*ao+.10*max(-n.x,0.);float rim=pow(1.-max(dot(n,-rd),0.),3.);
    v=clamp(1.02-li*1.08+rim*.25,0.05,1.);float fd=smoothstep(2.6,1.2,length(p.xz)+(uI==1?-9.:0.));if(n.y>.99&&p.y<-.94)v*=fd*.75;if(uI==2)v=mix(v,1.,smoothstep(.0,-2.2,p.z)*.55);}
  if(uI==2&&!hit)v=0.;
  v*=smoothstep(1.02,.86,length(u*vec2(.92,.92)));o=vec4(vec3(v),1);}
