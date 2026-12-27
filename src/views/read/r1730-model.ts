// The card model of Site-13, lit by one low sun: every box, chimney and tree is a shape in a list, and the graphics card follows
// the light to each of them. What falls on the table comes out as shadow only, so the page paints the table itself.
// at() says where a point of the model lands on the picture: the strings of the page are tied with it.
type V3 = [number, number, number]
/** Kind (0 box, 1 cylinder, 2 cone, 3 ball), centre, half sizes, paint (0 card, 1 windows, 2 snow, 3 fir, 4 black card, 5 green pin). */
type P = [number, V3, V3, number]
const box = (x: number, z: number, w: number, d: number, h: number, paint = 0, y = 0): P => [0, [x, y + h / 2, z], [w / 2, h / 2, d / 2], paint]
const tube = (x: number, z: number, r: number, h: number, paint = 0, y = 0): P => [1, [x, y + h / 2, z], [r, h / 2, r], paint]
const cone = (x: number, z: number, r: number, h: number): P => [2, [x, h / 2, z], [r, h / 2, r], 3]
const ball = (x: number, y: number, z: number, r: number, paint: number): P => [3, [x, y, z], [r, r, r], paint]
const person = (x: number, z: number, s = 1): P[] => [box(x - 0.05 * s, z, 0.07 * s, 0.09 * s, 0.24 * s), box(x + 0.05 * s, z + 0.03 * s, 0.07 * s, 0.09 * s, 0.24 * s), box(x, z, 0.2 * s, 0.11 * s, 0.25 * s, 0, 0.22 * s), box(x - 0.13 * s, z, 0.05 * s, 0.07 * s, 0.24 * s, 0, 0.21 * s), box(x + 0.13 * s, z, 0.05 * s, 0.07 * s, 0.24 * s, 0, 0.21 * s), ball(x, 0.56 * s, z, 0.075 * s, 0)]

const MAIN: P[] = [box(0, -1.3, 3.6, 1.9, 1.15, 1), box(-0.5, -1.5, 1.5, 1.3, 2.7, 1), box(0.75, -1.5, 0.7, 0.9, 1.75), box(0.5, -0.2, 1.3, 0.6, 0.1, 0, 0.55), box(0.0, 0.02, 0.07, 0.07, 0.55), box(1.0, 0.02, 0.07, 0.07, 0.55), box(0.5, -0.1, 1.5, 0.75, 0.07)]
const SITE: P[] = [
  [0, [0, -0.2, 1.15], [7.4, 0.2, 5.65], 2], ...MAIN,
  // the power station and its chimneys
  box(-4.6, -1.5, 2.9, 1.9, 1.25, 1), box(-4.6, -1.5, 2.2, 0.9, 1.75), tube(-5.6, -3.1, 0.25, 2.7), tube(-4.7, -3.1, 0.25, 2.7), tube(-3.8, -3.1, 0.25, 2.7), box(-4.7, -3.1, 2.9, 0.9, 0.5),
  // sheds, tanks, and the covered ways from one house to the next
  box(4.7, -2.5, 3.2, 1.2, 0.8, 1), box(4.7, -0.9, 3.2, 1.2, 0.8, 1), box(3.45, -1.7, 0.5, 1.2, 0.55), tube(5.1, 0.75, 0.55, 0.6), tube(6.35, 0.75, 0.45, 0.6),
  box(-2.5, -1.4, 1.5, 0.45, 0.4), box(2.4, -1.4, 1.5, 0.45, 0.4), box(0.6, -3.5, 4.6, 0.9, 0.7, 1), tube(5.6, -2.5, 0.035, 2.5), box(5.6, -2.5, 0.75, 0.03, 0.03, 0, 1.9), box(5.6, -2.5, 0.5, 0.03, 0.03, 0, 2.25),
  box(2.2, 1.15, 0.7, 0.6, 0.55, 1),
  cone(-6.6, 0.5, 0.36, 1.2), cone(-5.9, 0.95, 0.28, 0.9), cone(-6.75, 1.45, 0.3, 1), cone(-5.2, 0.4, 0.24, 0.75), cone(-6.9, -3.9, 0.36, 1.3), cone(6.7, -3.9, 0.36, 1.25), cone(6.0, -4.2, 0.28, 0.95), cone(-2.6, -4.1, 0.3, 1.05), cone(-2, -4.35, 0.24, 0.8), cone(3.7, -4.2, 0.26, 0.85),
  ...person(0.3, 0.75), ...person(0.75, 1.05),
]
const pins: P[] = Array.from({ length: 11 }, (_, i) => { const a = 0.35 + i * 0.27; return ball(1.32 * Math.cos(a), 0.45 + ((i * 7) % 5) * 0.34, 1.32 * Math.sin(a), 0.06, 5) })
const SHAPES = {
  site: SITE,
  /** The main office, taken out of its place. */
  block: MAIN,
  /** The machine as he put it together, and one figure in front. */
  machine: [tube(0, 0, 1.3, 2.1, 4), tube(0, 0, 0.8, 0.5, 4, 2.1), tube(0, 0, 0.3, 0.7, 4, 2.6), tube(-1.9, -0.9, 0.42, 1.2, 4), tube(1.95, -0.8, 0.42, 1.2, 4), box(-0.95, -0.9, 1.5, 0.16, 0.16, 4, 0.7), box(1, -0.9, 1.5, 0.16, 0.16, 4, 0.7), ...pins, ...person(0.75, 2.35, 2)] as P[],
}
export interface Eye { of: keyof typeof SHAPES; yaw: number; pitch: number; at: V3; /** Pixels in one unit. */ scale: number; ground: number }
const RAD = Math.PI / 180
const axes = (e: Eye) => {
  const [a, p] = [e.yaw * RAD, e.pitch * RAD]
  return { r: [Math.cos(a), 0, -Math.sin(a)] as V3, u: [-Math.sin(a) * Math.sin(p), Math.cos(p), -Math.cos(a) * Math.sin(p)] as V3, f: [-Math.sin(a) * Math.cos(p), -Math.sin(p), -Math.cos(a) * Math.cos(p)] as V3 }
}
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
/** Where a point of the model is, in pixels from the middle of the picture. */
export function at(e: Eye, p: V3): [number, number] {
  const { r, u } = axes(e)
  const q: V3 = [p[0] - e.at[0], p[1] - e.at[1], p[2] - e.at[2]]
  return [dot(q, r) * e.scale, -dot(q, u) * e.scale]
}

const MAX = 64
const FRAG = `precision highp float;
uniform vec4 uA[${MAX}],uB[${MAX}]; uniform int uN; uniform vec3 uR,uU,uF,uT; uniform vec2 uS; uniform float uK,uG,uFelt;
float h1(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(vec3(i,1.)),h1(vec3(i+vec2(1,0),1.)),f.x),mix(h1(vec3(i+vec2(0,1),1.)),h1(vec3(i+1.,1.)),f.x),f.y); }
float hit(vec3 o,vec3 d,float far,out vec3 n,out vec4 b){ float t=far; n=vec3(0,1,0); b=vec4(0);
  for(int i=0;i<${MAX};i++){ if(i>=uN) break; vec4 A=uA[i],B=uB[i]; vec3 q=o-A.yzw;
    vec3 iv=1./d,k=abs(iv)*B.xyz,m=iv*q; vec3 t1=-m-k,t2=-m+k; float a=max(max(t1.x,t1.y),t1.z),z=min(min(t2.x,t2.y),t2.z); if(a>z||z<.001||a>t) continue;
    if(A.x<.5){ if(a>.001){ t=a; n=-sign(d)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz); b=vec4(A.yzw,B.w); } }
    else if(A.x<1.5){ float qa=dot(d.xz,d.xz),qb=dot(q.xz,d.xz),qc=dot(q.xz,q.xz)-B.x*B.x,D=qb*qb-qa*qc; if(D<0.) continue; float s=(-qb-sqrt(D))/qa,y=q.y+s*d.y;
      if(s>.001&&s<t&&abs(y)<B.y){ t=s; n=vec3((q.xz+s*d.xz)/B.x,0.).xzy; b=vec4(A.yzw,B.w); } else { s=(sign(q.y)*B.y-q.y)/d.y; if(s>.001&&s<t&&length(q.xz+s*d.xz)<B.x){ t=s; n=vec3(0,sign(q.y),0); b=vec4(A.yzw,B.w); } } }
    else if(A.x<2.5){ float c=B.x/(2.*B.y); float e=B.y-q.y; c*=c; float qa=dot(d.xz,d.xz)-c*d.y*d.y,qb=dot(q.xz,d.xz)+c*e*d.y,qc=dot(q.xz,q.xz)-c*e*e,D=qb*qb-qa*qc; if(D<0.) continue; float r=sqrt(D),s=min((-qb-r)/qa,(-qb+r)/qa); if(s<.001||abs(q.y+s*d.y)>B.y) s=max((-qb-r)/qa,(-qb+r)/qa);
      if(s>.001&&s<t&&abs(q.y+s*d.y)<B.y){ t=s; vec3 w=q+s*d; n=normalize(vec3(w.x,sqrt(c)*length(w.xz),w.z)); b=vec4(A.yzw,B.w); } }
    else { float qb=dot(q,d),D=qb*qb-dot(q,q)+B.x*B.x; if(D<0.) continue; float s=-qb-sqrt(D); if(s>.001&&s<t){ t=s; n=(q+s*d)/B.x; b=vec4(A.yzw,B.w); } } }
  return t; }
vec3 paint(vec3 p,vec3 n,vec4 b){ vec3 c=vec3(.93,.91,.87);
  if(b.w>4.5) return vec3(.10,.95,.42); if(b.w>3.5) return vec3(.115,.105,.14)+.03*n2(p.xy*9.);
  if(b.w>2.5) return vec3(.50,.60,.50)*(.8+.4*n2(vec2(atan(p.x-b.x,p.z-b.z)*9.,p.y*16.)));
  if(b.w>1.5) return n.y>.5?vec3(.97,.98,1.)-.05*n2(p.xz*3.):vec3(.60,.56,.50)+.25*step(.05,abs(p.y+.2)-.10);
  if(b.w>.5&&n.y<.5){ float u=abs(n.x)>.5?p.z:p.x; vec2 g=abs(fract(vec2(u/.26,p.y/.34))-.5); if(g.x<.30&&g.y<.24&&p.y>.12) c*=.36; }
  return c; }
const vec3 SUN=vec3(1.08,.88,.57),SKY=vec3(.30,.38,.60);
void main(){ vec3 L=normalize(vec3(-.80,.62,.38)); vec3 sum=vec3(0); float al=0.,gl=0.,gk=0.; float seed=h1(vec3(gl_FragCoord.xy,3.));
  vec3 lx=normalize(cross(L,vec3(0,1,0))),ly=cross(lx,L);
  for(int s=0;s<SPP;s++){ float f=float(s); vec4 q=fract(vec4(.7548,.5698,.8192,.6710)*f+vec4(seed,h1(vec3(gl_FragCoord.yx,7.)),h1(vec3(gl_FragCoord.xy,11.)),h1(vec3(gl_FragCoord.yx,17.))));
    vec2 w=(gl_FragCoord.xy+fract(vec2(.7548,.5698)*f)-uS*.5)/uK; vec3 o=uT+uR*w.x+uU*w.y-uF*30.; vec3 n; vec4 b; float t=hit(o,uF,200.,n,b); float tg=(uG-o.y)/uF.y; bool g=t>=tg; vec3 a=vec3(1); if(g){ t=tg; n=vec3(0,1,0); }
    vec3 p=o+uF*t; if(!g) a=paint(p,n,b); if(!g&&b.w>4.5){ sum+=a*1.1; al+=1.; continue; } p+=n*.002;
    float an=6.2832*q.x,ra=.052*sqrt(q.y); vec3 ld=normalize(L+lx*cos(an)*ra+ly*sin(an)*ra); vec3 m; vec4 e; float nl=max(dot(n,L),0.); float sh=nl>0.?step(60.,hit(p,ld,60.,m,e)):0.;
    float z=sqrt(1.-q.w),r2=sqrt(q.w); an=6.2832*q.z; vec3 tx=normalize(abs(n.y)>.9?vec3(1,0,0):cross(n,vec3(0,1,0))),ty=cross(n,tx); vec3 hd=tx*cos(an)*r2+ty*sin(an)*r2+n*z; float ht=hit(p,hd,8.,m,e); vec3 sky=ht<8.?(e.w>3.5?vec3(.02):SKY*.42+SUN*.10*max(dot(m,L),0.)):hd.y<0.?mix(vec3(.45),vec3(.30,.18,.32),uFelt):SKY*(.75+.5*hd.y);
    vec3 li=SUN*nl*sh+sky;
    if(g){ float k=dot(li,vec3(.33))/dot(SUN*L.y+SKY*1.08,vec3(.33)); gl+=1.; gk+=k; } else { sum+=a*li; al+=1.; } }
  float ga=gl>0.?gl*clamp(1.-gk/gl-.035,0.,1.):0.; al+=ga; sum+=vec3(.10,.05,.17)*ga; sum/=float(SPP); al/=float(SPP); vec3 c=al>.001?sum/al:vec3(0); c=al>.001?mix(c,c*c*(3.-2.*c),.25):c; c=min(c,vec3(1.02,1.,.99)); c+=(seed-.5)*.010;
  gl_FragColor=vec4(clamp(c,0.,1.)*al,al); }`

/** Paints each view in turn, a strip at a time so that nothing stops, and calls done() for each. Gives back the undo; null without WebGL. */
export function light(todo: { el: HTMLCanvasElement; eye: Eye; done: () => void }[]): (() => void) | null {
  const c = document.createElement('canvas')
  const gl = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false })
  if (!gl) return null
  const pr = gl.createProgram()!
  const small = matchMedia('(max-width: 640px)').matches
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'], [gl.FRAGMENT_SHADER, FRAG.replaceAll('SPP', small ? '20' : '26')]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null }
    gl.attachShader(pr, s)
  }
  gl.linkProgram(pr)
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0)
  gl.enable(gl.SCISSOR_TEST)
  const u = (n: string) => gl.getUniformLocation(pr, n)
  let raf = 0
  const next = () => {
    const job = todo.shift()
    if (!job) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return }
    const { el, eye } = job
    const k = Math.min(window.devicePixelRatio || 1, 1.5)
    const [w, h] = [Math.max(2, Math.round(el.clientWidth * k)), Math.max(2, Math.round(el.clientHeight * k))]
    c.width = w
    c.height = h
    gl.viewport(0, 0, w, h)
    const ps = SHAPES[eye.of]
    gl.uniform4fv(u('uA'), new Float32Array(ps.flatMap(([kind, p]) => [kind, ...p])))
    gl.uniform4fv(u('uB'), new Float32Array(ps.flatMap(([, , s, col]) => [...s, col])))
    gl.uniform1i(u('uN'), ps.length)
    const v = axes(eye)
    gl.uniform3fv(u('uR'), v.r); gl.uniform3fv(u('uU'), v.u); gl.uniform3fv(u('uF'), v.f); gl.uniform3fv(u('uT'), eye.at)
    gl.uniform2f(u('uS'), w, h)
    gl.uniform1f(u('uK'), eye.scale * k)
    gl.uniform1f(u('uG'), eye.ground)
    gl.uniform1f(u('uFelt'), eye.of === 'block' ? 0 : 1)
    const strip = 96
    let y = 0
    const step = () => {
      gl.scissor(0, y, w, strip)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      y += strip
      if (y < h) { raf = requestAnimationFrame(step); return }
      el.width = w
      el.height = h
      el.getContext('2d')!.drawImage(c, 0, 0)
      job.done()
      raf = requestAnimationFrame(next)
    }
    step()
  }
  raf = requestAnimationFrame(next)
  return () => { cancelAnimationFrame(raf); todo.length = 0; gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
