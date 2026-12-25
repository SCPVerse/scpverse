// The tape of SCP-015: a camera left alone with it, and a signal that keeps dropping out. Nothing ever moves on this tape,
// and after every cut there is one more pipe. Your part is to keep looking: while you do, none of them grows.
import { hush, note } from '../../audio/sound'
import { inside, LID } from '../pages/scp015-in'
import { fist, jet, warm } from '../pages/scp015-hand'
import { at, heap, lay, tape, tube, type Def, type Pt } from '../pages/scp015-pipes'
import { ease, fill, mix, span, TX, type Reel, type Shot } from './kit'

const START: Def[] = [
  { m: 'granite', w: 104, p: [[-0.05, 0.24], [0.3, 0.24], [0.3, 1.05]] },
  { m: 'steel', w: 84, p: [[0.82, -0.05], [0.82, 0.66], [1.05, 0.66]] },
]
/** In the order they turn up. */
const MORE: Def[] = [
  { m: 'bone', w: 64, p: [[1.05, 0.3], [0.56, 0.3], [0.56, 0.62]] },
  { m: 'wood', w: 72, p: [[0.12, 1.05], [0.12, 0.7], [0.46, 0.7], [0.46, 0.46]] },
  { m: 'ash', w: 60, p: [[0.42, -0.05], [0.42, 0.16], [0.68, 0.16], [0.68, 0.84]] },
  { m: 'steel', w: 52, p: [[-0.05, 0.5], [0.2, 0.5], [0.2, 0.38], [0.52, 0.38]] },
  { m: 'granite', w: 70, p: [[1.05, 0.86], [0.36, 0.86], [0.36, 0.56]] },
  { m: 'bone', w: 90, p: [[0.5, -0.05], [0.5, 0.52]] },
]
const kept = new Map<string, HTMLCanvasElement>()
/** The corner with `n` new pipes in it. Drawn once for each, since nothing on it ever moves. */
const corner = (s: Shot, n: number) => {
  const { g, w, h } = s
  const key = `${Math.round(w)}x${Math.round(h)}:${n}`
  let c = kept.get(key)
  if (!c) {
    if (kept.size > 8) kept.clear()
    c = document.createElement('canvas')
    c.width = Math.round(w)
    c.height = Math.round(h)
    const q = c.getContext('2d')!
    const u = h / 620
    heap(q, w, h, u, 1207)
    START.forEach((d, i) => { const r = lay(d, w, h, u); tube(q, r, 0, r.len, { n: i }) })
    MORE.slice(0, n).forEach((d, i) => { const r = lay(d, w, h, u); tube(q, r, 0, r.len, { n: i + 4, open: true }); if (i < n - 1) tape(q, r, r.len - 14) })
    kept.set(key, c)
  }
  g.drawImage(c, 0, 0, w, h)
}
/** The signal goes for a moment. */
const drop = (s: Shot, a: number) => { if (a > 0) (s.g.fillStyle = `rgb(9 23 20 / ${Math.min(1, a)})`), s.g.fillRect(0, 0, s.w, s.h) }
/** Pictures `each` long, with the dark between them. */
const cuts = (s: Shot, q: number, from: number) => {
  const n = Math.floor(q)
  corner(s, Math.min(MORE.length, from + n))
  const f = q - n
  drop(s, Math.max(1 - f / 0.14, (f - 0.86) / 0.14))
}
const FELT = ['rats', 'sea', 'insects'] as const

export const reel015: Reel = {
  id: '015',
  cls: 'Euclid',
  route: '#/scp/015',
  ink: '#4f8f7d',
  say: [
    [TX('Nothing moves on this tape.', 'Nada se mexe nesta fita.'), TX('The camera fails for a second, and there is one more pipe.', 'A câmera falha um segundo, e tem um cano a mais.')],
    [TX('A warehouse of pipes that grow while no one is watching.', 'Um galpão de canos que crescem quando ninguém olha.'), TX('It had reached eleven other buildings.', 'Já tinha chegado a onze outros prédios.')],
    [TX('They rested a bare hand on three of them.', 'Encostaram a mão em três deles.'), TX('Rats. Sea water. Insects of no known kind.', 'Ratos. Água do mar. Insetos de um tipo desconhecido.')],
    [TX('Then someone tried to tighten a joint.', 'Depois alguém tentou apertar uma junta.'), TX('Three pipes burst. It lasted seconds and stopped dead.', 'Três canos estouraram. Durou segundos e parou de repente.')],
  ],
  ask: TX('Keep looking', 'Fique olhando'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const u = h / 620
    if (b === 0) cuts(s, k * 2.98, 0)
    else if (b === 2) {
      const n = Math.min(2, Math.floor(k * 3))
      const q = k * 3 - n
      fill(s, LID)
      const c = g.createRadialGradient(w / 2, h * 0.46, 10, w / 2, h * 0.46, h * 0.8)
      c.addColorStop(0, 'rgb(142 56 48 / 0.9)'); c.addColorStop(1, 'rgb(142 56 48 / 0)')
      g.fillStyle = c
      g.fillRect(0, 0, w, h)
      const r = lay({ m: (['wood', 'steel', 'ash'] as const)[n], w: 210, p: [[-0.05, 0.46], [1.05, 0.46]] }, w, h, u)
      inside(g, r, r.len / 2, r.len, calm ? 1.3 : t, FELT[n])
      const [x, y] = at(r, r.len * (calm ? 0.5 : 0.46 + q * 0.08))
      warm(g, x, y + 10 * u, u * 1.9)
      drop(s, Math.max(1 - q / 0.1, (q - 0.92) / 0.08))
    } else if (b === 3) {
      corner(s, 3)
      const near = span(k, 0.04, 0.34)
      const go = span(k, 0.4, 0.44)
      const x = mix(w * 1.02, w * 0.79, near)
      const y = mix(h * 1.05, h * 0.78, near)
      if (k < 0.44) fist(g, x, y, u * 1.45, [w * 1.06, h * 1.25], -0.1)
      const from: Pt[] = [[w * 0.82, h * 0.44], [w * 0.56, h * 0.5], [w * 0.3, h * 0.5]]
      // it is on for a while and then it is not
      if (k >= 0.4 && k < 0.84) jet(g, w, h, from, t, go, ['#2c8791', '#8fd8d2', '#f2fffa'], calm)
    } else {
      // it only gets away with it while nobody holds the picture
      const q = Math.max(0, s.s - p * 4.6) / 2.2
      const n = Math.min(MORE.length - 3, Math.floor(q))
      corner(s, 3 + n)
      const f = q - Math.floor(q)
      if (!s.hold && q < MORE.length - 3) drop(s, Math.max(n ? 1 - f / 0.16 : 0, (f - 0.84) / 0.16) * (calm ? 0.8 : 1))
      if (p > 0) {
        const c = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.95)
        c.addColorStop(0, 'rgb(253 246 226 / 0)'); c.addColorStop(1, `rgb(253 246 226 / ${0.45 * ease(p)})`)
        g.fillStyle = c
        g.fillRect(0, 0, w, h)
      }
    }
  },
  hit: (b) => {
    const knock = (at0: number) => [0, 0.46, 0.92].forEach((q) => (note({ f: 104, to: 62, dur: 0.24, vol: 0.16, at: at0 + q }), hush({ f: 420, q: 1.6, dur: 0.06, vol: 0.08, at: at0 + q })))
    if (b === 0) knock(1)
    if (b === 2) for (let i = 0; i < 26; i++) hush({ f: 2300 + (i % 7) * 210, q: 5, dur: 0.035, vol: 0.05, at: i * 0.07 })
    if (b === 3) hush({ f: 700, to: 1000, q: 0.35, dur: 1.9, vol: 0.12, attack: 0.25, at: 1.8 })
    if (b === 4) knock(0.4)
  },
  work: () => {
    if (Math.random() < 0.012) note({ f: 104, to: 62, dur: 0.2, vol: 0.06 })
  },
}
