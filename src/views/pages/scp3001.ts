// SCP-3001 (A9): a desk in the morning that loses itself, thing by thing, until there is a red light and
// whoever is reading. The recorder keeps everything. The page comes back when somebody presses play.
import './scp3001.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { cap } from '../../ui/captions'
import { setHere } from '../../ui/here'
import { hasSfx, hush as shush, loop, sfx, voice, type Layer } from '../../audio/samples'
import { BEATS, END, FOUND, LIST, PARTS, stamp, THINGS, TITLE, type Thing } from './scp3001-desk'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: {
    region: 'The desk and the recorder', hint: 'Everything here will go. Hold on to one thing.', hold: 'Hold on to: ', drop: 'Holding: ', say: 'Say something to the recorder', ph: 'Say something…', send: 'Record', priv: 'What you write stays in this browser.', ask: 'What time is it?', sleep: 'Sleep', next: 'Go on', leave: 'Get out',
    clock: 'Recording for', none: 'no reading', held: 'You are holding {a}.', let: 'You let go of {a}. It was gone before it touched the desk.', thin: 'You close your hand on {a} and feel less of it each time.', lost: 'You did not let go of {a}. It went anyway.', heard: 'Recorded.', time: 'The recorder says: {t}.', noTime: 'The recorder does not answer.',
    found: 'December 23, 2005. The recorder is back on the laboratory floor. Somebody is beside it.', play: 'Press play', first: 'His name comes first. Then hers.', you: 'Then you:', mute: 'You did not say anything. The recorder kept the silence as well.',
    done: 'Anna asked for the recording', doneP: 'He did not come back whole. The recorder asked for a password. Anna, his wife, knew it: the silly song he used to tease her with. Then his voice began to play, with her beside it.', first2: 'What came back first was {a}.', gone: 'You were away for {m}. The recorder says {t}.', out: 'You got out', outP: 'After {t}, by the recorder. Everything is where it was. He did not have this button.',
    outP2: 'You left before anybody pressed play. The recording is still there.', again: 'Go back in', wipe: 'Erase what I said', wiped: 'Erased. The recorder has nothing of yours.', kept: 'What you said is written on the notepad, only in this browser.', read: 'Read the file', sec: 'seconds', min: ['minute', 'minutes'], and: 'and',
  },
  'pt-BR': {
    region: 'A mesa e o gravador', hint: 'Tudo aqui vai sumir. Segure uma coisa.', hold: 'Segurar: ', drop: 'Na sua mão: ', say: 'Dizer algo ao gravador', ph: 'Diga alguma coisa…', send: 'Gravar', priv: 'O que você escreve fica neste navegador.', ask: 'Que horas são?', sleep: 'Dormir', next: 'Avançar', leave: 'Sair daqui',
    clock: 'Gravando há', none: 'sem leitura', held: 'Você está segurando {a}.', let: 'Você soltou {a}. Sumiu antes de encostar na mesa.', thin: 'Você fecha a mão em volta: {a}. Cada vez sente menos.', lost: 'Você não soltou {a}. Foi embora mesmo assim.', heard: 'Gravado.', time: 'O gravador diz: {t}.', noTime: 'O gravador não responde.',
    found: '23 de dezembro de 2005. O gravador está de volta no chão do laboratório. Tem alguém do lado dele.', play: 'Apertar o play', first: 'Primeiro vem o nome dele. Depois o dela.', you: 'Depois, você:', mute: 'Você não disse nada. O gravador guardou o silêncio também.',
    done: 'Anna pediu a gravação', doneP: 'Ele não voltou inteiro. O gravador pediu uma senha. Anna, a esposa dele, sabia: a música boba com que ele implicava com ela. Aí a voz dele começou a tocar, com ela ali do lado.', first2: 'O que voltou primeiro foi {a}.', gone: 'Você ficou fora por {m}. O gravador diz {t}.', out: 'Você saiu', outP: 'Depois de {t}, pelo gravador. Está tudo no lugar. Ele não tinha esse botão.',
    outP2: 'Você saiu antes de alguém apertar o play. A gravação continua lá.', again: 'Entrar de novo', wipe: 'Apagar o que eu disse', wiped: 'Apagado. O gravador não tem mais nada seu.', kept: 'O que você disse está escrito no bloquinho, só neste navegador.', read: 'Ler a ficha', sec: 'segundos', min: ['minuto', 'minutos'], and: 'e',
  },
}
type Phase = 'in' | 'found' | 'back' | 'done' | 'out'
interface Keep {
  phase: Phase
  /** Seconds of story, and of the visitor's own clock. */
  t: number
  real: number
  beat: number
  held: Thing | null
  said: string[]
  slack: number
  before: string[]
}
const start = (): Keep => ({ phase: 'in', t: 0, real: 0, beat: 0, held: null, said: [], slack: 45, before: getNote<string[]>(KEY, []) })
const KEY = '3001.said'

/** The scene's two voices: the room thins out, the light stays. */
let mix: { air: GainNode; red: GainNode; c: AudioContext } | null = null
let level = [1, 0]
/** Recorded layers under the drawn ones: the office he left, its clock, the lamp of the panel. All very low. */
let layers: { room: Layer; clock: Layer; lamp: Layer } | null = null
const setMix = (air: number, red: number) => {
  level = [air, red]
  layers?.room.set(0.1 * air * air, 6)
  layers?.clock.set(0.07 * Math.max(0, air * 2 - 1), 4)
  layers?.lamp.set(0.05 * red, 6)
  if (!mix) return
  mix.air.gain.setTargetAtTime(air, mix.c.currentTime, 2.2)
  mix.red.gain.setTargetAtTime(red, mix.c.currentTime, 2.2)
}

/** The first thing on the recording that anybody can make out. Before it, eight days of a man who cannot be understood. */
const NAME = x('My name is Robert Scranton. I am thirty-nine. My wife is Anna.', 'Meu nome é Robert Scranton. Tenho trinta e nove anos. Minha esposa é a Anna.')
/** What each thing sounds like when a hand closes on it. */
const TOUCH: Record<Thing, [string, number]> = { photo: ['papel', 0.22], ring: ['moeda', 0.16], mug: ['copo', 0.2], comic: ['papel-grande', 0.2], badge: ['trinco', 0.14], cal: ['papel', 0.22], note: ['papel', 0.22] }
const HERE = [
  x('Hold one thing from the desk, and say something to the recorder.', 'Segure uma coisa da mesa e diga algo ao gravador.'),
  x('Everything on the page goes away in about three and a half minutes. Nothing you do here is a mistake.', 'Tudo na página vai embora em uns três minutos e meio. Nada do que você fizer aqui é erro.'),
  x('“Sleep” jumps ahead. “Get out” or Esc leaves at any moment.', '“Dormir” pula para a frente. “Sair daqui” ou Esc sai a qualquer momento.'),
  x('When somebody finds the recorder, press play: what you said brings the page back.', 'Quando alguém achar o gravador, aperte o play: o que você disse traz a página de volta.'),
]
let uid = 0
/** Takes something apart grain by grain, or puts it back. */
function grain(el: HTMLElement | SVGElement, out: boolean, dur: number, done?: () => void): void {
  const to = out ? 0 : 1
  gsap.killTweensOf(el)
  if (!dur) {
    el.style.opacity = String(to)
    el.style.filter = ''
    done?.()
    return
  }
  const id = `rr-f${++uid}`
  const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  box.setAttribute('class', 'rr-fx')
  box.setAttribute('aria-hidden', 'true')
  box.innerHTML = `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="${uid}" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="g"/><feDisplacementMap in="g" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`
  document.body.append(box)
  const m = box.querySelector('feColorMatrix')!
  const d = box.querySelector('feDisplacementMap')!
  const o = { v: out ? 0 : 1 }
  const put = () => {
    m.setAttribute('values', `0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 ${(2.2 - o.v * 9).toFixed(3)}`)
    d.setAttribute('scale', (o.v * 26).toFixed(1))
  }
  put()
  el.style.opacity = '1'
  el.style.filter = `url(#${id})`
  gsap.to(o, {
    v: out ? 1 : 0, duration: dur, ease: 'none', onUpdate: put,
    onComplete: () => {
      el.style.opacity = String(to)
      el.style.filter = ''
      box.remove()
      done?.()
    },
  })
}

function mount(ctx: PageCtx, k: Keep) {
  const { root, main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.rr')
  const field = $<HTMLInputElement>('#rr-i')
  const line = $('.rr-line')
  const lamp = $('.rr-lamp')
  const hand = $('.rr-hand')
  const letters = [...main.querySelectorAll<HTMLElement>('.rr-t b')]
  const thing = (t: Thing) => $<HTMLButtonElement>(`[data-o="${t}"]`)
  const cell = (t: Thing) => $(`[data-c="${t}"]`)
  const all = Object.keys(THINGS) as Thing[]
  const slow = reduced ? 0 : 1
  const fill = (a: string, t: Thing) => a.replace('{a}', THINGS[t].the[L])
  const tweens = gsap.context(() => {})
  let seenT = 0
  let visible = true
  let typedAt = -99

  // ------------------------------------------------ the parts of the page
  const [k0, k1] = TITLE[L].keep
  // the other letters leave between the second and the tenth beat, from everywhere at once
  const extra = letters.map((_, i) => i).filter((i) => i < k0 || i > k1).sort((a, b) => ((a * 7 + 3) % 11) - ((b * 7 + 3) % 11))
  const letterBeat = letters.map((_, i) => (extra.includes(i) ? 2 + Math.floor((extra.indexOf(i) / extra.length) * 8) : 12))
  const gone = new Set<HTMLElement>()
  const take = (el: HTMLElement | null, dur: number, inert = true) => {
    if (!el || gone.has(el)) return
    gone.add(el)
    if (inert) el.inert = true
    grain(el, true, dur * slow)
  }
  const give = (el: HTMLElement | null, dur: number) => {
    if (!el || !gone.has(el)) return
    gone.delete(el)
    el.inert = false
    grain(el, false, dur * slow)
  }
  const part = (n: string) => main.querySelector<HTMLElement>(`[data-p="${n}"]`)
  const paint = (b: number, dur = 6) => {
    const c = BEATS[b]
    const v = c.dark ? { '--pi': '#ffd2c8', '--pi2': '#d9a89e', '--pa': '#ff9a8a', '--pl': 'rgb(255 170 155 / 0.32)' } : { '--pi': '#08182a', '--pi2': '#123048', '--pa': '#74101c', '--pl': 'rgb(8 24 42 / 0.34)' }
    root.classList.toggle('is-dark', !!c.dark)
    for (const [a, z] of Object.entries(v)) root.style.setProperty(a, z)
    // the one step from day to night is quick, so no text sits on a colour it cannot be read on
    gsap.to(root, { '--pg': c.bg, duration: reduced ? 0 : b === 6 ? 0.5 : dur, ease: 'none', overwrite: true })
    root.style.setProperty('--red', String(Math.min(1, b / 11)))
    root.classList.toggle('is-last', b >= 11 && k.phase === 'in')
    root.classList.toggle('is-edge', b === 13 && k.phase === 'in')
    // the nine months with nothing recorded: the light goes out, and its hum with it
    const gone = b === 11 && k.phase === 'in'
    root.classList.toggle('is-gone', gone)
    setMix(Math.max(0, 1 - b / 7), gone ? 0 : Math.min(1, b / 9))
  }
  const speak = (t: string, soft = false) => {
    if (line.textContent === t) line.textContent = ''
    line.textContent = t
    line.classList.toggle('is-long', t.length > 96)
    if (!reduced) gsap.fromTo(line, { opacity: 0 }, { opacity: 1, duration: soft ? 0.5 : 1.4, overwrite: true })
  }
  /** The panel reads aloud what it shows. It is the only machine here, and it fails with everything else: slower, lower, fainter. */
  const panel = (key: string) => void voice(`3001.${key}`, { through: 'tape', rate: 1 - Math.max(0, k.beat - 5) * 0.028, vol: Math.max(0.3, 0.85 - k.beat * 0.045) })
  const reads = (b: number) => {
    // for nine months the panel has nothing to say
    if (BEATS[b].line[L] && BEATS[b].at) panel(`b${String(b).padStart(2, '0')}`)
    else shush()
  }
  const clock = () => {
    const at = BEATS[k.beat].at
    $('.rr-c b').textContent = at ? stamp(at, L) : s.none
  }
  const holdable = (t: Thing) => !gone.has(thing(t)) && k.phase === 'in'
  const label = () => all.forEach((t) => {
    const b = thing(t)
    const on = k.held === t
    b.setAttribute('aria-pressed', String(on))
    b.setAttribute('aria-label', `${on ? s.drop : s.hold}${THINGS[t].name[L]}`)
  })
  /** Everything a beat takes away. With dur 0 it is a way to rebuild the page as it stands. */
  const lose = (b: number, dur: number) => {
    const from = dur ? b : 0
    for (let n = from; n <= b; n++) {
      letters.forEach((el, i) => {
        if (letterBeat[i] !== n) return
        const wait = n === 12 ? 2 + (i - k0) * 2.6 : (i % 4) * 1.4
        if (dur) ctx.later(wait * 1000 * slow, () => k.phase === 'in' && take(el, dur * 0.8))
        else take(el, 0)
      })
      for (const t of all) {
        const when = k.held === t ? 12 : THINGS[t].gone
        if (when === n) take(thing(t), dur)
      }
      for (const [p, when] of Object.entries(PARTS)) if (when === n && !(p === 'sleep' && reduced)) take(part(p), dur)
      if (n === 10 && k.held) hand.classList.add('is-thin')
      if (n === 11) bare(dur)
    }
  }
  /** The last layout: nothing but the light in the middle. */
  const bare = (dur: number) => {
    const rec = $('.rr-rec')
    // whoever left in that second is already back at the desk
    const go = () => k.phase !== 'done' && k.phase !== 'out' && root.classList.add('is-bare')
    if (!dur || reduced) return go()
    gsap.to(rec, { opacity: 0, duration: 1.2, onComplete: () => (go(), gsap.to(rec, { opacity: 1, duration: 2.4 })) })
  }
  const enter = (b: number) => {
    k.beat = b
    paint(b)
    clock()
    if (BEATS[b].line[L]) speak(BEATS[b].line[L])
    reads(b)
    lose(b, 5)
    const h = k.held
    if (h && b === 10) ctx.later(7000 * slow, () => k.phase === 'in' && k.beat === 10 && k.held && speak(fill(s.thin, k.held), true))
    if (h && b === 12) ctx.later(8000 * slow, () => k.phase === 'in' && k.beat === 12 && speak(fill(s.lost, h), true))
    if (b < 11) note({ f: 392 - b * 18, to: 380 - b * 18, dur: 2.8, vol: 0.022, attack: 0.5 })
    if (b === 8) cap(x('silence', 'silêncio'))
    if (b === 13) cap(x('a low hum, in slow pulses', 'um zumbido grave, em pulsos lentos'))
  }

  // ------------------------------------------------ what the visitor can do
  const move = (b: HTMLElement, to: HTMLElement) => {
    const a = b.getBoundingClientRect()
    to.append(b)
    const z = b.getBoundingClientRect()
    if (reduced || !a.width) return
    gsap.fromTo(b, { x: a.left + a.width / 2 - z.left - z.width / 2, y: a.top + a.height / 2 - z.top - z.height / 2, scale: a.width / Math.max(1, z.width) }, { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' })
  }
  const hold = (t: Thing) => {
    if (!holdable(t)) return
    const old = k.held
    if (old) {
      move(thing(old), cell(old))
      k.held = null
      hand.classList.remove('is-thin')
      if (THINGS[old].gone <= k.beat) {
        take(thing(old), 1.6)
        speak(fill(s.let, old), true)
      }
    }
    if (old !== t) {
      k.held = t
      move(thing(t), hand)
      thing(t).focus({ preventScroll: true })
      if (!old || THINGS[old].gone > k.beat) speak(fill(s.held, t), true)
      note({ f: 294, dur: 0.7, vol: 0.04, type: 'triangle' })
      // the hand feels less of it as the days go
      sfx(TOUCH[t][0], { vol: TOUCH[t][1] * (1 - k.beat / 16) })
    }
    hand.classList.toggle('is-full', !!k.held)
    label()
  }
  const glow = (n: number) => {
    if (reduced) return
    gsap.fromTo(lamp, { '--k': 1 + n }, { '--k': 1, duration: 1.6, ease: 'power2.out', overwrite: true })
  }
  const record = (e: Event) => {
    e.preventDefault()
    const v = field.value.trim().replace(/\s+/g, ' ').slice(0, 140)
    if (!v || k.phase !== 'in') return
    field.value = ''
    if (k.said.length < 24) k.said.push(v)
    setNote(KEY, k.said)
    typedAt = -99
    const p = document.createElement('p')
    p.textContent = v
    p.classList.toggle('is-long', v.length > 48)
    $('.rr-air').replaceChildren(p)
    if (reduced) ctx.later(3500, () => p.remove())
    else ctx.later(1900, () => p.isConnected && grain(p, true, 3.4, () => p.remove()))
    $('.rr-ok').textContent = ''
    ctx.later(60, () => ($('.rr-ok').textContent = s.heard))
    glow(1.4)
    sfx('botao', { vol: 0.14 })
    note({ f: 220, dur: 1.8, vol: 0.05, attack: 0.05 })
    note({ f: 330, dur: 1.6, vol: 0.025, attack: 0.2, at: 0.1 })
  }
  const time = () => {
    const at = BEATS[k.beat].at
    speak(at ? s.time.replace('{t}', stamp(at, L)) : s.noTime, true)
    if (at) panel(`t${String(k.beat).padStart(2, '0')}`)
    else shush()
    ;[0, 0.16].forEach((d) => note({ f: 660, dur: 0.09, vol: 0.03, at: d, type: 'square' }))
    glow(0.7)
  }
  const sleep = () => {
    if (k.phase !== 'in') return
    // past the last part there is nothing to skip to, and a tap on the black screen never sends the clock back
    const n = BEATS[k.beat + 1]
    if (n) k.t = n.t
    else k.t = Math.max(k.t, END)
    hush({ f: 500, to: 120, q: 0.7, dur: 1.4, vol: 0.09, attack: 0.4 })
    sfx('tecido', { vol: 0.16 * (1 - k.beat / 16) })
    advance()
  }

  // ------------------------------------------------ the end, and what comes back
  const found = () => {
    k.phase = 'found'
    root.classList.add('is-bare', 'is-found')
    root.classList.remove('is-edge')
    speak(s.found)
    const b = $<HTMLButtonElement>('.rr-play')
    b.hidden = false
    if (!reduced) gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 1.6, delay: 1.4 })
    if (stage.contains(document.activeElement) || document.activeElement === document.body) b.focus({ preventScroll: true })
    cap(x('steps on a wet floor, then someone close by', 'passos num chão molhado, depois alguém bem perto'))
    layers?.lamp.set(0.02, 2)
    if (hasSfx('passo-concreto')) for (let i = 0; i < 4; i++) sfx('passo-concreto', { vol: 0.2 + i * 0.05, at: i * 0.55, pan: -0.6 + i * 0.2 })
    else for (let i = 0; i < 4; i++) hush({ f: 700, to: 300, q: 1, dur: 0.16, vol: 0.1, at: i * 0.55 })
  }
  const pen = () => {
    // on a later visit the notepad still has the last words of the one before
    const said = k.phase === 'done' || k.phase === 'out' ? k.said : k.before
    const n = $('.rr-n')
    n.textContent = said.length ? said.slice(-4).join('\n') : LIST[L]
    n.classList.toggle('is-many', (n.textContent ?? '').length > 60)
  }
  /** Everything lost, in the order it should return: what was held, then what lasted longest. */
  const order = () => {
    const o: HTMLElement[] = [part('box')!]
    if (k.held) o.push(thing(k.held))
    letters.slice(k0, k1 + 1).forEach((l) => o.push(l))
    ;[...all].filter((t) => t !== k.held).sort((a, b) => THINGS[b].gone - THINGS[a].gone).forEach((t) => o.push(thing(t)))
    extra.slice().reverse().forEach((i) => o.push(letters[i]))
    Object.entries(PARTS).sort((a, b) => b[1] - a[1]).forEach(([p]) => p !== 'box' && part(p) && o.push(part(p)!))
    return o
  }
  const settle = () => {
    root.classList.remove('is-bare', 'is-found', 'is-last', 'is-edge', 'is-out', 'is-his')
    hand.classList.remove('is-thin')
    $('.rr-play').hidden = true
    gsap.killTweensOf('.rr-rec')
    gsap.set('.rr-rec', { opacity: 1 })
  }
  const play = () => {
    if (k.phase !== 'found') return
    k.phase = 'back'
    $('.rr-play').hidden = true
    if (hasSfx('fita-entra')) sfx('fita-entra', { vol: 0.32 })
    else hush({ f: 1800, q: 3, dur: 0.06, vol: 0.4 })
    speak(s.first)
    cap(x('a tape starts; a man says his name', 'uma fita começa; um homem diz o nome dele'))
    const lines = k.said.length ? k.said.slice(-10) : [s.mute]
    const each = reduced ? 700 : Math.max(2100, Math.min(3600, 26000 / lines.length))
    const back = order()
    const his = document.createElement('p')
    his.textContent = `“${NAME[L]}”`
    his.className = 'is-long'
    ctx.later(reduced ? 0 : 900, () => {
      if (k.phase !== 'back') return
      root.classList.add('is-his') // where the visitor's own words come in a moment
      $('.rr-air').replaceChildren(his)
      void voice('3001.name', { through: 'tape' }).then((v) => {
        if (k.phase !== 'back') return v.stop()
        ctx.later(v.on ? v.seconds * 1000 + 900 : 4600, home)
      })
    })
    const home = () => {
      if (k.phase !== 'back') return
      settle()
      paint(11, 0.1)
      root.classList.add('is-back')
      lines.forEach((t, i) => ctx.later(i * each, () => {
        if (k.phase !== 'back') return
        const p = document.createElement('p')
        p.textContent = t
        p.classList.toggle('is-long', t.length > 48)
        $('.rr-air').replaceChildren(p)
        if (!reduced) grain(p, false, 0.9)
        speak(k.said.length ? s.you : '', true)
        glow(1.2)
        const a = Math.floor((i * back.length) / lines.length)
        const z = Math.floor(((i + 1) * back.length) / lines.length)
        back.slice(a, z).forEach((el, j) => ctx.later((j * each * slow) / Math.max(1, z - a), () => k.phase === 'back' && give(el, 1.5)))
        // the colour returns with the words; it crosses from night to day on the way
        const b = Math.round(10 - ((i + 1) / lines.length) * 10)
        paint(b, 1.6)
        ;[196, 247, 294, 370, 392, 494, 587].slice(0, 2 + Math.round((i / lines.length) * 4)).forEach((f, j) => note({ f, dur: 2.6, vol: 0.026, type: 'triangle', at: j * 0.09, attack: 0.12 }))
      }))
      ctx.later(lines.length * each + 900, () => k.phase === 'back' && finish('done'))
    }
  }
  const span = (n: number) => {
    const m = Math.floor(n / 60)
    const r = Math.round(n % 60)
    return m ? `${m} ${s.min[m === 1 ? 0 : 1]}${r ? ` ${s.and} ${r} ${s.sec}` : ''}` : `${r} ${s.sec}`
  }
  const finish = (p: 'done' | 'out', quick = false) => {
    if (p === 'done' && !quick) sfx('fita-sai', { vol: 0.24 })
    shush()
    k.phase = p
    settle()
    root.classList.remove('is-back')
    $('.rr-air').replaceChildren()
    order().forEach((el) => give(el, quick ? 0 : 1.2))
    if (k.held) {
      const h = thing(k.held)
      if (h.parentElement === hand) move(h, cell(k.held))
      hand.classList.remove('is-full')
    }
    paint(0, p === 'out' ? 0.4 : 1.2)
    label()
    pen()
    all.forEach((t) => (thing(t).disabled = true))
    const at = stamp(BEATS[p === 'done' ? 14 : k.beat].at ?? [5, 0, 19], L)
    const e = $('.rr-end')
    e.innerHTML = `<h2 tabindex="-1">${p === 'done' ? s.done : s.out}</h2>${p === 'done' ? `<p>${s.doneP}</p><p>${s.gone.replace('{m}', span(k.real)).replace('{t}', at)}${k.held ? ` ${s.first2.replace('{a}', THINGS[k.held].the[L])}` : ''}</p>` : `<p>${k.beat >= BEATS.length - 1 ? s.outP2 : s.outP.replace('{t}', at)}</p>`}
      <p class="rr-kept" role="status">${k.said.length ? s.kept : ''}</p><div><button type="button" class="rr-again">${s.again}</button>${getNote<string[]>(KEY, []).length ? `<button type="button" class="rr-wipe is-q">${s.wipe}</button>` : ''}<button type="button" class="rr-file is-q">${s.read}</button></div>`
    e.hidden = false
    stage.classList.add('is-end')
    if (!quick) e.querySelector('h2')!.focus({ preventScroll: true })
    if (!quick) [196, 294, 392, 494].forEach((f, j) => note({ f, dur: 3.4, vol: 0.035, type: 'triangle', at: j * 0.12, attack: 0.2 }))
  }
  /** Out at any point. Nobody listened unless play was pressed. */
  const leave = () => finish(k.phase === 'back' ? 'done' : 'out')
  const restart = () => {
    Object.assign(k, start())
    $('.rr-end').hidden = true
    stage.classList.remove('is-end')
    all.forEach((t) => (thing(t).disabled = false))
    pen()
    paint(0, 0.6)
    clock()
    label()
    speak(BEATS[0].line[L])
    field.focus({ preventScroll: true })
  }

  // ------------------------------------------------ the clock
  const advance = () => {
    while (k.phase === 'in' && k.beat + 1 < BEATS.length && k.t >= BEATS[k.beat + 1].t) {
      if (k.beat + 1 === BEATS.length - 1) {
        k.beat++
        paint(k.beat, 1)
        line.textContent = ''
        root.classList.add('is-out')
        field.blur()
        setMix(0, 0)
        cap(x('everything stops', 'tudo para'))
      } else enter(k.beat + 1)
    }
    if (k.phase === 'in' && k.t >= FOUND) {
      root.classList.remove('is-out')
      found()
    }
  }
  let raf = 0
  let last = performance.now()
  let pulse = 0
  let speed = 1
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.25, (now - last) / 1000)
    last = now
    if (document.hidden || !visible || root.querySelector('.mn-b[aria-expanded="true"]')) return
    if (k.phase === 'in' || k.phase === 'back') k.real += dt * speed
    if (k.phase !== 'in') return
    seenT += dt
    if (reduced && k.beat < BEATS.length - 1) return
    // nobody is hurried in the middle of a sentence, up to a point
    const talking = field.value && now / 1000 - typedAt < 7 && k.slack > 0
    if (talking) k.slack -= dt * 0.75
    k.t += dt * speed * (talking ? 0.25 : 1)
    if (k.beat === 13) {
      // the hum grows from twenty to sixty a minute
      const gap = 3 - 2 * Math.min(1, (k.t - BEATS[13].t) / 16)
      pulse += dt * speed
      if (pulse > gap) {
        pulse = 0
        note({ f: 52, to: 49, dur: gap * 0.7, vol: 0.08 + (3 - gap) * 0.03, attack: gap * 0.2, type: 'triangle' })
      }
    }
    advance()
  }
  const io = new IntersectionObserver((e) => (visible = e[0].intersectionRatio > 0.45), { threshold: [0, 0.45, 1] })
  io.observe(stage)

  // ------------------------------------------------ wiring
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (!b) return
    if (b.dataset.o) hold(b.dataset.o as Thing)
    if (b.dataset.p === 'ask') time()
    if (b.dataset.p === 'sleep') sleep()
    if (b.classList.contains('rr-x')) leave()
    if (b.classList.contains('rr-play')) play()
    if (b.classList.contains('rr-again')) restart()
    if (b.classList.contains('rr-file')) $('.sp-file').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    if (b.classList.contains('rr-wipe')) {
      k.said = []
      k.before = []
      setNote(KEY, [])
      pen()
      $('.rr-kept').textContent = s.wiped
      b.remove()
      $('.rr-again').focus()
    }
  })
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !e.defaultPrevented && visible && !root.querySelector('.mn-b[aria-expanded="true"]') && ['in', 'found', 'back'].includes(k.phase)) leave()
  }
  window.addEventListener('keydown', key)
  field.form!.addEventListener('submit', record)
  field.addEventListener('input', () => {
    typedAt = performance.now() / 1000
    glow(0.35)
  })
  // with everything gone, the top bar only shows when a hand moves
  let wake = 0
  const stir = () => {
    root.classList.add('is-stir')
    clearTimeout(wake)
    wake = window.setTimeout(() => root.classList.remove('is-stir'), 3200)
  }
  root.addEventListener('pointermove', stir, { passive: true })
  root.addEventListener('pointerdown', stir, { passive: true })

  // ------------------------------------------------ first time, or after a change of language
  pen()
  clock()
  if (k.held) hand.append(thing(k.held)), hand.classList.add('is-full')
  label()
  if (k.phase === 'back') k.phase = 'done'
  if (k.phase === 'done' || k.phase === 'out') {
    paint(0, 0)
    finish(k.phase, true)
  } else {
    lose(k.beat, 0)
    paint(k.beat, 0.01)
    if (k.phase === 'found') found()
    else speak(BEATS[k.beat].line[L], true)
  }
  layers = { room: loop('escritorio', 0), clock: loop('relogio', 0), lamp: loop('lampada', 0) }
  setMix(level[0], level[1])
  void ctx.entered.then(() => {
    if (k.phase === 'in' && k.beat === 0 && k.t === 0) reads(0)
    last = performance.now()
    raf = requestAnimationFrame(frame)
  })
  if (import.meta.env.DEV) (window as unknown as { __3001: unknown }).__3001 = { k, speed: (n: number) => (speed = n), to: (b: number) => ((k.t = BEATS[b]?.t ?? FOUND), advance()) }
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    Object.values(layers ?? {}).forEach((l) => l.stop())
    layers = null
    shush()
    clearTimeout(wake)
    io.disconnect()
    tweens.revert()
    gsap.killTweensOf([root, line, lamp, '.rr-rec', ...all.map(thing)])
    window.removeEventListener('keydown', key)
    root.removeEventListener('pointermove', stir)
    root.removeEventListener('pointerdown', stir)
    document.querySelectorAll('.rr-fx').forEach((f) => f.remove())
    root.classList.remove('is-dark', 'is-last', 'is-edge', 'is-bare', 'is-found', 'is-out', 'is-back', 'is-stir', 'is-gone')
  })
}

export const view = () => {
  const k = start()
  setHere(...HERE)
  return scpPage({
    id: '3001',
    body: (L) => {
      const s = T[L]
      const calm = document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches
      const title = TITLE[L].lines
      return `<section class="rr" aria-label="${s.region}"><div class="rr-sun" data-p="sun" aria-hidden="true"></div>
        <h1><span class="sr-only">SCP-3001. ${title.join(' ')}</span><span class="rr-t" aria-hidden="true"><small data-p="num">SCP-3001</small>${title.map((w) => `<span>${[...w].map((c) => `<b>${c}</b>`).join('')}</span>`).join('')}</span></h1>
        <div class="rr-desk"><div class="rr-mat" data-p="mat" aria-hidden="true"></div><div class="rr-all">${(Object.keys(THINGS) as Thing[]).map((t) => `<div class="rr-o is-${t}" data-c="${t}"><button type="button" data-o="${t}">${THINGS[t].art.replace('<svg ', '<svg aria-hidden="true" ')}</button></div>`).join('')}</div><p class="rr-hint" data-p="cap">${s.hint}</p></div>
        <div class="rr-air" aria-live="polite"></div>
        <div class="rr-rec"><div class="rr-box" data-p="box" aria-hidden="true"></div>
          <i class="rr-lamp" aria-hidden="true"></i>
          <div class="rr-m"><p class="rr-c" data-p="clock">${s.clock} <b></b></p><p class="rr-line" role="status"></p><button type="button" class="rr-play" hidden>${s.play}</button></div>
          <div class="rr-hand"></div>
          <form class="rr-f" autocomplete="off"><label class="sr-only" for="rr-i">${s.say}</label><input id="rr-i" type="text" maxlength="140" enterkeyhint="send" placeholder="${s.ph}" aria-describedby="rr-p" /><button type="submit" data-p="send">${s.send}</button><span class="sr-only rr-ok" role="status"></span></form>
          <p class="rr-p" id="rr-p">${s.priv}</p>
          <div class="rr-b"><button type="button" data-p="ask">${s.ask}</button><button type="button" data-p="sleep">${calm ? s.next : s.sleep}</button><button type="button" class="rr-x">${s.leave}</button></div></div>
        <div class="rr-end" hidden></div></section>`
    },
    mount: (ctx) => mount(ctx, k),
    scene: (c, out, noise) => {
      const nodes: AudioScheduledSourceNode[] = []
      const air = c.createGain()
      const red = c.createGain()
      air.gain.value = level[0]
      red.gain.value = level[1]
      air.connect(out)
      red.connect(out)
      const n = noise()
      const lp = c.createBiquadFilter()
      const ng = c.createGain()
      lp.type = 'lowpass'
      lp.frequency.value = 620
      ng.gain.value = 0.035
      n.connect(lp).connect(ng).connect(air)
      n.start()
      nodes.push(n)
      // the light: two notes that beat slowly against each other
      for (const [f, v] of [[110, 0.035], [110.35, 0.035], [164.8, 0.012]]) {
        const o = c.createOscillator()
        const g = c.createGain()
        o.frequency.value = f
        g.gain.value = v
        o.connect(g).connect(red)
        o.start()
        nodes.push(o)
      }
      // a tune somebody hums at a desk; it loses notes as the room goes
      const tune = [392, 440, 494, 587, 494, 440, 330, 392]
      let i = 0
      const t = window.setInterval(() => {
        const a = level[0]
        if (a > 0.05 && Math.random() < 0.35 + a * 0.6) note({ f: tune[i % 8], dur: 1.5, vol: 0.03 * a, type: 'triangle', attack: 0.03 })
        i++
      }, 1150)
      mix = { air, red, c }
      return { nodes, end: () => (clearInterval(t), (mix = null)) }
    },
    file: {
      about: [
        x('A place that is almost not there. It has no light, no ground and next to no matter, and so little reality that time barely passes. Hunger does not kill there, and neither do wounds.', 'Um lugar que quase não existe. Não tem luz nem chão, quase não tem matéria, e tem tão pouca realidade que o tempo mal passa. Lá a fome não mata, e os ferimentos também não.'),
        x('On January 2, 2000, an earthquake damaged machines being tested at Site-120. Dr. Robert Scranton, who built them with his wife, Dr. Anna Lang, was pulled in along with a control panel that kept recording.', 'Em 2 de janeiro de 2000, um tremor danificou máquinas em teste no Site-120. O Dr. Robert Scranton, que as criou com a esposa, a Dra. Anna Lang, foi puxado para dentro junto com um painel que continuou gravando.'),
        x('Whatever stays too long comes apart, little by little, until it is as empty as the place. The recordings run for five years, 11 months and 21 days. Most of the time he is talking to the red light on the panel.', 'O que fica lá por muito tempo vai se desfazendo, até ficar tão vazio quanto o lugar. As gravações somam cinco anos, 11 meses e 21 dias. Quase o tempo todo, ele fala com a luz vermelha do painel.'),
      ],
      contain: [
        x('There is no way to contain a place like this. What the Foundation does is change its reality machines so that they never open that way in again.', 'Não dá para conter um lugar assim. O que a Fundação faz é mudar as máquinas que mexem com a realidade, para que nunca mais abram essa passagem.'),
        x('Any member of staff may read about it. Experiments need Level 3 clearance and permission from four Sites.', 'Qualquer funcionário pode ler sobre o caso. Para fazer experimentos é preciso ter nível 3 e a permissão de quatro Sites.'),
      ],
    },
    ours: x('The desk, the things on it, the shopping list and the lines the recorder shows are SCPVerse’s, told from the article’s facts. Whatever you write stays in this browser and is never sent.', 'A mesa, as coisas em cima dela, a lista de compras e as frases do gravador são do SCPVerse, contadas a partir dos fatos do artigo. O que você escreve fica neste navegador e nunca é enviado.'),
    warn: x('The original is much harder to read: it has suicide attempts and a body coming apart. This page leaves both out.', 'O original é bem mais pesado: tem tentativas de suicídio e um corpo se desfazendo. Esta página deixa as duas coisas de fora.'),
  })
}
