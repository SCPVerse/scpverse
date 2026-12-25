// The tape of SCP-1983: a farmhouse door, what walks out of it, and a corridor where the shadow of a chair is as hard as
// a wall. Your part is to carry the lamp to another hook, so that the shadow falls somewhere else. From the article: the
// door that has to be closed from inside, shapes that need light to have edges, the numbered volunteer with a camera.
// The chair, the ball and the hooks are ours. Nothing here says whose shadows are deeper in the house.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { DAYSUIT, Pen, person, SHADE, thing, wall } from '../prova/pv1983-paint'
import { dark, ease, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

const plate: Record<string, HTMLCanvasElement> = {}
/** The same picture painted once with light and once without. */
const art = (s: Shot, key: string, night: boolean, paint: (p: Pen) => void) => {
  const k = key + night
  if (!plate[k]) {
    const c = document.createElement('canvas')
    c.width = s.w
    c.height = s.h
    paint(new Pen(c.getContext('2d')!, night))
    plate[k] = c
  }
  return plate[k]
}
const FLOOR = 0.6
const corridor = (s: Shot, door: boolean) => (p: Pen) => {
  const { w, h } = s
  p.box(-9, -9, w + 18, h + 18, '#f3cd93', 0)
  for (let i = 0; i < 17; i++) p.flat((i * w) / 16, 0, w / 40, h * FLOOR, '#eabb78')
  p.box(-9, h * (FLOOR - 0.17), w + 18, h * 0.17, '#4f8f8c', 3)
  p.box(-9, h * (FLOOR - 0.185), w + 18, h * 0.02, '#fff3dc', 2)
  p.box(-9, h * (FLOOR - 0.022), w + 18, h * 0.022, '#fff3dc', 2)
  p.box(-9, h * FLOOR, w + 18, h, '#c27a4e', 2)
  for (let k = 0; k < 5; k++) p.flat(0, h * (FLOOR + 0.05 + k * 0.06), w, 2.5, '#9c5a38')
  for (let k = 0; k < 5; k++) for (let i = 0; i < 6; i++) p.flat(((i + (k % 2) * 0.5) / 6) * w, h * (FLOOR + (k ? 0.05 + (k - 1) * 0.06 : 0)), 2.5, h * 0.06, '#9c5a38')
  if (!door) {
    // two flats of the same building, and a picture nobody chose
    for (const x of [0.03, 0.8]) {
      p.box(w * x, h * 0.14, w * 0.17, h * (FLOOR - 0.14), '#fff3dc', 3)
      p.box(w * (x + 0.014), h * 0.162, w * 0.142, h * (FLOOR - 0.162), '#a8473c', 3)
      p.box(w * (x + 0.035), h * 0.2, w * 0.1, h * 0.14, '#8f382f', 2)
      p.oval(w * (x + 0.13), h * 0.41, w * 0.008, w * 0.008, '#f2c14b', 2)
    }
  }
}
const seat = (g: G, x: number, y: number, u: number, c: string, c2: string) => {
  // a kitchen chair, one unit tall
  const q = (col: string, ...p: number[]) => poly(g, col, p.map((v, i) => (i % 2 ? y : x) + v * u))
  q(c2, -0.2, -0.42, -0.14, -0.42, -0.16, 0, -0.23, 0)
  q(c2, 0.17, -0.42, 0.23, -0.42, 0.26, 0, 0.19, 0)
  q(c, -0.31, -0.46, -0.24, -0.46, -0.27, 0.05, -0.35, 0.05)
  q(c, 0.24, -0.46, 0.31, -0.46, 0.35, 0.05, 0.27, 0.05)
  q(c, -0.26, -1, -0.19, -1, -0.21, -0.45, -0.28, -0.45)
  q(c, 0.19, -1, 0.26, -1, 0.28, -0.45, 0.21, -0.45)
  q(c, -0.27, -0.99, 0.27, -0.99, 0.26, -0.87, -0.26, -0.87)
  q(c, -0.24, -0.75, 0.24, -0.75, 0.24, -0.66, -0.24, -0.66)
  q(c, -0.31, -0.5, 0.31, -0.5, 0.35, -0.38, -0.35, -0.38)
}
/** A lamp with a red shade. (x, y) is its bulb. */
const lampAt = (g: G, x: number, y: number, u: number, lit: number, hook = false) => {
  if (hook) {
    g.strokeStyle = '#5a3a34'
    g.lineWidth = u * 0.09
    g.beginPath()
    g.arc(x, y - u * 1.02, u * 0.22, Math.PI * 0.95, Math.PI * 2.4)
    g.stroke()
  }
  if (lit > 0) glow(g, x, y + u * 0.2, u * 7.5, [255, 226, 150], 0.62 * lit)
  poly(g, '#c4473a', [x - u * 0.85, y, x + u * 0.85, y, x + u * 0.36, y - u * 0.72, x - u * 0.36, y - u * 0.72])
  poly(g, '#e0705a', [x - u * 0.85, y, x - u * 0.45, y, x - u * 0.16, y - u * 0.72, x - u * 0.36, y - u * 0.72])
  poly(g, '#5a3a34', [x - u * 0.12, y - u * 0.72, x + u * 0.12, y - u * 0.72, x + u * 0.08, y - u * 0.86, x - u * 0.08, y - u * 0.86])
  oval(g, lit > 0.3 ? '#fff6cf' : '#8fb0dc', x, y + u * 0.06, u * 0.3, u * 0.26)
}
const ball = (g: G, x: number, y: number, r: number, a: number, night: number) => {
  oval(g, 'rgb(40 20 30 / 0.3)', x, y + r * 0.94, r * 1.05, r * 0.2)
  oval(g, night > 0.5 ? '#6f9ad8' : '#f07a2c', x, y, r)
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.strokeStyle = night > 0.5 ? '#e4f0ff' : '#fff3dc'
  g.lineWidth = r * 0.22
  g.beginPath()
  g.moveTo(-r * 0.97, 0)
  g.lineTo(r * 0.97, 0)
  g.stroke()
  g.restore()
}

// ---- outside, in the day. `open` is the door.
const farm = (s: Shot, open: number, z: number) => {
  const { g, w, h } = s
  g.save()
  g.translate(w * 0.5, h * 0.46)
  g.scale(z, z)
  g.translate(-w * 0.5, -h * 0.46)
  g.drawImage(art(s, 'farm', false, (p) => {
    p.box(-9, -9, w + 18, h + 18, '#9fd0e0', 0)
    p.flat(0, h * 0.3, w, h * 0.3, '#cfe6dc')
    p.poly([0, h * 0.5, w * 0.24, h * 0.43, w * 0.6, h * 0.5, w, h * 0.42, w, h * 0.7, 0, h * 0.7], '#a8b878', 0)
    p.poly([0, h * 0.66, w, h * 0.63, w, h, 0, h], '#e2b85c', 0)
    for (let i = 0; i < 150; i++) p.flat(rnd(i) * w, h * (0.67 + rnd(i + 200) * 0.32), 3, h * 0.022, i % 2 ? '#c9983f' : '#f2d283')
    // the house, in white boards
    p.poly([w * 0.17, h * 0.28, w * 0.5, h * 0.02, w * 0.83, h * 0.28], '#a8473c', 0)
    p.box(w * 0.21, h * 0.27, w * 0.58, h * 0.42, '#fff3dc', 0)
    for (let i = 0; i < 11; i++) p.flat(w * 0.21, h * (0.3 + i * 0.036), w * 0.58, 2.5, '#e2cfae')
    for (const x of [0.26, 0.65]) p.box(w * x - 6, h * 0.36 - 6, w * 0.09 + 12, h * 0.15 + 12, '#4f8f8c', 0), p.box(w * x, h * 0.36, w * 0.09, h * 0.15, '#7fb4c4', 0), p.flat(w * (x + 0.043), h * 0.36, 4, h * 0.15, '#fff3dc'), p.flat(w * x, h * 0.43, w * 0.09, 4, '#fff3dc')
    p.box(w * 0.36, h * 0.68, w * 0.28, h * 0.035, '#c9a878', 0)
    p.poly([w * 0.4, h * 0.715, w * 0.6, h * 0.715, w * 0.7, h, w * 0.3, h], '#d9c49a', 0)
    p.box(w * 0.425, h * 0.325, w * 0.15, h * 0.355, '#4f8f8c', 0)
    p.box(w * 0.44, h * 0.345, w * 0.12, h * 0.335, SHADE, 0)
  }), 0, 0)
  g.restore()
  const X = (x: number) => w * 0.5 + (x - 0.5) * w * z
  const Y = (y: number) => h * 0.46 + (y - 0.46) * h * z
  const leaf = (o: number) => {
    // hinged on the left, it swings towards us
    const e = mix(0.56, 0.4, o)
    const d = Math.sin(o * Math.PI * 0.5) * 0.045
    poly(g, '#c9583f', [X(0.44), Y(0.345), X(e), Y(0.345 - d), X(e), Y(0.68 + d), X(0.44), Y(0.68)])
    poly(g, '#a8473c', [X(mix(0.44, e, 0.16)), Y(0.385), X(mix(0.44, e, 0.84)), Y(0.385 - d * 0.7), X(mix(0.44, e, 0.84)), Y(0.49 - d * 0.1), X(mix(0.44, e, 0.16)), Y(0.49)])
    oval(g, '#f2c14b', X(mix(0.44, e, 0.9)), Y(0.53), w * 0.006 * z)
  }
  return { X, Y, leaf: () => leaf(open) }
}
/** The shadow the chair throws, seen from where the lamp is. */
const A: [number, number] = [0.24, 0.36]
const B: [number, number] = [0.72, 0.2]
let at: [number, number] = [...A]
let since = 0

export const reel1983: Reel = {
  id: '1983',
  cls: 'Keter',
  route: '#/scp/1983',
  ink: '#d3b5f2',
  say: [
    [TX('This front door opens on another place.', 'Esta porta da frente dá em outro lugar.'), TX('Shapes walk out of it.', 'De lá saem vultos.')],
    [TX('If a person goes in and shuts the door, the shapes stop coming.', 'Se uma pessoa entra e fecha a porta, os vultos param de sair.'), TX('In the dark, the shapes see badly.', 'No escuro, os vultos enxergam mal.')],
    [TX('Lamp on: the shadow of a chair stops a ball.', 'Lâmpada acesa: a sombra de uma cadeira segura a bola.'), TX('Lamp off: the ball rolls through.', 'Lâmpada apagada: a bola passa.')],
    [TX('Number fourteen went in with a camera.', 'O número catorze entrou com uma câmera.'), TX('Fourteen shut the door from the inside.', 'O catorze fechou a porta por dentro.')],
  ],
  ask: TX('Move the lamp to the empty hook', 'Leve a lâmpada para o gancho vazio'),
  way: 'find',
  spot: B,
  draw(s) {
    const { g, w, h, b, k, p, calm } = s
    const t = calm ? 0 : s.t
    if (b === 0) {
      const z = mix(1, 1.12, ease(k))
      const f = farm(s, 1, z)
      f.leaf()
      const out = span(k, 0.42, 1)
      if (out > 0) {
        g.save()
        g.beginPath()
        // until it is past the door frame, only what is in the doorway can be seen
        if (out < 0.35) g.rect(f.X(0.44), 0, f.X(0.56) - f.X(0.44), h)
        else g.rect(0, 0, w, h)
        g.clip()
        g.translate(mix(f.X(0.42), f.X(0.6), out), mix(f.Y(0.68), f.Y(0.735), out))
        const u = (h * z * mix(0.265, 0.31, out)) / 280
        g.scale(u, u)
        thing(g, { x: 0, dir: 1, k: 1, ph: calm ? 1 : k * 22, reach: 0, t, seed: 3 }, 'paper')
        g.restore()
      }
    } else if (b === 2) {
      const off = span(k, 0.5, 0.55)
      g.drawImage(art(s, 'hall', false, corridor(s, false)), 0, 0)
      if (off > 0) (g.globalAlpha = off), g.drawImage(art(s, 'hall', true, corridor(s, false)), 0, 0), (g.globalAlpha = 1)
      const [lx, ly] = [w * 0.36, h * 0.15]
      g.strokeStyle = off > 0.5 ? '#8fb0dc' : '#5a3a34'
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(lx, 0)
      g.lineTo(lx, ly - h * 0.05)
      g.stroke()
      // from the chair to the ceiling, across the whole corridor
      g.save()
      g.translate(0, h * (FLOOR + 0.09))
      g.scale(h / 760, h / 760)
      wall(g, 'chair', (w * 0.56 * 760) / h, (w * 0.72 * 760) / h, 1 - off, 0)
      g.restore()
      seat(g, w * 0.475, h * (FLOOR + 0.05), h * 0.23, off > 0.5 ? '#6f9ad8' : '#e8a13c', off > 0.5 ? '#5079b8' : '#b86f1f')
      // it comes, knocks, goes back; and comes again in the dark
      const r = h * 0.042
      const c1 = span(k, 0.08, 0.24)
      const c2 = 1 - Math.pow(1 - Math.min(1, Math.max(0, (k - 0.24) / 0.2)), 2)
      const x = k < 0.24 ? mix(-0.06, 0.535, c1) : k < 0.56 ? mix(0.535, 0.2, c2) : mix(0.2, 1.1, span(k, 0.58, 0.98))
      ball(g, w * x, h * (FLOOR + 0.1) - r, r, x * 22, off)
      lampAt(g, lx, ly, h * 0.062, 1 - off)
    } else if (b === 3) {
      const go = span(k, 0.04, 0.46)
      const shut = span(k, 0.56, 0.78)
      const f = farm(s, 1 - shut, 1.12)
      const inside = go > 0.8
      const who = () => {
        g.save()
        if (inside) {
          g.beginPath()
          g.rect(f.X(0.44), 0, f.X(0.56) - f.X(0.44), h)
          g.clip()
        }
        const x = go < 0.8 ? mix(0.92, 0.55, go / 0.8) : mix(0.55, 0.5, (go - 0.8) * 5)
        const walk = go > 0 && go < 1 && !calm
        person(g, { x: f.X(x), y: f.Y(mix(0.78, 0.675, go)), dir: -1, h: h * mix(0.36, 0.33, go), ph: walk ? go * 26 : 0.4, str: walk ? 1 : 0, t }, DAYSUIT)
        g.restore()
      }
      if (shut < 0.9) who()
      f.leaf()
    } else {
      // the lamp is carried by the hand from the second it touches the picture
      const idle = s.hx === 0.5 && s.hy === 0.45
      if (s.s < since || s.s < 0.05) at = [...A]
      since = s.s
      const to = idle ? A : [Math.max(0.1, Math.min(0.9, s.hx)), Math.max(0.16, Math.min(0.52, s.hy))]
      const q = ease(p)
      at = [mix(at[0], to[0], 0.45), mix(at[1], to[1], 0.45)]
      const [lx, ly] = [mix(at[0], B[0], q) * w, mix(at[1], B[1], q) * h]
      g.drawImage(art(s, 'last', false, corridor(s, true)), 0, 0)
      // the way on
      const [dx, dy, dw, dh] = [w * 0.665, h * 0.28, w * 0.15, h * (FLOOR - 0.28)]
      g.fillStyle = '#fff3dc'
      g.fillRect(dx - w * 0.016, dy - h * 0.022, dw + w * 0.032, dh + h * 0.022)
      g.fillStyle = '#22386a'
      g.fillRect(dx, dy, dw, dh)
      glow(g, dx + dw * 0.6, dy + dh * 0.32, dh * 0.5, [255, 217, 160], 0.5)
      oval(g, '#ffe9b4', dx + dw * 0.62, dy + dh * 0.3, w * 0.007)
      g.fillStyle = '#4e7abc'
      g.fillRect(dx, dy + dh * 0.86, dw, dh * 0.14)
      const o = ease((p - 0.45) * 1.8)
      const e = mix(dx + dw, dx + dw * 0.16, o)
      poly(g, '#a8473c', [dx, dy, e, dy + o * h * 0.03, e, dy + dh + o * h * 0.035, dx, dy + dh])
      poly(g, '#8f382f', [mix(dx, e, 0.16), dy + dh * 0.1, mix(dx, e, 0.84), dy + dh * 0.1 + o * h * 0.02, mix(dx, e, 0.84), dy + dh * 0.46 + o * h * 0.01, mix(dx, e, 0.16), dy + dh * 0.46])
      oval(g, '#f2c14b', mix(dx, e, 0.88), dy + dh * 0.57, w * 0.008 * mix(1, 0.4, o), w * 0.008)
      // the shadow: the chair, thrown on the wall from the lamp. Its edges are the edges of paper
      const [cx, cy, u] = [w * 0.49, h * (FLOOR + 0.02), h * 0.22]
      const m = 1.95
      g.save()
      g.beginPath()
      g.rect(0, 0, w, h * (FLOOR + 0.3))
      g.clip()
      for (const [d, c] of [[6, '#7d5a96'], [0, SHADE]] as const) seat(g, lx + (cx - lx) * m + d, ly + (cy - ly) * m + d - h * 0.09, u * m, c, c)
      g.restore()
      seat(g, cx, cy, u, '#e8a13c', '#b86f1f')
      // where the lamp was, and where it can go
      for (const [x, y] of [A, B]) {
        const free = Math.hypot(lx / w - x, ly / h - y) > 0.05
        g.strokeStyle = '#5a3a34'
        g.lineWidth = h * 0.012
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(w * x, h * (y - 0.12))
        g.lineTo(w * x, h * (y - 0.085))
        g.arc(w * x - h * 0.014, h * (y - 0.075), h * 0.017, -0.4, Math.PI * 0.95)
        g.stroke()
        oval(g, '#f2c14b', w * x, h * (y - 0.12), h * 0.016)
        if (free && x === B[0]) {
          g.strokeStyle = '#fff3dc'
          g.lineWidth = h * 0.007
          g.setLineDash([h * 0.018, h * 0.018])
          g.beginPath()
          g.arc(w * x, h * (y - 0.03), h * 0.075, 0, 7)
          g.stroke()
          g.setLineDash([])
        }
      }
      lampAt(g, lx, ly, h * 0.062, 1, true)
    }
    if (b < 4) dark(s, w * 0.5, h * 0.46, w * 0.95, 0.42)
  },
  hit(b) {
    if (b === 0) sfx('porta-madeira', { vol: 0.22, rate: 0.8 }), hush({ f: 260, q: 0.5, dur: 3, vol: 0.05, attack: 1 })
    if (b === 2) {
      note({ f: 130, to: 80, type: 'triangle', dur: 0.12, vol: 0.12, at: 2.3 })
      sfx('botao', { vol: 0.3, at: 5 })
      hush({ f: 300, q: 1, dur: 2.4, vol: 0.06, at: 5.6, attack: 0.3 })
    }
    if (b === 3) {
      for (let i = 0; i < 6; i++) sfx('passo-madeira', { vol: 0.14, at: 0.5 + i * 0.5 })
      sfx('trinco', { vol: 0.4, at: 6.4 })
    }
    if (b === 4) sfx('botao', { vol: 0.2 })
  },
  work: (p) => {
    note({ f: mix(196, 330, p), type: 'triangle', dur: 0.16, vol: 0.02, attack: 0.03 })
    if (p > 0.45 && p < 0.55) sfx('trinco', { vol: 0.3 })
  },
}
