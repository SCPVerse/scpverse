// A call to the visitor: the telephone.
import { gsap } from 'gsap'
import { type Tone, type Text } from '../../data/alerts'
import { SEEN, type Who, ASK, READS, OPEN } from '../../data/alerts-field'
import { graph, note, hush, playUi, stampSound } from '../../audio/sound'
import { hasSfx, hush as quiet, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { animate, any, desk, keyOf, L, type Running, type Sig, T } from './kind-desk'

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
