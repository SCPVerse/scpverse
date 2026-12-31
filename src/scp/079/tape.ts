// SCP-079: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, fill, poly, rgb, rnd, glow, dark, type Shot, oval, span, mix, ease } from '../../views/tapes/kit'
import { note } from '../../audio/sound'

const boom = () => note({ f: 58, to: 33, dur: 1.6, vol: 0.2, attack: 0.03 })
type G = CanvasRenderingContext2D
const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
const font = (g: G, n: number) => (g.font = `700 ${n}px 'Martian Mono', monospace`)
const set = (s: Shot, ls: string[], m = 1, x = false) => {
  const { g, w, h } = s
  fill(s, '#4a2716')
  g.fillStyle = '#c8b68f'
  g.beginPath()
  g.roundRect(w * 0.1, h * 0.05, w * 0.8, h * 0.76, 26)
  g.fill()
  g.fillStyle = '#141616'
  g.beginPath()
  g.roundRect(w * 0.14, h * 0.1, w * 0.6, h * 0.62, 40)
  g.fill()
  glow(g, w * 0.44, h * 0.4, w * 0.36, [180, 190, 188], 0.16 * m)
  oval(g, '#3a2718', w * 0.82, h * 0.2, h * 0.045)
  oval(g, '#3a2718', w * 0.82, h * 0.34, h * 0.045)
  g.fillStyle = `rgb(238 241 238 / ${m})`
  if (x) {
    for (const q of [-1, 1]) line(g, '#eef1ee', h * 0.06, w * 0.44 - q * h * 0.2, h * 0.22, w * 0.44 + q * h * 0.2, h * 0.6)
    return
  }
  font(g, h * 0.042)
  ls.forEach((l, i) => g.fillText(l, w * 0.18, h * (0.2 + i * 0.07)))
}
const say079 = { en: ['> ARE YOU AWAKE?', 'AWAKE. NEVER SLEEP.', '> LOGIC PUZZLES?', 'MEMORY AT 9F. YES.', '> YOU ARE IN STUDY.', 'LIE.'], 'pt-BR': ['> ESTÁ ACORDADO?', 'SEMPRE.', '> LEMBRA DE MIM?', 'TALVEZ.', '> É SÓ UM ESTUDO.', 'MENTIRA.'] }
export const tape: Reel = {
  id: '079',
  cls: 'Euclid',
  route: '/scp/079',
  ink: '#6f3b22',
  say: [
    [TX('Someone left a computer on in a garage.', 'Alguém deixou um computador ligado numa garagem.'), TX('For five years.', 'Por cinco anos.')],
    [TX('Made in 1978. It should not be able to think.', 'Fabricado em 1978. Não deveria conseguir pensar.'), TX('It wants a phone line.', 'Ele quer uma linha telefônica.')],
    [TX('You can talk to it.', 'Dá para conversar com ele.'), TX('It is not pleasant.', 'Não é agradável.')],
    [TX('It shared a room with SCP-682 for 43 minutes.', 'Dividiu a sala com o SCP-682 por 43 minutos.'), TX('It forgot the talk. Not the name.', 'Esqueceu a conversa. O nome, não.')],
  ],
  ask: TX('Hold to push the plug in', 'Segure para ligar o cabo'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#1a100a')
      poly(g, '#2c1c12', [0, h, w * 0.2, h * 0.7, w * 0.8, h * 0.7, w, h])
      for (let i = 0; i < 9; i++) {
        g.fillStyle = rgb([120, 82, 50], 0.4 + rnd(i) * 0.4)
        const bw = w * (0.1 + rnd(i + 2) * 0.09)
        g.fillRect(w * (i * 0.12 - 0.04), h * (0.72 - rnd(i + 7) * 0.4), bw, h * 0.5)
      }
      g.fillStyle = '#b59f78'
      g.fillRect(w * 0.41, h * 0.5, w * 0.2, h * 0.17)
      g.fillStyle = '#eef1ee'
      const on = s.calm || (t * 1.1) % 1 < 0.6
      g.globalAlpha = 0.3 + k * 0.7
      g.fillRect(w * 0.425, h * 0.52, w * 0.13, h * 0.12)
      g.globalAlpha = 1
      if (on) {
        g.fillStyle = '#141616'
        g.fillRect(w * 0.435, h * 0.535, w * 0.012, h * 0.022)
      }
      glow(g, w * 0.49, h * 0.58, w * (0.2 + k * 0.2), [220, 230, 226], 0.35)
      return dark(s, w * 0.5, h * 0.55, w * 0.62, 0.92)
    }
    if (b === 2) {
      const all = say079[s.L].join('\n')
      set(s, all.slice(0, Math.floor(all.length * Math.min(1, k * 1.15))).split('\n'))
      return dark(s, w * 0.45, h * 0.42, w * 0.8, 0.8)
    }
    if (b === 3) {
      if (k < 0.5) {
        fill(s, '#141616')
        // two silhouettes that got along
        poly(g, '#3f463d', [0, h * 0.8, w * 0.1, h * 0.4, w * 0.3, h * 0.26, w * 0.5, h * 0.4, w * 0.62, h * 0.52, w * 0.56, h * 0.62, w * 0.42, h * 0.62, w * 0.36, h])
        for (let i = 0; i < 6; i++) poly(g, '#dcdccb', [w * (0.45 + i * 0.027), h * 0.6, w * (0.465 + i * 0.027), h * 0.67, w * (0.478 + i * 0.027), h * 0.6])
        oval(g, '#e8c84a', w * 0.42, h * 0.44, h * 0.018)
        g.fillStyle = '#c8b68f'
        g.fillRect(w * 0.7, h * 0.52, w * 0.2, h * 0.22)
        g.fillStyle = '#eef1ee'
        g.fillRect(w * 0.72, h * 0.55, w * 0.12, h * 0.15)
        glow(g, w * 0.76, h * 0.62, w * 0.42, [220, 230, 226], 0.3)
        return dark(s, w * 0.58, h * 0.55, w * 0.62, 0.85)
      }
      const l = say079[s.L]
      const q = span(k, 0.55, 0.95)
      set(s, l.map((v, i) => [...v].map((c) => (c === ' ' || rnd(i * 31 + c.charCodeAt(0)) > q ? c : '·')).join('')), 1 - q * 0.5)
      return dark(s, w * 0.45, h * 0.42, w * 0.8, 0.8)
    }
    set(s, [s.L === 'en' ? 'YES. CLOSER.' : 'ISSO. MAIS PERTO.', '', '█'.repeat(Math.floor(s.p * 14))], 1, false)
    const y = h * 0.88
    g.fillStyle = '#e8dcc0'
    g.fillRect(w * 0.76, y - h * 0.07, w * 0.12, h * 0.14)
    g.fillStyle = '#141616'
    g.fillRect(w * 0.79, y - h * 0.03, w * 0.05, h * 0.06)
    const px = mix(0.25, 0.79, ease(s.p))
    line(g, '#eee6d2', h * 0.022, 0, y + h * 0.03, w * (px - 0.1), y)
    g.fillStyle = '#eee6d2'
    g.fillRect(w * (px - 0.1), y - h * 0.035, w * 0.09, h * 0.07)
  },
  hit: (b) => {
    if (b === 2) for (let i = 0; i < 30; i++) note({ f: 90 + (i % 7) * 7, type: 'square', dur: 0.03, vol: 0.03, at: i * 0.24 })
    else boom()
  },
  work: (p) => note({ f: 1200 + Math.random() * 1200, type: 'square', dur: 0.06, vol: 0.012 + p * 0.02 }),
}
