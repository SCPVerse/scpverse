// The archive at night (#/night): the place between the chapters. Five folders are out, each with a card that
// carries the same name; reading a chapter to the end lets the visitor put its folder back by hand, and each time the
// room changes and Nilce, on the telephone, has to explain one more thing. The story is in pesquisa/capitulos/fio.md,
// the words in pvarquivo-words.ts, the room in pvarquivo-room.ts, what is remembered in pvarquivo-state.ts.
import './pvarquivo.css'
import { room as page, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { whenEntered } from '../../ui/gate'
import { reducedMotion } from '../../ui/calm'
import { cap } from '../../ui/captions'
import { onMine } from '../../store'
import { hush, note } from '../../audio/sound'
import { hush as quiet, loop, sfx, voice, type Through } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { IDS, room as build, type Extra, type Id, type Room, type View, type World } from './pvarquivo-room'
import { WHERE, begun, how, load, read, readX, save, torn, wipe, type End, type S } from './pvarquivo-state'
import { COVER, HERE, LINES, SAY, SEE, T, THING, type Key } from './pvarquivo-words'

const fast = new URLSearchParams(location.search).has('fast')
/** Things to touch from far, the big ones first so that the small ones lie on top. */
const ROOM = ['door', 'window', 'cab', 'ladder', 'desk', 'coat', 'memo', 'wclock', 'punch', 'cards', 'mirror', 'filter', 'photo', 'med', 'lamp', 'low', 'x1193', 'x701', 'coffee', 'blot', 'bell', 'phone', 'mug']
const NEAR: Partial<Record<View, string[]>> = {
  cab: ['cab', 'low'], low: ['low', 'tape', 'form'], desk: ['desk', 'lamp', 'mug', 'f3008'], photo: ['photo', 'f096'], mirror: ['mirror', 'filter', 'f093'], punch: ['punch', 'cards', 'f5000'], med: ['med', 'f049'],
  roll: ['x1193'], book: ['x701'],
  phone: ['blot', 'bell', 'phone', 'mug'], coffee: ['coffee', 'mug'],
}
const MARK: Record<Id, View> = { '3008': 'desk', '096': 'photo', '093': 'mirror', '5000': 'punch', '049': 'med' }
const LOW = [0.012, 0.04, 0.08, 0.4, 0.43, 0.49]

export const view = () => {
  setHere(...HERE)
  return page('pv-arquivo', T.title, mount)
}

function mount(main: HTMLElement, L: Lang, onEnd: (f: () => void) => void) {
  const calm = reducedMotion()
  let s: S = load()
  main.innerHTML = `<section class="pva-stage" aria-labelledby="pva-h"><h1 id="pva-h" class="sr-only">${esc(T.title[L])}</h1>
    <canvas role="img" aria-label="${esc(T.pic[L])}"></canvas>
    <div class="pva-spots" role="group" aria-label="${esc(T.room[L])}"></div>
    <button type="button" class="pva-back" hidden><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12.500 4L6.500 10L12.500 16" fill="none" stroke="currentColor" stroke-width="2.200"/></svg>${esc(T.back[L])}</button>
    <div class="pva-low"><div class="pva-say" hidden><p class="pva-who"></p><p class="pva-line" role="status"></p><button type="button" class="pva-next" aria-label="${esc(T.next[L])}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M6 3L15 10L6 17Z" fill="currentColor"/></svg></button></div>
    <div class="pva-ans" role="group" aria-label="${esc(T.you[L])}" hidden></div></div>
    <div class="pva-over" hidden></div></section>
    <div class="pva-ours"><p>${esc(T.ours[L])}</p>${s.did.length ? `<button type="button" data-anew>${esc(T.anew[L])}</button>` : ''}</div>`
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.pva-stage')
  const spots = $('.pva-spots')
  const sayEl = $('.pva-say')
  const who = $('.pva-who')
  const line = $('.pva-line')
  const nextB = $<HTMLButtonElement>('.pva-next')
  const ans = $('.pva-ans')
  const over = $('.pva-over')
  const backB = $<HTMLButtonElement>('.pva-back')

  let gone = false
  const timers = new Set<number>()
  const later = (ms: number, f: () => void) => {
    const n = window.setTimeout(() => (timers.delete(n), gone || f()), ms)
    timers.add(n)
    return n
  }
  let era = 0 // “start over” leaves whatever scene was running behind
  const wait = (ms: number) => { const e = era; return new Promise<void>((r) => void later(fast ? 10 : calm ? Math.min(ms, 300) : ms, () => e === era && r())) }
  const settle = () => {
    const bar = parseFloat(getComputedStyle(document.body).paddingBottom) || 0
    const top = document.querySelector<HTMLElement>('.pv-arquivo .topbar')?.offsetHeight ?? 58
    stage.style.height = `${Math.max(440, innerHeight - bar - top)}px`
  }
  settle()

  const place: Room | null = build($('canvas') as unknown as HTMLCanvasElement, L, calm)
  if (!place) stage.classList.add('is-flat')
  if (import.meta.env.DEV) (window as unknown as { __pva: unknown }).__pva = { place, get mode() { return mode }, get s() { return s } } // tools/check/jobs/r29-arquivo*.cjs

  // ---------------------------------------------------------------- what is heard
  const air = loop('vento', 0.06)
  const hum = loop('lampada', 0.05, { pan: -0.4 })
  const tick = loop('relogio', s.placed.includes('5000') ? 0.12 : 0.05, { pan: 0.1 })
  onEnd(() => [air, hum, tick].forEach((l) => l.stop()))

  // ---------------------------------------------------------------- the state of the room comes from the state of the story
  const did = (k: string) => s.did.includes(k)
  const mark = (k: string) => {
    if (!did(k)) s.did.push(k)
    save(s)
  }
  const has = (id: Id) => s.placed.includes(id)
  /** `held`: a folder whose mark has not shown yet. */
  const world = (held?: Id, low = true): Partial<World> => {
    const n = s.placed.length
    const seen = (id: Id) => has(id) && id !== held
    const w: Partial<World> = {
      placed: [...s.placed], gone: [], lamp: seen('3008'), photo: seen('096'), mirror: seen('093'), punch: seen('5000'), med: seen('049'),
      low: LOW[low ? n : Math.max(0, n - 1)], tape: n >= 3, form: n >= 5, him: did('tape'), roll: !readX('1193') ? 'shut' : torn() ? 'torn' : 'whole', book: readX('701') ? 'open' : 'shut', chair: n >= 2 ? 0.35 : 0, off: false,
      clock: s.night === 1 ? [10, 110, 220, 395][Math.min(n, 3)] : [15, 15, 15, 15, 230, 390][n],
      dawn: s.night === 1 ? (n >= 3 ? (did('c3') ? 0.9 : 0.55) : 0) : n >= 5 ? 0.35 : 0,
      mug: s.night === 1 ? (did('c3') ? 3 : did('k2') ? 2 : did('k1') ? 1 : 0) : n >= 4 ? 2 : 1,
      ink: s.night === 1 ? 1 : [0.6, 0.6, 0.6, 0.6, 0.32, 0][n],
    }
    if (s.end) Object.assign(w, { clock: 421, dawn: 0.9 }, s.end === 'name' ? { chair: -0.5, mug: 2, low: 0.05 } : s.end === 'guide' ? { mug: 1, low: 0.05 } : { lamp: false, him: false, mug: 0, chair: 0, low: 0.05 })
    return w
  }

  // ---------------------------------------------------------------- words, one at a time
  type Mode = 'free' | 'talk' | 'hold' | 'sheet' | 'over'
  let mode: Mode = 'talk'
  let kb = false
  let skip: (() => void) | null = null
  let shownAt = 0
  let turn = 0
  let idle = 0
  const setMode = (m: Mode) => {
    mode = m
    stage.dataset.mode = m
    // the room is the page: whoever had scrolled to the credits is brought back when something happens in it
    if (m !== 'free' && window.scrollY > 0) window.scrollTo(0, 0)
    backB.hidden = !(m === 'free' && place && place.view !== 'room')
    draw()
  }
  const show = (text: string, by: string) => {
    clearTimeout(idle)
    sayEl.hidden = false
    sayEl.classList.toggle('is-voice', !!by)
    who.textContent = by
    who.hidden = !by
    line.textContent = text
    shownAt = performance.now()
  }
  const clear = () => {
    clearTimeout(idle)
    sayEl.hidden = true
    nextB.hidden = true
    ans.hidden = true
    ans.replaceChildren()
  }
  /** Stays until it has been read: by the clock, by the voice, or by a touch. In calm mode only by a touch. */
  const until = (ms: number, spoken?: Promise<{ on: boolean; done: Promise<void> }>, hold = false) => new Promise<void>((r) => {
    const mine = ++turn
    const go = () => {
      if (mine !== turn || gone) return
      turn++
      skip = null
      nextB.hidden = true
      r()
    }
    if (hold) return void later(fast ? 5 : 260, go)
    skip = go
    nextB.hidden = false
    if (kb) nextB.focus({ preventScroll: true })
    let t = calm && !fast ? 0 : later(fast ? 5 : ms, go)
    void spoken?.then((l) => {
      if (!l.on || mine !== turn || gone) return
      clearTimeout(t)
      void l.done.then(() => !calm && (t = later(380, go)))
    })
  })
  const time = (t: string) => 1300 + t.length * 56
  /** `last`: the answer comes right under the line, so nobody has to press on. */
  const say = (k: Key, through: Through = 'phone', last = false) => {
    if (mode !== 'talk') setMode('talk')
    const t = LINES[k][0][L]
    show(t, (through === 'tape' ? T.nilceT : through === 'phone' ? T.nilce : T.nilceR)[L])
    return until(time(t), voice(`arquivo.${k}`, { through }), last)
  }
  const see = (k: keyof typeof SEE) => {
    if (mode !== 'talk') setMode('talk')
    show(SEE[k][L], '')
    return until(time(SEE[k][L]))
  }
  const ask = <K extends keyof typeof SAY>(...keys: K[]) => new Promise<K>((r) => {
    ans.hidden = false
    ans.replaceChildren(...keys.map((k) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.dataset.say = k
      b.textContent = SAY[k][L]
      b.addEventListener('click', (e) => {
        e.stopPropagation()
        quiet()
        hush({ f: 520, to: 340, type: 'lowpass', dur: 0.12, vol: 0.1 })
        ans.hidden = true
        ans.replaceChildren()
        r(k)
      })
      return b
    }))
    if (kb) ans.querySelector('button')!.focus({ preventScroll: true })
  })
  /** A remark while the room stays in your hands. */
  const remark = (t: string) => {
    show(t, '')
    nextB.hidden = true
    idle = later(calm ? 9000 : 1800 + t.length * 62, () => mode === 'free' && !did0() && (sayEl.hidden = true))
  }
  const did0 = () => ringing
  const tip = (k: Key) => {
    show(LINES[k][0][L], T.nilce[L])
    void voice(`arquivo.${k}`, { through: 'phone' })
    idle = later(time(LINES[k][0][L]) + 2500, () => mode !== 'talk' && (sayEl.hidden = true))
  }

  // ---------------------------------------------------------------- the things that can be touched
  let ringing = false
  const ready = (id: Id) => !has(id) && read(id)
  const open = () => (s.night === 1 ? s.placed.length < 3 : s.placed.length < 5) && did('c0') && (s.night === 1 || did('n2'))
  /** What the room is waiting for: only these are lit. */
  const now = (): string[] => {
    if (ringing) return ['phone']
    if (!did('c0')) return ['cab']
    if (s.end) return []
    if (s.placed.length >= 5) return [place?.view === 'room' ? 'low' : 'form']
    if (s.night === 1 && s.placed.length >= 3) return did('tape') ? ['door'] : [place?.view === 'room' ? 'low' : 'tape']
    const r = IDS.filter(ready)
    return (r.length ? r : IDS.filter((id) => !has(id))).map((id) => `f${id}`)
  }
  const nameOf = (id: string) => (id === 'door' && now().includes('door') ? THING.home : THING[id])[L]
  const list = (): string[] => {
    if (!place) return [...ROOM, 'tape', 'form', ...IDS.map((i) => `f${i}`)]
    const v = place.view
    return v === 'room' ? [...ROOM, ...IDS.map((i) => `f${i}`)] : (NEAR[v] ?? [])
  }
  const there = (id: string) => {
    if (id[0] === 'f' && IDS.includes(id.slice(1) as Id)) return !has(id.slice(1) as Id)
    if (id[0] === 'x') return did('c0')
    if (id === 'lamp') return has('3008') && s.end !== 'slip'
    if (id === 'mug') return !!world().mug && world().mug !== 1
    if (id === 'tape') return s.placed.length >= 3
    if (id === 'form') return s.placed.length >= 5
    return true
  }
  const btn = new Map<string, HTMLButtonElement>()
  function draw() {
    const on = mode === 'free'
    spots.hidden = !on
    if (!on) return
    const ids = list().filter(there)
    for (const [id, b] of btn) if (!ids.includes(id)) (b.remove(), btn.delete(id))
    const lit = now()
    // one folder waiting has its name on; when there are more, the numbers on the covers are enough
    const one = open() && IDS.filter(ready).length === 1
    ids.forEach((id) => {
      let b = btn.get(id)
      if (!b) {
        b = document.createElement('button')
        b.type = 'button'
        b.dataset.id = id
        b.innerHTML = '<i aria-hidden="true"></i><span></span>'
        b.addEventListener('click', (e) => (e.stopPropagation(), dragged ? undefined : touch(id)))
        btn.set(id, b)
      }
      spots.append(b)
      b.lastElementChild!.textContent = nameOf(id)
      b.classList.toggle('is-now', lit.includes(id))
      b.classList.toggle('is-ready', one && IDS.includes(id.slice(1) as Id) && ready(id.slice(1) as Id))
    })
    set()
  }
  const set = () => {
    if (!place || mode !== 'free') return
    for (const [id, b] of btn) {
      const r = place.at(id)
      b.hidden = !r || !r.on
      if (!r || !r.on) continue
      const w = Math.max(44, r.w + 8)
      const h = Math.max(44, r.h + 8)
      b.style.cssText = `width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;transform:translate(${(r.x - w / 2).toFixed(1)}px,${(r.y - h / 2).toFixed(1)}px)`
      // a name is always read whole
      const t = b.lastElementChild as HTMLElement
      const half = t.offsetWidth / 2 + 6
      t.style.setProperty('--dx', `${Math.max(half - r.x, Math.min(0, stage.clientWidth - half - r.x)).toFixed(0)}px`)
      b.classList.toggle('is-up', r.y + h / 2 > stage.clientHeight - 60)
    }
  }
  let raf = 0
  const follow = () => {
    raf = requestAnimationFrame(follow)
    set()
  }
  raf = requestAnimationFrame(follow)
  onEnd(() => cancelAnimationFrame(raf))

  const go = async (v: View) => {
    if (!place) return
    spots.classList.add('is-moving')
    const e = era
    await place.go(v)
    if (gone || e !== era) return new Promise<void>(() => {})
    spots.classList.remove('is-moving')
  }
  const free = async (v?: View, stay = false) => {
    if (v && place) (setMode('talk'), await go(v))
    clear()
    setMode('free')
    if (ringing) show(SEE.ring[L], '')
    // on a narrow screen the room goes by itself to what it is waiting for, unless that is already in sight
    if (place?.view === 'room' && !stay) {
      const lit = now()
      if (lit.length && !lit.some((id) => place.at(id)?.on)) place.seek(lit[0])
    }
    if (kb) (spots.querySelector<HTMLElement>('.is-now:not([hidden])') ?? spots.querySelector<HTMLElement>('button:not([hidden])'))?.focus({ preventScroll: true })
  }

  // ---------------------------------------------------------------- touching
  const hour = () => {
    const m = world().clock ?? 0
    return `${String((23 + Math.floor(m / 60)) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  }
  const VIEW: Record<string, View> = { cab: 'cab', cards: 'punch', punch: 'punch', photo: 'photo', mirror: 'mirror', med: 'med', desk: 'desk', memo: 'memo', window: 'window', coat: 'coat', coffee: 'coffee', low: 'low', f3008: 'desk', f096: 'photo', f093: 'mirror', f5000: 'punch', f049: 'med' }
  const NOISE: Record<string, () => void> = {
    bell: () => sfx('sino-mao', { vol: 0.4 }), coat: () => sfx('tecido'), ladder: () => sfx('passo-madeira'), door: () => sfx('trinco', { vol: 0.4 }), filter: () => sfx('copo', { vol: 0.3, rate: 0.8 }), coffee: () => sfx('copo', { vol: 0.3 }), mug: () => sfx('copo', { vol: 0.3 }), low: () => sfx('gaveta', { vol: 0.25 }), lamp: () => sfx('botao'), blot: () => sfx('papel', { vol: 0.4 }), memo: () => sfx('papel', { vol: 0.25 }), med: () => sfx('trinco', { vol: 0.2 }), desk: () => sfx('cadeira', { vol: 0.2 }),
  }
  const about = (id: string): string => {
    const k: Partial<Record<string, keyof typeof SEE>> = {
      bell: did('tape') && s.end !== 'slip' ? 'bell2' : 'bell', coat: has('096') ? 'coat2' : 'coat', window: 'window', door: 'door', memo: 'memo', filter: 'filter', ladder: 'ladder',
      coffee: world().mug === 1 ? 'coffee1' : (world().mug ?? 0) > 1 ? 'coffee2' : 'coffee', photo: has('096') ? 'photo2' : 'photo', mirror: !has('093') ? 'mirror' : world().him ? 'him' : 'mirror2', med: has('049') ? 'med2' : 'med', desk: has('3008') ? 'desk2' : 'desk',
      punch: has('5000') ? 'punch2' : 'punch', cards: has('5000') ? 'punch2' : 'punch', low: 'low', mug: world().mug === 3 ? 'nap' : 'mugd', cab: 'cardAll', blot: 'blot',
    }
    return id === 'wclock' ? SEE.wclock[L].replace('{h}', hour()) : SEE[k[id] ?? 'bell'][L]
  }
  const touch = (id: string): void => {
    if (mode !== 'free') return
    help.ok()
    if (id === 'phone') return void (ringing ? answer() : (sfx('telefone-tira', { vol: 0.3 }), tip(did('c0') ? 'h.phone' : 'c0.3')))
    if (ringing) return remark(SEE.ring[L])
    if (!did('c0')) return void (id === 'cab' || id === 'low' ? firstCard() : aside(id))
    if (id[0] === 'f' && IDS.includes(id.slice(1) as Id)) return void folder(id.slice(1) as Id)
    if (id[0] === 'x') return void extra(id.slice(1) as Extra)
    if (id === 'door' && now().includes('door')) return void bed()
    if (id === 'tape' || (id === 'low' && s.night === 1 && s.placed.length === 3 && !did('tape'))) return void tape()
    if (id === 'form' || (id === 'low' && s.placed.length >= 5)) return void form()
    if (id === 'blot' && has('093')) return void blotter(false)
    aside(id)
  }
  const aside = async (id: string) => {
    NOISE[id]?.()
    place?.poke(id)
    if (id === 'bell' && did('tape') && s.end !== 'slip') later(700, () => sfx('cadeira', { vol: 0.35, pan: 0.6 }))
    const v = VIEW[id]
    if (v && place && place.view !== v) {
      setMode('talk')
      clear()
      await go(v)
      setMode('free')
    }
    remark(about(id))
  }
  const back = async () => {
    if (mode !== 'free' || !place || place.view === 'room') return
    hush({ f: 420, to: 240, type: 'lowpass', dur: 0.2, vol: 0.08 })
    await free('room', true)
  }
  backB.addEventListener('click', (e) => (e.stopPropagation(), void back()))

  // ---------------------------------------------------------------- the telephone
  let bellT = 0
  const ring = () => {
    ringing = true
    place?.ring(true)
    place?.seek('phone')
    const r = () => {
      sfx('telefone', { vol: 0.5, pan: -0.4 })
      cap({ en: 'a telephone rings', 'pt-BR': 'um telefone toca' }, -0.4)
    }
    void whenEntered().then(() => {
      if (gone || !ringing) return
      r()
      bellT = window.setInterval(r, 4200)
    })
  }
  onEnd(() => clearInterval(bellT))
  const answer = async () => {
    ringing = false
    clearInterval(bellT)
    place?.ring(false)
    place?.lift(true)
    sfx('telefone-tira')
    setMode('talk')
    clear()
    await go('phone')
    if (s.night === 2) {
      await say('n2.1')
      await say('n2.2')
      place?.set({ ink: 0.6 })
      await go('cab')
      await see('fade')
      mark('n2')
      return free('room')
    }
    await say('c0.1')
    await say('c0.2')
    await say('c0.3')
    await free('room')
    place?.seek('cab')
  }
  const firstCard = async () => {
    setMode('talk')
    clear()
    await go('cab')
    await see('card')
    show(SEE.card[L], '')
    await ask('card1', 'card2')
    cut()
    await say('c0.4', 'phone', true)
    await ask('again1', 'again2')
    cut()
    await say('c0.5')
    await say('c0.6')
    await go('room')
    await say('c0.7')
    await say('c0.8')
    mark('c0')
    if (firstBack()) return
    await free()
  }
  /** The line does not carry that one word: a small click, nothing more. */
  const cut = () => {
    hush({ f: 1500, q: 3, dur: 0.05, vol: 0.12 })
    hush({ f: 900, q: 2, dur: 0.04, vol: 0.1, at: 0.42 })
    cap({ en: 'the line clicks, twice', 'pt-BR': 'a linha estala, duas vezes' })
  }

  // ---------------------------------------------------------------- a folder in the hands
  const panel = (html: string, label: string, cls: string) => {
    clear()
    setMode('over')
    over.hidden = false
    over.innerHTML = `<div class="pva-card ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}">${html}</div>`
    focusEnd(over.firstElementChild as HTMLElement)
    return over.firstElementChild as HTMLElement
  }
  const shut = () => {
    over.hidden = true
    over.replaceChildren()
  }
  const folder = async (id: Id) => {
    const v = MARK[id]
    sfx('papel-grande', { vol: 0.4 })
    if (place && place.view !== v) {
      setMode('talk')
      clear()
      await go(v)
    }
    const c = COVER[id]
    const isRead = read(id)
    const half = !isRead && begun(id)
    const el = panel(
      `<header><b>${id}</b><h2>${esc(c.name[L])}</h2></header><p class="pva-lead">${esc(c.lead[L])}</p><p class="pva-pencil">${esc(c.pencil[L])}</p>
      ${isRead ? `<p class="pva-st">${esc(T.done[L])}</p>` : half || s.out === id ? `<p class="pva-st">${esc(c.half[L])}</p>` : ''}
      <div class="pva-bs">${isRead ? (open() ? `<button type="button" data-a="file">${esc(T.file[L])}</button>` : `<p class="pva-st">${esc(SEE.enough[L])}</p>`) : ''}<a href="${WHERE[id]}" data-a="read" class="${isRead ? 'is-plain' : ''}">${esc((isRead ? T.again : half ? T.goon : T.read)[L])}</a><button type="button" data-a="leave" class="is-plain">${esc(T.leave[L])}</button></div>
      <small>${esc(T.based[L].replace('{n}', id).replace('{a}', c.by))}</small>`,
      `SCP-${id}, ${c.name[L]}`, `is-folder f-${id}`)
    el.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
      if (a === 'read') {
        s.out = id
        save(s)
      } else if (a === 'file') (shut(), void carry(id))
      else if (a === 'leave') (shut(), sfx('papel', { vol: 0.3 }), void free('room'))
    })
  }
  /** The two that are not missing from any drawer: an object in the room, opened and left there. */
  const XV: Record<Extra, View> = { '1193': 'roll', '701': 'book' }
  const extra = async (id: Extra) => {
    sfx(id === '701' ? 'livro' : 'papel-grande', { vol: 0.4 })
    if (place && place.view !== XV[id]) {
      setMode('talk')
      clear()
      await go(XV[id])
    }
    const c = COVER[id]
    const isRead = readX(id)
    const el = panel(
      `<header><b>${id}</b><h2>${esc(c.name[L])}</h2></header><p class="pva-lead">${esc(c.lead[L])}</p><p class="pva-pencil">${esc(c.pencil[L])}</p>
      ${isRead ? `<p class="pva-st">${esc(SEE[`x${id}`][L])}</p>` : s.out === id ? `<p class="pva-st">${esc(c.half[L])}</p>` : ''}
      <div class="pva-bs"><a href="${WHERE[id]}" data-a="read" class="${isRead ? 'is-plain' : ''}">${esc((isRead ? T.again : T.read)[L])}</a><button type="button" data-a="leave" class="is-plain">${esc(T.leave[L])}</button></div>
      <small>${esc(T.based[L].replace('{n}', id).replace('{a}', c.by))}</small>`,
      `SCP-${id}, ${c.name[L]}`, `is-folder f-${id}`)
    el.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
      if (a === 'read') {
        s.out = id
        save(s)
      } else if (a === 'leave') (shut(), void free('room'))
    })
  }
  /** Back from one of them, once: what it left, and what Nilce makes of it. */
  const extraBack = async (id: Extra) => {
    mark(`x.${id}`)
    setMode('talk')
    clear()
    await go(XV[id])
    await see(`x${id}`)
    if (!s.end) await say(`x${id}.1`)
    await free('room')
  }
  /** Back from a chapter with the folder read: it is already in the hand. */
  const firstBack = (): boolean => {
    const id = s.out
    s.out = ''
    save(s)
    if (id === '1193' || id === '701') return readX(id) && !did(`x.${id}`) ? (void extraBack(id), true) : false
    if (!id || has(id)) return false
    if (read(id) && open()) return (void carry(id), true)
    return false
  }
  let held: Id | null = null
  const carry = async (id: Id) => {
    held = id
    setMode('talk')
    clear()
    await go('cab')
    place?.hold(id)
    sfx('gaveta', { vol: 0.45 })
    await wait(650)
    setMode('hold')
    show(`${THING[`f${id}`][L]}. ${T.done[L]}`, '')
    nextB.hidden = true
    ans.hidden = false
    ans.innerHTML = `<button type="button" data-file>${esc(T.slot[L])}</button>`
    ans.firstElementChild!.addEventListener('click', (e) => (e.stopPropagation(), void filed()))
    if (kb) (ans.firstElementChild as HTMLElement).focus({ preventScroll: true })
  }
  const filed = async () => {
    if (mode !== 'hold' || !held) return
    const id = held
    held = null
    setMode('talk')
    clear()
    sfx('papel-grande')
    await place?.drop(true)
    if (gone) return
    s.placed.push(id)
    save(s)
    place?.set(world(id, false))
    later(calm ? 0 : 750, () => (sfx('gaveta'), sfx('trinco', { vol: 0.5, at: 0.3 }), note({ f: 130, to: 92, type: 'triangle', dur: 0.2, vol: 0.12, at: 0.05 })))
    await wait(1500)
    await scene(id)
  }

  // ---------------------------------------------------------------- what each folder leaves behind
  const SOUND: Record<Id, () => void> = {
    '3008': () => (sfx('metal', { vol: 0.25, pan: 0.5 }), sfx('botao', { at: 0.9, pan: 0.5 })), '096': () => sfx('porta-madeira', { vol: 0.18, pan: 0.2, rate: 1.4 }), '093': () => sfx('tecido', { pan: 0.4 }),
    '5000': () => (tick.set(0.12), sfx('engrenagem', { vol: 0.3, pan: -0.3 }), sfx('carimbo', { at: 0.8, pan: -0.3 })), '049': () => sfx('trinco', { pan: 0.6 }),
  }
  const scene = async (id: Id) => {
    const n = s.placed.indexOf(id) + 1
    setMode('talk')
    clear()
    await go(MARK[id])
    place?.set(world(undefined, false))
    SOUND[id]()
    await wait(id === '096' ? 1700 : 1300)
    await see(`m${id}` as keyof typeof SEE)
    await TALK[id]()
    // the drawer with no label
    await go(n >= 3 ? 'low' : 'cab')
    place?.set(world())
    sfx('gaveta', { vol: 0.5, rate: 0.8 })
    await wait(900)
    if (n === 1) {
      await say('k1.1')
      await see('low1')
      await ask('low')
      await say('k1.2')
      await say('k1.3')
      mark('k1')
      place?.set(world())
      hush({ f: 700, to: 420, type: 'lowpass', dur: 1.2, vol: 0.12, attack: 0.4 })
      sfx('despeja', { vol: 0.12, pan: -0.5 })
      await go('coffee')
      await see('mug1')
    } else if (n === 2) {
      await go('phone')
      await say('k2.1')
      await say('k2.2', 'phone', true)
      await ask('name')
      cut()
      show(SEE.hush[L], '')
      nextB.hidden = true
      await wait(3000)
      await say('k2.3')
      await say('k2.4')
      mark('k2')
      place?.set(world())
      await go('desk')
      await see('mug2')
    } else if (n === 3) {
      await see('low3')
      await say('k3.1', 'phone', true)
      await ask('wait')
      sfx('telefone-poe', { vol: 0.3 })
    } else if (n === 4) {
      await see('low4')
      await go('phone')
      await say('k4.1')
      await say('k4.2', 'phone', true)
      await say((await ask('see', 'know')) === 'see' ? 'k4.3a' : 'k4.3b')
    } else {
      await see('low5')
      await go('window')
      void place?.walk(true)
      ;[0, 1.4, 2.8, 4.2].forEach((t) => sfx('passo-neve', { vol: 0.3, at: t, pan: -0.5 + t * 0.12 }))
      await say('k5.1')
      await wait(1600)
      await see('foot')
      await go('low')
      await see('form')
    }
    mark(`p.${id}`)
    await free(n === 3 || n === 5 ? 'low' : 'room')
  }
  const TALK: Record<Id, () => Promise<unknown>> = {
    '3008': async () => {
      await say(how('3008') === 'town' ? 'm3008.town' : 'm3008.out', 'phone', true)
      await ask('desk1', 'desk2')
      await say('m3008.1')
      await say('m3008.2')
    },
    '096': async () => {
      await say(how('096').startsWith('you') ? 'm096.you' : 'm096.her')
      await say('m096.1', 'phone', true)
      await ask('arm1', 'arm2')
      await say('m096.2', 'phone', true)
      await ask('yellow')
      await say('m096.3')
    },
    '093': async () => {
      await say('m093.1')
      await blotter(true)
      await ask('mug1', 'mug2')
      await say('m093.2')
      await say('m093.3')
      place?.sheet(false)
    },
    '5000': async () => {
      if (how('5000') === 'why') await say('m5000.why')
      show(SEE.m5000[L], '')
      await ask('card3', 'card4')
      await say('m5000.1')
      await say('m5000.2')
    },
    '049': async () => {
      const e = how('049')
      if (e && `m049.${e}` in LINES) await say(`m049.${e}` as Key)
      show(SEE.m049[L], '')
      await ask('sign1', 'sign2')
      await say('m049.1', 'phone', true)
      await ask('tail')
      await say('m049.2')
      await say('m049.3')
    },
  }

  // ---------------------------------------------------------------- the pink sheet and the mirror
  let shownRight: (() => void) | null = null
  const blotter = async (story: boolean) => {
    setMode('talk')
    clear()
    await go('glass')
    place?.sheet(true)
    sfx('papel', { vol: 0.4 })
    setMode('sheet')
    show(SEE.blotUp[L], '')
    nextB.hidden = true
    ans.hidden = false
    ans.innerHTML = `<button type="button">${esc(T.show[L])}</button>`
    await new Promise<void>((r) => {
      shownRight = () => {
        shownRight = null
        place?.offer()
        r()
      }
      ans.firstElementChild!.addEventListener('click', (e) => {
        e.stopPropagation()
        shownRight?.()
      })
      if (kb) (ans.firstElementChild as HTMLElement).focus({ preventScroll: true })
    })
    setMode('talk')
    clear()
    note({ f: 660, dur: 1.4, vol: 0.03, attack: 0.02 })
    if (story) return void (show(SEE.blotRead[L], ''), await wait(1500))
    await see('blotRead')
    place?.sheet(false)
    await free('room')
  }

  // ---------------------------------------------------------------- the tape
  const tape = async () => {
    const first = !did('tape')
    setMode('talk')
    clear()
    await go('low')
    await see('tape')
    sfx('fita-entra')
    await wait(900)
    const hiss = loop('chuva', 0.02, { rate: 1.6 })
    // while she speaks, the room shows what she is speaking of
    const shots: [Key, View][] = [['t1', 'desk'], ['t2', 'low'], ['t3', 'phone'], ['t4', 'med'], ['t5', 'cab'], ['t6', 'room'], ['t7', 'low']]
    for (const [k, v] of shots) {
      void place?.go(v)
      await say(k, 'tape')
    }
    hiss.stop(0.4)
    sfx('fita-sai')
    if (!first) return free('low')
    mark('tape')
    place?.set(world())
    await wait(900)
    await go('phone')
    await say('c3.1', 'phone', true)
    await say((await ask('tom', 'pad')) === 'tom' ? 'c3.2a' : 'c3.2b')
    await say('c3.3')
    mark('c3')
    place?.set(world())
    sfx('copo', { vol: 0.3, pan: -0.3 })
    await wait(500)
    await see('nap')
    place?.lift(false)
    sfx('telefone-poe')
    await free('room')
    leaving()
  }
  /** The first night is over: the door is lit, and a button says it for whoever does not see the door. */
  const leaving = () => {
    place?.seek('door')
    ans.hidden = false
    ans.innerHTML = `<button type="button">${esc(THING.home[L])}</button>`
    ans.firstElementChild!.addEventListener('click', (e) => (e.stopPropagation(), void bed()))
  }
  const bed = async () => {
    if (mode !== 'free') return
    setMode('talk')
    clear()
    await go('room')
    sfx('botao')
    place?.set({ off: true })
    await wait(1200)
    if (!has('3008')) sfx('cadeira', { vol: 0.5, pan: 0.6 })
    await see(has('3008') ? 'bed' : 'bedDark')
    sfx('porta-madeira', { vol: 0.5, pan: -0.5 })
    mark('n1')
    dawn()
  }
  const dawn = () => {
    place?.set({ ...world(), off: true }, true)
    const el = panel(`<p class="pva-big">${esc(T.dawn[L])}</p><div class="pva-bs"><button type="button" data-a="n">${esc(T.tomorrow[L])}</button><a class="is-plain" href="#/rooms">${esc(T.quit[L])}</a></div>`, T.dawn[L], 'is-dawn')
    el.querySelector('button')!.addEventListener('click', () => {
      s.night = 2
      save(s)
      shut()
      place?.set(world(), true)
      ring()
      void free('room')
    })
  }

  // ---------------------------------------------------------------- the form, and the three ways to close
  const plain = (t: string) => t.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase()
  let misses = 0
  const form = async () => {
    if (place && place.view !== 'low') {
      setMode('talk')
      clear()
      await go('low')
    }
    sfx('papel')
    const el = panel(
      `<header><b>RAISA</b><h2>${esc(T.fTitle[L])}</h2></header><form><label for="pva-n">${esc(T.fAsk[L])}</label><div class="pva-ink"><input id="pva-n" name="n" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="${esc(T.fName[L])}"><button type="submit">${esc(T.fSign[L])}</button></div><p class="pva-st" role="status"></p></form>
      <p class="pva-pencil is-blue">${esc(T.fPill[L])}</p>
      <div class="pva-bs"><button type="button" data-a="guide" class="is-plain">${esc(T.fGuide[L])}</button><button type="button" data-a="slip" class="is-plain">${esc(T.fSlip[L])}</button><button type="button" data-a="leave" class="is-plain">${esc(T.leave[L])}</button></div>`,
      T.fTitle[L], 'is-form')
    el.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault()
      const i = el.querySelector('input')!
      if (/^(aya|aia|ayah|ay)$/.test(plain(i.value))) return (sfx('caneta'), shut(), void close('name'))
      misses++
      hush({ f: 1800, q: 2, dur: 0.12, vol: 0.08 })
      const st = el.querySelector('.pva-st')!
      st.innerHTML = esc(`${SEE.wrong[L]}${misses > 1 ? ` ${SEE.where[L]}` : ''}`) + (misses > 1 ? ` <button type="button" data-a="tape">${esc(T.fTape[L])}</button>` : '')
      if (i.value) (i.classList.add('is-gone'), later(calm ? 0 : 700, () => ((i.value = ''), i.classList.remove('is-gone'), i.focus())))
    })
    el.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
      if (!a) return
      shut()
      if (a === 'tape') void tape()
      else if (a === 'leave') void free('room')
      else void close(a as End)
    })
  }
  const close = async (e: End) => {
    s.end = e
    s.ends = [...new Set([...s.ends, e])]
    save(s)
    setMode('talk')
    clear()
    sfx('batida-porta', { vol: 0.45, pan: -0.5 })
    await go('door')
    await wait(700)
    sfx('porta-madeira', { pan: -0.4 })
    place?.lift(false)
    const w = world()
    if (e !== 'name') place?.set({ dawn: w.dawn, clock: w.clock })
    else place?.set({ dawn: w.dawn, clock: w.clock })
    await say('e.1', 'dry')
    if (e === 'name') {
      await go('low')
      await say('e.n2', 'dry')
      await see('e.n')
      await go('desk')
      await wait(700)
      await say('e.n3', 'dry')
      place?.set(w)
      sfx('cadeira', { vol: 0.5, pan: 0.5 })
      await see('e.nc')
      await go('mirror')
      await say('e.n4', 'dry')
      await go('room')
      await say('e.n5', 'dry')
    } else if (e === 'guide') {
      await go('low')
      await say('e.g2', 'dry')
      await say('e.g3', 'dry')
      await say('e.g4', 'dry')
      place?.set(w)
      sfx('copo', { vol: 0.3 })
      await go('coffee')
      await say('e.g5', 'dry')
      await see('e.g')
      await go('room')
    } else {
      place?.set({ ...w, low: 0.012 })
      sfx('gaveta')
      sfx('botao', { at: 1, pan: 0.5 })
      await go('cab')
      await see('e.s')
      await say('e.s2', 'dry')
      await go('coffee')
      await say('e.s3', 'dry')
      await say('e.s4', 'dry')
      await go('cab')
      place?.set({ ...w, off: true })
      sfx('gaveta', { vol: 0.35, rate: 0.8, at: 0.8 })
      await wait(1300)
      await see('e.sc')
      place?.set(w)
      await go('room')
    }
    last(e)
  }
  const last = (e: End) => {
    const el = panel(
      `<header><b>RAISA</b><h2>${esc(T.fTitle[L])}</h2></header><p class="pva-big ${e === 'name' ? 'is-ink' : ''}">${esc((e === 'name' ? T.eName : e === 'guide' ? T.eGuide : T.eSlip)[L])}</p>
      <div class="pva-bs"><button type="button" data-a="stay">${esc(T.stay[L])}</button><button type="button" data-a="again" class="is-plain">${esc(T.reopen[L])}</button><button type="button" data-a="anew" class="is-plain">${esc(T.anew[L])}</button><a class="is-plain" href="#/rooms">${esc(T.quit[L])}</a></div>`,
      T.fTitle[L], `is-form is-last is-${e}`)
    sfx('carimbo')
    el.addEventListener('click', (ev) => {
      const a = (ev.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
      if (a === 'stay') (shut(), void free('room'))
      if (a === 'anew') anew()
      if (a === 'again') {
        s.end = ''
        save(s)
        shut()
        place?.set(world(), true)
        void form()
      }
    })
  }
  const anew = () => {
    wipe()
    s = load()
    shut()
    main.querySelector('[data-anew]')?.remove()
    place?.lift(false)
    place?.set(world(), true)
    btn.forEach((b) => b.remove())
    btn.clear()
    begin()
  }
  main.querySelector('[data-anew]')?.addEventListener('click', () => {
    turn++
    era++
    window.scrollTo(0, 0)
    anew()
  })

  // ---------------------------------------------------------------- hands: press, drag, slide the room
  let drag: { id: number; x: number; y: number; ox: number; oy: number; kind: 'hold' | 'pan'; lx: number } | null = null
  let dragged = false
  const xy = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  stage.addEventListener('pointerdown', (e) => {
    kb = false
    if (e.button || drag) return
    dragged = false
    const p = xy(e)
    if (mode === 'hold' || mode === 'sheet') {
      if ((e.target as HTMLElement).closest('button')) return
      const h = place?.at('held')
      // the paper is taken by the point that was touched; a touch beside it counts too
      if (!h || Math.abs(p.x - h.x) > h.w / 2 + 40 || Math.abs(p.y - h.y) > h.h / 2 + 40) return
      e.preventDefault()
      drag = { id: e.pointerId, x: p.x, y: p.y, ox: p.x - h.x, oy: p.y - h.y, kind: 'hold', lx: p.x }
      stage.setPointerCapture(e.pointerId)
      stage.classList.add('is-drag')
    } else if (mode === 'free' && place?.view === 'room') drag = { id: e.pointerId, x: p.x, y: p.y, ox: 0, oy: 0, kind: 'pan', lx: p.x }
  })
  let near = false
  stage.addEventListener('pointermove', (e) => {
    const p = xy(e)
    if (!drag || drag.id !== e.pointerId) {
      if (e.pointerType === 'mouse' && !drag) place?.peek((p.x / stage.clientWidth) * 2 - 1, (p.y / stage.clientHeight) * 2 - 1)
      return
    }
    if (drag.kind === 'pan') {
      if (!dragged && Math.abs(p.x - drag.x) < 8) return
      if (place?.pan(p.x - drag.lx)) dragged = true
      drag.lx = p.x
      return
    }
    near = !!place?.carry(p.x - drag.ox, p.y - drag.oy)
    stage.classList.toggle('is-near', near)
    if (near && mode === 'sheet') {
      drag = null
      stage.classList.remove('is-drag', 'is-near')
      shownRight?.()
    }
  })
  const up = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const k = drag.kind
    drag = null
    stage.classList.remove('is-drag', 'is-near')
    if (k === 'pan') return void later(0, () => (dragged = false))
    if (mode === 'hold') {
      if (near && e.type === 'pointerup') return void filed()
      help.miss()
      void place?.drop(false)
    }
    near = false
  }
  stage.addEventListener('pointerup', up)
  stage.addEventListener('pointercancel', up)
  stage.addEventListener('click', (e) => {
    if (dragged || (e.target as HTMLElement).closest('.pva-over, .pva-ans')) return
    if (skip && performance.now() - shownAt > 260) return (quiet(), skip())
    if (mode === 'free' && !(e.target as HTMLElement).closest('button')) void back()
  })
  const onKey = (e: KeyboardEvent) => {
    kb = true
    if (e.key !== 'Escape' || (e.target as HTMLElement).closest?.('.mn, .topbar')) return
    if (mode === 'free') void back()
    else if (mode === 'over') over.querySelector<HTMLElement>('[data-a="leave"], [data-a="stay"]')?.click()
  }
  window.addEventListener('keydown', onKey)
  const onSize = () => {
    settle()
    place?.resize()
  }
  window.addEventListener('resize', onSize)

  // ---------------------------------------------------------------- somebody does not know what to do
  const help = stuck(() => {
    if (mode === 'hold') return tip('h.file')
    if (mode === 'sheet') return tip('h.glass')
    if (ringing || !did('c0')) return did('c0') || ringing ? undefined : tip('c0.3')
    if (open()) tip('h.look')
  }, { times: 4, after: 28, when: () => ['free', 'hold', 'sheet'].includes(mode) && !s.end })

  // ---------------------------------------------------------------- where the night was left
  const begin = () => {
    place?.set(world(), true)
    void place?.go('room', true)
    const unfinished = s.placed.find((id) => !did(`p.${id}`))
    if (s.night === 1 && did('n1')) return dawn()
    if (!did('c0')) {
      ring()
      return void free()
    }
    if (s.night === 2 && !did('n2')) return (ring(), void free())
    place?.lift(!s.end && !(s.night === 1 && did('c3')))
    if (unfinished) return void scene(unfinished)
    if (s.night === 1 && s.placed.length === 3) return void free(did('c3') ? 'room' : 'low').then(() => did('c3') && leaving())
    if (did('tape') && !did('c3') && s.night === 1) return void free('low')
    if (s.out) {
      const id = s.out
      if (firstBack()) return
      void free().then(() => remark(`${id}: ${COVER[id].half[L]}`))
      return
    }
    void free()
  }
  place?.set(world(), true)
  void whenEntered().then(() => !gone && begin())
  // the hunt of the 096 may end while somebody is in here
  const offMine = onMine(() => mode === 'free' && draw())
  onEnd(() => {
    gone = true
    turn++
    timers.forEach(clearTimeout)
    help.stop()
    quiet()
    offMine()
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('resize', onSize)
    place?.end()
  })
}
export const title = tr('The archive at night', 'O arquivo, à noite')
