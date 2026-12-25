// SCP-504: tomatoes that hear a bad joke and go for whoever told it. A recording will do, so nobody has to stand there:
// you splice the beginning of one joke to the end of another, leave as much silence as you dare, and play it to a tomato.
import './scp504.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Line } from '../../audio/samples'
import { HERE, SAY, T, TAPES, WHO, x, type Kind, type Say } from './scp504-lines'
import { makeStage, splat } from './scp504-stage'
import { cafe, colleague } from './scp504-art'

type State = 'pick' | 'arm' | 'edit' | 'play' | 'wait' | 'after' | 'cafe' | 'end'
type Face = '' | 'hold' | 'laugh' | 'ouch'
interface Done { a: string; b: string; mark: string; seed: number }
const RIPE = 6
const BARRIER = 1235

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const top = $('.tt')
  const sayEl = $('.tt-say')
  const who = $('.tt-who')
  const news = $('.tt-news')
  const vine = $('.tt-vine')
  const go = $<HTMLButtonElement>('.tt-go')
  const cutB = $<HTMLButtonElement>('.tt-cut')
  const com = $<HTMLButtonElement>('.tt-com')
  const gapIn = $<HTMLInputElement>('.tt-gap input')
  const heads = [...vine.querySelectorAll<HTMLButtonElement>('button')]
  const strip = { a: $('.tt-strip.is-a'), b: $('.tt-strip.is-b') }
  const D = TAPES[L]
  const speed = (kmh: number) => (L === 'en' ? `${Math.round(kmh / 1.609).toLocaleString('en')} mph` : `${Math.round(kmh).toLocaleString('pt-BR')} km/h`)

  let st: State = 'arm'
  let run = 0
  let spent = 0
  let given = 3
  let heardBy = new Set<string>()
  let green = false
  let cut = false
  let saidCut = false
  let saidGap = false
  let tries = 0
  let done: Done[] = []
  let keys = false
  /** Where each half of the tape is wound to, as a place in the list of what has turned up. */
  const at = { a: 0, b: 0 }
  const piece = (w: 'a' | 'b') => D.first[w === 'a' ? 0 : 1][at[w]]

  const never = new Promise<never>(() => {})
  const pause = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => ctx.later(ms, () => r === run && ok()))
  }
  const face = (f: Face) => {
    who.classList.remove('is-hold', 'is-laugh', 'is-ouch')
    if (f) who.classList.add(`is-${f}`)
  }

  // ------------------------------------------------ talking
  let talkNo = 0
  const spoken = async (key: string, text: string, by: string, through: 'dry' | 'phone' | 'pa'): Promise<void> => {
    const me = ++talkNo
    const r = run
    sayEl.innerHTML = `${by ? `<small>${esc(by)}</small> ` : ''}<span>${esc(text)}</span>`
    sayEl.classList.toggle('is-other', !!by)
    if (!reduced) gsap.fromTo(sayEl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 })
    const v = await voice(`504.${key}`, { through })
    if (r !== run || me !== talkNo) return v.stop(), r !== run ? never : undefined
    if (v.on) await v.done
    else await pause(850 + text.length * 42)
    if (r !== run) return never
  }
  const say = (k: Say) => spoken(k, SAY[k][L], WHO[k]?.[L] ?? '', k === 'cook' ? 'phone' : k === 'you' ? 'pa' : 'dry')

  // ------------------------------------------------ the room
  const stage = makeStage($<HTMLCanvasElement>('.tt-cv'), $('.tt-win'), reduced, (what, kmh) => {
    const k = Math.min(1, kmh / 700)
    if (what === 'boom') {
      sfx('explosao', { vol: 0.22, rate: 1.4 })
      return cap(x('the sound barrier', 'a barreira do som'))
    }
    // short, and wet
    hush({ f: 900, to: 220, q: 0.8, dur: 0.16, vol: 0.14 + k * 0.08, pan: what === 'rec' ? 0.35 : 0 })
    for (let i = 0; i < 4; i++) hush({ f: 1500 - i * 260, to: 380, q: 2.4, dur: 0.06 + i * 0.03, vol: 0.05, at: 0.05 + i * 0.05 + Math.random() * 0.03, pan: 0.2 })
    if (what === 'rec') sfx('impacto', { vol: 0.18 + k * 0.2, rate: 1.25, pan: 0.35 })
    if (what === 'rec' && kmh > 230) sfx('metal', { vol: 0.2, at: 0.25, pan: 0.4 })
    if (what === 'glass') note({ f: 140, to: 90, dur: 0.3, vol: 0.08 })
    if (what !== 'plop') cap(what === 'glass' ? x('a wet thud on the glass', 'baque molhado no vidro') : x('a wet thud', 'baque molhado'))
  }, () => lay())
  /** Puts the buttons over what is drawn. The first call comes from inside makeStage, before `stage` exists. */
  function lay() {
    queueMicrotask(() => {
      heads.forEach((b, k) => {
        const [a, c] = stage.where(k)
        b.style.transform = `translate(${a.toFixed(1)}px, ${c.toFixed(1)}px) translate(-50%, -50%)`
      })
      const [a, , u] = stage.mark()
      cutB.style.left = `${a}px`
      cutB.style.top = `${Math.min($('.tt-win').clientHeight - 50, 76 * u)}px`
    })
  }

  // ------------------------------------------------ the tape
  const show = (w: 'a' | 'b', way = 0) => {
    const p = strip[w].querySelector<HTMLElement>('.tt-t')!
    const t = D[w][piece(w)]
    p.classList.toggle('is-long', t.length > 90)
    const set = () => (p.textContent = t)
    if (!way || reduced) return set(), void gsap.set(p, { x: 0, opacity: 1 })
    gsap.timeline()
      .to(p, { x: -way * 90, opacity: 0, duration: 0.1, ease: 'power2.in', onComplete: set })
      .fromTo(p, { x: way * 90, opacity: 0 }, { x: 0, opacity: 1, duration: 0.2, ease: 'power2.out' })
  }
  const wind = (w: 'a' | 'b', way: number) => {
    if (st !== 'edit') return
    help.ok()
    at[w] = (at[w] + way + given) % given
    show(w, way)
    hush({ f: 1700, to: 2600, q: 3, dur: 0.12, vol: 0.05, pan: w === 'a' ? -0.3 : 0.3 })
    note({ f: 1150, dur: 0.03, vol: 0.02, at: 0.12 })
  }
  const silence = () => Number(gapIn.value)
  const gapText = () => {
    const v = silence()
    const t = v ? `${v.toLocaleString(L, { minimumFractionDigits: 1 })} s` : T.none[L]
    gapIn.setAttribute('aria-valuetext', t)
    $('.tt-gap output').textContent = t
    top.style.setProperty('--gap', String(v / 4))
  }

  const set = (s: State) => {
    st = s
    top.dataset.st = s
    const edit = s === 'edit'
    top.querySelectorAll<HTMLButtonElement | HTMLInputElement>('.tt-strip button, .tt-gap input, .tt-go').forEach((b) => (b.disabled = !edit))
    com.disabled = !(edit || s === 'pick') || com.classList.contains('is-taped')
    heads.forEach((b) => (b.disabled = s !== 'pick' || b.dataset.off === '1'))
    cutB.hidden = !edit || cut || green
  }
  const focus = (el: HTMLElement | undefined) => keys && el?.focus({ preventScroll: true })

  // ------------------------------------------------ one tomato
  const take = async (k: number) => {
    const r = run
    set('arm')
    heads[k].dataset.off = '1'
    green = heads[k].dataset.green === '1'
    cut = false
    heardBy = new Set()
    help.ok()
    await stage.seat()
    if (r !== run) return
    note({ f: 210, to: 160, dur: 0.08, vol: 0.05 })
    set('edit')
    focus(go)
    if (tries === 0) void say('edit')
    else if (!saidGap) (saidGap = true), void say('gap')
  }
  let held: { k: number; id: number } | null = null
  vine.addEventListener('pointerdown', (e) => {
    keys = false
    if (st !== 'pick' || e.button) return
    const b = vine.getBoundingClientRect()
    const k = stage.nearest(e.clientX - b.left, e.clientY - b.top)
    if (k === null) return
    e.preventDefault()
    held = { k, id: e.pointerId }
    set('arm')
    vine.setPointerCapture(e.pointerId)
    vine.classList.add('is-held')
    stage.grab(k)
    snap()
  })
  const snap = () => {
    // off the vine: a small green crack
    note({ f: 720, to: 300, dur: 0.05, vol: 0.05, type: 'triangle' })
    sfx('tecido', { vol: 0.16, rate: 1.5 })
  }
  vine.addEventListener('pointermove', (e) => {
    if (held?.id !== e.pointerId) return
    const b = vine.getBoundingClientRect()
    stage.drag(e.clientX - b.left, e.clientY - b.top)
  })
  const release = (e: PointerEvent) => {
    if (held?.id !== e.pointerId) return
    const { k } = held
    held = null
    vine.classList.remove('is-held')
    void take(k)
  }
  vine.addEventListener('pointerup', release)
  vine.addEventListener('pointercancel', release)
  vine.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b || st !== 'pick' || e.detail) return
    keys = true
    const k = heads.indexOf(b)
    stage.grab(k)
    snap()
    void take(k)
  })

  /** What this splice does to this tomato, with this much silence in it. */
  const judge = (i: number, j: number, gap: number): { kind: Kind | 'green' | 'burst'; v: number; key: string; text: string } => {
    const [kind, text, base = 0] = D.cell[i][j]
    const own = { key: `r${i + 1}${j + 1}`, text }
    const other = (k: Say) => ({ key: k, text: SAY[k][L] })
    if (green) return { kind: 'green', v: 0, ...other('green') }
    if (kind === 'fly') return { kind, v: Math.round(base * (1 + 0.26 * gap)), ...own }
    if (kind === 'lost') return { kind, v: 0, ...own }
    if (heardBy.has(`${i}.${j}`)) return { kind: 'fly', v: Math.round(161 + gap * 22), ...other('heard') }
    if (kind === 'good' || kind === 'best') {
      if (gap > 2.4) return { kind: 'twitch', v: 0, ...other('late') }
      if (kind === 'best' && gap >= 0.6 && gap <= 1.7) return { kind: 'burst', v: 0, ...other('burst') }
      return { kind, v: 0, ...own }
    }
    if (gap >= 2.2) return { kind: 'fly', v: Math.round(163 + (gap - 2.2) * 45), ...other('pause') }
    return { kind, v: 0, ...own }
  }

  const hear = async (w: 'a' | 'b', i: number) => {
    const r = run
    strip[w].classList.add('is-on')
    stage.talk(true)
    const t = D[w][i]
    const v: Line = await voice(`504.${w}${i + 1}`, { through: 'tape', pan: 0.25 })
    if (r !== run) return v.stop(), never
    if (v.on) await v.done
    else {
      // no recording: something that talks, through a thick window
      const n = Math.min(26, Math.round(t.length / 5))
      for (let k = 0; k < n; k++) note({ f: 118 + ((k * 37) % 5) * 9 - k, to: 104, dur: 0.1, vol: 0.022, at: k * 0.2, type: 'triangle', pan: 0.25 })
      await pause(600 + t.length * 40)
    }
    stage.talk(false)
    strip[w].classList.remove('is-on')
  }

  const play = async () => {
    if (st !== 'edit') return
    const r = run
    const i = piece('a')
    const j = piece('b')
    const gap = silence()
    const v = judge(i, j, gap)
    const bad = v.kind === 'fly' ? Math.min(1, 0.35 + v.v / 900) : v.kind === 'lost' ? 0.4 : v.kind === 'twitch' ? 0.3 : 0
    help.ok()
    tries++
    set('play')
    talkNo++
    sayEl.textContent = ''
    face('')
    top.classList.add('is-glued')
    sfx('fita-entra', { vol: 0.4 })
    cap(x('tape going in', 'fita entrando'))
    await pause(reduced ? 300 : 750)
    sfx('botao', { vol: 0.35 })
    await hear('a', i)
    if (gap) {
      if (gap > 1.4) face('hold')
      top.classList.add('is-hush')
      stage.nerve(bad * 0.3, gap)
    }
    await pause(180 + gap * 1000)
    top.classList.remove('is-hush')
    await hear('b', j)
    // and then nobody says anything. The worse it was, the longer this takes
    set('wait')
    air.set(0, 0.4)
    face('hold')
    cap(x('silence', 'silêncio'))
    if (bad) stage.nerve(bad, 1)
    await pause(v.kind === 'fly' ? 700 + Math.min(1700, v.v * 2.4) : v.kind === 'good' || v.kind === 'burst' || v.kind === 'best' ? 900 : 1500)
    air.set(0.07, 2)
    set('after')
    top.classList.remove('is-glued')
    heardBy.add(`${i}.${j}`)
    const keep = (mark: string) => done.push({ a: D.a[i], b: D.b[j], mark, seed: done.length * 7 + 3 })

    if (v.kind === 'fly') {
      const m = speed(v.v)
      const pieces = cut
      await stage.fly(v.v, 'rec', m)
      if (r !== run) return
      keep(m)
      record('scp-504', v.v, 'kmh')
      news.textContent = T.flew[L] + m
      face('ouch')
      if (v.v > BARRIER) await say('boom')
      else if (pieces && !saidCut) (saidCut = true), await say('four')
      else await spoken(v.key, v.text, '', 'dry')
      if (v.v >= 600) await say('broke')
      return next()
    }
    if (v.kind === 'lost') {
      await stage.lost('?')
      if (r !== run) return
      keep(T.dunno[L])
      news.textContent = T.lost[L]
      face('')
      await spoken(v.key, v.text, '', 'dry')
      return next()
    }
    if (v.kind === 'burst') {
      face('laugh')
      await stage.burst(L === 'en' ? 'ha!' : 'rá!')
      if (r !== run) return
      keep(T.ha[L])
      record('scp-504', 1, 'laugh')
      news.textContent = T.burst[L]
      laugh()
      await spoken(v.key, v.text, '', 'dry')
      return next()
    }
    if (v.kind === 'green') {
      news.textContent = T.still[L]
      face('')
      await spoken(v.key, v.text, '', 'dry')
      await stage.toss()
      return pick()
    }
    // it stays, and it can be used again
    stage.nerve(0, 0.3)
    if (v.kind === 'twitch') await stage.twitch()
    if (r !== run) return
    news.textContent = v.kind === 'twitch' ? T.shook[L] : T.still[L]
    const good = v.kind === 'good' || v.kind === 'best'
    face(good ? 'laugh' : '')
    if (good) laugh()
    set('edit')
    focus(go)
    await spoken(v.key, v.text, '', 'dry')
    if (st === 'edit' && good) face('')
  }
  /** Two short breaths and a small one: she tried not to. */
  const laugh = () => {
    for (let i = 0; i < 5; i++) note({ f: 390 - i * 22, to: 300 - i * 18, dur: 0.09, vol: 0.022, at: i * 0.15, type: 'triangle', pan: -0.5 })
    cap(x('she laughs', 'ela ri'), -0.6)
  }

  const pick = () => {
    set('pick')
    focus(heads.find((b) => !b.disabled))
  }
  const next = async () => {
    const r = run
    spent++
    gapIn.value = '0'
    gapText()
    if (spent >= RIPE) return finale()
    void stage.right()
    face('')
    if (given < D.a.length) {
      given++
      // the new beginning is on the table; its end has to be found
      at.a = given - 1
      show('a', 1)
      sfx('fita-sai', { vol: 0.3 })
      if (given === 4) await say('tape')
    }
    if (r === run) pick()
  }

  // ------------------------------------------------ the intercom
  let opened = 0
  const talk = async () => {
    if (st !== 'pick' && st !== 'edit') return
    const r = run
    const from = st
    help.ok()
    set('arm')
    sfx('botao', { vol: 0.4 })
    hush({ f: 1800, q: 0.7, dur: 0.3, vol: 0.05 })
    await say('you')
    if (from === 'pick' || green) {
      opened++
      await pause(600)
      await say(from === 'pick' ? 'vine' : 'green')
      if (r === run) from === 'pick' ? pick() : set('edit')
      return
    }
    // it is loose, and that was not funny. She sees it before it goes
    face('ouch')
    stage.nerve(0.7, 0.8)
    await say('duck')
    set('after')
    await stage.fly(170, 'glass', '')
    if (r !== run) return
    news.textContent = T.glass[L]
    done.push({ a: SAY.you[L], b: '', mark: speed(170), seed: 44 })
    com.classList.add('is-taped')
    await say('glass')
    sfx('tecido', { vol: 0.25 })
    stage.wipe()
    void next()
  }

  // ------------------------------------------------ the salad
  const finale = async () => {
    const r = run
    set('cafe')
    face('')
    await pause(900)
    sfx('telefone', { vol: 0.3 })
    cap(x('a telephone', 'um telefone'), -0.6)
    await pause(1500)
    sfx('telefone-tira', { vol: 0.4 })
    await say('cook')
    face('hold')
    await say('what')
    await pause(500)
    if (r !== run) return
    const c = $('.tt-cafe')
    c.hidden = false
    c.classList.remove('is-cut', 'is-turn', 'is-told')
    $('.tt-man').textContent = ''
    const canteen = loop('loja', 0.12)
    ctx.onEnd(() => canteen.stop())
    await pause(1500)
    const m = $('.tt-man')
    m.textContent = SAY.man[L]
    ctx.later(700, () => c.classList.add('is-turn'))
    const v = await voice('504.man', { through: 'far' })
    if (v.on) await v.done
    else await pause(1700)
    canteen.stop(0.1)
    c.classList.add('is-cut')
    m.textContent = ''
    for (let i = 0; i < 8; i++) hush({ f: 700, to: 200, q: 1, dur: 0.1, vol: 0.07, at: 0.35 + i * 0.09 + Math.random() * 0.04, pan: Math.random() - 0.5 })
    cap(x('eight wet thuds', 'oito baques molhados'))
    await pause(1500)
    // said here and at once: nobody was hit
    c.classList.add('is-told')
    m.textContent = T.cafe[L]
    await pause(1400 + T.cafe[L].length * 45)
    if (r === run) end()
  }
  const end = () => {
    set('end')
    $('.tt-cafe').hidden = true
    const box = $('.tt-end')
    box.hidden = false
    $('.tt-wall').innerHTML = done.map((d) => `<li><canvas width="360" height="200" aria-hidden="true"></canvas><p>${esc(d.a)}${d.b ? ` ${esc(d.b)}` : ''}</p><b>${esc(d.mark)}</b></li>`).join('')
    $('.tt-wall').querySelectorAll('canvas').forEach((c, i) => splat(c.getContext('2d')!, 180, 80, done[i].mark === T.dunno[L] ? 40 : 54, done[i].seed, 1))
    scrollTo({ top: 0 })
    focusEnd($('.tt-end h2'))
  }
  const again = () => {
    run++
    talkNo++
    spent = tries = 0
    given = 3
    at.a = at.b = 0
    done = []
    saidGap = saidCut = false
    com.classList.remove('is-taped')
    heads.forEach((b) => delete b.dataset.off)
    $('.tt-end').hidden = true
    face('')
    news.textContent = ''
    gapIn.value = '0'
    gapText()
    show('a')
    show('b')
    stage.reset()
    pick()
    void say('pick')
  }

  // ------------------------------------------------ hands
  for (const w of ['a', 'b'] as const) {
    const el = strip[w]
    el.addEventListener('click', (e) => {
      const d = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d
      if (d) wind(w, Number(d))
    })
    const p = el.querySelector<HTMLElement>('.tt-t')!
    let from: number | null = null
    p.addEventListener('pointerdown', (e) => {
      if (st !== 'edit' || e.button) return
      from = e.clientX
      p.setPointerCapture(e.pointerId)
      gsap.killTweensOf(p)
    })
    p.addEventListener('pointermove', (e) => from !== null && gsap.set(p, { x: e.clientX - from, opacity: 1 - Math.min(0.6, Math.abs(e.clientX - from) / 260) }))
    const off = (e: PointerEvent) => {
      if (from === null) return
      const d = e.clientX - from
      from = null
      if (Math.abs(d) > 46 && e.type === 'pointerup') wind(w, d < 0 ? 1 : -1)
      else gsap.to(p, { x: 0, opacity: 1, duration: 0.2 })
    }
    p.addEventListener('pointerup', off)
    p.addEventListener('pointercancel', off)
  }
  gapIn.addEventListener('input', () => {
    help.ok()
    gapText()
    note({ f: 900, dur: 0.02, vol: 0.012 })
  })
  go.addEventListener('click', (e) => {
    keys = !e.detail
    void play()
  })
  com.addEventListener('click', (e) => {
    keys = !e.detail
    void talk()
  })
  cutB.addEventListener('click', async (e) => {
    if (st !== 'edit' || cut) return
    keys = !e.detail
    const r = run
    cut = true
    set('arm')
    sfx('metal', { vol: 0.2, rate: 1.5 })
    await stage.cut()
    if (r !== run) return
    set('edit')
    focus(go)
  })
  $('.tt-again').addEventListener('click', again)

  const air = loop('ventilacao', 0.07)
  const help = stuck(() => void say(st === 'pick' ? 'pick' : tries ? 'gap' : 'edit'), { after: 18, times: 8, when: () => (st === 'pick' || st === 'edit') && scrollY < innerHeight * 0.5 })
  ctx.onEnd(() => {
    run++
    talkNo++
    help.stop()
    air.stop()
    stage.drop()
  })

  gapText()
  show('a')
  show('b')
  sayEl.innerHTML = `<span>${SAY.hello[L]}</span>`
  pick()
  void ctx.entered.then(() => st === 'pick' && !tries && void say('hello'))
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '504',
    body: (L) => {
      const half = (w: 'a' | 'b') => `<div class="tt-strip is-${w}" role="group" aria-label="${T[w][L]}"><button type="button" data-d="-1" aria-label="${T.prev[L]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="tt-lb"><p class="tt-t" aria-live="polite"></p></div><button type="button" data-d="1" aria-label="${T.next[L]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>`
      return `<section class="tt" data-st="arm" aria-labelledby="tt-h">
        <div class="tt-side"><h1 id="tt-h">SCP-504<small>${T.name[L]}</small></h1><p class="tt-say" role="status"></p><div class="tt-who">${colleague()}</div></div>
        <div class="tt-win"><canvas class="tt-cv" role="img" aria-label="${T.room[L]}"></canvas>
          <div class="tt-vine" role="group" aria-label="${T.vine[L]}">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<button type="button"${k === 6 ? ' data-green="1"' : ''} aria-label="${(k === 6 ? T.raw : T.red)[L]}"></button>`).join('')}</div>
          <button type="button" class="tt-cut" hidden>${T.cut[L]}</button></div>
        <div class="tt-bench">${half('a')}<label class="tt-gap"><span>${T.gap[L]}</span><input type="range" min="0" max="4" step="0.1" value="0"><output></output></label>${half('b')}
          <div class="tt-do"><button type="button" class="tt-com"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>${T.com[L]}</button><button type="button" class="tt-go">${T.go[L]}</button></div></div>
        <p class="tt-news sr-only" role="status"></p>
        <div class="tt-cafe" hidden>${cafe()}<p class="tt-man" role="status"></p></div>
        <div class="tt-end" hidden><h2>${T.end[L]}</h2><ul class="tt-wall"></ul><p class="tt-last">${T.cafe[L]}</p><button type="button" class="tt-again">${T.again[L]}</button></div>
      </section>`
    },
    mount,
    file: {
      about: [
        x('A kind of tomato that no test can tell from the ones at the market. Say something that was meant to be funny and was not, near a ripe one that has been picked, and it leaves at once for wherever the sound came from, at 100 mph or more.', 'Um tipo de tomate que nenhum exame separa dos da feira. Diga perto de um deles, maduro e colhido, uma coisa que era para ter graça e não teve: ele parte na hora para o lugar de onde veio o som, a 160 km/h ou mais.'),
        x('The worse the joke, the faster it goes. Puns count, corniness counts, and so does taking a long time to get to very little. The language makes no difference.', 'Quanto pior a piada, mais rápido ele vai. Conta o trocadilho, conta a breguice e conta demorar muito para chegar a quase nada. O idioma não faz diferença.'),
        x('Each tomato does it once, whole or sliced. On the vine, green or more than a tenth rotten, it does nothing.', 'Cada tomate faz isso uma vez, inteiro ou fatiado. No pé, verde ou com mais de um décimo podre, não faz nada.'),
        x('They seem to have taste. One riddle did not move them, one pun only got a shiver, and a comedy sketch on television left a tomato so unsure that at one point it flew backwards. Part of a sketch about the funniest joke in the world made another one explode where it was.', 'Eles parecem ter gosto. Uma charada não moveu nenhum, um trocadilho só rendeu um tremor, e um quadro de humor na televisão deixou um tomate tão em dúvida que, num trecho, ele voou para trás. Parte de um quadro sobre a piada mais engraçada do mundo fez outro explodir no lugar.'),
        x('A recording works as well as a person. A CD player and a computer found that out, and the head of research was annoyed that nobody had thought of it sooner.', 'Gravação funciona tão bem quanto gente. Um tocador de CD e um computador descobriram isso, e o chefe da pesquisa ficou irritado por ninguém ter pensado nisso antes.'),
      ],
      contain: [
        x('Grown plants and their fruit stay in soundproof rooms. The seeds only have to be kept from people who should not have them.', 'As plantas crescidas e os frutos ficam em salas à prova de som. As sementes só precisam ficar longe de quem não deve ter acesso.'),
        x('Whoever looks after them wears a mask that lets nothing through except the radio, and has orders not to try to be funny.', 'Quem cuida delas usa uma máscara que só deixa passar o rádio, e tem ordem de não tentar ser engraçado.'),
        x('Somebody once got some of them into the cafeteria kitchen. The Foundation is still looking for loose plants on farms in Kentucky, where they were found.', 'Uma vez alguém levou alguns para a cozinha do refeitório. A Fundação ainda procura pés soltos em fazendas do Kentucky, onde eles foram achados.'),
      ],
    },
    ours: x('The booth, the two people, the plant, the lunch and every joke are SCPVerse creations; the article has its own jokes. The Portuguese and the English tapes are different, because puns do not travel. The speed of each splice is ours too.', 'A cabine, as duas pessoas, o pé, o almoço e todas as piadas são criação do SCPVerse; o artigo tem as dele. As fitas em português e em inglês são diferentes, porque trocadilho não viaja. A velocidade de cada emenda também é nossa: quem julgou fomos nós.'),
  })
}
