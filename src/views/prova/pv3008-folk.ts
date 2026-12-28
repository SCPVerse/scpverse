// SCP-3008, rebuilt: who is in there. The staff (too tall or too short, arms too long, nothing on the face, the
// shop's own persimmon shirt) and the people who live behind the walls. Same joints, different proportions.
import * as THREE from 'three'
import { Bld, hex, P, type RGB } from './pv3008-kit'
import type { Shop } from './pv3008-shop'

const W1: RGB = [1, 1, 1]
const BLANK = hex('#ecd3bd')
type Part = 'torso' | 'staffTorso' | 'head' | 'arm' | 'fore' | 'hand' | 'bigHand' | 'leg' | 'shin' | 'hip' | 'rosto'
/** Each part hangs from its joint, one metre long, and is stretched to size. */
const MAKE: Record<Exclude<Part, 'rosto'>, (b: Bld) => void> = {
  torso: (b) => b.box(0, 0, 0, 0.36, 0.86, 0.22, W1, 1, 1.16, 1.05).box(0, 0.86, 0, 0.4, 0.1, 0.22, W1, 1, 0.45, 0.7),
  staffTorso: (b) => {
    b.box(0, 0, 0, 0.32, 0.86, 0.22, W1, 1, 1.24, 1.05).box(0, 0.86, 0, 0.4, 0.1, 0.22, W1, 1, 0.4, 0.7)
    b.box(0, 0.62, 0.118, 0.1, 0.3, 0.012, P.cream, 0, 1.5).box(0.115, 0.6, 0.122, 0.1, 0.055, 0.012, P.white).box(0, 0, 0, 0.35, 0.05, 0.245, P.ink)
  },
  head: (b) => b.lathe(0, 0, [[0.06, -0.12], [0.06, 0.02], [0.095, 0.05], [0.125, 0.16], [0.128, 0.26], [0.1, 0.36], [0.05, 0.41], [0.0001, 0.42]], W1, 1, 11, 0.86, 1),
  arm: (b) => b.box(0, -0.5, 0, 0.125, 0.52, 0.13, W1, 1, 1.1).box(0, -1.02, 0, 0.075, 0.54, 0.08, BLANK, 0, 1.2),
  fore: (b) => b.box(0, -1, 0, 0.062, 1.02, 0.066, W1, 1, 1.25),
  hand: (b) => { b.box(0, -0.1, 0, 0.075, 0.12, 0.04, W1, 1).box(0, -0.19, 0.004, 0.07, 0.1, 0.03, W1, 1) },
  bigHand: (b) => {
    b.box(0, -0.15, 0, 0.13, 0.17, 0.045, W1, 1, 0.75)
    for (let i = 0; i < 4; i++) b.at(-0.05 + i * 0.034, -0.14, 0, 0, 0.12, (i - 1.5) * 0.07).box(0, -0.2, 0, 0.026, 0.2, 0.03, W1, 1)
    b.at(0.06, -0.05, 0.01, 0, 0.2, 0.6).box(0, -0.13, 0, 0.028, 0.13, 0.03, W1, 1).at()
  },
  leg: (b) => b.box(0, -1, 0, 0.13, 1.02, 0.15, W1, 1, 1.3, 1.15),
  shin: (b) => b.box(0, -1, 0, 0.1, 1.02, 0.12, W1, 1, 1.25).box(0, -1.02, 0.045, 0.115, 0.13, 0.27, P.ink),
  hip: (b) => b.box(0, -0.12, 0, 0.35, 0.18, 0.225, W1, 1),
}
export interface Who { skin: RGB; hair: RGB; top: RGB; low: RGB; cut: 0 | 1 | 2 | 3; tall: number; old?: boolean; glasses?: boolean }
const face = (b: Bld, w: Who) => {
  const s = w.skin
  const dk: RGB = [s[0] * 0.72, s[1] * 0.66, s[2] * 0.64]
  b.lathe(0, 0, [[0.055, -0.12], [0.056, 0.02], [0.08, 0.035], [0.112, 0.12], [0.12, 0.22], [0.11, 0.33], [0.06, 0.4], [0.0001, 0.41]], s, 0, 12, 0.88, 1)
  for (const x of [-0.042, 0.042]) {
    b.box(x, 0.205, 0.101, 0.04, 0.02, 0.012, P.white).box(x, 0.203, 0.106, 0.018, 0.023, 0.01, P.ink).box(x, 0.242, 0.104, 0.046, 0.011, 0.014, w.hair)
    b.box(x * 2.42, 0.17, -0.005, 0.02, 0.06, 0.04, s)
    if (w.glasses) b.box(x, 0.232, 0.116, 0.062, 0.008, 0.008, P.ink).box(x, 0.19, 0.116, 0.062, 0.006, 0.008, P.ink).box(x + 0.03, 0.19, 0.114, 0.007, 0.05, 0.008, P.ink).box(x - 0.03, 0.19, 0.114, 0.007, 0.05, 0.008, P.ink)
  }
  b.box(0, 0.15, 0.108, 0.03, 0.06, 0.035, s, 0, 0.6, 0.3).box(0, 0.108, 0.098, 0.052, 0.012, 0.014, dk)
  const h = w.hair
  if (w.cut === 0) b.lathe(0, -0.012, [[0.118, 0.27], [0.13, 0.33], [0.085, 0.42], [0.0001, 0.445]], h, 0, 9, 0.92, 1).box(0, 0.12, -0.085, 0.2, 0.2, 0.06, h)
  if (w.cut === 1) b.lathe(0, -0.02, [[0.13, 0.26], [0.137, 0.33], [0.09, 0.43], [0.0001, 0.455]], h, 0, 9, 0.95, 1).box(0, -0.04, -0.085, 0.24, 0.36, 0.09, h, 0, 0.9).box(-0.107, 0.04, -0.02, 0.035, 0.26, 0.12, h).box(0.107, 0.04, -0.02, 0.035, 0.26, 0.12, h)
  if (w.cut === 2) b.lathe(0, -0.01, [[0.118, 0.27], [0.128, 0.33], [0.08, 0.415], [0.0001, 0.43]], h, 0, 9, 0.92, 1).lathe(0, -0.09, [[0.0001, 0.34], [0.07, 0.4], [0.06, 0.48], [0.0001, 0.52]], h, 0, 7).box(0, 0.14, -0.085, 0.2, 0.18, 0.06, h)
  if (w.cut === 3) b.box(0, 0.05, 0.03, 0.17, 0.1, 0.15, h, 0, 1.12, 1.05).box(0, 0.118, -0.09, 0.2, 0.14, 0.05, h)
}
export const PEOPLE: Record<string, Who> = {
  nair: { skin: hex('#8a5a3c'), hair: hex('#d9d3c8'), top: hex('#d98a3a'), low: hex('#4a3a4f'), cut: 2, tall: 1.6, glasses: true },
  rui: { skin: hex('#d6a37e'), hair: hex('#3a2a22'), top: hex('#3f7f74'), low: hex('#3a3b46'), cut: 3, tall: 1.84 },
  yara: { skin: hex('#e6bf98'), hair: hex('#1f1c22'), top: hex('#a83f5e'), low: hex('#40544a'), cut: 1, tall: 1.63 },
  caio: { skin: hex('#5a3a28'), hair: hex('#1a1416'), top: hex('#e9d9b4'), low: hex('#6b4a34'), cut: 0, tall: 1.74 },
  novo: { skin: hex('#c48d68'), hair: hex('#5a3520'), top: hex('#7fa3a0'), low: hex('#4a4550'), cut: 0, tall: 1.72 },
}
/** walk · still (night: facing you) · beat on something · fold up · wave · sit */
export type Pose = 'walk' | 'still' | 'beat' | 'fold' | 'wave' | 'sit' | 'lean'
export class Body {
  root = new THREE.Group()
  readonly j: Record<string, THREE.Object3D> = {}
  t = Math.random() * 9
  k = 0 // how folded
  staff: boolean
  tall: number
  legs: number
  look = 0 // turn of the head
  nod = 0
  private flat: THREE.Mesh
  constructor(shop: Shop, geo: (p: string, make: (b: Bld) => void) => THREE.BufferGeometry, o: { staff: number } | { who: string }) {
    const st = 'staff' in o
    this.staff = st
    const w = st ? null : PEOPLE[o.who]
    // seven bodies, none of them right
    const B = [[2.35, 0.36, 1.5], [1.95, 0.4, 1.32], [2.6, 0.38, 1.38], [1.45, 0.3, 1.5], [2.15, 0.33, 1.6], [1.75, 0.37, 1.2], [2.5, 0.42, 1.3]][st ? o.staff % 7 : 0]
    const T = (this.tall = w ? w.tall : B[0])
    const legL = (this.legs = T * (w ? 0.475 : B[1]))
    const headS = w ? 1 : 0.92 + (T - 1.4) * 0.16
    const torsoL = T - legL - 0.42 * headS - 0.02
    const armL = w ? T * 0.42 : T * 0.42 * B[2] * 0.86
    const wide = w ? 1 : 0.92 + (T - 1.4) * 0.22
    const mt = (c: RGB) => shop.tinted(c, { ao: 0, rim: st ? 1 : 0.35 })
    const add = (to: THREE.Object3D, part: Part, c: RGB, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(part === 'rosto' ? geo(`rosto-${(o as { who: string }).who}`, (b) => face(b, w!)) : geo(part, MAKE[part]), mt(c))
      m.scale.set(sx, sy, sz)
      to.add(m)
      return m
    }
    const joint = (n: string, to: THREE.Object3D, x: number, y: number, z = 0) => {
      const g = new THREE.Group()
      g.position.set(x, y, z)
      to.add(g)
      return (this.j[n] = g)
    }
    const top = w ? w.top : P.persimmon
    const low = w ? w.low : P.bottle
    const skin = w ? w.skin : BLANK
    const hip = joint('hip', this.root, 0, legL)
    add(hip, 'hip', low, wide, 1, wide)
    const chest = joint('chest', hip, 0, 0)
    add(chest, w ? 'torso' : 'staffTorso', top, wide, torsoL / 0.96, wide)
    const head = joint('head', chest, 0, torsoL + 0.06 * headS)
    const hd = add(head, w ? 'rosto' : 'head', skin, headS, headS, headS)
    hd.position.y = 0.02
    for (const s of [-1, 1]) {
      const n = s < 0 ? 'L' : 'R'
      const sh = joint(`arm${n}`, chest, s * 0.255 * wide, torsoL * 0.93)
      add(sh, 'arm', top, wide, armL * 0.5, wide)
      const el = joint(`fore${n}`, sh, 0, -armL * 0.5)
      add(el, 'fore', skin, wide, armL * 0.5, wide)
      const ha = joint(`hand${n}`, el, 0, -armL * 0.5)
      add(ha, w ? 'hand' : 'bigHand', skin, 1, 1, 1)
      if (!w) ha.scale.setScalar(0.85 + T * 0.16)
      const lg = joint(`leg${n}`, hip, s * 0.1 * wide, -0.06)
      add(lg, 'leg', low, wide, (legL - 0.06) * 0.5, wide)
      const kn = joint(`shin${n}`, lg, 0, -(legL - 0.06) * 0.5)
      add(kn, 'shin', low, wide, (legL - 0.06) * 0.5, 1)
    }
    this.flat = new THREE.Mesh(shop.geo('dobrado'), shop.main)
    this.flat.visible = false
    this.root.add(this.flat)
  }
  /** Something to hold in the right hand (a lantern). */
  give(m: THREE.Object3D) {
    m.position.set(0, -0.5, 0.02)
    this.j.handR.add(m)
  }
  pose(p: Pose, dt: number, v = 1) {
    const j = this.j
    this.t += dt * (p === 'walk' ? 2.1 + v * 2.2 : p === 'beat' ? 5.2 : 1)
    const t = this.t
    const s = Math.sin(t)
    const c = Math.cos(t)
    // every joint eases to its target, so changes of mind look like a body
    const to = (n: string, x: number, y = 0, z = 0, k = 9) => {
      const r = j[n].rotation
      const a = Math.min(1, dt * k)
      r.x += (x - r.x) * a
      r.y += (y - r.y) * a
      r.z += (z - r.z) * a
    }
    const w = this.staff ? 0.62 : 0.55
    j.hip.position.y = this.legs
    if (p === 'walk') {
      to('legL', s * w, 0, 0, 30)
      to('legR', -s * w, 0, 0, 30)
      to('shinL', Math.max(0, c) * 0.8, 0, 0, 30)
      to('shinR', Math.max(0, -c) * 0.8, 0, 0, 30)
      to('armL', -s * (this.staff ? 0.34 : 0.45), 0, -0.07, 20)
      to('armR', s * (this.staff ? 0.34 : 0.45), 0, 0.07, 20)
      to('foreL', this.staff ? -0.12 : -0.35)
      to('foreR', this.staff ? -0.12 : -0.35)
      to('chest', this.staff ? 0.07 + v * 0.05 : 0.03, s * 0.09, s * (this.staff ? 0.05 : 0.02))
      j.hip.position.y -= Math.abs(s) * 0.035
    } else if (p === 'beat') {
      const a = Math.max(0, s)
      const b = Math.max(0, -s)
      to('armL', -1.5 - a * 0.9, 0, 0.1, 22)
      to('armR', -1.5 - b * 0.9, 0, -0.1, 22)
      to('foreL', -0.5 + a * 0.4, 0, 0, 22)
      to('foreR', -0.5 + b * 0.4, 0, 0, 22)
      to('chest', 0.16 + Math.abs(s) * 0.08, s * 0.1)
      for (const n of ['legL', 'legR']) to(n, n === 'legL' ? -0.25 : 0.22)
      to('shinL', 0.2)
      to('shinR', 0.1)
    } else if (p === 'sit') {
      j.hip.position.y = 0.5
      for (const n of ['L', 'R']) {
        to(`leg${n}`, -1.5, 0, n === 'L' ? -0.08 : 0.08)
        to(`shin${n}`, 1.5)
        to(`arm${n}`, -0.55 + (n === 'R' ? Math.max(0, Math.sin(t * 0.7)) * 0.4 : 0), 0, n === 'L' ? -0.1 : 0.1)
        to(`fore${n}`, -0.9)
      }
      to('chest', 0.08 + Math.sin(t * 0.9) * 0.02)
    } else if (p === 'wave') {
      to('armR', -2.7 + Math.sin(t * 6) * 0.3, 0, -0.3)
      to('foreR', -0.4 + Math.sin(t * 6) * 0.4)
      to('armL', -0.2, 0, -0.1)
      for (const n of ['legL', 'legR', 'shinL', 'shinR']) to(n, 0)
      to('chest', 0.1)
    } else if (p === 'lean') {
      for (const n of ['L', 'R']) {
        to(`arm${n}`, -1.5, 0, 0)
        to(`fore${n}`, -0.15)
      }
      to('legL', -0.5)
      to('legR', 0.4)
      to('shinL', 0.4)
      to('shinR', 0.1)
      to('chest', 0.3 + Math.sin(t * 3) * 0.02)
    } else {
      for (const n of ['L', 'R']) {
        to(`leg${n}`, 0)
        to(`shin${n}`, 0)
        to(`arm${n}`, 0.02, 0, n === 'L' ? -0.05 : 0.05, 4)
        to(`fore${n}`, -0.05, 0, 0, 4)
      }
      to('chest', Math.sin(t * 0.8) * 0.012, 0, 0, 4)
    }
    j.head.rotation.y += (this.look - j.chest.rotation.y - j.head.rotation.y) * Math.min(1, dt * 3.4)
    j.head.rotation.x += (this.nod - j.head.rotation.x) * Math.min(1, dt * 4)
    j.head.rotation.z = this.staff && p === 'still' ? Math.sin(t * 0.31) * 0.09 : 0
    // gives way at every joint, one after the other, and ends as a parcel
    if (p === 'fold' || this.k > 0) {
      const k = this.k
      const a = Math.min(1, k * 2.2)
      const b = Math.max(0, Math.min(1, k * 2.2 - 0.7))
      j.hip.position.y = this.legs * (1 - a * 0.9) + 0.06
      for (const n of ['L', 'R']) {
        j[`leg${n}`].rotation.x = -a * 1.5
        j[`shin${n}`].rotation.x = a * 2.9
        j[`arm${n}`].rotation.x = -b * 1.4
        j[`fore${n}`].rotation.x = -b * 2.6
      }
      j.chest.rotation.x = b * 1.55
      j.head.rotation.x = b * 1.2
      const end = k > 0.93
      this.flat.visible = end
      j.hip.visible = !end
      j.hip.scale.set(1, 1 - Math.max(0, k - 0.75) * 2.4, 1)
    } else if (!j.hip.visible) {
      j.hip.visible = true
      this.flat.visible = false
      j.hip.scale.set(1, 1, 1)
    }
  }
}
/** Your own two arms, seen from your eyes. */
export class Hands {
  root = new THREE.Group()
  private a: THREE.Group[] = []
  private sleeves: THREE.Mesh[] = []
  lamp = new THREE.Group()
  constructor(private shop: Shop, geo: (p: string, make: (b: Bld) => void) => THREE.BufferGeometry) {
    for (const s of [-1, 1]) {
      const g = new THREE.Group()
      const mk = (n: string, make: (b: Bld) => void, c: RGB) => {
        const m = new THREE.Mesh(geo(n, make), shop.tinted(c, { ao: 0 }))
        g.add(m)
        return m
      }
      // the arm comes from the bottom of the screen and ends in an open hand
      this.sleeves.push(mk('manga', (b) => b.box(0, 0, 0.1, 0.1, 0.1, 0.62, W1, 1).box(0, 0.0, -0.21, 0.108, 0.108, 0.05, [0.85, 0.85, 0.85], 1), P.teal))
      mk('palma', (b) => {
        b.box(0, 0.015, -0.29, 0.062, 0.062, 0.14, W1, 1).at(0, 0.03, -0.37, 0, -0.95).box(0, 0, 0, 0.088, 0.095, 0.036, W1, 1)
        for (let i = 0; i < 4; i++) b.box(-0.033 + i * 0.022, 0.09, 0.002, 0.018, 0.075 - Math.abs(i - 1.6) * 0.008, 0.024, W1, 1)
        b.at()
      }, hex('#c78f6c')).scale.x = 1
      mk('polegar', (b) => b.at(0.026, 0.036, -0.378, 0, -0.95, -0.62).box(0, 0, 0, 0.032, 0.046, 0.032, W1, 1, 0.8).at(0.049, 0.055, -0.4045, 0, -0.95, -0.28).box(0, -0.004, 0, 0.0245, 0.042, 0.027, W1, 1, 0.8).at(), hex('#c78f6c')).scale.x = -s
      this.a.push(g)
      this.root.add(g)
    }
    this.lamp.add(new THREE.Mesh(shop.geo('lampiao'), shop.tinted([1, 1, 1], { ao: 0 })))
    this.lamp.visible = false
    this.root.add(this.lamp)
  }
  /** 0 your own clothes · 1 a badge of theirs · 2 their sleeves */
  wear(n: number) {
    this.sleeves.forEach((m) => (m.material = this.shop.tinted(n > 1 ? P.persimmon : P.teal, { ao: 0 })))
  }
  private k = { lean: 0, hold: 0, lamp: 0 }
  update(dt: number, o: { lean: number; hold: boolean; lamp: boolean; bob: number; push: number; t: number; half: number; wide: number; back: number }) {
    const e = (a: number, b: number, v = 8) => a + (b - a) * Math.min(1, dt * v)
    const k = this.k
    k.lean = e(k.lean, o.lean)
    k.hold = e(k.hold, o.hold ? 1 : 0)
    k.lamp = e(k.lamp, o.lamp && !o.hold && o.lean < 0.5 ? 1 : 0, 6)
    const up = Math.max(k.lean, k.hold)
    // half: how wide the view is one metre away. On a phone the hands come closer together.
    const in2 = Math.min(1, o.half / 0.62)
    const lx = Math.min(0.4, o.half * 0.6)
    const sway = Math.sin(o.t * 1.9) * 0.035 + o.bob
    this.a.forEach((g, i) => {
      const s = i ? 1 : -1
      const held = i === 1 && k.lamp > up
      g.visible = held ? k.lamp > 0.02 : up > 0.02
      if (held) {
        // an upright fist under the lantern
        g.scale.setScalar(1)
        g.position.set(lx + 0.02, -0.92 + k.lamp * 0.16 + o.bob, -0.74)
        g.rotation.set(1.22, 0, 0.1 + sway)
        return
      }
      // carrying: the palms go to the sides of the thing, however wide it is
      // on a phone the hands are drawn smaller, so the thumbs do not cross
      const sz = 0.62 + 0.38 * in2
      g.scale.setScalar(sz)
      const apart = Math.max(0.15, 0.25 * in2)
      const x = s * (apart + k.hold * (o.wide - apart))
      const y = -0.62 + up * (k.hold > k.lean ? 0.17 : 0.44) + o.bob * 0.6
      // leaning: the palms lie flat on the furniture
      const z = -0.34 - k.lean * (o.back - 0.47 + (1 - sz) * 0.42) + (o.push > 0 ? Math.sin(o.t * 31 + i) * 0.004 * o.push : 0)
      g.position.set(x, y, z)
      g.rotation.set(0.12 + k.lean * 0.12, s * (0.1 + k.hold * 0.06), 0)
    })
    this.lamp.visible = k.lamp > 0.03
    this.lamp.position.set(lx, -0.66 + k.lamp * 0.2 + o.bob, -0.88)
    this.lamp.rotation.set(0, 0.4, sway)
    this.lamp.scale.setScalar(0.58)
  }
}
