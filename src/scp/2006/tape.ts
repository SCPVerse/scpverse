// The tape of SCP-2006: something that could be anything, and wants to be the monster of a bad film.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
/** The Great Ro-Man, out of felt and a fishbowl. x, y is the middle of the feet; u is the height. `back` turns it round. */
const roman = (g: G, x: number, y: number, u: number, arms: number, back = 0, t = 0) => {
  g.save()
  g.translate(x, y)
  g.scale(u / 420, u / 420)
  g.lineCap = g.lineJoin = 'round'
  const fur = '#5a3420'
  g.strokeStyle = fur
  g.lineWidth = 62
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(d * 44, -120)
    g.lineTo(d * 48, -30)
    g.stroke()
    const a = mix(1.15, -0.95, arms) + Math.sin(t * 9 + d) * 0.06 * arms
    g.lineWidth = 52
    g.beginPath()
    g.moveTo(d * 78, -250)
    g.quadraticCurveTo(d * 150, -250 + Math.sin(a) * 40, d * (78 + Math.cos(a) * 130), -250 + Math.sin(a) * 140)
    g.stroke()
    g.lineWidth = 62
  }
  oval(g, fur, 0, -190, 112, 128)
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = i % 2 ? '#7d4c2e' : '#41220f'
    g.lineWidth = 5
    const [a, b] = [(rnd(i) - 0.5) * 170, -290 + rnd(i + 50) * 190]
    g.beginPath()
    g.moveTo(a, b)
    g.lineTo(a + 5, b + 16)
    g.stroke()
  }
  oval(g, '#8fa6ad', 0, -292, 62, 20)
  oval(g, '#c9dade', 0, -352, 66, 66)
  oval(g, '#9db4bb', 6, -346, 58, 58)
  g.save()
  g.translate(-back * 74, 0)
  g.scale(Math.max(0.02, 1 - Math.abs(back)), 1)
  if (Math.abs(back) < 1) {
    oval(g, '#1c2a33', 0, -350, 42, 45)
    for (const d of [-1, 1]) oval(g, '#fff', d * 15, -356, 6, 8)
    g.strokeStyle = '#fff'
    g.lineWidth = 6
    g.beginPath()
    g.arc(0, -344, 17, 0.35, 2.8)
    g.stroke()
  }
  g.restore()
  g.strokeStyle = '#d9e4e7'
  g.lineWidth = 6
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(d * 26, -410)
    g.lineTo(d * 52, -468 + Math.sin(t * 12 + d) * 4)
    g.stroke()
    oval(g, '#e8402a', d * 52, -470 + Math.sin(t * 12 + d) * 4, 13)
  }
  g.restore()
}
const stage = (s: Shot, a: string, b: string, c: string) => {
  const { g, w, h, t } = s
  fill(s, a)
  g.save()
  g.translate(w * 0.72, h * 0.3)
  g.rotate(Math.sin(t) * 0.05)
  oval(g, c, 0, 0, h * 0.24)
  oval(g, 'rgb(0 0 0 / 0.12)', -40, -20, 26)
  oval(g, 'rgb(0 0 0 / 0.12)', 50, 40, 36)
  g.restore()
  g.strokeStyle = '#fff'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(w * 0.72, 0)
  g.lineTo(w * 0.72, h * 0.07)
  g.stroke()
  poly(g, b, [0, h * 0.62, w * 0.18, h * 0.38, w * 0.3, h * 0.56, w * 0.52, h * 0.34, w * 0.74, h * 0.6, w * 0.9, h * 0.44, w, h * 0.56, w, h, 0, h])
  g.fillStyle = '#c4381f'
  g.fillRect(0, h * 0.72, w, h)
}
/** Somebody in a lab coat who took the course. */
const doc = (g: G, x: number, y: number, u: number, skin: string, hair: string, fright: number, t: number) => {
  g.save()
  g.translate(x, y + Math.sin(t * 30) * 3 * fright)
  g.scale(u / 300, u / 300)
  g.lineCap = 'round'
  g.fillStyle = '#eef2f0'
  g.beginPath()
  g.roundRect(-62, -160, 124, 200, 34)
  g.fill()
  g.strokeStyle = '#eef2f0'
  g.lineWidth = 36
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(d * 52, -130)
    g.quadraticCurveTo(d * 110, -120, d * mix(96, 66, fright), mix(-10, -206, fright))
    g.stroke()
    oval(g, skin, d * mix(96, 60, fright), mix(0, -216, fright), 17)
  }
  oval(g, skin, 0, -212, 46, 54)
  g.fillStyle = hair
  g.beginPath()
  g.arc(0, -226, 50, Math.PI, 0)
  g.fill()
  for (const d of [-1, 1]) {
    oval(g, '#fff', d * 17, -212, 11 + fright * 3)
    oval(g, '#20161a', d * 17, -212, 4.5)
  }
  oval(g, '#4a1420', 0, -182, 6 + fright * 9, 3 + fright * 16)
  g.restore()
}
const BOARD = [TX('1. crabs', '1. caranguejos'), TX('2. moon men', '2. homens da Lua'), TX('3. lettuce', '3. alface')]
export const tape: Reel = {
  id: '2006',
  cls: 'Keter',
  route: '/scp/2006',
  ink: '#d9a400',
  say: [
    [TX('It only wants to scare you.', 'Ele só quer assustar você.'), TX('Please, let it.', 'Por favor, deixe.')],
    [TX('It can take any shape, and nothing has ever hurt it.', 'Ele toma qualquer forma, e nada nunca o machucou.'), TX('Its idea of terror comes from a cheap film of 1953.', 'A ideia dele de terror vem de um filme barato de 1953.')],
    [TX('Everyone who goes in takes acting lessons first.', 'Quem entra ali faz aula de atuação antes.'), TX('They scream, and it is so proud.', 'Eles gritam, e ele fica todo orgulhoso.')],
    [TX('Once a month it studies another awful film.', 'Uma vez por mês, ele estuda mais um filme horrível.'), TX('Nobody may tell it what really keeps us awake.', 'Ninguém pode contar a ele o que tira o nosso sono de verdade.')],
  ],
  ask: TX('Rub out the last line before it turns round', 'Apague a última linha antes que ele se vire'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      stage(s, '#ffd21f', '#1f8f8a', '#e8402a')
      const up = k < 0.45 ? 0.16 + Math.sin(k * 40) * 0.02 : mix(0.16, 1, ease((k - 0.45) * 9))
      roman(g, w * 0.5, h * (1.36 - up * 0.42), h * 0.76, k > 0.45 ? span(k, 0.45, 0.54) : 0, 0, t)
      // the rock it hides behind
      g.fillStyle = '#7c7a74'
      g.beginPath()
      const y = h * 0.62 + span(k, 0.45, 0.56) * h * 0.3
      g.moveTo(w * 0.22, h)
      g.bezierCurveTo(w * 0.22, y, w * 0.36, y - h * 0.04, w * 0.5, y)
      g.bezierCurveTo(w * 0.7, y - h * 0.05, w * 0.78, y + h * 0.1, w * 0.8, h)
      g.fill()
      poly(g, 'rgb(255 255 255 / 0.18)', [w * 0.3, y + h * 0.05, w * 0.44, y + h * 0.02, w * 0.4, y + h * 0.1, w * 0.3, y + h * 0.16])
    } else if (b === 2) {
      stage(s, '#40b9c4', '#e8402a', '#ffd21f')
      const f = span(k, 0.42, 0.5) * (1 - span(k, 0.82, 0.9))
      roman(g, w * 0.7, h * 0.88, h * 0.72, k > 0.36 ? span(k, 0.36, 0.44) : 0.1, 0, t)
      doc(g, w * 0.26, h * 0.84, h * 0.46, '#e9b48c', '#6b3b22', f, t)
      doc(g, w * 0.43, h * 0.88, h * 0.46, '#8a5636', '#1d1518', f, t + 1)
      if (k > 0.72) {
        // what it does when a scare works
        const j = Math.abs(Math.sin((k - 0.72) * 40)) * 24
        for (let i = 0; i < 5; i++) poly(g, i % 2 ? '#fff' : '#ffd21f', [w * (0.55 + i * 0.075), h * 0.12 - j, w * (0.562 + i * 0.075), h * 0.17 - j, w * (0.585 + i * 0.075), h * 0.17 - j, w * (0.567 + i * 0.075), h * 0.2 - j, w * (0.573 + i * 0.075), h * 0.25 - j, w * (0.55 + i * 0.075), h * 0.22 - j, w * (0.527 + i * 0.075), h * 0.25 - j, w * (0.533 + i * 0.075), h * 0.2 - j, w * (0.515 + i * 0.075), h * 0.17 - j, w * (0.538 + i * 0.075), h * 0.17 - j])
      }
    } else if (b === 3) {
      fill(s, '#17161c')
      const off = span(k, 0.56, 0.66)
      const fl = s.calm ? 1 : 0.92 + rnd(Math.floor(t * 12)) * 0.08
      // the screen, and a very bad saucer on a string
      g.globalAlpha = 1 - off
      poly(g, `rgb(222 220 206 / ${fl})`, [w * 0.18, h * 0.07, w * 0.82, h * 0.07, w * 0.82, h * 0.56, w * 0.18, h * 0.56])
      g.save()
      g.beginPath()
      g.rect(w * 0.18, h * 0.07, w * 0.64, h * 0.49)
      g.clip()
      const x = mix(0.12, 0.7, k * 1.5)
      const y = 0.24 + Math.sin(t * 5) * 0.02
      g.strokeStyle = '#444'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(w * x, 0)
      g.lineTo(w * x, h * y)
      g.stroke()
      oval(g, '#8a8a86', w * x, h * y, 74, 20)
      oval(g, '#b9b9b2', w * x, h * (y - 0.03), 34, 24)
      poly(g, '#6e6e68', [w * 0.18, h * 0.56, w * 0.18, h * 0.46, w * 0.34, h * 0.4, w * 0.5, h * 0.48, w * 0.68, h * 0.41, w * 0.82, h * 0.47, w * 0.82, h * 0.56])
      g.restore()
      g.globalAlpha = 1
      glow(g, w * 0.5, h * 0.4, w * 0.6, [230, 226, 200], 0.16 * (1 - off))
      // it sits in the front row; when the film ends, it turns to ask you something
      const r = mix(1, 0, span(k, 0.66, 0.84))
      roman(g, w * 0.5, h * 1.28, h * 0.8, 0, r, 0)
      if (off > 0) {
        fill(s, `rgb(23 22 28 / ${off * 0.55})`)
        for (const d of [-1, 1]) if (r < 0.4) oval(g, '#fff', w * 0.5 + d * h * 0.029, h * 0.602, 6, 8)
      }
    } else {
      fill(s, '#3f6152')
      g.strokeStyle = '#9a6a3c'
      g.lineWidth = 26
      g.strokeRect(13, 13, w - 26, h - 26)
      for (let i = 0; i < 9; i++) oval(g, 'rgb(255 255 255 / 0.03)', rnd(i) * w, rnd(i + 9) * h, 150, 40, rnd(i + 4))
      g.textBaseline = 'alphabetic'
      g.fillStyle = '#f2f1e6'
      const f = (n: number) => `600 ${h * n}px 'Fredoka', 'Segoe Print', 'Patrick Hand', cursive`
      g.font = f(0.072)
      g.fillText(TX('What scares people', 'O que assusta gente')[s.L], w * 0.15, h * 0.15)
      g.font = f(0.06)
      BOARD.forEach((q, i) => g.fillText(q[s.L], w * 0.16, h * (0.27 + i * 0.1)))
      // the one true thing somebody wrote without thinking
      const y = h * 0.585
      const line = TX('4. the phone ringing at 4 a.m.', '4. o telefone tocar às 4 da manhã')[s.L]
      g.save()
      const q = ease(s.p)
      g.beginPath()
      g.rect(w * 0.15 + w * 0.51 * q, y - h * 0.08, w, h * 0.12)
      g.clip()
      g.fillStyle = '#ffe98f'
      g.fillText(line, w * 0.16, y, w * 0.48)
      g.restore()
      g.fillStyle = `rgb(242 241 230 / ${0.14 * q})`
      g.beginPath()
      g.ellipse(w * (0.15 + 0.25 * q), y - h * 0.02, w * 0.25 * q, h * 0.05, 0.02, 0, 7)
      g.fill()
      // it is turning round, slowly
      roman(g, w * 0.8, h * 1.02, h * 0.62, 0, mix(1, 0.42, s.p), 0)
      g.save()
      g.translate(s.hx * w, s.hy * h)
      g.rotate(-0.12)
      g.fillStyle = '#7a4a2a'
      g.fillRect(-62, -34, 124, 34)
      g.fillStyle = '#d8d3c4'
      g.fillRect(-62, 0, 124, 24)
      g.restore()
    }
    if (b !== 4) dark(s, w * 0.5, h * 0.45, w * 0.9, 0.45)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 6; i++) note({ f: 420 + (i % 2) * 90, to: 520 - (i % 2) * 90, dur: 0.34, vol: 0.04, at: 2.7 + i * 0.3 })
    if (b === 2) for (let i = 0; i < 6; i++) note({ f: 330 - i * 14, to: 240 - i * 10, type: 'triangle', dur: 0.11, vol: 0.07, at: 6.6 + i * 0.15 })
    if (b === 3) hush({ f: 1500, q: 1, dur: 4.6, vol: 0.03 }), note({ f: 71, dur: 2.6, vol: 0.12, attack: 0.5, at: 5 })
  },
  work: () => hush({ f: 1500, q: 0.8, dur: 0.12, vol: 0.08 }),
}
