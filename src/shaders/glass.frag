#version 300 es
precision highp float;
// An abbey wall seen from inside. Light leaves the sun, passes one of the 88 panes and lands on the floor;
// every lit point asks the wall texture which pane its light came through.
uniform sampler2D uT;            // wall region x -4..4, y 1..5.3, colour = transmission
uniform vec2 uR;                 // canvas size
uniform vec3 uC;                 // camera (x, height, distance from the wall)
uniform vec3 uV;                 // span of the wall seen across, y at the bottom of the wall plane, lens shift done in y
uniform vec2 uS;                 // sun slope: sideways and down, per metre from the wall
uniform float uL;                // sun strength
uniform float uP;                // panes lit so far, 0..1 (opening)
uniform vec3 uH;                 // hovered pane centre x,y and strength
uniform float uD;                // how far the floor light has gathered into the name, 0..1
uniform float uTime;
uniform vec3 uQ;                 // colour of the hour
out vec4 o;
const float SILL=1.15;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 tr(vec2 w,float l){
  vec2 u=vec2((w.x+4.)/8.,(5.3-w.y)/4.3);
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec3(0);
  vec3 c=textureLod(uT,u,l).rgb;c*=c;
  float d=length(vec2(w.x*.9,w.y-2.6));                       // same order as the essays: newest at the centre
  c*=smoothstep(0.,max(.001,(l-4.)*.13),min(min(u.x,1.-u.x)*8.,min(u.y,1.-u.y)*4.3));
  c*=smoothstep(d-.35,d+.05,uP*4.6);
  vec2 q=abs(w-uH.xy);float in_=1.-smoothstep(.2,.28+l*.02,max(q.x,q.y));
  return c*mix(1.,mix(.34,2.1,in_),uH.z);
}
float win(vec2 p){ // distance to the nearest opening
  float d=9.;for(int i=0;i<3;i++){float cx=float(i-1)*2.75,top=SILL+(i==1?4.:3.5)-1.;vec2 q=p-vec2(cx,0.);
    float a=q.y>top?length(q-vec2(0,top))-1.:max(abs(q.x)-1.,SILL-q.y);d=min(d,a);}return d;}
vec3 stone(vec2 p,vec2 b,float s){ // ashlar: x albedo, yz bevel
  float r=floor(p.y/b.y);vec2 q=vec2(p.x/b.x+mod(r,2.)*.5+h1(vec2(r,s))*.2,p.y/b.y),i=floor(q),f=fract(q);
  vec2 e=min(f,1.-f)*b;float j=smoothstep(.004,.022,min(e.x,e.y));
  float a=.78+.12*h1(i+s)+.62*(fb(p*2.1+s)-.5)+.34*(fb(p*13.+s)-.5)+.12*(h1(floor(p*190.))-.5);
  return vec3(a*mix(.72,1.,j),j,0);}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;
  vec3 wp=vec3((uv.x-.5)*uV.x+uC.x,uV.y+uv.y*uV.x/asp,0.),rd=normalize(wp-uC);
  vec3 col=vec3(0);float t;vec3 sun=normalize(vec3(uS.x,-uS.y,1.));
  float day=uL;
  if(wp.y>=0.){ // the wall
    t=length(wp-uC);vec2 p=wp.xy;float d=win(p);
    if(d<0.){
      vec2 wob=(vec2(ns(p*9.),ns(p*9.+40.))-.5)*.014;       // old glass is not flat
      vec3 g=tr(p+wob,0.);float sky=.72+.5*ns(p*1.7+3.)+.35*smoothstep(1.,5.2,p.y);
      col=g*sky*(2.1*day+.03)+tr(p,5.)*.18*day+g*pow(max(ns(p*22.),0.),6.)*.5*day;
    }else{
      vec3 s=stone(p,vec2(1.16,.52),3.);float near=exp(-d*1.15);
      vec3 spill=tr(p*vec2(.96,.9)+vec2(0,.25),7.)+tr(p,8.);
      float sp=smoothstep(.36,.33,d);                          // splayed reveal
      float e=.004;vec2 n=vec2(win(p+vec2(e,0))-win(p-vec2(e,0)),win(p+vec2(0,e))-win(p-vec2(0,e)))/(2.*e);
      float facing=clamp(.5-.62*n.x*sign(uS.x)*min(abs(uS.x)*2.,1.)-.42*n.y,0.,1.);
      vec3 rev=mix(vec3(.26,.40,.33),vec3(.72,.86,.74),facing)*(.12+.66*facing)*mix(1.,s.x,.45)*day*(.35+.65*smoothstep(.36,.0,d));
      vec3 wall=s.x*(vec3(.010,.019,.016)+spill*.75*exp(-d*2.1)*day+vec3(.030,.056,.043)*exp(-p.y*1.1)*day);
      wall*=mix(1.,.55,smoothstep(.33,.36,d)*smoothstep(.52,.36,d));
      col=mix(wall,rev*max(uP,.0),sp);
      col*=mix(.25,1.,smoothstep(.0,.03,d));
    }
  }else{ // the floor
    t=-uC.y/rd.y;vec3 P=uC+rd*t;vec2 f=P.xz;float z=P.z;
    vec3 s=stone(vec2(f.x+.31,f.y),vec2(1.12,.74),9.);
    vec2 w=vec2(P.x-uS.x*z,uS.y*z);                            // back along the light to the glass
    float lod=1.2+z*.62;vec3 pool=tr(w,lod)*.72+tr(w,lod+2.)*.4;
    float ang=.55+.45*uS.y;
    col=s.x*(vec3(.008,.015,.012)+pool*1.7*ang*day*mix(1.,.34,uD));
    vec2 rn=(vec2(fb(f*2.3),fb(f*2.3+9.))-.5)*.10;             // worn, polished stone gives the windows back
    float ry=-wp.y;float k=z/uC.z;vec2 m=vec2(mix(P.x,P.x+rd.x/abs(rd.z)*z,1.),z*abs(rd.y)/abs(rd.z));
    float fr=.05+.55*pow(1.-abs(rd.y),5.);
    col+=(tr(m+rn*(.3+z*.2),3.2+z*.35))*fr*s.y*(.55+.6*fb(f*5.))*day*1.7*mix(1.,.6,uD);
  }
  // the air: dust lit by the same panes
  vec3 air=vec3(0);const int N=36;float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uTime*7.)*5.588*8.,vec2(.06711056,.00583715))));
  for(int i=0;i<N;i++){float a=(float(i)+jt)/float(N);vec3 q=uC+rd*t*a;if(q.z<.02)continue;
    vec2 w=vec2(q.x-uS.x*q.z,q.y+uS.y*q.z);
    float dust=.55+.75*ns(q.xy*1.3+vec2(uTime*.05,-uTime*.03)+q.z*.7);
    air+=tr(w,4.1+q.z*.36)*dust;}
  col+=air/float(N)*t*.15*day*vec3(.9,1.,.93);
  float vg=smoothstep(1.35,.35,length((uv-vec2(.5,.56))*vec2(1.05,.95)));col*=mix(.55,1.,vg);
  col*=uQ;col=col*(1.+col*.12)/(1.+col*.62);col=pow(max(col,0.),vec3(1./2.12));
  col+=(h1(gl_FragCoord.xy+uTime)-.5)*.012;
  o=vec4(col,1);
}
