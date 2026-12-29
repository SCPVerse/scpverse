// SCP-1845, Animal Kingdom. A fox who says he is king asks for things on a keyboard, and whoever plays picks what he asks for
// next, from the drawings on his wall. The answers are the ones in the file, almost always no. What is granted walks in: ice
// cream, a manger, a tree. The last drawing is a letter that offers all he has for his freedom. It is sent, and nothing comes back.
// Nothing here can be done wrong, and nothing makes anybody wait: a touch while he types ends the typing, a drawing taken
// early waits its turn, and whoever stops sees him go on by himself.
import './scp1845.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { hush, note, telexTick } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere } from '../../ui/here'
import { tab } from '../../store'
import { GONE, Time } from '../scene-time'
import { BODY, figure, forest, KEYS, LAMPS, lay, MANGER, ochre, smears, TREE, TREE_BOX, TUB, type Actor, type Lay } from './scp1845-art'
import { GIFT, GIFTS, GRANTED, GROUPS, HERE, LABEL, LAST, OURS, SAYS, SHEET, T, TELL, WARN, x, type Ask, type Gift } from './scp1845-lines'
import { bagEnd } from './scp1845-end'

interface Left { done: Ask[]; lit: boolean; put: Gift[]; sent: boolean }
const KEPT = 'scpverse.1845.2', ALL = GROUPS.flat()
const fresh = (): Left => ({ done: [], lit: false, put: [], sent: false })
const kept = (): Left => {
  try {
    const q = JSON.parse(tab.get(KEPT) ?? 'null') as Left | null
    if (!q || !Array.isArray(q.done)) return fresh()
    return { done: ALL.filter((i) => q.done.includes(i)), lit: !!q.lit, put: GIFTS.filter((i) => q.put?.includes(i)), sent: !!q.sent }
  } catch { return fresh() }
}
const ACTORS: Actor[] = ['fox', 'tiger', 'duck', 'raccoon', 'bear', 'crow']
/** How each one walks: height of the step, how much it leans, steps per second, speed. */
const GAIT: Record<Actor, { up: number; tilt: number; hz: number; pace: number }> = {
  tiger: { up: 2, tilt: 1.5, hz: 1.5, pace: 250 }, bear: { up: 3, tilt: 4, hz: 1.7, pace: 230 }, raccoon: { up: 6, tilt: 4, hz: 4, pace: 290 },
  duck: { up: 3, tilt: 9, hz: 3.4, pace: 260 }, crow: { up: 70, tilt: 0, hz: 0, pace: 330 }, fox: { up: 0, tilt: 0, hz: 0, pace: 1 },
}
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const ease = (t: number) => t * t * (3 - 2 * t)

function mount(ctx: PageCtx) {
  const { main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.ak'), bg = $('.ak-bg'), marks = $('.ak-marks'), mon = $('.ak-mon'), said = $('.ak-said'), ans = $('.ak-ans'), live = $('.ak-live'), keys = $('.ak-keys')
  const top = $('.ak-tell'), wall = $('.ak-wall'), sheet = $('.ak-sheet'), endD = $('.ak-end'), tub = $('.ak-tub'), tree = $('.ak-tree'), manger = $('.ak-manger'), lamps = $<HTMLButtonElement>('.ak-lamps')
  const el = Object.fromEntries(ACTORS.map((i) => [i, $(`[data-a="${i}"]`)])) as Record<Actor, HTMLElement>
  const pos = Object.fromEntries(ACTORS.map((i) => [i, { x: 0, y: 0, lift: 0, tilt: 0, face: -1 }])) as Record<Actor, { x: number; y: number; lift: number; tilt: number; face: number }>
  const S0 = new URLSearchParams(location.search).get('fim') === '1' ? { done: ALL, lit: true, put: GIFTS, sent: true } : kept()
  let S: Left = S0, l: Lay = lay(390, 664), time = new Time(), over = false, began = performance.now()
  const keep = () => void tab.set(KEPT, JSON.stringify(S))
  const run = (f: () => Promise<void>) => { f().catch((e) => { if (e !== GONE) console.error(e) }) }
  const has = (i: Ask) => S.done.includes(i)

  // ------------------------------------------------ waiting, which a touch can always end
  const skips = new Set<() => void>()
  let hurried = false
  const hurry = () => { hurried = true; [...skips].forEach((f) => f()); skips.clear() }
  const beat = async (ms: number) => {
    let go = () => {}
    await Promise.race([time.wait(ms), new Promise<void>((ok) => { go = ok; skips.add(go) })])
    skips.delete(go)
  }

  // ------------------------------------------------ where everything is
  const place = (i: Actor) => {
    const b = BODY[i], q = pos[i]
    el[i].style.transform = `translate(${(q.x - (b.w / 2) * l.k).toFixed(1)}px, ${(q.y - q.lift - b.h * l.k).toFixed(1)}px) rotate(${q.tilt.toFixed(2)}deg)`
    el[i].style.zIndex = String(100 + Math.round(q.y))
    if (b.faces) el[i].style.setProperty('--face', String(q.face))
  }
  const put = (e: HTMLElement, x: number, y: number, w: number, h: number) => { e.style.width = `${w}px`; e.style.height = `${h}px`; e.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h).toFixed(1)}px)`; e.style.zIndex = String(100 + Math.round(y)) }
  /** Who carries what is on its way in. */
  let tubBy: Actor | null = null, treeBy: Actor | null = null, mangerBy: Actor | null = null
  const props = () => {
    const w = 50 * l.k, g = (i: Actor): [number, number] => [pos[i].x + BODY[i].grip[0] * l.k, pos[i].y - pos[i].lift + BODY[i].grip[1] * l.k]
    const [ux, uy] = tubBy ? g(tubBy) : l.at.tub
    put(tub, ux, uy + (tubBy ? 10 * l.k : 0), w, (w * 56) / 48); if (tubBy) tub.style.zIndex = String(+el[tubBy].style.zIndex + 1)
    const tw = (l.tree * TREE_BOX.w) / TREE_BOX.h, [tx, ty] = treeBy ? [pos[treeBy].x - 30 * l.k, pos[treeBy].y + 2 - pos[treeBy].lift] : l.at.tree
    put(tree, tx, ty, tw, l.tree); put(lamps, l.at.tree[0], l.at.tree[1], tw, l.tree); lamps.style.zIndex = '980'
    const [mx, my] = mangerBy ? [pos[mangerBy].x - (l.manger * 0.5 + 26 * l.k), pos[mangerBy].y] : l.at.manger
    put(manger, mx, my, l.manger, (l.manger * 62) / 150)
  }
  const draw = () => { ACTORS.forEach(place); props() }
  const off = () => l.W + 130 * l.k
  const show = (e: HTMLElement, on: boolean) => { e.hidden = !on }

  const move = async (i: Actor, tx: number, ty: number) => {
    const q = pos[i], g = GAIT[i], x0 = q.x, y0 = q.y, dist = Math.hypot(tx - x0, ty - y0)
    show(el[i], true); el[i].classList.remove('is-lying')
    if (BODY[i].faces && Math.abs(tx - x0) > 8) q.face = tx > x0 ? 1 : -1
    if (calm || dist < 2) { Object.assign(q, { x: tx, y: ty, tilt: 0, lift: 0 }); el[i].classList.remove('is-new'); void el[i].offsetWidth; el[i].classList.add('is-new'); draw(); return }
    const T0 = lim(dist / (g.pace * l.k), 0.4, 2.3)
    el[i].classList.add('is-walking'); steps(i, T0)
    let t = 0
    await time.frames((dt) => {
      t = Math.min(1, t + (dt * (hurried ? 2 : 1)) / T0)
      const e = ease(t), s = t * T0 * g.hz * Math.PI * 2
      q.x = x0 + (tx - x0) * e; q.y = y0 + (ty - y0) * e
      q.lift = i === 'crow' ? Math.sin(t * Math.PI) * g.up * l.k : Math.abs(Math.sin(s / 2)) * g.up * l.k * (t < 1 ? 1 : 0)
      q.tilt = t < 1 ? Math.sin(s / 2) * g.tilt : 0
      draw(); return t >= 1
    })
    el[i].classList.remove('is-walking')
  }
  const leave = async (i: Actor) => { await move(i, off(), pos[i].y); show(el[i], false) }
  const home = (i: Actor) => move(i, ...l.at[i])

  // ------------------------------------------------ what the forest sounds like
  const layers: Layer[] = []
  void ctx.entered.then(() => { if (main.isConnected) layers.push(loop('goteira', 0.1), loop('vento', 0.05)) })
  const pan = (i: Actor) => lim((pos[i].x / l.W) * 1.4 - 0.7, -0.7, 0.7)
  const steps = (i: Actor, secs: number) => {
    if (i === 'crow') { for (let t = 0; t < secs; t += 0.2) hush({ f: 700, to: 260, dur: 0.13, vol: 0.06, at: t, pan: 0.4 }) }
    else { const hz = GAIT[i].hz || 1; for (let t = 0.1; t < secs; t += 1 / hz) hush({ f: i === 'bear' || i === 'tiger' ? 180 : 620, to: 90, dur: 0.09, vol: i === 'bear' ? 0.12 : 0.05, at: t, pan: 0.3 }) }
  }
  const NOISE: Partial<Record<Actor, Text>> = { duck: x('the duck quacks', 'o pato grasna'), tiger: x('the tiger puffs softly', 'o tigre bufa baixinho'), fox: x('the fox yips', 'a raposa regouga') }
  const voiceOf = (i: Actor) => {
    const p = pan(i)
    if (NOISE[i]) cap(NOISE[i]!, p)
    if (i === 'duck') [0, 0.17].forEach((at) => { note({ f: 330, to: 215, type: 'sawtooth', dur: 0.12, vol: 0.04, at, pan: p }); hush({ f: 1100, to: 700, q: 3, dur: 0.11, vol: 0.06, at, pan: p }) })
    if (i === 'tiger') [0, 0.13, 0.26].forEach((at) => hush({ f: 300, to: 170, q: 1.4, dur: 0.1, vol: 0.13, at, pan: p }))
    if (i === 'fox') note({ f: 640, to: 900, type: 'triangle', dur: 0.12, vol: 0.05, pan: p })
  }

  // ------------------------------------------------ the king's screen, and the words beside the scene
  const typeOut = async (t: Text) => {
    const text = t[L], now = document.createElement('span'), rest = document.createElement('span')
    ans.textContent = ''; ans.classList.remove('is-new'); said.textContent = ''; rest.className = 'is-next'; said.append(now, rest); mon.classList.remove('is-waiting')
    if (calm) { now.textContent = text; await beat(500); return }
    cap(T.types); hurried = false; rest.textContent = text
    stage.classList.add('is-typing')
    let k = 0, tock = 0
    await time.frames((dt) => {
      k = hurried ? text.length : Math.min(text.length, k + dt * Math.max(42, text.length / 1.3))
      now.textContent = text.slice(0, k); rest.textContent = text.slice(Math.floor(k))
      if (k - tock > 3) { tock = k; telexTick() }
      return k >= text.length
    })
    stage.classList.remove('is-typing')
  }
  const answer = (t: Text, yes: boolean) => {
    ans.textContent = t[L]; ans.classList.remove('is-new'); void ans.offsetWidth; ans.classList.add('is-new')
    live.textContent = `${said.textContent} ${t[L]}`
    if (yes) { note({ f: 520, to: 660, type: 'triangle', dur: 0.2, vol: 0.06, pan: 0.2 }); note({ f: 784, type: 'triangle', dur: 0.3, vol: 0.05, at: 0.14, pan: 0.2 }) }
    else { note({ f: 220, to: 175, type: 'triangle', dur: 0.24, vol: 0.09, pan: 0.2 }); hush({ f: 500, to: 160, dur: 0.12, vol: 0.05, pan: 0.2 }) }
    el.fox.classList.remove('is-no', 'is-yes'); void el.fox.offsetWidth; el.fox.classList.add(yes ? 'is-yes' : 'is-no')
    if (yes) voiceOf('fox')
  }
  let telling = ''
  const tell = (k: keyof typeof TELL | 'last' | '') => {
    if (k === telling) return
    telling = k
    const q = k === 'last' ? { t: LAST } : k ? TELL[k] : null
    top.className = `ak-tell${k === 'last' ? ' is-last' : ''}`
    top.innerHTML = q ? `<p>${esc(q.t[L])}</p>${'d' in q && q.d ? `<p class="ak-do">${esc(q.d[L])}</p>` : ''}` : ''
    if (q && !calm) { void top.offsetWidth; top.classList.add('is-new') }
  }

  // ------------------------------------------------ the wall: drawings, and the stains they leave
  const slot = (g: number, i: number) => {
    const m = GROUPS[g].length, w = l.wall
    if (l.tall) { const cw = (w.w - 16) / Math.max(m, 2), s = Math.min(m === 1 ? 118 : cw * 0.8, w.h * 0.47); return { x: m === 1 ? w.w / 2 : 8 + cw * (i + 0.5), y: w.y + 16, w: m === 1 ? 260 : cw - 4, s } }
    const cw = w.w / 2, ch = w.h / 2, s = Math.min(cw * 0.66, ch - 58) * (m === 1 ? 1.35 : 1)
    if (m === 1) return { x: w.x + cw, y: w.y + ch * 0.45, w: cw * 1.3, s }
    return { x: w.x + (m === 3 && i === 2 ? cw : cw * ((i % 2) + 0.5)), y: w.y + ch * Math.floor(i / 2) + (i % 2 ? 0 : 10), w: cw - 10, s }
  }
  const btn = (i: Ask | Gift) => main.querySelector<HTMLButtonElement>(`.ak [data-d="${i}"]`)
  let group = -1
  const seatWall = () => {
    wall.querySelectorAll<HTMLElement>('[data-d]').forEach((b) => { const q = slot(group, GROUPS[group].indexOf(b.dataset.d as Ask)); b.style.left = `${q.x - q.w / 2}px`; b.style.top = `${q.y}px`; b.style.width = `${q.w}px`; b.style.setProperty('--s', `${q.s}px`) })
    marks.innerHTML = smears(l, S.done.map((d) => { const g = GROUPS.findIndex((o) => o.includes(d)), q = slot(g, GROUPS[g].indexOf(d)); return [q.x, q.y + q.s / 2, q.s * 0.4] }))
  }
  const hang = (g: number) => {
    if (g === group) return
    group = g
    wall.innerHTML = g < 0 ? '' : GROUPS[g].filter((i) => !has(i)).map((i) => `<button type="button" class="ak-d" data-d="${i}">${ochre(i)}<span>${esc(LABEL[i][L])}</span></button>`).join('')
    if (g >= 0 && keyed && (document.activeElement === mon || document.activeElement === document.body)) wall.querySelector<HTMLElement>('[data-d]')?.focus({ preventScroll: true })
    seatWall()
  }

  // ------------------------------------------------ taking one: a drag, a tap, a key, or the fox himself
  const queue: Ask[] = []
  let current: Ask | null = null, idle = 0, mine = 0, keyed = false, wake = () => {}
  const take = (i: Ask, own = true) => {
    const b = btn(i)
    if (!b || b.classList.contains('is-gone')) return
    if (own) { mine++; idle = 0 }
    b.classList.add('is-gone'); b.tabIndex = -1
    const r = b.getBoundingClientRect(), k = keys.getBoundingClientRect()
    if (!calm) b.style.transform = `translate(${k.left + k.width / 2 - r.left - r.width / 2 + (Number(b.dataset.x) || 0)}px, ${k.top - r.top - r.height * 0.4 + (Number(b.dataset.y) || 0)}px) scale(0.3)`
    ctx.later(calm ? 0 : 340, () => b.remove())
    sfx('papel', { vol: 0.2 })
    if (keyed && document.activeElement === b) nextFocus(b)
    queue.push(i); hurry(); wake()
  }
  const nextFocus = (b: Element) => { const o = [...main.querySelectorAll<HTMLElement>('.ak [data-d]:not(.is-gone)')].find((q) => q !== b); if (o) o.focus({ preventScroll: true }); else { mon.tabIndex = -1; mon.focus({ preventScroll: true }) } }
  const asked = () => new Promise<void>((ok) => { wake = ok; if (queue.length) ok() })

  // ------------------------------------------------ what comes in
  let coming: Promise<void> = Promise.resolve()
  const bring = (f: () => Promise<void>) => { coming = coming.then(f); time.also(coming) }
  const cream = async () => {
    tell('court')
    Object.assign(pos.tiger, { x: off(), y: l.base + 34 * l.k }); Object.assign(pos.duck, { x: off() + 110 * l.k, y: l.base + 46 * l.k })
    tubBy = 'tiger'; stage.dataset.tub = 'top'; show(tub, true)
    const tx = l.at.tub[0] + 62 * l.k
    time.also(move('duck', tx + 100 * l.k, l.base + 44 * l.k))
    await move('tiger', tx, l.base + 30 * l.k)
    voiceOf('tiger'); el.tiger.classList.add('is-bowing'); await beat(calm ? 300 : 380)
    tubBy = null; sfx('copo', { vol: 0.25 }); draw(); el.tiger.classList.remove('is-bowing')
    voiceOf('duck'); el.duck.classList.add('is-bowing'); await beat(420); el.duck.classList.remove('is-bowing')
    time.also(home('duck')); time.also(home('tiger').then(() => { el.tiger.classList.add('is-lying') }))
    el.fox.classList.add('is-eating')
    for (let i = 0; i < 4; i++) { hush({ f: 900, to: 420, dur: 0.12, vol: 0.05 }); await beat(calm ? 260 : 430); if (i === 1) stage.dataset.tub = 'low' }
    el.fox.classList.remove('is-eating'); stage.dataset.tub = 'none'
    await beat(900)
  }
  const pine = async () => {
    Object.assign(pos.bear, { x: off() + 20 * l.k, y: l.at.tree[1] }); Object.assign(pos.crow, { x: off() + 90 * l.k, y: l.at.crow[1] })
    treeBy = 'bear'; show(tree, true); time.also(move('crow', ...l.at.crow))
    await move('bear', l.at.tree[0] + 30 * l.k, l.at.tree[1])
    treeBy = null; hush({ f: 240, to: 90, dur: 0.2, vol: 0.16, pan: 0.6 }); draw(); await beat(300)
    time.also(leave('crow')); await leave('bear')
  }
  const crib = async () => {
    Object.assign(pos.raccoon, { x: off() + l.manger, y: l.at.manger[1] })
    mangerBy = 'raccoon'; show(manger, true)
    await move('raccoon', l.at.manger[0] + l.manger * 0.5 + 26 * l.k, l.at.manger[1])
    mangerBy = null; sfx('tecido', { vol: 0.25 }); draw(); await beat(300)
    await leave('raccoon')
  }

  const ask = async (i: Ask) => {
    current = i; idle = 0
    if (i === 'meet') tell('who')
    await typeOut(SAYS[i])
    if (i === 'letter') return write()
    const yes = GRANTED.includes(i)
    if (!hurried) await beat(170)
    hurried = false
    S.done.push(i); keep(); seatWall(); answer(yes ? T.yes : T.no, yes)
    if (i === 'ice') bring(cream); if (i === 'tree') bring(pine); if (i === 'manger') bring(crib)
    current = null
    await beat(i === 'meet' ? 2600 : calm ? 1300 : 1150)
  }

  // ------------------------------------------------ the tree
  let on = new Set<number>(), lit = () => {}
  const lampUi = () => { lamps.querySelectorAll('i').forEach((q, i) => q.classList.toggle('is-on', on.has(i))); stage.style.setProperty('--glow', String(on.size / LAMPS.length)) }
  const lamp = (i: number) => { if (on.has(i)) return; on.add(i); lampUi(); note({ f: 660 + (i % 5) * 110, type: 'triangle', dur: 0.22, vol: 0.025, pan: 0.6 }) }
  let filling = false
  const fill = () => { if (filling || S.lit) return; filling = true; run(async () => { for (let i = 0; i < LAMPS.length; i++) { if (on.has(i)) continue; lamp(i); if (!calm) await time.wait(85) } filling = false; lit() }) }
  const brush = (e: PointerEvent) => {
    if (S.lit || lamps.disabled) return
    const r = lamps.getBoundingClientRect(); idle = 0
    LAMPS.forEach(([a, b], i) => { if (Math.hypot(e.clientX - r.left - ((a + 100) / 200) * r.width, e.clientY - r.top - ((b + 270) / 270) * r.height) < Math.max(22, r.width * 0.13)) lamp(i) })
    if (on.size > 2) fill()
  }
  lamps.addEventListener('pointermove', brush); lamps.addEventListener('pointerdown', brush)
  lamps.addEventListener('click', () => { mine++; fill() })
  const lightUp = async () => {
    tell('light'); lamps.disabled = false; show(lamps, true); idle = 0
    if (keyed) lamps.focus({ preventScroll: true })
    await new Promise<void>((ok) => { lit = ok })
    S.lit = true; keep(); lamps.disabled = true; tell('lit'); hour()
    await beat(calm ? 1600 : 2600)
  }

  // ------------------------------------------------ the letter
  let given = () => {}
  const line = (g: Gift) => sheet.querySelector<HTMLElement>(`[data-g="${g}"]`)!
  const giveUi = () => { for (const g of GIFTS) { line(g).classList.toggle('is-in', S.put.includes(g)); const b = btn(g); if (b && S.put.includes(g)) b.classList.add('is-gone') } }
  const give = (g: Gift, own = true) => {
    const b = btn(g)
    if (!b || S.put.includes(g)) return
    if (own) { mine++; idle = 0 }
    S.put.push(g); keep()
    const a = b.getBoundingClientRect(), r = line(g).getBoundingClientRect()
    if (!calm) b.style.transform = `translate(${r.left - a.left + r.width / 2 - a.width / 2 + (Number(b.dataset.x) || 0)}px, ${r.top - a.top - a.height * 0.3 + (Number(b.dataset.y) || 0)}px) scale(0.25)`
    if (keyed && document.activeElement === b) { b.classList.add('is-gone'); nextFocus(b) }
    giveUi(); sfx('caneta', { vol: 0.4 }); el.raccoon.classList.add('is-writing'); ctx.later(900, () => el.raccoon.classList.remove('is-writing'))
    live.textContent = `${SHEET.gives[L]}: ${GIFT[g][L]}`
    given()
  }
  const write = async () => {
    show(tub, false); tell('write')
    Object.assign(pos.raccoon, { x: l.tall ? -40 : l.at.raccoon[0] + 220 * l.k, y: l.at.raccoon[1] })
    time.also(home('raccoon'))
    openSheet(); idle = 0
    while (S.put.length < GIFTS.length) await new Promise<void>((ok) => { given = ok })
    await beat(1500)
    S.done.push('letter'); S.sent = true; keep(); current = null
    answer(T.yesLetter, true)
    sheet.classList.add('is-sent'); sfx('papel-grande', { vol: 0.35 })
    await beat(calm ? 900 : 1700)
    show(sheet, false); time.also(leave('raccoon'))
  }
  const openSheet = () => { sheet.classList.remove('is-sent'); sheet.querySelectorAll<HTMLElement>('[data-d]').forEach((b) => { b.classList.remove('is-gone'); b.style.transform = ''; delete b.dataset.x; delete b.dataset.y }); show(sheet, true); giveUi(); if (keyed) btn(GIFTS.find((g) => !S.put.includes(g)) ?? 'wool')?.focus({ preventScroll: true }) }

  // ------------------------------------------------ the day goes by as he asks
  const hour = () => { stage.dataset.hour = String(S.sent ? 4 : GROUPS[2].every(has) ? 3 : S.lit ? 2 : GROUPS[0].every(has) ? 1 : 0) }
  const nothing = async () => {
    tell('sent'); await beat(calm ? 1500 : 2400)
    hour(); tell(''); said.textContent = ''; ans.textContent = ''; mon.classList.add('is-waiting')
    hurried = false; await beat(calm ? 2600 : 5200)
    tell('last'); over = true
    await time.wait(calm ? 600 : 1700)
    finish(true)
  }
  const finish = (loud: boolean) => {
    over = true; endD.hidden = false; book.show()
    if (loud) { if (keyed) $<HTMLButtonElement>('.ak-open').focus({ preventScroll: true }); else focusEnd(top) }
  }

  // ------------------------------------------------ the whole of it, from wherever it was left
  const story = async () => {
    for (let g = 0; g < GROUPS.length; g++) {
      const list = GROUPS[g], left = () => list.filter((i) => !has(i))
      if (left().length) {
        hour(); hang(g); tell((['coffee', 'feast', 'realm', 'meet', 'letter'] as const)[g])
        while (left().length) {
          const got = list.filter(has).length, yes = list.filter((i) => GRANTED.includes(i))
          // once nothing more will be granted here, or two were refused in a row, he asks for the others himself
          if (!queue.length && (g < 2 ? yes.every(has) : g === 2 && got >= 2)) { if (g === 2) tell('alone'); await Promise.race([coming, asked()]); await beat(1500); if (!queue.length) take(left()[0], false) }
          await asked()
          await ask(queue.shift()!)
        }
        queue.length = 0
        await coming
        if (g === 0) await beat(700)
        if (g === 2) { tell('none'); await beat(2400) }
      }
      if (g === 1 && !S.lit) { hang(-1); await lightUp() }
    }
    hang(-1)
    await nothing()
  }

  /** Puts everything where it was, without a walk. */
  const settle = () => {
    tubBy = treeBy = mangerBy = null
    for (const i of ACTORS) { Object.assign(pos[i], { x: l.at[i][0], y: l.at[i][1], lift: 0, tilt: 0, face: -1 }); el[i].className = 'ak-a'; show(el[i], i === 'fox' || (has('ice') && (i === 'tiger' || i === 'duck'))) }
    el.tiger.classList.add('is-lying')
    stage.dataset.tub = 'none'; show(tub, has('ice') && !has('meet')); show(tree, has('tree')); show(manger, has('manger')); show(sheet, false); show(lamps, S.lit); lamps.disabled = true
    on = new Set(S.lit ? LAMPS.map((_, i) => i) : []); lampUi(); hour(); endD.hidden = true; mon.classList.remove('is-waiting')
  }
  const start = () => {
    settle(); draw()
    if (S.sent) { over = true; hang(-1); seatWall(); mon.classList.add('is-waiting'); tell('last'); finish(false); return }
    const last = S.done[S.done.length - 1]
    if (last) { said.textContent = SAYS[last][L]; ans.textContent = (GRANTED.includes(last) ? T.yes : T.no)[L] } else mon.classList.add('is-waiting')
    run(story)
  }
  $('.ak-again').addEventListener('click', () => {
    time.stop(); time = new Time(); S = fresh(); keep(); over = filling = false; current = null; queue.length = 0; group = -1; telling = ''; coming = Promise.resolve(); mine = 0; began = performance.now()
    said.textContent = ans.textContent = ''; start(); keyed = true; btn('beans')?.focus({ preventScroll: true })
  })
  $('.ak-open').addEventListener('click', () => book.open())

  // ------------------------------------------------ hands
  let drag: { b: HTMLButtonElement; id: number; x: number; y: number; on: boolean } | null = null, dropped = 0
  const near = (e: PointerEvent, gift: boolean) => {
    const box = (gift ? [sheet.querySelector('.ak-page')!] : [mon, keys, el.fox]).map((q) => q.getBoundingClientRect())
    return box.some((r) => e.clientX > r.left - 26 && e.clientX < r.right + 26 && e.clientY > r.top - 26 && e.clientY < r.bottom + 26)
  }
  const isGift = (b: HTMLElement) => GIFTS.includes(b.dataset.d as Gift)
  const pick = (b: HTMLElement) => (isGift(b) ? give(b.dataset.d as Gift) : take(b.dataset.d as Ask))
  stage.addEventListener('pointerdown', (e) => {
    keyed = false
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-d]')
    if (!b || b.classList.contains('is-gone')) { if (!(e.target as HTMLElement).closest('button')) hurry(); return }
    if (drag || e.button > 0) return
    drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, on: false }
  })
  stage.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-d]')
    if (!b || (e.detail && performance.now() - dropped < 350)) return
    if (!e.detail) keyed = true
    pick(b)
  })
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, b = drag.b
    if (!drag.on) { if (Math.hypot(dx, dy) < 7) return; drag.on = true; b.classList.add('is-held'); stage.classList.add('is-dragging') }
    idle = 0
    b.dataset.x = String(dx); b.dataset.y = String(dy); b.style.transform = `translate(${dx}px, ${dy}px)`
    stage.classList.toggle('is-near', near(e, isGift(b)))
  }
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const { b, on: moved } = drag
    drag = null; stage.classList.remove('is-dragging', 'is-near'); b.classList.remove('is-held')
    if (!moved) return
    dropped = performance.now()
    if (e.type !== 'pointercancel' && near(e, isGift(b))) return pick(b)
    b.style.transform = ''; delete b.dataset.x; delete b.dataset.y
  }
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp)
  stage.addEventListener('touchmove', (e) => { if (drag || (e.target as HTMLElement).closest('.ak-lamps:not([disabled])')) e.preventDefault() }, { passive: false })

  let seen = true
  const onKey = (e: KeyboardEvent) => {
    const a = document.activeElement as HTMLElement | null
    if (e.altKey || e.ctrlKey || e.metaKey || !seen || over || (a && a !== document.body && a !== main && !stage.contains(a))) return
    if ((e.key === 'Enter' || e.key === ' ') && !a?.closest('button')) { if (e.key === ' ') e.preventDefault(); return hurry() }
    const d = ({ ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 } as Record<string, number>)[e.key]
    if (!d) return
    e.preventDefault(); keyed = true; idle = 0
    const all = [...main.querySelectorAll<HTMLElement>('.ak [data-d]:not(.is-gone), .ak-lamps:not([disabled])')].filter((q) => q.getClientRects().length)
    if (!all.length) return
    const at = all.indexOf(a!)
    all[at < 0 ? 0 : (at + d + all.length) % all.length].focus({ preventScroll: true })
  }
  addEventListener('keydown', onKey)

  // ------------------------------------------------ whoever stops sees him go on by himself
  const short = Number(new URLSearchParams(location.search).get('stuck'))
  const still = window.setInterval(() => {
    if (!seen || document.hidden || drag || over || filling || queue.length || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) return
    const lamping = !lamps.disabled, writing = current === 'letter' && !sheet.hidden && S.put.length < GIFTS.length, choosing = !current && !!wall.querySelector('[data-d]:not(.is-gone)')
    if (!lamping && !writing && !choosing) return void (idle = 0)
    if (++idle < (short || (mine ? 22 : S.done.length ? 9 : 20))) return
    idle = 0
    if (lamping) fill()
    else if (writing) give(GIFTS.find((g) => !S.put.includes(g))!, false)
    else take(GROUPS[group].find((i) => !has(i))!, false)
  }, 1000)

  // ------------------------------------------------ size
  const size = () => {
    const W = stage.clientWidth, H = stage.clientHeight
    if (!W || !H) return
    const was = l; l = lay(W, H)
    stage.classList.toggle('is-tall', l.tall); stage.style.setProperty('--k', String(l.k))
    for (const [a, b] of [['--mx', l.mon.x], ['--my', l.mon.y], ['--mw', l.mon.w], ['--mh', l.mon.h], ['--wx', l.wall.x], ['--wy', l.wall.y], ['--ww', l.wall.w], ['--wh', l.wall.h], ['--fx', l.at.fox[0]], ['--fy', l.base], ['--tx', l.at.tree[0]], ['--ty', l.at.tree[1] - l.tree / 2]] as [string, number][]) stage.style.setProperty(a, `${b}px`)
    bg.innerHTML = forest(l)
    for (const i of ACTORS) { el[i].style.width = `${BODY[i].w * l.k}px`; el[i].style.height = `${BODY[i].h * l.k}px`; const q = pos[i]; q.x *= W / was.W; q.y *= H / was.H; if (!el[i].classList.contains('is-walking')) { q.x = l.at[i][0]; q.y = l.at[i][1] } }
    Object.assign(keys.style, { width: `${70 * l.k}px`, left: `${l.at.fox[0] + 26 * l.k}px`, top: `${l.base - 42 * l.k}px`, zIndex: String(101 + Math.round(l.base)) })
    seatWall(); draw()
  }
  const io = new IntersectionObserver((q) => { seen = q[0].intersectionRatio > 0.3 }, { threshold: [0, 0.3, 0.6] }), ro = new ResizeObserver(size)
  const book = bagEnd(ctx)
  size(); start(); ro.observe(stage); io.observe(stage)
  if (import.meta.env.DEV) { const t = window.setInterval(() => { stage.dataset.now = JSON.stringify({ done: S.done, lit: S.lit, put: S.put, sent: S.sent, over, current, group, queue: queue.length, mine, idle, lamps: !lamps.disabled, sheet: !sheet.hidden, secs: Math.round((performance.now() - began) / 1000) }) }, 50); ctx.onEnd(() => clearInterval(t)) }
  ctx.onEnd(() => { time.stop(); clearInterval(still); removeEventListener('keydown', onKey); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); io.disconnect(); ro.disconnect(); layers.forEach((a) => a.stop(0.5)) })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1845',
    body: (L) => `<section class="ak" aria-label="${T.stage[L]}">
      <div class="ak-bg" aria-hidden="true"></div><div class="ak-marks" aria-hidden="true"></div>
      <div class="ak-mon"><p class="ak-sign" aria-hidden="true">${T.sign[L]}</p><p class="ak-said" aria-hidden="true"></p><p class="ak-ans" aria-hidden="true"></p><i class="ak-cur" aria-hidden="true"></i><p class="ak-live sr-only" role="status"></p></div>
      <div aria-hidden="true">${ACTORS.map((i) => `<div class="ak-a" data-a="${i}">${figure(i)}</div>`).join('')}
        <div class="ak-tub">${TUB}</div><div class="ak-tree">${TREE}</div><div class="ak-manger">${MANGER}</div><div class="ak-keys">${KEYS}</div></div>
      <div class="ak-dusk" aria-hidden="true"></div><div class="ak-warm" aria-hidden="true"></div>
      <button type="button" class="ak-lamps" aria-label="${T.lamps[L]}" disabled hidden>${LAMPS.map(([a, b]) => `<i style="left:${(a + 100) / 2}%;top:${((b + 270) / 2.7).toFixed(1)}%"></i>`).join('')}</button>
      <div class="ak-top"><h1><small>SCP-1845</small> ${T.h[L]}</h1><div class="ak-tell" role="status"></div></div>
      <div class="ak-wall" role="group" aria-label="${T.wall[L]}"></div>
      <div class="ak-sheet" hidden><div class="ak-page">
        <div><h2>${SHEET.gives[L]}</h2><ul><li class="is-in">${SHEET.loyal[L]}</li>${GIFTS.map((g) => `<li data-g="${g}">${GIFT[g][L]}</li>`).join('')}</ul></div>
        <div><h2>${SHEET.asks[L]}</h2><ul><li class="is-in">${SHEET.free[L]}</li><li class="is-in">${SHEET.help[L]}</li></ul></div></div>
        <div class="ak-gifts">${GIFTS.map((g) => `<button type="button" class="ak-d" data-d="${g}">${ochre(g)}<span>${GIFT[g][L]}</span></button>`).join('')}</div></div>
      <div class="ak-end" hidden><button type="button" class="ak-open">${T.open[L]}</button><button type="button" class="ak-again">${T.again[L]}</button></div>
    </section>`,
    mount,
    file: { about: [x('', '')], contain: [x('', '')] },
    ours: OURS,
    warn: WARN,
    scene: (c, out, noise) => {
      // damp air under a very high roof
      const a = noise(), f = c.createBiquadFilter(), g = c.createGain()
      f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.5; g.gain.value = 0.022
      a.connect(f).connect(g).connect(out); a.start()
      return { nodes: [a] }
    },
  })
}
