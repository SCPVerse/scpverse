// SCP-895: the room with the coffin, in three dimensions, true and as the camera shows it.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Dist = 50 | 10 | 5
export const DISTS: Dist[] = [50, 10, 5]

// ------------------------------------------------------------------ the room
/** How wrong the picture is. All zero is the truth, and the glass only ever shows zero. */
export interface Wrong { shadows: number; lid: number; turn: number; long: number; drip: number; noise: number }
export const TRUE: Wrong = { shadows: 0, lid: 0, turn: 0, long: 0, drip: 0, noise: 0 }
export interface Room {
  /** cut: where the frame is, 0…1. */
  /** aside: 0…1, the glass view moves over to leave room for the logbook. */
  frame(o: { t: number; dt: number; cut: number; aside: number; wrong: Wrong; dist: Dist; camera: boolean; calm: boolean }): void
  size(): void
  /** Resolves when the graphics card has the room ready: until then nothing is drawn, and the page is not held up. */
  ready: Promise<unknown>
  end(): void
}

const paint = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  t.anisotropy = 8
  return t
}
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
/** Rose damask: a pointed leaf frame with a flower in it, printed one tone up from the wall. */
const damask = () => paint(256, 384, (g) => {
  g.fillStyle = '#a84a72'
  g.fillRect(0, 0, 256, 384)
  const motif = (cx: number, cy: number) => {
    g.save()
    g.translate(cx, cy)
    g.strokeStyle = g.fillStyle = '#c96f92'
    g.lineWidth = 5
    for (const m of [1, -1]) {
      g.beginPath()
      g.moveTo(0, -150)
      g.bezierCurveTo(m * 20, -100, m * 98, -80, m * 88, 0)
      g.bezierCurveTo(m * 80, 60, m * 24, 80, 0, 142)
      g.stroke()
      for (const [y, l, a] of [[-88, 30, 0.7], [-44, 38, 0.95], [10, 40, 1.35], [58, 32, 1.9]]) {
        g.save()
        g.translate(m * 16, y)
        g.rotate(m * a)
        g.beginPath()
        g.ellipse(0, -l / 2, 8, l / 2, 0, 0, 7)
        g.fill()
        g.restore()
      }
    }
    for (let i = 0; i < 6; i++) {
      g.save()
      g.rotate((i * Math.PI) / 3)
      g.beginPath()
      g.ellipse(0, -17, 9, 15, 0, 0, 7)
      g.fill()
      g.restore()
    }
    g.fillStyle = '#a84a72'
    g.beginPath()
    g.arc(0, 0, 8, 0, 7)
    g.fill()
    g.restore()
  }
  motif(128, 192)
  for (const [a, b] of [[0, 0], [256, 0], [0, 384], [256, 384]]) motif(a, b)
}, 5, 1.6)
const oak = (dark = 0) => paint(512, 512, (g) => {
  g.fillStyle = dark ? '#9a5f2a' : '#c8893f'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 190; i++) {
    const y = rnd(i) * 512
    const a = 4 + rnd(i + 200) * 12
    g.strokeStyle = rnd(i + 90) < 0.6 ? `rgb(92 48 16 / ${0.12 + rnd(i + 5) * 0.28})` : `rgb(244 196 120 / ${0.1 + rnd(i + 7) * 0.2})`
    g.lineWidth = 0.7 + rnd(i + 33) * 2.4
    g.beginPath()
    for (let q = 0; q <= 512; q += 16) g.lineTo(q, y + Math.sin((q / 512) * Math.PI * 2 + i * 0.15) * a * 0.5)
    g.stroke()
  }
  // the flecks that say oak
  g.fillStyle = 'rgb(80 40 14 / 0.4)'
  for (let i = 0; i < 420; i++) g.fillRect(rnd(i + 1) * 512, rnd(i + 2000) * 512, 5 + rnd(i + 9) * 15, 1.2)
}, 0.8, 0.8)
const tiles = () => paint(512, 512, (g) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const k = rnd(i * 7 + j * 13)
    g.fillStyle = (i + j) % 2 ? `rgb(${236 - k * 10} ${219 - k * 12} ${196 - k * 14})` : `rgb(${150 - k * 14} ${84 - k * 10} ${84 - k * 8})`
    g.fillRect(i * 128, j * 128, 128, 128)
    g.strokeStyle = 'rgb(70 30 30 / 0.5)'
    g.lineWidth = 3
    g.strokeRect(i * 128, j * 128, 128, 128)
  }
}, 5, 10)

/** The outline of the coffin, seen from above: head on the left, shoulders, foot on the right. */
const outline = (k: number, len = 1) => {
  const s = new THREE.Shape()
  const P: [number, number][] = [[-1.1, -0.27], [-0.52, -0.43], [1.1, -0.23], [1.1, 0.23], [-0.52, 0.43], [-1.1, 0.27]]
  const off = (k - 1) * 0.43
  P.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo']((a + Math.sign(a + 0.52 || 0) * off * (a === -0.52 ? 0 : 1)) * len, b + Math.sign(b) * off))
  s.closePath()
  return { s, P }
}

export function build(cv: HTMLCanvasElement): Room | null {
  let gl: THREE.WebGLRenderer
  try {
    // only flat pictures reach the canvas: the smoothing happens where the room is drawn
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: false })
  } catch {
    return null
  }
  /** A telephone: fewer pixels where nobody sees the difference. */
  const small = matchMedia('(pointer: coarse)').matches || innerWidth < 720
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  gl.shadowMap.autoUpdate = false
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.12
  gl.setScissorTest(true)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#2a0d14')
  const trash: { dispose(): void }[] = []
  const keep = <A extends { dispose(): void }>(o: A) => (trash.push(o), o)
  const std = (o: THREE.MeshStandardMaterialParameters) => {
    if (o.map) keep(o.map)
    return keep(new THREE.MeshStandardMaterial(o))
  }
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D, at: [number, number, number] = [0, 0, 0], shadow = 3) => {
    const o = new THREE.Mesh(keep(g), m)
    o.position.set(...at)
    o.castShadow = !!(shadow & 1)
    o.receiveShadow = !!(shadow & 2)
    to.add(o)
    return o
  }

  // ---- walls and floor. The red line is ten metres away, outside the picture: it is drawn on the rail
  const W = 7.4
  const TOP = 3.7
  const BACK = -3.9
  const DEEP = 16
  const paper = std({ map: damask(), roughness: 0.92 })
  const sideTex = damask()
  sideTex.repeat.set(12, 1.6)
  const paperSide = std({ map: sideTex, roughness: 0.92 })
  const cream = std({ color: '#ecd3b4', roughness: 0.7 })
  const back = new THREE.Group()
  scene.add(back)
  add(new THREE.PlaneGeometry(W, TOP), paper, back, [0, TOP / 2, 0], 2)
  add(new THREE.BoxGeometry(W, 0.92, 0.05), cream, back, [0, 0.46, 0.02], 2)
  add(new THREE.BoxGeometry(W, 0.07, 0.12), cream, back, [0, 0.95, 0.04], 3)
  add(new THREE.BoxGeometry(W, 0.16, 0.09), cream, back, [0, 0.08, 0.05], 2)
  for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(0.78, 0.52, 0.03), cream, back, [(i - 3) * 1.02, 0.52, 0.06], 2)
  add(new THREE.BoxGeometry(W, 0.12, 0.14), cream, back, [0, TOP - 0.06, 0.05], 2)
  for (const m of [-1, 1]) {
    const L = DEEP + 6
    const z = 6 - L / 2
    const p = add(new THREE.PlaneGeometry(L, TOP), paperSide, scene, [m * (W / 2), TOP / 2, z], 2)
    p.rotation.y = (-m * Math.PI) / 2
    add(new THREE.BoxGeometry(0.05, 0.92, L), cream, scene, [m * (W / 2 - 0.02), 0.46, z], 2)
    add(new THREE.BoxGeometry(0.12, 0.07, L), cream, scene, [m * (W / 2 - 0.04), 0.95, z], 2)
    for (let i = 0; i < 18; i++) add(new THREE.BoxGeometry(0.03, 0.52, 0.78), cream, scene, [m * (W / 2 - 0.06), 0.52, 4 - i * 1.02], 2)
  }
  const floorTex = tiles()
  const floor = add(new THREE.PlaneGeometry(W, DEEP + 6), std({ map: floorTex, roughness: 0.55 }), scene, [0, 0, 6 - (DEEP + 6) / 2], 2)
  floorTex.repeat.set(3.7, 11)
  floor.rotation.x = -Math.PI / 2
  const ceil = add(new THREE.PlaneGeometry(W, DEEP + 6), std({ color: '#d9a598', roughness: 0.95 }), scene, [0, TOP, 6 - (DEEP + 6) / 2], 0)
  ceil.rotation.x = Math.PI / 2

  // ---- the coffin on its block
  const wood = std({ map: oak(), roughness: 0.5 })
  const wood2 = std({ map: oak(1), roughness: 0.55 })
  const brass = std({ color: '#e0b04c', roughness: 0.32, metalness: 0.75, emissive: '#3a2203' })
  const wax = std({ color: '#a3121f', roughness: 0.4 })
  const cloth = std({ color: '#f3dfc6', roughness: 0.95 })
  add(new THREE.BoxGeometry(2.9, 0.44, 1.36), cloth, scene, [0, 0.22, -1.5])
  add(new THREE.BoxGeometry(3.02, 0.07, 1.48), cream, scene, [0, 0.475, -1.5])
  add(new THREE.BoxGeometry(3.02, 0.08, 1.48), cream, scene, [0, 0.04, -1.5])
  const coffin = new THREE.Group()
  coffin.position.set(0, 0.51, -1.5)
  scene.add(coffin)
  const slab = (k: number, y: number, h: number, m: THREE.Material, to: THREE.Object3D, bevel = 0.012) => {
    const g = new THREE.ExtrudeGeometry(outline(k).s, { depth: h, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1 })
    g.rotateX(-Math.PI / 2)
    return add(g, m, to, [0, y, 0])
  }
  slab(1.1, 0.012, 0.05, wood2, coffin)
  slab(1.03, 0.08, 0.035, wood, coffin)
  slab(0.97, 0.12, 0.34, wood, coffin, 0.004)
  slab(1.05, 0.455, 0.035, wood2, coffin)
  slab(0.88, 0.501, 0.002, keep(new THREE.MeshBasicMaterial({ color: '#000' })), coffin, 0.001)
  // the lid turns on its far edge
  const lid = new THREE.Group()
  lid.position.set(0, 0.506, -0.43)
  coffin.add(lid)
  const top = new THREE.Group()
  top.position.z = 0.43
  lid.add(top)
  slab(1.11, 0.012, 0.04, wood2, top)
  slab(1, 0.066, 0.03, wood, top)
  slab(0.8, 0.1, 0.035, wood, top, 0.03)
  slab(0.62, 0.166, 0.008, wood2, top, 0.012)
  // ---- the carving: arches and flowers round the sides, a long branch on the lid
  const leaf = keep(new THREE.SphereGeometry(1, 10, 8))
  const spots: THREE.Matrix4[] = []
  const lidSpots: THREE.Matrix4[] = []
  const arches: THREE.Matrix4[] = []
  const posts: THREE.Matrix4[] = []
  const O = new THREE.Object3D()
  const flower = (base: THREE.Matrix4, r: number, n: number, out: THREE.Matrix4[], deep = 0.3) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      O.position.set(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0)
      O.rotation.set(0, 0, a)
      O.scale.set(r * 0.46, r * 0.27, r * deep)
      O.updateMatrix()
      out.push(base.clone().multiply(O.matrix))
    }
    O.position.set(0, 0, r * 0.1)
    O.rotation.set(0, 0, 0)
    O.scale.setScalar(r * 0.26)
    O.updateMatrix()
    out.push(base.clone().multiply(O.matrix))
  }
  const { P } = outline(1)
  P.forEach(([ax, az], i) => {
    const [bx, bz] = P[(i + 1) % P.length]
    // the outline is drawn on paper and laid down, so its y is -z here
    const [A, B] = [new THREE.Vector3(ax, 0, -az), new THREE.Vector3(bx, 0, -bz)]
    const len = A.distanceTo(B)
    const n = Math.max(1, Math.round(len / 0.27))
    const dir = B.clone().sub(A).normalize()
    const nor = new THREE.Vector3(-dir.z, 0, dir.x)
    if (nor.dot(A.clone().add(B)) < 0) nor.negate()
    for (let k = 0; k < n; k++) {
      const p = A.clone().lerp(B, (k + 0.5) / n).addScaledVector(nor, -0.004)
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0).cross(nor), new THREE.Vector3(0, 1, 0), nor)
      m.setPosition(p.x, 0.27, p.z)
      flower(m, 0.062, 6, spots)
      const w = (len / n) * 0.4
      O.rotation.set(0, 0, 0)
      O.position.set(0, 0.045, 0)
      O.scale.set(w, w, 0.1)
      O.updateMatrix()
      arches.push(m.clone().multiply(O.matrix))
      O.scale.setScalar(1)
      for (const s of [-1, 1]) {
        O.position.set(s * w, -0.05, 0)
        O.updateMatrix()
        posts.push(m.clone().multiply(O.matrix))
      }
    }
  })
  const flat = (px: number, pz: number, rot = 0) => new THREE.Matrix4().makeRotationX(-Math.PI / 2).multiply(new THREE.Matrix4().makeRotationZ(rot)).setPosition(px, 0.196, pz)
  flower(flat(-0.5, 0), 0.19, 8, lidSpots, 0.18)
  flower(flat(-0.5, 0, 0.4), 0.115, 6, lidSpots, 0.4)
  flower(flat(0.93, 0), 0.07, 6, lidSpots)
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    O.position.set(-0.24 + i * 0.125, 0.194, s * (0.062 - i * 0.0022))
    O.rotation.set(0, s * (0.75 + (i % 2) * 0.12), 0)
    O.scale.set(0.068 - i * 0.002, 0.014, 0.022)
    O.updateMatrix()
    lidSpots.push(O.matrix.clone())
  }
  const stem = add(new THREE.CylinderGeometry(0.011, 0.014, 1.28, 7), wood2, top, [0.24, 0.193, 0])
  stem.rotation.z = Math.PI / 2
  const arch = keep(new THREE.TorusGeometry(1, 0.13, 6, 16, Math.PI))
  const pillar = keep(new THREE.CylinderGeometry(0.013, 0.016, 0.19, 7))
  for (const [g, list, to] of [[leaf, spots, coffin], [leaf, lidSpots, top], [arch, arches, coffin], [pillar, posts, coffin]] as const) {
    const im = new THREE.InstancedMesh(g, wood2, list.length)
    list.forEach((m, i) => im.setMatrixAt(i, m))
    im.castShadow = im.receiveShadow = true
    to.add(im)
    keep(im)
  }
  // handles, and the seals that keep it shut
  for (const [px, pz, r] of [[-0.12, 0.375, -0.123], [0.56, 0.29, -0.123]] as const) for (const s of [1, -1]) {
    const h = add(new THREE.TorusGeometry(0.075, 0.014, 8, 18, Math.PI), brass, coffin, [px, 0.33, s * (pz + 0.035)])
    h.rotation.set(Math.PI, s * -r, 0)
  }
  for (const [px, pz] of [[-0.72, 0.4], [0.24, 0.37], [0.86, 0.29]]) {
    const w = add(new THREE.CylinderGeometry(0.05, 0.055, 0.03, 20), wax, coffin, [px, 0.475, pz])
    w.rotation.x = Math.PI / 2
  }

  // ---- two candles on tall stands
  const glow = keep(paint(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 2, 64, 64, 64)
    r.addColorStop(0, 'rgb(255 226 160 / .95)')
    r.addColorStop(0.25, 'rgb(255 176 96 / .42)')
    r.addColorStop(1, 'rgb(255 130 70 / 0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
  }))
  const stand = new THREE.LatheGeometry([[0.001, 0], [0.24, 0], [0.24, 0.03], [0.12, 0.07], [0.05, 0.13], [0.03, 0.3], [0.05, 0.36], [0.026, 0.42], [0.024, 0.86], [0.055, 0.92], [0.026, 0.98], [0.03, 1.2], [0.12, 1.27], [0.125, 1.3], [0.03, 1.29], [0.03, 1.32], [0.001, 1.32]].map(([a, b]) => new THREE.Vector2(a, b)), 28)
  const wick = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 4.4, 2.2) }))
  const halo = keep(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
  const candles = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(s * 2.02, 0, s < 0 ? -2.0 : -1.85)
    scene.add(g)
    add(stand, brass, g)
    add(new THREE.CylinderGeometry(0.036, 0.04, 0.34, 18), std({ color: '#fff3da', roughness: 0.6, emissive: '#6b3b12' }), g, [0, 1.48, 0], 0)
    const f = add(new THREE.SphereGeometry(0.03, 12, 12), wick, g, [0, 1.72, 0], 0)
    f.scale.set(0.8, 2.3, 0.8)
    const sp = new THREE.Sprite(halo)
    sp.position.set(0, 1.73, 0)
    sp.scale.setScalar(1.15)
    g.add(sp)
    const p = new THREE.PointLight('#ffc48e', 6, 0, 1.7)
    p.position.set(0, 1.8, 0.12)
    g.add(p)
    return { g, f, p, sp }
  })
  const sky = new THREE.HemisphereLight('#ffe6d8', '#96504e', 1.15)
  scene.add(sky)
  // a little light from our side of the glass
  const front = new THREE.DirectionalLight('#ffdcc6', 0.75)
  front.position.set(1.5, 2.4, 6)
  scene.add(front)
  const beam = (px: number, py: number, pz: number, power: number, color = '#ffd0a2') => {
    const s = new THREE.SpotLight(color, power, 0, 1.12, 0.9, 1.6)
    s.position.set(px, py, pz)
    s.target.position.set(0, 0.6, -1.5)
    s.castShadow = true
    s.shadow.mapSize.setScalar(small ? 512 : 1024)
    s.shadow.camera.near = 0.2
    s.shadow.camera.far = 14
    s.shadow.bias = -0.0008
    s.shadow.normalBias = 0.02
    s.shadow.radius = 5
    scene.add(s, s.target)
    return s
  }
  const own = [beam(-2.0, 1.86, -1.55, 26), beam(2.0, 1.86, -1.4, 26)]
  // two more, from nowhere: only the camera has them
  const ghosts = [beam(-1.35, 0.62, 1.7, 0, '#ffffff'), beam(1.7, 0.7, 1.5, 0, '#ffffff')]
  ghosts.forEach((g) => g.target.position.set(0, 1.1, -3))

  // ---- what runs down the walls, on the camera only
  const dripMat = keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uD: { value: 0 }, uN: { value: 34 }, uS: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float uD, uN, uS;
      float h(float n){ return fract(sin(n * 91.7 + uS) * 43758.5); }
      void main(){ float a = 0.;
        for (float k = 0.; k < 2.; k++) { float q = v.x * uN * (1. + k * .7) + k * 3.3, i = floor(q), r = h(i + k * 50.);
          float len = uD * (.25 + .85 * r) * step(.35, h(i + 9. + k)), y = 1. - v.y, w = .13 + .2 * h(i + 4.) - .08 * smoothstep(0., len, y);
          float d = abs(fract(q) - .5 + .06 * sin(y * 9. + i)); a = max(a, smoothstep(w, w - .1, d) * smoothstep(len + .004, len - .03, y) * step(.001, len)); }
        gl_FragColor = vec4(.012, .008, .012, a * .9); }`,
  }))
  const drips = [
    add(new THREE.PlaneGeometry(W, TOP), dripMat, back, [0, TOP / 2, 0.1], 0),
    ...[-1, 1].map((m) => {
      const p = add(new THREE.PlaneGeometry(9, TOP), dripMat, scene, [m * (W / 2 - 0.12), TOP / 2, -1], 0)
      p.rotation.y = (-m * Math.PI) / 2
      return p
    }),
  ]

  // ---- what never moves by itself becomes one piece for each material: the room was sixty boxes, drawn one by one and
  // again for each shadow
  for (const g of [scene, back, coffin, top, ...candles.map((c) => c.g)]) {
    const kin = new Map<string, THREE.Mesh[]>()
    for (const o of g.children) {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.children.length || (o.material as THREE.Material).transparent || candles.some((c) => c.f === o)) continue
      const k = `${(o.material as THREE.Material).id} ${o.castShadow} ${o.receiveShadow} ${!!o.geometry.index}`
      kin.set(k, [...(kin.get(k) ?? []), o])
    }
    for (const list of kin.values()) {
      if (list.length < 2) continue
      const one = mergeGeometries(list.map((o) => (o.updateMatrix(), o.geometry.clone().applyMatrix4(o.matrix))))
      if (!one) continue
      const [first] = list
      add(one, first.material as THREE.Material, g, [0, 0, 0], (first.castShadow ? 1 : 0) + (first.receiveShadow ? 2 : 0))
      g.remove(...list)
    }
  }

  // ---- the camera's picture, and the cheap tube it is shown on
  const rt = keep(new THREE.WebGLRenderTarget(640, 400, { type: THREE.HalfFloatType, samples: small ? 0 : 2 }))
  const tube = keep(new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uM: { value: rt.texture }, uT: { value: 0 }, uN: { value: 0 }, uR: { value: new THREE.Vector2(640, 400) }, uDim: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D uM; uniform float uT, uN, uDim; uniform vec2 uR;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.54); }
      float l(vec2 p){ return dot(texture2D(uM, p).rgb, vec3(.34, .5, .16)); }
      void main(){ vec2 p = v; float t = floor(uT * 12.);
        // a slow roll that bends the lines, wider the closer the camera is
        float roll = exp(-pow((fract(v.y + uT * .045) - .5) * 9., 2.));
        p.x += (roll * .012 + .0012 * sin(v.y * 90. + uT * 1.3)) * uN;
        float a = l(p); a = mix(a, (l(p + vec2(.006 * uN, 0.)) + l(p - vec2(.01 * uN, 0.))) * .5, .5 * uN);
        a = a / (a + .55) * 1.42; a = smoothstep(.02, 1.02, a);
        a += (h(floor(v * uR * 1.4) + t) - .5) * (.07 + .1 * uN) + roll * .05 * uN;
        a *= .94 + .06 * sin(v.y * uR.y * 3.14159);
        vec2 c = v - .5; a *= 1. - dot(c, c) * .95; a *= uDim;
        gl_FragColor = vec4(vec3(.80, .93, .86) * a + vec3(.02, .035, .03), 1.); }`,
  }))
  // ---- the glass: one photograph of the true room, with the two flames alive on top of it
  const plate = keep(new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }))
  const pane = keep(new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uM: { value: plate.texture }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uR: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D uM; uniform vec3 uA, uB; uniform float uR;
      float g(vec3 c){ vec2 d = (v - c.xy) * vec2(uR, 1.); return c.z * exp(-dot(d, d) * 9.); }
      void main(){ gl_FragColor = vec4(texture2D(uM, v).rgb * (1. + g(uA) + g(uB)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  const quad = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), tube)
  quad.frustumCulled = false
  const post = new THREE.Scene()
  post.add(quad)
  const flatCam = new THREE.Camera()

  const eye = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
  const lens = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
  let w = 2
  let h = 2
  // a slow machine gets fewer pixels, never fewer frames
  let ease = 1
  let slow = 16
  /** The photograph has to be taken again. */
  let stale = true
  let off = 0
  /** Seconds until the camera sends its next picture. */
  let wait = 0
  let warm = false
  /** Where the strip of the last picture began. */
  let from = 0
  const SHOT: Record<Dist, [number, number, number, number, number, number]> = { 50: [0.0, 1.95, 4.0, 0, 0.94, -1.5], 10: [0.7, 2.0, 2.1, 0.02, 0.84, -1.7], 5: [0.5, 1.98, 1.25, 0.05, 0.92, -1.9] }
  const now = [...SHOT[50]]
  const place = (c: THREE.PerspectiveCamera, v: number[]) => {
    c.position.set(v[0], v[1], v[2])
    c.lookAt(v[3], v[4], v[5])
  }
  const size = () => {
    const r = cv.parentElement!.getBoundingClientRect()
    w = Math.max(2, Math.round(r.width))
    h = Math.max(2, Math.round(r.height))
    const pr = Math.min(small ? 1.5 : 2, devicePixelRatio || 1) * ease
    gl.setPixelRatio(pr)
    gl.setSize(w, h, false)
    plate.setSize(Math.round(w * pr), Math.round(h * pr))
    stale = true
    wait = 0
    const asp = w / h
    // the whole coffin and at least one candle on a narrow screen
    const fov = Math.max(33, (2 * Math.atan(0.315 / asp) * 180) / Math.PI)
    for (const c of [eye, lens]) {
      c.aspect = asp
      c.fov = fov
      c.updateProjectionMatrix()
    }
    const k = Math.min(1, (small ? 600 : 760) / Math.max(w, h)) * ease
    rt.setSize(Math.round(w * k), Math.round(h * k))
    tube.uniforms.uR.value.set(Math.round(w * k), Math.round(h * k))
  }
  const pose = (o: Wrong) => {
    // turned round, the lid still opens away from the camera
    const round = o.turn >= 0.5 ? 1 : 0
    const far = round ? 0.43 : -0.43
    lid.position.z = far
    top.position.z = -far
    lid.rotation.x = round ? o.lid : -o.lid
    coffin.rotation.y = 0.16 + round * Math.PI
    back.position.z = BACK - o.long * 7
    const haunted = o.shadows > 0.002
    ghosts.forEach((g) => ((g.intensity = o.shadows * 34), (g.visible = haunted)))
    own.forEach((g) => (g.intensity = 26 - o.shadows * 16))
    sky.intensity = 1.15 - o.shadows * 0.7
    front.intensity = 0.75 - o.shadows * 0.7
    dripMat.uniforms.uD.value = o.drip
    drips.forEach((d) => (d.visible = o.drip > 0.002))
    // shadows are only cast again when something that casts one has moved
    const cast = `${lid.rotation.x.toFixed(4)} ${round} ${haunted}`
    if (cast !== casting) gl.shadowMap.needsUpdate = true
    casting = cast
  }
  let casting = ''
  let posed = ''
  const flame = new THREE.Vector3()
  const develop = () => {
    pose(TRUE)
    posed = 'true'
    if (off > 0.001) eye.setViewOffset(w, h, w * 0.17 * off, 0, w, h)
    else if (eye.view?.enabled) eye.clearViewOffset()
    gl.setRenderTarget(plate)
    gl.render(scene, eye)
    gl.setRenderTarget(null)
    ;[pane.uniforms.uA, pane.uniforms.uB].forEach((q, i) => {
      flame.set(candles[i].g.position.x, 1.73, candles[i].g.position.z).project(eye)
      q.value.set(flame.x * 0.5 + 0.5, flame.y * 0.5 + 0.5, 0)
    })
    pane.uniforms.uR.value = w / h
    stale = false
  }
  const show = (m: THREE.ShaderMaterial, x0: number, x1: number) => {
    quad.material = m
    gl.setViewport(0, 0, w, h)
    gl.setScissor(x0, 0, x1 - x0, h)
    gl.render(post, flatCam)
  }
  size()
  place(eye, SHOT[50])
  pose(TRUE)
  /** Programs are made for the canvas they draw on: here, the two pictures of the room and not the page. */
  const prepare = () => {
    gl.setRenderTarget(plate)
    const done = gl.compileAsync(scene, eye).catch(() => 0)
    gl.setRenderTarget(null)
    return done
  }
  const ready = prepare()
  const ro = new ResizeObserver(size)
  ro.observe(cv.parentElement!)
  return {
    size,
    ready,
    frame({ t, dt, cut, aside, wrong, dist, camera, calm }) {
      // two slow seconds in a row, never one hiccup
      slow = slow * 0.98 + dt * 20
      if (slow > 34 && ease > 0.65) {
        ease = Math.max(0.65, ease * 0.8)
        slow = 16
        size()
      }
      if (Math.abs(aside - off) > 0.0005) (off = aside), (stale = true)
      const x0 = Math.round(cut * w)
      if (x0 > 0) {
        if (stale) develop()
        candles.forEach((_, i) => {
          const k = calm ? 0 : Math.sin(t * 2.1 + i * 2) * 0.05 + Math.sin(t * 5.7 + i) * 0.03
          ;(i ? pane.uniforms.uB : pane.uniforms.uA).value.z = k
        })
        show(pane, 0, x0)
      }
      if (!camera || x0 >= w) return
      if (!warm && t > 1.2) {
        // the shadows from nowhere need programs of their own: made now, so that nothing stops when they come
        warm = true
        const was = ghosts.map((g) => g.visible)
        ghosts.forEach((g) => (g.visible = true))
        void prepare()
        ghosts.forEach((g, i) => (g.visible = was[i]))
      }
      const k = calm ? 1 : 1 - Math.exp(-dt * 1.5)
      let moving = 0
      SHOT[dist].forEach((v, i) => {
        const d = (v - now[i]) * k
        moving += Math.abs(v - now[i])
        now[i] += d
      })
      const same = !(wrong.shadows || wrong.lid || wrong.turn || wrong.long || wrong.drip)
      const want = same ? 'true' : `${wrong.shadows} ${wrong.lid} ${wrong.turn} ${wrong.long} ${wrong.drip}`
      wait -= dt
      // only the strip that shows is drawn; pulled wider, it needs a new picture at once
      if (wait <= 0 || x0 < from) {
        from = x0
        // thirty pictures a second while something moves, twelve while nothing does
        wait = moving > 0.01 || posed !== want ? 1 / 32 : 1 / 12
        if (posed !== want) pose(same ? TRUE : wrong), (posed = want)
        candles.forEach((c, i) => {
          const f = 1 + Math.sin(t * 2.1 + i * 2) * 0.03 + Math.sin(t * 5.7 + i) * 0.018
          c.p.intensity = 6 * f
          c.f.scale.y = 2.3 * f
          c.sp.scale.setScalar(1.15 * f)
        })
        place(lens, now)
        const left = Math.max(0, Math.floor((x0 / w - 0.03) * rt.width))
        rt.scissorTest = true
        rt.scissor.set(left, 0, rt.width - left, rt.height)
        gl.setRenderTarget(rt)
        gl.render(scene, lens)
        gl.setRenderTarget(null)
      }
      tube.uniforms.uT.value = t % 600
      tube.uniforms.uN.value = wrong.noise
      tube.uniforms.uDim.value = 1 - 0.92 * Math.sin(Math.PI * wrong.turn)
      show(tube, x0, w)
    },
    end() {
      ro.disconnect()
      trash.forEach((o) => o.dispose())
      gl.dispose()
    },
  }
}
