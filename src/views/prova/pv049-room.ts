// The cell of SCP-049, seen from the visitor's chair, drawn like a hand-coloured engraving: every tone is made of
// ink lines that bend with the form. How things move is in pv049-body.ts, the hands in pv049-hand.ts and the places on
// the table in pv049-table.ts. The light tells you where to look: his face, his hand, or the table when it is up to you.
import * as THREE from 'three'
import { ball, limb, sculpt, tube, type Prim } from '../pages/sdf-mesh'
import { Body, LU } from './pv049-body'
import { EDGE, SOLID, TALL, TOP, WIDE, type Focus, type Pose, type V3 } from './pv049-table'
export type { Mood, Pose, View } from './pv049-table'

/** What each part is made of. */
const M = { robe: 0, mask: 1, hole: 2, glove: 3, skin: 4, wood: 5, brass: 6, wax: 7, paper: 8, lav: 9, stem: 10, bag: 11, glass: 12, wall: 13, linen: 14, red: 15, eye: 16, hide: 17, steel: 18, cheese: 19, pork: 20, lamp: 21, iron: 22, knob: 23 }

const VERT = /* glsl */ `
#define EDGE_Z ${EDGE.toFixed(3)}
#define TOP_Y ${TOP.toFixed(3)}
#include <skinning_pars_vertex>
attribute float ma, mb, mx;
varying vec3 vP, vN, vO; flat varying float vA, vB; varying float vX; varying vec2 vUv;
uniform float uGrow, uBreath, uSoft;
void main() {
  vA = ma; vB = mb; vX = mx; vUv = uv; vO = position;
  vec3 q = position;
  // the robe is part of him: it fills when he breathes
  if (ma < .5) q += normal * uBreath * (.45 + .55 * sin(position.y * 9. + position.x * 5.));
  vec3 objectNormal = normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #ifdef USE_SKINNING
  q = (skinMatrix * vec4(q, 1.)).xyz;
  #endif
  vec4 w = modelMatrix * vec4(q, 1.);
  vN = normalize(mat3(modelMatrix) * objectNormal);
  // cloth lies on the wood instead of going through it
  if ((ma < .5 || (ma > 13.5 && ma < 14.5 && uSoft > .5)) && w.z > EDGE_Z && w.y < TOP_Y + .006) { w.y = TOP_Y + .006; vN = normalize(vN + vec3(0., .6, 0.)); }
  vP = w.xyz;
  vec4 c = projectionMatrix * viewMatrix * w;
  if (uGrow > 0.) {
    vec3 n = normalize(mat3(viewMatrix) * vN);
    c.xy += normalize(n.xy + 1e-5) * uGrow * c.w;
  }
  gl_Position = c;
}`
const FRAG = /* glsl */ `
precision highp float;
varying vec3 vP, vN, vO; flat varying float vA, vB; varying float vX; varying vec2 vUv;
uniform vec3 uCandle, uHand, uMine, uEye, uGaze; uniform vec4 uPool; uniform float uLit, uPx, uAlpha, uFade, uDim; uniform sampler2D uMap;
float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
// lines at a steady distance on screen, whatever the zoom; k is how much ink
float hatch(float c, float k, float gap) {
  float fw = max(fwidth(c), 1e-6);
  float s = log2(1. / (fw * gap));
  float l = floor(s), f = smoothstep(0., 1., fract(s));
  float u = c * exp2(l);
  float aa = fw * exp2(l) * .75;
  float a = abs(fract(u - .5) - .5), b = abs(fract(u) - .5);
  float w1 = k * .5 * (1. - .5 * f), w2 = k * .25 * f;
  float o = 1. - smoothstep(w1 - aa, w1 + aa, a);
  o = max(o, (1. - smoothstep(w2 - aa, w2 + aa, b)) * step(.02, w2));
  return o * smoothstep(0.02, 0.1, k);
}
void mat(float m, out vec3 tint, out float alb) {
  tint = vec3(.86, .74, .53); alb = .8;
  if (m < .5) { tint = vec3(.36, .37, .46); alb = .34; }
  else if (m < 1.5) { tint = vec3(.99, .93, .80); alb = 1.25; }
  else if (m < 2.5) { tint = vec3(.13, .09, .12); alb = 0.; }
  else if (m < 3.5) { tint = vec3(.40, .38, .50); alb = .62; }
  else if (m < 4.5) { tint = vec3(.99, .90, .72); alb = 1.15; }
  else if (m < 5.5) { tint = vec3(.80, .55, .30); alb = .92; }
  else if (m < 6.5) { tint = vec3(.88, .63, .20); alb = .85; }
  else if (m < 7.5) { tint = vec3(1., .95, .80); alb = 1.5; }
  else if (m < 8.5) { tint = vec3(.98, .92, .77); alb = 1.2; }
  else if (m < 9.5) { tint = vec3(.52, .38, .66); alb = .8; }
  else if (m < 10.5) { tint = vec3(.42, .55, .36); alb = .75; }
  else if (m < 11.5) { tint = vec3(.30, .23, .22); alb = .36; }
  else if (m < 12.5) { tint = vec3(.45, .66, .58); alb = .8; }
  else if (m < 13.5) { tint = vec3(.87, .69, .42); alb = 1.; }
  else if (m < 14.5) { tint = vec3(.95, .90, .80); alb = 1.1; }
  else if (m < 15.5) { tint = vec3(.72, .22, .16); alb = .7; }
  else if (m < 16.5) { tint = vec3(.98, .90, .62); alb = 1.1; }
  else if (m < 17.5) { tint = vec3(.43, .39, .50); alb = .66; }
  else if (m < 18.5) { tint = vec3(.47, .55, .56); alb = .62; }
  else if (m < 19.5) { tint = vec3(.97, .78, .34); alb = 1.05; }
  else if (m < 20.5) { tint = vec3(.86, .46, .38); alb = .95; }
  else if (m < 21.5) { tint = vec3(1., .86, .45); alb = 1.6; }
  else if (m < 22.5) { tint = vec3(.62, .60, .55); alb = .85; }
  else { tint = vec3(.80, .20, .13); alb = 1.15; }
}
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uEye - vP);
  if (!gl_FrontFacing) N = -N;
  vec3 t1, t2; float a1, a2;
  mat(vA, t1, a1); mat(vB, t2, a2);
  float mixer = smoothstep(.0, .5, vX);
  vec3 tint = mix(t1, t2, mixer * .5); float alb = mix(a1, a2, mixer * .5);
  float m = floor(vA + .5);
  vec3 Lv = uCandle - vP; float d = length(Lv); vec3 L = Lv / d;
  float fall = 1. / (1. + d * d * 1.1);
  float dif = max(0., dot(N, L) * .82 + .18);
  float light = dif * fall * 1.85 * uLit + .13 + .10 * max(0., dot(N, normalize(vec3(-.5, .7, .5))));
  light += pow(1. - max(0., dot(N, V)), 3.) * .22 * uLit * step(m, .5);
  float c = 0., c2 = 0.;
  float gap = uPx;
  if (m == 13.) {
    // the light sits in the middle of the wall's lines, as in old prints
    vec2 q = vP.xy - uCandle.xy;
    float r = length(q);
    float ang = atan(q.y, q.x);
    float g = exp(-r * r * .95) * uLit;
    light = .2 + g * 1.05 + (ns(vP.xy * 3.) - .5) * .07;
    c = r * 4. + ns(vP.xy * 1.6) * .10 + sin(ang * 3.) * .02;
    c2 = vP.x * 3. + vP.y * 2.2;
    alb = 1.;
  } else if (m == 5.) {
    float g = ns(vec2(vP.x * 1.4, vP.z * 9.)) * .22;
    c = vP.z * 5. + g + vP.y * 5.; c2 = vP.x * 4. + vP.z;
    // the shadow of each hand, so that you can read the distance
    vec2 e = (vP.xz - uHand.xz) * vec2(1., .85);
    float up = max(0., uHand.y - .80);
    light *= 1. - .62 * exp(-dot(e, e) / (.006 + up * .06)) * (1. - min(1., up * 1.8));
    vec2 e2 = vP.xz - uMine.xz; light *= 1. - .4 * exp(-dot(e2, e2) / .008);
  } else if (m == 0. || m == 11.) {
    c = vO.y * 3. + N.x * .16 - N.z * .1 + N.y * .16; c2 = vO.x * 3. - vO.y * 2. + N.y * .2;
  } else if (m == 1.) {
    c = vO.z * 4. + N.y * .14 + vO.y * 1.2; c2 = vO.y * 4. + vO.x * 2.;
  } else if (m == 17. || m == 4.) {
    // rings round the fingers and across the back of the hand, as an engraver would cut them
    c = vO.z * 9. + vO.y * 2.4 + abs(vO.x) * 1.2; c2 = vO.x * 9. + vO.z * 3.;
  } else if (m == 22.) {
    c = vO.x * 40.; c2 = vO.x * 40.;
  } else if (m == 8.) {
    c = vP.x * 2. + vP.z * 5.; c2 = vP.x * 4.;
  } else {
    c = vO.y * 5. + N.x * .12 + N.z * .1 + vO.z * 2.5; c2 = vO.x * 4. - vO.z * 3. + vO.y * 2.;
  }
  // the pool of candlelight: outside it the ink closes in
  float pool = mix(1. - uDim, 1., 1. - smoothstep(uPool.w * .62, uPool.w * 1.35, length((vP - uPool.xyz) * vec3(1., .95, .8))));
  if (m == 21. || m == 16.) pool = mix(pool, 1., .6);
  light *= mix(1., pool, .82);
  float lum = clamp(light * alb, 0., 1.4);
  float dark = clamp(1. - lum, 0., 1.);
  float ink = hatch(c, clamp((dark - .10) * 1.02, 0., .93), gap);
  ink = max(ink, hatch(c2, clamp((dark - .52) * 1.15, 0., .8), gap * 1.1));
  // brush of watercolour under the lines, a little uneven
  float wash = ns(gl_FragCoord.xy / 210.) * .5 + ns(gl_FragCoord.xy / 47.) * .25;
  vec3 vell = vec3(.93, .80, .55);
  vec3 col = mix(vell, tint, .86 + wash * .1);
  col *= .66 + .40 * smoothstep(0., .9, lum) + (wash - .37) * .10;
  col += vec3(.16, .10, .01) * smoothstep(.75, 1.3, lum);
  col *= mix(1., pool, .5);
  vec3 inkc = mix(vec3(.12, .08, .16), vec3(.33, .14, .08), smoothstep(.35, 1., lum));
  if (m == 8.) { float w = texture2D(uMap, vUv).r; ink = max(ink * .55, w); }
  if (m == 2.) ink = 1.;
  if (m == 16.) {
    // an eye behind the glass: it never closes, it only turns
    vec3 o = normalize(vO); float g = dot(o, uGaze);
    float iris = smoothstep(.80, .815, g), pup = smoothstep(.935, .95, g);
    float ray = .5 + .5 * sin(atan(o.y - uGaze.y, o.x - uGaze.x) * 22.);
    col = mix(vec3(.30, .19, .20), mix(vec3(.74, .44, .10), vec3(.98, .80, .36), ray), iris);
    col = mix(col, vec3(.09, .05, .10), pup);
    ink = max(smoothstep(.02, .0, abs(g - .805) - .01), smoothstep(.55, .2, o.z) * .9);
    vec2 gl = o.xy - vec2(-.34, .40); float gi = smoothstep(.15, .12, length(gl));
    col = mix(col, vec3(1., .98, .9), gi); ink *= 1. - gi;
  }
  if (m == 21. || m == 23.) ink *= .25;
  col = mix(col, inkc, ink * .94);
  col = mix(col, vec3(.95, .89, .76), uFade);
  gl_FragColor = vec4(col, uAlpha);
}`
const LINE = /* glsl */ `precision highp float; uniform float uFade; void main() { gl_FragColor = vec4(mix(vec3(.11, .07, .14), vec3(.95, .89, .76), uFade), 1.); }`

const dye = (g: THREE.BufferGeometry, m: number) => {
  const n = g.attributes.position.count
  g.setAttribute('ma', new THREE.BufferAttribute(new Float32Array(n).fill(m), 1))
  g.setAttribute('mb', new THREE.BufferAttribute(new Float32Array(n).fill(m), 1))
  g.setAttribute('mx', new THREE.BufferAttribute(new Float32Array(n), 1))
  return g
}
const lathe = (pts: [number, number][], m: number, seg = 40) => dye(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), m)

export interface Room {
  pose: Pose
  set(p: Partial<Pose>, now?: boolean): void
  /** Pointer, −1…1. */
  look(x: number, y: number): void
  /** His other hand pulls at (or gives back) a finger; the notebook gets a line. */
  ink(lines: number): void
  fade(v: number): void
  /** Where a thing is on the stage, 0…1 both ways. */
  at(id: string): [number, number] | null
  /** Marks the thing the pointer or the focus is on. */
  glow(id: string): void
  end(): void
  /** A finger was laid on the wood (1) or taken back (-1). */
  onTap(fn: (d: number) => void): void
  /** For the tests: everything moves on by this much at once. */
  tick(seconds: number): void
}
/** Things that can be touched, and the point of each that a label hangs from. */
const SPOTS: Record<string, V3> = {
  seat: [0, 0.98, 1.42], hands: [0, 0.8, 0.52], chair: [-0.43, 0.74, 0.72], closer: [-0.43, 0.74, 0.72], lav: [0.27, 0.8, 0.4], button: [0.45, 0.82, 0.52], press: [0.45, 0.82, 0.52],
  door: [0.86, 1.62, -1.4], bag: [-0.45, 1.0, -0.06], book: [-0.2, 0.83, 0.06], cheese: [WIDE.cheese[0], 0.84, WIDE.cheese[2]], pork: [WIDE.pork[0], 0.83, WIDE.pork[2]], cracker: [WIDE.cracker[0], 0.8, WIDE.cracker[2]], none: [WIDE.plate[0], 0.79, WIDE.plate[2]], beak: [0.06, 1.36, -0.3],
}

/** Models the room bit by bit, so the page keeps answering while it is made. Null without WebGL. */
export async function cell(cv: HTMLCanvasElement, reduced: boolean): Promise<Room | null> {
  const rest = () => new Promise<void>((r) => window.setTimeout(r))
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
  } catch {
    return null
  }
  gl.outputColorSpace = THREE.LinearSRGBColorSpace
  gl.setClearColor(0x2a1c28)
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(40, 1, 0.05, 14)
  const top = TOP
  const body = new Body()
  const candle = new THREE.Vector3(0.52, 1.2, -0.02)

  // the notebook on the table is a small canvas he writes on
  const bk = document.createElement('canvas')
  bk.width = 1024
  bk.height = 640
  const bg = bk.getContext('2d')!
  bg.fillStyle = '#000'
  bg.fillRect(0, 0, 1024, 640)
  const map = new THREE.CanvasTexture(bk)
  map.anisotropy = 8

  const eye = new THREE.Vector3(0, 1.6, 3)
  const U = {
    uCandle: { value: candle }, uHand: { value: new THREE.Vector3(9, 9, 9) }, uMine: { value: new THREE.Vector3(9, 9, 9) }, uEye: { value: eye }, uGaze: { value: new THREE.Vector3(0, 0, 1) },
    uLit: { value: 1 }, uPx: { value: 6 }, uFade: { value: 0 }, uPool: { value: new THREE.Vector4(0, 1, 0, 9) }, uDim: { value: 0 }, uMap: { value: map }, uBreath: { value: 0 },
  }
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...U, uSoft: { value: 0 }, uGrow: { value: 0 }, uAlpha: { value: 1 } }, side: THREE.DoubleSide })
  const line = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: LINE, uniforms: { ...U, uSoft: { value: 0 }, uGrow: { value: 0.003 }, uAlpha: { value: 1 } }, side: THREE.BackSide })
  // the thing under the finger gets a thick madder outline
  const mark = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'void main() { gl_FragColor = vec4(.72, .17, .10, 1.); }', uniforms: { ...U, uSoft: { value: 0 }, uGrow: { value: 0.01 } }, side: THREE.BackSide })
  const thin = mark.clone()
  thin.uniforms = { ...U, uSoft: { value: 0 }, uGrow: { value: 0.004 } }
  // the same inks for what has bones: each keeps its own program
  const twin = (m: THREE.ShaderMaterial) => { const c = m.clone(); c.uniforms = m.uniforms; return c }
  const [matS, lineS, markS] = [twin(mat), twin(line), twin(mark)]
  const trash: THREE.BufferGeometry[] = []
  const put = (g: THREE.BufferGeometry, parent: THREE.Object3D, edge = true, pos: V3 = [0, 0, 0]) => {
    trash.push(g)
    const o = new THREE.Group()
    o.add(new THREE.Mesh(g, mat))
    if (edge) {
      const e = new THREE.Mesh(g, line)
      e.userData.edge = true
      o.add(e)
    }
    o.position.set(...pos)
    parent.add(o)
    return o
  }
  const box = (w: number, h: number, d: number, m: number) => dye(new THREE.BoxGeometry(w, h, d), m)

  // ---- the doctor. His origin is on the floor, facing +z.
  const { doc, trunk, head } = body
  scene.add(doc)
  const R = M.robe
  const folds = (x: number, y: number, z: number) => {
    const a = Math.atan2(x, z + 0.02)
    const low = Math.max(0, Math.min(1, (0.62 - y) / 0.5))
    return (Math.sin(a * 9 + Math.sin(y * 5) * 0.8) * 0.014 + Math.sin(a * 17 + 1.3) * 0.006) * low
  }
  put(sculpt({
    prims: [
      ball([0, 0.1, 0], [0.31, 0.5, 0.22], 0.1, R), ball([0, 0.52, -0.02], [0.27, 0.17, 0.17], 0.12, R), ball([-0.2, 0.55, 0], [0.12, 0.11, 0.12], 0.1, R), ball([0.2, 0.55, 0], [0.12, 0.11, 0.12], 0.1, R),
      ball([0, 0.49, 0.01], [0.335, 0.2, 0.205], 0.015, R), ball([0, 0.66, 0.0], [0.13, 0.1, 0.125], 0.08, R),
    ],
    min: [-0.42, -0.4, -0.32], max: [0.42, 0.82, 0.32], cell: 0.0125, bump: folds,
  }), trunk)
  put(lathe([[0, 0.012], [0.012, 0.011], [0.02, 0.006], [0.026, 0.008], [0.029, 0.003], [0.029, -0.004]], M.brass, 24).rotateX(1.35), trunk, true, [0.004, 0.545, 0.196])
  await rest()
  const K = M.mask
  const E: V3[] = [[-0.044, 0.081, 0.088], [0.044, 0.081, 0.088]]
  put(sculpt({
    prims: [
      ball([0, 0.075, -0.045], [0.125, 0.155, 0.135], 0.05, R), limb([0, 0.17, -0.09], [0, 0.13, -0.2], 0.07, 0.025, 0.08, R), ball([0, -0.05, -0.02], [0.13, 0.08, 0.12], 0.07, R),
      ball([0, 0.06, 0.1], [0.09, 0.122, 0.1], 0.03, R, { cut: true }),
      // the mask is part of him: chitin over the bones of the face
      ball([0, 0.062, 0.032], [0.079, 0.106, 0.07], 0.02, K), ball([0, 0.118, 0.074], [0.062, 0.018, 0.026], 0.02, K), ball([-0.05, 0.03, 0.07], [0.02, 0.014, 0.024], 0.016, K), ball([0.05, 0.03, 0.07], [0.02, 0.014, 0.024], 0.016, K),
      ...tube([[0, 0.05, 0.07], [0, 0.036, 0.14], [0, 0.0, 0.215], [0, -0.052, 0.285], [0, -0.1, 0.322]], [0.047, 0.038, 0.0275, 0.0165, 0.006], 0.03, K),
      ...tube([[0, 0.092, 0.1], [0, 0.076, 0.15], [0, 0.034, 0.222], [0, -0.03, 0.29]], [0.01, 0.009, 0.007, 0.004], 0.014, K),
      limb([-0.05, 0.012, 0.09], [-0.012, -0.066, 0.29], 0.0038, 0.0025, 0.004, M.hole, { cut: true }), limb([0.05, 0.012, 0.09], [0.012, -0.066, 0.29], 0.0038, 0.0025, 0.004, M.hole, { cut: true }),
      ...E.map((e) => ball([e[0], e[1], e[2] + 0.014], [0.0265, 0.0265, 0.034], 0.005, M.hole, { cut: true })),
      ball([-0.021, 0.037, 0.165], [0.005, 0.008, 0.012], 0.003, M.hole, { cut: true }), ball([0.021, 0.037, 0.165], [0.005, 0.008, 0.012], 0.003, M.hole, { cut: true }),
    ],
    min: [-0.17, -0.16, -0.26], max: [0.17, 0.27, 0.36], cell: 0.0056,
  }), head)
  for (const e of E) {
    put(dye(new THREE.SphereGeometry(0.0235, 28, 20), M.eye), head, false, [e[0], e[1], e[2] - 0.004])
    put(dye(new THREE.TorusGeometry(0.0262, 0.0032, 10, 34), M.brass), head, true, [e[0], e[1], e[2] + 0.0125]).rotation.y = e[0] * 5
  }
  await rest()

  // sleeves: upper arm and a wide forearm, joined by two-bone maths
  const gUp = sculpt({ prims: [limb([0, 0, 0], [0, 0, LU], 0.088, 0.074, 0.02, R)], min: [-0.13, -0.13, -0.11], max: [0.13, 0.13, LU + 0.1], cell: 0.0125, bump: (x, y, z) => Math.sin(z * 60 + Math.atan2(y, x) * 2) * 0.004 })
  const gFo = lathe([[0.0, -0.075], [0.05, -0.062], [0.071, -0.03], [0.073, 0.03], [0.07, 0.12], [0.074, 0.22], [0.08, 0.292], [0.077, 0.302], [0.05, 0.27], [0.026, 0.262]], R, 44).rotateX(Math.PI / 2)
  {
    const p = gFo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getY(i), p.getX(i))
      const z = p.getZ(i)
      const s = 1 + (Math.sin(a * 7) * 0.05 + Math.sin(a * 3 + 1) * 0.03) * Math.max(0, z / 0.3)
      p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, z)
    }
    gFo.computeVertexNormals()
  }
  await rest()
  // his hands: the same hide as the robe, grown on the bone. There is no glove to take off
  const worn = (h: Body['count'], g: THREE.BufferGeometry) => {
    trash.push(g)
    const e = h.wear(g, lineS)
    e.userData.edge = true
    const o = new THREE.Group()
    o.add(h.wear(g, matS), e)
    h.root.add(o)
    scene.add(h.root)
    return o
  }
  worn(body.count, body.count.skin(M.hide))
  await rest()
  worn(body.write, body.write.skin(M.hide))
  await rest()
  for (const a of body.arms) {
    put(gUp, a.u)
    put(gFo, a.f)
    scene.add(a.u, a.f)
  }

  // ---- the cell: concrete, a steel door with a small window, his shelf, a covered table
  put(dye(new THREE.PlaneGeometry(16, 8), M.wall), scene, false, [0, 3.98, -1.55])
  put(dye(new THREE.PlaneGeometry(16, 9).rotateX(-Math.PI / 2), M.bag), scene, false, [0, -0.01, 2.9])
  const door = new THREE.Group()
  door.position.set(0.86, 0, -1.5)
  scene.add(door)
  put(box(0.78, 2.16, 0.06, M.steel), door, true, [0, 1.08, -0.02])
  const leaf = new THREE.Group()
  leaf.position.set(0.32, 0, 0.03)
  door.add(leaf)
  put(box(0.64, 2.02, 0.05, M.steel), leaf, true, [-0.32, 1.01, 0])
  put(box(0.3, 0.2, 0.03, M.steel), leaf, true, [-0.32, 1.66, 0.025])
  put(box(0.25, 0.15, 0.02, M.lamp), leaf, true, [-0.32, 1.66, 0.036])
  // the guard's cap and shoulders behind the glass
  put(sculpt({ prims: [ball([0, 0.012, 0], [0.034, 0.04, 0.01], 0.01, M.hole), ball([0, 0.045, 0], [0.042, 0.014, 0.012], 0.008, M.hole), ball([0, -0.06, 0], [0.075, 0.034, 0.01], 0.02, M.hole)], min: [-0.09, -0.075, -0.02], max: [0.09, 0.068, 0.02], cell: 0.005 }), leaf, false, [-0.3, 1.655, 0.048])
  for (const y of [0.55, 1.2]) put(box(0.6, 0.05, 0.02, M.steel), leaf, true, [-0.32, y, 0.03])
  put(dye(new THREE.TorusGeometry(0.05, 0.012, 10, 26), M.brass), leaf, true, [-0.55, 1.05, 0.07])
  await rest()
  const shelf = new THREE.Group()
  shelf.position.set(0, 0, -1.4)
  scene.add(shelf)
  for (const y of [1.4, 1.92]) put(box(2.4, 0.035, 0.2, M.wood), shelf, true, [-0.82, y, 0])
  const jarA = lathe([[0, 0], [0.06, 0], [0.066, 0.02], [0.066, 0.13], [0.045, 0.155], [0.045, 0.175], [0.052, 0.18], [0, 0.182]], M.glass, 24)
  const jarB = lathe([[0, 0], [0.045, 0], [0.075, 0.05], [0.07, 0.09], [0.022, 0.13], [0.02, 0.2], [0.03, 0.21], [0, 0.212]], M.glass, 24)
  const jarC = lathe([[0, 0], [0.05, 0], [0.055, 0.1], [0.042, 0.16], [0.05, 0.17], [0.05, 0.2], [0.012, 0.212], [0.012, 0.23], [0, 0.232]], M.linen, 24)
  const jarD = lathe([[0, 0], [0.055, 0], [0.06, 0.09], [0.03, 0.13], [0.034, 0.14], [0, 0.145]], M.red, 24)
  const jars = [jarC, jarA, jarB, jarD, jarA, jarC, jarB]
  jars.forEach((g, i) => {
    const px = -1.85 + i * 0.315 + (i % 3) * 0.03
    put(g, shelf, true, [px, 1.418, 0.01])
    if (i % 2 === 0) put(jars[(i + 3) % 7], shelf, true, [px + 0.07, 1.938, 0.01])
  })
  // under a sheet, against the wall: what he was working on
  const block = (c: V3, h: V3, k: number, m: number): Prim => ({ d: (X, Y, Z) => { const q = [Math.abs(X - c[0]) - h[0], Math.abs(Y - c[1]) - h[1], Math.abs(Z - c[2]) - h[2]]; return Math.hypot(...q.map((n) => Math.max(n, 0))) + Math.min(Math.max(...q), 0) - 0.03 }, b: [...c, Math.hypot(...h) + 0.03], k, m })
  const sheet = put(sculpt({ prims: [block([0, -0.12, 0], [0.55, 0.24, 0.2], 0.05, M.linen), ball([-0.3, 0.2, 0], [0.12, 0.09, 0.11], 0.12, M.linen), ball([0.06, 0.16, 0], [0.26, 0.1, 0.14], 0.12, M.linen), limb([0.2, 0.17, 0.04], [0.46, 0.15, 0.04], 0.05, 0.045, 0.08, M.linen)], min: [-0.66, -0.46, -0.3], max: [0.66, 0.34, 0.32], cell: 0.017, bump: (X, Y, Z) => Math.sin(X * 24 + Math.sin(Z * 9) + Y * 3) * 0.014 * Math.max(0, Math.min(1, (0.1 - Y) * 4)) }), scene, true, [-1.52, 0.86, -1.12])
  sheet.rotation.y = 0.12
  for (const px of [-2.02, -1.06]) put(box(0.04, 0.5, 0.04, M.steel), scene, true, [px, 0.25, -0.95])
  await rest()
  const herb = (m: number, n: number) => {
    const p: Prim[] = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28
      const sp = 0.05 + (i % 3) * 0.014
      const e: V3 = [Math.cos(a) * sp, -0.27 - (i % 4) * 0.02, Math.sin(a) * sp * 0.7]
      p.push(limb([0, 0, 0], e, 0.004, 0.005, 0.01, M.stem))
      for (let j = 0; j < 3; j++) p.push(ball([e[0] * (1 - j * 0.16), e[1] + j * 0.045, e[2] * (1 - j * 0.16)], [0.021, 0.026, 0.021], 0.008, m))
    }
    return sculpt({ prims: p, min: [-0.13, -0.38, -0.11], max: [0.13, 0.03, 0.11], cell: 0.0085 })
  }
  const h1 = herb(M.lav, 9)
  await rest()
  const h2 = herb(M.stem, 8)
  const hang = ([[-1.25, h2], [-0.86, h1], [-0.42, h2]] as [number, THREE.BufferGeometry][]).map(([X, g]) => put(g, scene, true, [X, 2.0, -1.05]))

  // ---- the table and what is on it
  await rest()
  put(box(2.6, 0.05, 1.42, M.wood), scene, true, [0, top - 0.025, 0.3])
  const cnd = new THREE.Group()
  cnd.position.set(candle.x, top, candle.z)
  scene.add(cnd)
  put(lathe([[0, 0.002], [0.09, 0.004], [0.105, 0.026], [0.098, 0.028], [0.085, 0.012], [0.03, 0.014], [0.03, 0.055], [0.036, 0.06], [0.034, 0.068], [0.02, 0.068]], M.brass), cnd)
  put(dye(new THREE.TorusGeometry(0.026, 0.006, 10, 24), M.brass), cnd, true, [0.122, 0.03, 0])
  put(sculpt({ prims: [limb([0, 0.05, 0], [0, 0.305, 0], 0.021, 0.0205, 0.01, M.wax), limb([0.019, 0.29, 0.006], [0.021, 0.19, 0.008], 0.006, 0.009, 0.012, M.wax), limb([-0.014, 0.295, 0.012], [-0.017, 0.24, 0.015], 0.006, 0.008, 0.012, M.wax), limb([0, 0.31, 0], [0.002, 0.35, 0], 0.002, 0.002, 0.004, M.hole)], min: [-0.04, 0.03, -0.04], max: [0.04, 0.37, 0.04], cell: 0.005 }), cnd)
  const glowing = (size: number, frag: string, uniforms: Record<string, { value: unknown }>) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uLit: U.uLit, ...uniforms }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 c = viewMatrix * vec4(modelMatrix[3].xyz, 1.); c.xy += position.xy; gl_Position = projectionMatrix * c; }', fragmentShader: frag }))
    m.renderOrder = 5
    scene.add(m)
    return m
  }
  const flame = glowing(0.5, `varying vec2 vUv; uniform float uT, uLit; void main() { vec2 p = (vUv - .5) * vec2(5., 5.);
    p.x += sin(uT * 2.1 + p.y * 2.) * .03 * (p.y + .6); float y = p.y + .38; float w = .17 * sqrt(max(0., y)) * (1.05 - y) * 1.35;
    float f = smoothstep(.02, -.02, abs(p.x) - w) * step(0., y) * step(y, 1.05);
    float core = smoothstep(.05, -.05, abs(p.x) - w * .45) * step(.05, y) * smoothstep(.62, .4, y);
    float e = smoothstep(.02, -.01, abs(abs(p.x) - w) - .008) * step(0., y) * step(y, 1.05);
    float halo = exp(-dot(p, p) * 1.3) * .5;
    vec3 c = mix(vec3(1., .86, .42), vec3(1., .97, .82), core); c = mix(c, vec3(.55, .2, .07), e * .8);
    gl_FragColor = vec4(mix(vec3(1., .88, .5), c, f), max(f, halo * (1. - f)) * uLit); }`, {})
  flame.position.set(candle.x, top + 0.39, candle.z)
  // his breath, drawn as old prints draw the wind: curls that leave the beak
  const puff = glowing(0.9, `varying vec2 vUv; uniform float uT, uK; void main() { vec2 p = vUv - vec2(.5, .86); float r = length(p); float a = atan(p.x, -p.y);
    float w = a + sin(r * 26. - uT * 6.2832) * .10 * smoothstep(.0, .25, r); float n = w / .235; float id = floor(n + .5); float d = abs(n - id) * .235 * r;
    float far = .62 - abs(id) * .09; float head = fract(uT * .5 + fract(id * .37)) * (far + .3);
    float on = step(abs(id), 3.5) * smoothstep(head - .34, head - .06, r) * smoothstep(head + .01, head - .02, r) * smoothstep(far, far - .12, r) * step(.03, r);
    gl_FragColor = vec4(1., .95, .80, smoothstep(.0115, .0065, d) * on * uK); }`, { uK: { value: 0 } })

  await rest()
  // the open notebook, in front of his writing hand
  const book = body.thing('book').o
  scene.add(book)
  const page = (s: 1 | -1) => {
    const g = new THREE.PlaneGeometry(0.2, 0.25, 18, 1)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const t = (p.getX(i) + 0.1) / 0.2
      p.setXYZ(i, s * t * 0.2, 0.012 + Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.86) * 0.026 + (1 - t) * 0.004, p.getZ(i))
      uv.setX(i, s > 0 ? 0.5 + t * 0.5 : 0.5 - t * 0.5)
    }
    g.computeVertexNormals()
    return dye(g, M.paper)
  }
  put(box(0.43, 0.014, 0.275, M.red), book, true, [0, 0.004, 0])
  put(page(1), book)
  put(page(-1), book)
  const quill = body.quill
  const vane = new THREE.PlaneGeometry(0.05, 0.2, 6, 16)
  {
    const p = vane.attributes.position
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) + 0.1) / 0.2
      const wd = Math.sin(Math.min(1, t * 0.9 + 0.12) * Math.PI) ** 0.6
      p.setXYZ(i, p.getX(i) * wd + t * t * 0.03, p.getY(i) + 0.16, Math.abs(p.getX(i)) * -0.25)
    }
    vane.computeVertexNormals()
  }
  put(dye(vane, M.linen), quill)
  put(sculpt({ prims: [limb([0, 0, 0], [0.012, 0.2, 0], 0.0022, 0.003, 0.004, M.linen)], min: [-0.01, -0.008, -0.01], max: [0.025, 0.21, 0.01], cell: 0.003 }), quill)
  scene.add(quill)
  // the well the pen goes back to
  const well = new THREE.Group()
  scene.add(well)
  put(lathe([[0, 0], [0.026, 0], [0.028, 0.008], [0.027, 0.03], [0.016, 0.038], [0.017, 0.046], [0.012, 0.046], [0.011, 0.02], [0, 0.018]], M.glass, 26), well)
  put(dye(new THREE.CircleGeometry(0.0115, 18).rotateX(-Math.PI / 2), M.hole), well, false, [0, 0.036, 0])

  await rest()
  // the bag. It should not hold that much
  const bag = new THREE.Group()
  bag.rotation.y = 0.35
  scene.add(bag)
  const B = M.bag
  put(sculpt({ prims: [ball([0, 0.1, 0], [0.18, 0.115, 0.1], 0.04, B), limb([-0.135, 0.03, 0], [0.135, 0.03, 0], 0.074, 0.074, 0.05, B), limb([-0.12, 0.185, 0.0], [0.12, 0.185, 0.0], 0.03, 0.03, 0.03, B), ball([0, 0.2, -0.003], [0.11, 0.03, 0.022], 0.01, M.hole, { cut: true }), ...tube([[-0.055, 0.185, 0.045], [-0.05, 0.25, 0.06], [0, 0.275, 0.066], [0.05, 0.25, 0.06], [0.055, 0.185, 0.045]], [0.008, 0.008, 0.009, 0.008, 0.008], 0.006, B)], min: [-0.25, -0.06, -0.15], max: [0.25, 0.31, 0.15], cell: 0.0092 }), bag)
  put(sculpt({ prims: tube([[-0.14, 0.175, 0.02], [-0.12, 0.21, 0.034], [0.12, 0.21, 0.034], [0.14, 0.175, 0.02]], [0.009, 0.009, 0.009, 0.009], 0.004, M.brass).concat([ball([0, 0.206, 0.046], [0.022, 0.015, 0.01], 0.003, M.brass)]), min: [-0.16, 0.15, -0.01], max: [0.16, 0.235, 0.07], cell: 0.006 }), bag)

  await rest()
  // ---- what comes out of it: where each thing ends up, and how far out it is
  const out = (id: string, make: (o: THREE.Group) => void) => {
    const { o } = body.thing(id)
    make(o)
    scene.add(o)
    return o
  }
  const plate = lathe([[0, 0.004], [0.075, 0.005], [0.118, 0.017], [0.12, 0.021], [0.075, 0.011], [0, 0.01]], M.linen, 40)
  const things: Record<string, THREE.Object3D> = {}
  const biscuit = dye(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 22), M.cheese)
  things.cracker = out('cracker', (o) => {
    put(plate, o).scale.set(0.74, 1, 0.74)
    ;[[-0.03, 0.016, 0.008], [0.024, 0.017, 0.018], [0.0, 0.022, -0.026], [0.01, 0.03, 0.005]].forEach(([a, b, z]) => put(biscuit, o, true, [a, b, z]))
  })
  things.none = out('plate', (o) => void put(plate, o).scale.set(0.64, 0.8, 0.64))
  things.cheese = out('cheese', (o) => {
    const wheel = new THREE.CylinderGeometry(0.1, 0.103, 0.066, 44, 1, false, 0.5, Math.PI * 1.72)
    put(dye(wheel, M.cheese), o, true, [0, 0.033, 0])
    for (const a of [0.5, 0.5 + Math.PI * 1.72]) {
      const g = new THREE.PlaneGeometry(0.101, 0.066)
      g.translate(0.0505, 0.033, 0)
      g.rotateY(a - Math.PI / 2)
      put(dye(g, M.wax), o, false)
    }
  })
  out('rod', (o) => {
    put(dye(new THREE.CylinderGeometry(0.013, 0.018, 2.3, 12), M.iron), o, true, [0, 1.15, 0])
    put(dye(new THREE.ConeGeometry(0.024, 0.2, 12), M.iron), o, true, [0, 2.38, 0])
    for (const [px, r] of [[0.075, -0.7], [-0.075, 0.7]]) put(dye(new THREE.ConeGeometry(0.014, 0.15, 10), M.iron), o, true, [px, 2.26, 0]).rotation.z = r
    put(dye(new THREE.SphereGeometry(0.04, 18, 14), M.glass), o, true, [0, 1.95, 0])
  })
  things.pork = out('pork', (o) => {
    put(sculpt({ prims: [ball([-0.03, 0.045, 0], [0.056, 0.032, 0.042], 0.02, M.pork), limb([0.0, 0.042, 0], [0.048, 0.038, 0.0], 0.021, 0.013, 0.02, M.pork), limb([0.045, 0.038, 0], [0.078, 0.038, 0], 0.006, 0.006, 0.003, M.mask), ball([0.081, 0.043, 0], [0.008, 0.007, 0.007], 0.004, M.mask), ball([0.081, 0.033, 0], [0.008, 0.007, 0.007], 0.004, M.mask)], min: [-0.1, 0, -0.06], max: [0.1, 0.085, 0.06], cell: 0.0045 }), o)
    put(box(SOLID.pork.box![0] * 2 - 0.004, 0.014, SOLID.pork.box![1] * 2 - 0.004, M.wood), o, true, [0, 0.007, 0])
  })
  // what you took, on your own plate
  const wedge = new THREE.CylinderGeometry(0.052, 0.054, 0.02, 12, 1, false, 0, 0.7)
  put(dye(wedge, M.cheese), body.bits.cheese, true, [-0.02, 0.018, -0.02])
  put(dye(new THREE.CylinderGeometry(0.026, 0.028, 0.007, 20), M.pork), body.bits.pork, true, [-0.012, 0.013, 0])
  put(dye(new THREE.CylinderGeometry(0.024, 0.026, 0.007, 20), M.pork), body.bits.pork, true, [0.016, 0.017, 0.008])
  put(biscuit, body.bits.cracker, true, [0, 0.013, 0])
  scene.add(...Object.values(body.bits))
  await rest()

  // ---- your side of the table
  const lavs: THREE.Group[] = []
  const sprig: Prim[] = []
  for (let i = 0; i < 3; i++) {
    const s = (i - 1) * 0.02
    sprig.push(limb([s * 0.3, 0.002, 0.1], [s, 0.004, -0.05], 0.0025, 0.0025, 0.003, M.stem))
    for (let j = 0; j < 5; j++) sprig.push(ball([s * (1 + j * 0.13), 0.006, -0.05 - j * 0.0135], [0.0095 - j * 0.0009, 0.0095 - j * 0.0009, 0.0085], 0.002, M.lav))
  }
  const gSprig = sculpt({ prims: sprig, min: [-0.045, -0.012, -0.13], max: [0.045, 0.024, 0.11], cell: 0.0034 })
  for (let i = 0; i < 3; i++) {
    const o = put(gSprig, scene, true, [0, top + 0.01 + i * 0.004, 0])
    o.rotation.y = WIDE.lavTurn + (1 - i) * 0.17
    lavs.push(o)
  }
  things.lav = lavs[1]
  const btn = new THREE.Group()
  btn.position.set(0.45, top, 0.52)
  scene.add(btn)
  put(box(0.1, 0.035, 0.1, M.steel), btn, true, [0, 0.018, 0])
  const cap = put(sculpt({ prims: [ball([0, 0.012, 0], [0.034, 0.014, 0.034], 0.004, M.knob), limb([0, -0.02, 0], [0, 0.01, 0], 0.019, 0.019, 0.004, M.knob)], min: [-0.045, -0.03, -0.045], max: [0.045, 0.035, 0.045], cell: 0.0045 }), btn, true, [0, 0.05, 0])
  put(sculpt({ prims: tube([[0.045, 0.012, 0.0], [0.12, 0.008, 0.05], [0.2, 0.008, 0.03], [0.4, 0.008, 0.12]], [0.0055, 0.0055, 0.0055, 0.0055], 0.004, M.hole), min: [0.03, -0.004, -0.02], max: [0.42, 0.025, 0.14], cell: 0.0055 }), btn, false)
  things.button = things.press = btn
  // the arm of your chair, and the chair itself while nobody sits in it
  const rail = put(sculpt({ prims: [...tube([[0, 0, 0.35], [0, 0.012, 0.12], [0, 0.004, 0], [0, -0.022, -0.045]], [0.027, 0.029, 0.031, 0.022], 0.02, M.wood), limb([0, -0.02, 0.06], [0, -0.2, 0.06], 0.018, 0.02, 0.02, M.wood)], min: [-0.045, -0.2, -0.085], max: [0.045, 0.06, 0.36], cell: 0.0075 }), scene, true, [-0.43, 0.8, 0.8])
  things.chair = things.closer = rail
  const seat = new THREE.Group()
  scene.add(seat)
  seat.position.set(0, 0, 1.42)
  for (const px of [-0.24, 0.24]) {
    put(sculpt({ prims: tube([[px, 0, 0.02], [px, 0.5, 0.0], [px * 1.02, 1.02, 0.09]], [0.022, 0.024, 0.02], 0.02, M.wood).concat([ball([px * 1.02, 1.05, 0.093], [0.026, 0.026, 0.026], 0.01, M.wood)]), min: [px - 0.06, -0.02, -0.06], max: [px + 0.06, 1.1, 0.16], cell: 0.01 }), seat)
    put(box(0.04, 0.46, 0.04, M.wood), seat, true, [px, 0.23, -0.42])
  }
  put(box(0.52, 0.05, 0.5, M.wood), seat, true, [0, 0.47, -0.2])
  ;[0.68, 0.8, 0.92].forEach((y, i) => put(box(0.46, 0.05, 0.022, M.wood), seat, true, [0, y, 0.03 + i * 0.018]))
  things.seat = seat
  things.bag = bag
  things.book = book
  things.door = door
  await rest()
  const mineG = body.mine[0].skin(M.skin)
  const cuff = lathe([[0.03, 0.045], [0.041, 0.04], [0.043, 0.055], [0.041, 0.07], [0.045, 0.1], [0.052, 0.3], [0.06, 0.62]], M.linen, 34).rotateX(Math.PI / 2).rotateY(Math.PI)
  const mine = body.mine.map((h) => {
    const o = worn(h, mineG)
    h.bones[1].add(put(cuff, new THREE.Group()))
    return o
  })
  things.hands = mine[0]
  await rest()

  // ---- pose
  const pose: Pose = { view: 'door', mood: 'calm', f: 0, mine: 'table', lav: 3, bag: 0, meal: false, book: true, writes: true, ate: '', door: 0, focus: 'all', aside: false }
  const cur = { lit: 1, door: 0, dim: 0, aside: 0 }
  // where your head goes: near him while he speaks, over the wood when it is up to you. [wide], [tall]
  const LOOK: Record<string, [[V3, V3], [V3, V3]]> = {
    door: [[[0.62, 1.78, 3.3], [0.02, 1.05, 0]], [[0.19, 1.85, 3.44], [0.02, 1.05, 0]]],
    face: [[[0, 1.62, 0.98], [0, 1.26, -0.4]], [[0, 1.7, 1.24], [0, 1.14, -0.3]]],
    seat: [[[0, 1.76, 1.5], [0, 1.06, -0.06]], [[0, 1.82, 1.62], [0, 1.02, -0.02]]],
    table: [[[0, 1.8, 1.56], [0, 1.03, 0.0]], [[0, 1.86, 1.52], [0, 0.88, 0.06]]],
    meal: [[[-0.1, 1.66, 1.2], [-0.12, 0.93, 0.02]], [[-0.06, 1.74, 1.24], [-0.07, 0.93, 0.02]]],
    hand: [[[0.06, 1.62, 1.14], [0.16, 0.95, -0.06]], [[0.1, 1.6, 1.12], [0.18, 0.9, -0.02]]],
    back: [[[0, 1.86, 1.96], [0, 1.04, 0]], [[0, 1.9, 2.06], [0, 0.94, 0.04]]],
    book: [[[0, 1.7, 1.4], [0, 0.84, -0.3]], [[0, 1.72, 1.5], [0, 0.72, -0.3]]],
  }
  const viewOf = (): [V3, V3] => {
    const k = pose.view === 'door' || pose.view === 'out' ? 'door' : pose.view === 'book' ? 'book' : pose.focus === 'face' ? 'face' : pose.focus === 'hand' ? 'hand' : pose.view === 'back' ? 'back' : pose.focus === 'table' || pose.focus === 'mine' ? (pose.meal && pose.mood === 'calm' && pose.focus === 'table' && !body.held ? 'meal' : 'table') : 'seat'
    return LOOK[k][portrait ? 1 : 0]
  }
  /** The pool of light for each focus: middle, reach, and how dark the rest goes. */
  const POOL: Record<Focus, [V3, number, number]> = {
    all: [[0, 1, 0], 9, 0], face: [[0, 1.42, -0.45], 0.46, 0.62], hand: [[0.26, 0.84, 0.0], 0.24, 0.72], body: [[0.05, 1.15, -0.25], 0.72, 0.5], table: [[0, 0.8, 0.22], 0.72, 0.42], mine: [[0, 0.8, 0.5], 0.36, 0.55],
  }
  const camE = new THREE.Vector3(...LOOK.door[0][0])
  const camA = new THREE.Vector3(...LOOK.door[0][1])
  const goal = new THREE.Vector3()
  const tmp = new THREE.Vector3()
  let look = [0, 0]
  let t = 0
  let portrait = false
  let tap: (d: number) => void = () => {}
  const pool = new THREE.Vector4(0, 1, 0, 9)
  const damp = (a: number, b: number, k: number) => a + (b - a) * k
  const pace = (dt: number, s: number) => (reduced ? 1 : 1 - Math.exp(-dt * s))

  const step = (dt: number) => {
    t += dt
    const mood = pose.mood
    body.step(dt, pose, reduced, look, eye)
    if (body.tapped) tap(body.tapped)
    U.uBreath.value = body.br * (0.0035 + body.breath * 0.017)
    U.uGaze.value.copy(body.gaze)
    quill.visible = true
    bag.position.set(...body.bag)
    lavs.forEach((l, i) => (l.visible = i < pose.lav))
    cap.position.y = 0.05 - body.btn * 0.008
    const door0 = pose.view === 'door' || pose.view === 'out'
    seat.visible = door0
    rail.visible = !door0
    rail.position.z = body.L.rail[2] + body.back * 0.14
    cur.door = damp(cur.door, pose.door, pace(dt, 2.4))
    leaf.rotation.y = cur.door * 1.15
    hang.forEach((h, i) => (h.rotation.z = reduced ? 0 : Math.sin(t * 0.6 + i) * 0.02))
    cur.lit = damp(cur.lit, mood === 'ill' ? 0.8 : 1, pace(dt, 1.6))
    U.uLit.value = cur.lit * (reduced ? 1 : 1 + Math.sin(t * 1.9) * 0.025 + Math.sin(t * 5.3 + Math.sin(t)) * 0.018)
    ;(flame.material as THREE.ShaderMaterial).uniforms.uT.value = reduced ? 0 : t
    const pu = (puff.material as THREE.ShaderMaterial).uniforms
    pu.uT.value = reduced ? 0.55 : body.phase / (Math.PI * 2)
    pu.uK.value = Math.min(1, Math.max(0, body.breath - 0.6) * 2.6)
    puff.position.copy(tmp.set(0, -0.44, 0.36).applyMatrix4(head.matrixWorld))
    puff.visible = pu.uK.value > 0.02
    U.uHand.value.copy(body.count.root.position).z += 0.05
    U.uMine.value.set(0, top, 0.5)
    const [pc, pr, pd] = POOL[door0 ? 'all' : pose.focus]
    goal.set(...pc)
    const reach = mood === 'ill' ? 0.42 : pr
    if (pose.focus === 'hand') goal.copy(body.count.root.position).setZ(body.count.root.position.z + 0.08)
    const pk = pace(dt, 3.2)
    pool.set(damp(pool.x, goal.x, pk), damp(pool.y, goal.y, pk), damp(pool.z, goal.z, pk), damp(pool.w, reach, pk))
    U.uPool.value.copy(pool)
    cur.dim = damp(cur.dim, pd, pk)
    U.uDim.value = cur.dim

    // your head
    const [ve, va] = viewOf()
    const lk = reduced ? 0 : 1
    camE.lerp(goal.set(...ve), pace(dt, 2.1))
    camA.lerp(goal.set(...va), pace(dt, 2.1))
    eye.copy(camE)
    eye.x += look[0] * 0.04 * lk
    eye.y += Math.sin(t * 1.1) * 0.002 * lk
    cam.position.copy(eye)
    cam.lookAt(camA.x, camA.y, camA.z)
    // when a sheet covers the left side he moves over
    const was = cur.aside
    cur.aside = damp(cur.aside, pose.aside && !portrait && wide > 900 ? 1 : 0, pace(dt, 2.4))
    if (Math.abs(cur.aside - was) > 1e-4) offset()
  }

  // a slow machine gets fewer pixels, never fewer frames
  let ease = 1
  let slow = 0
  let wide = 2
  let high = 2
  const offset = () => {
    cam.clearViewOffset()
    if (cur.aside > 0.001) cam.setViewOffset(wide, high, -wide * 0.19 * cur.aside, 0, wide, high)
    cam.updateProjectionMatrix()
  }
  const arrange = () => {
    const L = (body.L = portrait ? TALL : WIDE)
    door.position.x = L.door
    candle.set(...L.candle)
    cnd.position.x = flame.position.x = candle.x
    cnd.position.z = flame.position.z = candle.z
    btn.position.set(...L.btn)
    rail.position.set(...L.rail)
    well.position.set(...L.well)
    lavs.forEach((l, i) => l.position.set(L.lav[0] + (i - 1) * 0.012, l.position.y, L.lav[2] + 0.01 - i * 0.008))
    SPOTS.door[0] = L.door
    SPOTS.bag = [L.bag[0] + (portrait ? 0.08 : 0.04), 0.93, L.bag[2] + 0.06]
    SPOTS.book = [L.book[0], 0.81, L.book[2] + 0.02]
    SPOTS.lav = [L.lav[0], 0.8, L.lav[2]]
    SPOTS.button = SPOTS.press = [L.btn[0], 0.82, L.btn[2]]
    SPOTS.chair = SPOTS.closer = [L.rail[0], 0.84, L.rail[2] - 0.06]
  }
  const size = () => {
    const r = cv.parentElement!.getBoundingClientRect()
    const w = Math.max(2, Math.round(r.width))
    const h = Math.max(2, Math.round(r.height))
    const dpr = Math.max(Math.min(1, devicePixelRatio || 1), Math.min(2, devicePixelRatio || 1) * ease)
    gl.setPixelRatio(dpr)
    gl.setSize(w, h, false)
    cam.aspect = w / h
    portrait = w / h < 0.95
    cam.fov = portrait ? 58 : 46
    wide = w
    high = h
    offset()
    arrange()
    U.uPx.value = (portrait ? 3.6 : 4.4) * dpr
    line.uniforms.uGrow.value = (portrait ? 2.4 : 2.5) / h
    mark.uniforms.uGrow.value = (portrait ? 7 : 9) / h
    thin.uniforms.uGrow.value = (portrait ? 3.6 : 4.2) / h
  }
  let raf = 0
  let last = performance.now()
  let shown = true
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const gap = now - last
    last = now
    slow = slow * 0.95 + Math.min(80, gap) * 0.05
    if (slow > 30 && ease > 0.5 && devicePixelRatio > 1) {
      ease *= 0.8
      slow = 16
      size()
    }
    if (!shown) return
    step(Math.min(0.05, gap / 1000))
    gl.render(scene, cam)
  }
  const io = new IntersectionObserver((e) => (shown = e[e.length - 1].isIntersecting))
  io.observe(cv)
  size()
  step(0.016)
  raf = requestAnimationFrame(loop)
  const ro = new ResizeObserver(size)
  ro.observe(cv.parentElement!)

  let row = 0
  const inkLines = (n: number) => {
    bg.strokeStyle = bg.fillStyle = '#fff'
    bg.lineWidth = 3.4
    bg.lineCap = 'round'
    for (let i = 0; i < n; i++) {
      if (row >= 26) {
        bg.fillStyle = '#000'
        bg.fillRect(0, 0, 1024, 640)
        bg.fillStyle = '#fff'
        row = 0
      }
      const y = 56 + (row % 13) * 44
      const x0 = row < 13 ? 50 : 556
      const wd = 330 + Math.random() * 80
      row++
      for (let x = x0; x < x0 + wd; x += 15) {
        for (let k = 2 + Math.floor(Math.random() * 5); k > 0 && x < x0 + wd; k--) {
          const s = 9 + Math.random() * 6
          const q = Math.random()
          bg.beginPath()
          if (q < 0.3) bg.arc(x + s / 2, y, s / 2, 0.4, 5.4)
          else if (q < 0.55) (bg.moveTo(x, y - s), bg.quadraticCurveTo(x + s * 1.3, y - s * 0.2, x + s * 0.2, y + s * 0.9))
          else if (q < 0.8) (bg.moveTo(x, y + s * 0.4), bg.lineTo(x + s * 0.5, y - s * 1.1), bg.lineTo(x + s * 0.9, y + s * 0.4))
          else (bg.moveTo(x, y), bg.bezierCurveTo(x + s, y - s * 1.6, x + s, y + s * 1.8, x + s * 1.4, y))
          bg.stroke()
          x += s + 3
        }
      }
    }
    map.needsUpdate = true
  }
  inkLines(9)

  let lit: THREE.Mesh[] = []
  return {
    pose,
    set(p, now) {
      Object.assign(pose, p)
      if (now) for (let i = 0; i < 160; i++) step(0.05)
      // without motion everything is already there, so the labels can be placed at once
      else if (reduced) for (let i = 0; i < 3; i++) step(0.016)
    },
    look: (x, y) => (look = [x, y]),
    onTap: (fn) => void (tap = fn),
    tick(sec) {
      for (let i = 0; i < sec * 60; i++) step(1 / 60)
      gl.render(scene, cam)
    },
    ink(n) {
      body.writing = 1.6
      inkLines(n)
    },
    fade: (v) => (U.uFade.value = v),
    at(id) {
      const s = SPOTS[id]
      if (!s) return null
      cam.updateMatrixWorld()
      tmp.set(...s)
      if (id === 'beak') tmp.set(0, -0.1, 0.32).applyMatrix4(head.matrixWorld)
      if (pose.view === 'back') tmp.z += id === 'chair' || id === 'closer' ? 0.12 : id === 'hands' ? 0.24 : 0
      tmp.project(cam)
      return [(tmp.x + 1) / 2, (1 - tmp.y) / 2]
    },
    glow(id) {
      lit.forEach((m) => m.parent?.remove(m))
      lit = []
      const add = (o: THREE.Object3D | undefined) => o?.traverse((m) => {
        if (!(m instanceof THREE.Mesh) || !m.userData.edge) return
        lit.push(m instanceof THREE.SkinnedMesh ? body.mine[lit.length ? 1 : 0].wear(m.geometry, markS) : new THREE.Mesh(m.geometry, id === 'lav' ? thin : mark))
      })
      const roots = id === 'hands' ? mine : id === 'lav' ? lavs : [things[id]]
      for (const r of roots) {
        const from = lit.length
        const homes: THREE.Object3D[] = []
        r?.traverse((m) => void (m instanceof THREE.Mesh && m.userData.edge && homes.push(m.parent!)))
        add(r)
        homes.forEach((h, i) => h.add(lit[from + i]))
      }
    },
    end() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      trash.forEach((g) => g.dispose())
      ;[mat, line, mark, thin, matS, lineS, markS, flame.material as THREE.Material, puff.material as THREE.Material].forEach((m) => m.dispose())
      map.dispose()
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}
