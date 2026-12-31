// Something happens in each corridor of the Site while somebody walks there. One event for each floor, taken from the
// file of one SCP (or team) of that floor: it starts when the visitor comes near, one gesture answers it, and what is
// left of it stays on the wall for the rest of the day. index.ts lends the corridor; the words are in events-lines.ts.
import './walk-events.css'
import type { Lang } from '../../i18n'
import { getNote, setNote } from '../../store'
import { note } from '../../audio/sound'
import { sfx, voice, type Through } from '../../audio/samples'
import { GONE, Time } from '../../ui/scene-time'
import { C, E as Ov, K, man, P, R, S, T, walker, type Man } from '../rooms/art'
import { due408, left408, play408, stay408 } from './event-408'
import { LINES, UI } from './events-lines'
import type { Walked } from './lines'

/** What the corridor lends to an event. Lengths are corridor units: the person is 150 tall. */
export interface Corridor {
  floor: Walked; L: Lang; calm: boolean
  stage: HTMLElement; world: HTMLElement; you: HTMLElement
  /** Where the event has its place: the free wall after the first door. */ x: number
  guardX: number; W: number; lift: number
  pos(): number; facing(): 1 | -1
  /** From where to where the screen shows. */ seen(): [number, number]
  /** Called at every step of the visitor and whenever the screen moves. */ onStep(f: () => void): () => void
  go(x: number, fast?: boolean): void
  /** The visitor stays where they are. */ hold(on: boolean): void
  /** The big button in the middle. null takes it away. */ act(label: string | null, f?: () => void): void
  dress(o: Man | null): void
  doors: number[]
}
interface Kept { r: string; d: string; n: number }
const today = () => new Date().toLocaleDateString('sv')

class Ev extends Time {
  layer = document.createElement('div')
  t: (typeof UI)[Lang]
  off: (() => void)[] = []
  constructor(readonly w: Corridor) {
    super()
    this.t = UI[w.L]
    this.layer.className = 'we'
    w.world.append(this.layer)
  }
  /** What happened here before: the result of today, and how many times in all. */
  get kept(): { r: string; n: number } { const k = getNote<Record<string, Kept>>('walk.ev', {})[this.w.floor]; return { r: k?.d === today() ? k.r : '', n: k?.n ?? 0 } }
  keep(r: string) { setNote('walk.ev', { ...getNote<Record<string, Kept>>('walk.ev', {}), [this.w.floor]: { r, d: today(), n: this.kept.n + 1 } }) }
  at(el: HTMLElement, x: number, y = 0) { el.style.left = `calc(${x.toFixed(1)} * var(--v))`; el.style.bottom = `calc(${y.toFixed(1)} * var(--v))` }
  /** Something of w by h whose foot is in the middle of x, y above the line people walk on. */
  draw(svg: string, x: number, y: number, w: number, h: number, cls = '', box = `0 0 ${w} ${h}`) {
    const e = document.createElement('span')
    e.className = `we-d ${cls}`
    e.setAttribute('aria-hidden', 'true')
    e.style.width = `calc(${w} * var(--v))`
    e.style.height = `calc(${h} * var(--v))`
    e.innerHTML = `<svg viewBox="${box}">${svg}</svg>`
    this.at(e, x, y)
    this.layer.append(e)
    return e
  }
  person(x: number, o: Man & { carry?: string }, y = 24) {
    const e = this.draw('', x, y, 90, 157, 'we-p')
    const still = `<svg viewBox="-32 -106 64 112">${man(0, 0, { ...o, h: 100 })}</svg>`
    e.innerHTML = `<span class="we-go">${walker(o)}</span><span class="we-st">${still}</span>`
    let at = x
    return {
      el: e,
      get x() { return at },
      put: (nx: number) => { at = nx; this.at(e, nx, y) },
      walk: async (to: number, v = 150) => {
        e.classList.toggle('is-back', to < at)
        if (this.w.calm) { at = to; this.at(e, at, y); return this.wait(300) }
        e.classList.add('is-walk')
        await this.frames((dt) => { at += Math.sign(to - at) * Math.min(Math.abs(to - at), v * dt); this.at(e, at, y); return Math.abs(to - at) < 1 })
        e.classList.remove('is-walk')
      },
    }
  }
  /** Until the visitor makes it true. */
  until(f: () => boolean): Promise<void> {
    this.guard()
    if (f()) return Promise.resolve()
    return new Promise((ok, no) => {
      const off = this.w.onStep(() => { if (f()) { off(); this.ends.delete(end); ok() } })
      const end = () => { off(); this.ends.delete(end); no(GONE) }
      this.ends.add(end)
    })
  }
  near(x: number, d: number) { return this.until(() => Math.abs(this.w.pos() - x) < d) }
  /** The big button, until it is pressed; or `ms` goes by, or `or` comes true, and then it answers false. */
  async act(label: string, o: { ms?: number; or?: () => boolean } = {}): Promise<boolean> {
    this.guard()
    let done: boolean | null = null
    this.w.act(label, () => (done = true))
    let left = o.ms ?? Infinity
    try { await this.frames((dt) => { left -= dt * 1000; if (done === null && (left < 0 || o.or?.())) done = false; return done !== null }) } finally { this.w.act(null) }
    return !!done
  }
  /** Words over somebody; the balloon stays on the screen and its tail points at them. */
  balloon(x: () => number, y: number, who: string, text: string, cls = '') {
    const b = document.createElement('p')
    b.className = `wa-say we-say is-up ${cls}`
    b.setAttribute('role', 'status')
    if (who) { const n = document.createElement('b'); n.textContent = who; b.append(n, ' ') }
    b.append(text)
    this.layer.append(b)
    const fit = () => {
      const v = parseFloat(this.w.stage.style.getPropertyValue('--v')) || 1
      const [a, z] = this.w.seen()
      const half = b.offsetWidth / 2 / v
      const on = Math.max(a + half + 9, Math.min(z - half - 9, x()))
      b.style.left = `calc(${on.toFixed(1)} * var(--v))`
      // on a phone whoever speaks from off the screen speaks higher, above what is happening here
      b.style.bottom = `calc(${z - a < 500 && (x() < a || x() > z) ? Math.max(y, 352) : y} * var(--v))`
      b.style.setProperty('--tail', `${(Math.max(14 / v, Math.min(half * 2 - 14 / v, x() - on + half)) * v).toFixed(0)}px`)
    }
    fit()
    const off = this.w.onStep(fit)
    return { fit, end: () => { off(); b.classList.remove('is-up'); window.setTimeout(() => b.remove(), 240) } }
  }
  private last: { end: () => void } | null = null
  async say(key: string, x: () => number, o: { y?: number; through?: Through; stay?: boolean } = {}) {
    this.guard()
    this.w.stage.classList.add('is-ev')
    const [who, en, pt] = LINES[key]
    const text = this.w.L === 'en' ? en : pt
    this.last?.end()
    const b = (this.last = this.balloon(x, o.y ?? 190, who, text))
    const t = this.wait(900 + text.length * 48)
    t.catch(() => {})
    const v = await voice(`walk.${key}`, { through: o.through ?? 'dry' })
    this.guard()
    if (v.on) { this.ends.add(v.stop); await v.done; this.ends.delete(v.stop); this.guard(); await this.wait(500) } else await t
    if (!o.stay && this.last === b) { b.end(); this.last = null }
  }
  /** Whoever was speaking stops. */
  quiet() { this.last?.end(); this.last = null }
  end() { this.stop(); this.off.forEach((f) => f()); this.w.act(null); this.w.hold(false); this.layer.remove() }
}

const YOU: Man = { coat: '#ffb547', open: '#fdf6e4', s: 3, hr: 0, hair: 'short', legs: '#2a3550' }
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

// ---------------------------------------------------------------- 018: twice as high at every bounce
const BALL = Ov(10, 19, 7, 1.500, '#0d0806', 'opacity=".25"') + C(10, 10, 9, '#d8201c') + P('M4 6q3-5 8-4', 'none', '#ff8f7a', 2.500)
const PADBOX = R(0, 14, 58, 46, '#5a6266', 3) + R(5, 19, 48, 36, '#e9e2cf', 5) + S('M12 19v36M22 19v36M32 19v36M42 19v36M5 31h48M5 43h48', '#cbbfa2', 1.500)
const LID = R(0, 14, 58, 46, '#5a6266', 3) + R(-2, 8, 62, 10, '#70797d', 3) + R(10, 28, 38, 18, '#fdf6e4') + T(29, 42, '018', 14, K)
const DENT = (x: number) => Ov(x, 7, 19, 6, '#1d1512', 'opacity=".45"') + S(`M${x - 22} 8l-9 5M${x + 22} 8l9 5M${x - 6} 13l-4 8M${x + 7} 13l5 7`, K, 2)
async function ball(e: Ev) {
  const { w } = e
  const teo = () => w.guardX
  const box = (shut: boolean) => e.draw(shut ? LID : PADBOX, w.guardX - 78, 20, 62, 62, '', '-2 0 62 62')
  const dents = () => { for (const d of [-190, 30, 210]) e.draw(DENT(34), w.x + d, 462, 68, 24) }
  if (e.kept.r === 'box') return void box(true)
  if (e.kept.r === 'gone') return dents()
  await e.until(() => w.pos() > w.x - 300 && w.pos() < w.x + 420)
  const it = e.draw(BALL, 0, 0, 20, 20, 'we-ball')
  let x = w.calm ? w.pos() + 95 : Math.min(w.pos() + 520, w.guardX - 40)
  let y = 0
  let vy = 0
  let top = 2.5
  let vx = -1
  const g = 760
  let got = false
  let roll = true
  e.at(it, x, y)
  e.also(e.say('018.loose', teo, { y: 262 }))
  const reach = () => Math.abs(x - w.pos()) < 135 && y < 170
  let on = false
  await e.frames((dt) => {
    if (w.calm) roll = false
    else if (roll) {
      // it rolls in quietly; the first bounce is on the edge of a floorboard
      x += Math.sign(w.pos() + 60 - x) * Math.min(Math.abs(w.pos() + 60 - x), 190 * dt)
      it.style.setProperty('--r', `${(x * 6).toFixed(0)}deg`)
      if (Math.abs(x - w.pos() - 60) < 6) roll = false
    } else {
      vy -= g * dt
      y += vy * dt
      if (y <= 0) {
        // two hundred per cent of the bounce before
        top *= 2
        y = 0
        vy = Math.sqrt(2 * g * top)
        vx = clamp((w.pos() - x) * 0.4, -46, 46)
        sfx('impacto', { vol: Math.min(0.3, 0.05 + top / 900), rate: 1.7 })
        note({ f: 240 + Math.min(500, top * 3), dur: 0.09, vol: 0.05 })
      }
      x += vx * dt
    }
    e.at(it, x, y)
    const can = reach() && !roll
    if (can !== on) { on = can; w.act(can ? e.t.catch : null, () => { got = reach() }) }
    return got || top > 330
  })
  w.act(null)
  if (got) {
    sfx('tecido', { vol: 0.3 })
    w.you.classList.add('has-ball')
    it.remove()
    const mine = e.draw(BALL, 0, 0, 20, 20, 'we-ball is-shy')
    const follow = () => e.at(mine, w.pos() + 27 * w.facing(), 74)
    follow()
    e.off.push(w.onStep(follow), () => w.you.classList.remove('has-ball'))
    e.also(e.say('018.held', teo, { y: 262 }))
    const b = box(false)
    await e.near(w.guardX - 78, 105)
    await e.act(e.t.carry)
    mine.remove()
    w.you.classList.remove('has-ball')
    b.remove()
    box(true)
    sfx('porta-metal', { vol: 0.25 })
    e.keep('box')
    return e.say('018.box', teo, { y: 262 })
  }
  // too high now: everybody behind a door until it is gone
  e.also(e.say('018.high', teo, { y: 262 }))
  let safe = false
  w.act(e.t.hide, () => { safe = true; w.act(null); const d = w.doors.reduce((a, b) => (Math.abs(b - w.pos()) < Math.abs(a - w.pos()) ? b : a)); w.go(d, true); e.also(e.until(() => Math.abs(w.pos() - d) < 30).then(() => { w.hold(true); w.you.classList.add('is-gone'); sfx('porta-metal', { vol: 0.3 }) })) })
  const hits = [w.x - 190, w.x + 210, w.x + 30]
  let k = 0
  let dir = 1
  let tx = hits[0]
  await e.frames((dt) => {
    // from the floor to the ceiling and back, each time somewhere else
    y += dir * 620 * dt
    x += (tx - x) * Math.min(1, dt * 5)
    if (y > 440) { y = 440; dir = -1; sfx('impacto', { vol: 0.4 }); e.draw(DENT(34), x, 462, 68, 24); w.stage.classList.add('is-hit'); window.setTimeout(() => w.stage.classList.remove('is-hit'), 160); k++; tx = hits[k % 3] }
    if (y < 0) { y = 0; dir = 1; sfx('impacto', { vol: 0.3, rate: 1.4 }) }
    e.at(it, x, y)
    return k >= 3 && y < 40
  })
  await e.frames((dt) => { x -= 700 * dt; y = Math.max(10, y - 60 * dt); e.at(it, x, y); return x < w.lift + 10 })
  it.remove()
  sfx('elevador-porta', { vol: 0.35 })
  sfx('elevador-sino', { vol: 0.2, at: 0.6 })
  await e.wait(900)
  if (safe) { w.act(null); sfx('trinco', { vol: 0.3 }); w.you.classList.remove('is-gone'); w.hold(false) } else w.act(null)
  e.keep('gone')
  await e.say('018.gone', teo, { y: 262 })
}

// ---------------------------------------------------------------- 085: a drawing who would like to go for a walk
/** Cassy: ink on paper, ponytail, summer dress. 40 by 66, feet at 60. `c` paints the dress when the picture has colour. */
const cassy = (c = 'none', wave = false) => `<g transform="translate(20 60)" fill="none" stroke="#17120f" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><g class="w1" style="transform-origin:-3px -20px"><path d="M-3-20L-4-2l-4 1"/></g><g class="w2" style="transform-origin:3px -20px"><path d="M3-20L4-2l4 1"/></g><path d="M-4-40L-10-19Q0-15 10-19L4-40z" fill="${c === 'none' ? '#fffdf6' : c}"/><path d="M-4-40l1-4M4-40l-1-4"/><path d="M-4-38Q-10-32-9-25"/><path class="we-wave" d="${wave ? 'M4-38Q11-42 11-51m-2-3l2 3l3-2' : 'M4-38Q10-32 9-25'}"/><circle cx="0" cy="-50" r="5.500" fill="${c === 'none' ? '#fffdf6' : '#f3cfa8'}"/><path d="M5-52Q3-57-2-56Q-6-55-5-49M-5-53Q-11-55-11-46Q-11-42-13-40" stroke-width="2.200"/><path d="M2-50v1M-1-47.500q2 1.500 3.500 0"/></g>`
const SHEET = (body: string, f = '#fffdf6') => P('M2 3L58 1L60 78L4 80z', '#0d0806', '', 0, 'opacity=".25" transform="translate(2 3)"') + P('M2 3L58 1L60 78L4 80z', f) + `<g class="we-cas" transform="translate(11 9)">${body}</g>`
async function paper(e: Ev) {
  const { w, t } = e
  const pad = (body: string) => e.draw(R(0, 4, 62, 82, '#8d99a3', 2) + SHEET(body) + S('M6 4v-5M16 4v-5M26 4v-5M36 4v-5M46 4v-5M56 4v-5', '#5a6266', 2), w.guardX + 74, 96, 62, 88, '', '0 -2 62 90')
  const board = () => e.draw(S('M31 0V96', '#6b4a2e', 5) + S('M8 96L31 60L54 96', '#6b4a2e', 5), w.guardX + 74, 8, 62, 96)
  if (e.kept.r) { board(); const p = pad(cassy('none', true)); p.setAttribute('role', 'img'); p.setAttribute('aria-hidden', 'false'); p.setAttribute('aria-label', t.tCassy); return }
  const wall = e.draw(R(27, -3, 9, 9, '#c2412d', 5) + SHEET(cassy('none', true)), w.x, 150, 62, 86, 'is-wave', '0 -4 62 86')
  const write = (x: () => number, y: number, s: string) => e.balloon(x, y, '', s, 'is-hand')
  await e.near(w.x, 150)
  let b = write(() => w.x, 252, t.c1)
  e.also(e.say('085.lost', () => w.guardX, { y: 262 }))
  for (;;) {
    await e.near(w.x, 110)
    if (await e.act(t.sheet, { or: () => Math.abs(w.pos() - w.x) > 130 })) break
  }
  b.end()
  sfx('papel', { vol: 0.3 })
  wall.querySelector('.we-cas')!.classList.add('is-off')
  const mine = e.draw(SHEET(cassy()), 0, 60, 46, 62, 'we-held', '0 -2 62 84')
  const cas = mine.querySelector<SVGGElement>('.we-cas')!
  let was = w.pos()
  let rest = 0
  const follow = () => {
    const p = w.pos()
    e.at(mine, p + 34 * w.facing(), 62)
    mine.classList.toggle('is-back', w.facing() < 0)
    // she walks when the visitor walks
    cas.classList.toggle('is-walk', Math.abs(p - was) > 0.2 && !w.calm)
    was = p
    clearTimeout(rest)
    rest = window.setTimeout(() => cas.classList.remove('is-walk'), 90)
  }
  follow()
  e.off.push(w.onStep(follow), () => clearTimeout(rest))
  await e.wait(500)
  wall.remove()
  b = write(() => w.pos() + 34 * w.facing(), 178, t.c2)
  e.also(e.wait(2600).then(() => b.end()))
  // the lift is paper leaving her floor
  let told = false
  e.off.push(w.onStep(() => { if (!told && w.pos() < w.lift + 40 && mine.isConnected) { told = true; const q = write(() => w.pos() + 34, 178, t.c5); e.also(e.wait(3200).then(() => q.end())) } }))
  // on the way there is a poster, and a poster is paper too
  const px = w.x + 330
  const visit = (async () => {
    for (;;) {
      await e.near(px, 62)
      if (!mine.isConnected) return
      if (await e.act(t.poster, { or: () => Math.abs(w.pos() - px) > 85 || !mine.isConnected })) break
      if (!mine.isConnected) return
    }
    b.end()
    w.hold(true)
    cas.classList.add('is-off')
    sfx('papel', { vol: 0.3 })
    const post = e.draw(R(0, 0, 112, 74, '#ffcf5a') + P('M0 74L30 40L52 60L80 30L112 66V74z', '#e0702c') + C(88, 18, 9, '#c2412d') + `<g transform="translate(34 5) scale(1.06)">${cassy('#c2412d', true)}</g>`, px, 246, 112, 74, 'is-wave')
    const q = write(() => px, 330, t.c3)
    await e.wait(3000)
    q.end()
    post.remove()
    cas.classList.remove('is-off')
    w.hold(false)
    sfx('papel', { vol: 0.2 })
  })()
  e.also(visit)
  board()
  const blank = pad('')
  for (;;) {
    await e.near(w.guardX + 40, 120)
    if (await e.act(t.give, { or: () => Math.abs(w.pos() - w.guardX - 40) > 150 })) break
  }
  sfx('papel-grande', { vol: 0.3 })
  mine.remove()
  blank.remove()
  const home = pad(cassy('none', true))
  home.classList.add('is-wave')
  e.keep('home')
  const q = write(() => w.guardX + 74, 196, t.c4)
  await e.wait(2600)
  q.end()
  await e.say('085.home', () => w.guardX, { y: 262 })
}

// ---------------------------------------------------------------- Eta-10: do not look at what they carry
const CLOTH = `${S('M8 176V150M112 176V150', '#4a2c1a', 6)}${R(4, 2, 112, 152, '#6b4a2e', 3)}<g class="we-odd">${R(12, 10, 96, 136, '#fdf6e4')}${[44, 33, 22, 11].map((r, i) => P(`M60 ${78 - r}L${60 + r} ${78 + r * 0.7}H${60 - r}z`, ['#d8201c', '#ffd23c', '#2a3a8a', '#fdf6e4'][i])).join('')}</g><g class="we-cloth">${P('M0 -2H120L124 160Q108 152 96 162T66 160 34 163 -4 158z', '#8d99a3')}${S('M22 4Q18 80 26 154M52 4Q56 80 50 156M88 4Q84 80 92 154', '#6f7b85', 3)}</g>`
async function squad(e: Ev) {
  const { w, t } = e
  const card = () => e.draw(R(0, 0, 96, 62, '#ffcf5a') + R(0, 0, 96, 9, K) + `<foreignObject x="4" y="10" width="88" height="52"><p xmlns="http://www.w3.org/1999/xhtml" class="we-card">${t.card}</p></foreignObject>`, w.x + 46, 190, 132, 85, '', '0 0 96 62')
  if (e.kept.r) { const c = card(); c.setAttribute('aria-hidden', 'false'); return }
  await e.until(() => w.pos() > w.x - 260 && w.pos() < w.x + 500)
  const SUIT: Man = { coat: '#23301f', hat: 'cap', legs: '#1c2417' }
  const from = Math.min(w.W - 60, w.pos() + (w.calm ? 260 : 720))
  const lead = e.person(from, { ...SUIT, s: 0, a: 96 }, 12)
  const a = e.person(from + 92, { ...SUIT, s: 3, a: 70, b: 60, carry: '<g/>' }, 12)
  const c = e.person(from + 250, { ...SUIT, s: 1, hr: 1, hair: 'bun', a: 70, b: 60, carry: '<g/>' }, 12)
  const art = e.draw(CLOTH, from + 171, 8, 124, 182, 'we-frame', '-4 -4 128 184')
  ;[lead, a, c].forEach((p) => p.el.classList.add('is-back'))
  e.also(e.say('eta.face', () => lead.x, { y: 190 }))
  let hid = false
  let peek = false
  let x = from
  const turn = (on: boolean) => { hid = on; w.hold(on); w.dress(on ? { ...YOU, open: undefined, back: true, a: 4, b: 4 } : null); w.act(on ? t.peek : t.wall, () => (on ? (peek = true) : turn(true))) }
  w.act(t.wall, () => turn(true))
  ;[lead, a, c].forEach((p) => p.el.classList.add('is-walk'))
  let foot = 0
  const speed = w.calm ? 0 : 118
  let past = false
  if (w.calm) { await e.frames(() => hid || Math.abs(w.pos() - x) > 700); past = true } else await e.frames((dt) => {
    x -= speed * dt
    lead.put(x); a.put(x + 92); c.put(x + 250); e.at(art, x + 171, 8)
    if ((foot -= dt) < 0) { foot = 0.42; sfx('passo-concreto', { vol: 0.12 }) }
    const d = x + 171 - w.pos()
    // it slips just when it passes, and only whoever is looking sees it
    if (!hid && d < 210 && d > -180) peek = true
    if (peek) return true
    if (d < -330) past = true
    return past
  })
  if (past) {
    w.act(null)
    if (hid) { hid = false; w.hold(false); w.dress(null) }
    e.also(e.say('eta.thanks', () => lead.x, { y: 190 }))
    card()
    e.keep('wall')
    if (w.calm) await e.wait(2600)
  } else {
    // a second of it is enough
    w.act(null)
    w.hold(true)
    if (hid) { hid = false; w.dress(null) }
    ;[lead, a, c].forEach((p) => p.el.classList.remove('is-walk'))
    art.classList.add('is-open')
    note({ f: 210, to: 640, dur: 0.9, vol: 0.05, type: 'triangle' })
    await e.wait(900)
    art.classList.remove('is-open')
    const fog = document.createElement('i')
    fog.className = 'we-fog'
    w.world.append(fog)
    const bag = e.draw(P('M3 2l5 4 6-5 7 5 7-5 6 5 5-4 4 52H1z', '#c39a62') + P('M3 2l5 4 6-5 3 3-2 50H1z', '#a57f4b') + S('M10 26h24', '#8a6636', 1.500) + T(23, 42, 'ETA-10', 8, '#4a3418'), 0, 0, 40, 48, 'we-bag', '0 0 46 56')
    const on = () => { e.at(bag, w.pos(), 104); const [z0, z1] = w.seen(); fog.style.setProperty('--x', `${(w.pos() - z0 + 40).toFixed(1)}`); fog.style.setProperty('--a', `${(z0 - 40).toFixed(1)}`); fog.style.setProperty('--w', `${(z1 - z0 + 80).toFixed(1)}`) }
    on()
    e.off.push(w.onStep(on), () => fog.remove())
    sfx('papel-grande', { vol: 0.4 })
    w.hold(false)
    await e.say('eta.bag', () => lead.x, { y: 190 })
    ;[lead, a, c].forEach((p) => p.el.classList.add('is-walk'))
    e.also((async () => { await e.frames((dt) => { x -= speed * dt; lead.put(x); a.put(x + 92); c.put(x + 250); e.at(art, x + 171, 8); return x < w.lift - 420 }) })())
    await e.wait(6500)
    bag.remove()
    fog.classList.add('is-off')
    sfx('papel', { vol: 0.3 })
    await e.say('eta.off', () => w.guardX, { y: 262 })
    card()
    e.keep('bag')
    return
  }
  if (!w.calm) await e.frames((dt) => { x -= speed * dt; lead.put(x); a.put(x + 92); c.put(x + 250); e.at(art, x + 171, 8); return x < w.lift - 420 })
  ;[lead, a, c].forEach((p) => p.el.remove())
  art.remove()
}

// ---------------------------------------------------------------- 2295: a bear, a pair of scissors and any cloth
/** 46 centimetres of patches. 40 by 48, feet at 46. */
const bear = (arm = '#c9905a', own = '') => `<g transform="translate(20 46)">${Ov(0, 0, 14, 2.500, '#0d0806', 'opacity=".3"')}${S('M-6 -8v6M6 -8v6', '#b0554a', 8)}${P('M-12 -6q-3-17 12-18 15 1 12 18-12 5-24 0z', '#c9905a')}${P('M-12 -6q-3-17 12-18v20q-7 0-12-2z', '#7aa3a0')}${S('M-11 -19Q-17 -13 -15 -8', '#c9905a', 6)}<g class="we-paw">${S('M11 -19Q18 -16 18 -9', arm, 6)}${own}</g>${C(0, -31, 11, '#c9905a')}${P('M0 -42a11 11 0 0 1 11 11h-11z', '#d9a441')}${C(-9, -40, 4.500, '#b0554a')}${C(9, -40, 4.500, '#c9905a')}${C(-4, -32, 1.700, K)}${C(5, -32, 1.700, K)}${Ov(0.5, -27, 3.500, 2.600, '#f3dcb8')}${C(0.5, -28, 1.200, K)}${P('M0 -20l-7-4v7zM0 -20l7-4v7z', '#c2281a')}${C(-6, -14, 2.200, '#c2281a')}</g>`
const HEART = (c: string) => `<g transform="translate(16 16)">${P('M0 12C-16 0 -11 -12 -4 -11Q-1 -10 0 -6Q1 -10 4 -11C11 -12 16 0 0 12z', c)}${S('M0 -6V12M-9 0H9', '#fff', 1.200, 'stroke-dasharray="2.500 2"')}${S('M-4 -11l-2-4M3 -11l1-5', c, 3)}</g>`
const BENCH = R(0, 0, 150, 9, '#7a4a2c', 2) + S('M14 9V44M136 9V44', '#4a2c1a', 6)
async function mend(e: Ev) {
  const { w, t } = e
  const SHIRT: Man = { ...YOU, coat: '#fdf6e4', open: undefined }
  const bench = () => e.draw(BENCH, w.x, 30, 150, 46)
  const bin = () => { const b = e.draw(P('M4 10h64l-6 40H10z', '#a9713c') + R(0, 6, 72, 7, '#8a5638', 2) + P('M10 6q4-9 12-4t14-1 12 1 14 0l-2 4z', '#5a8fa8') + P('M26 5q8-10 18-2l-2 4z', '#c2412d'), w.x - 118, 24, 72, 52); const n = document.createElement('p'); n.className = 'we-tag'; n.textContent = t.scraps; e.at(n, w.x - 118, 80); e.layer.append(n); return b }
  if (e.kept.r === 'coat') { bench(); e.draw(bear('#ffb547'), w.x + 20, 72, 56, 67, 'is-wave', '0 0 40 48'); w.dress(SHIRT); return }
  if (e.kept.r === 'self') { bench(); e.draw(bear('#fdf6e4'), w.x + 20, 72, 56, 67, '', '0 0 40 48'); bin(); return }
  bench()
  const LIA: Man = { coat: '#4a7a8a', s: 2, hr: 0, hair: 'curly' }
  const sat = e.draw(`<g transform="translate(32 106)">${man(0, 0, { ...LIA, h: 100, sit: true, back: true, a: 42, noshade: true })}</g>`, w.x - 30, 20, 90, 157, 'we-ill', '0 0 64 112')
  // on a phone the corridor shows little: it only starts, and only asks, with her on the screen
  const sees = (slack: number) => { const [a, z] = w.seen(); return w.x - 50 > a - slack && w.x + 90 < z + slack }
  await e.until(() => sees(0) && Math.abs(w.pos() - w.x) < 300)
  e.also(e.say('2295.ill', () => w.x - 30, { y: 190 }))
  await e.wait(w.calm ? 300 : 1500)
  // it comes by itself, on small feet
  let bx = w.x + 330
  const b = e.draw(bear(), bx, 14, 56, 67, 'we-bear', '0 0 40 48')
  const to = async (x: number, v = 95) => { b.classList.toggle('is-back', x < bx); if (w.calm) { bx = x; e.at(b, bx, 14); return } b.classList.add('is-walk'); await e.frames((dt) => { bx += Math.sign(x - bx) * Math.min(Math.abs(x - bx), v * dt); e.at(b, bx, 14); return Math.abs(x - bx) < 1 }); b.classList.remove('is-walk') }
  await to(w.x + 74)
  b.classList.add('is-back')
  sfx('tesoura', { vol: 0.3 })
  e.also(e.say('2295.nilo', () => w.guardX, { y: 262 }))
  let gave = false
  // it waits a while with the scissors in its paw; then it does what it always does
  const until = performance.now() + (w.calm ? 60_000 : 24_000)
  for (;;) {
    await e.frames(() => (sees(0) && Math.abs(w.pos() - w.x) < 260) || Math.abs(w.pos() - w.x) > 620 || performance.now() > until)
    if (Math.abs(w.pos() - w.x) > 620 || performance.now() > until) break
    if (await e.act(t.coat, { ms: Math.max(0, until - performance.now()), or: () => !sees(30) || Math.abs(w.pos() - w.x) > 280 })) { gave = true; break }
  }
  const cloth = gave ? '#ffb547' : '#c9905a'
  if (gave) { w.dress(SHIRT); sfx('tecido', { vol: 0.35 }) }
  sat.classList.add('is-asleep')
  b.classList.add('is-sew')
  if (!gave) b.innerHTML = `<svg viewBox="0 0 40 48">${bear('#fdf6e4')}</svg>`
  for (let i = 0; i < 3; i++) { sfx('tesoura', { vol: 0.28 }); await e.wait(900) }
  b.classList.remove('is-sew')
  const heart = e.draw(HEART(cloth), bx - 20, 74, 40, 40, 'we-heart', '0 0 32 32')
  await e.wait(900)
  let hx = bx - 20
  let hy = 74
  const gx = w.x - 24
  if (!w.calm) await e.frames((dt) => { hx += (gx - hx) * Math.min(1, dt * 2.2); hy += (92 - hy) * Math.min(1, dt * 2.2); e.at(heart, hx, hy); return Math.abs(hx - gx) < 3 })
  heart.classList.add('is-in')
  for (const at of [0, 0.32, 1.1, 1.42]) note({ f: 74, to: 52, dur: 0.18, vol: 0.12, at })
  await e.wait(1900)
  heart.remove()
  sat.remove()
  const lia = e.person(w.x - 30, LIA, 20)
  await e.say('2295.new', () => lia.x, { y: 190 })
  e.also(lia.walk(w.lift, 130).then(() => lia.el.remove()))
  // it goes back to its place, with a new patch
  await to(w.x + 20)
  b.remove()
  const r = e.draw(bear(gave ? '#ffb547' : '#fdf6e4'), w.x + 20, 72, 56, 67, 'is-wave', '0 0 40 48')
  void r
  e.keep(gave ? 'coat' : 'self')
  if (!gave) bin()
  await e.say(gave ? '2295.coat' : '2295.self', () => w.guardX, { y: 262 })
}

// ---------------------------------------------------------------- 895: the screen shows who is not there
async function screen(e: Ev) {
  const { w, t } = e
  e.draw(R(60, -4, 8, 26, '#39434a') + P('M30 20h44l10 8v14l-10 6H30z', '#c9d0cc') + R(20, 24, 12, 20, '#39434a', 2) + C(24, 34, 3, '#e2412d', 'class="we-led"'), w.x + 104, 400, 90, 56, '', '10 -4 90 56')
  const CORD = 'M104 128q30 8 34 46t20 36'
  const el = e.draw(`${S('M18 236V130M112 236V130', '#39434a', 7)}${R(6, 180, 118, 7, '#4a545b')}${C(18, 238, 6, K)}${C(112, 238, 6, K)}${S(CORD, K, 4, 'class="we-cord"')}<g class="we-plug">${S('M104 128q20 40 14 84t12 26h16', K, 4)}${R(144, 233, 13, 11, '#fdf6e4', 2)}${S('M157 236h6M157 241h6', '#8d99a3', 2)}</g>${R(0, 24, 130, 106, '#4a545b', 6)}${R(9, 33, 112, 80, '#0a1210', 4)}<svg x="9" y="33" width="112" height="80" viewBox="0 0 112 80"><g class="we-scr">${R(0, 0, 112, 80, '#24443c')}${P('M0 58H112V80H0z', '#173029')}${S('M0 58H112M0 14H112', '#3a6a5c', 1.500)}${[14, 50, 86].map((x) => R(x, 26, 16, 32, '#1d3a33')).join('')}<g class="we-them">${P('M-5 0Q-7 -24 -4 -34Q-5 -44 0 -45Q5 -44 4 -34Q7 -24 5 0z', '#dff5e6')}${C(-1.600, -39.500, 0.9, '#0a1210')}${C(1.800, -39.500, 0.9, '#0a1210')}${S('M-5 -30Q-9 -18 -8 -8M5 -30Q9 -18 8 -8', '#dff5e6', 2)}</g><g class="we-me">${S('M-2 -12V0M2 -12V0', '#7fb09c', 3)}${P('M-5 -10Q-6 -24 0 -25Q6 -24 5 -10z', '#8fc4ae')}${C(0, -29, 4, '#a9d8c4')}</g>${Array.from({ length: 20 }, (_, i) => R(0, i * 4, 112, 1, '#0a1210', 0, 'opacity=".28"')).join('')}</g><g class="we-glass"><g class="we-me2">${P('M-7 2Q-8 -30 0 -32Q8 -30 7 2z', '#1f2f2b')}${C(0, -38, 6, '#1f2f2b')}</g>${P('M8 6L40 6L14 40L8 40z', '#ffffff', '', 0, 'opacity=".07"')}</g></svg>${C(112, 121, 3, '#6fd08a', 'class="we-led"')}${R(12, 118, 26, 5, '#39434a')}`, w.x, 26, 188, 250, 'we-tv', '-4 0 188 250')
  e.draw(R(0, 0, 26, 26, '#fdf6e4', 3) + C(8, 13, 2.500, K) + C(18, 13, 2.500, K), w.x + 72, 52, 28, 28, '', '0 0 26 26')
  const q = <X extends Element>(s: string) => el.querySelector<X>(s)!
  const me = q<SVGGElement>('.we-me')
  const them = q<SVGGElement>('.we-them')
  const me2 = q<SVGGElement>('.we-me2')
  let gap = 46
  const show = () => {
    const x = clamp(56 + (w.pos() - w.x) * 0.16, -20, 132)
    me.setAttribute('transform', `translate(${x.toFixed(1)} 72) scale(${w.facing()} 1)`)
    me2.setAttribute('transform', `translate(${x.toFixed(1)} 78)`)
    // always behind whoever is looking
    them.setAttribute('transform', `translate(${clamp(x - w.facing() * gap, 6, 106).toFixed(1)} 73)`)
  }
  show()
  e.off.push(w.onStep(show))
  const tag = () => { const n = document.createElement('p'); n.className = 'we-tag is-red'; n.textContent = t.dont; e.at(n, w.x, 262); e.layer.append(n) }
  if (e.kept.r) { el.classList.add('is-off'); return tag() }
  await e.near(w.x, 170)
  await e.wait(900)
  e.also(e.say('895.who', () => w.x - 40, { y: 292, through: 'radio' }))
  for (;;) {
    await e.near(w.x, 170)
    if (await e.act(t.around, { or: () => Math.abs(w.pos() - w.x) > 200 })) break
    // it comes a little closer every time nobody is looking at the screen
    gap = Math.max(17, gap - 14)
    show()
  }
  w.hold(true)
  const was = w.you.classList.contains('is-back')
  for (const k of [!was, was]) { w.you.classList.toggle('is-back', k); show(); await e.wait(650) }
  gap = 13
  show()
  e.quiet()
  const b = e.balloon(() => w.pos(), 292, '', t.nobody)
  await e.wait(1500)
  b.end()
  w.hold(false)
  e.also(e.say('895.nobody', () => w.x - 40, { y: 292, through: 'radio' }))
  for (;;) {
    await e.near(w.x, 190)
    if (await e.act(t.plug, { or: () => Math.abs(w.pos() - w.x) > 220 })) break
  }
  sfx('botao', { vol: 0.5 })
  note({ f: 5200, to: 60, dur: 0.35, vol: 0.03 })
  el.classList.add('is-off')
  show()
  e.keep('off')
  await e.wait(1300)
  await e.say('895.off', () => w.x - 40, { y: 292, through: 'radio' })
  tag()
}

// ---------------------------------------------------------------- 055: only what it is not can be kept
async function clip(e: Ev) {
  const { w, t } = e
  const n = e.kept.n
  const card = document.createElement('div')
  card.className = 'we-clip'
  card.innerHTML = `<i aria-hidden="true"></i><h2></h2><ul></ul><p class="we-tally" hidden></p>`
  card.querySelector('h2')!.textContent = t.door
  const ul = card.querySelector('ul')!
  const tally = card.querySelector<HTMLElement>('.we-tally')!
  const line = (s: string, cls = '') => { const li = document.createElement('li'); li.className = cls; li.textContent = s; ul.append(li); return li }
  const marks = (k: number) => { if (k < 1) return; tally.hidden = false; tally.innerHTML = `<span></span><svg viewBox="0 0 ${Math.min(k, 15) * 9 + 6} 22" height="22" aria-label="${k}">${Array.from({ length: Math.min(k, 15) }, (_, i) => (i % 5 === 4 ? S(`M${i * 9 - 36} 18L${i * 9 + 3} 4`, '#23264a', 2.400) : S(`M${i * 9 + 4} 3l1 16`, '#23264a', 2.400))).join('')}</svg>`; tally.querySelector('span')!.textContent = t.me }
  e.at(card, w.x, 176)
  e.layer.append(card)
  if (n) { line(t.not); marks(n) }
  await e.near(w.x, 140)
  card.classList.add('is-near')
  // somebody else tried before, and it goes while it is being read
  const old = [line(`${t.l1} ▁▁▁▁`), line(`${t.l2} ▁▁▁▁`)]
  for (const o of old) { await e.wait(w.calm ? 900 : 1100); o.classList.add('is-fade') }
  await e.wait(900)
  old.forEach((o) => o.remove())
  const write = async (s: string) => { const li = line(''); for (const ch of s) { li.textContent += ch; if (ch !== ' ') sfx('caneta', { vol: 0.05 }); await e.wait(w.calm ? 0 : 62) } return li }
  const ask = async (label: string) => { for (;;) { await e.near(w.x, 140); if (await e.act(label, { or: () => Math.abs(w.pos() - w.x) > 170 })) return } }
  await ask(t.is)
  w.hold(true)
  const li = await write(`${t.l1} `)
  await e.wait(700)
  li.classList.add('is-fade')
  w.dress({ ...YOU, a: 128 })
  await e.wait(1100)
  li.remove()
  w.dress(null)
  w.hold(false)
  e.also(e.say('055.what', () => w.guardX, { y: 262 }))
  await ask(t.isnt)
  w.hold(true)
  if (n) { const first = ul.querySelector('li')!; first.classList.add('is-same'); await e.wait(900) } else await write(t.not)
  w.hold(false)
  marks(n + 1)
  e.keep('not')
  await e.say('055.round', () => w.guardX, { y: 262 })
}

const ALL: Record<Walked, (e: Ev) => Promise<unknown> | unknown> = { ops: ball, files: paper, teams: squad, near: mend, far: screen, keter: clip }
/** Starts the event of a floor; returns how to take it away. */
export function corridorEvent(w: Corridor): () => void {
  // the night of the forty cats takes the whole floor; what it leaves behind stays with the usual event for a week
  if (w.floor === 'near' && due408()) return play408(w)
  const old = w.floor === 'near' && left408() ? stay408(w) : null
  const e = new Ev(w)
  e.also(Promise.resolve().then(() => ALL[w.floor](e)).finally(() => w.stage.classList.remove('is-ev')))
  return () => { old?.(); e.end() }
}
