// The tape of SCP-5031: only its shadow stays, and the shadow learns to play.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const INK = '#1c0f16'
/** The shadow: no neck, elbows that split into three, and a blade where the legs would be. y is the floor under it. */
const it = (g: G, x: number, y: number, u: number, o: { a?: number; reach?: [number, number]; lean?: number; t?: number; up?: number } = {}) => {
  const t = o.t ?? 0
  g.save()
  g.globalAlpha *= o.a ?? 1
  g.translate(x, y - u * 0.16 + Math.sin(t * 1.5) * u * 0.008)
  g.scale(u / 500, u / 500)
  g.rotate(o.lean ?? 0)
  g.fillStyle = g.strokeStyle = INK
  g.lineCap = g.lineJoin = 'round'
  // the blade
  g.beginPath()
  g.moveTo(-78, -78)
  g.bezierCurveTo(-66, 14, 66, 14, 78, -78)
  g.bezierCurveTo(44, -28, -44, -28, -78, -78)
  g.fill()
  // the back
  g.beginPath()
  g.moveTo(-13, -36)
  g.bezierCurveTo(-30, -150, -70, -250, -52, -318)
  g.bezierCurveTo(-34, -346, 34, -346, 52, -318)
  g.bezierCurveTo(70, -250, 30, -150, 13, -36)
  g.fill()
  oval(g, INK, 0, -352, 25, 30)
  for (const d of [-1, 1]) {
    const [ex, ey] = [d * 104, -238 + Math.sin(t * 1.3 + d) * 4]
    g.lineWidth = 22
    g.beginPath()
    g.moveTo(d * 48, -312)
    g.lineTo(ex, ey)
    g.stroke()
    for (let i = 0; i < 3; i++) {
      const hand = o.reach && d > 0 === o.reach[0] > 0
      const [hx, hy] = hand ? [o.reach![0] + (i - 1) * 16, o.reach![1] + Math.abs(i - 1) * 7] : [ex + d * (12 + i * 24) - d * 16, ey + 104 - i * 13 - (o.up ?? 0) * (190 + i * 16) + Math.sin(t * 2 + i + d) * 6]
      g.lineWidth = 11
      g.beginPath()
      g.moveTo(ex, ey)
      g.lineTo(hx, hy)
      g.stroke()
      g.lineWidth = 5
      for (let f = -1; f < 2; f++) {
        g.beginPath()
        g.moveTo(hx, hy)
        g.lineTo(hx + f * 9, hy + (o.up ? -16 : 18))
        g.stroke()
      }
    }
  }
  g.restore()
}
const cloth = (s: Shot, a: string, c: string, lamp = 1) => {
  const { g, w, h } = s
  const q = g.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.45, w * 0.72)
  q.addColorStop(0, a)
  q.addColorStop(1, c)
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgb(60 20 24 / 0.05)'
  for (let i = 0; i < w; i += 9) g.fillRect(i, 0, 3, h)
  for (let i = 0; i < h; i += 9) g.fillRect(0, i, w, 3)
  g.fillStyle = 'rgb(40 15 20 / 0.42)'
  g.fillRect(0, h * 0.86, w, h)
  if (lamp < 1) fill(s, `rgb(12 18 24 / ${1 - lamp})`)
}
/** The bare iron: what you get if you look. */
const iron = (s: Shot, sw: number) => {
  const { g, w, h } = s
  fill(s, '#37474f')
  g.fillStyle = '#2a373e'
  for (let i = 1; i < 4; i++) g.fillRect(w * i * 0.25 - 3, 0, 6, h * 0.86), g.fillRect(0, h * i * 0.215 - 3, w, 6)
  for (let i = 0; i < 24; i++) oval(g, '#5b6f79', w * (0.04 + (i % 8) * 0.13), h * (0.05 + Math.floor(i / 8) * 0.3), 6)
  g.strokeStyle = '#1b252b'
  g.lineWidth = 5
  for (let i = 0; i < 5; i++) {
    g.beginPath()
    g.moveTo(w * (0.6 + i * 0.03), h * 0.3)
    g.quadraticCurveTo(w * (0.62 + i * 0.03), h * 0.45, w * (0.66 + i * 0.03), h * 0.58)
    g.stroke()
  }
  g.fillStyle = '#1c262b'
  g.fillRect(0, h * 0.86, w, h)
  // a lamp that is still swinging
  g.save()
  g.translate(w * 0.5, 0)
  g.rotate(sw)
  g.strokeStyle = '#10161a'
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(0, h * 0.17)
  g.stroke()
  poly(g, '#10161a', [-46, h * 0.22, -16, h * 0.165, 16, h * 0.165, 46, h * 0.22])
  glow(g, 0, h * 0.26, h * 0.42, [255, 226, 160], 0.4)
  g.restore()
}
const ball = (g: G, x: number, y: number, r: number, a: number) => {
  oval(g, INK, x, y, r)
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.strokeStyle = 'rgb(255 214 150 / 0.5)'
  g.lineWidth = 3
  g.beginPath()
  g.arc(0, 0, r * 0.98, 0, 7)
  g.moveTo(-r, 0)
  g.lineTo(r, 0)
  g.moveTo(0, -r)
  g.lineTo(0, r)
  g.moveTo(-r * 0.7, -r * 0.7)
  g.quadraticCurveTo(0, 0, -r * 0.7, r * 0.7)
  g.moveTo(r * 0.7, -r * 0.7)
  g.quadraticCurveTo(0, 0, r * 0.7, r * 0.7)
  g.stroke()
  g.restore()
}
const hen = (g: G, x: number, y: number, u: number, bob: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  oval(g, INK, 0, -34, 36, 26, -0.15)
  poly(g, INK, [-30, -44, -58, -72, -40, -28])
  oval(g, INK, 30, -66 + bob * 26, 13)
  poly(g, INK, [18, -44, 24, -70 + bob * 26, 40, -62 + bob * 26, 34, -34])
  poly(g, INK, [40, -70 + bob * 26, 56, -64 + bob * 26, 40, -60 + bob * 26])
  g.fillStyle = INK
  g.fillRect(-8, -12, 5, 14)
  g.fillRect(8, -12, 5, 14)
  g.restore()
}
/** Somebody sitting on the floor with a blindfold on. */
const sitter = (g: G, x: number, y: number, u: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = g.strokeStyle = INK
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  g.roundRect(-40, -150, 72, 140, 32)
  g.fill()
  g.lineWidth = 32
  g.beginPath()
  g.moveTo(-6, -22)
  g.lineTo(76, -58)
  g.lineTo(112, -10)
  g.stroke()
  g.lineWidth = 20
  g.beginPath()
  g.moveTo(8, -122)
  g.lineTo(62, -74)
  g.lineTo(108, -36)
  g.stroke()
  oval(g, INK, 4, -186, 34, 38)
  g.strokeStyle = '#ffd99a'
  g.lineWidth = 9
  g.beginPath()
  g.moveTo(-28, -196)
  g.lineTo(38, -190)
  g.stroke()
  g.strokeStyle = INK
  g.lineWidth = 8
  g.beginPath()
  g.moveTo(-28, -194)
  g.lineTo(-58, -176)
  g.moveTo(-28, -196)
  g.lineTo(-54, -204)
  g.stroke()
  g.restore()
}
export const tape: Reel = {
  id: '5031',
  cls: 'Keter',
  route: '/scp/5031',
  ink: '#2f8f7a',
  say: [
    [TX('Look straight at it, and there is nothing there.', 'Olhe direto para ele, e não tem nada ali.'), TX('Look at its shadow, and it stays.', 'Olhe para a sombra, e ele fica.')],
    [TX('An iron cell, a blade for a tail, and a scream that goes on for hours.', 'Uma cela de ferro, uma lâmina no lugar da cauda e um grito que dura horas.'), TX('It was like that for ten years, until somebody asked what it likes.', 'Foram dez anos assim, até alguém perguntar do que ele gosta.')],
    [TX('It likes music. It likes roast chicken.', 'Ele gosta de música. Ele gosta de frango assado.'), TX('It screamed less each time they brought it something.', 'A cada coisa que levavam, ele gritava menos.')],
    [TX('They gave it a hen for company. It rolled the ball too hard.', 'Deram a ele uma galinha de companhia. Ele rolou a bola com força demais.'), TX('It was an accident, and it screamed and screamed. So they tried again, gently.', 'Foi sem querer, e ele gritou muito. Então tentaram de novo, com calma.')],
  ],
  ask: TX('Hold to keep the blindfold on', 'Segure para manter a venda nos olhos'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    const y = h * 0.86
    if (b === 0) {
      if (k < 0.48) iron(s, Math.sin(t * 2.4) * 0.16 * (1 - k))
      else {
        const l = span(k, 0.48, 0.62)
        cloth(s, '#fbe6bd', '#c9854a', l)
        it(g, w * 0.5, y, h * 0.86, { a: l, t })
      }
    } else if (b === 2) {
      const second = k > 0.5
      cloth(s, second ? '#ffe9bd' : '#e3efe6', second ? '#d08a44' : '#6f9d9a')
      const near = span(k, 0.08, 0.26)
      if (!second) {
        g.fillStyle = INK
        g.beginPath()
        g.roundRect(w * 0.7, y - 92, 132, 92, 10)
        g.fill()
        g.fillStyle = 'rgb(255 236 190 / 0.7)'
        g.beginPath()
        g.arc(w * 0.7 + 38, y - 44, 24, 0, 7)
        g.fill()
        for (let i = 0; i < 4; i++) {
          const q = (t * 0.4 + i * 0.25) % 1
          g.fillStyle = `rgb(28 15 22 / ${1 - q})`
          g.font = `700 ${h * 0.07}px Georgia, serif`
          g.fillText(i % 2 ? '♪' : '♫', w * (0.66 + rnd(i) * 0.16) + Math.sin(q * 6) * 14, y - 110 - q * 190)
        }
        it(g, w * mix(0.24, 0.48, near), y, h * 0.74, { t, lean: near * 0.09 })
      } else {
        oval(g, INK, w * 0.66, y - 14, 92, 13)
        const left = 1 - span(k, 0.76, 0.94)
        g.save()
        g.translate(w * 0.66, y - 20)
        g.scale(left, left)
        oval(g, INK, 0, -26, 52, 34)
        poly(g, INK, [32, -30, 78, -58, 84, -46, 40, -12])
        g.restore()
        const go = span(k, 0.6, 0.7)
        it(g, w * 0.4, y, h * 0.74, { t, reach: [mix(120, 280, go), mix(-150, -62 - Math.abs(Math.sin(k * 60)) * 80 * go, go)], lean: 0.12 * go })
      }
      // the scream, on paper
      g.fillStyle = 'rgb(255 250 236 / 0.92)'
      g.fillRect(0, h * 0.03, w, h * 0.13)
      g.strokeStyle = '#d5422f'
      g.lineWidth = 4
      g.beginPath()
      const n = Math.floor(200 * k)
      for (let i = 0; i <= n; i++) g.lineTo((i / 200) * w, h * 0.095 + (rnd(i) - 0.5) * h * 0.115 * Math.max(0.02, 1 - i / 170))
      g.stroke()
    } else if (b === 3) {
      const night = span(k, 0.36, 0.46) * (1 - span(k, 0.6, 0.72))
      cloth(s, '#ffe3b0', '#c57a3e', 1 - night * 0.62)
      const roll = span(k, 0.18, 0.4)
      const gone = k > 0.36
      if (!gone) hen(g, w * 0.7, y, 1.5, Math.max(0, Math.sin(t * 4)))
      else if (k < 0.62) for (let i = 0; i < 5; i++) {
        // only feathers
        const q = Math.min(1, (k - 0.36) * 6)
        g.save()
        g.translate(w * (0.68 + i * 0.03) + Math.sin(q * 5 + i) * 16, mix(y - 170 - i * 20, y - 6, q))
        g.rotate(i + q * 2)
        oval(g, INK, 0, 0, 17, 4.5)
        g.restore()
      }
      if (k < 0.62) ball(g, w * mix(0.41, 0.82, roll), y - 34, 34, roll * 16)
      if (k < 0.7) it(g, w * 0.33, y, h * 0.76, { t: t * (1 + night * 6), up: night, lean: roll * (1 - night) * 0.12, reach: k < 0.3 ? [150, -40] : undefined })
      else {
        const q = span(k, 0.7, 0.8)
        g.globalAlpha = q
        it(g, w * 0.33, y, h * 0.76, { t, reach: [190, -36], lean: 0.1 })
        g.save()
        g.translate(w * 0.77, 0)
        g.scale(-1, 1)
        sitter(g, 0, y, 1.25)
        g.restore()
        g.globalAlpha = 1
        ball(g, w * mix(0.6, 0.5, span(k, 0.8, 0.97)), y - 34, 34, -k * 30)
      }
    } else {
      const on = s.hold || s.p > 0.985
      if (!on) {
        // you looked
        g.save()
        g.translate(0, -h * 0.14)
        iron(s, Math.sin(t * 2.4) * 0.12)
        ball(g, w * 0.5, y - 38, 38, 0)
        g.restore()
      } else {
        fill(s, '#160b0e')
        // light through the cloth over your eyes; the ball goes and comes, and each time from nearer
        const q = ease(s.p)
        glow(g, w * 0.5, h * 0.42, w * 0.62, [214, 128, 66], 0.5 + q * 0.3)
        const u = h * mix(0.5, 1.02, q)
        it(g, w * 0.5, h * mix(0.74, 0.98, q), u, { t, reach: undefined, up: 0, a: 0.55 + q * 0.4 })
        const c = Math.abs(Math.sin(s.p * 15))
        ball(g, w * (0.5 + Math.sin(s.p * 9) * 0.04), h * mix(0.56, 0.7, c), mix(20, 58, c) * (1 + q * 0.2), s.p * 40)
        g.fillStyle = 'rgb(48 18 14 / 0.3)'
        for (let i = 0; i < h; i += 12) g.fillRect(0, i + Math.sin(i) * 2, w, 5)
        for (let i = 0; i < w; i += 12) g.fillRect(i, 0, 4, h)
      }
    }
    dark(s, w * 0.5, h * 0.45, w * 0.86, 0.62)
  },
  hit: (b) => {
    if (b === 0) note({ f: 240, to: 90, dur: 0.4, vol: 0.05, at: 3 })
    if (b === 2) [392, 494, 587, 494, 659, 587].forEach((f, i) => note({ f, dur: 0.5, vol: 0.05, type: 'triangle', at: 0.8 + i * 0.32 }))
    if (b === 3) hush({ f: 200, to: 90, q: 0.9, dur: 0.3, vol: 0.2, at: 2.8 }), [330, 392, 440, 523].forEach((f, i) => note({ f, dur: 0.9, vol: 0.045, type: 'triangle', at: 6 + i * 0.36, attack: 0.03 }))
  },
  work: (p) => {
    hush({ f: 240, to: 130, q: 0.9, dur: 0.14, vol: 0.13 })
    note({ f: [330, 392, 440, 523, 587][Math.floor(p * 14) % 5], dur: 0.6, vol: 0.04, type: 'triangle', attack: 0.02 })
  },
}
