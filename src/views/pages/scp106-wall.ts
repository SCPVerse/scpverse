// SCP-106: the wall this page is painted on, and what eats it. A coarse field in page coordinates says
// how far each spot has rotted; one shader paints cream and green paint, rust and the black residue from it.
// The old man is a relief built from tapered limbs, so light falls on him the way it falls on the wall.

/** Value noise, shared with the place below (scp106-below.ts). */
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`

// ---------------------------------------------------------------- the figure
export const MAN_W = 330
export const MAN_H = 600
/** Metres: 1.1 wide, 2 high, feet at 0. x, y, radius, x, y, radius, depth, depth */
type Limb = [number, number, number, number, number, number, number, number]
const LIMBS: Limb[] = [
  // skull, brow, jaw, ears
  [0.03, 1.6, 0.098, 0.04, 1.535, 0.088, 0.1, 0.11],
  [0.04, 1.5, 0.062, 0.046, 1.448, 0.04, 0.12, 0.13],
  [-0.012, 1.578, 0.02, 0.09, 1.574, 0.02, 0.185, 0.185],
  [0.039, 1.565, 0.011, 0.043, 1.508, 0.019, 0.2, 0.215],
  [-0.022, 1.527, 0.022, 0.0, 1.512, 0.018, 0.165, 0.17],
  [0.1, 1.523, 0.022, 0.08, 1.508, 0.018, 0.165, 0.17],
  [-0.066, 1.56, 0.014, -0.062, 1.52, 0.012, 0.06, 0.06],
  [0.137, 1.555, 0.014, 0.132, 1.515, 0.012, 0.06, 0.06],
  // neck cords and collar bones: he carries his head low and forward
  [0.012, 1.44, 0.045, -0.01, 1.33, 0.06, 0.05, 0.02],
  [0.0, 1.43, 0.014, -0.03, 1.31, 0.014, 0.1, 0.075],
  [0.06, 1.43, 0.014, 0.03, 1.31, 0.014, 0.1, 0.075],
  [-0.03, 1.312, 0.016, -0.19, 1.335, 0.02, 0.09, 0.03],
  [0.03, 1.312, 0.016, 0.2, 1.36, 0.02, 0.09, 0.03],
  // trunk
  [-0.075, 1.24, 0.115, -0.05, 1.08, 0.1, -0.01, 0],
  [0.075, 1.25, 0.115, 0.05, 1.08, 0.1, -0.01, 0],
  [0, 1.05, 0.1, 0.005, 0.86, 0.088, 0, -0.005],
  [-0.045, 0.84, 0.088, 0.055, 0.84, 0.088, -0.03, -0.03],
  [-0.2, 1.31, 0.062, -0.1, 1.27, 0.07, 0, 0],
  [0.21, 1.335, 0.062, 0.1, 1.28, 0.07, 0, 0],
  // the arm that hangs, too long
  [-0.215, 1.3, 0.052, -0.29, 1.0, 0.036, 0, 0.01],
  [-0.29, 1.0, 0.038, -0.275, 0.7, 0.024, 0.01, 0.04],
  [-0.275, 0.69, 0.03, -0.27, 0.61, 0.036, 0.04, 0.05],
  [-0.3, 0.6, 0.012, -0.318, 0.47, 0.008, 0.06, 0.06],
  [-0.28, 0.585, 0.012, -0.288, 0.43, 0.008, 0.065, 0.06],
  [-0.26, 0.585, 0.012, -0.262, 0.425, 0.008, 0.065, 0.06],
  [-0.24, 0.6, 0.012, -0.236, 0.455, 0.008, 0.06, 0.06],
  [-0.245, 0.65, 0.013, -0.205, 0.55, 0.009, 0.06, 0.07],
  // the other one, held a little away from him
  [0.225, 1.33, 0.052, 0.325, 1.04, 0.036, 0, 0.02],
  [0.325, 1.04, 0.038, 0.35, 0.75, 0.024, 0.02, 0.08],
  [0.35, 0.74, 0.029, 0.358, 0.665, 0.037, 0.08, 0.1],
  [0.332, 0.65, 0.012, 0.315, 0.515, 0.008, 0.11, 0.12],
  [0.352, 0.635, 0.012, 0.348, 0.475, 0.008, 0.115, 0.12],
  [0.373, 0.638, 0.012, 0.384, 0.485, 0.008, 0.115, 0.12],
  [0.39, 0.655, 0.012, 0.416, 0.53, 0.008, 0.11, 0.115],
  [0.33, 0.7, 0.013, 0.283, 0.605, 0.009, 0.11, 0.12],
  // legs
  [-0.075, 0.86, 0.066, -0.115, 0.43, 0.044, -0.02, 0.03],
  [-0.115, 0.43, 0.046, -0.11, 0.08, 0.03, 0.03, 0],
  [-0.11, 0.05, 0.034, -0.15, 0.025, 0.028, 0.03, 0.06],
  [0.082, 0.86, 0.066, 0.105, 0.42, 0.044, -0.02, 0.01],
  [0.105, 0.42, 0.046, 0.125, 0.08, 0.03, 0.01, -0.01],
  [0.125, 0.05, 0.034, 0.17, 0.025, 0.028, 0.02, 0.05],
]
/** Hollows: x, y, radius x, radius y, depth */
const HOLLOWS = [
  [0.002, 1.55, 0.023, 0.018, 0.062], [0.079, 1.547, 0.023, 0.018, 0.062], [-0.018, 1.488, 0.018, 0.026, 0.03], [0.096, 1.486, 0.018, 0.026, 0.03],
  [0.044, 1.478, 0.034, 0.006, 0.026], [-0.09, 1.3, 0.05, 0.018, 0.025], [0.1, 1.31, 0.05, 0.018, 0.025], [0, 1.02, 0.06, 0.06, 0.03], [-0.02, 0.9, 0.012, 0.016, 0.02],
]
const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}
/** Smooth bumps, 0 to 1. */
const lump = (x: number, y: number) => {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const u = (x - i) ** 2 * (3 - 2 * (x - i))
  const v = (y - j) ** 2 * (3 - 2 * (y - j))
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
}
let man: Uint8Array | null = null
/** RGB: surface normal. A: signed distance to his outline, 0.5 on the edge, ±0.09 m. */
export function manRelief(): Uint8Array {
  if (man) return man
  const n = MAN_W * MAN_H
  const px = 1.1 / MAN_W
  const sum = new Float32Array(n)
  const dist = new Float32Array(n).fill(1)
  const K = 0.012
  for (const [x1, y1, r1, x2, y2, r2, z1, z2] of LIMBS) {
    const pad = 0.1
    const c = (v: number) => Math.round((v + 0.55) / px)
    const r = (v: number) => Math.round((2 - v) / px)
    const R = Math.max(r1, r2) + pad
    const dx = x2 - x1
    const dy = y2 - y1
    const len = dx * dx + dy * dy
    for (let j = Math.max(0, r(Math.max(y1, y2) + R)); j < Math.min(MAN_H, r(Math.min(y1, y2) - R)); j++)
      for (let i = Math.max(0, c(Math.min(x1, x2) - R)); i < Math.min(MAN_W, c(Math.max(x1, x2) + R)); i++) {
        const x = i * px - 0.55
        const y = 2 - j * px
        const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len))
        const d = Math.hypot(x - x1 - dx * t, y - y1 - dy * t)
        const rad = r1 + (r2 - r1) * t
        const k = j * MAN_W + i
        dist[k] = Math.min(dist[k], d - rad)
        if (d < rad) sum[k] += Math.exp((z1 + (z2 - z1) * t + Math.sqrt(rad * rad - d * d)) / K)
      }
  }
  const h = new Float32Array(n)
  for (let k = 0; k < n; k++) {
    if (!sum[k]) continue
    const x = (k % MAN_W) * px - 0.55
    const y = 2 - Math.floor(k / MAN_W) * px
    let v = Math.log(sum[k]) * K
    for (const [cx, cy, rx, ry, d] of HOLLOWS) v -= d * Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2)
    // ribs, and skin that has started to run
    if (Math.abs(x) < 0.17 && y > 0.98 && y < 1.27) v += 0.007 * Math.sin((y + Math.abs(x) * 0.42) * 165) * Math.min(1, (Math.abs(x) - 0.015) * 22) * Math.min(1, (0.17 - Math.abs(x)) * 14)
    v += 0.0085 * (lump(x * 34, y * 11) - 0.5) + 0.006 * (lump(x * 90, y * 60) - 0.5)
    h[k] = v + 0.02
  }
  // one light blur, so the relief reads as wet and not as wire
  for (let pass = 0; pass < 2; pass++)
    for (let k = MAN_W + 1; k < n - MAN_W - 1; k++) h[k] = (h[k] * 2 + h[k - 1] + h[k + 1] + h[k - MAN_W] + h[k + MAN_W]) / 6
  const out = new Uint8Array(n * 4)
  for (let k = 0; k < n; k++) {
    const gx = k % MAN_W && k % MAN_W < MAN_W - 1 ? (h[k + 1] - h[k - 1]) / (2 * px) : 0
    const gy = k > MAN_W && k < n - MAN_W ? (h[k - MAN_W] - h[k + MAN_W]) / (2 * px) : 0
    const l = Math.hypot(gx, gy, 1)
    out[k * 4] = 127.5 - (gx / l) * 127
    out[k * 4 + 1] = 127.5 - (gy / l) * 127
    out[k * 4 + 2] = (1 / l) * 255
    out[k * 4 + 3] = Math.max(0, Math.min(255, 127.5 - (dist[k] / 0.09) * 127.5))
  }
  return (man = out)
}

// ---------------------------------------------------------------- the field
export const CELL = 12
export interface Field {
  w: number
  h: number
  /** How far gone each spot is: 0 paint, 0.4 rust, 1 black. */
  v: Float32Array
  /** What is still working on it. */
  wet: Float32Array
}
export const newField = (pageW: number, pageH: number, old?: Field): Field => {
  const w = Math.ceil(pageW / CELL) + 1
  const h = Math.ceil(pageH / CELL) + 1
  const f: Field = { w, h, v: new Float32Array(w * h), wet: new Float32Array(w * h) }
  if (old)
    for (let y = 0; y < Math.min(h, old.h); y++)
      for (let x = 0; x < Math.min(w, old.w); x++) f.v[y * w + x] = old.v[y * old.w + x]
  return f
}
export function stamp(f: Field, x: number, y: number, r: number, power: number, now = 0.22): void {
  const cx = x / CELL
  const cy = y / CELL
  const R = r / CELL
  for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(f.h - 1, cy + R); j++)
    for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(f.w - 1, cx + R); i++) {
      const d = 1 - Math.hypot(i - cx, j - cy) / R
      if (d <= 0) continue
      const k = j * f.w + i
      f.wet[k] = Math.min(1, f.wet[k] + d * power)
      f.v[k] = Math.min(1.3, f.v[k] + d * power * now)
    }
}
export const at = (f: Field, x: number, y: number): number => f.v[Math.max(0, Math.min(f.h - 1, Math.round(y / CELL))) * f.w + Math.max(0, Math.min(f.w - 1, Math.round(x / CELL)))] ?? 0
/** One step of 1/20 s. Below `burn` (page y) the rot burns out by itself. Returns true while something moves. */
export function step(f: Field, burn: number): boolean {
  const { w, h, v, wet } = f
  let live = false
  const from = Math.floor(burn / CELL)
  for (let y = h - 1; y >= 0; y--)
    for (let x = 0; x < w; x++) {
      const k = y * w + x
      const up = y ? wet[k - w] : 0
      const side = Math.max(x ? wet[k - 1] : 0, x < w - 1 ? wet[k + 1] : 0)
      // it runs down faster than it spreads, along a few narrow lines
      const g = ((k * 7919) % 97) / 97
      const col = ((x * 7919) % 101) / 101
      const pull = Math.max(up * (col > 0.72 ? 0.97 : 0.4 + g * 0.42), side * (0.2 + g * 0.46))
      if (pull > wet[k] + 0.02) wet[k] += (pull - wet[k]) * 0.1
      if (wet[k] > 0.012) {
        v[k] = Math.min(1.3, v[k] + wet[k] * 0.03)
        wet[k] *= 0.968
        live = true
      } else wet[k] = 0
      if (y >= from && v[k] > 0 && wet[k] < 0.12) {
        v[k] = Math.max(0, v[k] - 0.012)
        live = true
      }
    }
  return live
}

// ---------------------------------------------------------------- the paint
const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`
const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes,uPage;uniform float uTop,uK,uDado,uFloor,uCell,uRise;uniform vec4 uMan,uText;uniform vec3 uHole;
uniform sampler2D uF,uM;uniform vec2 uFs;
${NOISE}
vec3 S(vec3 c){return pow(c,vec3(2.2));}
float rot(vec2 p,out float man,out vec3 mn){
  float c=texture(uF,(p/uCell+.5)/uFs).r*1.4;
  vec2 m=(p-uMan.xy)/uMan.zw;man=0.;mn=vec3(0,0,1);
  if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec4 t=texture(uM,m);man=t.a;mn=t.rgb*vec3(2,2,1)-vec3(1,1,0);}
  // around him the paint is already going
  c=max(c,smoothstep(.18,.60,man)*(.10+uRise*.92));
  return c;
}
float height(vec2 p,float c,out float e){
  float n=fbm(p*.017),f=fbm(p*.085+9.);
  e=c+(n-.5)*.62*smoothstep(0.,.25,c)+(f-.5)*.24*smoothstep(0.,.3,c);
  float paint=1.-smoothstep(.27,.31,e);
  return paint*2.2+f*(1.-paint)*4.2*(1.-smoothstep(.75,1.05,e)*.8)+n*1.2;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uK+vec2(0,uTop);
  float man,x2;vec3 mn,x3;
  float c=rot(p,man,mn);
  float file=step(uFloor,p.y);
  // old damage that was here before you, never under the words
  vec2 tb=max(uText.xy-p,p-uText.zw);float keep=smoothstep(4.,34.,max(tb.x,tb.y));
  c=max(c,(smoothstep(.70,.80,fbm(p*.0052+3.7))*.5+smoothstep(.76,.84,fbm(p*.021+31.))*.36)*(1.-file*.75)*keep);
  float e,e2,e3;
  float h=height(p,c,e);
  float hx=height(p+vec2(1.6,0),c,e2),hy=height(p+vec2(0,1.6),c,e3);
  vec3 N=normalize(vec3(h-hx,h-hy,1.5));
  vec3 L=normalize(vec3(-.42,-.62,.72));
  // paint: cream above, green gloss below, a black line between
  float brush=vn(vec2(p.x*.9,p.y*.035))*.6+vn(vec2(p.x*.25,p.y*.012))*.4;
  float grime=fbm(p*.0035);
  vec3 cream=S(vec3(.898,.868,.722)),mint=S(vec3(.655,.757,.624)),green=S(vec3(.184,.353,.271));
  float line=uDado+1.5*sin(p.x*.011)+.8*sin(p.x*.05);
  vec3 col=mix(mint,green,smoothstep(line-.8,line+.8,p.y));
  col=mix(col,S(vec3(.07,.09,.075)),smoothstep(line-9.,line-8.,p.y)*(1.-smoothstep(line-1.,line,p.y)));
  col=mix(col,cream,file);
  float skirt=smoothstep(uFloor-30.,uFloor-29.,p.y)*(1.-file);
  col=mix(col,S(vec3(.075,.085,.075)),skirt);
  col*=.9+brush*.16;col*=1.-smoothstep(.45,.8,grime)*.2*(1.-file*.6);
  float gloss=smoothstep(line,line+4.,p.y)*(1.-file)*(1.-skirt);
  col+=gloss*S(vec3(.25,.34,.29))*exp(-pow((p.x/uPage.x-.24-.05*sin(p.y*.01))*5.,2.))*.6;
  // rust, then the black
  float g=fbm(p*.055+4.),g2=fbm(p*.19+vec2(0.,p.x*.02));float run=vn(vec2(p.x*.13,p.y*.011));
  vec3 rust=mix(S(vec3(.58,.31,.13)),S(vec3(.27,.13,.065)),smoothstep(.26,.66,g+(e-.42)*1.1+(run-.5)*.35));
  rust=mix(rust,S(vec3(.72,.45,.2)),smoothstep(.56,.74,g2)*.5);
  vec3 blk=mix(S(vec3(.13,.085,.055)),S(vec3(.045,.036,.03)),smoothstep(.75,1.05,e));
  vec3 body=mix(rust,blk,smoothstep(.44,.72,e+(g-.5)*.34));
  body=mix(body,mix(rust,cream,.62),file);
  float bare=smoothstep(.27,.31,e);
  // rusty water runs down the paint below every wound
  float above=0.;for(int i=1;i<6;i++)above=max(above,texture(uF,((p-vec2(0.,float(i)*26.))/uCell+.5)/uFs).r*1.4*(1.-float(i)*.16));
  float tear=smoothstep(.50,.86,vn(vec2(p.x*.085,3.+p.y*.002))*.7+vn(vec2(p.x*.31,p.y*.006))*.42)*smoothstep(.2,.7,above)*(1.-file*.7);
  col=mix(col,col*S(vec3(.70,.46,.24)),tear*.8);
  // paint lifts and bleeds before it goes
  col=mix(col,col*mix(vec3(1),S(vec3(.86,.66,.38)),.75),smoothstep(.1,.29,e));
  col=mix(col,min(col*1.5+.05,1.),smoothstep(.235,.27,e)*(1.-bare)*.7);
  col=mix(col,body,bare);
  float inside=smoothstep(.49,.55,man)*clamp(uRise*1.7-.32,0.,1.);
  vec3 Nm=normalize(mn*vec3(1,-1,1)*vec3(1,1,1));
  N=normalize(mix(N,normalize(vec3(Nm.x,Nm.y,Nm.z)+vec3(N.xy*.35,0)),inside));
  col=mix(col,mix(S(vec3(.20,.125,.075)),S(vec3(.05,.04,.033)),smoothstep(.35,.7,g)),inside*.94);
  float d=max(0.,dot(N,L));
  col*=mix(.62+d*.52,.16+d*1.25,inside);
  float wet=max(smoothstep(.72,.98,e)*(1.-file),inside*.85);
  vec3 H=normalize(L+vec3(0,0,1));
  float sp=pow(max(0.,dot(N,H)),mix(34.,16.,inside));
  col+=wet*sp*mix(vec3(.24,.23,.2),vec3(.2,.19,.155),inside);
  // room light: from the upper left, tired
  col*=1.06-.42*pow(length((vec2(p.x/uPage.x,min(p.y/uFloor,1.))-vec2(.32,.2))*vec2(1.,.8)),2.)*(1.-file);
  // the way down
  if(uHole.z>0.){float r=length((p-uHole.xy)*vec2(1.,1.12))+(fbm(p*.012)-.5)*uHole.z*.9;
    float k=1.-smoothstep(uHole.z*.80,uHole.z,r);float rim=1.-smoothstep(uHole.z,uHole.z*1.45+30.,r);
    col=mix(col,S(vec3(.22,.11,.05))*(.4+g),rim*.9);col=mix(col,vec3(.0015,.0012,.001),k);}
  o=vec4(pow(col,vec3(1./2.2)),1.);
}`

export interface Wall {
  /** Redraws what is around the window. */
  draw(o: { field: Field; dado: number; floor: number; man: [number, number, number, number]; rise: number; hole: [number, number, number]; text: [number, number, number, number] }): void
  size(w: number, pageH: number): void
  end(): void
}
const M = 180
/** Null when the browser has no WebGL: the page then keeps its flat colours. */
export function makeWall(cv: HTMLCanvasElement): Wall | null {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    return s
  }
  const p = gl.createProgram()!
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VS))
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(p)
  gl.useProgram(p)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(p, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0)
  const U = (n: string) => gl.getUniformLocation(p, n)
  const u = Object.fromEntries(['uRes', 'uPage', 'uTop', 'uK', 'uDado', 'uFloor', 'uCell', 'uRise', 'uMan', 'uHole', 'uText', 'uF', 'uM', 'uFs'].map((n) => [n, U(n)]))
  const tex = (unit: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  }
  tex(0)
  tex(1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MAN_W, MAN_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, manRelief())
  gl.uniform1i(u.uF, 0)
  gl.uniform1i(u.uM, 1)
  gl.uniform1f(u.uCell, CELL)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  let w = 0
  let ph = 0
  let k = 1
  let bytes = new Uint8Array(0)
  return {
    size(W, pageH) {
      w = W
      ph = pageH
      k = Math.min(W < 700 ? 1.6 : 1.25, devicePixelRatio || 1)
      const H = Math.min(ph, innerHeight + M * 2)
      cv.width = Math.round(w * k)
      cv.height = Math.round(H * k)
      cv.style.height = `${H}px`
    },
    draw(o) {
      const H = cv.height / k
      const top = Math.round(Math.max(0, Math.min(ph - H, scrollY - M)))
      cv.style.transform = `translateY(${top}px)`
      cv.dataset.top = String(top)
      const f = o.field
      if (bytes.length !== f.v.length) bytes = new Uint8Array(f.v.length)
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.min(255, (f.v[i] / 1.4) * 255)
      gl.activeTexture(gl.TEXTURE0)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, f.w, f.h, 0, gl.RED, gl.UNSIGNED_BYTE, bytes)
      gl.viewport(0, 0, cv.width, cv.height)
      gl.uniform2f(u.uRes, cv.width, cv.height)
      gl.uniform2f(u.uPage, w, ph)
      gl.uniform2f(u.uFs, f.w, f.h)
      gl.uniform1f(u.uTop, top)
      gl.uniform1f(u.uK, k)
      gl.uniform1f(u.uDado, o.dado)
      gl.uniform1f(u.uFloor, o.floor)
      gl.uniform1f(u.uRise, o.rise)
      gl.uniform4f(u.uMan, ...o.man)
      gl.uniform3f(u.uHole, ...o.hole)
      gl.uniform4f(u.uText, ...o.text)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    end: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
