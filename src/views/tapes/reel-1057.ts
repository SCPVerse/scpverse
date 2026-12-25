// The tape of SCP-1057: a camera left on an empty tank with the brightness all the way up. From the article: a space in the
// water that moves the weeds, food that goes away, dye that stays behind, and a shadow that is lighter than the floor.
import { hush, note } from '../../audio/sound'
import { WAYS } from '../pages/scp1057-body'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
const FLOOR = 0.8
/** The tank from the front. `day` 1 is the camera wide open, 0 only the violet tubes. */
const tank = (s: Shot, day: number) => {
  const { g, w, h } = s
  fill(s, day ? '#b9d99a' : '#1b1040')
  const q = g.createLinearGradient(0, 0, 0, h * FLOOR)
  for (const [k, c] of (day ? [[0, '#e9f6c8'], [0.5, '#a3cf8e'], [1, '#6fae78']] : [[0, '#2a1a62'], [1, '#170c38']]) as [number, string][]) q.addColorStop(k, c)
  g.fillStyle = q
  g.fillRect(0, 0, w, h * FLOOR)
  g.fillStyle = day ? '#b9c188' : '#2a1a5c'
  g.fillRect(0, h * FLOOR, w, h)
  g.fillStyle = day ? 'rgb(60 120 84 / 0.25)' : 'rgb(120 90 220 / 0.18)'
  for (let i = 0; i < 7; i++) g.fillRect(w * (0.05 + i * 0.16), 0, 2, h * FLOOR)
  if (!day) for (const x of [0.12, 0.42, 0.72]) {
    glow(g, w * (x + 0.08), h * 0.05, h * 0.3, [150, 90, 255], 0.4)
    g.fillStyle = '#cbb0ff'
    g.fillRect(w * x, h * 0.045, w * 0.17, h * 0.014)
  }
}
/** A row of weeds. `at` is where the water is being pushed, 0..1 across; they lie down there and get up behind it. */
const weeds = (s: Shot, at: number, day: number, base = FLOOR, tall = 0.42) => {
  const { g, w, h, t } = s
  for (let i = 0; i < 17; i++) {
    const x = (i + 0.5) / 17
    const d = x - at
    const push = 1.15 * Math.exp(-((d / 0.1) ** 2)) * (d > 0 ? 0.75 : 1)
    const lean = push + (s.calm ? 0 : Math.sin(t * 1.1 + i) * 0.04)
    const l = h * tall * (0.75 + rnd(i) * 0.35)
    g.fillStyle = day ? ['#2d7a45', '#4c9a48', '#246640'][i % 3] : ['#0d0628', '#130a36', '#0a0520'][i % 3]
    const X = (k: number) => w * x + Math.sin(lean * k) * l * k
    const Y = (k: number) => h * base - Math.cos(lean * k) * l * k
    g.beginPath()
    for (let k = 0; k <= 8; k++) g.lineTo(X(k / 8) - h * 0.006, Y(k / 8))
    for (let k = 8; k >= 0; k--) g.lineTo(X(k / 8) + h * 0.006, Y(k / 8))
    for (let k = 1; k <= 7; k++) for (const sd of [-1, 1]) {
      const an = -Math.PI / 2 + sd * 0.95 + lean * (k / 8)
      const [ax, ay] = [X(k / 8), Y(k / 8)]
      const [ex, ey] = [ax + Math.cos(an) * h * 0.075, ay + Math.sin(an) * h * 0.075]
      const [nx, ny] = [-Math.sin(an) * h * 0.016, Math.cos(an) * h * 0.016]
      g.moveTo(ax, ay)
      g.quadraticCurveTo((ax + ex) / 2 + nx, (ay + ey) / 2 + ny, ex, ey)
      g.quadraticCurveTo((ax + ex) / 2 - nx, (ay + ey) / 2 - ny, ax, ay)
    }
    g.fill()
  }
}
const bubbles = (s: Shot, at: number, day: number) => {
  const { g, w, h, t } = s
  g.strokeStyle = day ? 'rgb(255 255 244 / 0.9)' : 'rgb(170 140 255 / 0.5)'
  g.lineWidth = 1.6
  for (let i = 0; i < 11; i++) for (let j = 0; j < 6; j++) {
    const x = (i + 0.3) / 11
    const y = 1 - (((s.calm ? 0 : t * 0.13) + j / 6 + rnd(i)) % 1)
    // a long stretch with no bubbles above it
    if (Math.abs(x - at) < 0.17 && y < 0.62) continue
    g.beginPath()
    g.arc(w * x, h * FLOOR * y, h * (0.005 + rnd(i * 9 + j) * 0.005), 0, 7)
    g.stroke()
  }
}
/** Light where there should be shadow. Soft: a place on the floor, from above, with no edge. */
const patch = (g: G, x: number, y: number, u: number, a: number) => {
  for (const [dx, rx, ry, k] of [[0, 1, 0.2, 0.5], [-0.35, 0.62, 0.25, 0.55], [-0.2, 0.3, 0.42, 0.4], [0.62, 0.55, 0.1, 0.4], [1.06, 0.16, 0.2, 0.3]]) {
    g.save()
    g.translate(x + dx * u, y)
    g.scale(rx * u, ry * u * 0.55)
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    q.addColorStop(0, `rgb(255 255 236 / ${a * k * 1.5})`)
    q.addColorStop(0.55, `rgb(255 255 236 / ${a * k})`)
    q.addColorStop(1, 'rgb(255 255 236 / 0)')
    g.fillStyle = q
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
}
const fish = (g: G, x: number, y: number, l: number, turn: number, bites: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.beginPath()
  // what is missing is cut out of the picture itself
  const e = bites ? -l * 0.42 + bites * l * 0.29 - l * 0.09 : -l
  g.moveTo(e, -l)
  g.lineTo(l, -l)
  g.lineTo(l, l)
  g.lineTo(e, l)
  if (bites) g.arc(e, 0, l * 0.13, Math.PI / 2, -Math.PI / 2, true)
  g.closePath()
  g.clip()
  g.fillStyle = '#4f7f88'
  g.beginPath()
  g.ellipse(0, 0, l * 0.42, l * 0.14, 0, 0, 7)
  g.moveTo(l * 0.36, 0)
  g.lineTo(l * 0.56, -l * 0.16)
  g.lineTo(l * 0.51, 0)
  g.lineTo(l * 0.56, l * 0.16)
  g.fill()
  g.fillStyle = '#eef2e4'
  g.beginPath()
  g.ellipse(-l * 0.02, l * 0.035, l * 0.39, l * 0.095, 0, 0, 7)
  g.fill()
  oval(g, '#14231f', -l * 0.31, -l * 0.03, l * 0.018)
  g.restore()
}
/** The dye, and only the dye. */
const colour = (s: Shot, x: number, y: number, len: number, r: number) => {
  const { g } = s
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.lineCap = g.lineJoin = 'round'
  for (const [wide, a, c] of [[9, 0.12, '255 132 28'], [0, 0.9, '255 150 50']] as const) for (const way of WAYS) {
    const q = Math.min(1, (r - way.a) / (way.b - way.a))
    if (q <= 0) continue
    g.strokeStyle = `rgb(${c} / ${way.w > 8 ? a * 0.6 : a})`
    g.lineWidth = ((way.w + wide) * len) / 480
    g.beginPath()
    const n = 1 + q * (way.pts.length - 1)
    for (let i = 0; i < n; i++) {
      const [p, up, side] = way.pts[Math.min(i, way.pts.length - 1)]
      g.lineTo(x + p * len + side * len * 0.025, y - up * len * 0.2 + (s.calm ? 0 : Math.sin(s.t * 2.4 - p * 5) * len * 0.012 * p))
    }
    g.stroke()
  }
  g.restore()
}
const X0 = 0.5
const Y0 = 0.62
export const reel1057: Reel = {
  id: '1057',
  cls: 'Safe',
  route: '#/scp/1057',
  ink: '#8e3fd0',
  say: [
    [TX('This tank is empty. Keep an eye on the weeds.', 'Este tanque está vazio. Repare nas algas.'), TX('It gets five kilos of food, three times a day.', 'Ele recebe cinco quilos de comida, três vezes por dia.')],
    [TX('An empty space, five metres long, in the shape of a tiger shark.', 'Um espaço vazio de cinco metros, com a forma de um tubarão-tigre.'), TX('It weighs nothing. The water moves aside all the same.', 'Não pesa nada. A água abre caminho mesmo assim.')],
    [TX('Feeding, seven in the evening.', 'Refeição das sete da noite.'), TX('The fish goes in three bites. There is nobody biting.', 'O peixe some em três mordidas. Não há quem morda.')],
    [TX('Every four days there is dye in the food.', 'A cada quatro dias, a comida leva tinta.'), TX('It draws a stomach and veins, and stays there for a week or so.', 'Ela desenha um estômago e veias, e fica ali mais ou menos uma semana.')],
  ],
  ask: TX('Hold the light on the floor and wait for it', 'Segure a luz no fundo e espere passar'),
  way: 'hold',
  spot: [X0, Y0],
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0 || b === 1) {
      const at = mix(-0.25, 1.25, b ? 1 : ease(k * 1.05))
      tank(s, 1)
      patch(g, w * at, h * 0.89, h * 0.36, 0.75)
      weeds(s, at, 1)
      bubbles(s, at, 1)
    } else if (b === 2) {
      tank(s, 1)
      const n = k < 0.42 ? 0 : k < 0.6 ? 1 : k < 0.78 ? 2 : 3
      const at = n % 2 ? 0.86 : 0.16
      weeds(s, k < 0.3 ? -1 : at, 1, FLOOR, 0.3)
      bubbles(s, k < 0.3 ? -1 : at, 1)
      if (n < 3) fish(g, w * 0.5 + (s.calm ? 0 : Math.sin(t) * h * 0.01), h * mix(0.02, 0.44, ease(k * 2)), h * 0.62, -0.1 + n * 0.12, n)
      const since = [0.42, 0.6, 0.78].map((q) => k - q).find((q) => q >= 0 && q < 0.09)
      if (since !== undefined && !s.calm) for (let i = 0; i < 9; i++) {
        const a = rnd(i) * 6.3
        g.strokeStyle = `rgb(255 255 246 / ${1 - since * 11})`
        g.lineWidth = 2
        g.beginPath()
        g.arc(w * 0.46 + Math.cos(a) * h * since * 2.4, h * 0.44 + Math.sin(a) * h * since * 1.6, h * 0.008, 0, 7)
        g.stroke()
      }
    } else if (b === 3) {
      tank(s, 0)
      weeds(s, 0.5, 0, FLOOR, 0.46)
      colour(s, w * 0.5 - h * 0.53, h * 0.46, h * 1.06, span(k, 0.02, 0.86) * 1.02)
    } else {
      // the floor, close, and the light is in your hand
      fill(s, '#8fb070')
      for (let i = 0; i < 70; i++) {
        const [x, y] = [rnd(i) * w, rnd(i + 90) * h]
        poly(g, i % 2 ? 'rgb(66 96 52 / 0.35)' : 'rgb(224 232 176 / 0.4)', [x, y, x + h * 0.05, y - h * 0.008, x + h * 0.11, y, x + h * 0.05, y + h * 0.004])
      }
      for (let i = 0; i < 6; i++) {
        const x = w * (0.04 + i * 0.185)
        for (let j = 0; j < 5; j++) poly(g, '#3d6b41', [x + j * 9, h * 0.17, x + j * 9 + 7, h * 0.17, x + (j - 2) * 22 + 14, h * (0.02 + (j % 2) * 0.03)])
      }
      const go = s.p
      const x = mix(1.6, -0.6, go) * w
      g.save()
      g.beginPath()
      g.rect(0, 0, w, h)
      g.clip()
      const [lx, ly] = [s.hx * w, s.hy * h]
      const R = h * 0.42
      const q = g.createRadialGradient(lx, ly, 0, lx, ly, R)
      q.addColorStop(0, 'rgb(20 40 24 / 0)')
      q.addColorStop(0.72, 'rgb(20 40 24 / 0.06)')
      q.addColorStop(1, 'rgb(20 40 24 / 0.62)')
      glow(g, lx, ly, R, [255, 250, 200], 0.55)
      // only where the light falls is there anything to see
      g.save()
      g.beginPath()
      g.arc(lx, ly, R * 0.86, 0, 7)
      g.clip()
      patch(g, x, h * (0.6 + Math.sin(go * 3) * 0.04), h * 0.5, s.hold || go > 0.02 ? 1 : 0)
      g.restore()
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
      g.restore()
    }
    if (b !== 4) dark(s, w * 0.5, h * 0.48, w * 0.95, b === 3 ? 0.3 : 0.34)
  },
  hit: (b) => {
    // the pump, with a hole in the sound where he goes by
    if (b === 0) hush({ f: 3300, q: 0.5, dur: 1.5, vol: 0.05, attack: 0.3 }), hush({ f: 3300, q: 0.5, dur: 1.4, vol: 0.05, at: 3.1, attack: 0.5 })
    if (b === 2) hush({ f: 900, to: 300, q: 0.8, dur: 0.4, vol: 0.1 }), [2.6, 3.7, 4.8].forEach((at) => note({ f: 92, to: 44, dur: 0.16, vol: 0.18, at }))
    if (b === 3) [196, 247, 294].forEach((f, i) => note({ f, dur: 2.4, vol: 0.03, at: 0.6 + i * 1.1, attack: 0.8 }))
  },
  work: (p) => hush({ f: 3300, q: 0.5, dur: 0.12, vol: 0.05 * Math.abs(p - 0.5) * 2 }),
}
