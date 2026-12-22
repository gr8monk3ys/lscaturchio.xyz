#version 300 es
precision highp float;
// Burnished gold leaf, tooled with punches. Nothing here is painted yellow: the metal only shows what it reflects,
// which is a dark room, a tall window and a few candles that follow the reader.
uniform vec2 uR;uniform vec2 uM;       // candle position, -1..1
uniform float uO;                       // opening, 0..1: the tooling is struck outwards from the centre
uniform float uZ;                       // scroll: rises through the panel
uniform vec2 uK;                        // ring centre in screen heights
uniform float uG;                       // ring radius
uniform float uTime;
uniform float uSky;                     // room light
uniform vec4 uB[10];                    // an essay's own disc: kind, radius, count, size (kind 0 = none)
uniform float uE[88];                   // reading time of each essay, 0..1
out vec4 o;
#define P2 6.2831853
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float cup(float d,float r){float x=clamp(d/r,0.,1.);return -(1.-x*x)+.35*exp(-pow((d-r*1.12)/(r*.22),2.));} // a punch pushes in and raises a lip
float groove(float d,float w){return -exp(-d*d/(w*w));}
float H(vec2 p){
  float r=length(p),a=atan(p.x,p.y)/P2+.5,h=0.,g=uG;
  float st=smoothstep(0.,.12,uO*2.6-r/g);if(st<=0.)return 0.;
  if(uB[0].x>0.){for(int i=0;i<10;i++){vec4 b=uB[i];if(b.x<.5)break;float R=b.y,n=b.z,c=(fract(a*n)-.5)/n*P2*r;
      if(b.x<1.5)h+=.014*cup(length(vec2(c,r-R)),b.w);
      else if(b.x<2.5)h+=.012*groove(r-R,b.w);
      else if(b.x<3.5){vec2 q=vec2(c,r-R);float qa=atan(q.x,q.y)/P2+.5,ql=length(q),m=(fract(qa*6.)-.5)/6.*P2*ql;h+=.014*cup(length(vec2(m,ql-b.w*2.2)),b.w)+.014*cup(ql,b.w);}
      else{float l=b.w,s=.021;if(r<R&&r>R-l)h+=.012*cup(length(vec2(c,(fract((R-r)/s)-.5)*s)),.0085);}}
    return h*st;}
  #define RING(R,N,S,D) {float n=float(N),c=(fract(a*n)-.5)/n*P2*r;h+=D*cup(length(vec2(c,r-R)),S);}
  if(r<g*1.2){
    RING(g*.745,132,g*.0085,.010)
    RING(g*.985,120,g*.0125,.014)
    h+=.010*groove(r-g*.77,g*.0045)+.010*groove(r-g*.785,g*.0045)+.012*groove(r-g*.955,g*.005)+.008*groove(r-g*1.012,g*.004);
    // twenty-two flowers of six punches each, set between arcades
    float n=22.,k=floor(a*n),c=(fract(a*n)-.5)/n*P2*r;vec2 q=vec2(c,r-g*.87);float qa=atan(q.x,q.y)/P2+.5,ql=length(q);
    float m=(fract(qa*6.)-.5)/6.*P2*ql;h+=.012*cup(length(vec2(m,ql-g*.030)),g*.0125)+.012*cup(ql,g*.012);
    h+=.008*groove(ql-g*.062,g*.0035);
    float c2=(fract(a*n+.5)-.5)/n*P2*r;h+=.010*cup(length(vec2(c2,r-g*.90)),g*.012)+.010*cup(length(vec2(c2,r-g*.835)),g*.009)+.008*cup(length(vec2(c2,r-g*.868)),g*.006);
  }
  // one ray per essay, as long as the essay takes to read
  float n=88.,i=floor(a*n),c=(fract(a*n)-.5)/n*P2*r,len=g*(1.10+.12+uE[int(i)]*.95);
  if(r>g*1.05&&r<len){float s=g*.034,k=floor((r-g*1.06)/s),y=(fract((r-g*1.06)/s)-.5)*s;h+=.011*cup(length(vec2(c,y)),g*(.0072+.0035*step(len-s*2.,r)));}
  return h*st;
}
vec3 env(vec3 d){
  float up=smoothstep(-.75,.75,d.y);vec3 c=mix(vec3(.13,.10,.075),vec3(.62,.52,.40),up*up);
  float w=exp(-pow((d.x+.34)/.20,2.))*exp(-pow((d.y-.36)/.42,2.));c+=vec3(1.25,1.27,1.12)*w*1.25;
  w=exp(-pow((d.x-.55)/.13,2.))*exp(-pow((d.y-.30)/.40,2.));c+=vec3(1.1,1.12,1.)*w*.55;
  return c;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uR)/uR.y;vec2 p=uv-uK;p.y-=uZ;
  float e=.75/uR.y;
  float a=H(p),nx=(H(p+vec2(e,0))-H(p-vec2(e,0)))/(2.*e),ny=(H(p+vec2(0,e))-H(p-vec2(0,e)))/(2.*e);
  // leaves are laid square by square and never sit quite level
  float L=.163;vec2 lq=p/L+vec2(.02*fb(p*4.),.0),li=floor(lq),lf=fract(lq);vec2 tilt=(vec2(h1(li),h1(li+9.))-.5)*.05;
  float ed=min(min(lf.x,1.-lf.x),min(lf.y,1.-lf.y))*L;
  vec2 und=vec2(fb(p*3.+3.)-.5,fb(p*3.+17.)-.5)*.30+vec2(ns(p*46.)-.5,ns(p*46.+5.)-.5)*.03+vec2(ns(p*210.)-.5,ns(p*210.+5.)-.5)*.02;
  vec3 n=normalize(vec3(-vec2(nx,ny)*.62+tilt+und,1.));
  vec3 v=normalize(vec3(-uv*.62,1.4));vec3 r=reflect(-v,n);
  vec3 au=vec3(1.,.655,.215);
  vec3 col=uSky*env(normalize(r+vec3(ns(p*300.)-.5,ns(p*300.+3.)-.5,0)*.05));
  // candles
  for(int i=0;i<3;i++){float f=float(i);vec2 cp=i==0?vec2(uM.x*uR.x/uR.y*.5,uM.y*.5):vec2((f*2.-3.)*uR.x/uR.y*.62,-.62+.1*f);
    float fl=.86+.14*ns(vec2(uTime*5.+f*9.,f));vec3 l=normalize(vec3(cp-uv,i==0?.42:.55));float d=length(cp-uv);
    float s=max(dot(r,l),0.);float k=i==0?1.25:.55;
    col+=vec3(1.,.74,.42)*fl*k*(pow(s,5.)*.42+pow(s,40.)*1.0+pow(s,300.)*1.5)/(1.+d*d*1.5);}
  col*=au;col=mix(col,col*col*1.25,.35);
  // red bole where the leaf is rubbed through, darker laps between leaves
  float wear=smoothstep(.79,.90,fb(p*5.3+2.)+.10*ns(p*60.)+.10*smoothstep(.004,.0,ed));
  vec3 bole=vec3(.33,.085,.035)*(.25+.9*max(dot(n,normalize(vec3(uM*.5-uv,.6))),0.));
  col=mix(col,bole,wear*.55);
  col*=1.-.20*smoothstep(.0022,.0004,ed);
  col*=1.-.35*smoothstep(.0,-.006,a);
  col*=mix(.30,1.,smoothstep(1.2,.3,length(uv*vec2(.86,1.))));
  col=col*(1.+col*.06)/(1.+col*.52);col=pow(max(col,0.),vec3(1./2.2));
  col+=(h1(gl_FragCoord.xy)-.5)*.012;o=vec4(col,1);
}
