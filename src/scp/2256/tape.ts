// The tape of SCP-2256: a camera that was left running on a beach in 1991. There is nothing on it, and the narrator
// keeps losing nouns. The page teaches the visitor not to look; the tape gives them the one trace a film can keep: salt
// is rubbed off the glass, and rings open on the water, one after another, with nobody above them.
import { hush, note } from '../../audio/sound'
import { ease, fill, glow, mix, oval, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const HOR = 0.62
/** An old film of a morning: the sky, the sea and a line. `m` is how much of the picture is left. */
const view = (s: Shot, m = 1) => {
  const { g, w, h } = s
  const q = g.createLinearGradient(0, 0, 0, h)
  const c = (a: number[], k: number) => rgb([mix(222, a[0], k), mix(224, a[1], k), mix(219, a[2], k)])
  q.addColorStop(0, c([139, 156, 168], m))
  q.addColorStop(0.4, c([190, 199, 203], m))
  q.addColorStop(HOR - 0.06, c([226, 192, 184], m))
  q.addColorStop(HOR - 0.002, c([234, 224, 214], m))
  q.addColorStop(HOR, c([172, 184, 190], m))
  q.addColorStop(1, c([128, 147, 159], m))
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 22; i++) {
    const y = h * (HOR + 0.02 + rnd(i) ** 2 * 0.34)
    oval(g, rgb([232, 236, 235], 1, 0.22 * m), w * rnd(i + 30), y, w * (0.03 + rnd(i + 8) * 0.12), 1 + (y / h - HOR) * 9)
  }
  for (let i = 0; i < 9; i++) oval(g, rgb([236, 226, 220], 1, 0.16 * m), w * rnd(i + 70), h * (0.12 + rnd(i + 60) * 0.36), w * (0.1 + rnd(i) * 0.2), 5 + rnd(i + 4) * 9)
}
/** The small boat that gives the size of the empty air above it. */
const boat = ({ g, w, h }: Shot, x: number) => {
  g.fillStyle = '#3b4853'
  g.fillRect(w * x, h * HOR - 3, 9, 3)
  g.fillRect(w * x + 3, h * HOR - 6, 3, 3)
}
const ring = ({ g, w, h }: Shot, x: number, y: number, k: number, a = 1) => {
  if (k <= 0 || k >= 1) return
  g.strokeStyle = rgb([244, 247, 246], 1, (1 - k) * a)
  g.lineWidth = 3
  for (const d of [0, 0.22]) {
    const r = ease(Math.max(0, k - d)) * w * 0.12
    if (r < 2) continue
    g.beginPath()
    g.ellipse(w * x, h * y, r, r * 0.16, 0, 0, 7)
    g.stroke()
  }
}
/** Where the feet come down, from left to right, while the visitor rubs. */
const FEET: [number, number][] = [[0.2, 0.68], [0.3, 0.7], [0.44, 0.67], [0.53, 0.71], [0.68, 0.68], [0.78, 0.7]]
export const tape: Reel = {
  id: '2256',
  cls: 'Euclid',
  route: '/scp/2256',
  ink: '#8fb0c4',
  say: [
    [TX('This film was shot in 1991, on a beach in the Pacific.', 'Este filme é de 1991, numa praia do Pacífico.'), TX('They were a thousand metres tall, and they were in front of the camera.', 'Eles tinham mil metros de altura e estavam na frente da câmera.')],
    [TX('Every photograph went blank within minutes.', 'Toda fotografia ficava em branco em poucos minutos.'), TX('Pencil lasted longer. So the team put away the cameras and drew.', 'O lápis durava mais. Então a equipe guardou as câmeras e desenhou.')],
    [TX('Being looked at was bad for the… for them.', 'Ser olhado fazia mal para os… para eles.'), TX('There were fewer every year. We kept watching from the… from the sand.', 'A cada ano havia menos. A gente continuou olhando da… da areia.')],
    [TX('The last… died in October 2006, near…', 'O último… morreu em outubro de 2006, perto de…'), TX('They walked on top of the… They were very tall.', 'Eles andavam em cima do… Eram muito altos.')],
  ],
  ask: TX('Rub the salt off the glass. Look at the water', 'Limpe o sal do vidro. Olhe para a água'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      view(s, mix(1, 0.86, k))
      boat(s, 0.7)
      ring(s, 0.36, 0.67, span(k, 0.45, 1) * 0.98, 0.8)
    } else if (b === 2) {
      // a drawing board on the sand, and one loose line going up
      fill(s, '#c3b79f')
      for (let i = 0; i < 160; i++) oval(g, rgb([150, 138, 112], 1, 0.4), rnd(i) * w, rnd(i + 200) * h, 1.6)
      g.save()
      g.translate(w * 0.5, h * 0.52)
      g.rotate(-0.05)
      g.fillStyle = '#7f745e'
      g.fillRect(-w * 0.19 + 9, -h * 0.4 + 11, w * 0.38, h * 0.84)
      g.fillStyle = '#e6e8e3'
      g.fillRect(-w * 0.19, -h * 0.4, w * 0.38, h * 0.84)
      g.strokeStyle = '#4a5761'
      g.lineWidth = 2.4
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(-w * 0.17, h * 0.26)
      g.lineTo(w * 0.17, h * 0.265)
      g.stroke()
      const n = span(k, 0.08, 0.7)
      g.lineWidth = 4
      g.beginPath()
      for (let i = 0; i <= 40 * n; i++) g.lineTo(-w * 0.01 + Math.sin(i * 0.12) * 9 + i * 0.4, h * 0.26 - (i / 40) * h * 0.58)
      g.stroke()
      const y = h * 0.26 - n * h * 0.58
      const x = -w * 0.01 + Math.sin(40 * n * 0.12) * 9 + 16 * n
      g.save()
      g.translate(x, y)
      g.rotate(0.62)
      g.fillStyle = '#d9c3a0'
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-12, -36); g.lineTo(12, -36); g.fill()
      g.fillStyle = '#3d5b70'
      g.fillRect(-12, -240, 24, 205)
      g.restore()
      g.restore()
    } else if (b === 3) {
      // the picture itself goes
      view(s, mix(0.86, 0.12, ease(k)))
      if (k < 0.6) boat(s, 0.7)
      ring(s, 0.52, 0.68, span(k, 0.05, 0.55) * 0.98, 0.7)
    } else {
      view(s, 0.92)
      boat(s, 0.7)
      const p = ease(s.p)
      FEET.forEach(([x, y], i) => {
        const at = (i + 0.6) / FEET.length
        if (p < at - 0.02) return
        // calm mode keeps each ring open and still
        ring(s, x, y, s.calm ? 0.5 : ((t * 0.12 + i * 0.17) % 1), 1)
      })
      // dried salt: it goes in patches, the lower ones first
      for (let i = 0; i < 46; i++) {
        const y = rnd(i + 300)
        const a = 1 - span(p, (1 - y) * 0.55 + rnd(i) * 0.12, (1 - y) * 0.55 + 0.3)
        if (a > 0) glow(g, rnd(i + 90) * w, y * h, w * (0.14 + rnd(i + 5) * 0.12), [234, 235, 230], 0.95 * a)
      }
    }
    // hairs and dust of old stock; they stay where they are
    for (let i = 0; i < 16; i++) oval(g, rgb([70, 82, 92], 1, 0.3), rnd(i + 500) * w, rnd(i + 520) * h, 1.5 + rnd(i) * 1.6)
  },
  hit: (b) => {
    if (b === 0 || b === 3) note({ f: 52, to: 36, dur: 2.4, vol: 0.1, attack: 0.05, at: 1.4 })
    if (b === 2) hush({ f: 3400, q: 0.8, dur: 1.4, vol: 0.02, at: 0.5 })
    if (b === 4) hush({ f: 420, q: 0.4, dur: 2.4, vol: 0.02, attack: 0.8 })
  },
  work: (p) => {
    hush({ f: 2600 + p * 600, q: 0.6, dur: 0.12, vol: 0.02 })
    if (Math.floor(p * 40) % 7 === 0) note({ f: 50, to: 37, dur: 1.6, vol: 0.05, attack: 0.05 })
  },
}
