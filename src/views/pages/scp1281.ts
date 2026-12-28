// SCP-1281: a probe that is part animal, stranded beyond the planets, tries to deliver a message. Thinking heats its head,
// nothing cools it any more, and it goes out in the middle of the sentence. All there is to do is to say little, let go of
// the button and stay quiet until the lights come back. After every silence it is the probe that speaks first.
import './scp1281.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { cap } from '../../ui/captions'
import { hush, note, type SceneBuilder } from '../../audio/sound'
import { sfx, voice, type Line, type SfxOpt } from '../../audio/samples'
import { Time } from '../scene-time'
import { ease, mix } from '../tapes/kit'
import { makeScene, type Glow } from './scp1281-scene'
import { FILE, HERE, LOG, OURS, POST, SHE, T, US, type Post, type She, type Us } from './scp1281-lines'

/** dark: nothing said yet. her: it speaks. you: the notebook has a line. pick: it has two. wait: it is cooling. over: after
 *  the end. kept: years later, at the outpost. */
type State = 'dark' | 'her' | 'you' | 'pick' | 'wait' | 'quiet' | 'over' | 'kept'
/** What the visitor said to "Master?". The 0: and then nothing when it asked if it had done well. */
type Said = 'yes' | 'people' | 'none' | 'yes0' | 'people0'
const SAID = '1281.said'
const SENT = '1281.sent'
/** Seconds the button takes to say one word. */
const WORD = 0.36
const HOURS = [4, 7, 10.4]
const PEAK = [60, 70, 85]

// ---------------------------------------------------------------- the air of the post: a carrier that opens with the button,
// and a low tone that is the temperature of the bulge. Both belong to the page's scene, so they end with it.
let air: { set(hiss: number, heat: number): void } | null = null
const scene: SceneBuilder = (c, out, noise) => {
  const n = noise()
  n.loop = true
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 1900
  f.Q.value = 0.5
  const h = c.createGain()
  h.gain.value = 0
  n.connect(f).connect(h).connect(out)
  const o = c.createOscillator()
  const o2 = c.createOscillator()
  const l = c.createBiquadFilter()
  l.type = 'lowpass'
  l.frequency.value = 240
  const v = c.createGain()
  v.gain.value = 0
  o.type = 'triangle'
  o.frequency.value = 48
  o2.frequency.value = 96.6
  o.connect(l)
  o2.connect(l)
  l.connect(v).connect(out)
  n.start()
  o.start()
  o2.start()
  air = {
    set(hiss, heat) {
      const t = c.currentTime
      h.gain.setTargetAtTime(hiss, t, 0.05)
      v.gain.setTargetAtTime(heat * 0.16, t, 0.25)
      o.frequency.setTargetAtTime(48 + heat * 40, t, 0.3)
      o2.frequency.setTargetAtTime(96.6 + heat * 80, t, 0.3)
    },
  }
  return { nodes: [n, o, o2], end: () => (air = null) }
}

/** No more than eight words at a time: whole sentences while they fit, then commas, then the middle. */
const split = (s: string): string[] => {
  const len = (q: string) => q.split(' ').length
  const out: string[] = []
  for (const one of (s.match(/[^.?!]+[.?!]+/g) ?? [s]).map((q) => q.trim())) {
    if (len(one) <= 8) {
      const last = out[out.length - 1]
      if (last && len(last) + len(one) <= 8) out[out.length - 1] = `${last} ${one}`
      else out.push(one)
      continue
    }
    const w = one.split(' ')
    const mid = w.length / 2
    const comma = w.map((q, i) => (/,$/.test(q) ? i + 1 : 0)).filter((i) => i && i <= 8 && w.length - i <= 8).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0]
    const at = comma ?? Math.ceil(mid)
    out.push(w.slice(0, at).join(' '), w.slice(at).join(' '))
  }
  return out
}

/** What a tape of each talk holds, in order: '>' is the voice of the post. */
const talk = (n: number, said: Said): string[] => {
  if (n === 0) return ['hurt', '>people', 'halt1']
  if (n === 1) return ['where', '>sol', 'long', '>turns', 'masters', '>no', 'halt2']
  if (n === 2) return ['home', '>moved', 'back', '>what', 'lost', '>only', 'halt3']
  if (n === 3) return ['m1', 'm2', 'm3', 'm4', 'm5', 'm6']
  const end = { yes: ['>yes', 'well', '>well'], yes0: ['>yes', 'well', 'guess'], people: ['>still', 'people', '>well'], people0: ['>still', 'people', 'guess'], none: ['guess'] }[said]
  return ['good', '>was', 'tired', 'master', ...end, 'done']
}

function mount(ctx: PageCtx, keep: { step: number; said: Said }) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const room = $('.hg-room')
  const box = $('.hg-box')
  const desk = $('.hg-desk')
  const sayP = $('.hg-say p')
  const sr = $('.hg-sr')
  const postP = $('.hg-from')
  const btn = $<HTMLButtonElement>('.hg-b')
  const logO = $('.hg-log')
  const linesD = $('.hg-lines')
  const acts = $('.hg-acts')
  const paper = $('.hg-paper')
  const strip = $<HTMLCanvasElement>('.hg-strip canvas')
  const hands = [...main.querySelectorAll<SVGElement>('.hg-clock [data-h]')]
  const view = makeScene($<HTMLCanvasElement>('.hg-out'), reduced)
  const T0 = new Time()

  let alive = true
  let st: State = 'dark'
  let base: Glow = 'off'
  let light = 0.42
  let open = false
  let latched = false
  let shut = 0
  let since = 0
  let held = 0
  let warned = false
  /** Seconds the clock on the wall has jumped ahead. */
  let ahead = 0
  let run = 0
  const born = new Date()

  const go = (s: State) => {
    st = s
    root.dataset.st = s
  }
  const tell = (s: string) => (sr.textContent = s)
  const stops = new Set<() => void>()
  const fx = (n: string, o?: SfxOpt) => {
    const off = sfx(n, o)
    stops.add(off)
    ctx.later(6000, () => stops.delete(off))
  }

  // ------------------------------------------------ the notebook
  const log = (t: Text) => {
    logO.querySelectorAll('li').forEach((e) => e.classList.remove('is-new'))
    logO.insertAdjacentHTML('beforeend', `<li class="is-new">${esc(t[L])}</li>`)
    while (logO.children.length > 3) logO.firstElementChild!.remove()
    fx('caneta', { vol: 0.22 })
  }
  let lines: Us[] = []
  let pick = -1
  let prog = 0
  const words = (k: Us) => US[k][L].split(' ')
  const paintLines = () => {
    linesD.innerHTML = lines.map((k, i) => `<button type="button" class="hg-line" data-i="${i}"${lines.length > 1 ? ` aria-pressed="${i === pick}"` : ' tabindex="-1"'}>${words(k).map((w) => `<span>${esc(w)}</span>`).join(' ')}</button>`).join('')
  }
  const ink = () => linesD.querySelectorAll('.hg-line').forEach((b, i) => {
    b.classList.toggle('is-on', i === pick && lines.length > 1)
    if (lines.length > 1) b.setAttribute('aria-pressed', String(i === pick))
    b.querySelectorAll<HTMLElement>('span').forEach((s, j) => s.style.setProperty('--p', i === pick ? Math.max(0, Math.min(1, prog - j)).toFixed(2) : '0'))
  })
  const choose = (i: number) => {
    if (lines.length < 2 || i === pick) return
    pick = i
    prog = 0
    ink()
    note({ f: 640, dur: 0.05, vol: 0.02 })
  }

  // ------------------------------------------------ the colleague, on the intercom
  let postAt = 0
  const post = (k: Post, aloud = true) => {
    clearTimeout(postAt)
    postP.innerHTML = `<b>${T.post[L]}</b> ${esc(POST[k][L])}`
    postP.classList.add('is-on')
    if (aloud) void voice(`1281.post.${k}`).then((v) => !alive && v.stop())
    postAt = ctx.later(5200, () => postP.classList.remove('is-on'))
  }

  // ------------------------------------------------ the button
  /** Where the post has already spoken up about the hand on the button: there it only shows the words again. */
  const taught = new Set<State>()
  /** At once, since there is nothing on the button that says to hold it. Over its voice the button is let go of; with our sentence unfinished, or in the dark after a light touch, it is held. */
  const teach = () => {
    const k = st === 'her' ? 'letgo' : st === 'dark' ? performance.now() - since < 500 && 'hold' : (st === 'you' || st === 'pick') && pick >= 0 && Math.floor(prog + 0.35) < words(lines[pick]).length && 'hold'
    if (!k) return
    post(k, !taught.has(st))
    taught.add(st)
  }
  const press = () => {
    if (shut) shut = (clearTimeout(shut), 0)
    if (open || !alive) return
    open = true
    since = performance.now()
    held = 0
    warned = false
    postP.classList.remove('is-on')
    btn.classList.add('is-down')
    btn.setAttribute('aria-pressed', 'true')
    fx('botao', { vol: 0.4 })
    if (st === 'pick' && pick < 0) linesD.classList.add('is-ask')
  }
  const release = () => {
    if (!open) return
    // the shortest tap is still a tap: the lights have time to answer it
    const more = 170 - (performance.now() - since)
    if (!latched && more > 0 && alive) return void (shut ||= ctx.later(more + 5, () => ((shut = 0), !latched && release())))
    teach()
    open = latched = false
    btn.classList.remove('is-down')
    btn.setAttribute('aria-pressed', 'false')
    linesD.classList.remove('is-ask')
    fx('botao', { vol: 0.25, rate: 1.2 })
  }
  const grip = (e: PointerEvent) => {
    if (e.button) return
    const el = e.currentTarget as HTMLElement
    const line = (e.target as HTMLElement).closest<HTMLElement>('.hg-line')
    if (el === linesD && !line) return
    if (line) choose(Number(line.dataset.i))
    el.setPointerCapture(e.pointerId)
    if (latched) return release()
    press()
  }
  let touched = -1e4
  for (const el of [btn, linesD]) {
    el.addEventListener('pointerdown', grip)
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(k, () => ((touched = performance.now()), !latched && release()))
    el.addEventListener('contextmenu', (e) => e.preventDefault())
    // a click that no finger and no key made comes from assistive technology: it opens, and the next one closes
    el.addEventListener('click', (e) => {
      if (e.detail || performance.now() - touched < 600) return
      const line = (e.target as HTMLElement).closest<HTMLElement>('.hg-line')
      if (line) choose(Number(line.dataset.i))
      if (el === linesD && !line) return
      flip()
    })
  }
  const flip = () => {
    if (open) return release()
    press()
    latched = true
  }
  /** Keys talk when the focus is on the radio, on the notebook's lines or nowhere in particular. */
  const mine = () => {
    const a = document.activeElement as HTMLElement | null
    if (document.querySelector('dialog[open], .gate:not([hidden]), .mn-p:not([hidden])') || scrollY > innerHeight * 0.6) return false
    return !a || a === document.body || a === btn || a.classList.contains('hg-line') || a.id === 'main' || a === room
  }
  const down = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !mine()) return
    const a = document.activeElement as HTMLElement
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (e.repeat) return
      room.classList.remove('is-hand')
      if (a?.classList.contains('hg-line')) choose(Number(a.dataset.i))
      if (e.key === 'Enter') flip()
      else if (latched) release()
      else press()
    }
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && lines.length > 1) {
      e.preventDefault()
      choose(pick < 0 ? (e.key === 'ArrowUp' ? lines.length - 1 : 0) : (pick + (e.key === 'ArrowUp' ? lines.length - 1 : 1)) % lines.length)
      tell(US[lines[pick]][L])
    }
  }
  const up = (e: KeyboardEvent) => e.key === ' ' && open && !latched && (e.preventDefault(), release())
  const away = () => release()
  const hidden = () => document.hidden && release()
  addEventListener('keydown', down)
  addEventListener('keyup', up)
  addEventListener('blur', away)
  document.addEventListener('visibilitychange', hidden)
  room.addEventListener('pointerdown', () => room.classList.add('is-hand'))

  // ------------------------------------------------ its voice
  let line: Line | null = null
  let turn = 0
  /** The part of the last line that waits for an answer. It stays, dim, until the answer is given. */
  let asked = ''
  const quiet = () => {
    turn++
    line?.stop()
    line = null
  }
  /** Shows and plays one line. Comes back true when somebody pressed the button over it. */
  const utter = async (time: Time, key: She, o: { gap: number; lost?: number; tape?: boolean; each?: (k: number) => void }): Promise<boolean> => {
    quiet()
    const me = turn
    const text = SHE[key][L]
    tell(`${T.it[L]}: ${text}`)
    asked = ''
    let v: Line | null = null
    const far = /^m\d$/.test(key)
    void voice(`1281.${key}`, { through: o.tape ? 'tape' : far ? 'far' : 'radio' }).then((l) => {
      if (!alive || me !== turn) return l.stop()
      line = v = l
    })
    // the voice, when there is one, sets the pace of the words
    let late = 0
    await time.frames((dt) => !!v || (late += dt) > 0.6)
    const parts = split(text)
    const all = text.split(' ').length
    const gap = (v as Line | null)?.on ? Math.max(0.16, (v as unknown as Line).seconds / all) : o.gap
    const on = !!(v as Line | null)?.on
    // what the static ate: never the first word nor the last
    const gone = new Set(Array.from({ length: o.lost ?? 0 }, (_, i) => 1 + ((i * 3 + 1) % Math.max(1, all - 2))).filter((i) => i > 0 && i < all - 1))
    let n = 0
    for (const part of parts) {
      const w = part.split(' ')
      sayP.className = ''
      if (part.includes('?') || !asked.includes('?')) asked = part
      sayP.innerHTML = w.map((q, i) => `<span${gone.has(n + i) ? ' class="is-lost"' : ''}>${esc(q)}</span>`).join(' ')
      const els = [...sayP.querySelectorAll('span')]
      const rest = on ? 0.5 : 0.95 + part.length * 0.032
      let t = 0
      let shown = 0
      const cut = { yes: false }
      await time.frames((dt) => {
        if (open && !o.tape) return (cut.yes = true)
        t += dt
        while (shown < w.length && t >= shown * gap) {
          els[shown].classList.add('is-in')
          if (gone.has(n + shown)) hush({ f: 1700, q: 0.6, dur: 0.3, vol: 0.05 })
          shown++
          o.each?.((n + shown) / all)
        }
        return t > w.length * gap + rest
      })
      if (cut.yes) {
        quiet()
        sayP.classList.add('is-over')
        return true
      }
      n += w.length
    }
    return false
  }
  const clear = () => {
    sayP.className = 'is-out'
  }
  /** It speaks, and says it again from the start if we talked over it. */
  const say = async (key: She, gap: number, whole = false) => {
    for (let lost = 0; ; lost++) {
      go('her')
      base = 'talk'
      if (!(await utter(T0, key, { gap, lost: whole ? 0 : Math.min(2, lost) }))) break
      tell(T.over[L])
      await T0.frames(() => !open)
      clear()
      base = 'idle'
      await T0.wait(700)
    }
    base = 'idle'
  }
  /** Our turn. Gives back the line that was said, or -1 when nobody said anything for `secs`. */
  const ask = async (keys: Us[], secs = 0): Promise<number> => {
    lines = keys
    pick = keys.length > 1 ? -1 : 0
    prog = 0
    paintLines()
    ink()
    if (asked) (sayP.textContent = asked), (sayP.className = 'is-kept')
    else clear()
    go(keys.length > 1 ? 'pick' : 'you')
    tell(`${T.yours[L]}: ${keys.map((k) => US[k][L]).join(' / ')}`)
    let idle = 0
    let nudged = false
    let out = -1
    await T0.frames((dt) => {
      if (open) {
        idle = 0
        if (pick < 0) return
        const was = Math.floor(prog)
        prog = Math.min(words(keys[pick]).length, prog + dt / WORD)
        if (Math.floor(prog) > was) {
          note({ f: 430 + (Math.floor(prog) % 3) * 26, dur: 0.1, vol: 0.016, type: 'triangle' })
          help.ok()
        }
        ink()
        return
      }
      if (prog % 1) {
        // most of a word is the word, and the start of one is nothing
        prog = Math.floor(prog + 0.35)
        if (!prog) help.miss()
        ink()
      }
      if (pick >= 0 && prog >= words(keys[pick]).length) {
        out = pick
        return true
      }
      idle += dt
      if (secs && !nudged && idle > secs * 0.45 && keys.length > 1) {
        nudged = true
        post('pick')
      }
      return secs > 0 && idle > secs
    })
    lines = []
    linesD.innerHTML = ''
    clear()
    if (out >= 0) logO.insertAdjacentHTML('beforeend', `<li class="is-us">${T.you[L]}: ${esc(US[keys[out]][L])}</li>`)
    while (logO.children.length > 3) logO.firstElementChild!.remove()
    go('quiet')
    return out
  }
  /** A question and its answer. Whoever says it again gets the same question again. */
  const round = async (q: She, a: Us, gap: number) => {
    for (let n = 0; ; n++) {
      await say(q, gap)
      await ask([a])
      let t = 0
      let more = false
      await T0.frames((dt) => ((t += dt), open && (more = true), !open && t > 1.25))
      if (!more || n > 1) return
    }
  }

  // ------------------------------------------------ heat, and silence
  const heatTo = (to: number, secs: number) => {
    const from = view.temp
    let k = 0
    T0.also(T0.frames((dt) => {
      k = Math.min(1, k + dt / secs)
      view.temp = mix(from, to, k)
      return k >= 1
    }))
  }
  /** It hears that we are not the masters, tries to remember, and goes out before the end of the sentence. */
  const halt = async (key: She, n: number) => {
    go('her')
    base = 'gather'
    view.k = 0
    const from = view.temp
    const goes = T0.frames((dt) => {
      view.k = Math.min(1, view.k + dt / 6.4)
      view.temp = mix(from, PEAK[n], ease(view.k))
      if (n) view.scar = Math.max(view.scar, mix(n === 1 ? 0 : 0.5, n === 1 ? 0.5 : 1, span01(view.k, 0.6, 1)))
      return view.k >= 1
    })
    T0.also(goes)
    await utter(T0, key, { gap: 0.62 })
    await goes
    quiet()
    base = 'off'
    view.caps.fill(0)
    sayP.className = 'is-cut'
    note({ f: 120, to: 38, dur: 0.9, vol: 0.06 })
    cap({ en: 'every light goes out', 'pt-BR': 'todas as luzes se apagam' })
    log([LOG.out1, LOG.out2, LOG.out3][n])
    tell(T.gone[L])
    light = 0.5
    await T0.wait(900)
    clear()
  }
  let calls = 0
  /** Nothing to do, and that is the thing to do. Every call makes it warmer and the wait longer. */
  const silence = async (hours: number, secs: number, cool = true) => {
    go('wait')
    const all = reduced ? Math.min(5, secs) : secs
    let left = all
    let was = false
    let told = false
    let crack = 0.6
    if (reduced) ahead += hours * 3600
    else run = (hours * 3600) / all
    await T0.frames((dt) => {
      if (open) {
        if (!was) {
          calls++
          view.temp += cool ? 1 : 0
          left = Math.min(15, left + 2.2)
          tell(T.hurtW[L])
          if (!told) post('cool')
          told = true
        }
        was = true
        run = 0
        return
      }
      if (was && !reduced) run = (hours * 3600) / all
      was = false
      left -= dt
      if (cool) view.temp += (50 - view.temp) * Math.min(1, (dt * 1.7) / Math.max(0.25, left))
      // the ice coming back
      if (cool && view.temp > 50.6 && 1 - left / all > crack) {
        crack += 0.17
        fx('gelo', { vol: 0.12, rate: 1.3 })
      }
      return left <= 0
    })
    run = 0
    if (cool) view.temp = 50
    light = 0.78
    view.caps[6] = 1
    note({ f: 784, dur: 1.2, vol: 0.014, attack: 0.3 })
    tell(T.back[L])
    await T0.wait(1300)
    base = 'idle'
    await T0.wait(900)
  }

  // ------------------------------------------------ the end
  const lights = async () => {
    base = 'last'
    view.k = 0
    tell(T.last[L])
    const from = view.temp
    const marked = view.scar
    const secs = reduced ? 3 : 11
    await T0.frames((dt) => {
      view.k = Math.min(1, view.k + dt / secs)
      const k = view.k
      for (let i = 0; i < 7; i++) if (k > 0.1 + i * 0.125 + (i === 6 ? 0.06 : 0)) view.caps[i] = 0
      view.temp = mix(from, 50, ease(k))
      view.scar = marked * (1 - span01(k, 0.55, 1))
      return k >= 1
    })
    base = 'off'
    light = 0.6
    log(LOG.end)
    cap({ en: 'silence', 'pt-BR': 'silêncio' })
  }
  const sheet = async (said: Said) => {
    const bad = said.startsWith('yes')
    const day = new Date().toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR')
    paper.innerHTML = `<h2>${(bad ? T.leaveH : T.rotaH)[L]}</h2><dl>${(bad ? T.leave : T.rota).map(([a, b]) => `<div><dt>${esc(a[L])}</dt><dd>${esc(b[L])}</dd></div>`).join('')}</dl><p class="hg-stamp">${T.by[L]}<br>${day}</p><button type="button" class="hg-t">${T.put[L]}</button>`
    paper.hidden = false
    fx('papel', { vol: 0.5 })
    ctx.later(reduced ? 200 : 900, () => (paper.classList.add('is-stamped'), fx('carimbo', { vol: 0.5 })))
    focusEnd(paper)
    await new Promise<void>((ok) => paper.querySelector('button')!.addEventListener('click', () => ok(), { once: true }))
    if (!alive) return
    fx('papel', { vol: 0.35 })
    paper.hidden = true
    btn.focus({ preventScroll: true })
  }
  const dist = () => {
    const at = getNote<number>(SENT, 0)
    if (!at) return ''
    const km = Math.max(0, (Date.now() - at) / 1000) * 299792.458
    const f = (v: number, d = 0) => v.toLocaleString(L === 'en' ? 'en' : 'pt-BR', { maximumFractionDigits: d })
    const n = km < 1e6 ? `${f(Math.round(km / 1000) * 1000)} km` : km < 1e9 ? `${f(km / 1e6, 1)} ${L === 'en' ? 'million km' : km < 1.95e6 ? 'milhão de km' : 'milhões de km'}` : km < 1e12 ? `${f(km / 1e9, 1)} ${L === 'en' ? 'billion km' : km < 1.95e9 ? 'bilhão de km' : 'bilhões de km'}` : `${f(km / 1e12, 1)} ${L === 'en' ? 'trillion km' : km < 1.95e12 ? 'trilhão de km' : 'trilhões de km'}`
    return T.far[L].replace('{n}', n)
  }
  const farP = $('.hg-far')
  /** The button after everything: three seconds of it, without a word, turn the dish and leave. */
  const last = async () => {
    acts.innerHTML = `<button type="button" class="hg-t is-low" data-a="again">${T.again[L]}</button>`
    let k = getNote<number>(SENT, 0) ? 1 : 0
    if (k) view.dish = 1
    else log(LOG.works)
    let told = 0
    let next = 0
    await T0.frames((dt) => {
      if (k < 1) {
        k = open ? Math.min(1, k + dt / 3) : Math.max(0, k - dt / 2)
        view.dish = k
        room.style.setProperty('--send', k.toFixed(3))
        if (k >= 1) {
          setNote(SENT, Date.now())
          view.sent = 0
          log(LOG.sent)
          tell(T.turned[L])
          for (const [f, at] of [[523, 0], [784, 0.32]]) note({ f, dur: 1.5, vol: 0.03, at, attack: 0.05 })
          cap({ en: 'one clear tone', 'pt-BR': 'um tom limpo' })
        }
      } else if ((next -= dt) <= 0) {
        next = 1
        farP.textContent = dist()
        if (!told++) farP.hidden = false
      }
    })
  }

  // ------------------------------------------------ the five talks
  const play = async (from: number) => {
    const step = (n: number) => (keep.step = n)
    if (from > 0) {
      light = 0.78
      base = 'idle'
      view.caps[6] = 1
      if (from > 2) view.scar = from > 3 ? 1 : 0.5
      if (from > 4) view.caps.fill(1), (view.temp = 72)
    } else {
      go('dark')
      log(LOG.first)
      tell(T.dark[L])
      await T0.frames(() => open)
      tell(T.answer[L])
      light = 0.6
      await T0.frames(() => !open)
      tell(T.fade[L])
      // whoever tries again sees them answer again; whoever waits finds out that somebody is there
      let t = 0
      await T0.frames((dt) => (t += dt) > 4 || open)
      await T0.frames(() => !open)
      view.caps[6] = 1
      light = 0.78
      await T0.wait(1500)
    }
    if (from < 2) {
      step(1)
      await round('hurt', 'people', 0.7)
      await halt('halt1', 0)
      step(2)
      await silence(HOURS[0], 8)
      log(LOG.in1)
    }
    if (from < 3) {
      step(2)
      heatTo(53, 14)
      T0.also(star())
      await round('where', 'sol', 0.56)
      await round('long', 'turns', 0.56)
      await round('masters', 'no', 0.56)
      await halt('halt2', 1)
      step(3)
      await silence(HOURS[1], 10)
      log(LOG.in2)
    }
    if (from < 4) {
      step(3)
      heatTo(55, 20)
      await round('home', 'moved', 0.46)
      await round('back', 'what', 0.46)
      await round('lost', 'only', 0.5)
      await halt('halt3', 2)
      step(4)
      await silence(HOURS[2], 12)
      log(LOG.in3)
    }
    if (from < 5) {
      // the fourth: it asks nothing. The words are somebody else's, and the button lies on the desk
      step(4)
      clear()
      await T0.wait(900)
      heatTo(72, 60)
      room.classList.add('is-told')
      for (let i = 0; i < 6; i++) {
        await say(`m${i + 1}` as She, 0.4, true)
        view.caps[i] = 1
        note({ f: [392, 440, 494, 587, 659, 784][i], dur: 1.6, vol: 0.014, attack: 0.25 })
        clear()
        await T0.wait(reduced ? 900 : 1500)
      }
      room.classList.remove('is-told')
      log(LOG.msg)
      base = 'off'
      view.caps.fill(0.35)
      step(5)
      await silence(0.25, 6, false)
      view.caps.fill(1)
    }
    if (from < 6) {
      step(5)
      heatTo(80, 40)
      await round('good', 'was', 0.44)
      await say('tired', 0.5)
      clear()
      await T0.wait(1500)
      await say('master', 0.6)
      const a = await ask(['yes', 'still'], 35)
      let said: Said = a === 0 ? 'yes' : a === 1 ? 'people' : 'none'
      if (a >= 0) {
        await T0.wait(1100)
        await say(a ? 'people' : 'well', 0.5)
        if ((await ask(['well'], 35)) < 0) said = a ? 'people0' : 'yes0'
      }
      keep.said = said
      setNote(SAID, said)
      await T0.wait(1000)
      if (said === 'none' || said.endsWith('0')) await say('guess', 0.56)
      await say('done', 0.7)
      go('quiet')
      ctx.later(2600, clear)
      step(6)
      await lights()
      await T0.wait(reduced ? 1200 : 3200)
      post('home')
      await T0.wait(3600)
    } else {
      view.temp = 50
      view.scar = 0
      view.caps.fill(0)
      base = 'off'
      light = 0.6
    }
    go('over')
    if (from < 7) await sheet(keep.said)
    if (!alive) return
    step(7)
    await last()
  }
  /** The star gets a little brighter when it is asked about. */
  const star = async () => {
    for (const to of [1, 0.35]) {
      const from = view.star
      let k = 0
      await T0.frames((dt) => {
        k = Math.min(1, k + dt / 3)
        view.star = mix(from, to, ease(k))
        return k >= 1
      })
      await T0.wait(9000)
    }
  }

  // ------------------------------------------------ years later
  let tape: Time | null = null
  const stopTape = () => {
    tape?.stop()
    tape = null
    quiet()
    clear()
    base = 'off'
    acts.querySelectorAll('.is-on').forEach((e) => (e.classList.remove('is-on'), e.setAttribute('aria-pressed', 'false')))
  }
  const hear = async (n: number) => {
    const t = (tape = new Time())
    const b = acts.querySelector<HTMLElement>(`[data-n="${n}"]`)!
    b.classList.add('is-on')
    b.setAttribute('aria-pressed', 'true')
    fx('fita-entra', { vol: 0.3 })
    await t.wait(500)
    for (const k of talk(n, getNote<Said>(SAID, 'none'))) {
      if (k[0] === '>') {
        quiet()
        const s = US[k.slice(1) as Us][L]
        sayP.className = 'is-you'
        sayP.innerHTML = `<span class="is-in">${T.you[L]}: ${esc(s)}</span>`
        tell(sayP.textContent!)
        await t.wait(1300 + s.length * 34)
      } else await utter(t, k as She, { gap: 0.4, tape: true })
    }
    fx('fita-sai', { vol: 0.25 })
    stopTape()
  }
  const kept = async () => {
    go('kept')
    view.kept = true
    light = 0.8
    view.light = 0.8
    refit()
    logO.innerHTML = `<li>${esc(T.kept[L])}</li>`
    tell(T.kept[L])
    T0.also(last())
    acts.insertAdjacentHTML('afterbegin', `<div class="hg-tapes" role="group" aria-label="${T.tapes[L]}"><span aria-hidden="true">${T.tapes[L]}</span><div>${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="hg-k" data-n="${n - 1}" aria-pressed="false" aria-label="${T.tape[L].replace('{n}', String(n))}">${n}</button>`).join('')}</div></div>`)
  }
  acts.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (!b) return
    if (b.dataset.a === 'again') {
      keep.step = 0
      keep.said = 'none'
      return restart()
    }
    const on = b.classList.contains('is-on')
    stopTape()
    if (!on) hear(Number(b.dataset.n)).catch(() => {})
  })

  // ------------------------------------------------ every frame
  const trace: number[] = Array.from({ length: 200 }, () => 50)
  let pen = 0
  const pg = strip.getContext('2d')!
  const chart = () => {
    const w = strip.clientWidth
    const h = strip.clientHeight
    const d = Math.min(2, devicePixelRatio || 1)
    if (strip.width !== Math.round(w * d)) (strip.width = Math.round(w * d)), (strip.height = Math.round(h * d))
    pg.setTransform(d, 0, 0, d, 0, 0)
    pg.fillStyle = '#dfe9ec'
    pg.fillRect(0, 0, w, h)
    const y = (k: number) => h - 9 - ((k - 48) / 42) * (h - 18)
    pg.font = "600 14px 'Sofia Sans', sans-serif"
    pg.textBaseline = 'middle'
    for (const k of [50, 60, 70, 80]) {
      pg.fillStyle = 'rgb(40 74 98 / 0.22)'
      pg.fillRect(28, Math.round(y(k)), w - 28, 1)
      if (h > 90 || k === 50 || k === 70) (pg.fillStyle = '#2c4a60'), pg.fillText(String(k), 6, Math.min(h - 9, y(k)))
    }
    const n = Math.min(trace.length, Math.floor((w - 40) / 1.6))
    pg.strokeStyle = '#d9541e'
    pg.lineWidth = 2.6
    pg.lineJoin = 'round'
    pg.beginPath()
    for (let i = 0; i < n; i++) pg.lineTo(w - 12 - (n - 1 - i) * 1.6, y(trace[trace.length - n + i]))
    pg.stroke()
    pg.fillStyle = '#17293a'
    pg.beginPath()
    const Y = y(trace[trace.length - 1])
    pg.moveTo(w - 12, Y)
    pg.lineTo(w, Y - 6)
    pg.lineTo(w, Y + 6)
    pg.fill()
  }
  const clock = () => {
    const s = born.getHours() * 3600 + born.getMinutes() * 60 + born.getSeconds() + ahead
    hands[0].setAttribute('transform', `rotate(${((s / 43200) * 360) % 360} 50 50)`)
    hands[1].setAttribute('transform', `rotate(${((s / 3600) * 360) % 360} 50 50)`)
  }
  let raf = 0
  let then = performance.now()
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    if (scrollY > innerHeight || document.hidden) return
    ahead += dt * (1 + run)
    if (open) {
      held += dt
      const done = st !== 'pick' && !(st === 'you' && prog < words(lines[0]).length)
      if (held > 5 && !warned && done && st !== 'over' && st !== 'kept') {
        warned = true
        post('letgo')
      }
    }
    // while it cools, a call only wakes the light at the tip
    if (st === 'wait') view.caps[6] = Math.max(open ? 0.4 : 0, view.caps[6] > 0.9 ? 1 : 0)
    view.glow = open && !['wait', 'over', 'kept'].includes(st) ? 'hear' : base
    view.light += (light - view.light) * (1 - Math.exp(-dt * 1.1))
    view.draw(dt)
    if ((pen += dt) > 0.09) {
      pen = 0
      trace.push(view.temp)
      if (trace.length > 400) trace.shift()
      chart()
    }
    clock()
    air?.set(open ? 0.05 : st === 'her' ? 0.013 : 0, base === 'off' && st === 'wait' ? 0 : Math.max(0, (view.temp - 51) / 35))
  }
  const refit = () => {
    const r = room.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    view.fit(new DOMRect(b.left - r.left, b.top - r.top, b.width, b.height), desk.getBoundingClientRect().top - r.top)
  }
  const ro = new ResizeObserver(refit)
  ro.observe(room)
  ro.observe(desk)

  const help = stuck(() => {
    if (st === 'dark') post('call')
    else if (st === 'you') post('hold')
  }, { after: 18, times: 8, when: () => (st === 'dark' || st === 'you') && !open && scrollY < innerHeight * 0.5 })

  const begin = () => {
    const seen = getNote<Said | ''>(SAID, '')
    const p = keep.step === 0 && seen ? kept() : play(keep.step < 0 ? 0 : keep.step)
    T0.also(p)
  }
  const restart = () => {
    // from the first silence again; what was sent stays sent
    keep.step = -1
    root.dispatchEvent(new CustomEvent('hg-again'))
  }
  refit()
  begin()
  if (import.meta.env.DEV) (window as unknown as { __hg: unknown }).__hg = { view, get st() { return st }, get open() { return open }, get calls() { return calls }, get ahead() { return ahead }, keep }

  ctx.onEnd(() => {
    alive = false
    T0.stop()
    tape?.stop()
    quiet()
    help.stop()
    cancelAnimationFrame(raf)
    ro.disconnect()
    clearTimeout(postAt)
    stops.forEach((f) => f())
    air?.set(0, 0)
    removeEventListener('keydown', down)
    removeEventListener('keyup', up)
    removeEventListener('blur', away)
    document.removeEventListener('visibilitychange', hidden)
    delete root.dataset.st
  })
  raf = requestAnimationFrame(frame)
}
const span01 = (k: number, a: number, b: number) => ease((k - a) / (b - a))

const body = (L: 'en' | 'pt-BR') => `<section class="hg-room" aria-labelledby="hg-h">
  <canvas class="hg-out" role="img" aria-label="${T.scene[L]}"></canvas>
  <h1 class="hg-h" id="hg-h">SCP-1281<small>${T.name[L]}</small></h1>
  <div class="hg-box"></div>
  <div class="hg-say" aria-hidden="true"><p></p></div><p class="hg-sr sr-only" role="status"></p>
  <p class="hg-from" role="status"></p>
  <div class="hg-desk">
    <div class="hg-book" role="group" aria-label="${T.book[L]}"><ol class="hg-log"></ol><div class="hg-lines"></div><p class="hg-far" hidden></p><div class="hg-acts"></div></div>
    <div class="hg-radio"><p class="hg-order"><span>${T.order[L]}</span><small>${T.by[L]}</small></p><i class="hg-grille" aria-hidden="true"></i>
      <button type="button" class="hg-b" aria-pressed="false" aria-label="${T.talk[L]}"><span><svg viewBox="0 0 40 26" aria-hidden="true"><path d="M20 13h.01M13.500 7.500a8 8 0 0 0 0 11M26.500 7.500a8 8 0 0 1 0 11M8 3a14.500 14.500 0 0 0 0 20M32 3a14.500 14.500 0 0 1 0 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>${T.onB[L]}</span></button></div>
    <div class="hg-side" aria-hidden="true"><svg class="hg-clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#17293a"/><circle cx="50" cy="50" r="41" fill="#dfe9ec"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 ${i % 3 ? 13.500 : 13}v${i % 3 ? 4 : 8}" stroke="#17293a" stroke-width="${i % 3 ? 2 : 3.500}" transform="rotate(${i * 30} 50 50)"/>`).join('')}<path data-h d="M50 54V29" stroke="#17293a" stroke-width="5.500" stroke-linecap="round"/><path data-h d="M50 56V17" stroke="#17293a" stroke-width="3.500" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#17293a"/></svg>
      <div class="hg-strip"><span>${T.strip[L]}, K</span><canvas></canvas></div></div>
  </div>
  <div class="hg-paper" role="group" hidden></div>
</section>`

export const view = () => {
  setHere(...HERE)
  // where the visit is: a change of language goes on from the same talk
  const keep = { step: 0, said: 'none' as Said }
  let ends: (() => void)[] = []
  return scpPage({
    id: '1281',
    body,
    mount(ctx) {
      const start = () => {
        const mineEnds: (() => void)[] = []
        ends = mineEnds
        mount({ ...ctx, onEnd: (f) => mineEnds.push(f) }, keep)
      }
      const again = () => {
        ends.forEach((f) => f())
        ctx.main.querySelector('.hg-room')!.outerHTML = body(ctx.L)
        start()
        ctx.main.querySelector<HTMLElement>('.hg-b')!.focus({ preventScroll: true })
      }
      ctx.root.addEventListener('hg-again', again)
      ctx.onEnd(() => {
        ctx.root.removeEventListener('hg-again', again)
        ends.forEach((f) => f())
      })
      start()
    },
    file: FILE,
    ours: OURS,
    scene,
  })
}
