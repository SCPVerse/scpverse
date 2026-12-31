// SCP-105: the room next door, in 3D, seen three ways with one set of things in it: by whoever walks in it with the
// camera, through the window of the visiting room, and out of a photo, from the exact spot where the lens was.
// Her hand is really in the room: it comes out of nothing at the plane of the lens, and both pictures show it.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Hand, YOURS, type Build, type Shape } from '../049/hand'
import { above, add, ahead, BOARD, CHAIR, CLOCK, FRAME, KNIGHT, LAMP, POT, RADIO, REACH, right, ROOM, SPOT, TABLE, type Id, type Pose, type V, type Verdict } from './reach'

type G2 = CanvasRenderingContext2D
export interface Kept { frame: boolean; clock: boolean; knight: boolean; plant: boolean; radio: boolean; lamp: boolean }
export type Beat = 'in' | 'touch' | 'wind' | 'set' | 'knock' | 'strain' | 'grab' | 'out'
export interface Stage {
  kept: Kept
  /** When it can be drawn without stopping the page. */
  ready: Promise<void>
  /** Where each thing can be touched right now. */
  spots(): Record<Id, V>
  /** The canvas in device pixels. */
  size(w: number, h: number): void
  walk(p: Pose, half: number): void
  /** The square picture from a pose, copied out. `live` shows how far she reaches. */
  photo(p: Pose, to: G2, live: boolean): void
  /** What the window shows, copied out. `shift`: metres kept free on the right, where her head is in the way. */
  window(to: G2, shift?: number): void
  step(dt: number): void
  /** Her hand goes in through a photo and does what it can. */
  reach(p: Pose, v: Verdict, hit: (b: Beat, at: V) => void): Promise<void>
  /** Another day: everything as it was found. */
  reset(): void
  /** Where the hand is, or null while there is none. */
  hand(): V | null
  busy(): boolean
  stop(): void
}

const HERS: Build = { ...YOURS, tip: 0.72, wide: 0.92, knuckle: YOURS.knuckle.map((k) => ({ ...k, r: k.r * 0.9 })), thumb: { ...YOURS.thumb, r: YOURS.thumb.r * 0.9 } }
const POSES = {
  open: { f: [[0.12, 0.3, 0.2, 0.02], [0.1, 0.32, 0.2, 0], [0.16, 0.36, 0.22, -0.02], [0.24, 0.4, 0.24, -0.06]], t: [-0.45, 0.1, 0.16, 0.2, 0.9] },
  far: { f: [[-0.12, 0.06, 0.03, -0.05], [-0.08, 0.05, 0.03, 0], [-0.06, 0.08, 0.05, 0.04], [0.02, 0.14, 0.08, 0.12]], t: [-0.7, 0, 0.05, 0.1, 0.8] },
  pinch: { f: [[0.62, 0.72, 0.3, 0.04], [0.72, 0.86, 0.36, 0.01], [0.62, 0.9, 0.46, -0.03], [0.56, 0.86, 0.46, -0.1]], t: [0.02, 0.4, 0.34, 0.34, 1.3] },
  knock: { f: [[1.0, 1.4, 0.7, 0.02], [1.02, 1.44, 0.7, 0], [1.06, 1.44, 0.7, -0.03], [1.1, 1.4, 0.7, -0.1]], t: [-0.02, 0.16, 0.5, 0.7, 1.0] },
  push: { f: [[0.02, 0.14, 0.1, -0.03], [0.0, 0.14, 0.1, 0], [0.02, 0.16, 0.12, 0.02], [0.06, 0.2, 0.14, 0.06]], t: [-0.6, 0.05, 0.1, 0.12, 0.75] },
} satisfies Record<string, Shape>
type PoseName = keyof typeof POSES

const paper = (w: number, h: number, f: (g: G2) => void) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  f(c.getContext('2d')!)
  return c
}
const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}
/** The painting: a small boat at sea. The only window this floor has. */
const seaPainting = paper(620, 460, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 230)
  sky.addColorStop(0, '#9cc7d2')
  sky.addColorStop(1, '#f3dcb4')
  g.fillStyle = sky
  g.fillRect(0, 0, 620, 460)
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgb(255 244 220 / ${0.16 + rnd(i) * 0.2})`
    g.beginPath()
    g.ellipse(rnd(i + 9) * 620, 40 + rnd(i + 3) * 120, 40 + rnd(i) * 80, 7 + rnd(i + 1) * 10, -0.05, 0, 7)
    g.fill()
  }
  for (let r = 0; r < 34; r++) {
    const y = 214 + r * 7.4
    const k = r / 34
    g.fillStyle = `rgb(${40 - k * 22} ${118 - k * 58} ${142 - k * 54})`
    g.beginPath()
    g.moveTo(0, 470)
    for (let x = 0; x <= 620; x += 10) g.lineTo(x, y + Math.sin(x * (0.05 - k * 0.032) + r * 1.9) * (1.5 + k * 9))
    g.lineTo(620, 470)
    g.fill()
    if (r % 3 === 1) {
      g.strokeStyle = `rgb(226 240 236 / ${0.2 + k * 0.4})`
      g.lineWidth = 1 + k * 3
      g.beginPath()
      const s = rnd(r) * 420
      for (let x = s; x < s + 90 + k * 120; x += 6) g.lineTo(x, y + Math.sin(x * (0.05 - k * 0.032) + r * 1.9) * (1.5 + k * 9) - 1)
      g.stroke()
    }
  }
  g.fillStyle = '#6b2d1c'
  g.beginPath()
  g.moveTo(352, 236)
  g.quadraticCurveTo(396, 266, 452, 232)
  g.lineTo(440, 262)
  g.quadraticCurveTo(396, 276, 366, 260)
  g.fill()
  g.fillStyle = '#fbf3df'
  g.beginPath()
  g.moveTo(402, 112)
  g.quadraticCurveTo(452, 170, 448, 226)
  g.lineTo(402, 230)
  g.fill()
  g.fillStyle = '#e4cfa4'
  g.beginPath()
  g.moveTo(396, 132)
  g.quadraticCurveTo(362, 186, 360, 228)
  g.lineTo(396, 230)
  g.fill()
})
const wallpaper = paper(256, 256, (g) => {
  g.fillStyle = '#d9c39c'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#d3bb91' : '#dec9a4'
    g.fillRect(i * 32, 0, 32, 256)
    g.fillStyle = 'rgb(168 138 92 / 0.45)'
    g.fillRect(i * 32, 0, 1.5, 256)
  }
  g.fillStyle = 'rgb(120 146 142 / 0.55)'
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const [x, y] = [16 + i * 64, 32 + j * 64 + (i % 2) * 32]
    g.beginPath()
    g.ellipse(x, y - 8, 3.4, 8, 0, 0, 7)
    g.ellipse(x - 6, y, 3, 7, 0.9, 0, 7)
    g.ellipse(x + 6, y, 3, 7, -0.9, 0, 7)
    g.fill()
  }
})
const carpet = paper(256, 256, (g) => {
  g.fillStyle = '#8c6d4e'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 3800; i++) {
    g.fillStyle = `rgb(${i % 2 ? '72 52 34' : '176 146 110'} / 0.24)`
    g.fillRect(rnd(i) * 256, rnd(i + 5000) * 256, 2, 2 + (i % 3))
  }
})
const rugCloth = paper(512, 512, (g) => {
  g.fillStyle = '#255a6c'
  g.fillRect(0, 0, 512, 512)
  for (const [r, c, w] of [[240, '#e9dbb8', 12], [212, '#b8613a', 9], [190, '#e9dbb8', 4], [104, '#e9dbb8', 6], [84, '#3d8497', 20]] as const) {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    g.arc(256, 256, r, 0, 7)
    g.stroke()
  }
  g.fillStyle = '#4b93a4'
  for (let i = 0; i < 24; i++) {
    g.save()
    g.translate(256, 256)
    g.rotate((i / 24) * Math.PI * 2)
    g.beginPath()
    g.ellipse(0, -146, 9, 27, 0, 0, 7)
    g.fill()
    g.restore()
  }
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = `rgb(${i % 2 ? '8 30 38' : '230 240 236'} / 0.1)`
    g.fillRect(rnd(i) * 512, rnd(i + 7000) * 512, 2, 3)
  }
})
const face = paper(256, 256, (g) => {
  g.fillStyle = '#fbf4e2'
  g.fillRect(0, 0, 256, 256)
  g.strokeStyle = '#8a6a34'
  g.lineWidth = 8
  g.beginPath()
  g.arc(128, 128, 122, 0, 7)
  g.stroke()
  g.fillStyle = '#2a2320'
  g.font = '700 30px Georgia, serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  ;['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => {
    g.save()
    g.translate(128, 128)
    g.rotate((i / 12) * Math.PI * 2)
    g.fillText(n, 0, -92)
    g.restore()
  })
})
/** What the window shows from the other side: the visiting room, lit, and her at the table. */
const visiting = paper(660, 340, (g) => {
  const q = g.createLinearGradient(0, 0, 0, 340)
  q.addColorStop(0, '#efe0c2')
  q.addColorStop(1, '#c9b48c')
  g.fillStyle = q
  g.fillRect(0, 0, 660, 340)
  g.fillStyle = '#b39c74'
  g.fillRect(440, 70, 120, 270)
  g.fillStyle = '#8d6f49'
  g.fillRect(0, 286, 660, 54)
  g.filter = 'blur(2px)'
  g.fillStyle = '#2e6a86'
  g.beginPath()
  g.moveTo(170, 300)
  g.bezierCurveTo(166, 226, 190, 204, 232, 200)
  g.bezierCurveTo(276, 204, 298, 226, 296, 300)
  g.fill()
  g.fillStyle = '#e6b590'
  g.beginPath()
  g.ellipse(233, 158, 25, 32, 0, 0, 7)
  g.fill()
  g.fillStyle = '#8f5f30'
  g.beginPath()
  g.arc(233, 148, 31, 3.0, 6.4)
  g.fill()
  g.filter = 'none'
})

export function stage(cv: HTMLCanvasElement, kept: Kept, calm: boolean): Stage | null {
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
  } catch {
    return null
  }
  gl.setPixelRatio(1)
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  gl.shadowMap.autoUpdate = false
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.16
  const trash: { dispose(): void }[] = []
  const keep = <A extends { dispose(): void }>(o: A) => (trash.push(o), o)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#2a211a')

  // ---- one paint for everything: beyond her reach the live photo loses its colour
  const uEye = { value: new THREE.Vector3() }
  const uMark = { value: 0 }
  const uPlane = { value: new THREE.Vector4() }
  const patch = <M extends THREE.Material>(m: M, arm = false): M => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uEye, uMark, uPlane })
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <project_vertex>', `#include <project_vertex>
        vec4 atW = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          atW = instanceMatrix * atW;
        #endif
        vAt = (modelMatrix * atW).xyz;`)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform vec3 uEye; uniform float uMark; uniform vec4 uPlane;')
        .replace('#include <clipping_planes_fragment>', arm ? `float past = dot(uPlane.xyz, vAt) + uPlane.w;
          float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          if (past < 0.012 + grain * 0.07) discard;
          #include <clipping_planes_fragment>` : '#include <clipping_planes_fragment>')
        .replace('#include <tonemapping_fragment>', arm ? '#include <tonemapping_fragment>' : `float away = uMark * smoothstep(${(REACH - 0.03).toFixed(3)}, ${(REACH + 0.14).toFixed(3)}, distance(vAt, uEye));
          float grey = dot(gl_FragColor.rgb, vec3(0.3, 0.55, 0.15));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(grey) * vec3(0.66, 0.76, 0.86) * 0.86, away * 0.8);
          #include <tonemapping_fragment>`)
    }
    m.customProgramCacheKey = () => (arm ? '105a' : '105')
    return m
  }
  const mat = (color: string, rough = 0.85, o: THREE.MeshStandardMaterialParameters = {}) => patch(keep(new THREE.MeshStandardMaterial({ color, roughness: rough, ...o })))
  const tex = (c: HTMLCanvasElement, u = 1, v = 1) => {
    const t = keep(new THREE.CanvasTexture(c))
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(u, v)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = scene) => {
    const o = new THREE.Mesh(keep(g), m)
    o.position.set(x, y, z)
    o.castShadow = o.receiveShadow = true
    to.add(o)
    return o
  }
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, to?: THREE.Object3D, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z, to)
  const rod = (r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, to?: THREE.Object3D, n = 28) => mesh(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z, to)

  // ---- walls. Each is seen from the inside only, so the window view looks straight through its own
  const oak = mat('#8a5a34', 0.5)
  const dark = mat('#4a2c1a', 0.5)
  const brass = mat('#c79a45', 0.32, { metalness: 0.75 })
  const cream = mat('#efe3c8', 0.7)
  const [X, Y, Z] = [ROOM.x, ROOM.y, ROOM.z]
  const wall = (w: number, x: number, z: number, ry: number) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.rotation.y = ry
    scene.add(g)
    const p = mesh(new THREE.PlaneGeometry(w, Y - 0.9), mat('#ffffff', 0.95, { map: tex(wallpaper, w / 0.9, (Y - 0.9) / 0.9) }), 0, 0.9 + (Y - 0.9) / 2, 0, g)
    p.castShadow = false
    mesh(new THREE.PlaneGeometry(w, 0.9), cream, 0, 0.45, 0, g).castShadow = false
    // the boards stop at the wall seen from outside
    for (const [h, y, m] of [[0.045, 0.9, oak], [0.1, 0.05, oak]] as const) mesh(new THREE.PlaneGeometry(w, h), m, 0, y, 0.006, g).castShadow = false
    const slats = keep(new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.008, 0.78)), mat('#cdbb95', 0.8), Math.floor(w / 0.3)))
    const M = new THREE.Matrix4()
    for (let i = 0; i < slats.count; i++) slats.setMatrixAt(i, M.makeTranslation(-w / 2 + 0.15 + i * 0.3, 0.49, 0.004))
    g.add(slats)
    return g
  }
  wall(X * 2, 0, -Z, 0)
  wall(Z * 2, -X, 0, Math.PI / 2)
  const east = wall(Z * 2, X, 0, -Math.PI / 2)
  const south = wall(X * 2, 0, Z, Math.PI)
  const floor = mesh(new THREE.PlaneGeometry(X * 2, Z * 2), mat('#ffffff', 1, { map: tex(carpet, 5, 4.2) }))
  floor.rotation.x = -Math.PI / 2
  const roof = mesh(new THREE.PlaneGeometry(X * 2, Z * 2), mat('#efe6d2', 0.95, { emissive: '#b59c74', emissiveIntensity: 0.55 }), 0, Y, 0)
  roof.rotation.x = Math.PI / 2
  roof.castShadow = false
  const rug = mesh(new THREE.CircleGeometry(1.25, 64), mat('#ffffff', 1, { map: tex(rugCloth) }), -0.2, 0.006, 0.25)
  rug.rotation.x = -Math.PI / 2
  rug.castShadow = false
  // the door, and the window with the visiting room behind it
  const door = new THREE.Group()
  door.position.set(-1.1, 0, 0)
  east.add(door)
  box(0.98, 2.12, 0.05, oak, 0, 1.06, 0.01, door)
  box(0.84, 2.02, 0.03, mat('#e7d9b8', 0.6), 0, 1.01, 0.03, door)
  for (const y of [0.55, 1.45]) box(0.6, 0.7, 0.012, mat('#dccba4', 0.6), 0, y, 0.046, door, 0.005)
  mesh(new THREE.SphereGeometry(0.03, 20, 14), brass, -0.34, 1.0, 0.08, door)
  const pane = mesh(new THREE.PlaneGeometry(2.1, 1.08), patch(keep(new THREE.MeshBasicMaterial({ map: tex(visiting), color: '#d8cdb6' }))), 0, 1.55, 0.012, south)
  pane.castShadow = false
  for (const s of [-1, 1]) {
    box(0.06, 1.2, 0.05, oak, s * 1.08, 1.55, 0.02, south)
    box(2.22, 0.06, 0.05, oak, 0, 1.55 + s * 0.57, 0.02, south)
  }

  // ---- light
  const air = new THREE.HemisphereLight('#fff3df', '#9a7a58', 1.5)
  const top = new THREE.SpotLight('#ffe8c4', 19, 8, 1.25, 0.85, 1.5)
  top.position.set(0.1, 2.52, 0.55)
  top.target.position.set(-0.1, 0, 0)
  top.castShadow = true
  top.shadow.mapSize.set(1024, 1024)
  top.shadow.camera.near = 0.3
  top.shadow.bias = -0.0012
  top.shadow.normalBias = 0.012
  top.shadow.radius = 3
  const fill = new THREE.DirectionalLight('#eaf2f4', 0.55)
  fill.position.set(0.6, 1.6, 4)
  const glow = new THREE.PointLight('#ffc67e', 0, 4.5, 1.6)
  glow.position.set(LAMP[0] - 0.05, 1.5, LAMP[2] + 0.1)
  scene.add(air, top, top.target, fill, glow)
  const globe = mesh(new THREE.SphereGeometry(0.13, 28, 18, 0, 7, Math.PI / 2, Math.PI / 2), patch(keep(new THREE.MeshBasicMaterial({ color: '#fff1d0' }))), 0.1, Y, 0.55)
  globe.castShadow = false

  // ---- the painting, crooked
  const frame = new THREE.Group()
  frame.position.set(...FRAME.at)
  scene.add(frame)
  box(FRAME.w, FRAME.h, 0.035, brass, 0, 0, 0, frame, 0.008)
  box(FRAME.w - 0.07, FRAME.h - 0.07, 0.01, cream, 0, 0, 0.016, frame)
  mesh(new THREE.PlaneGeometry(FRAME.w - 0.13, FRAME.h - 0.13), mat('#ffffff', 0.7, { map: tex(seaPainting) }), 0, 0, 0.0225, frame).castShadow = false

  // ---- the little table and the clock
  rod(TABLE.r, TABLE.r, 0.032, oak, TABLE.x, TABLE.y - 0.016, TABLE.z, scene, 48)
  rod(TABLE.r * 0.94, TABLE.r * 0.9, 0.02, dark, TABLE.x, TABLE.y - 0.042, TABLE.z, scene, 48)
  mesh(new THREE.LatheGeometry([[0.035, 0], [0.05, 0.02], [0.028, 0.1], [0.026, 0.2], [0.055, 0.3], [0.03, 0.4], [0.026, 0.56], [0.06, 0.68]].map(([a, b]) => new THREE.Vector2(a, b)), 28), oak, TABLE.x, 0.03, TABLE.z)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3
    const l = box(0.26, 0.035, 0.045, oak, TABLE.x + Math.cos(a) * 0.13, 0.05, TABLE.z + Math.sin(a) * 0.13, scene, 0.014)
    l.rotation.set(0, -a, 0)
  }
  const clock = new THREE.Group()
  clock.position.set(...CLOCK.at)
  clock.rotation.y = CLOCK.yaw
  scene.add(clock)
  const walnut = mat('#5b3019', 0.42)
  box(CLOCK.w + 0.03, 0.035, CLOCK.d + 0.02, walnut, 0, 0.0175, 0, clock, 0.008)
  const arch = new THREE.Shape()
  const hw = CLOCK.w / 2 - 0.012
  arch.moveTo(-hw, 0)
  arch.lineTo(hw, 0)
  arch.lineTo(hw, 0.15)
  arch.absarc(0, 0.15, hw, 0, Math.PI, false)
  arch.lineTo(-hw, 0)
  const shell = mesh(new THREE.ExtrudeGeometry(arch, { depth: CLOCK.d - 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 40 }), walnut, 0, 0.036, -CLOCK.d / 2 + 0.01, clock)
  shell.castShadow = true
  const dial = mesh(new THREE.CircleGeometry(0.108, 48), mat('#ffffff', 0.5, { map: tex(face) }), 0, 0.186, CLOCK.d / 2 + 0.001, clock)
  dial.castShadow = false
  mesh(new THREE.TorusGeometry(0.111, 0.007, 12, 56), brass, 0, 0.186, CLOCK.d / 2 + 0.002, clock)
  const ink = mat('#1d1815', 0.4)
  const needle = (l: number, w: number, m: THREE.Material, z: number) => {
    const g = new THREE.Group()
    g.position.set(0, 0.186, CLOCK.d / 2 + z)
    clock.add(g)
    box(w, l, 0.002, m, 0, l / 2 - 0.012, 0, g).castShadow = false
    return g
  }
  const [hh, mm, ss] = [needle(0.066, 0.008, ink, 0.004), needle(0.096, 0.006, ink, 0.006), needle(0.098, 0.0025, mat('#b3401f', 0.4), 0.008)]
  // the back: a brass plate and the key
  const plate = rod(0.075, 0.075, 0.006, brass, 0, 0.13, -CLOCK.d / 2 + 0.002, clock, 40)
  plate.rotation.x = Math.PI / 2
  const key = new THREE.Group()
  key.position.set(0, 0.13, -CLOCK.d / 2 - 0.006)
  clock.add(key)
  const stem = rod(0.0055, 0.0055, 0.034, brass, 0, 0, -0.016, key, 14)
  stem.rotation.x = Math.PI / 2
  for (const s of [-1, 1]) {
    const o = mesh(new THREE.TorusGeometry(0.0145, 0.0048, 10, 26), brass, s * 0.0155, 0, -0.04, key)
    o.scale.y = 1.15
  }

  // ---- the sideboard, and what stands on it
  const [bw, bh, bd] = [BOARD.x1 - BOARD.x0, BOARD.y1 - BOARD.y0, BOARD.z1 - BOARD.z0]
  const [bx, by, bz] = [(BOARD.x0 + BOARD.x1) / 2, (BOARD.y0 + BOARD.y1) / 2, (BOARD.z0 + BOARD.z1) / 2]
  const teak = mat('#9a6238', 0.48)
  box(bw, bh, bd, teak, bx, by, bz, scene, 0.012)
  for (let i = 0; i < 3; i++) {
    box(0.012, bh - 0.09, bd / 3 - 0.04, mat('#b47a48', 0.5), BOARD.x1 + 0.004, by, BOARD.z0 + (bd / 3) * (i + 0.5), scene, 0.004)
    mesh(new THREE.SphereGeometry(0.016, 16, 12), brass, BOARD.x1 + 0.02, by + 0.02, BOARD.z0 + (bd / 3) * (i + 0.5) + (i === 1 ? 0.17 : -0.17))
  }
  for (const [a, b] of [[0.06, 0.08], [0.06, -0.08], [-0.06, 0.08], [-0.06, -0.08]]) rod(0.02, 0.012, BOARD.y0, dark, a > 0 ? BOARD.x0 + a : BOARD.x1 + a, BOARD.y0 / 2, b > 0 ? BOARD.z0 + b : BOARD.z1 + b, scene, 14)
  const pot = new THREE.Group()
  scene.add(pot)
  mesh(new THREE.LatheGeometry([[0, 0], [0.058, 0], [0.066, 0.01], [0.086, 0.12], [0.096, 0.122], [0.096, 0.15], [0.084, 0.15], [0.08, 0.13], [0, 0.128]].map(([a, b]) => new THREE.Vector2(a, b)), 32), mat('#bf5f38', 0.8), 0, 0, 0, pot)
  const leaf = mat('#4d7d4a', 0.7, { side: THREE.DoubleSide })
  const blade = new THREE.Shape()
  blade.moveTo(0, 0)
  blade.bezierCurveTo(0.05, 0.05, 0.042, 0.13, 0, 0.2)
  blade.bezierCurveTo(-0.042, 0.13, -0.05, 0.05, 0, 0)
  const bladeG = keep(new THREE.ShapeGeometry(blade, 10))
  const bp = bladeG.attributes.position
  for (let i = 0; i < bp.count; i++) bp.setZ(i, -((bp.getY(i) / 0.2) ** 2) * 0.09 + Math.abs(bp.getX(i)) * 0.35)
  bladeG.computeVertexNormals()
  for (let i = 0; i < 17; i++) {
    const o = new THREE.Mesh(bladeG, leaf)
    o.position.y = 0.13
    o.rotation.set(-0.2 - (i % 4) * 0.26, i * 2.4, 0, 'YXZ')
    o.scale.setScalar(0.8 + rnd(i) * 0.55)
    o.castShadow = true
    pot.add(o)
  }
  const radio = new THREE.Group()
  radio.position.set(...RADIO)
  radio.rotation.y = Math.PI / 2
  scene.add(radio)
  box(0.34, 0.19, 0.13, mat('#b2442c', 0.45), 0, 0.1, 0, radio, 0.028)
  box(0.17, 0.13, 0.01, mat('#ecdcb6', 0.8), -0.06, 0.1, 0.064, radio, 0.004)
  for (let i = 0; i < 6; i++) box(0.15, 0.006, 0.006, dark, -0.06, 0.055 + i * 0.018, 0.07, radio)
  const band = box(0.09, 0.035, 0.006, patch(keep(new THREE.MeshBasicMaterial({ color: '#5a3a22' }))), 0.09, 0.14, 0.065, radio)
  const knob = rod(0.024, 0.026, 0.024, cream, 0.12, 0.075, 0.076, radio, 24)
  knob.rotation.x = Math.PI / 2
  box(0.004, 0.018, 0.004, dark, 0, 0.013, 0.01, knob).rotation.x = Math.PI / 2
  rod(0.0022, 0.003, 0.34, brass, 0.14, 0.35, -0.03, radio, 8).rotation.z = -0.35

  // ---- the white knight, on its side in the dust
  const ivory = mat('#fbf2da', 0.45)
  const knight = new THREE.Group()
  scene.add(knight)
  const body = new THREE.Group()
  knight.add(body)
  mesh(new THREE.LatheGeometry([[0, 0], [0.026, 0], [0.027, 0.007], [0.022, 0.013], [0.023, 0.018], [0.015, 0.024], [0.0135, 0.034], [0, 0.036]].map(([a, b]) => new THREE.Vector2(a, b)), 26), ivory, 0, 0, 0, body)
  const horse = new THREE.Shape()
  horse.moveTo(-0.014, 0)
  horse.bezierCurveTo(-0.02, 0.022, -0.02, 0.044, -0.006, 0.054)
  horse.lineTo(-0.004, 0.063)
  horse.lineTo(0.003, 0.055)
  horse.bezierCurveTo(0.014, 0.05, 0.022, 0.038, 0.027, 0.028)
  horse.lineTo(0.021, 0.02)
  horse.bezierCurveTo(0.014, 0.024, 0.01, 0.026, 0.006, 0.024)
  horse.bezierCurveTo(0.012, 0.016, 0.014, 0.008, 0.014, 0)
  mesh(new THREE.ExtrudeGeometry(horse, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 10 }), ivory, 0, 0.032, -0.006, body)

  // ---- an armchair and the lamp beside it
  const chair = new THREE.Group()
  chair.position.set(CHAIR.x, 0, CHAIR.z)
  chair.rotation.y = CHAIR.yaw
  scene.add(chair)
  const cloth = mat('#c98b4a', 0.95)
  const seat = mat('#d79c5a', 0.95)
  box(0.66, 0.26, 0.62, cloth, 0, 0.24, 0, chair, 0.05)
  box(0.48, 0.15, 0.52, seat, 0, 0.42, 0.05, chair, 0.05)
  const backR = box(0.64, 0.62, 0.17, cloth, 0, 0.62, -0.27, chair, 0.07)
  backR.rotation.x = -0.12
  for (const s of [-1, 1]) box(0.14, 0.4, 0.64, cloth, s * 0.31, 0.4, 0.02, chair, 0.055)
  for (const s of [-1, 1]) for (const z of [-0.24, 0.24]) rod(0.018, 0.012, 0.12, dark, s * 0.26, 0.06, z, chair, 12)
  rod(0.13, 0.145, 0.025, dark, LAMP[0], 0.0125, LAMP[2])
  rod(0.011, 0.011, 1.4, brass, LAMP[0], 0.72, LAMP[2], scene, 14)
  const shadeM = patch(keep(new THREE.MeshStandardMaterial({ color: '#e9d6ab', roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffb75e', emissiveIntensity: 0 })))
  const hat = mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.25, 36, 1, true), shadeM, LAMP[0], 1.5, LAMP[2])
  hat.castShadow = false
  const cord = new THREE.Group()
  cord.position.set(SPOT.lamp[0], 1.42, SPOT.lamp[2])
  scene.add(cord)
  rod(0.002, 0.002, 0.19, brass, 0, -0.085, 0, cord, 6)
  mesh(new THREE.SphereGeometry(0.012, 14, 10), brass, 0, -0.18, 0, cord)

  // ---- her hand, and the sleeve behind it
  const H = new Hand(HERS, true)
  const skinM = patch(keep(new THREE.MeshStandardMaterial({ color: '#c98f66', roughness: 0.66, side: THREE.DoubleSide })), true)
  const skinG = keep(H.skin(0))
  const skin = H.wear(skinG, skinM)
  skin.castShadow = true
  H.root.add(skin)
  const wool = patch(keep(new THREE.MeshStandardMaterial({ color: '#1d5674', roughness: 0.95, side: THREE.DoubleSide })), true)
  const sleeve = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.038, 0.056, 1, 28, 1, true)), wool)
  const cuff = new THREE.Mesh(keep(new THREE.TorusGeometry(0.0365, 0.0075, 12, 30)), wool)
  sleeve.castShadow = cuff.castShadow = true
  const arm = new THREE.Group()
  arm.add(H.root, sleeve, cuff)
  arm.visible = false
  scene.add(arm)
  /** Where each shape touches things, from the wrist, in the hand's own frame. */
  const grip = {} as Record<PoseName, THREE.Vector3>
  for (const k of Object.keys(POSES) as PoseName[]) {
    H.root.position.set(0, 0, 0)
    H.root.quaternion.identity()
    H.bend(POSES[k], 1)
    const J = H.joints()
    const tip = (f: string) => J.filter((j) => j.k === f)[2].b
    grip[k] = k === 'pinch' ? H.pinch().at : k === 'knock' ? J.filter((j) => j.k === 'f2')[0].b.clone() : k === 'push' ? tip('f2').clone().multiplyScalar(0.8).add(new THREE.Vector3(0, -0.012, 0)) : tip('f2').clone()
  }
  const h = { s: 0, goal: new THREE.Vector3(), shape: 'open' as PoseName, roll: 0, sway: 0, from: new THREE.Vector3(), elbow: new THREE.Vector3() }
  const v = () => new THREE.Vector3()
  const [zz, yy, xx, tip, wrist, dir, gripNow] = [v(), v(), v(), v(), v(), v(), v()]
  const M = new THREE.Matrix4()
  const upV = new THREE.Vector3(0, 1, 0)
  const pose = (k: number) => {
    H.bend(POSES[h.shape], k)
    gripNow.lerp(grip[h.shape], k)
    tip.lerpVectors(h.from, h.goal, h.s)
    zz.subVectors(h.goal, h.elbow).normalize()
    if (h.shape === 'far') tip.addScaledVector(zz, h.sway * 0.012)
    yy.copy(upV).addScaledVector(zz, -zz.y).normalize()
    xx.crossVectors(yy, zz)
    M.makeBasis(xx, yy, zz)
    H.root.quaternion.setFromRotationMatrix(M)
    H.root.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), h.roll + (h.shape === 'far' ? h.sway * 0.12 : 0)))
    wrist.copy(tip).sub(dir.copy(gripNow).applyQuaternion(H.root.quaternion))
    H.root.position.copy(wrist)
    dir.subVectors(wrist, h.elbow)
    const l = dir.length()
    dir.divideScalar(l || 1)
    H.follow(dir)
    const l2 = Math.max(0.02, l - 0.105)
    sleeve.scale.set(1, l2, 1)
    sleeve.quaternion.setFromUnitVectors(upV, dir)
    sleeve.position.copy(h.elbow).addScaledVector(dir, l2 / 2)
    cuff.position.copy(h.elbow).addScaledVector(dir, l2)
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir)
  }

  // ---- things as they are now
  const now = { tilt: kept.frame ? 0 : FRAME.tilt, run: kept.clock, t: 0, key: 0, out: kept.knight ? 1 : 0, pot: kept.plant ? 1 : 0, knob: kept.radio ? 1.6 : 0, pull: 0, lamp: kept.lamp ? 1 : 0 }
  const outAt: V = [-1.45, 0, 0.34]
  const settle = () => {
    frame.rotation.z = now.tilt
    const t = 15010 + now.t
    ss.rotation.z = -(Math.floor(t) % 60) * (Math.PI / 30)
    mm.rotation.z = -(t / 3600) * Math.PI * 2
    hh.rotation.z = -(t / 43200) * Math.PI * 2
    key.rotation.z = now.key
    pot.position.set(POT[0] + 0.06 - now.pot * 0.17, POT[1], POT[2])
    pot.rotation.z = -(1 - now.pot) * 0.09
    knob.rotation.y = -now.knob
    cord.position.y = 1.42 - now.pull * 0.04
    glow.intensity = now.lamp * 3.2
    shadeM.emissiveIntensity = now.lamp * 0.85
    ;(band.material as THREE.MeshBasicMaterial).color.set(kept.radio ? '#ffcf78' : '#5a3a22')
    // out of the dark it comes on its side, and she stands it up on the carpet
    const k = Math.min(1, now.out / 0.8)
    const st = Math.max(0, (now.out - 0.8) / 0.2)
    knight.position.set(KNIGHT[0] + (outAt[0] - KNIGHT[0]) * k, 0.016 * (1 - st) + 0.007 * k, KNIGHT[2] + (outAt[2] - KNIGHT[2]) * k)
    body.rotation.set((1 - st) * 1.45, 0.5, 0, 'YXZ')
  }
  settle()
  gl.shadowMap.needsUpdate = true

  // ---- time
  type Job = { t: number; d: number; f: (k: number) => void; ok: () => void }
  let jobs: Job[] = []
  let dead = false
  const ease = (k: number) => k * k * (3 - 2 * k)
  const run = (d: number, f: (k: number) => void = () => {}) => new Promise<void>((ok) => (dead ? undefined : jobs.push({ t: 0, d, f, ok })))
  const V3 = (a: V) => new THREE.Vector3(...a)

  async function reach(p: Pose, vd: Verdict, hit: (b: Beat, at: V) => void) {
    const [f, r, u] = [ahead(p), right(p), above(p)]
    uPlane.value.set(f[0], f[1], f[2], -(f[0] * p.at[0] + f[1] * p.at[1] + f[2] * p.at[2]))
    h.elbow.copy(V3(add(add(add(p.at, r, 0.15), u, -0.17), f, -0.42)))
    if (h.elbow.y < 0.075) h.elbow.y = 0.075
    h.from.copy(V3(add(add(add(p.at, r, 0.09), u, -0.12), f, -0.1)))
    if (h.from.y < 0.06) h.from.y = 0.06
    h.goal.copy(V3(vd.to))
    h.s = h.roll = h.sway = 0
    h.shape = 'open'
    gripNow.copy(grip.open)
    H.bend(POSES.open, 1)
    arm.visible = true
    pose(1)
    hit('in', vd.to)
    const go = (to: number, d: number) => {
      const a = h.s
      return run(d, (k) => (h.s = a + (to - a) * ease(k)))
    }
    const at = vd.to
    if (vd.how === 'short' || vd.how === 'far' || (vd.how === 'behind' && !vd.knock)) {
      await go(0.86, 1.1)
      h.shape = 'far'
      await go(1, 0.6)
      hit('strain', at)
      await run(calm ? 1 : 1.9, (k) => (h.sway = calm ? 0.4 * Math.sin(k * Math.PI) : Math.sin(k * Math.PI * 5) * Math.sin(k * Math.PI)))
      h.shape = 'open'
      await run(0.35)
    } else if (vd.how === 'behind') {
      h.shape = 'knock'
      await go(0.9, 1.1)
      for (let i = 0; i < 2; i++) {
        await go(1, 0.13)
        hit('knock', at)
        await go(0.93, 0.2)
      }
      h.shape = 'open'
      await run(0.5)
    } else if (vd.id === 'frame') {
      h.shape = 'pinch'
      await go(1, 1.3)
      hit('touch', at)
      const [cx, cy] = [FRAME.at[0], FRAME.at[1]]
      const c = V3(at).sub(new THREE.Vector3(cx, cy, 0))
      const a0 = now.tilt
      const spin = (to: number, d: number) => {
        const a = now.tilt
        return run(d, (k) => {
          now.tilt = a + (to - a) * ease(k)
          const q = now.tilt - a0
          h.goal.set(cx + c.x * Math.cos(q) - c.y * Math.sin(q), cy + c.x * Math.sin(q) + c.y * Math.cos(q), at[2])
        })
      }
      await spin(0.035, 1.3)
      await run(0.3)
      await spin(0, 0.5)
      kept.frame = true
      hit('set', at)
      h.shape = 'open'
      await run(0.4)
    } else if (vd.id === 'clock') {
      h.shape = 'pinch'
      await go(1, 1.3)
      hit('touch', at)
      for (let i = 0; i < 4; i++) {
        const k0 = now.key
        hit('wind', at)
        await run(0.55, (k) => ((h.roll = -0.6 + 1.2 * ease(k)), (now.key = k0 - 1.2 * ease(k))))
        if (i < 3) {
          await go(0.985, 0.08)
          await run(0.24, (k) => (h.roll = 0.6 - 1.2 * ease(k)))
          await go(1, 0.08)
        }
      }
      kept.clock = now.run = true
      hit('set', at)
      h.shape = 'open'
      await run(0.5, (k) => (h.roll = 0.6 * (1 - ease(k))))
    } else if (vd.id === 'knight') {
      h.shape = 'open'
      await go(1, 1.4)
      h.shape = 'pinch'
      hit('grab', at)
      await run(0.35)
      const g0 = h.goal.clone()
      await run(1.5, (k) => {
        now.out = 0.8 * ease(k)
        h.goal.set(g0.x + (outAt[0] - KNIGHT[0]) * ease(k), g0.y, g0.z + (outAt[2] - KNIGHT[2]) * ease(k))
      })
      await run(0.5, (k) => ((now.out = 0.8 + 0.2 * ease(k)), (h.goal.y = g0.y + 0.018 * ease(k))))
      kept.knight = true
      hit('set', outAt)
      h.shape = 'open'
      await run(0.35)
    } else if (vd.id === 'plant') {
      h.shape = 'push'
      await go(1, 1.2)
      hit('touch', at)
      const g0 = h.goal.clone()
      await run(0.9, (k) => ((now.pot = ease(k)), (h.goal.x = g0.x - 0.17 * ease(k))))
      kept.plant = true
      hit('set', at)
      await run(0.2)
    } else if (vd.id === 'radio') {
      h.shape = 'pinch'
      await go(1, 1.2)
      const a = now.knob
      const b = kept.radio ? 0 : 1.6
      hit('touch', at)
      await run(0.6, (k) => ((now.knob = a + (b - a) * ease(k)), (h.roll = Math.sign(b - a) * 0.7 * ease(k))))
      kept.radio = !kept.radio
      hit('set', at)
      h.shape = 'open'
      await run(0.4, (k) => (h.roll *= 1 - k * 0.2))
    } else {
      h.shape = 'pinch'
      await go(1, 1.2)
      hit('touch', at)
      const g0 = h.goal.y
      await run(0.3, (k) => ((now.pull = ease(k)), (h.goal.y = g0 - 0.04 * ease(k))))
      kept.lamp = !kept.lamp
      hit('set', at)
      const a = now.lamp
      h.shape = 'open'
      void run(calm ? 0.7 : 0.25, (k) => (now.lamp = a + ((kept.lamp ? 1 : 0) - a) * k))
      await run(0.3, (k) => ((now.pull = 1 - ease(k)), (h.goal.y = g0 - 0.04 * (1 - ease(k)))))
    }
    hit('out', at)
    await go(0, 1)
    arm.visible = false
    uPlane.value.set(0, 0, 0, 0)
    gl.shadowMap.needsUpdate = true
  }

  const eye = new THREE.PerspectiveCamera(60, 1, 0.04, 14)
  eye.rotation.order = 'YXZ'
  const from = new THREE.PerspectiveCamera(46, 1.8, 0.8, 14)
  from.position.set(0.12, 1.66, 3.15)
  const look = new THREE.Vector3(-0.05, 0.92, -0.6)
  let zoom = 0
  const aim = new THREE.Vector3().copy(look)
  const place = (p: Pose, half: number, ratio: number) => {
    eye.fov = (Math.atan(half) * 360) / Math.PI
    eye.aspect = ratio
    eye.position.set(...p.at)
    eye.rotation.set(p.pitch, p.yaw, 0)
    eye.updateProjectionMatrix()
  }
  let [W, H2] = [2, 2]
  const cut = (to: G2, cam: THREE.Camera) => {
    const { width: w, height: k } = to.canvas
    // a small screen gives a smaller picture of the same shape
    const m = Math.min(1, W / w, H2 / k)
    const [a, b] = [Math.round(w * m), Math.round(k * m)]
    gl.setScissorTest(true)
    gl.setViewport(0, 0, a, b)
    gl.setScissor(0, 0, a, b)
    gl.render(scene, cam)
    to.drawImage(cv, 0, H2 - b, a, b, 0, 0, w, k)
    gl.setScissorTest(false)
    gl.setViewport(0, 0, W, H2)
  }
  // the programs are made while the page answers: the first picture used to stop everything until they were done
  const ready = gl.compileAsync(scene, eye).then(() => {}, () => {})
  return {
    kept,
    ready,
    spots: () => ({ ...SPOT, knight: kept.knight ? [outAt[0], 0.05, outAt[2]] : SPOT.knight }),
    size(w, k) {
      W = Math.max(2, Math.round(w))
      H2 = Math.max(2, Math.round(k))
      gl.setSize(W, H2, false)
      gl.shadowMap.needsUpdate = true
    },
    walk(p, half) {
      uMark.value = 0
      place(p, half, W / H2)
      gl.render(scene, eye)
    },
    photo(p, to, live) {
      uMark.value = live ? 1 : 0
      uEye.value.set(...p.at)
      place(p, p.half, 1)
      cut(to, eye)
      uMark.value = 0
    },
    window(to, shift = 0) {
      const { width: w, height: k } = to.canvas
      from.aspect = w / k
      const want = arm.visible ? 1 : 0
      zoom += (want - zoom) * (calm ? 1 : 0.05)
      aim.lerp(want ? tip.clone().lerp(look, 0.45).add(new THREE.Vector3(shift, 0, 0)) : look, calm ? 1 : 0.05)
      from.fov = (Math.atan((0.8 - zoom * 0.2) / Math.max(1.25, from.aspect)) * 360) / Math.PI
      from.updateProjectionMatrix()
      from.lookAt(aim)
      south.visible = false
      cut(to, from)
      south.visible = true
    },
    step(dt) {
      if (now.run) now.t += dt
      const old = jobs
      jobs = []
      for (const j of old) {
        j.t += dt
        const k = Math.min(1, j.t / j.d)
        j.f(k)
        if (k < 1) jobs.push(j)
        else j.ok()
      }
      if (old.length || arm.visible) gl.shadowMap.needsUpdate = true
      if (arm.visible) pose(1 - Math.exp(-9 * dt))
      settle()
    },
    reach,
    reset() {
      Object.assign(kept, { frame: false, clock: false, knight: false, plant: false, radio: false, lamp: false })
      Object.assign(now, { tilt: FRAME.tilt, run: false, t: 0, key: 0, out: 0, pot: 0, knob: 0, pull: 0, lamp: 0 })
      gl.shadowMap.needsUpdate = true
    },
    hand: () => (arm.visible ? [tip.x, tip.y, tip.z] : null),
    busy: () => arm.visible || jobs.length > 0,
    stop() {
      dead = true
      jobs = []
      trash.forEach((o) => o.dispose())
      gl.dispose()
    },
  }
}
