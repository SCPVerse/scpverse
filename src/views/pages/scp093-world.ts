// SCP-093: the other side. One camera at eye height, a sky, ground without end, and a few rooms under it.
// Everything is built here: no model, no texture file.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ball, limb, sculpt, tube } from './sdf-mesh'
import type { Hue } from './scp093-text'
import { fovOf } from '../../ui/look'

export type Place = 'blue' | 'tunnel' | 'green' | 'upstairs' | 'shelter' | 'office' | 'lift' | 'deck' | 'desk54' | 'red'
export interface Poi {
  id: string
  /** Where the tag hangs. */
  at: [number, number, number]
  /** Where you stand to use it; without it, you look from where you are. */
  stand?: [number, number]
  /** Height the eye rests on once there, when it is not the tag's. */
  gaze?: number
  /** Only seen from this near. */
  see?: number
  /** Only in the camera. */
  cam?: boolean
}
export interface World {
  enter(p: Place, at: [number, number, number], yaw: number): void
  place(): Place
  /** Radians to add. Nothing ever takes the eyes away from you. */
  look(dx: number, dy: number): void
  /** Asked at the start of every frame: metres to the right and ahead to walk in it. */
  hand(fn: (dt: number) => [number, number]): void
  /** Walks there by itself. `eyes`: nobody is turning the head, so the walk may. */
  walkTo(q: Poi, fast: boolean, eyes: boolean, done: () => void): void
  halt(): void
  busy(): boolean
  feed(on: boolean): void
  /** Screen place of a point, or null when it is behind you. */
  spot(at: [number, number, number]): [number, number, number] | null
  near(at: [number, number, number]): number
  /** How far a point is from the middle of the picture, or from a place on it (-1 to 1), across and up, in radians. */
  off(at: [number, number, number], x?: number, y?: number): [number, number]
  /** The rope is as long as it gets and you are pulling on it. */
  taut(): boolean
  /** How far to one side it is, in radians: left is below zero. */
  side(at: [number, number, number]): number
  /** Metres of rope laid so far. */
  rope(): number
  tie(on: boolean): void
  /** The rope is no longer where you left it. */
  corner(): void
  reel(fast: boolean, done: () => void): void
  giant(mode: 'off' | 'cross' | 'two' | 'turn' | 'deep'): void
  /** From now on the camera shows the ones nobody sees. */
  people(on: boolean): void
  /** How many are on the picture right now. */
  crowd(): number
  /** The first door on the left, down there. */
  door(open: boolean): void
  /** The last door, a hand open with somebody behind it. */
  seventh(open: boolean): void
  /** How far you have moved since this was last asked. */
  moved(): number
  heading(): number
  tick(fn: (dt: number, t: number) => void): void
  size(): void
  shot(): string
  end(): void
}

/** Where the hole is: with the hundred metres down and the tunnel, the three hundred of rope are just enough. */
export const HOLE = -166
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const col = (h: string) => new THREE.Color(h)
interface Mood { sky: string; low: string; sun: string; fog: string; dens: number; hemi: [string, string, number]; key: [string, number]; ground: [string, string]; grass: [string, string, number]; inside?: boolean }
const MOOD: Record<Place, Mood> = {
  blue: { sky: '#7f9db0', low: '#d9d6c6', sun: '#fff3d6', fog: '#d2d1c4', dens: 0.0042, hemi: ['#dfe8ee', '#8d8468', 2.1], key: ['#ffeccb', 1.5], ground: ['#8f8a5e', '#a39c70'], grass: ['#6d6a3e', '#c2b983', 0.42] },
  green: { sky: '#8ea3a0', low: '#e0dcc0', sun: '#ffe9b8', fog: '#d3d1b6', dens: 0.0046, hemi: ['#f0ecd8', '#6f6c48', 2.1], key: ['#ffe2ae', 1.8], ground: ['#7c7a48', '#938c58'], grass: ['#5c6236', '#b3ae70', 0.44] },
  upstairs: { sky: '#8ea3a0', low: '#e0dcc0', sun: '#ffe9b8', fog: '#d3d1b6', dens: 0.0016, hemi: ['#f0ecd8', '#6f6c48', 2.1], key: ['#ffe2ae', 1.8], ground: ['#7c7a48', '#938c58'], grass: ['#5c6236', '#b3ae70', 0.44] },
  tunnel: { sky: '#14171a', low: '#14171a', sun: '#14171a', fog: '#1b2124', dens: 0.026, hemi: ['#b4c4cb', '#4a463e', 1.5], key: ['#ffd9a0', 0.4], ground: ['#4a4d4b', '#55585a'], grass: ['#000000', '#000000', 0], inside: true },
  shelter: { sky: '#17130e', low: '#17130e', sun: '#17130e', fog: '#1d1710', dens: 0.03, hemi: ['#e6dac0', '#4d463a', 1.25], key: ['#ffca7a', 0.7], ground: ['#4d453a', '#5a5143'], grass: ['#000000', '#000000', 0], inside: true },
  office: { sky: '#d9d5c4', low: '#d9d5c4', sun: '#d9d5c4', fog: '#cfcab6', dens: 0.017, hemi: ['#fffbea', '#8f8976', 2.3], key: ['#fff6dc', 0.7], ground: ['#8b8a80', '#96958a'], grass: ['#000000', '#000000', 0], inside: true },
  desk54: { sky: '#d9d5c4', low: '#d9d5c4', sun: '#d9d5c4', fog: '#8f8b7c', dens: 0.05, hemi: ['#e9e2c8', '#57523f', 1.3], key: ['#fff6dc', 0.4], ground: ['#6f6e66', '#7a7970'], grass: ['#000000', '#000000', 0], inside: true },
  lift: { sky: '#24262a', low: '#24262a', sun: '#24262a', fog: '#33363a', dens: 0.03, hemi: ['#f0f0ea', '#55585c', 1.9], key: ['#ffffff', 0.6], ground: ['#4a4c50', '#55585c'], grass: ['#000000', '#000000', 0], inside: true },
  deck: { sky: '#0c1416', low: '#0c1416', sun: '#0c1416', fog: '#142022', dens: 0.0075, hemi: ['#a9c4c2', '#26302f', 1.5], key: ['#d6fff0', 0.8], ground: ['#3b4444', '#424c4c'], grass: ['#000000', '#000000', 0], inside: true },
  red: { sky: '#2a0c08', low: '#2a0c08', sun: '#2a0c08', fog: '#3a120b', dens: 0.028, hemi: ['#ffb9a0', '#5a1a10', 1.7], key: ['#ffe4d4', 1.1], ground: ['#7c2a1c', '#8d3322'], grass: ['#000000', '#000000', 0], inside: true },
}

/** Boxes and cylinders melted into one mesh, darker near the floor. */
class Kit {
  private g: THREE.BufferGeometry[] = []
  put(geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) {
    const q = geo.index ? geo.toNonIndexed() : geo
    q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z))
    const p = q.attributes.position
    const c = col(color)
    const a = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const s = (0.7 + 0.3 * Math.min(1, Math.max(0, p.getY(i)) / 1.3)) * (0.96 + 0.08 * rnd(Math.round(p.getX(i) * 9) + Math.round(p.getZ(i) * 7)))
      a.set([c.r * s, c.g * s, c.b * s], i * 3)
    }
    q.setAttribute('color', new THREE.BufferAttribute(a, 3))
    q.deleteAttribute('uv')
    this.g.push(q)
    return this
  }
  box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, ry = 0) { return this.put(new THREE.BoxGeometry(w, h, d), color, x, y, z, ry) }
  cyl(r0: number, r1: number, h: number, color: string, x: number, y: number, z: number, n = 14) { return this.put(new THREE.CylinderGeometry(r0, r1, h, n), color, x, y, z) }
  done(mat: THREE.Material) { return new THREE.Mesh(mergeGeometries(this.g), mat) }
}
const FOG = `uniform vec3 uFog;uniform float uDens;vec3 fogged(vec3 c,float d){float f=1.-exp(-uDens*uDens*d*d);return mix(c,uFog,f);}`
const NOISE = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`

export function makeWorld(cv: HTMLCanvasElement, hue: Hue, restless: number, calm: boolean): World {
  // asked for here so that a browser without it is told in words, with nothing thrown in the console
  const context = cv.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false })
  if (!context) throw new Error('no webgl2')
  const gl = new THREE.WebGLRenderer({ canvas: cv, context, antialias: true })
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(62, 1, 0.08, 4000)
  cam.rotation.order = 'YXZ'
  const fog = new THREE.FogExp2(0xffffff, 0.004)
  scene.fog = fog
  const hemi = new THREE.HemisphereLight()
  const key = new THREE.DirectionalLight()
  key.position.set(-60, 34, -70)
  scene.add(hemi, key)
  const u = { uFog: { value: col('#fff') }, uDens: { value: 0.004 }, uT: { value: 0 }, uSky: { value: col('#fff') }, uLow: { value: col('#fff') }, uSun: { value: col('#fff') }, uA: { value: col('#fff') }, uB: { value: col('#fff') }, uGa: { value: col('#fff') }, uGb: { value: col('#fff') }, uTall: { value: 0.4 }, uCam: { value: new THREE.Vector3() }, uBare: { value: -1e4 }, uBox: { value: new THREE.Vector4(0, 0, 0, 0) }, uWind: { value: calm ? 0.12 : 0.35 + restless * 0.9 }, uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uTill: { value: new THREE.Vector4(9999, 0, 0, 0) } }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 18), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vP;uniform vec3 uSky,uLow,uSun;uniform float uT;${FOG}${NOISE}void main(){vec3 d=normalize(vP);float y=max(0.,d.y);vec3 c=mix(uLow,uSky,pow(smoothstep(0.,.75,y),.62));vec2 q=d.xz/(y+.16);float n=fb(q*vec2(.55,1.5)+vec2(uT*.004,0.));float n2=fb(q*vec2(1.5,3.6)+9.);c=mix(c,mix(uLow,vec3(1.),.35),smoothstep(.46,.78,n*.75+n2*.3)*.62*smoothstep(.0,.12,y));vec3 s=normalize(vec3(-60.,16.,-70.));float g=max(0.,dot(d,s));c+=uSun*(pow(g,700.)*.7+pow(g,26.)*.26+pow(g,5.)*.1);c=mix(uFog,c,smoothstep(-.005,.09,d.y));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }))
  sky.renderOrder = -1
  scene.add(sky)
  const land = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 vP;uniform vec3 uA,uB,uCam;uniform float uBare;uniform vec4 uHole,uTill;${FOG}${NOISE}void main(){if(uHole.w>0.&&length(vP.xz-uHole.xy)+.7*ns(vP.xz*1.4)+.16*ns(vP.xz*6.)<uHole.z)discard;float d=distance(vP,uCam);float n=fb(vP.xz*.045);float n3=fb(vP.xz*.0065+3.);vec3 c=mix(uA,uB,smoothstep(.3,.7,n));c*=.8+.42*n3;c*=mix(1.,.82+.36*ns(vP.xz*2.7),smoothstep(60.,5.,d));float b=smoothstep(uBare+16.,uBare-4.,vP.z+6.*n);vec3 e=mix(vec3(.31,.245,.17),vec3(.40,.33,.24),fb(vP.xz*.35));e*=mix(1.,.72+.56*ns(vP.xz*13.)*(.6+.8*ns(vP.xz*31.)),smoothstep(34.,3.,d));c=mix(c,e*(.85+.3*ns(vP.xz*4.)),b);vec2 tq=uTill.zw-abs(vP.xz-uTill.xy)+2.4*(ns(vP.xz*.5)-.5);float ti=smoothstep(0.,1.8,min(tq.x,tq.y));float fu=.5+.5*sin(vP.x*5.2+ns(vP.xz*.35)*1.4);vec3 so=mix(vec3(.16,.12,.085),vec3(.40,.32,.23),mix(.55,fu,smoothstep(120.,18.,d)));so*=.84+.32*ns(vP.xz*5.)*(.7+.6*ns(vP.xz*17.));c=mix(c,so,ti*.94);gl_FragColor=vec4(fogged(c,d),1.);
#include <colorspace_fragment>
}` }))
  scene.add(land)

  // ---- the grass: one patch that follows you and never ends
  const SPAN = 76
  const clump = new THREE.BufferGeometry()
  {
    const v: number[] = []
    const w: number[] = []
    for (let i = 0; i < 6; i++) {
      const a = rnd(i) * 6.28
      const ox = (rnd(i + 9) - 0.5) * 0.7
      const oz = (rnd(i + 19) - 0.5) * 0.7
      const h = 0.65 + rnd(i + 29) * 0.5
      const s = 0.017
      const cx = Math.cos(a) * s
      const cz = Math.sin(a) * s
      const lx = Math.cos(a + 1.2) * 0.16 * h
      const lz = Math.sin(a + 1.2) * 0.16 * h
      const push = (x: number, y: number, z: number, t: number) => (v.push(x, y, z), w.push(t))
      const mid = 0.6
      const M = [ox + lx * 0.35, h * mid, oz + lz * 0.35]
      const E = [ox + lx, h, oz + lz]
      push(ox - cx, 0, oz - cz, 0), push(ox + cx, 0, oz + cz, 0), push(M[0] + cx * 0.8, M[1], M[2] + cz * 0.8, mid)
      push(ox - cx, 0, oz - cz, 0), push(M[0] + cx * 0.8, M[1], M[2] + cz * 0.8, mid), push(M[0] - cx * 0.8, M[1], M[2] - cz * 0.8, mid)
      const f = 0.8
      push(M[0] - cx * f, M[1], M[2] - cz * f, mid), push(M[0] + cx * f, M[1], M[2] + cz * f, mid), push(E[0], E[1], E[2], 1)
    }
    clump.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    clump.setAttribute('w', new THREE.Float32BufferAttribute(w, 1))
  }
  const N = innerWidth < 700 ? 9000 : 17000
  const field = new THREE.InstancedBufferGeometry()
  field.setAttribute('position', clump.attributes.position)
  field.setAttribute('w', clump.attributes.w)
  const off = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) off.set([rnd(i) * SPAN, rnd(i + 0.37) * SPAN, 0.7 + rnd(i + 0.71) * 0.6], i * 3)
  field.setAttribute('off', new THREE.InstancedBufferAttribute(off, 3))
  field.instanceCount = N
  const grass = new THREE.Mesh(field, new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide,
    vertexShader: `attribute float w;attribute vec3 off;uniform float uT,uTall,uBare,uWind;uniform vec3 uCam;uniform vec4 uBox,uTill;varying float vW,vD,vR;${NOISE}void main(){vec2 o=off.xy+floor((uCam.xz-off.xy)/${SPAN}.+.5)*${SPAN}.;float d=distance(o,uCam.xz);float k=off.z*smoothstep(${SPAN / 2}.,${SPAN / 2 - 12}.,d);k*=smoothstep(.5,2.6,d);k*=smoothstep(uBare-4.,uBare+14.,o.y+6.*fb(o*.045));vec2 b=abs(o-uBox.xy)-uBox.zw;k*=smoothstep(-.1,1.6,max(b.x,b.y));vec2 tb=abs(o-uTill.xy)-uTill.zw;k*=smoothstep(-1.4,1.2,max(tb.x,tb.y)+1.6*(h2(o)-.5));float wv=sin(uT*1.7+o.x*.21+o.y*.13+ns(o*.09)*6.)*.6+sin(uT*3.1+o.x*.9)*.25;vec3 p=position;p.y*=uTall;p*=vec3(1.,1.,1.)*k;p.xz+=vec2(.75,.35)*wv*uWind*w*w*uTall*.42*k;p.xz+=o;vW=w;vD=d;vR=rand(o);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`.replace('rand(o)', 'h2(o)'),
    fragmentShader: `uniform vec3 uGa,uGb;varying float vW,vD,vR;${FOG}void main(){vec3 c=mix(uGa,uGb,vW*vW)*(.82+.36*vR);gl_FragColor=vec4(fogged(c,vD),1.);
#include <colorspace_fragment>
}` }))
  grass.frustumCulled = false
  scene.add(grass)

  // ------------------------------------------------ things
  const matte = new THREE.MeshLambertMaterial({ vertexColors: true })
  const glow = (h: string) => new THREE.MeshBasicMaterial({ color: h, fog: false })
  const set = new Map<string, THREE.Group>()
  const part = (id: string) => { const g = new THREE.Group(); g.visible = false; set.set(id, g); scene.add(g); return g }
  const soft = (inner: string, outer: string) => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const q = c.getContext('2d')!
    const g = q.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, inner)
    g.addColorStop(1, outer)
    q.fillStyle = g
    q.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }
  // the way home: a sheet of the test room standing in the open
  const homeTex = () => {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 224
    const q = c.getContext('2d')!
    q.fillStyle = '#e9efec'
    q.fillRect(0, 0, 128, 224)
    q.fillStyle = '#cdd6d2'
    for (let y = 0; y < 150; y += 25) for (let i = 0; i < 6; i++) q.strokeStyle = '#bcc7c2', q.strokeRect(i * 25, y, 25, 25)
    q.fillStyle = '#9aa5a1'
    q.fillRect(0, 150, 128, 74)
    q.fillStyle = '#5c6664'
    q.fillRect(18, 132, 92, 9)
    q.fillRect(26, 141, 6, 60)
    q.fillRect(96, 141, 6, 60)
    q.fillStyle = '#ffffff'
    q.fillRect(34, 8, 60, 14)
    q.fillStyle = '#ff6a13'
    q.fillRect(60, 141, 5, 83)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  const mirror = new THREE.Group()
  mirror.add(new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.2), new THREE.MeshBasicMaterial({ map: homeTex(), side: THREE.DoubleSide, fog: false })))
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft('rgba(255,255,255,.75)', 'rgba(255,255,255,0)'), depthWrite: false, fog: false }))
  halo.scale.set(5.4, 6.4, 1)
  mirror.add(halo)
  mirror.position.set(0, 1.12, 1.4)
  scene.add(mirror)

  /** Bare earth: a sheet of points pushed about, lit by its own folds. */
  const earth = (nu: number, nv: number, at: (u: number, v: number) => [number, number, number], shade: (u: number, v: number) => number, side: THREE.Side = THREE.DoubleSide) => {
    const g = new THREE.PlaneGeometry(1, 1, nu, nv)
    const p = g.attributes.position
    const c = new Float32Array(p.count * 3)
    const [A, B] = [col('#5b4734'), col('#8b7253')]
    for (let i = 0; i < p.count; i++) {
      const uu = p.getX(i) + 0.5
      const vv = 0.5 - p.getY(i)
      p.setXYZ(i, ...at(uu, vv))
      const q = A.clone().lerp(B, rnd(Math.round(uu * nu) + Math.round(vv * nv) * 77)).multiplyScalar(shade(uu, vv))
      c.set([q.r, q.g, q.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3))
    g.computeVertexNormals()
    return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side }))
  }
  const makeBlue = () => {
    // dug by hand: no two sides alike, long gouges down the walls, and what came out thrown to one side
    const g = part('blue')
    const deep2 = 15
    const wall = earth(56, 26, (a, v) => {
      const t = a * Math.PI * 2
      const q = Math.round(a * 56) % 56
      const r = 3.42 + 0.16 * rnd(q) + 0.2 * Math.sin(t * 3 + 1) + (v > 0.02 ? (rnd(q * 3 + Math.floor(v * 7) * 11) - 0.5) * 0.34 : 0) - v * 0.5
      return [Math.cos(t) * r, 0.02 - v * deep2, Math.sin(t) * r]
    }, (a, v) => Math.max(0.02, 1.05 - v * 1.9) * (rnd(Math.floor(a * 56) * 5 + 2) > 0.62 ? 0.72 : 1))
    const k = new Kit()
    for (let i = 0; i < 120; i++) {
      // clods round the edge, and the heap
      const heap = i > 52
      const t = heap ? 0.5 + rnd(i) * 0.95 : rnd(i) * 6.283
      const r = heap ? 5.3 + rnd(i + 3) * 3.4 : 3.75 + rnd(i + 3) * 1.1
      const z = (heap ? 0.34 : 0.13) * (0.5 + rnd(i + 6))
      const y = heap ? Math.max(0, 1.05 - Math.abs(r - 7) * 0.62 - Math.abs(t - 0.97) * 1.3) * rnd(i + 8) : 0.02
      k.put(new THREE.IcosahedronGeometry(z, 0).scale(1.3, 0.75, 1), ['#6b543c', '#5b4632', '#7c6449'][i % 3], Math.cos(t) * r, y, Math.sin(t) * r, rnd(i) * 6)
    }
    const m = k.done(matte)
    const heap = earth(18, 12, (a, v) => {
      const x2 = (a - 0.5) * 7
      const z2 = (v - 0.5) * 4.6
      const e = Math.max(0, 1 - (x2 * x2) / 11.5 - (z2 * z2) / 5)
      return [x2, e * 1.15 + (e ? rnd(Math.round(a * 18) * 9 + Math.round(v * 12)) * 0.2 : -0.1), z2]
    }, () => 1)
    heap.position.set(4.1, -0.04, 5.9)
    heap.rotation.y = 0.55
    const top = new THREE.Group()
    top.position.set(0, 0, HOLE)
    top.add(wall, m, heap)
    g.add(top)
  }
  let door1: THREE.Group | null = null
  let door7: THREE.Group | null = null
  let face7: THREE.Mesh | null = null
  const labels: THREE.Mesh[] = []
  let [want1, want7] = [0, 0]
  const makeTunnel = () => {
    const g = part('tunnel')
    const k = new Kit()
    const c = '#8b918f'
    const HI = -6.2
    // the first metres are only dirt, with the rope coming down out of the dark
    g.add(earth(26, 26, (a, v) => {
      const t = a * Math.PI
      const [i, j] = [Math.round(a * 26), Math.round(v * 26)]
      const e = i % 26 && j < 26 ? (rnd(i * 31 + j * 7) - 0.5) * 0.3 : 0
      return [-Math.cos(t) * (1.78 + e), Math.pow(Math.sin(t), 0.55) * (2.62 + e) - 0.02, 1.9 - v * (1.9 - HI)]
    }, (_, v) => 0.62 + 0.38 * v))
    g.add(earth(14, 10, (a, v) => { const [i, j] = [Math.round(a * 14), Math.round(v * 10)]; return [(a - 0.5) * 4, 2.8 - v * 2.9, 1.72 - rnd(i * 13 + j) * 0.26] }, () => 0.62))
    g.add(earth(14, 26, (a, v) => { const [i, j] = [Math.round(a * 14), Math.round(v * 26)]; return [(a - 0.5) * 3.7, rnd(i * 17 + j * 3) * 0.07 - 0.03 - (v > 0.94 ? 0.06 : 0), 1.9 - v * (1.9 - HI + 0.3)] }, (_, v) => 0.6 + 0.4 * v))
    const shaft = new THREE.Mesh(new THREE.CircleGeometry(0.8, 26).rotateX(Math.PI / 2), glow('#0b0a08'))
    shaft.position.set(0.2, 2.45, 0.75)
    const day = new THREE.Mesh(new THREE.CircleGeometry(0.07, 18).rotateX(Math.PI / 2), glow('#dbe6ea'))
    day.position.set(0.17, 2.44, 0.7)
    const line = new THREE.Mesh(mergeGeometries([new THREE.CylinderGeometry(0.02, 0.02, 2.5, 8).translate(0.3, 1.22, 0.75), ...[0, 1, 2].map((i) => new THREE.TorusGeometry(0.24 - i * 0.03, 0.02, 6, 24).rotateX(Math.PI / 2).translate(0.42, 0.05 + i * 0.035, 0.7))]), new THREE.MeshLambertMaterial({ color: '#ff6a13', emissive: '#a83a00', emissiveIntensity: 0.55 }))
    g.add(shaft, day, line)
    // and then somebody poured concrete. Three doors a side; the first on the left is the one with a key in it
    const L0 = HI
    const L1 = -26
    const wall = (x: number, z0: number, z1: number, y = 1.4, h = 3) => k.box(0.3, h, z0 - z1, c, x, y, (z0 + z1) / 2)
    k.box(3.4, 0.2, L0 - L1, '#6d7270', 0, -0.1, (L0 + L1) / 2).box(3.4, 0.2, L0 - L1, '#5d6260', 0, 2.8, (L0 + L1) / 2)
    wall(1.7, L0, L1)
    wall(-1.7, L0, -8.45)
    wall(-1.7, -9.55, L1)
    wall(-1.7, -8.45, -9.55, 2.5, 0.8)
    for (let i = 0; i < 6; i++) for (const e of [-1, 1]) k.box(0.16, 2.8, 0.22, '#767c7a', e * 1.5, 1.4, -6.35 - i * 3.75)
    for (const z of [-9, -14.5, -20]) for (const e of [-1, 1]) {
      k.box(0.2, 0.12, 1.34, '#3f4a4c', e * 1.52, 2.2, z).box(0.2, 2.2, 0.12, '#3f4a4c', e * 1.52, 1.1, z - 0.61).box(0.2, 2.2, 0.12, '#3f4a4c', e * 1.52, 1.1, z + 0.61)
      if (e > 0 || z !== -9) { k.box(0.16, 2.1, 1.1, '#54666a', e * 1.55, 1.05, z); if (e > 0 || z !== -14.5) k.box(0.1, 0.07, 0.24, '#c8cdc8', e * 1.44, 1.05, z + 0.34); else k.box(0.03, 0.1, 0.1, '#4a321f', e * 1.46, 1.05, z + 0.38) }
    }
    // the end: the seventh door, and shop shelves gone to rust in front of it
    k.box(1.1, 3, 0.3, c, -1.17, 1.4, L1).box(1.1, 3, 0.3, c, 1.17, 1.4, L1).box(1.4, 0.7, 0.3, c, 0, 2.5, L1)
    const R = ['#7a4a2c', '#8c5a34', '#5f4636', '#6b6a66']
    for (const [x, z, lean, ry] of [[-0.75, -24.9, 0.34, 0.3], [0.2, -25.3, -0.62, -0.5]]) {
      const q = new THREE.Group()
      for (const px of [-0.55, 0.55]) for (const pz of [-0.2, 0.2]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.7, 0.05)); e.position.set(px, 0.85, pz); q.add(e) }
      for (let j = 0; j < 4; j++) { const e = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.44)); e.position.set(0, 0.12 + j * 0.5, 0); e.rotation.z = (rnd(j + x) - 0.5) * 0.3; q.add(e) }
      q.position.set(x, 0, z)
      q.rotation.set(0, ry, lean)
      q.updateMatrixWorld(true)
      q.children.forEach((e, i) => { const m = e as THREE.Mesh; const o = new THREE.Vector3(); const f = new THREE.Quaternion(); const t = new THREE.Vector3(); m.matrixWorld.decompose(o, f, t); const v = new THREE.Euler().setFromQuaternion(f); k.put(m.geometry, R[i % 4], o.x, o.y, o.z, v.y, v.x, v.z) })
    }
    for (let i = 0; i < 9; i++) k.put(new THREE.BoxGeometry(0.5 + rnd(i) * 0.6, 0.03, 0.3), R[i % 4], -0.9 + rnd(i + 2) * 1.7, 0.04 + rnd(i + 5) * 0.3, -24.6 - rnd(i + 7) * 1, rnd(i) * 3, 0, (rnd(i + 9) - 0.5) * 0.7)
    // the room: clean walls, a clean floor, and a ceiling nobody could clean
    const W = '#b9b6aa'
    k.box(4.7, 0.2, 5.2, '#85847c', -4.2, -0.1, -9.1).box(4.7, 0.2, 5.2, '#6a5a46', -4.2, 2.8, -9.1).box(0.2, 3, 5.2, W, -6.6, 1.4, -9.1).box(4.7, 3, 0.2, W, -4.2, 1.4, -6.5).box(4.7, 3, 0.2, W, -4.2, 1.4, -11.7).box(0.06, 3, 1.95, W, -1.88, 1.4, -7.48).box(0.06, 3, 2.05, W, -1.88, 1.4, -10.57)
    for (let i = 0; i < 4; i++) k.box(0.95, 0.05, 2 - i * 0.08, ['#6b7b8c', '#8a6f58', '#5f6b58', '#9a8f7c'][i], -5.95 + rnd(i) * 0.08, 0.04 + i * 0.05, -10.4 + rnd(i + 2) * 0.1, (rnd(i + 4) - 0.5) * 0.12)
    k.box(0.6, 0.12, 0.36, '#d8d0ba', -5.95, 0.27, -11.2, 0.1).box(0.26, 0.05, 0.34, '#3a3a38', -5.1, 0.03, -10.6, 0.4)
    const crate = (x: number, z: number) => { for (const [w2, d2, px, pz] of [[0.04, 0.6, -0.42, 0], [0.04, 0.6, 0.42, 0], [0.84, 0.04, 0, -0.3], [0.84, 0.04, 0, 0.3]]) k.box(w2, 0.32, d2, '#8d6a42', x + px, 0.17, z + pz); k.box(0.84, 0.03, 0.6, '#6d5232', x, 0.03, z) }
    crate(-5.6, -7.2)
    crate(-4.3, -7.05)
    for (let i = 0; i < 7; i++) k.cyl(0.045, 0.05, 0.24, '#9fb3b4', -4.6 + (i % 4) * 0.19, 0.19, -7.15 + Math.floor(i / 4) * 0.2, 8).cyl(0.018, 0.02, 0.06, '#5c6f78', -4.6 + (i % 4) * 0.19, 0.34, -7.15 + Math.floor(i / 4) * 0.2, 6)
    for (let i = 0; i < 9; i++) k.box(0.3 + rnd(i) * 0.12, 0.26 + rnd(i + 4) * 0.12, 0.012, i === 4 ? '#f0ead6' : '#b9ab86', -4.55 + (i % 3) * 0.55 + rnd(i) * 0.1, 1.98 - Math.floor(i / 3) * 0.36, -11.58 + i * 0.002)
    for (let i = 0; i < 14; i++) k.box(0.07 + rnd(i) * 0.08, 0.012, 0.06, '#b9ab86', -4.7 + rnd(i + 3) * 1.5, 0.01, -11.5 + rnd(i + 6) * 0.4, rnd(i) * 3)
    g.add(k.done(matte))
    const muck = earth(28, 30, (a, v) => { const n = rnd(Math.round(a * 28) * 5 + Math.round(v * 30) * 41); const q = 0.5 + 0.5 * Math.sin(a * 11 + v * 5) * Math.cos(v * 13 - a * 4); return [-6.5 + a * 4.62, 2.69 - q * q * 0.17 - (n > 0.93 ? 0.2 * n : n * 0.05), -6.6 - v * 5] }, () => 0.5)
    ;(muck.material as THREE.MeshLambertMaterial).color.set('#c98d5c')
    g.add(muck)
    // what is written on the boxes reads one way to you and another on the picture
    const lab = (words: boolean) => {
      const q0 = document.createElement('canvas')
      q0.width = 128
      q0.height = 176
      const q = q0.getContext('2d')!
      q.fillStyle = '#c96f2e'
      q.fillRect(0, 0, 128, 176)
      q.fillStyle = '#f3e7c6'
      q.fillRect(0, 34, 128, 44)
      q.fillStyle = '#5a2c18'
      if (words) q.font = '800 30px "Sofia Sans", Arial, sans-serif', (q.textAlign = 'center'), q.fillText('CEREAL', 64, 67)
      else { q.lineWidth = 5; q.strokeStyle = '#5a2c18'; q.beginPath(); for (let x = 14; x < 114; x += 3) q.lineTo(x, 56 + Math.sin(x * 0.42) * 10 * Math.sin(x * 0.13 + 1)); q.stroke() }
      q.beginPath()
      q.ellipse(64, 126, 34, 16, 0, 0, 7)
      q.fillStyle = '#f3e7c6'
      q.fill()
      const t = new THREE.CanvasTexture(q0)
      t.colorSpace = THREE.SRGBColorSpace
      return t
    }
    for (const words of [true, false]) {
      const m = new THREE.Mesh(mergeGeometries([0, 1, 2].map((i) => new THREE.BoxGeometry(0.09, 0.36, 0.25).rotateZ(i === 2 ? -0.16 : 0).translate(-5.82 + i * 0.17, 0.27, -7.3 + (i % 2) * 0.16))), new THREE.MeshLambertMaterial({ map: lab(words) }))
      m.visible = words
      labels.push(m)
      g.add(m)
    }
    const leaf2 = (x: number, z: number, ry: number, w2: number, key2: boolean) => {
      const q = new THREE.Group()
      const d = new Kit().box(w2, 2.12, 0.09, '#54666a', w2 / 2, 1.06, 0)
      if (key2) d.box(0.12, 0.2, 0.13, '#8d9693', w2 - 0.14, 1.05, 0).box(0.03, 0.035, 0.24, '#d9b44a', w2 - 0.14, 1.03, 0)
      else d.box(0.22, 0.06, 0.16, '#c8cdc8', w2 - 0.2, 1.05, 0)
      q.add(d.done(matte))
      q.position.set(x, 0, z)
      q.rotation.y = ry
      g.add(q)
      return q
    }
    door1 = leaf2(-1.62, -9.53, -Math.PI / 2, 1.06, true)
    door7 = leaf2(-0.62, L1, 0, 1.24, false)
    const night = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.6), new THREE.MeshBasicMaterial({ color: '#040505', side: THREE.BackSide, fog: false }))
    night.position.set(0, 1.2, L1 - 0.96)
    // out of focus, on a bad camera: just enough shadow where the eyes and the mouth go for it to be a face
    const fc = document.createElement('canvas')
    fc.width = 64; fc.height = 96
    const fx = fc.getContext('2d')!
    const blot = (x: number, y: number, rx: number, ry: number, c0: string, c1: string) => {
      fx.save(); fx.translate(x, y); fx.scale(rx, ry)
      const r = fx.createRadialGradient(0, 0, 0.1, 0, 0, 1)
      r.addColorStop(0, c0); r.addColorStop(1, c1)
      fx.fillStyle = r; fx.fillRect(-1, -1, 2, 2); fx.restore()
    }
    blot(32, 46, 27, 44, 'rgba(212,204,190,.95)', 'rgba(160,152,140,0)')
    for (const x of [19, 44]) blot(x, 38, 11, 12, 'rgba(8,9,11,1)', 'rgba(14,16,18,0)')
    blot(32, 55, 4, 9, 'rgba(70,66,60,.5)', 'rgba(70,66,60,0)')
    blot(32, 70, 13, 8, 'rgba(10,10,12,.95)', 'rgba(20,20,20,0)')
    const fm = new THREE.CanvasTexture(fc)
    fm.colorSpace = THREE.SRGBColorSpace
    const pale = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.56), new THREE.MeshBasicMaterial({ map: fm, transparent: true, depthWrite: false, fog: false }))
    pale.position.set(0.53, 1.8, L1 - 0.3) // over the top of the beds, or they hide half of it
    pale.visible = false
    pale.layers.set(1)
    face7 = pale
    g.add(night, pale)
    const on2: [number, number][] = []
    for (const z of [-8, -11.6, -18.8, -22.4]) on2.push([0, z])
    const tubes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.06, 1.3), glow('#fff4d8'), on2.length)
    on2.forEach(([x, z], i) => tubes.setMatrixAt(i, new THREE.Matrix4().setPosition(x, 2.67, z)))
    const dead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 1.3), new THREE.MeshLambertMaterial({ color: '#4c5150' }))
    dead.position.set(0.05, 2.64, -15.2)
    dead.rotation.z = 0.2
    const lamp2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.3), glow('#fff4d8'))
    lamp2.position.set(-3.4, 2.42, -9)
    g.add(tubes, dead, lamp2)
    for (const [x, y, z, i, d] of [[0, 2.4, -9.6, 15, 13], [0, 2.4, -20.4, 15, 13], [-3.4, 2.2, -9, 9, 8], [0.2, 1.9, -0.6, 5, 8]]) { const l = new THREE.PointLight(y < 2 ? '#dfe6e6' : '#ffe0ab', i, d, 1.5); l.position.set(x, y, z); g.add(l) }
  }
  const makeFarm = () => {
    const g = part('green')
    const k = new Kit()
    const W = '#c9c0ab'
    // the house, 11 by 8, two floors
    k.box(11, 6.2, 8, W, 0, 3.1, 0)
    for (let i = 1; i < 15; i++) k.box(11.06, 0.035, 8.06, '#a89f8a', 0, i * 0.41, 0)
    const roof = new THREE.CylinderGeometry(0.01, 5.6, 3.1, 4, 1)
    k.put(roof.scale(1.52, 1, 1.12).rotateY(0), '#5a4d45', 0, 7.7, 0, Math.PI / 4)
    k.box(1, 2.6, 1, '#7d6358', 3.4, 8.2, 1.2)
    for (const [px, py] of [[-3.6, 1.9], [3.6, 1.9], [-3.6, 4.7], [0, 4.7], [3.6, 4.7]]) k.box(1.3, 1.5, 0.12, '#efe8d6', px, py, 4.02).box(1.06, 1.26, 0.14, '#1d2426', px, py, 4.03).box(0.06, 1.26, 0.16, '#efe8d6', px, py, 4.04).box(1.06, 0.06, 0.16, '#efe8d6', px, py, 4.04)
    for (const [pz, py] of [[-2, 1.9], [2, 1.9], [0, 4.7]]) k.box(0.12, 1.5, 1.3, '#efe8d6', -5.52, py, pz).box(0.14, 1.26, 1.06, '#1d2426', -5.53, py, pz)
    k.box(1.2, 2.3, 0.1, '#7b3b2c', 0, 1.15, 4.04).box(4.4, 0.18, 2.2, '#8a7c66', 0, 0.28, 5).box(4.8, 0.14, 2.6, '#5a4d45', 0, 2.75, 5.1)
    for (const px of [-2, 2]) k.box(0.16, 2.6, 0.16, '#efe8d6', px, 1.4, 5.9)
    // the cellar doors, on the left side
    k.box(1.7, 0.7, 2.3, '#9c8f79', -6.4, 0.32, 1.2).box(0.8, 0.06, 2, '#14110d', -6.75, 0.68, 1.2).put(new THREE.BoxGeometry(0.85, 0.08, 2.1), '#6d4a33', -6.0, 0.74, 1.2, 0, 0, 0.1).put(new THREE.BoxGeometry(0.85, 0.07, 2.1), '#5b3d2a', -8.6, 0.09, 2.3, 0.7, 0.03, 0.04)
    const h = k.done(matte)
    h.name = 'house'
    h.position.set(26, 0, -92)
    h.rotation.y = -0.22
    const s = new Kit()
    // what the weather left of it: a post off its line, one arm, rags and a sack
    s.put(new THREE.BoxGeometry(0.1, 2.1, 0.1).translate(0, 1.05, 0), '#5f4f3b', 0, -0.05, 0, 0, 0.07, -0.13).put(new THREE.BoxGeometry(1.25, 0.08, 0.08).translate(0.42, 0, 0), '#5f4f3b', 0.2, 1.62, 0.1, 0, 0, -0.24).put(new THREE.BoxGeometry(0.5, 0.08, 0.08), '#6a5943', -0.62, 0.05, 0.5, 0.8, 0, 0.05)
    for (let i = 0; i < 16; i++) { const h = 0.24 + rnd(i) * 0.62; s.put(new THREE.PlaneGeometry(0.07 + rnd(i + 3) * 0.13, h, 1, 3).translate(0, -h / 2, 0).toNonIndexed(), ['#3a3b39', '#4b4438', '#2f3130', '#5a5142'][i % 4], -0.24 + i * 0.105, 1.68 - i * 0.022, 0.12 + (i % 3) * 0.03, (rnd(i + 5) - 0.5) * 0.9, (rnd(i + 6) - 0.5) * 0.3, (rnd(i + 7) - 0.5) * 0.34) }
    s.put(new THREE.SphereGeometry(0.17, 10, 8).scale(1, 0.72, 0.85), '#8c7a58', 0.27, 1.99, 0.12, 0, 0.5, -0.5).put(new THREE.ConeGeometry(0.1, 0.22, 7), '#7a6a4c', 0.35, 1.84, 0.14, 0, 0, 2.6)
    for (let i = 0; i < 10; i++) s.put(new THREE.BoxGeometry(0.014, 0.16 + rnd(i) * 0.14, 0.014).translate(0, -0.08, 0), '#8f7d50', 1.12 + (rnd(i + 4) - 0.5) * 0.12, 1.36, 0.1, 0, 0, (rnd(i + 2) - 0.5) * 1.2).put(new THREE.BoxGeometry(0.26, 0.012, 0.016), '#8f7d50', (rnd(i) - 0.5) * 1.3, 0.05, 0.3 + rnd(i + 8) * 0.8, rnd(i) * 3)
    const sc = s.done(matte)
    sc.position.set(-7, 0, -34)
    sc.rotation.y = 0.35
    g.add(h, sc)
    // the city, four kilometres off
    const c = new Kit()
    for (let i = 0; i < 74; i++) { const a = i - 37; const hh = (30 + rnd(i) * 90) * Math.exp(-(a * a) / 420) + 12; c.box(13 + rnd(i + 2) * 12, hh * 1.5, 14, i % 3 ? '#7f8683' : '#747b7b', a * 13 + rnd(i + 5) * 8, hh * 0.75, -rnd(i + 7) * 90) }
    c.box(17, 270, 17, '#7a8180', 18, 135, -30).cyl(0.6, 1.8, 44, '#7a8180', 18, 290, -30)
    const city = c.done(new THREE.MeshLambertMaterial({ vertexColors: true, fog: true }))
    city.position.set(-60, 0, -1180)
    city.name = 'city'
    const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft('rgba(255,250,230,1)', 'rgba(255,240,200,0)'), depthWrite: false, fog: false }))
    lamp.name = 'lamp'
    lamp.scale.setScalar(52)
    lamp.position.set(-42, 314, -1200)
    g.add(city, lamp)
  }
  /** The room upstairs, with the window on the side of the city. */
  const makeUp = () => {
    const g = part('upstairs')
    const k = new Kit()
    const X = 26.9
    const w = '#b8ab8d'
    k.box(5, 0.1, 4.6, '#7a5a3e', X, 3.38, -93.4).box(5, 0.1, 4.6, '#cbbfa4', X, 6.2, -93.4).box(0.1, 3, 4.6, w, X - 2.5, 4.8, -93.4).box(0.1, 3, 4.6, w, X + 2.5, 4.8, -93.4).box(5, 3, 0.1, w, X, 4.8, -91.1)
    k.box(5, 0.95, 0.14, w, X, 3.88, -95.7).box(5, 0.6, 0.14, w, X, 6.02, -95.7).box(1.45, 1.5, 0.14, w, X - 1.8, 5.05, -95.7).box(1.45, 1.5, 0.14, w, X + 1.8, 5.05, -95.7)
    k.box(2.4, 0.1, 0.3, '#efe8d6', X, 4.36, -95.6).box(2.4, 0.1, 0.22, '#efe8d6', X, 5.76, -95.62).box(0.1, 1.4, 0.2, '#efe8d6', X - 1.12, 5.05, -95.62).box(0.1, 1.4, 0.2, '#efe8d6', X + 1.12, 5.05, -95.62).box(0.05, 1.4, 0.08, '#efe8d6', X, 5.05, -95.66).box(2.2, 0.05, 0.08, '#efe8d6', X, 5.06, -95.66)
    for (const e of [-1, 1]) for (let i = 0; i < 5; i++) k.box(0.13, 1.72, 0.05, i % 2 ? '#a34f3c' : '#8d3f30', X + e * (0.82 + i * 0.12), 5, -95.44 + (i % 2) * 0.05)
    k.box(3, 0.05, 0.05, '#6d5a42', X, 5.88, -95.42).cyl(0.09, 0.07, 0.17, '#b4562e', X - 0.55, 4.5, -95.58, 12)
    for (const [a, h] of [[-0.5, 0.3], [0.1, 0.42], [0.62, 0.26]]) k.put(new THREE.BoxGeometry(0.014, h, 0.014).translate(0, h / 2, 0), '#8a7440', X - 0.55, 4.56, -95.58, 0, 0, a).put(new THREE.SphereGeometry(0.035, 7, 5), '#a08a55', X - 0.55 - Math.sin(a) * h, 4.56 + Math.cos(a) * h, -95.58)
    g.add(k.done(matte))
  }
  const makeShelter = () => {
    const g = part('shelter')
    const k = new Kit()
    const w = '#cfccc0'
    k.box(6, 0.2, 7, '#8f8c82', 0, -0.1, -1.5).box(6, 0.2, 7, '#b9b6aa', 0, 2.5, -1.5).box(0.2, 2.6, 7, w, -3, 1.2, -1.5).box(0.2, 2.6, 7, w, 3, 1.2, -1.5).box(6, 2.6, 0.2, w, 0, 1.2, -5).box(6, 2.6, 0.2, w, 0, 1.2, 2)
    // three beds: a wide one and two narrow ones, one over the other
    k.box(2.1, 0.1, 1.5, '#5d6a6c', -1.8, 0.42, -4.1).box(2, 0.16, 1.44, '#a8a18c', -1.8, 0.54, -4.1).box(1.3, 0.06, 1.46, '#6f7f6a', -1.4, 0.63, -4.1).box(0.36, 0.1, 0.55, '#dcd6c4', -2.6, 0.67, -4.45).box(0.36, 0.1, 0.55, '#dcd6c4', -2.6, 0.67, -3.8)
    for (const y of [0.42, 1.45]) k.box(0.8, 0.08, 1.9, '#5d6a6c', -2.5, y, -1.5).box(0.76, 0.13, 1.84, '#a8a18c', -2.5, y + 0.1, -1.5).box(0.78, 0.05, 1.1, y > 1 ? '#8c5a48' : '#51687e', -2.5, y + 0.18, -1.2).box(0.5, 0.09, 0.32, '#dcd6c4', -2.5, y + 0.2, -2.2)
    for (const pz of [-2.42, -0.58]) k.box(0.06, 2, 0.06, '#4a5557', -2.12, 1, pz)
    // the bin by the ladder, full of the same empty boxes, and the bags
    k.box(0.62, 0.66, 0.62, '#59625f', -1.85, 0.33, 1.45)
    for (let i = 0; i < 6; i++) k.box(0.24, 0.34, 0.09, ['#c96f2e', '#b7622a', '#d8823c'][i % 3], -2.02 + (i % 3) * 0.17, 0.72 + (i % 2) * 0.1, 1.35 + Math.floor(i / 3) * 0.18, rnd(i) * 1.4)
    for (const [px, pz, q] of [[2.5, 1.3, 0.36], [2.55, 0.5, 0.31], [2.05, 1.55, 0.27]]) k.put(new THREE.IcosahedronGeometry(q, 1).scale(1, 0.95, 1), '#2c3130', px, q * 0.86, pz, px)
    k.box(1.9, 0.08, 0.85, '#7a5233', 1.1, 0.78, -4.3).box(0.08, 0.78, 0.75, '#6a4529', 0.25, 0.39, -4.3).box(0.08, 0.78, 0.75, '#6a4529', 1.95, 0.39, -4.3).box(0.36, 0.05, 0.5, '#34414e', 1.05, 0.85, -4.2, 0.15).box(0.33, 0.02, 0.46, '#efe6cc', 1.05, 0.885, -4.2, 0.15).box(0.5, 0.012, 0.4, '#d8cfae', 0.55, 0.826, -4.4, -0.2)
    k.cyl(0.02, 0.02, 0.36, '#3a3a34', 1.75, 1, -4.5, 6).cyl(0.06, 0.17, 0.16, '#4d6b4a', 1.75, 1.2, -4.5, 12).box(0.5, 0.05, 0.5, '#6a4529', 1.1, 0.46, -3.4).box(0.5, 0.6, 0.05, '#6a4529', 1.1, 0.8, -3.16)
    for (let i = 0; i < 8; i++) k.box(0.55, 0.05, 0.05, '#5f6664', -0.6, 0.3 + i * 0.3, 1.8)
    k.box(0.05, 2.5, 0.05, '#5f6664', -0.89, 1.25, 1.8).box(0.05, 2.5, 0.05, '#5f6664', -0.31, 1.25, 1.8)
    g.add(k.done(matte))
    const l = new THREE.PointLight('#ffc877', 14, 12, 1.6)
    l.position.set(1.7, 1.35, -4)
    g.add(l)
  }
  const cubicles = (k: Kit, x: number, z: number, i: number) => {
    const w = '#e6e2d4'
    const e = '#b7b2a2'
    k.box(5, 1.2, 0.09, w, x, 0.6, z - 2).box(5, 0.05, 0.12, e, x, 1.22, z - 2)
    for (const s of [-1, 0, 1]) k.box(0.09, 1.2, 4, w, x + s * 2.5, 0.6, z).box(0.12, 0.05, 4, e, x + s * 2.5, 1.22, z)
    for (const s of [-1, 1]) {
      k.box(2.2, 0.06, 0.8, '#bda77c', x + s * 1.25, 0.74, z - 1.55)
      if (rnd(i + s) > 0.15) k.box(0.5, 0.42, 0.42, '#cfcab6', x + s * 1.3, 1, z - 1.6).box(0.4, 0.3, 0.02, '#3a453f', x + s * 1.3, 1.01, z - 1.37)
      if (rnd(i + s + 3) > 0.35) k.box(0.3, 0.1 + rnd(i) * 0.12, 0.4, '#e6c44c', x + s * 0.6, 0.84, z - 1.5, rnd(i) - 0.5)
      k.cyl(0.24, 0.26, 0.09, '#4b5a63', x + s * (1.1 + rnd(i) * 0.4), 0.48, z - 0.5, 12).box(0.42, 0.5, 0.06, '#4b5a63', x + s * (1.1 + rnd(i) * 0.4), 0.85, z - 0.24, rnd(i + s) - 0.5)
    }
  }
  const shell = (k: Kit, x0: number, x1: number, z0: number, z1: number, h: number, wall: string, floor: string, roof: string) => {
    const w = x1 - x0
    const d = z1 - z0
    const cx = (x0 + x1) / 2
    const cz = (z0 + z1) / 2
    k.box(w, 0.2, d, floor, cx, -0.1, cz).box(w, 0.2, d, roof, cx, h + 0.1, cz).box(0.2, h, d, wall, x0, h / 2, cz).box(0.2, h, d, wall, x1, h / 2, cz).box(w, h, 0.2, wall, cx, h / 2, z0).box(w, h, 0.2, wall, cx, h / 2, z1)
  }
  const lights = (g: THREE.Group, at: [number, number][], h: number, color = '#fffdf0') => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.05, 0.5), glow(color), at.length)
    at.forEach(([x, z], i) => m.setMatrixAt(i, new THREE.Matrix4().setPosition(x, h, z)))
    g.add(m)
  }
  const makeOffice = () => {
    const g = part('office')
    const k = new Kit()
    shell(k, -14.5, 14.5, -27, 19, 3, '#cbc6b3', '#8b8a80', '#dcd8c8')
    let i = 0
    for (const x of [-11.2, -3.8, 3.8, 11.2]) for (const z of [-21, -16.4, -11.8, -7.2, 1.4, 6, 10.6, 14.2]) cubicles(k, x, z - 0.2, i++)
    // the manager's room: frosted glass across the end
    k.box(5.4, 3, 0.08, '#b9cfc9', -5.8, 1.5, -24).box(5.4, 3, 0.08, '#b9cfc9', 5.8, 1.5, -24).box(3.1, 3, 0.08, '#b9cfc9', -1.9, 1.5, -24).box(3.1, 3, 0.08, '#b9cfc9', 1.9, 1.5, -24).box(17, 0.12, 0.14, '#7c8480', 0, 2.95, -24)
    // the lift
    k.box(2.8, 2.6, 0.12, '#8f9698', 7.5, 1.3, 18.86).box(1.15, 2.3, 0.14, '#b8bfc0', 6.9, 1.15, 18.84).box(1.15, 2.3, 0.14, '#b8bfc0', 8.1, 1.15, 18.84).box(0.18, 0.3, 0.05, '#e6c44c', 9.1, 1.2, 18.86)
    // a cone by the way out
    k.cyl(0.05, 0.2, 0.62, '#ff6a13', -8.4, 0.35, -9.1, 16).box(0.5, 0.05, 0.5, '#ff6a13', -8.4, 0.03, -9.1).cyl(0.105, 0.135, 0.13, '#fff8ea', -8.4, 0.4, -9.1, 16)
    k.box(3, 0.08, 1.2, '#7a5233', 0, 0.76, -25.6).box(2.8, 0.72, 0.08, '#6a4529', 0, 0.38, -25.1).box(0.5, 0.42, 0.42, '#cfcab6', 0.9, 1.02, -25.8).cyl(0.06, 0.05, 0.12, '#f4efe2', 0.3, 0.86, -25.3, 10).cyl(0.11, 0.11, 0.05, '#c98a4a', -0.05, 0.83, -25.35, 12)
    for (let j = 0; j < 7; j++) k.box(0.34, 0.03, 0.46, '#2d62b8', -0.8 + (j % 2) * 0.03, 0.82 + j * 0.032, -25.5, (j - 3) * 0.05)
    k.box(0.7, 1.5, 0.6, '#9a9886', -2.6, 0.75, -26.3)
    for (let j = 0; j < 4; j++) k.box(0.6, 0.32, 0.04, '#86846f', -2.6, 0.22 + j * 0.36, -25.98)
    g.add(k.done(matte))
    const at: [number, number][] = []
    for (const x of [-7.5, 0, 7.5]) for (let z = -23; z < 18; z += 5.2) at.push([x, z])
    lights(g, at, 2.97)
  }
  const make54 = () => {
    const g = part('desk54')
    const k = new Kit()
    shell(k, -8, 8, -13, 5, 3, '#a8a493', '#6f6e66', '#b4b0a0')
    let i = 40
    for (const x of [-4.6, 4.6]) for (const z of [-9.5, -4.6, 0.6]) cubicles(k, x, z, i++)
    k.box(0.7, 0.56, 0.6, '#3c4446', 3.4, 0.3, -11.05).cyl(0.09, 0.09, 0.05, '#c9ccc4', 3.4, 0.34, -10.72, 12)
    g.add(k.done(matte))
    lights(g, [[0, -9], [0, 2]], 2.97)
    const l = new THREE.PointLight('#bfffdc', 5, 7, 1.6)
    l.position.set(3.3, 1.3, -10.2)
    g.add(l)
  }
  const makeLift = () => {
    const g = part('lift')
    const k = new Kit()
    shell(k, -1.3, 1.3, -1.3, 1.3, 2.5, '#a4abad', '#4a4c50', '#8a9092')
    k.box(2.4, 0.07, 0.07, '#d6dad8', 0, 0.95, -1.17).box(1.02, 2.2, 0.05, '#c1c8c9', -0.53, 1.1, 1.16).box(1.02, 2.2, 0.05, '#c1c8c9', 0.53, 1.1, 1.16)
    k.box(0.05, 1.86, 1.02, '#6d7476', 1.19, 1.62, 0)
    // every floor from 115 to 115 under the ground, eleven to a row
    const c = document.createElement('canvas')
    c.width = 704
    c.height = 1344
    const q = c.getContext('2d')!
    q.fillStyle = '#596163'
    q.fillRect(0, 0, 704, 1344)
    q.textAlign = 'center'
    q.textBaseline = 'middle'
    q.font = '700 24px "Sofia Sans", Arial, sans-serif'
    for (let i = 0; i < 231; i++) {
      const f = 115 - i
      const x = (i % 11) * 64
      const y = Math.floor(i / 11) * 64
      q.fillStyle = f > 0 ? '#eceee8' : f ? '#c9cfcb' : '#e6c44c'
      q.fillRect(x + 6, y + 6, 52, 52)
      q.fillStyle = '#20282a'
      q.fillText(String(f).replace('-', '\u2212'), x + 32, y + 34)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    const pan = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.72), new THREE.MeshLambertMaterial({ map: tex }))
    pan.position.set(1.155, 1.62, 0)
    pan.rotation.y = -Math.PI / 2
    g.add(pan)
    g.add(k.done(matte))
    lights(g, [[0, 0]], 2.47)
  }
  let deep: THREE.Group | null = null
  const makeDeck = () => {
    const g = part('deck')
    const k = new Kit()
    k.box(12, 0.2, 7, '#3b4444', 0, -0.1, 0).box(12, 0.16, 0.3, '#5e6a69', 0, 0.08, -3.35).box(12, 0.2, 0.3, '#5e6a69', 0, 3.1, -3.35).box(12, 0.05, 0.05, '#8d9998', 0, 1.0, -3.2).box(12, 0.2, 7, '#333d3c', 0, 3.3, 0).box(12, 3, 0.2, '#4a5554', 0, 1.5, 3.4).box(0.2, 3, 7, '#4a5554', -6, 1.5, 0).box(0.2, 3, 7, '#4a5554', 6, 1.5, 0)
    for (let i = -2; i <= 2; i++) k.box(0.1, 3.2, 0.12, '#6c7877', i * 2.95, 1.6, -3.35)
    for (const px of [-3.8, 0, 3.8]) k.box(1.7, 0.07, 0.7, '#5a6665', px, 0.78, -2.5).box(0.08, 0.78, 0.6, '#4a5554', px, 0.39, -2.5).box(0.55, 0.44, 0.4, '#cfcab6', px, 1.05, -2.6).box(0.44, 0.32, 0.02, '#17201f', px, 1.06, -2.39)
    k.box(2.8, 2.6, 0.1, '#8f9698', 0, 1.3, 3.28)
    g.add(k.done(matte))
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), glow('#9ff5cf'))
    scr.position.set(0, 1.06, -2.375)
    g.add(scr)
    // the shaft: thousands of tubes, all broken
    const R = 46
    const CZ = -51
    const per = 66
    const rows2 = 27
    const n = rows2 * per
    // the side where the deck stands is open
    const door = (a: number) => Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.17
    const pipe = mergeGeometries([new THREE.CylinderGeometry(0.62, 0.62, 0.5, 9).translate(0, -1.25, 0), new THREE.CylinderGeometry(0.56, 0.56, 0.7, 9, 1, true).translate(0, -0.65, 0), new THREE.CylinderGeometry(0.62, 0.62, 0.4, 9).translate(0, 1.4, 0), new THREE.BoxGeometry(0.1, 3, 0.1).translate(0, 0, 0.6)])
    const m = new THREE.InstancedMesh(pipe, new THREE.MeshLambertMaterial({ color: '#8fb8b0', side: THREE.DoubleSide }), n)
    const M = new THREE.Matrix4()
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / per)
      const a = ((i % per) / per) * Math.PI * 2 + (row % 2) * 0.05
      M.makeRotationY(-a).setPosition(Math.cos(a) * R, door(a) ? -400 : 68 - row * 3.7, CZ + Math.sin(a) * R)
      m.setMatrixAt(i, M)
    }
    const well = new Kit().put(new THREE.CylinderGeometry(R + 1.4, R + 1.4, 120, 48, 1, true, 0.14, Math.PI * 2 - 0.28), '#3b4a48', 0, 27, CZ).put(new THREE.CircleGeometry(R + 1, 40).rotateX(-Math.PI / 2), '#4b5d59', 0, -33, CZ).done(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
    g.add(m, well)
    const ring = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 0.16, 0.16), glow('#c6ffe9'), 14 * 7)
    for (let i = 0; i < 98; i++) { const a = ((i % 14) / 14) * Math.PI * 2; ring.setMatrixAt(i, M.makeRotationY(-a + Math.PI / 2).setPosition(Math.cos(a) * (R + 0.4), door(a) ? -400 : 62 - Math.floor(i / 14) * 14.8, CZ + Math.sin(a) * (R + 0.4))) }
    g.add(ring)
    const l = new THREE.PointLight('#bfffe6', 3400, 130, 1.8)
    l.position.set(0, 6, CZ)
    const l3 = new THREE.PointLight('#c8fff0', 5, 9, 1.5)
    l3.position.set(0, 2.4, 0)
    g.add(l, l3)
    deep = g
  }
  const beams: { m: THREE.Mesh; a: number; y: number; t: number }[] = []
  let pillar: THREE.Mesh | null = null
  let discs: THREE.InstancedMesh | null = null
  const R9 = 8.6
  const makeRed = () => {
    const g = part('red')
    const k = new Kit()
    k.put(new THREE.CylinderGeometry(R9 + 0.1, R9 + 0.1, 46, 72, 40, true).scale(-1, 1, 1), '#9a3a28', 0, 18, 0).put(new THREE.CircleGeometry(R9 + 0.2, 60).rotateX(-Math.PI / 2), '#7c2a1c', 0, 0, 0)
    for (let i = 0; i < 9; i++) k.put(new THREE.TorusGeometry(R9 - 0.02, 0.05, 6, 80).rotateX(Math.PI / 2), '#6d2417', 0, i * 4.1, 0)
    g.add(k.done(matte))
    const p = new Kit().put(new THREE.CylinderGeometry(0.9, 0.9, 46, 28, 1, true), '#b4492f', 0, 18, 0)
    for (let i = 0; i < 260; i++) { const a = rnd(i) * 6.28; p.put(new THREE.CylinderGeometry(0.055 + rnd(i + 3) * 0.05, 0.06, 0.05, 16).rotateZ(Math.PI / 2), '#22080a', Math.cos(a) * 0.9, 0.4 + rnd(i + 8) * 24, Math.sin(a) * 0.9, -a) }
    for (let i = 0; i < 14; i++) p.put(new THREE.TorusGeometry(0.91, 0.03, 6, 30).rotateX(Math.PI / 2), '#7c2a1c', 0, 0.9 + i * 1.9, 0)
    pillar = p.done(matte)
    g.add(pillar)
    const rows = 40
    const per = 96
    // each one carries the marks of the one in your hand
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const q = c.getContext('2d')!
    q.fillStyle = '#fff'
    q.fillRect(0, 0, 128, 128)
    q.strokeStyle = 'rgba(40,0,0,.62)'
    const arc = (r: number, w: number) => { q.lineWidth = w; q.beginPath(); q.arc(64, 64, r, 0, 7); q.stroke() }
    arc(56, 2), arc(42, 4), arc(25, 2.5), arc(17, 3), arc(6, 3)
    q.lineWidth = 3
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; q.beginPath(); q.moveTo(64 + Math.cos(a) * 6, 64 + Math.sin(a) * 6); q.lineTo(64 + Math.cos(a) * 16, 64 + Math.sin(a) * 16); q.stroke() }
    q.lineWidth = 2.4
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; const u2 = Math.cos(a) * 49; const v2 = Math.sin(a) * 49; const d = 3 + (i % 3); q.beginPath(); q.moveTo(64 + u2 - d, 64 + v2 - 2); q.lineTo(64 + u2 + d * 0.4, 64 + v2 + d); q.lineTo(64 + u2 + d, 64 + v2 - d * (i % 2)); q.stroke() }
    const face = new THREE.CanvasTexture(c)
    face.colorSpace = THREE.SRGBColorSpace
    face.anisotropy = 8
    const side = new THREE.MeshLambertMaterial({ color: '#c9a59e' })
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.155, 0.155, 0.07, 30).rotateZ(Math.PI / 2), [side, new THREE.MeshLambertMaterial({ map: face }), new THREE.MeshLambertMaterial({ map: face })], rows * per)
    const M = new THREE.Matrix4()
    const gone = new Set([per * 3 + 22, per * 3 + 51, per * 2 + 49, per * 4 + 80, per * 5 + 40, per * 7 + 30, per * 6 + 66])
    const holes = new Kit()
    for (let i = 0; i < rows * per; i++) {
      const row = Math.floor(i / per)
      const a = ((i % per) / per) * Math.PI * 2 + (row % 2) * 0.033
      const y = 0.5 + row * 0.47
      const door = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) * R9 < 0.95 && y < 2.6
      const no = door || gone.has(i)
      M.makeRotationY(-a).setPosition(Math.cos(a) * (R9 - 0.02), no ? -50 : y, Math.sin(a) * (R9 - 0.02))
      m.setMatrixAt(i, M)
      m.setColorAt(i, col(['#d1402a', '#c23a26', '#dd5136'][i % 3]))
      if (gone.has(i)) holes.put(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 30).rotateZ(Math.PI / 2), '#160504', Math.cos(a) * (R9 - 0.0), y, Math.sin(a) * (R9 - 0.0), -a)
    }
    discs = m
    g.add(m, holes.done(matte))
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8, 1, true).rotateZ(Math.PI / 2).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, fog: false }))
      b.scale.x = R9 - 0.95
      g.add(b)
      beams.push({ m: b, a: 0, y: 2, t: -i * 1.4 })
    }
    const l = new THREE.PointLight('#ffd9c8', 60, 26, 1.5)
    l.position.set(0, 7, 0)
    g.add(l)
  }
  if (hue === 'blue') makeBlue(), makeTunnel()
  if (hue === 'green') makeFarm(), makeUp(), makeShelter()
  if (hue === 'yellow') makeOffice(), makeLift(), makeDeck(), make54()
  if (hue === 'red') makeRed()

  // ------------------------------------------------ those who are only there on the camera
  const folk = (() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const q = c.getContext('2d')!
    for (let i = 0; i < 4; i++) {
      q.fillStyle = '#8d8d8d'
      const x = 32 + i * 64
      const w = 13 + (i % 2) * 2
      q.beginPath()
      q.ellipse(x, 42 + i * 3, 7.4, 16, 0, 0, 7)
      q.fill()
      q.fillRect(x - 3.4, 50 + i * 3, 6.8, 20)
      q.beginPath()
      q.moveTo(x - w - 4, 74 + i * 2)
      q.quadraticCurveTo(x, 54, x + w + 4, 74 + i * 2)
      q.lineTo(x + w + 6, 152)
      q.lineTo(x + w - 2, 154)
      q.lineTo(x + w - 4, i % 2 ? 210 : 160)
      q.lineTo(x + 9, 250)
      q.lineTo(x + 2, 250)
      q.lineTo(x, 172)
      q.lineTo(x - 2, 250)
      q.lineTo(x - 9, 250)
      q.lineTo(x - w + 4, i % 2 ? 210 : 160)
      q.lineTo(x - w + 2, 154)
      q.lineTo(x - w - 6, 152)
      q.fill()
      // a face is a lighter place, nothing more
      const f = q.createRadialGradient(x, 43 + i * 3, 0, x, 43 + i * 3, 11)
      f.addColorStop(0, 'rgb(255 255 255 / .9)')
      f.addColorStop(1, 'rgb(255 255 255 / 0)')
      q.save()
      q.beginPath()
      q.ellipse(x, 42 + i * 3, 6.4, 13, 0, 0, 7)
      q.clip()
      q.fillStyle = f
      q.fillRect(x - 12, 20, 24, 50)
      q.restore()
    }
    const t = new THREE.CanvasTexture(c)
    const n = hue === 'blue' ? 37 : hue === 'green' ? 300 : hue === 'yellow' ? 14 : 0
    const g = new THREE.Group()
    for (let v = 0; v < 4; v++) {
      const geo = new THREE.PlaneGeometry(0.86, 1.9).translate(0, 0.95, 0)
      const uv = geo.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + v) / 4)
      const mine = Array.from({ length: n }, (_, i) => i).filter((i) => i % 4 === v)
      if (!mine.length) continue
      const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: t, color: '#54575c', transparent: true, alphaTest: 0.4 }), mine.length)
      m.userData.who = mine
      m.frustumCulled = false
      m.layers.set(1)
      g.add(m)
    }
    g.visible = false
    scene.add(g)
    return g
  })()
  // blue: only after the hole. green: only from the window. yellow: only in the lift, and only for a while
  let known = false
  let ride = 0
  const there = () => (hue === 'blue' ? known && where === 'blue' : hue === 'green' ? where === 'upstairs' : hue === 'yellow' ? where === 'lift' && ride < 35 : false)
  const near14 = Array.from({ length: 14 }, (_, i) => { const a = 0.75 + (i / 13) * 4.78; const r = 0.86 + (i % 3) * 0.13; return new THREE.Vector2(Math.max(-1.05, Math.min(1.05, Math.cos(a) * r * 1.2)), Math.max(-1.05, Math.min(1.05, Math.sin(a) * r * 1.2))) })
  const crowd = (dt = 0) => {
    const M = new THREE.Matrix4()
    const V = new THREE.Vector3()
    folk.children.forEach((o) => {
      const m = o as THREE.InstancedMesh
      ;(m.userData.who as number[]).forEach((i, j) => {
        if (hue === 'blue') {
          // behind you, whichever way home is: between you and the hole
          const a = ((i % 19) / 18 - 0.5) * 2.1 + (rnd(i) - 0.5) * 0.1
          const r = 11 + Math.floor(i / 19) * 5 + rnd(i + 3) * 5
          V.set(fold.x + Math.sin(a) * r, 0, fold.z - Math.cos(a) * r)
        } else if (hue === 'green') { const a = rnd(i) * 6.283; const r = 13 + Math.sqrt(rnd(i + 5)) * 44; V.set(26 + Math.cos(a) * r, 0, -92 + Math.sin(a) * r) }
        else {
          // they keep out of your way, as people do in a lift
          const q = near14[i]
          const [dx, dz] = [q.x - pos.x, q.y - pos.z]
          const d = Math.hypot(dx, dz) || 1
          const f = Math.max(0, 0.74 - d)
          V.set(Math.max(-1.16, Math.min(1.12, q.x + (dx / d) * f)), 0, Math.max(-1.12, Math.min(1.12, q.y + (dz / d) * f)))
          if (dt) { const e = V.clone(); m.getMatrixAt(j, M); V.setFromMatrixPosition(M).lerp(e, 1 - Math.exp(-dt * 3)) }
        }
        M.makeRotationY(Math.atan2(pos.x - V.x, pos.z - V.z)).setPosition(V)
        m.setMatrixAt(j, M)
      })
      m.instanceMatrix.needsUpdate = true
    })
  }
  const fold = new THREE.Vector3()

  // ------------------------------------------------ the large one
  const big = (() => {
    const g = new THREE.Group()
    const mat = new THREE.MeshLambertMaterial({ color: '#a89a88', side: THREE.DoubleSide })
    // lies along -x (the head) to +x (what there is of it behind), about ten units long
    const body = new THREE.Mesh(sculpt({
      prims: [...tube([[-2.4, 2.5, 0], [-0.6, 2.35, 0], [1.4, 1.35, 0], [3.6, 0.55, 0.2], [5.8, 0.18, -0.1]], [1.15, 1.45, 1.25, 0.85, 0.3], 0.7), limb([-2.2, 2.9, -1.5], [-2.2, 2.9, 1.5], 0.72, 0.72, 0.7), limb([-2.6, 3, 0], [-3.7, 3.5, 0], 0.6, 0.5, 0.45), ball([-4.35, 3.75, 0], [0.86, 0.72, 0.66], 0.4), ball([-0.5, 1.2, 0], [1.6, 0.6, 1.1], 0.6)],
      min: [-5.6, -0.3, -2.6], max: [6.4, 5, 2.6], cell: 0.15, bump: (a, b, c) => Math.sin(a * 5) * Math.sin(c * 6 + b * 3) * 0.02,
    }), mat)
    g.add(body)
    const arm = (s: number) => {
      const m = new THREE.Mesh(sculpt({
        prims: [...tube([[0, 0, 0], [-1.5, 0.5, 0.75], [-3.4, -1.15, 1.1], [-4.7, -2.62, 0.9]], [0.6, 0.44, 0.34, 0.26], 0.3), ball([-5.1, -2.72, 0.85], [0.55, 0.17, 0.4], 0.25), ...[-0.42, -0.14, 0.14, 0.42].map((q) => limb([-5.3, -2.74, 0.85 + q * 0.6], [-6.15, -2.8, 0.85 + q * 1.35], 0.13, 0.07, 0.12))],
        min: [-6.6, -3.1, -0.9], max: [0.9, 1.2, 2.2], cell: 0.13,
      }), mat)
      const p = new THREE.Group()
      p.position.set(-2.1, 2.85, s * 1.5)
      p.scale.z = s
      p.add(m)
      g.add(p)
      return p
    }
    const arms = [arm(1), arm(-1)]
    g.visible = false
    scene.add(g)
    return { g, arms, body, mode: 'off' as 'off' | 'cross' | 'two' | 'turn' | 'deep', t: 0, dir: 0 }
  })()

  // over the farm there are two
  const big2 = hue === 'green' ? big.g.clone(true) : null
  if (big2) (big2.visible = false), scene.add(big2)

  // ------------------------------------------------ the rope
  const MAXR = 700
  const seg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 6).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#ff6a13', emissive: '#a83a00', emissiveIntensity: 0.55 }), MAXR)
  seg.frustumCulled = false
  const flag = new THREE.InstancedMesh(mergeGeometries([new THREE.CylinderGeometry(0.018, 0.018, 1.7, 5).translate(0, 0.85, 0), new THREE.BoxGeometry(0.5, 0.3, 0.02).translate(0.26, 1.54, 0)]), new THREE.MeshLambertMaterial({ color: '#ff6a13', emissive: '#a83a00', emissiveIntensity: 0.5 }), 40)
  flag.frustumCulled = false
  scene.add(seg, flag)
  let tied = false
  let pts: THREE.Vector3[] = []
  let laid = 0
  const lift = () => (hue === 'green' ? 0.16 : 0.3)
  const drawRope = () => {
    const o = new THREE.Object3D()
    let n = 0
    const link = (a: THREE.Vector3, b: THREE.Vector3) => {
      if (n >= MAXR || a.distanceToSquared(b) < 1e-6) return
      o.position.copy(a).add(b).multiplyScalar(0.5)
      o.lookAt(b)
      o.scale.set(1, 1, a.distanceTo(b) * 1.02)
      o.updateMatrix()
      seg.setMatrixAt(n++, o.matrix)
    }
    for (let i = 1; i < pts.length; i++) link(pts[i - 1], pts[i])
    seg.count = n
    if (tied && pts.length) {
      // from the last point up to the belt
      const e = pts[pts.length - 1]
      const b = new THREE.Vector3(pos.x - Math.sin(yaw) * -0.35, eye - 0.95, pos.z - Math.cos(yaw) * -0.35)
      let q = e.clone()
      for (let i = 1; i <= 6; i++) { const t = i / 6; const w = e.clone().lerp(b, t); w.y = e.y + (b.y - e.y) * t * t; link(q, w); q = w }
      seg.count = n
    }
    seg.instanceMatrix.needsUpdate = true
    let f = 0
    let run = 0
    for (let i = 1; i < pts.length && f < 40; i++) {
      const was = run
      run += pts[i].distanceTo(pts[i - 1])
      if (Math.floor(run / 25) === Math.floor(was / 25)) continue
      o.position.set(pts[i].x, 0, pts[i].z)
      o.rotation.set(0, 0.6 + f * 0.13, 0)
      o.scale.set(1, 1, 1)
      o.updateMatrix()
      flag.setMatrixAt(f++, o.matrix)
    }
    flag.count = f
    flag.instanceMatrix.needsUpdate = true
  }

  // ------------------------------------------------ you
  const pos = new THREE.Vector3()
  let yaw = 0
  let pitch = 0
  let eye = 1.68
  let vel = 0
  let give: ((dt: number) => [number, number]) | null = null
  let tight = false
  let bob = 0
  let gait = 0
  let where: Place = 'blue'
  let far = 0
  let auto: { path: [number, number][]; look: [number, number, number]; v: number; done: () => void; eyes: boolean } | null = null
  const RECT: Partial<Record<Place, [number, number, number, number][]>> = {
    tunnel: [[-1.1, 1.1, -23.4, 0.5], [-2.6, -1, -9.42, -8.58], [-5.1, -2.3, -10.9, -7.8]], shelter: [[-2.1, 2.4, -3.1, 1.3]], lift: [[-0.8, 0.5, -0.5, 0.5]], deck: [[-5, 5, -1.6, 2.6], [1.3, 2.5, -2.6, 0]], upstairs: [[25.2, 28.6, -94.8, -91.9]], desk54: [[-1.4, 1.4, -11.8, 4], [-6.8, 6.8, -12.2, -11.6]],
    office: [[-8.4, -6.6, -23.2, 17.6], [-0.95, 0.95, -25, 17.6], [6.6, 8.4, -23.2, 18], [-13, 13, -4.8, -2.6], [-8.3, 8.3, 16.4, 18], [-8.3, 8.3, -23.6, -22.6]],
  }
  const inside = (x: number, z: number) => RECT[where]!.some(([a, b, c, d], i) => (where !== 'tunnel' || !i || want1 > 0) && x >= a && x <= b && z >= c && z <= d)
  const REACH = 288 // metres of the three hundred, less the harness and the knots
  /** One step, sliding along whatever is in the way. */
  const step = (dx: number, dz: number) => {
    const [ox, oz] = [pos.x, pos.z]
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2))
    tight = false
    for (let i = 0; i < n; i++) {
      let x = pos.x + dx / n
      let z = pos.z + dz / n
      if (RECT[where]) {
        if (!inside(x, z)) {
          if (inside(x, pos.z)) z = pos.z
          else if (inside(pos.x, z)) x = pos.x
          else (x = pos.x), (z = pos.z)
        }
      } else if (where === 'red') {
        const r = Math.hypot(x, z) || 1
        const q = Math.max(1.5, Math.min(7.5, r)) / r
        ;(x *= q), (z *= q)
      } else {
        // out of the hole, or of the house, by the nearest side
        const c = where === 'blue' ? { x: 0, z: HOLE, a: 0, w: [-4.3, 4.3, -4.3, 4.3] } : { x: 26, z: -92, a: -0.22, w: [-6.3, 6.3, -4.7, 6.5] }
        const [cs, sn] = [Math.cos(c.a), Math.sin(c.a)]
        let lx = (x - c.x) * cs - (z - c.z) * sn
        let lz = (x - c.x) * sn + (z - c.z) * cs
        if (lx > c.w[0] && lx < c.w[1] && lz > c.w[2] && lz < c.w[3]) {
          const o = [lx - c.w[0], c.w[1] - lx, lz - c.w[2], c.w[3] - lz]
          const m = o.indexOf(Math.min(...o))
          if (m < 2) lx = c.w[m]
          else lz = c.w[m]
          x = c.x + lx * cs + lz * sn
          z = c.z - lx * sn + lz * cs
        }
        // the rope is what ends the world: it goes tight and swings you round
        const r = Math.hypot(x, z - 1.3)
        if (r > REACH) (tight = true), (x *= REACH / r), (z = 1.3 + ((z - 1.3) * REACH) / r)
      }
      pos.set(x, 0, z)
    }
    const s = Math.hypot(pos.x - ox, pos.z - oz)
    far += s
    if (s > 1e-5) lay()
    return s
  }
  const lay = () => {
    if (!tied) return
    const q = new THREE.Vector3(pos.x, MOOD[where].inside ? 0.04 : lift() * (where === 'blue' && pos.z < HOLE + 31 ? 0.15 : 1), pos.z)
    const e = pts[pts.length - 1]
    if (!e || e.distanceTo(q) > 1.1) {
      // the reel takes back what goes slack, so what counts is how far out you got
      laid = Math.max(laid, Math.hypot(q.x, q.z - 1.3) * 1.02)
      pts.push(q)
      if (pts.length > MAXR - 20) pts.splice(1, 1)
    }
  }
  const ticks: ((dt: number, t: number) => void)[] = []
  let on = false
  // on the camera the disc's colour lies over everything, except over those who are not there, and the way back
  const TINT: Record<Hue, string> = { blue: '#4d86dc', green: '#4f9f45', yellow: '#cfa21f', red: '#808080' }
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, uniforms: { c: { value: new THREE.Color().setStyle(TINT[hue], THREE.LinearSRGBColorSpace) } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' }))
  wash.frustumCulled = false
  const glass = new THREE.Scene()
  glass.add(wash)
  gl.autoClear = false
  mirror.traverse((o) => o.layers.set(1))
  const draw = () => {
    gl.clear()
    if (!on || hue === 'red') { cam.layers.enableAll(); return gl.render(scene, cam) }
    cam.layers.set(0)
    gl.render(scene, cam)
    gl.render(glass, cam)
    cam.layers.set(1)
    gl.render(scene, cam)
  }
  let ratio = 1
  const frame = (dt: number, t: number) => {
    u.uT.value = t
    const by = give?.(dt) ?? [0, 0]
    if (Math.hypot(...by) > 1e-4) auto = null
    let went = 0
    if (auto) {
      const [tx, tz] = auto.path[0] ?? [pos.x, pos.z]
      const dx = tx - pos.x
      const dz = tz - pos.z
      const d = Math.hypot(dx, dz)
      const face = (a: number, k: number) => { const q = Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw)); yaw += q * (1 - Math.exp(-dt * k)); return Math.abs(q) }
      if (auto.path.length) {
        const rest2 = auto.path.length > 1 ? 9 : d
        const v = Math.min(auto.v, 1.2 + rest2 * 1.4)
        vel += (v - vel) * (1 - Math.exp(-dt * 2.4))
        if (auto.eyes) face(Math.atan2(-dx, -dz), 3.2), (pitch += (-0.02 - pitch) * (1 - Math.exp(-dt * 1.6)))
        const s = Math.min(d, vel * dt)
        if (d > 1e-3) (pos.x += (dx / d) * s), (pos.z += (dz / d) * s)
        far += s
        went = s
        if (d - s < 0.08) auto.path.shift()
        lay()
      } else {
        vel = 0
        const [lx, ly, lz] = auto.look
        const p = Math.atan2(ly - eye, Math.hypot(lx - pos.x, lz - pos.z))
        const a = auto.eyes ? face(Math.atan2(-(lx - pos.x), -(lz - pos.z)), 5) : 0
        if (auto.eyes) pitch += (p - pitch) * (1 - Math.exp(-dt * 5))
        if (!auto.eyes || (a < 0.03 && Math.abs(p - pitch) < 0.03)) { const f = auto.done; auto = null; f() }
      }
    } else {
      vel = 0
      const [r, a] = by
      if (r || a) went = step(Math.cos(yaw) * r - Math.sin(yaw) * a, -Math.sin(yaw) * r - Math.cos(yaw) * a)
      else tight = false
    }
    bob += went * 0.95
    gait += ((calm || dt <= 0 ? 0 : Math.min(1, went / dt / 2.5)) - gait) * (1 - Math.exp(-dt * 8))
    cam.position.set(pos.x, eye + Math.abs(Math.sin(bob)) * 0.03 * gait, pos.z)
    cam.rotation.set(pitch, yaw, 0)
    u.uCam.value.copy(cam.position)
    sky.position.copy(cam.position)
    land.position.set(Math.round(pos.x / 50) * 50, 0, Math.round(pos.z / 50) * 50)
    if (tied) drawRope()
    // the large one crawls by the arms, one after the other
    if (big.g.visible) {
      const w = t * 0.85
      // short now, long a moment later: the arm grows as it reaches out
      const pull = (g: THREE.Object3D[], w2: number) => g.forEach((a, i) => { const p = w2 + i * Math.PI; a.rotation.z = Math.sin(p) * 0.3; a.rotation.y = Math.cos(p) * 0.34 * (i ? -1 : 1); a.scale.x = 1 + Math.sin(p) * 0.26 })
      pull(big.arms, w)
      if (big2?.visible) pull(big2.children.slice(1), w * 0.92 + 2), (big2.children[0].position.y = Math.abs(Math.sin(w * 0.92 + 2)) * 0.16)
      big.body.position.y = Math.abs(Math.sin(w)) * 0.16
      big.t += dt
      if (big.mode === 'two' && big2) { const v = (4.4 + 2.6 * Math.max(0, Math.sin(w * 2))) * dt; for (const [g, d] of [[big.g, big.dir], [big2, big.dir + 0.2]] as [THREE.Group, number][]) { g.position.x += Math.cos(d) * v; g.position.z += Math.sin(d) * v; g.rotation.y = Math.PI - d } }
      if (big.mode === 'cross') { const s = 5.2 + 3 * Math.max(0, Math.sin(w * 2)); big.g.position.x += Math.cos(big.dir) * s * dt; big.g.position.z += Math.sin(big.dir) * s * dt; big.g.rotation.y = Math.PI - big.dir }
      if (big.mode === 'turn') { const a = Math.PI - Math.atan2(pos.z - big.g.position.z, pos.x - big.g.position.x); const q = Math.atan2(Math.sin(a - big.g.rotation.y), Math.cos(a - big.g.rotation.y)); big.g.rotation.y += q * Math.min(1, dt * 0.7) }
      if (big.mode === 'deep') { const a = -2.35 + big.t * 0.07; big.g.position.set(Math.cos(a) * 25, -32.6, -51 + Math.sin(a) * 25); big.g.rotation.y = Math.PI / 2 - a }
    }
    if (folk.visible && where === 'lift') {
      ride += dt
      crowd(dt)
      if (!there()) folk.visible = false
    }
    if (where === 'tunnel' && door1 && door7) {
      door1.rotation.y += (-Math.PI / 2 - want1 * 1.75 - door1.rotation.y) * (1 - Math.exp(-dt * (want1 > 0.5 ? 2.6 : 0.8)))
      door7.rotation.y += (want7 * 0.62 - door7.rotation.y) * (1 - Math.exp(-dt * 1.7))
      if (!want7 && door7.rotation.y < 0.12) face7!.visible = false
    }
    if (where === 'red') {
      if (pillar) pillar.rotation.y += dt * 0.22
      beams.forEach((b, i) => {
        b.t += dt
        if (b.t > 4.2) { b.t = 0; b.a = rnd(t + i) * 6.283; b.y = 0.97 + Math.floor(rnd(t * 3 + i) * 8) * 0.47; b.m.rotation.y = -b.a; b.m.position.set(Math.cos(b.a) * 0.9, b.y, Math.sin(b.a) * 0.9) }
        ;(b.m.material as THREE.MeshBasicMaterial).opacity = b.t > 0 && b.t < 2.2 ? Math.sin((b.t / 2.2) * Math.PI) * 0.8 : 0
      })
    }
    const lamp = set.get('green')?.getObjectByName('lamp') as THREE.Sprite | undefined
    if (lamp) (lamp.material as THREE.SpriteMaterial).opacity = calm ? 0.9 : 0.55 + 0.45 * Math.sin(t * 0.9)
    ticks.forEach((f) => f(dt, t))
    draw()
  }
  let raf = 0
  let last = 0
  let t0 = 0
  const run = (n: number) => {
    raf = requestAnimationFrame(run)
    if (document.hidden) return void (last = n)
    const dt = Math.min(0.06, (n - last) / 1000 || 0)
    last = n
    t0 += dt
    frame(dt, t0)
  }
  const api: World = {
    enter(p, at, a) {
      where = p
      const m = MOOD[p]
      set.forEach((g, id) => (g.visible = id === p || (id === 'green' && p === 'upstairs')))
      sky.visible = true
      const old = set.get('green')?.getObjectByName('house')
      if (old) old.visible = p !== 'upstairs'
      land.visible = !m.inside
      land.position.y = 0
      grass.visible = m.grass[2] > 0
      u.uSky.value.set(m.sky)
      u.uLow.value.set(m.low)
      u.uSun.value.set(m.inside ? '#000000' : m.sun)
      u.uFog.value.set(m.fog)
      fog.color.set(m.fog)
      u.uDens.value = fog.density = m.dens * (m.inside ? 1 : 1 + restless * 0.7)
      u.uA.value.set(m.ground[0])
      u.uB.value.set(m.ground[1])
      u.uGa.value.set(m.grass[0])
      u.uGb.value.set(m.grass[1])
      u.uTall.value = m.grass[2]
      u.uBare.value = hue === 'blue' ? HOLE + 36 : -1e5
      u.uBox.value.set(...((hue === 'green' ? [25.4, -91.5, 7.6, 6.6] : [9999, 0, 0, 0]) as [number, number, number, number]))
      u.uHole.value.set(...((p === 'blue' ? [0, HOLE, 3.5, 1] : [0, 0, 0, 0]) as [number, number, number, number]))
      u.uTill.value.set(...((hue === 'green' ? [-12, -32, 27, 37] : [9999, 0, 0, 0]) as [number, number, number, number]))
      hemi.color.set(m.hemi[0])
      hemi.groundColor.set(m.hemi[1])
      hemi.intensity = m.hemi[2]
      key.color.set(m.key[0])
      key.intensity = m.key[1]
      eye = p === 'upstairs' ? 5.1 : 1.68
      pos.set(at[0], 0, at[2])
      yaw = a
      pitch = at[1]
      vel = 0
      tight = false
      auto = null
      const home = p === 'blue' || p === 'green' ? [0, 1.12, 1.5, 0] : p === 'office' ? [-10, 1.12, -9.4, Math.PI / 2] : p === 'red' ? [0, 1.14, R9 - 0.12, Math.PI] : null
      mirror.visible = !!home
      if (home) mirror.position.set(home[0], home[1], home[2]), (mirror.rotation.y = home[3])
      seg.visible = flag.visible = tied && (p === 'blue' || p === 'green')
      if (tied && (p === 'blue' || p === 'green') && !pts.length) pts.push(new THREE.Vector3(0, lift(), 1.3))
      fold.copy(pos)
      ride = 0
      crowd()
      folk.visible = on && there()
      if (p === 'deck') deep!.visible = true
      big.g.visible = p === 'deck' || (big.mode !== 'off' && big.mode !== 'deep' && !m.inside)
      if (big2) big2.visible = big.g.visible && big.mode === 'two'
      if (p === 'deck') api.giant('deep')
    },
    place: () => where,
    look(dx, dy) {
      yaw += dx
      pitch = Math.max(-1.3, Math.min(1.25, pitch + dy))
      if (auto) auto.eyes = false
    },
    hand: (fn) => void (give = fn),
    halt: () => void (auto = null),
    walkTo(q, fast, eyes, done) {
      const [tx, tz] = q.stand ?? [pos.x, pos.z]
      const path: [number, number][] = []
      if (where === 'office') {
        // along the aisles: out to the nearest crossing, over, and down the other one
        const lane = (x: number) => [-7.5, 0, 7.5].reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))
        const a = lane(pos.x)
        const b = lane(tx)
        const cross = [-23.1, -3.7, 17.2].reduce((m, z) => (Math.abs(pos.z - z) + Math.abs(tz - z) < Math.abs(pos.z - m) + Math.abs(tz - m) ? z : m))
        path.push([a, pos.z])
        if (a !== b) path.push([a, cross], [b, cross])
        path.push([b, tz])
      }
      if (where === 'tunnel' && tx < -1.7 !== pos.x < -1.7) {
        // already between the jambs, the first point is behind: a second click must not walk back to it
        const within = pos.x > -2.7 && pos.x < -0.6 && Math.abs(pos.z + 9) < 0.42
        path.push(...((tx < -1.7 ? [[-0.6, -9], [-2.7, -9]] : [[-2.7, -9], [-0.6, -9]]) as [number, number][]).slice(within ? 1 : 0))
      }
      if (where === 'desk54') path.push([0, pos.z], [0, -11.9])
      if (where === 'red' && Math.hypot((pos.x + tx) / 2, (pos.z + tz) / 2) < 3) path.push([Math.sign(pos.x + tx || 1) * 4.4, (pos.z + tz) / 2])
      if (q.stand) path.push([tx, tz])
      const legs = path.filter(([x, z], i) => Math.hypot(x - (path[i - 1]?.[0] ?? pos.x), z - (path[i - 1]?.[1] ?? pos.z)) > 0.05)
      if (fast) {
        for (const [x, z] of legs) {
          const d = Math.hypot(x - pos.x, z - pos.z)
          const n = Math.ceil(d / 2)
          const [ox, oz] = [pos.x, pos.z]
          for (let i = 1; i <= n; i++) pos.set(ox + ((x - ox) * i) / n, 0, oz + ((z - oz) * i) / n), lay()
          far += d
        }
        yaw = Math.atan2(-(q.at[0] - pos.x), -(q.at[2] - pos.z))
        pitch = Math.atan2((q.gaze ?? q.at[1]) - eye, Math.hypot(q.at[0] - pos.x, q.at[2] - pos.z))
        return done()
      }
      const long = legs.reduce((a, [x, z], i) => a + Math.hypot(x - (legs[i - 1]?.[0] ?? pos.x), z - (legs[i - 1]?.[1] ?? pos.z)), 0)
      auto = { path: legs, look: [q.at[0], q.gaze ?? q.at[1], q.at[2]], v: MOOD[where].inside ? 4.2 : Math.min(13, 4 + long * 0.09), done, eyes }
    },
    busy: () => !!auto,
    feed(v) {
      on = v
      fold.copy(pos)
      crowd()
      folk.visible = v && there()
      labels.forEach((m, i) => (m.visible = !!i === v))
      if (!v && face7) face7.visible = false
      cam.fov = v ? 46 : base
      ratio = v ? 0.42 : 1
      api.size()
    },
    spot(at) {
      const v = new THREE.Vector3(...at).project(cam)
      return v.z > 1 || Math.abs(v.x) > 1.05 ? null : [((v.x + 1) / 2) * cv.clientWidth, ((1 - v.y) / 2) * cv.clientHeight, cam.position.distanceTo(new THREE.Vector3(...at))]
    },
    near: (at) => Math.hypot(pos.x - at[0], pos.z - at[2]),
    off(at, x = 0, y = 0) {
      const h = Math.tan((cam.fov * Math.PI) / 360)
      const a = Math.atan2(-(at[0] - pos.x), -(at[2] - pos.z)) - yaw + Math.atan(x * h * cam.aspect)
      return [Math.atan2(Math.sin(a), Math.cos(a)), Math.atan2(at[1] - eye, Math.hypot(at[0] - pos.x, at[2] - pos.z)) - pitch - Math.atan(y * h)]
    },
    taut: () => tight,
    side: (at) => { const a = yaw - Math.atan2(-(at[0] - pos.x), -(at[2] - pos.z)); return Math.atan2(Math.sin(a), Math.cos(a)) },
    rope: () => Math.round(laid),
    tie(v) {
      tied = v
      if (v && !pts.length) pts = [new THREE.Vector3(0, lift(), 1.3)]
    },
    corner() {
      // the same rope, laid as no one walked it: a straight line out to one side, and a square corner
      const n: THREE.Vector3[] = []
      const X = 74
      const z = pos.z
      for (let i = 0; i <= X; i += 1.5) n.push(new THREE.Vector3((i / X) * X, lift(), 1.3))
      for (let q = 1.3; q > z; q -= 1.5) n.push(new THREE.Vector3(X, q < HOLE + 31 ? 0.05 : lift(), q))
      for (let i = X; i > pos.x + 1; i -= 1.5) n.push(new THREE.Vector3(i, 0.05, z))
      pts = n
    },
    reel(fast, done) {
      auto = null
      give = null
      const p = pts.length > 2 ? pts.slice() : [new THREE.Vector3(0, 0, 1), pos.clone()]
      const T = fast ? 0 : 4.2
      if (!T) return done()
      let t = 0
      const f = (dt: number) => {
        t = Math.min(1, t + dt / T)
        const e = t * t * (3 - 2 * t)
        const i = (p.length - 1) * (1 - e)
        const a = p[Math.floor(i)]
        const b = p[Math.min(p.length - 1, Math.floor(i) + 1)]
        pos.set(a.x + (b.x - a.x) * (i % 1), 0, a.z + (b.z - a.z) * (i % 1))
        eye = 1.68 - Math.min(0.5, t * 4) * (1 - Math.max(0, t - 0.85) / 0.15)
        if (t < 1) return
        ticks.splice(ticks.indexOf(f), 1)
        eye = 1.68
        done()
      }
      ticks.push(f)
    },
    giant(m) {
      big.mode = m
      big.g.visible = m !== 'off'
      const f = yaw
      if (big2) big2.visible = m === 'two'
      // far enough for the haze: it clears a little while they go by
      u.uDens.value = fog.density = MOOD[where].dens * (MOOD[where].inside ? 1 : (1 + restless * 0.7) * (m === 'two' ? 0.5 : 1))
      if (m === 'two' && big2) {
        big.dir = Math.atan2(-Math.sin(f), Math.cos(f)) + Math.PI - 0.24
        const at = (g: THREE.Group, d: number, back: number) => { g.scale.setScalar(6.4); g.position.set(pos.x - Math.sin(f) * d - Math.cos(big.dir) * back, -0.9, pos.z - Math.cos(f) * d - Math.sin(big.dir) * back) }
        at(big.g, 330, 70)
        at(big2, 390, -6)
      }
      if (m === 'cross') {
        // crosses in front of wherever you are looking, two hundred metres off
        const cx = pos.x - Math.sin(f) * 175
        const cz = pos.z - Math.cos(f) * 175
        big.dir = Math.atan2(-Math.sin(f), Math.cos(f)) + Math.PI
        big.g.scale.setScalar(4.6)
        big.g.position.set(cx - Math.cos(big.dir) * 62, -0.7, cz - Math.sin(big.dir) * 62)
      }
      if (m === 'deep') (big.t = 0), big.g.scale.setScalar(3.2)
    },
    people(v) { known = v; folk.visible = on && there() },
    crowd: () => (folk.visible ? folk.children.reduce((n, m) => n + (m as THREE.InstancedMesh).count, 0) : 0),
    door: (v) => void (want1 = v ? 1 : 0),
    seventh(v) { want7 = v ? 1 : 0; if (v && face7) face7.visible = true },
    moved() { const v = far; far = 0; return v },
    heading: () => yaw,
    tick: (fn) => void ticks.push(fn),
    size() {
      const w = cv.clientWidth || innerWidth
      const h = cv.clientHeight || innerHeight
      gl.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.6 : 1.5) * ratio)
      gl.setSize(w, h, false)
      cam.aspect = w / h
      base = fovOf(w, h)
      cam.fov = on ? base * 0.76 : base
      cam.updateProjectionMatrix()
    },
    shot: () => (draw(), cv.toDataURL('image/jpeg', 0.8)),
    end() {
      cancelAnimationFrame(raf)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const q = m.material as THREE.Material | THREE.Material[] | undefined
        ;(Array.isArray(q) ? q : q ? [q] : []).forEach((e) => { (e as THREE.MeshBasicMaterial).map?.dispose(); e.dispose() })
      })
      wash.geometry.dispose()
      wash.material.dispose()
      gl.dispose()
      gl.forceContextLoss()
    },
  }
  let base = 72
  void discs
  api.size()
  raf = requestAnimationFrame(run)
  return api
}
