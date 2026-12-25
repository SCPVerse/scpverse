// SCP-939: one night at the inner door of the cells. The power is out, voices come and ask to be let in, and the
// panel only knows whose voice it is. The pulses, the way a line is said, and whether it answers what it was asked
// tell the rest. Opening to the wrong one is never shown: their breath takes the memory of it away (it is in the file).
import './scp939.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { ASK, AWAY, CALL, FAKE, NAME, REAL, ROLL, S, SATO, TEAM, type Ask, type Real, type Voice, type Who } from './scp939-lines'
import { glass } from './scp939-glass'
import { murmur, pulses, shape, strip, type Pulse, type Said, type Trace } from './scp939-paper'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
interface Visit { who: Voice; real: boolean }
/** A line, kept as where it is written, so that it can be read again in the other language. */
interface Ref { who: Voice; set: 'roll' | 'fake' | 'real' | 'ask'; key: string }
type Phase = 'roll' | 'dark' | 'visit' | 'between' | 'gap' | 'call'
interface Keep {
  phase: Phase
  plan: Visit[]
  at: number
  /** How many have checked in. */
  in: number
  log: Ref[]
  asked: Ask[]
  turn: number
  lamp: boolean
  near: boolean
  plea: boolean
  fate: Partial<Record<Who, 'in' | 'out'>>
  gone: Who
  since: number
  /** What was about to happen between two visits. */
  due: 'arrive' | 'next'
  lost: boolean
  small: Text | null
  main: Text | Ref | null
  tail: Text | null
}
const pick = <V,>(a: V[]) => a[Math.floor(Math.random() * a.length)]
const mix = <V,>(a: V[]) => [...a].map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1])
/** One of them is already gone; something uses the voice of Sato, dead since March; the rest really are at the door. */
function plan(): Pick<Keep, 'plan' | 'gone'> {
  const seen = getNote<number>('939.nights', 0)
  const gone = pick<Who>(seen ? ['okafor', 'lindqvist', 'rocha', 'mei'] : ['okafor', 'lindqvist'])
  const rest = mix((['okafor', 'lindqvist', 'rocha', 'mei'] as Who[]).filter((w) => w !== gone))
  const easy = rest.find((w) => w === 'okafor' || w === 'lindqvist')!
  const list: Visit[] = [{ who: gone, real: false }, { who: easy, real: true }, ...mix<Visit>([...rest.filter((w) => w !== easy).map((who) => ({ who, real: true })), { who: 'sato', real: false }]), { who: 'tavares', real: true }]
  // somebody opened to the wrong voice on another night. It learned a few things
  if (getNote<string[]>('939.mine', []).length) list.splice(2, 0, { who: 'duarte', real: false })
  return { plan: list, gone }
}
const start = (): Keep => ({ phase: 'roll', ...plan(), at: -1, in: 0, log: [], asked: [], turn: 0, lamp: true, near: false, plea: false, fate: {}, since: 0, due: 'next', lost: false, small: null, main: S.first, tail: null })

function mount(ctx: PageCtx, k: Keep) {
  const { main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.k')
  const say = $('.k-say')
  const paper = $<HTMLCanvasElement>('.k-pap')
  const scr = $<HTMLCanvasElement>('.k-tr canvas')
  const pane = glass($<HTMLCanvasElement>('.k-w canvas'))
  const lever = $<HTMLButtonElement>('.k-lev')
  const lampB = $<HTMLButtonElement>('.k-lamp')
  const shutB = $<HTMLButtonElement>('.k-shut')
  const t = (a: Text) => a[L]
  const on = (c: string, v = true) => stage.classList.toggle(c, v)
  const slow = reduced ? 0.4 : 1
  const visit = () => k.plan[k.at]
  const isRef = (a: Text | Ref): a is Ref => 'set' in a
  const text = (r: Ref): Text => (r.set === 'roll' ? ROLL[r.who as Who] : r.set === 'ask' ? ASK[r.key as Ask] : r.set === 'real' ? REAL[r.who as Who][r.key as Real] : r.who === 'duarte' ? ASK[r.key as Ask] : FAKE[r.who as keyof typeof FAKE][+r.key])
  // a voice that repeats comes out in the same shape as the first time; a person never says it twice the same way
  const said = (r: Ref): Said => ({ who: r.who, you: r.set === 'ask', bars: shape(r.who, t(text(r)), r.set === 'real' ? r.key : '') })
  let all = k.log.map(said)
  let head = 1

  // ---- the pulses
  const trace = Object.fromEntries(TEAM.map((w) => [w, { pulse: null, press: [] }])) as unknown as Record<Who, Trace>
  const pulse = (w: Who): Pulse => {
    if (TEAM.indexOf(w) >= k.in) return null
    if (k.phase === 'roll') return [70 + TEAM.indexOf(w) * 4, 70 + TEAM.indexOf(w) * 4]
    if (w === k.gone) return [0, 0]
    const f = k.fate[w]
    if (w === 'rocha') return [0, 0]
    if (w === 'mei') return [f === 'in' ? 72 : 63, 0]
    if (w === 'tavares') { const v = visit(); const b = f === 'in' ? 92 : v?.who === 'tavares' ? 126 : 98; return [b, b] }
    if (w === 'okafor' && f === 'out' && k.at - k.since > 0) return [0, 0]
    const b = f === 'in' ? 88 : f === 'out' ? 131 : w === 'okafor' ? 122 : 104
    return [b, b]
  }
  const board = () => TEAM.forEach((w) => {
    const p = (trace[w].pulse = pulse(w))
    const li = $(`[data-w="${w}"]`)
    const beats = p ? p.filter(Boolean).length : 0
    li.classList.toggle('is-off', !p)
    li.classList.toggle('is-flat', !!p && !beats)
    li.classList.toggle('is-here', k.phase === 'visit' && visit()?.who === w)
    li.querySelector('span')!.innerHTML = p ? `${beats ? `<b>${Math.max(...p)}</b>` : ''}<i class="is-w">${beats === 1 ? '' : ''}</i><i class="sr-only"> ${t(beats === 2 ? S.both : beats ? S.one : S.none)}</i>${beats ? '' : '<b aria-hidden="true">0</b>'}` : ''
  })

  // ---- what is read under the paper
  const show = () => {
    const c = $('.k-cap')
    const m = k.main
    c.classList.toggle('is-room', !!m && !isRef(m))
    c.innerHTML = `<small>${k.small ? esc(t(k.small)) + (k.small === S.voice && m && isRef(m) ? esc(NAME[m.who]) : '') : ''}</small><b>${m ? esc(isRef(m) ? `“${t(text(m))}”` : t(m)) : ''}</b><em>${k.tail ? esc(t(k.tail)) : ''}</em>`
  }
  const room = (a: Text, tail: Text | null = null) => {
    k.small = null
    k.main = a
    k.tail = tail
    show()
  }
  const listed = () => {
    $('.k-log ol').innerHTML = k.log.map((r) => `<li${r.set === 'ask' ? ' class="is-you"' : ''}><b>${r.set === 'ask' ? t(S.you) : NAME[r.who]}</b> ${esc(t(text(r)))}</li>`).join('')
    $('.k-log').hidden = !k.log.length
  }
  let talking = 0
  /** Somebody speaks: the paper draws it, the pane fogs, the words stand underneath. */
  const speak = (r: Ref, then?: () => void) => {
    k.log.push(r)
    all.push(said(r))
    listed()
    const bars = all[all.length - 1].bars
    const you = r.set === 'ask'
    // what the eye sees on the paper: this line left the very same drawing as an earlier one
    const twin = !you && all.slice(0, -1).some((a) => a.who === r.who && !a.you && a.bars.join() === bars.join())
    paper.setAttribute('aria-label', `${t(S.strip)}${twin ? `. ${t(x('The last line left the same drawing as one before.', 'A última fala deixou o mesmo desenho de outra.'))}` : ''}`)
    k.small = you ? null : r.who === 'duarte' ? S.yours : S.voice
    k.main = r
    k.tail = null
    show()
    head = reduced ? 1 : 0
    talking = you ? 0 : 1
    // whoever is at the desk has no recorded voice, so its copy is a murmur too
    const id = r.set === 'ask' || r.who === 'duarte' ? null : `939.${r.who}.${r.set === 'fake' ? `v${+r.key + 1}` : r.set === 'roll' ? 'roll' : r.key}`
    void (id ? voice(id, { through: r.set === 'roll' ? 'radio' : 'far' }) : Promise.resolve({ on: false })).then((v) => {
      if (!v.on) murmur(r.who, bars, you ? 0.2 : -0.1)
    })
    ctx.later((900 + bars.length * 34) * slow, () => {
      talking = 0
      then?.()
    })
  }

  // ---- what can be done
  let busy = false
  const hands = () => {
    const v = k.phase === 'visit' && !busy
    // said, never "disabled": the hand on the lever stays on it while the voice talks
    for (const b of [lever, shutB]) b.setAttribute('aria-disabled', String(!v))
    lampB.setAttribute('aria-disabled', String(!v || !k.lamp))
    on('is-used', !k.lamp)
    $('.k-lamp small').textContent = t(k.lamp ? S.lightLeft : S.lightGone)
  }
  /** The line one was on is gone and there is no other: the focus waits on the door itself. */
  let parked = false
  const lines = () => {
    const had = say.contains(document.activeElement) || (parked && document.activeElement === stage)
    if (k.phase === 'roll') say.innerHTML = `<button type="button" class="is-act" data-a="next">${esc(t(k.in < TEAM.length ? S.heard : S.go))}</button>`
    else if (k.phase === 'visit') {
      const left = (Object.keys(ASK) as Ask[]).filter((a) => !k.asked.includes(a))
      say.innerHTML = left.map((a) => `<button type="button" data-q="${a}"${busy ? ' aria-disabled="true"' : ''}>${esc(t(ASK[a]))}</button>`).join('') + (k.near && k.asked.length ? `<button type="button" class="is-act" data-a="hush"${busy ? ' aria-disabled="true"' : ''}>${esc(t(S.hush))}</button>` : '')
    } else say.innerHTML = ''
    if (had) {
      const b = say.querySelector<HTMLElement>('button')
      parked = !b
      ;(b ?? stage).focus({ preventScroll: true })
    }
    hands()
  }
  const lock = (v: boolean) => {
    busy = v
    lines()
  }
  let idle = 0
  const reply = (key: Ask | 'plea') => {
    const v = visit()
    if (v.real) return speak({ who: v.who, set: 'real', key }, () => {
      if (key === 'wrist') wrist(v)
      else if (v.who === 'tavares' && k.near && key !== 'plea' && !k.plea) {
        k.plea = true
        ctx.later(500 * slow, () => reply('plea'))
        return
      }
      lock(false)
    })
    // it does not understand the question. It has three things to say, and says the next one; asked to repeat, the same one
    if (key !== 'again') k.turn++
    const mine = getNote<string[]>('939.mine', ['who'])
    speak({ who: v.who, set: 'fake', key: v.who === 'duarte' ? mine[k.turn % mine.length] : String(k.turn % 3) }, () => {
      if (key === 'wrist') wrist(v)
      lock(false)
    })
  }
  const wrist = (v: Visit) => {
    const w = v.who as Who
    const live = v.real && w !== 'rocha'
    if (live) {
      trace[w].press.push(clock + 0.15, clock + 0.75)
      ;[0.1, 0.7].forEach((at) => note({ f: 1240, dur: 0.09, vol: 0.05, at, type: 'square', pan: 0.5 }))
      cap(x('the monitor beeps twice', 'o monitor apita duas vezes'), 0.5)
    }
    k.tail = live ? x(S.dents.en.replace('{n}', NAME[w]), S.dents['pt-BR'].replace('{n}', NAME[w])) : S.same
    if (w === 'rocha' && v.real) k.tail = null
    show()
  }
  const ask = (a: Ask) => {
    if (busy || k.phase !== 'visit') return
    k.asked.push(a)
    help.ok()
    idle = 0
    lock(true)
    speak({ who: 'duarte', set: 'ask', key: a }, () => reply(a))
  }

  // ---- the night
  const knock = (soft: boolean) => {
    sfx('batida-porta', { vol: soft ? 0.25 : 0.5 })
    ;[0, 0.24, 0.5].forEach((at) => hush({ f: 170, to: 80, q: 1.4, dur: 0.16, vol: soft ? 0.12 : 0.3, at, pan: -0.2 }))
    cap(x('knocking on the steel', 'batidas no aço da porta'), -0.3)
  }
  const wait = (ms: number, fn: () => void) => ctx.later(ms * slow, fn)
  const next = () => {
    k.at++
    k.asked = []
    k.turn = 0
    k.plea = k.near = false
    idle = 0
    on('is-shut', false)
    if (k.at >= k.plan.length) return morning()
    k.phase = 'between'
    k.due = 'arrive'
    board()
    lines()
    room(S.wait)
    for (let i = 0; i < 4; i++) sfx('passo-concreto', { vol: 0.16 + i * 0.07, at: i * 0.5, pan: -0.5 }), hush({ f: 420, to: 160, q: 1, dur: 0.12, vol: 0.05 + i * 0.025, at: i * 0.5, pan: -0.5 })
    wait(2600, arrive)
  }
  const arrive = () => {
    const v = visit()
    k.phase = 'visit'
    k.due = 'next'
    k.near = v.who === 'tavares' && v.real
    board()
    knock(v.real)
    busy = true
    lines()
    wait(900, () => {
      const open: Ref = { who: v.who, set: v.real ? 'real' : 'fake', key: v.real ? 'open' : v.who === 'duarte' ? getNote<string[]>('939.mine', ['who'])[0] : '0' }
      speak(open, () => {
        if (!k.near) return lock(false)
        wait(500, () => speak({ who: 'sato', set: 'fake', key: '1' }, () => {
          k.tail = S.near
          show()
          lock(false)
        }))
      })
    })
  }
  const lamp = () => {
    if (!k.lamp || busy || k.phase !== 'visit') return
    const v = visit()
    k.lamp = false
    busy = true
    lines()
    on('is-lit')
    sfx('alavanca', { vol: 0.5 })
    hush({ f: 2400, q: 2, dur: 0.05, vol: 0.3 })
    hush({ f: 120, to: 118, q: 9, dur: 2.2, vol: 0.12, attack: 0.05 })
    lit = 1
    pane.v.who = v.real ? 1 : 0
    pane.v.mark = v.real ? 0 : 1
    if (k.near || !v.real) back = 0.001
    room(v.real ? (k.near ? S.sawBoth : S.sawOne) : S.sawNone)
    wait(2600, () => {
      lit = 0
      on('is-lit', false)
    })
    if (v.real) {
      k.near = false
      wait(3300, () => lock(false))
    } else wait(5600, () => { k.phase = 'between'; next() })
  }
  const quiet = () => {
    if (busy || k.phase !== 'visit') return
    lock(true)
    room(S.far)
    wait(3400, () => {
      k.near = false
      lock(false)
    })
  }
  const shut = () => {
    if (busy || k.phase !== 'visit') return
    const v = visit()
    if (v.real) k.fate[v.who as Who] = 'out', (k.since = k.at)
    k.phase = 'between'
    on('is-shut')
    sfx('metal', { vol: 0.4 })
    hush({ f: 900, to: 260, q: 0.8, dur: 0.45, vol: 0.2 })
    board()
    lines()
    room(S.left)
    wait(4200, next)
  }
  const open = () => {
    if (busy || k.phase !== 'visit') return
    const v = visit()
    sfx('porta-pesada', { vol: 0.6 })
    hush({ f: 180, to: 70, q: 0.7, dur: 1.4, vol: 0.34, attack: 0.1 })
    if (!v.real || k.near) return lose()
    const w = v.who as Who
    k.fate[w] = 'in'
    k.phase = 'between'
    lines()
    on('is-gap')
    room(x(S.came.en.replace('{n}', NAME[w]), S.came['pt-BR'].replace('{n}', NAME[w])))
    wait(1700, () => {
      on('is-gap', false)
      board()
      speak({ who: w, set: 'real', key: 'in' }, () => wait(2000, next))
    })
  }
  /** Nothing is seen. The same minute is lived twice, and then it is morning. */
  const lose = () => {
    k.phase = 'gap'
    k.lost = true
    k.near = false
    lines()
    on('is-gap')
    const mine = k.log.filter((r) => r.set === 'ask').map((r) => r.key)
    setNote('939.mine', [...new Set(mine)].slice(-3))
    if (!mine.length) setNote('939.mine', ['who'])
    room(S.empty)
    wait(4200, () => room(S.empty2))
    wait(8200, () => room(S.empty))
    wait(11600, () => room(S.empty2))
    wait(15000, morning)
  }
  const morning = () => {
    k.phase = 'call'
    setNote('939.nights', getNote<number>('939.nights', 0) + 1)
    if (!k.lost) {
      setNote('939.mine', [])
      record('scp-939', TEAM.filter((w) => k.fate[w] === 'in').length)
    }
    on('is-gap', false)
    on('is-shut', false)
    board()
    room(S.morning)
    ;[0, 0.5, 0.9].forEach((at) => hush({ f: 3200, q: 4, dur: 0.05, vol: 0.12, at }))
    call(false)
  }
  const call = (now: boolean) => {
    on('is-day')
    pane.v.day = now || reduced ? 1 : pane.v.day
    pane.v.mark = k.lost ? 1 : 0
    const row = (w: Who) => {
      const c = CALL[w]
      const a = w === k.gone ? c.gone : k.fate[w] ? c[k.fate[w]!] : AWAY
      return `<li><b>${NAME[w]}</b>${esc(t(a))}</li>`
    }
    const last = [...k.log].reverse().find((r) => r.set === 'ask')
    const me = k.lost ? `<li class="is-me"><b>${NAME.duarte}</b>${esc(last ? t(S.mine).replace('{q}', t(text(last))) : t(S.mineNone))}</li>` : ''
    const sato = k.log.some((r) => r.who === 'sato') ? `<li><b>${NAME.sato}</b>${esc(t(SATO))}</li>` : ''
    const c = $('.k-call')
    c.innerHTML = `<h2>${t(S.roll)}</h2><ol>${TEAM.map(row).join('')}${sato}${me}</ol><div><button type="button" data-a="again">${esc(t(k.lost ? S.againLost : S.again))}</button><button type="button" data-a="file">${esc(t(S.file))}</button></div>`
    if (now) return
    const li = [...c.querySelectorAll('li')]
    if (!reduced) li.forEach((e, i) => {
      e.classList.add('is-wait')
      ctx.later(1500 + i * 1100, () => (e.classList.remove('is-wait'), hush({ f: 2400, to: 1500, q: 1, dur: 0.1, vol: 0.05 })))
    })
    if (k.lost && !reduced) ctx.later(1700 + li.length * 1100, () => last && murmur('duarte', shape('duarte', t(text(last))), -0.7))
    focusEnd(c)
    if (matchMedia('(max-width: 900px)').matches) ctx.later(200, () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }))
  }
  const checkIn = () => {
    if (k.phase !== 'roll') return
    idle = 0
    if (k.in < TEAM.length) {
      const w = TEAM[k.in++]
      board()
      note({ f: 880, dur: 0.08, vol: 0.04, pan: 0.5 })
      return speak({ who: w, set: 'roll', key: '' }), lines()
    }
    k.phase = 'dark'
    lines()
    sfx('porta-pesada', { vol: 0.5 })
    room(S.dark, S.rule)
    on('is-on', false)
    dim = 1
    hush({ f: 260, to: 40, q: 0.7, dur: 1.6, vol: 0.3 })
    note({ f: 118, to: 38, dur: 1.8, vol: 0.12, type: 'sawtooth' })
    cap(x('the machines wind down', 'as máquinas vão parando'))
    board()
    wait(7200, next)
  }

  // ---- hands on things
  let held = 0
  let hold = false
  const grab = (e?: PointerEvent) => {
    if (lever.getAttribute('aria-disabled') === 'true') return
    if (e) lever.setPointerCapture(e.pointerId)
    hold = true
    lever.classList.add('is-held')
    sfx('corrente', { vol: 0.2 })
  }
  const release = () => {
    hold = false
    lever.classList.remove('is-held')
  }
  lever.addEventListener('pointerdown', (e) => e.button === 0 && grab(e))
  lever.addEventListener('pointerup', release)
  lever.addEventListener('pointercancel', release)
  lever.addEventListener('contextmenu', (e) => e.preventDefault())
  lever.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) grab()
    if (e.key === 'Enter' || e.key === ' ') e.preventDefault()
  })
  lever.addEventListener('keyup', release)
  lever.addEventListener('blur', release)
  // a click with nothing held is a screen reader's
  let real = false
  lever.addEventListener('pointerdown', () => (real = true))
  lever.addEventListener('click', () => {
    if (!real) open()
    real = false
  })
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b) return
    if (b.dataset.q) return ask(b.dataset.q as Ask)
    if (b === lampB) return lamp()
    if (b === shutB) return shut()
    const a = b.dataset.a
    if (a === 'next') checkIn()
    if (a === 'hush') quiet()
    if (a === 'file') $('.sp-file').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), focusEnd($('.sp-file h2'))
    if (a === 'again') {
      Object.assign(k, start())
      all = []
      dim = 0
      Object.assign(pane.v, { day: 0, mark: 0, who: 0, amt: 0, back: 0 })
      TEAM.forEach((w) => (trace[w].press = []))
      stage.className = 'k is-on'
      board()
      listed()
      show()
      lines()
      say.querySelector('button')!.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    }
  })
  const help = stuck(() => {
    if (k.phase !== 'visit' || busy) return
    k.tail = S.help
    show()
  }, { after: 26, times: 2, when: () => k.phase === 'visit' })
  ctx.onEnd(help.stop)

  // ---- light, damp and time
  const air = loop('ventilacao', 0.16)
  ctx.onEnd(() => air.stop())
  let dim = k.phase === 'roll' ? 0 : 1
  let lit = 0
  let back = 0
  let clock = 0
  let raf = 0
  let then = performance.now()
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[0].isIntersecting))
  io.observe(stage)
  const ease = (a: number, b: number, r: number) => a + (b - a) * Math.min(1, r)
  let drawn = 0
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.1, (now - then) / 1000)
    then = now
    if (document.hidden || !seen) return
    clock += dt
    if (hold) {
      held += dt / 0.8
      if (held >= 1) {
        release()
        held = 0
        open()
      }
    } else held = Math.max(0, held - dt * 5)
    lever.style.setProperty('--h', held.toFixed(3))
    const v = pane.v
    if (!reduced) v.t = clock
    const here = k.phase === 'visit' || k.phase === 'between'
    const who = visit()
    v.amt = ease(v.amt, k.phase === 'visit' ? 0.55 + talking * (0.35 + Math.sin(clock * 9) * 0.08) : 0, dt * (k.phase === 'visit' ? 1.6 : 0.8))
    if (here && who) v.high = ease(v.high, who.real ? 0.12 : 0.92, k.phase === 'between' ? 1 : 0)
    v.lit = ease(v.lit, lit, dt * (lit ? 14 : 3))
    v.day = ease(v.day, k.phase === 'call' ? 1 : k.phase === 'roll' ? 0.92 : 0, dt * (k.phase === 'call' ? 1.1 : 5))
    if (back) {
      back = Math.min(1, back + dt * 0.75)
      v.back = back
      if (back >= 1) back = v.back = 0
    }
    if (!lit && v.lit < 0.02) v.who = 0
    // the lamp out there also reaches this side of the door
    stage.style.setProperty('--b', reduced ? '0.4' : (dim * (0.34 + 0.24 * Math.sin(clock * 0.72 + 0.8))).toFixed(2))
    if (!reduced || now - drawn > 240) {
      drawn = now
      pane.draw()
      pulses(scr, trace, clock, reduced)
    }
    if (head < 1) {
      const n = all[all.length - 1]?.bars.length ?? 1
      head = Math.min(1, head + (dt * 29.4) / n)
    }
    if (paper.width) strip(paper, all, head)
    if (root().querySelector('.mn-b[aria-expanded="true"]')) return
    // nobody waits at a door in silence for ever
    if ((k.phase === 'visit' && !busy) || (k.phase === 'roll' && k.in > 0 && k.in < TEAM.length)) {
      idle += dt
      if (k.phase === 'roll' && idle > 7) checkIn()
      if (k.phase === 'visit' && idle > 24) {
        idle = -14
        const r = visit()
        if (!r.real || !k.plea) {
          lock(true)
          k.plea = true
          reply('plea')
        }
      }
    }
  }
  const root = () => ctx.root
  const size = () => {
    pane.size()
    for (const c of [paper, scr]) {
      const b = c.getBoundingClientRect()
      const q = Math.min(2, devicePixelRatio || 1)
      c.width = Math.round(b.width * q)
      c.height = Math.round(b.height * q)
    }
  }
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  ro.observe(paper)

  // ---- first time, or after a change of language
  size()
  on('is-on', k.phase === 'roll')
  board()
  listed()
  show()
  if (k.phase === 'call') call(true)
  else if (k.phase === 'gap') morning()
  else if (k.phase === 'dark') wait(3000, next)
  else if (k.phase === 'between') wait(900, k.due === 'arrive' ? arrive : next)
  lines()
  void ctx.entered.then(() => {
    then = performance.now()
    raf = requestAnimationFrame(tick)
  })
  if (import.meta.env.DEV) (window as unknown as { __939: unknown }).__939 = { k, pane }
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
  })
}

const LAMP = '<svg viewBox="0 0 78 70" aria-hidden="true"><rect x="17" y="4" width="44" height="64" rx="6" fill="#8d7a73"/><rect x="21" y="8" width="36" height="56" rx="4" fill="#5b4844"/><rect x="33" y="22" width="12" height="32" rx="6" fill="#231617"/><g class="k-swi"><rect x="34" y="34" width="10" height="24" rx="4" fill="#f0ddd0"/><circle cx="39" cy="56" r="8" fill="#fff3e6"/></g></svg>'
const SHUT = '<svg viewBox="0 0 78 70" aria-hidden="true"><rect x="6" y="6" width="66" height="56" rx="8" fill="#8d7a73"/><rect x="11" y="11" width="56" height="46" rx="5" fill="#3a0f0d"/><path d="M11 16a5 5 0 0 1 5-5h46a5 5 0 0 1 5 5v18H11z" fill="#bba79c"/><path d="M11 22h56M11 28h56" stroke="#6d5751" stroke-width="2"/><rect x="28" y="30" width="22" height="9" rx="3" fill="#f0ddd0"/></svg>'
const LEVER = '<svg viewBox="0 0 124 70" aria-hidden="true"><circle cx="26" cy="36" r="25" fill="#8d7a73"/><circle cx="26" cy="36" r="19" fill="#4a3734"/><g class="k-arm"><rect x="20" y="28" width="96" height="16" rx="8" fill="#d9c5b8"/><rect x="74" y="24" width="46" height="24" rx="9" fill="#c2331f"/><path d="M84 30v12M92 30v12M100 30v12M108 30v12" stroke="#7c1a10" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="36" r="8" fill="#f0ddd0"/></g></svg>'

export const view = () => {
  setHere(
    x('You guard a door. Voices ask to come in. Some are your colleagues, and some are only their voices.', 'Você cuida de uma porta. Vozes pedem para entrar. Algumas são dos seus colegas, outras são só a voz deles.'),
    x('Talk through the door before you decide. Then hold the lever to open, or cover the glass.', 'Fale pela porta antes de decidir. Depois segure a alavanca para abrir, ou tape o vidro.'),
    x('The monitor shows the pulse of each person, twice over. Somebody alive can make it jump.', 'O monitor mostra o pulso de cada pessoa, em dois aparelhos. Quem está vivo consegue fazer o traço pular.'),
    x('Look at the paper: a line said twice in the same breath leaves the same drawing. The corridor light works once.', 'Repare no papel: uma frase dita duas vezes no mesmo fôlego deixa o mesmo desenho. A luz do corredor só acende uma vez.'),
  )
  const k = start()
  return scpPage({
    id: '939',
    body: (L) => `<section class="k" aria-label="${S.region[L]}" tabindex="-1"><div class="k-h"><h1>SCP-939</h1></div>
      <div class="k-w"><i></i><i></i><i></i><i></i><div><canvas aria-hidden="true"></canvas><span class="k-slat"></span></div></div>
      <div class="k-c"><canvas class="k-pap" role="img" aria-label="${S.strip[L]}"></canvas><div class="k-cap" role="status"></div><div class="k-say"></div></div>
      <div class="k-m"><h2>${S.board[L]}</h2><div class="k-scr"><ul>${TEAM.map((w) => `<li data-w="${w}"><strong>${NAME[w]}</strong><span></span></li>`).join('')}</ul><div class="k-tr"><canvas aria-hidden="true"></canvas></div></div><p class="k-plate">${S.rule[L]}</p></div>
      <div class="k-a"><button type="button" class="k-lamp">${LAMP}<span>${S.light[L]}<small></small></span></button><button type="button" class="k-shut">${SHUT}<span>${S.shut[L]}</span></button><button type="button" class="k-lev">${LEVER}<span>${S.open[L]}</span></button></div>
      <div class="k-call"></div><div class="k-gap"></div></section>
      <section class="k-log" hidden><h2>${S.strip[L]}</h2><ol></ol></section>`,
    mount: (ctx) => mount(ctx, k),
    scene: (c, out, noise) => {
      // air being pushed along a pipe, and water somewhere
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 190
      g.gain.value = 0.11
      n.connect(f).connect(g).connect(out)
      const o = c.createOscillator()
      const h = c.createGain()
      o.frequency.value = 49
      h.gain.value = 0.05
      o.connect(h).connect(out)
      n.start()
      o.start()
      const id = window.setInterval(() => Math.random() < 0.5 && note({ f: 1500 + Math.random() * 500, to: 700, dur: 0.07, vol: 0.012, pan: Math.random() - 0.8 }), 2600)
      return { nodes: [n, o], end: () => clearInterval(id) }
    },
    file: {
      about: [
        x('Animals that hunt in a pack, a little over two metres tall, with see-through red skin and no eyes at all. They find their way by heat, by light and dark, and by the air that moves. They have no heart, no brain and no stomach. Nobody knows why they hunt, because they do not need to eat.', 'Animais que caçam em matilha, com pouco mais de dois metros, pele vermelha e transparente e nenhum olho. Percebem o calor, o claro e o escuro e o ar que se mexe. Não têm coração, nem cérebro, nem estômago. Ninguém sabe por que caçam, já que não precisam comer.'),
        x('They call people using the voices of earlier victims, nearly always asking for help. No instrument can tell the voice from the real one, and nobody knows if they understand what they say.', 'Chamam as pessoas com a voz de vítimas anteriores, quase sempre pedindo socorro. Nenhum aparelho distingue essa voz da verdadeira, e ninguém sabe se eles entendem o que dizem.'),
        x('Their breath carries something with no smell and no colour that stops people from forming memories. The effect lasts about half an hour after the person gets away.', 'O bafo deles leva uma substância sem cheiro nem cor que impede a pessoa de guardar lembranças. O efeito dura cerca de meia hora depois que se sai de perto.'),
      ],
      contain: [
        x('Two concrete cells, watched by infrared cameras. Every two weeks the pack is sedated and moved to the other cell for cleaning. Bright light keeps them away. In 1982 the Foundation thought ordinary corridor lamps were enough; that note is crossed out, because in 1991 nine of them got through.', 'Duas celas de concreto, vigiadas por câmeras de infravermelho. A cada duas semanas a matilha é sedada e passa para a outra cela, para a limpeza. Luz forte espanta. Em 1982 a Fundação achou que as lâmpadas comuns do corredor bastavam; a nota foi riscada, porque em 1991 a contenção de nove deles falhou.'),
        x('Whoever goes near wears two pulse monitors on a separate battery. If both stop, that person is taken for dead and whatever their voice says from then on must be ignored.', 'Quem chega perto usa dois monitores de pulso, com bateria separada. Se os dois param, a pessoa é dada como morta, e tudo o que a voz dela disser dali em diante deve ser ignorado.'),
      ],
    },
    ours: x('The people, their lines, the power cut and the roll-call are SCPVerse’s. So are the ways of telling a voice from a person here: the button on the monitor, the line that comes out identical on the paper, the answer that ignores the question. The file says that no analysis can tell them apart.', 'As pessoas, as falas, a queda de energia e a chamada são do SCPVerse. As pistas daqui também: o botão do monitor, a frase que sai igual no papel, a resposta que não liga para a pergunta. Na ficha, nenhuma análise separa a voz da pessoa.'),
    warn: x('The original describes hunting and wounds in plain words. This page shows neither.', 'O original descreve caçadas e ferimentos sem rodeios. Esta página não mostra nenhum dos dois.'),
  })
}
