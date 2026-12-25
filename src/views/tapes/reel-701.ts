// The tape of SCP-701: the play from the boards up, two nights that do not match, a form that says they do, and the end of
// a good night. Your part is to applaud until the curtain is down. From the article: the cast leaving the text together,
// everybody swearing nothing changed, most nights ending in a ball, and a figure the cast does not mention. The cup, the
// chair and the form are ours. The tape never says who wrote the new words.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { EYE, foot, KINDS } from '../prova/pv701-boots'
import { dark, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

/** How the stage is seen: pixels to a metre at one metre, and the height of the eye on the picture. */
interface Eye { w: number; f: number; hy: number }
const X = (e: Eye, x: number, z: number) => e.w / 2 + (x * e.f) / z
const Y = (e: Eye, y: number, z: number) => e.hy - ((y - EYE) * e.f) / z

const boards = (s: Shot, e: Eye, wall: string, lit = 1) => {
  const { g, w, h } = s
  fill(s, wall)
  const y0 = Y(e, 0, 7)
  // painted flats at the back: columns, and a garden nobody believes in
  g.fillStyle = 'rgb(255 214 150 / 0.09)'
  for (let i = 0; i < 9; i++) g.fillRect((i / 8) * w - w * 0.022, 0, w * 0.044, y0)
  const q = g.createLinearGradient(0, y0, 0, h)
  q.addColorStop(0, '#5b3524')
  q.addColorStop(0.4, '#a56a3c')
  q.addColorStop(1, '#6a3e26')
  g.fillStyle = q
  g.fillRect(0, y0, w, h - y0)
  g.strokeStyle = 'rgb(40 18 14 / 0.5)'
  g.lineWidth = 3
  for (let i = -14; i <= 14; i++) {
    g.beginPath()
    g.moveTo(X(e, i * 0.34, 7), y0)
    g.lineTo(X(e, i * 0.34, 0.6), Y(e, 0, 0.6))
    g.stroke()
  }
  if (lit) glow(g, w * 0.5, Y(e, 0, 2.4), h * 0.75, [255, 214, 140], 0.42 * lit)
}
/** Somebody from the knees down. `walk` goes on while they move; `yaw` 0 points the toes at us. */
const pair = (g: G, e: Eye, id: string, x: number, z: number, yaw: number, walk = 0, stride = 0, a = 1) => {
  const k = KINDS[id]
  const s = e.f / z
  g.save()
  g.globalAlpha = a
  for (const i of [-1, 1] as const) {
    const lx = X(e, x + Math.cos(yaw) * k.gap * i + Math.sin(yaw) * Math.sin(walk + (i > 0 ? Math.PI : 0)) * k.step * 0.4 * stride, z)
    oval(g, 'rgb(20 8 10 / 0.5)', lx, Y(e, 0, z), s * 0.13, s * 0.03)
  }
  for (const i of [-1, 1] as const) {
    const ph = walk + (i > 0 ? Math.PI : 0)
    const lx = x + Math.cos(yaw) * k.gap * i + Math.sin(yaw) * Math.sin(ph) * k.step * 0.4 * stride
    // few sizes and few angles, stretched the rest of the way: the dance changes both all the time
    const s0 = Math.exp(Math.round(Math.log(s) * 6) / 6)
    const m = s / s0
    const p = foot(id, i, stride ? Math.round((yaw + i * 0.2) * 3.82) / 3.82 : yaw + i * 0.2, s0, e.f / s0)
    g.drawImage(p.c, X(e, lx, z) - p.ox * m, e.hy - p.oy * m - Math.max(0, Math.cos(ph)) * 0.05 * stride * s, p.c.width * m, p.c.height * m)
    if (k.leg) {
      const [px, y0, y1] = [X(e, lx, z), Y(e, k.leg.hem, z), Y(e, 1.6, z)]
      poly(g, k.leg.c, [px - k.leg.r * s, y0, px - k.leg.rt * s, y1, px + k.leg.rt * s, y1, px + k.leg.r * s, y0])
      poly(g, 'rgb(20 8 20 / 0.32)', [px + k.leg.r * s * 0.3, y0, px + k.leg.rt * s * 0.3, y1, px + k.leg.rt * s, y1, px + k.leg.r * s, y0])
    }
  }
  if (k.robe) {
    const r = k.robe
    const cx = X(e, x, z)
    const y0 = Y(e, r.hem, z)
    const y1 = Y(e, 1.6, z)
    const sway = Math.sin(walk) * stride * 0.02 * s
    const hem = (d: number) => {
      const p: number[] = []
      for (let i = 0; i <= 24; i++) {
        const m = (i / 24) * 2 - 1
        p.push(cx + m * r.r * s + sway, y0 + d + Math.sin((i / 24) * r.n * Math.PI) * r.amp * 0.16 * s + (1 - m * m) * 0.02 * s)
      }
      return p
    }
    oval(g, r.in, cx + sway, y0 - 0.012 * s, r.r * s * 0.97, 0.05 * s)
    poly(g, r.c, [cx - r.rt * s, y1, ...hem(0), cx + r.rt * s, y1])
    for (let i = 1; i < r.n; i++) {
      const m = (i / r.n) * 2 - 1
      const wd = (0.011 + rnd(i) * 0.012) * s
      poly(g, i % 2 ? 'rgb(20 6 16 / 0.28)' : 'rgb(255 226 190 / 0.1)', [cx + m * r.r * s + sway - wd, y0 + 0.012 * s, cx + m * r.rt * s, y1, cx + m * r.r * s + sway + wd, y0 + 0.012 * s])
    }
    if (r.trim) {
      const a0 = hem(0)
      const b0 = hem(-(r.trimH ?? 0.03) * s)
      const back: number[] = []
      for (let i = b0.length - 2; i >= 0; i -= 2) back.push(b0[i], b0[i + 1])
      poly(g, r.trim, [...a0, ...back])
    }
  }
  g.restore()
}
const cup = (g: G, x: number, y: number, u: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  poly(g, '#b8862b', [-14, 44, 14, 44, 5, 34, 4, 8, -4, 8, -5, 34])
  g.beginPath()
  g.moveTo(-28, -36)
  g.bezierCurveTo(-28, 0, -14, 12, 0, 12)
  g.bezierCurveTo(14, 12, 28, 0, 28, -36)
  g.closePath()
  g.fillStyle = '#e2b659'
  g.fill()
  oval(g, '#8a5f17', 0, -36, 28, 7)
  oval(g, '#8e2036', 0, -35, 22, 4.6)
  g.fillStyle = 'rgb(255 250 220 / 0.65)'
  g.fillRect(-19, -26, 5, 22)
  g.restore()
}
const chair = (g: G, x: number, y: number, u: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.strokeStyle = '#4a2a16'
  g.lineWidth = 7
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(-22, 44)
  g.lineTo(-20, -46)
  g.lineTo(-14, -48)
  g.moveTo(22, 44)
  g.lineTo(20, 8)
  g.lineTo(-20, 8)
  g.moveTo(-20, -40)
  g.lineTo(18, -40)
  g.lineTo(20, 8)
  g.moveTo(-8, -38)
  g.lineTo(-7, 6)
  g.moveTo(6, -38)
  g.lineTo(7, 6)
  g.stroke()
  poly(g, '#8e2036', [-23, 3, 24, 3, 27, 13, -26, 13])
  g.restore()
}
/** What is being said, as a drawing. The tail goes down and to the left. */
const bubble = (g: G, x: number, y: number, r: number, a: number, draw: () => void) => {
  if (a <= 0) return
  g.save()
  g.globalAlpha = a
  g.fillStyle = '#fff6e2'
  g.beginPath()
  g.moveTo(x - r * 0.75, y + r * 0.45)
  g.lineTo(x - r * 1.5, y + r * 1.15)
  g.lineTo(x - r * 0.2, y + r * 0.8)
  g.fill()
  oval(g, '#fff6e2', x, y, r * 1.05, r * 0.95)
  draw()
  g.restore()
}
const drape = (g: G, w: number, y: number, sway: number) => {
  if (y <= 0) return
  g.fillStyle = '#a3243a'
  g.fillRect(0, 0, w, y)
  for (let i = 0; i < 19; i++) {
    const x = (i / 18) * w + Math.sin(i * 1.7) * 6 + sway * Math.sin(i) * 4
    poly(g, 'rgb(40 4 22 / 0.4)', [x, 0, x + w * 0.012, 0, x + w * 0.026, y, x - w * 0.004, y])
    poly(g, 'rgb(255 170 150 / 0.16)', [x + w * 0.026, 0, x + w * 0.036, 0, x + w * 0.046, y, x + w * 0.032, y])
  }
  g.fillStyle = '#e2b659'
  g.fillRect(0, y - 26, w, 14)
  g.fillStyle = '#b8862b'
  for (let i = 0; i < 80; i++) g.fillRect((i / 80) * w, y - 12, w / 130, 12)
}

export const reel701: Reel = {
  id: '701',
  cls: 'Euclid',
  route: '#/scp/701',
  ink: '#55555f',
  say: [
    [TX('One night, the king asks for more wine.', 'Numa noite, o rei pede mais vinho.'), TX('The next night, he asks for one more chair.', 'Na noite seguinte, ele pede mais uma cadeira.')],
    [TX('In this play the cast leaves the script, all of them together.', 'Nesta peça o elenco sai do texto, todos juntos.'), TX('Cast and crew swear it was always like that.', 'Elenco e equipe juram que sempre foi assim.')],
    [TX('The director played the recording and read the book.', 'O diretor ouviu a gravação e leu o livro.'), TX('He signed that the two were the same.', 'Assinou que os dois estavam iguais.')],
    [TX('Most nights, the play ends in a ball.', 'Quase toda noite, a peça termina em baile.'), TX('One evening there was a pair of feet too many.', 'Certa noite havia um par de pés a mais.')],
  ],
  ask: TX('Applaud until the curtain is down', 'Aplauda até a cortina fechar'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, p, calm } = s
    if (b === 0) {
      const e: Eye = { w, f: h * 1.5, hy: h * 0.42 }
      boards(s, e, '#4a1f33')
      const next = k >= 0.5
      const q = next ? (k - 0.5) * 2 : k * 2
      pair(g, e, 'n', next ? 0.98 : -1.15, 3.4, next ? -0.6 : 0.6)
      pair(g, e, 'b', next ? -0.92 : 0.95, 3, next ? 0.7 : -0.7)
      const come = span(q, 0, 0.3)
      pair(g, e, 'z', mix(-0.62, -0.3, come), 2.25, mix(1.2, 0.3, span(q, 0.24, 0.34)), calm ? 0 : come * 9, come > 0 && come < 1 ? 1 : 0)
      bubble(g, w * 0.7, h * 0.2, h * 0.135, span(q, 0.36, 0.46), () => (next ? chair(g, w * 0.7, h * 0.2, h * 0.0019) : cup(g, w * 0.7, h * 0.195, h * 0.0019)))
      // between the two nights the lights go down and up again
      g.fillStyle = `rgb(24 8 18 / ${span(k, 0.43, 0.49) * (1 - span(k, 0.51, 0.58))})`
      g.fillRect(0, 0, w, h)
    } else if (b === 2) {
      // the director's desk
      fill(s, '#6d4630')
      for (let i = 0; i < 9; i++) (g.fillStyle = i % 2 ? '#74492f' : '#65402b'), g.fillRect(0, (i * h) / 9, w, h / 9)
      glow(g, w * 0.5, h * 0.3, h * 0.8, [255, 216, 150], 0.4)
      // the book, open, printed
      g.save()
      g.translate(w * 0.27, h * 0.3)
      g.rotate(-0.05)
      poly(g, 'rgb(20 8 8 / 0.4)', [-w * 0.2, -h * 0.2, w * 0.21, -h * 0.2, w * 0.215, h * 0.24, -w * 0.2, h * 0.24])
      poly(g, '#8e2036', [-w * 0.205, -h * 0.215, w * 0.205, -h * 0.215, w * 0.205, h * 0.22, -w * 0.205, h * 0.22])
      for (const m of [-1, 1]) {
        poly(g, m < 0 ? '#f3e7cc' : '#fbf1da', [0, -h * 0.2, m * w * 0.195, -h * 0.205, m * w * 0.195, h * 0.205, 0, h * 0.21])
        g.fillStyle = 'rgb(50 30 30 / 0.55)'
        for (let i = 0; i < 13; i++) {
          if (m > 0 && i > 3 && i < 9) continue
          g.fillRect(m < 0 ? -w * 0.175 : w * 0.022, h * (-0.17 + i * 0.027), w * (0.09 + rnd(i + m * 20 + 40) * 0.06), h * 0.0075)
        }
      }
      cup(g, w * 0.098, 0, h * 0.00125)
      g.restore()
      // the machine that recorded the second night
      g.save()
      g.translate(w * 0.73, h * 0.32)
      g.rotate(0.03)
      g.fillStyle = 'rgb(20 8 8 / 0.4)'
      g.fillRect(-w * 0.165, -h * 0.05, w * 0.345, h * 0.22)
      g.fillStyle = '#d9d2c4'
      g.beginPath()
      g.roundRect(-w * 0.17, -h * 0.07, w * 0.34, h * 0.22, 14)
      g.fill()
      g.fillStyle = '#2b2830'
      g.beginPath()
      g.roundRect(-w * 0.15, -h * 0.05, w * 0.3, h * 0.13, 8)
      g.fill()
      const run = k < 0.5 && !calm ? s.t * 2.2 : 2
      for (const m of [-1, 1]) {
        oval(g, '#8a4a2c', m * w * 0.075, h * 0.015, h * 0.05)
        oval(g, '#f3e7cc', m * w * 0.075, h * 0.015, h * 0.022)
        g.strokeStyle = '#2b2830'
        g.lineWidth = 4
        for (let i = 0; i < 3; i++) {
          const a = run + (i * Math.PI) / 3
          g.beginPath()
          g.moveTo(m * w * 0.075 - Math.cos(a) * h * 0.02, h * 0.015 - Math.sin(a) * h * 0.02)
          g.lineTo(m * w * 0.075 + Math.cos(a) * h * 0.02, h * 0.015 + Math.sin(a) * h * 0.02)
          g.stroke()
        }
      }
      for (let i = 0; i < 5; i++) (g.fillStyle = i === 1 ? '#d3362b' : '#8d877a'), g.fillRect(-w * 0.12 + i * w * 0.05, h * 0.1, w * 0.04, h * 0.032)
      g.restore()
      bubble(g, w * 0.8, h * 0.13, h * 0.105, span(k, 0.1, 0.18), () => chair(g, w * 0.8, h * 0.13, h * 0.00145))
      // the form comes in from below, and the pen goes over it
      const up = span(k, 0.46, 0.58)
      if (up > 0) {
        g.save()
        g.translate(w * 0.5, mix(h * 1.25, h * 0.45, up))
        g.rotate(0.02)
        g.fillStyle = 'rgb(20 8 8 / 0.35)'
        g.fillRect(-w * 0.17, -h * 0.13, w * 0.35, h * 0.31)
        g.fillStyle = '#f4f6f2'
        g.fillRect(-w * 0.175, -h * 0.14, w * 0.35, h * 0.31)
        cup(g, -w * 0.09, -h * 0.05, h * 0.00115)
        chair(g, w * 0.09, -h * 0.05, h * 0.00115)
        g.fillStyle = '#2b2830'
        g.fillRect(-w * 0.022, -h * 0.062, w * 0.044, h * 0.009)
        g.fillRect(-w * 0.022, -h * 0.04, w * 0.044, h * 0.009)
        g.fillStyle = 'rgb(43 40 48 / 0.5)'
        g.fillRect(-w * 0.13, h * 0.105, w * 0.26, 2)
        const pen = span(k, 0.62, 0.9)
        g.strokeStyle = '#2f4ea0'
        g.lineWidth = 4.5
        g.lineCap = g.lineJoin = 'round'
        g.beginPath()
        let at: [number, number] = [-w * 0.11, h * 0.08]
        for (let i = 0; i <= 90 * pen; i++) {
          const m = i / 90
          at = [-w * 0.11 + m * w * 0.21 + Math.cos(m * 34) * w * 0.012, h * 0.08 + Math.sin(m * 34) * h * 0.026 * (1 - m * 0.6)]
          g.lineTo(...at)
        }
        g.stroke()
        if (pen > 0 && pen < 1) {
          poly(g, '#22386a', [at[0], at[1], at[0] + 16, at[1] - 30, at[0] + 92, at[1] - 128, at[0] + 112, at[1] - 112, at[0] + 34, at[1] - 17])
          poly(g, '#e2b659', [at[0], at[1], at[0] + 16, at[1] - 30, at[0] + 34, at[1] - 17])
        }
        g.restore()
      }
    } else if (b === 3) {
      const e: Eye = { w, f: h * 1.5, hy: h * 0.4 }
      boards(s, e, '#4a1f33')
      // couples go round. Behind them, a pair of feet that does not
      const a = calm ? 0.4 : k * 9
      const part = span(k, 0.42, 0.7)
      const all: [number, () => void][] = [[3.5, () => pair(g, e, 'f', 0.12, 3.5, 0, 0, 0, span(k, 0.3, 0.6))]]
      for (const [i, id] of ['z', 'n', 'd', 'b'].entries()) {
        const c = i < 2 ? -1 : 1
        const m = a * (i < 2 ? 1 : -1) + (i % 2) * Math.PI
        const x = c * mix(0.5, 0.95, part) + Math.cos(m) * 0.3
        const z = 2.75 + Math.sin(m) * 0.34
        all.push([z, () => pair(g, e, id, x, z, m * 1 + (i % 2 ? 0 : Math.PI), calm ? 0 : a * 3 + i, calm ? 0 : 0.8)])
      }
      all.sort((q, r) => r[0] - q[0]).forEach((q) => q[1]())
    } else {
      const e: Eye = { w, f: h * 1.12, hy: h * 0.4 }
      const z = 2.3
      boards(s, e, '#4a1f33', 1 - p * 0.5)
      const down = span(p, 0.04, 0.5)
      const cast: [string, number][] = [['h', -1.02], ['z', -0.56], ['d', 0.42], ['b', 0.98]]
      // they bow, the curtain falls, they leave; the one who was not in the cast stays
      pair(g, e, 'f', -0.06, z + 0.5, 0, 0, 0, 1)
      for (const [i, [id, x]] of cast.entries()) {
        const off = span(p, 0.5 + (i % 2) * 0.08, 0.86 + (i % 2) * 0.08)
        const m = x < 0 ? -1 : 1
        if (off < 1) pair(g, e, id, x + m * off * 1.5, z, off > 0 ? m * 1.45 : 0, off * 16, off > 0 ? 1 : 0)
      }
      drape(g, w, mix(-20, Y(e, 0.15, z), down), calm ? 0 : Math.sin(p * 30) * (1 - down))
      // the row in front, and your hands among them
      g.fillStyle = '#1c0a16'
      g.fillRect(0, h * 0.78, w, h * 0.22)
      for (let i = 0; i < 8; i++) oval(g, '#1c0a16', w * (0.02 + i * 0.137), h * (0.79 + rnd(i) * 0.03), h * 0.062, h * 0.082)
      const gap = Math.min(1, Math.abs(s.hx - 0.5) * 6) * (s.hold ? 1 : 0.6)
      for (const m of [-1, 1]) {
        g.save()
        g.translate(w * 0.5 + m * mix(h * 0.022, h * 0.14, gap), h * 0.635)
        g.rotate(m * mix(0.1, 0.36, gap))
        g.scale(m, 1)
        g.fillStyle = '#5a2a30'
        g.strokeStyle = '#d98a63'
        g.lineWidth = 3
        const q = new Path2D('M-4 120V30Q-16 0 -10 -28V-78Q-9 -90 0 -90Q9 -90 10 -78V-86Q11 -98 20 -97Q29 -96 29 -84V-76Q31 -86 39 -84Q46 -82 46 -72V-54Q50 -60 56 -56Q61 -52 59 -42L50 8Q46 24 40 34V120z')
        g.fill(q)
        g.stroke(q)
        g.restore()
      }
    }
    if (b < 4) dark(s, w * 0.5, h * 0.4, w * 0.95, 0.46)
  },
  hit(b) {
    if (b === 0) for (const at of [0.1, 0.5, 0.9, 3.3, 3.7, 4.1]) sfx('passo-madeira', { vol: 0.2, at })
    if (b === 2) sfx('botao', { vol: 0.25 }), sfx('papel', { vol: 0.3, at: 4.2 }), sfx('caneta', { vol: 0.3, at: 5.8 })
    if (b === 3) [330, 392, 494, 440, 392, 330, 294, 330, 392].forEach((f, i) => note({ f, type: 'triangle', dur: 0.3, vol: 0.03, at: 0.2 + i * 0.36 }))
    if (b === 4) for (let i = 0; i < 40; i++) hush({ f: 1300 + rnd(i) * 1300, q: 1.2, dur: 0.03, vol: 0.035, at: rnd(i + 70) * 3 })
  },
  work: (p) => {
    for (let i = 0; i < 9; i++) hush({ f: 1200 + rnd(i + p * 99) * 1500, q: 1.2, dur: 0.035, vol: 0.05 * (1.1 - p), at: rnd(i + p * 40) * 0.22 })
  },
}
