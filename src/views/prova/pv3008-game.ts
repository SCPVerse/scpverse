// SCP-3008, rebuilt: three days and three nights inside. The story is a script that waits for things to happen
// (chapters below); everything else, walking, carrying, staff, walls, is the same all day long.
// step() never draws, so a test can run an hour of it in a second.
import * as THREE from 'three'
import { cap } from '../../ui/captions'
import { backdrop, Bld, model, paint, PTS, ROW, ground, keep, sweepUp, U, P, type Kind, type RGB } from './pv3008-kit'
import { CH, piece, Shop, solid, type Block, type Field, type Piece } from './pv3008-shop'
import { Body, Hands, type Pose } from './pv3008-folk'
import { BULBS, DOOR, first, MARKS, MARKS2, PHONES, PILE, ROOM, second, third, TOWN, WEAK } from './pv3008-plans'
import { both, DUSK, line, thing, T, type CC, type Say, type Who, type Words } from './pv3008-words'
import * as A from './pv3008-sound'
import { Feet, walker, type Walker } from './pv3008-walk'
import { fovOf, near, type Mark, type Step } from '../../ui/look'
import type { Lang } from '../../i18n'
import type { Eve } from './pv3008-dinner-words'

export type Cp = 'd1' | 'n1' | 'd2' | 'x2' | 'n2' | 'd3' | 'n3'
export interface Save { cp: Cp; loose: [Kind, number, number, number, RGB, string?][]; fed: boolean; folded: number; caught: number; calm?: boolean; /** Only the chapter kept behind ?cap=1 writes this one. */ eve?: Eve }
export type End = 'out' | 'town' | 'staff'
export interface Ui {
  say(who: Who, text: string, key: string): number
  hush(): void
  /** The dots on what can be used, and what the crosshair is on. */
  tags(t: Mark[], aim: { text: string; far: boolean } | null): void
  paper(k: 'note' | 'p1' | 'p2' | 'p3', done: () => void): void
  dark(k: number, warm?: boolean): void
  wake(cp: Cp, why: string, mark: number, again: () => void): void
  end(e: End): void
  save(s: Save): void
  night(on: boolean): void
}
export interface Act { id: string; x: number; y: number; z: number; text: string; r: number; run(): void; from?: [number, number]; far?: boolean; w?: number; /** Named at the edge of the picture from anywhere, when it is out of it. */ edge?: boolean; /** The furniture itself, when there is one: the whole of it answers to the crosshair. */ p?: Piece }
export interface Staff extends Walker { b: Body; mode: 'off' | 'roam' | 'still' | 'come' | 'beat' | 'rest' | 'fold' | 'leave' | 'grab'; v: number; t: number; say: number; at: Block | null; foot: number; to: [number, number] | null; idle: number; poke: number; wake: number; stand: [number, number] | null; keep: number }
export interface Folk extends Walker { id: string; b: Body; pose: Pose; /** Looks there instead of at you. */ eye?: { x: number; z: number }; /** Where it is going; the corners on the way are its trail. */ to: [number, number][] | null; v: number; then?: Pose; look: boolean; y: number }
export type Wait = number | (() => boolean)
export type Script = Generator<Wait, void, unknown>

const TAU = Math.PI * 2
const turn = (a: number, b: number) => ((((b - a) % TAU) + TAU * 1.5) % TAU) - Math.PI
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const dist = (a: { x: number; z: number }, x: number, z: number) => Math.hypot(a.x - x, a.z - z)
export const EYE = 1.6

export class Game {
  scene = new THREE.Scene()
  cam = new THREE.PerspectiveCamera(66, 1, 0.06, 150)
  shop: Shop
  gl: THREE.WebGLRenderer
  me = { x: 0, z: 2.4, yaw: 0, pitch: 0, vx: 0, vz: 0, bob: 0, steps: 0 }
  /** What the hands ask for in this step: seconds of full pace, to the right and ahead. */
  hand: Step = { x: 0, y: 0, moving: false, run: false }
  /** How far from the crosshair a thing may be and still answer, in radians. Fingers and bare keys get more. */
  reach = 0.5
  /** What the feet and the eyes make of a load: how fast, how far apart the steps, how much the head dips. 1 changes nothing. */
  protected heft = 1
  protected stride = 1.55
  protected sway = 1
  /** What the staff who stand still turn to, when it is not you. */
  protected gaze: { x: number; z: number } | null = null
  /** How high the eyes are: lower on a chair. */
  eye = EYE
  /** The lamp somebody keeps on outside the gate. */
  porch = true
  /** Quarter turns given to what is in your arms. */
  spin = 0
  path: [number, number][] = []
  private after: (() => void) | null = null
  carry: { k: Kind; c: RGB } | null = null
  staff: Staff[] = []
  folk: Folk[] = []
  protected feet: Feet
  acts: Act[] = []
  best: Act | null = null
  day = 1
  clock = 600
  private pace = { to: 600, rate: 0 }
  night = false
  lampOn = false
  hasLamp = false
  lit = 999
  fed = false
  folded = 0
  caught = 0
  running = false // the story is on (false on the title and on the end pages)
  frozen = false // reading a paper
  goal: { x: number; z: number; chalk?: boolean } | null = null
  home = { x: ROOM.in.x, z: ROOM.in.z }
  town = false
  cp: Cp = 'd1'
  over = ''
  private gen: Script | null = null
  private wait: Wait = 0
  private hands: Hands
  private geos = new Map<string, THREE.BufferGeometry>()
  private ghost: THREE.Mesh
  private ring: THREE.Mesh
  private broom: THREE.Mesh
  private leaf: THREE.Mesh[] = []
  private marks: THREE.Mesh
  private field: Field | null = null
  private fieldT = 0
  private route: [number, number][] = []
  private routeT = 0
  protected t = 0
  private ringT = 0
  protected spoke = 0 // until when somebody is speaking
  protected queue: Say[] = []
  protected lean = 0
  private on: Block | null = null
  private poke = 0
  private grab: { s: Staff; t: number; why: string } | null = null
  private last = '' // what gave way last
  protected gate = 0
  protected gateTo = 0
  private gateT = 0 // how long it has been held open for somebody
  private door = 0 // how closed the white door is
  private seenT = 0
  protected exit = false
  private gone = 0
  private marksOn: [number, number][] = []
  protected lookAt: { x: number; y: number; z: number; t: number } | null = null
  protected pts: { x: number; y: number; z: number; r: number; c: RGB }[] = []
  protected s: Words
  private steer = false // nobody is holding the eyes: the walk may turn them
  siege = { rate: 0, from: 0, n: 0 }
  gazeT = 0
  asked = false

  constructor(cv: HTMLCanvasElement, protected ui: Ui, protected L: Lang, protected calm: boolean) {
    this.s = T[L] as Words
    this.gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' })
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace // the shader already paints in screen colours
    this.gl.toneMapping = THREE.NoToneMapping
    this.cam.rotation.order = 'YXZ'
    this.scene.add(this.cam)
    const g = ground()
    this.ground = [g.floor, g.roof, backdrop()]
    this.scene.add(...this.ground)
    this.shop = new Shop(this.scene, (k) => {
      const b = new Bld()
      model(k).make(b)
      return b.geo()
    }, this.s.signs)
    this.feet = new Feet(this.shop)
    const geo = (n: string, make: (b: Bld) => void) => {
      let q = this.geos.get(n)
      if (!q) {
        const b = new Bld()
        make(b)
        this.geos.set(n, (q = b.geo()))
      }
      return q
    }
    this.geoOf = geo
    for (let i = 0; i < 8; i++) {
      const b = new Body(this.shop, geo, { staff: i })
      b.root.visible = false
      this.scene.add(b.root)
      this.staff.push({ ...walker(), b, idle: 0, mode: 'off', v: 1, t: 0, say: 3 + i * 2, at: null, foot: 0, to: null, poke: 0, wake: 0, stand: null, keep: 0 })
    }
    this.hands = new Hands(this.shop, geo)
    this.cam.add(this.hands.root)
    this.ghost = new THREE.Mesh(this.shop.geo('estante'), paint([1, 1, 1], { ao: 0, alpha: 0.42 }))
    this.ghost.visible = false
    this.ghost.renderOrder = 5
    this.held = new THREE.Mesh(this.shop.geo('estante'), this.shop.main)
    this.held.visible = false
    this.cam.add(this.held)
    this.ring = new THREE.Mesh(keep(new THREE.RingGeometry(0.2, 0.27, 28).rotateX(-Math.PI / 2)), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.945, 0.84), transparent: true, depthWrite: false })))
    this.ring.renderOrder = 6
    this.broom = new THREE.Mesh(geo('vassoura', (b) => b.box(0, 0, -0.9, 0.035, 0.035, 1.9, P.birch).box(0, -0.03, -1.9, 0.3, 0.09, 0.09, P.persimmon)), this.shop.tinted([1, 1, 1], { ao: 0 }))
    this.broom.visible = false
    this.cam.add(this.broom)
    // chalk outlines of furniture, drawn on the floor by somebody before you
    this.marks = new THREE.Mesh(geo('giz', (b) => {
      const c: RGB = [1, 0.98, 0.93]
      for (const s of [-1, 1]) b.box(0, 0.012, s * 0.24, 1.24, 0.004, 0.035, c).box(s * 0.61, 0.012, 0, 0.035, 0.004, 0.46, c)
      b.at(0, 0, 0, 0.7).box(0, 0.012, 0, 0.3, 0.004, 0.03, c).at(0, 0, 0, -0.7).box(0, 0.012, 0, 0.3, 0.004, 0.03, c).at()
    }), this.shop.tinted([1, 1, 1], { ao: 0 }))
    this.marks.visible = false
    for (let i = 0; i < 3; i++) this.markMesh.push(this.marks.clone())
    this.foot.renderOrder = 4
    this.rim.renderOrder = 2
    this.scene.add(this.ghost, this.foot, this.rim, this.ring, ...this.markMesh)
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(this.shop.geo('folha'), this.shop.main)
      m.visible = false
      m.rotation.y = -Math.PI / 2
      this.leaf.push(m)
      this.scene.add(m)
    }
  }
  private markMesh: THREE.Mesh[] = []
  private foot = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false })))
  private rim = new THREE.Mesh(new THREE.BufferGeometry(), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.96, 0.84), side: THREE.BackSide })))
  private held: THREE.Mesh
  private ground: THREE.Mesh[]
  protected geoOf: (n: string, make: (b: Bld) => void) => THREE.BufferGeometry

  // ------------------------------------------------------------------ talking
  /** Nobody is in yet: forget what the first seconds wanted to say. */
  ui_quiet() {
    this.queue.length = 0
    this.ui.hush()
    this.ui.tags([], null)
  }
  say(k: Say, over = false) {
    if (over) this.queue.length = 0
    if (this.queue[this.queue.length - 1] !== k) this.queue.push(k)
    if (over) this.spoke = 0
  }
  get quiet() {
    return !this.queue.length && this.t > this.spoke
  }
  protected speak() {
    if (this.t < this.spoke) return
    const k = this.queue.shift()
    if (!k) return
    const { who, text } = line(k, this.L)
    this.spoke = this.t + this.ui.say(who, text, k)
    if (who === 'pa') {
      A.chime()
      cap(both('chime'))
    }
  }
  protected pan(x: number, z: number) {
    const a = turn(this.me.yaw, Math.atan2(-(x - this.me.x), -(z - this.me.z)))
    return clamp(-Math.sin(a), -1, 1) * 0.85
  }
  private vol(x: number, z: number, r = 16) {
    return clamp(1 - dist(this.me, x, z) / r, 0, 1) ** 1.4
  }
  private cc(k: CC, x: number, z: number) {
    cap(both(k), this.pan(x, z))
  }

  // ------------------------------------------------------------------ the script
  begin(s: Save) {
    this.cp = s.cp
    this.fed = s.fed
    this.folded = s.folded
    this.caught = s.caught
    this.over = ''
    this.running = true
    // nothing of the last visit stays: a locked view or a door already lost would spoil the next one
    this.locked = this.asked = this.warned = false
    this.seenT = this.fade = this.fadeK = this.jabT = this.poke = this.settle = 0
    this.on = null
    this.last = ''
    this.fallen.clear()
    this.up.clear()
    if (s.cp === 'd1') this.noted = this.hinted = this.lifted = false
    this.frozen = false
    this.grab = null
    this.carry = null
    this.path = []
    this.after = null
    this.acts = []
    this.queue = []
    this.spoke = 0
    this.goal = null
    this.gone = 0
    this.exit = false
    this.door = 0
    this.lean = 0
    this.marksOn = []
    this.pts = []
    this.lookAt = null
    this.way = null
    this.town = false
    this.gate = this.gateTo = 0
    this.siege.rate = 0
    this.hands.wear(this.caught)
    this.folk.forEach((f) => f.b.root.removeFromParent())
    this.folk = []
    this.staff.forEach((q) => this.off(q))
    U.uGone.value = 0
    this.ui.dark(0)
    this.gen = this.story(s)
    this.wait = 0
    this.step(0.001)
  }
  protected *story(s: Save): Script {
    const at = ['d1', 'n1', 'd2', 'x2', 'n2', 'd3', 'n3'].indexOf(s.cp)
    if (at === 0) yield* this.day1()
    if (at <= 1) yield* this.night1(s)
    if (at <= 3) yield* this.day2(s, at)
    if (at <= 4) yield* this.night2(s, at === 4)
    if (at <= 5) yield* this.day3(at === 5)
    yield* this.night3(at === 6)
  }
  private check(cp: Cp) {
    this.cp = cp
    this.stash = this.snap(cp)
    this.ui.save(this.stash)
  }
  snap(cp = this.cp): Save {
    return { cp, loose: this.shop.loose.filter((b) => !b.town).map((b) => [b.k, b.x, b.z, b.ry, b.c]), fed: this.fed, folded: this.folded, caught: this.caught }
  }
  protected stand(x: number, z: number, yaw: number) {
    Object.assign(this.me, { x, z, yaw, pitch: 0, vx: 0, vz: 0 })
  }
  protected time(from: number | null, to: number, secs: number) {
    if (from !== null) this.clock = from
    this.pace = { to, rate: Math.max(0, to - this.clock) / secs }
  }
  protected act(a: Act) {
    this.acts = this.acts.filter((q) => q.id !== a.id)
    this.acts.push(a)
  }
  protected drop(id: string) {
    this.acts = this.acts.filter((q) => q.id !== id)
  }
  protected daylight(on = true) {
    this.night = !on
    this.lit = on ? 999 : -1
    this.lampOn = !on
    U.uNight.value = on ? 0 : 1
    A.air.set(on ? 0 : 1)
    this.ui.night(!on)
  }

  private *day1(): Script {
    this.day = 1
    this.shop.build(first(true))
    this.daylight()
    this.home = { ...ROOM.in }
    this.stand(0, 2.4, 0)
    this.time(600, 640, 40)
    this.hasLamp = false
    this.roam(4)
    this.staff[0].mode = 'roam'
    this.put(this.staff[0], -9, -14.2, Math.PI / 2)
    const lamp = this.shop.add(piece('lampiao', 2.12, -5, 0, [1, 1, 1], 0.53), { town: 'lamp' })
    this.pts = [{ x: 2.1, y: 1, z: -5, r: 4, c: [0.9, 0.6, 0.3] }]
    yield 0.8
    this.say('hello')
    yield 3
    this.say('start')
    this.goal = { x: 1, z: -5 }
    this.act({ id: 'door', x: 0, y: 1.5, z: 6.4, r: 2.4, text: this.s.door, run: () => this.say('notyet', true) })
    let got = false
    this.act({ id: 'lamp', x: 2.12, y: 1.05, z: -5, r: 2.7, text: this.s.lampT, run: () => { got = true } })
    yield () => got
    this.shop.drop(lamp)
    this.hasLamp = true
    this.pts = []
    A.lampOn()
    this.drop('lamp')
    this.drop('door')
    this.say('lamp', true)
    this.goal = { x: 0, z: 4.4 }
    this.time(null, 700, 60)
    // the door leaves while nobody is looking at it
    yield () => Math.abs(turn(this.me.yaw, Math.PI)) > 1 || this.me.z < -7
    this.shop.build(first(false))
    yield () => this.me.z > 0.5 && Math.abs(turn(this.me.yaw, Math.PI)) < 0.8
    this.say('gone', true)
    yield 2.6
    this.say('lost')
    this.goal = { x: 0, z: -57.2 }
    const cook = () => {
      this.fed = true
      A.eat()
      this.drop('food')
      this.say('ate', true)
      this.time(null, this.clock + 60, 8)
    }
    this.act({ id: 'food', x: -2.6, y: 1.1, z: -31.7, r: 2.6, text: this.s.eat, run: cook })
    let rang = false
    this.act({ id: 'phone', x: 2.1, y: 1.45, z: -42.6, r: 2.5, text: this.s.phone, run: () => {
      rang = true
      this.drop('phone')
      this.say('phone1', true)
      this.say('words')
    } })
    this.time(null, 1080, 120)
    yield () => this.me.z < -25
    this.say('food')
    let tick = 0
    yield () => {
      if (!rang && this.t > tick && this.me.z < -30 && this.me.z > -54) {
        tick = this.t + 2.6
        A.ring(this.vol(2.1, -42.6, 22), this.pan(2.1, -42.6))
        this.cc('ring', 2.1, -42.6)
      }
      return dist(this.me, 0, -57) < 5 || this.me.z < -57
    }
    this.goal = { x: ROOM.in.x, z: ROOM.in.z }
    this.drop('phone')
    this.bedside()
    yield () => this.me.z < -57
    this.say('room')
    this.check('n1')
  }
  /** The note and the bed of the first room, and the chalk where the front should be. */
  private bedside() {
    this.marksOn = MARKS
    if (!this.shop.loose.some((b) => b.town === 'note')) this.shop.add(piece('bilhete', 0.3, -63.34, 0, [1, 1, 1], 1.25), { town: 'note' })
    this.act({ id: 'note', x: 0.3, y: 1.5, z: -63.3, r: 2.8, text: this.s.read1, from: [0.3, -62.2], run: () => {
      this.read('note')
      this.noted = true
    } })
  }
  private noted = false
  private read(k: 'note' | 'p1' | 'p2' | 'p3', then?: () => void) {
    A.paper()
    this.frozen = true
    this.path = []
    this.ui.paper(k, () => {
      this.frozen = false
      A.paper()
      then?.()
    })
  }
  private blocks() {
    return this.shop.loose.filter((b) => !b.town && b.down < 0.5 && Math.abs(b.z - ROOM.z) < 1.2 && Math.abs(b.x) < 2.6).length
  }

  private *night1(s: Save): Script {
    if (s.cp === 'n1') {
      this.day = 1
      this.shop.build(first(false))
      this.daylight()
      this.hasLamp = true
      this.home = { ...ROOM.in }
      this.roam(4)
      this.restore(s)
      this.bedside()
      this.noted = this.caught > 0
      this.stand(-0.4, -60.8, Math.PI)
      if (this.caught) this.say('hBlock')
    } else {
      this.time(null, 1200, 26)
      yield () => this.noted || this.me.z > -56
    }
    this.goal = null
    let ready = false
    const t0 = this.t
    this.pts = [{ x: 2.5, y: 1.5, z: -62.8, r: 7, c: [0.62, 0.38, 0.17] }]
    if (s.cp !== 'n1') this.time(null, 1315, 95)
    else this.time(DUSK.n1, 1315, 60)
    yield () => {
      if ((this.blocks() >= 2 || this.t - t0 > 35) && !this.acts.some((a) => a.id === 'bed')) this.act({ id: 'bed', x: ROOM.bed.x + 0.3, y: 0.8, z: ROOM.bed.z + 0.2, r: 2.6, text: this.s.bed, run: () => (ready = true) })
      if (this.t - t0 > 16 && !this.blocks() && !this.carry && this.quiet && !this.hinted) {
        this.hinted = true
        this.say('hBlock')
      }
      return ready || this.clock >= 1315
    }
    this.drop('bed')
    this.drop('note')
    this.check('n1')
    if (ready) {
      this.lookAt = { x: 0, y: 1.3, z: -40, t: 2.4 }
      if (dist(this.me, 0.2, -61.2) > 1.6) this.path = this.shop.route(this.me.x, this.me.z, 0.3, -61.2)
    }
    this.time(1315, 1320, 11)
    this.say('five', true)
    yield () => this.clock >= 1320
    yield* this.dusk()
    if (this.outside()) this.say('turned')
    this.siege = { rate: 0.17, from: this.t, n: 0 }
    // they are already standing at the end of the aisle; nobody saw them arrive
    this.still(0, 0, -29, 0)
    this.still(1, 1.2, -40, 7)
    if (this.day) this.still(2, -1.4, -22, 24)
    yield 3
    this.say(this.calm ? 'calmn' : 'turned')
    const len = this.calm ? 40 : 68
    this.time(1320, 1980, len)
    yield () => this.clock >= 1980
    yield* this.sunrise()
    this.say('dawn', true)
    this.caught = 0
    this.hands.wear(0)
  }
  private hinted = false
  private restore(s: Save) {
    for (const [k, x, z, ry, c] of s.loose) {
      // it came from somewhere: take the first one like it out of the shop
      for (const p of this.shop.near(0, -54, 12)) if (p.k === k && !p.gone && Math.abs(p.c[0] - c[0]) < 0.01) {
        this.shop.take(p)
        break
      }
      this.shop.add(piece(k, x, z, ry, c))
    }
  }
  private outside() {
    return this.town ? this.me.x > TOWN.wall : this.me.z > ROOM.z
  }
  protected still(i: number, x: number, z: number, wake: number) {
    const q = this.staff[i]
    this.put(q, x, z, 0)
    q.mode = 'still'
    q.wake = this.t + wake
    q.yaw = Math.atan2(this.me.x - x, this.me.z - z)
  }

  /** 22:00. The far rows go first, one bang each, and the last one is above your head. */
  protected *dusk(): Script {
    this.ui.hush()
    const far = this.calm ? 8 : 9
    this.lit = far * ROW
    this.staff.forEach((q) => q.mode === 'roam' && (q.mode = 'still', q.wake = 1e9))
    for (let i = far; i >= 0; i--) {
      this.lit = i * ROW - 1
      const k = 1 - i / far
      if (this.calm) A.step(false)
      else A.bang(k * k)
      cap(both(i ? 'bang' : 'off'))
      U.uNight.value = Math.max(U.uNight.value, k ** 1.6)
      yield this.calm ? 0.95 : 0.62 - k * 0.08
    }
    this.night = true
    U.uNight.value = 1
    A.air.set(1)
    this.ui.night(true)
    yield 1.1
    this.lampOn = true
    A.lampOn()
    // only the ones the night has placed stay
    this.staff.forEach((q) => this.off(q))
    yield 0.5
  }
  protected *sunrise(): Script {
    this.siege.rate = 0
    this.staff.forEach((q) => {
      if (q.mode === 'off' || q.mode === 'fold') return
      q.mode = 'leave'
      q.at = null
      q.yaw += Math.PI
    })
    this.shop.loose.forEach((b) => (b.hits = 0))
    this.lampOn = false
    this.night = false
    cap(both('on'))
    A.air.set(0)
    this.ui.night(false)
    for (let i = 0; i <= 10; i++) {
      this.lit = i * ROW + 1
      U.uNight.value = Math.max(0, 1 - i / 4)
      if (i < 6) A.step(true)
      yield 0.34
    }
    this.lit = 999
    U.uNight.value = 0
    yield 1.2
    this.staff.forEach((q) => this.off(q))
  }

  private *day2(s: Save, at: number): Script {
    this.day = 2
    const seed = 23
    this.shop.build(second(seed), at < 2)
    this.townfolk()
    this.hasLamp = true
    this.gate = this.gateTo = 0
    if (at === 3) {
      this.shop.build(second(29))
      this.wall()
      this.daylight()
      this.roam(2)
      this.stand(-27.4, -103, Math.PI)
      this.time(DUSK.x2, 1315, 6)
      yield* this.lateRun()
      return
    }
    this.wall()
    if (at === 2) {
      this.daylight()
      this.stand(-0.4, -60.8, Math.PI)
      this.restore2(s)
    }
    this.check('d2')
    this.time(545, 720, 50)
    this.roam(5)
    this.marksOn = []
    this.shop.loose.filter((b) => b.town === 'note').forEach((b) => this.shop.drop(b))
    const book = this.shop.add(piece('caderno', -1.5, -61.5, 0.4, [1, 1, 1], 0.55), { town: 'book' })
    this.act({ id: 'p1', x: -1.5, y: 0.8, z: -61.5, r: 2.8, text: this.s.page, run: () => {
      this.drop('p1')
      this.shop.drop(book)
      this.read('p1')
    } })
    yield 2.5
    let tick = 0
    let ringT = 0
    let calls = 0
    const phone = (i: number) => {
      const [x, z] = PHONES[i]
      this.act({ id: 'phone', x: x + (i % 2 ? 0.3 : -0.3), y: 1.45, z, r: 2.6, text: this.s.phone, run: () => {
        calls = i + 1
        this.drop('phone')
        this.say(i === 0 ? 'phone2' : i === 1 ? 'phone1' : 'phone3', true)
        if (i < 2) phone(i + 1)
      } })
    }
    phone(0)
    this.goal = { x: -57.4, z: -56, chalk: true }
    this.say('hammer')
    this.time(null, 960, 60)
    yield () => {
      if (this.t > tick) {
        tick = this.t + 4.4
        const v = clamp(1 - dist(this.me, TOWN.x, TOWN.z) / 95, 0.12, 1)
        for (const k of [0, 0.38, 0.76]) window.setTimeout(() => this.running && !this.night && A.thud(v * 0.6, this.pan(TOWN.x, TOWN.z)), k * 1000)
        this.cc('hammer', TOWN.x, TOWN.z)
      }
      const [px, pz] = PHONES[Math.min(2, calls)]
      if (calls < 3 && this.t > ringT && dist(this.me, px, pz) < 32 && this.quiet) {
        ringT = this.t + 3
        A.ring(this.vol(px, pz, 36), this.pan(px, pz))
        this.cc('ring', px, pz)
      }
      if (calls && calls < 3 && this.me.z < -58 && this.me.x > -34) this.goal = { x: px, z: pz + 1.4 }
      else this.goal = { x: -57.4, z: -56, chalk: true }
      return calls === 3 || dist(this.me, -58, -56) < 6.5
    }
    this.drop('phone')
    if (calls === 3) {
      yield () => this.quiet
      this.shop.build(second(29), true)
      this.time(1312, 1315, 7)
      this.check('x2')
      yield* this.lateRun()
      return
    }
    // the hole in the wall
    this.say('stop', true)
    const rui = this.who('rui')
    this.move(rui, -60.72, -56, Math.PI / 2)
    let shown = false
    this.goal = { x: -58.6, z: -56, chalk: true }
    this.act({ id: 'face', x: -59.7, y: 1.64, z: -56, r: 3, text: this.s.face, from: [-58.75, -56], run: () => (shown = true) })
    yield () => shown
    this.drop('face')
    this.path = [[-58.85, -56]]
    this.lookAt = { x: -60.7, y: 1.63, z: -56, t: 4.2 }
    yield 2.4
    this.say('eyes', true)
    yield 2.2
    this.open(true)
    this.lookAt = null
    this.goal = { x: -63.5, z: -56, chalk: true }
    this.send(rui, [[-61.4, -58.4]], 'still')
    yield () => this.me.x < -62.2
    this.open(false)
    this.town = true
    this.home = { x: TOWN.x + 6, z: TOWN.z }
    this.say('town', true)
    this.time(null, 1140, 40)
    yield () => this.quiet
    this.say('thin')
    this.marksOn = MARKS2
    this.goal = { x: -62, z: -51 }
    this.talks()
    const t0 = this.t
    yield () => {
      const n = this.prop()
      return n >= 2 || (n >= 1 && this.t - t0 > 45) || this.t - t0 > 90
    }
    this.goal = null
    if (this.prop()) this.say('good', true)
    this.time(null, 1290, 34)
    let bed = false
    this.act({ id: 'bed', x: TOWN.bed.x, y: 0.8, z: TOWN.bed.z, r: 2.6, text: this.s.sleep, far: true, run: () => (bed = true) })
    this.act({ id: 'eat', x: -69.2, y: 0.95, z: -56.2, r: 2.4, text: this.s.eat, run: () => {
      this.fed = true
      A.eat()
      this.drop('eat')
      this.say('cook', true)
    } })
    const t1 = this.t
    yield () => bed || this.t - t1 > 55
    this.drop('bed')
    this.drop('eat')
    this.time(1314, 1315, 1)
  }
  private restore2(s: Save) {
    for (const [k, x, z, ry, c] of s.loose) if (Math.abs(z - ROOM.z) < 2) this.shop.add(piece(k, x, z, ry, c))
  }
  /** How many heavy things stand behind the thin wall. */
  private prop() {
    const n = this.shop.loose.filter((b) => !b.town && b.x < -59.9 && b.x > -62.4 && Math.abs(b.z + 51) < 1.7).length
    const w = this.shop.loose.find((b) => b.town === 's')
    if (w) w.grip = 0.6 + Math.min(2, n) * 0.4
    return n
  }
  private talks() {
    for (const [id, k] of [['caio', 'shelf'], ['yara', 'cook'], ['rui', 'towns'], ['nair', 'holes']] as const) {
      const f = this.who(id)
      this.act({ id: `talk-${id}`, get x() { return f.x }, y: 1.3, get z() { return f.z }, r: 2.2, text: this.s.talk.replace('{x}', id[0].toUpperCase() + id.slice(1)), run: () => {
        this.say(k, true)
        this.drop(`talk-${id}`)
        f.look = true
      } })
    }
  }
  private *lateRun(): Script {
    this.goal = { x: -57.4, z: -56, chalk: true }
    this.say('late', true)
    this.pts = this.lamps()
    yield () => this.clock >= 1315
    this.say('five')
    this.time(null, 1320, 6)
    this.act({ id: 'turn', x: this.me.x, y: 1.5, z: this.me.z + 5, r: 0, text: '', run() {} })
    this.drop('turn')
    yield () => this.clock >= 1320
    yield* this.dusk()
    this.say('glow', true)
    this.goal = { x: -64, z: -56, chalk: true }
    if (!this.calm) {
      const m = this.me
      this.still(0, m.x - 0.6, Math.min(-107, m.z - 12), 1.2)
      this.still(1, -26.6, clamp(m.z + 26, -90, -63), 6)
      this.still(2, -14, -84.6, 0.5)
      this.still(3, -36, -70.4, 9)
      this.still(4, -42.6, -62, 12)
      this.still(5, -20, -55.4, 9)
    }
    const nair = this.who('nair')
    this.move(nair, -58.6, -57.2, Math.PI / 2, 'wave')
    this.open(true)
    let called = false
    yield () => {
      if (!called && this.me.z > -66 && this.quiet) {
        called = true
        this.say('here')
      }
      return this.me.x < -61.4 && Math.abs(this.me.z + 56) < 12
    }
    this.open(false)
    this.send(nair, [[-61.8, -54.6]], 'still')
    this.town = true
    this.home = { x: TOWN.x + 6, z: TOWN.z }
    if (!this.calm) {
      A.thud(1, 0)
      yield 0.4
      A.thud(0.8, 0.1)
    }
    this.goal = null
    this.shop.add(piece('estante', ...MARKS2[0], Math.PI / 2, P.birch))
    this.prop()
    this.say('town', true)
    yield 4
  }

  /** The three weak spots of the wall, the gate among them. */
  protected wall() {
    this.shop.loose.filter((b) => ['n', 'gate', 's'].includes(b.town ?? '')).forEach((b) => this.shop.drop(b))
    for (const w of WEAK) this.shop.add(piece('muro', TOWN.wall, w.z, Math.PI / 2, w.c), { town: w.id, grip: w.id === 's' ? 0.6 : 1.1, nx: -1, nz: 0 })
  }
  protected open(on: boolean) {
    this.gateTo = on ? 1 : 0
    A.creak(2, this.pan(TOWN.wall, TOWN.z))
    A.setDown(1)
  }
  protected lamps() {
    return [{ x: -70, y: 3.7, z: -56, r: 19, c: [1.05, 0.64, 0.3] as RGB }, { x: -60.6, y: 3.7, z: -56, r: 13, c: [0.95, 0.58, 0.28] as RGB }, { x: -57.5, y: 3.9, z: -56, r: 17, c: [0.95, 0.62, 0.34] as RGB }]
  }
  protected townfolk() {
    const add = (id: string, x: number, z: number, yaw: number, pose: Pose, y = 0) => {
      const b = new Body(this.shop, this.geoOf, { who: id })
      this.scene.add(b.root)
      this.folk.push({ ...walker(x, z, yaw), id, b, pose, to: null, v: 1.5, look: true, y })
      return this.folk[this.folk.length - 1]
    }
    this.folk.forEach((f) => f.b.root.removeFromParent())
    this.folk = []
    add('rui', -61.6, -57.6, Math.PI / 2, 'still')
    add('nair', -65, -54.4, Math.PI / 2, 'still')
    add('yara', -70.9, -56.75, 0, 'sit', -0.02)
    add('caio', -68.9, -55.25, Math.PI, 'sit', -0.02)
    this.pts = this.lamps()
  }
  protected who(id: string) {
    return this.folk.find((f) => f.id === id)!
  }
  protected move(f: Folk, x: number, z: number, yaw: number, pose: Pose = 'still') {
    const p = this.feet.nearest(x, z) ?? [x, z]
    Object.assign(f, { x: p[0], z: p[1], yaw, pose, to: null, trail: [], held: 0 })
  }
  protected send(f: Folk, to: [number, number][], then: Pose = 'still', v = 1.7) {
    Object.assign(f, { to: [...to], then, v, pose: 'walk', y: 0, trail: [], held: 0 })
  }

  private *night2(s: Save, fresh: boolean): Script {
    if (fresh) {
      this.day = 2
      this.shop.build(second(23))
      this.townfolk()
      this.wall()
      this.daylight()
      this.hasLamp = true
      this.shop.add(piece('estante', ...MARKS2[0], Math.PI / 2, P.birch))
      if (s.loose.filter((q) => q[1] < -59.9).length > 1) this.shop.add(piece('estante2', ...MARKS2[1], Math.PI / 2, P.walnut))
      this.stand(-65, -52, -Math.PI / 2)
    }
    this.town = true
    this.home = { x: TOWN.x + 6, z: TOWN.z }
    this.marksOn = []
    this.prop()
    this.check('n2')
    this.acts = []
    this.goal = null
    this.send(this.who('yara'), [[-62, -61]], 'lean', 2.4)
    this.send(this.who('rui'), [[-61.1, -56.7]], 'lean', 2.4)
    this.send(this.who('caio'), [[-62, -52.4]], 'lean', 2.4)
    this.send(this.who('nair'), [[-64.2, -57.2]], 'still')
    if (!this.night) {
      this.time(DUSK.n2, 1320, 11)
      this.say('five', true)
      if (!this.calm) this.say('walls')
      yield () => this.clock >= 1320
      yield* this.dusk()
    }
    this.pts = this.lamps()
    this.say(this.calm ? 'calmt' : 'holes', true)
    this.siege = { rate: 0.2, from: this.t, n: 0 }
    const spots: [number, number, number][] = [[-38, -56, 0], [-41, -55, 4], [-47, -66, 9], [-46, -46, 14], [-36, -57, 26], [-44, -56, 34]]
    spots.forEach(([x, z, w], i) => this.still(i, x, z, w))
    const len = this.calm ? 40 : 76
    this.time(1320, 1980, len)
    let asked = 0
    yield () => {
      if (!this.calm && this.t > asked) for (const b of this.shop.loose) if (b.town && b.push > 0.42 && dist(this.me, b.x, b.z) > 2.4 && b.down === 0) {
        asked = this.t + 9
        this.say(b.town === 'n' ? 'help1' : 'help2', true)
      }
      return this.clock >= 1980
    }
    yield* this.sunrise()
    this.say('held', true)
    this.caught = 0
    this.hands.wear(0)
    yield 2.5
  }

  private *day3(fresh: boolean): Script {
    this.day = 3
    this.shop.build(third(true))
    this.shop.loose.filter((b) => !b.town).forEach((b) => this.shop.drop(b))
    if (fresh) {
      this.daylight()
      this.hasLamp = true
      this.stand(-65, -54, -Math.PI / 2)
    }
    this.townfolk()
    this.wall()
    this.town = true
    this.home = { x: TOWN.x + 6, z: TOWN.z }
    this.staff.forEach((q) => this.off(q))
    this.check('d3')
    this.time(1080, 1200, 50)
    this.roam(3)
    for (const [i, z] of [[0, -58.8], [1, -59.7]]) this.shop.add(piece('dobrado', -62.2, z, 0.4 + i, [1, 1, 1]), { town: `d${i}` })
    const nair = this.who('nair')
    this.move(nair, -63.6, -58.6, 0.8)
    const book = this.shop.add(piece('caderno', -65, -47.9, 0.4, [1, 1, 1], 0.55), { town: 'book' })
    this.act({ id: 'p2', x: -65, y: 0.8, z: -47.9, r: 2.6, text: this.s.page, run: () => {
      this.drop('p2')
      this.shop.drop(book)
      this.read('p2')
    } })
    this.say('carry')
    this.goal = { x: -62.6, z: -57.6, chalk: true }
    let has = false
    this.act({ id: 'fold', x: -62.2, y: 0.5, z: -58.8, r: 2.5, text: this.s.carry, run: () => (has = true) })
    yield () => has
    this.drop('fold')
    this.shop.loose.filter((b) => /^d\d$/.test(b.town ?? '')).forEach((b) => this.shop.drop(b))
    this.carry = { k: 'dobrado', c: [1, 1, 1] }
    A.lift()
    const hers = new THREE.Mesh(this.shop.geo('dobrado'), this.shop.main)
    hers.position.set(0, 0.9, 0.42)
    nair.b.root.add(hers)
    this.open(true)
    // she knows the way and waits for you
    this.goal = { x: -56, z: -112, chalk: true }
    this.send(nair, [[-62, -56], [-57.4, -56], [-56.8, -112.5]], 'still', 2.5)
    let told = false
    yield () => {
      const behind = dist(this.me, nair.x, nair.z)
      nair.v = behind > 7 ? 0 : 2.5
      if (nair.v === 0 && nair.to) nair.pose = 'still'
      else if (nair.to) nair.pose = 'walk'
      if (!told && this.me.z < -72) {
        told = true
        this.say('tills', true)
      }
      return this.me.z < -106.5 && this.me.x > -62
    }
    this.open(false)
    this.time(null, 1290, 12)
    this.say('pile', true)
    this.goal = { x: -56, z: -112.2, chalk: true }
    let put = false
    this.act({ id: 'pile', x: PILE.x, y: 1, z: PILE.z + 2.4, r: 4.6, text: this.s.pile, from: [PILE.x, -112.6], run: () => (put = true) })
    yield () => put
    this.drop('pile')
    this.carry = null
    A.setDown(0)
    this.shop.add(piece('dobrado', PILE.x + 0.4, PILE.z + 3.8, 0.3, [1, 1, 1]), { town: 'mine' })
    hers.removeFromParent()
    this.goal = null
    const w = this.shop.add(piece('caderno', PILE.x - 1.5, PILE.z + 4.1, -0.5, [1, 1, 1], 0.1), { town: 'book' })
    let read = false
    this.act({ id: 'p3', x: PILE.x - 1.5, y: 0.45, z: PILE.z + 4.1, r: 3.4, text: this.s.page, run: () => {
      this.drop('p3')
      this.shop.drop(w)
      this.read('p3', () => (read = true))
    } })
    const t0 = this.t
    yield () => read || this.t - t0 > 25
    this.drop('p3')
  }

  private *night3(fresh: boolean): Script {
    this.day = 3
    if (fresh) {
      this.shop.build(third(true))
      this.townfolk()
      this.wall()
      this.daylight()
      this.hasLamp = true
      this.stand(-55.6, -112, 0)
      this.roam(2)
    }
    this.town = false
    const nair = this.who('nair')
    this.move(nair, -54.4, -112.9, Math.PI / 2)
    this.open(true)
    this.check('n3')
    this.exit = true
    this.door = 0
    this.pts = [...this.lamps(), { x: DOOR.x - 1.5, y: 2, z: DOOR.z, r: 30, c: [1.25, 1.2, 1.1] }]
    this.time(DUSK.n3, 1315, 9)
    this.say('there', true)
    this.way = { x: DOOR.x, y: 1.9, z: DOOR.z }
    A.doors(0.5, 0.4)
    cap(both('doors'), 0.3)
    this.say('choose')
    this.goal = { x: DOOR.x - 0.6, z: DOOR.z }
    yield () => this.clock >= 1315 || this.me.x > -47 || this.me.z > -104
    this.say('bye', true)
    const start = this.t
    this.time(1315, 1320, this.calm ? 14 : 8)
    this.send(nair, [[-56, -110], [-56, -58], [-57, -56], [-62.5, -56]], 'still', 2.9)
    yield () => this.clock >= 1320 || this.me.x > -40
    this.clock = 1320
    const homeward = () => this.me.z > -103 || (this.me.x < -57 && this.me.z > -108)
    const race = (function* (g: Game): Script { yield* g.dusk() })(this)
    // the lights go while you are already running, so the dark and the door are watched together
    let went = false
    const len = this.calm ? 120 : 40
    let chase = false
    let last = this.t
    yield* this.together(race, () => {
      if (!chase && this.lampOn && !this.calm) {
        chase = true
        const m = this.me
        if (!homeward()) {
          this.still(0, Math.max(-62, m.x - 15), -112, 0)
          this.still(1, Math.max(-60, m.x - 19), -111, 0.6)
          this.still(2, clamp(m.x + 7, -42, -14), -118, 1.5)
          this.still(3, clamp(m.x + 17, -28, -14), -104, 2.6)
          // three between the checkouts, black against the white door; they only turn their heads until you are past
          for (const [i, x, z] of [[4, -4.4, -108.4], [5, 1.8, -115.2], [6, 4.4, -108.9]]) this.still(i, x, z, 1e6)
        } else {
          this.still(0, -56.6, -118, 0)
          this.still(1, -44, -98.5, 0.5)
          this.still(2, -67, -84, 3)
          this.still(3, -44, -70, 5)
          this.still(4, -38, -56, 8)
        }
      }
      if (chase) for (const i of [4, 5, 6]) if (this.staff[i].mode === 'still' && this.me.x > this.staff[i].x - 1.5) this.staff[i].wake = Math.min(this.staff[i].wake, this.t + 0.5)
      this.door = clamp((this.t - start - 10) / len, 0, 1)
      if (chase) this.way = null
      if (this.exit) {
        const a = Math.abs(turn(this.me.yaw, Math.atan2(-(DOOR.x - this.me.x), -(DOOR.z - this.me.z))))
        const was = this.seenT
        const gone = this.t - last
        this.seenT = a < 0.95 || homeward() ? Math.max(0, was - gone * 0.6) : was + gone
        if (homeward() && this.t - start > 3 && a > 1.2) this.seenT = 99
        if (this.seenT > 1 && was <= 1 && !homeward()) this.say('fades', true)
        if (this.seenT > (this.calm ? 7 : 3.4) || this.door >= 1) {
          this.exit = false
          this.pts = this.lamps()
          this.shop.build(third(false), true)
          if (this.seenT < 50) this.say('lostit', true)
        } else this.pts[3].c = [1.25, 1.2, 1.1].map((v) => v * (1 - Math.min(1, this.seenT / 3.4) * 0.8) * (1 - this.door * 0.4)) as RGB
      }
      last = this.t
      this.goal = this.exit && !homeward() ? { x: DOOR.x - 0.6, z: DOOR.z } : { x: -63, z: -56, chalk: true }
      if (this.exit && dist(this.me, DOOR.x, DOOR.z) < 1.9) went = true
      return went || (this.me.x < -61.6 && Math.abs(this.me.z + 56) < 10 && this.me.x > -80)
    })
    if (went) {
      // over the threshold nobody can take you any more
      this.grab = null
      this.staff.forEach((q) => q.mode !== 'off' && ((q.mode = 'rest'), (q.t = this.t + 999)))
      this.siege.rate = 0
      this.path = [[DOOR.x + 0.4, DOOR.z]]
      this.goal = null
      A.doors(1, 0)
      this.gone = 0.001
      yield () => this.gone >= 1
      return this.finish('out')
    }
    this.open(false)
    this.town = true
    this.goal = null
    this.staff.forEach((q) => q.mode !== 'off' && (q.mode = 'rest', q.t = this.t + 999))
    this.say('back', true)
    yield 3
    this.say('yours')
    const rui = this.who('rui')
    rui.look = true
    this.goal = { x: -61.2, z: -56 }
    yield () => dist(this.me, -61.2, -56) < 1.5 && this.quiet
    this.goal = null
    this.lookAt = { x: -59, y: 1.63, z: -56, t: 3 }
    // a few weeks at the hole, in one breath
    this.fade = 1
    yield 1.6
    this.staff.forEach((q) => this.off(q))
    this.daylight()
    this.gate = this.gateTo = 0
    this.time(980, 1000, 30)
    this.stand(-61.05, -56, -Math.PI / 2)
    this.move(nair, -64, -57.4, 1.4)
    const b = new Body(this.shop, this.geoOf, { who: 'novo' })
    this.scene.add(b.root)
    const lamp = new THREE.Mesh(this.shop.geo('lampiao'), this.shop.main)
    lamp.scale.setScalar(0.8)
    b.give(lamp)
    const novo: Folk = { ...walker(-40, -56, -Math.PI / 2), id: 'novo', b, pose: 'walk', to: [[-57.6, -56]], v: 1.9, then: 'still', look: true, y: 0 }
    this.folk.push(novo)
    this.locked = true
    this.lookAt = { x: -57, y: 1.62, z: -56, t: 60 }
    this.fade = 0
    yield () => novo.x < -57
    this.say('newone', true)
    yield 1.5
    let said = false
    this.act({ id: 'askface', x: -59.6, y: 1.35, z: -56, r: 3, text: this.s.askface, run: () => (said = true) })
    yield () => said
    this.drop('askface')
    this.send(novo, [[-58.9, -56]], 'still', 0.8)
    if (this.cam.aspect < 0.8) this.lookAt = { x: -57, y: 0.5, z: -56, t: 1e6 } // on a phone the names go under the face
    yield 3.4
    this.open(true)
    yield 2.2
    this.finish('town')
  }
  /** Runs a chapter while something else is also being watched. Ends when the watch says so. */
  private *together(a: Script, watch: () => boolean): Script {
    let w: Wait = 0
    let done = false
    let t = this.t
    yield () => {
      const dt = this.t - t
      t = this.t
      if (!done) {
        if (typeof w === 'number') w -= dt
        while (!done && (typeof w === 'number' ? w <= 0 : (w as () => boolean)())) {
          const r = a.next()
          if (r.done) done = true
          else w = r.value
        }
      }
      return watch()
    }
  }
  private finish(e: End) {
    this.grab = null
    this.fade = this.fadeK = 0
    this.ui.dark(0)
    this.over = e
    this.running = false
    this.acts = []
    this.ui.tags([], null)
    this.ui.end(e)
  }
  protected fade = 0
  protected fadeK = 0
  private locked = false

  // ------------------------------------------------------------------ the staff
  protected off(q: Staff) {
    q.mode = 'off'
    q.b.root.visible = false
    q.b.k = 0
    q.at = null
    q.to = null
    q.poke = 0
    q.stand = null
  }
  protected put(q: Staff, x: number, z: number, yaw: number) {
    this.off(q)
    const p = this.feet.nearest(x, z) ?? [x, z]
    Object.assign(q, { x: p[0], z: p[1], yaw, trail: [], held: 0, again: 0, idle: 0, mode: 'still', t: this.t, say: this.t + 4 + Math.random() * 5 })
    q.b.root.visible = true
  }
  private roam(n: number) {
    for (let i = 0; i < n; i++) this.again(this.staff[i], 12 + i * 9)
  }
  /** Where they do not go by day: your room, the town, the pile. */
  private theirs = (x: number, z: number) => !(Math.abs(x) < 3.6 && z < -56.6 && z > -65.6) && !(this.day > 1 && Math.abs(x + 70) < 12 && Math.abs(z + 56) < 12.8) && !(this.day === 3 && Math.abs(x + 56) < 6.6 && z < -113.4 && z > -127)
  /** Puts one somewhere on a walkway, out of sight or far away, with somewhere to go. */
  private again(q: Staff, r: number) {
    for (let n = 0; n < 16; n++) {
      const a = this.me.yaw + (Math.random() - 0.5) * 2.4
      const x = this.me.x - Math.sin(a) * r
      const z = this.me.z - Math.cos(a) * r
      const along = Math.random() < 0.5
      const px = along ? x : Math.round(x / CH) * CH + (Math.random() - 0.5) * 1.6
      const pz = along ? Math.round(z / CH) * CH + (Math.random() - 0.5) * 1.6 : z
      if (!this.theirs(px, pz) || !this.feet.clear(px, pz, 0.4) || dist(this.me, px, pz) < Math.min(9, r * 0.7)) continue
      this.put(q, px, pz, along ? (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2) : Math.random() < 0.5 ? 0 : Math.PI)
      if (!this.feet.next(q, this.theirs)) continue
      q.mode = 'roam'
      q.yaw = Math.atan2(q.trail[1][0] - q.x, q.trail[1][1] - q.z)
      q.v = 0.9 + Math.random() * 0.4
      return
    }
    // no room for one more just now
    this.off(q)
    q.again = this.t + 4
  }
  /** By day: from crossing to crossing, waiting for you to pass. */
  private wander(q: Staff, v: number, dt: number, away: boolean): boolean {
    const m = this.me
    if (q.idle > 0) {
      q.idle -= dt
      return false
    }
    const d = dist(q, m.x, m.z)
    if (!q.trail.length || q.held > 0.7) {
      const from = away ? m : undefined
      if (!this.feet.next(q, this.theirs, from) && !this.feet.escape(q, this.theirs)) {
        q.trail = []
        q.held = 0
        if (d > 20 && !away) this.again(q, 34)
        else q.idle = 1.5 + Math.random()
        return false
      }
    }
    const [tx, tz] = q.trail[0]
    // you are in the way: they stop, and after a moment they go round by another aisle
    if (d < 1.05 && ((m.x - q.x) * (tx - q.x) + (m.z - q.z) * (tz - q.z)) > 0) {
      q.held += dt * 0.3
      return false
    }
    this.feet.along(q, v, dt)
    return true
  }
  /** What stands between this one and you: a piece you placed, or nothing. */
  private barred(q: Staff): Block | null | 'far' {
    const f = this.field
    if (!f) return 'far'
    let i = Math.floor((q.x - f.ox) / f.cell)
    let j = Math.floor((q.z - f.oz) / f.cell)
    if (i < 1 || j < 1 || i >= f.n - 1 || j >= f.n - 1) return 'far'
    for (let n = 0; n < 220; n++) {
      const k = j * f.n + i
      if (f.d[k] < 3) return null
      if (f.who[k] >= 0 && f.cost[k] > 1 && f.cost[k] < 255) return this.shop.loose[f.who[k]] ?? null
      const e = this.down(f, i, j)
      if (!e) return 'far'
      i += e[0]
      j += e[1]
    }
    return 'far'
  }
  private down(f: Field, i: number, j: number): [number, number] | null {
    let b = f.d[j * f.n + i]
    let o: [number, number] | null = null
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) {
      const x = i + a
      const y = j + c
      if (x < 0 || y < 0 || x >= f.n || y >= f.n) continue
      if (a && c && (f.cost[j * f.n + x] === 255 || f.cost[y * f.n + i] === 255)) continue
      if (f.d[y * f.n + x] < b) {
        b = f.d[y * f.n + x]
        o = [a, c]
      }
    }
    return o
  }
  /** One step along the shortest way to you. */
  protected follow(q: Staff, v: number, dt: number) {
    const f = this.field!
    let i = Math.floor((q.x - f.ox) / f.cell)
    let j = Math.floor((q.z - f.oz) / f.cell)
    // caught on a corner: one square at a time, by its middle
    const far = q.held > 0.35 ? 1 : 3
    for (let n = 0; n < far; n++) {
      const e = this.down(f, i, j)
      if (!e || (f.who[(j + e[1]) * f.n + i + e[0]] >= 0 && n > 0)) break
      i += e[0]
      j += e[1]
    }
    const o = { x: q.x, z: q.z, held: q.held }
    this.feet.tread(q, f.ox + (i + 0.5) * f.cell, f.oz + (j + 0.5) * f.cell, v, dt)
    // standing where the squares end is getting nowhere too
    if (q.held <= o.held && dist(q, o.x, o.z) < 1e-4) q.held = o.held + dt
    if (q.held > 1.2) this.detour(q)
  }
  /** Nothing gained for a while: a way worked out from here, corner by corner. */
  private detour(q: Staff) {
    if (this.t < q.again) return
    q.held = 0
    q.again = this.t + 2.5
    this.feet.way(q, this.me.x, this.me.z)
    q.trail.length = Math.min(q.trail.length, 5)
  }
  protected outer(b: Block): [number, number] {
    return [b.x - b.nx * ((Math.abs(b.nx) ? b.x1 - b.x0 : b.z1 - b.z0) / 2 + 0.5), b.z - b.nz * ((Math.abs(b.nz) ? b.z1 - b.z0 : b.x1 - b.x0) / 2 + 0.5)]
  }
  protected crew(dt: number) {
    const m = this.me
    this.shop.loose.forEach((b) => (b.hits = 0))
    this.fieldT -= dt
    const hunt = this.night && !this.calm
    if (hunt && this.fieldT <= 0) {
      this.fieldT = 0.55
      this.field = this.shop.field(m.x, m.z, 46)
    }
    const speed = this.outside() || this.day === 3 ? 2.35 : this.town ? 1.7 : 1.55
    for (const q of this.staff) {
      if (q.mode === 'off') {
        if (q.again && this.t > q.again && !this.night && this.running) (q.again = 0), this.again(q, 30)
        if ((q.mode as Staff['mode']) === 'off') continue
      }
      if (q.mode !== 'fold') this.feet.free(q)
      const d = dist(q, m.x, m.z)
      let pose: Pose = 'still'
      let v = 0
      q.b.look = 0
      q.b.nod = 0
      if (q.mode === 'roam' || q.mode === 'leave') {
        v = q.mode === 'leave' ? 1.3 : q.v
        if (d > 46 && q.mode === 'roam') this.again(q, 34)
        else if (this.wander(q, v, dt, q.mode === 'leave')) pose = 'walk'
        else if (d < 2.4) q.b.look = clamp(turn(q.yaw, Math.atan2(m.x - q.x, m.z - q.z)), -1.1, 1.1)
        if ((q.mode as Staff['mode']) === 'off') continue
      } else if (q.mode === 'still' || q.mode === 'rest') {
        const e = this.gaze ?? m
        const a = Math.atan2(e.x - q.x, e.z - q.z)
        q.b.look = clamp(turn(q.yaw, a), -1.3, 1.3)
        q.b.nod = q.b.tall > 2 ? 0.18 : 0
        if (q.mode === 'still' && this.night) {
          q.yaw += turn(q.yaw, a) * Math.min(1, dt * 0.8)
          if (hunt && this.t > q.wake) q.mode = 'come'
          else if (this.calm && this.t > q.wake && this.pass(q, dt)) pose = 'walk'
        }
        if (q.mode === 'rest') {
          if (this.t > q.t) q.mode = 'come'
          else if (q.t - this.t > 1.2 && q.t - this.t < 100) {
            const l = this.feet.tread(q, q.x - Math.sin(q.yaw), q.z - Math.cos(q.yaw), 0.7, dt, false)
            if (l < 1 - 0.2 * dt) pose = 'walk'
            q.held = 0
          }
        }
      } else if (q.mode === 'come' && !this.grab) {
        pose = 'walk'
        v = speed * (0.92 + q.b.tall * 0.05)
        // a piece once chosen stays chosen: from half a step away the way in can look different, and they would turn on the spot
        if (q.stand && (!q.at || q.at.down > 0.5 || this.t > q.keep)) q.stand = null
        const bar = q.stand ? q.at : this.barred(q)
        if (q.trail.length && (bar === 'far' || (this.t < q.again && d > 1.4))) {
          this.feet.along(q, bar === 'far' ? v * 1.5 : v, dt)
          if (q.held > 1.2) (q.trail = []), (q.held = 0)
        } else if (bar === 'far') {
          // too far off to feel the way: it is worked out in one go
          if (this.t > q.again) {
            q.again = this.t + 2.5
            this.feet.way(q, this.town ? TOWN.wall + 4 : m.x, this.town ? TOWN.z : m.z)
          } else pose = 'still'
        } else if (bar) {
          if (!q.stand && (!q.at || q.at.down > 0.5)) {
            // each one picks a piece of the front; they spread out
            const front = this.shop.loose.filter((b) => b.down < 0.5 && (this.town ? ['n', 'gate', 's'].includes(b.town ?? '') : !b.town) && dist(b, bar.x, bar.z) < (this.town ? 14 : 3.4))
            const load = (b: Block) => this.staff.filter((o) => o !== q && o.at === b).length
            front.sort((a, b) => load(a) - load(b) + (Math.random() - 0.5) * 0.9)
            q.at = front[0] ?? bar
          }
          const b = q.at!
          this.inward(b)
          const [ox, oz] = this.outer(b)
          const side = (this.staff.indexOf(q) % 2 ? 0.34 : -0.34) * (this.staff.some((o) => o !== q && o.at === b) ? 1 : 0)
          const tx = ox + b.nz * side
          const tz = oz + b.nx * side
          const by = dist(q, clamp(q.x, b.x0, b.x1), clamp(q.z, b.z0, b.z1))
          const ahead = (q.x - b.x) * b.nx + (q.z - b.z) * b.nz < 0
          // once it has begun to walk straight at the piece it keeps to that, or it would go back and forth
          if (dist(q, tx, tz) > (q.stand ? 3.6 : 2.4) || !ahead) (q.stand = null), this.follow(q, v, dt)
          else if (this.feet.tread(q, tx, tz, v, dt) < 0.14 || (q.held > 0.5 && by < 0.8)) {
            q.held = 0
            q.stand = null
            q.mode = 'beat'
            q.t = this.t + 6.5 + Math.random() * 5
            q.foot = 0
          } else if (q.held > 1.6) (q.at = q.stand = null), this.detour(q)
          else {
            if (!q.stand) q.keep = this.t + 5
            q.stand = [tx, tz]
          }
        } else {
          q.at = null
          if (d > 1.2) this.follow(q, v, dt)
          else this.feet.tread(q, m.x, m.z, v, dt)
          if (d < 0.95 && !this.won) this.take(q)
        }
      } else if (q.mode === 'beat' && q.at) {
        const b = q.at
        pose = 'beat'
        q.yaw += turn(q.yaw, Math.atan2(b.nx, b.nz)) * Math.min(1, dt * 6)
        b.hits++
        q.foot += dt
        if (q.foot > 0.62) {
          q.foot = 0
          b.shake = 1
          A.thud(0.35 + 0.65 * this.vol(b.x, b.z, 14), this.pan(b.x, b.z))
          if (Math.random() < 0.35) A.creak(1, this.pan(b.x, b.z))
          this.cc('pound', b.x, b.z)
        }
        if (b.down > 0) {
          q.mode = 'rest'
          q.t = this.t + 3.1
          q.at = null
        } else if (this.t > q.t) {
          q.mode = 'rest'
          q.t = this.t + 2.6 + Math.random() * 2.4
          q.at = null
        }
      } else if (q.mode === 'grab') {
        pose = 'lean'
        q.yaw += turn(q.yaw, Math.atan2(m.x - q.x, m.z - q.z)) * Math.min(1, dt * 5)
        q.b.nod = 0.4
        if (d > 0.72) this.feet.tread(q, m.x, m.z, 1, dt)
      } else if (q.mode === 'fold') {
        pose = 'fold'
        q.b.k = Math.min(1, q.b.k + dt / 1.5)
      }
      // steps you can hear, and the sentence they all know
      if (this.night && pose === 'walk') {
        q.foot += dt * (1 + speed)
        if (q.foot > 1.5) {
          q.foot = 0
          const k = this.vol(q.x, q.z, 18)
          if (k > 0.02) {
            A.tread(k, this.pan(q.x, q.z))
            if (k > 0.3) this.cc('steps', q.x, q.z)
          }
        }
      }
      if (this.night && this.t > q.say && d < 17 && q.mode !== 'fold' && !this.grab) {
        q.say = this.t + 9 + Math.random() * 7
        if (this.quiet && this.t > this.staffSay) {
          this.staffSay = this.t + 8
          this.say(Math.random() < 0.6 ? 'closed' : 'closed2')
        } else A.mumble('staff', 'A loja está fechada, por favor saia', 0.4 + this.vol(q.x, q.z, 18), this.pan(q.x, q.z))
      }
      // whoever gets nowhere stands and waits: nobody walks on the spot
      if (pose === 'walk' && q.held > 0.4) pose = 'still'
      q.b.pose(pose, dt, v)
      q.b.root.position.set(q.x, 0, q.z)
      q.b.root.rotation.y = q.yaw
    }
    this.won = false
    // the furniture answers
    for (const b of this.shop.loose) {
      b.shake = Math.max(0, b.shake - dt * 3.4)
      const mine = this.on === b && this.lean > 0.5
      const mate = b.town && this.folk.some((f) => f.pose === 'lean' && dist(f, b.x, b.z) < 2.8)
      if (b.down > 0) {
        if (b.down < 1) b.down = Math.min(1, b.down + dt * 2.6)
        if (b.down >= 1 && b.shake === 0 && !this.fallen.has(b)) {
          this.fallen.add(b)
          A.crash(this.pan(b.x, b.z))
          this.cc('fall', b.x, b.z)
          this.say('fell', true)
          this.last = thing(b.k, this.L)
        }
        continue
      }
      if (this.up.has(b)) {
        b.push -= dt * 1.4
        if (b.push <= 0.2) this.up.delete(b)
        continue
      }
      if (b.hits) b.push += (dt * this.siege.rate * (0.55 + b.hits * 0.45) * (mate ? 0.5 : 1) * (mine ? 0.12 : 1)) / b.grip
      if (mine) b.push -= dt * (this.fed ? 0.52 : 0.36)
      else if (!b.hits) b.push -= dt * 0.02
      b.push = Math.max(0, b.push)
      if (b.push > 0.45 && b.hits && !mine && !this.warned && this.quiet) {
        this.warned = true
        this.say('gives')
      }
      if (b.push >= 1) b.down = 0.01
    }
  }
  private won = false
  private warned = false
  private staffSay = 0
  private fallen = new Set<Block>()
  private up = new Set<Block>()
  /** Calm nights: they only walk by, up and down the aisle. */
  private pass(q: Staff, dt: number) {
    if (q.idle > 0) return (q.idle -= dt), false
    if (!q.trail.length || q.held > 0.8) {
      const lo = this.town ? -52 : -46
      const [x, z] = this.town ? [-57 + Math.random() * 3, -66 + Math.random() * 20] : [(Math.random() - 0.5) * 3, q.z < lo ? -28 - Math.random() * 6 : -54.4]
      const p = this.feet.nearest(x, z)
      if (!p || dist(q, p[0], p[1]) < 1) return (q.idle = 1), false
      this.feet.way(q, p[0], p[1])
      if (!q.trail.every(([a, b], i) => this.feet.open(i ? q.trail[i - 1][0] : q.x, i ? q.trail[i - 1][1] : q.z, a, b))) return (q.trail = []), (q.idle = 1.2), false
    }
    this.feet.along(q, 0.8, dt)
    return true
  }
  private inward(b: Block) {
    if (b.town) return void ((b.nx = -1), (b.nz = 0))
    const thinX = b.x1 - b.x0 < b.z1 - b.z0
    b.nx = thinX ? Math.sign(this.home.x - b.x) || 1 : 0
    b.nz = thinX ? 0 : Math.sign(this.home.z - b.z) || -1
  }
  protected take(q: Staff) {
    if (this.grab || !this.running || this.gone > 0) return
    q.mode = 'grab'
    this.ui.hush()
    this.queue.length = 0
    this.spoke = 0
    this.say('closed')
    const w = this.s.why
    const why = this.last && !this.outside() ? w.fell.replace('{X}', this.last[0].toUpperCase() + this.last.slice(1)) : this.day === 3 ? w.slow : this.outside() ? w.out : w.open
    this.grab = { s: q, t: 0, why }
    this.path = []
  }
  private held2(dt: number) {
    const g = this.grab!
    g.t += dt
    const { s: q } = g
    // you are turned round, slowly, until all there is is a shirt
    const a = Math.atan2(-(q.x - this.me.x), -(q.z - this.me.z))
    this.me.yaw += turn(this.me.yaw, a) * Math.min(1, dt * 2.6)
    this.me.pitch += (0.16 - this.me.pitch) * Math.min(1, dt * 2)
    this.fadeK = clamp((g.t - 1.7) / 1.5, 0, 1)
    this.ui.dark(this.fadeK, true)
    if (g.t > 3.6) {
      this.grab = null
      this.caught++
      this.last = ''
      this.running = false
      this.ui.tags([], null)
      if (this.caught >= 3) {
        this.caught = 0
        this.over = 'staff'
        this.ui.save(this.snap())
        this.ui.end('staff')
        return
      }
      const s = this.stash ?? this.snap()
      this.ui.wake(this.cp, g.why, this.caught, () => this.begin({ ...s, cp: this.cp, caught: this.caught }))
    }
  }
  stash: Save | null = null

  // ------------------------------------------------------------------ you
  /** What your hands can do right now, besides what the script offers. */
  protected offers(): Act[] {
    const o: Act[] = [...this.acts]
    const m = this.me
    const fx = -Math.sin(m.yaw)
    const fz = -Math.cos(m.yaw)
    if (this.carry) {
      if (this.carry.k === 'dobrado') return o.filter((a) => a.id === 'pile')
      const g = this.spotAt
      return g ? [{ id: 'put', x: g.x, y: Math.min(1.5, model(this.carry.k).h * 0.7), z: g.z, r: 9, text: g.bad ? this.s.nofit : g.mark ? this.s.put : this.s.drop.replace('{x}', thing(this.carry.k, this.L)), w: 9, run: () => this.lay(g) }] : []
    }
    for (const b of this.shop.loose) {
      const y = Math.min(1.35, model(b.k).h * 0.6)
      const inn: [number, number] = [b.x + b.nx * 0.85, b.z + b.nz * 0.85]
      const d = dist(m, b.x, b.z)
      if (b.down >= 1 && d < 7 && this.night) o.push({ id: `up${this.shop.loose.indexOf(b)}`, x: b.x + b.nx * 0.8, y: 0.6, z: b.z + b.nz * 0.8, r: 2.6, text: this.s.up, far: true, p: b, from: [b.x + b.nx * 1.5, b.z + b.nz * 1.5], w: 6, run: () => this.lift(b) })
      else if (b.hits && b.down === 0) {
        if (this.on === b && this.lean > 0.5) {
          if (this.town && b.k === 'muro' && this.t > this.poke) o.push({ id: 'broom', x: b.x, y: 1.12, z: b.z, r: 3, text: this.s.broom, w: 8, p: b, run: () => this.jab(b) })
        } else o.push({ id: `hold${this.shop.loose.indexOf(b)}`, x: b.x, y, z: b.z, r: 1.6, text: this.s.hold, far: true, p: b, from: inn, w: 7, run: () => this.brace(b) })
      } else if (!b.town && !this.night && b.down === 0 && d < 3 && model(b.k).grip) o.push({ id: 'take', x: b.x, y, z: b.z, r: 2.6, p: b, text: this.s.take.replace('{x}', thing(b.k, this.L)), run: () => this.pick(b, b) })
    }
    if (!this.night && this.hasLamp && !this.locked) {
      for (const p of this.shop.near(m.x + fx * 1.4, m.z + fz * 1.4, 1.7)) {
        if (p.gone || !model(p.k).grip || !solid(p)) continue
        const x = clamp(m.x, p.x0, p.x1)
        const z = clamp(m.z, p.z0, p.z1)
        if (dist(m, x, z) > 1.9) continue
        o.push({ id: 'take', x: p.x, y: Math.min(1.35, model(p.k).h * 0.62), z: p.z, r: 3.2, p, text: this.s.take.replace('{x}', thing(p.k, this.L)), run: () => this.pick(p, null) })
      }
      for (const q of this.staff) if (q.mode === 'roam' && !this.asked && dist(q, m.x, m.z) < 5) o.push({ id: 'ask', x: q.x, y: q.b.tall * 0.72, z: q.z, r: 5, text: this.s.ask, w: 2, run: () => {
        this.asked = true
        this.say('ask', true)
        this.say('blank')
      } })
    }
    return o
  }
  private pick(p: Piece, b: Block | null) {
    if (b) this.shop.drop(b)
    else this.shop.take(p)
    this.carry = { k: p.k, c: p.c }
    this.spin = 0
    this.path = []
    A.lift()
    if (!this.lifted) {
      this.lifted = true
      if (this.quiet) this.say('heavy')
    }
  }
  private lifted = false
  /** Where the thing in your arms goes if you let go now. It is always shown, also when there is no room for it. */
  /** What is in your arms can be set down anywhere. The folded ones only go to the pile. */
  get loose() {
    return !!this.carry && this.carry.k !== 'dobrado'
  }
  spotAt: { x: number; z: number; ry: number; mark: boolean; bad: boolean } | null = null
  private quarter = 0
  /** On the chalk when you are looking at it, or on the floor where the crosshair is. */
  /** Where the town's gate runs when it opens, with room for a person beside it: nothing can be left there. */
  rail(p: { x0: number; x1: number; z0: number; z1: number }) {
    return p.x1 > TOWN.wall - 1.65 && p.x0 < TOWN.wall + 0.3 && p.z1 > TOWN.z - 3.75 && p.z0 < TOWN.z - 1.2
  }
  protected aimSpot(): void {
    this.spotAt = null
    if (!this.carry || this.carry.k === 'dobrado') return
    const m = this.me
    const k = this.carry.k
    const fx = -Math.sin(m.yaw)
    const fz = -Math.cos(m.yaw)
    const ok = (x: number, z: number, ry: number) => {
      const p = piece(k, x, z, ry)
      const on = (q: { x: number; z: number }, r: number) => dist(q, clamp(q.x, p.x0, p.x1), clamp(q.z, p.z0, p.z1)) < r
      return this.shop.free(p) && !this.rail(p) && !on(m, 0.36) && !this.folk.some((f) => on(f, 0.34)) && !this.staff.some((q) => q.mode !== 'off' && on(q, 0.34))
    }
    // looking down brings it closer, looking ahead leaves it at arm's length
    const D = clamp(m.pitch < -0.05 ? EYE / Math.tan(-m.pitch) : 9, 1, 2.1)
    const on = this.marksOn
    // something as wide as a sofa covers two outlines
    const wide = model(k).w >= 1.3
    const at = wide ? on.slice(1).map(([x, z], i): [number, number] => [(x + on[i][0]) / 2, (z + on[i][1]) / 2]) : on
    const face = this.town ? -Math.PI / 2 : Math.PI
    let best: [number, number] | null = null
    let bd = 1e9
    for (const [x, z] of at) {
      const dx = x - m.x
      const dz = z - m.z
      const ahead = dx * fx + dz * fz
      const side = Math.abs(dx * fz - dz * fx)
      if (ahead < 0.5 || ahead > 3.4 || side > 0.4 + ahead * 0.34 || side >= bd || !ok(x, z, face)) continue
      bd = side
      best = [x, z]
    }
    if (best) return void (this.spotAt = { x: best[0], z: best[1], ry: face, mark: true, bad: false })
    // the quarter turn only changes well past the diagonal, so it never flickers between two
    if (Math.abs(turn((this.quarter * Math.PI) / 2, m.yaw)) > Math.PI / 4 + 0.14) this.quarter = Math.round(m.yaw / (Math.PI / 2))
    const ry = ((this.quarter + this.spin) * Math.PI) / 2
    const deep = piece(k, 0, 0, ry)
    // the nearest it can be without standing on your feet
    const least = 0.4 + Math.abs(fx) * deep.x1 + Math.abs(fz) * deep.z1
    const far = Math.max(D, least)
    for (let q = far; q >= least - 0.01; q -= 0.1) if (ok(m.x + fx * q, m.z + fz * q, ry)) return void (this.spotAt = { x: m.x + fx * q, z: m.z + fz * q, ry, mark: false, bad: false })
    this.spotAt = { x: m.x + fx * far, z: m.z + fz * far, ry, mark: false, bad: true }
  }
  turnIt(d = 1) {
    if (!this.carry || !this.loose || this.spotAt?.mark) return
    this.spin = (this.spin + d + 4) % 4
    A.step(true)
  }
  private lay(g: { x: number; z: number; ry: number; bad?: boolean }) {
    if (!this.carry) return
    if (g.bad) return A.nope()
    const b = this.shop.add(piece(this.carry.k, g.x, g.z, g.ry, this.carry.c))
    this.inward(b)
    A.setDown(b.grip)
    this.carry = null
    this.spotAt = null
  }
  private settle = 0
  private back = 0.5 // how far from the furniture the head stays while the hands push
  protected brace(b: Block) {
    this.settle = 1.5
    if (dist(this.me, b.x + b.nx * 0.85, b.z + b.nz * 0.85) > 0.3) this.go(b.x + b.nx * (this.wide(b) + 0.42), b.z + b.nz * (this.wide(b) + 0.42))
  }
  private wide(b: Block) {
    return (b.nx ? b.x1 - b.x0 : b.z1 - b.z0) / 2 + b.push * 0.55
  }
  private lift(b: Block) {
    b.down = 0
    b.push = 0.95
    this.fallen.delete(b)
    this.up.add(b)
    this.last = ''
    A.lift()
    this.brace(b)
  }
  /** The broom through the hole. Three pushes and one of them folds. */
  private jab(b: Block) {
    this.poke = this.t + 0.75
    this.jabT = 0.4
    A.lift()
    const q = this.staff.find((s) => s.at === b && s.mode === 'beat')
    if (!q) return
    q.poke++
    if (q.poke >= 3) {
      q.mode = 'fold'
      q.b.k = 0
      q.at = null
      this.folded++
      A.fold(this.pan(q.x, q.z))
      this.cc('fold', q.x, q.z)
      this.say('folded', true)
      // a folded one calls: the others hurry, and one more comes
      this.siege.rate *= 1.18
      const n = this.staff.find((s) => s.mode === 'off')
      if (n) this.still(this.staff.indexOf(n), -36 - Math.random() * 6, -56, 6)
    }
  }
  private jabT = 0

  /** A quick touch on an object uses it. On anything else it does nothing: thumbs rest there. */
  tap(nx: number, ny: number) {
    if (!this.running || this.frozen || this.grab || this.locked) return
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2(nx, ny), this.cam)
    const { x, y, z } = ray.ray.direction
    const a = this.pointed(this.offers(), Math.atan2(-x, -z), Math.asin(y), 0.16)
    if (a) this.use(a)
  }
  /** How far a thing is from the line of sight, in radians, and how far away. Up and down count for less. */
  private aside(a: Act, yaw: number, pitch: number): [number, number] {
    const m = this.me
    const p = a.p
    const h = p ? model(p.k).h : 0
    const cy = Math.cos(pitch)
    const d = [-Math.sin(yaw) * cy, Math.sin(pitch), -Math.cos(yaw) * cy]
    const e = [m.x, this.eye, m.z]
    if (p && a.id !== 'broom') {
      // straight through it?
      const lo = [p.x0, p.y, p.z0]
      const hi = [p.x1, p.y + h, p.z1]
      let t0 = 0
      let t1 = 30
      for (let i = 0; i < 3; i++) {
        const u = (lo[i] - e[i]) / (d[i] || 1e-9)
        const v = (hi[i] - e[i]) / (d[i] || 1e-9)
        t0 = Math.max(t0, Math.min(u, v))
        t1 = Math.min(t1, Math.max(u, v))
      }
      if (t0 <= t1) return [0, t0]
    }
    const l = Math.max(0, (a.x - e[0]) * d[0] + (a.y - e[1]) * d[1] + (a.z - e[2]) * d[2])
    const to = p ? [clamp(e[0] + d[0] * l, p.x0, p.x1), clamp(e[1] + d[1] * l, p.y, p.y + h), clamp(e[2] + d[2] * l, p.z0, p.z1)] : [a.x, a.y, a.z]
    const flat = Math.hypot(to[0] - e[0], to[2] - e[2])
    return [Math.hypot(turn(yaw, Math.atan2(-(to[0] - e[0]), -(to[2] - e[2]))), (Math.atan2(to[1] - e[1], flat) - pitch) * 0.5), flat]
  }
  /** One thing at a time: the one the eyes are on. What was already chosen needs a clear winner to lose its place. */
  private pointed(list: Act[], yaw: number, pitch: number, max: number): Act | null {
    let best: Act | null = null
    let bs = 1e9
    for (const a of list) {
      const d = dist(this.me, a.x, a.z)
      if (d > (a.far ? 16 : this.acts.includes(a) ? Math.max(a.edge ? 16 : 9, a.r) : a.r + 0.4)) continue
      const [o, l] = this.aside(a, yaw, pitch)
      const same = this.best && this.best.id === a.id && this.best.x === a.x && this.best.z === a.z
      if (o > (same ? max * 1.25 : d < 1.2 ? Math.max(max, 0.5) : max)) continue
      const s = o + l * 0.045 - (a.w ?? 0) * 0.03 - (this.acts.includes(a) ? 0.12 : 0) - (same ? 0.06 : 0)
      if (s < bs) {
        bs = s
        best = a
      }
    }
    return best
  }
  go(x: number, z: number, then: (() => void) | null = null, steer = false) {
    this.steer = steer
    const r = this.shop.route(this.me.x, this.me.z, x, z)
    this.path = r.slice(1)
    this.after = then
    const e = this.path[this.path.length - 1] ?? [x, z]
    this.ring.position.set(e[0], 0.03, e[1])
    this.ringT = 1
  }
  /** Does it now if it is within reach; if not, walks there first. The eyes stay yours, unless `keys`: then nobody is moving them. */
  use(a: Act, keys = false) {
    const d = dist(this.me, a.x, a.z)
    if (keys && Math.abs(turn(this.me.yaw, Math.atan2(-(a.x - this.me.x), -(a.z - this.me.z)))) > 0.5) this.lookAt = { x: a.x, y: a.y, z: a.z, t: 0.7 }
    if (a.far || d <= a.r) {
      this.path = []
      this.after = null
      this.steer = keys
      return a.run()
    }
    // a step short of it, on your side
    const p = { x: a.from?.[0] ?? a.x + ((this.me.x - a.x) / d) * 0.8, z: a.from?.[1] ?? a.z + ((this.me.z - a.z) / d) * 0.8 }
    if (!a.from) this.shop.collide(p, 0.4)
    this.go(p.x, p.z, () => {
      const now = this.offers().find((q) => q.id === a.id)
      if (now && dist(this.me, now.x, now.z) <= now.r + 0.6) now.run()
    }, keys)
  }
  /** What is in the crosshair, now. */
  act1(keys = false) {
    if (this.best && this.running && !this.frozen && !this.grab) this.use(this.best, keys)
  }
  useId(id: string, keys = false) {
    if (id === 'way') return void (this.goal && this.go(this.goal.x, this.goal.z, null, keys))
    const a = this.offers().find((q) => q.id === id)
    if (a) this.use(a, keys)
  }
  look(dx: number, dy: number) {
    if (this.grab || this.locked) return
    this.me.yaw += dx
    this.me.pitch = clamp(this.me.pitch + dy, -1.3, 1.25)
    this.steer = false
    this.lookAt = null
  }
  protected walkMe(dt: number) {
    const m = this.me
    const { hand } = this
    if (hand.moving) {
      this.path = []
      this.after = null
      this.lookAt = null
      this.settle = 0
    }
    const weight = this.carry ? 1 - Math.min(0.34, (model(this.carry.k).grip ?? 0.3) * 0.2) : 1
    const top = 3.2 * weight * (this.night ? 1.06 : 1) * this.heft
    const ox = m.x
    const oz = m.z
    let wx = 0
    let wz = 0
    if (!hand.moving && this.path.length) {
      const [x, z] = this.path[0]
      const d = dist(m, x, z)
      const end = this.path.length === 1
      if (d < (end ? 0.12 : 0.45)) {
        this.path.shift()
        if (!this.path.length) {
          const t = this.after
          this.after = null
          t?.()
        }
      } else {
        const e = end ? Math.min(1, d * 1.6 + 0.2) : 1
        wx = ((x - m.x) / d) * e
        wz = ((z - m.z) / d) * e
        // only when nobody holds the eyes do they follow the feet
        if (this.steer && d > 0.8 && !this.lookAt) {
          m.yaw += clamp(turn(m.yaw, Math.atan2(-wx, -wz)), -1, 1) * (1 - Math.exp(-dt * 4.2))
          m.pitch = near(m.pitch, 0, 2, dt)
        }
      }
    }
    m.vx = near(m.vx, wx * top, 10, dt)
    m.vz = near(m.vz, wz * top, 10, dt)
    const gx = m.vx * dt + (Math.cos(m.yaw) * hand.x - Math.sin(m.yaw) * hand.y) * top
    const gz = m.vz * dt + (-Math.sin(m.yaw) * hand.x - Math.cos(m.yaw) * hand.y) * top
    // short strides, so that a late picture never carries you through a thin wall
    const n = Math.max(1, Math.ceil(Math.hypot(gx, gz) / 0.15))
    for (let e = 0; e < n; e++) {
      const [ax, az] = [m.x, m.z]
      m.x += gx / n
      m.z += gz / n
      // people are solid too, a little
      for (const q of [...this.staff, ...this.folk]) if (!('mode' in q) || q.mode === 'roam' || q.mode === 'leave' || q.mode === 'still') {
        const d = dist(m, q.x, q.z)
        if (d < 0.55 && d > 1e-3) (m.x += ((m.x - q.x) / d) * (0.55 - d)), (m.z += ((m.z - q.z) / d) * (0.55 - d))
      }
      // out of one thing may be into the next: a few rounds leave you sliding along both
      for (let i = 0; i < 4 && !this.shop.clear(m.x, m.z, 0.33); i++) this.shop.collide(m, 0.33)
      if (!this.shop.clear(m.x, m.z, 0.33) && this.shop.clear(ax, az, 0.33)) {
        m.x = ax
        m.z = az
      }
    }
    const went = Math.hypot(m.x - ox, m.z - oz)
    // stuck against something on the way: give the walk up
    if (!hand.moving && this.path.length && went < 0.2 * dt) {
      this.block += dt
      if (this.block > 0.5) {
        this.block = 0
        this.path = []
        const t = this.after
        this.after = null
        t?.()
      }
    } else this.block = 0
    this.pace3 = dt > 0 ? near(this.pace3, went / dt, 12, dt) : 0
    m.steps += went
    if (m.steps > this.stride) {
      m.steps = 0
      this.footfall()
    }
    m.bob += went * 2.03
    // leaning is standing against a piece on your side of it, facing it
    let b: Block | null = null
    if (this.night && !this.carry) for (const q of this.shop.loose) {
      if (q.down > 0 || q.town === 'lamp' || model(q.k).solid === false) continue
      const r2 = this.shop.slid(q)
      const x = clamp(m.x, r2.x0, r2.x1)
      const z = clamp(m.z, r2.z0, r2.z1)
      const d = dist(m, x, z)
      this.inward(q)
      if (d < 0.75 && -Math.sin(m.yaw) * -q.nx + -Math.cos(m.yaw) * -q.nz > 0.35 && (!b || q.hits > b.hits)) b = q
    }
    this.on = b
    // the last half step: square to the piece, with the hole in front of the eyes
    if (this.settle > 0 && b && !this.path.length) {
      this.settle -= dt
      const e = 1 - Math.exp(-dt * 4)
      if (this.steer) {
        m.yaw += turn(m.yaw, Math.atan2(b.nx, b.nz)) * e
        m.pitch *= 1 - e
      }
      if (b.nx) m.z += (b.z - m.z) * e
      else m.x += (b.x - m.x) * e
    }
    const want = b && (b.hits || b.push > 0.05) ? 1 : 0
    this.lean = near(this.lean, want, 7, dt)
  }
  protected footfall() {
    A.step(!this.night)
  }
  private block = 0
  private pace3 = 0 // metres a second, really walked
  private gait = 0

  // ------------------------------------------------------------------ one moment
  step(dt: number) {
    if (this.frozen) return
    this.t += dt
    if (this.running) {
      if (this.clock < this.pace.to) this.clock = Math.min(this.pace.to, this.clock + this.pace.rate * dt)
      if (this.gen) {
        if (typeof this.wait === 'number') this.wait -= dt
        for (let n = 0; n < 20 && this.running && (typeof this.wait === 'number' ? this.wait <= 0 : this.wait()); n++) {
          const r = this.gen.next()
          if (r.done) {
            this.gen = null
            break
          }
          this.wait = r.value
        }
      }
    }
    const m = this.me
    if (this.lookAt) {
      const l = this.lookAt
      l.t -= dt
      m.yaw += turn(m.yaw, Math.atan2(-(l.x - m.x), -(l.z - m.z))) * (1 - Math.exp(-dt * 3.6))
      m.pitch = near(m.pitch, Math.atan2(l.y - this.eye, dist(m, l.x, l.z)), 3.6, dt)
      if (l.t <= 0) this.lookAt = null
    }
    if (this.grab) this.held2(dt)
    else if (this.running && !this.locked) this.walkMe(dt)
    // the gate slides behind the next piece of wall
    // it goes back for whoever is in it, and waits for whoever is on the way in
    const under = (q: { x: number; z: number }) => Math.abs(q.x - TOWN.wall) < 0.65 && Math.abs(q.z - TOWN.z) < 1.6
    const late = this.gateTo < this.gate && this.gate > 0.1 && ((under(m) && this.gateT < 5) || (this.gateT < 25 && this.folk.some((f) => under(f) || (f.to && f.x > TOWN.wall - 0.7 && f.x < TOWN.wall + 5 && f.to[f.to.length - 1][0] < TOWN.wall))))
    this.gateT = late ? this.gateT + dt : this.gateTo ? 0 : this.gateT
    this.gate += ((late ? 1 : this.gateTo) - this.gate) * Math.min(1, dt * 2.6)
    const g = this.shop.loose.find((b) => b.town === 'gate')
    if (g) {
      const s = this.gate
      Object.assign(g, piece('muro', TOWN.wall - Math.min(1, s * 4) * 0.62, TOWN.z - s * 2.45, Math.PI / 2, g.c))
    }
    // a piece pushed in on you moves you, whatever else is going on
    for (let i = 0; i < 4 && this.running && !this.shop.clear(m.x, m.z, 0.33); i++) this.shop.collide(m, 0.33)
    if (this.running && !this.shop.clear(m.x, m.z, 0.3)) [m.x, m.z] = this.feet.nearest(m.x, m.z) ?? [m.x, m.z]
    if (this.gone > 0) {
      this.gone = Math.min(1, this.gone + dt / 2.2)
      U.uGone.value = this.gone ** 1.5
    }
    this.fadeK += (this.fade - this.fadeK) * Math.min(1, dt * 2.4)
    if (!this.grab && this.running) this.ui.dark(this.fadeK < 0.01 ? 0 : this.fadeK)
    this.crew(dt)
    this.people(dt)
    this.speak()
    this.aimSpot()
    if (!this.running) return
    this.routeT -= dt
    if (this.goal && this.routeT <= 0) {
      this.routeT = 0.7
      this.route = this.shop.route(m.x, m.z, this.goal.x, this.goal.z)
    }
    this.focus()
  }
  protected people(dt: number) {
    for (const f of this.folk) {
      if (f.pose !== 'sit') this.feet.free(f)
      if (f.to && f.v > 0) {
        const [x, z] = f.to[0]
        if ((!f.trail.length && f.held < 0.1) || f.held > 1) this.feet.way(f, x, z)
        // close enough counts when somebody left a thing on the very spot
        if (this.feet.along(f, f.v, dt) || (f.held > 0.8 && dist(f, x, z) < 1.2)) {
          f.to.shift()
          f.trail = []
          f.held = 0
          if (!f.to.length) {
            f.to = null
            f.pose = f.then ?? 'still'
            if (f.pose === 'lean') f.yaw = Math.PI / 2
          }
        }
      }
      const to = f.eye ?? this.me
      const a = Math.atan2(to.x - f.x, to.z - f.z)
      f.b.look = f.look && f.pose !== 'lean' && (f.eye || dist(f, this.me.x, this.me.z) < 7) ? clamp(turn(f.yaw, a), -1.1, 1.1) : 0
      if (f.pose === 'still' && f.look && Math.abs(turn(f.yaw, a)) > 1.1 && dist(f, this.me.x, this.me.z) < 5) f.yaw += turn(f.yaw, a) * Math.min(1, dt * 2)
      f.b.pose(f.pose === 'walk' && f.held > 0.4 ? 'still' : f.pose, dt, f.v * 0.7)
      f.b.root.position.set(f.x, f.y, f.z)
      f.b.root.rotation.y = f.yaw
    }
  }
  /** One thing is offered: the one in the crosshair. The rest of what matters is a dot, or a name at the edge. */
  private focus() {
    const m = this.me
    if (this.grab || this.frozen) {
      this.best = null
      return this.ui.tags([], null)
    }
    const list = this.offers()
    this.best = this.loose ? (list[0] ?? null) : this.pointed(list, m.yaw, m.pitch, this.reach)
    const { best } = this
    this.cam.updateMatrixWorld()
    const [W, H] = this.wh
    const out: Mark[] = []
    const dot = (id: string, text: string, x: number, y: number, z: number, side: boolean) => {
      const v = PV.set(x, y, z).project(this.cam)
      const seen = v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98
      if (!seen && !side) return
      const s = turn(m.yaw, Math.atan2(-(x - m.x), -(z - m.z)))
      out.push({ id, text, x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, on: best?.id === id, edge: seen ? 0 : s > 0 ? -1 : 1 })
    }
    if (!this.loose) for (const a of list) {
      const d = dist(m, a.x, a.z)
      const story = this.acts.includes(a)
      if (/^(hold|up)/.test(a.id)) dot(a.id, a.text, a.x, a.y, a.z, true)
      else if (story && (a.edge || d < Math.max(9, a.r + 0.4))) dot(a.id, a.text, a.x, a.y, a.z, a.edge || d <= a.r + 0.4)
      else if (a === best && !a.p) dot(a.id, a.text, a.x, a.y, a.z, false)
    }
    if (this.way) dot('way', this.s.way, this.way.x, this.way.y, this.way.z, true)
    this.ui.tags(out, best ? { text: best.text, far: !best.far && dist(m, best.x, best.z) > best.r } : null)
  }
  private way: { x: number; y: number; z: number } | null = null
  private wh: [number, number] = [1, 1]

  // ------------------------------------------------------------------ drawing
  size(w: number, h: number, q: number) {
    this.gl.setPixelRatio(q)
    this.shop.reach = q < 0.75 ? 62 : w < 700 || q < 1 ? 80 : 100
    this.gl.setSize(w, h, false)
    this.cam.aspect = w / h
    this.cam.fov = fovOf(w, h)
    this.wh = [w, h]
    this.cam.updateProjectionMatrix()
    this.shop.haloMat.uniforms.uH.value = h * q
  }
  private arrowsAt(o: THREE.InstancedMesh, on: boolean) {
    let n = 0
    if (on && this.goal && this.route.length > 1 && !this.locked) {
      let left = 2.2
      for (let i = 0; i < this.route.length - 1 && n < 9; i++) {
        const [ax, az] = i ? this.route[i] : [this.me.x, this.me.z]
        const [bx, bz] = this.route[i + 1]
        const l = Math.hypot(bx - ax, bz - az)
        while (left < l && n < 9) {
          const k = left / l
          const wave = this.calm ? 0 : Math.max(0, Math.sin(this.t * 3.1 - n * 0.75)) ** 6
          this.mat.compose(PV.set(ax + (bx - ax) * k, 0.002 + n * 0.0002, az + (bz - az) * k), this.quat.setFromAxisAngle(UP, Math.atan2(-(bx - ax), -(bz - az))), SC.setScalar(0.92 + wave * 0.2))
          o.setMatrixAt(n++, this.mat)
          left += 2.7
        }
        left -= l
      }
    }
    o.count = n
    o.instanceMatrix.needsUpdate = true
  }
  private mat = new THREE.Matrix4()
  private quat = new THREE.Quaternion()
  private lastClock = ''
  draw(dt: number) {
    const m = this.me
    const { cam } = this
    const calm = this.calm
    // the head only goes up and down with the steps, and not at all in calm mode: nothing sways by itself
    this.gait = near(this.gait, calm ? 0 : Math.min(1, this.pace3 / 2.5), 8, dt)
    const bob = Math.sin(m.bob * Math.PI) * 0.018 * this.gait * this.sway
    const lb = this.lean * this.back
    const shove = this.on && !calm ? this.on.shake * this.lean * 0.022 : 0
    cam.position.set(m.x + Math.sin(m.yaw) * (lb + shove), this.eye + bob - this.lean * 0.1, m.z + Math.cos(m.yaw) * (lb + shove))
    cam.rotation.set(m.pitch, m.yaw, 0)
    cam.updateMatrixWorld()
    U.uT.value = this.t % 100
    U.uCam.value.copy(cam.position)
    U.uLit.value = this.lit
    U.uC.value.set(Math.floor(m.x / ROW) * ROW + ROW / 2, Math.floor(m.z / ROW) * ROW + ROW / 2)
    const on = this.lampOn && this.hasLamp ? 1 : 0
    U.uOn.value += ((on ? (this.lean > 0.5 ? 0.62 : 1) * (1 + (calm ? 0 : Math.sin(this.t * 5.1) * 0.02 + Math.sin(this.t * 3.3) * 0.02)) : 0) - U.uOn.value) * Math.min(1, dt * 9)
    PV.set(0.26, -0.3, -0.45).applyMatrix4(cam.matrixWorld)
    U.uLamp.value.copy(PV)
    U.uDir.value.set(0, this.lean > 0.5 ? 0.05 : -0.03, -1).transformDirection(cam.matrixWorld)
    for (let i = 0; i < PTS; i++) {
      const p = this.pts[i]
      if (p) {
        U.uPts.value[i].set(p.x, p.y, p.z, p.r)
        U.uPtc.value[i].set(...p.c)
      } else U.uPts.value[i].set(0, -99, 0, 1)
    }
    this.ground[0].position.set(m.x, 0, m.z)
    this.ground[1].position.x = m.x
    this.ground[1].position.z = m.z
    this.ground[2].position.set(m.x, 0, m.z)
    const hh = Math.floor(this.clock / 60) % 24
    const t = `${String(hh).padStart(2, '0')}:${String(Math.floor(this.clock) % 60).padStart(2, '0')}`
    if (t !== this.lastClock) this.shop.clock((this.lastClock = t), this.clock >= 1300 && this.clock < 1960)
    // halos
    const gl = this.shop.glow
    gl.length = 0
    const nk = U.uNight.value
    if (nk > 0.02 && this.day > 1) for (const [x, y, z] of BULBS) gl.push({ x, y, z, r: 0.8, c: [0.75 * nk, 0.46 * nk, 0.2 * nk] })
    if (nk > 0.02 && this.day > 1) {
      if (this.porch) gl.push({ x: -57.6, y: 3.9, z: -56, r: 5, c: [0.5 * nk, 0.32 * nk, 0.15 * nk] })
      // from the aisles the town is a glow over the shelves
      if (m.x > -59 && Math.abs(m.z + 56) > 4) for (const z of [-65, -56, -47]) gl.push({ x: -66, y: 5, z, r: 15, c: [0.3 * nk, 0.18 * nk, 0.075 * nk] })
    }
    if (this.day === 1 || Math.abs(m.x) < 30) gl.push({ x: 2.6, y: 1.5, z: -62.9, r: 2.2, c: [0.34 * nk, 0.2 * nk, 0.09 * nk] })
    if (this.day === 1 && !this.hasLamp) gl.push({ x: 2.12, y: 0.82, z: -5, r: 1.5, c: [0.3, 0.2, 0.09] })
    if (this.exit) {
      const k = (1 - Math.min(1, this.seenT / 3.4) * 0.75) * (1 - this.door * 0.7) * (0.35 + nk * 0.5)
      gl.push({ x: DOOR.x - 0.6, y: 1.7, z: DOOR.z, r: 11, c: [0.6 * k, 0.58 * k, 0.52 * k] })
    }
    this.leaf.forEach((l, i) => {
      l.visible = this.exit
      l.position.set(DOOR.x - 0.22, 0, DOOR.z + (i ? 1 : -1) * (0.89 + (1 - this.door) * 0.98))
    })
    this.shop.look({ x: m.x, z: m.z, yaw: m.yaw, wide: Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) + 0.25 })
    for (const q of this.staff) if (q.mode !== 'off') this.shop.under(q.x, q.z, 1.25)
    for (const f of this.folk) this.shop.under(f.x, f.z, 1)
    this.shop.flush()
    this.arrowsAt(this.shop.arrows, !this.goal?.chalk)
    this.arrowsAt(this.shop.chalk, !!this.goal?.chalk)
    this.markMesh.forEach((q, i) => {
      const p = this.marksOn[i]
      q.visible = !!p
      if (p) {
        q.position.set(p[0], 0, p[1])
        q.rotation.y = this.town ? Math.PI / 2 : 0
      }
    })
    // what is in your arms, and where it would go
    const c = this.carry
    this.held.visible = !!c
    if (c) {
      const md = model(c.k)
      // on a tall screen it is held smaller and lower, so the floor ahead and the crosshair stay clear
      const wide = Math.min(1, (Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) / 0.75)
      const s = Math.min(0.78, 0.95 / Math.max(md.w, md.h * 0.72)) * wide
      const low = Math.min(0, (wide < 0.9 ? 0.16 : 0.32) - md.h * s * 0.48)
      this.held.geometry = this.shop.geo(c.k)
      this.held.material = this.shop.tinted(c.c, { ao: 0 })
      this.held.scale.setScalar(s)
      this.held.position.set(0, -0.44 - md.h * s * 0.52 + low + bob * 0.8, -1.12 - md.d * s * 0.4)
      this.held.rotation.set(0.12, Math.PI + 0.16 + Math.sin(m.bob * 1.5) * 0.03, calm ? 0 : Math.sin(m.bob * Math.PI * 0.5) * 0.02)
    }
    const g = this.spotAt
    this.ghost.visible = !!(c && g)
    if (c && g) {
      this.ghost.geometry = this.shop.geo(c.k)
      this.ghost.position.set(g.x, 0.01, g.z)
      this.ghost.rotation.y = g.ry
      ;(this.ghost.material as THREE.ShaderMaterial).uniforms.uTint.value.set(...(g.bad ? NO : c.c))
      ;(this.ghost.material as THREE.ShaderMaterial).uniforms.uAlpha.value = g.mark ? 0.72 : 0.5
      const f = piece(c.k, g.x, g.z, g.ry)
      this.foot.position.set(g.x, 0.024, g.z)
      this.foot.scale.set(f.x1 - f.x0 + 0.08, 1, f.z1 - f.z0 + 0.08)
      ;(this.foot.material as THREE.MeshBasicMaterial).color.setRGB(...(g.bad ? NO : g.mark ? YES : LAID))
    }
    this.foot.visible = this.ghost.visible
    // a light edge round the furniture the crosshair is on
    const h = !c && this.best?.p && !('mesh' in this.best.p && (this.best.p as Block).down > 0) && !/^hold|broom/.test(this.best.id) ? this.best.p : null
    this.rim.visible = !!h
    if (h) {
      const md = model(h.k)
      this.rim.geometry = this.shop.geo(h.k)
      this.rim.position.set(h.x, h.y - 0.02, h.z)
      this.rim.rotation.y = h.ry
      this.rim.scale.set(1 + 0.07 / md.w, 1 + 0.05 / md.h, 1 + 0.07 / md.d)
    }
    this.hands.update(dt, { lean: this.lean, hold: !!c, lamp: this.hasLamp && this.lampOn, bob, push: this.on?.hits ? this.on.push + 0.2 : 0, t: this.t, half: Math.tan((cam.fov * Math.PI) / 360) * cam.aspect, wide: c ? clamp((model(c.k).w * this.held.scale.x * 0.5 * 0.56) / 1.05 + 0.06, 0.15, Math.tan((cam.fov * Math.PI) / 360) * cam.aspect * 0.42) : 0.25, back: this.back })
    this.jabT = Math.max(0, this.jabT - dt)
    this.broom.visible = this.jabT > 0
    if (this.jabT > 0) this.broom.position.set(0.12, -0.12, -0.1 - Math.sin((this.jabT / 0.4) * Math.PI) * 0.7)
    this.ringT = Math.max(0, this.ringT - dt * 1.4)
    this.ring.visible = this.ringT > 0
    this.ring.scale.setScalar(1.6 - this.ringT * 0.6)
    ;(this.ring.material as THREE.MeshBasicMaterial).opacity = this.ringT * 0.8
    const n0 = U.uNight.value
    const go = U.uGone.value
    HAZE.setRGB(0.963, 0.82, 0.68).lerp(DEEP, n0).lerp(WHITE, go)
    this.gl.setClearColor(HAZE, 1)
    this.gl.render(this.scene, cam)
  }
  dispose() {
    this.gl.setAnimationLoop(null)
    sweepUp()
    this.gl.dispose()
    this.gl.forceContextLoss()
  }
}
const PV = new THREE.Vector3()
const NO: RGB = [0.86, 0.16, 0.08]
const YES: RGB = [1, 0.98, 0.9]
const LAID: RGB = [0.96, 0.62, 0.42]
// Every number here is already a screen colour: pass them as numbers, never as hex, so three converts nothing.
const HAZE = new THREE.Color()
const DEEP = new THREE.Color(0.043, 0.13, 0.14)
const WHITE = new THREE.Color(1, 0.985, 0.94)
const SC = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)
