// SCP-860: a blue key turns, and the door gives onto a wood. Whoever goes in is seen from above, on a trail eighty
// centimetres wide, with a torch. What moves under the trees never comes out: the crowns lean, the earth takes its marks,
// and Control says that nothing came through. The way out is the other end of the trail, and never any other way.
import './scp860.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { ABOUT, CAP, CONTAIN, HERE, OURS, SAY, T, type Say } from './scp860-lines'
import { brush, front, ground } from './scp860-plates'
import { wood, type Ev, type Pos, type Wood } from './scp860-wood'

type St = 'door' | 'in' | 'open' | 'wood' | 'wall' | 'hall' | 'left' | 'months' | 'axe' | 'stones' | 'end'
type Way = 'out' | 'left' | 'axe' | 'stones'
interface Kept { n: number; ways: Partial<Record<Way, number>> }
/** For a change of language or of calm mode, which build the page again. */
interface State { st: St; way: Way | ''; n: number; pos?: Pos; last: Say | '' }
let left: { at: number; s: State } | null = null
const NUM = ['32U 448 5460', '32U 391 5633']
const kept = (): Kept => {
  const k = getNote<Partial<Kept> | null>('860', null)
  return { n: Math.max(0, Number(k?.n) || 0), ways: k?.ways && typeof k.ways === 'object' ? k.ways : {} }
}

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const cv = $<HTMLCanvasElement>('.bk-cv')
  const plate = $('.bk-front')
  const title = $('.bk-t')
  const sayP = $('.bk-say')
  const doB = $<HTMLButtonElement>('.bk-do')
  const sr = $('.bk-sr')
  const tm = new Time()
  const S: State = left && performance.now() - left.at < 600 ? left.s : { st: 'door', way: '', n: kept().n, last: '' }
  left = null
  const site = () => S.n % 2 === 1
  const go = (st: St) => { S.st = st; root.dataset.st = st }

  // ------------------------------------------------ Control
  let turn = 0, lock = 0, keyed = false
  const put = (k: Say | Text, me = false) => {
    const t = typeof k === 'string' ? SAY[k] : k
    title.hidden = true
    sayP.hidden = false
    sayP.classList.remove('is-new')
    sayP.innerHTML = `${me ? '' : `<b>${T.control[L]}</b>`}<span>${esc(t[L])}</span>`
    sayP.classList.toggle('is-me', me)
    void sayP.offsetWidth
    sayP.classList.add('is-new')
  }
  /** One line at a time: a new one waits until the last could be read, and the newest wins. */
  const say = async (k: Say) => {
    const me = ++turn
    const wait = lock - performance.now()
    if (wait > 0) await tm.wait(wait)
    if (me !== turn) return
    lock = performance.now() + Math.min(2600, 700 + SAY[k][L].length * 27)
    S.last = k
    put(k)
    const v = await voice(`860.${k}`, { through: 'radio' })
    if (tm.dead) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 350 : 1300 + SAY[k][L].length * 48)
  }
  const aside = (k: Say) => tm.also(say(k))
  const act = (t: Text | null, fn?: () => void, ask = false) => {
    doB.hidden = !t
    doB.onclick = null
    if (!t || !fn) return
    doB.textContent = t[L]
    doB.classList.toggle('is-ask', ask)
    doB.onclick = () => { help.ok(); fn() }
    if (keyed && !ask) doB.focus({ preventScroll: true })
  }
  const show = (html: string, cls = '') => { plate.innerHTML = html; plate.className = `bk-front ${cls}` }
  const got = (set: (ok: () => void) => void) => new Promise<void>(set)

  // ------------------------------------------------ the sounds of the wood; the radio has none of the first two
  const howl = (far: number, pan: number) => {
    for (const [f, to, at, d] of [[196, 330, 0, 1.5], [330, 247, 1.4, 1.9], [203, 341, 0.05, 1.5], [338, 236, 1.45, 1.9]]) note({ f, to, type: 'triangle', dur: d, vol: 0.028 * far, at, pan, attack: 0.5 })
    hush({ f: 500, to: 340, q: 2, dur: 3, vol: 0.03 * far, pan, attack: 0.8 })
  }
  const roar = () => {
    hush({ f: 170, to: 95, q: 1.1, dur: 3.6, vol: 0.2, pan: -0.5, attack: 1.3 })
    note({ f: 74, to: 47, type: 'sawtooth', dur: 3.4, vol: 0.035, pan: -0.5, attack: 1.3 })
  }
  const call = () => [330, 392, 294, 330].forEach((f, i) => note({ f, type: 'sine', dur: 1.3, vol: 0.026, at: i * 0.95, pan: -0.6, attack: 0.35 }))
  const steps = (what: string, side: number, vol = 1) => {
    if (what === 'earth') hush({ f: 380, to: 210, q: 0.9, dur: 0.08, vol: 0.05, pan: side * 0.1 })
    else if (what === 'leaf') hush({ f: 2300, to: 1500, q: 0.7, dur: 0.13, vol: 0.045, pan: side * 0.2 })
    else if (what === 'stone') sfx('passo-concreto', { vol: 0.22, pan: side * 0.1 })
    else { note({ f: 62, to: 38, dur: 0.2, vol: 0.09 * vol, attack: 0.02 }); hush({ f: 260, to: 120, q: 0.8, dur: 0.16, vol: 0.07 * vol }) }
  }

  // ------------------------------------------------ the door and the key
  const LOCK = [640, 562], TIP = 344, BOX = [847, 545]
  const doorway = () => {
    show(front({ site: site(), wall: false, behind: site() ? 'red' : 'wood', num: NUM[S.n % 2], label: T.key[L], box: SAY.box[L] }))
    // the numbers come up by themselves
    requestAnimationFrame(() => requestAnimationFrame(() => plate.classList.add('is-dated')))
    const svg = plate.querySelector('svg')!
    const key = plate.querySelector<SVGGElement>('.bk-key')!
    const lockG = plate.querySelector<SVGGElement>('.bk-in')!
    const box = plate.querySelector<SVGGElement>('.bk-box')!
    const at = (e: PointerEvent) => { const m = svg.getScreenCTM()!.inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f] }
    const rest = () => { key.style.removeProperty('--kx'); key.style.removeProperty('--ky'); key.classList.remove('is-near') }
    const move = (a: number, b: number) => { key.style.setProperty('--kx', `${a}px`); key.style.setProperty('--ky', `${b}px`) }
    let hold: { id: number; dx: number; dy: number; x: number; y: number; far: number } | null = null
    let spot = [250, 655]
    let slips = 0
    /** Let go in the wrong place: what the key is for is said soon, and only if it is still lying there. */
    const soon = () => { const me = ++slips; tm.also(tm.wait(4200).then(() => { if (me === slips && !hold && S.st === 'door') aside('hint') })) }
    const insert = () => {
      if (S.st !== 'door') return
      go('in')
      key.classList.add('is-gone')
      key.setAttribute('tabindex', '-1')
      plate.classList.add('is-in')
      sfx('chave', { vol: 0.45, pan: 0.1 })
      aside('key')
      act(T.turn, unlock)
    }
    const travel = () => {
      if (S.st !== 'door') return
      move(LOCK[0] - TIP, LOCK[1])
      key.classList.add('is-near')
      tm.also(tm.wait(reduced ? 30 : 480).then(insert))
    }
    const wrong = () => {
      if (S.st !== 'door') return
      plate.classList.remove('is-shy')
      void plate.offsetWidth
      plate.classList.add('is-shy')
      sfx('metal', { vol: 0.15, pan: 0.4 })
      aside('box')
    }
    const unlock = () => {
      if (S.st !== 'in') return
      go('open')
      act(null)
      plate.classList.add('is-turned')
      sfx('trinco', { vol: 0.5 })
      tm.also((async () => {
        await tm.wait(reduced ? 60 : 520)
        sfx('porta-madeira', { vol: 0.35, rate: 0.9 })
        plate.classList.add('is-open')
        hush({ f: 500, to: 260, q: 0.5, dur: 2.4, vol: 0.05, attack: 0.8 })
        aside(site() ? 'open2' : 'open')
        await tm.wait(reduced ? 60 : 900)
        act(T.in, enter)
        plate.querySelector<SVGGElement>('.bk-way')!.onclick = enter
      })())
    }
    const enter = () => { if (S.st === 'open') tm.also(walk()) }
    key.onpointerdown = (e) => {
      if (S.st !== 'door' || e.button) return
      const [a, b] = at(e)
      const m = new DOMMatrixReadOnly(getComputedStyle(key).transform)
      spot = [m.e, m.f]
      hold = { id: e.pointerId, dx: a - m.e, dy: b - m.f, x: e.clientX, y: e.clientY, far: 0 }
      key.setPointerCapture(e.pointerId)
      key.classList.add('is-held')
      move(m.e, m.f)
      e.preventDefault()
    }
    key.onpointermove = (e) => {
      if (!hold || hold.id !== e.pointerId) return
      const [a, b] = at(e)
      hold.far = Math.max(hold.far, Math.hypot(e.clientX - hold.x, e.clientY - hold.y))
      spot = [a - hold.dx, b - hold.dy]
      move(spot[0], spot[1])
      key.classList.toggle('is-near', Math.hypot(spot[0] + TIP - LOCK[0], spot[1] - LOCK[1]) < 120)
    }
    const drop = (e: PointerEvent) => {
      if (!hold || hold.id !== e.pointerId) return
      const far = hold.far
      hold = null
      key.classList.remove('is-held')
      if (e.type === 'pointercancel') return rest()
      if (far < 7 || Math.hypot(spot[0] + TIP - LOCK[0], spot[1] - LOCK[1]) < 120 || Math.hypot(spot[0] + 170 - LOCK[0], spot[1] - LOCK[1]) < 60) return travel()
      if (Math.hypot(spot[0] + TIP - BOX[0], spot[1] - BOX[1]) < 130) wrong()
      rest()
      soon()
    }
    key.onpointerup = key.onpointercancel = drop
    const enterKey = (g: SVGGElement, f: () => void) => (g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } })
    enterKey(key, travel)
    enterKey(box, wrong)
    box.onclick = wrong
    lockG.onclick = unlock
    if (S.st === 'in') { go('door'); insert() }
    if (S.st === 'open') { plate.classList.add('is-in', 'is-turned', 'is-open'); key.classList.add('is-gone'); act(T.in, enter); plate.querySelector<SVGGElement>('.bk-way')!.onclick = enter }
  }

  // ------------------------------------------------ the wood
  let w: Wood | null = null
  let air: Layer | null = null
  const off: (() => void)[] = []
  let asked = 0
  const ask = (t: Text, reply: Say) => {
    const me = ++asked
    act(t, () => { act(null); asked++; aside(reply); if (keyed) cv.focus({ preventScroll: true }) }, true)
    tm.also(tm.wait(11000).then(() => { if (me === asked) act(null) }))
  }
  const happens = (e: Ev, pan: number) => {
    help.ok()
    if (e === 'shut') { sfx('porta-madeira', { vol: 0.3, rate: 0.82 }); cap(CAP.bang); aside('shut') }
    if (e === 'wide') aside('wide')
    if (e === 'howl') { howl(0.8, 0.7); cap(CAP.howl, 0.7); sr.textContent = CAP.howl[L]; tm.also(tm.wait(reduced ? 300 : 1500).then(() => S.st === 'wood' && ask(T.heard, 'no1'))) }
    if (e === 'cam') aside('cam')
    if (e === 'call') { call(); cap(CAP.call, -0.6); sr.textContent = CAP.call[L] }
    if (e === 'fog') { aside('fog'); air?.set(0.2, 4) }
    if (e === 'howl2') { howl(1.5, -0.6); cap(CAP.howl2, -0.6); sr.textContent = CAP.howl2[L]; tm.also(tm.wait(reduced ? 300 : 1300).then(() => S.st === 'wood' && ask(T.heard, 'no2'))) }
    if (e === 'roar') { act(null); asked++; roar(); cap(CAP.roar, -0.5); sr.textContent = CAP.roar[L]; tm.also(tm.wait(900).then(() => aside('roar'))) }
    if (e === 'steps') { cap(CAP.steps); sr.textContent = CAP.steps[L]; aside('steps') }
    if (e === 'stop') { cap(CAP.stop); sr.textContent = CAP.stop[L] }
    if (e === 'off') { if (pan) aside('wide'); else { cap(CAP.leaves); if (S.last !== 'off') aside('off') } }
    if (e === 'knock') {
      const n = w!.pos().knocks
      sfx('batida-porta', { vol: 0.3 })
      cap(CAP.knock)
      if (n > 1) hush({ f: 150, to: 90, q: 1, dur: 2.2, vol: 0.05 * n, pan: 0.4, attack: 0.9 })
      if (n < 4) aside((['k1', 'k2', 'k3'] as const)[n - 1])
      else tm.also(axe())
    }
    if (e === 'murmur') { aside('who'); ask(T.nobody, 'who2') }
    if (e === 'who2') { act(null); asked++; if (S.last !== 'who2') aside('who2') }
    if (e === 'fork') { act(null); asked++; aside('fork') }
    if (e === 'quiet') aside('quiet')
    if (e === 'near') sr.textContent = CAP.end[L]
    if (e === 'lost') tm.also(gone())
    if (e === 'stones') tm.also(stones())
    if (e === 'door') tm.also(wall())
  }
  const plant = () => {
    w?.free()
    w = wood(cv, { reduced, split: site(), seed: S.n + 2, from: S.pos, on: happens })
    w.feet(steps)
    cv.style.width = cv.style.height = ''
    w.size()
  }
  const walk = async () => {
    go('wood')
    act(null)
    plant()
    plate.classList.add('is-off')
    cv.tabIndex = 0
    cv.setAttribute('aria-label', T.wood[L])
    if (keyed) cv.focus({ preventScroll: true })
    air = loop('vento', 0.09)
    if (S.pos && S.last) put(S.last)
    else aside('walk')
    await tm.wait(750)
    if (S.st === 'wood') plate.innerHTML = ''
  }
  const leave = (st: St) => {
    asked++
    turn++
    lock = 0
    w?.hold(true)
    w?.stand()
    cv.tabIndex = -1
    act(null)
    go(st)
    air?.stop(2)
    air = null
  }

  // ------------------------------------------------ how it goes
  const finish = (way: Way) => {
    const k = kept()
    setNote('860', { n: S.n + 1, ways: { ...k.ways, [way]: (Number(k.ways[way]) || 0) + 1 } } satisfies Kept)
    if (way === 'out') record('scp-860', (Number(k.ways.out) || 0) + 1)
  }
  const over = (way: Way) => {
    if (S.st !== 'end') { finish(way); S.way = way }
    go('end')
    act(T.again, () => {
      S.n = kept().n
      S.pos = undefined
      S.last = ''
      S.way = ''
      turn++
      sfx('chave', { vol: 0.35 })
      begin()
    })
    doB.focus({ preventScroll: true })
  }
  const wall = async () => {
    leave('wall')
    show(front({ site: site(), wall: true, behind: site() ? 'room' : 'hall' }), 'is-off')
    void plate.offsetWidth
    plate.classList.remove('is-off')
    put(T.wall, true)
    const done = got((ok) => { act(T.out, ok); plate.querySelector<SVGGElement>('.bk-leaf')!.onclick = ok; plate.querySelector<SVGGElement>('.bk-leaf')!.style.cursor = 'pointer' })
    await done
    act(null)
    sfx('trinco', { vol: 0.45 })
    sfx('porta-madeira', { vol: 0.35, at: 0.25 })
    plate.classList.add('is-open')
    go('hall')
    await tm.wait(reduced ? 80 : 900)
    await hall()
  }
  const hall = async () => {
    await say(site() ? 'room' : 'hall')
    if (!site()) {
      aside('tape')
      await got((ok) => act(T.listen, ok))
      act(null)
      turn++
      plate.classList.add('is-low')
      hush({ f: 74, to: 52, q: 2, type: 'lowpass', dur: 2.6, vol: 0.32, attack: 0.9 })
      note({ f: 46, to: 38, type: 'triangle', dur: 2.6, vol: 0.12, attack: 0.9 })
      cap(CAP.low)
      put(T.low, true)
      lock = 0
      await tm.wait(3300)
      plate.classList.remove('is-low')
      await say('weeks')
    }
    over('out')
  }
  const fade = async (html: string) => {
    show(html, 'is-off')
    void plate.offsetWidth
    plate.classList.remove('is-off')
    await tm.wait(reduced ? 60 : 900)
  }
  const gone = async () => {
    leave('left')
    await fade(ground({ down: false, deep: false }))
    await say('gone')
    plate.classList.add('is-pale')
    await tm.wait(reduced ? 1200 : 5000)
    await months()
  }
  const months = async () => {
    go('months')
    show(front({ site: site(), wall: false, behind: 'none', old: true }), 'is-old is-ajar')
    sfx('porta-madeira', { vol: 0.25, rate: 0.8 })
    await say('months')
    aside('what')
    await got((ok) => act(T.silent, ok))
    act(null)
    await say('water')
    over('left')
  }
  const axe = async () => {
    leave('axe')
    await fade(ground({ down: true, deep: true }))
    await say('ground')
    await say('hours')
    over('axe')
  }
  const stones = async () => {
    leave('stones')
    await fade(ground({ down: true, deep: true, red: true }))
    await say('ground')
    await say('stones')
    over('stones')
  }

  // ------------------------------------------------ the hands
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement, k: K, f: (e: HTMLElementEventMap[K]) => void) => { e.addEventListener(k, f); off.push(() => e.removeEventListener(k, f)) }
  let finger: { id: number; t: number; x: number; y: number; far: number } | null = null
  const px = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  on(cv, 'pointerdown', (e) => {
    keyed = false
    if (S.st !== 'wood' || e.button || finger) return
    finger = { id: e.pointerId, t: performance.now(), x: e.clientX, y: e.clientY, far: 0 }
    cv.setPointerCapture(e.pointerId)
    w!.point(px(e))
    help.ok()
  })
  on(cv, 'pointermove', (e) => {
    if (S.st !== 'wood') return
    if (finger) {
      if (finger.id !== e.pointerId) return
      finger.far = Math.max(finger.far, Math.hypot(e.clientX - finger.x, e.clientY - finger.y))
      w!.point(px(e))
    } else if (e.pointerType === 'mouse') { const p = px(e); w!.aim(p.x, p.y) }
  })
  const lift = (e: PointerEvent) => {
    if (!finger || finger.id !== e.pointerId) return
    w?.point(null, e.type === 'pointerup' && performance.now() - finger.t < 260 && finger.far < 10)
    finger = null
  }
  on(cv, 'pointerup', lift)
  on(cv, 'pointercancel', lift)
  on(cv, 'contextmenu', (e) => e.preventDefault())
  const DIR: Record<string, [number, number]> = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, 1], s: [0, -1], a: [-1, 0], d: [1, 0] }
  const down = new Set<string>()
  const press = () => { let a = 0, b = 0; down.forEach((k) => { a += DIR[k][0]; b += DIR[k][1] }); w?.keys(Math.sign(a), Math.sign(b)) }
  const busyElse = () => !!document.querySelector('dialog[open], .mn-p:not([hidden]), .gate:not([hidden])')
  const kd = (e: KeyboardEvent) => {
    keyed = true
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (S.st !== 'wood' || !DIR[k] || e.ctrlKey || e.metaKey || e.altKey || busyElse() || scrollY > innerHeight * 0.5 || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return
    e.preventDefault()
    if (!down.has(k)) { down.add(k); press() }
  }
  const ku = (e: KeyboardEvent) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (down.delete(k)) press() }
  const blur = () => { down.clear(); w?.stand(); finger = null }
  addEventListener('keydown', kd)
  addEventListener('keyup', ku)
  addEventListener('blur', blur)
  document.addEventListener('visibilitychange', blur)
  const ro = new ResizeObserver(() => w?.size())
  ro.observe(cv)

  const help = stuck(() => aside(S.st === 'door' ? 'hint' : 'walk'), { after: 20, times: 6, when: () => S.st === 'door' || (S.st === 'wood' && !finger && !down.size) })

  // ------------------------------------------------ the start, and where a rebuilt page takes up again
  const begin = () => {
    act(null)
    go('door')
    lock = 0
    title.hidden = false
    sayP.hidden = true
    title.querySelector('p')!.textContent = S.n ? `${T.control[L]}: “${SAY.desk[L]}”` : T.h[L]
    doorway()
    if (S.n) tm.also(ctx.entered.then(() => voice('860.desk', { through: 'radio' })).then((v) => { if (tm.dead || S.st !== 'door') v.stop() }))
    if (keyed) plate.querySelector<SVGGElement>('.bk-key')!.focus({ preventScroll: true })
  }
  const resume = () => {
    const { st, way } = S
    if (st === 'door') return begin()
    if (st === 'in' || st === 'open') { root.dataset.st = st; doorway(); if (S.last) put(S.last); return }
    if (st === 'wood') return tm.also(walk())
    if (st === 'wall') return tm.also(wall())
    if (st === 'hall') { show(front({ site: site(), wall: true, behind: site() ? 'room' : 'hall' }), 'is-open'); return tm.also(hall()) }
    if (st === 'left') return tm.also(gone())
    if (st === 'months') return tm.also(months())
    if (st === 'axe') return tm.also(axe())
    if (st === 'stones') return tm.also(stones())
    show(way === 'out' ? front({ site: site(), wall: true, behind: site() ? 'room' : 'hall' }) : way === 'left' ? front({ site: site(), wall: false, behind: 'none', old: true }) : ground({ down: true, deep: true, red: way === 'stones' }), way === 'out' ? 'is-open' : way === 'left' ? 'is-old is-ajar' : '')
    if (S.last) put(S.last)
    over(way || 'out')
  }
  resume()

  ctx.onEnd(() => {
    if (S.st === 'wood' && w) S.pos = w.pos()
    left = { at: performance.now(), s: { ...S } }
    tm.stop()
    turn++
    help.stop()
    air?.stop()
    w?.free()
    ro.disconnect()
    off.forEach((f) => f())
    removeEventListener('keydown', kd)
    removeEventListener('keyup', ku)
    removeEventListener('blur', blur)
    document.removeEventListener('visibilitychange', blur)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '860',
    body: (L) => `<section class="bk" aria-labelledby="bk-h">
      <div class="bk-print">
        <canvas class="bk-cv" role="application" aria-label="${esc(T.wood[L])}" tabindex="-1"></canvas>
        <div class="bk-front"></div>
        <div class="bk-e">${brush(3)}</div><div class="bk-e is-b">${brush(8)}</div>
      </div>
      <div class="bk-low">
        <div><div class="bk-t"><h1 id="bk-h">SCP-860</h1><p></p></div><p class="bk-say" role="status" hidden></p></div>
        <button type="button" class="bk-do" hidden></button>
      </div>
      <p class="bk-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
