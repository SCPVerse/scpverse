// SCP-3008, rebuilt: how the shop is painted. One shader does everything (rows of ceiling lights that can go
// off one by one, a lantern, a few warm lamps, haze), so there is not a single real light in the scene.
// Colours are mixed by hand, in screen space: persimmon, bottle green, birch and cream.
import * as THREE from 'three'

export const ROW = 7 // metres between rows of ceiling lights; the dark comes one row at a time
export const CEIL = 6.2
export const PTS = 6 // warm lamps the shader can hold at once
export type RGB = [number, number, number]
export const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB
export const P = {
  birch: hex('#d9a86c'), oak: hex('#b67c46'), walnut: hex('#6d4530'), cream: hex('#f3e6cf'), white: hex('#fbf4e8'), persimmon: hex('#e2542c'), coral: hex('#ee8160'),
  bottle: hex('#17473f'), sage: hex('#8ba37f'), teal: hex('#2f7f78'), plum: hex('#6c3a55'), mustard: hex('#c98a34'), ink: hex('#2b2a33'), card: hex('#c39664'), steel: hex('#8f9a98'), leaf: hex('#557c48'), rose: hex('#d8a08e'),
}
export const BOOKS = [P.persimmon, P.teal, P.cream, P.plum, P.mustard, P.sage, P.bottle, P.coral]

/** Light of the whole place. Shared by every material: change it once per frame. */
export const U = {
  uC: { value: new THREE.Vector2() }, // the middle of the lit area
  uLit: { value: 999 }, // how far from it the ceiling lights are on
  uNight: { value: 0 }, // 0 day haze, 1 night haze
  uCam: { value: new THREE.Vector3() },
  uLamp: { value: new THREE.Vector3() },
  uDir: { value: new THREE.Vector3(0, 0, -1) },
  uOn: { value: 0 }, // the lantern in your hand
  uPts: { value: Array.from({ length: PTS }, () => new THREE.Vector4(0, -99, 0, 1)) },
  uPtc: { value: Array.from({ length: PTS }, () => new THREE.Vector3()) },
  uT: { value: 0 },
  uGone: { value: 0 }, // everything turns to the light of the way out
}

const COMMON = /* glsl */ `
uniform vec2 uC; uniform float uLit; uniform float uNight; uniform vec3 uCam; uniform vec3 uLamp; uniform vec3 uDir; uniform float uOn;
uniform vec4 uPts[${PTS}]; uniform vec3 uPtc[${PTS}]; uniform float uT; uniform float uGone;
const float ROW=${ROW.toFixed(1)}; const float CEIL=${CEIL.toFixed(1)};
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
float lit(vec2 p){ vec2 q=floor(p/ROW)*ROW+ROW*.5-uC; return smoothstep(uLit+.6,uLit-.6,max(abs(q.x),abs(q.y))); }
vec3 haze(vec3 V){ // V: from the eye outwards
  vec3 day=mix(vec3(.957,.80,.655),vec3(.985,.89,.77),smoothstep(-.12,.3,V.y));
  vec3 night=mix(vec3(.030,.098,.108),vec3(.050,.150,.158),smoothstep(-.25,.12,V.y));
  return mix(day,night,uNight); }
vec3 light(vec3 W, vec3 N, float on){
  // from above, warm; from the floor, a blush. The two side faces never have the same value.
  vec3 day=mix(vec3(.66,.50,.47),vec3(1.10,1.05,.96),N.y*.5+.5)+vec3(.13,.09,.05)*dot(N,normalize(vec3(.55,.0,.83)))*.9;
  vec3 night=mix(vec3(.050,.085,.105),vec3(.120,.215,.235),N.y*.5+.5)+vec3(.02,.05,.055)*N.x;
  vec3 c=mix(night,day,on);
  float dark=1.-on*.9;
  vec3 L=uLamp-W; float d=length(L); L/=d;
  float cone=smoothstep(.70,.95,dot(-L,uDir));
  float k=uOn*(cone*1.5/(1.+.032*d*d)*smoothstep(.0,3.,d+.9)+.34/(1.+.8*d*d))*(.30+.70*max(0.,dot(N,L)));
  c+=vec3(1.10,.80,.50)*k*dark;
  for(int i=0;i<${PTS};i++){ vec3 Q=uPts[i].xyz-W; float e=length(Q); float a=max(0.,1.-e/uPts[i].w); c+=uPtc[i]*a*a*(.35+.65*max(0.,dot(N,Q/max(e,.001))))*dark; }
  float top=max(c.r,max(c.g,c.b)); return on>.5?c:c/(1.+max(0.,top-.85)*.75); }
vec3 finish(vec3 c, vec3 W, float thin){
  vec3 V=W-uCam; float d=length(V); V/=max(d,.001);
  float day=1.-exp(-pow(d/60.,1.7)); float ngt=1.-exp(-pow(d/27.,1.5));
  float f=mix(day,ngt,uNight)*thin;
  c=mix(c,haze(V),f);
  // the beam of the lantern shows in the dusty air
  float b=smoothstep(.80,.995,dot(V,uDir))*uOn*uNight; c+=vec3(.15,.092,.042)*b*min(1.,d/9.);
  c=mix(c,vec3(1.,.985,.94),uGone);
  float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.06);
  return c+(hash(gl_FragCoord.xy+fract(uT))-.5)*.018; }
`
const VERT = /* glsl */ `
attribute vec3 aC; attribute float aK; varying vec3 vC; varying vec3 vW; varying vec3 vN; varying float vK;
uniform vec3 uTint; uniform float uAo;
#ifdef SIGN
attribute vec4 aUv; varying vec2 vUv;
#endif
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal; vec3 tint=uTint;
#ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
  tint=instanceColor;
#endif
#ifdef SIGN
  vUv=vec2(aUv.x+uv.x*aUv.z,aUv.y+uv.y*aUv.w);
#endif
  vec4 w=modelMatrix*p; vW=w.xyz; vN=mat3(modelMatrix)*n; vK=aK;
  vC=aC*(aK>.5&&aK<1.5?tint:vec3(1.))*mix(1.,mix(.66,1.,smoothstep(0.,.8,position.y)),uAo);
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const FRAG = /* glsl */ `
varying vec3 vC; varying vec3 vW; varying vec3 vN; varying float vK; uniform float uAlpha; uniform float uRim;
#ifdef SIGN
varying vec2 vUv; uniform sampler2D uMap;
#endif
${COMMON}
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing)N=-N;
  float on=lit(vW.xz); vec3 c=vC;
#ifdef SIGN
  c=texture2D(uMap,vUv).rgb;
#endif
  vec3 o=c*light(vW,N,on);
  float thin=1.;
  if(vK>1.5&&vK<2.5) o=mix(o,c*1.14,on); // shop lamps go with the row they hang under
  if(vK>2.5&&vK<3.5){ o=c*(1.04+.08*N.y); thin=.55; } // somebody is keeping these on
  if(vK>3.5){ o=c; thin=.16; } // seen from very far
  vec3 V=normalize(uCam-vW); o+=vec3(.16,.30,.31)*uRim*uNight*pow(1.-max(0.,dot(N,V)),2.5);
  gl_FragColor=vec4(finish(o,vW,thin),uAlpha);
}`

const all: { dispose(): void }[] = []
export const keep = <A extends { dispose(): void }>(o: A): A => (all.push(o), o)
export const sweepUp = () => void all.splice(0).forEach((o) => o.dispose())

export function paint(tint: RGB = [1, 1, 1], o: { ao?: number; alpha?: number; rim?: number; two?: boolean } = {}) {
  return keep(new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side: o.two ? THREE.DoubleSide : THREE.FrontSide, transparent: o.alpha !== undefined, depthWrite: o.alpha === undefined,
    uniforms: { ...U, uTint: { value: new THREE.Vector3(...tint) }, uAo: { value: o.ao ?? 1 }, uAlpha: { value: o.alpha ?? 1 }, uRim: { value: o.rim ?? 0 } },
  }))
}
export function signPaint(map: THREE.Texture) {
  const m = paint([1, 1, 1], { ao: 0 })
  m.defines = { SIGN: 1 }
  m.uniforms.uMap = { value: map }
  return m
}

/** Floor and ceiling, drawn from formulas: walkways between the departments, and the tubes seen again in the polish. */
export function ground() {
  const v = `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`
  const tubes = `
float tubes(vec2 p, float blur){ // one long lamp over each walkway and one over each department, row by row
  float x=abs(mod(p.x+3.5,7.)-3.5); float z=abs(mod(p.y,ROW)-ROW*.5);
  return smoothstep(.17+blur,.17-blur*.5,x)*smoothstep(2.65+blur*2.,2.65-blur,z); }`
  const floor = keep(new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: v, fragmentShader: `varying vec3 vW; ${COMMON} ${tubes}
void main(){
  vec2 p=vW.xz; vec2 g=abs(mod(p+7.,14.)-7.); float aa=length(fwidth(p))*.7+.002;
  float way=1.-smoothstep(2.-aa,2.+aa,min(g.x,g.y));
  vec2 id=floor(p/14.); float h=hash(id+3.);
  // planks, carpet or tiles, one floor to each department
  vec2 pl=vec2(p.x/.32,p.y/2.6+hash(vec2(floor(p.x/.32),1.))*7.); vec2 pf=fract(pl);
  float seam=1.-smoothstep(0.,.03+aa*2.,min(pf.x,1.-pf.x))*smoothstep(0.,.006+aa*.5,min(pf.y,1.-pf.y));
  float far=1.-smoothstep(.02,.16,aa);
  vec3 wood=mix(vec3(.80,.58,.38),vec3(.70,.48,.30),hash(floor(pl)+id)*far)*(1.-.22*seam*far);
  vec2 tl=fract(p/.7); float grout=1.-smoothstep(0.,.02+aa*1.5,min(min(tl.x,1.-tl.x),min(tl.y,1.-tl.y)));
  vec3 tile=mix(vec3(.93,.87,.77),vec3(.80,.72,.62),grout*far*.8);
  vec3 rug=h<.55?vec3(.55,.64,.52):h<.75?vec3(.77,.50,.42):vec3(.33,.47,.45);
  vec3 room=h<.34?wood:h<.5?tile:h<.9?rug*(1.+.05*(hash(floor(p*22.))-.5)*far):wood*.8;
  vec3 lane=vec3(.87,.79,.70); float edge=smoothstep(.10+aa,.10,abs(min(g.x,g.y)-1.86));
  lane=mix(lane,vec3(.86,.35,.20),edge*.9);
  vec3 c=mix(room,lane,way);
  float on=lit(p); vec3 V=normalize(vW-uCam);
  vec3 o=c*light(vW,vec3(0.,1.,0.),on)*.98;
  // the ceiling again, upside down, in the polish
  vec3 R=vec3(V.x,-V.y,V.z); float t=CEIL/max(R.y,.02); vec2 q=p+R.xz*t; float fr=pow(1.-max(0.,-V.y),3.)*(way*.85+.22)+.05*way;
  float bl=min(1.9,.22+t*.02); o+=vec3(.86,.80,.68)*tubes(q,bl)*fr*lit(q)*(t<120.?1.:0.);
  for(int i=0;i<${PTS};i++){ vec3 Q=uPts[i].xyz-vW; float e=length(Q); vec3 D=Q/e; o+=uPtc[i]*pow(max(0.,dot(R,D)),26.)*.55*(way*.8+.2)*max(0.,1.-e/(uPts[i].w*2.2)); }
  gl_FragColor=vec4(finish(o,vW,1.),1.);
}` }))
  const roof = keep(new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...U }, vertexShader: v, fragmentShader: `varying vec3 vW; ${COMMON} ${tubes}
void main(){
  vec2 p=vW.xz; float aa=length(fwidth(p)); float on=lit(p); float far=1.-smoothstep(.1,1.4,aa);
  vec2 b=abs(mod(p+3.5,7.)-3.5); float beam=smoothstep(.22+aa,.22,b.y)*.8+smoothstep(.07+aa,.07,abs(mod(p.x+1.75,3.5)-1.75))*.5;
  vec3 c=mix(vec3(.60,.42,.35),vec3(.30,.25,.25),min(1.,beam)*far);
  vec3 o=c*light(vW,vec3(0.,-1.,0.),on)*1.15;
  float x=abs(mod(p.x+3.5,7.)-3.5); float z=abs(mod(p.y,ROW)-ROW*.5);
  float glow=exp(-x*1.5)*smoothstep(3.6,1.6,z); o+=vec3(.52,.36,.20)*glow*on;
  float s=tubes(p,min(.5,aa*.7)); o=mix(o,mix(vec3(.10,.15,.155),vec3(1.12,1.07,.96),on),s);
  gl_FragColor=vec4(finish(o,vW,1.-.35*s*on),1.);
}` }))
  const geo = keep(new THREE.PlaneGeometry(260, 260))
  const a = new THREE.Mesh(geo, floor)
  const b = new THREE.Mesh(geo, roof)
  a.rotation.x = b.rotation.x = -Math.PI / 2
  b.position.y = CEIL
  a.frustumCulled = b.frustumCulled = false
  return { floor: a, roof: b }
}

/** A round wall of haze, far away: between floor and ceiling there is always something. */
export function backdrop() {
  const g = keep(new THREE.CylinderGeometry(128, 128, 60, 48, 1, true))
  const n = g.attributes.position.count
  g.setAttribute('aC', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0.4), 3))
  g.setAttribute('aK', new THREE.Float32BufferAttribute(new Array(n).fill(0), 1))
  const m = new THREE.Mesh(g, paint([1, 1, 1], { ao: 0, two: true }))
  m.frustumCulled = false
  return m
}

/** Soft dark rectangles under the furniture: without them everything floats. */
export function shadePaint() {
  return keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U },
    vertexShader: `varying vec2 vQ; varying vec3 vW; void main(){ vQ=uv*2.-1.; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec2 vQ; varying vec3 vW; ${COMMON} void main(){ vec2 q=smoothstep(1.,.45,abs(vQ)); float d=length(vW-uCam); gl_FragColor=vec4(.10,.05,.07,q.x*q.y*.5*exp(-d*mix(.028,.07,uNight))*(1.-uGone)); }`,
  }))
}
/** Halos around lamps, always facing you. */
export function haloPaint() {
  return keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uH: { value: 900 } },
    vertexShader: `attribute vec4 aG; varying vec3 vG; uniform float uH; void main(){ vG=aG.rgb; vec4 e=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*e; gl_PointSize=min(uH*.9,aG.a*uH*projectionMatrix[1][1]*.5/max(.1,-e.z)); }`,
    fragmentShader: `varying vec3 vG; void main(){ float d=length(gl_PointCoord*2.-1.); float a=max(0.,1.-d); gl_FragColor=vec4(vG*(a*a*a*.9+a*.12*a),1.); }`,
  }))
}

// ------------------------------------------------------------------ building with boxes
/** kind of surface: 0 as painted · 1 takes the piece's own colour · 2 a shop lamp · 3 a lamp somebody lit · 4 seen from afar */
export class Bld {
  p: number[] = []
  n: number[] = []
  c: number[] = []
  k: number[] = []
  private m = new THREE.Matrix4()
  private v = new THREE.Vector3()
  private seed = 1
  private jit() {
    this.seed = (this.seed * 16807) % 2147483647
    return 0.95 + ((this.seed % 1000) / 1000) * 0.1
  }
  /** Turns whatever is added next. */
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    this.m.makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)
    return this
  }
  quad(a: number[][], c: RGB, k: number, sh = 1) {
    const [A, B, C2] = a.map((q) => new THREE.Vector3(...(q as RGB)).applyMatrix4(this.m))
    const n = B.clone().sub(A).cross(C2.clone().sub(A)).normalize()
    const idx = a.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]
    for (const i of idx) {
      this.v.set(...(a[i] as RGB)).applyMatrix4(this.m)
      this.p.push(this.v.x, this.v.y, this.v.z)
      this.n.push(n.x, n.y, n.z)
      this.c.push(c[0] * sh, c[1] * sh, c[2] * sh)
      this.k.push(k)
    }
  }
  /** x, z in the middle, y at the bottom. top: how much narrower the top is. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: RGB, k = 0, top = 1, topD = top) {
    const s = k > 1 ? 1 : this.jit()
    const a = w / 2
    const b = d / 2
    const q = [[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b], [x - a * top, y + h, z + b * topD], [x + a * top, y + h, z + b * topD], [x + a * top, y + h, z - b * topD], [x - a * top, y + h, z - b * topD]]
    for (const f of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], ...(y > 0.03 ? [[3, 2, 1, 0]] : [])]) this.quad(f.map((i) => q[i]), c, k, s)
    return this
  }
  /** A turned piece: rings of [radius, height]. */
  lathe(x: number, z: number, rings: [number, number][], c: RGB, k = 0, n = 8, sx = 1, sz = 1) {
    const s = k > 1 ? 1 : this.jit()
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
      const pt = (r: [number, number], a: number) => [x + Math.cos(a) * r[0] * sx, r[1], z + Math.sin(a) * r[0] * sz]
      const a0 = (i / n) * Math.PI * 2
      const a1 = ((i + 1) / n) * Math.PI * 2
      const [r, t] = [rings[j], rings[j + 1]]
      if (r[0] < 0.001) this.quad([pt(r, a0), pt(t, a0), pt(t, a1)], c, k, s)
      else if (t[0] < 0.001) this.quad([pt(r, a1), pt(r, a0), pt(t, a0)], c, k, s)
      else this.quad([pt(r, a1), pt(r, a0), pt(t, a0), pt(t, a1)], c, k, s)
    }
    return this
  }
  geo() {
    const g = keep(new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3))
    g.setAttribute('aC', new THREE.Float32BufferAttribute(this.c, 3))
    g.setAttribute('aK', new THREE.Float32BufferAttribute(this.k, 1))
    return g
  }
}
const W1: RGB = [1, 1, 1]

/** w, d, h: the room it takes. grip: how much it resists a push; without it, nobody can carry it. solid: false lets you walk over. */
export interface Model { w: number; d: number; h: number; grip?: number; solid?: false; make(b: Bld): void }
const books = (b: Bld, y: number, w: number, d: number, seed: number, full: number) => {
  let x = -w / 2 + 0.05
  let i = seed
  while (x < w / 2 - 0.12) {
    i = (i * 7 + 3) % 97
    const bw = 0.05 + (i % 5) * 0.022
    const bh = 0.22 + (i % 4) * 0.028
    if (i % 10 < full * 10) b.box(x + bw / 2, y, 0.01, bw, bh, d * 0.7, BOOKS[i % BOOKS.length])
    x += bw + 0.012
  }
}
const cot = (b: Bld) => {
  for (const x of [-0.38, 0.38]) for (const z of [-0.7, 0.7]) b.box(x, 0, z, 0.05, z < 0 ? 0.62 : 0.5, 0.05, P.oak)
  b.box(0, 0.14, 0, 0.78, 0.1, 1.42, P.birch).box(0, 0.24, -0.7, 0.72, 0.34, 0.035, P.birch).box(0, 0.24, 0.7, 0.72, 0.2, 0.035, P.birch)
  b.box(0, 0.24, 0, 0.74, 0.12, 1.36, P.white, 0, 0.98).at(0, 0.35, -0.5, 0, -0.1).box(0, 0, 0, 0.48, 0.09, 0.26, P.cream, 0, 0.88).at()
}
export const MODELS = {
  // open at the back on purpose: at night you look between the books
  estante: { w: 1.24, d: 0.36, h: 2.12, grip: 1.25, make: (b) => {
    for (const s of [-0.6, 0.6]) b.box(s, 0, 0, 0.045, 2.1, 0.34, P.birch)
    for (const [i, y] of [0.06, 0.46, 0.86, 1.26, 1.66, 2.07].entries()) {
      b.box(0, y, 0, 1.17, 0.035, 0.33, P.birch)
      if (i < 5) books(b, y + 0.035, 1.14, 0.3, 5 + i * 11, [1, 0.8, 0.9, 0.42, 0.5][i])
    }
  } },
  estante2: { w: 1.24, d: 0.36, h: 2.12, grip: 1.25, make: (b) => {
    for (const s of [-0.6, 0.6]) b.box(s, 0, 0, 0.045, 2.1, 0.34, P.walnut)
    for (const [i, y] of [0.06, 0.46, 0.86, 1.26, 1.66, 2.07].entries()) {
      b.box(0, y, 0, 1.17, 0.035, 0.33, P.walnut)
      if (i === 1 || i === 4) b.box(-0.28, y + 0.035, 0, 0.5, 0.28, 0.3, P.sage).box(0.28, y + 0.035, 0, 0.48, 0.28, 0.3, P.rose)
      else if (i < 5) books(b, y + 0.035, 1.14, 0.3, 23 + i * 13, 0.45)
    }
  } },
  torre: { w: 2.8, d: 1.1, h: 5.2, make: (b) => {
    for (const x of [-1.36, 1.36]) for (const z of [-0.5, 0.5]) b.box(x, 0, z, 0.09, 5.2, 0.09, P.bottle)
    for (const x of [-1.36, 1.36]) for (const y of [0.5, 1.9, 3.3]) b.box(x, y, 0, 0.05, 0.06, 1, P.bottle)
    let i = 3
    for (const y of [0.12, 1.42, 2.72, 4.02]) {
      for (const z of [-0.5, 0.5]) b.box(0, y, z, 2.7, 0.13, 0.07, P.persimmon)
      b.box(0, y + 0.13, 0, 2.66, 0.03, 1, P.oak)
      let x = -1.26
      while (x < 1.0) {
        i = (i * 13 + 7) % 101
        const w = 0.42 + (i % 4) * 0.14
        const h = 0.42 + (i % 5) * 0.12
        if (i % 7) {
          const c = [P.card, P.card, P.cream, P.card, P.sage, P.card, P.rose][i % 7]
          b.box(x + w / 2, y + 0.16, (i % 3) * 0.04, w - 0.03, h, 0.86, c)
          if (i % 2) b.box(x + w / 2, y + 0.16 + h * 0.3, 0.447, w * 0.44, h * 0.26, 0.012, i % 3 ? P.white : P.persimmon)
        }
        x += w
      }
    }
  } },
  sofa: { w: 2.1, d: 0.95, h: 0.84, grip: 1.1, make: (b) => {
    for (const x of [-0.92, 0.92]) for (const z of [-0.36, 0.36]) b.box(x, 0, z, 0.07, 0.13, 0.07, P.walnut)
    b.box(0, 0.12, 0, 2.06, 0.24, 0.9, W1, 1).box(0, 0.34, -0.33, 1.72, 0.5, 0.24, W1, 1, 0.98, 0.7)
    for (const x of [-0.94, 0.94]) b.box(x, 0.3, 0, 0.2, 0.32, 0.9, W1, 1, 0.9, 0.96)
    for (const x of [-0.42, 0.42]) b.box(x, 0.36, 0.08, 0.82, 0.14, 0.7, [0.88, 0.88, 0.88], 1, 0.95)
    b.at(-0.6, 0.5, -0.12, 0.2, -0.35).box(0, 0, 0, 0.44, 0.4, 0.13, P.cream, 0, 0.9).at(0.55, 0.5, -0.12, -0.25, -0.35).box(0, 0, 0, 0.44, 0.4, 0.13, P.mustard, 0, 0.9).at()
  } },
  poltrona: { w: 0.9, d: 0.88, h: 0.95, grip: 0.75, make: (b) => {
    for (const x of [-0.34, 0.34]) for (const z of [-0.3, 0.3]) b.box(x, 0, z, 0.06, 0.2, 0.06, P.oak)
    b.box(0, 0.2, 0.03, 0.72, 0.24, 0.74, W1, 1).at(0, 0.4, -0.3, 0, -0.16).box(0, 0, 0, 0.74, 0.56, 0.16, W1, 1, 0.88).at()
    for (const x of [-0.39, 0.39]) b.box(x, 0.2, 0, 0.12, 0.42, 0.76, W1, 1, 0.9)
  } },
  cama: { w: 1.6, d: 2.14, h: 0.95, make: (b) => {
    b.box(0, 0.1, 0, 1.58, 0.2, 2.1, P.birch).box(0, 0, -1.02, 1.6, 0.95, 0.07, P.birch).box(0, 0.28, 0.02, 1.5, 0.2, 2, P.white, 0, 0.98)
    b.box(0, 0.44, 0.34, 1.56, 0.1, 1.36, W1, 1, 0.97).box(0, 0.5, -0.32, 1.54, 0.07, 0.24, P.cream)
    for (const x of [-0.37, 0.37]) b.at(x, 0.48, -0.76, 0, -0.18).box(0, 0, 0, 0.64, 0.15, 0.4, P.white, 0, 0.84)
    b.at()
  } },
  roupeiro: { w: 1.24, d: 0.62, h: 2.2, grip: 1.6, make: (b) => {
    b.box(0, 0, 0, 1.2, 2.2, 0.56, W1, 1)
    for (const x of [-0.3, 0.3]) b.box(x, 0.12, 0.285, 0.55, 1.98, 0.03, [1.07, 1.07, 1.07], 1).box(x + (x < 0 ? 0.2 : -0.2), 1.02, 0.31, 0.03, 0.2, 0.03, P.walnut)
  } },
  comoda: { w: 1.06, d: 0.5, h: 0.9, grip: 1, make: (b) => {
    b.box(0, 0.08, 0, 1.02, 0.8, 0.46, W1, 1).box(0, 0.87, 0, 1.06, 0.035, 0.5, P.birch)
    for (const y of [0.13, 0.38, 0.63]) b.box(0, y, 0.235, 0.96, 0.22, 0.025, [1.09, 1.09, 1.09], 1).box(0, y + 0.1, 0.255, 0.16, 0.025, 0.02, P.walnut)
    for (const x of [-0.44, 0.44]) b.box(x, 0, 0, 0.06, 0.08, 0.4, P.walnut)
  } },
  mesa: { w: 1.6, d: 0.9, h: 0.76, grip: 0.7, make: (b) => {
    b.box(0, 0.71, 0, 1.6, 0.05, 0.9, P.birch)
    for (const x of [-0.7, 0.7]) for (const z of [-0.36, 0.36]) b.box(x, 0, z, 0.07, 0.71, 0.07, P.birch, 0, 1.2)
  } },
  cadeira: { w: 0.46, d: 0.48, h: 0.86, grip: 0.35, make: (b) => {
    for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) b.box(x, 0, z, 0.04, z < 0 ? 0.84 : 0.44, 0.04, P.oak)
    b.box(0, 0.43, 0, 0.44, 0.04, 0.44, W1, 1).box(0, 0.6, -0.19, 0.4, 0.22, 0.03, W1, 1)
  } },
  luminaria: { w: 0.5, d: 0.5, h: 1.7, grip: 0.3, make: (b) => {
    b.lathe(0, 0, [[0.18, 0], [0.18, 0.03], [0.02, 0.05], [0.02, 1.36]], P.ink, 0, 7)
    b.lathe(0, 0, [[0.27, 1.3], [0.17, 1.68], [0.0001, 1.68]], [1, 0.86, 0.62], 2, 9)
  } },
  // the one you came for
  lampiao: { w: 0.34, d: 0.34, h: 0.5, solid: false, make: (b) => {
    b.lathe(0, 0, [[0.09, 0], [0.1, 0.05], [0.03, 0.09], [0.03, 0.17]], P.persimmon, 0, 8)
    b.lathe(0, 0, [[0.1, 0.16], [0.15, 0.25]], [1, 0.93, 0.74], 3, 12).lathe(0, 0, [[0.15, 0.25], [0.13, 0.33]], [1, 0.84, 0.55], 3, 12).lathe(0, 0, [[0.13, 0.33], [0.07, 0.4], [0.0001, 0.41]], [0.95, 0.68, 0.38], 3, 12)
    b.lathe(0, 0, [[0.155, 0.24], [0.155, 0.26]], P.persimmon, 0, 12).box(0, 0.4, 0, 0.05, 0.05, 0.05, P.persimmon)
  } },
  pendente: { w: 0.7, d: 0.7, h: 4, solid: false, make: (b) => {
    b.box(0, 2.6, 0, 0.015, 3.6, 0.015, P.ink).lathe(0, 0, [[0.38, 2.2], [0.3, 2.42], [0.06, 2.6], [0.0001, 2.62]], W1, 1, 9).lathe(0, 0, [[0.0001, 2.14], [0.15, 2.2], [0.17, 2.3], [0.0001, 2.4]], [1, 0.93, 0.76], 2, 7)
  } },
  planta: { w: 0.6, d: 0.6, h: 1.5, grip: 0.4, make: (b) => {
    b.lathe(0, 0, [[0.17, 0], [0.24, 0.4], [0.2, 0.4], [0.0001, 0.36]], P.persimmon, 0, 7)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4
      const l = 0.6 + (i % 4) * 0.17
      b.at(0, 0.38, 0, a, 0.32 + (i % 3) * 0.26)
      b.quad([[0, 0, 0], [0.13, l * 0.6, 0.02], [0, l, 0]], i % 2 ? P.leaf : [0.25, 0.42, 0.27], 0)
      b.quad([[0, 0, 0], [0, l, 0], [-0.13, l * 0.6, 0.02]], i % 2 ? [0.4, 0.56, 0.34] : P.leaf, 0)
      b.quad([[0, l, 0], [0.13, l * 0.6, 0.02], [0, 0, 0]], P.leaf, 0, 0.8)
      b.quad([[-0.13, l * 0.6, 0.02], [0, l, 0], [0, 0, 0]], P.leaf, 0, 0.8)
    }
    b.at()
  } },
  tapete: { w: 2.6, d: 1.8, h: 0.02, solid: false, make: (b) => { b.box(0, 0.004, 0, 2.6, 0.014, 1.8, W1, 1).box(0, 0.012, 0, 2.3, 0.01, 1.5, [0.82, 0.82, 0.82], 1) } },
  cozinha: { w: 2.5, d: 0.66, h: 2.2, make: (b) => {
    b.box(0, 0.1, 0, 2.46, 0.78, 0.6, W1, 1).box(0, 0.88, 0, 2.5, 0.05, 0.66, P.oak).box(0, 0, 0, 2.4, 0.1, 0.5, P.ink)
    b.box(0, 0.93, -0.3, 2.46, 1.27, 0.04, P.cream).box(0, 1.55, -0.14, 2.46, 0.62, 0.32, W1, 1)
    for (let i = 0; i < 4; i++) b.box(-0.92 + i * 0.615, 0.14, 0.305, 0.58, 0.7, 0.02, [1.08, 1.08, 1.08], 1).box(-0.92 + i * 0.615, 1.58, 0.03, 0.58, 0.56, 0.02, [1.08, 1.08, 1.08], 1)
    b.lathe(0.7, 0.05, [[0.1, 0.93], [0.13, 1.1], [0.0001, 1.12]], P.persimmon, 0, 8).lathe(-0.6, 0.05, [[0.09, 0.93], [0.07, 1.16], [0.0001, 1.18]], P.teal, 0, 7)
  } },
  criado: { w: 0.5, d: 0.44, h: 0.52, grip: 0.4, make: (b) => { b.box(0, 0.1, 0, 0.46, 0.4, 0.4, P.birch).box(0, 0.5, 0, 0.5, 0.03, 0.44, P.birch).box(0, 0.22, 0.205, 0.4, 0.2, 0.02, P.cream).box(0, 0, 0, 0.36, 0.1, 0.3, P.walnut) } },
  caixas: { w: 0.9, d: 0.8, h: 1.2, grip: 0.5, make: (b) => {
    b.box(0, 0, 0, 0.8, 0.5, 0.66, P.card).at(0.03, 0.5, 0, 0.18).box(0, 0, 0, 0.64, 0.38, 0.54, P.card).at(-0.05, 0.88, 0.02, -0.2).box(0, 0, 0, 0.42, 0.3, 0.4, P.cream).at()
    b.box(0, 0.16, 0.336, 0.3, 0.14, 0.01, P.white)
  } },
  carrinho: { w: 0.8, d: 1.3, h: 1.05, grip: 0.45, make: (b) => {
    b.box(0, 0.2, 0, 0.76, 0.06, 1.24, P.persimmon)
    for (const x of [-0.3, 0.3]) for (const z of [-0.5, 0.5]) b.lathe(x, z, [[0.07, 0.02], [0.07, 0.18]], P.ink, 0, 6)
    for (const x of [-0.35, 0.35]) b.box(x, 0.24, -0.6, 0.04, 0.8, 0.04, P.steel)
    b.box(0, 1, -0.6, 0.74, 0.05, 0.05, P.ink)
  } },
  coluna: { w: 0.5, d: 0.5, h: CEIL, make: (b) => { b.box(0, 0, 0, 0.44, CEIL, 0.44, P.cream).box(0, 0, 0, 0.5, 1.1, 0.5, P.bottle) } },
  // a telephone on a pillar
  telefone: { w: 0.5, d: 0.5, h: CEIL, make: (b) => {
    b.box(0, 0, 0, 0.44, CEIL, 0.44, P.cream).box(0, 0, 0, 0.5, 1.1, 0.5, P.bottle).box(0, 1.24, 0.25, 0.3, 0.44, 0.08, P.persimmon).box(-0.075, 1.27, 0.31, 0.075, 0.38, 0.06, P.ink)
    for (let i = 0; i < 9; i++) b.box(0.03 + (i % 3) * 0.045, 1.33 + Math.floor(i / 3) * 0.055, 0.295, 0.03, 0.035, 0.012, P.cream)
    b.box(0, 1.86, 0.03, 0.62, 0.3, 0.5, P.persimmon)
  } },
  divisa: { w: 1, d: 0.12, h: 2.75, make: (b) => { b.box(0, 0, 0, 1, 2.75, 0.1, W1, 1).box(0, 0, 0, 1.0, 0.12, 0.13, P.cream).box(0, 2.7, 0, 1.0, 0.07, 0.13, P.cream) } },
  comida: { w: 3.2, d: 0.9, h: 1.3, make: (b) => {
    b.box(0, 0, 0, 3.2, 0.9, 0.8, P.bottle).box(0, 0.9, 0, 3.24, 0.05, 0.9, P.steel).box(0, 0.2, 0.41, 3.2, 0.06, 0.03, P.persimmon)
    for (const x of [-1.1, 0, 1.1]) b.box(x, 0.95, -0.05, 0.9, 0.05, 0.6, P.cream).lathe(x, -0.05, [[0.24, 1], [0.3, 1.03], [0.0001, 1.03]], P.white, 0, 10)
    for (let i = 0; i < 15; i++) b.lathe(-1.1 + (i % 3) * 1.1 + Math.cos(i * 1.3) * 0.13, -0.05 + Math.sin(i * 1.3) * 0.13, [[0.0001, 1.02], [0.055, 1.06], [0.0001, 1.12]], P.walnut, 0, 5)
    for (const x of [-1.1, 0, 1.1]) b.box(x, 2.2, 0, 0.02, 4, 0.02, P.ink).lathe(x, 0, [[0.2, 2], [0.05, 2.22], [0.0001, 2.22]], P.persimmon, 0, 8).lathe(x, 0, [[0.0001, 1.98], [0.13, 2.02], [0.0001, 2.06]], [1, 0.8, 0.5], 2, 7)
  } },
  caixa: { w: 0.9, d: 2.8, h: 1, make: (b) => {
    b.box(0, 0, 0, 0.8, 0.86, 2.7, P.bottle).box(0, 0.86, 0.3, 0.6, 0.05, 2, P.ink).box(0, 0.86, -1, 0.8, 0.3, 0.6, P.cream).box(0.36, 0.86, -1.2, 0.05, 1.7, 0.05, P.steel)
    b.box(0.36, 2.5, -1.2, 0.4, 0.4, 0.2, P.persimmon).box(-0.2, 1.16, -1, 0.3, 0.26, 0.05, P.ink)
  } },
  // the wall of a town: whatever they had, stacked and tied, with a hole at eye height
  muro: { w: 2.5, d: 0.6, h: 3.1, make: (b) => {
    const hole = (x: number, w: number, c: RGB, k = 0) => b.box(x, 0, 0, w, 1.42, 0.46, c, k).box(x, 1.84, 0, w, 0.5, 0.46, c, k)
    b.box(-0.94, 0, 0, 0.6, 2.36, 0.5, P.birch).box(0.94, 0, 0, 0.6, 2.2, 0.5, W1, 1)
    hole(0, 1.26, P.walnut)
    b.box(-0.47, 1.42, 0, 0.34, 0.42, 0.4, P.oak).box(0.47, 1.42, 0, 0.34, 0.42, 0.4, P.oak)
    for (let i = 0; i < 3; i++) b.box(0, 0.12 + i * 0.44, 0.24, 1.16, 0.38, 0.03, P.oak).box(0, 0.12 + i * 0.44, -0.24, 1.16, 0.38, 0.03, P.oak)
    b.at(0.1, 2.36, 0, 0.05, 0, 0.04).box(0, 0, 0, 2.2, 0.36, 0.42, W1, 1).at(-0.4, 2.7, 0.02, -0.08, 0, -0.05).box(0, 0, 0, 1.3, 0.34, 0.4, P.card).at(0.75, 2.68, 0, 0.1).box(0, 0, 0, 0.62, 0.44, 0.4, P.cream).at()
    for (const y of [0.9, 2.1]) b.box(0, y, 0.262, 2.46, 0.05, 0.02, P.persimmon).box(0, y, -0.262, 2.46, 0.05, 0.02, P.persimmon)
  } },
  muro2: { w: 2.5, d: 0.6, h: 3.1, make: (b) => {
    b.at(0, 0, 0, 0, 0, 0).box(-0.62, 0, 0, 1.2, 2.2, 0.5, W1, 1).box(-0.9, 0.1, 0.26, 0.5, 2, 0.03, [1.08, 1.08, 1.08], 1).box(-0.34, 0.1, 0.26, 0.5, 2, 0.03, [1.08, 1.08, 1.08], 1)
    b.box(0.62, 0, 0, 1.2, 0.9, 0.5, P.birch).box(0.62, 0.9, 0, 1.16, 0.5, 0.46, P.card).box(0.62, 1.4, 0, 1.2, 0.84, 0.44, P.teal)
    b.at(-0.3, 2.22, 0, 0, 0, 0.05).box(0, 0, 0, 1.7, 0.7, 0.16, P.white).box(0, 0.08, 0.09, 1.5, 0.5, 0.03, P.sage).at(0.8, 2.26, 0, 0.2).box(0, 0, 0, 0.7, 0.5, 0.4, P.card).at()
    b.box(0, 1.3, 0.275, 2.5, 0.05, 0.02, P.persimmon).box(0, 1.3, -0.275, 2.5, 0.05, 0.02, P.persimmon)
  } },
  barraca: { w: 2.4, d: 2.2, h: 1.9, make: (b) => {
    const q = (a: number[][], c: RGB, k = 0, s = 1) => { b.quad(a, c, k, s); b.quad([...a].reverse(), c, k, s * 0.8) }
    q([[-1.2, 0, 1.1], [-1.2, 0, -1.1], [0, 1.9, -1.1], [0, 1.9, 1.1]].reverse(), W1, 1)
    q([[1.2, 0, 1.1], [1.2, 0, -1.1], [0, 1.9, -1.1], [0, 1.9, 1.1]], [0.84, 0.84, 0.84], 1)
    q([[-1.2, 0, -1.1], [1.2, 0, -1.1], [0, 1.9, -1.1]], [0.7, 0.7, 0.7], 1)
    b.box(0, 0.02, -0.1, 1.5, 0.16, 1.9, P.white).box(0, 0.16, 0.2, 1.5, 0.06, 1.2, P.rose).box(0, 1.88, 0, 0.06, 0.06, 2.4, P.birch)
  } },
  // what is left of one of them: it folds, like everything else here
  dobrado: { w: 0.7, d: 0.5, h: 0.4, solid: false, make: (b) => {
    b.box(0, 0, 0, 0.66, 0.12, 0.46, P.bottle).box(0.02, 0.12, 0, 0.62, 0.13, 0.44, P.persimmon).box(0, 0.25, 0.02, 0.5, 0.05, 0.36, [0.93, 0.8, 0.7], 0, 0.9).box(0, 0, 0.0, 0.06, 0.31, 0.48, P.cream).box(0.18, 0.25, 0.225, 0.14, 0.05, 0.02, P.cream)
  } },
  prato: { w: 0.4, d: 0.4, h: 0.12, solid: false, make: (b) => {
    b.lathe(0, 0, [[0.1, 0], [0.2, 0.03], [0.0001, 0.03]], P.white, 0, 10)
    for (let i = 0; i < 5; i++) b.lathe(Math.cos(i * 1.26) * 0.08, Math.sin(i * 1.26) * 0.08, [[0.0001, 0.02], [0.045, 0.055], [0.0001, 0.1]], P.walnut, 0, 5)
  } },
  relogio: { w: 0.4, d: 0.2, h: 0.2, solid: false, make: (b) => { b.box(0, 0, 0, 0.42, 0.2, 0.16, P.persimmon, 0, 0.92) } },
  bilhete: { w: 0.4, d: 0.05, h: 0.5, solid: false, make: (b) => {
    b.box(0, 0, 0, 0.34, 0.44, 0.012, P.white)
    for (let i = 0; i < 6; i++) b.box(i % 2 ? -0.03 : 0, 0.07 + i * 0.055, 0.01, i % 2 ? 0.2 : 0.26, 0.012, 0.004, P.ink)
    b.box(0, 0.42, 0.01, 0.1, 0.05, 0.01, P.persimmon)
  } },
  caderno: { w: 0.3, d: 0.22, h: 0.04, solid: false, make: (b) => { b.box(0, 0, 0, 0.24, 0.035, 0.32, P.plum).box(0.01, 0.006, 0, 0.235, 0.024, 0.31, P.white).box(-0.06, 0.034, 0, 0.02, 0.006, 0.32, P.persimmon) } },
  // the frame of a way out; the two leaves move, so they are separate
  portal: { w: 4.2, d: 0.4, h: 3.4, make: (b) => {
    for (const x of [-1.95, 1.95]) b.box(x, 0, 0, 0.3, 3.3, 0.36, P.bottle)
    b.box(0, 2.95, 0, 4.2, 0.45, 0.4, P.bottle).box(0, 0, -0.16, 3.7, 2.96, 0.03, [1, 0.99, 0.95], 3)
  } },
  folha: { w: 1.8, d: 0.08, h: 2.9, solid: false, make: (b) => {
    for (const x of [-0.86, 0.86]) b.box(x, 0, 0, 0.09, 2.9, 0.07, P.persimmon)
    for (const y of [0, 1.0, 2.82]) b.box(0, y, 0, 1.76, y === 1 ? 0.07 : 0.1, 0.07, P.persimmon)
    b.box(0, 0.1, 0, 1.68, 2.74, 0.015, [0.86, 0.9, 0.84])
  } },
  // ---- the evening of the second day (?cap=1)
  banco: { w: 1.12, d: 0.4, h: 0.47, make: (b) => {
    b.box(0, 0.42, 0, 1.12, 0.05, 0.4, P.oak).box(0, 0.24, 0, 0.96, 0.05, 0.06, P.walnut)
    for (const x of [-0.46, 0.46]) b.box(x, 0, 0, 0.06, 0.42, 0.34, P.walnut)
  } },
  // a small bed, the blanket folded at the foot; and made
  caminha: { w: 0.82, d: 1.46, h: 0.62, make: (b) => { cot(b); b.box(0, 0.36, 0.42, 0.7, 0.1, 0.34, W1, 1).box(0, 0.46, 0.42, 0.68, 0.05, 0.3, [0.86, 0.86, 0.86], 1) } },
  caminha2: { w: 0.82, d: 1.46, h: 0.62, make: (b) => {
    cot(b)
    b.box(0, 0.35, 0.18, 0.76, 0.07, 0.98, W1, 1, 0.96).box(0, 0.415, -0.26, 0.74, 0.03, 0.14, P.cream)
    for (const [x, z, c] of [[-0.2, 0.05, P.teal], [0.18, 0.3, P.cream], [-0.12, 0.48, P.coral]] as const) b.at(x, 0.42, z, x * 2).box(0, 0, 0, 0.15, 0.008, 0.15, c)
    b.at()
  } },
  // the box of food: tied up, with a bit of cloth in the lid; and open
  mantimento: { w: 0.66, d: 0.46, h: 0.44, make: (b) => {
    b.box(0, 0, 0, 0.62, 0.34, 0.42, P.card).box(0, 0.35, 0, 0.66, 0.08, 0.46, [0.84, 0.66, 0.44])
    for (const s of [-1, 1]) b.box(0.13 * s, 0.24, s * 0.225, 0.17, 0.115, 0.018, P.persimmon).box(-0.14 * s, 0.1, s * 0.213, 0.2, 0.12, 0.008, P.cream)
    b.box(0, -0.001, 0, 0.018, 0.436, 0.468, P.cream).box(0, 0.43, 0, 0.665, 0.008, 0.018, P.cream).box(0, 0.435, 0, 0.07, 0.03, 0.05, P.cream)
  } },
  mantimento2: { w: 0.66, d: 0.46, h: 0.5, make: (b) => {
    b.box(0, 0.002, 0, 0.62, 0.02, 0.42, P.oak)
    for (const s of [-1, 1]) b.box(0, 0, s * 0.2, 0.62, 0.34, 0.02, P.card).box(s * 0.3, 0, 0, 0.02, 0.34, 0.42, P.card)
    b.at(0, 0.33, 0.21, 0, 0.9).box(0, 0, 0, 0.6, 0.2, 0.015, P.card).at(0, 0.33, -0.21, 0, -1.1).box(0, 0, 0, 0.6, 0.2, 0.015, P.card)
    // folded twice, flat as packaging: a sleeve, a forearm, a long hand
    b.at(-0.02, 0.17, 0.06, 0.08).box(0, 0, 0, 0.5, 0.07, 0.15, P.persimmon).box(0.24, 0.005, 0, 0.05, 0.078, 0.16, P.cream)
    b.at(0.02, 0.245, -0.03, -0.16).box(0, 0, 0, 0.46, 0.05, 0.1, [0.93, 0.8, 0.7])
    b.at(-0.14, 0.295, -0.02, 0.35).box(0, 0, 0, 0.17, 0.03, 0.13, [0.93, 0.8, 0.7])
    for (let i = 0; i < 4; i++) b.box(0.18, 0, -0.05 + i * 0.034, 0.2, 0.026, 0.024, [0.93, 0.8, 0.7])
    b.at()
  } },
  // what each one takes away in the morning: the cot with nothing on it, the blanket, the plates, a sheet of paper
  caminha0: { w: 0.82, d: 1.46, h: 0.62, make: (b) => cot(b) },
  coberta: { w: 0.5, d: 0.34, h: 0.2, solid: false, make: (b) => { b.box(0, 0, 0, 0.5, 0.1, 0.34, W1, 1).box(0, 0.1, 0, 0.47, 0.07, 0.31, [0.86, 0.86, 0.86], 1).box(0.12, 0.17, 0.04, 0.13, 0.008, 0.13, P.teal) } },
  pratos: { w: 0.4, d: 0.4, h: 0.16, solid: false, make: (b) => { for (let i = 0; i < 4; i++) b.at(0, i * 0.035, 0).lathe(0, 0, [[0.1, 0], [0.2, 0.03], [0.0001, 0.03]], P.white, 0, 10); b.at() } },
  pagina: { w: 0.3, d: 0.4, h: 0.02, solid: false, make: (b) => { b.box(0, 0, 0, 0.3, 0.006, 0.4, P.white); for (let i = 0; i < 6; i++) b.box(i % 2 ? -0.02 : 0, 0.007, -0.14 + i * 0.052, i % 2 ? 0.19 : 0.23, 0.002, 0.014, P.ink) } },
  prato0: { w: 0.4, d: 0.4, h: 0.05, solid: false, make: (b) => { b.lathe(0, 0, [[0.1, 0], [0.2, 0.03], [0.0001, 0.03]], P.white, 0, 10) } },
  // seen from everywhere at the end of the longest aisle to the east
  longe: { w: 6, d: 6, h: CEIL, solid: false, make: (b) => {
    for (let j = 0; j < 6; j++) {
      const w = 5 - j * 0.6
      b.box(0, j * 1.02, 0, w, 0.16, 0.5, P.walnut, 0).box(-w * 0.4, j * 1.02, 0, 0.16, 1.02, 0.3, P.walnut).box(w * 0.4, j * 1.02, 0, 0.16, 1.02, 0.3, P.walnut)
      b.box(((j * 37) % 7) / 7 * w * 0.6 - w * 0.3, j * 1.02 + 0.4, 0.3, 0.22, 0.22, 0.1, [1, 0.78, 0.42], 4)
    }
  } },
} satisfies Record<string, Model>
export type Kind = keyof typeof MODELS
export const model = (k: Kind): Model => MODELS[k]

/** Height of a sign for each metre of width. */
export const SIGN = 0.1425
/** Words on the signs, all in one picture. Returns where each one is. */
export function signs(lines: { id: string; t: string; bg?: RGB; fg?: RGB; arrow?: -1 | 0 | 1 }[]) {
  const cv = document.createElement('canvas')
  cv.width = 1024
  cv.height = 4096
  const g = cv.getContext('2d')!
  const H = SIGN * 1024 // at most 28 lines
  const css = (c: RGB) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`
  const at: Record<string, [number, number, number, number]> = {}
  const tex = keep(new THREE.CanvasTexture(cv))
  const draw = () => {
    lines.forEach((l, i) => {
      const y = i * H
      g.fillStyle = css(l.bg ?? P.persimmon)
      g.fillRect(0, y, 1024, H)
      g.fillStyle = css(l.fg ?? P.cream)
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      let px = H * 0.72
      g.font = `800 ${px}px Archivo, sans-serif`
      const room = l.arrow ? 790 : 960
      const w = g.measureText(l.t).width
      if (w > room) g.font = `800 ${(px *= room / w)}px Archivo, sans-serif`
      g.fillText(l.t, 512 + (l.arrow ? -l.arrow * 60 : 0), y + H * 0.54)
      if (l.arrow) {
        const x = 512 + l.arrow * 440
        const s = H * 0.3 * l.arrow
        const m = y + H / 2
        g.beginPath()
        g.moveTo(x + s, m)
        g.lineTo(x - s * 0.1, m - H * 0.3)
        g.lineTo(x - s * 0.1, m - H * 0.1)
        g.lineTo(x - s, m - H * 0.1)
        g.lineTo(x - s, m + H * 0.1)
        g.lineTo(x - s * 0.1, m + H * 0.1)
        g.lineTo(x - s * 0.1, m + H * 0.3)
        g.fill()
      }
      at[l.id] = [0, 1 - (y + H) / 4096, 1, H / 4096]
    })
    tex.needsUpdate = true
  }
  draw()
  void document.fonts?.load('800 60px Archivo').then(draw, () => {})
  tex.anisotropy = 4
  tex.generateMipmaps = true
  return { tex, at }
}
/** A flat arrow for the floor, pointing to -z. */
export function arrow(c: RGB) {
  const b = new Bld()
  const y = 0.012
  b.quad([[-0.16, y, 0.6], [0.16, y, 0.6], [0.16, y, 0], [-0.16, y, 0]], c, 0)
  b.quad([[-0.46, y, 0.02], [0.46, y, 0.02], [0, y, -0.6]], c, 0)
  return b.geo()
}
