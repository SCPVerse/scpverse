// SCP-871: the table. A steel platter bolted to the wood, three plates, a knife that goes where the finger goes and a
// slice that hangs from the point where it was picked up. The page keeps the rules; this file keeps the hands.
import * as THREE from 'three'
import { gsap } from 'gsap'
import { rnd } from '../tapes/kit'
import { FULL, wide, type Piece, type Recipe } from './scp871-cake'
import { bake, bitten, form, scrap, SPONGE, tone, topAt, type Baked } from './scp871-bake'

export type Seat = 0 | 1 | 2
export interface Hands {
  /** The knife went down along this angle. */
  cut(a: number): void
  /** The knife is moving through the cake. */
  saw(): void
  /** May this one be picked up now? */
  may(p: Piece): boolean
  take(p: Piece): void
  /** Let go over a plate, over the bin, or over nothing. False sends the slice home. */
  give(p: Piece, to: Seat | 'bin' | null): boolean
  /** Is there room on this plate? Its own leftover counts too: whoever still has room can go on with it. */
  open(seat: Seat, p?: Piece): boolean
  overBin(x: number, y: number): boolean
  /** The slice is in the air: is the bin under it? */
  near(bin: boolean): void
  swept(left: number): void
}
export interface Spots { edge: number; seats: { x: number; y: number; u: number }[]; dish: { x: number; y: number } }
export interface Stage {
  /** Lays the table out in the box it has. `edge` is where the far side of the table ends, in pixels from the top. */
  size(w: number, h: number, edge: number): Spots
  cake(c: Recipe): void
  /** The pieces that exist now. New ones appear where they were cut. */
  sync(list: Piece[], slow?: boolean): void
  mode(m: 'serve' | 'wipe' | 'rest'): void
  /** Moves a piece to a plate by itself: for keys and taps. */
  carry(id: number, to: Seat): Promise<void>
  toss(id: number, x: number, y: number): Promise<void>
  /** Where the fork has to go, in pixels, and the colour of what it brings. */
  tip(id: number): { x: number; y: number } | null
  crumb: string
  hold(id: number | null): void
  /** Turns the knife over the cake, for the keyboard. Null puts it down. */
  aim(a: number | null): void
  slice(a: number): void
  crumbs(n: number): void
  /** Crumbs still on the platter. */
  left(): number
  sweep(): Promise<void>
  shine(): void
  clean(on: boolean): void
  light(k: number): void
  photo(c: Recipe): string
  drop(): void
}
/** Up to here a piece can be lifted; anything wider still belongs to the knife. */
export const LIFT = (100 / 180) * Math.PI
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const ease = (k: number) => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k))
const PI = Math.PI
const BACK = -38
/** The lamp, the light from the visitor's side, and what the walls give back. */
const SUN = 2.15
const FRONT = 0.5
const AIR = 0.5
const TOP = 0.62 // of the steel, where the cake stands
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

function wood(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')!
  for (let i = 0; i < 7; i++) {
    const y = (i * 1024) / 7
    const b = ['#b3916c', '#ba9870', '#ab8963', '#b7956e', '#af8d68', '#bd9b74', '#ae8b66'][i]
    g.fillStyle = b
    g.fillRect(0, y, 1024, 147)
    g.save()
    g.beginPath()
    g.rect(0, y, 1024, 146)
    g.clip()
    for (let k = 0; k < 46; k++) {
      g.strokeStyle = tone(b, k % 3 ? -0.3 : 0.25, 0.1 + rnd(i * 60 + k) * 0.16)
      g.lineWidth = 0.8 + rnd(i * 9 + k) * 3
      const y0 = y + rnd(k + i * 77) * 147
      g.beginPath()
      for (let X = 0; X <= 1024; X += 32) g.lineTo(X, y0 + Math.sin((X / 1024) * PI * 2 + i + k * 0.2) * 5 + Math.sin((X / 1024) * PI * 6 + k) * 1.6)
      g.stroke()
    }
    g.restore()
    g.fillStyle = 'rgb(50 26 12 / 0.7)'
    g.fillRect(0, y - 1.5, 1024, 3)
  }
  // years of knives and mugs
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = i % 2 ? 'rgb(70 40 20 / 0.25)' : 'rgb(255 230 190 / 0.2)'
    g.lineWidth = 1.3
    const X = rnd(i + 3) * 1024
    const y = rnd(i + 44) * 1024
    g.beginPath()
    g.moveTo(X, y)
    g.lineTo(X + (rnd(i) - 0.5) * 120, y + (rnd(i + 8) - 0.5) * 60)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 1.4)
  t.anisotropy = 8
  return t
}
/** The fine circles of a turned plate. */
function lathe(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 180; i++) {
    const v = Math.floor(90 + rnd(i) * 80)
    g.strokeStyle = `rgb(${v} ${v} ${v} / 0.6)`
    g.lineWidth = 0.7 + rnd(i + 5) * 1.6
    g.beginPath()
    g.arc(256, 256, (i / 180) * 256, 0, 7)
    g.stroke()
  }
  return new THREE.CanvasTexture(c)
}
/** What the steel and the icing reflect: a concrete cell with one good lamp over the table. */
function cell(): THREE.Scene {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.BoxGeometry(60, 34, 60), new THREE.MeshBasicMaterial({ color: '#8f8a80', side: THREE.BackSide })))
  const lamp = (w: number, h: number, x: number, y: number, z: number, k: number, c: string) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  lamp(22, 9, -8, 16, 4, 11, '#fff1dc')
  lamp(9, 16, 27, 6, 10, 2.6, '#ffe2c0')
  lamp(56, 15, 0, 11, -29, 1.9, '#eef1ee')
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#9c7048' }))
  floor.position.y = -8
  s.add(floor)
  return s
}
function knifeGeo(): [THREE.BufferGeometry, THREE.BufferGeometry, THREE.BufferGeometry] {
  const b = new THREE.Shape()
  b.moveTo(0, 0.15)
  b.quadraticCurveTo(2.2, 0, 5, 0)
  b.lineTo(20, 0)
  b.lineTo(20, 2.5)
  b.lineTo(5.5, 2.5)
  b.quadraticCurveTo(1.6, 2.3, 0, 0.15)
  const blade = new THREE.ExtrudeGeometry(b, { depth: 0.07, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }).translate(0, 0, -0.035)
  const h = new THREE.Shape()
  h.moveTo(19.8, 0.5)
  h.quadraticCurveTo(25, 0.1, 30.4, 0.3)
  h.quadraticCurveTo(32, 1.5, 30.6, 2.9)
  h.quadraticCurveTo(25, 2.6, 19.8, 2.75)
  h.closePath()
  const handle = new THREE.ExtrudeGeometry(h, { depth: 0.8, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.28, bevelSegments: 4, curveSegments: 12 }).translate(0, 0, -0.4)
  const pin = new THREE.CylinderGeometry(0.24, 0.24, 1.42, 12).rotateX(PI / 2)
  return [blade, handle, pin]
}

/** `at` is where it was last seen: the page moves the piece, this file moves the picture. */
interface Body { p: Piece; g: THREE.Group; key: string; at: Piece['at']; busy: boolean }

export function makeStage(cv: HTMLCanvasElement, hit: HTMLElement, reduced: boolean, hands: Hands): Stage {
  const gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true })
  gl.toneMapping = THREE.NeutralToneMapping
  gl.toneMappingExposure = 1.02
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(gl)
  const env = pm.fromScene(cell(), 0.02)
  scene.environment = env.texture
  const cam = new THREE.PerspectiveCamera(24, 1, 10, 400)
  const sun = new THREE.DirectionalLight('#fff0da', SUN)
  sun.position.set(-17, 34, 13)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 34, bottom: -34, near: 5, far: 90 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.05
  sun.shadow.radius = 4
  scene.add(sun, sun.target)
  const front = new THREE.DirectionalLight('#ffe9d2', FRONT)
  front.position.set(7, 12, 34)
  scene.add(front)

  // ------------------------------------------------ the furniture
  const props = new THREE.Group()
  scene.add(props)
  const wt = wood()
  const top = new THREE.Mesh(new THREE.PlaneGeometry(300, 130).rotateX(-PI / 2).translate(0, 0, BACK + 65), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.62 }))
  top.receiveShadow = true
  props.add(top)
  const steel = new THREE.MeshStandardMaterial({ color: '#e6e9ea', metalness: 0.86, roughness: 0.4, bumpMap: lathe(), bumpScale: 0.5 })
  const plain = new THREE.MeshStandardMaterial({ color: '#d4d8da', metalness: 0.9, roughness: 0.34, side: THREE.DoubleSide })
  const V = (r: number, y: number) => new THREE.Vector2(r, y)
  const dishG = new THREE.LatheGeometry([V(13.2, 0), V(14.75, 0.7), V(14.8, 0.9), V(14.5, 0.95), V(13.3, TOP + 0.05), V(12.9, TOP), V(0.001, TOP)], 96)
  const du = dishG.attributes.uv
  const dp = dishG.attributes.position
  for (let i = 0; i < du.count; i++) du.setXY(i, 0.5 + dp.getX(i) / 30, 0.5 + dp.getZ(i) / 30)
  const dish = new THREE.Mesh(dishG, steel)
  dish.castShadow = dish.receiveShadow = true
  props.add(dish)
  // eight marks for whoever wants an eighth, four bolts so that it never leaves
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * FULL
    const m = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 0.8 : 1.15, 0.05, 0.17), new THREE.MeshStandardMaterial({ color: '#2f2a28', roughness: 0.7 }))
    m.position.set(Math.cos(a) * 13.85, 0.84, Math.sin(a) * 13.85)
    m.rotation.set(0, -a, 0.24, 'YXZ')
    props.add(m)
  }
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) / 4) * FULL
    const arm = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 2.1), plain)
    arm.position.set(Math.cos(a) * 15.9, 0.18, Math.sin(a) * 15.9)
    arm.rotation.y = -a
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.6, 6), plain)
    nut.position.set(Math.cos(a) * 16.5, 0.6, Math.sin(a) * 16.5)
    arm.castShadow = nut.castShadow = arm.receiveShadow = true
    props.add(arm, nut)
  }
  const china = new THREE.MeshPhysicalMaterial({ color: '#f4f1ea', roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.1 })
  const plateG = new THREE.LatheGeometry([V(4.6, 0), V(5.2, 0.1), V(7.4, 0.82), V(7.5, 0.98), V(7.3, 1.0), V(5.3, 0.45), V(4.7, 0.34), V(0.001, 0.34)], 64)
  const haloM = new THREE.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: 0, depthWrite: false })
  const plates = [0, 1, 2].map(() => {
    const g = new THREE.Group()
    const p = new THREE.Mesh(plateG, china)
    p.castShadow = p.receiveShadow = true
    const line = new THREE.Mesh(new THREE.TorusGeometry(6.55, 0.06, 6, 64).rotateX(PI / 2).translate(0, 0.84, 0), new THREE.MeshStandardMaterial({ color: '#a5162a', roughness: 0.4 }))
    const halo = new THREE.Mesh(new THREE.RingGeometry(7.6, 8.7, 64).rotateX(-PI / 2).translate(0, 0.06, 0), haloM.clone())
    g.add(p, line, halo)
    props.add(g)
    return { g, halo, k: 1 }
  })

  const knife = new THREE.Group()
  {
    const [b, h, pin] = knifeGeo()
    const m = new THREE.Mesh(b, new THREE.MeshStandardMaterial({ color: '#f4f6f7', metalness: 0.85, roughness: 0.26 }))
    const w = new THREE.Mesh(h, new THREE.MeshPhysicalMaterial({ color: '#7a1420', roughness: 0.4, clearcoat: 0.5 }))
    m.castShadow = w.castShadow = true
    knife.add(m, w)
    for (const X of [22.4, 25.4, 28.4]) {
      const q = new THREE.Mesh(pin, plain)
      q.position.set(X, 1.5, 0)
      knife.add(q)
    }
    props.add(knife)
  }
  const server = new THREE.Group()
  {
    const s = new THREE.Shape()
    s.moveTo(0, -0.5)
    s.lineTo(9.6, -2.6)
    s.quadraticCurveTo(10.8, 0, 9.6, 2.6)
    s.lineTo(0, 0.5)
    s.quadraticCurveTo(-0.6, 0, 0, -0.5)
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 10 }).rotateX(PI / 2), plain)
    const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(9.8, -0.02, 0), new THREE.Vector3(11.6, 0.3, 0), new THREE.Vector3(12.6, 2, 0), new THREE.Vector3(14.8, 3, 0)]), 20, 0.32, 8), plain)
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.72, 8.6, 6, 14).rotateZ(PI / 2 + 0.16).translate(19, 3.8, 0), new THREE.MeshPhysicalMaterial({ color: '#7a1420', roughness: 0.4, clearcoat: 0.5 }))
    ;[blade, neck, grip].forEach((m) => ((m.castShadow = true), server.add(m)))
    props.add(server)
  }

  // ------------------------------------------------ crumbs
  const MAX = 130
  const bitM = new THREE.MeshStandardMaterial({ roughness: 0.95 })
  const bits = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.24, 0), bitM, MAX)
  bits.castShadow = true
  bits.frustumCulled = false
  scene.add(bits)
  interface Bit { x: number; y: number; z: number; s: number; on: boolean; a: number }
  let dust: Bit[] = []
  const M = new THREE.Matrix4()
  const v = new THREE.Vector3()
  const q0 = new THREE.Quaternion()
  const layBits = () => {
    bits.count = dust.length
    dust.forEach((b, i) => bits.setMatrixAt(i, M.compose(v.set(b.x, b.y, b.z), q0.setFromEuler(new THREE.Euler(b.a, b.a * 2, 0)), new THREE.Vector3(b.s, b.s * 0.8, b.s))))
    bits.instanceMatrix.needsUpdate = true
  }
  const spill = (a: number, r: number, n: number, spread = 1.3) => {
    for (let i = 0; i < n && dust.length < MAX; i++) {
      const rr = clamp(r + (Math.random() - 0.5) * spread * 2, 0.5, 12.6)
      const t = a + ((Math.random() - 0.5) * spread * 1.6) / Math.max(2, rr)
      const s = 0.5 + Math.random() ** 2 * 1.3
      dust.push({ x: Math.cos(t) * rr, y: TOP + 0.13 * s, z: Math.sin(t) * rr, s, on: false, a: Math.random() * 6 })
      bits.setColorAt(dust.length - 1, new THREE.Color(SPONGE[now!.c.sponge]).multiplyScalar(0.75 + Math.random() * 0.35))
    }
    if (bits.instanceColor) bits.instanceColor.needsUpdate = true
    layBits()
  }

  // ------------------------------------------------ the cake
  let now: Baked | null = null
  let bodies: Body[] = []
  const pan = new THREE.Group()
  scene.add(pan)
  const mid = (p: Piece) => (p.a0 + p.a1) / 2
  /** How far from the point of the wedge its weight is. */
  const heart = (p: Piece) => {
    const f = now!.f
    const r0 = bitten(f, p.e)
    return ((2 / 3) * (f.R ** 3 - r0 ** 3)) / Math.max(1, f.R ** 2 - r0 ** 2) * (Math.sin(Math.min(PI, wide(p)) / 2) / (wide(p) / 2))
  }
  const loose = (p: Piece, l = bodies.map((b) => b.p)) => p.at === 'dish' && wide(p) <= LIFT && (l.length > 1 || wide(p) < FULL)
  const pose = (b: Body, x: number, y: number, z: number, rot: number) => {
    b.g.position.set(x, y, z)
    b.g.rotation.set(0, rot, 0)
  }
  const home = (b: Body) => {
    const o = loose(b.p) ? 0.55 : 0
    return { x: Math.cos(mid(b.p)) * o, y: TOP, z: Math.sin(mid(b.p)) * o, r: 0 }
  }
  /** On a plate the point looks left, so that a cut side faces the visitor and the fork finds the tip. */
  const lie = (b: Body, s: Seat) => {
    const want = 0.16
    const rot = turn(mid(b.p) - want)
    const h = heart({ ...b.p, e: 0 })
    const pl = plates[s]
    return { x: pl.g.position.x - Math.cos(want) * h, y: 0.36 * pl.k, z: pl.g.position.z - Math.sin(want) * h, r: rot }
  }
  const sit = (b: Body) => (b.p.at === 'dish' ? home(b) : lie(b, b.p.at))
  const glide = (b: Body, to: { x: number; y: number; z: number; r: number }, s = 0.4, hop = 0) => {
    gsap.killTweensOf(b.g.position)
    gsap.killTweensOf(b.g.rotation)
    gsap.killTweensOf(b.g.scale)
    b.g.scale.setScalar(1)
    const r = b.g.rotation.y + turn(to.r - b.g.rotation.y)
    if (reduced) return pose(b, to.x, to.y, to.z, r), wake(), Promise.resolve()
    b.busy = true
    return new Promise<void>((ok) => {
      const t = gsap.timeline({ onUpdate: wake, onComplete: () => ((b.busy = false), ok()) })
      t.to(b.g.position, { x: to.x, z: to.z, duration: s, ease: 'power2.inOut' }, 0).to(b.g.rotation, { x: 0, y: r, z: 0, duration: s, ease: 'power2.inOut' }, 0)
      if (hop) t.to(b.g.position, { y: hop, duration: s * 0.45, ease: 'power2.out' }, 0).to(b.g.position, { y: to.y, duration: s * 0.55, ease: 'power2.in' }, s * 0.45)
      else t.to(b.g.position, { y: to.y, duration: s, ease: 'power2.in' }, 0)
      // a soft thing lands softly
      t.to(b.g.scale, { y: 0.955, x: 1.012, z: 1.012, duration: 0.07 }).to(b.g.scale, { y: 1, x: 1, z: 1, duration: 0.24, ease: 'back.out(3)' })
    })
  }
  const lose = (b: Body) => {
    gsap.killTweensOf([b.g.position, b.g.rotation, b.g.scale])
    pan.remove(b.g)
    scrap(b.g)
  }

  // ------------------------------------------------ drawing
  let W = 1
  let H = 1
  let dirty = 3
  const wake = () => void (dirty = Math.max(dirty, 2))
  let alive = true
  let seen = true
  let raf = 0
  let last = performance.now()
  const io = new IntersectionObserver((e) => ((seen = e[e.length - 1].isIntersecting), wake()))
  io.observe(cv)
  const draw = (t: number) => {
    if (!alive) return
    raf = requestAnimationFrame(draw)
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    if (!seen || document.hidden) return
    follow(dt)
    settle(dt)
    if (!dirty) return
    dirty--
    gl.render(scene, cam)
  }

  // ------------------------------------------------ the knife
  const rest = { x: -14, z: 19.6 }
  const blade = { x: rest.x, y: 0.12, z: rest.z, a: 0, up: 0, flat: 1 }
  const aimAt = { ...blade }
  let want = 'down' as 'down' | 'up'
  const setKnife = (k = 1) => {
    // the shorter way round
    blade.a += turn(aimAt.a - blade.a) * k
    for (const i of ['x', 'y', 'z', 'up', 'flat'] as const) blade[i] += (aimAt[i] - blade[i]) * k
    knife.position.set(blade.x, blade.y, blade.z)
    knife.rotation.set(0, -blade.a, 0)
    knife.rotateZ(blade.up)
    knife.rotateX(blade.flat * (PI / 2))
  }
  const lay = () => {
    want = 'down'
    Object.assign(aimAt, { x: rest.x, y: 0.12, z: rest.z, a: 0, up: 0, flat: 1 })
    wake()
  }
  /** Tip at a point, blade in the plane of the cut, handle always on the visitor's side. */
  const point = (r: number, a: number, y: number, deep: number) => {
    want = 'up'
    const near = Math.sin(a) > -0.08
    const f = now!.f
    aimAt.x = Math.cos(a) * r
    aimAt.z = Math.sin(a) * r
    aimAt.y = y
    aimAt.a = near ? a : a + PI
    // over the far side it leans on nothing: only the tip goes in
    aimAt.up = near ? 0.5 - 0.42 * deep * ease((f.R - r) / (f.R * 0.7)) : Math.atan2(f.H + 2.4, Math.max(5, r)) + 0.12
    aimAt.flat = 0
    wake()
  }
  const groove = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#3a1a10', transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))
  groove.frustumCulled = false
  scene.add(groove)
  const mark = (a: number, lo: number, hi: number, w: number, o: number) => {
    const f = now!.f
    const pos: number[] = []
    const n = 26
    const s = [-Math.sin(a) * w, Math.cos(a) * w]
    for (let i = 0; i <= n; i++) {
      const r = lo + ((hi - lo) * i) / n
      const y = TOP + topAt(f, clamp(r, f.ri + 0.05, f.R - 0.02)) + 0.1
      pos.push(Math.cos(a) * r - s[0], y, Math.sin(a) * r - s[1], Math.cos(a) * r + s[0], y, Math.sin(a) * r + s[1])
    }
    if (hi >= f.R - 0.3) {
      const r = f.R + 0.12
      for (const y of [f.H - 0.9, 0.1]) pos.push(Math.cos(a) * r - s[0], TOP + y, Math.sin(a) * r - s[1], Math.cos(a) * r + s[0], TOP + y, Math.sin(a) * r + s[1])
    }
    const ix: number[] = []
    for (let i = 0; i < pos.length / 6 - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    groove.geometry.dispose()
    groove.geometry = new THREE.BufferGeometry()
    groove.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    groove.geometry.setIndex(ix)
    ;(groove.material as THREE.MeshBasicMaterial).opacity = o
    groove.visible = true
    wake()
  }

  // ------------------------------------------------ hands
  let mode: 'serve' | 'wipe' | 'rest' = 'rest'
  const ray = new THREE.Raycaster()
  const toRay = (px: number, py: number) => ray.setFromCamera(new THREE.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), cam)
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const onY = (px: number, py: number, y: number, out = new THREE.Vector3()) => {
    toRay(px, py)
    plane.constant = -y
    return ray.ray.intersectPlane(plane, out) ?? out
  }
  const px = (p: THREE.Vector3) => (v.copy(p).project(cam), { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H })
  const local = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  const find = (x: number, y: number) => {
    toRay(x, y)
    const l = ray.intersectObjects(bodies.filter((b) => !b.busy).map((b) => b.g), true)[0]
    if (!l) return null
    const b = bodies.find((c) => l.object.parent === c.g)!
    return { b, at: l.point }
  }

  interface Leg { a: number; lo: number; hi: number; r: number; set: boolean }
  let stroke: { id: number; sx: number; sy: number; t: number; moved: boolean; leg: Leg | null; skip: number | null; sawn: number } | null = null
  let grab: { id: number; b: Body; at: THREE.Vector3; spot: THREE.Vector3; sx: number; sy: number; x: number; y: number; moved: boolean; h: number; lift: number; rot: number; over: Seat | null; bin: boolean; vx: number; vz: number; lean: [number, number]; from: 'dish' | Seat } | null = null
  let wipe: { id: number; x: number; y: number } | null = null
  let picked: Body | null = null
  let keyed = false

  const R = () => now!.f.R
  const topY = (r: number) => TOP + topAt(now!.f, clamp(r, now!.f.ri + 0.05, R() - 0.4))
  /** Finishes a cut that is far enough along, then hands it over. */
  const through = (a: number, from: number, quick = false) => {
    stroke && (stroke.skip = a)
    if (reduced || quick) return (groove.visible = false), done(a)
    const o = { r: from }
    const near = Math.sin(a) > -0.08
    const to = near ? Math.max(0.2, now!.f.ri) : R()
    gsap.to(o, { r: to, duration: 0.2, ease: 'power1.in', onUpdate: () => (point(o.r, a, TOP + 0.25, 1), mark(a, Math.min(o.r, from), Math.max(o.r, from), 0.07, 0.8)), onComplete: () => ((groove.visible = false), done(a)) })
  }
  const done = (a: number) => {
    if (!alive) return
    spill(a, R() * 0.98, 3, 0.9)
    spill(a, R() * (0.3 + Math.random() * 0.5), 2, 0.7)
    hands.cut(((a % FULL) + FULL) % FULL)
    if (!stroke && !keyed) gsap.delayedCall(0.18, () => !stroke && !hover && !keyed && lay())
  }
  /** The knife under the finger. */
  const saw = (x: number, y: number) => {
    const s = stroke!
    const p = onY(x, y, TOP + now!.f.H)
    const r = Math.hypot(p.x, p.z)
    const a = Math.atan2(p.z, p.x)
    const inner = Math.max(R() * 0.15, now!.f.ri + 0.3)
    if (!s.leg) {
      if (r > R() + 0.2 || r < inner) return point(Math.min(r, R() + 4), r < 0.6 ? blade.a : a, topY(Math.min(r, R() - 0.5)) + 1.4, 0)
      if (s.skip !== null && Math.abs(turn(a - s.skip)) < 0.6) return
      s.skip = null
      const edge = Math.hypot(...((q) => [q.x, q.z] as const)(onY(s.sx, s.sy, TOP + now!.f.H))) > R()
      s.leg = { a, lo: r, hi: edge && !s.moved ? R() : r, r, set: false }
      if (edge) s.leg.hi = R()
    }
    const g = s.leg
    if (!g.set) {
      if (g.hi - g.lo > R() * 0.22) g.set = true
      else if (r > R() * 0.3) g.a = a
    }
    const u = clamp(p.x * Math.cos(g.a) + p.z * Math.sin(g.a), now!.f.ri, R())
    const was = g.hi - g.lo
    g.lo = Math.min(g.lo, u)
    g.hi = Math.max(g.hi, u)
    const deep = ease((g.hi - g.lo) / (R() * 0.4))
    point(u, g.a, TOP + 0.25 + (topY(u) - TOP) * (1 - deep), deep)
    mark(g.a, g.lo, g.hi, 0.05 + 0.03 * deep, 0.45 + 0.35 * deep)
    if (g.hi - g.lo - was > 0.01 && (s.sawn += g.hi - g.lo - was) > 1.4) (s.sawn = 0), hands.saw()
    if (g.hi - g.lo > (R() - now!.f.ri) * 0.74 || (g.lo <= inner + 0.2 && g.hi > R() * 0.62)) {
      s.leg = null
      through(g.a, u, true)
    }
  }
  let hover = false
  const down = (e: PointerEvent) => {
    if (stroke || grab || wipe || !now || mode === 'rest' || e.button) return
    const [x, y] = local(e)
    if (mode === 'wipe') {
      wipe = { id: e.pointerId, x, y }
      hit.setPointerCapture(e.pointerId)
      e.preventDefault()
      return
    }
    const f = find(x, y)
    // a tap on a plate, with a slice already chosen
    if (picked && (!f || f.b.p.at !== 'dish')) {
      const s = seatAt(x, y)
      if (s !== null) {
        const b = picked
        pick(null)
        if (hands.give(b.p, s)) return
      }
    }
    if (f && (f.b.p.at !== 'dish' || loose(f.b.p)) && hands.may(f.b.p)) {
      const b = f.b
      gsap.killTweensOf([b.g.position, b.g.rotation, b.g.scale])
      b.g.scale.setScalar(1)
      b.g.updateMatrixWorld()
      grab = { id: e.pointerId, b, at: b.g.worldToLocal(f.at.clone()), spot: f.at.clone(), sx: x, sy: y, x, y, moved: false, h: f.at.y, lift: 0, rot: b.g.rotation.y, over: null, bin: false, vx: 0, vz: 0, lean: [0, 0], from: b.p.at }
    } else {
      const p = onY(x, y, TOP + now.f.H)
      if (Math.hypot(p.x, p.z) > R() + 9 || !bodies.some((b) => b.p.at === 'dish')) return pick(null)
      gsap.killTweensOf(blade)
      stroke = { id: e.pointerId, sx: x, sy: y, t: performance.now(), moved: false, leg: null, skip: null, sawn: 0 }
      keyed = false
      pick(null)
      saw(x, y)
      if (e.pointerType !== 'mouse') setKnife(0.6)
    }
    hit.setPointerCapture(e.pointerId)
    hit.classList.add('is-held')
    e.preventDefault()
  }
  const move = (e: PointerEvent) => {
    const [x, y] = local(e)
    if (stroke?.id === e.pointerId) {
      if (!stroke.moved && Math.hypot(x - stroke.sx, y - stroke.sy) < 5) return
      stroke.moved = true
      // a quick hand does not skip the middle
      const l = e.getCoalescedEvents?.() ?? []
      for (const c of l.length > 1 ? l : [e]) stroke && saw(...local(c))
    } else if (grab?.id === e.pointerId) {
      if (!grab.moved && Math.hypot(x - grab.sx, y - grab.sy) < 5) return
      if (!grab.moved) {
        grab.moved = true
        pick(null)
        if (grab.from === 'dish') spill(mid(grab.b.p), R() * 0.6, 3, 3)
        hands.take(grab.b.p)
        lay()
      }
      grab.x = x
      grab.y = y
      wake()
    } else if (wipe?.id === e.pointerId) {
      wipe.x = x
      wipe.y = y
      wake()
    } else if (e.pointerType === 'mouse' && mode === 'serve' && now && !e.buttons) {
      // the knife waits over the place where it would go in
      const f = find(x, y)
      const take = !!f && (f.b.p.at !== 'dish' || loose(f.b.p)) && hands.may(f.b.p)
      const p = onY(x, y, TOP + now.f.H)
      const r = Math.hypot(p.x, p.z)
      const cut = !take && r < R() + 3 && bodies.some((b) => b.p.at === 'dish')
      hit.style.cursor = take ? 'grab' : cut ? 'none' : ''
      if (cut) {
        hover = true
        keyed = false
        const a = r > 0.8 ? Math.atan2(p.z, p.x) : blade.a
        point(r, a, topY(Math.min(r, R() - 0.5)) + 0.7, 0)
        mark(a, now.f.ri, R(), 0.035, 0.28)
      } else if (hover) {
        hover = false
        groove.visible = false
        lay()
      }
    }
  }
  const seatAt = (x: number, y: number): Seat | null => {
    let best: Seat | null = null
    let d0 = 1e9
    plates.forEach((p, i) => {
      if (!hands.open(i as Seat, (grab?.b ?? picked)?.p)) return
      const c = px(p.g.position)
      const e = px(v.copy(p.g.position).setX(p.g.position.x + 7.5 * p.k).clone())
      const d = Math.hypot(x - c.x, (y - c.y) * 1.25) / Math.max(20, e.x - c.x)
      if (d < d0) (d0 = d), (best = i as Seat)
    })
    return d0 < 1.45 ? best : null
  }
  const follow = (dt: number) => {
    if (!grab?.moved || !now) return
    const g = grab
    // it only has to climb when there is cake under it
    const c0 = g.b.g.position
    const h = heart(g.b.p)
    const dir = mid(g.b.p) - g.b.g.rotation.y
    const hx = c0.x + Math.cos(dir) * h
    const hz = c0.z + Math.sin(dir) * h
    const others = bodies.some((b) => b !== g.b && b.p.at === 'dish')
    const over = others && Math.hypot(hx, hz) < R() + h * 0.7
    const up = over ? now.f.H + 0.9 : 3.4
    g.lift += (up - g.lift) * (reduced ? 1 : Math.min(1, dt * 15))
    onY(g.x, g.y, g.h + g.lift, g.spot)
    const near = seatAt(g.x, g.y)
    g.over = near
    const bin = hands.overBin(g.x, g.y)
    if (bin !== g.bin) hands.near((g.bin = bin))
    // over the bin the slice draws in, so that the mouth of the bin stays in sight
    const sc = g.b.g.scale.x + ((bin ? 0.6 : 1) - g.b.g.scale.x) * (reduced ? 1 : Math.min(1, dt * 14))
    g.b.g.scale.setScalar(sc)
    // the farther from the platter, the more it turns to lie on a plate
    const k = ease((Math.hypot(g.spot.x, g.spot.z) - 9) / 11)
    const to = g.from === 'dish' ? g.rot + turn(mid(g.b.p) - 0.16 - g.rot) * k : g.rot
    const x0 = g.b.g.position.x
    const z0 = g.b.g.position.z
    const L = v.copy(g.at).multiplyScalar(sc).applyAxisAngle(new THREE.Vector3(0, 1, 0), to)
    pose(g.b, g.spot.x - L.x, g.spot.y - L.y, g.spot.z - L.z, to)
    // cake has weight: it leans behind the hand, a little
    const vx = clamp((g.b.g.position.x - x0) / Math.max(dt, 0.008), -90, 90)
    const vz = clamp((g.b.g.position.z - z0) / Math.max(dt, 0.008), -90, 90)
    g.vx += (vx - g.vx) * Math.min(1, dt * 9)
    g.vz += (vz - g.vz) * Math.min(1, dt * 9)
    if (!reduced) {
      const axis = v.set(-g.vz, 0, g.vx)
      const m = axis.length()
      if (m > 0.5) {
        // around the point that is held, which stays under the finger
        const q = new THREE.Quaternion().setFromAxisAngle(axis.multiplyScalar(1 / m).clone(), Math.min(0.2, m * 0.0028))
        g.b.g.position.sub(g.spot).applyQuaternion(q).add(g.spot)
        g.b.g.quaternion.premultiply(q)
      }
    }
    // the server goes under it
    server.visible = true
    server.position.copy(g.b.g.position)
    server.quaternion.copy(g.b.g.quaternion)
    const r0 = Math.max(0, bitten(now.f, g.b.p.e) - 0.4)
    server.rotateY(-mid(g.b.p))
    server.translateX(r0 + 0.6)
    server.translateY(-0.05)
    plates.forEach((p, i) => {
      const m = p.halo.material as THREE.MeshBasicMaterial
      const o = near === i ? 0.95 : hands.open(i as Seat, grab?.b.p) ? 0.34 : 0
      if (Math.abs(m.opacity - o) > 0.01) m.opacity += (o - m.opacity) * Math.min(1, dt * 12)
    })
    wake()
  }
  const calm = () => {
    server.visible = false
    plates.forEach((p) => gsap.to(p.halo.material, { opacity: 0, duration: reduced ? 0 : 0.3, onUpdate: wake, onComplete: wake }))
  }
  const up = (e: PointerEvent) => {
    hit.classList.remove('is-held')
    if (stroke?.id === e.pointerId) {
      const s = stroke
      stroke = null
      hover = false
      groove.visible = false
      if (e.type === 'pointercancel') return lay()
      const g = s.leg
      if (g && (s.moved ? g.hi - g.lo > R() * 0.2 : performance.now() - s.t < 500)) return through(g.a, s.moved ? (Math.sin(g.a) > -0.08 ? g.lo : g.hi) : Math.sin(g.a) > -0.08 ? R() : now!.f.ri)
      return lay()
    }
    if (grab?.id === e.pointerId) {
      const g = grab
      grab = null
      hands.near(false)
      calm()
      if (!g.bin) g.b.g.scale.setScalar(1)
      if (!g.moved) return pick(picked === g.b ? null : g.b)
      const to = e.type === 'pointercancel' ? null : g.bin ? 'bin' : g.over
      if (!hands.give(g.b.p, to) && bodies.includes(g.b)) void glide(g.b, sit(g.b), 0.42)
      return
    }
    if (wipe?.id === e.pointerId) (wipe = null), void fall()
  }
  const pick = (b: Body | null) => {
    if (picked && picked !== b && bodies.includes(picked)) void glide(picked, sit(picked), 0.2)
    picked = b
    if (b) {
      const t = sit(b)
      void glide(b, { ...t, y: t.y + 2 }, 0.2)
    }
    plates.forEach((p, i) => gsap.to(p.halo.material, { opacity: b && hands.open(i as Seat, b.p) ? 0.6 : 0, duration: 0.2, onUpdate: wake }))
  }

  /** The knife floats to where it should be; the crumbs that were touched ride on the finger. */
  const settle = (dt: number) => {
    const gap = Math.abs(aimAt.x - blade.x) + Math.abs(aimAt.y - blade.y) + Math.abs(aimAt.z - blade.z) + Math.abs(turn(aimAt.a - blade.a)) + Math.abs(aimAt.up - blade.up) + Math.abs(aimAt.flat - blade.flat)
    if (gap > 0.004) setKnife(reduced ? 1 : Math.min(1, dt * (stroke ? 42 : want === 'up' ? 26 : 9))), wake()
    if (!wipe) return
    const p = onY(wipe.x, wipe.y, TOP + 0.2)
    let k = 0
    for (const b of dust) {
      if (!b.on && Math.hypot(b.x - p.x, b.z - p.z) < 2.3) (b.on = true), (k = 1)
      if (!b.on) continue
      const i = dust.indexOf(b)
      const s = Math.min(1, dt * (12 + (i % 7) * 2))
      b.x += (p.x + Math.cos(i * 2.4) * Math.sqrt(i % 23) * 0.2 - b.x) * s
      b.z += (p.z - 0.3 + Math.sin(i * 2.4) * Math.sqrt(i % 23) * 0.2 - b.z) * s
      b.y += (TOP + 0.5 + (i % 4) * 0.2 - b.y) * s
    }
    layBits()
    wake()
    if (k) hands.swept(dust.filter((b) => !b.on).length)
  }
  /** What was gathered goes to a plate. */
  const fall = () => new Promise<void>((ok) => {
    const go = dust.filter((b) => b.on)
    if (!go.length) return ok()
    const c = plates[0].g.position
    const end = () => {
      dust = dust.filter((b) => !go.includes(b))
      layBits()
      wake()
      hands.swept(dust.length)
      ok()
    }
    if (reduced) return end()
    go.forEach((b, i) => {
      gsap.to(b, { x: c.x + Math.cos(i) * (i % 5) * 0.5, z: c.z + Math.sin(i) * (i % 5) * 0.5, duration: 0.55, ease: 'power1.inOut', delay: i * 0.004 })
      gsap.to(b, { y: 9, duration: 0.26, ease: 'power2.out', yoyo: true, repeat: 1, delay: i * 0.004 })
    })
    gsap.to({}, { duration: 0.6 + go.length * 0.004, onUpdate: () => (layBits(), wake()), onComplete: end })
  })
  const leave = () => {
    if (!hover || stroke) return
    hover = false
    groove.visible = false
    lay()
  }
  hit.addEventListener('pointerdown', down)
  hit.addEventListener('pointermove', move)
  hit.addEventListener('pointerup', up)
  hit.addEventListener('pointercancel', up)
  hit.addEventListener('pointerleave', leave)

  // ------------------------------------------------ the frame
  const place = (w: number, h: number, edge: number): Spots => {
    W = w
    H = h
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, w * h > 1.2e6 ? 1.5 : 2))
    gl.setSize(w, h, false)
    cam.aspect = w / h
    const wideness = clamp((w / h - 0.5) / 0.9, 0, 1)
    const gap = 15.4 + 13 * wideness
    const z = -26.5 + 2 * wideness
    const k = 0.9 + 0.18 * wideness
    plates.forEach((p, i) => {
      p.k = k
      p.g.scale.setScalar(k)
      p.g.position.set((i - 1) * gap, 0, z)
    })
    // on a phone the bin stands in that corner
    const kk = w < 700 ? 0.84 : 1
    knife.scale.setScalar(kk)
    rest.x = w < 700 ? -10.4 : -15.5
    rest.z = w < 700 ? 18.9 : 19.6
    // the lowest look that still fits the width; the far edge of the table lands on `edge`
    const foot = w < 700 ? 58 : 26
    const need = new THREE.Vector3(gap + 7.6 * k + 0.6, 1, z)
    for (let e = 0.62; e <= 1.02; e += 0.04) {
      const fits = (d: number) => {
        cam.clearViewOffset()
        cam.position.set(0, Math.sin(e) * d, Math.cos(e) * d - 4)
        cam.lookAt(0, 0, -4)
        cam.updateMatrixWorld()
        cam.updateProjectionMatrix()
        const y0 = px(new THREE.Vector3(0, 0, BACK)).y
        const y1 = px(new THREE.Vector3(0, 0, 22.4)).y
        const x1 = Math.max(px(need).x, px(new THREE.Vector3(17.2, 0, 19.6)).x)
        return { tall: y1 - y0 <= h - edge - foot, broad: x1 <= w - 5, y0 }
      }
      let lo = 40
      let hi = 340
      let lim = 'tall'
      for (let i = 0; i < 18; i++) {
        const m = (lo + hi) / 2
        const f = fits(m)
        if (f.tall && f.broad) hi = m
        else (lo = m), (lim = f.broad ? 'tall' : 'broad')
      }
      const f = fits(hi)
      cam.setViewOffset(w, h, 0, f.y0 - edge, w, h)
      cam.updateProjectionMatrix()
      if (lim === 'tall') break
    }
    for (const b of bodies) if (!b.busy && grab?.b !== b) ((t) => pose(b, t.x, t.y, t.z, t.r))(sit(b))
    if (want === 'down') lay(), setKnife(1)
    wake()
    const u = (p: THREE.Vector3) => px(v.copy(p).setX(p.x + 1).clone()).x - px(p.clone()).x
    return { edge, seats: plates.map((p) => ({ ...px(p.g.position.clone()), u: u(p.g.position) })), dish: px(new THREE.Vector3(0, TOP, 0)) }
  }
  server.visible = false
  setKnife(1)
  layBits()
  raf = requestAnimationFrame(draw)

  const api: Stage = {
    crumb: '#f0c97c',
    size: place,
    cake(c) {
      bodies.forEach(lose)
      bodies = []
      now?.drop()
      now = bake(c)
      api.crumb = SPONGE[c.sponge]
      wake()
    },
    sync(list, slow = true) {
      if (!now) return
      for (const b of [...bodies]) if (!list.some((p) => p.id === b.p.id)) lose(b), bodies.splice(bodies.indexOf(b), 1)
      for (const p of list) {
        const key = `${p.a0},${p.a1},${p.e}`
        let b = bodies.find((c) => c.p.id === p.id)
        const moved = b && b.at !== p.at
        if (b && b.key !== key) {
          // a bite: the same slice, a little shorter
          scrap(b.g)
          b.g.clear()
          b.g.add(...now.wedge(p).children.slice())
          b.key = key
        }
        if (!b) {
          b = { p, g: new THREE.Group(), key, at: p.at, busy: false }
          b.g.add(...now.wedge(p).children.slice())
          pan.add(b.g)
          bodies.push(b)
          const t = sit(b)
          if (p.at === 'dish') pose(b, 0, TOP, 0, 0)
          else pose(b, t.x, t.y, t.z, t.r)
        }
        b.p = p
        b.at = p.at
        if (moved) void glide(b, sit(b), 0.24)
      }
      // what can be lifted stands a little apart
      for (const b of bodies) {
        if (b.p.at !== 'dish' || b.busy || grab?.b === b) continue
        const t = home(b)
        if (Math.hypot(b.g.position.x - t.x, b.g.position.z - t.z) < 0.01) continue
        if (slow && !reduced) gsap.to(b.g.position, { x: t.x, z: t.z, duration: 0.35, ease: 'power2.out', onUpdate: wake })
        else pose(b, t.x, t.y, t.z, t.r)
      }
      wake()
    },
    mode(m) {
      mode = m
      hit.style.cursor = m === 'wipe' ? 'pointer' : ''
      groove.visible = false
      hover = false
      if (m !== 'serve') pick(null), lay()
    },
    async carry(id, to) {
      const b = bodies.find((c) => c.p.id === id)
      if (!b) return
      if (picked === b) picked = null
      calm()
      b.at = to
      await glide(b, lie(b, to), 0.62, now!.f.H + 7)
    },
    async toss(id, x, y) {
      const b = bodies.find((c) => c.p.id === id)
      if (!b) return
      if (picked === b) picked = null
      calm()
      const h = 6
      const t = onY(x, y, h).clone()
      if (!reduced) await new Promise<void>((ok) => {
        b.busy = true
        gsap.timeline({ onUpdate: wake, onComplete: ok }).to(b.g.position, { x: t.x, y: h, z: t.z, duration: 0.3, ease: 'power1.in' }).to(b.g.scale, { x: 0.05, y: 0.05, z: 0.05, duration: 0.16, ease: 'power2.in' }, 0.2)
      })
    },
    tip(id) {
      const b = bodies.find((c) => c.p.id === id)
      if (!b || !now) return null
      const r = Math.min(now.f.R - 0.8, bitten(now.f, b.p.e) + 0.9)
      const a = mid(b.p)
      b.g.updateMatrixWorld()
      return px(b.g.localToWorld(new THREE.Vector3(Math.cos(a) * r, Math.max(1.5, topAt(now.f, r) * 0.8), Math.sin(a) * r)))
    },
    hold(id) {
      pick(bodies.find((b) => b.p.id === id) ?? null)
    },
    aim(a) {
      keyed = a !== null
      if (a === null || !now) return (groove.visible = false), lay()
      point(R() * 0.98, a, topY(R() * 0.8) + 0.8, 0)
      mark(a, now.f.ri, R(), 0.05, 0.5)
    },
    slice(a) {
      if (now) through(a, Math.sin(a) > -0.08 ? R() : now.f.ri)
    },
    crumbs(n) {
      dust = []
      for (let i = 0; i < n; i++) spill(Math.random() * FULL, 3 + Math.random() * 8.5, 1, 1)
      layBits()
      wake()
    },
    left: () => dust.length,
    async sweep() {
      dust.forEach((b) => (b.on = true))
      await fall()
    },
    shine() {
      if (reduced) return
      const l = new THREE.PointLight('#fff6e0', 0, 40, 1.2)
      l.position.set(-14, 5, 3)
      scene.add(l)
      gsap.timeline({ onUpdate: wake, onComplete: () => void (scene.remove(l), l.dispose(), wake()) }).to(l, { intensity: 260, duration: 0.3 }).to(l.position, { x: 14, duration: 0.9, ease: 'power1.inOut' }, 0).to(l, { intensity: 0, duration: 0.3 }, 0.6)
    },
    clean(on) {
      gsap.to(steel, { roughness: on ? 0.17 : 0.36, duration: reduced ? 0 : 0.8, onUpdate: wake, onComplete: wake })
    },
    light(k) {
      const o = { v: scene.environmentIntensity }
      gsap.to(o, {
        v: 0.05 + (AIR - 0.05) * k, duration: reduced ? 0 : 0.9, onUpdate: () => {
          scene.environmentIntensity = o.v
          const q = (o.v - 0.05) / (AIR - 0.05)
          sun.intensity = 0.1 + (SUN - 0.1) * q
          front.intensity = FRONT * q
          wake()
        },
      })
    },
    photo(c) {
      // the same light, another cake, one slice out so that the inside shows
      const b = bake(c)
      const g = b.wedge({ a0: 1.95, a1: 1.95 + FULL - 0.85, e: 0 })
      const e = scene.environmentIntensity
      const li = [sun.intensity, front.intensity]
      const vis = [pan.visible, bits.visible, props.visible, groove.visible]
      pan.visible = bits.visible = props.visible = groove.visible = false
      scene.environmentIntensity = AIR
      sun.intensity = SUN
      front.intensity = FRONT * 1.6
      const base = new THREE.Mesh(new THREE.CylinderGeometry(13.4, 13.4, 0.4, 64).translate(0, -0.2, 0), china)
      base.receiveShadow = true
      scene.add(g, base)
      const k = new THREE.PerspectiveCamera(24, 1.12, 10, 300)
      k.position.set(6, 34, 58)
      k.lookAt(0, b.f.H * 0.42, 0)
      const r = gl.getPixelRatio()
      gl.setPixelRatio(1)
      gl.setSize(336, 300, false)
      gl.render(scene, k)
      const url = cv.toDataURL('image/webp', 0.86)
      gl.setPixelRatio(r)
      gl.setSize(W, H, false)
      scene.remove(g, base)
      base.geometry.dispose()
      scrap(g)
      b.drop()
      ;[pan.visible, bits.visible, props.visible, groove.visible] = vis
      scene.environmentIntensity = e
      ;[sun.intensity, front.intensity] = li
      gl.render(scene, cam)
      wake()
      return url
    },
    drop() {
      alive = false
      cancelAnimationFrame(raf)
      io.disconnect()
      hit.removeEventListener('pointerdown', down)
      hit.removeEventListener('pointermove', move)
      hit.removeEventListener('pointerup', up)
      hit.removeEventListener('pointercancel', up)
      hit.removeEventListener('pointerleave', leave)
      bodies.forEach(lose)
      now?.drop()
      env.dispose()
      pm.dispose()
      gl.dispose()
      // a phone keeps only a few of these alive
      gl.forceContextLoss()
    },
  }
  scene.environmentIntensity = AIR
  return api
}

// ------------------------------------------------ without WebGL
/** The same table from straight above, on a plain canvas: taps cut and serve. */
export function flatStage(cv: HTMLCanvasElement, hit: HTMLElement, hands: Hands): Stage {
  const g = cv.getContext('2d')!
  let W = 1
  let H = 1
  let E = 0
  let c: Recipe | null = null
  let list: Piece[] = []
  let mode = 'rest'
  let picked: number | null = null
  let aim: number | null = null
  let left = 0
  let k = 1
  const seat = (s: number) => ({ x: W / 2 + (s - 1) * Math.min(W * 0.32, 230), y: E + (H - E) * 0.17, r: Math.min(W * 0.14, (H - E) * 0.13) })
  const dish = () => ({ x: W / 2, y: E + (H - E) * 0.62, r: Math.min(W * 0.34, (H - E) * 0.27) })
  const where = (p: Piece) => {
    const m = (p.a0 + p.a1) / 2
    const d = dish()
    if (p.at === 'dish') return { x: d.x + (wide(p) <= LIFT ? Math.cos(m) * 7 : 0), y: d.y + (wide(p) <= LIFT ? Math.sin(m) * 7 : 0), r: d.r, turn: 0 }
    const s = seat(p.at)
    return { x: s.x - s.r * 0.6, y: s.y, r: s.r * 1.25, turn: -m }
  }
  const draw = () => {
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0)
    g.clearRect(0, 0, W, H)
    g.fillStyle = '#b98a5c'
    g.fillRect(0, E, W, H - E)
    const d = dish()
    const disc = (x: number, y: number, r: number, col: string) => ((g.fillStyle = col), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill())
    disc(d.x, d.y, d.r * 1.26, '#c3c7c9')
    disc(d.x, d.y, d.r * 1.12, '#d9dcdd')
    ;[0, 1, 2].forEach((s) => (disc(seat(s).x, seat(s).y, seat(s).r * 1.1, '#f4f1ea'), disc(seat(s).x, seat(s).y, seat(s).r * 0.8, '#e6e1d6')))
    if (c) for (const p of list) {
      const w = where(p)
      const f = form(c.kind)
      const r0 = (bitten(f, p.e) / f.R) * w.r
      g.save()
      g.translate(w.x, w.y - (picked === p.id ? 8 : 0))
      g.rotate(w.turn)
      for (const [r, col] of [[w.r, tone(['#fff3e0', '#5a2c1d', '#f2aebb', '#d79d5b', '#fffaf1'][c.coat], -0.1)], [w.r * 0.93, ['#fff3e0', '#5a2c1d', '#f2aebb', '#d79d5b', '#fffaf1'][c.coat]]] as const) {
        g.fillStyle = col
        g.beginPath()
        g.arc(0, 0, r, p.a0, p.a1)
        g.arc(0, 0, r0, p.a1, p.a0, true)
        g.fill()
      }
      g.strokeStyle = SPONGE[c.sponge]
      g.lineWidth = 3
      if (wide(p) < FULL) g.stroke()
      else if (p.id > 0) (g.beginPath(), g.moveTo(0, 0), g.lineTo(Math.cos(p.a0) * w.r, Math.sin(p.a0) * w.r), g.stroke())
      for (let i = 0; i < 12; i++) {
        const a = p.a0 + ((((i + 0.5) / 12) * FULL - p.a0) % FULL + FULL) % FULL
        if (a < p.a1 && w.r * 0.8 > r0) disc(Math.cos(a) * w.r * 0.8, Math.sin(a) * w.r * 0.8, w.r * 0.08, ['#9e0d20', '#d3202c', '#37406f', '#ee7f0c', '#4a2215', '#f3b41f'][c.top])
      }
      g.restore()
    }
    for (let i = 0; i < left; i++) disc(d.x + Math.cos(i * 2.4) * Math.sqrt(i / 90) * d.r, d.y + Math.sin(i * 2.4) * Math.sqrt(i / 90) * d.r, 2.4, '#8a5a2c')
    if (aim !== null) {
      g.strokeStyle = '#7a1420'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(d.x, d.y)
      g.lineTo(d.x + Math.cos(aim) * d.r * 1.1, d.y + Math.sin(aim) * d.r * 1.1)
      g.stroke()
    }
    g.fillStyle = `rgb(20 14 12 / ${0.6 * (1 - k)})`
    g.fillRect(0, E, W, H - E)
  }
  const click = (e: PointerEvent) => {
    const b = cv.getBoundingClientRect()
    const x = e.clientX - b.left
    const y = e.clientY - b.top
    if (mode === 'wipe') return void api.sweep()
    if (mode !== 'serve') return
    const s = [0, 1, 2].find((i) => Math.hypot(x - seat(i).x, y - seat(i).y) < seat(i).r * 1.2)
    const sel = list.find((p) => p.id === picked)
    if (s !== undefined && sel) return (picked = null), hands.give(sel, s as Seat), draw()
    const at = s !== undefined ? list.find((p) => p.at === s) : null
    if (at && hands.may(at)) return (picked = at.id), draw()
    const d = dish()
    if (Math.hypot(x - d.x, y - d.y) > d.r * 1.15) return
    const a = (Math.atan2(y - d.y, x - d.x) + FULL) % FULL
    const p = list.find((q) => q.at === 'dish' && (((a - q.a0) % FULL) + FULL) % FULL < wide(q))
    if (!p) return
    if (wide(p) <= LIFT) picked = picked === p.id ? null : p.id
    else (left += 5), hands.cut(a)
    draw()
  }
  hit.addEventListener('pointerup', click)
  const api: Stage = {
    crumb: '#f0c97c',
    size(w, h, edge) {
      ;[W, H, E] = [w, h, edge]
      const r = Math.min(devicePixelRatio || 1, 2)
      cv.width = w * r
      cv.height = h * r
      draw()
      return { edge, seats: [0, 1, 2].map((i) => ({ x: seat(i).x, y: seat(i).y, u: seat(i).r / 7.5 })), dish: dish() }
    },
    cake: (n) => ((c = n), (api.crumb = SPONGE[n.sponge]), draw()),
    sync: (l) => ((list = l), draw()),
    mode: (m) => ((mode = m), (picked = null), draw()),
    carry: async () => ((picked = null), draw()),
    toss: async () => void (picked = null),
    tip: (id) => ((p) => (p && p.at !== 'dish' ? { x: seat(p.at).x, y: seat(p.at).y } : null))(list.find((q) => q.id === id)),
    hold: (id) => ((picked = id), draw()),
    aim: (a) => ((aim = a), draw()),
    slice: (a) => ((left += 5), hands.cut(((a % FULL) + FULL) % FULL)),
    crumbs: (n) => ((left = n), draw()),
    left: () => left,
    sweep: async () => ((left = 0), draw(), hands.swept(0)),
    shine: () => {},
    clean: () => {},
    light: (n) => ((k = n), draw()),
    photo: () => '',
    drop: () => hit.removeEventListener('pointerup', click),
  }
  return api
}
