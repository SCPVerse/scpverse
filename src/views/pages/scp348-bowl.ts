// SCP-348: the bowl, the soup and the spoon, in centimetres. The spoon stays under the finger, goes down into the soup
// and climbs over the rim on its own; the bowl, once empty, turns and tilts in the hand.
import * as THREE from 'three'
import { gsap } from 'gsap'
import { broth, inside, outside, puff, words } from './scp348-paint'
import { rnd } from '../tapes/kit'
import type { Soup } from './scp348-lines'

export interface Hands {
  /** A spoonful reached the visitor. */
  eat(): void
  /** The spoon touched the soup. */
  dip(): void
  /** The bowl moved in the hand. */
  move(): void
}
export interface Bowl {
  /** Middle of the bowl in the canvas, in pixels, and pixels per centimetre. */
  place(w: number, h: number, cx: number, cy: number, scale: number): void
  fill(s: Soup): Promise<void>
  /** 1 full, 0 finished. */
  left(k: number): void
  spoonful(): void
  mode(m: 'wait' | 'eat' | 'look'): void
  /** What is at the bottom: the bowl's own lines, or what the visitor wrote there, already drawn. */
  write(what: string[] | HTMLCanvasElement | null, worn: boolean): void
  /** Tilt (positive: the inside faces the visitor) and turn, in radians. */
  pose(tilt: number, turn: number, s?: number): void
  tilt: number
  turn: number
  /** How well the words can be read, 0..1. */
  lit(): number
  warm(k: number): void
  drop(): void
}

const RIM = 9
const FLOOR = 1.3
const inR = (y: number) => 9.6 * (Math.max(0, y - FLOOR) / 7.7) ** (1 / 2.3)
const inY = (r: number) => FLOOR + 7.7 * (Math.min(9.6, r) / 9.6) ** 2.3
const outR = (y: number) => 4 + 6 * (Math.max(0, y - 0.9) / 8.1) ** 0.62
const TOP = 7.5
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const ease = (k: number) => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k))

interface Look { c1: string; c2: string; herb: string; oil: number; cream?: boolean }
const LOOK: Record<Soup, Look> = {
  noodle: { c1: '#dfa540', c2: '#f0c878', herb: '#5f8f3c', oil: 26 },
  rice: { c1: '#e2bd66', c2: '#f0d694', herb: '#5f8f3c', oil: 20 },
  pumpkin: { c1: '#e2862a', c2: '#efa24a', herb: '#4f7a35', oil: 0, cream: true },
  star: { c1: '#d4602c', c2: '#e88a50', herb: '#4f7a35', oil: 14 },
  greens: { c1: '#c08c4c', c2: '#d6ab70', herb: '#5d9445', oil: 6 },
  bean: { c1: '#6f3524', c2: '#94513a', herb: '#6f9a48', oil: 10 },
}
type Bit = { m: THREE.Object3D; a: number; q: number; h: number; up: number }

/** Pieces of each soup: [how many, shape, colour, half height, how far out of the broth]. */
function pieces(s: Soup): Bit[] {
  const mat = (c: string, r = 0.55) => new THREE.MeshStandardMaterial({ color: c, roughness: r })
  const out: Bit[] = []
  let n = 0
  const add = (count: number, geo: THREE.BufferGeometry, m: THREE.Material, h: number, up: number, flat = true, far = 0.86) => {
    for (let i = 0; i < count; i++, n++) {
      const o = new THREE.Mesh(geo, m)
      o.castShadow = true
      o.rotation.set(flat ? (rnd(n) - 0.5) * 0.5 : rnd(n) * 6, rnd(n + 9) * 6.28, flat ? (rnd(n + 3) - 0.5) * 0.5 : rnd(n + 6) * 6)
      o.scale.setScalar(0.85 + rnd(n + 31) * 0.3)
      out.push({ m: o, a: n * 2.39996 + rnd(n + 5) * 0.7, q: Math.sqrt(rnd(n + 12)) * far, h, up })
    }
  }
  const lump = (r: number, sx: number, sy: number) => {
    const g = new THREE.SphereGeometry(r, 20, 14)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.16 * Math.sin(p.getX(i) * 5 + p.getY(i) * 4) * Math.cos(p.getZ(i) * 6)
      p.setXYZ(i, p.getX(i) * k * sx, p.getY(i) * k * sy, p.getZ(i) * k)
    }
    g.computeVertexNormals()
    return g
  }
  const ring = new THREE.TorusGeometry(0.34, 0.09, 6, 16).rotateX(Math.PI / 2)
  const coin = new THREE.CylinderGeometry(0.86, 0.86, 0.26, 24)
  const pea = new THREE.SphereGeometry(0.3, 12, 8)
  if (s === 'noodle') {
    const m = mat('#f4dfa4', 0.42)
    for (let i = 0; i < 9; i++) {
      const r = 1.6 + (i % 5) * 1.05
      const c = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, k) => {
        const a = (k / 15) * Math.PI * (1.2 + rnd(i) * 0.7) + i * 1.7
        const q = r + Math.sin(k * 1.3 + i) * 0.75
        return new THREE.Vector3(Math.cos(a) * q + (rnd(i + 2) - 0.5) * 1.6, Math.sin(k * 0.9 + i * 2) * 0.16 + (i % 3) * 0.1, Math.sin(a) * q)
      }))
      const o = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.19, 6), m)
      o.castShadow = true
      out.push({ m: o, a: 0, q: 0, h: 0.2, up: -0.12 })
    }
    add(6, coin, mat('#e4702a'), 0.14, 0.05)
    add(4, lump(0.95, 1.4, 0.6), mat('#ecd2a6', 0.75), 0.5, 0.05)
    add(9, ring, mat('#6aa64e'), 0.09, 0.05)
  } else if (s === 'rice') {
    add(56, new THREE.CapsuleGeometry(0.13, 0.42, 3, 8).rotateZ(Math.PI / 2), mat('#fbf4e0', 0.5), 0.13, 0.02, true, 0.92)
    add(9, new THREE.BoxGeometry(0.66, 0.6, 0.66), mat('#e4702a'), 0.3, 0.02)
    add(6, lump(0.9, 1.5, 0.55), mat('#ecd2a6', 0.75), 0.45, 0.05)
  } else if (s === 'pumpkin') {
    add(12, lump(0.42, 1.35, 0.4), mat('#6f8f45'), 0.16, 0.05, true, 0.7)
    add(5, new THREE.BoxGeometry(0.95, 0.85, 0.95), mat('#d99a4a', 0.9), 0.4, 0.18)
  } else if (s === 'star') {
    const sh = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      const r = i % 2 ? 0.24 : 0.52
      if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      else sh.moveTo(r, 0)
    }
    add(34, new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }).rotateX(Math.PI / 2), mat('#f7e2a8', 0.5), 0.1, 0.06, true, 0.9)
    add(9, pea, mat('#7bb04f'), 0.28, 0.02)
  } else if (s === 'greens') {
    add(8, new THREE.BoxGeometry(1.25, 1.1, 1.25), mat('#fbf6ea', 0.6), 0.5, 0.14)
    const leaf = new THREE.PlaneGeometry(2.1, 1.2, 8, 4).rotateX(-Math.PI / 2)
    const p = leaf.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 3) * 0.16 + Math.cos(p.getZ(i) * 4) * 0.1)
    leaf.computeVertexNormals()
    add(8, leaf, new THREE.MeshStandardMaterial({ color: '#3f7a45', roughness: 0.5, side: THREE.DoubleSide }), 0.2, 0.05)
    add(12, ring, mat('#7bb04f'), 0.09, 0.05)
  } else {
    add(22, new THREE.SphereGeometry(0.42, 12, 8).scale(1.45, 0.85, 1), mat('#4a1f18', 0.35), 0.34, 0.02)
    add(5, coin, mat('#b5533c'), 0.14, 0.06)
    add(8, new THREE.BoxGeometry(1.9, 0.07, 0.36, 6, 1, 1), mat('#6f9f4c'), 0.05, 0.05)
  }
  return out
}

/** A steel spoon: its bowl is at the origin and the handle runs along +x. */
function spoonGeo(): THREE.BufferGeometry {
  const N = 110
  const M = 14
  const pos: number[] = []
  const idx: number[] = []
  const at = (s: number) => {
    const l = s * 16 - 2.3
    const b = clamp((l + 2.3) / 4.6, 0, 1)
    const cup = l < 2.3 ? Math.sqrt(Math.max(0, 1 - (2 * b - 1) ** 2)) : 0
    const w = Math.max(1.62 * cup ** 0.9 * (1 - 0.12 * (2 * b - 1)), l > 1.7 ? 0.3 + 0.42 * ease((l - 4) / 9) : 0)
    const y = l < 1.6 ? 0 : 1.75 * ease((l - 1.6) / 7) - 0.75 * ease((l - 9) / 5)
    const end = l > 13 ? Math.sqrt(Math.max(0, 1 - ((l - 13) / 0.7) ** 2)) : 1
    return { l, w: w * end, y, d: 0.95 * cup, thick: 0.13 * end * Math.min(1, w * 3) }
  }
  for (const side of [0, 1]) {
    const o = pos.length / 3
    for (let i = 0; i <= N; i++) {
      // closer together at both ends, which are round
      const p = at((0.5 - 0.5 * Math.cos((i / N) * Math.PI)) * (15.99 / 16))
      for (let j = 0; j <= M; j++) {
        const v = (j / M) * 2 - 1
        pos.push(p.l, p.y - p.d * (1 - v * v) - side * p.thick * (1 - v ** 6) + (p.d ? 0 : 0.05 * v * v), v * p.w)
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const a = o + i * (M + 1) + j
      const b = a + M + 1
      if (side) idx.push(a, b, a + 1, b, b + 1, a + 1)
      else idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
/** The light of a kitchen with one window, for the glaze to reflect. */
function daylight(): THREE.Scene {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 24, 40), new THREE.MeshBasicMaterial({ color: '#8d8378', side: THREE.BackSide })))
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#eef4ff').multiplyScalar(9), side: THREE.DoubleSide })
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), m)
    p.position.set(-13 + i * 6.3, 3 + j * 6.2, -17)
    p.rotation.y = 0.25
    s.add(p)
  }
  const up = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2df').multiplyScalar(1.5) }))
  up.rotation.x = Math.PI / 2
  up.position.y = 11.8
  s.add(up)
  return s
}

export function makeBowl(cv: HTMLCanvasElement, reduced: boolean, hands: Hands): Bowl {
  const gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true })
  gl.toneMapping = THREE.NeutralToneMapping
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(gl)
  const day = daylight()
  const env = pm.fromScene(day, 0.015)
  scene.environment = env.texture
  scene.environmentIntensity = 0.62
  const cam = new THREE.PerspectiveCamera(24, 1, 5, 400)
  const ELEV = 0.74
  const sun = new THREE.DirectionalLight('#fff', 1.9)
  sun.position.set(-9, 34, -7)
  sun.target.position.set(0, 0, 2)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 90 })
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.06
  sun.shadow.radius = 5
  scene.add(sun, sun.target)
  // the visitor's side of the room, so that the front of the bowl can be read
  const near = new THREE.DirectionalLight('#fff1e2', 1.15)
  near.position.set(4, 9, 30)
  scene.add(near)
  const table = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: '#160d12', opacity: 0.4 }))
  table.rotation.x = -Math.PI / 2
  table.receiveShadow = true
  scene.add(table)

  // ---- the bowl
  const held = new THREE.Group() // height and tilt
  const spin = new THREE.Group() // turn
  held.add(spin)
  scene.add(held)
  const tex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const glaze = (map: THREE.Texture) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide })
  const O: THREE.Vector2[] = [new THREE.Vector2(3.6, 0), new THREE.Vector2(3.9, 0.08), new THREE.Vector2(3.86, 0.5), new THREE.Vector2(4, 0.9)]
  for (let i = 1; i <= 30; i++) O.push(new THREE.Vector2(outR(0.9 + (8.1 * i) / 30), 0.9 + (8.1 * i) / 30))
  const len = [0]
  O.forEach((p, i) => i && len.push(len[i - 1] + p.distanceTo(O[i - 1])))
  const outG = new THREE.LatheGeometry(O, 96, -Math.PI)
  const ou = outG.attributes.uv
  for (let i = 0; i <= 96; i++) for (let j = 0; j < O.length; j++) ou.setY(i * O.length + j, len[j] / len[len.length - 1])
  const planar = (g: THREE.BufferGeometry, r: number) => {
    const p = g.attributes.position
    const u = g.attributes.uv
    for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / (2 * r), 0.5 - p.getZ(i) / (2 * r))
    return g
  }
  const dish = (r: number, lift: number) => planar(new THREE.LatheGeometry(Array.from({ length: 29 }, (_, i) => new THREE.Vector2(Math.max(0.0001, (r * i) / 28), inY((r * i) / 28) + lift)), 96), r)
  const white = new THREE.MeshPhysicalMaterial({ color: '#fcfcfa', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide })
  const skin = [new THREE.Mesh(outG, glaze(tex(outside()))), new THREE.Mesh(dish(9.6, 0), glaze(tex(inside()))),
    new THREE.Mesh(new THREE.TorusGeometry(9.8, 0.25, 12, 96).rotateX(Math.PI / 2).translate(0, RIM, 0), white),
    new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(3.6, 0), new THREE.Vector2(3.4, 0.5), new THREE.Vector2(0.001, 0.55)], 64), white)]
  skin.forEach((m) => ((m.castShadow = m.receiveShadow = true), spin.add(m)))
  skin[1].castShadow = skin[2].castShadow = skin[2].receiveShadow = false
  const ink = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, roughness: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide })
  const print = new THREE.Mesh(dish(6.9, 0.02), ink)
  print.visible = false
  print.receiveShadow = true
  print.renderOrder = 1
  spin.add(print)

  // ---- the soup
  const pot = new THREE.Group()
  held.add(pot)
  const liquid = new THREE.MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true })
  const soup = new THREE.Mesh(planar(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), 1), liquid)
  soup.receiveShadow = true
  soup.renderOrder = 2
  soup.visible = false
  pot.add(soup)
  let bits: Bit[] = []
  let level = FLOOR
  let part = 0
  const sit = () => {
    const r = inR(level) + 0.02
    soup.visible = part > 0.002
    soup.position.y = level
    soup.scale.set(r, 1, r)
    liquid.opacity = 0.62 + 0.36 * ease((level - FLOOR) / 2.2)
    const n = Math.ceil(bits.length * part)
    bits.forEach((b, i) => {
      b.m.visible = i < n && soup.visible
      const q = b.q * Math.max(0, r - b.h)
      if (!b.q) {
        // a noodle is as wide as the soup
        const k = clamp(r / 8.6, 0.12, 1)
        b.m.scale.set(k, 1, k)
        b.m.position.y = Math.max(level + b.up, inY(5.4 * k) + 0.12)
      } else b.m.position.set(Math.cos(b.a) * q, Math.max(level - b.h + 0.09 + b.up, inY(q + b.h * 0.6) + b.h * 0.85), Math.sin(b.a) * q)
    })
  }
  const setPart = (k: number) => {
    part = k
    level = k <= 0 ? FLOOR : FLOOR + 0.42 + (TOP - FLOOR - 0.42) * k ** 0.85
    sit()
  }

  // ---- steam
  const mist = tex(puff())
  const steam = Array.from({ length: 6 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mist, transparent: true, opacity: 0, depthWrite: false }))
    s.renderOrder = 6
    s.userData.o = i / 6
    scene.add(s)
    return s
  })

  // ---- the spoon
  const spoon = new THREE.Group()
  spoon.rotation.order = 'YZX'
  const metal = new THREE.Mesh(spoonGeo(), new THREE.MeshStandardMaterial({ color: '#d5d9dc', metalness: 1, roughness: 0.2, side: THREE.DoubleSide, envMapIntensity: 1.5 }))
  metal.castShadow = true
  spoon.add(metal)
  const sipM = new THREE.MeshPhysicalMaterial({ roughness: 0.15, clearcoat: 1 })
  const sip = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2).scale(1.95, 1, 1.3), sipM)
  sip.position.y = -0.2
  sip.visible = false
  spoon.add(sip)
  scene.add(spoon)
  let load: THREE.Object3D | null = null
  const REST = new THREE.Vector3(-7, 1.15, 13.4) // pushed aside when the bowl is lifted
  const tip = REST.clone()
  let laid = 1 // 1: on the table
  const lay = () => {
    spoon.position.copy(tip)
    const r = Math.hypot(tip.x, tip.z)
    // over the bowl the handle leans to the right and clears the rim
    const over = ease((12.5 - r) / 4)
    const dir = 0.12 + 0.72 * over
    let up = 0.06
    if (r < 10 && tip.y < 12) {
      const c = Math.cos(dir)
      const s = Math.sin(dir)
      const b = tip.x * c + tip.z * s
      const d = -b + Math.sqrt(Math.max(0, b * b + 10.1 ** 2 - r * r))
      up = Math.max(up, Math.atan2(RIM + 0.55 - tip.y, Math.max(2, d)) - 0.1)
    }
    const lean = laid * -0.07 + (1 - laid) * up
    spoon.rotation.set(0, -dir * (1 - laid) - laid * 0.1, lean)
  }
  const fillSpoon = (on: boolean) => {
    sip.visible = on
    if (load) spoon.remove(load), (load = null)
    if (!on || !bits.length) return
    const n = Math.ceil(bits.length * part)
    const from = bits.slice(0, n).filter((b) => b.q)
    if (from.length) {
      const b = from[Math.floor(Math.random() * from.length)]
      load = b.m.clone()
      load.visible = true
      load.position.set(0.2, -0.12, 0.1)
      spoon.add(load)
    }
  }

  // ---- hands
  let mode: 'wait' | 'eat' | 'look' = 'wait'
  let W = 1
  let H = 1
  let scale = 20
  const ray = new THREE.Raycaster()
  const v = new THREE.Vector3()
  const toRay = (px: number, py: number) => ray.setFromCamera(new THREE.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), cam)
  const toPx = (p: THREE.Vector3) => (v.copy(p).project(cam), { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H })
  /** How high the spoon has to be at this distance from the middle. */
  const deep = () => Math.max(FLOOR + 1.05, level - 0.35)
  const hAt = (x: number, z: number) => {
    const r = Math.hypot(x, z)
    const r0 = Math.max(0.6, inR(deep() - 0.7) - 2.1)
    const lo = deep()
    if (r <= r0) return lo
    const climb = lo + (11.6 - lo) * ease((r - r0) / Math.max(1.6, 8.2 - r0))
    return r < 10.4 ? Math.max(climb, r > 8 ? 11.2 : 0) : 11.6 - 4 * ease((r - 10.4) / 7)
  }
  let full = false
  let inSoup = 0
  let wasIn = false
  const travel = (x: number, y: number, z: number) => {
    const d = Math.hypot(x - tip.x, z - tip.z)
    tip.set(x, y, z)
    const wet = Math.hypot(x, z) < inR(level) && y < deep() + 0.6
    if (wet && !wasIn) (inSoup = 0), hands.dip()
    wasIn = wet
    if (wet && !full && part > 0) {
      inSoup += d
      if (inSoup > Math.min(2.2, inR(level) * 0.4)) (full = true), fillSpoon(true)
    }
    if (full && z > 12) swallow()
    lay()
  }
  const swallow = () => {
    full = false
    fillSpoon(false)
    hands.eat()
  }
  let busy: gsap.core.Timeline | null = null
  const home = (s = 0.5) => {
    wasIn = false
    if (full) (full = false), fillSpoon(false) // it goes back into the soup
    if (reduced) return tip.copy(REST), (laid = 1), lay(), draw()
    busy?.kill()
    const z0 = tip.z
    const inBowl = Math.hypot(tip.x, tip.z) < 11
    const o = { x: tip.x, y: tip.y, z: tip.z, l: laid }
    busy = gsap.timeline({ onUpdate: () => (tip.set(o.x, o.y, o.z), (laid = o.l), lay()) })
    if (inBowl) busy.to(o, { y: 12, duration: 0.25, ease: 'power2.out' }).to(o, { x: REST.x * 0.6, z: 12.5, duration: 0.35, ease: 'power1.inOut' })
    busy.to(o, { x: REST.x, z: REST.z, duration: s * (z0 > 20 ? 1.2 : 1), ease: 'power2.inOut' }).to(o, { y: REST.y, l: 1, duration: s, ease: 'power2.inOut' }, '<')
  }
  const spoonful = () => {
    if (mode !== 'eat' || busy?.isActive() || grab) return
    if (reduced) return hands.dip(), swallow(), draw()
    const lo = deep()
    const o = { x: tip.x, y: tip.y, z: tip.z, l: laid }
    const go = Math.min(1.6, inR(level) * 0.35)
    busy = gsap.timeline({ onUpdate: () => ((laid = o.l), travel(o.x, o.y, o.z)), onComplete: () => home(0.45) })
      .to(o, { y: 12, l: 0, duration: 0.26, ease: 'power2.out' }).to(o, { x: -go, z: -go * 0.6, duration: 0.42, ease: 'power2.inOut' }, 0.08)
      .to(o, { y: lo, duration: 0.24, ease: 'power2.in' }).to(o, { x: go, z: go * 0.5, duration: 0.36, ease: 'power1.inOut' }).to(o, { x: -go * 0.6, z: go * 0.3, duration: 0.26, ease: 'power1.inOut' })
      .to(o, { y: 12.2, duration: 0.34, ease: 'power2.out' }).to(o, { x: -1, z: 18, duration: 0.5, ease: 'power2.inOut' }).to(o, { y: 9, duration: 0.3 }, '<0.25')
  }
  let grab: { id: number; ox: number; oy: number; sx: number; sy: number; px: number; py: number; moved: boolean; t: number; a: number; b: number } | null = null
  const local = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  const over = (px: number, py: number) => {
    const c = toPx(held.position.clone().setY(held.position.y + 5))
    return Math.hypot(px - c.x, (py - c.y) * 1.15) < 11.5 * scale
  }
  const onSpoon = (px: number, py: number) => {
    for (let i = 0; i <= 12; i += 3) {
      const q = toPx(spoon.localToWorld(new THREE.Vector3(i, 0.5, 0)))
      if (Math.hypot(px - q.x, py - q.y) < Math.max(30, 2.2 * scale)) return true
    }
    return false
  }
  const down = (e: PointerEvent) => {
    if (grab || mode === 'wait') return
    const [px, py] = local(e)
    if (mode === 'eat') {
      const s = onSpoon(px, py)
      if (!s && !over(px, py)) return
      if (busy?.isActive()) return
      const q = toPx(tip)
      grab = { id: e.pointerId, ox: s ? q.x - px : 0, oy: s ? q.y - py : 0, sx: px, sy: py, px, py, moved: false, t: performance.now(), a: 0, b: 0 }
    } else {
      if (!over(px, py)) return
      gsap.killTweensOf(at)
      grab = { id: e.pointerId, ox: 0, oy: 0, sx: px, sy: py, px, py, moved: false, t: performance.now(), a: at.tilt, b: at.turn }
    }
    cv.setPointerCapture(e.pointerId)
    cv.classList.add('is-held')
    e.preventDefault()
  }
  const from = new THREE.Vector3()
  /** Keeps the spoon under the finger. It takes a blink to get there, and then it does not let go. */
  const follow = () => {
    if (!grab?.moved || mode !== 'eat') return
    const c = reduced ? 1 : ease((performance.now() - grab.t) / 170)
    const t = under(grab.px + grab.ox, grab.py + grab.oy)
    laid = Math.min(laid, 1 - c)
    const gx = from.x + (t.x - from.x) * c
    const gz = from.z + (t.z - from.z) * c
    const gy = c < 1 && Math.hypot(gx, gz) > 11 ? from.y + (t.y - from.y) * c : c < 1 ? hAt(gx, gz) : t.y
    // a quick hand still goes through the soup, not over it
    const x0 = tip.x
    const z0 = tip.z
    const n = Math.max(1, Math.ceil(Math.hypot(gx - x0, gz - z0) / 0.9))
    for (let i = 1; i < n && mode === 'eat'; i++) {
      const x = x0 + ((gx - x0) * i) / n
      const z = z0 + ((gz - z0) * i) / n
      travel(x, hAt(x, z), z)
    }
    if (mode === 'eat') travel(gx, gy, gz)
  }
  /** The point under the finger, at the height the spoon has there. */
  const under = (px: number, py: number) => {
    toRay(px, py)
    let y = tip.y
    for (let i = 0; i < 8; i++) {
      const k = (y - ray.ray.origin.y) / ray.ray.direction.y
      v.copy(ray.ray.direction).multiplyScalar(k).add(ray.ray.origin)
      y += (hAt(v.x, v.z) - y) * 0.7
    }
    return { x: clamp(v.x, -24, 24), y, z: clamp(v.z, -9, 24) }
  }
  const move = (e: PointerEvent) => {
    const [px, py] = local(e)
    if (!grab) {
      if (e.pointerType === 'mouse') cv.style.cursor = mode === 'wait' ? '' : (mode === 'eat' && onSpoon(px, py)) || over(px, py) ? 'grab' : ''
      return
    }
    if (grab.id !== e.pointerId) return
    if (!grab.moved && Math.hypot(px - grab.sx, py - grab.sy) < 6) return
    grab.moved = true
    if (mode === 'eat') {
      if (grab.px === grab.sx && grab.py === grab.sy) (grab.t = performance.now()), from.copy(tip)
      grab.px = px
      grab.py = py
      follow()
    } else {
      at.tilt = clamp(grab.a + (py - grab.sy) / (10 * scale), -1.1, 0.95)
      at.turn = grab.b + (px - grab.sx) / (10 * scale)
      settle()
      hands.move()
    }
    if (reduced) draw()
  }
  const up = (e: PointerEvent) => {
    if (!grab || grab.id !== e.pointerId) return
    const g = grab
    grab = null
    cv.classList.remove('is-held')
    if (mode === 'eat' && !g.moved && e.type === 'pointerup') spoonful()
    else if (mode === 'eat') {
      // let go on this side of the rim, it is eaten; over the bowl, it goes back in
      if (full && tip.z > 9 && Math.hypot(tip.x, tip.z) > 10.4) swallow()
      home()
    }
  }
  cv.addEventListener('pointerdown', down)
  cv.addEventListener('pointermove', move)
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)

  // ---- in the hand
  const at = { tilt: 0, turn: -0.3, lift: 0 }
  const settle = () => {
    held.rotation.x = at.tilt
    spin.rotation.y = at.turn
    pot.rotation.y = at.turn
    // no part of it goes through the table
    held.position.y = at.lift + Math.max(0, Math.abs(Math.sin(at.tilt)) * 10.2 - (1 - Math.cos(at.tilt)) * 3)
    held.position.z = Math.sin(at.tilt) * -4
  }
  let worn = false
  let shown = 0
  const lit = () => (worn ? 0.2 + 0.8 * ease((at.tilt - 0.12) / 0.4) : 1)

  // ---- the picture
  let warmth = 0
  const cold = new THREE.Color('#dbe6f2')
  const warm = new THREE.Color('#ffd9a6')
  const draw = () => {
    ink.opacity = shown * lit() * (worn ? 0.9 : 1)
    gl.render(scene, cam)
  }
  let raf = 0
  let t0 = performance.now()
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - t0) / 1000)
    t0 = now
    if (document.hidden || scrollY > innerHeight) return
    const heat = part > 0 ? 0.25 + 0.75 * part : 0
    steam.forEach((s, i) => {
      s.userData.o = (s.userData.o + dt * 0.13) % 1
      const o = s.userData.o as number
      s.position.set(Math.sin(i * 2.4) * 4 + Math.sin(now / 1700 + i) * (0.4 + o * 1.6), level + 1 + o * 12, Math.cos(i * 2.4) * 3 - 1)
      s.scale.setScalar(5 + o * 9)
      s.material.opacity = Math.sin(o * Math.PI) * 0.34 * heat
    })
    follow()
    if (part > 0) bits.forEach((b, i) => b.q && b.h < 0.6 && (b.m.position.y += Math.sin(now / 900 + i * 1.7) * 0.012))
    draw()
  }
  setPart(0)
  settle()
  lay()
  if (!reduced) raf = requestAnimationFrame(frame)

  return {
    place(w, h, cx, cy, sc) {
      W = w
      H = h
      scale = sc
      gl.setPixelRatio(Math.min(devicePixelRatio, 1.75))
      gl.setSize(w, h, false)
      const d = h / 2 / (Math.tan((cam.fov * Math.PI) / 360) * sc)
      cam.aspect = w / h
      cam.far = d + 120
      cam.near = Math.max(1, d - 60)
      cam.position.set(0, 4.5 + Math.sin(ELEV) * d, Math.cos(ELEV) * d)
      cam.lookAt(0, 4.5, 0)
      cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h)
      cam.updateMatrixWorld()
      draw()
    },
    async fill(s) {
      const k = LOOK[s]
      if (REST.z !== 13.4) (REST.z = 13.4), home(0.9)
      bits.forEach((b) => (pot.remove(b.m), (b.m as THREE.Mesh).geometry.dispose()))
      bits = pieces(s)
      bits.forEach((b) => pot.add(b.m))
      liquid.map?.dispose()
      liquid.map = tex(broth(k.c1, k.c2, k.herb, k.oil, k.cream))
      liquid.needsUpdate = true
      sipM.color.set(k.c1)
      const old = shown
      if (reduced) {
        shown = 0
        print.visible = false
        setPart(1)
        return draw()
      }
      await new Promise<void>((ok) => {
        const o = { k: 0.001 }
        gsap.to(o, { k: 1, duration: 4.2, ease: 'sine.inOut', onUpdate: () => ((shown = old * Math.max(0, 1 - o.k * 9)), setPart(o.k)), onComplete: () => ((print.visible = false), ok()) })
      })
    },
    left(k) {
      if (reduced) return setPart(k), draw()
      const o = { k: part }
      gsap.to(o, { k, duration: 0.7, ease: 'power1.out', onUpdate: () => setPart(o.k) })
    },
    spoonful,
    mode(m) {
      // the question takes the spoon out of the hand: it goes back to the table, it does not hang in the air
      const held = !!grab && mode === 'eat'
      grab = null
      cv.classList.remove('is-held')
      cv.style.cursor = ''
      mode = m
      if (m === 'look') (REST.z = 27), home(1)
      else if (held) home()
      const lift = m === 'look' ? 4 : 0
      if (reduced) (at.lift = lift), settle(), draw()
      else gsap.to(at, { lift, duration: 1.1, ease: 'power2.inOut', onUpdate: settle })
    },
    write(what, w) {
      worn = w
      shown = 0
      print.visible = !!what
      if (!what) return draw()
      const lines = Array.isArray(what)
      ink.map?.dispose()
      ink.map = tex(lines ? words(what, w) : what)
      ink.needsUpdate = true
      if (reduced || !lines) return (shown = 1), draw()
      const o = { k: 0 }
      gsap.to(o, { k: 1, duration: 3.2, ease: 'sine.inOut', onUpdate: () => (shown = o.k) })
    },
    pose(tilt, turn, s = 1.2) {
      if (reduced) return Object.assign(at, { tilt, turn }), settle(), hands.move(), draw()
      // the short way round
      const d = Math.atan2(Math.sin(turn - at.turn), Math.cos(turn - at.turn))
      gsap.to(at, { tilt, turn: at.turn + d, duration: s, ease: 'power2.inOut', onUpdate: () => (settle(), hands.move()) })
    },
    get tilt() { return at.tilt },
    get turn() { return Math.atan2(Math.sin(at.turn), Math.cos(at.turn)) },
    lit,
    warm(k) {
      warmth = k
      const set = (q: number) => {
        sun.color.copy(cold).lerp(warm, q)
        sun.intensity = 1.5 + q * 0.7
        scene.environmentIntensity = 0.54 + q * 0.1
      }
      if (reduced) return set(warmth), draw()
      const o = { q: (sun.intensity - 1.5) / 0.7 }
      gsap.to(o, { q: k, duration: 1.6, onUpdate: () => set(o.q) })
    },
    drop() {
      cancelAnimationFrame(raf)
      busy?.kill()
      gsap.killTweensOf(at)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        for (const q of [m.material].flat()) if (q) (q as THREE.MeshStandardMaterial).map?.dispose(), q.dispose()
      })
      day.traverse((o) => ((o as THREE.Mesh).geometry?.dispose(), ((o as THREE.Mesh).material as THREE.Material | undefined)?.dispose()))
      env.dispose()
      pm.dispose()
      gl.dispose()
    },
  }
}

/** No 3D on this machine: the same bowl from above, drawn flat. A tap is a spoonful, two buttons turn it. */
export function flatBowl(host: HTMLElement, reduced: boolean, hands: Hands): Bowl {
  const at = { tilt: 0, turn: -0.42 }
  let m = 'wait'
  let note: string[] | null = null
  let worn = false
  let c = '#d99a34'
  let part = 0
  const top = inside().toDataURL()
  const side = outside().toDataURL()
  host.innerHTML = `<svg viewBox="-110 -110 220 220" aria-hidden="true"><ellipse cx="8" cy="12" rx="102" ry="102" opacity=".3"/><circle r="100" fill="#fcfcfa"/><image href="${top}" x="-96" y="-96" width="192" height="192" clip-path="circle(96px at 96px 96px)"/><image class="f-w" x="-69" y="-69" width="138" height="138" visibility="hidden"/><g class="f-t" fill="#3a74ad" text-anchor="middle" font-size="17" font-weight="500"></g><circle class="f-s" r="0"/><g class="f-o" visibility="hidden"><rect x="-110" y="-60" width="220" height="120" rx="14" fill="#fcfcfa"/><svg x="-104" y="-52" width="208" height="104" viewBox="880 0 800 512" preserveAspectRatio="xMidYMid slice"><image href="${side}" width="2560" height="512"/></svg></g></svg>`
  const q = (s: string) => host.querySelector<SVGElement>(s)!
  const lit = () => (worn ? (at.tilt > 0.4 ? 1 : 0.2) : 1)
  const draw = () => {
    q('.f-s').setAttribute('r', String(part > 0 ? 24 + 66 * part : 0))
    q('.f-s').setAttribute('fill', c)
    q('.f-t').innerHTML = (note ?? []).map((l, i) => `<text y="${(i - ((note?.length ?? 1) - 1) / 2) * 21 + 6}">${l}</text>`).join('')
    q('.f-t').setAttribute('opacity', String(lit()))
    q('.f-o').setAttribute('visibility', at.tilt < -0.5 ? 'visible' : 'hidden')
  }
  const spoonful = () => m === 'eat' && (hands.dip(), hands.eat())
  host.addEventListener('click', spoonful)
  draw()
  return {
    place: (_w, _h, cx, cy, s) => (host.style.cssText = `left:${cx - 11 * s}px;top:${cy - (m === 'look' ? 16 : 11) * s}px;width:${22 * s}px`),
    async fill(s) {
      c = LOOK[s].c1
      note = null
      q('.f-w').setAttribute('visibility', 'hidden')
      part = 1
      draw()
      await new Promise((ok) => setTimeout(ok, reduced ? 0 : 900))
    },
    left: (k) => ((part = k), draw()),
    spoonful,
    mode: (x) => void (m = x),
    write(what, w) {
      const lines = Array.isArray(what)
      note = lines ? what : null
      worn = w
      if (what && !lines) q('.f-w').setAttribute('href', what.toDataURL())
      q('.f-w').setAttribute('visibility', what && !lines ? 'visible' : 'hidden')
      draw()
    },
    pose: (tilt, turn) => (Object.assign(at, { tilt, turn }), draw(), hands.move()),
    get tilt() { return at.tilt },
    get turn() { return at.turn },
    lit,
    warm() {},
    drop: () => host.replaceChildren(),
  }
}
