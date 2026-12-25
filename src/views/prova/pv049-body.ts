// How everything in the cell moves: his body, his two hands, yours, the pen, and what goes in and out of the bag.
// Nothing is drawn here, so a test can run it without a browser and measure that no hand ever passes through a thing.
import * as THREE from 'three'
import { Hand, HIS, SHAPES, YOURS, type Shape } from './pv049-hand'
import { EDGE, TOP, WIDE, type Layout, type Pose, type V3 } from './pv049-table'

export const LU = 0.36
export const LF = 0.35
const REACH = LU + LF - 0.006
const Z = new THREE.Vector3(0, 0, 1)
const damp = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

export interface Arm { u: THREE.Group; f: THREE.Group; side: 1 | -1; el: THREE.Vector3 }
/** Something that lives in the bag: plates, food, the notebook. t: 0 inside, 1 in its place. */
export interface Thing { id: string; o: THREE.Group; n: number; t: number; rot: V3; delay: number }
/** The order in which things leave the bag; they go back the other way round, one at a time. */
const THINGS: [string, number, V3][] = [['plate', 1, [0, 0, 0]], ['cracker', 1, [0, 0, 0]], ['cheese', 2, [0, 0.9, 0]], ['rod', 3, [0.02, 0, 0.1]], ['pork', 4, [0, 0.12, 0]], ['book', 0, [0, 0.12, 0]]]

export class Body {
  L: Layout = WIDE
  readonly doc = new THREE.Group()
  readonly trunk = new THREE.Group()
  readonly head = new THREE.Group()
  /** His left hand, on your right: it counts. His right hand writes. */
  readonly count = new Hand(HIS, false)
  readonly write = new Hand(HIS, true)
  readonly mine = [new Hand(YOURS, false), new Hand(YOURS, true)]
  readonly arms: [Arm, Arm]
  readonly sleeves: THREE.Group[] = [new THREE.Group(), new THREE.Group()]
  readonly quill = new THREE.Group()
  readonly things: Thing[]
  readonly bits: Record<string, THREE.Group> = { cheese: new THREE.Group(), pork: new THREE.Group(), cracker: new THREE.Group() }
  readonly lay = [0, 0, 0, 0, 0]
  /** True on the frame in which a finger lands on the wood, or leaves it. */
  tapped = 0
  held = true
  breath = 0
  br = 0
  phase = 0
  fwd = 0
  tilt = 0
  yaw = 0
  pitch = 0
  ill = 0
  show = 0
  btn = 0
  back = 0
  writing = 0
  /** Where the bag stands now. */
  readonly bag: V3 = [...WIDE.aside]
  /** The notebook is on your side of the table. */
  given = false
  t = 0
  /** Where his eyes go. */
  readonly gaze = new THREE.Vector3(0, 0, 1)
  private readonly wr = new THREE.Vector3(-0.1, 0.9, -0.1)
  private readonly fr = new THREE.Vector3(0.25, 0.84, -0.12)
  private readonly grip: { at: THREE.Vector3; dir: THREE.Vector3 }
  private readonly idleY: number
  private readonly fistY: number
  private readonly mineY: number
  private readonly showY: number
  private penK = 1
  private readonly v = Array.from({ length: 6 }, () => new THREE.Vector3())
  private readonly m = new THREE.Matrix4()
  private readonly q = new THREE.Quaternion()
  private readonly e = new THREE.Euler(0, 0, 0, 'YXZ')
  constructor() {
    this.trunk.position.y = 0.72
    this.doc.add(this.trunk)
    this.head.position.set(0, 0.76, 0.03)
    this.trunk.add(this.head)
    const arm = (side: 1 | -1): Arm => ({ u: new THREE.Group(), f: new THREE.Group(), side, el: new THREE.Vector3() })
    this.arms = [arm(-1), arm(1)]
    this.things = THINGS.map(([id, n, rot]) => ({ id, n, rot, o: new THREE.Group(), t: id === 'book' ? 1 : 0, delay: 0 }))
    // how high the wrist sits when each hand lies on the wood
    const height = (h: Hand, s: Shape, e: [number, number, number]) => {
      h.root.position.set(0, 0, 0)
      h.root.quaternion.setFromEuler(this.e.set(...e))
      h.bend(s, 1)
      return -h.depth() + 0.0015
    }
    this.fistY = height(this.count, SHAPES.fist, [0.1, -0.16, 0])
    this.idleY = height(this.write, SHAPES.loose, [0.08, 0.2, 0])
    this.mineY = height(this.mine[1], SHAPES.yours, [0.02, 0, 0])
    this.showY = height(this.mine[1], SHAPES.palm, [0.06, 0, Math.PI])
    this.write.root.quaternion.setFromEuler(this.e.set(0.46, 0.5, 0.62))
    this.write.bend(SHAPES.pen, 1)
    this.grip = this.write.pinch()
    this.count.bend(SHAPES.fist, 1)
    this.mine.forEach((h) => h.bend(SHAPES.yours, 1))
    this.sleeves.forEach((s, i) => this.mine[i].root.add(s))
  }
  thing(id: string) { return this.things.find((x) => x.id === id)! }
  /** Two-bone arm. When the hand is a little too far the shoulder goes with it, as shoulders do. */
  private solve(a: Arm, hand: Hand) {
    const wrist = hand.root.position
    const [s, d, pole] = this.v
    s.set(a.side * 0.235, 0.55, 0).applyMatrix4(this.trunk.matrixWorld)
    d.copy(wrist).sub(s)
    let D = d.length()
    d.normalize()
    if (D > REACH) (s.addScaledVector(d, D - REACH), D = REACH)
    const cosA = (LU * LU + D * D - LF * LF) / (2 * LU * D)
    pole.set(a.side * 0.75, -0.8, -0.2)
    pole.addScaledVector(d, -pole.dot(d)).normalize()
    const A = Math.acos(Math.max(-1, Math.min(1, cosA)))
    a.el.copy(s).addScaledVector(d, Math.cos(A) * LU).addScaledVector(pole, Math.sin(A) * LU)
    a.u.position.copy(s)
    a.u.quaternion.setFromUnitVectors(Z, pole.copy(a.el).sub(s).normalize())
    a.f.position.copy(a.el)
    a.f.quaternion.setFromUnitVectors(Z, pole.copy(wrist).sub(a.el).normalize())
    hand.follow(pole)
  }
  /** Where a thing is on its way out of the bag: up, over the front of the table, and down. */
  private travel(x: Thing, to: V3) {
    const k = x.t
    const b = this.bag
    x.o.visible = k > 0.02
    // the notebook is also handed over: it slides to you and turns round
    if (x.id === 'book' && this.given) {
      const w = smooth(1 - k)
      x.o.position.set(to[0] * (1 - w), to[1] + Math.sin(w * Math.PI) * 0.1, to[2] + (0.4 - to[2]) * w)
      x.o.rotation.set(0, 0.12 + w * Math.PI, 0)
      x.o.scale.setScalar(1)
      return
    }
    const p = x.o.position
    if (x.id === 'rod') {
      p.set(b[0], TOP + 0.15, b[2]).lerp(this.v[3].set(...to), smooth(k))
      p.y += Math.sin(Math.min(1, k) * Math.PI) * 0.3
    } else {
      const [a, c, d, e, f] = this.v.slice(1)
      a.set(b[0], TOP + 0.2, b[2])
      c.set(b[0] + 0.03, TOP + 0.42, b[2] + 0.12)
      d.set(to[0] * 0.55 + b[0] * 0.45, TOP + 0.46, 0.42)
      e.set(to[0], TOP + 0.3, Math.max(to[2], 0.2) + 0.1)
      f.set(...to)
      const seg = [a, c, d, e, f]
      const u = Math.min(3.9999, smooth(k) * 4)
      const i = Math.floor(u)
      const w = u - i
      const at = (j: number) => seg[Math.max(0, Math.min(4, j))]
      // Catmull-Rom, and straight down at the end
      for (const c3 of ['x', 'y', 'z'] as const) {
        const [p0, p1, p2, p3] = [at(i - 1)[c3], at(i)[c3], at(i + 1)[c3], at(i + 2)[c3]]
        p[c3] = 0.5 * (2 * p1 + (p2 - p0) * w + (2 * p0 - 5 * p1 + 4 * p2 - p3) * w * w + (3 * p1 - p0 - 3 * p2 + p3) * w * w * w)
      }
      p.y = Math.max(p.y, to[1])
    }
    x.o.scale.setScalar(0.1 + 0.9 * smooth(k * 2.4))
    x.o.rotation.set(x.rot[0] * k, x.rot[1] * k + (1 - k) * 1.2, x.rot[2] * k + (x.id === 'rod' ? (1 - k) * 0.5 : 0))
  }
  step(dt: number, pose: Pose, reduced: boolean, look: number[] = [0, 0], eye?: THREE.Vector3) {
    this.t += dt
    const t = this.t
    const mood = pose.mood
    const pace = (s: number) => (reduced ? 1 : 1 - Math.exp(-dt * s))
    const L = this.L
    const has = (id: string) => this.thing(id)
    this.breath = damp(this.breath, mood === 'breath' ? 1 : mood === 'glove' || mood === 'ill' ? 0.55 : mood === 'near' ? 0.4 : 0, pace(1.4))
    this.phase += dt * (1.15 + this.breath * 2)
    const br = (this.br = reduced ? this.breath * 0.7 : Math.sin(this.phase))
    // how he sits: he leans from the hip, behind the edge of the table
    this.fwd = damp(this.fwd, mood === 'near' ? 1 : mood === 'glove' ? 0.8 : mood === 'ill' ? 1.5 : mood === 'hands' ? 0.4 : 0, pace(2))
    this.tilt = damp(this.tilt, mood === 'still' ? 0.42 : mood === 'near' ? -0.16 : mood === 'hands' ? 0.1 : mood === 'ill' ? 0.2 : reduced ? -0.04 : -0.04 + Math.sin(t * 0.31) * 0.04, pace(2.6))
    this.ill = damp(this.ill, mood === 'ill' ? 1 : 0, pace(1.4))
    this.doc.position.set(0, this.ill * 0.04, -0.7)
    this.trunk.rotation.x = 0.13 + this.fwd * 0.34 + br * (0.004 + this.breath * 0.022)
    this.trunk.position.y = 0.72 + br * (0.003 + this.breath * 0.012)
    // where he looks: the page, your hands, or you
    const book = has('book')
    const penOK = pose.book && book.t > 0.97
    const down = mood === 'hands' || mood === 'glove'
    const reads = pose.writes && penOK && mood === 'calm' && (this.writing > 0 || (pose.focus !== 'face' && Math.sin(t * 0.5) > -0.35))
    this.yaw = damp(this.yaw, mood === 'still' ? 0.16 : reads ? -0.3 : down ? 0.02 : 0.2 + look[0] * 0.14 - this.fwd * 0.18, pace(3))
    this.pitch = damp(this.pitch, reads ? 0.26 : down ? 0.34 - this.fwd * 0.2 : -0.04 - look[1] * 0.06 - this.fwd * 0.3, pace(3))
    this.head.rotation.set(this.pitch, this.yaw, this.tilt, 'YXZ')
    this.doc.updateMatrixWorld(true)
    const g = this.v[5]
    if (reads) g.set(L.book[0], TOP, 0.02)
    else if (down) g.set(0, TOP, 0.55)
    else if (eye) g.copy(eye)
    else g.set(0, 1.6, 1.5)
    g.applyMatrix4(this.m.copy(this.head.matrixWorld).invert()).sub(this.v[4].set(0, 0.08, 0.09)).normalize()
    g.z = Math.max(g.z, 0.62)
    this.gaze.lerp(g.normalize(), pace(9)).normalize()

    // ---- things in and out of the bag, never two crossing
    if (book.t > 0.99) this.given = false
    if (!pose.book && pose.view === 'book') this.given = true
    else if (pose.meal) this.given = false
    const inHand = (pose.meal && !this.held) || this.things.some((x) => x.id !== 'rod' && !(x.id === 'book' && this.given) && x.t > 0.01 && x.t < 0.99) || (pose.book && book.t < 0.5 && !this.given)
    for (let i = 0; i < 3; i++) this.bag[i] = damp(this.bag[i], (inHand ? L.bag : L.aside)[i], pace(3.4))
    const bagHere = Math.hypot(this.bag[0] - L.bag[0], this.bag[2] - L.bag[2]) < 0.02
    let wait = 0
    const out = this.things.filter((x) => x.id !== 'rod')
    const busy = out.some((x) => x.id !== 'book' && x.t > 0.03)
    for (const x of this.things) {
      const want = x.id === 'book' ? (pose.book && !busy ? 1 : 0) : pose.bag >= x.n && (pose.meal || x.id === 'rod') && (x.id === 'rod' || book.t < 0.03) ? 1 : 0
      if (reduced) x.t = x.id === 'book' ? (pose.book ? 1 : 0) : pose.bag >= x.n && (pose.meal || x.id === 'rod') ? 1 : 0
      // the notebook stays until the pen is back in the well
      else if (x.id === 'book' && !want && this.held) continue
      else if (x.t !== want) {
        if (x.id !== 'rod' && wait++) continue // one at a time
        if (!bagHere && !(x.id === 'book' && this.given)) continue
        // his writing hand is out of the way before the notebook moves
        if (x.id === 'book' && (this.wr.z > -0.235 || this.wr.y < TOP + 0.16)) continue
        const v = want ? 1.15 : 2.6
        x.t = want ? Math.min(1, x.t + dt * v) : Math.max(0, x.t - dt * v)
      }
    }
    for (const x of this.things) this.travel(x, x.id === 'rod' ? [-0.98, 0, -1.3] : (L[x.id as 'cheese' | 'book'] as V3))
    for (const [id, o] of Object.entries(this.bits)) o.visible = pose.ate === id && has('plate').t > 0.97
    const plate = has('plate').o.position
    Object.values(this.bits).forEach((o) => o.position.copy(plate))

    // ---- the counting hand
    const [cx, cz] = L.count[mood]
    const to = this.v[4].set(cx, TOP + this.fistY, cz)
    if (mood === 'ill') to.y = TOP + 0.25
    if (mood !== 'ill' && this.fr.y > TOP + this.fistY + 0.03 && Math.hypot(this.fr.x - cx, this.fr.z - cz) > 0.006) to.y = this.fr.y
    this.fr.lerp(to, pace(mood === 'ill' ? 1.5 : 2.4))
    this.count.root.position.copy(this.fr)
    const up = Math.max(0, Math.min(1, (this.fr.y - TOP - this.fistY) / 0.2))
    this.count.root.quaternion.setFromEuler(this.e.set(0.1 - up * 0.42, -0.16 - up * 0.1, 0, 'YXZ'))
    this.tapped = 0
    for (let i = 0; i < 5; i++) {
      const want = i < pose.f ? 1 : 0
      const was = this.lay[i]
      if (reduced) this.lay[i] = want
      else if (was !== want) {
        // they open thumb first and close little finger first, one after the other
        const free = want ? i === 0 || this.lay[i - 1] > 0.75 || pose.f <= i - 1 : i === 4 || this.lay[i + 1] < 0.25
        if (free) this.lay[i] = want ? Math.min(1, was + dt * 1.7) : Math.max(0, was - dt * 1.9)
        if (this.lay[i] !== was && this.lay[i] === want) this.tapped = want ? 1 : -1
      }
    }
    // when it rises, open, it reaches; until then the fingers lie on the wood
    if (mood === 'ill') this.count.bend(SHAPES.reach, pace(3.2))
    else this.count.bend(SHAPES.fist, pace(9), this.lay, TOP + 0.001)
    this.count.root.updateMatrixWorld(true)

    // ---- the writing hand: page, well or rest
    const grip = this.v[4]
    const s = this.writing > 0 && !reduced ? 1 : 0
    this.writing = Math.max(0, this.writing - dt)
    const pen = penOK
    const Q = this.q.setFromEuler(this.e.set(0.46, 0.5, 0.62, 'YXZ'))
    const nibOff = this.v[3].copy(this.grip.dir).multiplyScalar(-0.034).add(this.grip.at).applyQuaternion(Q)
    let shape: Shape = SHAPES.pen
    const well = L.well
    if (reduced) this.held = !!pose.book
    if (pen && this.held) {
      // nib on the page; in the air when he stops
      const stop = mood === 'calm' ? 0 : mood === 'still' ? 0.12 : 0.035
      grip.set(L.book[0] + 0.045 + s * (((t * 0.35) % 1) * 0.09 - 0.045), TOP + 0.036 + stop + s * Math.abs(Math.sin(t * 15)) * 0.003, -0.005 + s * Math.sin(t * 11) * 0.005)
      grip.sub(nibOff)
    } else if (pen || this.held) {
      grip.set(well[0], TOP + 0.05, well[2]).sub(nibOff)
      if (this.wr.distanceTo(grip) < 0.012) this.held = pen
      else if (Math.hypot(this.wr.x - grip.x, this.wr.z - grip.z) > 0.03) grip.y += 0.07 // over, then down
    } else {
      // while the notebook is on its way he keeps the hand up, close to himself
      const moving = book.t > 0.01 || pose.book
      grip.set(L.idle[0], TOP + this.idleY + (moving ? 0.17 : 0), L.idle[1] - (moving ? 0.05 : 0))
      shape = SHAPES.loose
      Q.setFromEuler(this.e.set(0.08, 0.2, 0, 'YXZ'))
    }
    // it travels above whatever lies between
    const gap = Math.hypot(this.wr.x - grip.x, this.wr.z - grip.z)
    if (gap > 0.07 && !reduced) grip.y = Math.max(grip.y, TOP + 0.17)
    this.wr.lerp(grip, pace(s ? 9 : 5.5))
    this.write.root.position.copy(this.wr)
    this.write.root.quaternion.slerp(Q, pace(6))
    this.write.bend(shape, pace(7))
    // the pen belongs to the fingers that hold it
    const q = this.quill
    if (this.held) {
      this.penK = 1
      const G = this.write.pinch()
      q.position.copy(this.v[2].copy(G.dir).multiplyScalar(-0.034).add(G.at).applyQuaternion(this.write.root.quaternion).add(this.wr))
      q.quaternion.setFromUnitVectors(this.v[1].set(0, 1, 0), G.dir.applyQuaternion(this.write.root.quaternion).normalize())
    } else {
      this.penK = damp(this.penK, 0, pace(10))
      q.position.lerp(this.v[2].set(well[0], TOP + 0.022, well[2]), 1 - this.penK)
      q.quaternion.slerp(this.m2q(), 1 - this.penK)
    }
    this.solve(this.arms[0], this.write)
    this.solve(this.arms[1], this.count)

    // ---- your hands
    this.show = damp(this.show, pose.mine === 'show' ? 1 : 0, pace(4))
    this.btn = damp(this.btn, pose.mine === 'button' ? 1 : 0, pace(5))
    this.back = damp(this.back, pose.view === 'back' ? 1 : 0, pace(3))
    this.mine.forEach((h, i) => {
      const sd = i ? 1 : -1
      const b = i ? this.btn : 0
      const lift = Math.sin(this.show * Math.PI) * 0.075 + Math.sin(b * Math.PI) * 0.05
      const y = TOP + damp(this.mineY, this.showY, smooth(this.show))
      const p = h.root.position.set(sd * (0.105 + this.show * 0.018 + Math.sin(this.show * Math.PI) * 0.012), y + lift, 0.585 - this.show * 0.02 + this.back * 0.14 * (1 - b))
      if (b > 0.001) p.lerp(this.v[4].set(L.btn[0] - 0.012, TOP + 0.098, L.btn[2] + 0.115), smooth(b)).setY(Math.max(p.y, TOP + this.mineY + lift))
      // fingers away from you, and the palm turns up by way of the thumb
      const yaw = Math.PI - sd * (0.13 + b * 0.0)
      h.root.quaternion.setFromEuler(this.e.set(0.02 + b * 0.16 + this.show * 0.04, yaw, sd * Math.PI * smooth(this.show), 'YXZ'))
      const sh = this.show > 0.5 ? SHAPES.palm : b > 0.5 ? SHAPES.loose : SHAPES.yours
      h.bend(sh, pace(6))
      h.follow(this.v[4].set(-sd * 0.12, -0.1, -1))
      h.root.visible = pose.view !== 'door' && pose.view !== 'out'
    })
  }
  private readonly wellQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.32, 0, 0.3))
  private m2q() { return this.wellQ }
}
export { EDGE }
