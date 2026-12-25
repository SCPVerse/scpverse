// The archive at night, as a room you look into: a counter, a chest of six drawers, a sink with a covered mirror, a clock
// that stopped, a dark corner. Nothing here knows the story: pvarquivo.ts says what the room is like and where to look.
import * as THREE from 'three'
import { gsap } from 'gsap'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import type { Lang } from '../../i18n'
import { arm, back, blot, boots, cassette, cover, dice, floor, glassDoor, guide, label, memo, napkin, oak, paint, photo, play, punch, receipt, shade, street, wall } from './pvarquivo-paint'

export type Id = '3008' | '096' | '093' | '5000' | '049'
export const IDS: Id[] = ['3008', '096', '093', '5000', '049']
/** Folders that are not out of their drawers: they leave an object in the room, and the last drawer does not wait for them. */
export type Extra = '1193' | '701'
export const EXTRA: Extra[] = ['1193', '701']
type V3 = [number, number, number]
export type View = 'room' | 'phone' | 'cab' | 'low' | 'desk' | 'photo' | 'mirror' | 'punch' | 'med' | 'memo' | 'window' | 'coat' | 'coffee' | 'door' | 'glass' | 'roll' | 'book'
/** How the room is right now. */
export interface World {
  placed: Id[]
  /** Folders that are not lying about: in the hand or in a drawer. */
  gone: Id[]
  lamp: boolean
  photo: boolean
  mirror: boolean
  punch: boolean
  med: boolean
  /** How far the last drawer comes out, in metres. */
  low: number
  /** Minutes after 23:00. */
  clock: number
  dawn: number
  /** Somebody filled the second mug; it moved; it came to you. */
  mug: 0 | 1 | 2 | 3
  tape: boolean
  form: boolean
  /** How much of the name is left on the cards. */
  ink: number
  chair: number
  /** The drawing of the 1193 and the booklet of the 701: not here yet, closed, or as the visitor left them. */
  roll: '' | 'shut' | 'whole' | 'torn'
  book: '' | 'shut' | 'open'
  him: boolean
  off: boolean
}
interface Shot { c: V3; w: number; h: number; yaw?: number; pitch?: number }
const SHOT: Record<View, Shot> = {
  room: { c: [0, 1.36, 1.3], w: 5.9, h: 2.95, pitch: 0.06 },
  phone: { c: [-1.72, 1.08, 1.6], w: 1.5, h: 0.85, pitch: 0.42, yaw: 0.12 },
  cab: { c: [0, 0.86, 0.75], w: 1.95, h: 1.72, pitch: 0.3 },
  low: { c: [0.42, 0.36, 0.95], w: 1.05, h: 0.74, pitch: 0.95 },
  desk: { c: [2.12, 0.95, 1.5], w: 1.75, h: 1.05, pitch: 0.3, yaw: -0.1 },
  photo: { c: [1.25, 1.52, 0.1], w: 0.62, h: 0.66, pitch: 0.04 },
  mirror: { c: [1.95, 1.44, 0.1], w: 0.95, h: 0.92, pitch: 0.42, yaw: -0.16 },
  punch: { c: [-1.36, 1.5, 0.1], w: 0.95, h: 0.8, pitch: 0.08 },
  med: { c: [2.6, 1.42, 0.12], w: 0.85, h: 0.95, pitch: 0.1, yaw: -0.18 },
  memo: { c: [-0.42, 1.72, 0.05], w: 0.5, h: 0.5, pitch: 0.02 },
  window: { c: [0, 2.24, 0], w: 1.9, h: 0.8, pitch: -0.12 },
  coat: { c: [-1.98, 1.42, 0.1], w: 0.8, h: 0.95, pitch: 0.03 },
  coffee: { c: [-2.5, 1.08, 1.6], w: 0.85, h: 0.6, pitch: 0.4, yaw: 0.2 },
  door: { c: [-2.55, 1.2, 0.05], w: 1.3, h: 2.1, yaw: 0.1 },
  roll: { c: [1.17, 0.62, 0.05], w: 0.8, h: 0.95, pitch: 0.12 },
  book: { c: [0.19, 1.57, 0.1], w: 0.62, h: 0.5, pitch: 0.1, yaw: 0.3 },
  glass: { c: [1.95, 1.3, 0.3], w: 0.74, h: 0.95, pitch: 0.38 },
}
/** What can be touched: middle and size. */
const SPOT: Record<string, [V3, V3]> = {
  phone: [[-1.62, 1.06, 1.68], [0.34, 0.2, 0.3]], bell: [[-1.17, 1.0, 1.76], [0.12, 0.1, 0.12]], blot: [[-2.02, 0.97, 1.74], [0.3, 0.02, 0.2]], coffee: [[-2.62, 1.08, 1.6], [0.5, 0.26, 0.24]],
  cab: [[0, 0.76, 0.6], [1.74, 1.4, 0.3]], low: [[0.41, 0.3, 0.75], [0.8, 0.38, 0.2]], memo: [[-0.42, 1.72, 0.03], [0.3, 0.38, 0.02]], wclock: [[0.5, 1.74, 0.05], [0.32, 0.32, 0.04]],
  window: [[0, 2.27, 0], [1.6, 0.5, 0.05]], coat: [[-1.98, 1.4, 0.12], [0.42, 0.7, 0.12]], door: [[-2.55, 1.05, 0.05], [0.82, 2.05, 0.06]],
  punch: [[-1.5, 1.52, 0.1], [0.28, 0.34, 0.16]], cards: [[-1.14, 1.5, 0.05], [0.22, 0.36, 0.05]], photo: [[1.25, 1.62, 0.05], [0.36, 0.3, 0.04]], mirror: [[1.95, 1.52, 0.05], [0.5, 0.64, 0.04]], filter: [[1.55, 1.08, 0.25], [0.2, 0.42, 0.2]],
  med: [[2.6, 1.58, 0.1], [0.44, 0.52, 0.16]], desk: [[2.15, 0.86, 1.6], [1.4, 0.26, 0.6]], lamp: [[2.62, 0.98, 1.56], [0.32, 0.46, 0.3]], ladder: [[-0.99, 1.0, 0.45], [0.16, 1.9, 0.3]], tape: [[0.3, 0.42, 0.93], [0.16, 0.05, 0.12]], form: [[0.38, 0.5, 0.9], [0.4, 0.05, 0.3]],
  x1193: [[1.17, 0.62, 0.05], [0.36, 0.78, 0.06]], x701: [[0.185, 1.56, 0.1], [0.26, 0.2, 0.05]],
  sheetgoal: [[1.95, 1.2, 0.52], [0.26, 0.15, 0.02]],
  f3008: [[1.83, 0.94, 1.55], [0.28, 0.34, 0.12]], f096: [[1.25, 1.24, 0.12], [0.28, 0.32, 0.1]], f093: [[2.12, 1.04, 0.24], [0.26, 0.32, 0.1]], f5000: [[-1.5, 1.86, 0.12], [0.26, 0.3, 0.1]], f049: [[2.6, 1.14, 0.1], [0.28, 0.33, 0.08]],
}
const FOLD: Record<Id, { p: V3; r: V3 }> = {
  '3008': { p: [1.83, 0.935, 1.55], r: [-0.22, 0.1, 0.03] }, '096': { p: [1.25, 1.245, 0.1], r: [-0.1, 0, 0] }, '093': { p: [2.12, 1.045, 0.24], r: [-0.3, -0.12, 0.05] }, '5000': { p: [-1.5, 1.86, 0.1], r: [-0.12, 0.08, -0.04] }, '049': { p: [2.6, 1.13, 0.08], r: [-0.05, 0, 0.02] },
}
/** Column, row and plate of each drawer. */
const DRAWER: { id: Id | ''; x: number; row: number; plate: string }[] = [
  { id: '049', x: -0.41, row: 0, plate: '001 – 090' }, { id: '093', x: -0.41, row: 1, plate: '091 – 095' }, { id: '096', x: -0.41, row: 2, plate: '096 – 2999' },
  { id: '3008', x: 0.41, row: 0, plate: '3000 – 4999' }, { id: '5000', x: 0.41, row: 1, plate: '5000 –' }, { id: '', x: 0.41, row: 2, plate: '' },
]
const AJAR = [0.15, 0.23, 0.31]
const rowY = (r: number) => 1.18 - r * 0.44

// ------------------------------------------------------------------ building things out of few pieces
type O = { r?: number; rx?: number; ry?: number; rz?: number; up?: boolean; gloss?: boolean; seg?: number }
const tint = (g: THREE.BufferGeometry, c: string) => {
  const k = new THREE.Color(c)
  const n = g.attributes.position.count
  const a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  return g
}
class Kit {
  private list: Record<'solid' | 'wood' | 'gloss', THREE.BufferGeometry[]> = { solid: [], wood: [], gloss: [] }
  add(kind: 'solid' | 'wood' | 'gloss', c: string, g: THREE.BufferGeometry, x: number, y: number, z: number, o: O = {}) {
  let q = g.index ? g.toNonIndexed() : g
    if (o.up) {
      const uv = q.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i) * 0.5)
    }
    q = tint(q, c)
    q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), new THREE.Vector3(1, 1, 1)))
    this.list[kind].push(q)
    return this
  }
  box(c: string, w: number, h: number, d: number, x: number, y: number, z: number, o: O = {}) {
    return this.add(o.gloss ? 'gloss' : 'solid', c, new RoundedBoxGeometry(w, h, d, 2, Math.min(o.r ?? 0.006, w / 2.01, h / 2.01, d / 2.01)), x, y, z, o)
  }
  oak(w: number, h: number, d: number, x: number, y: number, z: number, o: O & { c?: string } = {}) {
    // the grain brings the colour: a stain on top of it only makes it darker or lighter, never more orange
    const k = new THREE.Color(o.c ?? '#ffffff')
    const l = k.r * 0.3 + k.g * 0.55 + k.b * 0.15
    k.lerp(new THREE.Color(l, l, l), 0.55)
    return this.add('wood', `#${k.getHexString()}`, new RoundedBoxGeometry(w, h, d, 2, Math.min(o.r ?? 0.007, w / 2.01, h / 2.01, d / 2.01)), x, y, z, o)
  }
  cyl(c: string, a: number, b: number, h: number, x: number, y: number, z: number, o: O = {}) {
    return this.add(o.gloss ? 'gloss' : 'solid', c, new THREE.CylinderGeometry(a, b, h, o.seg ?? 24), x, y, z, o)
  }
  turn(c: string, pts: [number, number][], x: number, y: number, z: number, o: O = {}) {
    return this.add(o.gloss ? 'gloss' : 'solid', c, new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), o.seg ?? 32), x, y, z, o)
  }
  ball(c: string, r: number, x: number, y: number, z: number, o: O & { s?: V3 } = {}) {
    const g = new THREE.SphereGeometry(r, 20, 14)
    if (o.s) g.scale(...o.s)
    return this.add(o.gloss ? 'gloss' : 'solid', c, g, x, y, z, o)
  }
  tube(c: string, pts: V3[], r: number, o: O = {}) {
    return this.add(o.gloss ? 'gloss' : 'solid', c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 28, r, 8), 0, 0, 0, o)
  }
  done(m: Record<'solid' | 'wood' | 'gloss', THREE.Material>): THREE.Group {
    const g = new THREE.Group()
    for (const k of ['solid', 'wood', 'gloss'] as const) {
      if (!this.list[k].length) continue
      const mesh = new THREE.Mesh(mergeGeometries(this.list[k]), m[k])
      mesh.castShadow = mesh.receiveShadow = true
      g.add(mesh)
    }
    return g
  }
}

export interface Rect { x: number; y: number; w: number; h: number; on: boolean }
export interface Room {
  set(w: Partial<World>, now?: boolean): void
  go(v: View, now?: boolean): Promise<void>
  readonly view: View
  /** Where a thing is, in pixels of the stage. */
  at(id: string): Rect | null
  /** Slides along the room when it does not fit; returns false when there is nowhere to go. */
  pan(px: number): boolean
  /** Brings a thing of the room to the middle of a narrow picture. */
  seek(id: string): void
  peek(x: number, y: number): void
  ring(on: boolean): void
  lift(up: boolean): void
  /** Takes the folder in the hand, in front of the drawers. */
  hold(id: Id): void
  /** Moves what is in the hand to a pixel of the stage; tells if it is over its place. */
  carry(x: number, y: number): boolean
  drop(file: boolean): Promise<void>
  /** Small things that answer when touched. */
  poke(id: string): void
  /** The pink sheet, in the hand, in front of the glass. */
  sheet(on: boolean): void
  /** Right in front of the glass, where it can be read. */
  offer(): void
  walk(cast: boolean): Promise<void>
  resize(): void
  end(): void
}

export function room(cv: HTMLCanvasElement, L: Lang, reduced: boolean): Room | null {
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' })
  } catch {
    return null
  }
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  gl.shadowMap.autoUpdate = false
  gl.toneMapping = THREE.NeutralToneMapping
  gl.toneMappingExposure = 1.12
  gl.setClearColor(0x140a0c)
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(34, 1, 0.05, 30)
  const T: { dispose(): void }[] = []
  const lam = (tex: THREE.Texture, o: THREE.MeshLambertMaterialParameters = {}) => {
    const m = new THREE.MeshLambertMaterial({ map: tex, ...o })
    T.push(tex, m)
    return m
  }
  const M = {
    solid: new THREE.MeshLambertMaterial({ vertexColors: true }),
    wood: lam(oak().tex, { vertexColors: true }),
    gloss: new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x554a3c }),
  }
  const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)
    p.position.set(x, y, z)
    p.receiveShadow = true
    parent.add(p)
    return p
  }
  const sh = shade().tex
  const under = (w: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D = scene, o = 1) => {
    const p = plane(w, d, new THREE.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false, opacity: o, toneMapped: false }), x, y, z, parent)
    p.rotation.x = -Math.PI / 2
    p.receiveShadow = false
    return p
  }

  // ---------------------------------------------------------------- the shell
  const W = 3
  const H = 2.8
  const D = 3.6
  {
    // the back wall, with a hole for the window
    const s = new THREE.Shape([[-W, 0], [W, 0], [W, H], [-W, H]].map(([x, y]) => new THREE.Vector2(x, y)))
    s.holes.push(new THREE.Path([[-0.8, 2.02], [-0.8, 2.52], [0.8, 2.52], [0.8, 2.02]].map(([x, y]) => new THREE.Vector2(x, y))))
    const g = new THREE.ShapeGeometry(s)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, (p.getX(i) + W) / (2 * W), p.getY(i) / H)
    const b = new THREE.Mesh(g, lam(wall(6, 1).tex))
    b.receiveShadow = true
    scene.add(b)
    const side = lam(wall(3.6, 2).tex)
    const l = plane(D, H, side, -W, H / 2, D / 2)
    l.rotation.y = Math.PI / 2
    const r = plane(D, H, side, W, H / 2, D / 2)
    r.rotation.y = -Math.PI / 2
    // only the mirror ever sees this one
    const f = plane(2 * W, H, lam(wall(6, 5).tex), 0, H / 2, D)
    f.rotation.y = Math.PI
    const fl = plane(2 * W, D, new THREE.MeshPhongMaterial({ map: floor().tex, shininess: 34, specular: 0x5a3a30 }), 0, 0, D / 2)
    fl.rotation.x = -Math.PI / 2
    const top = plane(2 * W, D, new THREE.MeshLambertMaterial({ color: 0x9a8f7a }), 0, H, D / 2)
    top.rotation.x = Math.PI / 2
  }
  const k = new Kit()
  // skirting, the pipe along the ceiling, the frame of the window
  k.box('#2f5872', 2 * W, 0.1, 0.02, 0, 0.05, 0.01).box('#2f5872', 0.02, 0.1, D, -W + 0.01, 0.05, D / 2).box('#2f5872', 0.02, 0.1, D, W - 0.01, 0.05, D / 2)
  k.cyl('#c9b58a', 0.035, 0.035, 2 * W, 0, 2.7, 0.12, { rz: Math.PI / 2 }).cyl('#c9b58a', 0.035, 0.035, 1.75, 2.93, 1.86, 0.12)
  for (const x of [-2, 0.95, 2.4]) k.cyl('#8f7a50', 0.045, 0.045, 0.03, x, 2.7, 0.12, { rz: Math.PI / 2 })
  k.box('#f2e7ca', 1.72, 0.05, 0.1, 0, 2.545, 0.02).box('#f2e7ca', 1.78, 0.05, 0.16, 0, 1.995, 0.05).box('#f2e7ca', 0.05, 0.54, 0.1, -0.825, 2.27, 0.02).box('#f2e7ca', 0.05, 0.54, 0.1, 0.825, 2.27, 0.02)
  for (const x of [-0.27, 0.27]) k.box('#f2e7ca', 0.028, 0.5, 0.04, x, 2.27, 0)
  for (let i = 0; i < 9; i++) k.cyl('#3d4650', 0.007, 0.007, 0.5, -0.7 + i * 0.175, 2.27, -0.05)

  // ---------------------------------------------------------------- shelves of boxes, high up on both sides
  {
    const r = dice(9)
    const PAPER = ['#c9622f', '#d9a441', '#6f8f6a', '#3f6f8d', '#a8412d', '#e2cfa0', '#8a5a7a', '#caa27a', '#587a86', '#b98a4a']
    const run = (x0: number, x1: number, y: number) => {
      k.oak(x1 - x0 + 0.06, 0.028, 0.32, (x0 + x1) / 2, y - 0.014, 0.17, { c: '#c9a37c' })
      for (const x of [x0 + 0.12, x1 - 0.12]) k.box('#4b3620', 0.025, 0.13, 0.22, x, y - 0.09, 0.12)
      let x = x0
      while (x < x1 - 0.06) {
        const w = 0.07 + r() * 0.07
        const h = 0.25 + r() * 0.05
        const c = PAPER[Math.floor(r() * PAPER.length)]
        if (r() < 0.09) { x += 0.12; continue }
        k.box(c, w - 0.006, h, 0.24, x + w / 2, y + h / 2, 0.17 + r() * 0.02, { rz: r() < 0.1 ? 0.06 : 0 })
        k.box('#f4ead0', w * 0.6, 0.075, 0.004, x + w / 2, y + h * 0.62, 0.296)
        x += w
      }
    }
    run(-2.9, -1.02, 2.12)
    run(1.02, 2.8, 2.12)
  }

  // ---------------------------------------------------------------- the door and the two hooks
  k.oak(0.94, 2.14, 0.05, -2.55, 1.07, 0.015, { c: '#6f4a2c', up: true })
  k.oak(0.8, 2.04, 0.05, -2.55, 1.02, 0.035, { c: '#a9764a', up: true })
  k.oak(0.62, 0.62, 0.02, -2.55, 0.46, 0.062, { c: '#8a5c37' })
  k.cyl('#d8b25a', 0.026, 0.026, 0.05, -2.23, 1.0, 0.09, { rx: Math.PI / 2, gloss: true }).ball('#d8b25a', 0.032, -2.23, 1.0, 0.125, { gloss: true })
  plane(0.52, 0.72, lam(glassDoor(L).tex, { emissive: 0x33454a, emissiveMap: null }), -2.55, 1.45, 0.064)
  k.oak(0.52, 0.09, 0.03, -1.88, 1.78, 0.015)
  for (const x of [-2.0, -1.76]) k.cyl('#d8b25a', 0.012, 0.012, 0.08, x, 1.77, 0.06, { rx: 1.25, gloss: true }).ball('#d8b25a', 0.018, x, 1.785, 0.1, { gloss: true })

  // ---------------------------------------------------------------- the counter
  const CZ = 1.6
  k.oak(1.86, 0.05, 0.72, -2.02, 0.925, CZ, { c: '#e2b98a' }).oak(1.76, 0.9, 0.6, -2.02, 0.45, CZ, { c: '#a9774a' })
  for (let i = 0; i < 4; i++) k.oak(0.38, 0.66, 0.02, -2.68 + i * 0.44, 0.47, CZ + 0.305, { c: '#c08a55', up: true })
  k.box('#2b1a10', 1.7, 0.07, 0.56, -2.02, 0.035, CZ)
  // thermos, sugar, the bell
  k.turn('#c43c22', [[0, 0], [0.062, 0], [0.064, 0.02], [0.064, 0.2], [0.05, 0.235], [0.036, 0.245], [0, 0.245]], -2.8, 0.95, CZ - 0.04, { gloss: true }).cyl('#f2e7ca', 0.04, 0.046, 0.06, -2.8, 1.225, CZ - 0.04).tube('#f2e7ca', [[-2.735, 1.13, CZ - 0.04], [-2.69, 1.12, CZ - 0.04], [-2.69, 1.02, CZ - 0.04], [-2.735, 1.01, CZ - 0.04]], 0.01)
  k.box('#4a2f1c', 0.3, 0.012, 0.2, -2.52, 0.956, CZ + 0.05, { r: 0.004 })
  // the pencil pot and a pile of slips
  k.cyl('#3f6f8d', 0.035, 0.032, 0.09, -1.44, 0.995, CZ - 0.2, { gloss: true })
  for (const [x, z, c, r] of [[-1.45, -0.2, '#e4a52b', 0.16], [-1.43, -0.21, '#c43c22', -0.12], [-1.44, -0.19, '#2f7a5b', 0.05]] as const) k.cyl(c, 0.004, 0.004, 0.15, x, 1.06, CZ + z, { rz: r, seg: 6 })
  under(0.5, 0.34, -1.62, 0.9515, CZ + 0.08)
  under(0.3, 0.3, -2.8, 0.9515, CZ - 0.04)

  // ---------------------------------------------------------------- the chest of drawers
  k.oak(1.78, 0.05, 0.68, 0, 1.435, 0.35, { c: '#dba873' }).oak(0.05, 1.33, 0.62, -0.855, 0.745, 0.34, { c: '#a06c3e', up: true }).oak(0.05, 1.33, 0.62, 0.855, 0.745, 0.34, { c: '#a06c3e', up: true })
  k.oak(1.7, 1.33, 0.03, 0, 0.745, 0.03, { c: '#4a2c14' }).box('#2b1a10', 1.68, 0.08, 0.58, 0, 0.04, 0.34)
  k.box('#24140a', 1.66, 1.32, 0.02, 0, 0.745, 0.08)
  for (const y of [0.52, 0.96]) k.oak(1.66, 0.022, 0.56, 0, y, 0.36, { c: '#7d5230' })
  for (const y of [0.09, 1.402]) k.oak(1.66, 0.02, 0.56, 0, y, 0.36, { c: '#7d5230' })
  under(2.3, 1.2, 0, 0.002, 0.5)
  under(2.2, 1.1, -2.02, 0.002, CZ)
  // on top: a plant that nobody waters and that does not mind, in a tin
  k.turn('#d8cfae', [[0, 0], [0.075, 0], [0.09, 0.13], [0.096, 0.13], [0.096, 0.145], [0, 0.145]], 0.66, 1.46, 0.3, { gloss: true })
  {
    const r = dice(4)
    for (let i = 0; i < 9; i++) {
      const h = 0.26 + r() * 0.16
      const g = new THREE.CylinderGeometry(0.002, 0.019, h, 5, 1)
      g.scale(1, 1, 0.3)
      k.add('solid', i % 3 ? '#4f8a53' : '#8fae58', g, 0.66 + (r() - 0.5) * 0.09, 1.6 + h / 2, 0.3 + (r() - 0.5) * 0.08, { rz: (r() - 0.5) * 0.4, rx: (r() - 0.5) * 0.3, ry: r() * 3 })
    }
  }
  // ---------------------------------------------------------------- the sink, the clay filter
  k.box('#e9e2cf', 0.86, 0.05, 0.46, 1.86, 0.87, 0.25, { gloss: true, r: 0.012 }).box('#5d8ea8', 0.8, 0.8, 0.4, 1.86, 0.44, 0.22)
  for (const x of [1.665, 2.055]) k.box('#74a4bc', 0.36, 0.68, 0.015, x, 0.46, 0.425).ball('#d8b25a', 0.014, x + (x < 1.8 ? 0.13 : -0.13), 0.66, 0.44, { gloss: true })
  k.box('#cfc7b2', 0.34, 0.012, 0.28, 1.95, 0.893, 0.25, { r: 0.004 }).box('#b9b19c', 0.29, 0.01, 0.23, 1.95, 0.897, 0.25, { r: 0.004 })
  k.tube('#aeb7ba', [[1.95, 0.89, 0.07], [1.95, 1.06, 0.07], [1.95, 1.1, 0.14], [1.95, 1.05, 0.2]], 0.011, { gloss: true })
  k.turn('#b5532e', [[0, 0], [0.085, 0], [0.095, 0.03], [0.1, 0.16], [0.085, 0.2], [0.088, 0.21], [0.1, 0.25], [0.098, 0.36], [0.07, 0.4], [0.02, 0.41], [0.02, 0.43], [0, 0.435]], 1.55, 0.895, 0.25).cyl('#e9e2cf', 0.01, 0.01, 0.06, 1.55, 0.94, 0.355, { rx: Math.PI / 2 })
  // tiles over the sink
  for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) k.box((i + j) % 2 ? '#dfe6dc' : '#b9d0d2', 0.116, 0.116, 0.012, 1.5 + i * 0.12, 0.965 + j * 0.12, 0.006, { gloss: true, r: 0.004 })
  // the shelf under the photograph, the nail of the clipboard
  k.oak(0.42, 0.022, 0.15, 1.25, 1.08, 0.075)
  // ---------------------------------------------------------------- the second desk, in the dark
  const EX = 2.15
  k.oak(1.5, 0.04, 0.66, EX, 0.75, CZ, { c: '#d3a273' })
  k.oak(0.42, 0.7, 0.58, EX + 0.5, 0.37, CZ, { c: '#9a683c' })
  for (const y of [0.17, 0.39, 0.61]) k.oak(0.37, 0.18, 0.02, EX + 0.5, y, CZ + 0.297, { c: '#c08a55' }).ball('#d8b25a', 0.013, EX + 0.5, y, CZ + 0.318, { gloss: true })
  for (const z of [-0.27, 0.27]) k.oak(0.05, 0.72, 0.05, EX - 0.68, 0.37, CZ + z, { c: '#9a683c', up: true })
  // what is on it: a pad, glasses, a mug with pencils, an apple core of a book
  k.box('#35543f', 0.5, 0.008, 0.34, EX + 0.02, 0.774, CZ + 0.06).box('#f6eed8', 0.2, 0.004, 0.27, EX + 0.02, 0.781, CZ + 0.06, { ry: 0.08, r: 0.001 })
  k.tube('#26201c', [[EX + 0.2, 0.79, CZ + 0.16], [EX + 0.23, 0.79, CZ + 0.13], [EX + 0.26, 0.79, CZ + 0.16], [EX + 0.23, 0.79, CZ + 0.19], [EX + 0.2, 0.79, CZ + 0.16]], 0.004).tube('#26201c', [[EX + 0.28, 0.79, CZ + 0.16], [EX + 0.31, 0.79, CZ + 0.13], [EX + 0.34, 0.79, CZ + 0.16], [EX + 0.31, 0.79, CZ + 0.19], [EX + 0.28, 0.79, CZ + 0.16]], 0.004).tube('#26201c', [[EX + 0.34, 0.79, CZ + 0.15], [EX + 0.36, 0.79, CZ + 0.05]], 0.004)
  k.box('#a8412d', 0.17, 0.035, 0.24, EX + 0.24, 0.79, CZ - 0.16, { ry: -0.2 }).box('#d9a441', 0.16, 0.03, 0.22, EX + 0.24, 0.822, CZ - 0.16, { ry: 0.12 })
  k.cyl('#f1c93b', 0.036, 0.034, 0.09, EX - 0.06, 0.82, CZ - 0.2, { gloss: true })
  for (const [d, r, c] of [[0.01, 0.14, '#3f6f8d'], [-0.012, -0.1, '#e4572b'], [0.002, 0.02, '#26201c']] as const) k.cyl(c, 0.004, 0.004, 0.16, EX - 0.06 + d, 0.89, CZ - 0.2, { rz: r, seg: 6 })
  under(2, 1, EX, 0.002, CZ)
  scene.add(k.done(M))

  // ---------------------------------------------------------------- things that move
  const make = (f: (q: Kit) => void, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
    const q = new Kit()
    f(q)
    const g = q.done(M)
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  const paper = (w: number, h: number, t: THREE.Texture, x: number, y: number, z: number, parent: THREE.Object3D, o: THREE.MeshLambertMaterialParameters = {}) => {
    const m = plane(w, h, lam(t, { side: THREE.DoubleSide, ...o }), x, y, z, parent)
    m.castShadow = true
    return m
  }
  // cardigan on the second hook
  const coat = make((q) => {
    const s = new THREE.Shape()
    s.moveTo(-0.03, 0.02)
    s.quadraticCurveTo(-0.15, -0.02, -0.19, -0.12)
    s.lineTo(-0.225, -0.52)
    s.lineTo(-0.15, -0.54)
    s.lineTo(-0.135, -0.24)
    s.lineTo(-0.15, -0.66)
    s.quadraticCurveTo(0, -0.7, 0.15, -0.66)
    s.lineTo(0.135, -0.24)
    s.lineTo(0.15, -0.54)
    s.lineTo(0.225, -0.52)
    s.lineTo(0.19, -0.12)
    s.quadraticCurveTo(0.15, -0.02, 0.03, 0.02)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.026, bevelSegments: 4, curveSegments: 10 })
    g.computeVertexNormals()
    q.add('solid', '#d39a24', g, 0, 0, -0.02)
    q.box('#a9760f', 0.012, 0.62, 0.01, 0, -0.35, 0.062).box('#b98416', 0.3, 0.035, 0.018, 0, -0.655, 0.05, { r: 0.008 })
    for (let i = 0; i < 5; i++) q.cyl('#5a3a12', 0.011, 0.011, 0.008, 0.024, -0.14 - i * 0.11, 0.066, { rx: Math.PI / 2 })
    q.box('#c08a1b', 0.09, 0.09, 0.008, -0.085, -0.5, 0.06).box('#c08a1b', 0.09, 0.09, 0.008, 0.085, -0.5, 0.06)
  }, -1.98, 1.755, 0.1)
  // the clock that stamps, its cards
  const clockBox = make((q) => {
    q.box('#4f6a5c', 0.27, 0.34, 0.15, 0, 0, 0.075, { r: 0.02, gloss: true }).cyl('#f4ead0', 0.09, 0.09, 0.012, 0, 0.055, 0.152, { rx: Math.PI / 2 }).box('#1f2b26', 0.17, 0.03, 0.02, 0, -0.095, 0.15).box('#d8b25a', 0.05, 0.018, 0.03, 0, -0.145, 0.16, { gloss: true })
    for (let i = 0; i < 12; i++) q.box('#26201c', 0.005, 0.014, 0.004, Math.sin(i * 0.5236) * 0.076, 0.055 + Math.cos(i * 0.5236) * 0.076, 0.16, { rz: -i * 0.5236, r: 0.001 })
  }, -1.5, 1.52, 0)
  const hand = (len: number, wd: number, c: string, parent: THREE.Object3D, x: number, y: number, z: number) => {
    const g = new THREE.Group()
    const m = new THREE.Mesh(tint(new THREE.BoxGeometry(wd, len, 0.004), c), M.solid)
    m.position.y = len * 0.42
    g.add(m)
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  const pm = hand(0.066, 0.006, '#26201c', clockBox, 0, 0.055, 0.164)
  const ph = hand(0.045, 0.008, '#26201c', clockBox, 0, 0.055, 0.162)
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a2320 }))
  led.position.set(0.1, 0.14, 0.153)
  clockBox.add(led)
  make((q) => {
    q.box('#3a4a44', 0.24, 0.4, 0.02, 0, 0, 0.01, { r: 0.004 })
    for (const y of [-0.17, 0.02]) q.box('#5a7466', 0.23, 0.05, 0.035, 0, y, 0.025, { r: 0.004 })
  }, -1.14, 1.5, 0)
  const cardA = paint(230, 396, punch(L, 'her', false))
  const cardB = paint(230, 396, punch(L, 'him', false))
  paper(0.098, 0.17, cardA.tex, -1.195, 1.6, 0.032, scene)
  const cb = paper(0.098, 0.17, cardB.tex, -1.085, 1.565, 0.032, scene)
  // clock on the wall
  const wc = make((q) => {
    q.cyl('#7a4a24', 0.155, 0.155, 0.04, 0, 0, 0.02, { rx: Math.PI / 2, seg: 40 }).cyl('#fbf3dc', 0.134, 0.134, 0.012, 0, 0, 0.042, { rx: Math.PI / 2, seg: 40 })
    for (let i = 0; i < 12; i++) q.box('#26201c', i % 3 ? 0.006 : 0.012, i % 3 ? 0.018 : 0.026, 0.004, Math.sin(i * 0.5236) * 0.113, Math.cos(i * 0.5236) * 0.113, 0.05, { rz: -i * 0.5236, r: 0.001 })
  }, 0.5, 1.74, 0)
  const wm = hand(0.104, 0.009, '#26201c', wc, 0, 0, 0.056)
  const wh = hand(0.07, 0.013, '#26201c', wc, 0, 0, 0.053)
  const ws = hand(0.11, 0.003, '#c43c22', wc, 0, 0, 0.06)
  // the notice
  const note = paper(0.29, 0.36, memo(L).tex, -0.42, 1.72, 0.012, scene)
  note.rotation.z = -0.02
  make((q) => q.ball('#c43c22', 0.012, 0, 0, 0, { gloss: true }), -0.42, 1.885, 0.02)
  // the frame that faces the wall
  const frame = make((q) => {
    q.box('#5b3517', 0.38, 0.02, 0.024, 0, 0.15, 0).box('#5b3517', 0.38, 0.02, 0.024, 0, -0.15, 0).box('#5b3517', 0.02, 0.3, 0.024, -0.18, 0, 0).box('#5b3517', 0.02, 0.3, 0.024, 0.18, 0, 0)
  }, 1.25, 1.62, 0.04)
  plane(0.35, 0.285, lam(photo().tex), 0, 0, 0.004, frame)
  plane(0.35, 0.285, lam(back().tex), 0, 0, -0.004, frame).rotation.y = Math.PI
  frame.rotation.y = Math.PI
  // the mirror, with a cloth over it
  make((q) => {
    q.box('#e2cfa0', 0.52, 0.03, 0.03, 0, 0.33, 0).box('#e2cfa0', 0.52, 0.03, 0.03, 0, -0.33, 0).box('#e2cfa0', 0.03, 0.66, 0.03, -0.245, 0, 0).box('#e2cfa0', 0.03, 0.66, 0.03, 0.245, 0, 0)
  }, 1.95, 1.54, 0.03)
  const glass = new Reflector(new THREE.PlaneGeometry(0.47, 0.64), { textureWidth: 640, textureHeight: 860, clipBias: 0.002, color: 0x8b9494 })
  glass.position.set(1.95, 1.54, 0.034)
  glass.visible = false
  scene.add(glass)
  const cloth = make((q) => {
    const g = new THREE.PlaneGeometry(0.62, 0.78, 26, 20)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const low = (0.39 - y) / 0.78
      p.setZ(i, 0.03 + Math.sin(x * 34 + y * 3) * 0.012 * low + Math.cos(x * 15) * 0.014 * low)
      p.setX(i, x * (1 - 0.05 * Math.sin(low * 3.1)))
      p.setY(i, y - Math.abs(x) * 0.06 * low)
    }
    g.computeVertexNormals()
    q.add('solid', '#efe6d2', g, 0, 0, 0)
  }, 1.95, 1.52, 0.03)
  // the medicine cabinet
  const med = make((q) => {
    q.box('#eef0ea', 0.44, 0.52, 0.02, 0, 0, 0.01, { gloss: true }).box('#eef0ea', 0.02, 0.52, 0.13, -0.21, 0, 0.07).box('#eef0ea', 0.02, 0.52, 0.13, 0.21, 0, 0.07).box('#eef0ea', 0.44, 0.02, 0.13, 0, 0.25, 0.07).box('#eef0ea', 0.44, 0.02, 0.13, 0, -0.25, 0.07).box('#dfe6e2', 0.4, 0.01, 0.11, 0, 0.0, 0.07)
    q.cyl('#9a5a2a', 0.022, 0.022, 0.08, -0.13, 0.045, 0.07, { gloss: true }).cyl('#efe6d2', 0.015, 0.015, 0.03, -0.13, 0.1, 0.07).cyl('#5b8f8a', 0.018, 0.018, 0.06, -0.08, 0.035, 0.06, { gloss: true }).box('#e2cfa0', 0.09, 0.05, 0.06, 0.11, 0.03, 0.06)
    // what the open door shows: one small ampoule, empty, and a sprig of lavender
    q.cyl('#bcd3d2', 0.009, 0.009, 0.05, 0.13, -0.225, 0.09, { rz: 1.4, gloss: true }).cyl('#d8f0ee', 0.003, 0.008, 0.022, 0.165, -0.221, 0.09, { rz: -1.75, gloss: true })
    q.cyl('#6f8f5a', 0.003, 0.003, 0.16, -0.12, -0.17, 0.09, { rz: 0.5 })
    for (let i = 0; i < 8; i++) q.ball('#7b5aa6', 0.011, -0.155 - i * 0.004, -0.11 + i * 0.011, 0.09 + (i % 2 ? 0.006 : -0.006))
  }, 2.6, 1.58, 0)
  const slip = paper(0.21, 0.16, receipt(L).tex, 0.05, -0.12, 0.05, med)
  slip.rotation.set(-0.12, 0, 0.03)
  const medDoor = new THREE.Group()
  medDoor.position.set(-0.22, 0, 0.135)
  med.add(medDoor)
  make((q) => {
    q.box('#f7f8f3', 0.44, 0.52, 0.018, 0.22, 0, 0.009, { gloss: true }).box('#c43c22', 0.15, 0.045, 0.004, 0.22, 0.05, 0.02, { r: 0.002 }).box('#c43c22', 0.045, 0.15, 0.004, 0.22, 0.05, 0.02, { r: 0.002 }).ball('#aeb7ba', 0.013, 0.4, 0, 0.03, { gloss: true })
  }, 0, 0, 0, medDoor)

  // drawers
  const guides: Record<string, { mesh: THREE.Mesh; p: ReturnType<typeof paint> }> = {}
  const trays = DRAWER.map((d, n) => {
    const g = new THREE.Group()
    const y = rowY(d.row)
    g.position.set(d.x, y, 0.64)
    scene.add(g)
    const r = dice(40 + n)
    make((q) => {
      q.oak(0.8, 0.41, 0.028, 0, 0, 0.014, { c: d.id ? '#d39a63' : '#c08a58', r: 0.01 })
      q.oak(0.76, 0.012, 0.5, 0, -0.185, -0.25, { c: '#8a5c37' }).oak(0.012, 0.3, 0.5, -0.375, -0.04, -0.25, { c: '#8a5c37' }).oak(0.012, 0.3, 0.5, 0.375, -0.04, -0.25, { c: '#8a5c37' })
      q.box('#c39a45', 0.25, 0.1, 0.006, 0, 0.085, 0.03, { gloss: true, r: 0.003 })
      q.tube('#c39a45', [[-0.07, -0.05, 0.03], [-0.07, -0.062, 0.058], [0, -0.075, 0.066], [0.07, -0.062, 0.058], [0.07, -0.05, 0.03]], 0.009, { gloss: true })
      if (!d.id) return
      const C = ['#e9d6a8', '#d8b98a', '#c9a27c', '#e2cfa0', '#b9c2a0', '#d9b0a0', '#aebcc2']
      let z = -0.11
      while (z > -0.47) {
        const t = 0.007 + r() * 0.014
        const h = 0.29 + r() * 0.02
        q.box(C[Math.floor(r() * C.length)], 0.66, h, t * 0.8, 0, -0.18 + h / 2, z - t / 2, { r: 0.002 })
        if (r() > 0.4) q.box('#fbf3dc', 0.08, 0.026, t * 0.8, -0.24 + r() * 0.48, -0.18 + h + 0.01, z - t / 2, { r: 0.002 })
        z -= t + 0.002
      }
    }, 0, 0, 0, g)
    plane(0.22, 0.078, lam(label(d.plate).tex), 0, 0.085, 0.0345, g)
    if (d.id) {
      const p = paint(384, 480, guide(L, d.id, 1))
      const m = paper(0.24, 0.3, p.tex, d.row === 1 ? 0.15 : -0.16, 0.12, -0.035, g)
      guides[d.id] = { mesh: m, p }
    }
    return { g, d, z0: 0.64 }
  })
  const trayOf = (id: Id | '') => trays.find((t) => t.d.id === id)!
  // what waits in the last drawer
  const low = trayOf('')
  // a box fills it almost to the edge, so that what is on top of it can be seen from outside
  make((q) => q.box('#6d5138', 0.72, 0.23, 0.47, 0, -0.065, -0.25), 0, 0, 0, low.g)
  const grey = make((q) => {
    q.box('#8c8f8f', 0.62, 0.006, 0.3, 0, 0.057, -0.3, { ry: 0.05, r: 0.002 }).box('#979a9a', 0.62, 0.006, 0.3, 0.01, 0.064, -0.3, { ry: 0.02, r: 0.002 })
  }, 0, 0, 0, low.g)
  const tapeBox = make((q) => q.box('#2b2a2a', 0.13, 0.018, 0.083, 0, 0, 0, { r: 0.004 }), -0.25, 0.078, -0.15, low.g)
  const tapeTop = plane(0.122, 0.076, lam(cassette(L).tex), 0, 0.0095, 0, tapeBox)
  tapeTop.rotation.x = -Math.PI / 2
  const formBox = make((q) => {
    q.box('#fbf6e6', 0.26, 0.004, 0.2, 0, 0, 0, { r: 0.001 }).box('#1d1a16', 0.26, 0.002, 0.035, 0, 0.002, -0.083, { r: 0.0008 })
    q.box('#d5dbd6', 0.1, 0.005, 0.05, 0.09, 0.006, 0.05, { ry: 0.3, r: 0.002, gloss: true })
    for (let i = 0; i < 6; i++) q.cyl('#4fae5a', 0.0085, 0.0085, 0.005, 0.06 + (i % 3) * 0.026, 0.011, 0.045 + Math.floor(i / 3) * 0.02 - (i % 3) * 0.008, { seg: 6 })
  }, 0.04, 0.071, -0.22, low.g)
  // the rod that keeps the last drawer shut while others are open
  const rod = make((q) => {
    q.cyl('#c39a45', 0.011, 0.011, 1.36, 0, 0, 0, { gloss: true }).ball('#c39a45', 0.022, 0, 0.7, 0, { gloss: true })
    for (const y of [-0.44, 0, 0.44]) q.box('#c39a45', 0.055, 0.02, 0.012, 0, y, 0.004, { gloss: true })
  }, 0, 0.76, 0.675)
  for (const y of [0.3, 1.24]) make((q) => q.box('#8f6d28', 0.045, 0.028, 0.03, 0, 0, 0, { gloss: true }), 0, y, 0.664)
  /** Cards already taken out, one on top of the other. */
  const pile = new THREE.Group()
  pile.position.set(-0.55, 1.463, 0.4)
  scene.add(pile)

  // the ladder on its rail
  const ladder = make((q) => {
    for (const x of [-0.09, 0.09]) q.oak(0.035, 2.05, 0.05, x, 1.02, 0, { c: '#c99257', up: true })
    for (let i = 0; i < 7; i++) q.oak(0.18, 0.025, 0.05, 0, 0.22 + i * 0.27, 0, { c: '#dba873' })
  }, -1.0, 0, 0.62)
  ladder.rotation.x = -0.19
  // the drawing of the 1193, rolled up and leaning, or pinned on the wall; the booklet of the 701
  const tube = make((q) => {
    q.cyl('#f1e7cc', 0.036, 0.036, 0.8, 0, 0.4, 0).cyl('#c43c22', 0.0375, 0.0375, 0.03, 0, 0.3, 0).cyl('#c43c22', 0.0375, 0.0375, 0.03, 0, 0.56, 0)
  }, 1.2, 0, 0.13)
  tube.rotation.set(-0.1, 0, -0.06)
  const drawn = [false, true].map((torn) => {
    const m = paper(0.36, 0.78, paint(414, 897, arm(torn)).tex, 1.17, 0.62, 0.008, scene, { alphaTest: 0.5 })
    make((q) => q.box('#d9a441', 0.04, 0.018, 0.004, -0.13, 0.385, 0).box('#d9a441', 0.04, 0.018, 0.004, 0.13, 0.385, 0), 0, 0, 0, m)
    return m
  })
  const book = [false, true].map((open) => {
    const m = paper(open ? 0.25 : 0.14, open ? 0.18 : 0.194, play(L, open).tex, 0.185, open ? 1.553 : 1.56, 0.1, scene)
    m.rotation.x = -0.24
    return m
  })
  // telephone
  const phone = make((q) => {
    q.box('#efe2c2', 0.22, 0.075, 0.19, 0, 0.038, 0, { r: 0.03, gloss: true }).box('#efe2c2', 0.15, 0.04, 0.09, 0, 0.082, -0.03, { r: 0.018, gloss: true })
    q.cyl('#2b2a2a', 0.058, 0.062, 0.016, 0, 0.082, 0.045, { rx: 0.3, gloss: true })
    for (let i = 0; i < 9; i++) q.cyl('#efe2c2', 0.0085, 0.0085, 0.006, Math.sin(i * 0.6 - 0.6) * 0.041, 0.094 - Math.cos(i * 0.6 - 0.6) * -0.012, 0.045 - Math.cos(i * 0.6 - 0.6) * 0.039, { rx: 0.3 })
    q.tube('#2b2a2a', [[-0.11, 0.02, 0.02], [-0.2, 0.01, 0.06], [-0.24, 0.01, -0.02], [-0.3, 0.01, -0.12], [-0.24, 0.01, -0.3]], 0.006)
  }, -1.62, 0.95, CZ + 0.08)
  phone.rotation.y = 0.2
  const cup = make((q) => {
    q.box('#efe2c2', 0.23, 0.032, 0.038, 0, 0.02, 0, { r: 0.016, gloss: true }).cyl('#efe2c2', 0.032, 0.036, 0.04, -0.1, 0, 0, { gloss: true }).cyl('#efe2c2', 0.032, 0.036, 0.04, 0.1, 0, 0, { gloss: true })
  }, 0, 0.125, -0.03, phone)
  // bell
  const bell = make((q) => {
    q.cyl('#4a2f1c', 0.05, 0.055, 0.014, 0, 0.007, 0).turn('#dcb45c', [[0.05, 0], [0.047, 0.018], [0.03, 0.037], [0.008, 0.044], [0, 0.044]], 0, 0.014, 0, { gloss: true }).cyl('#dcb45c', 0.006, 0.006, 0.018, 0, 0.064, 0, { gloss: true })
  }, -1.17, 0.95, CZ + 0.16)
  // two mugs: hers is red, the other is yellow
  const mug = (c: string, x: number, y: number, z: number) => {
    const g = make((q) => {
      q.turn(c, [[0, 0], [0.034, 0], [0.038, 0.01], [0.038, 0.088], [0.034, 0.088], [0.033, 0.014], [0, 0.012]], 0, 0, 0, { gloss: true })
      q.tube(c, [[0.036, 0.07, 0], [0.062, 0.068, 0], [0.066, 0.036, 0], [0.037, 0.024, 0]], 0.0065, { gloss: true })
    }, x, y, z)
    const cof = new THREE.Mesh(new THREE.CircleGeometry(0.0335, 24), new THREE.MeshPhongMaterial({ color: 0x3a1c0c, shininess: 90, specular: 0x887766 }))
    cof.rotation.x = -Math.PI / 2
    cof.position.y = 0.074
    cof.visible = false
    g.add(cof)
    return { g, cof }
  }
  mug('#b8412f', -2.6, 0.962, CZ + 0.05)
  const his = mug('#f1c93b', -2.46, 0.962, CZ + 0.07)
  his.g.rotation.y = 0.5
  // steam: three soft sheets that rise and fade
  const st = paint(64, 128, (g, w, h) => {
    const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    q.addColorStop(0, 'rgba(255,246,230,0.55)')
    q.addColorStop(1, 'rgba(255,246,230,0)')
    g.fillStyle = q
    g.setTransform(1, 0, 0, 2, 0, -h / 2)
    g.fillRect(0, 0, w, h)
  }).tex
  const steam = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.1), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0 }))
    m.visible = false
    scene.add(m)
    return m
  })
  const nap = paper(0.14, 0.105, napkin(L).tex, -1.95, 0.953, CZ + 0.24, scene)
  nap.rotation.set(-Math.PI / 2, 0, 0.12)
  nap.visible = false
  // the pink sheet
  const pink = paint(560, 330, blot(L))
  const sheet = new THREE.Group()
  const face = plane(0.26, 0.153, lam(pink.tex, { emissive: 0xffffff, emissiveMap: pink.tex, emissiveIntensity: 0.4 }), 0, 0, 0.0008, sheet)
  face.castShadow = true
  plane(0.26, 0.153, new THREE.MeshLambertMaterial({ color: 0xe09a98 }), 0, 0, -0.0008, sheet).rotation.y = Math.PI
  sheet.position.set(-2.02, 0.955, CZ + 0.14)
  sheet.rotation.set(-Math.PI / 2, 0, -0.1)
  scene.add(sheet)
  const sheetHome = { p: sheet.position.clone(), r: sheet.rotation.clone() }
  // chair of the second desk: it faces us, with its back to the sink
  const chair = make((q) => {
    q.oak(0.42, 0.035, 0.4, 0, 0.45, 0, { c: '#b27c49', r: 0.014 }).box('#d9a441', 0.36, 0.03, 0.34, 0, 0.478, 0.01, { r: 0.014 })
    for (const x of [-0.18, 0.18]) q.oak(0.035, 0.9, 0.035, x, 0.5, -0.18, { c: '#9a683c', up: true }).oak(0.035, 0.45, 0.035, x, 0.225, 0.17, { c: '#9a683c', up: true })
    for (const y of [0.7, 0.84]) q.oak(0.36, 0.07, 0.02, 0, y, -0.18, { c: '#c08a55' })
  }, EX + 0.02, 0, 1.08)
  // somebody who is only in the mirror: from behind, bent over the pad, writing
  const man = make((q) => {
    q.ball('#d39a24', 0.2, 0, 0.72, 0.02, { s: [1.02, 1.25, 0.72] }).ball('#d39a24', 0.105, -0.19, 0.83, 0.05).ball('#d39a24', 0.105, 0.19, 0.83, 0.05)
    q.tube('#d39a24', [[-0.21, 0.83, 0.05], [-0.27, 0.72, 0.16], [-0.2, 0.8, 0.36], [-0.08, 0.815, 0.44]], 0.052).tube('#d39a24', [[0.21, 0.83, 0.05], [0.28, 0.72, 0.16], [0.2, 0.8, 0.36], [0.1, 0.815, 0.44]], 0.052)
    q.cyl('#c48a62', 0.045, 0.05, 0.1, 0, 0.98, 0.05, { rx: 0.35 }).ball('#c48a62', 0.095, 0, 1.08, 0.1, { s: [0.9, 1.12, 1] }).ball('#8d8a86', 0.1, 0, 1.105, 0.085, { s: [0.95, 1.05, 0.98] }).ball('#8d8a86', 0.045, 0, 1.13, -0.015).ball('#c48a62', 0.02, -0.088, 1.07, 0.11).ball('#c48a62', 0.02, 0.088, 1.07, 0.11)
    q.ball('#c48a62', 0.03, -0.05, 0.815, 0.46).ball('#c48a62', 0.03, 0.07, 0.815, 0.46)
  }, EX + 0.02, 0, 1.08)
  man.traverse((o) => o.layers.set(1))
  man.visible = false
  // the box the lamp came in, and the lamp
  const carton = make((q) => {
    q.box('#c79a62', 0.3, 0.2, 0.02, 0, 0.1, 0.11).box('#b98a52', 0.3, 0.2, 0.02, 0, 0.1, -0.11).box('#c08f58', 0.02, 0.2, 0.22, -0.14, 0.1, 0).box('#c08f58', 0.02, 0.2, 0.22, 0.14, 0.1, 0).box('#a87a45', 0.28, 0.01, 0.22, 0, 0.01, 0).box('#e4572b', 0.12, 0.05, 0.003, -0.06, 0.12, 0.121, { r: 0.001 })
    q.box('#d3a66e', 0.3, 0.012, 0.11, 0, 0.215, 0.165, { rx: 0.6 }).box('#d3a66e', 0.3, 0.012, 0.11, 0, 0.215, -0.165, { rx: -0.6 })
  }, 2.62, 0.77, CZ - 0.06)
  const parts = make((q) => q.turn('#e4572b', [[0.03, 0.12], [0.05, 0.1], [0.11, 0.0], [0.105, 0.0], [0.045, 0.095], [0, 0.1]], 0, 0.16, 0, { gloss: true, rz: 0.5 }).cyl('#26201c', 0.008, 0.008, 0.34, -0.05, 0.22, 0.02, { rz: 0.35 }), 2.62, 0.77, CZ - 0.06)
  const lamp = make((q) => {
    q.cyl('#e4572b', 0.08, 0.086, 0.02, 0, 0.01, 0, { gloss: true }).tube('#26201c', [[0, 0.02, 0], [0.02, 0.2, 0], [0.01, 0.36, 0], [-0.09, 0.42, 0.01]], 0.0085)
  }, 2.62, 0.77, CZ - 0.02)
  const head = new THREE.Group()
  head.position.set(-0.1, 0.42, 0.01)
  head.rotation.z = -0.35
  lamp.add(head)
  const cone = new THREE.Mesh(new THREE.LatheGeometry([[0.022, 0.055], [0.04, 0.05], [0.115, -0.07]].map(([a, b]) => new THREE.Vector2(a, b)), 36), new THREE.MeshPhongMaterial({ color: 0xe4572b, side: THREE.DoubleSide, shininess: 60, specular: 0x554433 }))
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), new THREE.MeshBasicMaterial({ color: 0x55473a }))
  bulb.position.y = -0.03
  head.add(cone, bulb)
  lamp.visible = false

  // folders
  const paperBag = make((q) => {
    q.box('#b98a55', 0.29, 0.25, 0.1, 0, 0.125, 0, { r: 0.012 })
    q.box('#a5773f', 0.25, 0.01, 0.07, 0, 0.247, 0).box('#c99a63', 0.29, 0.02, 0.004, 0, 0.244, 0.051)
  }, 1.25, 1.092, 0.085)
  const folders = Object.fromEntries(IDS.map((id) => {
    const g = new THREE.Group()
    const q = new Kit()
    const c = { '3008': '#d99a5c', '096': '#d6cbb0', '093': '#c98b80', '5000': '#a3b58a', '049': '#bda8c8' }[id]
    q.box(c, 0.244, 0.32, 0.004, 0, 0, -0.007, { r: 0.002 }).box('#fbf3dc', 0.23, 0.302, 0.01, 0.002, -0.002, 0, { r: 0.002 })
    g.add(q.done(M))
    const f = plane(0.24, 0.32, lam(cover(id).tex), 0, 0, 0.0062, g)
    f.castShadow = true
    g.position.set(...FOLD[id].p)
    g.rotation.set(...FOLD[id].r)
    scene.add(g)
    return [id, g]
  })) as Record<Id, THREE.Group>

  // ---------------------------------------------------------------- the street
  const sky = paint(1024, 340, street(0))
  const out = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.76), new THREE.MeshBasicMaterial({ map: sky.tex }))
  out.position.set(0, 2.27, -0.42)
  scene.add(out)
  const legs = [boots(false), boots(true)].map((p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: p.tex, transparent: true }))
    m.position.set(-2, 2.27, -0.22)
    m.visible = false
    scene.add(m)
    return m
  })
  const FLAKES = 90
  const fr = dice(77)
  const snow = new THREE.BufferGeometry()
  const sp = new Float32Array(FLAKES * 3)
  const sv = Array.from({ length: FLAKES }, (_, i) => {
    sp.set([(fr() - 0.5) * 1.9, 2 + fr() * 0.54, -0.1 - fr() * 0.26], i * 3)
    return [0.05 + fr() * 0.07, fr() * 7]
  })
  snow.setAttribute('position', new THREE.BufferAttribute(sp, 3))
  scene.add(new THREE.Points(snow, new THREE.PointsMaterial({ color: 0xeaf0ff, size: 0.013, transparent: true, opacity: 0.9 })))

  // ---------------------------------------------------------------- light
  const pend = make((q) => {
    q.cyl('#26201c', 0.004, 0.004, 0.62, 0, 0.42, 0, { seg: 6 }).turn('#1f5a4c', [[0.03, 0.13], [0.05, 0.12], [0.07, 0.07], [0.19, 0.0], [0.184, -0.004], [0.062, 0.06], [0, 0.1]], 0, 0, 0, { gloss: true })
  }, -1.95, 2.07, CZ + 0.02)
  const pb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe9b8 }))
  pb.position.y = 0.02
  pend.add(pb)
  const amb = new THREE.HemisphereLight(0xa9b8dc, 0x6a4a44, 1.05)
  const key = new THREE.SpotLight(0xffe6c6, 21, 7, 1.12, 0.6, 1.7)
  key.position.set(-1.95, 2.06, CZ + 0.02)
  key.target.position.set(-1.7, 0, CZ - 0.25)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.015
  key.shadow.camera.near = 0.1
  key.shadow.radius = 5
  // a lamp in the ceiling over the drawers, out of the picture
  const mid = new THREE.SpotLight(0xffecd4, 26, 7, 0.5, 0.95, 1.6)
  mid.position.set(-0.15, 2.75, 2.7)
  mid.target.position.set(-0.05, 1.05, 0.3)
  mid.castShadow = true
  mid.shadow.mapSize.set(1024, 1024)
  mid.shadow.bias = -0.0006
  mid.shadow.normalBias = 0.015
  mid.shadow.radius = 5
  const moon = new THREE.SpotLight(0x86a8ff, 9, 6, 0.75, 0.9, 1.2)
  moon.position.set(0, 2.75, -0.7)
  moon.target.position.set(0.5, 0, 2.3)
  const warm = new THREE.SpotLight(0xffc88a, 0, 4.5, 1.15, 0.7, 1.7)
  warm.position.set(2.5, 1.17, CZ - 0.02)
  warm.target.position.set(2.05, 0.6, CZ + 0.02)
  // what the lamp throws back on the wall and on the mirror
  const fill = new THREE.PointLight(0xffb888, 0, 3.6, 1.6)
  fill.position.set(2.2, 1.35, 1.35)
  const sink = new THREE.PointLight(0xffe6c8, 0.8, 2.2, 1.6)
  sink.position.set(1.7, 1.95, 0.75)
  // the light of the corridor behind us, so that what faces us is never a black shape
  const front = new THREE.DirectionalLight(0xffe2c4, 0.32)
  front.position.set(-3.2, 1.6, 6)
  for (const l of [amb, front, key, key.target, mid, mid.target, moon, moon.target, warm, warm.target, fill, sink]) scene.add(l)

  // ---------------------------------------------------------------- the state of the room
  let w: World = { placed: [], gone: [], lamp: false, photo: false, mirror: false, punch: false, med: false, low: 0.012, clock: 10, dawn: 0, roll: '', book: '', mug: 0, tape: false, form: false, ink: 1, chair: 0, him: false, off: false }
  let dirty = true
  let shadows = true
  const wake = (sh = false) => {
    dirty = true
    if (sh) shadows = true
  }
  const tw = (o: object, v: gsap.TweenVars, now: boolean, sh = true) => {
    const { duration = 0.9, ...r } = v
    return gsap.to(o, { ...r, duration: now || reduced ? 0 : duration, overwrite: 'auto', onUpdate: () => wake(sh), onComplete: () => (wake(sh), v.onComplete?.()) })
  }
  const clock = { t: 10 }
  const hands = () => {
    const m = clock.t
    wm.rotation.z = -((m % 60) / 60) * Math.PI * 2
    wh.rotation.z = -(((11 + m / 60) % 12) / 12) * Math.PI * 2
    if (w.punch) (pm.rotation.z = wm.rotation.z), (ph.rotation.z = wh.rotation.z)
  }
  pm.rotation.z = -2.2
  ph.rotation.z = 0.7
  const day = { v: 0, off: 0 }
  const lightUp = () => {
    const d = day.v
    const o = 1 - day.off
    key.intensity = 21 * o * (1 - d * 0.2)
    mid.intensity = 26 * o * (1 - d * 0.15)
    pb.material.color.set(0xffe9b8).multiplyScalar(0.25 + 0.75 * o)
    moon.color.set(0x86a8ff).lerp(new THREE.Color(0xffc39a), d)
    moon.intensity = 9 + d * 18
    amb.intensity = (1.05 + d * 0.8) * (0.5 + 0.5 * o)
    front.intensity = (0.32 + d * 0.3) * (0.4 + 0.6 * o)
    amb.color.set(0xa9b8dc).lerp(new THREE.Color(0xffd9c4), d)
    sink.intensity = 0.8 * o
  }
  const glowL = { v: 0 }
  const lampOn = () => {
    warm.intensity = 15 * glowL.v
    fill.intensity = 2.6 * glowL.v
    bulb.material.color.set(0x55473a).lerp(new THREE.Color(0xfff0c4), glowL.v)
  }
  const stackCards = (ids: Id[]) => {
    pile.clear()
    ids.forEach((id, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), guides[id].mesh.material as THREE.Material)
      m.rotation.set(-Math.PI / 2, 0, 0.3 - i * 0.24)
      m.position.set(i * 0.018, i * 0.003, i * 0.008)
      m.receiveShadow = true
      pile.add(m)
    })
  }
  const mugAt = (n: number): V3 => (n === 2 ? [EX - 0.28, 0.772, CZ + 0.16] : n === 3 ? [-1.98, 0.952, CZ + 0.16] : [-2.46, 0.962, CZ + 0.07])
  const set: Room['set'] = (n, now = false) => {
    const o = w
    w = { ...w, ...n }
    if (o.ink !== w.ink || n.ink !== undefined) IDS.forEach((id) => guides[id].p.redraw(guide(L, id, w.ink)))
    for (const t of trays) {
      const id = t.d.id
      const done = id && w.placed.includes(id)
      tw(t.g.position, { z: t.z0 + (id ? (done ? 0 : AJAR[t.d.row]) : w.low), duration: 1.1, ease: id ? 'power2.in' : 'power2.out' }, now)
      if (id) guides[id].mesh.visible = !done
    }
    stackCards(w.placed)
    tw(rod.position, { y: 0.76 + w.placed.length * 0.028, duration: 0.8, ease: 'back.out(2)' }, now)
    IDS.forEach((id) => (folders[id].visible = holding === id || !(w.placed.includes(id) || w.gone.includes(id))))
    paperBag.visible = true
    if (o.lamp !== w.lamp || now) {
      lamp.visible = w.lamp
      parts.visible = !w.lamp
      carton.position.y = 0.77
      if (w.lamp) {
        carton.position.set(1.86, 0.0, CZ - 0.05)
        lamp.scale.setScalar(1)
        if (!now && !reduced) gsap.from(lamp.scale, { x: 0.2, y: 0.05, z: 0.2, duration: 0.7, ease: 'back.out(1.6)', onUpdate: () => wake(true) })
      }
      tw(glowL, { v: w.lamp ? 1 : 0, duration: 0.5, delay: now || reduced ? 0 : w.lamp ? 0.9 : 0, onUpdate: lampOn }, now, false).eventCallback('onUpdate', () => (lampOn(), wake()))
      if (now || reduced) glowL.v = w.lamp ? 1 : 0
      lampOn()
    }
    tw(frame.rotation, { y: w.photo ? 0 : Math.PI, duration: 1.5, ease: 'power2.inOut' }, now)
    if (o.mirror !== w.mirror || now) {
      glass.visible = w.mirror
      if (w.mirror) {
        tw(cloth.position, { y: 0.93, z: 0.3, duration: 0.9, ease: 'power2.in' }, now)
        tw(cloth.scale, { y: 0.12, x: 0.8, duration: 0.9, ease: 'power2.in' }, now)
        tw(cloth.rotation, { x: -1.2, duration: 0.9 }, now)
      } else cloth.position.set(1.95, 1.52, 0.03), cloth.scale.set(1, 1, 1), cloth.rotation.set(0, 0, 0)
    }
    if (o.punch !== w.punch || now) {
      led.material.color.set(w.punch ? 0x6fe08a : 0x3a2320)
      cardB.redraw(punch(L, 'him', w.punch))
      if (w.punch && !now && !reduced) gsap.from(cb.position, { y: 1.7, duration: 0.5, ease: 'bounce.out', onUpdate: () => wake() })
    }
    tw(medDoor.rotation, { y: w.med ? -2.0 : 0, duration: 1.3, ease: 'power2.out' }, now)
    tapeBox.visible = w.tape
    formBox.visible = w.form
    grey.visible = w.form
    if (o.clock !== w.clock || now) tw(clock, { t: w.clock, duration: 2.2, ease: 'power1.inOut' }, now, false).eventCallback('onUpdate', () => (hands(), wake()))
    if (now || reduced) clock.t = w.clock
    hands()
    const to = { v: w.dawn, off: w.off ? 1 : 0 }
    const wasDay = day.v
    gsap.to(day, { ...to, duration: now || reduced ? 0 : 1.8, overwrite: 'auto', onUpdate: () => (lightUp(), wake()), onComplete: () => (sky.redraw(street(day.v)), lightUp(), wake()) })
    if (now || reduced) Object.assign(day, to), lightUp()
    if (now || Math.abs(wasDay - w.dawn) > 0.01) sky.redraw(street(w.dawn))
    his.cof.visible = w.mug > 0
    his.g.position.set(...mugAt(w.mug))
    nap.visible = w.mug === 3
    steam.forEach((m) => (m.visible = w.mug > 0 && !reduced))
    tw(chair.rotation, { y: w.chair, duration: 1.2 }, now)
    man.visible = w.him
    tube.visible = w.roll === 'shut'
    drawn[0].visible = w.roll === 'whole'
    drawn[1].visible = w.roll === 'torn'
    book[0].visible = w.book === 'shut'
    book[1].visible = w.book === 'open'
    wake(true)
  }

  // ---------------------------------------------------------------- the eye
  const eye = { x: 0, y: 1.4, z: 8, tx: 0, ty: 1.3, tz: 0 }
  let view: View = 'room'
  let panX = 0
  let panT = 0
  const lean = { x: 0, y: 0, tx: 0, ty: 0 }
  const size = { w: 1, h: 1 }
  const fit = (v: View) => {
    const s = SHOT[v]
    const a = size.w / size.h
    const t = Math.tan((cam.fov * Math.PI) / 360)
    const wide = a > 1.15
    // a narrow picture shows the room at its full height, and slides
    const d = v === 'room' && !wide ? (s.h * 1.04) / 2 / t : Math.max(s.h / 2 / t, s.w / 2 / (t * a))
    const yaw = (s.yaw ?? 0) * (wide ? 1 : 0.6)
    const pi = s.pitch ?? 0
    // the words live at the bottom: what matters stays a little above the middle
    const drop = v === 'room' ? 0 : d * t * (wide ? 0.16 : 0.2)
    const x = s.c[0] + (v === 'room' ? panX : 0)
    return { x: x + Math.sin(yaw) * Math.cos(pi) * d, y: s.c[1] - drop + Math.sin(pi) * d, z: s.c[2] + Math.cos(yaw) * Math.cos(pi) * d, tx: x, ty: s.c[1] - drop, tz: s.c[2] }
  }
  const reach = () => {
    const a = size.w / size.h
    if (a > 1.15) return 0
    const t = Math.tan((cam.fov * Math.PI) / 360)
    return Math.max(0, 2.62 - ((SHOT.room.h * 1.04) / 2 / t) * t * a)
  }
  const place = () => {
    const s = view === 'room' ? 0.16 : 0.03
    cam.position.set(eye.x + lean.x * s, eye.y - lean.y * s * 0.5, eye.z)
    cam.lookAt(eye.tx, eye.ty, eye.tz)
    cam.updateMatrixWorld()
  }
  const go: Room['go'] = (v, now = false) => {
    // stepping back from a thing leaves you in front of it
    if (v === 'room' && view !== 'room') {
      const m = reach()
      panX = panT = Math.max(-m, Math.min(m, SHOT[view].c[0]))
    }
    view = v
    const to = fit(v)
    gsap.killTweensOf(eye)
    if (now || reduced) {
      Object.assign(eye, to)
      place()
      wake()
      return Promise.resolve()
    }
    return new Promise((r) => gsap.to(eye, { ...to, duration: 1.15, ease: 'power2.inOut', onUpdate: () => (place(), wake()), onComplete: r, onInterrupt: r })) // a turned phone cuts the way short, and resize() has already put the eye at the end of it
  }

  // ---------------------------------------------------------------- in the hand
  let holding: Id | null = null
  let pinkOn = false
  const ray = new THREE.Raycaster()
  const onPlane = (x: number, y: number, z: number) => {
    ray.setFromCamera(new THREE.Vector2((x / size.w) * 2 - 1, 1 - (y / size.h) * 2), cam)
    const o = ray.ray.origin
    const d = ray.ray.direction
    return o.clone().addScaledVector(d, (z - o.z) / d.z)
  }
  const OPEN = 0.4
  const HOLDZ = 1.3
  const hold: Room['hold'] = (id) => {
    holding = id
    const f = folders[id]
    f.visible = true
    const t = trayOf(id)
    f.position.set(t.d.x < 0 ? 0.42 : -0.42, 0.72, HOLDZ)
    f.rotation.set(-0.12, 0, 0)
    tw(t.g.position, { z: t.z0 + OPEN, duration: 0.9, ease: 'power2.out' }, false)
    wake(true)
  }
  const carry: Room['carry'] = (x, y) => {
    if (pinkOn) {
      const p = onPlane(x, y, 0.52)
      sheet.position.set(Math.max(1.55, Math.min(2.35, p.x)), Math.max(0.98, Math.min(1.7, p.y)), 0.52)
      wake(true)
      return Math.abs(sheet.position.x - 1.95) < 0.13 && sheet.position.y > 1.1 && sheet.position.y < 1.46
    }
    if (!holding) return false
    const p = onPlane(x, y, HOLDZ)
    const f = folders[holding]
    f.position.set(p.x, p.y, HOLDZ)
    const s = spotOf(`slot`)
    wake(true)
    const c = { x: x, y: y }
    return !!s && c.x > s.x - s.w * 0.6 && c.x < s.x + s.w * 0.6 && c.y > s.y - s.h * 1.1 && c.y < s.y + s.h * 0.9
  }
  const drop: Room['drop'] = async (file) => {
    if (pinkOn) return
    if (!holding) return
    const id = holding
    const f = folders[id]
    const t = trayOf(id)
    if (!file) {
      await tw(f.position, { x: t.d.x < 0 ? 0.42 : -0.42, y: 0.72, z: HOLDZ, duration: 0.45, ease: 'power2.out' }, false)
      return
    }
    const y = rowY(t.d.row)
    const g = guides[id].mesh
    const z = t.z0 + OPEN - 0.06
    await tw(f.position, { x: t.d.x + g.position.x, y: y + 0.36, z, duration: 0.45, ease: 'power2.out' }, false)
    // the card comes out as the folder goes in
    void tw(g.position, { y: 0.62, duration: 0.8, ease: 'power2.out' }, false)
    void tw(f.rotation, { x: 0, duration: 0.3 }, false)
    await tw(f.position, { y: y - 0.02, duration: 0.6, ease: 'power2.in' }, false)
    holding = null
    f.visible = false
    g.visible = false
    g.position.y = 0.12
    wake(true)
  }

  // ---------------------------------------------------------------- where things are
  const v3 = new THREE.Vector3()
  const box = (c: V3, s: V3): Rect | null => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
    for (let i = 0; i < 8; i++) {
      v3.set(c[0] + (i & 1 ? 0.5 : -0.5) * s[0], c[1] + (i & 2 ? 0.5 : -0.5) * s[1], c[2] + (i & 4 ? 0.5 : -0.5) * s[2]).project(cam)
      if (v3.z > 1) return null
      const x = ((v3.x + 1) / 2) * size.w
      const y = ((1 - v3.y) / 2) * size.h
      x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y)
    }
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, on: x1 > 12 && x0 < size.w - 12 && y1 > 0 && y0 < size.h }
  }
  const spotOf = (id: string): Rect | null => {
    if (id === 'slot' && holding) {
      const t = trayOf(holding)
      return box([t.d.x, rowY(t.d.row) + 0.12, t.z0 + OPEN * 0.6], [0.8, 0.3, OPEN])
    }
    if (id === 'held') {
      const p = pinkOn ? sheet.position : holding ? folders[holding].position : null
      return p && box([p.x, p.y, p.z], pinkOn ? [0.27, 0.16, 0.02] : [0.25, 0.33, 0.02])
    }
    if (id === 'mug') return box([his.g.position.x, his.g.position.y + 0.05, his.g.position.z], [0.14, 0.12, 0.1])
    if (id === 'low' || id === 'tape' || id === 'form') {
      const z = low.g.position.z
      return id === 'low' ? box([0.41, 0.3, z], [0.8, 0.4, 0.06]) : id === 'tape' ? box([0.16, 0.38, z - 0.15], [0.14, 0.03, 0.09]) : box([0.45, 0.375, z - 0.22], [0.27, 0.03, 0.21])
    }
    if (id.startsWith('g')) {
      const t = trayOf(id.slice(1) as Id)
      return t && box([t.d.x + guides[t.d.id].mesh.position.x, rowY(t.d.row) + 0.24, t.g.position.z - 0.03], [0.24, 0.08, 0.01])
    }
    const s = SPOT[id]
    return s ? box(...s) : null
  }

  // ---------------------------------------------------------------- small answers
  const poke: Room['poke'] = (id) => {
    if (reduced) return wake()
    const up = () => wake(true)
    if (id === 'bell') gsap.fromTo(bell.scale, { y: 0.86 }, { y: 1, duration: 0.5, ease: 'elastic.out(1,0.3)', onUpdate: up })
    if (id === 'coat') gsap.fromTo(coat.rotation, { z: 0.11 }, { z: 0, duration: 1.6, ease: 'elastic.out(1,0.3)', onUpdate: up })
    if (id === 'ladder') gsap.timeline({ onUpdate: up }).to(ladder.position, { x: -1.12, duration: 0.5, ease: 'power2.out' }).to(ladder.position, { x: -1.0, duration: 0.8, ease: 'power2.inOut' })
    if (id === 'low') gsap.fromTo(low.g.position, { z: low.z0 + w.low + 0.012 }, { z: low.z0 + w.low, duration: 0.35, ease: 'elastic.out(1,0.35)', onUpdate: up })
    if (id === 'lamp' && w.lamp) {
      const on = glowL.v > 0.5
      gsap.to(glowL, { v: on ? 0 : 1, duration: 0.12, onUpdate: () => (lampOn(), wake()) })
    }
    if (id === 'mug') gsap.fromTo(his.g.rotation, { y: 0.9 }, { y: 0.5, duration: 0.6, onUpdate: up })
    if (id === 'photo') gsap.fromTo(frame.rotation, { z: 0.06 }, { z: 0, duration: 1.4, ease: 'elastic.out(1,0.3)', onUpdate: up })
  }
  let ringing = false
  const walk: Room['walk'] = (cast) => new Promise((r) => {
    const m = legs[cast ? 1 : 0]
    if (reduced) {
      if (cast) (m.visible = true), m.position.set(0.12, 2.27, -0.22), wake()
      return r()
    }
    m.visible = true
    const o = { t: 0 }
    const dir = cast ? 1 : Math.random() > 0.5 ? 1 : -1
    m.scale.x = dir
    gsap.to(o, { t: 1, duration: cast ? 7.5 : 5, ease: 'none', onUpdate: () => {
      const s = o.t * (cast ? 9 : 7)
      m.position.set(dir * (-1.3 + (cast ? 1.42 : 2.6) * o.t), 2.27 + Math.abs(Math.sin(s * Math.PI)) * 0.022, -0.22)
      m.rotation.z = Math.sin(s * Math.PI) * 0.03
      wake()
    }, onComplete: () => ((m.visible = cast), wake(), r()) })
  })

  // ---------------------------------------------------------------- drawing, only when something changes
  let raf = 0
  let last = 0
  let cost = 8
  let ratio = Math.min(devicePixelRatio, 2)
  let passer = 9
  let alive = true
  const resize = () => {
    const r = cv.parentElement!.getBoundingClientRect()
    size.w = Math.max(1, r.width)
    size.h = Math.max(1, r.height)
    cam.aspect = size.w / size.h
    cam.updateProjectionMatrix()
    gl.setPixelRatio(ratio)
    gl.setSize(size.w, size.h, false)
    const m = reach()
    panX = panT = Math.max(-m, Math.min(m, panT))
    gsap.killTweensOf(eye)
    Object.assign(eye, fit(view))
    place()
    wake()
  }
  glass.getReflectionCamera(cam).layers.enable(1)
  const frameIt = (now: number) => {
    raf = requestAnimationFrame(frameIt)
    if (document.hidden || !alive) return
    const dt = Math.min(0.1, (now - last) / 1000)
    // the air of the room (snow, steam, a second hand) needs far fewer pictures than a move does
    const sliding = view === 'room' && Math.abs(panT - panX) > 0.002
    const calm = !dirty && !sliding && Math.abs(lean.tx - lean.x) + Math.abs(lean.ty - lean.y) < 0.004
    if (calm && (reduced || now - last < Math.max(40, cost * 6))) return
    last = now
    lean.x += (lean.tx - lean.x) * Math.min(1, dt * 5)
    lean.y += (lean.ty - lean.y) * Math.min(1, dt * 5)
    if (sliding && !gsap.isTweening(eye)) {
      panX = reduced ? panT : panX + (panT - panX) * Math.min(1, dt * 14)
      Object.assign(eye, fit('room'))
      place()
      dirty = true
    }
    if (!reduced) {
      const t = now / 1000
      for (let i = 0; i < FLAKES; i++) {
        sp[i * 3 + 1] -= sv[i][0] * dt
        sp[i * 3] += Math.sin(t * 0.8 + sv[i][1]) * 0.012 * dt
        if (sp[i * 3 + 1] < 2) sp[i * 3 + 1] = 2.54
      }
      snow.attributes.position.needsUpdate = true
      ws.rotation.z = -((Math.floor(t) % 60) / 60) * Math.PI * 2
      if (w.mug) steam.forEach((m, i) => {
        const q = (t * 0.28 + i / 3) % 1
        const c = his.g.position
        m.position.set(c.x + Math.sin(t + i * 2) * 0.008 * q, c.y + 0.1 + q * 0.11, c.z)
        m.scale.setScalar(0.6 + q)
        m.quaternion.copy(cam.quaternion)
        ;(m.material as THREE.MeshBasicMaterial).opacity = Math.sin(q * Math.PI) * 0.4
      })
      if (ringing) {
        const p = (t % 3) < 1.1
        cup.position.y = 0.125 + (p ? Math.abs(Math.sin(t * 42)) * 0.006 : 0)
        phone.rotation.z = p ? Math.sin(t * 38) * 0.012 : 0
        dirty = true
      }
      if ((passer -= dt) < 0) {
        passer = 24 + Math.random() * 30
        if (w.dawn < 0.99 && !legs[1].visible) void walk(false)
      }
      if (lean.tx !== lean.x) place()
    }
    dirty = false
    if (shadows) {
      gl.shadowMap.needsUpdate = true
      shadows = false
    }
    const a = performance.now()
    gl.render(scene, cam)
    const ms = performance.now() - a
    cost += (ms - cost) * 0.2
    // a slow machine gets a slightly softer picture instead of a slow one
    if (cost > 26 && ratio > 1) (ratio = Math.max(1, ratio - 0.25)), (cost = 12), resize()
  }
  const lost = (e: Event) => e.preventDefault()
  cv.addEventListener('webglcontextlost', lost)
  cv.addEventListener('webglcontextrestored', () => wake(true))
  set({}, true)
  lightUp()
  resize()
  void go('room', true)
  raf = requestAnimationFrame(frameIt)

  return {
    set, go, hold, carry, drop, poke, walk, resize,
    get view() {
      return view
    },
    at: spotOf,
    pan(px) {
      const m = reach()
      if (!m || view !== 'room') return false
      const t = Math.tan((cam.fov * Math.PI) / 360)
      const per = (2 * ((SHOT.room.h * 1.04) / 2 / t) * t * (size.w / size.h)) / size.w
      panT = Math.max(-m, Math.min(m, panT - px * per))
      wake()
      return true
    },
    seek(id) {
      const s = SPOT[id]
      const m = reach()
      if (!s || !m) return
      panT = Math.max(-m, Math.min(m, s[0][0]))
      if (reduced || view !== 'room') (panX = panT), view === 'room' && (Object.assign(eye, fit('room')), place())
      wake()
    },
    peek(x, y) {
      if (reduced) return
      lean.tx = x
      lean.ty = y
      wake()
    },
    ring(on) {
      ringing = on
      if (!on) (cup.position.y = 0.125), (phone.rotation.z = 0)
      wake()
    },
    lift(up) {
      tw(cup.position, { y: up ? 0.03 : 0.125, x: up ? 0.2 : 0, z: up ? 0.02 : -0.03, duration: 0.45 }, false)
      tw(cup.rotation, { y: up ? 1.1 : 0, duration: 0.45 }, false)
    },
    sheet(on) {
      pinkOn = on
      if (on) {
        sheet.position.set(2.27, 1.24, 0.52)
        sheet.rotation.set(0.12, Math.PI, 0)
      } else sheet.position.copy(sheetHome.p), sheet.rotation.copy(sheetHome.r)
      wake(true)
    },
    offer() {
      tw(sheet.position, { x: 1.95, y: 1.2, z: 0.52, duration: 0.35, ease: 'power2.out' }, false)
    },
    end() {
      alive = false
      cancelAnimationFrame(raf)
      gsap.killTweensOf([eye, clock, day, glowL])
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        gsap.killTweensOf([o.position, o.rotation, o.scale])
        m.geometry?.dispose?.()
        const q = m.material as THREE.Material | THREE.Material[] | undefined
        for (const x of Array.isArray(q) ? q : q ? [q] : []) x.dispose()
      })
      glass.dispose()
      T.forEach((t) => t.dispose())
      gl.dispose()
      cv.removeEventListener('webglcontextlost', lost)
    },
  }
}
