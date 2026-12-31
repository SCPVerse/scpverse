// The tape of SCP-682: a tank of acid, what grows back inside it, and the valve that keeps the level up.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const ACID = [150, 176, 38]
/** The tank from the front. `level`: 0 empty, 1 full. */
const tank = (s: Shot, level: number, inside: () => void) => {
  const { g, w, h } = s
  fill(s, '#15190f')
  g.fillStyle = '#2b3222'
  g.fillRect(w * 0.1, h * 0.06, w * 0.8, h * 0.76)
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 ? '#262c1e' : '#2f3726'
    g.fillRect(w * (0.12 + i * 0.152), h * 0.08, w * 0.15, h * 0.72)
    for (let j = 0; j < 6; j++) oval(g, '#1a1f13', w * (0.13 + i * 0.152), h * (0.12 + j * 0.128), h * 0.005)
  }
  g.save()
  g.beginPath()
  g.rect(w * 0.12, h * 0.08, w * 0.76, h * 0.72)
  g.clip()
  inside()
  const y = h * mix(0.8, 0.12, level)
  const t = s.calm ? 0 : s.t
  const q = g.createLinearGradient(0, y, 0, h * 0.8)
  q.addColorStop(0, rgb(ACID, 1, 0.38))
  q.addColorStop(1, rgb(ACID, 0.5, 0.62))
  g.fillStyle = q
  g.beginPath()
  g.moveTo(w * 0.12, h * 0.8)
  for (let i = 0; i <= 30; i++) g.lineTo(w * (0.12 + (i / 30) * 0.76), y + Math.sin(i * 0.8 + t * 1.6) * h * 0.005)
  g.lineTo(w * 0.88, h * 0.8)
  g.fill()
  for (let i = 0; i < 26; i++) {
    const f = (rnd(i) + t * (0.08 + rnd(i + 3) * 0.12)) % 1
    const by = mix(h * 0.8, y, f)
    if (level > 0.05) {
      g.strokeStyle = rgb([226, 240, 140], 1, 0.35)
      g.lineWidth = 1.6
      g.beginPath()
      g.arc(w * (0.16 + rnd(i + 11) * 0.68), by, h * (0.004 + rnd(i + 7) * 0.009), 0, 7)
      g.stroke()
    }
  }
  g.restore()
}
/** Low, long, heavy, looking left. `flesh`: 0 bones, 1 whole hide. `jaw`: how far it opens. */
const beast = (s: Shot, x: number, y: number, u: number, flesh: number, jaw: number, eye = 1) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.lineCap = g.lineJoin = 'round'
  const bone = '#c9c7a0'
  const hide = '#141b0c'
  // the bones: always there, seen wherever the hide is missing
  g.strokeStyle = bone
  g.lineWidth = 0.045
  g.beginPath()
  g.moveTo(-0.5, -0.36)
  g.bezierCurveTo(-0.2, -0.56, 0.3, -0.52, 0.6, -0.28)
  g.bezierCurveTo(0.8, -0.14, 1, -0.06, 1.2, -0.08)
  g.stroke()
  g.lineWidth = 0.026
  for (let i = 0; i < 9; i++) {
    const rx = -0.32 + i * 0.1
    g.beginPath()
    g.moveTo(rx, -0.47 + Math.abs(i - 4) * 0.012)
    g.quadraticCurveTo(rx + 0.09, -0.3, rx + 0.01, -0.14 - Math.abs(i - 4) * 0.012)
    g.stroke()
  }
  g.lineWidth = 0.05
  for (const [a, d] of [[-0.3, -1], [0.46, 1]]) {
    g.beginPath()
    g.moveTo(a, -0.34)
    g.lineTo(a + 0.08 * d, -0.16)
    g.lineTo(a - 0.03 * d, 0)
    g.lineTo(a - 0.14, 0)
    g.stroke()
  }
  if (flesh > 0) {
    // it comes back from the tail towards the head
    g.save()
    g.beginPath()
    const e = mix(1.35, -0.62, flesh)
    g.moveTo(1.5, -1)
    for (let i = 0; i <= 14; i++) g.lineTo(e + (rnd(i) - 0.5) * 0.16 * (flesh < 1 ? 1 : 0), -1 + i * 0.09)
    g.lineTo(1.5, 0.3)
    g.clip()
    g.fillStyle = hide
    g.beginPath()
    g.moveTo(-0.62, -0.3)
    g.bezierCurveTo(-0.4, -0.66, 0.34, -0.66, 0.62, -0.38)
    g.bezierCurveTo(0.84, -0.2, 1, -0.1, 1.28, -0.09)
    g.bezierCurveTo(1, 0.02, 0.8, -0.04, 0.62, -0.1)
    g.lineTo(0.58, 0.02)
    g.lineTo(0.3, 0.02)
    g.lineTo(0.36, -0.08)
    g.lineTo(-0.18, -0.08)
    g.lineTo(-0.22, 0.02)
    g.lineTo(-0.52, 0.02)
    g.bezierCurveTo(-0.44, -0.04, -0.46, -0.12, -0.62, -0.18)
    g.fill()
    for (let i = 0; i < 9; i++) {
      const px = -0.42 + i * 0.15
      const py = -0.54 - Math.sin((i / 8) * Math.PI) * 0.06 + Math.max(0, i - 5) * 0.09
      poly(g, '#0b1006', [px - 0.05, py + 0.06, px + 0.03, py - 0.08, px + 0.08, py + 0.06])
    }
    g.restore()
  }
  // the head keeps its eye and its teeth
  g.save()
  g.translate(-0.5, -0.32)
  g.rotate(-0.06)
  const c = flesh > 0.94 ? hide : bone
  poly(g, c, [0.08, -0.13, -0.14, -0.15, -0.52, -0.05, -0.56, 0.01, -0.1, 0.05, 0.1, 0.06])
  g.save()
  g.rotate(-jaw * 0.42)
  poly(g, c, [0.06, 0.05, -0.1, 0.06, -0.5, 0.05, -0.46, 0.1, -0.08, 0.14, 0.08, 0.1])
  for (let i = 0; i < 7; i++) poly(g, '#efeccb', [-0.46 + i * 0.055, 0.055, -0.44 + i * 0.055, 0.015, -0.42 + i * 0.055, 0.055])
  g.restore()
  for (let i = 0; i < 8; i++) poly(g, '#efeccb', [-0.5 + i * 0.055, 0.005, -0.48 + i * 0.055, 0.055, -0.46 + i * 0.055, 0.01])
  oval(g, '#0d1108', -0.12, -0.075, 0.045, 0.036)
  oval(g, `rgb(255 176 40 / ${eye})`, -0.125, -0.073, 0.026, 0.02)
  oval(g, '#0d1108', -0.125, -0.073, 0.006, 0.018)
  // the gills in its nostrils
  g.strokeStyle = '#7a2f1e'
  g.lineWidth = 0.009
  for (let i = 0; i < 3; i++) {
    g.beginPath()
    g.moveTo(-0.5 + i * 0.02, -0.035)
    g.lineTo(-0.49 + i * 0.02, -0.012)
    g.stroke()
  }
  g.restore()
  g.restore()
}
const VALVE: [number, number] = [0.5, 0.46]
const valve = (s: Shot, a: number) => {
  const { g, w, h } = s
  g.save()
  g.translate(w * VALVE[0], h * VALVE[1])
  g.fillStyle = '#4c5340'
  g.fillRect(-h * 0.045, -h * 0.02, h * 0.09, h * 0.75)
  g.rotate(a)
  g.strokeStyle = 'rgb(0 0 0 / 0.4)'
  g.lineWidth = h * 0.045
  g.beginPath()
  g.arc(h * 0.008, h * 0.012, h * 0.2, 0, 7)
  g.stroke()
  g.strokeStyle = '#b5382a'
  g.lineWidth = h * 0.036
  g.beginPath()
  g.arc(0, 0, h * 0.2, 0, 7)
  for (let i = 0; i < 5; i++) {
    g.moveTo(0, 0)
    g.lineTo(Math.cos(i * 1.2566) * h * 0.2, Math.sin(i * 1.2566) * h * 0.2)
  }
  g.stroke()
  oval(g, '#7d251b', 0, 0, h * 0.045)
  oval(g, '#f0d9a8', 0, -h * 0.2, h * 0.014)
  g.restore()
}

export const tape: Reel = {
  id: '682',
  cls: 'Keter',
  route: '/scp/682',
  ink: '#6f7f1c',
  say: [
    [TX('This tank is full of acid.', 'Este tanque está cheio de ácido.'), TX('What lives in it is looking at you.', 'O que vive nele está olhando para você.')],
    [TX('Something like a reptile. It hates everything alive.', 'Uma espécie de réptil. Ele odeia tudo o que vive.'), TX('The order is to destroy it. Nobody has managed to.', 'A ordem é destruir. Ninguém conseguiu.')],
    [TX('With 87% of its body gone, it moved and it spoke.', 'Com 87% do corpo destruído, ele andou e falou.'), TX('It takes what it needs from the acid, and grows back.', 'Ele tira do próprio ácido o que precisa, e cresce de novo.')],
    [TX('Seventeen attempts to get out. Six worked.', 'Dezessete tentativas de fuga. Seis deram certo.'), TX('The level is going down.', 'O nível está baixando.')],
  ],
  ask: TX('Turn the valve to fill the tank', 'Gire a válvula para encher o tanque'),
  way: 'turn',
  draw(s) {
    const { w, h, b, k } = s
    const { g } = s
    if (b === 0) {
      tank(s, 0.9, () => beast(s, w * 0.62, h * 0.74, h * 0.52, 1, 0, 1))
      dark(s, w * 0.46, h * 0.52, h * mix(0.5, 0.8, k), 0.96)
      // the eye finds you before the light does
      const a = span(k, 0.42, 0.6)
      glow(g, w * 0.62 - h * 0.327, h * 0.535, h * 0.09, [255, 176, 40], 0.75 * a)
      return
    }
    if (b === 2) {
      const f = mix(0.13, 1, span(k, 0.48, 0.96))
      const step = s.calm ? 0 : Math.sin(s.t * 1.5) * h * 0.006
      tank(s, 0.36, () => beast(s, w * 0.65 - k * w * 0.02, h * 0.78 + step, h * 0.56, f, k < 0.5 && !s.calm ? 0.35 + 0.35 * Math.sin(s.t * 6) : 0.12, 1))
      return dark(s, w * 0.5, h * 0.5, w * 0.72, 0.7)
    }
    if (b === 3) {
      tank(s, mix(0.8, 0.14, ease(k)), () => beast(s, w * 0.68, h * 0.79, h * mix(0.54, 0.63, ease(k)), 1, span(k, 0.7, 1) * 0.7, 1))
      return dark(s, w * 0.46, h * 0.5, w * 0.72, 0.72)
    }
    const l = mix(0.14, 1, ease(s.p))
    tank(s, l, () => beast(s, w * 0.68, h * 0.79, h * 0.63, mix(1, 0.2, span(s.p, 0.2, 0.95)), 0.7 * (1 - s.p), 1 - span(s.p, 0.75, 1)))
    dark(s, w * 0.5, h * 0.46, w * 0.75, 0.6)
    valve(s, s.p * Math.PI * 2)
  },
  hit: (b) => {
    if (b === 1) return
    note({ f: 38, to: 30, dur: 2.6, vol: 0.2, attack: 0.3 })
    for (let i = 0; i < 9; i++) note({ f: 170 + rnd(i) * 180, to: 420, dur: 0.07, vol: 0.03, at: 0.2 + i * 0.27 + rnd(i + 4) * 0.2 })
    if (b === 2) hush({ f: 130, to: 80, q: 2.4, dur: 1.6, vol: 0.2, attack: 0.4, at: 0.8 })
  },
  work: (p) => {
    note({ f: 210 + p * 60, to: 170, dur: 0.16, vol: 0.06, type: 'triangle' })
    hush({ f: 500 + p * 500, q: 0.8, dur: 0.3, vol: 0.12 })
  },
}
