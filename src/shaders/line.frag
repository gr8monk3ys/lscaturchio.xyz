#version 300 es
precision highp float;
// One spiral, never lifted. Only its thickness changes, and a change runs along the line from the centre out.
uniform vec2 uR;uniform sampler2D uA,uB;
uniform vec2 uK;uniform float uW;   // spiral centre (px, from the bottom left) and the width of the picture (px)
uniform float uPitch;               // px between turns
uniform float uF,uN;                // px drawn from the centre so far; how far the next picture has travelled (px)
uniform vec3 uM;                    // pointer (px) and strength
uniform float uTime;uniform vec3 uInk;uniform vec4 uAC,uBC; // each picture's centre in its own frame (xy), scale, resting weight
uniform vec4 uG;                    // fades: bottom from, to, top from, to (px)
uniform float uE;                   // px from the centre where the line thins to nothing
out vec4 o;
float tone(sampler2D t,vec2 q,vec4 c){vec2 u=c.xy+vec2(q.x,-q.y)/uW/c.z;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;vec2 e=min(u,1.-u);return textureLod(t,u,log2(640./uW/c.z*uPitch*.55+1.)).r*smoothstep(0.,.10,min(e.x,e.y));}
void main(){
  vec2 p=gl_FragCoord.xy-uK;vec2 d=gl_FragCoord.xy-uM.xy;float dl=length(d)+1e-3;     // the pointer plucks the line
  p-=d/dl*uM.z*uPitch*1.7*sin(dl/uPitch*.55-uTime*7.)*exp(-dl*dl/(uPitch*uPitch*260.));
  float r=length(p),a=atan(p.y,p.x)/6.2831853,k=r/uPitch-a;float turn=floor(k),f=k-turn;
  float along=(turn+.5+a)*uPitch;                        // radius of the line's own centre here
  vec2 c=p/max(r,1e-3)*max(along,0.);
  float tb=smoothstep(uN,uN-uPitch*7.,along);
  float t=mix(tone(uA,c,uAC),tone(uB,c,uBC),tb);
  float rest=mix(uAC.w,uBC.w,tb);
  float w=uPitch*(rest+.80*t)*smoothstep(uE,uE*.55,along);
  w*=smoothstep(uF,uF-uPitch*5.,along);
  w*=smoothstep(uG.x,uG.y,gl_FragCoord.y)*smoothstep(uG.w,uG.z,gl_FragCoord.y);
  float px=abs(f-.5)*uPitch,al=clamp(w*.5-px+.5,0.,1.)*smoothstep(0.,.35,w);
  o=vec4(uInk*al,al);
}
