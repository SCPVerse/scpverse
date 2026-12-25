// The tape of SCP-179: what the camera of a small probe sent back in October 2003, the only day she ever spoke.
// The page follows her arm. The tape follows her eyes: the visitor turns the camera round to see what she looks at.
import { hush, note } from '../../audio/sound'
import { figure, type Limb } from '../pages/scp179-body'
import { dark, ease, fill, glow, mix, oval, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

const up: Limb = { side: -1, th: 94, k: 1, f: 0 }
const rest: Limb = { side: 1, th: 50, k: 0, f: 0 }
/** The Sun under her feet, as large as the picture. y: its edge. */
const sun = ({ g, w, h }: Shot, y: number, m = 1) => {
  const q = g.createLinearGradient(0, 0, 0, h)
  q.addColorStop(0, rgb([178, 62, 16], m))
  q.addColorStop(Math.min(0.98, Math.max(0.05, y / h)), rgb([255, 176, 82], m))
  q.addColorStop(1, rgb([255, 150, 50], m))
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  const r = w * 1.7
  oval(g, rgb([255, 214, 128], m), w / 2, y + r, r)
  oval(g, rgb([250, 138, 40], m), w / 2, y + r + h * 0.012, r)
  for (let i = 0; i < 260; i++) {
    const a = (rnd(i) - 0.5) * 0.66
    const d = rnd(i + 400) ** 1.6 * h * 0.5
    g.fillStyle = i % 2 ? rgb([255, 214, 130], m, 0.3) : rgb([206, 72, 12], m, 0.24)
    g.beginPath()
    g.ellipse(w / 2 + Math.sin(a) * (r - d), y + r - Math.cos(a) * (r - d - h * 0.02), 9 + d * 0.05, 2 + d * 0.03, a, 0, 7)
    g.fill()
  }
}
const her = (s: Shot, x: number, y: number, u: number, talk = 0) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  figure(g, u, { limbs: [up, rest], nod: 0, t: s.calm ? 0 : s.t, sway: s.calm ? 0 : 1, hair: 190, fade: true, far: u < 1.3 })
  if (talk > 0) {
    g.fillStyle = '#060202'
    g.beginPath()
    g.ellipse(0, -7.8 * u, 0.9 * u, 0.62 * u * talk, 0, 0, 7)
    g.fill()
  }
  g.restore()
}
/** Lines of a bad picture. They do not move by themselves. */
const scan = ({ g, w, h }: Shot, a = 0.1) => {
  g.fillStyle = `rgb(30 8 2 / ${a})`
  for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2)
}
/** The clock of the probe, burnt into the picture. */
const stamp = ({ g, w, h }: Shot, text: string, c = '#2a0d04') => {
  g.font = "700 25px 'Courier Prime', monospace"
  g.textAlign = 'right'
  g.textBaseline = 'alphabetic'
  g.fillStyle = c
  g.fillText(text, w * 0.94, h * 0.1)
  g.textAlign = 'left'
}
const SPOT: [number, number] = [0.27, 0.36]
export const reel179: Reel = {
  id: '179',
  cls: 'Thaumiel',
  route: '#/scp/179',
  ink: '#f7b98a',
  say: [
    [TX('A probe went to look at the Sun.', 'Uma sonda foi olhar o Sol.'), TX('Somebody was already there.', 'Já havia uma pessoa lá.')],
    [TX('Whenever something is about to hit the Earth, she points at it.', 'Quando alguma coisa vai atingir a Terra, ela aponta.'), TX('The arm only comes down when the danger is over.', 'O braço só baixa quando o perigo acaba.')],
    [TX('October 2003. Her lips move, and the radio starts to speak French.', 'Outubro de 2003. Os lábios se mexem, e o rádio começa a falar francês.'), TX('“Je regarde pour vous aussi.” I watch for you as well.', '“Je regarde pour vous aussi.” Eu olho por vocês também.')],
    [TX('Each question waits sixteen minutes and forty seconds for its answer.', 'Cada pergunta espera dezesseis minutos e quarenta segundos pela resposta.'), TX('Then the answers stopped. She went on looking the same way.', 'Depois as respostas pararam. Ela continuou olhando para o mesmo lado.')],
  ],
  ask: TX('Turn the camera round. Find what she is looking at', 'Vire a câmera. Ache o que ela está olhando'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      const n = ease(k)
      sun(s, h * mix(0.66, 0.78, n))
      her(s, w * 0.5, h * mix(0.52, 0.42, n), mix(0.55, 2.7, n * n))
      scan(s)
      stamp(s, '16-10-2003 17:31')
    } else if (b === 2) {
      sun(s, h * 0.95)
      // the picture catches her a few times a second, and no more
      const f = Math.floor(t * 2.5)
      her(s, w * 0.5, h * 0.6, mix(8.6, 9.4, ease(k)), k > 0.1 && k < 0.94 && !s.calm ? 0.35 + rnd(f) * 0.9 : 0.5)
      scan(s, 0.13)
      stamp(s, '17:34')
    } else if (b === 3) {
      const n = ease(k)
      sun(s, h * mix(0.92, 0.72, n), mix(1, 0.86, n))
      her(s, w * 0.5, h * mix(0.55, 0.4, n), mix(7, 3, n))
      scan(s)
      const min = Math.floor(k * 5)
      stamp(s, ['17:55', '18:12', '18:29', '18:45', '19:02'][Math.min(4, min)])
    } else {
      // the other way: what is behind the camera
      fill(s, '#1f0f0a')
      glow(g, w * 1.02, h * 1.05, h * 0.95, [240, 120, 40], 0.5)
      for (let i = 0; i < 150; i++) {
        const [x, y] = [rnd(i) * w, rnd(i + 200) * h]
        if (Math.hypot(x - SPOT[0] * w, y - SPOT[1] * h) < 46) continue
        oval(g, rgb([255, 226, 196], 1, 0.3 + rnd(i + 9) * 0.5), x, y, 0.8 + rnd(i + 31) ** 5 * 2.4)
      }
      const [ex, ey] = [w * SPOT[0], h * SPOT[1]]
      const near = Math.max(0, 1 - Math.hypot((s.hx - SPOT[0]) * (w / h), s.hy - SPOT[1]) / 0.34)
      const q = Math.max(near * 0.35, ease(s.p))
      glow(g, ex, ey, 20 + q * 74, [120, 190, 255], 0.35 + q * 0.4)
      const r = 3.2 + q * 19
      oval(g, '#cfe8ff', ex, ey, r)
      if (r > 7) {
        // blue, with something green on it, and all of it lit: the Sun is behind the camera
        g.save()
        g.beginPath(); g.arc(ex, ey, r, 0, 7); g.clip()
        g.fillStyle = '#3d8fd6'
        g.fillRect(ex - r, ey - r, r * 2, r * 2)
        oval(g, '#6da862', ex - r * 0.2, ey - r * 0.3, r * 0.45, r * 0.3, 0.5)
        oval(g, '#6da862', ex + r * 0.25, ey + r * 0.45, r * 0.3, r * 0.42, 0.2)
        oval(g, 'rgb(255 255 255 / .8)', ex + r * 0.3, ey - r * 0.1, r * 0.55, r * 0.1, -0.3)
        g.restore()
      }
      // the camera's own frame follows the hand
      const [cx, cy, c] = [s.hx * w, s.hy * h, 74]
      g.strokeStyle = '#f7b98a'
      g.lineWidth = 3
      g.beginPath()
      for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        g.moveTo(cx + a * c, cy + d * (c - 24)); g.lineTo(cx + a * c, cy + d * c); g.lineTo(cx + a * (c - 24), cy + d * c)
      }
      g.stroke()
      scan(s, 0.16)
    }
    if (b !== 4) dark(s, w * 0.5, h * 0.48, w * 0.95, 0.3 + span(k, 0.9, 1) * 0.1)
  },
  hit: (b) => {
    if (b === 0) note({ f: 98, to: 147, dur: 3.4, vol: 0.05, attack: 0.8 })
    if (b === 2) hush({ f: 1800, q: 0.7, dur: 0.6, vol: 0.06 }), note({ f: 220, dur: 0.5, vol: 0.04, at: 0.5 })
    if (b === 3) note({ f: 147, to: 98, dur: 2.6, vol: 0.05, attack: 0.4 })
    if (b === 4) note({ f: 294, dur: 1.6, vol: 0.03, attack: 0.4 })
  },
  work: (p) => note({ f: 294 + p * 146, dur: 0.12, vol: 0.02, attack: 0.02 }),
}
