// The film of SCP-017, painted by the graphics card: the room of the file (6 by 6 by 4 metres, lamps on every side, the acrylic
// box hung in the middle) as a camera fixed to the wall would see it. In the negative light comes out black, so the room is dark
// and the figure is the one clear thing. No face, no eyes. What puts itself before the light is a shape with no name.
const FRAG = `precision highp float;
uniform vec2 uR; uniform float uSeed, uPos, uMode, uZoom; uniform vec2 uAim;
const float F=1.62; 
float r(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*1.7+p.y); }
float r3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
  return mix(mix(mix(r3(i),r3(i+vec3(1,0,0)),f.x),mix(r3(i+vec3(0,1,0)),r3(i+vec3(1,1,0)),f.x),f.y),mix(mix(r3(i+vec3(0,0,1)),r3(i+vec3(1,0,1)),f.x),mix(r3(i+vec3(0,1,1)),r3(i+1.),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+3.1; a*=.5; } return s; }
const vec3 C=vec3(.95,2.75,2.94); 
mat3 cam(){ vec3 w=normalize(vec3(-.02,1.86,0.)-C),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w); return mat3(u,v,w); }
vec3 proj(vec3 p){ vec3 q=(p-C)*cam(); return vec3(q.xy/max(q.z,.01)*F,q.z); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
float cap(vec3 p,vec3 a,vec3 b,float w){ vec3 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-w; }
float sm(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float man(vec3 p){ // feet at 0, 0.8 m tall
  float d=length((p-vec3(0,.685,0))*vec3(1.,.9,1.))-.098;
  d=sm(d,cap(p,vec3(0,.53,0),vec3(0,.36,0),.078),.055);
  p.x=abs(p.x); d=sm(d,cap(p,vec3(.085,.53,0),vec3(.158,.29,.02),.031),.045); d=sm(d,cap(p,vec3(.046,.33,0),vec3(.064,.04,0),.043),.04); return d; }
float body(vec3 p){ // density of the smoke
  if(uMode>1.5&&uMode<2.5){ vec3 q=p-vec3(-.42,2.12,.35); q.xy=mat2(.88,.47,-.47,.88)*q.xy; float k=fbm(q*1.9+uSeed); float d=length(q*vec3(.70,1.05,.95))-.98; return smoothstep(.34,-.34,d+(k-.47)*1.7+(fbm(q*5.)-.47)*.35)*5.; }
  vec3 q=p-vec3(0.,1.5,0.); float k=fbm(q*vec3(9.,6.5,9.)+vec3(0.,-uSeed,uSeed)); float low=smoothstep(.34,.0,q.y); float d=man(q)+(k-.47)*(.165+.10*low)+.012*low; float s=smoothstep(.036,-.06,d)*(17.-7.*low);
  s+=smoothstep(.19,-.02,man(q-vec3(.02,.10,0.)))*pow(k,3.5)*11.; return s; }
float thing(vec3 p){ return length((p-vec3(-1.05,2.86,.62))*vec3(1.,1.5,1.1))-.36+(fbm(p*2.6+4.)-.47)*.42; }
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
  // its shadow on the way to the box, soft, wider as it goes
  float shade=0.;
  if(uMode>.5&&uMode<1.5){ vec2 A=proj(vec3(-1.05,2.86,.62)).xy,B=proj(vec3(.25,1.45,-.25)).xy; vec2 D=B-A; float k=dot(p-A,D)/dot(D,D); float w=mix(.17,.30,clamp(k,0.,1.4)); float o=abs(dot(p-A,normalize(vec2(-D.y,D.x))));
    shade=smoothstep(w,w*.45,o)*smoothstep(-.05,.12,k)*smoothstep(1.75,.9,k); L=mix(L,.27,shade*.8); }
  // four cables and the acrylic box
  float cage=1.,wire=1.; vec3 b0=vec3(-.25,1.5,-.25),b1=vec3(.25,2.5,.25);
  for(int i=0;i<4;i++){ float f=float(i); vec2 g=vec2(f<2.?-1.:1.,mod(f,2.)<.5?-1.:1.); vec2 g2=vec2(-g.y,g.x);
    vec3 lo1=vec3(g.x*.25,1.5,g.y*.25),hi1=vec3(g.x*.25,2.5,g.y*.25),lo2=vec3(g2.x*.25,1.5,g2.y*.25),hi2=vec3(g2.x*.25,2.5,g2.y*.25);
    vec2 a1=proj(lo1).xy,a2=proj(hi1).xy,a3=proj(lo2).xy,a4=proj(hi2).xy; cage=min(cage,min(seg(p,a1,a2),min(seg(p,a1,a3),seg(p,a2,a4)))); wire=min(wire,seg(p,a2,proj(vec3(g.x*.9,4.,g.y*.9)).xy)); }
  // the smoke
  float dens=0.; float near=uMode>1.5&&uMode<2.5?1.:2.35, far=uMode>1.5&&uMode<2.5?5.2:3.95; float st=(far-near)/56.; float hard=0.;
  for(int i=0;i<56;i++){ float tt=near+st*(float(i)+r(gl_FragCoord.xy+uSeed)*.9); vec3 x=C+d*tt; dens+=body(x)*st; }
  if(uMode>.5&&uMode<1.5){ float tt=1.2; for(int i=0;i<40;i++){ vec3 x=C+d*tt; float s=thing(x); if(s<.004){ hard=1.; break; } tt+=max(s*.6,.02); if(tt>4.) break; } }
  float al=1.-exp(-dens*1.9);
  float px=2./uR.y/uZoom; L=mix(L,.36,smoothstep(px*1.2+.0035,.0,wire)*.7); L=mix(L,.98,smoothstep(px+.004,.0015,cage)*.55); L=mix(L,.40,smoothstep(px+.012,.004,abs(cage-.010))*.28*(1.-al));
  L=mix(L,.055+.10*fbm(vec3(p*7.,uSeed)),al);
  L=mix(L,.20+.12*fbm(vec3(p*9.,2.)),hard);
  L-=dot(p,p)*.035;
  float g=(r(gl_FragCoord.xy+uSeed*17.)-.5)+(r(floor(gl_FragCoord.xy/1.7)+uSeed*5.)-.5)*.8;
  vec3 col;
  if(uPos>.5){ L=1.-exp(-max(L,0.)*1.95); L+=g*.045; col=mix(vec3(.10,.115,.14),vec3(.965,.985,1.),clamp(L*1.05,0.,1.)); }
  else { float N=1.-clamp(1.-exp(-max(L,0.)*1.9),0.,1.); N=clamp((N-.10)*1.32,0.,1.); N=pow(N,.95)+g*(.035+.05*N); col=mix(vec3(.028,.030,.042),vec3(.93,.955,.985),clamp(N,0.,1.)); }
  gl_FragColor=vec4(col,1.);
}`

export type Shot = 'still' | 'shade' | 'leap'
const MODE: Record<Shot, number> = { still: 0, shade: 1, leap: 2 }

/** Fills every canvas[data-shot] of the page. data-pos: as the room really is. data-zoom: through the glass. */
export function develop(root: HTMLElement): boolean {
  const c = document.createElement('canvas')
  const gl = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false })
  if (!gl) return false
  const pr = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return false }
    gl.attachShader(pr, s)
  }
  gl.linkProgram(pr)
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(pr, 'a'))
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0)
  const f = (n: string, v: number) => gl.uniform1f(gl.getUniformLocation(pr, n), v)
  const k = Math.min(window.devicePixelRatio || 1, 1.5)
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-shot]').forEach((el, i) => {
    const w = Math.max(2, Math.round(el.clientWidth * k))
    const h = Math.max(2, Math.round(el.clientHeight * k))
    c.width = w
    c.height = h
    gl.viewport(0, 0, w, h)
    gl.uniform2f(gl.getUniformLocation(pr, 'uR'), w, h)
    f('uSeed', 1 + Number(el.dataset.seed ?? i) * 0.37)
    f('uPos', el.dataset.pos ? 1 : 0)
    f('uMode', MODE[el.dataset.shot as Shot])
    f('uZoom', Number(el.dataset.zoom ?? 1))
    gl.uniform2f(gl.getUniformLocation(pr, 'uAim'), Number(el.dataset.x ?? 0), Number(el.dataset.y ?? 0))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    el.width = w
    el.height = h
    el.getContext('2d')!.drawImage(c, 0, 0)
  })
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return true
}
