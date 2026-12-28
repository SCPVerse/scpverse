// SCP-3008, the chapter "O que se carrega", second piece: from the breakfast after the night to the last page of W.
// Only with ?cap=1. Everybody takes one thing out of the town; yours is the box, down an aisle of its own, because it
// calls. The others walk the next aisle and are seen at every crossing. Whoever does nothing gets there all the same.
import * as THREE from 'three'
import { cap } from '../../ui/captions'
import { P, type Kind, type RGB } from './pv3008-kit'
import type { Block } from './pv3008-shop'
import { DOOR, MARKS2, PILE, third, TOWN } from './pv3008-plans'
import { both, type Say } from './pv3008-words'
import { DCC, DT } from './pv3008-dinner-words'
import { BENCH, CHALK, Evening, PLACE, SEATS, SPOT } from './pv3008-dinner'
import type { Folk, Save, Script, Staff } from './pv3008-game'
import * as A from './pv3008-sound'

const Q = Math.PI / 2
const TAU = Math.PI * 2
const turn = (a: number, b: number) => ((((b - a) % TAU) + TAU * 1.5) % TAU) - Math.PI
const dist = (a: { x: number; z: number }, x: number, z: number) => Math.hypot(a.x - x, a.z - z)
/** Where the box waits, tied up again: by the gate, or still outside it. */
const PAST = { x: -57.8, z: -55.3 }
const NEAR = { x: -62.5, z: -57.1 }
/** The aisle of the others, one over from yours, and the crossings from which the two see each other. */
const NEXT = -42.6
const CROSS = [-70, -84, -98]
const LEFT = { x: PILE.x + 0.4, z: PILE.z + 3.8 }
const LEAF = { x: PILE.x - 1.5, z: PILE.z + 4.2 }
/** Inside the gate, out of the way of whoever looks through it. */
const WAIT: Record<string, [number, number]> = { yara: [-62.3, -53.2], caio: [-63.6, -52.2], vem1: [-65, -58.7], vem2: [-65.7, -59.7], nair: [-63.7, -58.3] }

export class Leaving extends Evening {
  private hauling = false
  private foot2 = 0
  private told2 = 0
  private sag: { town: string; to: number } | null = null
  private sagK = 0
  private things2: { f: Folk; m: THREE.Mesh }[] = []
  private posts = new Map<Staff, [number, number]>()
  private tail = false // some of them come after the box
  private reading: Folk | null = null

  begin(s: Save) {
    this.hauling = this.tail = false
    this.foot2 = this.told2 = this.sagK = 0
    this.sag = this.reading = this.gaze = null
    this.heft = this.sway = 1
    this.stride = 1.55
    this.things2 = []
    this.posts.clear()
    super.begin(s)
  }
  protected *story(): Script {
    if (this.eve.at < 6) return yield* super.story()
    this.set()
    if (this.eve.at <= 6) yield* this.things()
    if (this.eve.at <= 7) yield* this.haul()
    yield* this.lastPage()
  }

  // ------------------------------------------------------------------ the place, on the day they leave
  private plan(clock: boolean) {
    const p = third(false)
    return {
      ...p,
      add: [...p.add.filter(([k]) => k !== 'cadeira' && k !== 'prato'),
        ...(['yara', 'caio', 'nair', 'rui'] as const).map((id, i): (typeof p.add)[0] => ['cadeira', ...PLACE[id], [P.coral, P.sage, P.mustard, P.teal][i]]), ['banco', BENCH.x, BENCH.z, -Q] as (typeof p.add)[0]],
      clocks: [...(p.clocks ?? []), ...(clock ? [[BENCH.x - 0.02, 0.585, BENCH.z - 0.3, -Q, 0.4] as [number, number, number, number, number]] : [])],
    }
  }
  private set() {
    const { at, box } = this.eve
    this.day = 3
    this.shop.build(this.plan(at === 6))
    this.wall()
    this.hasLamp = this.town = true
    this.home = { x: TOWN.x + 6, z: TOWN.z }
    this.pts = this.lamps()
    this.daylight()
    this.put1('estante', ...MARKS2[0], Q, 'livros', P.birch)
    for (const [id, c] of [['yara', P.plum], ['rui', P.persimmon], ['caio', P.rose]] as const) this.put1('cadeira', SEATS[id].x, SEATS[id].z, id === 'caio' ? Math.PI : 0, `cad-${id}`, c)
    this.put1('prato', -70, -56.2, 1, 'prato1', P.white, 0.77)
    this.put1('prato', SPOT.x, SPOT.z, 0.4, 'prato-rui', P.white, SPOT.y)
    this.cot = this.put1(at === 6 ? 'caminha2' : 'caminha0', CHALK.x, CHALK.z, Q, 'caminha', P.mustard)
    this.bent()
    // the one that gives way in daylight, with nobody touching it: the north one, in full view from the table
    this.sag = { town: 'n', to: 1.6 }
    if (at > 6) this.sagK = 1
    for (const id of ['yara', 'caio', 'nair', 'vem1', 'vem2']) {
      const f = this.body(id, ...WAIT[id], Q, 'still')
      if (id === 'vem1') this.give(f, 'pratos', P.white)
      if (id === 'vem2') this.give(f, 'planta', P.white, 0.6)
      if (at === 6) continue
      if (id === 'yara') this.give(f, 'relogio', P.persimmon)
      if (id === 'caio') this.give(f, 'coberta', P.mustard)
      if (id === 'nair') this.give(f, 'caderno', P.white)
    }
    if (at === 6) {
      const p = box === 'out' ? PAST : NEAR
      this.box = this.put1('mantimento', p.x, p.z, box === 'out' ? Q : 0.2, 'caixa')
      this.gaze = { ...p }
      Object.assign(this.who('caio'), { x: CHALK.x - 1.35, z: CHALK.z - 0.1, eye: CHALK })
      Object.assign(this.who('yara'), { x: -63.2, z: -53.4, eye: BENCH })
      this.stand(-66.3, -55.3, -Q)
      return void this.time(560, 600, 80)
    }
    if (at === 7) {
      this.take1()
      this.stand(-61.6, -56, -Q)
      this.staffAtGate(true)
      // the others have gone ahead
      for (const id of ['yara', 'caio', 'vem1', 'vem2']) this.lead(this.who(id), 0)
      return void this.time(660, 700, 20)
    }
    this.line = 1e9
    this.leave1()
    for (const id of ['yara', 'caio', 'vem1', 'vem2']) this.gone1(this.who(id))
    this.move(this.who('nair'), -44, -112, -Q)
    this.stand(-55.7, -112.3, 0)
    this.time(760, 775, 60)
  }
  /** Held in front, with both hands. */
  private give(f: Folk, k: Kind, c: RGB, s = 1) {
    const m = new THREE.Mesh(this.shop.geo(k), this.shop.tinted(c, { ao: 0 }))
    m.scale.setScalar(s)
    m.position.set(0, f.b.tall * 0.58, 0.36)
    f.b.root.add(m)
    this.things2.push({ f, m })
  }
  private ungive(f: Folk) {
    this.things2 = this.things2.filter((q) => q.f !== f || (q.m.removeFromParent(), false))
  }
  private gone1(f: Folk) {
    f.b.root.removeFromParent()
    this.folk = this.folk.filter((q) => q !== f)
    this.things2 = this.things2.filter((q) => q.f !== f)
  }
  /** Two who were walking past, as they do all day. */
  private staffAtGate(there: boolean) {
    for (const [i, ax, az, x, z] of [[0, -54.6, -50, -54.9, -54.9], [3, -56.2, -62.5, -55.7, -57]] as const) {
      const q = this.staff[i]
      if (there) this.put(q, x, z, -Q)
      else this.stroll(q, ax, az, x, z)
    }
  }
  private stroll(q: Staff, ax: number, az: number, x: number, z: number) {
    this.put(q, ax, az, Math.atan2(x - ax, z - az))
    Object.assign(q, { mode: 'roam', v: 1.15, trail: [[x, z]] })
    this.posts.set(q, [x, z])
  }
  /** The way of the others, up to a crossing. Side by side, not one on top of the other. */
  private lead(f: Folk, k: number, v = 2.6) {
    const n = ['yara', 'caio', 'vem1', 'vem2', 'nair'].indexOf(f.id)
    const x = NEXT + [-1.3, 0.2, 0.9, 1.2, -1.2][n]
    const z = CROSS[k] + [0.2, 1.2, -0.3, 0.8, -0.9][n]
    this.send(f, k || f.x > NEXT - 3 ? [[x, z]] : [[-58.4, -56.5], [-50, -56 + (n % 3) * 0.6 - 0.6], [x, -57.5], [x, z]], 'still', v)
  }

  // ------------------------------------------------------------------ one thing each
  private *things(): Script {
    const s = DT[this.L]
    const out = this.eve.box === 'out'
    const [yara, caio, nair] = ['yara', 'caio', 'nair'].map((id) => this.who(id))
    this.eve.at = 6
    this.ui.save(this.snap())
    yield 1.3
    // in broad daylight, with nobody near it
    const w = this.shop.loose.find((b) => b.town === this.sag!.town)!
    this.glance(w.x, 1.5, w.z, 3.2)
    nair.eye = yara.eye = { x: w.x, z: w.z }
    let creak = 0
    const t0 = this.t
    yield () => {
      this.sagK = Math.min(1, (this.t - t0) / 2)
      if (this.t > creak) (creak = this.t + 0.5), A.creak(4, this.pan(w.x, w.z))
      return this.sagK >= 1
    }
    A.setDown(1.4)
    cap(DCC.sag, this.pan(w.x, w.z))
    yield 0.7
    yield* this.tell('kWall', 'kThing')
    // the bed holds up a wall; what was on it can go
    this.glance(CHALK.x, 0.7, CHALK.z, 3)
    A.paper()
    this.shop.drop(this.cot)
    this.cot = this.put1('caminha0', CHALK.x, CHALK.z, Q, 'caminha', P.mustard)
    this.give(caio, 'coberta', P.mustard)
    yield* this.tell('kCaio')
    caio.eye = undefined
    this.send(caio, [WAIT.caio], 'still', 1.6)
    yara.eye = BENCH
    this.send(yara, [[BENCH.x - 0.8, BENCH.z - 0.2]], 'still', 1.7)
    this.glance(BENCH.x, 0.7, BENCH.z, 4)
    const t1 = this.t
    yield () => !yara.to || this.t - t1 > 5
    this.shop.drop(this.shop.loose.find((b) => b.town === 'relogio') ?? this.bedside1())
    this.shop.build(this.plan(false), true)
    this.give(yara, 'relogio', P.persimmon)
    A.lift()
    yield* this.tell('kClock')
    yara.eye = undefined
    this.send(yara, [WAIT.yara], 'still', 1.6)
    this.give(nair, 'caderno', P.white)
    nair.eye = undefined
    this.glance(nair.x, 1.25, nair.z, 5)
    yield* this.tell('kBook')
    // and then the reason, seen before it is said: the gate opens while she thinks of him
    this.open(true)
    this.staffAtGate(false)
    this.say('kKnock')
    for (const f of this.folk) f.eye = { x: -55, z: -56 }
    this.glance(-55, 1.8, -56, 9)
    const t2 = this.t
    yield () => ((!this.posts.size && this.gate > 0.8) || this.t - t2 > 8) && this.quiet
    yield 0.6
    yield* this.tell('kLook', 'kFar', ...(out ? (['kIn'] as Say[]) : []))
    // the others go out right past them, and not one head turns
    for (const f of this.folk) f.eye = undefined
    for (const id of ['yara', 'caio', 'vem1', 'vem2']) this.lead(this.who(id), 0)
    this.glance(-56, 1.6, -56, 5)
    yield 2.4

    const at = this.gaze!
    if (out) this.line = -56.9
    this.goal = out ? { x: -59, z: -56.2, chalk: true } : { x: at.x - 0.9, z: at.z + 0.7, chalk: true }
    let up = false
    this.act({ id: 'haul', x: at.x, y: 0.4, z: at.z, r: 2.3, text: s.box, from: [this.goal.x, this.goal.z], p: this.box!, run: () => (up = true) })
    this.ask('kHelp', 'box')
    this.glance(at.x, 0.5, at.z, 4)
    yield () => up || this.waited(15)
    this.did()
    this.acts = []
    this.goal = null
    if (!up) {
      // she picks it up herself and puts it in your arms
      this.send(nair, [out ? [-58.5, -56.3] : [at.x - 0.6, at.z - 0.9]], 'still', 1.9)
      const t3 = this.t
      yield () => up || !nair.to || this.t - t3 > 6
      this.shop.drop(this.box!)
      this.box = null
      this.ungive(nair)
      this.give(nair, 'mantimento', P.white, 0.9)
      this.gaze = nair
      A.lift()
      const m = this.me
      const d = Math.max(0.1, dist(nair, m.x, m.z))
      if (d > 1.9) this.send(nair, [[m.x + ((nair.x - m.x) / d) * 1.6, m.z + ((nair.z - m.z) / d) * 1.6]], 'still', 1.7)
      const t4 = this.t
      yield () => !nair.to || this.t - t4 > 7
      this.ungive(nair)
      this.give(nair, 'caderno', P.white)
    }
    this.take1()
    A.lift()
    this.rustle()
    // out of the picture, so the gate is in it
    this.send(nair, [out ? [-59.4, -57] : [-63.4, -58.6]], 'still', 1.5)
    yield* this.tell(out ? 'kHeavyOut' : 'kHeavy')
    this.glance(-55.2, 1.9, -56, 3)
    yield* this.tell('kTurn')
  }
  /** What is not there to be dropped is dropped without harm. */
  private bedside1(): Block {
    return this.put1('relogio', BENCH.x + 0.09, BENCH.z - 0.3, -Q, 'relogio', P.persimmon, 0.47)
  }
  private take1() {
    if (this.box) this.shop.drop(this.box)
    this.box = null
    this.carry = { k: 'mantimento', c: P.cream }
    this.spin = 0
    this.path = []
    this.gaze = this.me
    this.hauling = true
    this.heft = 0.8
    this.stride = 1.02
    this.sway = 1.9
  }

  // ------------------------------------------------------------------ the aisle of its own
  private *haul(): Script {
    this.eve.at = 7
    this.ui.save(this.snap())
    this.line = 1e9
    this.time(660, 755, 60)
    if (!this.gateTo) this.open(true)
    const nair = this.who('nair')
    // the ones who are in your aisle before you
    for (const [i, ax, az, x, z] of [[1, -57.5, -84, -57.5, -75.5], [2, -54.5, -99, -54.5, -90.5]] as const) this.stroll(this.staff[i], ax, az, x, z)
    this.goal = { x: PILE.x, z: -112.4, chalk: true }
    this.ask('kWay', 'haul')
    yield 1.6
    this.lead(nair, 0, 3)
    let k = 0 // the crossing they are at
    let waved = 0
    const Z0 = -58
    const says: Say[] = ['kSee', 'kNear', 'tills']
    let follow = false
    let self = false // the feet go by themselves
    const by1 = (k: number) => (k === 0 ? this.who('yara') : nair)
    yield () => {
      const m = this.me
      this.heft = 0.8 - 0.2 * Math.max(0, Math.min(1, (Z0 - m.z) / 50))
      if (!waved && !this.path.length && this.idle(self ? 0.4 : 6)) (self = true), this.go(this.goal!.x, this.goal!.z, null, true)
      if (this.hand.moving) self = false
      // once you are in the aisle with it, they come too
      if (!this.calm && m.z < -63) this.tail = true
      const all = ['yara', 'caio', 'vem1', 'vem2', 'nair'].map((id) => this.who(id)).filter(Boolean)
      const by = by1(k)
      if (k < 3) {
        const here = m.z < CROSS[k] + 1.3 && Math.abs(m.x + 56) < 5
        if (here && !waved && dist(by, NEXT, CROSS[k]) < 4 && !by.to) {
          waved = this.t
          for (const f of all) f.eye = m
          this.ungive1(by, true)
          by.pose = 'wave'
          by.yaw = Math.atan2(m.x - by.x, m.z - by.z)
          // seen from the edge of the eye: the name of whoever waves, on the side they are on
          this.act({ id: 'see', x: by.x, y: 1.5, z: by.z, r: 40, far: true, text: by === nair ? 'Nair' : 'Yara', run: () => (this.lookAt = { x: by.x, y: 1.5, z: by.z, t: 2 }) })
          if (self) {
            this.path = []
            this.lookAt = { x: by.x, y: 1.4, z: by.z, t: 3 }
          }
          this.say(says[k], true)
        }
        // they do not wait for ever for somebody who went past without looking
        if ((waved && this.t - waved > 4) || m.z < CROSS[k] - 5) {
          k++
          waved = 0
          this.drop('see')
          by.pose = 'still'
          this.ungive1(by, false)
          for (const f of all) {
            f.eye = undefined
            if (k < 3) this.lead(f, k, 2.7)
            else if (f !== nair) this.send(f, [[-30, CROSS[2]], [-16, CROSS[2]]], 'still', 2.2)
            else this.send(f, [[NEXT, -110], [-44, -112]], 'still', 2.4)
          }
        }
      }
      if (!follow && this.tail && m.z < -76.5 && this.quiet && this.staff.some((q) => q.mode === 'roam' && !this.posts.has(q) && dist(q, m.x, m.z) < 14)) (follow = true), this.say('kFollow')
      return m.z < -106.5 && Math.abs(m.x + 56) < 6
    }
    this.did()
    this.acts = []
    this.goal = { x: PILE.x, z: -112.6, chalk: true }
    for (const id of ['yara', 'caio', 'vem1', 'vem2']) this.gone1(this.who(id))
    if (nair.x > NEXT - 1 || nair.z > -109) this.send(nair, [[NEXT, -110], [-44, -112]], 'still', 2.8)
    let put = false
    this.act({ id: 'pile', x: PILE.x, y: 1, z: PILE.z + 2.4, r: 4.6, text: DT[this.L].put, from: [PILE.x, -112.6], run: () => (put = true) })
    this.glance(PILE.x, 1, PILE.z, 3)
    this.ask('pile', 'put')
    yield () => put || this.waited(11)
    if (!put && dist(this.me, PILE.x, -112.6) > 1.2) {
      this.go(PILE.x, -112.6, null, true)
      const t0 = this.t
      yield () => put || !this.path.length || this.t - t0 > 7
    }
    this.did()
    this.acts = []
    this.goal = null
    this.lookAt = { x: LEFT.x, y: 0.3, z: LEFT.z, t: 2 }
    yield 0.6
    this.leave1()
    A.setDown(1.6)
    this.rustle(1.4)
  }
  private ungive1(f: Folk, hide: boolean) {
    for (const q of this.things2) if (q.f === f) q.m.visible = !hide
  }
  private leave1() {
    this.carry = null
    this.hauling = this.tail = false
    this.heft = this.sway = 1
    this.stride = 1.55
    this.gaze = { x: PILE.x, z: PILE.z }
    this.box = this.put1('mantimento', LEFT.x, LEFT.z, 0.3, 'caixa')
    this.put1('pagina', LEAF.x, LEAF.z, 0.5, 'folha', P.white, 0.03).mesh!.material = this.shop.tinted(P.white, { ao: 0 })
  }

  // ------------------------------------------------------------------ the last page
  private *lastPage(): Script {
    this.eve.at = 8
    this.ui.save(this.snap())
    const nair = this.who('nair')
    yield 1.4
    if (this.staff.some((q) => q.mode !== 'off')) yield* this.tell('kFree')
    this.send(nair, [[-53.7, -112.5]], 'still', 2.6)
    this.glance(-50, 1.5, -112, 2.6)
    const t0 = this.t
    yield () => !nair.to || this.t - t0 > 12
    yield* this.tell('kDone')
    nair.eye = LEAF
    this.goal = { x: LEAF.x + 0.4, z: LEAF.z + 1.2, chalk: true }
    this.glance(LEAF.x, 0.1, LEAF.z, 2.6)
    let got = false
    const sheet = this.shop.loose.find((b) => b.town === 'folha')!
    this.act({ id: 'leaf', x: LEAF.x, y: 0.12, z: LEAF.z, r: 2.6, text: DT[this.L].leaf, from: [LEAF.x + 0.3, LEAF.z + 1.1], p: sheet, run: () => (got = true) })
    this.ask('kHand', 'leaf')
    yield () => got || this.waited(14)
    this.did()
    this.acts = []
    this.goal = null
    this.path = []
    A.paper()
    this.fade = 1
    yield 0.8
    // side by side, with the long aisle behind her
    this.shop.drop(sheet)
    this.staff.forEach((q) => this.off(q))
    this.ungive(nair)
    this.give(nair, 'pagina', P.white)
    this.things2[this.things2.length - 1].m.rotation.x = -0.6
    this.stand(-56.9, -111.9, -Q)
    // beside you, half turned, so the two of you look at the same sheet
    this.move(nair, -55.2, -112.65, 0.25)
    nair.eye = { x: -55, z: -110 }
    this.reading = nair
    this.frozen = true
    this.eui.page(() => {
      this.frozen = false
      A.paper()
    })
    yield 0.05
    this.fade = 0
    this.lookAt = { x: -54.9, y: 1.25, z: -112.3, t: 5 }
    yield 3.2
    yield* this.tell('kFool')
    yield 2.4
    // what she sees when she looks up
    this.shop.build(third(true), true)
    this.exit = true
    this.pts = [...this.lamps(), { x: DOOR.x - 1.5, y: 2, z: DOOR.z, r: 30, c: [1.25, 1.2, 1.1] }]
    A.doors(0.6, 0.2)
    cap(both('doors'), 0.2)
    this.reading = null
    // the sheet goes down with her arm
    this.ungive(nair)
    const sheet2 = new THREE.Mesh(this.shop.geo('pagina'), this.shop.tinted(P.white, { ao: 0 }))
    sheet2.position.set(0, -0.24, 0)
    sheet2.rotation.z = Q
    nair.b.j.handL.add(sheet2)
    nair.eye = DOOR
    this.lookAt = { x: DOOR.x, y: 1.7, z: DOOR.z, t: 6 }
    yield 4.6
    this.running = false
    this.acts = []
    this.fade = this.fadeK = 0
    this.ui.tags([], null)
    this.eui.close({ ...this.eve, at: 9 })
    this.ui.dark(0)
  }

  // ------------------------------------------------------------------ what is different on this day
  protected footfall() {
    if (!this.hauling) return super.footfall()
    A.laden(this.foot2++ % 2 === 0)
    if (this.t < this.told2) return
    this.told2 = this.t + 7
    cap(DCC.laden)
  }
  protected crew(dt: number) {
    const s = this.sag
    if (this.eve.at > 5 && s) for (const b of this.shop.loose) if (b.town === 'n' || b.town === 's') {
      const was = this.crooked(b.town) ? (b.town === 'n' ? 0.8 : 0.42) : 0
      b.push = b.town === s.town ? Math.min(0.86, was + (s.to - was) * this.sagK * this.sagK) : was
    }
    if (this.eve.at > 5) for (const q of this.staff) this.mind(q, dt)
    super.crew(dt)
    // further in than any night pushed it
    if (this.eve.at > 5 && s && this.sagK) for (const b of this.shop.loose) if (b.town === s.town) b.push = Math.max(b.push, 0.86 * this.sagK, (this.crooked('n') ? 0.8 : 0) + (s.to - (this.crooked('n') ? 0.8 : 0)) * this.sagK * this.sagK)
  }
  /** One of them by day: walks as always until the box is near. Then it stops, turns, and comes along, never close. */
  private mind(q: Staff, dt: number) {
    if (q.mode === 'off') return
    const to = this.gaze ?? this.me
    const d = dist(q, to.x, to.z)
    const post = this.posts.get(q)
    if (post) {
      if (dist(q, ...post) > 0.4 && q.trail.length && !(this.hauling && d < 7.5)) return
      this.posts.delete(q)
    }
    q.idle = 0
    if (this.tail && d > (q.mode === 'roam' ? 6.5 : 9)) {
      const m = this.me
      q.mode = 'roam'
      q.v = 1.9
      if (q.held > 0.5 || !q.trail.length) this.feet.way(q, m.x, m.z)
      else q.trail[q.trail.length - 1] = [m.x, m.z]
      return
    }
    q.mode = 'still'
    q.wake = 1e9
    q.trail = []
    q.held = 0
    q.yaw += turn(q.yaw, Math.atan2(to.x - q.x, to.z - q.z)) * Math.min(1, dt * 1.3)
  }
  protected people(dt: number) {
    super.people(dt)
    for (const { f, m } of this.things2) {
      if (!m.visible) continue
      const { j } = f.b
      for (const n of ['L', 'R']) {
        j[`arm${n}`].rotation.set(-0.62, 0, n === 'L' ? 0.16 : -0.16)
        j[`fore${n}`].rotation.set(-0.95, 0, 0)
      }
    }
    if (this.reading) this.reading.b.nod = 0.5
    else for (const f of this.folk) if (this.eve.at > 5) f.b.nod = 0
  }
}
