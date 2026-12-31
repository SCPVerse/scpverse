// SCP-096 from the control room (P12). He breaks out of the cube and is already running: one shot, no cut. The plane shows
// the land, the map on the table takes the orders, the telephone finds out who saw him, and the bag goes on at the door.
// The hunt itself is in src/ui/chase.ts and goes on without this page; the words are in text.ts.
import './style.css'
import { scpPage, esc, type PageCtx } from '../../ui/scp-page'
import { BAG, DOOR, ENV, FAR, RAIN, SLOW, TOWNS, WHO, chased, clock, end, find, goBack, hunt, keep, kmAt, kmToYou, lookYourself, onChase, onHunt, oneThing, pending, place, resumeChase, ruleOut, sayKm, send, smooth, startHunt, takeHome, untouched, useBag, whoSaw, type Her, type Post, type You } from '../../ui/chase'
import { reducedMotion } from '../../ui/calm'
import { focusEnd, setHere } from '../../ui/here'
import { hush, note } from '../../audio/sound'
import { hasSfx, loop, sfx, voice, type Layer, type Line } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { FILE, HERE, NAMES, OURS, RADIO, UI } from './text'
import { AT as TEL, FACT, PHONES, SCENE, along, lineArt, place as house, type Phone } from './calls'
import { DARK, END, HELD, INSIDE, SAY, STILLS, STILL_FOR, TAKE, hear, hearDoor, minuteAt } from './out'
import { getNote, setNote, tab } from '../../store'
import type { Plane, Seen } from './scene'

/** Kilometres to a place on the paper, in % of its width. */
const X = (km: number) => 6 + (km / FAR) * 84
const heli = `<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M8 13q0-5 7-5h6q5 0 5 5 0 4-5 4h-7q-6 0-6-4zM25 11l12-2v3l-11 2zM14 20h11M16 17v3M23 17v3" fill="#14181b" stroke="#14181b" stroke-width="1.6"/><path class="q-rotor" d="M4 5h27M17 5v3" stroke="#14181b" stroke-width="1.8" fill="none"/></svg>`
/** Contour lines, a river, the coast: the paper itself. */
const paper = () => {
  const lines: string[] = []
  for (let k = 0; k < 15; k++) {
    let d = ''
    for (let i = 0; i <= 50; i++) {
      const u = i / 50
      const tall = u < 0.32 ? 1.5 - u * 2 : u > 0.72 ? 0.7 : 0.36
      const y = (k / 14) * 240 - 20 + Math.sin(u * 17 + k * 0.35) * 13 * tall + Math.sin(u * 41 + k * 0.8) * 6 * tall
      d += `${i ? 'L' : 'M'}${(u * 940).toFixed(1)} ${y.toFixed(1)}`
    }
    lines.push(d)
  }
  return `<svg class="q-paper" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="${lines.join('')}" fill="none" stroke="#b9ab8c" stroke-width="1" vector-effect="non-scaling-stroke"/>
    <path d="M505-5q-30 50 5 90t-12 120" fill="none" stroke="#6f93a8" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="M330-5q22 60 18 105t20 105" fill="none" stroke="#7a6a50" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M330-5q22 60 18 105t20 105" fill="none" stroke="#ece5d3" stroke-width="1.4" vector-effect="non-scaling-stroke"/>
    <path d="M1000-5H905q24 34 6 62t22 40q-6 26-26 46t10 62h90z" fill="#bcd0d6" stroke="#6f93a8" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`
}
/** A town drawn as its lit windows. They go out as people leave. */
const lights = (i: number) => {
  const n = [15, 30, 17][i]
  let s = ''
  for (let k = 0; k < n; k++) {
    const a = k * 2.4
    const r = Math.sqrt(k / n) * 25
    s += `<rect x="${(32 + Math.cos(a) * r * 1.15 - 2.6).toFixed(1)}" y="${(28 + Math.sin(a) * r * 0.9 - 2.6).toFixed(1)}" width="5.2" height="5.2"/>`
  }
  return `<svg class="q-lights" viewBox="0 0 64 56" aria-hidden="true">${s}</svg>`
}
const planArt = `<svg viewBox="0 0 600 340" aria-hidden="true"><path d="M0 0h600v340H0z" fill="#ece5d3"/><path d="M600 0v340H392q40-34 96-40t52-52q34-60-4-104T436 74q-46-22-54-74z" fill="#bcd0d6"/><path d="M0 24q160 20 250-6t110 40M0 316q120-26 220-10t150-30M30 80q90 20 160 0" fill="none" stroke="#c3b592" stroke-width="2"/>
  <path d="M118 0q-22 70 0 150t-8 190" fill="none" stroke="#6f93a8" stroke-width="16"/><path d="M0 176h420" stroke="#cdbb93" stroke-width="22"/><path d="M0 165h420M0 187h420" stroke="#8d7c5a" stroke-width="1.6"/>
  <path d="M96 158h44M96 194h44" stroke="#14181b" stroke-width="4"/><path d="M104 160v32M113 160v32M122 160v32M131 160v32" stroke="#14181b" stroke-width="1.5"/>
  <path d="M424 128h84v96h-84z" fill="#fbf8ef" stroke="#14181b" stroke-width="3"/><path d="M424 162v28" stroke="#ece5d3" stroke-width="5"/><path d="M424 190q-24-4-26-28" fill="none" stroke="#14181b" stroke-width="2"/><path d="M466 128v96M424 176h42" stroke="#14181b" stroke-width="1.5" opacity=".5"/>
  <circle cx="528" cy="252" r="20" fill="#fbf8ef" stroke="#14181b" stroke-width="3"/><path d="m512 240 32 24M512 264l32-24" stroke="#b3231a" stroke-width="3"/>
  <path d="M0 176h396" stroke="#b3231a" stroke-width="3.5" stroke-dasharray="13 9"/><path d="m392 168 14 8-14 8" fill="none" stroke="#b3231a" stroke-width="3.5"/></svg>`
const SPOT: Record<Exclude<Post, ''>, [number, number]> = { bridge: [19.6, 51.8], road: [46, 63], door: [68.4, 38.5] }

/** Lines the room hears at a given minute. */
const AT: [number, string, ((h: Her) => boolean)?][] = [
  [0.5, 'out'], [3, 'towns', (h) => h.busy < 0], [16, 'rain', (h) => h.gone[2] < TOWNS[2].need], [20, 'who', (h) => !h.found], [84, 'fast'], [98, 'dark'], [108, 'road'], [119.4, 'truck'], [140, 'call', (h) => h.found], [ENV, 'copy', (h) => h.found && !h.kept],
  [207, 'storm'], [238, 'hurry', (h) => !h.post], [BAG, 'light'], [SLOW + 0.4, 'slow'],
]
/** Minutes of evacuation lost when the helicopters go after somebody who saw nothing. */
const ASTRAY = 5
/** What this page alone writes on the hunt: where those minutes were lost. It is saved with the rest. */
type Strayed = Her & { astray?: number[]; shown?: boolean }
/** The hunt somebody hung up on. It waits here, whole, until it is picked up or a new one is started. */
const KEPT = '096.kept'
const kept = () => getNote<Her | null>(KEPT, null)
/** Seconds he needs to get to the visitor: RUN in chase.ts. */
const RUN = 230
/** The endings in which he went through Ivone's door. */
const inside = (h: Her) => ['nobody', 'road', 'early', 'late', 'nobag'].includes(h.over)

const NOW = new Set(['home', 'light', 'slow', 'stoop', 'sat', 'quiet', 'turned', 'hurry', 'truck'])

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const root = main.querySelector<HTMLElement>('.q')!
  const $ = <E extends HTMLElement = HTMLElement>(q: string) => root.querySelector<E>(q)!
  const act = $('.q-act')
  const sheet = $('.q-sheet')
  const say = $('.q-say')
  const thumb = $<HTMLButtonElement>('.q-thumb')
  const t = (k: { en: string; 'pt-BR': string }) => k[L]
  const her = () => { const h = hunt(); return h?.kind === 'her' ? h : null }
  const you = () => { const h = hunt(); return h?.kind === 'you' ? h : null }

  // ---------------------------------------------------------------- the radio
  let queue: string[] = []
  let talking = 0
  let line: Line | null = null
  let turn = 0
  const next = async () => {
    const k = open === 'line' && queue[0] !== 'light' ? undefined : queue.shift()
    if (!k) {
      talking = 0
      return
    }
    const me = ++turn
    talking = 1
    const s = RADIO[k]
    say.innerHTML = `<b>${esc(NAMES[s.who][L])}</b> <span>${esc(s.t[L])}</span>`
    say.classList.remove('is-in')
    void say.offsetWidth
    say.classList.add('is-in')
    hush({ f: 2100, q: 1.2, dur: 0.12, vol: 0.05 })
    const read = Math.max(2400, s.t[L].length * 48)
    line = await voice(`096.${k}`, { through: s.who === 'desk' ? 'dry' : 'radio' })
    if (me !== turn) return
    if (line.on) await line.done
    if (me !== turn) return
    ctx.later(line.on ? 500 : read, () => me === turn && void next())
  }
  const speak = (k: string) => {
    if (NOW.has(k) && (open !== 'line' || k === 'light')) {
      queue = [k]
      line?.stop()
      return void next()
    }
    queue.push(k)
    // old news is dropped
    if (queue.length > 2) queue = queue.slice(-2)
    // one thing at a time: while somebody is on the telephone, the radio waits
    if (!talking && open !== 'line') void next()
  }

  // ---------------------------------------------------------------- the plane
  /** Seconds into the way out of the cube; -1 when it is not playing. */
  let sec = -1
  let plane: Plane | null = null
  let gone = false
  /** Seconds into his coming through Ivone's door; -1 when that is not on the screen. */
  let came = -1
  const onHer = (h: Her, t: number): Seen => ({ t, e: 0, mode: h.home ? 'calm' : h.over === 'sat' ? 'sat' : h.over ? 'lost' : 'her', empty: h.gone.map((g, i) => Math.max(0, g) / TOWNS[i].need), post: h.post, d: h.d, bag: h.bag, house: !h.over.startsWith('town') })
  /** The same for the visitor: it lasts as long as he waits at the door. */
  const atYou = (y: You) => (y.t < RUN ? -1 : reduced ? HELD : Math.min(INSIDE + 1, 0.4 + (smooth() - RUN) * 0.8))
  const see = (): Seen => {
    const h = her()
    if (came >= 0 && h) return { ...onHer(h, DOOR), in: 'house', e: came }
    if (sec >= 0) return { t: 0, e: sec, mode: 'out', empty: [0, 0, 0], post: '', d: 0, bag: false, house: false }
    if (h) return onHer(h, smooth())
    const k = you() ? null : kept()
    if (k) return { ...onHer(k, k.t), hold: true }
    const y = you()
    const e = y ? atYou(y) : -1
    return { in: e < 0 ? undefined : 'desk', t: y ? 330 + smooth() : 0, e: Math.max(0, e), mode: y ? 'you' : 'calm', empty: [1, 1, 1], post: '', d: 0, bag: false, house: false }
  }
  const ready = import('./scene').then((m) => {
    if (gone) return
    try {
      plane = m.aerial($('.q-view'), see, reduced)
    } catch {
      root.classList.add('no-gl')
      $('.q-nogl').hidden = false
    }
  })

  // ---------------------------------------------------------------- the way out
  /** The hunt takes over at the very place and speed the shot ends with; the picture follows the clock a breath behind. */
  const HAND = TAKE + 0.11
  const away = (skipped: boolean) => {
    if (sec < 0) return
    sec = -1
    setNote('096.out', true)
    setNote(KEPT, null)
    const held = act.contains(document.activeElement)
    startHunt(HAND)
    if (skipped || reduced) plane?.frame()
    if (held) towns[0].focus({ preventScroll: true })
  }
  const play = () => {
    if (chased() || sec >= 0) return
    sec = 0
    paint()
    act.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    if (reduced) {
      let i = 0
      const step = () => {
        if (sec < 0 || gone) return
        if (i === STILLS.length) return away(false)
        sec = STILLS[i++]
        hear(sec - 1.2, sec)
        paint()
        plane?.frame()
        ctx.later(STILL_FOR * 1000, step)
      }
      return step()
    }
    let then = performance.now()
    const step = () => {
      if (sec < 0 || gone) return
      const now = performance.now()
      const was = sec
      // a hidden tab or a slow computer never skips a piece of it
      sec = Math.min(END, sec + (document.hidden ? 0 : Math.min(0.1, (now - then) / 1000)))
      then = now
      // tests only: hold the shot at one moment, to photograph it
      const hold = import.meta.env.DEV ? (window as unknown as { __096at?: number }).__096at : undefined
      if (hold !== undefined) sec = hold
      hear(was, sec)
      paint()
      if (sec >= END) return away(false)
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  $('.q-view').addEventListener('click', () => (came > 0.7 ? gotIn() : away(true)))

  // ---------------------------------------------------------------- he gets to her
  const dark = (k: number) => root.style.setProperty('--dark', String(Math.min(1, Math.max(0, k))))
  /** The scene is over: what is left of it is the house from the plane, and the words. */
  const gotIn = () => {
    came = -1
    dark(0)
    const h = her() as Strayed | null
    if (!h?.over || gone) return
    h.shown = true
    paint()
    plane?.frame()
    noteDown()
  }
  const arrive = () => {
    if (!plane) return noteDown()
    came = reduced ? HELD : 0
    dark(reduced ? 0 : 1)
    paint()
    plane.frame()
    act.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    if (reduced) return void ctx.later(9000, () => came >= 0 && gotIn())
    let then = performance.now()
    const step = () => {
      if (came < 0 || gone || !her()) return
      const now = performance.now()
      const from = came
      came += document.hidden ? 0 : Math.min(0.1, (now - then) / 1000)
      then = now
      // tests only: hold it at one moment, to photograph it
      const hold = import.meta.env.DEV ? (window as unknown as { __096in?: number }).__096in : undefined
      if (hold !== undefined) came = hold
      hearDoor(from, came)
      dark(Math.max(1 - came / 0.9, (came - INSIDE) / (DARK - INSIDE - 0.2)))
      if (came >= DARK) return gotIn()
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  // ---------------------------------------------------------------- the telephone, put down and picked up again
  let hung = 0
  const hangUp = () => {
    const h = her()
    hung = performance.now()
    if (h) setNote(KEPT, JSON.parse(JSON.stringify(h)))
    // put down in the middle of his coming in: it plays again when it is picked up
    came = -1
    dark(0)
    end()
  }
  const pickUp = () => {
    const k = kept()
    if (!k || chased()) return
    // he stopped at the door a moment ago: there is time to say it
    if (!k.over && k.t >= DOOR) k.d = 0
    tab.set('scpverse.096', JSON.stringify(k))
    resumeChase()
    setNote(KEPT, null)
    was = her()?.t ?? 0
    plane?.frame()
    paint()
    if (her()) comeBack()
  }
  /** Back in the room, with a hunt that is already going. */
  const comeBack = () => {
    const h = her() as Strayed
    if (h.over) {
      if (!inside(h) || h.shown) return noteDown()
      return void Promise.all([ready, ctx.entered]).then(() => !gone && her()?.over && arrive())
    }
    const last = [...AT].reverse().find(([at, , ok]) => at <= h.t && ok?.(h) !== false)
    if (last) speak(last[1])
  }

  // ---------------------------------------------------------------- what lies on the table
  let open = ''
  /** Goes up whenever the telephone changes hands, so nothing late is said into the wrong ear. */
  let wire = 0
  const close = (focus = true, resume = true) => {
    const was = open
    wire++
    oneThing(false)
    open = ''
    sheet.hidden = true
    sheet.innerHTML = ''
    root.classList.remove('has-sheet')
    if (was === 'line') {
      line?.stop()
      if (resume && queue.length && !talking) void next()
    }
    if (focus) (act.querySelector<HTMLElement>('button:not([disabled])') ?? root.querySelector<HTMLElement>('.q-town:not([aria-disabled=true])'))?.focus({ preventScroll: true })
  }
  const lay = (name: string, html: string) => {
    close(false, name !== 'line')
    open = name
    sheet.className = `q-sheet is-${name}`
    sheet.innerHTML = html
    sheet.hidden = false
    root.classList.add('has-sheet')
    if (hasSfx('papel')) sfx('papel')
    else hush({ f: 2600, to: 1300, q: 0.6, dur: 0.22, vol: 0.12 })
  }
  const back = `<button type="button" class="q-close">${t(UI.plane)}</button>`
  // the telephones: four people on the line, and what each was doing when he began to scream
  const phones = (from?: Phone) => {
    const h = her()
    if (!h || h.found) return
    queue = queue.filter((k) => k !== 'who')
    lay('line', `<h2>${t(UI.whoH)}</h2><p>${t(UI.whoP).replace('{h}', `<b>${clock(-2, L)}</b>`)}</p><div class="q-wire">${lineArt}<i class="q-run" aria-hidden="true"></i><i class="q-dot" aria-hidden="true"></i>${PHONES.map((p) => {
      const out = h.calls.includes(p)
      const by = kmAt(h.t) > TEL[p].km
      return `<button type="button" class="q-tel is-${p} ${TEL[p].up ? 'is-up' : ''}" data-c="${p}" style="left:${TEL[p].x}%" ${out ? 'disabled' : ''}><i>${house(p)}</i><span>${t(TEL[p].name)}${out || by ? `<small>${t(out ? FACT[p] : UI.passed)}</small>` : ''}</span></button>`
    }).join('')}</div><div class="q-row">${back}</div>`)
    oneThing(true)
    paint()
    sheet.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => b.addEventListener('click', () => ring(b.dataset.c as Phone)))
    ;(sheet.querySelector<HTMLElement>(`[data-c="${from}"]:not([disabled])`) ?? sheet.querySelector<HTMLElement>('[data-c]:not([disabled])'))!.focus({ preventScroll: true })
  }
  /** One line in the sheet, written and spoken. Resolves when it has been heard, or read. */
  const talk = async (k: string): Promise<boolean> => {
    const me = ++wire
    const s = RADIO[k]
    const e = $('.q-talk')
    e.innerHTML = `<b>${esc(NAMES[s.who][L])}</b> <span>${esc(s.t[L])}</span>`
    e.classList.toggle('is-near', s.who === 'desk' || s.who === 'plane' || s.who === 'team')
    line?.stop()
    const l = await voice(`096.${k}`, { through: s.who === 'desk' ? 'dry' : s.who === 'plane' || s.who === 'team' ? 'radio' : 'phone' })
    if (me !== wire) return l.stop(), false
    line = l
    if (l.on) await l.done
    else await new Promise((f) => ctx.later(Math.max(2600, s.t[L].length * 46), () => f(0)))
    return me === wire
  }
  const choose = (list: [string, { en: string; 'pt-BR': string }, () => void, string?][]) => {
    const row = $('.q-sheet .q-row')
    row.innerHTML = list.map(([k, w, , c], i) => `<button type="button" class="${c ?? (i ? 'q-close' : 'q-b')}" data-k="${k}">${t(w)}</button>`).join('')
    row.hidden = false
    list.forEach(([k, , f]) => row.querySelector(`[data-k="${k}"]`)!.addEventListener('click', (e) => { e.stopPropagation(); f() }))
    row.querySelector<HTMLElement>('button')!.focus({ preventScroll: true })
  }
  const ring = (p: Phone) => {
    lay('line', `<div class="q-scene is-${p}">${SCENE[p]}</div><p class="q-talk" role="status">${t(UI.ring)}</p><div class="q-row" hidden></div>`)
    sheet.classList.add('is-call')
    oneThing(true)
    const me = ++wire
    if (hasSfx('telefone')) sfx('telefone', { vol: 0.22 })
    else for (const at of [0, 0.5]) note({ f: 425, dur: 0.38, vol: 0.03, at })
    focusEnd($('.q-talk'))
    const hang = () => {
      if (hasSfx('telefone-poe')) sfx('telefone-poe', { vol: 0.4 })
    }
    const after = () => {
      const left = PHONES.length > (her()?.calls.length ?? 4)
      choose(left ? [['o', UI.other, () => phones()], ['c', UI.plane, () => close(), 'q-close']] : [['c', UI.plane, () => close(), 'q-close']])
    }
    const not = () => {
      hang()
      ruleOut(p)
      sheet.classList.add('is-done')
      void talk(`not-${p}`)
      after()
    }
    // the room takes your word for it: the helicopters are already leaving when the person says it was not them
    const wrong = () => {
      const h = her() as Strayed | null
      const town = h?.busy ?? -1
      if (h && town >= 0) {
        h.gone[town] -= ASTRAY
        h.astray = [0, 1, 2].map((i) => (h.astray?.[i] ?? 0) + (i === town ? ASTRAY : 0))
      }
      ruleOut(p)
      stray = { km: TEL[p].km, till: performance.now() + 4200 }
      hush({ f: 240, to: 420, q: 0.7, dur: 1.1, vol: 0.12, attack: 0.3 })
      paint()
      void talk(`wrong-${p}`)
      choose([['s', UI.sorry, () => {
        hang()
        sheet.classList.add('is-done')
        void talk(town >= 0 ? 'astray' : 'astray-air')
        after()
      }]])
    }
    let missed = false
    ctx.later(1300, () => {
      if (me !== wire) return
      if (hasSfx('telefone-tira')) sfx('telefone-tira', { vol: 0.35 })
      sheet.classList.add('is-on')
      void talk(`tel-${p}`)
      choose([
        ['it', UI.it, () => {
          if (p !== 'light') return wrong()
          own = true
          find()
          void talk('found')
          choose([['t', UI.turnIt, () => {
            if (hasSfx('papel')) sfx('papel', { vol: 0.35 })
            sheet.classList.add('is-turned')
            void talk('tel-turn').then((ok) => {
              if (!ok) return
              void talk('no-change')
              choose([['c', UI.plane, () => close(), 'q-close']])
            })
            $('.q-sheet .q-row').hidden = true
            focusEnd($('.q-talk'))
          }]])
        }],
        ['bye', UI.bye, () => {
          if (p !== 'light') return not()
          // she said it without knowing it: whoever sits beside you was listening
          if (missed) return hang(), phones(p)
          missed = true
          void talk('speck')
        }],
      ])
    })
  }
  let own = false
  /** Where the helicopters are heading by mistake, on the map. */
  let stray: { km: number; till: number } | null = null
  // the envelope: the photograph came face down, and stays that way unless the visitor decides otherwise
  const peel = () => {
    const h = her()
    const late = h?.over === 'sat'
    lay('peel', `<div class="q-card"><div class="q-front"><canvas width="300" height="200" aria-hidden="true"></canvas></div><div class="q-verso" aria-hidden="true">${t(UI.verso)}</div></div><p tabindex="-1" role="status">${t(late ? UI.peelLater : UI.peelAsk)}</p><div class="q-row"><button type="button" class="q-close" data-n>${t(UI.peelNo)}</button><button type="button" class="q-b is-red" data-y>${t(UI.peelYes)}</button></div>`)
    oneThing(true)
    const g = sheet.querySelector('canvas')!.getContext('2d')!
    $('[data-n]').addEventListener('click', (e) => {
      e.stopPropagation()
      keep()
      if (late) noteDown()
      else {
        close()
        speak('kept')
      }
    })
    $('[data-y]').addEventListener('click', () => {
      const me = wire
      if (hasSfx('papel')) sfx('papel')
      // until this moment there is nothing on the other side: it is only drawn once it is being turned
      print(g)
      $('.q-card').classList.add('is-up')
      $('.q-sheet .q-row').hidden = true
      ctx.later(reduced ? 500 : 1050, () => {
        if (me !== wire) return
        // the chip needs a fraction of a second
        g.fillStyle = '#7f888d'
        for (let i = 0; i < 12; i++) { g.fillStyle = ['#7f888d', '#99a1a5', '#6b7479'][(i * 7) % 3]; g.fillRect(196 + (i % 4) * 9, 102 + Math.floor(i / 4) * 9, 9, 9) }
        hush({ f: 1400, to: 5200, q: 0.8, dur: 0.34, vol: 0.14 })
        const w = $('.q-sheet p')
        w.textContent = t(UI.saw)
        w.classList.add('is-loud')
        focusEnd(w)
        ctx.later(reduced ? 4600 : 3600, () => me === wire && lookYourself())
      })
    })
    $('.q-sheet p').focus({ preventScroll: true })
  }
  const plan = () => {
    lay('plan', `<h2>${t(UI.planH)}</h2><p>${t(UI.planP).replace('Tau-1', '<span class="q-nb">Tau-1</span>')}</p><div class="q-plan">${planArt}${(Object.keys(SPOT) as Exclude<Post, ''>[]).map((k) => `<button type="button" class="q-spot is-${k}" data-p="${k}" style="left:${SPOT[k][0]}%;top:${SPOT[k][1]}%" aria-pressed="${her()?.post === k}"><i aria-hidden="true"></i><span>${t(UI.spots[k])}</span></button>`).join('')}</div><div class="q-row">${back}</div>`)
    sheet.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((b) => b.addEventListener('click', () => {
      place(b.dataset.p as Post)
      close()
    }))
    sheet.querySelector<HTMLElement>('[data-p]')!.focus({ preventScroll: true })
  }
  /** What went wrong, or how it ended, written on a sheet beside the map. */
  const noteDown = () => {
    const h = her()
    if (!h?.over) return
    const o = h.over
    const at = clock(h.t, L)
    const w = UI.won
    if (h.home) {
      lay('note', `<div tabindex="-1" class="q-note is-won"><h2>${t(w.homeH)}</h2><p>${t(w.homeP)}</p><p>${t(w.homeQ)}</p><div class="q-row"><button type="button" class="q-b" data-burn>${t(w.burn)}</button>${h.kept ? '' : `<button type="button" class="q-close is-text" data-peel>${t(UI.peelYes)}</button>`}</div></div>`)
      $('[data-burn]').addEventListener('click', () => {
        if (hasSfx('fogo')) sfx('fogo')
        else hush({ f: 1800, to: 500, q: 0.5, dur: 1.4, vol: 0.14, attack: 0.3 })
        end()
      })
      sheet.querySelector('[data-peel]')?.addEventListener('click', peel)
    } else if (o === 'sat') {
      lay('note', `<div tabindex="-1" class="q-note is-won"><h2>${t(w.h)}</h2><p>${t(w.p)}</p><p class="q-log"><b>${t(w.log)}</b>${TOWNS.map((a) => `<span>${clock(a.at, L)} ${a.name}, ${t(UI.empty)}</span>`).join('')}<span><u>${clock(DOOR, L)} ${t(w.sat)}</u></span></p><div class="q-row"><button type="button" class="q-b" data-take>${t(w.take)}</button></div></div>`)
      $('[data-take]').addEventListener('click', takeHome)
    } else {
      const S = UI.lost
      let head = ''
      let why = ''
      let left = ''
      if (o.startsWith('town')) {
        const i = +o[4]
        head = t(S.town).replace('{t}', TOWNS[i].name)
        why = t(h.gone[i] === 0 ? S.none : i === 2 ? S.wet : S.part).replace('{h}', at).replace('{r}', clock(RAIN, L))
        const m = (h as Strayed).astray?.[i]
        if (m && h.gone[i] > 0) why += ` ${t(S.astray).replace('{m}', String(m))}`
        left = t(S.left)
      } else {
        const k = o as 'bridge' | 'road' | 'nobody' | 'early' | 'late' | 'nobag'
        head = t(S[k])
        why = t(S[`${k}P`])
        if (k !== 'bridge') left = t(S.after)
      }
      lay('note', `<div tabindex="-1" class="q-note"><h2>${head}</h2><p>${why}</p>${left ? `<p>${left}</p>` : ''}<div class="q-row"><button type="button" class="q-b" data-back>${t(UI.back).replace('{h}', clock(h.back, L))}</button><button type="button" class="q-close is-text" data-quit>${t(UI.quit)}</button></div></div>`)
      $('[data-back]').addEventListener('click', goBack)
      $('[data-quit]').addEventListener('click', hangUp)
    }
    focusEnd($('.q-note'))
    // a still picture has to be taken again, or the note lies over what it is about
    if (reduced) plane?.frame()
  }
  const coming = () => {
    lay('note', `<div tabindex="-1" class="q-note is-you"><h2>${t(UI.coming)}</h2><p>${t(UI.comingP)}</p><div class="q-row"><a class="q-b is-red" href="/files">${t(UI.leave)}</a></div></div>`)
    focusEnd($('.q-note'))
  }
  sheet.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.q-close:not([data-quit]):not([data-peel])')) {
      if (her()?.over) noteDown()
      else close()
    }
  })
  /** A button that came up while the keyboard was on the map: the next Tab goes to it, and not past the end of the game. */
  let fresh = false
  root.addEventListener('keydown', (e) => {
    const b = act.querySelector<HTMLElement>('button')
    if (e.key === 'Tab' && !e.shiftKey && fresh && b && !open && $('.q-map').contains(document.activeElement)) {
      e.preventDefault()
      fresh = false
      return b.focus({ preventScroll: true })
    }
    if (e.key === 'Escape' && open && open !== 'note') {
      e.stopPropagation()
      if (her()?.over) noteDown()
      else close()
    }
  })
  /** What is on the other side of the print: a landscape, and four pale pixels. */
  function print(g: CanvasRenderingContext2D) {
    const f = g.createLinearGradient(0, 0, 0, 200)
    f.addColorStop(0, '#cfd6d8'); f.addColorStop(0.5, '#e4e8e8'); f.addColorStop(1, '#d9e0e2')
    g.fillStyle = f
    g.fillRect(0, 0, 300, 200)
    g.fillStyle = '#8b979f'
    g.beginPath(); g.moveTo(0, 100); g.lineTo(46, 58); g.lineTo(82, 88); g.lineTo(140, 28); g.lineTo(196, 90); g.lineTo(236, 62); g.lineTo(300, 104); g.lineTo(300, 128); g.lineTo(0, 124); g.fill()
    g.fillStyle = '#f1f3f2'
    g.beginPath(); g.moveTo(140, 28); g.lineTo(118, 54); g.lineTo(132, 50); g.lineTo(141, 64); g.lineTo(152, 48); g.lineTo(166, 54); g.fill()
    g.fillStyle = '#3c4a45'
    for (let i = 0; i < 26; i++) {
      const px = i < 13 ? i * 7 : 214 + (i - 13) * 7
      const py = 142 + ((i * 37) % 22)
      g.beginPath(); g.moveTo(px - 4, py); g.lineTo(px + 4, py); g.lineTo(px, py - 15); g.fill()
    }
    g.fillStyle = '#f6f2e6'
    g.fillRect(213, 113, 3, 3); g.fillRect(213, 116, 3, 3)
  }
  /** The envelope: nobody has looked inside. */
  {
    const g = thumb.querySelector('canvas')!.getContext('2d')!
    g.fillStyle = '#c79a5e'
    g.fillRect(0, 0, 300, 200)
    g.fillStyle = '#d5ab70'
    g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 112); g.lineTo(300, 0); g.fill()
    g.strokeStyle = '#8f6a38'
    g.lineWidth = 3
    g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 112); g.lineTo(300, 0); g.moveTo(0, 200); g.lineTo(112, 92); g.moveTo(300, 200); g.lineTo(188, 92); g.stroke()
    g.fillStyle = '#b3231a'
    g.beginPath(); g.arc(150, 104, 22, 0, 7); g.fill()
    g.strokeStyle = '#f3eee1'
    g.lineWidth = 5
    g.beginPath(); g.ellipse(150, 104, 13, 7.5, 0, 0, 7); g.moveTo(138, 116); g.lineTo(162, 92); g.stroke()
  }
  thumb.addEventListener('click', peel)

  // ---------------------------------------------------------------- the map
  const towns = [...root.querySelectorAll<HTMLButtonElement>('.q-town')]
  towns.forEach((b, i) => b.addEventListener('click', () => {
    const h = her()
    if (!h || h.over || b.getAttribute('aria-disabled') === 'true') return
    if (h.busy >= 0) return speak('busy')
    if (send(i)) {
      if (hasSfx('caneta')) sfx('caneta')
      else hush({ f: 3400, to: 2100, q: 1.5, dur: 0.16, vol: 0.12 })
    }
  }))
  let key = ''
  let heard = 0
  const paint = () => {
    const h = her()
    const y = you()
    const mode = came >= 0 ? 'door' : sec >= 0 ? 'out' : !h && !y ? 'wait' : y ? 'you' : h!.home ? 'home' : h!.over === 'sat' ? 'sat' : h!.over ? 'lost' : 'run'
    const mem = mode === 'wait' ? whoSaw() + (kept() ? '|kept' : '') : ''
    if (root.dataset.m !== mode) {
      root.dataset.m = mode
      $('.q-map').inert = mode === 'wait' || mode === 'out'
    }
    // the plane has nothing more to show: its dark screen gives back the room
    const e = y && plane ? atYou(y) : -1
    if (root.classList.contains('is-glass') !== e >= 0) {
      root.classList.toggle('is-glass', e >= 0)
      if (e >= 0) {
        close(false)
        turn++
        queue = []
        line?.stop()
        talking = 0
        say.textContent = t(UI.glass)
        if (reduced) plane?.frame()
      }
    }
    if (e >= 0 && !reduced) {
      hearDoor(heard, e)
      heard = e
    }
    const seen = t(came >= 0 ? UI.inHouse : e >= 0 ? UI.inDesk : UI.picture)
    if ($('.q-view').getAttribute('aria-label') !== seen) $('.q-view').setAttribute('aria-label', seen)
    const tt = h ? smooth() : 0
    $('.q-clock').textContent = h ? clock(Math.min(tt, DOOR), L) : sec >= 0 ? clock(minuteAt(sec), L) : ''
    $('.q-dist').textContent = h ? (h.found && h.t < DOOR ? `${sayKm(FAR - kmAt(tt), L)}${L === 'en' ? ' to Ponta do Sal' : ' até Ponta do Sal'}` : '') : y ? `${sayKm(kmToYou(y), L)}${L === 'en' ? ' from this room' : ' desta sala'}` : ''
    const km = h?.home ? 0 : h ? kmAt(tt) : y ? Math.min(FAR, Math.max(0, (y.from - 640) / 0.9)) : 0
    root.style.setProperty('--at', String(X(km)))
    if (y) {
      // the line leaves the old one and comes down to this room
      const k = Math.min(1, y.t / 230)
      const x0 = X(km)
      $('.q-bend path').setAttribute('d', `M${x0} 50L${x0 + (9 - x0) * k} ${50 + 34 * k}`)
      towns.forEach((b) => { b.classList.remove('is-ask'); b.setAttribute('aria-disabled', 'true') })
    }
    if (h) {
      root.style.setProperty('--rain', String(Math.min(1, h.t / RAIN)))
      const p = pending(h)
      towns.forEach((b, i) => {
        const w = TOWNS[i]
        const full = h.gone[i] / w.need
        const past = h.t >= w.at
        const st = past ? 'past' : full >= 1 ? 'empty' : h.busy === i ? 'busy' : 'full'
        if (b.dataset.s !== st) b.dataset.s = st
        b.classList.toggle('is-ask', p === 'town' && st === 'full')
        b.setAttribute('aria-disabled', String(st !== 'full'))
        const lit = [...b.querySelectorAll('rect')]
        const off = Math.round(lit.length * full)
        lit.forEach((r, k) => r.classList.toggle('is-out', (k * 7) % lit.length < off))
        const words = st === 'past' ? t(UI.through) : st === 'empty' ? t(UI.empty) : st === 'busy' ? t(UI.going) : `${t(UI.needs)} ${w.need} ${t(UI.min)}\n${t(UI.there)} ${clock(w.at, L)}`
        const e = b.querySelector('small')!
        if (e.textContent !== words) e.textContent = words
      })
      const hx = X(h.busy >= 0 ? kmAt(TOWNS[h.busy].at) : h.post || h.t > 226 ? FAR - 140 : kmAt(Math.max(0, ...TOWNS.filter((w, i) => h.gone[i] >= w.need).map((w) => w.at))))
      // sent after the wrong person: they lift off, go some of the way and turn back
      if (stray && (performance.now() > stray.till || h.over)) stray = null
      const off = stray ? hx + (X(stray.km) - hx) * 0.45 : hx
      $('.q-heli').style.left = `${off}%`
      $('.q-heli').classList.toggle('is-low', !stray && (h.busy === 1 || (h.busy < 0 && Math.abs(hx - X(kmAt(TOWNS[1].at))) < 1)))
      root.classList.toggle('is-flying', h.busy >= 0 || !!stray)
      const e = $('.q-end span')
      const w = h.found ? WHO : t(UI.who)
      if (e.textContent !== w) e.textContent = w
      root.classList.toggle('is-found', h.found)
      thumb.hidden = !!h.over || !h.found || h.t < ENV || h.t >= BAG || !!h.kept
      if (open === 'line') sheet.style.setProperty('--run', String(along(kmAt(tt))))
      const k2 = `${p}|${h.post}|${h.bag}|${h.t >= DOOR && h.d >= 1}|${h.t < BAG}|${came >= 0}`
      if (k2 !== key) { key = k2; buttons(h, p) }
    } else {
      thumb.hidden = true
      const k2 = mode + mem
      if (k2 !== key) { key = k2; buttons(null, '') }
      if (mode === 'out') {
        const w = [...SAY].reverse().find(([at]) => at <= sec)![1]
        const e = act.querySelector('.q-lead')!
        if (e.textContent !== t(w)) { e.textContent = t(w); e.classList.remove('is-in'); void (e as HTMLElement).offsetWidth; e.classList.add('is-in') }
      }
    }
  }
  const buttons = (h: Her | null, p: string) => {
    const had = act.contains(document.activeElement)
    const b = (c: string, w: string, o = '') => `<button type="button" class="q-b ${c}" ${o}>${w}</button>`
    const k = kept()
    if (came >= 0) act.innerHTML = `<button type="button" class="q-close" data-past>${t(UI.skip)}</button>`
    else if (sec >= 0) act.innerHTML = `<p class="q-lead" role="status"></p><button type="button" class="q-close" data-skip>${t(UI.skip)}</button>`
    else if (!h && !you() && k) act.innerHTML = `<p class="q-lead">${t(UI.hung).replace('{h}', clock(k.t, L))}</p>${b('', t(UI.resume).replace('{h}', clock(k.t, L)), 'data-resume')}<button type="button" class="q-close" data-go>${t(UI.anew).replace('{h}', clock(HAND, L))}</button>`
    else if (!h) act.innerHTML = you() || first ? '' : `<p class="q-lead">${t(UI.after[whoSaw()])}</p>${b('', t(UI.again), 'data-go')}${root.classList.contains('no-gl') ? '' : `<button type="button" class="q-close" data-out>${t(UI.out)}</button>`}<p class="q-sub">${t(UI.stillness)}</p>`
    else if (p === 'over') act.innerHTML = ''
    else if (p === 'bag') act.innerHTML = h.bag ? `${b('is-red is-big', t(UI.now), 'data-bag')}${h.t < DOOR ? `<p class="q-tip">${t(UI.hold)}</p>` : ''}` : b('is-red is-big', t(UI.prep), 'data-bag')
    else act.innerHTML = p === 'town' ? `<p class="q-tip is-map">${t(UI.tap)}</p>` : p === 'who' ? b('', t(UI.phones), 'data-phones') : p === 'post' ? b('', t(UI.plan), 'data-plan') : h.post && h.t < BAG ? b('is-quiet', t(UI.planOk), 'data-plan') : ''
    fresh = !had && !!act.querySelector('button')
    if (had) (act.querySelector<HTMLElement>('button') ?? towns.find((x) => x.classList.contains('is-ask')))?.focus({ preventScroll: true })
  }
  act.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    if ('skip' in b.dataset) away(true)
    else if ('past' in b.dataset) {
      // the same press that gave the order must not also skip what came of it
      if (reduced || came > 0.7) gotIn()
    } else if ('resume' in b.dataset) pickUp()
    else if ('out' in b.dataset) play()
    else if ('go' in b.dataset) {
      // it comes up right under "Hang up": the second half of a double click must not lose the game
      if (performance.now() - hung < 700) return
      if (hasSfx('botao')) sfx('botao')
      setNote(KEPT, null)
      startHunt(HAND)
      plane?.frame()
      towns[0].focus({ preventScroll: true })
    } else if ('phones' in b.dataset) phones()
    else if ('plan' in b.dataset) plan()
    else if ('bag' in b.dataset) useBag()
  })
  $('.q-quit').addEventListener('click', hangUp)

  // ---------------------------------------------------------------- the weather, and what happens on the way
  const air: Record<string, Layer> = {}
  void ctx.entered.then(() => {
    if (gone) return
    for (const k of ['vento', 'chuva', 'mar']) air[k] = loop(k, 0)
  })
  let was = her()?.t ?? 0
  const beat = window.setInterval(() => {
    paint()
    const h = her()
    if (!h) return void air.vento?.set(0.12)
    if (!h.over) for (const [at, k, ok] of AT) if (at > was && at <= h.t && ok?.(h) !== false) speak(k)
    was = h.t
    air.vento?.set(h.t < 90 ? 0.22 : 0.08)
    air.chuva?.set(h.t > 200 && h.t < 256 ? 0.3 : 0)
    air.mar?.set(h.t > 268 ? 0.25 : 0)
  }, 200)
  const offs = [
    onHunt((what) => {
      const h = her()
      const [w, n] = what.split(':')
      if (w === 'send') {
        speak(n === '2' && h && h.t >= RAIN - 6 ? 'wet' : `send${n}`)
        if (h && !h.found && h.t < 20) { was = Math.max(was, 20); if (h.gone[2] < TOWNS[2].need && n !== '2') speak('rain'); speak('who') }
      } else if (w === 'clear' || w === 'pass') speak(what.replace(':', ''))
      else if (w === 'found') {
        // rung by the visitor: it is being said on the telephone. Otherwise the desk rang her
        if (!own) {
          if (open === 'line') close()
          speak('archive')
        }
        own = false
        queue = queue.filter((k) => k !== 'who')
        speak('where')
      } else if (w === 'post' && h) {
        speak(h.post === 'road' ? 'side' : h.post)
        speak('tall')
      } else if (w === 'bag') speak('ready')
      else if (w === 'home') {
        close(false)
        speak('home')
        plane?.frame()
        ctx.later(reduced ? 2000 : 5000, () => her()?.home && noteDown())
      }
      else if (w === 'door') speak('stoop')
      else if (w === 'back') {
        was = h?.t ?? 0
        // the minutes come back with the clock
        if (h) {
          delete (h as Strayed).astray
          delete (h as Strayed).shown
        }
        queue = []
        close()
        // the radio picks it up from there
        say.innerHTML = ''
        talking = 0
        turn++
        if (h) speak(h.t >= BAG ? 'light' : pending(h) === 'post' ? 'tall' : 'towns')
        plane?.frame()
      } else if (w === 'over' && h) {
        speak(h.over === 'sat' ? 'sat' : 'quiet')
        close(false)
        if (h.over === 'sat') {
          if (hasSfx('tecido')) sfx('tecido')
          else hush({ f: 900, to: 300, q: 0.8, dur: 0.5, vol: 0.2, attack: 0.05 })
          note({ f: 220, to: 147, dur: 3.2, vol: 0.04, type: 'triangle', attack: 0.6, at: 0.5 })
        }
        if (reduced) plane?.frame()
        if (inside(h) && plane) {
          paint()
          return arrive()
        }
        // first the picture, then the words
        ctx.later(reduced ? 2200 : 2600, () => her()?.over && !her()?.home && noteDown())
      }
      paint()
      // the note is gone with the button that was pressed
      if (w === 'back' && document.activeElement === document.body) act.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    }),
    onChase(() => {
      key = ''
      if (you()) {
        speak('turned')
        coming()
      } else if (!chased()) {
        turn++
        queue = []
        talking = 0
        line?.stop()
        say.innerHTML = ''
        close(false)
      }
      was = 0
      paint()
      if (!chased()) act.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
      if (reduced) plane?.frame()
    }),
  ]
  // the first visit opens on the way out, as soon as there is a picture and somebody to see it
  let first = !chased() && !kept() && !whoSaw() && !getNote('096.out', false)
  paint()
  if (first) void Promise.all([ready, ctx.entered]).then(() => {
    first = false
    key = ''
    if (gone) return
    if (plane) play()
    else paint()
  })
  // coming back to a hunt that went on without you
  if (you()) coming()
  else if (her()) comeBack()
  ctx.onEnd(() => {
    gone = true
    turn++
    // whoever only came in to look is not followed around the site
    const h = her()
    if (h && untouched(h) && !h.over) end()
    line?.stop()
    clearInterval(beat)
    offs.forEach((f) => f())
    close(false)
    plane?.stop()
    Object.values(air).forEach((a) => a.stop())
  })
}

const body = (L: Lang) => {
  const t = (k: { en: string; 'pt-BR': string }) => k[L]
  return `<section class="q" data-m="wait" aria-labelledby="q-h">
    <div class="q-view" role="img" aria-label="${esc(t(UI.picture))}"></div>
    <div class="q-over">
      <div class="q-head"><h1 id="q-h">SCP-096</h1><p class="q-num"><b class="q-clock"></b><span class="q-dist"></span></p>${reducedMotion() ? `<p class="q-still">${t(UI.still)}</p>` : ''}</div>
      <button type="button" class="q-thumb" hidden aria-label="${esc(t(UI.envelope))}"><canvas width="300" height="200" aria-hidden="true"></canvas></button>
      <p class="q-nogl" hidden>${t(UI.noGl)}</p>
      <div class="q-foot"><p class="q-say" role="status"></p><div class="q-act"></div></div>
      <div class="q-sheet" hidden></div>
    </div>
    <div class="q-map" inert role="group" aria-label="${esc(t(UI.map))}">${paper()}
      <i class="q-line" aria-hidden="true"></i><i class="q-ahead" aria-hidden="true"></i><i class="q-him" aria-hidden="true"></i>
      <svg class="q-bend" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d=""/></svg>
      <span class="q-cube" aria-hidden="true">${t(UI.cube)}</span>
      ${TOWNS.map((w, i) => `<button type="button" class="q-town is-${i}" style="left:${X(kmAt(w.at))}%" data-s="full">${lights(i)}<span><b>${w.name}</b><small></small></span></button>`).join('')}
      <span class="q-rain" aria-hidden="true" style="left:${X(kmAt(226))}%"><i></i><em>${t(UI.raining)} ${clock(RAIN, L)}</em></span>
      <span class="q-end" style="left:${X(FAR)}%"><svg viewBox="0 0 30 40" aria-hidden="true"><path d="M10 38 12 12h6l2 26zM10 12h10l-5-8z" fill="#fbf8ef" stroke="#14181b" stroke-width="2"/><path d="M11.4 20h7.2l.6 7h-8.4z" fill="#b3231a"/></svg><span></span></span>
      <span class="q-you" aria-hidden="true">${t(UI.you)}</span>
      <span class="q-heli" aria-hidden="true">${heli}</span>
      <button type="button" class="q-quit">${t(UI.quit)}</button>
    </div></section>`
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '096',
    body,
    mount,
    scene: (c, out, noise) => {
      // the room: a fan somewhere, and the hiss of an open channel
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'bandpass'
      f.frequency.value = 420
      f.Q.value = 1.2
      g.gain.value = 0.035
      const l = c.createOscillator()
      const m = c.createGain()
      l.frequency.value = 0.07
      m.gain.value = 200
      l.connect(m).connect(f.frequency)
      n.connect(f).connect(g).connect(out)
      n.start()
      l.start()
      return { nodes: [n, l] }
    },
    file: FILE,
    ours: OURS,
  })
}
export type { You }
