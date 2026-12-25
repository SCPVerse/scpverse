// The tape of SCP-2952: the garage in Portland where his head comes out of the wall, the plate that is clean in the
// morning, the director in his box, and a globe. Your part is to turn it until the dog ends. From the article: how long
// he is, his two ends, the five metres, the plate, the footprints, the mole and the apology. The garage is ours.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { body, dog, front, X, Y, type Dog, type Eye, type Pt } from '../prova/pv2952-dog'
import { director, dish, lay, prints, still, tape, world, type Lay } from '../prova/pv2952-room'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

let wall: { c: HTMLCanvasElement; l: Lay } | null = null
const garage = (s: Shot) => {
  if (!wall) {
    const l = lay(s.w, s.h)
    wall = { c: still(l, 1), l }
  }
  s.g.drawImage(wall.c, 0, 0, s.w, s.h)
  return wall.l
}
/** The part of him that fits in a garage. */
const grady = (s: Shot, e: Eye, d: Dog, hole: Pt) => {
  s.g.save()
  body(s.g, e, d, hole, s.calm ? 0 : s.t)
  s.g.restore()
  s.g.save()
  front(s.g, e, d, s.calm ? 0 : s.t)
  s.g.restore()
}

/** What stands at (x, z) on the floor, drawn larger from there: the words need the bottom of the picture. */
const near = (g: G, e: Eye, x: number, z: number, k: number) => {
  g.save()
  g.translate(X(e, x, z), Y(e, 0, z))
  g.scale(k, k)
  g.translate(-X(e, x, z), -Y(e, 0, z))
}

// ---- the globe. Places are [0..100 across, 0..100 down] of a flat map, as on the wall of the garage.
const LAND: Pt[][] = [
  [[5, 20], [14, 14], [27, 12], [36, 16], [33, 26], [29, 31], [27, 40], [22, 42], [26, 50], [29, 54], [22, 50], [15, 40], [12, 32], [5, 28]],
  [[28, 54], [35, 54], [40, 62], [37, 72], [33, 86], [30, 80], [28, 66]],
  [[45, 25], [52, 18], [66, 13], [84, 14], [95, 20], [90, 28], [84, 30], [82, 40], [76, 46], [77, 54], [73, 52], [70, 46], [67, 54], [63, 46], [58, 42], [52, 38], [46, 38], [44, 32]],
  [[45, 42], [55, 42], [62, 52], [58, 62], [54, 76], [49, 70], [48, 58], [42, 52]],
  [[80, 64], [89, 62], [94, 72], [88, 79], [80, 75]], [[87, 32], [90, 30], [89, 38], [86, 40]], [[37, 9], [43, 7], [42, 15], [38, 16]],
]
const HIM: Pt[] = [[14, 33], [17, 41], [22, 47], [27, 52], [31, 62], [35, 72], [38, 62], [40, 50], [46, 40], [51, 31], [56, 34], [62, 36], [66, 43], [70, 47], [75, 42], [80, 38], [84, 35], [88, 36]]
const him = (k: number): Pt => {
  const q = Math.max(0, Math.min(1, k)) * (HIM.length - 1)
  const i = Math.min(HIM.length - 2, Math.floor(q))
  return [mix(HIM[i][0], HIM[i + 1][0], q - i), mix(HIM[i][1], HIM[i + 1][1], q - i)]
}
/** Where a place is on a globe of radius 1 that shows `at` in the middle. The third number is how much it faces us. */
const spot = (p: Pt, at: number): [number, number, number] => {
  const a = ((p[0] - at) / 100) * Math.PI * 2
  const b = ((50 - p[1]) / 100) * Math.PI
  const [x, y, z] = [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]
  const v = 0.3
  return [x, -(y * Math.cos(v) - z * Math.sin(v)), y * Math.sin(v) + z * Math.cos(v)]
}
const globe = (s: Shot, x: number, y: number, r: number, at: number, wag: number) => {
  const { g } = s
  // foot and arc
  g.fillStyle = 'rgb(42 35 66 / 0.3)'
  g.beginPath()
  g.ellipse(x, y + r * 1.3, r * 0.62, r * 0.08, 0, 0, 7)
  g.fill()
  poly(g, '#7a3d2c', [x - r * 0.07, y + r, x + r * 0.07, y + r, x + r * 0.1, y + r * 1.24, x - r * 0.1, y + r * 1.24])
  oval(g, '#b2664a', x, y + r * 1.26, r * 0.48, r * 0.07)
  g.strokeStyle = '#f2c14b'
  g.lineWidth = r * 0.055
  g.lineCap = 'round'
  g.beginPath()
  g.arc(x, y, r * 1.1, -Math.PI * 0.42, Math.PI * 0.55)
  g.stroke()
  const sea = g.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r)
  sea.addColorStop(0, '#bfe6ee')
  sea.addColorStop(0.65, '#68aebf')
  sea.addColorStop(1, '#3a7390')
  oval(g, sea as unknown as string, x, y, r)
  g.save()
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.clip()
  g.lineWidth = Math.max(1, r * 0.005)
  g.strokeStyle = 'rgb(255 255 255 / 0.28)'
  const run = (n: number, f: (i: number) => Pt) => {
    let on = false
    g.beginPath()
    for (let i = 0; i <= n; i++) {
      const q = spot(f(i), at)
      if (q[2] < 0) on = false
      else (on ? g.lineTo(x + q[0] * r, y + q[1] * r) : g.moveTo(x + q[0] * r, y + q[1] * r)), (on = true)
    }
    g.stroke()
  }
  for (let m = 0; m < 12; m++) run(24, (i) => [m * 8.333, 2 + i * 4])
  for (let m = 1; m < 6; m++) run(60, (i) => [i * 1.667, m * 16.667])
  for (const l of LAND) {
    g.beginPath()
    let seen = false
    for (let i = 0; i < l.length; i++) for (let j = 0; j < 5; j++) {
      const n = l[(i + 1) % l.length]
      const q = spot([mix(l[i][0], n[0], j / 5), mix(l[i][1], n[1], j / 5)], at)
      if (q[2] > 0) seen = true
      // behind the edge it slides along the edge
      const m = q[2] < 0 ? 1.02 / (Math.hypot(q[0], q[1]) || 1) : 1
      g.lineTo(x + q[0] * m * r, y + q[1] * m * r)
    }
    if (!seen) continue
    g.closePath()
    g.fillStyle = '#f0dfae'
    g.fill()
    g.strokeStyle = '#b98f52'
    g.lineWidth = r * 0.01
    g.stroke()
  }
  // him, all of him
  g.lineJoin = 'round'
  for (const [c, wd, dy] of [['rgb(42 35 66 / 0.3)', 0.125, 0.025], ['#a9531f', 0.12, 0], ['#e88d3a', 0.1, 0], ['#f6ab58', 0.045, -0.018]] as const) {
    g.strokeStyle = c
    g.lineWidth = wd * r
    g.save()
    g.translate(0, dy * r)
    run(220, (i) => him(i / 220))
    g.restore()
  }
  g.strokeStyle = 'rgb(169 83 31 / 0.6)'
  g.lineWidth = r * 0.009
  for (let i = 1; i < 150; i++) {
    const q = spot(him(i / 150), at)
    if (q[2] < 0.12) continue
    const d = (rnd(i) - 0.5) * r * 0.06
    g.beginPath()
    g.moveTo(x + q[0] * r + d, y + q[1] * r + d * 0.6 - r * 0.02)
    g.lineTo(x + q[0] * r + d + r * 0.016, y + q[1] * r + d * 0.6 + r * 0.016)
    g.stroke()
  }
  const shade = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.4, x, y, r * 1.02)
  shade.addColorStop(0, 'rgb(20 24 60 / 0)')
  shade.addColorStop(1, 'rgb(20 24 60 / 0.42)')
  g.fillStyle = shade
  g.fillRect(x - r, y - r, r * 2, r * 2)
  g.restore()
  // his two ends stand a little off the globe
  const a = spot(HIM[0], at)
  if (a[2] > 0.05) head(g, x + a[0] * r, y + a[1] * r, r * 0.0021 * Math.min(1, a[2] * 2.4), s)
  const z = spot(HIM[HIM.length - 1], at)
  if (z[2] > 0.05) rear(g, x + z[0] * r, y + z[1] * r, r * 0.0021 * Math.min(1, z[2] * 2.4), wag)
}
const tri = (g: G, c: string, d: string) => {
  g.fillStyle = c
  g.fill(new Path2D(d))
}
/** 100 is half a head. */
const head = (g: G, x: number, y: number, u: number, s: Shot) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.rotate(s.calm ? 0 : Math.sin(s.t * 1.7) * 0.05)
  for (const q of [-1, 1]) {
    tri(g, '#d0732b', `M${q * 22} -78Q${q * 60} -176 ${q * 104} -190Q${q * 124} -110 ${q * 94} -26z`)
    tri(g, '#eeb394', `M${q * 44} -78Q${q * 70} -146 ${q * 98} -164Q${q * 108} -104 ${q * 86} -42z`)
  }
  oval(g, '#e88d3a', 0, 0, 104, 92)
  tri(g, '#fff3df', 'M-15 -88Q0 -98 15 -88L24 -20Q74 -4 74 40Q50 96 0 98Q-50 96 -74 40Q-74 -4 -24 -20z')
  for (const q of [-1, 1]) {
    oval(g, '#2b1a22', q * 46, -14, 13, 15)
    oval(g, '#fff', q * 46 - 4, -20, 4.5)
  }
  oval(g, '#2b1a22', 0, 26, 21, 15)
  g.strokeStyle = '#2b1a22'
  g.lineWidth = 6
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(-30, 54)
  g.quadraticCurveTo(-14, 68, 0, 54)
  g.quadraticCurveTo(14, 68, 30, 54)
  g.stroke()
  g.restore()
}
const rear = (g: G, x: number, y: number, u: number, wag: number) => {
  g.save()
  g.translate(x + wag * 15 * u, y)
  g.scale(u, u)
  for (const q of [-1, 1]) {
    g.fillStyle = '#d0732b'
    g.beginPath()
    g.roundRect(q * 52 - 24, 26, 48, 74, 18)
    g.fill()
    g.fillStyle = '#fff3df'
    g.beginPath()
    g.roundRect(q * 54 - 23, 76, 46, 42, 17)
    g.fill()
  }
  oval(g, '#e88d3a', 0, 0, 104, 86)
  for (const q of [-1, 1]) oval(g, '#fff3df', q * 38, 34, 46, 50, q * 0.24)
  g.strokeStyle = '#d9b795'
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(0, -4)
  g.quadraticCurveTo(4, 34, 0, 74)
  g.stroke()
  g.translate(0, -34)
  g.rotate(wag * 0.7)
  tri(g, '#f6ab58', 'M-25 18Q-19 -46 0 -54Q19 -46 25 18z')
  g.restore()
}

export const reel2952: Reel = {
  id: '2952',
  cls: 'Safe',
  route: '#/scp/2952',
  ink: '#7ed0b0',
  say: [
    [TX('A guard called this dog to the door.', 'Um guarda chamou este cachorro até a porta.'), TX('The dog comes five metres and stops.', 'O cachorro vem cinco metros e para.')],
    [TX('A corgi more than 30,000 km long.', 'Um corgi de mais de 30 mil quilômetros.'), TX('The other end feels it when you pat his head.', 'Carinho na cabeça, e a outra ponta sente.')],
    [TX('At night the guard leaves out honey and nuts.', 'De noite o guarda deixa mel e nozes.'), TX('Morning: a clean plate, and footprints like grains of rice.', 'De manhã, prato limpo e pegadas de um grão de arroz.')],
    [TX('A complaint came in about the director.', 'Chegou uma queixa contra o diretor.'), TX('The director was a mole until the Foundation said sorry.', 'O diretor foi toupeira até a Fundação pedir desculpas.')],
  ],
  ask: TX('Turn the globe until the dog ends', 'Gire o globo até o cachorro acabar'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const breath = calm ? 0 : Math.sin(t * 1.9)
    if (b === 0) {
      const l = garage(s)
      const run = span(k, 0.08, 0.5)
      const back = span(k, 0.74, 0.96)
      const d = dog(mix(l.hole[0] * 0.7, 0, run), mix(7.4, 3.34, run) + back * 0.5)
      const go = calm ? 0 : Math.sin(Math.PI * run)
      d.hop = go * Math.abs(Math.sin(t * 9)) * 0.05
      d.step = calm ? 0 : t * 1.5
      d.pace = go
      d.reach = span(k, 0.5, 0.6) * (1 - back)
      d.earL = d.earR = mix(1, 0.1, back)
      d.tilt = back * 0.16
      d.brow = back
      d.mouth = d.tongue = 0.7 * (1 - span(k, 0.6, 0.72))
      d.gy = 0.2
      d.breath = breath
      tape(g, l.e, world(), '5 m')
      grady(s, l.e, d, l.hole)
    } else if (b === 2) {
      // the same floor, close to his side. A night goes by between one picture and the next
      const l = garage(s)
      const e: Eye = { ...l.e, f: l.e.f * 1.12 }
      const night = span(k, 0.24, 0.42) * (1 - span(k, 0.56, 0.74))
      const v = world()
      v.plate = { x: 0.24, z: 3.9, food: 1 - span(k, 0.44, 0.5), on: true, lift: 0 }
      const d = dog(-0.72, 4.3)
      d.lie = 1
      d.lid = mix(0.5, 1, Math.max(night, span(k, 0.14, 0.26)) * (1 - span(k, 0.8, 0.86)))
      d.earL = d.earR = 0.3 + span(k, 0.8, 0.88) * 0.7
      d.gx = 0.6
      d.breath = breath
      grady(s, e, d, l.hole)
      prints(g, e, [0.16, 3.9], [-0.5, 4.36], span(k, 0.5, 0.56))
      near(g, e, 0.24, 3.9, 1.85)
      dish(g, e, v)
      g.restore()
      g.fillStyle = `rgb(24 26 74 / ${night * 0.72})`
      g.fillRect(0, 0, w, h)
      if (night > 0) glow(g, w * 0.16, h * 0.2, h * 0.5, [190, 214, 255], night * 0.3)
    } else if (b === 3) {
      const l = garage(s)
      const v = world()
      const out = span(k, 0.62, 0.72)
      v.boss = span(k, 0.14, 0.3) * (1 - span(k, 0.5, 0.6))
      v.suit = out > 0.5
      const d = dog(-0.86, 3.5)
      d.lie = 1
      d.earL = 1
      d.earR = mix(1, 0.3, out)
      d.yaw = 0.5
      d.gx = 1
      d.gy = -0.1
      d.tilt = 0.14 * v.boss
      d.breath = breath
      grady(s, l.e, d, l.hole)
      near(g, l.e, 0.42, 3.7, 1.75)
      director(g, { ...l, boss: [0.42, 3.7] }, v, calm ? 0 : t)
      g.restore()
      // between the mole and the suit there is one breath of dark
      const cut = span(k, 0.56, 0.62) * (1 - span(k, 0.68, 0.76))
      g.fillStyle = `rgb(24 22 50 / ${cut})`
      g.fillRect(0, 0, w, h)
    } else {
      fill(s, '#a9cfc3')
      for (let i = 0; i < 17; i++) (g.fillStyle = `rgb(${i % 2 ? '255 255 255' : '40 90 96'} / ${0.05 + rnd(i) * 0.05})`), g.fillRect((i * w) / 16, 0, w / 16, h)
      g.fillStyle = '#a7a3c6'
      g.fillRect(0, h * 0.72, w, h * 0.28)
      g.fillStyle = '#f4efe2'
      g.fillRect(0, h * 0.705, w, h * 0.02)
      const end = ease((p - 0.8) * 5)
      globe(s, w * 0.5, h * 0.36, h * 0.3, mix(14, 88, p), calm ? 0 : Math.sin(t * 13) * end)
    }
    if (b < 4) dark(s, w * 0.5, h * 0.55, w * 0.9, 0.42)
  },
  hit(b) {
    if (b === 0) for (let i = 0; i < 9; i++) hush({ f: 1500 + rnd(i) * 700, q: 2, dur: 0.03, vol: 0.05, at: 0.5 + i * 0.19 })
    if (b === 2) for (let i = 0; i < 12; i++) hush({ f: 4200 + rnd(i) * 1400, q: 5, dur: 0.02, vol: 0.022, at: 4 + i * 0.1 })
    if (b === 3) sfx('papel', { vol: 0.2, at: 0.4 }), hush({ f: 420, q: 0.8, dur: 0.4, vol: 0.09, at: 1.4 })
    if (b === 4) note({ f: 392, to: 523, type: 'triangle', dur: 0.16, vol: 0.03 })
  },
  work: (p) => {
    hush({ f: 700, q: 3, dur: 0.05, vol: 0.05 })
    if (p > 0.8) for (let i = 0; i < 3; i++) hush({ f: 300, q: 1.4, dur: 0.06, vol: 0.09, at: i * 0.14 })
  },
}
