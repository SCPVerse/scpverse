// P13: the five other ways the monitor calls. Each one is its own object: a phone that has to be picked up, a picture that
// has to be tuned, a page that prints, a team that will not wait long and a Site that goes dark. All of them end at a real
// file, handed over by monitor.ts. Loaded with the first alert, so the first screen stays light.
import { gsap } from 'gsap'
import { getLang } from '../i18n'
import { FORCED, taleOf, x, type Kind, type TaleId, type Text, type Tone } from '../data/alerts'
import { ANY_ORDER, ASK, LATER, OPEN, ORDERS, PS, QUIET, READS, SEEN, SENDERS, TEAM, type Opt, type Order, type Who } from '../data/alerts-field'
import { TALE, type Chapter } from '../data/alerts-tales'
import type { Case } from '../data/alerts'
import type { Pick } from '../data/profile'
import { className, sealOf } from '../data/scps'
import type { Sighting } from '../data/sightings'
import { sites, type Site } from '../data/sites'
import { yuleNow } from '../data/yule'
import { duck, graph, hush, note, playUi, stampSound, telexTick, tick } from '../audio/sound'
import { hasSfx, hush as quiet, sfx, voice } from '../audio/samples'
import { cap } from '../ui/captions'
import { sealSvg } from '../ui/insignia'
import { icons } from '../ui/icons'
import type { GlobeCtl } from './globe'
import { apart, type Live } from './globe-live'
import { CH, CW, dither, hasScene, sceneOf } from './monitor-cam'

export { ORDERS, TEAM } from '../data/alerts-field'
export { LIGHT_AT, TALE } from '../data/alerts-tales'

/** What monitor.ts lends to a kind. */
export interface Sig {
  scp: Pick
  host: HTMLElement
  reduced: boolean
  globe: GlobeCtl
  live: Live
  at: [number, number]
  /** silence: the Site that went dark */
  site: Site | null
  tale: { id: TaleId; n: number; page: Chapter } | null
  /** fax: an older decision with news */
  past: Case | null
  /** Runs once, unless the alert ends first. */
  later(ms: number, fn: () => void): void
  say(t: Text): void
  log(t: Text): void
  /** The file is known: its mark appears on the globe. */
  reveal(): void
  open(): void
  /** Ends the alert. `by`: the visitor pressed something (focus goes back to the room). */
  leave(by: boolean): void
  refuse(): void
  /** Leaves a mark on the globe, and news for later. */
  decide(tone: Tone, label: Text, told?: boolean): void
}
export interface Running { stop(): void; lang(): void }

/** Can this kind show this file? `told`: we have a sentence of our own about it. */
export function can(k: Kind, p: Pick, told: boolean): boolean {
  if ((p as Partial<Sighting>).news) return k === 'found' || k === 'fax'
  if (k === 'cam') return hasScene(p.id)
  if (k === 'call') return !!SEEN[p.id] || told
  if (k === 'team') return !!ORDERS[p.id] || told
  return true
}
/** The nearest of the main Sites that is not on top of the place. */
export const baseOf = (at: [number, number]): Site =>
  sites.filter((s) => s.group === 'main').map((s) => ({ s, d: apart([s.lat, s.lon], at) })).filter((o) => o.d > 18).sort((a, b) => a.d - b.d)[0].s

// ------------------------------------------------------------------ words shared by all
const T = {
  open: x('Open the file', 'Abrir a ficha'), no: x('Not for me', 'Não é para mim'), ours: x('An SCPVerse story:', 'História do SCPVerse:'),
  answer: x('Pick up', 'Atender'), ignore: x('Let it ring', 'Deixar tocar'), hang: x('Hang up', 'Desligar'), line: x('Field line', 'Linha de campo'), ringing: x('The phone is ringing', 'O telefone está tocando'),
  missed: x('Field line: nobody picked up. They left a number', 'Linha de campo: ninguém atendeu. Deixaram um número'), took: x('Field line: call answered', 'Linha de campo: ligação atendida'), fits: x('What you heard matches', 'O que você ouviu bate com'),
  cam: x('Camera with no owner', 'Câmera sem dono'), tune: x('Turn it until the picture stops rolling', 'Gire até a imagem parar de correr'), camOff: x('Close the picture', 'Fechar a imagem'), found: x('Picture held. This is', 'Imagem firme. Isto é'),
  camLost: x('Camera with no owner: the picture is gone', 'Câmera sem dono: a imagem caiu'), camLog: x('A camera we did not install is sending us a picture', 'Uma câmera que não instalamos está mandando imagem'),
  pull: x('Pull the page', 'Puxar a folha'), tear: x('Tear it off and open the file', 'Rasgar e abrir a ficha'), tearW: x('Tear it off and see it on the wiki', 'Rasgar e ver na wiki'), tray: x('Leave it in the tray', 'Deixar na bandeja'),
  faxLog: x('The fax is printing', 'O fax está imprimindo'), team: x('A team is waiting for an order', 'Uma equipe espera uma ordem'), radio: x('on the radio', 'no rádio'), alone: x('No order came. They decided by themselves:', 'A ordem não chegou. Decidiram por conta própria:'),
  moving: x('On the way', 'A caminho'), done: x('Good work', 'Bom trabalho'), rule: x('The file orders:', 'A ficha manda:'), ping: x('Call again', 'Chamar de novo'), ping1: x('Call them', 'Chamar'), drop: x('Leave it', 'Deixar para lá'), fine: x('Thank them', 'Agradecer'),
  waitP: x('Calling', 'Chamando'), matched: x('What answered matches', 'O que respondeu bate com'), itself: x('{site} came back by itself', '{site} voltou sozinho'), wiki: x('This one is real: it happened on the SCP Wiki', 'Este é real: aconteceu na SCP Wiki'),
}
const L = () => getLang()
const siteIn = (t: Text, s: Site): Text => ({ en: t.en.replace('{site}', s.name.en), 'pt-BR': t['pt-BR'].replace('{site}', s.name['pt-BR']) })
const any = <V,>(a: V[]): V => a[Math.floor(Math.random() * a.length)]
/** Voice keys come from the words, so a rewritten line goes silent instead of saying something else. */
export const keyOf = (who: string, t: Text) => {
  let h = 5381
  for (const c of t.en) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0
  return `monitor.${who}.${h.toString(36)}`
}

/** Text that follows the language, and dies with the alert. */
function desk(s: Sig) {
  const words = new Map<HTMLElement, () => string>()
  const ends: (() => void)[] = []
  let gone = false
  const set = (el: HTMLElement, t: Text | (() => string)) => {
    const f = typeof t === 'function' ? t : () => t[L()]
    words.set(el, f)
    el.textContent = f()
    return el
  }
  const el = (tag: string, cls: string, t?: Text | (() => string)) => {
    const e = document.createElement(tag)
    e.className = cls
    return t ? set(e, t) : e
  }
  const btn = (cls: string, t: Text, fn: () => void, icon = '') => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = cls
    b.append(el('span', '', t))
    if (icon) b.insertAdjacentHTML('beforeend', icon)
    b.addEventListener('click', fn)
    return b
  }
  /** Letter by letter; a screen reader gets the line whole through say(). */
  const type = (e: HTMLElement, t: Text, ms = 22, each?: () => void) =>
    new Promise<void>((ok) => {
      if (s.reduced) return void (set(e, t), ok())
      let i = 0
      e.textContent = ''
      const step = () => {
        if (gone) return
        const w = t[L()]
        if (e.dataset.now) i = w.length
        i = Math.min(w.length, i + 1)
        e.textContent = w.slice(0, i)
        if (w[i - 1] !== ' ') each?.()
        if (i < w.length) s.later(ms, step)
        else (set(e, t), ok())
      }
      step()
    })
  const wait = (ms: number) => new Promise<void>((ok) => s.later(ms, ok))
  const focus = (e: HTMLElement | null) => e?.focus({ preventScroll: true })
  const name = (): string => ((s.scp as Partial<Sighting>).news ? '' : s.scp.name[L()])
  /** Who it was: the end of every kind, dressed by each one's own styles. */
  const match = (label: Text, more: { hook?: boolean } = {}) => {
    const box = el('div', `sig-m seal-${sealOf(s.scp)}`)
    const seal = el('span', 'sig-seal')
    seal.innerHTML = sealSvg(sealOf(s.scp))
    seal.setAttribute('aria-hidden', 'true')
    const id = el('p', 'sig-id')
    id.append(el('b', '', () => `SCP-${s.scp.id}`), el('span', '', () => `${name()}. ${className(s.scp)}`))
    box.append(seal, el('p', 'sig-l', label), id)
    if (more.hook) box.append(el('p', 'sig-hook', s.scp.hook))
    if (s.scp.why) box.append(el('p', 'sig-why', s.scp.why))
    if (s.tale) box.append(el('p', 'sig-ours', () => `${T.ours[L()]} ${TALE[s.tale!.id].name[L()]}`))
    return box
  }
  const acts = (leave: Text, by: () => void = () => s.leave(true), open: Text = T.open) => {
    const row = el('div', 'sig-acts')
    row.append(btn('sig-go', open, () => s.open(), icons.arrow), btn('sig-by', leave, by))
    if (s.scp.why) row.append(btn('sig-by', T.no, () => s.refuse()))
    return row
  }
  return {
    set, el, btn, type, wait, focus, match, acts,
    on: () => !gone,
    end: (fn: () => void) => void ends.push(fn),
    running: (): Running => ({
      stop() {
        gone = true
        ends.forEach((f) => f())
      },
      lang: () => words.forEach((f, e) => (e.textContent = f())),
    }),
  }
}
const animate = (d: ReturnType<typeof desk>, fn: (t: number) => void, still: boolean) => {
  let raf = 0
  const t0 = performance.now()
  const go = (now: number) => {
    fn((now - t0) / 1000)
    raf = requestAnimationFrame(go)
  }
  if (still) {
    // calm mode: four pictures a second are enough to follow, and nothing flickers
    const id = window.setInterval(() => fn((performance.now() - t0) / 1000), 250)
    fn(0)
    d.end(() => clearInterval(id))
  } else raf = requestAnimationFrame(go)
  d.end(() => cancelAnimationFrame(raf))
}

// ================================================================== 2. the call
const PHONE = `<svg viewBox="0 0 170 130" aria-hidden="true">
  <path class="ph-s" d="M20 124h130q8 0 6-10l-12-46q-3-10-14-10H40q-11 0-14 10l-12 46q-2 10 6 10z"/>
  <path class="ph-b" d="M24 116h122q6 0 5-7l-11-40q-2-8-11-8H41q-9 0-11 8l-11 40q-1 7 5 7z"/>
  <circle class="ph-d" cx="85" cy="88" r="21"/>${Array.from({ length: 10 }, (_, i) => `<circle class="ph-h" cx="${(85 + Math.cos(i * 0.55 - 0.6) * 14.5).toFixed(1)}" cy="${(88 + Math.sin(i * 0.55 - 0.6) * 14.5).toFixed(1)}" r="2.6"/>`).join('')}
  <circle class="ph-l" cx="134" cy="76" r="5"/>
  <path class="ph-s" d="M50 62v-9h10v9zM110 62v-9h10v9z"/>
  <g class="ph-r"><path class="ph-k" d="M14 52q-6-24 14-32 57-16 114 0 20 8 14 32-2 6-10 6h-20q-8 0-9-8-1-9-9-10-23-4-46 0-8 1-9 10-1 8-9 8H24q-8 0-10-6z"/><path class="ph-g" d="M30 26q55-15 110 0" /></g>
</svg>`

export function call(s: Sig): Running {
  const d = desk(s)
  const { host } = s
  const page = s.tale?.page
  const seen = SEEN[s.scp.id]
  const who: Who | 'd' | 'e' | 'f' = page?.who ?? seen?.who ?? any(['a', 'b'] as const)
  const q = page?.ask ? { ask: page.ask, you: page.you!, back: page.back!, tone: ['log', 'log'] as [Tone, Tone] } : ASK[seen?.ask ?? 'stay']
  const see = seen?.see ?? [any(READS), s.scp.hook]
  const lines = page ? [...page.lines, page.bridge, seen ? seen.see[0] : s.scp.hook] : [any(OPEN[who as 'a' | 'b']), ...see]
  host.innerHTML = `<div class="call"><div class="call-ph">${PHONE}</div><div class="call-r"><div class="call-top"><p class="call-who"></p><canvas class="call-w" width="560" height="96" aria-hidden="true"></canvas></div><div class="call-say"></div><div class="call-do"></div></div></div>`
  const $ = (c: string) => host.querySelector<HTMLElement>(c)!
  const box = $('.call')
  const say = $('.call-say')
  const act = $('.call-do')
  d.set($('.call-who'), page?.label ?? T.line)

  // the wave: the recorded voice when there is one, a murmur of its own when there is only text
  const wave = $('.call-w') as HTMLCanvasElement
  const g = wave.getContext('2d')!
  let talk = 0
  let ear: AnalyserNode | null = null
  const buf = new Uint8Array(128)
  const past = new Array<number>(70).fill(0)
  let beat = 0
  animate(d, (t) => {
    let v = 0
    if (ear) {
      ear.getByteTimeDomainData(buf)
      v = Math.min(1, buf.reduce((a, b) => Math.max(a, Math.abs(b - 128)), 0) / 60)
    } else if (talk) v = (0.25 + 0.75 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 3.7 + 1))) * talk
    else if (box.classList.contains('is-ring')) v = t % 3 < 1.5 ? 0.35 + 0.3 * Math.abs(Math.sin(t * 60)) : 0
    if (t - beat > 0.045) {
      beat = t
      past.push(v)
      past.shift()
    }
    g.clearRect(0, 0, 560, 96)
    g.fillStyle = '#ffb547'
    past.forEach((p, i) => {
      const h = Math.max(2, p * 84)
      g.globalAlpha = 0.25 + 0.75 * (i / 70)
      g.fillRect(i * 8, 48 - h / 2, 5, h)
    })
  }, s.reduced)
  const listen = () => {
    const a = graph()
    if (!a) return
    ear = a.ctx.createAnalyser()
    ear.fftSize = 256
    a.speech.connect(ear)
  }
  const deaf = () => {
    const a = graph()
    if (ear && a) a.speech.disconnect(ear)
    ear = null
  }
  d.end(() => (deaf(), quiet()))

  const ring = () => {
    if (!d.on() || !box.classList.contains('is-ring')) return
    if (hasSfx('telefone')) sfx('telefone', { vol: s.reduced ? 0.2 : 0.45 })
    else for (const at of s.reduced ? [0] : [0, 0.75]) for (let i = 0; i < 9; i++) note({ f: i % 2 ? 1180 : 940, dur: 0.05, vol: 0.022, at: at + i * 0.065, type: 'triangle' })
    box.classList.add('is-buzz')
    s.later(1350, () => box.classList.remove('is-buzz'))
    s.later(3000, ring)
  }
  box.classList.add('is-ring')
  s.log(T.ringing)
  s.say(T.ringing)
  cap(T.ringing)
  s.live.ring(s.at, { far: 12 })
  act.append(d.btn('sig-go call-up', T.answer, () => void pick()), d.btn('sig-by', T.ignore, () => (s.log(T.missed), s.leave(true))))
  s.later(500, ring)
  s.later(32_000, () => box.classList.contains('is-ring') && (s.log(T.missed), s.leave(false)))

  /** One sentence: on the screen, and in the voice when it exists. */
  const speak = async (t: Text, me = false) => {
    const p = d.el('p', me ? 'call-me' : 'call-it')
    say.append(p)
    say.scrollTop = say.scrollHeight
    s.say(t)
    if (me) return void d.set(p, () => (L() === 'en' ? `You: “${t.en}”` : `Você: “${t['pt-BR']}”`))
    const v = await voice(keyOf(who, t), { through: 'phone' })
    if (!d.on()) return v.stop()
    if (v.on) {
      listen()
      d.set(p, t)
      await v.done
      deaf()
    } else {
      talk = 1
      let n = 0
      await d.type(p, t, 30, () => { say.scrollTop = say.scrollHeight; if (n++ % 3 === 0) hush({ f: 320 + Math.random() * 500, q: 5, dur: 0.05, vol: 0.012 }) })
      talk = 0
    }
    say.scrollTop = say.scrollHeight
    await d.wait(s.reduced ? 1100 + t[L()].length * 34 : 700)
  }
  async function pick() {
    box.classList.remove('is-ring')
    box.classList.add('is-up')
    act.replaceChildren()
    if (!hasSfx('telefone-tira')) playUi('press')
    sfx('telefone-tira')
    s.log(T.took)
    d.focus(Object.assign(say, { tabIndex: -1 }))
    await d.wait(600)
    for (const t of lines) await speak(t)
    if (!d.on()) return
    if (q === ASK.stay || page?.ask || seen) {
      await speak(q.ask)
      const row = q.you.map((t, i) => d.btn('call-key', { en: `“${t.en}”`, 'pt-BR': `“${t['pt-BR']}”` }, () => void reply(i as 0 | 1)))
      act.replaceChildren(...row)
      d.focus(row[0])
    } else end()
  }
  async function reply(i: 0 | 1) {
    playUi('click')
    act.replaceChildren()
    d.focus(say)
    await speak(q.you[i], true)
    s.decide(q.tone[i], { en: `Call. You said: “${q.you[i].en}”`, 'pt-BR': `Ligação. Você disse: “${q.you[i]['pt-BR']}”` })
    await speak(q.back[i])
    if (d.on()) end()
  }
  function end() {
    sfx('telefone-poe')
    note({ f: 480, dur: 0.16, vol: 0.02 })
    note({ f: 480, dur: 0.16, vol: 0.02, at: 0.35 })
    box.classList.add('is-end')
    s.reveal()
    const m = d.match(T.fits)
    const row = d.acts(T.hang)
    act.replaceChildren(m, row)
    s.say({ en: `${T.fits.en} SCP-${s.scp.id}`, 'pt-BR': `${T.fits['pt-BR']} SCP-${s.scp.id}` })
    stampSound()
    if (!s.reduced) gsap.fromTo(m, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' })
    d.focus(row.querySelector('button'))
    s.later(30, () => (say.scrollTop = say.scrollHeight))
  }
  const { stop, lang } = d.running()
  return { stop, lang }
}

// ================================================================== 3. the camera
export function cam(s: Sig): Running {
  const d = desk(s)
  const page = s.tale?.page
  s.host.innerHTML = `<div class="cam"><div class="cam-s"><canvas width="${CW}" height="${CH}" role="img"></canvas><p class="cam-o" aria-hidden="true"><span></span><span class="cam-tm"></span></p></div><div class="cam-c"></div></div>`
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const cv = $('canvas') as HTMLCanvasElement
  const g = cv.getContext('2d')!
  const box = $('.cam')
  d.set($('.cam-o span'), T.cam)
  s.log(T.camLog)
  s.say(T.camLog)
  const pic = document.createElement('canvas')
  pic.width = CW
  pic.height = CH
  const pg = pic.getContext('2d')!
  const grain = document.createElement('canvas')
  grain.width = grain.height = 160
  const gg = grain.getContext('2d')!
  const im = gg.createImageData(160, 160)
  for (let i = 0; i < im.data.length; i += 4) {
    const v = Math.random() * 235
    im.data[i] = v * 0.86
    im.data[i + 1] = v
    im.data[i + 2] = v * 0.9
    im.data[i + 3] = 255
  }
  gg.putImageData(im, 0, 0)

  const goal = 22 + Math.random() * 56
  let v = goal > 50 ? 4 : 96
  let held = 0
  let locked = 0
  let last = 0
  let roll = 0
  const id = (d.el('label', 'cam-l', T.tune) as HTMLLabelElement)
  const dial = document.createElement('input')
  Object.assign(dial, { type: 'range', min: '0', max: '100', step: '1', value: String(v), className: 'cam-dial', id: 'cam-dial' })
  id.htmlFor = 'cam-dial'
  const off = d.btn('sig-by', T.camOff, () => (s.log(T.camLost), s.leave(true)))
  $('.cam-c').append(id, dial, off)
  let touched = false
  dial.addEventListener('input', () => {
    v = Number(dial.value)
    dial.style.setProperty('--v', String(v))
    touched = true
    hush({ f: 900 + Math.abs(v - goal) * 40, q: 3, dur: 0.05, vol: 0.02 })
  })
  dial.style.setProperty('--v', String(v))
  s.later(70_000, () => !touched && !locked && (s.log(T.camLost), s.leave(false)))

  let scene: Awaited<ReturnType<typeof sceneOf>> | null = null
  void sceneOf(s.scp.id, page?.guest).then((f) => (scene = f))
  cv.setAttribute('aria-label', T.cam[L()])
  const clear = () => (locked ? 1 : Math.max(0, 1 - Math.abs(v - goal) / 34))
  animate(d, (t) => {
    const dt = Math.min(0.1, t - last)
    last = t
    const k = clear()
    if (scene) {
      pg.save()
      scene(pg, t, s.reduced)
      pg.restore()
    }
    const far = v - goal
    roll = locked || k > 0.9 ? roll * 0.8 : (roll + far * dt * 9 + CH * 40) % CH
    if (locked && t - locked < 0.05) roll = 0
    g.fillStyle = '#0c100d'
    g.fillRect(0, 0, CW, CH)
    g.globalAlpha = 0.25 + k * 0.75
    if (s.reduced) {
      g.filter = k < 1 ? `blur(${((1 - k) * 9).toFixed(1)}px)` : 'none'
      g.drawImage(pic, 0, 0)
      g.filter = 'none'
    } else {
      // rows slide sideways the further the dial is from the right place
      const tear = locked ? Math.max(0, 1 - (t - locked) / 0.7) * 26 : (1 - k) * 74
      for (let y = 0; y < CH; y += 6) {
        const n = Math.sin(y * 0.13 + t * 5) * Math.sin(y * 0.031 - t * 2.3)
        const sy = (y + roll + CH) % CH
        g.drawImage(pic, 0, sy, CW, Math.min(6, CH - sy), n * tear, y, CW, 6)
      }
    }
    g.globalAlpha = (1 - k) * 0.7 + 0.05
    const ox = s.reduced ? 0 : Math.floor(t * 12) * 37
    for (let y = -(ox % 160); y < CH; y += 160) for (let i = -((ox * 3) % 160); i < CW; i += 160) g.drawImage(grain, i, y)
    g.globalAlpha = 1
    if (!s.reduced) {
      g.fillStyle = 'rgb(210 240 218 / 0.05)'
      g.fillRect(0, (t * 46) % (CH + 40) - 40, CW, 40)
    }
    g.fillStyle = 'rgb(0 0 0 / 0.22)'
    for (let y = 0; y < CH; y += 3) g.fillRect(0, y, CW, 1)
    const now = new Date()
    $('.cam-tm').textContent = [now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()].map((n) => String(n).padStart(2, '0')).join(':')
    box.style.setProperty('--k', k.toFixed(2))
    if (locked) return
    held = k > 0.88 ? held + dt : 0
    if (held > 0.7) (locked = t, hold())
  }, s.reduced)
  function hold() {
    box.classList.add('is-held')
    tick(0.5)
    sfx('monitor')
    if (!hasSfx('monitor')) (note({ f: 180, to: 90, dur: 0.2, vol: 0.05 }), hush({ f: 2400, to: 600, dur: 0.25, vol: 0.03 }))
    s.reveal()
    const had = document.activeElement === dial
    const c = $('.cam-c')
    c.replaceChildren()
    if (page) {
      const p = d.el('p', 'cam-p', page.lines[0])
      c.append(p)
      s.say(page.lines[0])
      if (s.tale!.id === 'cat') cap(x('Paws on concrete', 'Patas no concreto'))
    }
    const m = d.match(page?.bridge ?? T.found, { hook: true })
    const row = d.acts(T.camOff)
    c.append(m, row)
    s.say({ en: `${T.found.en} SCP-${s.scp.id}. ${s.scp.hook.en}`, 'pt-BR': `${T.found['pt-BR']} SCP-${s.scp.id}. ${s.scp.hook['pt-BR']}` })
    if (!s.reduced) gsap.fromTo(c.children, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.12, ease: 'expo.out' })
    if (had) d.focus(row.querySelector('button'))
  }
  return d.running()
}

// ================================================================== 4. the fax
export function fax(s: Sig): Running {
  const d = desk(s)
  const page = s.tale?.page
  const news = (s.scp as Partial<Sighting>).news
  /** A file we have no sentence for yet: its name is enough, once. */
  const bare = !news && s.scp.hook.en === s.scp.name.en
  s.host.innerHTML = '<div class="fax"><div class="fax-w"><div class="fax-p"></div></div><div class="fax-m"><span class="fax-led" aria-hidden="true"></span><div class="fax-do"></div></div></div>'
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const paper = $('.fax-p')
  const win = $('.fax-w')
  const act = $('.fax-do')
  const box = $('.fax')
  s.log(T.faxLog)
  s.say(T.faxLog)
  const day = new Date(yuleNow().getTime() + (page?.day ?? 0) * 86_400_000)
  const from = page?.from ?? (s.past ? x('Field office', 'Escritório de campo') : any(SENDERS))
  const time = `${String(day.getHours()).padStart(2, '0')}:${String(day.getMinutes()).padStart(2, '0')}`
  type Row = { t: Text | (() => string); c: string } | { pic: true }
  const rows: Row[] = [
    { t: () => (news ? (L() === 'en' ? 'FROM THE WIKI' : 'DA WIKI') : `${L() === 'en' ? 'FROM' : 'DE'}: ${from[L()].toUpperCase()}`), c: 'fax-h' },
    { t: () => `${L() === 'en' ? 'TO: OPERATIONS ROOM' : 'PARA: SALA DE OPERAÇÕES'}`, c: 'fax-h' },
    { t: () => `${day.toLocaleDateString(L())}  ${time}`, c: page?.day ? 'fax-h fax-odd' : 'fax-h' },
  ]
  if (news) rows.push({ t: news.kind, c: 'fax-b' }, { t: s.scp.hook, c: 'fax-b' }, { t: T.wiki, c: 'fax-s' })
  else if (page) for (const t of page.lines) rows.push({ t, c: page.lines.length > 2 && t.en.length < 9 ? 'fax-big' : 'fax-b' })
  else if (s.past) {
    const when = new Date(s.past.when)
    const p = s.past
    rows.push(
      { t: () => (L() === 'en' ? `ABOUT YOUR ORDER OF ${when.toLocaleDateString('en')}, ${when.toTimeString().slice(0, 5)}` : `SOBRE A SUA ORDEM DE ${when.toLocaleDateString('pt-BR')}, ${when.toTimeString().slice(0, 5)}`), c: 'fax-b' },
      { t: p.label, c: 'fax-s' },
      { t: any(LATER[p.tone === 'star' ? 'log' : p.tone]), c: 'fax-b' },
    )
  } else rows.push({ pic: true }, ...(bare ? [] : [{ t: s.scp.hook, c: 'fax-b' }]), { t: any(PS), c: 'fax-s' })
  if (page) rows.push({ t: page.bridge, c: 'fax-s' }, ...(bare ? [] : [{ t: s.scp.hook, c: 'fax-b' }]))
  rows.push({ t: () => (news ? news.title[L()] : `REF. SCP-${s.scp.id}`), c: 'fax-big' })
  if (!news) rows.push({ t: () => `${s.scp.name[L()]}. ${className(s.scp)}`, c: 'fax-s' })
  if (s.scp.why) rows.push({ t: s.scp.why, c: 'fax-why' })
  if (s.tale) rows.push({ t: () => `${T.ours[L()]} ${TALE[s.tale!.id].name[L()]}`, c: 'fax-why' })

  let fast = s.reduced
  const hurry = () => {
    fast = true
    paper.querySelectorAll<HTMLElement>('p').forEach((p) => (p.dataset.now = '1'))
  }
  act.append(d.btn('sig-by fax-pull', T.pull, hurry))
  paper.addEventListener('click', hurry)
  const down = () => (win.scrollTop = win.scrollHeight)
  void (async () => {
    if (!s.reduced) await d.wait(500)
    for (const r of rows) {
      if (!d.on()) return
      if ('pic' in r) {
        const c = dither(await sceneOf(s.scp.id), 152, 104)
        if (!d.on()) return
        c.className = 'fax-pic'
        c.setAttribute('aria-hidden', 'true')
        const w = document.createElement('div')
        w.className = 'fax-pw'
        w.append(c)
        paper.append(w)
        for (let h = 0; h <= 208; h += 5) {
          w.style.height = `${h}px`
          down()
          if (fast) continue
          if (h % 15 === 0) hush({ f: 1500 + (h % 45) * 24, q: 6, dur: 0.05, vol: 0.02 })
          await d.wait(44)
          if (!d.on()) return
        }
        w.style.height = '208px'
        continue
      }
      const p = d.el('p', r.c)
      if (fast) p.dataset.now = '1'
      paper.append(p)
      const t: Text = typeof r.t === 'function' ? { en: r.t(), 'pt-BR': r.t() } : r.t
      let n = 0
      if (fast) d.set(p, r.t)
      else {
        await d.type(p, t, 17, () => { if (n++ % 2 === 0) telexTick(); down() })
        d.set(p, r.t)
        hush({ f: 700, to: 320, q: 2, dur: 0.12, vol: 0.03 })
        await d.wait(150)
      }
      down()
    }
    if (!d.on()) return
    box.classList.add('is-out')
    if (!hasSfx('papel')) hush({ f: 2600, to: 900, dur: 0.3, vol: 0.05 })
    sfx('papel')
    s.reveal()
    s.say({ en: paper.innerText.slice(0, 700), 'pt-BR': paper.innerText.slice(0, 700) })
    if (page?.ask) return reply(page)
    finish()
  })()
  /** The back of the page: two lines to choose from, and the machine eats the answer. */
  function reply(p: Chapter) {
    act.replaceChildren(d.el('p', 'fax-q', p.ask!), ...p.you!.map((t, i) => d.btn('fax-key', t, async () => {
      s.decide('log', { en: `Fax. You wrote: “${t.en}”`, 'pt-BR': `Fax. Você escreveu: “${t['pt-BR']}”` }, true)
      sfx('caneta')
      act.replaceChildren()
      const mine = d.el('p', 'fax-hand', t)
      paper.append(mine)
      down()
      s.say(p.back![i])
      await d.wait(900)
      const b = d.el('p', 'fax-s')
      paper.append(b)
      await d.type(b, p.back![i], 17, () => (telexTick(), down()))
      down()
      if (d.on()) finish(true)
    })))
    ;(act.querySelector('button') as HTMLElement).focus({ preventScroll: true })
  }
  function finish(focus = !!act.contains(document.activeElement)) {
    const wiki = news && !s.scp.route!.startsWith('#')
    act.replaceChildren(d.btn('sig-go', wiki ? T.tearW : T.tear, () => {
      if (!hasSfx('papel-grande')) hush({ f: 3200, to: 700, q: 0.7, dur: 0.45, vol: 0.12 })
      sfx('papel-grande')
      if (s.reduced) return s.open()
      box.classList.add('is-torn')
      gsap.to(win, { y: -46, rotation: 3.5, duration: 0.5, ease: 'back.out(2)', onComplete: () => void (d.on() && s.open()) })
      if (wiki) gsap.to(win, { y: 0, rotation: 0, duration: 0.4, delay: 1.2 })
    }, icons.arrow), d.btn('sig-by', T.tray, () => s.leave(true)))
    if (s.scp.why) act.append(d.btn('sig-by', T.no, () => s.refuse()))
    // the machine got taller: keep the end of the page in sight
    s.later(30, down)
    if (focus) (act.querySelector('button') as HTMLElement).focus({ preventScroll: true })
  }
  return d.running()
}

// ================================================================== 5. the team
export function team(s: Sig, rule: Text | null): Running {
  const d = desk(s)
  const page = s.tale?.page
  const own = page?.order ?? ORDERS[s.scp.id]
  const o: Order = own ?? { team: any(Object.keys(TEAM)), say: any(ANY_ORDER.say), opts: ANY_ORDER.opts, alone: 0 }
  const tm = TEAM[o.team]
  const base = baseOf(s.at)
  s.host.innerHTML = '<div class="team"><i class="team-f" aria-hidden="true"></i><header><b class="team-c"></b><span class="team-n"></span></header><p class="team-say"></p><div class="team-o"></div></div>'
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const box = $('.team')
  const opts = $('.team-o')
  box.style.setProperty('--tm', tm.ink[0])
  box.style.setProperty('--tk', tm.ink[1])
  $('.team-c').textContent = tm.code
  d.set($('.team-n'), () => `“${tm.nick}” ${T.radio[L()]}`)
  s.log({ en: `${tm.code}: ${T.team.en.toLowerCase()}`, 'pt-BR': `${tm.code}: ${T.team['pt-BR'].toLowerCase()}` })
  s.live.ring(s.at, { far: 9 })
  // squelch: the radio opens
  hush({ f: 1800, q: 0.8, dur: 0.16, vol: 0.05 })
  note({ f: 1240, dur: 0.07, vol: 0.02, at: 0.18 })
  let sent = false
  void (async () => {
    s.say(o.say)
    const v = await voice(keyOf('r', o.say), { through: 'radio' })
    if (!d.on()) return v.stop()
    if (v.on) (d.set($('.team-say'), o.say), await v.done)
    else await d.type($('.team-say'), o.say, 20)
    if (!own && !page) opts.before(d.el('p', 'team-h', s.scp.hook))
    if (!d.on()) return
    opts.append(...o.opts.map((p, i) => d.btn('team-key', p.do, () => void send(i as 0 | 1 | 2, false))))
    s.say({ en: o.opts.map((p) => p.do.en).join('. '), 'pt-BR': o.opts.map((p) => p.do['pt-BR']).join('. ') })
    if (s.reduced) return // calm: they wait as long as it takes
    const secs = 26
    box.classList.add('is-hot')
    const fuse = gsap.fromTo($('.team-f'), { scaleX: 1 }, { scaleX: 0, duration: secs, ease: 'none', onComplete: () => void (!sent && send(o.alone, true)) })
    // reading, tabbing or pointing at the options buys time
    const hold = () => fuse.timeScale(0.35)
    const go = () => fuse.timeScale(1)
    box.addEventListener('pointerenter', hold)
    box.addEventListener('pointerleave', go)
    box.addEventListener('focusin', hold)
    box.addEventListener('focusout', go)
    for (const at of [20, 22, 24, 25]) s.later(at * 1000, () => !sent && fuse.progress() > 0.7 && tick(0.7))
    d.end(() => fuse.kill())
    box.addEventListener('team-sent', () => fuse.kill())
  })()
  d.end(() => quiet())

  async function send(i: 0 | 1 | 2, alone: boolean) {
    if (sent) return
    sent = true
    const had = box.contains(document.activeElement)
    box.dispatchEvent(new Event('team-sent'))
    const p: Opt = o.opts[i]
    playUi('press')
    hush({ f: 1800, q: 0.8, dur: 0.12, vol: 0.05 })
    const label = alone ? { en: `${tm.code} decided: ${p.do.en.toLowerCase()}`, 'pt-BR': `${tm.code} decidiu: ${p.do['pt-BR'].toLowerCase()}` } : { en: `Your order to ${tm.code}: “${p.do.en}”`, 'pt-BR': `Sua ordem para a ${tm.code}: “${p.do['pt-BR']}”` }
    s.log(label)
    box.classList.remove('is-hot')
    box.classList.add('is-gone')
    opts.replaceChildren()
    box.querySelector('.team-h')?.remove()
    d.set($('.team-say'), alone ? T.alone : p.do)
    if (had) d.focus(Object.assign($('.team-say'), { tabIndex: -1 }))
    // it happens on the globe first, and only then on the radio
    await new Promise<void>((ok) => {
      const here: [number, number] = [base.lat, base.lon]
      const ms = s.reduced ? 1200 : 2600
      if (p.tone === 'log') s.live.trip(s.at, here, { ms, tone: 'log', big: true, done: ok })
      else s.live.trip(here, s.at, { ms, tone: p.tone, big: true, done: ok })
    })
    if (!d.on()) return
    s.decide(p.tone, label, !!page)
    s.live.ring(s.at, { tone: p.tone, far: p.tone === 'lost' ? 18 : 8 })
    note({ f: p.tone === 'lost' ? 196 : 392, to: p.tone === 'lost' ? 147 : 523, dur: 0.5, vol: 0.04, attack: 0.05 })
    box.classList.remove('is-gone')
    box.classList.add('is-back')
    s.say(p.res)
    const v = await voice(keyOf('r', p.res), { through: 'radio' })
    if (!d.on()) return v.stop()
    const line = $('.team-say')
    if (v.on) d.set(line, p.res)
    else await d.type(line, p.res, 18)
    if (!d.on()) return
    s.reveal()
    const m = d.match(page?.bridge ?? x('The file on this one is', 'A ficha disso é'))
    if (rule && !page) m.querySelector('.sig-id')!.after(d.el('p', 'sig-hook', () => `${T.rule[L()]} ${rule[L()]}`))
    const row = d.acts(T.done)
    opts.replaceChildren(m, row)
    stampSound()
    if (had) d.focus(row.querySelector('button'))
  }
  return d.running()
}

// ================================================================== 6. silence
export function silence(s: Sig): Running {
  const d = desk(s)
  const site = s.site!
  const page = s.tale?.page
  s.host.innerHTML = '<div class="sil"><p class="sil-t"></p><canvas class="sil-w" width="1200" height="120" aria-hidden="true"></canvas><p class="sil-a"></p><div class="sil-o"></div></div>'
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const box = $('.sil')
  const first = siteIn(any(QUIET.first), site)
  d.set($('.sil-t'), first)
  s.log(first)
  s.say(first)
  s.globe.setDark(site.id)
  const loud = duck()
  let lit = false
  const wake = () => {
    if (lit) return
    lit = true
    loud()
    s.globe.setDark(null)
  }
  d.end(wake)
  // the generator winding down, and then only the room
  note({ f: 110, to: 38, dur: 1.8, vol: 0.05, attack: 0.1 })
  cap(x('The hum stops', 'O zumbido para'))

  // the line: flat, until something is on it
  const cv = $('.sil-w') as HTMLCanvasElement
  const g = cv.getContext('2d')!
  const bumps: { at: number; k: number; n: number }[] = []
  let now = 0
  animate(d, (t) => {
    now = t
    g.clearRect(0, 0, 1200, 120)
    g.strokeStyle = lit ? '#ffb547' : '#d9cfbd'
    g.lineWidth = 2.5
    g.beginPath()
    for (let i = 0; i <= 300; i++) {
      const u = t - (300 - i) / 75
      let y = lit ? Math.sin(u * 22) * 7 : s.reduced ? 0 : Math.sin(u * 40) * 0.7
      for (const b of bumps) {
        const e = u - b.at
        if (e > 0 && e < b.n * 0.32) y += Math.sin(e * 90) * b.k * Math.max(0, 1 - ((e % 0.32) / 0.26)) * 46
      }
      g.lineTo(i * 4, 60 - y)
    }
    g.stroke()
  }, s.reduced)

  const heard = page?.lines ?? QUIET.echo.map((o) => any(o))
  let n = 0
  let busy = false
  const o = $('.sil-o')
  const label = d.el('span', '', T.ping1)
  const ping = d.btn('sil-ping', T.ping1, () => void send())
  ping.replaceChildren(label)
  o.append(ping, d.btn('sig-by', T.drop, () => (s.log(siteIn(T.itself, site)), s.leave(true))))
  s.later(90_000, () => !n && (s.log(siteIn(T.itself, site)), s.leave(false)))
  async function send() {
    if (busy) return
    busy = true
    ping.setAttribute('aria-disabled', 'true')
    d.set(label, T.waitP)
    s.live.ring(s.at, { far: 26 + n * 10, ms: 2200 })
    note({ f: 880, dur: 1.2, vol: 0.035, attack: 0.005 })
    note({ f: 880, dur: 0.9, vol: 0.012, at: 0.5 })
    const a = $('.sil-a')
    a.textContent = ''
    await d.wait(1500 + Math.random() * 500)
    if (!d.on()) return
    if (n) {
      bumps.push({ at: now, k: 0.25 + n * 0.25, n: n === 2 ? 3 : 1 })
      for (let i = 0; i < (n === 2 ? 3 : 1); i++) (sfx('batida-porta', { vol: 0.3, at: i * 0.32 }), note({ f: 82, to: 52, dur: 0.16, vol: 0.09, at: i * 0.32 }))
      cap(n === 2 ? x('Three knocks', 'Três batidas') : x('The line opens', 'A linha abre'))
    }
    s.say(heard[n])
    await d.type(a, heard[n], 24)
    n++
    if (n >= heard.length) return void answer()
    busy = false
    ping.removeAttribute('aria-disabled')
    d.set(label, T.ping)
  }
  async function answer() {
    const had = o.contains(document.activeElement)
    if (had) d.focus(Object.assign($('.sil-a'), { tabIndex: -1 }))
    o.replaceChildren()
    await d.wait(1400)
    if (!d.on()) return
    bumps.push({ at: now, k: 0.9, n: 6 })
    if (!page) d.set($('.sil-t'), QUIET.answer)
    const cut = (t?: Text) => (t && !t.en.includes(s.scp.name.en) ? { en: t.en.replace(/^SIGNAL: /, ''), 'pt-BR': t['pt-BR'].replace(/^SINAL: /, '') } : null)
    const what = (!page && cut(s.scp.signal)) || s.scp.hook
    const up = (w: string) => w.charAt(0).toUpperCase() + w.slice(1)
    if (!page) await d.type($('.sil-a'), { en: `${up(what.en)}${/[.!?]$/.test(what.en) ? '' : '.'}`, 'pt-BR': `${up(what['pt-BR'])}${/[.!?]$/.test(what['pt-BR']) ? '' : '.'}` }, 24)
    await d.wait(900)
    if (!d.on()) return
    wake()
    box.classList.add('is-lit')
    const back = siteIn(any(QUIET.back), site)
    s.log(back)
    s.live.ring(s.at, { tone: 'in', far: 12 })
    note({ f: 38, to: 110, dur: 1.2, vol: 0.05, attack: 0.3 })
    s.reveal()
    const row = d.acts(T.fine)
    o.append(d.match(page?.bridge ?? T.matched), row)
    s.say({ en: `${back.en} ${T.matched.en} SCP-${s.scp.id}`, 'pt-BR': `${back['pt-BR']} ${T.matched['pt-BR']} SCP-${s.scp.id}` })
    if (had) d.focus(row.querySelector('button'))
  }
  return d.running()
}

/** Every line that a voice could say, for pesquisa/falas/monitor.json. */
export function script(): { key: string; who: string; en: string; pt: string }[] {
  const out = new Map<string, { key: string; who: string; en: string; pt: string }>()
  const add = (who: string, t: Text) => void out.set(keyOf(who, t), { key: keyOf(who, t), who, en: t.en, pt: t['pt-BR'] })
  for (const w of ['a', 'b'] as const) {
    ;[...OPEN[w], ...READS].forEach((t) => add(w, t))
    Object.values(ASK).forEach((q) => [q.ask, ...q.back].forEach((t) => add(w, t)))
  }
  for (const v of Object.values(SEEN)) v.see.forEach((t) => add(v.who, t))
  const orders = (o: Order) => [o.say, ...o.opts.map((p) => p.res)].forEach((t) => add('r', t))
  Object.values(ORDERS).forEach(orders)
  ANY_ORDER.say.forEach((t) => add('r', t))
  ANY_ORDER.opts.forEach((p) => add('r', p.res))
  for (const t of Object.values(TALE))
    t.pages.forEach((p) => {
      for (const c of [0, 1, 2]) {
        const q = p([c, c, c, c, c])
        if (q.order) orders(q.order)
        if (q.kind === 'call') [...q.lines, q.bridge, ...(q.ask ? [q.ask, ...q.back!] : [])].forEach((l) => add(q.who!, l))
      }
    })
  return [...out.values()]
}
export { FORCED, taleOf }
