import type { Gl } from './gl.ts';
import { FS4 } from './props.ts';
/** Large effects drawn by the graphics chip: every one is a single quad whose picture is computed from its age, so it can fill the screen without costing texture space. Shapes are snapped to a pixel grid and to a few flat tones to sit beside the hand-made sprites. */
export const KIND = { burst: 0, power: 1, ring: 2, slash: 3, pillar: 4, flare: 5, lines: 6, focus: 7, beam: 8, wave: 9, boom: 10, bolt: 11, twist: 12, sigil: 13, blade: 14, rocks: 15, sea: 16, spectrum: 17, fan: 18, orb: 19, hole: 20, gear: 21, implode: 22, ink: 23, rain: 24, crown: 25, hit: 26, shards: 27, prop: 28 } as const;
/** What a fighter's blows are made of. Every one breaks open in a shape of its own. */
export const MAT: Record<string, number> = { faraday: 0, franklin: 0, newton: 1, galileo: 2, zhangheng: 3, anning: 4, mozi: 5, davinci: 6, archimedes: 7, lovelace: 8, mendeleev: 9, alhazen: 10 };
export type Kind = keyof typeof KIND;
const VS = `#version 300 es
in vec2 q; uniform vec4 v; uniform vec4 b; uniform vec2 rt; out vec2 p;
void main(){ p=q; vec2 w=q*b.zw; w=vec2(w.x*rt.x-w.y*rt.y, w.x*rt.y+w.y*rt.x)+b.xy; gl_Position=vec4(w*v.xy+v.zw,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 p; uniform vec4 b; uniform float t; uniform float k; uniform float s; uniform float px; uniform vec3 c0; uniform vec3 c1; uniform float al; uniform float mt; out vec4 o;
float h(float n){ return fract(sin(n*127.1+s*311.7)*43758.5453); }
float h2(vec2 n){ return fract(sin(dot(n,vec2(127.1,311.7))+s*7.13)*43758.5453); }
float ns(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
/* long and short blades round a centre: the reach at an angle */
float spikes(float a,float n,float sh){ float x=(a/6.2831853+.5)*n, i=floor(x), f=abs(fract(x)-.5)*2., r=h(mod(i,n)); return (.35+.65*r*r)*pow(max(0.,1.-f),sh); }
vec4 tone(float v,vec3 e,vec3 m){ if(v<=0.) return vec4(0.); if(v<.24) return vec4(e,1.); if(v<.76) return vec4(m,1.); if(v<.95) return vec4(mix(m,vec3(1.),.34),1.); return vec4(mix(m,vec3(1.),.7),1.); }
`;
const FS = HEAD + `void main(){
  vec2 z=b.zw, u=p*abs(z); u=(floor(u/px)+.5)*px; vec2 q=u/abs(z); q*=sign(z); float r=length(q), a=atan(q.y,q.x), e=1.-t; vec4 c=vec4(0.);
  if(k<.5){ /* burst: a white star that breaks into blades and sparks */
    float g=1.-pow(1.-min(1.,t*5.+.6),3.), b1=spikes(a+.3,9.,.8), b2=spikes(a+1.7,23.,1.5), fade=1.-smoothstep(.1,.6,t), core=g*(.2+.5*b1+.16*b2)*fade, re=max(b1,b2*.86)*g*1.04;
    float inn=smoothstep(.1,.95,t)*.85, v=max((core-r)*3.4+.45*step(r,core), (re-r)*3.2*step(inn*re,r)*(1.15-t));
    float gl=(1.-smoothstep(0.,1.,r))*pow(e,2.2)*.8; c=tone(v,c0,c1); if(c.a==0.){ float sp=step(.95,h2(floor(u/(px*2.))))*step(abs(r-(.35+.6*t)),.22)*step(t,.88)*step(.04,t); c=sp>0.?vec4(mix(c1,vec3(1.),.5),1.):vec4(c1*gl,gl*.12); }
  } else if(k<1.5){ /* power: torn shards of energy thrown outwards */
    float g=1.-pow(1.-min(1.,t*3.2+.25),2.6), f=n1(a*7.+3.)*.5+n1(a*17.+t*3.)*.32, re=spikes(a+f*.25,23.,.9)*.62+f*.55; re*=g; float hole=smoothstep(.22,1.,t)*1.02, d=ns(q*7.+s+vec2(t*2.,0.));
    float v=(re-r)*2.3*step(hole*(.55+.6*d),r+.02)+max(0.,(.42*g-r))*2.2*(1.-smoothstep(.1,.5,t)); v*=step(t*1.15-.22,d+ (1.-r)*.25); c=tone(v,c0,c1);
    if(c.a==0.){ float gl=(1.-smoothstep(0.,1.,r))*pow(e,1.8); c=vec4(c1*gl*.6,gl*.1); float sp=step(.95,h2(floor(u/(px*3.))))*step(abs(r-(.3+.68*t)),.24)*step(t,.92); if(sp>0.) c=vec4(mix(c1,vec3(1.),.4),1.); }
  } else if(k<2.5){ /* ring: a thin wall of pressure */
    float R=1.-pow(1.-t,2.6), bk=n1(a*5.+s*9.), w=(.13*e*e+.014)*(.35+1.1*bk), d=abs(r-R*(.88+.07*n1(a*3.))); float v=(w-d)/w*step(t*1.1-.25,bk); c=v>0.?vec4(mix(c1,vec3(1.),step(.45,v)),1.)*min(1.,e*1.8):vec4(0.);
  } else if(k<3.5){ /* slash: a thick white crescent with a coloured outer edge, its tail thinning away */
    float sw=1.-pow(1.-min(1.,t*3.4+.3),2.), tail=smoothstep(.28,1.,t), an=(a+2.05)/4.1; an=1.-an; float on=step(tail,an)*step(an,sw), taper=sin(clamp((an-tail)/max(.001,sw-tail),0.,1.)*3.14159); taper=pow(taper,.55);
    float w=.4*taper*(1.-.55*t), R=.94, cut=1.; if(mt>-.5){ if(mt<.5) R-=.13*n1(a*11.+floor(t*9.)*7.)*taper; else if(mt>3.5&&mt<4.5) R-=.1*step(.5,n1(a*9.))*taper; else if(mt>5.5&&mt<6.5) cut=step(n1(r*46.+s*9.)*.9,.42+1.1*(an-tail)/max(.05,sw-tail)); else if(mt>6.5&&mt<7.5) R-=.05*(1.+sin(a*22.-t*30.))*taper; else if(mt>7.5&&mt<8.5) cut=step(.16,fract(an*15.)); else if(mt>2.5&&mt<3.5) cut=step(.2,abs((.94-r)/max(.001,w)-.55)*2.); }
    float d=R-r; float v=on*step(0.,d)*step(d,w)*cut; if(v>0.){ float x=d/max(.001,w); c=x<.09?vec4(c0*.28,1.):x<.26?vec4(c0,1.):x<.62?vec4(c1,1.):x<.84?vec4(mix(c1,vec3(1.),.72),1.):vec4(mix(c0,c1,.5),1.); if(mt>.5&&mt<1.5&&x>.09){ float q7=floor((x-.09)/.91*6.99); vec3 H7=q7<1.?vec3(.93,.26,.3):q7<2.?vec3(.98,.56,.2):q7<3.?vec3(1.,.86,.3):q7<4.?vec3(.42,.86,.42):q7<5.?vec3(.3,.82,.95):q7<6.?vec3(.33,.45,.96):vec3(.66,.38,.93); c=vec4(mix(H7,vec3(1.),.12),1.); } c*=t>.72?step(h2(floor(u/(px*2.))),(1.-t)*3.6):1.; }
  } else if(k<4.5){ /* pillar: energy torn upwards out of the ground */
    float y=q.y*.5+.5, x=q.x, g=1.-pow(1.-min(1.,t*3.),2.), f=n1(x*5.+2.)*.55+n1(x*13.-t*5.)*.45, top=g*(.1+.9*pow(max(0.,1.-abs(x)*1.06),.7))*(.55+.62*f), lo=smoothstep(.45,1.,t)*1.1;
    float d=ns(vec2(x*6.,y*5.-t*9.)), v=(top-y)*2.6*step(lo*(.5+.7*d),y+.02)*step(abs(x),.98); v=min(v,(.96-abs(x)+y*.1-.35*f*f)*3.); v=min(v,(y-.05*(1.-x*x)*n1(x*9.)-abs(x)*.1)*9.); v*=.72+.5*d; c=tone(v*step(0.,v),c0,c1);
  } else if(k<5.5){ /* flare: a star of light with a halo, where a special begins */
    float g=sin(min(1.,t*1.25)*3.14159), st=max(max(0.,g*.96-abs(q.x))*step(abs(q.y),.05*g*(1.-abs(q.x))+.004),max(0.,g*.8-abs(q.y))*step(abs(q.x),.05*g*(1.-abs(q.y))+.004)), co=max(0.,.3*g-r)*4., di=max(0.,.42*g-abs(q.x)-abs(q.y))*1.4; float R=.25+.62*(1.-pow(1.-t,3.)), rg=step(abs(r-R),.018+.02*e)*step(t,.92);
    float v=max(max(st*1.2+step(.001,st)*.3,co),di); c=tone(v,c0,c1); float gl=(1.-smoothstep(0.,.95,r))*g; if(c.a==0.) c=vec4(c1*gl*.75,gl*.15); if(rg>0.) c+=vec4(c1*e,.3*e);
  } else if(k<6.5){ /* lines: streaks rushing sideways, for the band behind a portrait */
    float row=floor((q.y*.5+.5)*26.), n=h(row), x=fract(q.x*.5*(.5+n*.9)+t*(5.+n*9.)+n*7.), len=.25+.6*h(row+40.), v=step(x,len)*(.35+.65*h(row+9.)), cen=1.-abs(q.y); vec3 m=mix(c0,c1,smoothstep(0.,.8,cen)); m=mix(m,vec3(1.),v*.55*smoothstep(.1,.9,cen)); m*=.75+.4*v; c=vec4(m,1.);
  } else if(k<7.5){ /* focus: comic lines closing in from the rim */
    float tk=floor(t*14.), x=(a/6.2831853+.5)*64., i=floor(x), f=abs(fract(x)-.5)*2., n=h(i+tk*13.), in0=.62+.5*n, v=step(in0,r)*step(f,(r-in0)*1.5*n+.04)*step(.35,n); c=vec4(c1,1.)*v*min(1.,e*3.);
  } else if(k<8.5){ /* beam */
    float y=abs(q.y), g=min(1.,t*9.)*min(1.,e*5.), w=g*(.62+.12*n1(q.x*9.-t*60.)+.08*n1(q.x*23.-t*90.)); float v=(w-y)*1.9*step(-1.,q.x)*step(q.x,min(1.,-1.+t*16.)); c=tone(v,c0,c1);
    if(abs(z.y)>19.&&v>.44){ /* a thick beam shows what it is made of: torn streaks and two strands winding through it, and whoever stands inside */
      float n=ns(vec2(u.x*.022-t*64.,u.y*.24))*.65+ns(vec2(u.x*.06-t*120.,u.y*.5))*.35, W=abs(z.y)*w*.62, f1=abs(u.y-sin(u.x*.045-t*46.)*W), f2=abs(u.y+sin(u.x*.045-t*46.)*W); c=vec4(n<.36?mix(c1,vec3(1.),.12):n<.5?mix(c1,vec3(1.),.55):vec3(1.),1.);
      if(min(f1,f2)<px*1.6) c=vec4(mix(c0,c1,.45),1.); else if(min(f1,f2)<px*3.2) c=vec4(mix(c1,vec3(1.),.4),1.); c*=.84; }
  } else { /* wave: dust rolls away to both sides, stone stands up in the middle for a moment */
    float R0=abs(z.x/z.y), fr=1.-pow(1.-min(1.,t*1.9+.16),2.4), y=q.y+1.; vec2 Q=vec2(q.x*R0,y);
    if(t<.5) for(int i=0;i<9;i++){ float f=float(i), l=(f-4.)/4., H=(1.75-.95*abs(l))*(.7+.5*h(f+3.))*min(1.,t*11.+.25)*(1.-smoothstep(.2,.5,t)), X=l*R0*.42, w=.17*(1.-Q.y/max(.01,H)); float x=Q.x-X-l*Q.y*.62; if(Q.y<H&&abs(x)<w+.05) c=abs(x)>w-.0?vec4(c0*.3,1.):vec4(x*l<0.||x<-.02?mix(c1,vec3(1.),.4):mix(c0,c1,.45),1.); }
    float bd=-1.,sh=0.; for(int i=0;i<15;i++){ float f=float(i), l=(f+.5)/7.5-1., b=abs(l), r=(.34+.52*exp(-pow((b-.6)*2.6,2.)))*(.5+.9*h(f+11.))*(1.-.6*t)*min(1.,t*6.+.4); vec2 m=Q-vec2(sign(l)*mix(b,.34+.66*b,min(1.,t*2.))*R0*fr*.94,r*.4+(1.1-b)*.5*h(f+23.)+t*(.25+.6*h(f+5.))); float d=(r-length(m))/r; if(d>bd){ bd=d; sh=(m.y-m.x*.4)/r; } }
    if(bd>0.&&ns(Q*3.4+s+t*2.)>t*1.35-.42) c=bd<.12?vec4(c0*.42,1.):vec4(sh>.28?mix(c1,vec3(1.),.22):sh>-.3?c1:mix(c0,c1,.4),1.);
  }
  o=c*al; }`;
/** The second set: each fighter's own matter in large shapes. */
const FS2 = HEAD + `
vec3 hue(float i){ return i<.5?vec3(.93,.26,.3):i<1.5?vec3(.98,.56,.2):i<2.5?vec3(1.,.86,.3):i<3.5?vec3(.42,.86,.42):i<4.5?vec3(.3,.82,.95):i<5.5?vec3(.33,.45,.96):vec3(.66,.38,.93); }
mat2 rot(float a){ float x=cos(a),y=sin(a); return mat2(x,-y,y,x); }
float pp(float g){ g=clamp(g,0.,1.); return 1.-(1.-g)*(1.-g)*(1.-g); }
void main(){
  vec2 z=b.zw, u=p*abs(z); u=(floor(u/px)+.5)*px; vec2 q=u/abs(z); q*=sign(z); float r=length(q), a=atan(q.y,q.x), e=1.-t; vec4 c=vec4(0.); float dz=h2(floor(u/(px*2.)));
  if(k<10.5){ /* boom: a white heart, rolling clouds of colour, dark smoke that thins out */
    float g=pp(t*3.6+.28), hot=-1.; for(int i=0;i<11;i++){ float f=float(i), an=h(f)*6.2832, di=(.08+.6*h(f+9.))*g, rr=(.26+.24*h(f+20.))*(.5+.5*g)*(1.-.42*t); vec2 m=vec2(cos(an),sin(an))*di+vec2(0.,t*.12); float d=(rr-length(q-m))/rr; hot=max(hot,d); }
    float n=ns(q*5.+s*3.+vec2(0.,-t*3.))*.6+ns(q*11.-t*2.)*.4, v=hot+(n-.5)*.75; float heat=v*.9+.95-t*2.5; if(v>0.&&dz>(t-.55)*2.4){ vec3 sm=mix(c0*.34+vec3(.06,.05,.09),c0*.6+.1,step(.45,v)); c=vec4(heat>1.3?mix(c1,vec3(1.),.8):heat>1.05?mix(c1,vec3(1.),.4):heat>.5?c1:heat>.08?c0:sm,1.); }
    else { float gl=(1.-smoothstep(0.,1.,r))*pow(e,2.6)*1.1; c=vec4(mix(c1,vec3(1.),.3)*gl,gl*.15); float sp=step(.965,h2(floor(u/(px*2.))+3.))*step(abs(r-(.45+.55*t)),.2)*step(t,.7); if(sp>0.) c=vec4(mix(c1,vec3(1.),.6),1.); }
  } else if(k<11.5){ /* bolt: lightning along the length, redrawn many times a second */
    float tk=floor(t*9.), g=min(1.,t*7.+.25), en=1.-pow(abs(q.x),6.), al2=1.-smoothstep(.55,1.,t), v=0.; for(int i=0;i<3;i++){ float f=float(i), x=q.x*3.2+tk*5.3+f*17., Y=((n1(x)-.5)*1.1+(n1(x*3.1)-.5)*.55+(n1(x*8.)-.5)*.2)*en*(i==0?.75:1.25), S=abs(((n1(x+.05)-n1(x))*1.1+(n1((x+.05)*3.1)-n1(x*3.1))*.55)/.05)*en, w=(i==0?.115:.05)*(.4+.6*al2); float d=abs(q.y-Y)/(1.+S*.55); float on=i==0?1.:step(abs(q.x-(h(f+tk)-.5)),.55); v=max(v,(w-d)/w*on*(i==0?1.:.75)); if(i==0){ float gl=max(0.,1.-d/.55); c=vec4(c1*gl*gl*.55*al2,gl*gl*.1*al2); } }
    v*=step((q.x+1.)*.5,g)*step(.12,h(tk+3.))*step(t,.86); if(v>0.) c=v<.3?vec4(c0,1.):v<.55?vec4(c1,1.):vec4(1.);
  } else if(k<12.5){ /* twist: a whirl of wind, torn at its rim, bending as it turns */
    float y=q.y*.5+.5, g=pp(t*3.), lo=smoothstep(.62,1.,t); for(int L=0;L<2;L++){ float f0=float(L), bend=(sin(y*4.2-t*17.+s*3.)*.13+sin(y*9.-t*31.)*.05)*(.35+.65*y), R=(.14+.62*pow(y,.85))*(L==0?1.:.62)*(1.+.16*sin(y*23.-t*40.+f0*2.)), xr=(q.x-bend)/R; if(abs(xr)<1.18&&y<g*(.93+.07*ns(vec2(q.x*9.,t*9.)))){ float ed=abs(xr), an=asin(clamp(xr,-1.,1.)), sp=y*(5.+f0*2.6)-an*(.34+.1*f0)+t*(9.+f0*5.)+f0*.4, f=fract(sp), n=ns(vec2(floor(sp)*3.7+an*1.4,s+f0*5.)), wd=(.2+.42*n)*(1.-.55*ed*ed), vis=step(lo*1.08,ns(vec2(an*2.6+t*15.,y*8.))+.04)*step(ed,.8+.38*n); if(f<wd&&vis>0.) c=vec4(f<wd*.22?vec3(1.):f<wd*.55?mix(c1,vec3(1.),.5):f<wd*.85?c1:c0,1.); else if(L==0&&c.a<.1&&ed<.94) c=vec4(c0*.34,.2)*vis*(1.-ed*.5); } }
    if(c.a<.1&&dz>.965&&abs(q.x)<.35+.65*y&&t<.85&&y<g) c=vec4(mix(c1,vec3(1.),.5),1.);
  } else if(k<13.5){ /* sigil: a drawing instrument's circle, turning */
    float g=pp(t*4.), o1=1.-smoothstep(.72,1.,t), R=r/g, tn=t*2.4, w=max(.012,px/abs(z.x)*.62), sd=3.+floor(mod(s*10.,4.)); float v=0.; v=max(v,step(abs(R-.95),w*1.5)); v=max(v,step(abs(R-.8),w)); v=max(v,step(abs(R-.42),w)); float tkk=abs(fract((a/6.2832+tn*.1)*48.)-.5)*2.; v=max(v,step(1.-w*30.*.55/max(.3,R),tkk)*step(.8,R)*step(R,.88)); float big=abs(fract((a/6.2832+tn*.1)*12.)-.5)*2.; v=max(v,step(.93,big)*step(.8,R)*step(R,.95));
    for(int i=0;i<2;i++){ vec2 m=rot(tn*(i==0?1.:-1.)+float(i)*.6)*q/g; float an=atan(m.y,m.x), se=6.2832/sd, po=cos(floor(.5+an/se)*se-an)*length(m); v=max(v,step(abs(po-.8*cos(3.14159/sd)),w)); }
    for(int i=0;i<4;i++){ float an=-tn*1.7+float(i)*1.5708; v=max(v,step(length(q/g-vec2(cos(an),sin(an))*.61),.05)); }
    c=vec4(mix(c1,vec3(1.),.1),1.)*v*o1*.86; if(v<.5&&R<.95){ float gl=(.1+.12*R*R)*o1; c=vec4(c1*gl,gl*.25); }
  } else if(k<14.5){ /* blade: a crescent of force in flight */
    float in0=min(1.,t*8.+.3), out0=1.-smoothstep(.8,1.,t); vec2 m=q; m.y/=max(.05,in0*out0); float A=.92-length(m-vec2(-.02,0.)), B=length((m-vec2(-.62,0.))*vec2(1.,.94))-.98; float v=min(A,B); if(v>0.){ c=A<.05?vec4(c0,1.):A<.13?vec4(1.):A<.28?vec4(mix(c1,vec3(1.),.45),1.):vec4(c1,1.); } else if(q.x<.55){ float row=floor(q.y*18.), n=h(row), x=q.x+.35+.9*n, st=step(abs(q.y),.8*in0*out0)*step(q.x,.5-abs(q.y)*.7)*step(fract(x*1.2+t*7.*(.6+n)),.34)*step(.35,n); c=vec4(c1,1.)*st*.8*smoothstep(-1.,.4,q.x); }
  } else if(k<15.5){ /* rocks: the ground stands up in spikes, one after another */
    float y=q.y*.5+.5; for(int i=0;i<9;i++){ float f=float(i), od=mod(f*4.,9.), xi=-.84+.21*od+(h(od)-.5)*.1, g=pp((t-od*.022)*7.)*(1.-smoothstep(.78,1.,t+.05*h(od+5.))), H=(.42+.58*h(od+2.)*(1.-abs(xi-.1)*.35))*g, le=(xi-.0)*.25+(h(od+7.)-.5)*.22, w=.17+.07*h(od+3.); float x=q.x-xi-le*y, k1=w*(1.-y/max(.01,H)); if(H>.03&&y<H&&abs(x)<k1){ float n=ns(u*.09+od*7.), ri=(n-.5)*.09-w*.12, ed=k1-abs(x); vec3 m=x<ri?c1:mix(c0,c1,.38); if(x<ri-w*.45&&n>.5) m=mix(c1,vec3(1.),.4); if(x>ri+w*.4) m=c0; if(n>.8) m*=.75; if(ed<px/abs(z.x)*1.3||H-y<.02) m=c0*.3; m*=.72+.28*smoothstep(0.,.35,y); c=vec4(m,1.); } }
  } else if(k<16.5){ /* sea: a breaker that rises, curls over and falls */
    float g=pp(t*2.4)*(1.-smoothstep(.7,1.,t)), y=(q.y*.5+.5)/max(.02,g), x=q.x; float cr=x<.3?exp(-pow((x-.3)*1.25,2.))*1.:1.-pow((x-.3)*1.5,2.)*1.2; cr+=(ns(vec2(x*7.-t*9.,s))-.5)*.1; vec2 ho=vec2(x-.72,(y-.3)*.72); float hl=length(ho), tube=hl-.37-(ns(vec2(a*3.,t*8.))-.5)*.08; float v=min(cr-y,x>.18?tube*1.6:1.); v=min(v,(1.-abs(x))*3.); if(v>0.){ float f=fract(hl*6.5+ns(q*4.+t*3.)*.7-t*4.); vec3 m=mix(c0*.62,c0,smoothstep(0.,.8,y)); if(f<.42) m=mix(c0,c1,.55); if(f<.14) m=c1; if(v<.05+.05*dz) m=vec3(1.); else if(v<.12) m=mix(c1,vec3(1.),.5); c=vec4(m,1.)*(y<.12?.92:1.); } else if(v>-.16&&dz>.9&&g>.4) c=vec4(1.)*step(.02,y);
  } else if(k<18.5){ /* spectrum and fan: white light taken apart */
    bool fan=k>17.5; float U=q.x*.5+.5, g=min(1.,t*9.)*min(1.,e*4.6), sp=fan?(.05+.93*U):.74+.08*n1(q.x*7.-t*50.), y=q.y/sp/max(.05,g); float reach=min(1.,t*(fan?7.:13.)); if(abs(y)<1.&&U<reach){ float id=floor((y*.5+.5)*7.), f=fract((y*.5+.5)*7.), n=n1(U*14.-t*70.+id*9.); vec3 m=hue(6.-id); m=mix(m,vec3(1.),step(.3+.3*n,f)*step(f,.78)*.5); float co=fan?step(abs(y),.02):step(abs(y),.2+.08*n1(q.x*20.-t*90.)); m=mix(m,vec3(1.),co); if(abs(y)>.965) m=vec3(1.); float v=fan?step(U*.62+.1,.3+.75*n+e*.5):1.; c=vec4(m,1.)*v*(fan?.94:1.); } else { float gl=max(0.,1.-(abs(y)-1.)*1.6)*step(U,reach)*g; c=vec4(mix(c1,vec3(1.),.4)*gl*.35,gl*.05); }
  } else if(k<19.5){ /* orb: a world with bands of cloud */
    float g=pp(t*6.+.1)*(1.-smoothstep(.88,1.,t)), R=.72*g; if(r<R){ vec2 m=q/R; float zz=sqrt(1.-dot(m,m)), l=dot(normalize(vec3(m,zz)),normalize(vec3(-.55,.62,.56))), la=m.y+.12*m.x, lo=atan(m.x,zz)+t*5.; float bd=ns(vec2(lo*2.2,la*9.+s*5.))*.6+ns(vec2(lo*.8,la*4.))*.4; vec3 m3=mix(c0,c1,step(.45,bd)); if(bd>.62) m3=mix(c1,vec3(1.),.45); m3*=l>.55?1.:l>.12?.78:l>-.25?.5:.3; if(l>.86) m3=mix(m3,vec3(1.),.5); if(r>R-px/abs(z.x)*1.4) m3=l>.1?vec3(1.):c0*.3; c=vec4(m3,1.); } else { float gl=pow(max(0.,1.-(r-R)/.3),2.)*g; c=vec4(c1*gl*.6,gl*.1); float tr=step(abs(r-R*1.18),.012)*step(.4,fract(a*2.+t*8.)); c+=vec4(mix(c1,vec3(1.),.5),1.)*tr*g; }
  } else if(k<20.5){ /* hole: light bent round a dark heart, matter streaming in */
    float g=pp(t*5.)*(1.-smoothstep(.86,1.,t)), R=.3*g*(1.+.04*sin(t*60.)); if(r<R) c=vec4(.02,.01,.05,1.); else if(r<R+.045) c=vec4(1.); else if(r<R+.09) c=vec4(c1,1.); else { float sp=a+3.2*log(r+.06)-0.+t*13., ar=fract(sp/6.2832*5.+ns(vec2(r*8.+t*6.,a*2.))*.5), wd=.42*(1.-smoothstep(R,.98*g,r)); float v=step(ar,wd); if(v>0.) c=vec4(ar<wd*.25?vec3(1.):ar<wd*.6?c1:c0,1.)*step(r,.98*g); else { float gl=pow(max(0.,1.-r),2.)*g; c=vec4(c0*gl*.8,gl*.45); } vec2 di=q*vec2(1.,3.6); float dk=length(di); if(dk>R*1.1&&dk<.95*g&&abs(q.y)<.2){ float dv=step(ns(vec2(atan(di.y,di.x)*3.+t*16.,dk*14.)),.62-.4*dk); if(dv>0.&&(q.y<0.||r>R+.09)) c=vec4(mix(c1,vec3(1.),step(dk,.55)*.7),1.); } }
  } else if(k<21.5){ /* gear: a turning toothed wheel */
    float g=pp(t*5.)*(1.-smoothstep(.86,1.,t)), R=r/max(.02,g), an=a+t*5.*(s>1.?1.:-1.), n=14., tt=abs(fract(an/6.2832*n)-.5)*2., Ro=mix(.8,.97,smoothstep(.36,.6,tt)), w=px/abs(z.x)*1.3; float sk=abs(fract(an/6.2832*6.)-.5)*6.2832/6.*R; bool ri=R>.56&&R<Ro, hu=R>.09&&R<.24, sp2=R>=.24&&R<=.56&&sk<.05+.02*R; if(ri||hu||sp2){ float li=dot(normalize(q),normalize(vec2(-.5,.8))); vec3 m=mix(c0,c1,.55+.35*li); if(ri&&(R>.72&&R<.75)) m=c0*.55; if(ri&&R<.62) m=mix(c0,c1,.3); if(ri&&R>Ro-.05) m=mix(c1,vec3(1.),.25+.3*li); float bo=abs(fract(an/6.2832*7.)-.5)*2.; if(R>.65&&R<.7&&bo<.16) m=mix(c1,vec3(1.),.6); if((ri&&(Ro-R<w||R-.56<w))||(hu&&(.24-R<w||R-.09<w))) m=c0*.28; c=vec4(m,1.); }
  } else if(k<22.5){ /* implode: everything is drawn to one point */
    float x=(a/6.2832+.5)*46., i=floor(x), f=abs(fract(x)-.5)*2., n=h(i), ph=fract(n*3.+t*2.2), in0=pow(1.-ph,1.5), v=step(in0,r)*step(r,in0+.05+.36*in0)*step(f,.62)*step(.25,n)*step(r,.98); c=vec4(mix(c1,vec3(1.),step(.6,n)),1.)*v*min(1.,e*4.); float gl=pow(max(0.,1.-r*(1.4+t)),2.)*t; if(v<.5) c=vec4(c1*gl,gl*.2);
  } else if(k<23.5){ /* ink: a spiral drawn by hand */
    float g=pp(t*2.6), o1=smoothstep(.5,1.,t), sp=a+t*6.+5.2*sqrt(r), ar=fract(sp/6.2832*3.), n=ns(vec2(sp*2.,r*9.)), wd=(.12+.26*sin(clamp(r/max(.05,g),0.,1.)*3.1416))*(.6+.7*n); float v=step(ar,wd)*step(r,g*.98)*step(o1,ns(q*6.+s)+.02); if(v>0.) c=vec4(ar<wd*.3?mix(c1,vec3(1.),.5):ar<wd*.62?c1:c0,1.); else { float hs=step(fract((q.x+q.y)*13.),.12)*step(r,g*.8)*step(.55,ns(q*3.+s)); c=vec4(c0,1.)*hs*.5*(1.-o1); }
  } else if(k<24.5){ /* rain: a shower of light falling through a column */
    float cl2=floor((q.x*.5+.5)*26.), n=h(cl2), y=q.y*.5+.5, ph=fract(n*5.-t*(2.+1.6*n)*-1.), hd=1.-ph*1.25, v=step(hd,y)*step(y,hd+.12+.22*n)*step(.3,n), fx=abs(fract((q.x*.5+.5)*26.)-.5)*2.; v*=step(fx,.55*smoothstep(hd+.4,hd,y)+.1); c=vec4(mix(c1,vec3(1.),smoothstep(hd+.2,hd,y)),1.)*v*min(1.,e*5.);
  } else { /* crown: water thrown up in a ring of tongues */
    float y=q.y*.5+.5, g=sin(min(1.,t*1.15+.08)*3.1416), x=q.x/(.45+.55*pp(t*2.)); float f=n1(x*7.+3.)*.6+n1(x*17.)*.4, top=g*(.25+.75*f)*(1.-.35*x*x)*step(abs(x),1.); float v=top-y, cut=abs(x)*.5-.25; if(v>0.&&y>cut*0.){ float st=fract(x*9.+ns(q*5.+t*2.)*.8); vec3 m=mix(c0,c1,step(st,.4)); if(v<.07) m=vec3(1.); else if(v<.15) m=mix(c1,vec3(1.),.5); c=vec4(m,1.)*step(smoothstep(.55,1.,t)*1.05,ns(q*7.+s)+.05); } else if(dz>.93&&v>-.25&&t<.8) c=vec4(1.);
  }
  o=c*al; }`;
/** The third set: what a heavy blow breaks into. A flat, saturated shape with a dark rim that fills a good part of the picture, holds while the world stands still, then falls to pieces. */
const FS3 = HEAD + `
vec3 hue(float i){ return i<.5?vec3(.93,.26,.3):i<1.5?vec3(.98,.56,.2):i<2.5?vec3(1.,.86,.3):i<3.5?vec3(.42,.86,.42):i<4.5?vec3(.3,.82,.95):i<5.5?vec3(.33,.45,.96):vec3(.66,.38,.93); }
mat2 rot(float a){ float x=cos(a),y=sin(a); return mat2(x,-y,y,x); }
float pp(float g){ g=clamp(g,0.,1.); return 1.-(1.-g)*(1.-g)*(1.-g); }
vec4 flat4(float v){ if(v<=0.) return vec4(0.); if(v<.07) return vec4(c0*.22,1.); if(v<.3) return vec4(c0,1.); if(v<.74) return vec4(c1,1.); return vec4(mix(c1,vec3(1.),.38),1.); }
uniform vec4 pc[14];   // each piece: where, how large, how far turned
void main(){
  vec2 z=b.zw, u=p*abs(z); u=(floor(u/px)+.5)*px; vec2 q=u/abs(z); q*=sign(z); float br=smoothstep(.55,1.,t), g=pp(t*6.+.42)*(1.+.12*t); vec2 ce=floor(u/(px*4.)); if(k<26.5){ if(h2(ce)<br*1.12) discard; }
  q/=1.+.3*br*h2(ce+9.); float r=length(q), a=atan(q.y,q.x); vec4 c=vec4(0.);
  if(k>26.5){ /* shards: pieces of the same matter thrown out along the ground and up */
    for(int i=0;i<14;i++){ vec2 m=q-pc[i].xy; if(dot(m,m)>.017) continue; float sz=pc[i].z; m=rot(pc[i].w)*m; float d=mt>3.5&&mt<4.5||mt>4.5&&mt<5.5||mt<1.5&&mt>.5?sz-max(abs(m.x)*(mt>4.5?3.:1.2)+abs(m.y)*.4,abs(m.y)):sz-length(m*(mt>7.5&&mt<8.5?vec2(1.2,.8):vec2(1.))); if(d>0.) c=d<px/abs(z.x)*1.2?vec4(c0*.3,1.):vec4(m.x+m.y>0.?c1:mix(c0,c1,.4),1.); }
    o=c*al*step(t,.96); return; }
  if(mt<.5){ /* lightning: arms that jump, redrawn all the time */
    float tk=floor(t*13.), v=0.; for(int i=0;i<9;i++){ float f=float(i), an=f*.698+h(f)*.5+tk*.05; vec2 m=rot(-an)*q; m=vec2(dot(q,vec2(cos(an),sin(an))),dot(q,vec2(-sin(an),cos(an)))); float L=(.62+.42*h(f+3.))*g, jg=((n1(m.x*6.+f*13.+tk*3.)-.5)*.42+(n1(m.x*17.+f*5.+tk*9.)-.5)*.16)*smoothstep(0.,.3,m.x), w=.13*(1.-m.x/L)+.012; if(m.x>0.&&m.x<L) v=max(v,(w-abs(m.y-jg))/w); }
    float R=(.36+.2*spikes(a+tk,11.,1.))*g; v=max(v,(R-r)/R*1.5); c=flat4(v);
  } else if(mt<1.5){ /* a prism bursts: long splinters, each its own colour */
    float X=(a/6.2831853+.5)*15., i=floor(X), f=fract(X)-.5, n=h(i), r0=.1*g+.34*br, r1=(.5+.52*n)*g, L=(r-r0)/(r1-r0), w=min(L*1.9,(1.-L)*.62); if(L>0.&&L<1.&&abs(f)<w*1.1){ float ed=(w*1.1-abs(f))*r*.42; vec3 H=hue(mod(i,7.)); c=ed<.012?vec4(H*.2,1.):vec4(f>0.?H:mix(H,vec3(1.),.5),1.); } float R=.2*g*(1.-br); if(r<R) c=vec4(mix(c1,vec3(1.),.75),1.);
  } else if(mt<2.5){ /* a star: five great points, a second star behind it, small ones all round */
    for(int L=0;L<2;L++){ float A=mod(a+(L==0?.31:.94)+t*.5+6.2831853,1.2566371)/1.2566371-.5, pt=1.-abs(A)*2., R=(L==0?.98:.74)*g*mix(.3,1.,pow(pt,1.9)); if(r<R){ float v=(R-r)/R; c=L==0?(v<.05?vec4(c0*.22,1.):v<.24?vec4(c0,1.):vec4(mix(c0,c1,.42),1.)):(v<.06?vec4(c0*.3,1.):A>0.?vec4(c1,1.):vec4(mix(c1,vec3(1.),.5),1.)); } }
    vec2 G=q*5.5, gi=floor(G), gf=fract(G)-.5; float n=h2(gi); vec2 m=abs(gf); if(c.a==0.&&n>.72&&length(gi)<5.6*g) { float d=.4-(m.x+m.y+5.*m.x*m.y); if(d>0.) c=vec4(mix(c1,vec3(1.),.4),1.); }
  } else if(mt<3.5){ /* a gong: rings of struck bronze */
    float R=(.36+.07*cos(a*8.))*g; if(r<R) c=flat4((R-r)/R*1.2); for(int i=0;i<3;i++){ float f=float(i), Q=(.5+.22*f)*g+.05*t, w=.062-.012*f, n=16.+8.*f, th=step(.3,fract(a/6.2831853*n+f*.5+t*(1.-f))); float d=w-abs(r-Q); if(d>0.&&th>0.) c=d<.012?vec4(c0*.25,1.):vec4(d>.036?mix(c1,vec3(1.),.35):f<.5?c1:mix(c0,c1,.6),1.); }
  } else if(mt<4.5){ /* rock: dust, and boulders flying out of it */
    float D=(.5+.3*n1(a*2.5+s*5.)+.1*n1(a*9.))*g; if(r<D) c=vec4((D-r)<.03?c0*.3:ns(q*7.+s)>.55?mix(c0,c1,.35):c0,1.); for(int i=0;i<13;i++){ float f=float(i), an=f*.483+h(f)*.4, di=(.3+.62*h(f+9.))*g, sz=.09+.13*h(f+20.); vec2 m=rot(h(f+7.)*6.+t*3.*(h(f+2.)-.5))*(q-vec2(cos(an),sin(an))*di); float d=sz-max(abs(m.x)*1.05+abs(m.y)*.42,abs(m.y)*1.1); if(d>0.) c=d<.018?vec4(c0*.25,1.):vec4(m.x+m.y*.6>0.02?c1:m.y<-.02?mix(c0,c1,.25):mix(c1,vec3(1.),.4),1.); }
  } else if(mt<5.5){ /* a wheel flies apart: teeth and long splinters */
    float S=spikes(a+.4,21.,1.7)*g*1.02; if(r<S) c=flat4((S-r)/max(.05,S)*.9); float n=12., an=a+t*1.6, tt=abs(fract(an/6.2831853*n)-.5)*2., Ro=mix(.5,.66,smoothstep(.4,.6,tt))*g, Ri=.27*g; float d=min(Ro-r,r-Ri); if(d>0.) c=d<.02?vec4(c0*.24,1.):vec4(fract(an/6.2831853*6.)<.5?c1:mix(c0,c1,.62),1.); else if(r<Ri) c=r<Ri*.5?vec4(mix(c1,vec3(1.),.5),1.):vec4(c0*.24,1.);
  } else if(mt<6.5){ /* ink thrown at the paper: a dark blot with a warm edge */
    float N=n1(a*3.2+s*9.), S=pow(n1(a*7.+3.),3.), R=(.42+.26*N+.44*S)*g, v=(R-r)/max(.1,R); if(v>0.) c=v<.07?vec4(mix(c1,vec3(1.),.3),1.):v<.16?vec4(c0,1.):vec4(c0*.24+.02,1.); for(int i=0;i<12;i++){ float f=float(i), an=h(f)*6.2832, di=(.62+.4*h(f+9.))*g, sz=.022+.06*h(f+4.); float d=sz-length((q-vec2(cos(an),sin(an))*di)); if(d>0.) c=d<.013?vec4(mix(c1,vec3(1.),.3),1.):vec4(c0*.24+.02,1.); } if(c.a>0.&&v>.3&&ns(q*9.+s)>.74) c=vec4(c0,1.);
  } else if(mt<7.5){ /* water: a crown seen from the front, foam on its tongues */
    float lo=abs(sin(a*4.5+n1(a*2.)*2.5)), R=(.46+.42*pow(lo,1.4)+.1*n1(a*11.))*g, Ri=(.2+.3*t)*g, v=(R-r)/R; if(v>0.&&r>Ri*(.8+.3*n1(a*6.))) c=v<.05?vec4(c0*.35,1.):v<.14?vec4(mix(c1,vec3(1.),.75),1.):v<.42?vec4(c1,1.):vec4(fract(r*9.-t*5.+lo)<.2?c1:mix(c0,c1,.38),1.); for(int i=0;i<12;i++){ float f=float(i), an=h(f)*6.2832, di=(.72+.34*h(f+9.))*g, sz=.02+.045*h(f+4.); float d=sz-length((q-vec2(cos(an),sin(an))*di)*vec2(1.,.8)); if(d>0.) c=d<.01?vec4(c0*.5,1.):vec4(mix(c1,vec3(1.),.4),1.); }
  } else if(mt<8.5){ /* cards: a field of squares, each with its hole or without */
    float N=8.; vec2 G=q*N, gi=floor(G)+.5, gf=fract(G)-.5; float D=max(abs(gi.x),abs(gi.y)*1.15)/N, n=h2(gi); if(D+n*.34<.98*g&&n>.1){ float d=.44-max(abs(gf.x),abs(gf.y)); if(d>0.) c=d<.07?vec4(c0*.24,1.):vec4(n>.62?c1:n>.32?mix(c0,c1,.55):mix(c1,vec3(1.),.5),1.); if(h2(gi+4.)>.42&&length(gf*vec2(1.,.62))<.17) c=vec4(c0*.16,1.); }
  } else if(mt<9.5){ /* a flask boils over: froth, bubbles, and the lines of a lattice */
    float R=(.38+.2*n1(a*4.-t*5.+9.))*g; for(int i=0;i<6;i++){ float f=float(i), an=f*1.0472+.4; vec2 A=vec2(cos(an),sin(an))*.74*g; float l=clamp(dot(q,A)/dot(A,A),0.,1.), d=.02-length(q-A*l); if(d>0.) c=vec4(d<.009?c0*.3:c1,1.); } if(r<R) c=flat4((R-r)/R*1.1); for(int i=0;i<11;i++){ float f=float(i), an=i<6?f*1.0472+.4:h(f)*6.2832, di=(i<6?.74:.3+.7*h(f+9.))*g, sz=i<6?.13:.05+.08*h(f+4.); vec2 m=q-vec2(cos(an),sin(an))*di; float d=sz-length(m); if(d>0.) c=d<.016?vec4(c0*.24,1.):length(m-vec2(-.3,.3)*sz)<sz*.28?vec4(mix(c1,vec3(1.),.8),1.):vec4(mod(f,2.)<.5?c1:mix(c0,c1,.4),1.); }
  } else { /* daylight: straight rays, and the moon in front of them */
    float X=(a/6.2831853+.5)*16.+t, f=abs(fract(X)-.5)*2., n=h(mod(floor(X),16.)), R=(.62+.42*n)*g; if(r<R&&f<.62*(1.-.5*r/R)) c=f>.5*(1.-.5*r/R)?vec4(c0,1.):vec4(mod(floor(X),2.)<.5?c1:mix(c0,c1,.55),1.); float M=.46*g, d=M-r, e2=length(q-vec2(.2,.1)*g)-.4*g; if(d>0.) c=d<.02||abs(e2)<.018?vec4(c0*.25,1.):e2>0.?vec4(mix(c1,vec3(1.),.6),1.):vec4(c0*.5,1.);
  }
  o=c*al; }`;
/** The place behind the fighters while a heavy blow stops the world: smeared sideways and dyed in one colour. */
const FSB = `#version 300 es
precision highp float; in vec2 p; uniform sampler2D tx; uniform vec4 m; uniform vec3 c0; uniform vec3 c1; out vec4 o;
float h(float n){ return fract(sin(n*127.1)*43758.5453); }
void main(){ vec2 uv=p*.5+.5; vec3 a=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float f=float(i), q=1.-abs(f)/7.; a+=texture(tx,uv+vec2(f*.0115*m.x,0.)).rgb*q; w+=q; } a/=w; float l=dot(a,vec3(.3,.55,.15));
  vec3 d=mix(c0*.1+vec3(.012,.01,.03),mix(c0,c1,.3)*.72,smoothstep(.04,.95,l)); a=mix(a,d,m.x*m.y); float row=floor(uv.y*86.), n=h(row+3.), x=fract(uv.x*(.4+.5*n)*m.w+m.z*(1.6+n*2.6)+n*7.), st=step(x,.1+.34*h(row+9.))*step(.7,h(row+1.)); a=mix(a,mix(c0,c1,.6),st*m.x*.4); o=vec4(a,1.); }`;
/** The smear is worked out on a small picture and stretched over the screen: a blur has no detail to lose, and a phone has little to spare. */
const BW = 384, BH = 216;
export class Backdrop {
  private gl: Gl; private P: { p: WebGLProgram; u: Record<string, WebGLUniformLocation>; t: WebGLTexture; f: WebGLFramebuffer; o: WebGLFramebuffer; v: WebGLVertexArrayObject } | null = null;
  constructor(gl: Gl) { this.gl = gl; this.init(); gl.cv.addEventListener('webglcontextrestored', () => this.init()); }
  private init() {
    const g = this.gl.g; try {
      const sh = (t: number, s: string) => { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x) ?? 'backdrop'); return x; }, p = g.createProgram()!; g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nin vec2 q; out vec2 p; void main(){ p=q; gl_Position=vec4(q,0.,1.); }')); g.attachShader(p, sh(g.FRAGMENT_SHADER, FSB)); g.bindAttribLocation(p, 0, 'q'); g.linkProgram(p);
      const u: Record<string, WebGLUniformLocation> = {}; for (const n of ['tx', 'm', 'c0', 'c1']) u[n] = g.getUniformLocation(p, n)!;
      const pic = () => { const t = g.createTexture()!, f = g.createFramebuffer()!; g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, BW, BH); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); const ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; g.bindFramebuffer(g.FRAMEBUFFER, null); return { t, f, ok }; }, a = pic(), b = pic();
      const v = g.createVertexArray()!; g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 8, 0); g.bindVertexArray(null); this.P = a.ok && b.ok ? { p, u, t: a.t, f: a.f, o: b.f, v } : null; this.gl.forget();
    } catch (e) { this.P = null; console.warn('the smeared backdrop is off:', (e as Error).message); }
  }
  /** Takes what has been drawn so far and lays it back down, smeared (k 0..1) and dyed (dye 0..1). */
  draw(k: number, dye: number, time: number, dir: number, c0: number[], c1: number[]) {
    const L = this.gl, g = L.g, P = this.P; if (!P) return; L.flush(); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, P.f); g.blitFramebuffer(0, 0, L.w, L.h, 0, 0, BW, BH, g.COLOR_BUFFER_BIT, g.LINEAR); g.bindFramebuffer(g.FRAMEBUFFER, P.o); g.viewport(0, 0, BW, BH);
    g.useProgram(P.p); g.bindVertexArray(P.v); g.bindTexture(g.TEXTURE_2D, P.t); g.uniform1i(P.u.tx, 0); g.uniform4f(P.u.m, k, dye, time, dir); g.uniform3f(P.u.c0, c0[0], c0[1], c0[2]); g.uniform3f(P.u.c1, c1[0], c1[1], c1[2]); g.disable(g.BLEND); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.enable(g.BLEND);
    g.bindFramebuffer(g.DRAW_FRAMEBUFFER, null); g.blitFramebuffer(0, 0, BW, BH, 0, 0, L.w, L.h, g.COLOR_BUFFER_BIT, g.LINEAR); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, L.w, L.h); L.draws++; L.forget();
  }
}
export interface Vfx { k: Kind; x: number; y: number; w: number; h: number; t: number; c0: number[]; c1: number[]; a?: number; r?: number; seed?: number; px?: number; add?: boolean; m?: number }
const PC = new Float32Array(56), chance = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** Where the flying pieces are at time t; worked out once a frame here instead of once a pixel there. */
function pieces(t: number, s: number) {
  const go = 1 - (1 - Math.min(1, t * 1.5)) ** 3; for (let i = 0; i < 14; i++) { const an = -.25 + 3.64 * chance(i + s), d = (.35 + .75 * chance(i + 20 + s)) * go; PC[i * 4] = Math.cos(an) * d; PC[i * 4 + 1] = Math.sin(an) * d - .62 * t * t + .02 - .35; PC[i * 4 + 2] = (.035 + .05 * chance(i + 40 + s)) * (1 - .6 * t); PC[i * 4 + 3] = chance(i + 7 + s) * 6 + t * 9 * (chance(i + 3 + s) - .5); } return PC;
}
export class VfxPass {
  private pr: ({ p: WebGLProgram; u: Record<string, WebGLUniformLocation> } | null)[] = []; private vao!: WebGLVertexArrayObject; private g: WebGL2RenderingContext; private gl: Gl;
  constructor(gl: Gl) { this.gl = gl; this.g = gl.g; this.init(); gl.cv.addEventListener('webglcontextrestored', () => this.init()); }
  private init() {
    const g = this.g, sh = (t: number, s: string) => { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x) ?? 'vfx'); return x; };
    // A graphics chip that refuses one of these programs only loses that group of pictures.
    this.pr = [FS, FS2, FS3, HEAD + FS4].map((f) => { try { const p = g.createProgram()!, u: Record<string, WebGLUniformLocation> = {}; g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(p, 0, 'q'); g.linkProgram(p); for (const n of ['v', 'b', 'rt', 't', 'k', 's', 'px', 'c0', 'c1', 'al', 'mt', 'pc']) u[n] = g.getUniformLocation(p, n)!; return { p, u }; } catch (e) { console.warn('large effects are off:', (e as Error).message); return null; } });
    this.vao = g.createVertexArray()!; g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 8, 0); g.bindVertexArray(null);
  }
  /** Draws at once, over everything drawn so far. w and h are half sizes; a negative one mirrors the picture. */
  draw(f: Vfx) {
    const P = this.pr[KIND[f.k] < 10 ? 0 : KIND[f.k] < 26 ? 1 : KIND[f.k] < 28 ? 2 : 3]; if (!P) return; const L = this.gl, g = this.g, { p, u } = P; L.flush(); const v = L.v; g.useProgram(p); g.bindVertexArray(this.vao); g.uniform4f(u.v, v[0], v[1], v[2], v[3]); g.uniform4f(u.b, f.x, f.y, f.w, f.h); g.uniform2f(u.rt, Math.cos(f.r ?? 0), Math.sin(f.r ?? 0)); g.uniform1f(u.t, Math.max(0, Math.min(1, f.t))); g.uniform1f(u.k, KIND[f.k]); g.uniform1f(u.s, f.seed ?? 0); g.uniform1f(u.px, f.px ?? 1.6); g.uniform3f(u.c0, f.c0[0], f.c0[1], f.c0[2]); g.uniform3f(u.c1, f.c1[0], f.c1[1], f.c1[2]); g.uniform1f(u.al, f.a ?? 1); g.uniform1f(u.mt, f.m ?? -1); if (f.k === 'shards') g.uniform4fv(u.pc, pieces(f.t, f.seed ?? 0));
    g.blendFunc(g.ONE, f.add ? g.ONE : g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); L.draws++;
  }
}
