// SCP-3008, the chapter "O que se carrega", first piece: from the dinner of the second night to the morning after it.
// Only with ?cap=1. The shop, the walking, the staff and the walls are those of pv3008-game.ts; what is here is who
// sits where, what each one asks for, and a night that nobody can lose. Whoever does nothing still gets to the morning.
import { cap } from '../../ui/captions'
import type { Mark } from '../../ui/look'
import { hush, note } from '../../audio/sound'
import type { Lang } from '../../i18n'
import { P, hex, type RGB } from './pv3008-kit'
import { piece, type Block } from './pv3008-shop'
import { Body, PEOPLE, type Pose } from './pv3008-folk'
import { MARKS2, second, TOWN } from './pv3008-plans'
import { walker } from './pv3008-walk'
import { line, type Say, type Who } from './pv3008-words'
import { DCC, DT, HOW, type Eve, type How, type Seat } from './pv3008-dinner-words'
import { EYE, Game, type Act, type Folk, type Save, type Script, type Staff, type Ui } from './pv3008-game'
import * as A from './pv3008-sound'

/** Two from the town that fell. They have no name yet. */
PEOPLE.vem1 = { skin: hex('#b07a55'), hair: hex('#8f8a86'), top: hex('#6f7f9a'), low: hex('#3d3a40'), cut: 1, tall: 1.58 }
PEOPLE.vem2 = { skin: hex('#e2b592'), hair: hex('#6a3b22'), top: hex('#8b9a5b'), low: hex('#4d4238'), cut: 0, tall: 1.78 }

const Q = Math.PI / 2
const TAU = Math.PI * 2
const turn = (a: number, b: number) => ((((b - a) % TAU) + TAU * 1.5) % TAU) - Math.PI
const dist = (a: { x: number; z: number }, x: number, z: number) => Math.hypot(a.x - x, a.z - z)
const to = (ax: number, az: number, bx: number, bz: number) => Math.atan2(-(bx - ax), -(bz - az))
const TABLE = { x: -70, z: -56 }
/** The three free chairs. n: on the side of the north wall. */
export const SEATS: Record<Seat, { x: number; z: number }> = { yara: { x: -70, z: -56.8 }, rui: { x: -69, z: -56.8 }, caio: { x: -70, z: -55.2 } }
export const PLACE: Record<string, [number, number, number]> = { yara: [-71, -56.8, 0], caio: [-71, -55.2, Math.PI], nair: [-72.1, -56, Q], rui: [-67.9, -56, -Q] }
export const BENCH = { x: -60.96, z: -54.15 }
const COT = { x: -66.5, z: -50.7 }
export const CHALK = { x: -61.16, z: -49.72 }
const BOX = { x: -63.2, z: -59.3 }
const INN = { x: -66.7, z: -57.9 }
export const OUTB = { x: -58, z: -54.2 }
/** Where each one stands at night. Never in front of the middle of a piece: that place is for whoever comes to help,
 * and from there the whole town has to be seen. */
const POST: Record<'yara' | 'caio' | 'rui', [number, number]> = { yara: [-61.4, -62.2], caio: [-61.4, -49.8], rui: [-61.4, -57] }
/** Nearer than this and a body fills the picture. Whoever leans on a wall, arms out, takes more of it. */
const ROOM = (pose: Pose) => (pose === 'lean' ? 1.7 : 1.15)
/** Where he sat, beside his clock. */
export const SPOT = { x: BENCH.x - 0.04, y: 0.47, z: BENCH.z + 0.24 }
/** Nobody of ours goes past this line: the gate is for Rui. */
export const LINE = -60.68

export interface EveUi extends Ui {
  /** Stays until it was done: who asked, and what the hand does for it. */
  hold(who: Who, text: string, how: string): void
  close(e: Eve): void
  /** The last page of W.'s notebook. Closes by itself if nobody touches it. */
  page(done: () => void): void
}

export class Evening extends Game {
  eve: Eve = { at: 0 }
  /** Fingers were used last: set by the page. */
  touch = false
  protected eui: EveUi
  /** How far out you may go. */
  protected line = LINE
  private seat: { x: number; z: number } | null = null
  private chair: Block | null = null
  protected wants: { k: Say; how: How } | null = null
  private shown = false
  private rested = 0 // seconds since anybody touched anything
  private asleep: Folk | null = null
  private rui!: Folk
  protected cot!: Block
  protected box: Block | null = null
  private mine: Block | null = null
  private force = 0
  private ends = false
  private paces = 0
  private gazed = 0
  private shownAt = 0 // since when what was asked for is on the screen
  private heave: { b: Block; t: number } | null = null
  private leant = 0
  private toWall: { b: Block; t: number } | null = null // asked to push it: the body turns to it on arriving
  private told = false

  constructor(cv: HTMLCanvasElement, ui: EveUi, L: Lang, calm: boolean) {
    // what can be used here has its name under the dot, as long as two names do not touch
    super(cv, { ...ui, tags: (t, aim) => ui.tags(named(t, cv.clientWidth), aim) }, L, calm)
    this.eui = ui
  }
  begin(s: Save) {
    this.eve = { ...(s.eve ?? { at: 0 }) }
    this.seat = this.chair = this.wants = this.asleep = this.box = this.mine = null
    this.shown = this.ends = false
    this.rested = this.force = this.paces = this.gazed = this.shownAt = this.leant = 0
    this.heave = this.toWall = null
    this.told = false
    this.eye = EYE
    this.line = LINE
    this.porch = true
    super.begin({ ...s, cp: 'n2', loose: [], fed: true, caught: 0 })
  }
  snap(): Save {
    return { cp: 'n2', loose: [], fed: true, folded: 0, caught: 0, eve: { ...this.eve } }
  }
  protected mark(at: number) {
    this.eve.at = at
    this.ui.save(this.snap())
  }

  // ------------------------------------------------------------------ asking
  /** Said once, and then it stays on the screen until it was done. */
  protected ask(k: Say, how: How) {
    this.wants = { k, how }
    this.shown = false
    this.rested = 0
    this.say(k)
  }
  protected did() {
    this.wants = null
    if (this.shown) this.ui.hush()
    this.shown = false
  }
  protected speak() {
    const k = this.queue[0]
    super.speak()
    if (k && this.queue[0] !== k) {
      this.shown = false
      const f = this.folk.find((q) => q.id === line(k, this.L).who)
      if (f && this.seat) {
        // the table listens to whoever is speaking; so do your eyes, when nobody is using them
        for (const q of this.folk) q.eye = q === f ? undefined : { x: f.x, z: f.z }
        if (this.rested > 3 && !this.calm) this.lookAt = { x: f.x, y: 1.15, z: f.z, t: 1.8 }
      }
    }
    if (this.wants && !this.shown && this.quiet && this.running) {
      const { who, text } = line(this.wants.k, this.L)
      this.eui.hold(who, text, HOW[this.wants.how][this.touch ? 1 : 0][this.L])
      this.shown = true
      this.shownAt = this.t
    }
  }
  protected *tell(...ks: Say[]): Script {
    for (const k of ks) {
      this.say(k)
      yield () => this.quiet
      yield 0.3
    }
  }
  /** True once nobody has touched anything for so long. Whoever is doing something is never hurried. */
  protected idle(secs: number) {
    return this.rested > secs
  }
  /** The same, counted from when the question could be read. */
  protected waited(secs: number) {
    return this.shown && this.t - this.shownAt > secs && this.idle(secs * 0.4)
  }
  protected glance(x: number, y: number, z: number, t = 2.6) {
    if (this.rested > 1.2) this.lookAt = { x, y, z, t }
  }
  protected put1(k: Parameters<typeof piece>[0], x: number, z: number, ry: number, town: string, c: RGB = P.cream, y = 0) {
    return this.shop.add(piece(k, x, z, ry, c, y), { town })
  }
  /** One thing becomes another in the same place: a plate that was eaten, a box that was opened. */
  private swap(b: Block, k: Parameters<typeof piece>[0]) {
    const n = this.put1(k, b.x, b.z, b.ry, b.town!, b.c, b.y)
    this.shop.drop(b)
    return n
  }

  // ------------------------------------------------------------------ the place
  protected *story(): Script {
    const { eve } = this
    this.place()
    if (eve.at <= 0) yield* this.supper()
    if (eve.at <= 1) yield* this.small()
    if (eve.at <= 2) yield* this.food()
    if (eve.at <= 3) yield* this.siegeNight()
    if (eve.at <= 4) yield* this.voices()
    yield* this.morning()
  }
  /** Everything where it is at that hour. */
  private place() {
    const { eve } = this
    const { at } = eve
    const plan = second(23)
    this.day = 2
    this.shop.build({
      ...plan,
      add: [...plan.add.filter(([k]) => k !== 'cadeira' && k !== 'prato'),
        ['cadeira', ...PLACE.yara, P.coral], ['cadeira', ...PLACE.caio, P.sage], ['cadeira', ...PLACE.nair, P.mustard], ['cadeira', ...PLACE.rui, P.teal],
        ['banco', BENCH.x, BENCH.z, -Q]],
      clocks: [...(plan.clocks ?? []), [BENCH.x - 0.02, 0.585, BENCH.z - 0.3, -Q, 0.4]],
    })
    this.wall()
    this.hasLamp = this.town = true
    this.home = { x: TOWN.x + 6, z: TOWN.z }
    this.gate = this.gateTo = 0
    this.pts = this.lamps()
    this.put1('estante', ...MARKS2[0], Q, 'livros', P.birch)
    this.put1('relogio', BENCH.x + 0.09, BENCH.z - 0.3, -Q, 'relogio', P.persimmon, 0.47)
    for (const [id, c] of [['yara', P.plum], ['rui', P.persimmon], ['caio', P.rose]] as const) this.put1('cadeira', SEATS[id].x, SEATS[id].z, id === 'caio' ? Math.PI : 0, `cad-${id}`, c)
    for (const [i, [x, z]] of ([[-71, -56.2], [-70, -56.2], [-69, -56.2], [-71, -55.8], [-70, -55.8], [-71.4, -56], [-68.6, -56]] as const).entries()) this.put1('prato', x, z, i, `prato${i}`, P.white, 0.77)
    this.cot = this.put1(eve.tucked || at > 1 ? 'caminha2' : 'caminha', at > 3 ? CHALK.x : COT.x, at > 3 ? CHALK.z : COT.z, Q, 'caminha', P.mustard)
    if (at > 3) this.shop.loose.find((b) => b.town === 's')!.grip = 2
    if (at <= 2) this.box = this.put1('mantimento', BOX.x, BOX.z, 0.35, 'caixa')
    else this.lay1(eve.box ?? 'in')
    if (at > 0) this.clear()
    this.cast()
    if (at === 0) this.stand(-67.3, -52.5, to(-67.3, -52.5, -70.6, -56.2))
    else if (at < 3) this.stand(-67.4, -53.4, to(-67.4, -53.4, COT.x, at === 1 ? COT.z : -57))
    else if (at === 3) this.stand(-65, -55.6, -Q)
    else if (at === 4) this.stand(eve.hole ? LINE - 0.1 : -61.2, eve.hole ? -56 : -51, -Q)
    else this.wakeUp()
    if (at === 4) {
      this.daylight(false)
      this.lampOn = true
      this.clock = 1640
    } else {
      this.daylight()
      this.clock = [1230, 1272, 1284, 1300, 0, 1984][at]
    }
    this.time(null, this.clock, 1)
  }
  /** The first look of the morning: his bench and the gate he went out by, both in the picture, on a phone too. */
  private wakeUp() {
    this.stand(-66, -55.2, to(-66, -55.2, BENCH.x, BENCH.z) + (this.cam.aspect < 0.8 ? 0.08 : -0.2))
  }
  private lay1(where: 'in' | 'out', k: 'mantimento' | 'mantimento2' = 'mantimento') {
    const at = where === 'in' ? INN : OUTB
    if (this.box) this.shop.drop(this.box)
    this.box = this.put1(k, at.x, at.z, where === 'in' ? 0.2 : Q, 'caixa')
  }
  protected body(id: string, x: number, z: number, yaw: number, pose: Pose): Folk {
    const b = new Body(this.shop, this.geoOf, { who: id })
    this.scene.add(b.root)
    const f: Folk = { ...walker(x, z, yaw), id, b, pose, to: null, v: 1.5, look: true, y: pose === 'sit' ? -0.02 : 0 }
    this.folk.push(f)
    return f
  }
  private cast() {
    const { at, hole } = this.eve
    const sit = (id: string) => this.body(id, ...PLACE[id], 'sit')
    if (at < 3) {
      sit('yara')
      sit('nair')
      if (at === 0) sit('caio')
      else this.body('caio', COT.x - 1.2, COT.z - 0.7, 0.8, 'still')
      this.rui = at === 0 ? sit('rui') : this.body('rui', 0, 0, 0, 'still')
      if (at > 0) this.perch(this.rui, BENCH.x - 0.03, BENCH.z + 0.26, -Q)
      return
    }
    if (at === 5) return this.dawnFolk()
    this.body('yara', ...POST.yara, Q, at === 3 ? 'still' : 'lean')
    this.body('nair', -63.4, -58.4, Q, 'still')
    this.body('caio', at === 3 ? POST.caio[0] : CHALK.x - 1.06, at === 3 ? POST.caio[1] : CHALK.z, Q, at === 3 ? 'still' : 'lean')
    this.rui = this.body('rui', ...POST.rui, Q, 'still')
    if (at === 4 && hole) this.bedtime()
  }
  /** Where everybody is when the lights come back. There is no Rui. */
  private dawnFolk() {
    this.body('yara', -63.4, -53.1, Q, 'still').eye = BENCH
    this.body('caio', CHALK.x - 1.3, CHALK.z - 0.9, 1, 'still').eye = CHALK
    this.bent()
    this.body('nair', -64.6, -59, Q, 'still').eye = { x: -66, z: -52 }
    this.body('vem1', SEATS.caio.x, SEATS.caio.z, Math.PI, 'sit').eye = TABLE
    this.body('vem2', SEATS.rui.x, SEATS.rui.z, 0, 'sit').eye = TABLE
  }
  /** A wall where nobody of the two of you put their hands is still pushed in by day, with what fell off it. */
  protected crooked(town: string) {
    return !this.calm && !(this.eve.held ?? []).includes(town)
  }
  protected bent() {
    if (this.crooked('n')) {
      this.put1('caixas', -62.3, -60.1, 0.5, 'caiu')
      for (const [i, [x, z]] of ([[-61.7, -61.2], [-62.4, -61.6], [-61.9, -62.2]] as const).entries()) this.put1('caderno', x, z, i * 1.7, `caiu${i}`)
    }
    if (this.crooked('s')) for (const [i, [x, z]] of ([[-61.8, -51.2], [-62.3, -51.9], [-61.7, -51.9]] as const).entries()) this.put1('caderno', x, z, 1 + i * 1.9, `caiu${i + 3}`)
  }
  private perch(f: Folk, x: number, z: number, yaw: number) {
    Object.assign(f, { x, z, yaw, pose: 'sit', y: -0.02, to: null, trail: [], held: 0 })
  }
  /** On your mattress, on his back. */
  private bedtime() {
    const f = this.rui
    this.folk = this.folk.filter((q) => q !== f)
    this.asleep = f
  }
  private wake() {
    const f = this.asleep!
    this.asleep = null
    f.b.root.rotation.set(0, 0, 0)
    Object.assign(f, { x: -64, z: -49.2, yaw: Q, y: 0, pose: 'still', to: null, trail: [], held: 0 })
    this.folk.push(f)
  }

  // ------------------------------------------------------------------ dinner
  private *supper(): Script {
    this.mark(0)
    this.time(1230, 1272, 95)
    yield 0.9
    this.ask('jIn', 'walk')
    const s = DT[this.L]
    let pick: Seat | null = null
    for (const [id, text] of [['yara', s.sYara], ['rui', s.sRui], ['caio', s.sCaio]] as const) {
      const { x, z } = SEATS[id]
      this.act({ id: `sit-${id}`, x, y: 0.8, z, r: 2.4, text, from: [x, z < -56 ? -57.7 : -54.3], run: () => (pick = id) })
    }
    yield () => !!pick || this.idle(22)
    const id: Seat = pick ?? 'rui'
    this.eve.seat = id
    this.did()
    this.acts = []
    yield* this.sit(id)
    this.say(id === 'rui' ? 'jSeatRui' : id === 'caio' ? 'jSeatCaio' : 'jSeatYara', true)
    yield () => this.quiet
    // the plate stays there to be eaten for the whole conversation
    const plate = this.mine!
    let ate = false
    this.act({ id: 'eat', x: plate.x, y: 0.82, z: plate.z, r: 3, text: s.eat, w: 1, run: () => {
      ate = true
      A.eat()
      this.drop('eat')
      this.did()
      this.swap(plate, 'prato0')
    } })
    this.ask('jEat', 'eat')
    yield () => ate || this.idle(11)
    this.did()
    yield 0.6
    yield* this.tell('jRule', 'jCaio1', 'jRui1', 'jYara1', 'jRui2', 'jYara2', 'jPlate')
    yield 0.8
    const q = SEATS[id]
    const yaw = q.z < -56 ? Math.PI : 0
    const f = [-Math.sin(yaw), -Math.cos(yaw)]
    const r = [Math.cos(yaw), -Math.sin(yaw)]
    const wide = this.cam.aspect < 0.8 ? 0.35 : 0.56 // both answers fit a phone, and do not touch on a wide screen
    let said: Say | null = null
    this.drop('eat')
    this.lookAt = { x: q.x + f[0] * 2, y: 1.05, z: q.z + f[1] * 2, t: 1.6 }
    for (const [i, k, text] of [[-1, 'jWin', s.aWin], [1, 'jWho', s.aWho]] as const) this.act({ id: `say${i}`, x: q.x + f[0] * 1.6 + r[0] * i * wide, y: 1.02, z: q.z + f[1] * 1.6 + r[1] * i * wide, r: 3, text, run: () => (said = k) })
    this.ask('jAsk', 'say')
    yield () => !!said || this.idle(14)
    this.did()
    this.acts = []
    yield* this.tell(said ?? 'jMute', 'jRui3')
    // and then nobody says anything for a while
    for (const p of this.folk) p.eye = p.id === 'yara' ? { x: -70, z: -56.2 } : { x: TABLE.x, z: TABLE.z }
    yield 2.4
    this.mark(1)
    yield* this.rise()
  }
  private *sit(id: Seat): Script {
    this.path = []
    this.fade = 1
    yield 0.75
    const c = this.shop.loose.find((b) => b.town === `cad-${id}`)!
    this.shop.drop(c)
    this.chair = c
    const q = SEATS[id]
    this.seat = q
    this.eye = 1.2
    this.stand(q.x, q.z, q.z < -56 ? Math.PI : 0)
    this.me.pitch = -0.16
    this.mine = this.shop.loose.find((b) => b.town === (id === 'yara' ? 'prato1' : id === 'rui' ? 'prato2' : 'prato4'))!
    // hers is still hers: you get another one
    if (id === 'yara') this.mine = this.put1('prato', -69.6, -56.22, 1, 'prato7', P.white, 0.77)
    this.fade = 0
    yield 0.5
  }
  private *rise(): Script {
    this.fade = 1
    yield 0.75
    const q = this.seat!
    this.seat = null
    this.eye = EYE
    this.stand(q.x, q.z < -56 ? -57.75 : -54.25, to(q.x, q.z < -56 ? -57.75 : -54.25, COT.x, COT.z))
    this.put1('cadeira', this.chair!.x, this.chair!.z, this.chair!.ry, this.chair!.town!, this.chair!.c)
    this.chair = null
    for (const f of this.folk) f.eye = undefined
    const caio = this.folk.find((f) => f.id === 'caio')!
    Object.assign(caio, { x: COT.x - 1.2, z: COT.z - 0.7, yaw: 0.8, y: 0, pose: 'still' })
    this.perch(this.rui, BENCH.x - 0.03, BENCH.z + 0.26, -Q)
    // everybody has eaten; hers is still full
    this.clear()
    this.fade = 0
    yield 0.5
  }
  private clear() {
    for (const b of [...this.shop.loose]) if (b.k === 'prato' && b.town !== 'prato1') this.swap(b, 'prato0')
  }

  // ------------------------------------------------------------------ the small bed
  private *small(): Script {
    this.time(1272, 1284, 40)
    this.goal = { x: COT.x + 0.2, z: COT.z - 1.3, chalk: true }
    let tuck = false
    this.act({ id: 'tuck', x: COT.x, y: 0.5, z: COT.z, r: 2.3, text: DT[this.L].tuck, from: [COT.x + 0.2, COT.z - 0.95], p: this.cot, run: () => (tuck = true) })
    this.ask('jBed1', 'bed')
    yield () => tuck || dist(this.me, COT.x, COT.z) < 2.6 || this.idle(13)
    this.goal = null
    this.glance(COT.x, 0.4, COT.z)
    this.say('jBed2')
    yield () => (tuck && this.quiet) || this.idle(20)
    this.did()
    this.drop('tuck')
    this.eve.tucked = true
    this.cot = this.swap(this.cot, 'caminha2')
    A.paper()
    yield 0.7
    yield* this.tell('jBed3')
    this.mark(2)
  }

  // ------------------------------------------------------------------ the box of food
  /** Something as light as this is carried to a place, not set down anywhere. */
  get loose() {
    return super.loose && this.carry!.k !== 'mantimento'
  }
  private *food(): Script {
    this.time(1284, 1300, 60)
    const s = DT[this.L]
    this.goal = { x: BOX.x - 0.3, z: BOX.z + 1, chalk: true }
    let up = false
    this.act({ id: 'box', x: BOX.x, y: 0.35, z: BOX.z, r: 2.3, text: s.box, from: [BOX.x - 0.4, BOX.z + 0.95], p: this.box!, run: () => (up = true) })
    this.ask('jBox1', 'box')
    yield () => up || this.idle(16)
    this.goal = null
    this.did()
    this.drop('box')
    let where = null as 'in' | 'out' | null
    if (up) {
      this.shop.drop(this.box!)
      this.box = null
      this.carry = { k: 'mantimento', c: P.cream }
      this.spin = 0
      this.path = []
      A.lift()
      // first what is wrong with it, with the box in the hands and nothing to decide
      this.rustle()
      this.say('jLight', true)
      yield () => this.quiet
      this.rustle(0.8)
      yield* this.tell('jCloth')
      this.act({ id: 'boxin', x: INN.x, y: 0.5, z: INN.z, r: 2.2, text: s.boxin, from: [INN.x + 0.9, INN.z - 0.2], run: () => (where = 'in') })
      this.act({ id: 'boxout', x: TOWN.wall, y: 1.4, z: TOWN.z, r: 2.2, text: s.boxout, from: [-61.5, -56], run: () => (where = 'out') })
      this.ask('jGate', 'carry')
      yield () => !!where || this.waited(26)
    }
    this.did()
    this.acts = []
    this.queue.length = 0
    const put = where ?? 'in'
    this.eve.box = put
    const carried = !!this.carry
    this.carry = null
    if (put === 'out') {
      this.open(true)
      yield 1.1
      this.lay1('out')
      A.setDown(0)
      this.rustle()
      yield 1.2
      this.open(false)
      this.say('jOut2', true)
    } else {
      this.lay1('in')
      A.setDown(0)
      this.rustle()
      this.say(carried && where ? 'jIn2' : 'jIdle', true)
    }
    yield () => this.quiet
    this.mark(3)
  }
  protected rustle(vol = 1) {
    for (let i = 0; i < 3; i++) hush({ f: 1500 + i * 260, to: 620, q: 0.9, dur: 0.08, vol: 0.055 * vol, at: i * 0.09 })
    cap(DCC.rustle)
  }

  // ------------------------------------------------------------------ the night
  private *siegeNight(): Script {
    const s = DT[this.L]
    const f = (id: string) => this.folk.find((q) => q.id === id)!
    this.time(1300, 1315, 40)
    this.eve.held = undefined
    for (const q of this.folk) q.y = 0
    this.send(f('yara'), [POST.yara], 'still', 2.2)
    this.send(f('caio'), [POST.caio], 'still', 2.2)
    this.send(f('nair'), [[-63.4, -58.4]], 'still', 2)
    this.send(this.rui, [POST.rui], 'still', 2)
    this.say('five', true)
    this.say('walls')
    // he says what the hole is for before anything there can be chosen
    this.say('jSpy')
    yield () => !this.queue.length
    this.glance(TOWN.wall, 1.64, TOWN.z, 2.4)
    yield () => this.quiet
    let post: 'hole' | 'wall' | null = null
    this.act({ id: 'hole', x: TOWN.wall, y: 1.64, z: TOWN.z, r: 2.1, text: s.hole, from: [-61.1, -56], run: () => (post = 'hole') })
    this.act({ id: 'wall', x: TOWN.wall, y: 1.5, z: -51, r: 2.1, text: s.wall, from: [-61.2, -51], run: () => (post = 'wall') })
    this.ask('jNight', 'post')
    yield () => !!post || this.waited(22)
    this.did()
    this.acts = []
    this.eve.hole = post === 'hole'
    this.say(this.eve.hole ? 'jHole' : post ? 'jWall' : 'jQuiet', true)
    const door = this.shop.loose.find((b) => b.town === 'gate')!
    const thin = this.shop.loose.find((b) => b.town === 's')!
    if (post) {
      this.brace(this.eve.hole ? door : thin)
      this.lookAt = { x: -50, y: 1.62, z: this.eve.hole ? -56 : -51, t: 2 }
    }
    let down = false
    if (this.eve.hole) this.send(this.rui, [[-64.1, -49.3]], 'still', 1.5)
    else this.send(this.rui, [POST.rui], 'lean', 1.5)
    yield () => this.quiet
    this.time(1315, 1320, 5)
    const lie = () => {
      if (this.eve.hole && !down && !this.rui.to) (down = true), this.bedtime()
    }
    yield () => (lie(), this.clock >= 1320)
    yield* this.dusk()
    lie()
    if (this.eve.hole && !down) (down = true), this.bedtime()
    this.pts = this.lamps()
    f('yara').pose = f('caio').pose = 'lean'
    this.say(this.calm ? 'calmt' : 'closed', true)
    // twice as many when the box is in here with you. Outside it keeps some of them busy
    const out = this.eve.box === 'out'
    this.siege = { rate: out ? 0.13 : 0.21, from: this.t, n: 0 }
    const spots: [number, number, number][] = [[-47, -56, 0], [-48, -51, 0], [-48.5, -53.6, 1], [-45, -57, 6], [-46, -50, 9], [-44, -55, 13], [-43, -52, 17]]
    if (out) {
      for (const [i, [x, z]] of ([[-56.7, -54], [-57.4, -52.9], [-56.9, -55.3]] as const).entries()) {
        this.still(i, x, z, 1e6)
        this.staff[i].yaw = Math.atan2(OUTB.x - x, OUTB.z - z)
      }
      spots.slice(0, 3).forEach(([x, z, w], i) => this.still(i + 3, x, z, w))
    } else spots.forEach(([x, z, w], i) => this.still(i, x, z, w))
    this.time(1320, 1640, 36)
    const t0 = this.t
    const gone = () => this.t - t0
    let asked = false
    let told = false
    const help = () => {
      const hit = this.shop.loose.some((b) => b.hits && b.push > 0.12)
      if (!asked && hit && this.lean < 0.5 && this.quiet && gone() > 4) (asked = true), this.ask('hHold', 'hold')
      if (this.wants && (this.lean > 0.5 || this.waited(16))) this.did()
      if (!told && gone() > 11 && this.quiet && !this.wants) (told = true), this.say(out ? 'jCallOut' : 'jCall')
    }
    yield () => (help(), gone() > 18)
    // the thin wall comes in, and somebody has already gone for the only thing that fits there
    const caio = f('caio')
    if (!this.calm) this.force = 0.1
    this.send(caio, [[COT.x - 1.35, COT.z - 0.2]], 'still', 2.9)
    yield () => (help(), !caio.to)
    this.glance(-62.6, 0.8, -50, 4)
    let scrape = 0
    const L0 = dist(COT, CHALK.x, CHALK.z)
    let k = 0
    let last = this.t
    yield () => {
      help()
      const dt = this.t - last
      last = this.t
      k = Math.min(1, k + (dt * 1.35) / L0)
      const x = COT.x + (CHALK.x - COT.x) * k
      const z = COT.z + (CHALK.z - COT.z) * k
      Object.assign(this.cot, piece('caminha2', x, z, Q, this.cot.c))
      Object.assign(caio, { x: x - 1.06, z, yaw: Q, pose: 'lean', to: null, trail: [], held: 0 })
      caio.b.pose('walk', dt * 0.5, 1)
      if (this.t > scrape) {
        scrape = this.t + 0.42
        A.creak(3, this.pan(x, z))
        hush({ f: 420, to: 240, q: 0.7, dur: 0.34, vol: 0.05, pan: this.pan(x, z) })
        cap(DCC.drag, this.pan(x, z))
      }
      return k >= 1
    }
    this.force = 0
    thin.grip = 2.4
    thin.push = Math.min(thin.push, 0.3)
    A.setDown(1.4)
    yield 0.5
    if (this.quiet || !this.wants) this.say('jWood')
    yield () => (help(), gone() > 31 && this.quiet)
    this.did()
    this.mark(4)
  }

  // ------------------------------------------------------------------ voices
  private *voices(): Script {
    const s = DT[this.L]
    const { hole } = this.eve
    const yara = this.folk.find((q) => q.id === 'yara')!
    this.time(null, 1700, 30)
    // the pounding stops, and what comes next has a voice
    this.siege.rate = 0
    this.staff.forEach((q, i) => {
      if (q.mode === 'off') return
      q.mode = 'leave'
      q.at = q.stand = null
      q.say = 1e9
      this.feet.way(q, i % 2 ? -56 : -42, i % 2 ? -36 : -76)
    })
    yield 1.8
    const a = this.body('vem1', -49.5, -56.3, -Q, 'still')
    const b = this.body('vem2', -50.5, -55.7, -Q, 'still')
    this.send(a, [[-58.3, -56.5]], 'still', 2.8)
    this.send(b, [[-58.6, -55.6]], 'still', 2.8)
    yield () => (!a.to && !b.to) || dist(a, -58.3, -56.5) < 2
    for (const i of [0, 0.22, 0.44]) window.setTimeout(() => this.running && A.thud(0.45, this.pan(-60, -56)), i * 1000)
    cap(DCC.knock, this.pan(-60, -56))
    this.glance(-59.4, 1.5, -56, 3)
    if (hole) {
      let show = false
      this.act({ id: 'show', x: TOWN.wall, y: 1.62, z: TOWN.z, r: 2.6, text: s.face, from: [-61.1, -56], run: () => (show = true) })
      this.ask('jKnock', 'face')
      yield () => show || this.idle(13)
      this.did()
      this.acts = []
      this.say('jFace', true)
      yield () => this.quiet
      if (this.asleep) this.wake()
      this.send(this.rui, [[-61.9, -57.1]], 'still', 2.6)
      yield () => !this.rui.to
      yield* this.tell('jSlept')
    } else {
      yield* this.tell('jKnock', 'jFace')
      if (dist(this.rui, ...POST.rui) > 1) {
        this.send(this.rui, [POST.rui], 'still', 2.4)
        yield () => !this.rui.to
      }
    }
    this.glance(this.rui.x, 1.5, this.rui.z, 2.4)
    yield* this.tell('jOpen')
    // out of the way of whoever comes in
    if (Math.abs(this.me.z + 56) < 1.5 && this.me.x > -62.2) this.go(-62.7, -54.6, () => (this.lookAt = { x: -60, y: 1.4, z: -56, t: 3 }))
    // from the thin wall a bookcase stands between you and the gate: two steps back and you see it
    else if (this.me.x > -63 && this.me.z > -54.8) this.go(-64.2, -54.6, () => (this.lookAt = { x: -60, y: 1.4, z: -56, t: 3 }))
    this.rui.pose = 'still'
    // none of them is near when it opens: nobody is seen being taken
    this.staff.forEach((q) => dist(q, -57, -56) < 15 && this.off(q))
    this.open(true)
    yield 0.9
    this.send(a, [[-62.6, -57.9], [-65, -58.9]], 'still', 2.5)
    this.send(b, [[-62.4, -56.2], [-64.6, -57.7]], 'still', 2.5)
    yield () => a.x < -61.8 && b.x < -61.8
    yield* this.tell('jStuck', ...(this.calm ? (['jCalmOut'] as Say[]) : []))
    this.send(this.rui, [[-61, -56.3], [-58.3, -56.9]], 'still', 1.9)
    this.glance(-59.4, 1.4, -56.3, 3.4)
    yield () => this.rui.x > -59.1
    this.open(false)
    // the light over the gate goes with it. In calm mode it stays on: he is waiting under it
    if (!this.calm) {
      this.porch = false
      this.pts = this.pts.slice(0, 2)
      A.lampOn()
    }
    yield () => this.gate < 0.06
    A.thud(1, this.pan(-60, -56))
    cap(DCC.shut, this.pan(-60, -56))
    this.rui.b.root.removeFromParent()
    this.folk = this.folk.filter((q) => q !== this.rui)
    // and it is quiet
    yield 2.4
    this.send(yara, [[-67.6, -54.5]], 'still', 1.8)
    this.send(a, [[-68.9, -54.4]], 'still', 1.5)
    this.send(b, [[-67.9, -57.5]], 'still', 1.5)
    this.say('jCome')
    this.time(null, 1980, 4.5)
    yield () => this.quiet && this.clock >= 1980
    yield* this.sunrise()
    // by the light of day each one is somewhere, and one place has nobody
    this.fade = 1
    yield 0.8
    this.folk.forEach((q) => q.b.root.removeFromParent())
    this.folk = []
    this.porch = true
    this.dawnFolk()
    // his bench and the gate, before anything else
    this.path = []
    this.lookAt = null
    this.ui.hush() // nothing said in the night is still on the screen
    this.wakeUp()
    this.fade = 0
    yield 0.6
  }

  // ------------------------------------------------------------------ morning
  private *morning(): Script {
    this.mark(5)
    this.time(1984, 1996, 60)
    const { eve } = this
    const s = DT[this.L]
    const nair = this.folk.find((f) => f.id === 'nair')!
    if (eve.box === 'out') {
      this.lay1('out', 'mantimento2')
      for (const [i, [x, z]] of ([[-57.1, -53.7], [-57.3, -55.2], [-58.3, -53], [-56.4, -54.5]] as const).entries()) this.put1('dobrado', x, z, i * 1.3, `d${i}`)
    }
    const yara = this.folk.find((f) => f.id === 'yara')!
    let last = this.t
    let seen = false
    let tick = 0
    let called = 0 // when nobody had answered
    const watch = () => {
      const dt = this.t - last
      last = this.t
      const m = this.me
      const d = dist(m, BENCH.x, BENCH.z)
      if (this.t > tick && d < 7) {
        tick = this.t + 1
        note({ f: 2100, dur: 0.02, vol: 0.02 * (1 - d / 8), pan: this.pan(BENCH.x, BENCH.z) })
        if (Math.floor(this.t) % 6 === 0) cap(DCC.tick, this.pan(BENCH.x, BENCH.z))
      }
      // looking at an empty bench for a moment is looking for him
      const on = d < 13 && Math.abs(turn(m.yaw, to(m.x, m.z, BENCH.x, BENCH.z))) < 0.2
      this.gazed = on && this.rested < 6 ? this.gazed + dt : 0
      if (this.gazed > 1.1) {
        if (!called) eve.looked = true
        else seen = true
      }
    }
    // she has made him a plate. It goes where he sits, and then she waits for the gate
    const plate = this.put1('prato', yara.x, yara.z, 0, 'prato-rui', P.white, 1.02)
    const hands = () => {
      watch()
      Object.assign(plate, piece('prato', yara.x + Math.sin(yara.yaw) * 0.36, yara.z + Math.cos(yara.yaw) * 0.36, yara.yaw, plate.c, 1.02))
    }
    let t0 = this.t
    yield () => (hands(), this.t - t0 > 0.7)
    yara.eye = BENCH
    this.send(yara, [[BENCH.x - 0.75, BENCH.z + 0.75]], 'still', 1.25)
    yield () => (hands(), !yara.to || this.t - t0 > 7)
    Object.assign(plate, piece('prato', SPOT.x, SPOT.z, 0.4, plate.c, SPOT.y))
    A.setDown(0)
    t0 = this.t
    yield () => (watch(), this.t - t0 > 0.8)
    yara.eye = { x: TOWN.wall + 3, z: TOWN.z }
    this.send(yara, [[-61.5, -55.5]], 'still', 1.25)
    yield () => (watch(), !yara.to || this.t - t0 > 6)
    this.say('jRuiUp', true)
    yield () => (watch(), this.quiet)
    // and nobody answers
    t0 = this.t
    yield () => (watch(), this.t - t0 > 2.2)
    called = this.t
    this.gazed = 0
    nair.eye = BENCH
    this.act({ id: 'clock', x: BENCH.x, y: 0.62, z: BENCH.z - 0.2, r: 2.4, text: s.clock, from: [BENCH.x - 0.8, BENCH.z], run: () => (seen = true) })
    yield () => (watch(), seen || (this.t - called > 7 && this.idle(6)) || this.t - called > 22)
    this.acts = []
    this.lookAt = { x: BENCH.x, y: 0.6, z: BENCH.z, t: 2.2 }
    yield 1.2
    yield* this.tell('jClock')
    yield 0.9
    // only now somebody goes to the box
    const at = eve.box === 'out' ? OUTB : INN
    if (eve.box === 'out') {
      this.send(nair, [[-61.8, -57]], 'still', 1.5)
      yield () => !nair.to
      this.open(true)
      yield 1
      this.send(nair, [[-59.4, -56.7], [-58.2, -55.5]], 'still', 1.4)
      this.lookAt = { x: at.x, y: 0.3, z: at.z, t: 2.6 }
    } else {
      this.send(nair, [[at.x + 0.2, at.z + 0.85]], 'still', 1.5)
      this.lookAt = { x: at.x, y: 0.5, z: at.z, t: 3 }
      yield () => !nair.to
    }
    for (const f of this.folk) f.eye = at
    this.goal = { x: eve.box === 'out' ? -60.8 : at.x + 0.9, z: eve.box === 'out' ? -56.2 : at.z - 0.6, chalk: true }
    let here = false
    this.rested = 0
    this.act({ id: 'near', x: at.x, y: 0.45, z: at.z, r: 2.6, text: s.near, from: [this.goal.x, this.goal.z], run: () => (here = true) })
    yield () => here || dist(this.me, at.x, at.z) < 2.2 || this.idle(8)
    if (!here && dist(this.me, at.x, at.z) >= 2.2) {
      this.go(this.goal.x, this.goal.z, () => (here = true))
      const t1 = this.t
      yield () => here || dist(this.me, at.x, at.z) < 2.2 || this.t - t1 > 6
    }
    this.goal = null
    this.acts = []
    if (eve.box !== 'out') {
      nair.pose = 'lean'
      yield 0.8
      this.lay1('in', 'mantimento2')
      nair.yaw = Math.atan2(at.x - nair.x, at.z - nair.z)
    }
    this.rustle(1.4)
    this.lookAt = { x: at.x, y: 0.2, z: at.z, t: 3 }
    yield 1.6
    nair.pose = 'still'
    yara.eye = undefined
    this.send(yara, [[eve.box === 'out' ? -63.4 : at.x - 1.6, eve.box === 'out' ? -55.6 : at.z - 0.9]], 'still', 1.3)
    yield* this.tell(eve.box === 'out' ? 'jArmOut' : 'jArm')
    yield 1
    yield () => !yara.to
    yield* this.tell('jMine')
    // nobody turns to you
    this.ends = true
    yield 5.5
    this.fade = 1
    yield 1.7
    this.running = false
    this.acts = []
    this.fade = this.fadeK = 0
    this.ui.tags([], null)
    this.eui.close({ ...eve })
    this.ui.dark(0)
  }

  // ------------------------------------------------------------------ what is different from the other nights
  protected offers(): Act[] {
    if (this.seat || this.carry || !this.night) return [...this.acts]
    const s = DT[this.L]
    // each wall says which one it is, and only while there is something to push back
    return super.offers().flatMap((a) => {
      if (this.acts.includes(a)) return [a]
      const b = a.p as Block | undefined
      if (!/^hold/.test(a.id) || !b?.town || b.push < 0.2) return []
      return [{ ...a, text: b.town === 'n' ? s.holdN : b.town === 's' ? s.holdS : s.holdG }]
    })
  }
  protected aimSpot() {
    if (this.loose) super.aimSpot()
    else this.spotAt = null
  }
  look(dx: number, dy: number) {
    if (Math.abs(dx) + Math.abs(dy) > 1e-4) this.rested = 0
    super.look(dx, dy)
  }
  /** What is asked for here has its name at the edge of the picture when it is behind you. */
  protected act(a: Act) {
    super.act({ ...a, edge: true })
  }
  use(a: Act, keys = false) {
    this.rested = 0
    if (Math.abs(turn(this.me.yaw, to(this.me.x, this.me.z, a.x, a.z))) > 0.6) this.lookAt = { x: a.x, y: a.y, z: a.z, t: 1.1 }
    super.use(a, keys)
  }
  protected walkMe(dt: number) {
    if (this.hand.moving || this.path.length) this.rested = 0
    else this.rested += dt
    if (this.seat) return void Object.assign(this.me, { ...this.seat, vx: 0, vz: 0 })
    super.walkMe(dt)
    const m = this.me
    if (m.x > this.line) m.x = this.line
    if (this.carry && this.heft === 1) {
      this.paces += Math.hypot(m.vx, m.vz) * dt + Math.hypot(this.hand.x, this.hand.y) * 3
      if (this.paces > 1.7) (this.paces = 0), this.rustle(0.8)
    }
  }
  /** They shake the walls and the walls come in, but nothing falls: this night is not one to be lost. */
  protected crew(dt: number) {
    this.hold(dt)
    if (this.eve.at === 5) for (const b of this.shop.loose) if (b.town === 'n' || b.town === 's') b.push = this.crooked(b.town) ? (b.town === 'n' ? 0.8 : 0.42) : 0
    if (this.force) {
      const w = this.shop.loose.find((b) => b.town === 's')!
      // with hands on it, it comes in less
      this.force = Math.min((this.eve.held ?? []).includes('s') ? 0.12 : 0.84, this.force + dt * 0.16)
      w.push = Math.max(w.push, this.force)
      w.shake = Math.max(w.shake, 0.3)
    }
    super.crew(dt)
    for (const b of this.shop.loose) if (b.town) b.push = Math.min(b.push, ['n', 'gate', 's'].includes(b.town) ? 0.86 : 0)
  }
  /** Hands on a wall that came in: it goes back all the way, with a noise, and those behind it step away. It stays so. */
  protected brace(b: Block) {
    super.brace(b)
    this.toWall = { b, t: 1.1 }
  }
  private hold(dt: number) {
    const m = this.me
    const w = this.toWall
    if (w && this.hand.moving) this.toWall = null
    else if (w && !this.path.length) {
      m.yaw += turn(m.yaw, to(m.x, m.z, w.b.x + 1, w.b.z)) * (1 - Math.exp(-dt * 6))
      if ((w.t -= dt) <= 0) this.toWall = null
    }
    if (!this.night || this.lean < 0.5) this.leant = 0
    else {
      this.leant += dt
      const b = this.shop.loose.find((q) => ['n', 'gate', 's'].includes(q.town ?? '') && Math.abs(m.z - q.z) < 1.25 && m.x > TOWN.wall - 1.7)
      if (b && !this.heave && this.leant > 0.12 && (b.push > 0.12 || (b.hits && this.leant > 1.4 && !(this.eve.held ?? []).includes(b.town!)))) {
        this.heave = { b, t: 1.6 }
        A.lift()
      }
    }
    const h = this.heave
    if (!h) return
    h.t -= dt
    h.b.push = Math.max(0, h.b.push - dt * 0.75)
    if (h.b.push > 0.01 && h.t > 0) return
    this.heave = null
    h.b.shake = 1
    h.b.grip = Math.max(h.b.grip, 3)
    A.setDown(1.4)
    cap(DCC.back, this.pan(h.b.x, h.b.z))
    for (const q of this.staff) if (q.at === h.b && q.mode === 'beat') Object.assign(q, { mode: 'rest', t: this.t + 4.5, at: null })
    this.eve.held = [...new Set([...(this.eve.held ?? []), h.b.town!])]
    if (!this.told) (this.told = true), this.say('jBack')
  }
  protected take(_q: Staff) {}
  /** Whoever has chosen a wall goes along the front to that wall, not to the gate where you are. */
  protected follow(q: Staff, v: number, dt: number) {
    if (!q.at?.town || q.x < TOWN.wall || q.x > TOWN.wall + 5) return super.follow(q, v, dt)
    const [ox, oz] = this.outer(q.at)
    const z = oz + (this.staff.indexOf(q) % 2 ? 0.34 : -0.34)
    this.feet.tread(q, Math.abs(q.z - z) > 1 ? ox + 1.3 : ox, z, v, dt)
  }
  /** Whoever is standing about makes room for you, and nobody who brushes past is drawn over your eyes. */
  private aside1(dt: number) {
    const m = this.me
    const going = this.path.length > 0 || this.hand.moving
    for (const f of this.folk) {
      // and goes back to the wall once you are gone
      const home = f.pose === 'lean' && (f.id === 'yara' || f.id === 'rui') ? POST[f.id] : null
      if (home && dist(f, ...home) > 0.1 && dist(m, ...home) > ROOM('lean') + 0.1) {
        const k = Math.min(1, (dt * 1.6) / dist(f, ...home))
        f.x += (home[0] - f.x) * k
        f.z += (home[1] - f.z) * k
      }
      const d = dist(f, m.x, m.z)
      const room = ROOM(f.pose)
      if (!this.seat && f.pose !== 'sit' && !f.to && d < room && d > 0.01) {
        const k = Math.min(room - d, dt * 4) / d
        f.x += (f.x - m.x) * k
        f.z += (f.z - m.z) * k
        this.feet.free(f)
        f.b.root.position.set(f.x, f.y, f.z)
      }
      f.b.root.visible = !!this.seat || dist(f, m.x, m.z) > (going && f.pose === 'lean' ? 1.05 : 0.72)
    }
  }
  protected people(dt: number) {
    if (this.ends) for (const f of this.folk) f.eye = f.id === 'caio' ? CHALK : f.id === 'yara' ? { x: f.x + 0.4, z: f.z + 1 } : f.id === 'nair' ? (this.eve.box === 'out' ? OUTB : INN) : TABLE
    super.people(dt)
    this.aside1(dt)
    if (this.ends) for (const f of this.folk) f.b.nod = 0.3
    const f = this.asleep
    if (!f) return
    f.b.pose('still', dt, 0)
    f.b.root.position.set(TOWN.bed.x - 0.36, 0.62, TOWN.bed.z - 0.78)
    f.b.root.rotation.order = 'YXZ'
    f.b.root.rotation.set(-Q, Math.PI, 0)
  }
}

/** Every dot has its name: under it or, when another name is there, over it; and pushed in from the edge of the picture. */
export interface Named extends Mark { dx?: number; up?: boolean }
function named(t: Mark[], w: number): Named[] {
  const on: { x: number; y: number; h: number }[] = []
  return [...t].sort((a, b) => Math.abs(a.x - w / 2) - Math.abs(b.x - w / 2)).map((m) => {
    if (m.edge || m.on) return m // the one in hand is named by the big label
    const h = m.text.length * 4.9 + 14
    const x = Math.max(h + 4, Math.min(w - h - 4, m.x))
    for (const up of [false, true]) {
      const y = m.y + (up ? -26 : 26)
      if (on.some((q) => Math.abs(q.y - y) < 30 && Math.abs(q.x - x) < q.h + h)) continue
      on.push({ x, y, h })
      return { ...m, name: true, dx: Math.round(x - m.x), up }
    }
    return m
  })
}
