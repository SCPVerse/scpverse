// SCP-914: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, type Shot, fill, rgb, oval, glow, dark, rnd, poly, span } from '../../views/tapes/kit'
import { hush } from '../../audio/sound'

const gear = (g: CanvasRenderingContext2D, x: number, y: number, r: number, n: number, a: number, c: string, hole: string) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const q = (i / (n * 2)) * Math.PI * 2
    const e = i % 2 ? r : r * 0.85
    g.lineTo(Math.cos(q - 0.04) * e, Math.sin(q - 0.04) * e)
    g.lineTo(Math.cos(q + Math.PI / n / 1.6) * e, Math.sin(q + Math.PI / n / 1.6) * e)
  }
  g.fill()
  for (let i = 0; i < 6; i++) oval(g, hole, Math.cos((i / 6) * 6.283) * r * 0.5, Math.sin((i / 6) * 6.283) * r * 0.5, r * 0.14)
  oval(g, hole, 0, 0, r * 0.12)
  g.restore()
}
const works = (s: Shot, a: number, m = 1) => {
  const { g, w, h } = s
  fill(s, '#120d07')
  const br = (v: number) => rgb([206, 158, 82], v * m)
  gear(g, w * 0.3, h * 0.42, h * 0.4, 26, a, br(0.42), '#120d07')
  gear(g, w * 0.76, h * 0.24, h * 0.3, 20, -a * 1.3 + 0.1, br(0.6), '#120d07')
  gear(g, w * 0.66, h * 0.74, h * 0.34, 22, -a * 1.2, br(0.78), '#120d07')
  gear(g, w * 0.42, h * 0.86, h * 0.17, 12, a * 2.2, br(1), '#120d07')
  gear(g, w * 0.53, h * 0.38, h * 0.13, 10, -a * 3, br(1.08), '#120d07')
}
export const tape: Reel = {
  id: '914',
  cls: 'Safe',
  route: '/scp/914',
  ink: '#a8782c',
  say: [
    [TX('You put something in one side.', 'Você põe uma coisa de um lado.'), TX('Something else comes out of the other.', 'Do outro, sai outra.')],
    [TX('A clockwork machine the size of a room.', 'Uma máquina de corda do tamanho de uma sala.'), TX('Five settings, from Rough to Very Fine.', 'Cinco ajustes, de Rough a Very Fine.')],
    [TX('The same watch. Five answers.', 'O mesmo relógio. Cinco respostas.'), TX('Nobody knows who chooses them.', 'Ninguém sabe quem as escolhe.')],
    [TX('Then somebody asked about people.', 'Aí alguém perguntou sobre gente.'), TX('The answer is the reason there is a rule.', 'A resposta é o motivo de existir uma regra.')],
  ],
  ask: TX('Turn the key', 'Gire a chave'),
  way: 'turn',
  draw(s) {
    const { g, w, h, t, b, k } = s
    if (b === 0) {
      works(s, t * 0.5)
      glow(g, w * 0.7, h * 0.2, w * 0.6, [255, 196, 110], 0.3)
      return dark(s, w * 0.55, h * 0.45, w * 0.75, 0.85)
    }
    if (b === 2) {
      fill(s, '#2a1d0f')
      glow(g, w * 0.5, h * 0.4, w * 0.6, [255, 196, 110], 0.24)
      const n = Math.min(4, Math.floor(k * 5))
      const cx = w * 0.5
      const cy = h * 0.34
      const R = h * 0.2
      const c = '#e2b45f'
      g.save()
      g.translate(cx, cy)
      if (n === 0) for (let i = 0; i < 60; i++) oval(g, i % 3 ? '#9a7434' : c, (rnd(i) - 0.5) * R * 2.8, R * (0.9 - rnd(i + 9) * rnd(i + 3) * 0.7), R * 0.06, R * 0.03, rnd(i) * 3)
      if (n === 1) {
        gear(g, -R * 1.1, R * 0.3, R * 0.5, 14, 0.2, c, '#2a1d0f')
        gear(g, -R * 0.1, R * 0.6, R * 0.32, 10, 0.6, '#9a7434', '#2a1d0f')
        oval(g, '#efe2bf', R * 0.9, R * 0.35, R * 0.55, R * 0.2)
        poly(g, c, [R * 0.2, -R * 0.4, R * 0.26, -R * 0.46, R * 1.2, -R * 0.1, R * 1.1, -R * 0.06])
      }
      if (n >= 2) {
        oval(g, c, 0, 0, R, R)
        if (n === 2) poly(g, c, [-R * 0.16, -R * 1.3, R * 0.16, -R * 1.3, R * 0.16, -R * 0.9, -R * 0.16, -R * 0.9])
        oval(g, n === 4 ? '#0c1430' : '#f3e8cb', 0, 0, R * 0.84)
        const col = n === 4 ? '#ffe9ad' : '#2a1d0f'
        for (let i = 0; i < 12; i++) oval(g, col, Math.sin((i / 12) * 6.283) * R * 0.68, -Math.cos((i / 12) * 6.283) * R * 0.68, R * (n === 4 ? 0.02 + rnd(i) * 0.05 : 0.035))
        const hand = (a: number, l: number, u: number) => {
          g.save()
          g.rotate(a)
          g.fillStyle = col
          g.fillRect(-u / 2, -l, u, l * 1.15)
          g.restore()
        }
        hand(t * (n === 4 ? -2 : 0.6), R * 0.6, R * 0.05)
        hand(n * 1.7 + t * 0.05, R * 0.4, R * 0.08)
        if (n === 3) for (let i = 0; i < 3; i++) hand(t * (1 + i), R * 0.3, R * 0.03)
      }
      g.restore()
      // the dial
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1 - i / 4)
        oval(g, i === n ? '#fff0c4' : '#7d5c28', cx + Math.cos(a) * h * 0.22, h * 0.83 - Math.sin(a) * h * 0.16, h * (i === n ? 0.022 : 0.013))
      }
      const a = Math.PI * (1 - n / 4)
      poly(g, '#e2b45f', [cx + Math.sin(a) * 6, h * 0.83, cx - Math.sin(a) * 6, h * 0.83, cx + Math.cos(a) * h * 0.18, h * 0.83 - Math.sin(a) * h * 0.13])
      return
    }
    if (b === 3) {
      fill(s, '#1a1209')
      const d = span(k, 0.1, 0.6)
      g.fillStyle = '#b98b42'
      g.fillRect(w * 0.3, h * 0.08, w * 0.4, h * 0.92)
      g.fillStyle = '#050302'
      g.fillRect(w * 0.34, h * 0.14, w * 0.32, h * 0.86)
      oval(g, '#241a10', w * 0.5, h * 0.4, h * 0.06, h * 0.075)
      poly(g, '#241a10', [w * 0.5 - h * 0.13, h * 0.52, w * 0.5 + h * 0.13, h * 0.52, w * 0.5 + h * 0.12, h, w * 0.5 - h * 0.12, h])
      g.fillStyle = '#93692c'
      g.fillRect(w * 0.34, h * 0.14, w * 0.32 * d, h * 0.86)
      for (let i = 0; i < 7; i++) oval(g, '#5a3e17', w * 0.34 + w * 0.32 * d - 12, h * (0.2 + i * 0.12), 4)
      if (k > 0.66) glow(g, w * 0.5, h * 0.55, w * 0.5, [255, 220, 150], 0.5 * Math.sin(Math.min(1, (k - 0.66) * 4) * Math.PI))
      return dark(s, w * 0.5, h * 0.5, w * 0.66, 0.95)
    }
    works(s, 14 + s.p * 9, 0.5)
    const cx = w / 2
    const cy = h / 2
    oval(g, '#5a3e17', cx, cy, h * 0.27)
    oval(g, '#c99a4a', cx, cy, h * 0.24)
    g.save()
    g.translate(cx, cy)
    g.rotate(s.p * Math.PI * 2)
    g.fillStyle = '#2a1b08'
    g.fillRect(-h * 0.03, -h * 0.06, h * 0.06, h * 0.12)
    oval(g, '#efcf86', 0, -h * 0.12, h * 0.085, h * 0.07)
    oval(g, '#efcf86', 0, h * 0.12, h * 0.085, h * 0.07)
    g.fillRect(-h * 0.02, -h * 0.14, h * 0.04, h * 0.28)
    oval(g, '#c99a4a', 0, -h * 0.12, h * 0.045, h * 0.033)
    oval(g, '#c99a4a', 0, h * 0.12, h * 0.045, h * 0.033)
    g.restore()
  },
  hit: () => {
    for (let i = 0; i < 4; i++) hush({ f: 2600 - i * 300, q: 9, dur: 0.05, vol: 0.4, at: i * 0.14 })
  },
  work: (p) => hush({ f: 1800 + p * 900, q: 10, dur: 0.04, vol: 0.35 }),
}
