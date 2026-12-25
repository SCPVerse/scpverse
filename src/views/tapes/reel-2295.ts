// The tape of SCP-2295: a bear from a mail van, and what it does with thread. The bear is the one from its page.
import { hush, note } from '../../audio/sound'
import { drawBear, paint, type Bear, type Fab } from '../pages/scp2295-art'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D
const bear = (s: Shot, x: number, y: number, u: number, o: Partial<Bear> = {}, night = 0.6, reach: [number, number] | null = null) =>
  drawBear(s.g, { x, y, sit: 1, tilt: 0, nod: 0, eye: 1, mouth: 0, armL: 0.3, armR: 0.3, lean: 0, step: 0, walk: 0, climb: 0, sag: 0, cry: 0, own: ['plum', 'teal', 'moss'], tool: '', cloth: 'red', snip: 0, ...o }, u, night, reach, s.t * 1000, s.calm)
const LUNG = 'M-8-70C-34-74-74-10-80 60-82 96-58 98-34 84-12 72-6 50-6 20z'
const HEART = 'M0 86C-92 22-96-52-46-66-20-72-6-54 0-38 6-54 20-72 46-66 96-52 92 22 0 86z'
/** A shape cut from cloth, with white stitches round `sewn` of it. */
const piece = (g: G, d: string, x: number, y: number, u: number, f: Fab, sewn: number, flip = 1) => {
  const p = new Path2D(d)
  g.save()
  g.translate(x, y)
  g.scale(u * flip, u)
  g.save()
  g.shadowColor = 'rgb(10 10 50 / 0.6)'
  g.shadowBlur = 16
  g.shadowOffsetY = 6
  g.fillStyle = '#777'
  g.fill(p)
  g.restore()
  g.save()
  g.clip(p)
  g.fillStyle = paint(g, f, 0.6)
  g.fillRect(-120, -120, 240, 240)
  g.restore()
  if (sewn > 0) {
    g.lineCap = 'round'
    g.strokeStyle = '#fffdf4'
    g.lineWidth = 7
    g.setLineDash([3, 11])
    g.save()
    g.beginPath()
    g.rect(-120, -120, 240, 240 * sewn)
    g.clip()
    g.stroke(p)
    g.restore()
  }
  g.restore()
}
const ward = (s: Shot, a = '#46548e', c = '#20264f') => {
  const { g, w, h } = s
  const q = g.createLinearGradient(0, 0, 0, h)
  q.addColorStop(0, a)
  q.addColorStop(1, c)
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 14; i++) {
    g.fillStyle = i % 2 ? 'rgb(255 255 255 / 0.04)' : 'rgb(10 12 50 / 0.12)'
    g.fillRect(i * w * 0.075 + rnd(i) * 14, 0, w * 0.045, h)
  }
}
const bedOf = (s: Shot, y: number) => {
  const { g, w, h } = s
  g.fillStyle = '#aab2da'
  g.beginPath()
  g.moveTo(0, h)
  g.lineTo(0, y)
  g.bezierCurveTo(w * 0.3, y - 26, w * 0.6, y + 22, w, y - 8)
  g.lineTo(w, h)
  g.fill()
  g.fillStyle = 'rgb(40 44 110 / 0.16)'
  for (let i = 0; i < w; i += 26) g.fillRect(i, y - 10, 8, h)
  for (let i = y + 14; i < h; i += 26) g.fillRect(0, i, w, 8)
}
const ball = (g: G, x: number, y: number, r: number, a: number) => {
  oval(g, 'rgb(8 8 46 / 0.4)', x + 6, y + r * 0.92, r, r * 0.2)
  g.save()
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.clip()
  oval(g, '#d9527a', x, y, r)
  g.translate(x, y)
  g.rotate(a)
  g.lineWidth = Math.max(2, r * 0.07)
  for (let i = -6; i < 7; i++) {
    g.strokeStyle = i % 2 ? '#ff9ab4' : '#b0325a'
    g.beginPath()
    g.ellipse(i * r * 0.19, i * r * 0.06, r * 0.42, r * 1.2, 0.7, 0, 7)
    g.stroke()
  }
  g.restore()
}
export const reel2295: Reel = {
  id: '2295',
  cls: 'Safe',
  route: '#/scp/2295',
  ink: '#c2577f',
  say: [
    [TX('A grandmother posted this bear to a boy called Tommy.', 'Uma avó mandou este urso pelo correio para um menino chamado Tommy.'), TX('The mail van crashed on the way.', 'O carro dos correios bateu no caminho.')],
    [TX('It is a stuffed bear, until somebody close to it is badly hurt.', 'É um urso de pelúcia, até alguém bem perto dele estar muito ferido.'), TX('If there are two, it goes to the younger one.', 'Se houver duas pessoas, ele vai até a mais nova.')],
    [TX('Scissors, thread and a needle come out of its mouth.', 'Da boca dele saem tesoura, linha e agulha.'), TX('It sewed two lungs out of cloth, and somebody breathed with them.', 'Costurou dois pulmões de pano, e alguém respirou com eles.')],
    [TX('Once there was nothing it could sew.', 'Uma vez, não havia nada que ele pudesse costurar.'), TX('It gave chocolate, held on to a leg, and cried.', 'Ele deu chocolate, abraçou uma perna e chorou.')],
  ],
  ask: TX('Turn to unwind the yarn', 'Gire para desenrolar a lã'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      // the back of the van at night, one door open to the rain
      fill(s, '#161a26')
      poly(g, '#2a3042', [w * 0.05, 0, w * 0.95, 0, w * 0.78, h * 0.12, w * 0.22, h * 0.12])
      poly(g, '#343b50', [w * 0.05, 0, w * 0.22, h * 0.12, w * 0.22, h * 0.62, w * 0.05, h * 0.9])
      poly(g, '#0c1120', [w * 0.22, h * 0.12, w * 0.78, h * 0.12, w * 0.78, h * 0.62, w * 0.22, h * 0.62])
      poly(g, '#3f465c', [w * 0.05, h * 0.9, w * 0.22, h * 0.62, w * 0.78, h * 0.62, w * 0.95, h * 0.9, w, h, 0, h])
      g.strokeStyle = 'rgb(180 200 240 / 0.3)'
      g.lineWidth = 2
      for (let i = 0; i < 34; i++) {
        const q = s.calm ? rnd(i) : (rnd(i) + t * 1.4) % 1
        g.beginPath()
        g.moveTo(w * (0.24 + rnd(i + 60) * 0.52), h * (0.12 + q * 0.46))
        g.lineTo(w * (0.236 + rnd(i + 60) * 0.52), h * (0.16 + q * 0.46))
        g.stroke()
      }
      glow(g, w * 0.5, h * 0.42, w * 0.5, [255, 190, 110], s.calm ? 0.26 : 0.18 + 0.16 * (Math.sin(t * 5) > 0 ? 1 : 0))
      for (const [x, y, z, a, c] of [[0.2, 0.72, 0.2, -0.12, '#b98a55'], [0.82, 0.7, 0.18, 0.2, '#a87642'], [0.14, 0.9, 0.24, 0.1, '#c79a64'], [0.9, 0.92, 0.22, -0.16, '#b07f4a']] as const) {
        g.save()
        g.translate(w * x, h * y)
        g.rotate(a)
        g.fillStyle = c
        g.fillRect(-h * z * 0.6, -h * z * 0.45, h * z * 1.2, h * z * 0.9)
        g.fillStyle = 'rgb(255 240 210 / 0.35)'
        g.fillRect(-h * z * 0.09, -h * z * 0.45, h * z * 0.18, h * z * 0.9)
        g.restore()
      }
      bear(s, w * 0.5, h * 0.86, 1.7, { eye: 0, tilt: 0.3, nod: 1.4, sag: 1, lean: 0.12 }, 0.5)
      g.save()
      g.translate(w * 0.72, h * 0.84)
      g.rotate(0.24)
      g.fillStyle = '#d6263c'
      g.fillRect(-48, -66, 96, 128)
      g.scale(2.1, 2.1)
      g.fillStyle = '#ffd9a0'
      g.fill(new Path2D('M1 14C-15 2-10-12-2-9Q1-8 1-4 1-8 4-9C12-12 17 2 1 14z'))
      g.restore()
    } else if (b === 2) {
      ward(s)
      if (k < 0.5) {
        const q = span(k, 0.08, 0.2)
        const c = Math.abs(Math.sin(k * 60)) * span(k, 0.26, 0.3)
        bear(s, w * 0.46, h * 1.05, 2.4, { sit: 0, mouth: q * (1 - span(k, 0.2, 0.25)), armR: mix(0.4, 2.3, q), tool: k > 0.17 ? 'scissors' : '', snip: c, tilt: 0.04 }, 0.5)
        if (k > 0.26) for (let i = 0; i < 4; i++) {
          const f = span(k, 0.27 + i * 0.05, 0.4 + i * 0.05)
          if (!f) continue
          g.save()
          g.translate(w * (0.78 + Math.sin(f * 4 + i) * 0.03), h * mix(0.2, 0.95, f))
          g.rotate(i + f * 3)
          g.fillStyle = i % 2 ? '#cf2f3e' : '#34323f'
          g.fillRect(-20, -14, 40, 28)
          g.restore()
        }
      } else {
        // breathing: two cloths, sewn one after the other
        const br = 1 + (k > 0.78 ? Math.sin((k - 0.78) * 34) * 0.06 : 0)
        const x = w * 0.65
        const y = h * 0.4
        g.strokeStyle = '#e9d8c4'
        g.lineWidth = 26
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(x, h * 0.04)
        g.lineTo(x, y - 62)
        g.stroke()
        piece(g, LUNG, x - 20, y, 2 * br, 'coal', span(k, 0.52, 0.66))
        piece(g, LUNG, x + 20, y, 2 * br, 'red', span(k, 0.62, 0.78), -1)
        const p = k < 0.66 ? span(k, 0.52, 0.66) : span(k, 0.66, 0.78)
        const n: [number, number] = [x + (k < 0.66 ? -150 : 40), y - 120 + p * 260]
        bear(s, w * 0.29, h * 1.02, 1.7, { sit: 0, armR: 1.8, tool: k < 0.78 ? 'needle' : '', tilt: k < 0.78 ? -0.06 : 0.14 }, 0.5, k < 0.78 ? n : null)
      }
    } else if (b === 3) {
      const late = k > 0.5
      ward(s, late ? '#5a4a80' : '#46548e', '#20264f')
      bedOf(s, h * 0.74)
      if (!late) {
        // it goes through everything
        const q = Math.sin(t * 7)
        bear(s, w * 0.42, h * 0.94, 1.9, { sit: 0, tilt: q * 0.24, armL: 1 + q * 0.7, armR: 1 - q * 0.7 }, 0.6)
        const F: Fab[] = ['tartan', 'calico', 'gingham', 'coal', 'red', 'teal']
        F.forEach((f, i) => {
          const u = (k * 2.4 + i / 6) % 1
          g.save()
          g.translate(w * (0.42 + (i % 2 ? 1 : -1) * (0.16 + u * 0.26)), h * (0.6 - Math.sin(u * 3.1) * 0.42 + u * 0.2))
          g.rotate(u * 5 + i)
          g.fillStyle = paint(g, f, 0.8)
          g.fillRect(-36, -30, 72, 60)
          g.restore()
        })
      } else {
        // a leg under the blanket, and the bear holding on to it
        bear(s, w * 0.42, h * 0.78, 1.9, { tilt: 0.3, armL: 0.5, armR: 0.5, eye: 0.3, cry: 1, lean: 0.06 }, 0.6)
        g.fillStyle = '#c4cbec'
        g.beginPath()
        g.moveTo(0, h * 0.68)
        g.bezierCurveTo(w * 0.3, h * 0.61, w * 0.6, h * 0.63, w * 0.8, h * 0.62)
        g.bezierCurveTo(w * 0.92, h * 0.5, w, h * 0.7, w * 0.95, h * 0.84)
        g.lineTo(0, h * 0.94)
        g.fill()
        // its two arms, over the leg
        g.lineCap = 'round'
        for (const [ax, c] of [[0.31, '#7f9a52'], [0.52, '#d9a57c']] as const) {
          g.strokeStyle = c
          g.lineWidth = 54
          g.beginPath()
          g.moveTo(w * ax, h * 0.62)
          g.quadraticCurveTo(w * ax, h * 0.7, w * (ax + (ax < 0.4 ? 0.035 : -0.035)), h * 0.735)
          g.stroke()
          oval(g, '#efe0cb', w * (ax + (ax < 0.4 ? 0.04 : -0.04)), h * 0.75, 25)
        }
        g.save()
        g.translate(w * 0.7, h * 0.6)
        g.rotate(0.3)
        g.fillStyle = '#5a2c1a'
        g.fillRect(-26, -58, 52, 40)
        g.fillStyle = '#f2ead8'
        g.fillRect(-30, -26, 60, 72)
        oval(g, '#e2283f', 0, 8, 12)
        g.restore()
        glow(g, w * 0.86, h * 0.1, w * 0.5, [255, 214, 170], 0.3 * span(k, 0.7, 1))
      }
    } else {
      ward(s)
      const q = ease(s.p)
      const [bx, by] = [w * 0.78, h * 0.52]
      const [x, y] = [w * 0.4, h * 0.36]
      const r = h * mix(0.2, 0.075, q)
      ball(g, bx, by + h * 0.2 - r, r, s.p * 16)
      const beat = s.p > 0.86 ? 1 + Math.max(0, Math.sin((s.p - 0.86) * 90)) * 0.07 : 1
      // row after row, from the point up
      const top = y + 86 * 2.3 - 156 * 2.3 * q
      g.save()
      g.beginPath()
      g.rect(0, top, w, h)
      g.clip()
      piece(g, HEART, x, y, 2.3 * beat, 'yarn', 0)
      g.restore()
      g.save()
      g.globalAlpha = 0.35
      g.strokeStyle = '#fff3de'
      g.lineWidth = 2
      g.setLineDash([5, 9])
      g.translate(x, y)
      g.scale(2.3, 2.3)
      g.stroke(new Path2D(HEART))
      g.restore()
      const hx = x + Math.sin(s.p * 70) * 120 * (1 - Math.abs(q - 0.5) * 0.9)
      if (s.p < 1) {
        g.strokeStyle = '#ff86a4'
        g.lineWidth = 6
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(hx, top)
        g.bezierCurveTo(hx + 120, top + 130, bx - 190, by + 160, bx - r * 0.8, by + h * 0.2 - r * 0.6)
        g.stroke()
        g.strokeStyle = '#f0c95a'
        g.lineWidth = 9
        g.beginPath()
        g.moveTo(hx + 66, top - 92)
        g.lineTo(hx + 6, top - 10)
        g.quadraticCurveTo(hx - 6, top + 6, hx - 12, top - 8)
        g.stroke()
      }
    }
    dark(s, w * 0.5, h * 0.45, w * 0.88, 0.55)
  },
  hit: (b) => {
    if (b === 0) [523, 392, 440, 330].forEach((f, i) => note({ f, dur: 1.4, vol: 0.03, type: 'triangle', at: i * 0.5, attack: 0.01 }))
    if (b === 2) for (let i = 0; i < 4; i++) hush({ f: 5200, to: 3800, q: 4, dur: 0.07, vol: 0.11, at: 2.4 + i * 0.4 })
    if (b === 3) [392, 466, 392, 349, 294].forEach((f, i) => note({ f, dur: 1.4, vol: 0.035, type: 'triangle', at: 4.4 + i * 0.6, attack: 0.03 }))
  },
  work: (p) => (p > 0.86 ? note({ f: 62, to: 44, dur: 0.16, vol: 0.22 }) : note({ f: [392, 440, 523, 587, 659][Math.floor(p * 14) % 5], dur: 0.4, vol: 0.04, type: 'triangle', attack: 0.01 })),
}
