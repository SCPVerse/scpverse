// The film of SCP-017, painted by the graphics card: the room of the file (6 by 6 by 4 metres, lamps on every side, the acrylic
// box hung in the middle) as a camera fixed to the wall would see it. In the negative light comes out black, so the room is dark
// and the figure is the one clear thing. No face, no eyes. The file does not say what casts the shadow: a stepladder is our choice,
// because the only reason to go in is to change a lamp. It stands on the floor in the same space as the room: the same camera
// sees it, the lamps light it, and its shadow is traced from one of them, across the box and along the concrete.
import { brush, free } from '../../ui/gpu'
const FRAG = `precision highp float;
uniform vec2 uR; uniform float uSeed, uPos, uMode, uZoom; uniform vec2 uAim; uniform float uFine;
const float F=1.62; 
float r(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*1.7+p.y); }
float r3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
  return mix(mix(mix(r3(i),r3(i+vec3(1,0,0)),f.x),mix(r3(i+vec3(0,1,0)),r3(i+vec3(1,1,0)),f.x),f.y),mix(mix(r3(i+vec3(0,0,1)),r3(i+vec3(1,0,1)),f.x),mix(r3(i+vec3(0,1,1)),r3(i+1.),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+3.1; a*=.5; } return s; }
const vec3 C=vec3(.95,2.75,2.94); 
const vec3 B=vec3(-1.70,0.,.70); // where the ladder stands
const float H=1.98;
const vec3 LP=vec3(-3.,1.,1.55), LQ=vec3(-3.,3.,1.55); // the two lamps of the wall that it covers
mat3 cam(){ vec3 w=normalize(vec3(-.02,1.86,0.)-C),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w); return mat3(u,v,w); }
vec3 proj(vec3 p){ vec3 q=(p-C)*cam(); return vec3(q.xy/max(q.z,.01)*F,q.z); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
float cap(vec3 p,vec3 a,vec3 b,float w){ vec3 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-w; }
float sm(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float man(vec3 p){ // feet at 0, 0.8 m tall
  float d=length((p-vec3(0,.685,0))*vec3(1.,.9,1.))-.098;
  d=sm(d,cap(p,vec3(0,.53,0),vec3(0,.36,0),.078),.055);
  p.x=abs(p.x); d=sm(d,cap(p,vec3(.085,.53,0),vec3(.158,.29,.02),.031),.045); d=sm(d,cap(p,vec3(.046,.33,0),vec3(.064,.04,0),.043),.04); return d; }
// the stepladder: two frames that meet at the top, treads on the front one, a cap, and on the cap the new lamp
vec3 own(vec3 p){ p-=B; vec2 w=vec2(-.42,.907); return vec3(p.x*w.x+p.z*w.y,p.y,p.x*w.y-p.z*w.x); }
float lad(vec3 p,out float part){
  vec3 q=own(p); part=0.; float up=clamp(q.y/H,0.,1.), hw=mix(.29,.18,up), off=mix(.33,.055,up);
  float yb=max(-q.y,q.y-H); vec2 r=vec2(abs(q.x)-hw,q.z-off);
  float fr=max(max(abs(r.x)-.017,abs(r.y)-.040),yb);
  float re=max(max(abs(r.x)-.014,abs(q.z+off)-.024),yb);
  float d=min(fr,re)*.93;
  float k=clamp(floor(q.y/.30+.5),1.,6.), y=k*.30, o2=mix(.33,.055,y/H), h2=mix(.29,.18,y/H);
  float tr=max(max(abs(q.x)-h2,abs(q.y-y)-.013),abs(q.z-o2)-.062); if(tr<d){ d=tr; part=1.; }
  float k2=clamp(floor(q.y/.60),0.,2.)*.60+.45, o3=mix(.33,.055,k2/H), h3=mix(.29,.18,k2/H);
  float br=max(max(abs(q.x)-h3,abs(q.y-k2)-.020),abs(q.z+o3)-.009); if(br<d){ d=br; part=0.; }
  float o4=mix(.33,.055,1.02/H), st=cap(vec3(abs(q.x)-mix(.29,.18,1.02/H)-.022,q.y,q.z),vec3(0.,1.02,-o4),vec3(0.,1.02,o4),.008); if(st<d){ d=st; part=2.; }
  float cp=max(max(abs(q.x)-.235,abs(q.y-H-.012)-.018),abs(q.z)-.135); if(cp<d){ d=cp; part=1.; }
  vec3 b=q-vec3(.03,H+.03,.0); float bu=min(length(b-vec3(0.,.205,0.))-.078,cap(b,vec3(0.,.09,0.),vec3(0.,.15,0.),.043)); if(bu<d){ d=bu; part=3.; }
  float bs=max(length(b.xz)-.036,abs(b.y-.045)-.045); if(bs<d){ d=bs; part=2.; }
  return d; }
float hull(vec3 p){ vec3 q=own(p); float up=clamp(q.y/H,0.,1.); return max(max(abs(q.x)-mix(.31,.20,up),abs(q.z)-mix(.35,.10,up)),max(-q.y,q.y-H-.26)); }
/** How much of the lamp reaches x: 1 all of it, 0 none. The edge softens with the distance to what covers it. */
float lit(vec3 x,vec3 from,float hard){ vec3 d=from-x; float far=length(d),t=.03,s=1.,a; d/=far; for(int i=0;i<44;i++){ float k=lad(x+d*t,a); s=min(s,.5+hard*k/t); t+=clamp(k,.012,.35); if(s<.01||t>far) break; } return clamp(s,0.,1.); }
float body(vec3 p){ // density of the smoke
  // it has left the box: a trail of smoke from the top of it to the ladder, and smoke all over the ladder
  if(uMode>1.5){ float k=fbm(p*2.4+uSeed); vec3 a=vec3(-.12,2.36,.08),ab=vec3(B.x,H-.1,B.z)-a; float h=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.);
    float d=sm(hull(p)-.17,length(p-a-ab*h)-mix(.08,.22,h),.22); float e=d+(k-.47)*.62+(fbm(p*6.)-.47)*.34; return smoothstep(.10,-.20,e)*1.75+smoothstep(.42,.0,e)*.42; }
  vec3 q=p-vec3(0.,1.5,0.); float k=fbm(q*vec3(9.,6.5,9.)+vec3(0.,-uSeed,uSeed)); float low=smoothstep(.34,.0,q.y); float d=man(q)+(k-.47)*(.165+.10*low)+.012*low; float s=smoothstep(.036,-.06,d)*(17.-7.*low);
  s+=smoothstep(.19,-.02,man(q-vec3(.02,.10,0.)))*pow(k,3.5)*11.; return s; }
void main(){
  vec2 p=(gl_FragCoord.xy*2.-uR)/uR.y; p=p/uZoom+uAim;
  mat3 M=cam(); vec3 d=normalize(M*vec3(p,F));
  vec3 lo=vec3(-3,0,-3),hi=vec3(3,4,3); vec3 t3=max((lo-C)/d,(hi-C)/d); float t=min(t3.x,min(t3.y,t3.z)); vec3 h=C+d*t;
  vec2 uv; float side; if(t==t3.x){uv=h.zy;side=1.;} else if(t==t3.y){uv=h.xz;side=2.;} else {uv=h.xy;side=3.;}
  // concrete under too much light: the joints of the panels, the holes, the stains
  float L=.68+(fbm(vec3(uv*2.2,side*7.))-.47)*.34+(fbm(vec3(uv*13.,side))-.47)*.10;
  vec2 j=abs(fract(uv/vec2(1.5,1.)+.0)-.5)*vec2(1.5,1.); L-=.17*smoothstep(.022,.0,min(.75-j.x,.5-j.y)); 
  L-=.10*smoothstep(.035,.02,length(vec2(.75-j.x-.22,.5-j.y-.18)));
  vec3 e=min(h-lo,hi-h); float c1=min(max(e.x,e.y),min(max(e.y,e.z),max(e.x,e.z))); L-=.30*exp(-c1*3.2);
  // the lamps: four to each wall, the ceiling and the floor
  vec2 c=side==2.?vec2(1.55,1.45):vec2(1.55,1.); vec2 q=side==2.?abs(uv):vec2(abs(uv.x),abs(uv.y-2.)); float a=length(q-c);
  L+=.34*exp(-a*a*2.2); L=mix(L,.24,smoothstep(.31,.295,a)); L=mix(L,1.35,smoothstep(.245,.215,a));
  float glow=0.;
  for(int i=0;i<24;i++){ float f=float(i); float s=floor(f/4.),m=mod(f,4.); vec2 g=vec2(m<2.?-1.:1.,mod(m,2.)<.5?-1.:1.);
    vec3 P=s<1.?vec3(-3.,2.+g.y,g.x*1.55):s<2.?vec3(3.,2.+g.y,g.x*1.55):s<3.?vec3(g.x*1.55,0.,g.y*1.45):s<4.?vec3(g.x*1.55,4.,g.y*1.45):s<5.?vec3(g.x*1.55,2.+g.y,-3.):vec3(g.x*1.55,2.+g.y,3.);
    vec3 S=proj(P); if(S.z>.5){ float w=length(p-S.xy)*S.z; glow+=.30*exp(-w*w*2.6)+.10/(1.+w*w*9.); } }
  L+=glow*.75;
  // the ladder: met by the ray before the wall is, lit from every side, a little less on the side away from the lamp it covers
  float tl=99., part=0., Ll=0.;
  if(uMode>.5){ float tt=1.7,a; for(int i=0;i<90;i++){ float k=lad(C+d*tt,a); if(k<.0016*tt){ tl=tt; part=a; break; } tt+=k*.9; if(tt>t) break; }
    // on the wall and the floor: the shadow, and the dark that gathers under the feet
    vec3 o=h+normalize(C-h)*.004; L*=mix(.42,1.,lit(o,LP,11.))*mix(.50,1.,lit(o,LQ,11.));
    if(side==2.&&h.y<1.){ vec3 q=own(h); vec2 z=abs(vec2(abs(q.x)-.31,abs(q.z)-.33)); L*=1.-.42*exp(-dot(z,z)*130.); }
    if(tl<90.){ vec3 x=C+d*tl, q=own(x); vec2 e=vec2(.0015,0.); vec3 n=normalize(vec3(lad(x+e.xyy,a)-lad(x-e.xyy,a),lad(x+e.yxy,a)-lad(x-e.yxy,a),lad(x+e.yyx,a)-lad(x-e.yyx,a)));
      float key=max(dot(n,normalize(LP-x)),0.)*lit(x+n*.012,LP,11.), face=.62+.38*abs(n.y)-.16*abs(n.x);
      // wood, worn pale where hands and boots go; iron for the stays and the socket; glass for the lamp
      float grain=fbm(part==1.?vec3(q.x*3.,q.y*60.,q.z*42.):vec3(q.x*46.,q.y*2.6,q.z*46.)), wear=smoothstep(.52,.70,fbm(q*vec3(7.,5.,7.)+4.));
      Ll=part>2.5?.95+.5*pow(max(dot(reflect(d,n),normalize(LP-x)),0.),18.)-.55*pow(1.-abs(dot(d,n)),2.)*1.2:part>1.5?.20+.30*key:(.33+.30*key)*face*(.50+1.02*grain)+.16*wear*face;
      if(part==1.) Ll-=.07*step(.5,fract(q.z*46.))*step(.4,n.y); } }
  // four cables and the acrylic box
  float cage=1.,wire=1.; vec3 b0=vec3(-.25,1.5,-.25),b1=vec3(.25,2.5,.25);
  for(int i=0;i<4;i++){ float f=float(i); vec2 g=vec2(f<2.?-1.:1.,mod(f,2.)<.5?-1.:1.); vec2 g2=vec2(-g.y,g.x);
    vec3 lo1=vec3(g.x*.25,1.5,g.y*.25),hi1=vec3(g.x*.25,2.5,g.y*.25),lo2=vec3(g2.x*.25,1.5,g2.y*.25),hi2=vec3(g2.x*.25,2.5,g2.y*.25);
    vec2 a1=proj(lo1).xy,a2=proj(hi1).xy,a3=proj(lo2).xy,a4=proj(hi2).xy; cage=min(cage,min(seg(p,a1,a2),min(seg(p,a1,a3),seg(p,a2,a4)))); wire=min(wire,seg(p,a2,proj(vec3(g.x*.9,4.,g.y*.9)).xy)); }
  // the same shadow, crossing the two sides of the clear box that the camera sees
  if(uMode>.5&&uMode<1.5){ float a=0.; for(int i=0;i<2;i++){ float tb=i==0?(.25-C.z)/d.z:(.25-C.x)/d.x; vec3 x=C+d*tb; vec3 k=abs(x-vec3(0.,2.,0.))-vec3(.251,.5,.251); if(max(k.x,max(k.y,k.z))<.002) a=max(a,1.-lit(x,LP,30.)); } L=mix(L,.12,a*.72); }
  // the smoke
  float dens=0.; float near=uMode>1.5?1.:2.35, far=uMode>1.5?5.2:3.95; float st=(far-near)/56.;
  for(int i=0;i<56;i++){ float tt=near+st*(float(i)+r(gl_FragCoord.xy+uSeed)*.9); if(tt>tl) break; dens+=body(C+d*tt)*st; }
  float al=1.-exp(-dens*1.9);
  float px=2./uR.y/uZoom; if(tl>90.) { L=mix(L,.36,smoothstep(px*1.2+.0035,.0,wire)*.7); L=mix(L,.98,smoothstep(px+.004,.0015,cage)*.55); L=mix(L,.40,smoothstep(px+.012,.004,abs(cage-.010))*.28*(1.-al)); } else L=Ll;
  L=mix(L,.055+.10*fbm(vec3(p*7.,uSeed)),al);
  L-=dot(p,p)*.035;
  vec2 fc=floor(gl_FragCoord.xy/uFine); float g=(r(fc+uSeed*17.)-.5)+(r(floor(fc/1.7)+uSeed*5.)-.5)*.8;
  vec3 col;
  if(uPos>.5){ L=1.-exp(-max(L,0.)*1.95); L+=g*.045; col=mix(vec3(.10,.115,.14),vec3(.965,.985,1.),clamp(L*1.05,0.,1.)); }
  else { float N=1.-clamp(1.-exp(-max(L,0.)*1.9),0.,1.); N=clamp((N-.10)*1.32,0.,1.); N=pow(N,.95)+g*(.035+.05*N); col=mix(vec3(.028,.030,.042),vec3(.93,.955,.985),clamp(N,0.,1.)); }
  gl_FragColor=vec4(col,1.);
}`

export type Shot = 'still' | 'shade' | 'leap'
const MODE: Record<Shot, number> = { still: 0, shade: 1, leap: 2 }

/** Fills every canvas[data-shot] of the page, without stopping it (src/ui/gpu.ts). Gives back the undo; null without WebGL. data-pos: as the room really is. data-zoom: through the glass. */
export function develop(root: HTMLElement, done: (ok: boolean) => void): (() => void) | null {
  const c = document.createElement('canvas')
  const gl = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false })
  if (!gl) return null
  const undo = brush(gl, { frag: FRAG, fail: () => { free(gl); done(false) }, ready: (pr) => {
    const f = (n: string, v: number) => gl.uniform1f(gl.getUniformLocation(pr, n), v)
    const k = Math.min(window.devicePixelRatio || 1, 1.5)
    root.querySelectorAll<HTMLCanvasElement>('canvas[data-shot]').forEach((el, i) => {
      const w = Math.max(2, Math.round(el.clientWidth * k))
      const h = Math.max(2, Math.round(el.clientHeight * k))
      const fine = el.dataset.shot === 'still' ? 1 : 2
      c.width = w * fine
      c.height = h * fine
      gl.viewport(0, 0, c.width, c.height)
      gl.uniform2f(gl.getUniformLocation(pr, 'uR'), c.width, c.height)
      f('uFine', fine)
      f('uSeed', 1 + Number(el.dataset.seed ?? i) * 0.37)
      f('uPos', el.dataset.pos ? 1 : 0)
      f('uMode', MODE[el.dataset.shot as Shot])
      f('uZoom', Number(el.dataset.zoom ?? 1))
      gl.uniform2f(gl.getUniformLocation(pr, 'uAim'), Number(el.dataset.x ?? 0), Number(el.dataset.y ?? 0))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      el.width = w
      el.height = h
      el.getContext('2d')!.drawImage(c, 0, 0, w, h)
    })
    free(gl)
    done(true)
  } })
  return () => { undo(); free(gl) }
}
