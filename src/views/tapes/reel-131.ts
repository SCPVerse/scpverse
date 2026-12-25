// The tape of SCP-131: the camera that watched the pair for eighteen hours, played fast, with both of them looking into it.
// Your part is to hold their gaze. They have never lost at this.
import { hush, note } from '../../audio/sound'
import { oval, pod, still, type Pose } from '../pages/scp131-pods'
import { bulk, feet } from '../pages/scp131-art'
import { dark, ease, fill, glow, mix, rnd, span, TX, type Reel, type Shot } from './kit'

const at = (s: Shot, x: number, y: number, k: number, p: Pose, back = 0.26) => {
  const { g } = s
  // the floor gives them back, as it did all night
  g.save()
  g.translate(x, y)
  g.globalAlpha = back
  g.scale(k, -k)
  pod(g, p)
  g.restore()
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  oval(g, 'rgb(60 42 16 / 0.32)', 0, 0.4, 10.5, 2.3)
  pod(g, p)
  g.restore()
}
/** A bare room and its floor. `l` is how light it is: the nights go by. */
const room = (s: Shot, l: number, line = 0.62) => {
  const { g, w, h } = s
  const c = (r: number, q: number, b: number) => `rgb(${Math.round(r * l)} ${Math.round(q * l)} ${Math.round(b * l)})`
  fill(s, c(236, 222, 194))
  g.fillStyle = c(214, 196, 160)
  g.fillRect(0, h * (line - 0.2), w, h)
  g.fillStyle = c(176, 150, 108)
  g.fillRect(0, h * (line - 0.21), w, h * 0.012)
  g.fillStyle = c(202, 181, 140)
  g.fillRect(0, h * line, w, h)
  g.fillStyle = c(134, 112, 80)
  g.fillRect(0, h * (line - 0.02), w, h * 0.022)
  glow(g, w * 0.5, h * 0.9, w * 0.5, [255, 250, 230], 0.34 * l)
}
/** Two shoes and some trouser, going by or standing. */
const legs = (s: Shot, x: number, y: number, k: number, walk: number, stride: number, a = 1) => {
  const { g } = s
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.scale(k, k)
  g.lineCap = 'round'
  for (const [i, f] of feet(walk, stride).entries()) {
    g.strokeStyle = i ? '#44342f' : '#5b4640'
    g.lineWidth = 14
    g.beginPath()
    g.moveTo(i * 3 - 2, -92)
    g.lineTo(f[0] - 2, f[1] - 9)
    g.stroke()
    g.fillStyle = '#fbf4e6'
    g.beginPath()
    g.roundRect(f[0] - 9, f[1] - 9, 24, 8.4, [5, 7, 2, 2])
    g.fill()
    g.fillStyle = '#33261b'
    g.fillRect(f[0] - 9, f[1] - 1.8, 24, 1.8)
  }
  g.restore()
}
const clock = (s: Shot, hours: number) => {
  const { g, w, h } = s
  const m = Math.floor((hours % 1) * 60)
  g.font = `700 ${Math.round(h * 0.062)}px 'Sofia Sans', sans-serif`
  g.textAlign = 'left'
  const y = h * 0.2
  g.fillStyle = 'rgb(51 38 27 / 0.9)'
  g.fillRect(w * 0.035, y - h * 0.062, h * (s.L === 'en' ? 0.62 : 0.37), h * 0.088)
  g.fillStyle = '#fff3d2'
  g.fillText(s.L === 'en' ? `hour ${Math.floor(hours)}, minute ${String(m).padStart(2, '0')}` : `${Math.floor(hours)} h ${String(m).padStart(2, '0')} min`, w * 0.055, y)
}

export const reel131: Reel = {
  id: '131',
  cls: 'Safe',
  route: '#/scp/131',
  ink: '#d8702a',
  say: [
    [TX('The camera is on them.', 'A câmera está neles.'), TX('They are on the camera.', 'Eles estão na câmera.')],
    [TX('Two creatures, one eye and one wheel each. No brakes.', 'Duas criaturas, um olho e uma roda cada. Sem freio.'), TX('They follow whoever is kind to them.', 'Seguem quem é gentil com eles.')],
    [TX('Eighteen hours, played fast.', 'Dezoito horas, em ritmo acelerado.'), TX('Neither of them blinked.', 'Nenhum dos dois piscou.')],
    [TX('Someone kind went to open a door.', 'Uma pessoa gentil foi abrir uma porta.'), TX('They went in first, and kept looking until he was out.', 'Eles entraram antes e não tiraram o olho até ela sair.')],
  ],
  ask: TX('Look back at them', 'Olhe de volta'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const sway = calm ? 0 : Math.sin(t * 2.1)
    if (b === 0) {
      room(s, 1)
      // one rolls in too fast, the other bumps it along
      const a = ease(k * 2.4)
      const x = calm ? 0.4 : 0.4 + (1 - a) * 0.75 + Math.sin(Math.min(1, k * 2.2) * Math.PI * 3) * 0.03 * (1 - k)
      const q = calm ? 1 : ease((k - 0.16) * 2.6)
      at(s, w * x, h * 0.82, h * 0.0125, still(0, { yaw: mix(-1.05, 0, ease((k - 0.42) * 6)), lean: (1 - a) * -0.3 + sway * 0.03, wheel: -x * 30, eye: 1 + span(k, 0.6, 0.8) * 0.2, pupil: 0.55 }))
      at(s, w * mix(1.25, 0.63, q), h * 0.84, h * 0.0125, still(1, { yaw: mix(-1.05, 0, ease((k - 0.56) * 6)), lean: (1 - q) * -0.34 - sway * 0.03, wheel: q * -30, eye: 1 + span(k, 0.7, 0.9) * 0.2, pupil: 0.55 }))
    } else if (b === 2) {
      const hours = k * 18.4
      // the light outside goes round, slowly enough for anybody's eyes
      const l = 0.72 + 0.28 * Math.cos(k * Math.PI * 4)
      room(s, l)
      for (let i = 0; i < 4; i++) {
        const q = (k * 4.4 + i * 0.37) % 1.3
        if (i < k * 5 && !calm) legs(s, w * (i % 2 ? q * 1.3 - 0.2 : 1.2 - q * 1.3), h * 0.74, h * 0.0072, q * 900, 1, 0.24)
      }
      // they never move from there; only what they look at does
      const n = Math.floor(k * 14)
      const gx = calm ? 0 : (rnd(n) - 0.5) * 0.5 * (n % 3 ? 0 : 1)
      at(s, w * 0.4, h * 0.82, h * 0.0125, still(0, { gx, lean: (rnd(n + 9) - 0.5) * 0.1, eye: 1.05, pupil: mix(0.8, 0.34, l) }))
      at(s, w * 0.63, h * 0.84, h * 0.0125, still(1, { gx, lean: (rnd(n + 4) - 0.5) * 0.1, eye: 1.05, pupil: mix(0.8, 0.34, l) }))
      clock(s, hours)
    } else if (b === 3) {
      if (k < 0.46) {
        // at the door, all over a pair of shoes
        const q = k / 0.46
        room(s, 0.92, 0.7)
        g.fillStyle = '#40362d'
        g.fillRect(w * 0.6, 0, w * 0.3, h * 0.7)
        g.fillStyle = '#241d18'
        g.fillRect(w * 0.625, 0, w * 0.25, h * 0.7)
        const z = h * 0.0088
        const tt = calm ? 0 : t * 5
        const spin = (i: number) => [w * 0.4 + Math.cos(tt + i * Math.PI) * z * 24, h * 0.8 + Math.sin(tt + i * Math.PI) * z * 7]
        const [c0, c1] = [spin(0), spin(1)]
        const draw = (c: number[], who: 0 | 1) => at(s, c[0], c[1], z, still(who, { yaw: Math.sin(tt + who * Math.PI) * -1, eye: 1.18, pupil: 0.3, gy: 0.4, lean: calm ? 0 : Math.sin(t * 9 + who) * 0.06 }))
        if (c0[1] < h * 0.8) draw(c0, 0)
        if (c1[1] < h * 0.8) draw(c1, 1)
        legs(s, w * 0.4, h * 0.8, z, 0, 0)
        if (c0[1] >= h * 0.8) draw(c0, 0)
        if (c1[1] >= h * 0.8) draw(c1, 1)
        if (q > 0.9) (g.fillStyle = `rgb(20 16 12 / ${(q - 0.9) * 10})`), g.fillRect(0, 0, w, h)
      } else {
        // from behind them, in the dark; and then, slowly, backwards
        const q = (k - 0.46) / 0.54
        fill(s, '#2a231d')
        g.fillStyle = '#3a3129'
        g.fillRect(0, h * 0.66, w, h)
        g.save()
        g.translate(w * 0.79, h * 0.68)
        bulk(g, h * 0.56, '#0c0a08', 0.95)
        g.restore()
        glow(g, 0, h * 0.8, w * 0.42, [255, 236, 196], 0.34)
        const go = ease((q - 0.45) * 1.7)
        const x = mix(0.5, 0.16, go)
        for (const [i, d] of [[1, 0.13], [0, 0]] as const) at(s, w * (x + d), h * (0.82 - i * 0.03), h * 0.0088, still(i, { yaw: 1.05, gx: 0.1, eye: 1.1, pupil: 0.3, wheel: -go * 20 - i, lean: calm ? 0 : Math.sin(t * 3 + i) * 0.02 * (go > 0 && go < 1 ? 1 : 0.4) }), 0.4)
        if (q < 0.1) (g.fillStyle = `rgb(20 16 12 / ${1 - q * 10})`), g.fillRect(0, 0, w, h)
      }
    } else {
      // they were waiting for somebody to do this
      room(s, 1, mix(0.62, 0.5, p))
      const z = h * mix(0.0125, 0.0225, ease(p))
      const y = h * mix(0.82, 1.03, ease(p))
      const gx = (s.hx - 0.5) * 0.7
      const gy = (0.5 - s.hy) * 0.5
      const tilt = calm ? 0 : Math.sin(t * 1.3) * 0.08
      at(s, w * mix(0.4, 0.31, p), y, z, still(0, { gx: gx + 0.06, gy, eye: 1.05 + p * 0.26, pupil: 0.45 + p * 0.45, lean: tilt + p * 0.06 }))
      at(s, w * mix(0.63, 0.7, p), y + h * 0.02, z, still(1, { gx: gx - 0.06, gy, eye: 1.05 + p * 0.26, pupil: 0.45 + p * 0.45, lean: -tilt - p * 0.06 }))
    }
    dark(s, w * 0.5, h * 0.52, w * 0.95, 0.5)
  },
  hit: (b) => {
    const talk = (n: number, k: number, from = 0) => {
      for (let i = 0; i < n; i++) note({ f: (i % 2 ? 1180 : 900) * (1 + k) * (0.9 + rnd(i + b * 7) * 0.3), to: (i % 2 ? 1300 : 860) * (1 + k), type: 'triangle', dur: 0.09, vol: 0.018, at: from + i * mix(0.17, 0.09, k), attack: 0.012 })
    }
    if (b === 0) hush({ f: 900, to: 300, q: 1.4, dur: 0.7, vol: 0.05, attack: 0.1 }), talk(6, 0.1, 1.4)
    if (b === 2) for (let i = 0; i < 12; i++) hush({ f: 2600, q: 3, dur: 0.03, vol: 0.02, at: i * 0.32 })
    if (b === 3) talk(18, 0.9, 0.2)
    if (b === 4) talk(4, 0.05, 0.3)
  },
  work: (p) => {
    if (Math.random() < 0.06) note({ f: 900 * (1 + p * 0.4), to: 1200 * (1 + p * 0.4), type: 'triangle', dur: 0.09, vol: 0.014, attack: 0.012 })
  },
}
