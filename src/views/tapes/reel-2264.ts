// The tape of SCP-2264. A camera would not survive the door, so this one stood in the tower and filmed through it: the ball
// inside, and somebody coming back with a costume that does not. Your part is to turn the picture until the ceiling is a floor.
import { note, hush } from '../../audio/sound'
import { carve, middle, MID, PAL, R, step, at as spot, well, leaf } from '../pages/scp2264-city'
import { BONE, guest, INK, LORDS, me, RED, SUN, WAND, WEAR } from '../pages/scp2264-folk'
import { door, place, room, table } from '../pages/scp2264-tower'
import { ease, fill, mix, rnd, span, TX, type Reel, type Shot } from './kit'

const EXT = 150
let sheets: [HTMLCanvasElement, HTMLCanvasElement] | null = null
/** The whole ball, turned by `a`, `k` pixels to a unit, with 0, 0 in the middle of the picture unless it is moved. */
const ball = (s: Shot, a: number, k: number, y = 0, meet = 0) => {
  const { g, w, h, t, calm } = s
  const [mid, block] = (sheets ??= [middle(3), carve(3, EXT)])
  fill(s, BONE)
  g.save()
  g.translate(w / 2, h / 2)
  g.scale(k, k)
  g.translate(0, y)
  g.rotate(a)
  g.save()
  well(g)
  g.clip()
  g.fillStyle = SUN
  g.fillRect(-R, -R, R * 2, R * 2)
  g.fillStyle = INK
  for (let i = 0; i < 30; i++) {
    const [x, q, z] = [(rnd(i) - 0.5) * 160, (rnd(i + 40) - 0.5) * 160, 0.8 + rnd(i + 80) * 2]
    g.beginPath()
    for (let j = 0; j < 10; j++) g.lineTo(x + Math.cos(j * 0.628 + i) * (j % 2 ? z * 0.35 : z), q + Math.sin(j * 0.628 + i) * (j % 2 ? z * 0.35 : z))
    g.fill()
  }
  g.restore()
  g.drawImage(mid, -MID, -MID, MID * 2, MID * 2)
  for (let i = 0; i < 4; i++) {
    g.save()
    g.rotate((-i * Math.PI) / 2)
    const l = LORDS[i]
    if (l) (g.save(), g.translate(0, PAL), g.scale(0.6, 0.6), guest(g, l, { look: 0, hands: [[1.6, 9], [-1.6, 9]] }), g.restore())
    g.restore()
  }
  g.drawImage(block, -EXT, -EXT, EXT * 2, EXT * 2)
  const d = calm ? 0.8 : t * 1.7
  for (let i = 0; i < 4; i++) {
    g.save()
    g.rotate((-i * Math.PI) / 2)
    leaf(g, i, 0, false)
    g.restore()
    for (const j of i === 3 ? [0] : [0, 1]) {
      const e = i === 2 && meet ? mix(d % 6.283, 0, 0) * (1 - meet) : d + i + j * 2
      const c = step(i, j ? -44 : -14)
      for (const n of Math.sin(e) > 0 ? [1, 0] : [0, 1]) {
        const o = spot(c + Math.cos(e + n * Math.PI) * 6, -2)
        const yaw = -Math.cos(e + n * Math.PI) * (i === 2 ? 1 - meet : 1)
        g.save()
        g.translate(o.x, o.y)
        g.rotate(-o.a)
        guest(g, WEAR[i][j * 2 + n], { yaw: yaw * 0.9, step: e * 3, stride: i === 2 ? 0.6 * (1 - meet) : 0.6, sway: calm ? 0 : Math.sin(e * 2 + n) * 0.8, hands: [[(yaw > 0 ? 6.4 : 5) + yaw, yaw > 0 ? 2.4 : 6.5], [-(yaw < 0 ? 6.4 : 5) + yaw, yaw < 0 ? 2.4 : 6.5], [6, -3], [-6, -2]] })
        g.restore()
      }
    }
  }
  g.restore()
}
/** The camera's own place: the chamber, seen from the table. */
const tower = (s: Shot, done: number, fillK: number, open: number, inside?: () => void) => {
  const { g, w, h, t, calm } = s
  const z = w / 1000
  const p = place(1000, h / z)
  g.save()
  g.scale(z, z)
  room(g, p)
  door(g, p, done, fillK, open, calm ? 0 : t)
  inside?.()
  table(g, p, open)
  g.restore()
  return p
}

export const reel2264: Reel = {
  id: '2264',
  cls: 'Safe',
  route: '#/scp/2264',
  ink: '#f0bd1e',
  say: [
    [TX('An iron door, under a tower in London.', 'Uma porta de ferro, debaixo de uma torre em Londres.'), TX('No key will open it.', 'Nenhuma chave abre.')],
    [TX('It opens with four colours: black, white, yellow, red.', 'Abre com quatro cores: preto, branco, amarelo e vermelho.'), TX('The city behind it has no others.', 'A cidade do outro lado não tem nenhuma outra.')],
    [TX('A ball, with a floor on every wall.', 'Um baile, com um chão em cada parede.'), TX('Down is wherever your feet are.', 'Embaixo é onde estão os seus pés.')],
    [TX('Whoever leaves brings nothing back.', 'Quem sai não traz nada de lá.'), TX('The mask is gone before it hits the ground.', 'A máscara some antes de bater no chão.')],
  ],
  ask: TX('Turn it until the ceiling is the floor', 'Vire até o teto virar chão'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) {
      const v = Math.min(3.999, span(k, 0.1, 0.72) * 4)
      tower(s, k > 0.72 ? 4 : Math.floor(v), v % 1, k > 0.74 ? (k - 0.74) / 0.26 * 0.9 : 0)
    } else if (b === 2) {
      ball(s, calm ? 0 : mix(-0.5, 0.35, ease(k)), (h / 200) * mix(1, 1.18, k))
      // the sea comes in front, black and thick, and the words stand on it
      g.fillStyle = INK
      g.beginPath()
      g.moveTo(0, h)
      for (let i = 0; i <= 20; i++) g.lineTo((i / 20) * w, h * (0.685 + 0.012 * Math.sin(i * 0.8 + (calm ? 0 : t * 0.6))))
      g.lineTo(w, h)
      g.fill()
    } else if (b === 3) {
      // through the door and across the doorstep: the clothes go to pieces, the person does not
      const q = ease(span(k, 0, 0.5))
      const lost = span(k, 0.34, 0.82)
      const open = 1 - span(k, 0.62, 0.95)
      tower(s, 4, 0, open, () => {
        const pl = place(1000, (h / w) * 1000)
        const z = mix(3, 10.5, q)
        const y = mix(pl.foot - 80, pl.foot + 70, q)
        g.save()
        g.translate(pl.cx + (calm ? 0 : Math.sin(k * 22) * 5 * (1 - lost)), y)
        g.scale(z, z)
        if (lost < 0.5) guest(g, me(0), { yaw: 0, step: calm ? 0 : t * 5, stride: q < 1 ? 0.8 : 0 })
        else {
          // whoever it was, in ordinary clothes and with the back to the light
          g.fillStyle = '#1f3442'
          g.beginPath()
          g.moveTo(-3.6, 0)
          g.lineTo(-4.8, -17)
          g.quadraticCurveTo(-4, -20.4, 0, -20.6)
          g.quadraticCurveTo(4, -20.4, 4.8, -17)
          g.lineTo(3.6, 0)
          g.closePath()
          g.fill()
          g.beginPath()
          g.ellipse(0, -24, 3, 3.7, 0, 0, 7)
          g.fill()
        }
        g.restore()
        for (let i = 0; i < 60; i++) {
          const f = lost * 1.7 - rnd(i) * 0.7
          if (f <= 0 || f >= 1) continue
          const r = (1 - f) * (9 + rnd(i + 60) * 16)
          g.save()
          g.translate(pl.cx + (rnd(i + 20) - 0.5) * z * (13 + f * 20), y - z * 27 * rnd(i + 90) + f * f * z * 14)
          g.rotate(rnd(i + 7) * 6 + f * 2)
          g.fillStyle = [INK, BONE, SUN, RED][i % 4]
          g.beginPath()
          g.moveTo(0, -r)
          g.lineTo(r * 0.8, 0)
          g.lineTo(0, r)
          g.lineTo(-r * 0.8, 0)
          g.closePath()
          g.fill()
          g.restore()
        }
      })
    } else {
      // it follows the hand; upright, the two who were on the ceiling stop and look at you
      const e = ease(p)
      ball(s, p * Math.PI, (h / 200) * mix(1.12, 1.85, e), -mix(0, 48, e), span(p, 0.86, 1))
      if (p > 0.5) {
        g.save()
        g.translate(w * mix(1.2, 0.8, span(p, 0.6, 1)), h * 0.93)
        g.scale((h / 200) * 2.1, (h / 200) * 2.1)
        guest(g, WAND, { yaw: -0.6, look: -1, step: calm ? 0 : t * 4, stride: p < 1 ? 0.6 : 0, hands: [[7.4, 5], [-7.4, 5]] })
        g.restore()
      }
    }
  },
  hit: (b) => {
    const waltz = (n: number, at: number, v = 1) => { for (let i = 0; i < n; i++) (note({ f: [293.7, 311.1, 370, 392, 370, 311.1, 293.7, 233.1, 261.6][i % 9] * 2, type: 'sine', dur: 0.5, vol: 0.03 * v, at: at + i * 0.5 }), i % 3 || note({ f: 73.4, type: 'triangle', dur: 0.7, vol: 0.05 * v, at: at + i * 0.5 })) }
    if (b === 0) { for (let i = 0; i < 4; i++) note({ f: [73.4, 146.8, 220, 293.7][i], type: 'triangle', dur: 1, vol: 0.05, at: 0.5 + i * 0.75, attack: 0.2 }); hush({ f: 120, to: 60, q: 1, dur: 1.2, vol: 0.16, at: 3.4, attack: 0.2 }) }
    if (b === 1) waltz(6, 0.4, 0.5)
    if (b === 2) waltz(12, 0.1)
    if (b === 3) { for (let i = 0; i < 16; i++) note({ f: 1900 - i * 70, type: 'triangle', dur: 0.09, vol: 0.02, at: 2 + i * 0.09 }); hush({ f: 140, to: 50, q: 1, dur: 1, vol: 0.18, at: 4.4 }) }
  },
  work: (p) => note({ f: [293.7, 311.1, 370, 392, 440, 466.2, 587.3][Math.min(6, Math.floor(p * 7))] * 2, type: 'sine', dur: 0.3, vol: 0.03, attack: 0.03 }),
}
