// The tank: SCP-682 in acid up to its ribs, seen through the inspection window. The body comes from
// body.ts and what happens to it from scenes.ts; here are its skin, the liquid, the
// light, and the things that are brought in.
import * as THREE from 'three'
import { sculpt, toMesh } from '../../ui/sdf-mesh'
import { ball, limb, type Prim, type Skin } from '../../ui/sdf'
import { body, type Spec } from './body'
import { EMPTY, LEVEL, rest, type Exit, type Scars, type Scene, type V } from './scenes'
import { FRAG, GRAINS, NOISE, PLAIN, PROP_F, PROP_V, VERT, wallFrag } from './shaders'

/** What the page is told while the chamber does its work. */
export interface Hooks { sky(day: number, night: number): void }
export interface Tank {
  /** Plays a scene. `beat` is called at each of its moments; resolves when it is over. */
  play(scene: Scene, next: Spec | null, beat: (name: string) => void): Promise<void>
  /** Somebody did the thing the scene was waiting for. */
  go(): void
  scar(z: Scars): void
  /** The animal is gone; the chamber stays as that exit left it. */
  empty(exit: Exit | 'nuts'): void
  /** It is brought back, as it was before the tests. */
  back(spec: Spec): void
  look(x: number, y: number): void
  snap(): void
  picture(w: number, h: number): HTMLCanvasElement
  end(): void
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

/** The clock of a scene, shared with the page that has no 3D: beats, the wait, and the poses of calm mode. */
export function clock(scene: Scene, calm: boolean, beat: (n: string) => void) {
  let real = 0
  let held = 0
  let free = scene.hold === undefined
  let i = 0
  let told = false
  const hold = () => {
    if (told) return
    told = true
    beat('hold')
  }
  const o = {
    k: 0, held: 0, over: false,
    go: () => void (free = true),
    tick(dt: number, stay = false) {
      if (calm) {
        // one picture at a time, long enough to read; the one before the wait stays until somebody acts
        const n = Math.min(scene.poses.length - 1, Math.floor(real / 2.1))
        const wait = !free && scene.poses[n + 1] !== undefined && scene.poses[n + 1] > scene.hold!
        o.k = scene.poses[n]
        if (!(wait && (real + dt) / 2.1 >= n + 1)) real += dt
        while (i < scene.beats.length && scene.beats[i][0] <= (n === scene.poses.length - 1 ? 1e9 : o.k)) beat(scene.beats[i++][1])
        if (wait) hold()
        o.over = real > scene.poses.length * 2.1 && !stay
        return
      }
      const next = real + dt
      if (!free && next >= scene.hold!) {
        real = scene.hold!
        held += dt
        hold()
      } else real = Math.min(scene.len, next)
      o.k = real
      o.held = held
      while (i < scene.beats.length && scene.beats[i][0] <= real) beat(scene.beats[i++][1])
      o.over = real >= scene.len && !stay
    },
  }
  return o
}

/** A figure of poured concrete: our own SCP-173, painted once on a small canvas. */
function figure(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 360
  c.height = 740
  const g = c.getContext('2d')!
  g.translate(180, 712)
  const body2 = new Path2D('M -112 -470 C -122 -420 -128 -330 -126 -240 C -124 -170 -114 -90 -100 0 L -14 0 L -8 -60 L 8 -60 L 14 0 L 100 0 C 112 -90 120 -170 122 -240 C 124 -330 120 -420 110 -470 C 86 -500 50 -510 0 -512 C -50 -510 -88 -500 -112 -470 Z')
  const head = new Path2D('M -58 -600 L -48 -660 L 0 -678 L 50 -664 L 66 -606 L 58 -540 L 20 -508 L -30 -508 L -56 -540 Z')
  const arm = new Path2D('M -112 -462 C -150 -420 -160 -330 -142 -236 L -104 -214 L -92 -262 C -112 -330 -108 -390 -92 -430 Z')
  const l = g.createLinearGradient(-130, 0, 130, 0)
  ;[[0, '#6d655e'], [0.3, '#b9aea2'], [0.62, '#cfc3b4'], [1, '#6a5e58']].forEach(([a, b]) => l.addColorStop(a as number, b as string))
  g.fillStyle = l
  g.fill(body2)
  g.fill(head)
  g.fill(arm)
  g.save()
  g.scale(-1, 1)
  g.fill(arm)
  g.restore()
  g.save()
  g.clip((() => { const p = new Path2D(body2); p.addPath(head); p.addPath(arm); return p })())
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 700; i++) {
    g.fillStyle = rnd() < 0.55 ? 'rgb(60 48 46 / 0.16)' : 'rgb(255 246 232 / 0.16)'
    const r = 1 + rnd() * rnd() * 13
    g.beginPath()
    g.ellipse(rnd() * 320 - 160, -rnd() * 690, r, r * (0.5 + rnd()), rnd() * 3, 0, 7)
    g.fill()
  }
  // rebar where the concrete came off, and old spray paint for a face
  g.strokeStyle = '#7b3b27'
  g.lineWidth = 6
  for (const [a, b, d] of [[-60, -150, 60], [-46, -146, 66], [40, -330, 50]]) (g.beginPath(), g.moveTo(a, b), g.lineTo(a + 5, b - d), g.stroke())
  g.fillStyle = '#5f7f3a'
  for (const x of [-24, 30]) (g.beginPath(), g.ellipse(x, -606, 17, 22, 0, 0, 7), g.fill())
  g.fillStyle = '#231a19'
  for (const x of [-24, 30]) (g.beginPath(), g.ellipse(x, -604, 9, 13, 0, 0, 7), g.fill())
  g.fillStyle = '#a5392a'
  g.beginPath()
  g.ellipse(2, -548, 27, 11, 0, 0, 7)
  g.fill()
  g.strokeStyle = 'rgb(165 57 42 / 0.7)'
  g.lineWidth = 5
  for (const x of [-12, 14]) (g.beginPath(), g.moveTo(x, -542), g.lineTo(x + 2, -500), g.stroke())
  g.restore()
  g.strokeStyle = 'rgb(50 30 32 / 0.55)'
  g.lineWidth = 5
  g.stroke(body2)
  g.stroke(head)
  return c
}
function paint(w: number, h: number, fn: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 4
  return t
}
const cardboard = (big: boolean) => (g: CanvasRenderingContext2D) => {
  const [w, h] = [g.canvas.width, g.canvas.height]
  g.fillStyle = '#c4935c'
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgb(120 72 36 / 0.16)'
  for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2)
  g.fillStyle = 'rgb(240 214 170 / 0.8)'
  g.fillRect(0, h * 0.44, w, h * 0.13)
  g.strokeStyle = '#7c4a24'
  g.lineWidth = 8
  g.strokeRect(0, 0, w, h)
  g.fillStyle = '#5a1d1c'
  g.font = `900 ${h * (big ? 0.24 : 0.3)}px 'Big Shoulders Stencil', Archivo, sans-serif`
  g.textBaseline = 'top'
  g.fillText('682', w * 0.07, h * 0.08)
  // this way up
  g.lineWidth = h * 0.03
  g.strokeStyle = '#5a1d1c'
  for (const x of [0.74, 0.86]) {
    g.beginPath()
    g.moveTo(w * x, h * 0.9)
    g.lineTo(w * x, h * 0.66)
    g.moveTo(w * (x - 0.035), h * 0.74)
    g.lineTo(w * x, h * 0.65)
    g.lineTo(w * (x + 0.035), h * 0.74)
    g.stroke()
  }
}

export function tank(cv: HTMLCanvasElement, reduced: boolean, first: Spec, scars: Scars, hooks: Hooks, ready: () => void): Tank | null {
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
  } catch {
    return null
  }
  gl.outputColorSpace = THREE.LinearSRGBColorSpace
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 30)
  const eye = new THREE.Vector3(2.4, 0.95, 5)
  const f = (value = 0) => ({ value })
  const c3 = (r = 1, g = 1, b = 1) => ({ value: new THREE.Color(r, g, b) })
  const U = {
    uT: f(), uJaw: f(), uYaw: f(0.5), uPitch: f(), uSway: f(reduced ? 0 : 1), uBig: f(1), uSwell: f(), uBelly: f(), uPart: f(), uPaw: f(), uShell: f(), uCrack: f(), uFrost: f(), uLid: f(), uWink: f(), uFade: f(),
    uGone: f(1.2), uHeat: f(), uEye: { value: eye }, uEdge: c3(0.95, 1, 0.4), uFx: c3(), uFxP: { value: new THREE.Vector3(1, 1.5, 1.5) }, uFxOn: f(),
    uLevel: f(LEVEL), uDim: f(1), uGrey: f(), uTint: c3(), uLiqA: c3(), uLiqB: c3(), uCoil: f(), uHole: f(), uHot: f(), uMelt: f(), uWall: f(), uBurst: f(), uRoof: f(), uSoot: f(),
    uMist: f(), uMistC: c3(), uMistTop: f(), uGlass: f(), uFlash: f(), uRes: { value: new THREE.Vector2(1, 1) }, uFall: f(), uFallC: c3(), uAlert: f(),
  }
  const mats: THREE.Material[] = []
  const shade = (vertexShader: string, fragmentShader: string, o: THREE.ShaderMaterialParameters = {}, extra: Record<string, { value: unknown }> = {}) => {
    const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...U, ...extra }, ...o })
    mats.push(m)
    return m
  }
  const glass = { transparent: true, depthWrite: false }
  const add = <T extends THREE.Object3D>(o: T, order = 0) => {
    o.renderOrder = order
    scene.add(o)
    return o
  }
  const mat = shade(VERT, FRAG, { side: THREE.DoubleSide })
  let mesh: THREE.Mesh | null = null
  // the arm, from the shoulder down, bent like the leg it stands for
  const bones: Prim[] = [ball([0, 0.02, -0.02], [0.34, 0.3, 0.26], 0.08, 0), limb([0, 0, 0], [-0.18, -0.34, 0.4], 0.23, 0.165, 0.12, 0), limb([-0.18, -0.34, 0.4], [0.24, -0.86, 0.42], 0.155, 0.1, 0.08, 0), ball([0.32, -0.94, 0.42], [0.17, 0.1, 0.14], 0.06, 0)]
  for (let i = -1; i < 3; i++) {
    const a = i * 0.4 - 0.18
    bones.push(limb([0.34, -0.94, 0.42], [0.42 + Math.cos(a) * 0.2, -1.03, 0.42 + Math.sin(a) * 0.24], 0.06, 0.045, 0.03, 0), limb([0.42 + Math.cos(a) * 0.2, -1.03, 0.42 + Math.sin(a) * 0.24], [0.4 + Math.cos(a) * 0.36, -1.14, 0.42 + Math.sin(a) * 0.3], 0.036, 0.006, 0.01, 2))
  }
  const arm = add(new THREE.Mesh(sculpt({ prims: bones, min: [-0.45, -1.25, -0.3], max: [0.95, 0.3, 0.95], cell: 0.034, bump: (x, y, z) => Math.sin(x * 11 + z * 7) * Math.sin(y * 13 - x * 4) * 0.012 }), shade(VERT, FRAG, { side: THREE.DoubleSide }, { uPaw: f(), uSwell: f(), uBelly: f(), uYaw: f(), uPitch: f(), uSway: f(), uPart: f() })))
  arm.frustumCulled = false
  arm.visible = false

  // ---- the chamber
  const back = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 30), shade(PLAIN, wallFrag(false))), -2)
  back.position.set(0, -4, -2.2)
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 4.2).rotateX(-Math.PI / 2), shade(PLAIN, wallFrag(true))), -2)
  floor.position.set(0, -1.1, -0.1)
  const lip = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 6), shade(PLAIN, `precision highp float; uniform float uT; varying vec3 vP; ${NOISE} void main() { vec3 c = mix(vec3(.34, .12, .12), vec3(.44, .17, .15), n3(vec3(vP.xy * vec2(1., 12.), 1.))); c += smoothstep(.03, .0, abs(vP.y + 1.13)) * .35; gl_FragColor = vec4(lamp(c), 1.); }`)))
  lip.position.set(0, -4.1, 1.98)
  // behind the wall, for when there is no wall
  const dark = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 20), shade(PLAIN, `precision highp float; uniform float uT; varying vec3 vP; ${NOISE} void main() { float l = smoothstep(2.4, .2, length((vP.xy - vec2(-1.8, 1.2)) * vec2(.5, 1.))); gl_FragColor = vec4(lamp(mix(vec3(.1, .035, .06), vec3(.46, .2, .17), l * .55)), 1.); }`)), -3)
  dark.position.set(0, 0, -5.4)
  // the number, stencilled on the steel, always behind the animal
  const nc = document.createElement('canvas')
  nc.width = 1024
  nc.height = 640
  const numT = new THREE.CanvasTexture(nc)
  numT.anisotropy = 4
  const num = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.625).translate(0.5, -0.3125, 0), shade('varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', `precision highp float; uniform float uT; uniform sampler2D uNum; varying vec2 vU; ${NOISE} void main() { float a = texture2D(uNum, vU).a; gl_FragColor = vec4(lamp(vec3(.49, .135, .125)), a * .86); }`, glass, { uNum: { value: numT } })), -1)
  const fam = "'Big Shoulders Stencil'"
  void Promise.resolve(document.fonts?.load(`900 200px ${fam}`, 'SCP-682')).catch(() => 0).then(() => {
    const g = nc.getContext('2d')!
    g.textBaseline = 'top'
    g.font = `900 190px ${fam}, Archivo, sans-serif`
    g.fillText('SCP-', 4, 0)
    g.font = `900 520px ${fam}, Archivo, sans-serif`
    g.fillText('682', 0, 130)
    numT.needsUpdate = true
  })
  const surf = add(new THREE.Mesh(new THREE.PlaneGeometry(26, 4.1, 120, 14).rotateX(-Math.PI / 2), shade(
    `varying vec3 vP; uniform float uT; ${NOISE} void main() { vec4 m = modelMatrix * vec4(position, 1.); m.y += wave(m.xz, uT); vP = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }`,
    `precision highp float; uniform float uT, uFxOn, uGone, uFrost; uniform vec3 uFx, uFxP, uEye; varying vec3 vP; ${NOISE}
      void main() { float n = n3(vec3(vP.x * 2.2 + uT * .15, vP.z * 5., uT * .22)); float r = n3(vec3(vP.x * 5. - uT * .2, vP.z * 13., uT * .35 + 4.));
        vec3 c = mix(uLiqA * vec3(.875, .875, .7), uLiqA * vec3(1.25, 1.175, 1.) + vec3(0., 0., .2), smoothstep(.35, .8, n)); c = mix(c, vec3(1., .82, .6), smoothstep(.66, .82, r) * .7);
        // foam where the body breaks the surface
        float d = abs(vP.z) - .58 * smoothstep(-3.2, -1., vP.x) * smoothstep(2.7, 1.2, vP.x) ; float fo = smoothstep(.2, .0, abs(d - .06)) * smoothstep(-3.3, -2.6, vP.x) * smoothstep(2.6, 1.7, vP.x) * smoothstep(.75, .4, abs(uLevel - .02)) * step(uGone, 1.);
        c = mix(c, mix(uLiqA, vec3(1.), .8), fo * smoothstep(.42, .62, n3(vec3(vP.xz * 9., uT * .5))));
        // it freezes over from where the nitrogen lands
        float ic = smoothstep(.0, .2, uFrost * 1.3 - length((vP.xz - vec2(.5, .3)) * vec2(.28, .4)) * .5 - n3(vec3(vP.xz * 3., 1.)) * .3); c = mix(c, vec3(.88, .96, 1.) - smoothstep(.05, .0, abs(n3(vec3(vP.xz * 2.4, 6.)) - .5)) * .25, ic);
        float fd = length(vP - uFxP); c += uFx * uFxOn * .5 / (1. + fd * fd);
        gl_FragColor = vec4(lamp(c), mix(.7, .95, ic)); }`, { ...glass, side: THREE.DoubleSide })), 2)
  // the cut of the liquid against the glass
  const cut = add(new THREE.Mesh(new THREE.PlaneGeometry(26, 14), shade(PLAIN, `precision highp float; uniform float uT; varying vec3 vP; ${NOISE}
      void main() { float y = vP.y - uLevel - wave(vP.xz, uT); if (y > 0. || vP.y < -1.13) discard;
        float d = -y; float a = .06 + .5 * smoothstep(.3, 2.2, d); vec3 c = mix(uLiqA * vec3(1.03, 1.03, 1.1), uLiqB * 1.1, smoothstep(0., 1.9, d));
        float ln = smoothstep(.034, .012, d); c = mix(c, mix(uLiqA, vec3(1.), .75), ln); a = max(a, ln * .95); a = max(a, smoothstep(.12, .03, d) * .45);
        gl_FragColor = vec4(lamp(c), a); }`, glass)), 4)
  cut.position.set(0, -6.9, 1.9)
  // what falls from the ceiling
  const fall = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 4, 1, 1).translate(0, 2, 0), shade('varying vec2 vU; varying vec3 vP; void main() { vU = uv; vec4 m = modelMatrix * vec4(position, 1.); vP = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }',
    `precision highp float; uniform float uT, uFall; uniform vec3 uFallC; varying vec2 vU; varying vec3 vP; ${NOISE} void main() { float x = abs(vU.x - .5) * 2.; float n = n3(vec3(vU.x * 9., vP.y * 1.6 + uT * 7., 1.)); float w = .5 + .22 * n + (1. - vU.y) * .16; float a = smoothstep(w, w - .3, x) * uFall; float hi = smoothstep(.45, .8, n3(vec3(vU.x * 14., vP.y * 2.6 + uT * 9., 3.))); gl_FragColor = vec4(lamp(mix(uFallC * .86, vec3(1.), hi)), a * (.7 + .3 * hi)); }`, { ...glass, side: THREE.DoubleSide })), 3)
  // the air by the glass: mist, frost, light
  const mist = add(new THREE.Mesh(new THREE.PlaneGeometry(26, 12), shade(PLAIN, `precision highp float; uniform float uT, uMist, uMistTop, uGlass, uFlash; uniform vec3 uMistC; uniform vec2 uRes; varying vec3 vP; ${NOISE}
      void main() { vec2 p = vP.xy; float n = n3(vec3(p * 1.1 + vec2(uT * .16, -uT * .22), uT * .15)) * .65 + n3(vec3(p * 2.7 + vec2(-uT * .1, -uT * .3), 4.)) * .35;
        float a = uMist * clamp(smoothstep(.12, .75, n + (uMistTop - p.y) * .42), 0., 1.) * .92; vec3 c = lamp(uMistC * (.82 + .3 * n));
        if (uGlass > .001) { vec2 s = gl_FragCoord.xy / uRes; vec2 e = min(s, 1. - s); float ed = min(e.x * uRes.x / uRes.y, e.y); vec2 g = gl_FragCoord.xy / uRes.y * 9.; float br = abs(n3(vec3(g * 1.7, 2.)) - .5) * 1.1 + abs(n3(vec3(g * 4.3, 5.)) - .5) * .7;
          float fr = smoothstep(.0, .14, uGlass * .46 - ed - br * .22); float a2 = fr * (.62 + .38 * smoothstep(.12, .0, br)); c = mix(c, vec3(.93, .98, 1.), a2 / max(a2 + a * (1. - a2), .001)); a = a2 + a * (1. - a2); }
        c = mix(c, vec3(1., .95, .84), uFlash); a = max(a, uFlash); gl_FragColor = vec4(c, a); }`, glass)), 8)
  mist.position.set(0, 0.6, 1.95)

  // ---- things
  const none = new THREE.Texture()
  const prop = (col: number, shine = 0.1, map: THREE.Texture | null = null) => shade(PROP_V, PROP_F, { side: THREE.DoubleSide }, { uCol: { value: new THREE.Color(col).convertLinearToSRGB() }, uShine: f(shine), uMap: { value: map ?? none }, uMapOn: f(map ? 1 : 0) })
  const group = (...m: THREE.Object3D[]) => {
    const g = new THREE.Group()
    g.add(...m)
    g.visible = false
    scene.add(g)
    return g
  }
  const M = (g: THREE.BufferGeometry, m: THREE.Material) => new THREE.Mesh(g, m)
  const shell = prop(0xb87a35)
  const nut = group(M(new THREE.LatheGeometry([[0, -0.13], [0.04, -0.12], [0.066, -0.08], [0.068, -0.04], [0.044, 0.005], [0.052, 0.05], [0.058, 0.09], [0.04, 0.125], [0, 0.135]].map(([a, b]) => new THREE.Vector2(a, b)), 14), shell))
  // the broom points along +y: the end of the handle is at 0
  const straw = prop(0xe0b04a)
  const broom = group(M(new THREE.CylinderGeometry(0.024, 0.024, 1.5, 8).translate(0, 0.75, 0), prop(0xb5432c, 0.4)), M(new THREE.CylinderGeometry(0.13, 0.06, 0.14, 10).translate(0, 1.54, 0), prop(0x3f7d8c, 0.3)), M(new THREE.CylinderGeometry(0.25, 0.13, 0.42, 14, 1, true).scale(1, 1, 0.55).translate(0, 1.8, 0), straw), M(new THREE.CircleGeometry(0.25, 14).rotateX(-Math.PI / 2).scale(1, 1, 0.55).translate(0, 1.99, 0), prop(0xc8963a)))
  const statT = new THREE.CanvasTexture(figure())
  const statM = shade(PROP_V, PROP_F, { side: THREE.DoubleSide }, { uCol: c3(0.86, 0.84, 0.82), uShine: f(0), uMap: { value: statT }, uMapOn: f(1) })
  const cable = prop(0x4a2024)
  const statue = group(M(new THREE.PlaneGeometry(1.06, 2.18).translate(0, 1.09, 0), statM), M(new THREE.BoxGeometry(1.5, 0.09, 0.8).translate(0, -0.03, 0), prop(0xb9c0b8, 0.5)), ...[-0.66, 0.66].map((x) => M(new THREE.BoxGeometry(0.03, 6, 0.03).translate(x, 3, 0), cable)))
  const steelT = paint(1024, 512, (g) => {
    g.fillStyle = '#c9cfc6'
    g.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgb(${i % 2 ? '255 255 255' : '70 60 60'} / 0.05)`
      g.fillRect(0, Math.random() * 512, 1024, 1 + Math.random() * 6)
    }
    g.fillStyle = '#e8b92f'
    g.fillRect(0, 420, 1024, 92)
    g.fillStyle = '#3a0f16'
    for (let x = -80; x < 1024; x += 110) {
      g.beginPath()
      g.moveTo(x, 512)
      g.lineTo(x + 92, 420)
      g.lineTo(x + 148, 420)
      g.lineTo(x + 56, 512)
      g.fill()
    }
    g.font = "900 230px 'Big Shoulders Stencil', Archivo, sans-serif"
    g.textBaseline = 'top'
    g.fillStyle = '#7d2220'
    g.fillText('682', 60, 90)
    for (let x = 30; x < 1024; x += 96) for (const y of [26, 392]) (g.beginPath(), g.arc(x, y, 8, 0, 7), g.fill())
  })
  const steel = prop(0xffffff, 0.35, steelT)
  const cardT = paint(512, 384, cardboard(false))
  const cardBig = paint(1024, 512, cardboard(true))
  const crateG = new THREE.BoxGeometry(6.3, 2.9, 2.5)
  const crate = group(M(crateG, steel), ...[-2.4, 2.4].map((x) => M(new THREE.BoxGeometry(0.06, 8, 0.06).translate(x, 5.3, 0), cable)))
  const cardM = prop(0xffffff, 0, cardBig)
  const N18 = 18
  const boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.6, 0.7), prop(0xffffff, 0, cardT), N18)
  boxes.frustumCulled = false
  boxes.visible = false
  scene.add(boxes)
  // boards over what was broken
  const wood = paint(512, 64, (g) => {
    g.fillStyle = '#d9a566'
    g.fillRect(0, 0, 512, 64)
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgb(120 66 30 / ${0.12 + Math.random() * 0.25})`
      g.lineWidth = 1 + Math.random() * 2
      const y = Math.random() * 64
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(150, y + 8, 340, y - 8, 512, y + 3)
      g.stroke()
    }
    g.fillStyle = '#4a2420'
    for (const x of [16, 30, 482, 496]) (g.beginPath(), g.arc(x, x % 4 ? 20 : 44, 4, 0, 7), g.fill())
  })
  const woodM = prop(0xffffff, 0, wood)
  const plank = (x: number, y: number, l: number, a: number) => {
    const b = M(new THREE.BoxGeometry(l, 0.24, 0.06), woodM)
    b.position.set(x, y, -2.1)
    b.rotation.z = a
    b.scale.setScalar(0.001)
    scene.add(b)
    return b
  }
  const patches: Record<'hole' | 'wall', THREE.Mesh[]> = {
    hole: [plank(2.42, 1.5, 1.62, 0.1), plank(2.4, 1.12, 1.7, -0.07), plank(2.46, 0.74, 1.54, 0.14)],
    wall: [plank(-0.6, 1.5, 1.9, -0.18), plank(-0.45, 1.12, 1.7, 0.24)],
  }
  let nailed = { hole: scars.hole, wall: scars.wall }

  // ---- bubbles, and one shared cloud of particles
  const dot = `varying float vS; varying vec3 vC; uniform float uT; ${NOISE} void main() { vec2 p = gl_PointCoord - .5; float r = length(p); if (r > .5) discard; `
  const NB = reduced ? 40 : 110
  const bub = new THREE.BufferGeometry()
  const bp = new Float32Array(NB * 3)
  for (let i = 0; i < NB; i++) bp.set([Math.random() * 6 - 3, Math.random() * 1.6, Math.random() * 1.6 - 0.2], i * 3)
  bub.setAttribute('position', new THREE.BufferAttribute(bp, 3))
  const PXS = { value: 600 }
  const bubs = add(new THREE.Points(bub, shade(`uniform float uT, uPx, uLevel; varying float vS; varying vec3 vC; void main() { vec3 p = position; float h = max(.02, uLevel + 1.06); float sp = .1 + fract(position.x * 7.3) * .22; p.y = -1.06 + mod(position.y + uT * sp, h); p.x += sin(uT * 2. + position.z * 9.) * .02; vS = smoothstep(-1.06, -.8, p.y) * smoothstep(.0, .3, h); vC = vec3(1.); vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = uPx * (.012 + fract(position.z * 13.) * .03) / -m.z; }`,
    dot + `float a = smoothstep(.5, .4, r) * (.25 + .75 * smoothstep(.28, .46, r)); a += smoothstep(.12, .05, length(p - vec2(-.14))) ; gl_FragColor = vec4(lamp(mix(uLiqA, vec3(1.), .8)), min(a, 1.) * .62 * vS); }`, glass, { uPx: PXS })), 5)
  bubs.frustumCulled = false
  const NP = 520
  const pp = new Float32Array(NP * 3)
  const pc = new Float32Array(NP * 3)
  const ps = new Float32Array(NP)
  const pv = new Float32Array(NP * 3)
  const pl = new Float32Array(NP)
  const pgr = new Float32Array(NP)
  const pg = new THREE.BufferGeometry()
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3))
  pg.setAttribute('col', new THREE.BufferAttribute(pc, 3))
  pg.setAttribute('sz', new THREE.BufferAttribute(ps, 1))
  const pts = add(new THREE.Points(pg, shade('attribute vec3 col; attribute float sz; uniform float uPx; varying float vS; varying vec3 vC; void main() { vC = col; vS = sz; vec4 m = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = uPx * sz / -m.z; }',
    dot + 'float so = smoothstep(.16, .3, vS); gl_FragColor = vec4(lamp(vC), mix(smoothstep(.5, .36, r) * .95, smoothstep(.5, .05, r) * .42, so)); }', glass, { uPx: PXS })), 6)
  pts.frustumCulled = false
  let head = 0
  /** Grains still in the air. With none, nothing is sent to the graphics card and nothing is drawn. */
  let alive = 0
  const owed: Record<string, number> = {}
  const spit = (name: string, rate: number, dt: number, h: V) => {
    const g = GRAINS[name]
    owed[name] = Math.min(60, (owed[name] ?? 0) + rate * dt)
    while (owed[name] >= 1) {
      owed[name]--
      const i = head++ % NP
      pp.set(g.at(h), i * 3)
      pv.set(g.v(), i * 3)
      const k = 0.78 + Math.random() * 0.3
      pc.set(g.c.map((q) => q * k), i * 3)
      ps[i] = g.s * (0.6 + Math.random() * 0.8)
      pl[i] = g.l * (0.6 + Math.random() * 0.6)
      pgr[i] = g.g
    }
  }

  // ---- the next body is made aside while the scene plays
  let worker: Worker | null = null
  try {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  } catch {
    worker = null
  }
  let ask = 0
  const make = (spec: Spec) =>
    new Promise<THREE.BufferGeometry>((done) => {
      const n = ++ask
      const here = () => done(toMesh(body(spec)))
      if (!worker) return void setTimeout(here, 20)
      worker.onmessage = (e: MessageEvent<{ n: number; s: Skin }>) => e.data.n === n && done(toMesh(e.data.s))
      worker.onerror = () => {
        worker = null
        here()
      }
      worker.postMessage({ ...spec, n })
    })
  const wear = (g: THREE.BufferGeometry) => {
    if (!mesh) {
      mesh = new THREE.Mesh(g, mat)
      mesh.frustumCulled = false
      scene.add(mesh)
    } else {
      mesh.geometry.dispose()
      mesh.geometry = g
    }
  }

  let run: { scene: Scene; c: ReturnType<typeof clock>; geo: THREE.BufferGeometry | null; wants: boolean; done: () => void } | null = null
  let kept: Exit | 'nuts' | null = null
  let gone = 0
  let edge = 9
  let t = 0
  let roar = 0
  let look = [0, 0]
  let ended = false
  let size0 = 1 + first.parts.length * 0.012
  // The programs are made apart, while the page answers: the first drawing used to stop everything until all of them were done.
  let warm = false
  const programs = gl.compileAsync(scene, cam).catch(() => 0)
  void Promise.all([make(first), programs]).then(([g]) => {
    if (ended) return g.dispose()
    warm = true
    wear(g)
    ready()
  })
  const v3 = new THREE.Vector3()
  const q4 = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const m4 = new THREE.Matrix4()
  const one = new THREE.Vector3()
  /** Where a point of the head is now. */
  const onHead = (x: number, y: number, z: number, o: THREE.Vector3) => {
    const a = U.uPitch.value
    const b = U.uYaw.value
    let dx = x - 1.05
    let dy = y - 0.35
    const px = dx * Math.cos(a) - dy * Math.sin(a) + 1.05
    const py = dx * Math.sin(a) + dy * Math.cos(a) + 0.35
    dx = px - 0.95
    dy = z
    return o.set(dx * Math.cos(b) - dy * Math.sin(b) + 0.95, py, dx * Math.sin(b) + dy * Math.cos(b)).multiplyScalar(U.uBig.value).add(mesh!.position)
  }
  const onPaw = (o: THREE.Vector3) => {
    arm.updateMatrixWorld()
    return o.set(0.5, -1.0, 0.46).multiplyScalar(U.uBig.value).applyMatrix4(arm.matrixWorld)
  }
  const A = new THREE.Vector3()
  const B = new THREE.Vector3()
  const D = new THREE.Vector3()

  const step = (dt: number) => {
    const s = rest(scars)
    if (kept) EMPTY(kept, s)
    if (run) {
      const r = run
      if (!(import.meta.env.DEV && cv.dataset.stop && r.c.k >= +cv.dataset.stop)) r.c.tick(dt * (import.meta.env.DEV ? +(cv.dataset.rate ?? 1) : 1), r.wants && !r.geo)
      r.scene.run(r.c.k, s, r.c.held)
      if (import.meta.env.DEV) cv.dataset.k = r.c.k.toFixed(2)
      if (reduced) (s.shake = 0), (s.flash = 0), (s.emit = [])
      if (r.geo && r.wants && r.c.k >= r.scene.swap) {
        wear(r.geo)
        r.wants = false
        r.geo = null
        size0 += 0.012
      }
    }
    t += dt * (1 - s.still)
    U.uT.value = reduced ? 1.3 : t
    if (!run) gone = Math.max(0, gone - dt * 0.8)
    roar = Math.max(0, roar - dt * 0.75)
    const rr = Math.sin(Math.min(1, roar) * Math.PI) * s.free
    const live = (reduced ? 0 : 1 - s.still) * s.free
    const ease2 = (a: { value: number }, b: number, k: number) => (a.value += (b - a.value) * (reduced ? 1 : Math.min(1, dt * k)))
    U.uJaw.value = s.jaw - rr * 0.62 + Math.sin(t * 0.9) * 0.03 * live
    ease2(U.uPitch, s.pitch + rr * 0.24 - look[1] * 0.08 * s.free, 9)
    ease2(U.uYaw, s.yaw + look[0] * 0.18 * s.free + Math.sin(t * 0.37) * 0.05 * live, 5)
    U.uSway.value = reduced ? 0 : 1
    U.uGone.value = Math.max(gone, s.gone)
    U.uEdge.value.setRGB(1, 0.62, 0.3)
    for (const [k, v] of [['uSwell', s.swell], ['uBelly', s.belly], ['uPart', s.part], ['uPaw', s.paw], ['uShell', s.shell], ['uCrack', s.crack], ['uFrost', s.frost], ['uLid', s.lid], ['uWink', s.wink], ['uFade', s.fade], ['uHeat', s.heat], ['uLevel', s.level], ['uDim', s.dim], ['uGrey', s.grey],
      ['uCoil', s.coil], ['uHole', s.hole], ['uHot', s.hot], ['uMelt', s.melt], ['uWall', s.wall], ['uBurst', s.burst], ['uRoof', s.roof], ['uSoot', s.soot], ['uMist', s.mist], ['uMistTop', s.mistTop], ['uGlass', s.glass], ['uFlash', s.flash], ['uFall', s.fall], ['uFxOn', s.lamp]] as const) U[k].value = v
    U.uTint.value.setRGB(...s.tint)
    U.uLiqA.value.setRGB(...s.liqA)
    U.uLiqB.value.setRGB(...s.liqB)
    U.uMistC.value.setRGB(...s.mistC)
    U.uFallC.value.setRGB(...s.fallC)
    U.uFx.value.setRGB(...s.lampC)
    U.uFxP.value.set(...s.lampP)
    U.uBig.value = size0 * s.big
    if (mesh) {
      mesh.visible = s.body
      // on a narrow window the statue stands further in, and the animal gives it the same room
      const give = s.statue ? Math.min(0, edge - s.statue.x) * clamp(1 - s.statue.y / 3.6) : 0
      mesh.position.set(s.at[0] + give, s.at[1] - Math.sin(t * 0.7) * 0.012 * live, s.at[2])
      mesh.rotation.set(0, s.turn, s.tilt)
    }
    surf.position.set(0, s.level, -0.15)
    surf.visible = cut.visible = bubs.visible = s.level > -1.08
    mist.visible = s.mist + s.glass + s.flash > 0.002
    dark.visible = s.burst > 0
    fall.visible = s.fall > 0.002
    fall.position.set(s.fallX, Math.max(s.level, -1.08), 0.5)
    fall.scale.set(s.fallC[2] > 0.99 ? 1.15 : 0.62, 1, 1)
    arm.visible = !!mesh && s.body && s.paw > 0.001
    if (arm.visible) {
      arm.scale.setScalar(0.9)
      arm.position.set(0.78, -0.02, 0.36).multiplyScalar(U.uBig.value).add(mesh!.position)
      arm.rotation.set(0, -0.2 - (1 - Math.min(1, s.paw)) * 1.1 * clamp(s.paw * 3), s.paw * 1.87)
    }
    // ---- things
    nut.visible = !!s.nut
    if (s.nut) (nut.position.set(...s.nut), nut.rotation.set(t * 6, 0, t * 9), nut.scale.setScalar(1.35))
    broom.visible = !!s.broom && !!mesh
    if (s.broom && mesh) {
      const b = s.broom
      // into the near eye, the handle first, from where you stand
      onHead(1.82, 0.6, 0.19, A)
      D.set(0.95, 0.34, 0.62).normalize()
      if (b.grip === 'fly') broom.position.set(5.6, 1.5, 3.3).lerp(A, b.t).add(v3.set(0, Math.sin(b.t * Math.PI) * 0.5, 0))
      else if (b.grip === 'eye') (broom.position.copy(A).addScaledVector(D, -0.12), D.add(v3.set(b.spin * 0.6, b.spin, 0)).normalize())
      else {
        onPaw(B)
        v3.set(0.16 + b.spin * 0.8, 1, 0.24).normalize()
        const e = b.grip === 'paw' ? b.t : 1
        D.lerp(v3, e).normalize()
        broom.position.copy(A).addScaledVector(D, -0.12).lerp(B.addScaledVector(v3, -0.55), e)
        if (b.grip === 'toss') (broom.position.add(v3.set(b.t * 5.4, Math.sin(b.t * 2.4) * 1.1, b.t * 1.4)), D.applyAxisAngle(v3.set(0, 0, 1), -b.t * 5))
      }
      broom.quaternion.copy(q4.setFromUnitVectors(up, D))
    }
    statue.visible = !!s.statue
    if (s.statue) (statue.position.set(Math.min(s.statue.x, edge), s.statue.y - 0.02, s.statue.z), statue.scale.set(s.statue.s, 1, 1), (statue.rotation.y = 0.18))
    crate.visible = !!s.crate
    if (s.crate) {
      crate.position.set(...s.crate.at)
      const c = crate.children[0] as THREE.Mesh
      c.material = s.crate.card ? cardM : steel
      crate.children.slice(1).forEach((o) => (o.visible = !s.crate!.card || s.crate!.at[1] > 0.3))
    }
    boxes.visible = !!s.boxes
    if (s.boxes) {
      const { drop, shake, open } = s.boxes
      for (let i = 0; i < N18; i++) {
        const row = i < 7 ? 0 : i < 13 ? 1 : 2
        const n = i - [0, 7, 13][row]
        const w = [7, 6, 5][row]
        const d = clamp((drop - i * 0.045) / 0.2)
        const w1 = Math.sin(t * 17 + i * 2.1) * shake * 0.035
        v3.set((n - (w - 1) / 2) * 0.93 + 0.2 + w1, -0.76 + row * 0.62 + (1 - d * d) * 3.4 + Math.abs(w1) * 0.8, 0.45 - row * 0.12 + ((i * 7) % 3) * 0.05)
        q4.setFromEuler(new THREE.Euler(0, ((i * 5) % 7) * 0.03 - 0.09 + w1, w1 * 1.6))
        const o = d <= 0 ? 0.0001 : 1 - open
        boxes.setMatrixAt(i, m4.compose(v3, q4, one.set(1 + open * 0.7, o, 1 + open * 0.7).multiplyScalar(d <= 0 ? 0.0001 : Math.max(0.0001, 1 - open * open))))
      }
      boxes.instanceMatrix.needsUpdate = true
    }
    for (const k of ['hole', 'wall'] as const) {
      const want = scars[k] && !run ? 1 : 0
      if (want) nailed[k] = reduced ? 1 : Math.min(1, nailed[k] + dt * 0.9)
      patches[k].forEach((b, i) => {
        const q = clamp((nailed[k] - i * 0.3) / 0.22)
        b.visible = q > 0 && s.burst < 0.02
        b.scale.setScalar(Math.max(0.001, q * (1 + Math.sin(q * Math.PI) * 0.25)))
      })
    }
    hooks.sky(s.day, s.night)
    // particles
    const flow = 1 - s.still * 0.985
    const h: V = mesh ? [mesh.position.x, mesh.position.y, mesh.position.z] : [0, 0, 0]
    if (s.crate) h[1] = s.crate.at[1]
    for (const [n, r] of s.emit) spit(n, r, dt, h)
    // what hangs in the air falls when the air is back
    const hang = s.still > 0.3
    const had = alive
    alive = 0
    for (let i = 0; i < NP; i++) {
      if (ps[i] <= 0) continue
      alive++
      if (pl[i] > 4 && !hang && s.still < 0.05) pl[i] = 1.4
      pl[i] -= dt * flow
      if (pl[i] <= 0) {
        ps[i] = 0
        continue
      }
      pv[i * 3 + 1] -= dt * pgr[i] * flow
      for (let a = 0; a < 3; a++) pp[i * 3 + a] += pv[i * 3 + a] * dt * flow
      if (pl[i] < 1) ps[i] *= 1 - dt * 0.9
    }
    pts.visible = alive > 0
    if (alive || had) pg.attributes.position.needsUpdate = pg.attributes.col.needsUpdate = pg.attributes.sz.needsUpdate = true
    // a shaken window, never the page
    const j = s.shake * 0.045
    cam.position.set(eye.x + Math.sin(t * 37) * j, eye.y + Math.sin(t * 43 + 1) * j, eye.z)
    if (run?.c.over) {
      const r = run
      run = null
      r.geo?.dispose()
      r.done()
    }
  }
  const frame = (w: number, h: number) => {
    const a = w / h
    cam.aspect = a
    // wide: the whole animal; narrow: from the hip to the snout
    const k = clamp((a - 0.8) / 1.1)
    cam.fov = 40 - 10 * k
    const dist = 6.6 - k * 0.3
    const cx = 0.78 - 0.36 * k
    eye.set(cx + 1.75, 0.98, dist * 0.94)
    cam.position.copy(eye)
    cam.lookAt(cx, 0.3, 0)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    // where the top left corner of the window meets the wall
    const px = w / Math.max(1, cv.clientWidth || w)
    // how far right something as deep as the statue can stand and still be whole
    const right = new THREE.Vector3(1, 0, 0.5).unproject(cam).sub(cam.position)
    edge = cam.position.x + (right.x * (0.1 - cam.position.z)) / right.z - 0.5
    const corner = new THREE.Vector3(-1 + (22 * px * 2) / w, 1 - (20 * px * 2) / h, 0.5).unproject(cam).sub(cam.position)
    const q = (-2.18 - cam.position.z) / corner.z
    num.position.copy(cam.position).addScaledVector(corner, q)
    num.scale.setScalar(a < 1 ? 1.5 : 1.75)
  }
  // a slow machine gets fewer pixels, never fewer frames
  let ease = 1
  let slow = 0
  const pace = (ms: number) => {
    slow = slow * 0.95 + ms * 0.05
    if (slow > 30 && ease > 0.45) {
      ease *= 0.8
      slow = 16
      size()
    }
  }
  const size = () => {
    const r = cv.parentElement!.getBoundingClientRect()
    const w = Math.max(2, Math.round(cv.parentElement!.clientWidth || r.width))
    const h = Math.max(2, Math.round(cv.parentElement!.clientHeight || r.height))
    const dpr = Math.max(0.6, Math.min(w < 500 ? 2 : 1.5, devicePixelRatio || 1) * ease)
    gl.setPixelRatio(dpr)
    gl.setSize(w, h, false)
    PXS.value = h * dpr * 1.6
    U.uRes.value.set(w * dpr, h * dpr)
    frame(w, h)
  }
  const render = () => gl.render(scene, cam)
  let shown = true
  const io = new IntersectionObserver((e) => (shown = e[e.length - 1].isIntersecting))
  io.observe(cv)
  const ro = new ResizeObserver(size)
  ro.observe(cv.parentElement!)
  size()
  let raf = 0
  let last = performance.now()
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    if (!warm) return void (last = now)
    const dt = Math.min(0.06, (now - last) / 1000)
    pace(Math.min(80, now - last))
    last = now
    if (!shown && !run) return
    step(dt)
    if (shown) render()
  }
  raf = requestAnimationFrame(loop)
  return {
    play: (sc, next, beat) =>
      new Promise((done) => {
        gone = 0
        const r = { scene: sc, c: clock(sc, reduced, beat), geo: null as THREE.BufferGeometry | null, wants: !!next, done }
        run = r
        if (next)
          void make(next).then((g) => {
            if (ended || run !== r) return g.dispose()
            r.geo = g
          })
      }),
    go: () => run?.c.go(),
    scar: (z) => (scars = { ...z }),
    empty: (e) => (kept = e),
    back(spec) {
      kept = null
      size0 = 1
      void make(spec).then((g) => {
        if (ended) return g.dispose()
        wear(g)
        gone = reduced ? 0 : 1.2
      })
    },
    look: (x, y) => (look = [x, y]),
    snap: () => (roar = 1),
    picture(w, h) {
      const o = document.createElement('canvas')
      o.width = w
      o.height = h
      gl.setPixelRatio(1)
      gl.setSize(w, h, false)
      U.uRes.value.set(w, h)
      frame(w, h)
      render()
      o.getContext('2d')!.drawImage(gl.domElement, 0, 0)
      size()
      render()
      return o
    },
    end() {
      ended = true
      cancelAnimationFrame(raf)
      worker?.terminate()
      io.disconnect()
      ro.disconnect()
      scene.traverse((q) => (q as THREE.Mesh).geometry?.dispose())
      mats.forEach((m) => m.dispose())
      ;[numT, statT, steelT, cardT, cardBig, wood, none].forEach((x) => x.dispose())
      boxes.dispose()
      gl.dispose()
    },
  }
}
