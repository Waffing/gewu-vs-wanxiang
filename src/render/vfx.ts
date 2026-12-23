import type { Gl } from './gl.ts';
/** Large effects drawn by the graphics chip: every one is a single quad whose picture is computed from its age, so it can fill the screen without costing texture space. Shapes are snapped to a pixel grid and to a few flat tones to sit beside the hand-made sprites. */
export const KIND = { burst: 0, power: 1, ring: 2, slash: 3, pillar: 4, flare: 5, lines: 6, focus: 7, beam: 8, wave: 9, boom: 10, bolt: 11, twist: 12, sigil: 13, blade: 14, rocks: 15, sea: 16, spectrum: 17, fan: 18, orb: 19, hole: 20, gear: 21, implode: 22, ink: 23, rain: 24, crown: 25 } as const;
export type Kind = keyof typeof KIND;
const VS = `#version 300 es
in vec2 q; uniform vec4 v; uniform vec4 b; uniform vec2 rt; out vec2 p;
void main(){ p=q; vec2 w=q*b.zw; w=vec2(w.x*rt.x-w.y*rt.y, w.x*rt.y+w.y*rt.x)+b.xy; gl_Position=vec4(w*v.xy+v.zw,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 p; uniform vec4 b; uniform float t; uniform float k; uniform float s; uniform float px; uniform vec3 c0; uniform vec3 c1; uniform float al; out vec4 o;
float h(float n){ return fract(sin(n*127.1+s*311.7)*43758.5453); }
float h2(vec2 n){ return fract(sin(dot(n,vec2(127.1,311.7))+s*7.13)*43758.5453); }
float ns(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
/* long and short blades round a centre: the reach at an angle */
float spikes(float a,float n,float sh){ float x=(a/6.2831853+.5)*n, i=floor(x), f=abs(fract(x)-.5)*2., r=h(mod(i,n)); return (.35+.65*r*r)*pow(max(0.,1.-f),sh); }
vec4 tone(float v,vec3 e,vec3 m){ if(v<=0.) return vec4(0.); if(v<.22) return vec4(e,1.); if(v<.5) return vec4(m,1.); if(v<.72) return vec4(mix(m,vec3(1.),.62),1.); return vec4(1.); }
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
    float w=.34*taper*(1.-.55*t), R=.94, d=R-r; float v=on*step(0.,d)*step(d,w); if(v>0.){ float x=d/max(.001,w); c=x<.16?vec4(c0,1.):x<.36?vec4(c1,1.):vec4(1.,1.,1.,1.); if(x>.86) c=vec4(mix(c1,vec3(1.),.5),1.); c*=t>.72?step(h2(floor(u/(px*2.))),(1.-t)*3.6):1.; }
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
  } else { /* wave: a low rolling blast along the ground */
    float y=q.y*.5+.5, x=abs(q.x), front=1.-pow(1.-min(1.,t*1.7+.12),2.2), d=ns(vec2(q.x*9.,y*4.-t*6.)), hh=e*(.35+.75*n1(q.x*8.+s))*smoothstep(-.02,.3,front-x)*(.35+.65*smoothstep(0.,.9,x/max(.01,front))); float v=(hh-y)*2.2*step(x,front)*step(t*.9-.2,d); c=tone(v,c0,c1);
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
    float n=ns(q*5.+s*3.+vec2(0.,-t*3.))*.6+ns(q*11.-t*2.)*.4, v=hot+(n-.5)*.75; float heat=v*.9+.95-t*2.5; if(v>0.&&dz>(t-.55)*2.4){ vec3 sm=mix(c0*.34+vec3(.06,.05,.09),c0*.6+.1,step(.45,v)); c=vec4(heat>1.05?vec3(1.):heat>.72?mix(c1,vec3(1.),.6):heat>.38?c1:heat>.05?c0:sm,1.); }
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
    c=vec4(mix(c1,vec3(1.),.35),1.)*v*o1; if(v<.5&&R<.95){ float gl=(.1+.12*R*R)*o1; c=vec4(c1*gl,gl*.25); }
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
export interface Vfx { k: Kind; x: number; y: number; w: number; h: number; t: number; c0: number[]; c1: number[]; a?: number; r?: number; seed?: number; px?: number; add?: boolean }
export class VfxPass {
  private pr: ({ p: WebGLProgram; u: Record<string, WebGLUniformLocation> } | null)[] = []; private vao!: WebGLVertexArrayObject; private g: WebGL2RenderingContext; private gl: Gl;
  constructor(gl: Gl) { this.gl = gl; this.g = gl.g; this.init(); gl.cv.addEventListener('webglcontextrestored', () => this.init()); }
  private init() {
    const g = this.g, sh = (t: number, s: string) => { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x) ?? 'vfx'); return x; };
    // A graphics chip that refuses one of these programs only loses that group of pictures.
    this.pr = [FS, FS2].map((f) => { try { const p = g.createProgram()!, u: Record<string, WebGLUniformLocation> = {}; g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(p, 0, 'q'); g.linkProgram(p); for (const n of ['v', 'b', 'rt', 't', 'k', 's', 'px', 'c0', 'c1', 'al']) u[n] = g.getUniformLocation(p, n)!; return { p, u }; } catch (e) { console.warn('large effects are off:', (e as Error).message); return null; } });
    this.vao = g.createVertexArray()!; g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 8, 0); g.bindVertexArray(null);
  }
  /** Draws at once, over everything drawn so far. w and h are half sizes; a negative one mirrors the picture. */
  draw(f: Vfx) {
    const P = this.pr[KIND[f.k] < 10 ? 0 : 1]; if (!P) return; const L = this.gl, g = this.g, { p, u } = P; L.flush(); const v = L.v; g.useProgram(p); g.bindVertexArray(this.vao); g.uniform4f(u.v, v[0], v[1], v[2], v[3]); g.uniform4f(u.b, f.x, f.y, f.w, f.h); g.uniform2f(u.rt, Math.cos(f.r ?? 0), Math.sin(f.r ?? 0)); g.uniform1f(u.t, Math.max(0, Math.min(1, f.t))); g.uniform1f(u.k, KIND[f.k]); g.uniform1f(u.s, f.seed ?? 0); g.uniform1f(u.px, f.px ?? 1.6); g.uniform3f(u.c0, f.c0[0], f.c0[1], f.c0[2]); g.uniform3f(u.c1, f.c1[0], f.c1[1], f.c1[2]); g.uniform1f(u.al, f.a ?? 1);
    g.blendFunc(g.ONE, f.add ? g.ONE : g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); L.draws++;
  }
}
