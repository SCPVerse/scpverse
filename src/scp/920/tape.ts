// The tape of SCP-920: a Site goes up around a man standing still, and he steps out on the other side of it. Then his escort
// follows him through a door. Your part is what the task force does: find him in a photo taken from very far away.
import { hush, note } from '../../audio/sound'
import { STAND, type Pose } from '../../views/lost/920-man'
import { back, dyed, doorPlate, doorway, person, type Place, type View } from './land'
import { ease, fill, mix, oval, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const pose = (o: Partial<Pose>): Pose => ({ ...STAND, ...o })
const scene = (s: Shot, place: Place, cam: number, gy: number, tall: number, f: (v: View) => void) => {
  const { g, w, h } = s
  const k = (h * tall) / 200
  const v: View = { cam, w: w / k, top: (-h * gy) / k, bot: (h * (1 - gy)) / k, L: s.L, k }
  g.save()
  g.translate(w / 2 - cam * k, h * gy)
  g.scale(k, k)
  back(g, v, place)
  f(v)
  g.restore()
}
/** From above: sea, a bar of sand, and a dot that is him. */
const above = (s: Shot, x: number, y: number, z: number, from = 0) => {
  const { g, w, h } = s
  fill(s, '#4f8fbd')
  g.save()
  g.translate(w * 0.5, h * 0.5)
  g.scale(z, z)
  g.translate(-w * 0.5, -h * 0.5)
  for (let i = 0; i < 46; i++) { g.fillStyle = '#5c9ac4'; g.fillRect(rnd(i) * w * 1.4 - w * 0.2, rnd(i + 60) * h * 1.4 - h * 0.2, w * 0.04, h * 0.008) }
  for (const [c, t] of [['#a9d4e4', 0.36], ['#f3dfb6', 0.27]] as const) { g.strokeStyle = c; g.lineWidth = h * t; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w * 0.1, h * 0.86); g.bezierCurveTo(w * 0.3, h * 0.95, w * 0.42, h * 0.34, w * 0.72, h * 0.42); g.bezierCurveTo(w * 0.9, h * 0.46, w, h * 0.3, w * 1.15, h * 0.3); g.stroke() }
  g.fillStyle = 'rgb(42 32 54 / .2)'; g.fillRect(w * 0.315, h * 0.665, w * 0.07, h * 0.08)
  g.fillStyle = '#ece5dc'; g.fillRect(w * 0.31, h * 0.65, w * 0.07, h * 0.08)
  g.fillStyle = '#c4512f'; g.fillRect(w * 0.31, h * 0.71, w * 0.07, h * 0.018)
  // where he has been, in no order at all
  g.strokeStyle = '#7a5a34'; g.lineWidth = h * 0.007; g.setLineDash([h * 0.014, h * 0.014]); g.beginPath()
  for (let i = 0; i <= 60; i++) { const u = i / 60; const a = u * 15; const px = mix(w * 0.36, x * w, u) + Math.sin(a) * w * 0.05 * Math.sin(u * Math.PI), py = mix(h * 0.69, y * h, u) + Math.cos(a) * h * 0.08 * Math.sin(u * Math.PI); if (u >= from) g.lineTo(px, py) }
  g.stroke(); g.setLineDash([])
  oval(g, 'rgb(42 32 54 / .3)', x * w + h * 0.012, y * h + h * 0.012, h * 0.017)
  oval(g, '#3a7827', x * w, y * h, h * 0.017)
  oval(g, '#2b2220', x * w, y * h, h * 0.009)
  g.restore()
}
const SPOT: [number, number] = [0.72, 0.42]

export const tape: Reel = {
  id: '920',
  cls: 'Euclid',
  route: '/scp/920',
  ink: '#4f9b37',
  say: [
    [TX('This man is on his way.', 'Este homem está a caminho.'), TX('He is always on his way.', 'Ele está sempre a caminho.')],
    [TX('Tell him the way, and he gets lost.', 'Se você ensina o caminho, ele se perde.'), TX('Go with him, and you get lost too.', 'Se vai junto, você se perde também.')],
    [TX('So they held him still and built a Site around him.', 'Então o seguraram parado e fizeram um Sítio em volta dele.'), TX('Hours later the staff couldn’t find the Site.', 'Horas depois, a equipe não achava mais o Sítio.')],
    [TX('Somebody went along, to show him the way.', 'Uma pessoa foi junto, para mostrar o caminho.'), TX('It was straight ahead.', 'Era só seguir reto.')],
  ],
  ask: TX('Find Mr. Lost from up here', 'Ache o Sr. Perdido daqui'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, k, t, p, b, calm } = s
    if (b === 0) {
      const cam = calm ? 0 : k * 620
      scene(s, 'sand', cam, 0.74, 0.54, () => person(g, cam - 20 + (calm ? 0 : k * 60), 0, pose({ go: calm ? 0 : 1, h: 62, turn: -40 * span(k, 0.5, 0.7), lid: t % 3.4 < 0.13 && !calm ? 1 : 0 }), calm ? 0 : cam / 116))
    } else if (b === 2) {
      scene(s, 'sea', 0, 0.74, 0.42, () => {
        const up = span(k, 0.08, 0.46)
        const out = calm ? (k > 0.62 ? 1 : 0) : span(k, 0.56, 0.96)
        const inside = k < 0.56
        // the building closes round him from both sides, and he looks on
        const wallAt = (d: number) => { const x = d * mix(470, 118, up); g.fillStyle = '#ece5dc'; g.fillRect(d > 0 ? x - 118 : x, -262, 118, 266); g.fillStyle = '#c4512f'; g.fillRect(d > 0 ? x - 118 : x, -222, 118, 42) }
        if (inside) person(g, 0, 0, pose({ h: 0, turn: Math.sin(k * 16) * 40, brow: 1 }), 0)
        wallAt(-1); wallAt(1)
        g.fillStyle = '#d6ccc2'; g.fillRect(-128, mix(-560, -280, span(k, 0.3, 0.5)), 256, 22)
        if (up > 0.99) { g.fillStyle = '#fffdf7'; g.font = '800 32px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText('SITE-207', 0, -190) }
        if (!inside) { person(g, mix(130, 470, out), 0, pose({ go: calm || out > 0.99 ? 0 : 1, h: 62 }), out * 3.1) }
      })
    } else if (b === 3) {
      const u = calm ? (k < 0.5 ? 0.2 : 0.9) : k
      const walk = mix(-230, 260, u)
      const [him, you] = [pose({ go: calm ? 0 : 1, h: 62, turn: -34, say: calm ? 0 : Math.abs(Math.sin(t * 8)) * 0.6 }), pose({ go: calm ? 0 : 1, h: 62, paper: 0, turn: 20 })]
      const o = span(k, 0.34, 0.6)
      scene(s, 'hall', walk * 0.7, 0.74, 0.37, (v) => {
        g.fillStyle = '#c8a274'; g.fillRect(0, v.top, v.w * 2, v.bot - v.top)
        g.save(); g.beginPath(); g.rect(0, v.top, o * v.w * 1.2, v.bot - v.top); g.clip(); back(g, v, 'town'); g.restore()
        doorway(g, v, 0, o)
        doorPlate(g, v, 0)
        person(dyed(g), walk - 46, 0, you, walk / 116)
        person(g, walk + 46, 0, him, walk / 116 + 0.42)
      })
    } else {
      const q = ease(p)
      const { hx, hy, w, h } = s
      above(s, SPOT[0], SPOT[1], 1)
      // a lens over the photo: close to him it finds a man
      const [x, y, r] = [w * mix(hx, SPOT[0], q), h * mix(hy, SPOT[1], q), h * mix(0.17, 0.3, q)]
      g.save()
      g.beginPath(); g.arc(x, y, r, 0, 7); g.clip()
      g.save(); g.translate(x, y); g.scale(1.9, 1.9); g.translate(-x, -y); above(s, SPOT[0], SPOT[1], 1); g.restore()
      if (q > 0.02) { g.globalAlpha = span(q, 0.35, 0.8); g.fillStyle = '#f3dfb6'; g.fillRect(x - r, y - r, r * 2, r * 2); g.save(); g.translate(x, y + r * 0.78); const z = (r * 1.45) / 200; g.scale(z, z); person(g, 0, 0, pose({ h: 14, sr: 0, ra: 2.5, rb: calm ? 3 : 3 + Math.sin(t * 6) * 0.35, turn: -10, nod: -0.4, brow: 1 }), 0); g.restore(); g.globalAlpha = 1 }
      g.restore()
      g.strokeStyle = '#fffdf7'; g.lineWidth = h * 0.014; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke()
    }
  },
  hit: (b) => {
    if (b === 0) hush({ f: 500, to: 300, q: 0.6, dur: 2.4, vol: 0.05, attack: 0.8 })
    if (b === 2) for (let i = 0; i < 7; i++) hush({ f: 700 - i * 40, q: 1.4, dur: 0.09, vol: 0.06, at: 0.4 + i * 0.32 })
    if (b === 3) { for (let i = 0; i < 8; i++) hush({ f: 1200, to: 500, q: 1, dur: 0.07, vol: 0.035, at: i * 0.27 }); hush({ f: 360, to: 200, q: 0.7, dur: 2.2, vol: 0.06, at: 2.2, attack: 0.6 }) }
    if (b === 4) note({ f: 988, type: 'sine', dur: 0.1, vol: 0.03 })
  },
  work: (p) => { if (Math.random() < 0.05) note({ f: 620 + p * 500, type: 'sine', dur: 0.07, vol: 0.02 }) },
}
